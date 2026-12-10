const CLAVE_TEMA = "thienzo-theme";
const FORMATO_PRECIO = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

function aplicarTema(tema){
    const valor = tema === "dark" || (tema !== "light" && document.documentElement.dataset.theme === "dark") ? "dark" : "light";
    document.documentElement.dataset.theme = valor;
    const selector = document.getElementById("dark-mode");
    if(selector) selector.checked = valor === "dark";
}

async function cargarCatalogo(){
    const listado = document.getElementById("catalog-products");
    const estado = document.getElementById("catalog-status");

    try{
        const respuesta = await fetch("/uploads/data/hardware.json", { cache: "no-cache" });
        if(!respuesta.ok) throw new Error("No se pudo cargar el catálogo");
        const datos = await respuesta.json();
        if(!Array.isArray(datos)) throw new Error("Formato de catálogo inválido");

        const productos = datos.filter(producto => producto && producto.hide !== true && typeof producto.name === "string" && producto.name.trim());
        productos.sort((a, b) => obtenerPosicion(a) - obtenerPosicion(b));
        listado.replaceChildren();
        if(!productos.length){
            estado.textContent = "Pronto vas a encontrar productos disponibles en el catálogo.";
            return;
        }
        productos.forEach(producto => listado.appendChild(crearTarjeta(producto)));
        estado.hidden = true;
    }catch(error){
        estado.textContent = "No pudimos cargar el catálogo en este momento. Por favor, intentá de nuevo más tarde.";
    }
}

function obtenerPosicion(producto){
    return typeof producto.position === "number" && Number.isFinite(producto.position) ? producto.position : 100;
}

function crearTarjeta(producto){
    const tarjeta = document.createElement("article");
    tarjeta.className = "catalog-card";
    const portada = document.createElement("div");
    portada.className = "catalog-image";
    const icono = document.createElement("i");
    icono.className = "fa-solid fa-desktop";
    icono.setAttribute("aria-hidden", "true");
    portada.appendChild(icono);

    if(typeof producto.image === "string" && producto.image.trim()){
        try{
            const url = new URL(producto.image, window.location.href);
            if(["http:", "https:"].includes(url.protocol)){
                const fondo = document.createElement("img");
                fondo.className = "catalog-image-backdrop";
                fondo.src = url.href;
                fondo.alt = "";
                fondo.setAttribute("aria-hidden", "true");
                fondo.loading = "lazy";

                const imagen = document.createElement("img");
                imagen.className = "catalog-image-main";
                imagen.src = url.href;
                imagen.alt = producto.imageAlt || producto.name;
                imagen.loading = "lazy";
                imagen.addEventListener("error", () => portada.replaceChildren(icono));
                portada.replaceChildren(fondo, imagen);
            }
        }catch(error){}
    }

    const contenido = document.createElement("div");
    contenido.className = "catalog-card-body";
    const nombre = document.createElement("h3");
    nombre.innerHTML = producto.name;
    contenido.appendChild(nombre);
    if(producto.description){
        const descripcion = document.createElement("div");
        descripcion.className = "catalog-description";
        descripcion.innerHTML = producto.description;
        contenido.appendChild(descripcion);
    }
    const precio = document.createElement("strong");
    precio.className = "catalog-price";
    precio.textContent = typeof producto.price === "number" && Number.isFinite(producto.price) && producto.price >= 0 ? FORMATO_PRECIO.format(producto.price) : "Consultar precio";
    contenido.appendChild(precio);
    if(producto.clarification){
        const aclaracion = document.createElement("div");
        aclaracion.className = "catalog-clarification";
        aclaracion.innerHTML = producto.clarification;
        contenido.appendChild(aclaracion);
    }
    tarjeta.append(portada, contenido);
    return tarjeta;
}

try{
    aplicarTema(localStorage.getItem(CLAVE_TEMA));
}catch(error){
    aplicarTema(document.documentElement.dataset.theme);
}

document.addEventListener("DOMContentLoaded", () => {
    inicializarContacto(new Modal());
    aplicarTema(document.documentElement.dataset.theme);
    document.getElementById("dark-mode").addEventListener("change", event => {
        const tema = event.target.checked ? "dark" : "light";
        aplicarTema(tema);
        try{ localStorage.setItem(CLAVE_TEMA, tema); }catch(error){}
    });
    cargarCatalogo();
});

window.addEventListener("storage", event => {
    if(event.key === CLAVE_TEMA) aplicarTema(event.newValue || document.documentElement.dataset.theme);
});
