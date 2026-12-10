const multer = require("multer");
const path = require("path");

const TAMANO_MAXIMO = 1024 * 1024;
const EXTENSIONES_POR_MIME = {
    "image/jpeg": [".jpg", ".jpeg"],
    "image/png": [".png"],
    "image/webp": [".webp"],
};

const CARGAR_IMAGEN = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: TAMANO_MAXIMO,
        files: 1,
        fields: 1,
        fieldSize: 512,
        parts: 2,
    },
    fileFilter: (req, archivo, callback) => {
        const extensiones = EXTENSIONES_POR_MIME[archivo.mimetype];
        const extension = path.extname(archivo.originalname).toLowerCase();
        if(!extensiones || !extensiones.includes(extension)){
            return callback(new Error("Usá una imagen JPEG, PNG o WebP válida."));
        }
        callback(null, true);
    },
}).single("archivo");

function firmaValida(archivo){
    const buffer = archivo.buffer;
    if(archivo.mimetype === "image/jpeg"){
        return buffer.length >= 3 && buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
    }
    if(archivo.mimetype === "image/png"){
        return buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    }
    return archivo.mimetype === "image/webp" && buffer.length >= 12 &&
        buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";
}

module.exports.subirImagen = function(req, res, next) {
    CARGAR_IMAGEN(req, res, error => {
        if(error){
            const mensaje = error.code === "LIMIT_FILE_SIZE" ?
                "La imagen comprimida no puede superar 1 MB." :
                error.message || "No se pudo procesar la imagen.";
            return res.status(400).json({ error: mensaje });
        }
        if(!req.file || !req.file.size || !firmaValida(req.file)){
            return res.status(400).json({ error: "El contenido de la imagen no coincide con su formato." });
        }
        next();
    });
};
