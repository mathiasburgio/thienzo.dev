const mongoose = require("mongoose");

const mixed = mongoose.Schema.Types.Mixed;

const usoOpenaiSchema = new mongoose.Schema({
    servicio: String,
    modelo: String,
    estado: String,
    segundos: Number,
    esTexto: Boolean,
    esImagen: Boolean,
    esBusquedaWeb: Boolean,
    esAudio: Boolean,
    esDecision: Boolean,
    conversacionId: mixed,
    mensajeId: mixed,
    tokensEntrada: Number,
    tokensSalida: Number,
    tokensTotal: Number,
    tiempoRespuestaMs: Number,
}, {
    collection: "uso-openai",
    timestamps: true,
});

module.exports = mongoose.model("UsoOpenAI", usoOpenaiSchema);
