const multer = require("multer");
const path = require("path");

const TAMANO_MAXIMO = 1024 * 1024;
const TIPOS_JSON = new Set(["application/json", "text/json", "application/octet-stream"]);

const CARGAR_JSON = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: TAMANO_MAXIMO,
        files: 1,
        fields: 2,
        fieldSize: 256,
        parts: 3,
    },
    fileFilter: (req, archivo, callback) => {
        const extension = path.extname(archivo.originalname).toLowerCase();
        if(extension !== ".json" || !TIPOS_JSON.has(archivo.mimetype)){
            return callback(new Error("Seleccioná un archivo JSON válido."));
        }
        callback(null, true);
    },
}).single("archivo");

module.exports.subirJson = function(req, res, next) {
    CARGAR_JSON(req, res, error => {
        if(!error) return next();
        const mensaje = error.code === "LIMIT_FILE_SIZE" ?
            "Seleccioná un archivo JSON de hasta 1 MB." :
            error.message || "No se pudo procesar el archivo.";
        return res.status(400).json({ error: mensaje });
    });
};
