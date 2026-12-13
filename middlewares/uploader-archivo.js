const multer = require("multer");
const path = require("path");

const TAMANO_MAXIMO = 1024 * 1024;
const CARGAR_ARCHIVO = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: TAMANO_MAXIMO,
        files: 1,
        fields: 1,
        fieldSize: 256,
        parts: 2,
    },
    fileFilter: (req, archivo, callback) => {
        const extension = path.extname(archivo.originalname).toLowerCase();
        if(extension !== ".js"){
            return callback(new Error("Seleccioná un archivo JS."));
        }
        callback(null, true);
    },
}).single("archivo");

module.exports.subirArchivo = function(req, res, next) {
    CARGAR_ARCHIVO(req, res, error => {
        if(!error) return next();
        const mensaje = error.code === "LIMIT_FILE_SIZE" ?
            "Seleccioná un archivo JS de hasta 1 MB." :
            error.message || "No se pudo procesar el archivo.";
        return res.status(400).json({ error: mensaje });
    });
};
