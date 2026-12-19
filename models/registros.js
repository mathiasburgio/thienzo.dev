const mongoose = require("mongoose");

const mixed = mongoose.Schema.Types.Mixed;

const registroSchema = new mongoose.Schema({
    llave: { type: String, required: true },
    tipo: { type: String, enum: ["string", "number", "mixed"], default: null },
    valorString: { type: String, default: "" },
    valorNumber: { type: Number, default: 0 },
    valorMixed: { type: mixed, default: 0 },
}, {
    collection: "registros",
    timestamps: true,
});

registroSchema.index({ llave: 1 }, { unique: true });

module.exports = mongoose.model("Registro", registroSchema);
