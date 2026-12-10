const rateLimit = require("express-rate-limit");

module.exports.createLimit = function(limit = 3, minutes = 5, message = "Demaciados intentos. Intenta nuevamente en unos minutos.") {
    return rateLimit({
        windowMs: minutes * 60 * 1000, // 5 minutes
        limit,
        message,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        handler: (req, res, next) => {
            console.warn(
                `[${new Date().toISOString()}] RATE LIMIT → ${req.method} ${req.originalUrl} - IP: ${req.ip}`
            );
            res.status(429).type("text").end(message);
        }
        // store: ... , // Redis, Memcached, etc. See below.
    });
};
