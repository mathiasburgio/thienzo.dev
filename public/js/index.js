const CLAVE_TEMA = "thienzo-theme";
const SECCIONES = [
    { id: "home-products", archivo: "inicio-productos.json", tipo: "producto" },
    { id: "home-projects", archivo: "inicio-proyectos.json", tipo: "proyecto" },
    { id: "home-lab", archivo: "inicio-laboratorio.json", tipo: "laboratorio" },
    { id: "home-posts", archivo: "inicio-publicaciones.json", tipo: "publicacion" },
    { id: "home-assistance", archivo: "inicio-asistencia.json", tipo: "asistencia" },
];

let modal;

function aplicarTema(tema){
    const valor = tema === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = valor;
    const selector = document.getElementById("dark-mode");
    if(selector) selector.checked = valor === "dark";
}

function obtenerUrlSegura(valor){
    if(typeof valor !== "string" || !valor.trim()) return null;
    try{
        const url = new URL(valor, window.location.href);
        return ["http:", "https:"].includes(url.protocol) ? url : null;
    }catch(error){
        return null;
    }
}

async function cargarSeccion(id, archivo, tipo){
    const contenedor = document.getElementById(id);
    try{
        const respuesta = await fetch("/uploads/data/" + archivo, { cache: "no-cache" });
        if(!respuesta.ok) throw new Error("No se pudo cargar la sección");
        const datos = await respuesta.json();
        if(!Array.isArray(datos)) throw new Error("Formato de sección inválido");

        const elementos = datos.filter(item => item && item.hide !== true && typeof item.name === "string" && item.name.trim());
        contenedor.replaceChildren();
        if(!elementos.length && tipo !== "asistencia"){
            $(contenedor).append($("<p>").addClass("content-status").text("Próximamente habrá contenido en esta sección."));
        }
        elementos.forEach(item => contenedor.appendChild(crearTarjeta(item, tipo)));
    }catch(error){
        contenedor.replaceChildren();
        $(contenedor).append($("<p>").addClass("content-status").text("No se pudo cargar esta sección. Intentá nuevamente más tarde."));
    }
}

function crearTarjeta(item, tipo){
    if(tipo === "asistencia"){
        const tarjeta = $("<article>").addClass("hardware service-row");
        const icono = $("<div>").addClass("hw-icon").append($("<i>").addClass("fa-solid fa-screwdriver-wrench").attr("aria-hidden", "true"));
        const descripcion = $("<div>").addClass("service-row-description").html(item.description || "");
        const contenido = $("<div>").append($("<h3>").text(item.name), descripcion);
        tarjeta.append(icono, contenido);
        const url = obtenerUrlSegura(item.url);
        if(url){
            const enlace = $("<a>").addClass("btn btn-light").attr("href", url.href).text("Más información ");
            if(url.origin !== window.location.origin) enlace.attr({ target: "_blank", rel: "noopener noreferrer" });
            tarjeta.append(enlace.append($("<i>").addClass("fa-solid fa-arrow-right").attr("aria-hidden", "true")));
        }
        return tarjeta[0];
    }

    const medios = Array.isArray(item.media) ? item.media.filter(medio => medio && ["image", "video"].includes(medio.type) && obtenerUrlSegura(medio.src)) : [];
    if(obtenerUrlSegura(item.image)) medios.unshift({ type: "image", src: item.image, alt: item.imageAlt || item.name });
    const imagen = medios.find(medio => medio.type === "image");
    const tieneVideo = medios.some(medio => medio.type === "video");
    const tarjeta = $("<a>").addClass("showcase-card").attr("href", "#modal");
    const portada = $("<div>").addClass("showcase-art");
    if(imagen){
        portada.append($("<img>").attr({ src: obtenerUrlSegura(imagen.src).href, alt: imagen.alt || item.name, loading: "lazy" }));
    }else{
        const icono = tieneVideo ? "fa-play" : tipo === "publicacion" ? "fa-image" : tipo === "laboratorio" ? "fa-flask" : "fa-code";
        portada.append($("<i>").addClass("fa-solid " + icono).attr("aria-hidden", "true"));
    }
    if(tieneVideo) portada.append($("<span>").addClass("showcase-play").attr("aria-hidden", "true").append($("<i>").addClass("fa-solid fa-play")));

    const contenido = $("<div>").addClass("showcase-body");
    const etiqueta = tipo === "publicacion" ? [item.source, item.format].filter(Boolean).join(" · ") : item.category;
    if(etiqueta) contenido.append($("<span>").addClass("tag").html(etiqueta));
    contenido.append(
        $("<h3>").text(item.name),
        $("<div>").addClass("showcase-description").html(item.description || "")
    );
    if(item.status) contenido.append($("<span>").addClass("showcase-status").html(item.status));
    contenido.append($("<span>").addClass("showcase-more").text("Ver detalles →"));
    tarjeta.append(portada, contenido).on("click", event => {
        event.preventDefault();
        mostrarDetalle(item, tipo);
    });
    return tarjeta[0];
}

