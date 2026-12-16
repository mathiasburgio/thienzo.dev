export const CLAVE_DATOS = "thienzo-presupuestador";
export const ESTADOS = { presupuestado: "Presupuestado", aprobado: "Aprobado", finalizado: "Finalizado" };
export const TIPOS = { producto: "Producto", servicio: "Servicio", adicional: "Adicional", manual: "Manual" };
export const PLAZOS = { inmediata: "Inmediata", coordinar: "A coordinar" };
export const MONEDA = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });
export const CANTIDAD = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 3 });

export const PERFIL_VACIO = {
    responsable: "", empresa: "", direccion: "", telefono: "", web: "", alias: "", titular: "", logo: "",
};
export const PRESUPUESTO_VACIO = {
    numero: "", estado: "presupuestado", cliente: "", telefono: "", direccion: "",
    plazo: "coordinar",
};
export const DATOS_INICIALES = {
    version: 1, bienvenidaVista: false, perfil: PERFIL_VACIO, catalogo: [], presupuestos: [],
};

const COSTO_VALIDO = valor => Number.isFinite(valor) && valor >= 0 && valor <= 999999999;
const ID_VALIDO = valor => typeof valor === "string" && /^[a-f0-9]{32}$/.test(valor);
const LOGO_VALIDO = valor => valor === "" || (
    texto(400000)(valor) && /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(valor)
);

const CAMPOS_PERFIL = {
    responsable: texto(150), empresa: texto(150), direccion: texto(200), telefono: texto(40),
    web: texto(250), alias: texto(100), titular: texto(150), logo: LOGO_VALIDO,
};
const CAMPOS_ITEM = {
    id: ID_VALIDO, tipo: valor => ["producto", "servicio", "adicional"].includes(valor),
    detalle: requerido(400), costo: COSTO_VALIDO, margen: valor => Number.isFinite(valor) && valor >= 0 && valor <= 999999,
    precio: COSTO_VALIDO, unidad: requerido(24),
};
const CAMPOS_LINEA = {
    tipo: opcion(TIPOS), origen: valor => valor === null || ID_VALIDO(valor), detalle: requerido(400),
    precio: COSTO_VALIDO, cantidad: valor => Number.isFinite(valor) && valor >= 0.001 && valor <= 999999,
    unidad: requerido(24),
};
const CAMPOS_PRESUPUESTO = {
    id: ID_VALIDO, numero: requerido(30), estado: opcion(ESTADOS),
    cliente: texto(150), telefono: texto(40), direccion: texto(200),
    plazo: opcion(PLAZOS), lineas: valor => Array.isArray(valor) && valor.length > 0 && valor.every(linea => validarObjeto(linea, CAMPOS_LINEA)
        && (linea.tipo !== "adicional" || linea.cantidad === 1)),
    creado: valor => Number.isSafeInteger(valor) && valor > 0 && valor <= 8640000000000000,
    actualizado: valor => Number.isSafeInteger(valor) && valor > 0 && valor <= 8640000000000000,
};

function texto(maximo){
    return valor => typeof valor === "string" && valor.length <= maximo;
}

function requerido(maximo){
    return valor => typeof valor === "string" && valor.length <= maximo && valor.trim().length > 0;
}

function opcion(opciones){
    return valor => typeof valor === "string" && Object.hasOwn(opciones, valor);
}

function validarObjeto(objeto, campos){
    return objeto !== null && typeof objeto === "object" && !Array.isArray(objeto)
        && Object.keys(objeto).length === Object.keys(campos).length
        && Object.entries(campos).every(([campo, validar]) => Object.hasOwn(objeto, campo) && validar(objeto[campo]));
}

export function claveBusqueda(valor){
    return valor.trim().toLocaleLowerCase("es-AR").normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

export function prepararDatos(contenido){
    const datos = JSON.parse(contenido);
    const presupuestos = Array.isArray(datos?.presupuestos)
        ? datos.presupuestos.map(({ trabajo, fecha, hora, factura, ...presupuesto }) => ({
            ...presupuesto,
            plazo: presupuesto.plazo ?? "coordinar",
            creado: presupuesto.creado ?? presupuesto.actualizado,
        }))
        : datos?.presupuestos;
    if(datos?.version !== 1 || typeof datos.bienvenidaVista !== "boolean" || !validarObjeto(datos.perfil, CAMPOS_PERFIL)
        || !Array.isArray(datos.catalogo) || !datos.catalogo.every(item => validarObjeto(item, CAMPOS_ITEM))
        || !Array.isArray(presupuestos) || !presupuestos.every(validarPresupuesto)){
        throw new Error("El archivo no tiene el formato de un respaldo del presupuestador.");
    }
    const idsCatalogo = new Set(datos.catalogo.map(item => item.id));
    const idsPresupuestos = new Set(presupuestos.map(item => item.id));
    const numeros = new Set(presupuestos.map(item => claveBusqueda(item.numero)));
    if(idsCatalogo.size !== datos.catalogo.length || idsPresupuestos.size !== presupuestos.length || numeros.size !== presupuestos.length){
        throw new Error("El respaldo contiene registros duplicados.");
    }
    return { version: datos.version, bienvenidaVista: datos.bienvenidaVista, perfil: datos.perfil, catalogo: datos.catalogo, presupuestos };
}

export function validarPresupuesto(presupuesto){
    return validarObjeto(presupuesto, CAMPOS_PRESUPUESTO)
        && Number.isSafeInteger(totalPresupuesto(presupuesto.lineas));
}

export function crearId(){
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("");
}

export function subtotalLinea(linea){
    const precioCentavos = Math.round(Number(linea.precio) * 100);
    const cantidadMilesimas = Math.round(Number(linea.cantidad) * 1000);
    // Separar la parte entera evita multiplicar centavos por toda la cantidad en milésimas.
    return precioCentavos * Math.floor(cantidadMilesimas / 1000) + Math.round(precioCentavos * (cantidadMilesimas % 1000) / 1000);
}

export function totalPresupuesto(lineas){
    return lineas.reduce((total, linea) => total + subtotalLinea(linea), 0);
}

