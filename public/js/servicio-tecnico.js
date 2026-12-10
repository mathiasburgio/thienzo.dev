const CLAVE_TEMA = "thienzo-theme";
const FORMATEADOR_PRECIO = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });

function crearServicio(servicio){
    const tarjeta = document.createElement("article");
    tarjeta.className = "service-item";

    const contenido = document.createElement("div");
    const titulo = document.createElement("h3");
    titulo.textContent = servicio.name;
    contenido.append(titulo);

    if(typeof servicio.description === "string" && servicio.description.trim()){
        const descripcion = document.createElement("p");
        descripcion.innerHTML = servicio.description;
        contenido.append(descripcion);
    }
    if(typeof servicio.details === "string" && servicio.details.trim()){
        const detalle = document.createElement("div");
        detalle.className = "service-item-subdetail";
        detalle.innerHTML = servicio.details;
        contenido.append(detalle);
    }

    const precio = document.createElement("strong");
    precio.textContent = typeof servicio.price === "number" && Number.isFinite(servicio.price) && servicio.price >= 0
        ? "$" + FORMATEADOR_PRECIO.format(servicio.price)
        : "Consultar";
    if(typeof servicio.priceUnit === "string" && servicio.priceUnit.trim()){
        const unidad = document.createElement("small");
        unidad.textContent = servicio.priceUnit.trim();
        precio.append(unidad);
    }

    tarjeta.append(contenido, precio);
    return tarjeta;
}

async function cargarServicios(){
    const listado = document.getElementById("service-list");
    try{
        const respuesta = await fetch("/uploads/data/inicio-asistencia.json", { cache: "no-cache" });
        if(!respuesta.ok) throw new Error("No se pudo cargar el listado de servicios.");
        const datos = await respuesta.json();
        if(!Array.isArray(datos)) throw new Error("El archivo de servicios tiene un formato inválido.");

        const servicios = datos.filter(servicio => servicio && servicio.hide !== true && typeof servicio.name === "string" && servicio.name.trim());
        listado.replaceChildren();
        if(!servicios.length){
            const estado = document.createElement("p");
            estado.className = "service-list-status";
            estado.textContent = "No hay trabajos publicados por el momento.";
            listado.append(estado);
            return;
        }
        servicios.forEach(servicio => listado.append(crearServicio(servicio)));
    }catch(error){
        const estado = document.createElement("p");
        estado.className = "service-list-status error";
        estado.setAttribute("role", "status");
        estado.textContent = error.message || "No se pudieron cargar los trabajos y tarifas.";
        listado.replaceChildren(estado);
    }
}

function aplicarTema(tema){
    const valor = tema === "dark" || (tema !== "light" && document.documentElement.dataset.theme === "dark") ? "dark" : "light";
    document.documentElement.dataset.theme = valor;
    const selector = document.getElementById("dark-mode");
    if(selector) selector.checked = valor === "dark";
}

try{
    aplicarTema(localStorage.getItem(CLAVE_TEMA));
}catch(error){
    aplicarTema(document.documentElement.dataset.theme);
}

document.addEventListener("DOMContentLoaded", () => {
    cargarServicios();
    inicializarContacto(new Modal());
    aplicarTema(document.documentElement.dataset.theme);
    document.getElementById("dark-mode").addEventListener("change", event => {
        const tema = event.target.checked ? "dark" : "light";
        aplicarTema(tema);
        try{ localStorage.setItem(CLAVE_TEMA, tema); }catch(error){}
    });

    const anio = document.getElementById("currentYear");
    if(anio) anio.textContent = new Date().getFullYear();
});

window.addEventListener("storage", event => {
    if(event.key === CLAVE_TEMA) aplicarTema(event.newValue || document.documentElement.dataset.theme);
});
