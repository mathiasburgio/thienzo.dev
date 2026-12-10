if(!["habilitar", "deshabilitar"].includes(process.argv[2]) || !process.argv[3]){
    console.log("Uso:");
    console.log("  npm run usuario:habilitar -- correo@ejemplo.com contraseña");
    console.log("  npm run usuario:deshabilitar -- correo@ejemplo.com");
    console.log("La contraseña solo se necesita para crear un usuario nuevo.");
    process.exit(1);
}

process.loadEnvFile();

const mongoose = require("mongoose");
const { connectDB } = require("../services/db-mongo");
const utils = require("../services/utils");
const Usuario = require("../models/usuarios");

async function _ejecutar(){
    const [accion, emailIngresado, contrasena] = process.argv.slice(2);
    const email = (emailIngresado || "").trim().toLowerCase();
    if(!["habilitar", "deshabilitar"].includes(accion) || !utils.validateString(email, "email")){
        throw new Error("Indicá una acción válida y un correo electrónico válido.");
    }

    try{
        await connectDB();

        const habilitar = accion === "habilitar";
        const usuario = await Usuario.findOneAndUpdate(
            { email, habilitado: { $ne: habilitar } },
            { $set: { habilitado: habilitar } },
            { returnDocument: "after" },
        ).select("-contrasena").lean();
        if(usuario){
            console.log(habilitar ? "Usuario habilitado." : "Usuario deshabilitado.");
        }else if(await Usuario.exists({ email })){
            console.log(habilitar ? "El usuario ya se encuentra habilitado." : "El usuario ya se encuentra deshabilitado.");
        }else if(!habilitar){
            console.log("El usuario no existe. No se realizaron cambios.");
        }else{
            if(!utils.validateString(contrasena, "password")) throw new Error("La contraseña debe tener entre 8 y 64 caracteres y hasta 72 bytes UTF-8.");

            const hash = await utils.getPasswordHash(contrasena);
            await Usuario.create({ email, contrasena: hash, habilitado: true });
            console.log("Usuario creado y habilitado.");
        }
    }finally{
        await mongoose.disconnect();
    }
}

_ejecutar().catch(error=>{
    console.error(error.message);
    process.exitCode = 1;
});
