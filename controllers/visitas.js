const { z } = require("zod");
const Visita = require("../models/visitas.js");
const { setContador, establecerMinimoContador } = require("../services/contadores.js");
const { ejecutarTransaccion } = require("../services/db-mongo.js");

const LLAVE_CONTADOR = "visitas_inicio";
const INTERVALO_METRICAS_MS = 24 * 60 * 60 * 1000;
const FILTRO_VISITAS_INICIO = { tipo: "pagina", pagina: "/", eliminado: false };
const PAGINAS_SERVICIOS = z.enum(["/hardware", "/servicio-tecnico", "/descargas", "/presupuestador"]);
const PAGINAS = z.union([z.literal("/"), PAGINAS_SERVICIOS]);
const PRODUCTO = z.string().trim().min(1).max(200);
const UUID_V4 = z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i).toLowerCase();
const DESTINO_PRODUCTO = z.string().max(1000).url().transform((valor, ctx) => {
    const url = new URL(valor);
    if(!["http:", "https:"].includes(url.protocol)){
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "El destino debe ser HTTP o HTTPS" });
        return z.NEVER;
    }
    return `${url.origin}${url.pathname}`;
});
const DATOS_EVENTO = z.object({
    eventoId: UUID_V4,
    visitanteId: UUID_V4,
    utm: z.record(z.string().regex(/^utm_[a-z0-9_]{1,36}$/), z.string().trim().min(1).max(200))
        .refine(utm => Object.keys(utm).length <= 12)
        .optional(),
});
const EVENTO_SCHEMA = z.discriminatedUnion("tipo", [
    DATOS_EVENTO.extend({ tipo: z.literal("pagina"), pagina: PAGINAS, origen: PAGINAS.optional() }),
    DATOS_EVENTO.extend({ tipo: z.literal("click_pagina"), pagina: z.literal("/"), destino: PAGINAS_SERVICIOS }),
    DATOS_EVENTO.extend({ tipo: z.literal("producto_ficha"), pagina: z.literal("/"), producto: PRODUCTO }),
    DATOS_EVENTO.extend({ tipo: z.literal("producto_sitio"), pagina: z.literal("/"), producto: PRODUCTO, destino: DESTINO_PRODUCTO }),
    DATOS_EVENTO.extend({ tipo: z.literal("recurso_ficha"), pagina: z.literal("/"), seccion: z.enum(["proyectos", "laboratorio", "publicaciones"]), recurso: PRODUCTO }),
]);

async function reconciliarContadorInicio(){
    const total = await Visita.countDocuments(FILTRO_VISITAS_INICIO).read("primary");
    await establecerMinimoContador(LLAVE_CONTADOR, total);
}

async function registrarEvento(req, res){
    let bloqueo;
    try{
        const { eventoId, ...evento } = EVENTO_SCHEMA.parse(req.body);
        const fecha = new Date();
        let recurso;
        if(evento.tipo === "pagina" && evento.pagina === "/") recurso = ["inicio"];
        if(evento.tipo === "producto_ficha") recurso = ["productos", evento.producto];
        if(evento.tipo === "recurso_ficha") recurso = [evento.seccion, evento.recurso];

        if(recurso){
            const idBloqueo = JSON.stringify(["limite_metrica", evento.visitanteId, ...recurso]);
            const anterior = new Date(fecha.getTime() - INTERVALO_METRICAS_MS);
            try{
                await Visita.updateOne(
                    { _id: idBloqueo, updatedAt: { $lte: anterior } },
                    { $set: { tipo: "limite_metrica", visitanteId: evento.visitanteId, destino: eventoId, updatedAt: fecha, eliminado: false }, $setOnInsert: { createdAt: fecha } },
                    { upsert: true, timestamps: false }
                );
                bloqueo = { _id: idBloqueo, destino: eventoId };
            }catch(error){
                if(error.code === 11000) return res.status(204).end();
                throw error;
            }
        }

        const filtro = { _id: eventoId };
        const alta = { $setOnInsert: { ...evento, createdAt: fecha, updatedAt: fecha, eliminado: false } };
        const opciones = { upsert: true, timestamps: false };

        if(evento.tipo === "pagina" && evento.pagina === "/"){
            await ejecutarTransaccion(async session => {
                const resultado = await Visita.updateOne(filtro, alta, { ...opciones, session });
                if(!session){
                    // En una instancia independiente, los eventos son la fuente del total.
                    await reconciliarContadorInicio();
                }else if(resultado.upsertedCount){
                    await setContador(LLAVE_CONTADOR, "incr", { session });
                }
            });
        }else{
            await Visita.updateOne(filtro, alta, opciones);
        }

        bloqueo = null;
        return res.status(204).end();
    }catch(error){
        if(bloqueo) await Visita.deleteOne(bloqueo).catch(errorBloqueo => console.error("No se pudo liberar el límite de métrica:", errorBloqueo.name));
        if(error instanceof z.ZodError){
            return res.status(400).json({ error: true, message: "Evento de visita inválido" });
        }
        console.error("No se pudo registrar el evento de visita:", error.name);
        return res.status(500).json({ error: true, message: "No se pudo registrar la visita" });
    }
}

async function consultarMetricas(req, res){
    try{
        const partes = new Intl.DateTimeFormat("en-US", { timeZone: "America/Argentina/Buenos_Aires", year: "numeric", month: "numeric" }).formatToParts(new Date());
        const anio = Number(partes.find(parte => parte.type === "year").value);
        const mes = Number(partes.find(parte => parte.type === "month").value);
        const inicioMes = new Date(Date.UTC(anio, mes - 1, 1, 3));
        const inicioAnterior = new Date(Date.UTC(anio, mes - 2, 1, 3));
        const inicioSiguiente = new Date(Date.UTC(anio, mes, 1, 3));
        const metricas = await Visita.aggregate([
            { $match: { eliminado: false, $or: [
                { tipo: "pagina", pagina: "/" },
                { tipo: "producto_ficha", producto: { $type: "string", $ne: "" } },
                { tipo: "recurso_ficha", seccion: { $in: ["proyectos", "laboratorio", "publicaciones"] }, recurso: { $type: "string", $ne: "" } },
            ] } },
            { $group: {
                _id: {
                    seccion: { $switch: { branches: [
                        { case: { $eq: ["$tipo", "pagina"] }, then: "" },
                        { case: { $eq: ["$tipo", "producto_ficha"] }, then: "productos" },
                    ], default: "$seccion" } },
                    recurso: { $switch: { branches: [
                        { case: { $eq: ["$tipo", "pagina"] }, then: "Index" },
                        { case: { $eq: ["$tipo", "producto_ficha"] }, then: "$producto" },
                    ], default: "$recurso" } },
                },
                anterior: { $sum: { $cond: [{ $and: [{ $gte: ["$createdAt", inicioAnterior] }, { $lt: ["$createdAt", inicioMes] }] }, 1, 0] } },
                actual: { $sum: { $cond: [{ $and: [{ $gte: ["$createdAt", inicioMes] }, { $lt: ["$createdAt", inicioSiguiente] }] }, 1, 0] } },
                total: { $sum: 1 },
            } },
            { $sort: { "_id.seccion": 1, "_id.recurso": 1 } },
        ]);
        return res.json({ metricas });
    }catch(error){
        console.error("No se pudieron consultar las métricas:", error.message);
        return res.status(500).json({ error: "No se pudieron cargar las métricas." });
    }
}

module.exports = { registrarEvento, reconciliarContadorInicio, consultarMetricas };