function mostrarDetalle(item, tipo){
    modal.show({
        title: "Detalle",
        body: $("#modal-detalle").html(),
        size: "lg",
        onShow: () => {
            modal.element.find(".modal-title").text(item.name);
            const cuerpo = modal.element.find(".modal-body");
            const etiqueta = item.category || (tipo === "publicacion" ? [item.source, item.format].filter(Boolean).join(" · ") : "");
            if(etiqueta) cuerpo.append($("<p>").addClass("eyebrow").html(etiqueta));
            if(item.description) cuerpo.append($("<div>").addClass("detail-description").html(item.description));
            if(item.details) cuerpo.append($("<div>").addClass("detail-extra").html(item.details));
            if(item.status) cuerpo.append($("<p>").addClass("detail-status").html(item.status));

            const medios = Array.isArray(item.media) ? item.media.filter(medio => medio && ["image", "video"].includes(medio.type) && obtenerUrlSegura(medio.src)) : [];
            if(obtenerUrlSegura(item.image)) medios.unshift({ type: "image", src: item.image, alt: item.imageAlt || item.name });
            medios.forEach(medio => {
                const url = obtenerUrlSegura(medio.src);
                const figura = $("<figure>").addClass("detail-media");
                let contenido;
                if(medio.type === "image"){
                    contenido = $("<img>").attr({ src: url.href, alt: medio.alt || item.name, loading: "lazy" });
                }else{
                    const host = url.hostname.toLowerCase().replace(/^www\./, "");
                    let id = host === "youtu.be" ? url.pathname.split("/")[1] : "";
                    if(host === "youtube.com" || host === "m.youtube.com") id = url.searchParams.get("v") || (/^\/(?:embed|shorts)\/([^/]+)/.exec(url.pathname) || [])[1];
                    let insercion = id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? "https://www.youtube-nocookie.com/embed/" + id : null;
                    if(host === "vimeo.com" || host === "player.vimeo.com"){
                        id = (/\/(?:video\/)?(\d+)\/?$/.exec(url.pathname) || [])[1];
                        if(id) insercion = "https://player.vimeo.com/video/" + id;
                    }
                    contenido = insercion
                        ? $("<iframe>").attr({ src: insercion, title: medio.alt || "Video de " + item.name, loading: "lazy", allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share", allowfullscreen: "", referrerpolicy: "strict-origin-when-cross-origin" })
                        : $("<video>").attr({ src: url.href, controls: "", preload: "metadata", "aria-label": medio.alt || "Video de " + item.name });
                }
                figura.append(contenido);
                if(medio.caption) figura.append($("<figcaption>").html(medio.caption));
                cuerpo.append(figura);
            });

            const url = obtenerUrlSegura(item.url);
            if(url){
                const enlace = $("<a>").addClass("btn btn-dark detail-link").attr("href", url.href).text(tipo === "publicacion" ? "Ver publicación" : "Visitar sitio");
                if(url.origin !== window.location.origin) enlace.attr({ target: "_blank", rel: "noopener noreferrer" });
                cuerpo.append(enlace);
            }
        },
        onHidden: () => modal.element.find(".modal-body").empty(),
    });
}

// Aplicar el tema antes de mostrar la página evita un cambio de color al cargar.
try{
    aplicarTema(localStorage.getItem(CLAVE_TEMA));
}catch(error){
    aplicarTema("light");
}

document.addEventListener("DOMContentLoaded", () => {
    modal = new Modal();
    modal.element.find(".btn-close").attr("aria-label", "Cerrar");
    aplicarTema(document.documentElement.dataset.theme);
    document.getElementById("dark-mode").addEventListener("change", event => {
        const tema = event.target.checked ? "dark" : "light";
        aplicarTema(tema);
        try{ localStorage.setItem(CLAVE_TEMA, tema); }catch(error){}
    });

    inicializarContacto(modal);
    SECCIONES.forEach(seccion => cargarSeccion(seccion.id, seccion.archivo, seccion.tipo));
});

window.addEventListener("storage", event => {
    if(event.key === CLAVE_TEMA) aplicarTema(event.newValue);
});
