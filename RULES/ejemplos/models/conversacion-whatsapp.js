const mongoose = require("mongoose");

const oid = mongoose.Schema.Types.ObjectId;

const conversacionWhatsappSchema = new mongoose.Schema({
    telefono: String,
    nombre: String,
    ultimoMensaje: {
        _id: oid,
        tipo: String,
        texto: String,
        fechaEmitida: Date,
        fechaEntregada: Date,
        fechaLeida: Date,
    },
}, {
    collection: "conversaciones-whatsapp",
    timestamps: true,
});

module.exports = mongoose.model("ConversacionWhatsapp", conversacionWhatsappSchema);
