const express = require("express");
const visitas = require("../controllers/visitas.js");
const { createLimit } = require("../middlewares/rate-limit.js");
const { checkDatabase } = require("../services/db-mongo.js");

const router = express.Router();

router.post("/evento", createLimit(240, 1), checkDatabase, express.json({ limit: "16kb" }), visitas.registrarEvento);

module.exports = router;
