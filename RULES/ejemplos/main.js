//1. cargo las variables de entorno
process.loadEnvFile();

//2. hago los require necesarios
//2.1 requiere de node (módulos nativos)
const http = require("http");
const fs = require("fs");
const express = require("express")
const app = express();
const path = require("path");

//2.2 require de utils/services
const { connectDB } = require('./services/db-mongo.js');
const utils = require("./services/utils.js")
// require("./services/cotizacion-dolar.js"); // Importar si el proyecto utiliza cotizaciones del dólar.

//2.3 require de middlewares
const sessionMiddleware = require("./middlewares/session.js");
const seguridadMiddleware = require("./middlewares/seguridad-helmet.js");
const { createLimit } = require("./middlewares/rate-limit.js");
const { verificarPermisos } = require("./middlewares/permisos.js");

//2.4 require de controladores
//aqui se podrian cargar controladores requeridos para este archivo. Por ejemplo usuarios.js para ser utilizados en primordial y/o en el middleware global

//3. configuro middlewares: proxy, session, body-parser, ejs, etc.
if(process.env.NODE_ENV == "production") app.set('trust proxy', 2); //esto para cloudflare + nginx
app.use(express.json({ limit: '3mb' }));
app.use(express.urlencoded({ extended: true, limit: '3mb' }));
app.use(sessionMiddleware);
app.use(seguridadMiddleware);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "public", "views"));

//4. asigno rutas estaticas (salida rapida)
app.use("/css", express.static( path.join(__dirname, "/public/css") ));
app.use("/js", express.static( path.join(__dirname + "/public/js") ));
app.use("/html/", express.static( path.join(__dirname, "/public/views/html/") ));
app.use("/resources", express.static( path.join(__dirname + "/public/resources") ));
app.use("/printables", express.static( path.join(__dirname + "/public/views/printables") ));


//5. rate limit global
app.use(createLimit(300, 1));

//6. genero middlewares globales
app.use((req, res, next)=>{
    
    req.getInfo = () => {//ejemplo de middleware interno
        return {
            session: req.session?.data || null,
            ip: req.ip,
            userAgent: req.headers['user-agent'] || ''
        };
    }

    next();
})

//7. asigno rutas controladas del sistema
app.use( require("./routes/clientes") );


//8. agrego rutas globales (ping, 403, 404, check-session, terminos-y-condiciones, etc)
//para controlar si el servidor está activo
app.get(["/ping", "/health"], 
    createLimit(20, 1),
    (req, res)=> res.end("pong")
);

//verifica si tiene sesion activa
app.get("/check-session",
    createLimit(20, 1),
    (req, res)=> res.status(200).json({valid: Boolean(req.session?.data)})
);

//cierra la sesión y vuelve al inicio
function _cerrarSesion(req, res, next){
    if(!req.session) return res.redirect("/");
    req.session.destroy(err=>{
        if(err) return next(err);
        res.clearCookie("connect.sid");
        return res.redirect("/");
    });
}
app.get("/logout", createLimit(20, 1), _cerrarSesion);
app.post("/logout", createLimit(20, 1), _cerrarSesion);

//ruta para obtener información primordial del sistema
app.get("/primordial", 
    createLimit(20, 1),
    verificarPermisos({login: true, responseType: "json"}),
    async (req, res)=>{
        try{
            //devuelve información primordial del sistema. Ej datos del usuario, configuración del sistema, etc.
            res.end();
        }catch(err){
            console.error("Error al obtener primordial:", err);
            res.status(500).end("Error al obtener la información del sistema.");
        }
    }
)

//manejo de 403 (no autorizado)
app.get("/403", (req, res)=>{
    res.status(403).sendFile( path.join(__dirname, "public", "views", "html", "403.html") );
})

//manejo de 404
app.use((req, res, next) => {
    //res.status(404).send("Error 404 - Recurso no encontrado");
    res.status(404).sendFile( path.join(__dirname, "public", "views", "html", "404.html") )
})


//El servidor y los sockets se habilitan después de cargar los modelos.
connectDB().then(()=>{

    // Agrego los models a mongo
    fs.readdirSync(path.join(__dirname, "models")).forEach(file => {
        require("./models/" + file);
    });

    // Construyo un servidor http por si necesito manejar sockets luego
    const server = http.createServer(app);
    //socketManager.setServer(server, sessionMiddleware); <-- en caso de utilizar sockets

    // Inicia el servidor HTTP
    server.listen(Number(process.env.PORT) || 3000, ()=>{
        console.log(utils.formatearFecha(new Date(), "YYYY-MM-DD HH:mm") + " -> Escuchando en http://localhost:" + (process.env.PORT || 3000));
    });
}).catch(err=>{
    console.error("Error al iniciar el servidor:", err);
    process.exit(1);
})
