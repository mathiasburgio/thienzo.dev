const {MercadoPagoConfig, Preference, WebhookSignatureValidator} = require("mercadopago");
const axios = require("axios");
const cron = require("node-cron");
const path = require("path");
const utils = require("./utils");
const planes = require("../configuraciones/planes");
const PagoMercadoPago = require("../models/pago-mercadopago");

const MERCADO_PAGO_ACCESS_TOKEN = process.env.MERCADO_PAGO_ACCESS_TOKEN;
const MERCADO_PAGO_BASE_URL = process.env.MERCADO_PAGO_BASE_URL;
const MERCADO_PAGO_WEBHOOK_SECRET = process.env.MERCADO_PAGO_WEBHOOK_SECRET;
const MERCADO_PAGO_VIGENCIA_HORAS = Number(process.env.MERCADO_PAGO_VIGENCIA_HORAS ?? 24);
const NODE_ENV = process.env.NODE_ENV;

module.exports.obtenerLink = async function(req, res){
    let statusError = 400;
    try{
        const {plan, meses: mesesIngresados} = req.body;
        const meses = typeof mesesIngresados === "number" || typeof mesesIngresados === "string" ? utils.getNumber(mesesIngresados) : null;
        if(!Number.isInteger(meses) || meses < 1 || meses > 12) throw new Error("Cantidad de meses no válida");

        const planElegido = planes.find(item => item.id === plan);
        if(!planElegido || planElegido.precio <= 0) throw new Error("Plan no válido para cobrar");

        statusError = 500;
        const monto = planElegido.precio * meses;
        const referenciaExterna = utils.getUUID();
        const venceAt = new Date(Date.now() + MERCADO_PAGO_VIGENCIA_HORAS * 60 * 60 * 1000);
        const base = new URL(MERCADO_PAGO_BASE_URL);
        const cobro = await PagoMercadoPago.create({
            referenciaExterna, plan, meses, monto, moneda: "ARS", estado: "pendiente", venceAt,
            referenciaCliente: req.session?.data?.referenciaCliente,
        });

        const preference = {
            external_reference: referenciaExterna,
            expires: true,
            expiration_date_from: new Date().toISOString(),
            expiration_date_to: venceAt.toISOString(),
            notification_url: new URL("/mercado-pago/notificar-pago", base).href,
            back_urls: {
                success: new URL("/mercado-pago/resultado?estado=exito", base).href,
                failure: new URL("/mercado-pago/resultado?estado=fallo", base).href,
                pending: new URL("/mercado-pago/resultado?estado=pendiente", base).href
            },
            auto_return: "approved",
            items: [{
                id: plan,
                title: `Plan ${planElegido.nombre} · ${meses} mes(es)`,
                currency_id: "ARS",
                unit_price: monto,
                quantity: 1
            }]
        };
        const response = await new Preference(new MercadoPagoConfig({accessToken: MERCADO_PAGO_ACCESS_TOKEN})).create({body: preference});
        if(!response.id || !response.init_point) throw new Error("Mercado Pago no devolvió un enlace de pago");
        await PagoMercadoPago.updateOne({_id: cobro._id}, {$set: {
            preferenceId: response.id,
            collectorId: response.collector_id == null ? null : String(response.collector_id)
        }});
        return res.json({status: 1, id: response.id, init_point: response.init_point, sandbox_init_point: response.sandbox_init_point, plan, meses, monto, referenciaExterna, venceAt});
    }catch(err){
        console.error("Error al generar enlace de Mercado Pago", err.statusCode || err.status || "interno");
        return res.status(statusError).json({status: 0, message: statusError === 400 ? err.message : "No se pudo generar el enlace de pago. Intentá nuevamente."});
    }
};

module.exports.validarPago = async function(req, res){
    try{
        const tipo = req.body?.type || req.query?.type || req.query?.topic;
        if(tipo && tipo !== "payment") return res.end("ok");
        let data = req.body?.data;
        if(typeof data === "string") data = JSON.parse(data);
        const id = String(req.query?.["data.id"] ?? data?.id ?? req.query?.id ?? "");
        if(!/^\d{1,30}$/.test(id)) throw new Error("Identificador de pago no válido");
        if(data?.id != null && String(data.id) !== id) throw new Error("Identificadores de pago inconsistentes");
        if(MERCADO_PAGO_WEBHOOK_SECRET){
            try{
                WebhookSignatureValidator.validate({
                    xSignature: req.headers?.["x-signature"],
                    xRequestId: req.headers?.["x-request-id"],
                    dataId: req.query?.["data.id"],
                    secret: MERCADO_PAGO_WEBHOOK_SECRET
                });
            }catch(err){
                return res.status(401).end("Firma no válida");
            }
        }
        // Se consulta el pago a Mercado Pago antes de confirmar el registro local.
        const respuesta = await axios.get(`https://api.mercadopago.com/v1/payments/${id}`, {
            headers: {Authorization: `Bearer ${MERCADO_PAGO_ACCESS_TOKEN}`},
            timeout: 10000
        });
        const pago = respuesta.data;
        if(String(pago.id) !== id) throw new Error("El pago recibido no coincide con la notificación");
        if(NODE_ENV === "production" && pago.live_mode !== true) throw new Error("No se acreditan pagos de prueba en producción");
        if(pago.status !== "approved" || pago.status_detail !== "accredited") return res.end("ok");

        if(!utils.validateString(pago.external_reference, "uuid")) throw new Error("Referencia de pago no válida");
        const pagoRegistrado = await PagoMercadoPago.findOne({referenciaExterna: pago.external_reference}).lean();
        if(pagoRegistrado){
            if(pagoRegistrado.moneda !== pago.currency_id || Math.round(pago.transaction_amount * 100) !== Math.round(pagoRegistrado.monto * 100)) throw new Error("El importe o la moneda no coincide con el pago");
            if(pagoRegistrado.collectorId && String(pago.collector_id) !== pagoRegistrado.collectorId) throw new Error("El destinatario del pago no coincide");
            await PagoMercadoPago.updateOne({_id: pagoRegistrado._id, estado: {$in: ["pendiente", "vencido"]}}, {$set: {
                estado: "confirmado", pagoId: id, fechaConfirmacion: new Date()
            }});
            return res.end("ok");
        }

        throw new Error("Pago no encontrado");
    }catch(err){
        console.error("Error al acreditar pago de Mercado Pago", err.statusCode || err.response?.status || "interno");
        return res.status(err.statusCode || 500).end("No se pudo procesar la notificación");
    }
};

module.exports.mostrarResultado = function(req, res){
    return res.sendFile(path.join(__dirname, "..", "public", "views", "html", "mensaje-mercadopago.html"));
};

// Cada hora marca los enlaces pendientes cuya vigencia ya terminó.
cron.schedule("0 * * * *", async ()=>{
    try{
        await PagoMercadoPago.updateMany({estado: "pendiente", venceAt: {$lte: new Date()}}, {$set: {estado: "vencido"}});
    }catch(err){
        console.error("Error al marcar pagos vencidos:", err);
    }
});
