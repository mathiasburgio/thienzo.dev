const express = require("express");
const router = express.Router();

const mercadopago = require("../services/mercadopago.js");
const { verificarPermisos } = require("../middlewares/permisos.js");
const { createLimit } = require("../middlewares/rate-limit.js");

router.post("/mercado-pago/link",
    verificarPermisos({ login: true, responseType: "json" }),
    createLimit(10, 1),
    mercadopago.obtenerLink,
);

router.post("/mercado-pago/notificar-pago",
    createLimit(100, 1),
    mercadopago.validarPago,
);

router.get("/mercado-pago/resultado",
    createLimit(100, 1),
    mercadopago.mostrarResultado,
);

module.exports = router;
