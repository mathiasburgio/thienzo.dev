const { setTimeout: esperar } = require("node:timers/promises");
const mongoose = require("mongoose");

const REINTENTO_MS = 5000;
const ERRORES_DE_CONEXION = new Set([
    "MongooseServerSelectionError", "MongoServerSelectionError", "MongoNetworkError", "MongoNetworkTimeoutError",
]);
let dbConnection;
let soporteTransaccionesMongo = false;

async function _conectar(){
    while(true){
        try{
            const conexion = await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: REINTENTO_MS });
            const hello = await mongoose.connection.db.admin().command({ hello: 1 });
            soporteTransaccionesMongo = Boolean(hello.setName || hello.msg === "isdbgrid");

            console.log('MongoDB connected successfully');
            if (!soporteTransaccionesMongo) {
                console.warn("MongoDB no es replica set ni cluster: las operaciones se ejecutarán sin transacción multidocumento.");
            }

            return conexion;
        }catch(error){
            if(!ERRORES_DE_CONEXION.has(error.name)) throw error;

            await mongoose.disconnect();
            console.warn("MongoDB todavía no está disponible. Se reintentará la conexión en cinco segundos.");
            await esperar(REINTENTO_MS);
        }
    }
}

module.exports.connectDB = async function(){
    if(!dbConnection){
        dbConnection = _conectar().catch(error => {
            dbConnection = undefined;
            throw error;
        });
    }

    return dbConnection;
};

module.exports.checkDatabase = (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
            error: "Database not ready"
        });
    }
    next();
};

module.exports.ejecutarTransaccion = async function(accion){
    await module.exports.connectDB();
    if (!soporteTransaccionesMongo) {
        return await accion(null);
    }

    const session = await mongoose.startSession();
    let resultado;
    try{
        await session.withTransaction(async()=>{
            resultado = await accion(session);
        });
        return resultado;
    }finally{
        await session.endSession();
    }
};

module.exports.consultaTenant = function(model, sessionData, tenantIdKey){
    if(typeof tenantIdKey !== "string" || tenantIdKey.includes(".") || !model?.schema?.path(tenantIdKey)){
        throw new Error("El campo del tenant debe existir al nivel principal del modelo.");
    }

    const identidad = sessionData?.[tenantIdKey];
    if(!identidad) throw new Error("Emprendimiento no válido.");

    const filtro = query => ({...query, [tenantIdKey]: { $eq: identidad }});
    const proteger = update => {
        if(Array.isArray(update)) throw new Error("Las actualizaciones mediante pipeline no están permitidas en consultaTenant.");
        const copia = {...update};
        for(const campo of Object.keys(copia)){
            if(campo === tenantIdKey || campo.startsWith(tenantIdKey + ".")) delete copia[campo];
        }
        for(const [operador, valores] of Object.entries(copia)){
            if(!operador.startsWith("$") || !valores || typeof valores !== "object" || Array.isArray(valores)) continue;
            copia[operador] = {...valores};
            for(const [campo, destino] of Object.entries(valores)){
                if(campo === tenantIdKey || campo.startsWith(tenantIdKey + ".") ||
                    (operador === "$rename" && typeof destino === "string" &&
                        (destino === tenantIdKey || destino.startsWith(tenantIdKey + ".")))){
                    delete copia[operador][campo];
                }
            }
        }
        return copia;
    };
    
    return {
        countDocuments: (query, ...args) => model.countDocuments(filtro(query), ...args),
        find: (query, ...args) => model.find(filtro(query), ...args),
        findOne: (query, ...args) => model.findOne(filtro(query), ...args),
        create: async (data, options = {}) => {
            const documento = new model({...data, [tenantIdKey]: identidad});
            await documento.save(options);
            return documento;
        },
        findOneAndUpdate: (query, update, ...args) => model.findOneAndUpdate(filtro(query), proteger(update), ...args),
        updateOne: (query, update, ...args) => model.updateOne(filtro(query), proteger(update), ...args),
        updateMany: (query, update, ...args) => model.updateMany(filtro(query), proteger(update), ...args),
        deleteOne: (query, ...args) => model.deleteOne(filtro(query), ...args),
        deleteMany: (query, ...args) => model.deleteMany(filtro(query), ...args)
    };
};
