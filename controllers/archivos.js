const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");

const DIRECTORIO_DATOS = path.join(__dirname, "../uploads/data");
const ARCHIVOS_PERMITIDOS = new Set([
    "hardware.json",
    "inicio-productos.json",
    "inicio-proyectos.json",
    "inicio-laboratorio.json",
    "inicio-publicaciones.json",
    "inicio-asistencia.json",
]);
const TAMANO_MAXIMO = 1024 * 1024;

module.exports.noStore = function(req, res, next) {
    res.set("Cache-Control", "no-store");
    next();
};

module.exports.mostrar = function(req, res) {
    res.sendFile(path.join(__dirname, "../public/views/html/archivos.html"));
};

module.exports.gestionar = async function(req, res) {
    const passwordEsperada = process.env.ARCHIVOS_PASSWORD;
    if(!passwordEsperada){
        return res.status(503).json({ error: "La contraseña de archivos todavía no está configurada en el servidor." });
    }
    if(!req.body || typeof req.body !== "object"){
        return res.status(400).json({ error: "Solicitud inválida." });
    }

    const password = typeof req.body.password === "string" ? req.body.password : "";
    const hash = valor => crypto.createHash("sha256").update(valor).digest();
    if(!password || !crypto.timingSafeEqual(hash(password), hash(passwordEsperada))){
        return res.status(401).json({ error: "Contraseña incorrecta." });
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
            res.set("Content-Type", "application/json; charset=utf-8");
            res.attachment(nombre);
            return res.send(contenido);
        }

        if(req.route.path !== "/subir" || !req.file || !req.file.size || req.file.size > TAMANO_MAXIMO){
            return res.status(400).json({ error: "Seleccioná un archivo JSON de hasta 1 MB." });
        }

        const contenido = req.file.buffer.toString("utf8");
        let datos;
        try{
            datos = JSON.parse(contenido);
        }catch(error){
            return res.status(400).json({ error: "El archivo no contiene JSON válido." });
        }
        const formatoValido = Array.isArray(datos) && datos.every(elemento =>
            elemento && typeof elemento === "object" && !Array.isArray(elemento) &&
            typeof elemento.name === "string" &&
            (!Object.hasOwn(elemento, "hide") || typeof elemento.hide === "boolean") &&
            !Object.hasOwn(elemento, "oculto")
        );
        if(!formatoValido){
            return res.status(400).json({ error: "El JSON debe ser un array de objetos con un campo name de texto y, si incluye hide, debe ser booleano." });
        }

        const temporal = path.join(DIRECTORIO_DATOS, `.upload-${crypto.randomUUID()}.tmp`);
        try{
            await fs.mkdir(DIRECTORIO_DATOS, { recursive: true });
            await fs.writeFile(temporal, contenido, { encoding: "utf8", flag: "wx", mode: 0o644 });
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
