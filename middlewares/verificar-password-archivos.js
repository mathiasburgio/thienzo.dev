const crypto = require("crypto");

const HEADER_PASSWORD = "x-archivos-password";

module.exports.verificarPasswordArchivos = function(req, res, next) {
    const passwordEsperada = process.env.ARCHIVOS_PASSWORD;
    if(!passwordEsperada){
        return res.status(503).json({ error: "La contraseña de archivos todavía no está configurada en el servidor." });
    }

    const password = req.get(HEADER_PASSWORD) || "";
    const hash = valor => crypto.createHash("sha256").update(valor).digest();
    if(!password || !crypto.timingSafeEqual(hash(password), hash(passwordEsperada))){
        return res.status(401).json({ error: "Contraseña incorrecta." });
    }
    next();
};
