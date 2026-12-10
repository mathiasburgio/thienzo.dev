const RATE_LIMIT = require("express-rate-limit");

module.exports.createLimit = function(limit = 3, minutes = 5, message = "Demasiados intentos. Intentá nuevamente en unos minutos.") {
    return RATE_LIMIT({
        windowMs: minutes * 60 * 1000,
        limit,
        message,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        handler: (req, res) => {
            console.warn(`[${new Date().toISOString()}] RATE LIMIT → ${req.method} ${req.originalUrl} - IP: ${req.ip}`);
            res.status(429).type("text").end(message);
        },
    });
};
