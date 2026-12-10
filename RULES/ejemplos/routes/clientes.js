const express = require("express");
const router = express.Router();

const clientes = require("../controllers/clientes.js");
const { verificarPermisos } = require("../middlewares/permisos.js");
const { createLimit } = require("../middlewares/rate-limit.js");

router.get("/clientes/listado",
    verificarPermisos({ login: true, permiso: "menu.clientes", responseType: "json" }),
    createLimit(10, 1),
    clientes.listado,
);

router.post("/clientes/nuevo",
    verificarPermisos({ login: true, permiso: "menu.clientes", responseType: "json" }),
    createLimit(10, 1),
    clientes.nuevo,
);

router.put("/clientes/modificar/:clienteId",
    verificarPermisos({ login: true, permiso: "menu.clientes", responseType: "json" }),
    createLimit(10, 1),
    clientes.modificar,
);

router.delete("/clientes/eliminar/:clienteId",
    verificarPermisos({ login: true, permiso: "menu.clientes", responseType: "json" }),
    createLimit(10, 1),
    clientes.eliminar,
);

module.exports = router;
