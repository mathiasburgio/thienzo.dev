const Contador = require("../models/contadores.js");

//dado una llave, devuelve el valor
module.exports.getContador = async function(llave){
    let registro = await Contador.findOne({ llave: llave }).lean();
    return registro ? registro.valor : 0;
};

//dada una llave se modifica el valor.
//valor= "incr" suma 1
//valor= "decr" decrece 1
//valor= "+###" suma al valor actual
//valor= "-###" resta al valor actual
//valor=Number(###) aplica el valor asignado
module.exports.setContador = async function(llave, valor="incr", { session } = {}){
    const options = {new: true, upsert: true, session};

    //1. actualizo mongo
    if(typeof valor == "string" && (valor[0] == "+" || valor[0] == "-")){
        if(/^[+-]\d+(?:\.\d+)?$/.test(valor) == false) throw "Valor no válido para contador";
        let signo = valor[0];
        let aux = Number(valor.substring(1));
        if(signo == "-") aux = -aux;
        if(Number.isFinite(aux) == false) throw "Valor no válido para contador";

        let resp = await Contador.findOneAndUpdate(
            { llave: llave },
            { $inc: { valor: aux } },
            options
        );
        valor = resp.valor;
    }else if(valor === "incr"){
        //1.1 incremento en 1 el valor
        let resp = await Contador.findOneAndUpdate(
            { llave: llave },
            { $inc: { valor: 1 } },
            options
        );
        valor = resp.valor;
    }else if(valor === "decr"){
        //1.1 decremento en 1 el valor
        let resp = await Contador.findOneAndUpdate(
            { llave: llave },
            { $inc: { valor: -1 } },
            options
        );
        valor = resp.valor;
    }else if(typeof valor === "string" && /^\d+(?:\.\d+)?$/.test(valor)){
        valor = Number(valor);
        if(Number.isFinite(valor) == false) throw "Valor no válido para contador";
        let resp = await Contador.findOneAndUpdate(
            { llave: llave },
            { $set: { valor: valor } },
            options
        );
        valor = resp.valor;
    }else if(typeof valor === "number"){
        if(Number.isFinite(valor) == false) throw "Valor no válido para contador";
        //1.2 seteo el valor especifico
        let resp = await Contador.findOneAndUpdate(
            { llave: llave },
            { $set: { valor: valor } },
            options
        );
        valor = resp.valor;
    }else{
        throw "Valor no válido para contador";
    }
    //3. devuelvo el valor actualizado
    return valor;
};

// Aplica el total calculado sin pisar un valor más reciente de otro proceso.
module.exports.establecerMinimoContador = async function(llave, valor){
    if(!Number.isFinite(valor)) throw "Valor no válido para contador";

    await Contador.updateOne({ llave }, { $max: { valor } }, { upsert: true });
};
