const session = require("express-session");
const MongoStore = require("connect-mongo").default;

const MONGO_URI = process.env.MONGO_URI;
const SESSION_SECRET = process.env.SESSION_SECRET;
const SESSION_MAXAGE = Number(process.env.SESSION_MAXAGE) || 1000 * 60 * 60 * 24 * 30; //30 días
const ES_PRODUCCION = process.env.NODE_ENV === "production";

if (!SESSION_SECRET?.trim()) throw new Error("Falta configurar SESSION_SECRET");

module.exports = session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    rolling: true, //actualiza la fecha de expiracion con cada request
    cookie: {
        maxAge: SESSION_MAXAGE,
        sameSite: "lax",
        secure: ES_PRODUCCION
    },
    store: MongoStore.create({
        mongoUrl: MONGO_URI,
        touchAfter: 60 * 60 //como maximo actualiza la expiracion persistida una vez por hora
    })
});
