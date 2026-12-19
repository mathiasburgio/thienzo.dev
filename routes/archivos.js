const express = require("express");
const archivos = require("../controllers/archivos.js");
const { createLimit } = require("../middlewares/rate-limit.js");
const { verificarPasswordArchivos } = require("../middlewares/verificar-password-archivos.js");
const { subirArchivo } = require("../middlewares/uploader-archivo.js");
const imagenesRouter = require("./imagenes.js");
const visitas = require("../controllers/visitas.js");
const { checkDatabase } = require("../services/db-mongo.js");

const router = express.Router();
const LIMITAR_ARCHIVOS = createLimit(30, 5, "Demasiados intentos. Esperá 15 minutos y volvé a intentar.");

router.use(archivos.noStore);
router.use("/imagenes", imagenesRouter);
router.get("/", archivos.mostrar);
router.get("/metricas", LIMITAR_ARCHIVOS, verificarPasswordArchivos, checkDatabase, visitas.consultarMetricas);
router.post("/backup", LIMITAR_ARCHIVOS, verificarPasswordArchivos, archivos.descargarBackup);
router.post("/descargar", LIMITAR_ARCHIVOS, verificarPasswordArchivos, archivos.gestionar);
router.post("/subir", LIMITAR_ARCHIVOS, verificarPasswordArchivos, subirArchivo, archivos.gestionar);

module.exports = router;
