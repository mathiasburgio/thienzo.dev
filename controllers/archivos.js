const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");

const DIRECTORIO_DATOS = path.join(__dirname, "../uploads/data");
const ARCHIVOS_PERMITIDOS = new Set([
    "hardware.js",
    "inicio-productos.js",
    "inicio-proyectos.js",
    "inicio-laboratorio.js",
    "inicio-publicaciones.js",
    "asistencia-tecnica.js",
    "enlaces-descarga.js",
]);
const TAMANO_MAXIMO = 1024 * 1024;

module.exports.noStore = function(req, res, next) {
    res.set("Cache-Control", "no-store");
    next();
};

module.exports.mostrar = function(req, res) {
    res.sendFile(path.join(__dirname, "../public/views/html/archivos.html"));
};

module.exports.descargarBackup = async function(req, res) {
    try{
        const directorios = [
            { ruta: DIRECTORIO_DATOS, nombre: "uploads/data" },
            { ruta: path.join(__dirname, "../uploads/images"), nombre: "uploads/images" },
        ];
        const archivos = [];
        for(const directorio of directorios){
            const entradas = await fs.readdir(directorio.ruta, { withFileTypes: true }).catch(error => {
                if(error.code === "ENOENT") return [];
                throw error;
            });
            for(const entrada of entradas){
                if(entrada.isFile()) archivos.push({ ruta: path.join(directorio.ruta, entrada.name), nombre: `${directorio.nombre}/${entrada.name}` });
            }
        }

        const { ZipArchive } = await import("archiver");
        const zip = new ZipArchive({ zlib: { level: 6 } });
        zip.on("warning", error => zip.destroy(error));
        zip.on("error", error => {
            console.error("Error al generar backup:", error.message);
            if(!res.headersSent) res.status(500).json({ error: "No se pudo generar el backup." });
            else res.destroy(error);
        });
        res.on("close", () => { if(!res.writableFinished) zip.abort(); });
        res.attachment("backup-thienzo.zip");
        zip.pipe(res);
        for(const archivo of archivos) zip.file(archivo.ruta, { name: archivo.nombre });
        await zip.finalize();
    }catch(error){
        console.error("Error al generar backup:", error.code || error.message);
        if(!res.headersSent && !res.writableEnded) return res.status(500).json({ error: "No se pudo generar el backup." });
        if(!res.destroyed) res.destroy(error);
    }
};

module.exports.gestionar = async function(req, res) {
    if(!req.body || typeof req.body !== "object"){
        return res.status(400).json({ error: "Solicitud inválida." });
    }

    const nombre = req.body.name;
    if(!ARCHIVOS_PERMITIDOS.has(nombre)){
        return res.status(400).json({ error: "Archivo no permitido." });
    }
    const destino = path.join(DIRECTORIO_DATOS, nombre);

    try{
        if(req.route.path === "/descargar"){
            const estado = await fs.lstat(destino);
            if(!estado.isFile() || estado.isSymbolicLink()){
                return res.status(400).json({ error: "El archivo seleccionado no está disponible." });
            }
            const contenido = await fs.readFile(destino);
            res.set("Content-Type", "text/javascript; charset=utf-8");
            res.attachment(nombre);
            return res.send(contenido);
        }

        if(req.route.path !== "/subir" || !req.file || !req.file.size || req.file.size > TAMANO_MAXIMO){
            return res.status(400).json({ error: "Seleccioná un archivo JS de hasta 1 MB." });
        }

        const contenido = req.file.buffer;

        const temporal = path.join(DIRECTORIO_DATOS, `.upload-${crypto.randomUUID()}.tmp`);
        try{
            await fs.mkdir(DIRECTORIO_DATOS, { recursive: true });
            await fs.writeFile(temporal, contenido, { flag: "wx", mode: 0o644 });
            await fs.rename(temporal, destino);
        }finally{
            await fs.unlink(temporal).catch(() => {});
        }
        return res.json({ message: "Archivo actualizado correctamente." });
    }catch(error){
        console.error("Error al gestionar archivo de contenido:", error.code || error.message);
        return res.status(500).json({ error: "No se pudo acceder al archivo en el servidor." });
    }
};
