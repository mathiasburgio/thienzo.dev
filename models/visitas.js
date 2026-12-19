const mongoose = require("mongoose");

const visitaSchema = new mongoose.Schema({
    _id: String,
    visitanteId: String,
    tipo: String,
    pagina: String,
    origen: String,
    destino: String,
    producto: String,
    seccion: String,
    recurso: String,
    utm: { type: Map, of: String },
    eliminado: { type: Boolean, default: false },
}, {
    collection: "visitas",
    timestamps: true,
});

visitaSchema.index({ visitanteId: 1 });
visitaSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Visita", visitaSchema);
