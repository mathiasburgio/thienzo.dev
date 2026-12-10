'use strict';

const express = require('express');
const archivos = require('../controllers/archivos');
const router = express.Router();

router.use(archivos.noStore);
router.get('/', archivos.mostrar);
router.post(['/descargar', '/subir'], archivos.gestionar);

module.exports = router;
