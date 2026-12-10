const path = require("path");

function _deny(res, responseType) {
    const payload = { error: "No tienes permisos para realizar esta acción" };

    if (responseType === "html") return res.status(403).sendFile(path.join(__dirname, "../public/views/html/403.html"));
    return res.status(403).json(payload);
}

module.exports.verificarPermisos = function({ login = null, permiso = null, responseType = "html" }) {
    return (req, res, next) => {
        try {
            //verifico si el usuario está logueado si se requiere login
            if (login && !req.session?.data) return _deny(res, responseType);

            //verifico si tiene permisos
            if (permiso) {
                const permisos = req.session?.data?.permisos || [];
                if (!Array.isArray(permisos) || (!permisos.includes("*") && !permisos.includes(permiso))) {
                    return _deny(res, responseType);
                }
            }
            return next();
        } catch (error) {
            return next(error);
        }
    };
};

module.exports.verificarSuperAdmin = function({ responseType = "html" }) {
    return (req, res, next) => {
        try {
            const emailConfigurado = (process.env.EMAIL_SUPER_ADMIN || "").trim().toLowerCase();
            const emailSesion = typeof req.session?.data?.email === "string" ? req.session.data.email.trim().toLowerCase() : "";
            if (req.session?.data?.soporte || !emailConfigurado || !emailSesion || emailConfigurado !== emailSesion) return _deny(res, responseType);

            return next();
        } catch (error) {
            return next(error);
        }
    };
};
