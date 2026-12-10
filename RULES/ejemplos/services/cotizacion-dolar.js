const cron = require("node-cron");
const registros = require("./registros");

const DOLAR_API_URL = "https://dolarapi.com/v1/dolares";
const LLAVE_COTIZACIONES = "cotizaciones_dolar";

module.exports.obtenerCotizacion = async function(){
    return await registros.getRegistro(LLAVE_COTIZACIONES);
};

// Cada tres horas consulta las cotizaciones argentinas del dólar y guarda la última respuesta.
cron.schedule("0 */3 * * *", async ()=>{
    try{
        const respuesta = await fetch(DOLAR_API_URL, { signal: AbortSignal.timeout(15000) });
        if(!respuesta.ok) throw new Error(`DolarApi respondió HTTP ${respuesta.status}`);

        const cotizaciones = await respuesta.json();
        if(!Array.isArray(cotizaciones) || cotizaciones.length === 0 || !cotizaciones.some(cotizacion =>
            typeof cotizacion?.venta === "number" && Number.isFinite(cotizacion.venta) && cotizacion.venta > 0
        )) throw new Error("DolarApi no devolvió cotizaciones válidas");

        await registros.setRegistro(LLAVE_COTIZACIONES, {
            fuente: "DolarApi",
            fechaConsulta: new Date(),
            cotizaciones,
        }, "mixed");
    }catch(error){
        console.error("Error al actualizar las cotizaciones del dólar:", error.message || error);
    }
});
