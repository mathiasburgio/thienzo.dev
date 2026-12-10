const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");
const multer = require("multer");
const sharp = require("sharp");
const { getContador } = require("../services/contadores.js");

const FORMATOS = {
    "image/jpeg": {tipo: "imagen", extension: "jpg", extensiones: ["jpg", "jpeg"], formato: "jpeg"},
    "image/png": {tipo: "imagen", extension: "png", extensiones: ["png"], formato: "png"},
    "image/webp": {tipo: "imagen", extension: "webp", extensiones: ["webp"], formato: "webp"},
    "image/gif": {tipo: "imagen", extension: "gif", extensiones: ["gif"], formato: "gif"},
    "video/mp4": {tipo: "video", extension: "mp4", extensiones: ["mp4"]},
    "video/webm": {tipo: "video", extension: "webm", extensiones: ["webm"]},
    "video/quicktime": {tipo: "video", extension: "mov", extensiones: ["mov"]}
};

module.exports.subirArchivo = function(tipo) {
    return async (req, res, next)=>{
        let rutaLocal = null;
        let disponible;
        const limite = (tipo === "imagen" ? 1 : 80) * 1024 * 1024;
        try{
            const usuario = await req.safeQuery("Usuarios").findOne({eliminado: {$ne: true}}).select("limites.gigabytes vencimiento").lean();
            if(tipo === "video" && !(new Date(usuario?.vencimiento).getTime() > Date.now())){
                return res.status(403).type("text").end("Los videos están disponibles con un plan de pago vigente. Activá o renová tu plan para usarlos en tus presentaciones.");
            }
            const consumoKb = await getContador("kbGeneral");
            //Convierte la cuota y el consumo a bytes para compararlos con el archivo.
            disponible = Math.floor((usuario?.limites?.gigabytes || 0) * 1024 * 1024 * 1024 - consumoKb * 1024);
            if(!(disponible > 0)) throw new Error("No tenés espacio disponible para subir archivos.");
            if((process.env.BUCKET || "local").trim().toLowerCase() !== "local"){
                if(req.body?.tamano > disponible) throw new Error("El archivo supera tu espacio disponible.");
                return next();
            }

            const carpeta = tipo === "imagen" ? "imagenes" : "videos";
            const destino = path.join(__dirname, "../uploads/media", carpeta, String(req.session.data.usuarioId));
            await fs.mkdir(destino, {recursive: true});
            const upload = multer({
                storage: multer.diskStorage({
                    destination: destino,
                    filename: (solicitud, archivo, cb)=>cb(null, `${crypto.randomUUID()}.${FORMATOS[archivo.mimetype].extension}`)
                }),
                //Un byte adicional permite aceptar exactamente el límite solicitado.
                limits: {fileSize: Math.min(limite, disponible) + 1, files: 1, fields: 4, fieldSize: 1024, parts: 5},
                fileFilter: (solicitud, archivo, cb)=>{
                    const formato = Object.hasOwn(FORMATOS, archivo.mimetype) ? FORMATOS[archivo.mimetype] : null;
                    const ext = path.extname(archivo.originalname).slice(1).toLowerCase();
                    if(!formato || formato.tipo !== tipo || !formato.extensiones.includes(ext)){
                        return cb(new Error("El tipo de archivo no está permitido."));
                    }
                    cb(null, true);
                }
            }).single("archivo");
            await new Promise((resolve, reject)=>upload(req, res, error=>error ? reject(error) : resolve()));
            if(!req.file) throw new Error("Debe enviar un archivo en el campo archivo.");
            rutaLocal = req.file.path;
            if(req.file.size > disponible) throw new Error("El archivo supera tu espacio disponible.");
            if(!req.file.size || req.file.size > limite) throw new Error("El archivo supera el tamaño permitido o está vacío.");

            //Comprueba el contenido antes de permitir que el controlador registre el archivo.
            if(tipo === "imagen"){
                let dimensiones;
                try{
                    dimensiones = await sharp(rutaLocal, {limitInputPixels: 40_000_000}).metadata();
                }catch(error){
                    throw new Error("El contenido de la imagen no es válido.");
                }
                if(dimensiones.format !== FORMATOS[req.file.mimetype].formato) throw new Error("La imagen no coincide con el tipo declarado.");
                req.file.ancho = dimensiones.width;
                req.file.alto = dimensiones.height;
            }else{
                const archivo = await fs.open(rutaLocal, "r");
                const cabecera = Buffer.alloc(4096);
                let leidos;
                try{
                    ({bytesRead: leidos} = await archivo.read(cabecera, 0, cabecera.length, 0));
                }finally{
                    await archivo.close();
                }
                const firmaValida = req.file.mimetype === "video/webm" ? leidos >= 4 && cabecera.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])) && cabecera.subarray(0, leidos).includes(Buffer.from("webm")) :
                    leidos >= 12 && cabecera.toString("ascii", 4, 8) === "ftyp";
                if(!firmaValida) throw new Error("El contenido del video no coincide con el tipo declarado.");
            }
        }catch(error){
            if(error.code === "LIMIT_FILE_SIZE" && disponible < limite) error.message = "El archivo supera tu espacio disponible.";
            if(rutaLocal){
                try{
                    await fs.unlink(rutaLocal);
                }catch(errorLimpieza){
                    if(errorLimpieza.code !== "ENOENT") console.error("No se pudo retirar una carga local rechazada:", errorLimpieza.message);
                }
            }
            if(process.env.NODE_ENV === "development") console.error(error);
            return res.status(400).type("text").end(error.message);
        }
        next();
    };
};

module.exports.formatos = FORMATOS;
