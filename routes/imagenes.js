const express = require("express");
const imagenes = require("../controllers/imagenes.js");
const { createLimit } = require("../middlewares/rate-limit.js");
const { verificarPasswordArchivos } = require("../middlewares/verificar-password-archivos.js");
const { subirImagen } = require("../middlewares/uploader-imagen.js");

const router = express.Router();
const LIMITAR_IMAGENES = createLimit(20, 15, "Demasiadas acciones con imágenes. Esperá 15 minutos y volvé a intentar.");

router.get("/", LIMITAR_IMAGENES, verificarPasswordArchivos, imagenes.listar);
router.post("/subir", LIMITAR_IMAGENES, verificarPasswordArchivos, subirImagen, imagenes.subir);
router.post("/renombrar", LIMITAR_IMAGENES, verificarPasswordArchivos, imagenes.renombrar);
router.post("/eliminar", LIMITAR_IMAGENES, verificarPasswordArchivos, imagenes.eliminar);

module.exports = router;
