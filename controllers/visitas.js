const { z } = require("zod");
const Visita = require("../models/visitas.js");
const { setContador, establecerMinimoContador } = require("../services/contadores.js");
const { ejecutarTransaccion } = require("../services/db-mongo.js");

const LLAVE_CONTADOR = "visitas_inicio";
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
]);

async function reconciliarContadorInicio(){
    const total = await Visita.countDocuments(FILTRO_VISITAS_INICIO).read("primary");
    await establecerMinimoContador(LLAVE_CONTADOR, total);
}

async function registrarEvento(req, res){
    try{
        const { eventoId, ...evento } = EVENTO_SCHEMA.parse(req.body);
        const fecha = new Date();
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

        return res.status(204).end();
    }catch(error){
        if(error instanceof z.ZodError){
            return res.status(400).json({ error: true, message: "Evento de visita inválido" });
        }
        console.error("No se pudo registrar el evento de visita:", error.name);
        return res.status(500).json({ error: true, message: "No se pudo registrar la visita" });
    }
}

module.exports = { registrarEvento, reconciliarContadorInicio };
