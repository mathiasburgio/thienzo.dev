const mongoose = require("mongoose");

const clienteSchema = new mongoose.Schema({
    nombre: String,
    email: String,
    eliminado: { type: Boolean, default: false },
}, {
    collection: "clientes",
    timestamps: true,
});

module.exports = mongoose.model("Cliente", clienteSchema);
