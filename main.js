const express = require("express")
const app = express();
const session = require("express-session");
const bodyParser = require("body-parser");
const path = require("path");
const cors = require("cors");
const archivosRouter = require("./routes/archivos.js");
process.loadEnvFile();

app.use(session({
    secret: "secret monkey",
    resave: false,
    saveUninitialized: false,
    rolling: true, //actualiza la fecha de expiracion con cada request
    cookie: {
        maxAge : Number(process.env?.SESSION_MAXAGE) || (1000 * 60 * 60 * 24 * 30),//30 días
        sameSite: "lax",
        secure : !(process.env.NODE_ENV == 'development') // true ssl
    },
    /* store: MongoStore.create({
        mongoUrl: process.env.MONGO_URI + "_sessions",
        touchAfter: 60 * 60 //como maximo actualiza la expiracion persistida una vez por hora
    }) */
}));

//rate limit global
//app.use(middlewares.createRateLimit(300, 1));

//limite bodyparser
app.use(bodyParser.json({ limit: '3mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '3mb' }));

//motor de templates
app.set("view engine", "ejs");

//routes
//app.use( require("./routes/index") );
app.use("/archivos", archivosRouter);
app.use("/css", express.static(path.join(__dirname, "public/css")));
app.use('/resources', express.static(path.join(__dirname, 'public/resources')));
app.use('/js', express.static(path.join(__dirname, 'public/js')));
app.use('/html', express.static(path.join(__dirname, 'public/views/html')));
app.use('/printables', express.static(path.join(__dirname, 'public/views/printables')));
app.use('/uploads/data', express.static(path.join(__dirname, 'uploads/data')));
app.use('/uploads/images', express.static(path.join(__dirname, 'uploads/images')));
app.use('/mi-laboratorio', express.static(path.join(__dirname, 'mi-laboratorio')));

//ping
app.get("/ping", (req, res) => {
    res.send("pong");
});

//index
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public/views/html/index.html"));
});

//productos
app.get(["/productos", "/hardware"], (req, res) => {
    res.sendFile(path.join(__dirname, "public/views/html/hardware.html"));
});

//servicio técnico
app.get("/servicio-tecnico", (req, res) => {
    res.sendFile(path.join(__dirname, "public/views/html/servicio-tecnico.html"));
});

//descargas
app.get("/descargas", (req, res) => {
    res.sendFile(path.join(__dirname, "public/views/html/descargas.html"));
});

//presupuestador
app.get("/presupuestador", (req, res) => {
    res.sendFile(path.join(__dirname, "public/views/html/presupuestador.html"));
});

//manejo de 404
app.use((req, res, next) => {
    //res.status(404).send("Error 404 - Recurso no encontrado");
    res.status(404).sendFile(path.join(__dirname, "public/views/html/404.html"));
})

app.listen(process.env.PORT || 3000, () => {
    console.log("Servidor iniciado en puerto " + (process.env.PORT || 3000));
});
