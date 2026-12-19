const mongoose = require("mongoose");

const contadorSchema = new mongoose.Schema({
    llave: String,
    valor: Number,
}, {
    collection: "contadores",
    timestamps: true,
});

contadorSchema.index({ llave: 1 }, { unique: true });

module.exports = mongoose.model("Contador", contadorSchema);
