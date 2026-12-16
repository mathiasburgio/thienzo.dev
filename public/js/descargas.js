const CLAVE_TEMA = "thienzo-theme";

function crearDescarga(descarga){
    const tarjeta = document.createElement("article");
    tarjeta.className = "service-item";
    const contenido = document.createElement("div");
    const titulo = document.createElement("h2");
    titulo.innerHTML = descarga.name;
    contenido.append(titulo);

    if(typeof descarga.description === "string" && descarga.description.trim()){
        const descripcion = document.createElement("p");
        descripcion.innerHTML = descarga.description;
        contenido.append(descripcion);
    }

    const enlace = document.createElement("a");
    enlace.className = "btn btn-dark";
    enlace.href = descarga.url;
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
    enlace.textContent = "Descargar";
    tarjeta.append(contenido, enlace);
    return tarjeta;
}

async function cargarDescargas(){
    const listado = document.getElementById("downloads-list");
    try{
        const { default: datos } = await import("/uploads/data/enlaces-descarga.js");
        if(!Array.isArray(datos)) throw new Error("El archivo de enlaces tiene un formato inválido.");
        const descargas = datos.filter(descarga => {
            if(!descarga || descarga.hide === true || typeof descarga.name !== "string" || !descarga.name.trim() || typeof descarga.url !== "string") return false;
            try{
                const url = new URL(descarga.url);
                return url.protocol === "https:" || url.protocol === "http:";
            }catch(error){
                return false;
            }
        });
        listado.replaceChildren();
        if(!descargas.length){
            const estado = document.createElement("p");
            estado.className = "service-list-status";
            estado.textContent = "No hay descargas disponibles por el momento.";
            listado.append(estado);
            return;
        }
        descargas.forEach(descarga => listado.append(crearDescarga(descarga)));
    }catch(error){
        const estado = document.createElement("p");
        estado.className = "service-list-status error";
        estado.setAttribute("role", "status");
        estado.textContent = "No se pudieron cargar las descargas.";
        listado.replaceChildren(estado);
    }
}

function aplicarTema(tema){
    const valor = tema === "dark" || (tema !== "light" && document.documentElement.dataset.theme === "dark") ? "dark" : "light";
    document.documentElement.dataset.theme = valor;
    document.getElementById("dark-mode").checked = valor === "dark";
}

try{
    aplicarTema(localStorage.getItem(CLAVE_TEMA));
}catch(error){
    aplicarTema(document.documentElement.dataset.theme);
}

document.getElementById("dark-mode").addEventListener("change", event => {
    const tema = event.target.checked ? "dark" : "light";
    aplicarTema(tema);
    try{ localStorage.setItem(CLAVE_TEMA, tema); }catch(error){}
});

cargarDescargas();
