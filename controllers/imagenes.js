const fs = require("fs/promises");
const path = require("path");

const DIRECTORIO_IMAGENES = path.join(__dirname, "../uploads/images");
const EXTENSION_POR_MIME = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
};
const NOMBRE_IMAGEN_VALIDO = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:jpg|png|webp)$/;

function normalizarNombre(valor){
    if(typeof valor !== "string" || !valor.trim() || /[\\/]/.test(valor)) return null;
    const base = path.parse(valor.trim()).name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80)
        .replace(/-+$/g, "");
    return base || null;
}

function esNombreImagenValido(nombre){
    return typeof nombre === "string" && path.basename(nombre) === nombre && NOMBRE_IMAGEN_VALIDO.test(nombre);
}

function crearImagen(nombre){
    return { name: nombre, url: "/uploads/images/" + encodeURIComponent(nombre) };
}

module.exports.listar = async function(req, res){
    try{
        const archivos = await fs.readdir(DIRECTORIO_IMAGENES, { withFileTypes: true });
        const imagenes = archivos
            .filter(archivo => archivo.isFile() && esNombreImagenValido(archivo.name))
            .map(archivo => crearImagen(archivo.name))
            .sort((a, b) => a.name.localeCompare(b.name, "es"));
        return res.json({ images: imagenes });
    }catch(error){
        if(error.code === "ENOENT") return res.json({ images: [] });
        console.error("Error al listar imágenes:", error.code || error.message);
        return res.status(500).json({ error: "No se pudieron cargar las imágenes." });
    }
};

module.exports.subir = async function(req, res){
    if(!req.file){
        return res.status(400).json({ error: "Seleccioná una imagen para subir." });
    }
    const nombreSolicitado = typeof req.body?.name === "string" && req.body.name.trim() ? req.body.name : path.parse(req.file.originalname).name;
    const base = normalizarNombre(nombreSolicitado);
    const extension = EXTENSION_POR_MIME[req.file.mimetype];
    if(!base || !extension){
        return res.status(400).json({ error: "Ingresá un nombre válido para la imagen." });
    }

    const nombre = `${base}.${extension}`;
    const destino = path.join(DIRECTORIO_IMAGENES, nombre);
    let archivoCreado = false;
    let manejador;
    try{
        await fs.mkdir(DIRECTORIO_IMAGENES, { recursive: true });
        manejador = await fs.open(destino, "wx", 0o644);
        archivoCreado = true;
        await manejador.writeFile(req.file.buffer);
        await manejador.close();
        manejador = null;
        return res.status(201).json({ message: "Imagen subida correctamente.", image: crearImagen(nombre) });
    }catch(error){
        if(manejador) await manejador.close().catch(() => {});
        if(archivoCreado) await fs.unlink(destino).catch(() => {});
        if(error.code === "EEXIST") return res.status(409).json({ error: "Ya existe una imagen con ese nombre." });
        console.error("Error al guardar imagen:", error.code || error.message);
        return res.status(500).json({ error: "No se pudo guardar la imagen." });
    }
};

module.exports.renombrar = async function(req, res){
    const nombreActual = req.body?.name;
    const extension = typeof nombreActual === "string" ? path.extname(nombreActual) : "";
    const baseNueva = normalizarNombre(req.body?.newName);
    if(!esNombreImagenValido(nombreActual) || !baseNueva){
        return res.status(400).json({ error: "El nombre de la imagen no es válido." });
    }

    const nombreNuevo = `${baseNueva}${extension}`;
    if(!esNombreImagenValido(nombreNuevo)){
        return res.status(400).json({ error: "El nuevo nombre no es válido." });
    }
    if(nombreNuevo === nombreActual) return res.json({ message: "El nombre no cambió.", image: crearImagen(nombreNuevo) });

    const origen = path.join(DIRECTORIO_IMAGENES, nombreActual);
    const destino = path.join(DIRECTORIO_IMAGENES, nombreNuevo);
    try{
        const estado = await fs.lstat(origen);
        if(!estado.isFile() || estado.isSymbolicLink()){
            return res.status(400).json({ error: "La imagen seleccionada no está disponible." });
        }
        try{
            await fs.lstat(destino);
            return res.status(409).json({ error: "Ya existe una imagen con ese nombre." });
        }catch(error){
            if(error.code !== "ENOENT") throw error;
        }
        await fs.rename(origen, destino);
        return res.json({ message: "Imagen renombrada correctamente.", image: crearImagen(nombreNuevo) });
    }catch(error){
        if(error.code === "ENOENT") return res.status(404).json({ error: "No se encontró la imagen seleccionada." });
        console.error("Error al renombrar imagen:", error.code || error.message);
        return res.status(500).json({ error: "No se pudo renombrar la imagen." });
    }
};

module.exports.eliminar = async function(req, res){
    const nombre = req.body?.name;
    if(!esNombreImagenValido(nombre)){
        return res.status(400).json({ error: "El nombre de la imagen no es válido." });
    }
    const destino = path.join(DIRECTORIO_IMAGENES, nombre);
    try{
        const estado = await fs.lstat(destino);
        if(!estado.isFile() || estado.isSymbolicLink()){
            return res.status(400).json({ error: "La imagen seleccionada no está disponible." });
        }
        await fs.unlink(destino);
        return res.json({ message: "Imagen eliminada correctamente." });
    }catch(error){
        if(error.code === "ENOENT") return res.status(404).json({ error: "No se encontró la imagen seleccionada." });
        console.error("Error al eliminar imagen:", error.code || error.message);
        return res.status(500).json({ error: "No se pudo eliminar la imagen." });
    }
};
