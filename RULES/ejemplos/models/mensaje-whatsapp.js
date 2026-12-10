const mongoose = require("mongoose");

const oid = mongoose.Schema.Types.ObjectId;
const mixed = mongoose.Schema.Types.Mixed;

const mensajeWhatsappSchema = new mongoose.Schema({
    conversacionId: oid,
    whatsappId: String,
    deSistemaParaCliente: Boolean,
    tipo: {
        type: String,
        enum: [
            "text",
            "image",
            "audio",
            "video",
            "document",
            "sticker",
            "location",
            "contacts",
            "interactive",
            "button",
            "reaction",
            "order",
            "system",
            "request_welcome",
            "unsupported",
            "template",
        ],
    },
    texto: String,
    media: mixed,
    fechaEmitida: Date,
    fechaEntregada: Date,
    fechaLeida: Date,
}, {
    collection: "mensajes-whatsapp",
    timestamps: true,
});

module.exports = mongoose.model("MensajeWhatsapp", mensajeWhatsappSchema);
