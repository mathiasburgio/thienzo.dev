const mongoose = require("mongoose");

const usuarioSchema = new mongoose.Schema({
    email: String,
    contrasena: String, // Hash de la contraseña, generado con bcrypt.
    habilitado: { type: Boolean, default: true },
}, {
    collection: "usuarios",
    timestamps: true,
});

usuarioSchema.index({ email: 1 }, { unique: true });

module.exports = mongoose.model("Usuario", usuarioSchema);
