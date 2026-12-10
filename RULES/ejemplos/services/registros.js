const Registro = require("../models/registros.js");

//dado una llave, devuelve el valor
module.exports.getRegistro = async function(llave) {
    const registro = await Registro.findOne({ llave }).lean();
    if (!registro) return null;
    if (registro.tipo === "number") return registro.valorNumber;
    if (registro.tipo === "string") return registro.valorString;
    if (registro.tipo === "mixed") return registro.valorMixed;
};

module.exports.setRegistro = async function(llave, valor, tipo = "mixed") {
    const obj = await Registro.findOne({ llave });

    if (obj) {
        //modificacion
        if (obj.tipo === "number") obj.valorNumber = Number(valor);
        else if (obj.tipo === "string") obj.valorString = valor.toString();
        else if (obj.tipo === "mixed") obj.valorMixed = valor;
        await obj.save();
    } else {
        //nuevo
        const aux = { llave, tipo };
        if (tipo === "number") aux.valorNumber = Number(valor);
        else if (tipo === "string") aux.valorString = valor.toString();
        else if (tipo === "mixed") aux.valorMixed = valor;
        await Registro.create(aux);
    }

    return true;
};
