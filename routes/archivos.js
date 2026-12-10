const express = require("express");
const archivos = require("../controllers/archivos.js");
const { createLimit } = require("../middlewares/rate-limit.js");
const { verificarPasswordArchivos } = require("../middlewares/verificar-password-archivos.js");
const { subirJson } = require("../middlewares/uploader-json.js");
const imagenesRouter = require("./imagenes.js");

const router = express.Router();
const LIMITAR_ARCHIVOS = createLimit(8, 15, "Demasiados intentos. Esperá 15 minutos y volvé a intentar.");

router.use(archivos.noStore);
router.use("/imagenes", imagenesRouter);
router.get("/", archivos.mostrar);
router.post("/descargar", LIMITAR_ARCHIVOS, verificarPasswordArchivos, archivos.gestionar);
router.post("/subir", LIMITAR_ARCHIVOS, verificarPasswordArchivos, subirJson, archivos.gestionar);

module.exports = router;
