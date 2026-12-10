const mongoose = require("mongoose");

const mixed = mongoose.Schema.Types.Mixed;

const pagoMercadoPagoSchema = new mongoose.Schema({
    referenciaExterna: String,
    referenciaCliente: mixed,
    plan: String,
    meses: Number,
    monto: Number,
    moneda: String,
    estado: { type: String, default: "pendiente" },
    venceAt: Date,
    preferenceId: String, // Identificador de la preferencia que genera el enlace de pago.
    collectorId: String, // Identificador de la cuenta de Mercado Pago que recibe el dinero.
    pagoId: String, // Identificador de la operación de pago informada por Mercado Pago.
    fechaConfirmacion: Date,
}, {
    collection: "pagos-mercadopago",
    timestamps: true,
});

module.exports = mongoose.model("PagoMercadoPago", pagoMercadoPagoSchema);
