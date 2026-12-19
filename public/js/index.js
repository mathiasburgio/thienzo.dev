const CLAVE_TEMA = "thienzo-theme";
const DOMINIO_PUBLICO = "https://thienzo.dev";
const SECCIONES = [
    { id: "home-products", archivo: "inicio-productos.js", tipo: "producto" },
    { id: "home-projects", archivo: "inicio-proyectos.js", tipo: "proyecto" },
    { id: "home-lab", archivo: "inicio-laboratorio.js", tipo: "laboratorio" },
    { id: "home-posts", archivo: "inicio-publicaciones.js", tipo: "publicacion" },
];

let modal;

function aplicarTema(tema){
    const valor = tema === "dark" || (tema !== "light" && document.documentElement.dataset.theme === "dark") ? "dark" : "light";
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

function obtenerTextoPlano(valor){
    const elemento = document.createElement("div");
    elemento.innerHTML = typeof valor === "string" ? valor : "";
    return elemento.textContent.trim();
}

function obtenerPeriodo(item){
    if(!Number.isInteger(item.yearStart)) return "";
    if(item.yearEnd === undefined || item.yearEnd === null || item.yearEnd === "") return `${item.yearStart}–actualidad`;
    if(!Number.isInteger(item.yearEnd) || item.yearEnd < item.yearStart) return "";
    return item.yearEnd === item.yearStart ? `${item.yearStart}` : `${item.yearStart}–${item.yearEnd}`;
}

function generarSlug(valor){
    return obtenerTextoPlano(valor)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

function abrirDetalleCompartido(tipo, elementos){
    const parametros = new URLSearchParams(window.location.search);
    if(parametros.get("share") !== tipo) return;

    const slug = parametros.get("item");
    const elemento = elementos.find(item => generarSlug(item.name) === slug);
    if(elemento) mostrarDetalle(elemento, tipo);
}

function crearUrlCompartida(tipo, item){
    const url = new URL("/", DOMINIO_PUBLICO);
    url.searchParams.set("share", tipo);
    url.searchParams.set("item", generarSlug(item.name));
    return url.href;
}

async function cargarSeccion(id, archivo, tipo){
    const contenedor = document.getElementById(id);
    try{
        const { default: datos } = await import("/uploads/data/" + archivo);
        if(!Array.isArray(datos)) throw new Error("Formato de sección inválido");

        const elementos = datos.filter(item => item && item.hide !== true && typeof item.name === "string" && item.name.trim());
        contenedor.replaceChildren();
        if(!elementos.length){
            $(contenedor).append($("<p>").addClass("content-status").text("Próximamente habrá contenido en esta sección."));
        }
        elementos.forEach(item => contenedor.appendChild(crearTarjeta(item, tipo)));
        abrirDetalleCompartido(tipo, elementos);
    }catch(error){
        contenedor.replaceChildren();
        $(contenedor).append($("<p>").addClass("content-status").text("No se pudo cargar esta sección. Intentá nuevamente más tarde."));
    }
}

function crearTarjeta(item, tipo){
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
    const periodo = ["proyecto", "laboratorio"].includes(tipo) ? obtenerPeriodo(item) : "";
    const categoria = tipo === "publicacion" ? [item.source, item.format].filter(Boolean).join(" · ") : item.category;
    const etiqueta = [categoria, periodo].filter(Boolean).join(" · ");
    if(etiqueta) contenido.append($("<span>").addClass("tag").html(etiqueta));
    contenido.append(
        $("<h3>").html(item.name),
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
    const url = obtenerUrlSegura(item.url);
    const producto = tipo === "producto" ? obtenerTextoPlano(item.name).slice(0, 200) : "";
    const recurso = obtenerTextoPlano(item.name).slice(0, 200);
    const textoPredeterminado = tipo === "publicacion" ? "Ver publicación" : "Visitar sitio";
    const textoEnlace = typeof item.linkText === "string" && item.linkText.trim() ? item.linkText.trim() : textoPredeterminado;
    const botones = [];
    const esFicha = ["producto", "proyecto", "laboratorio"].includes(tipo);
    if(esFicha){
        botones.push({ color: "whatsapp", text: '<i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Compartir', name: "share-whatsapp" });
    }
    if(url) botones.push({ color: "dark", text: "Abrir enlace", name: "detail-link" });

    let carruselBootstrap;
    let debeAvanzar = false;
    let inicioAvanceAutomatico;
    const detenerAvanceAutomatico = () => {
        debeAvanzar = false;
        clearTimeout(inicioAvanceAutomatico);
        carruselBootstrap?.pause();
    };
    modal.show({
        title: "Detalle",
        body: $("#modal-detalle").html(),
        size: "lg",
        buttons: botones.length ? botones : null,
        onShow: () => {
            const footer = modal.element.find(".modal-footer");
            footer.toggleClass("detail-modal-footer", Boolean(botones.length));
            if(!botones.length) footer.empty();
            const boton = footer.find("[name='detail-link']");
            if(url && boton.length){
                const rel = url.origin === window.location.origin ? "noopener" : "noopener noreferrer";
                const enlace = $("<a>")
                    .attr({ href: url.href, target: "_blank", rel, name: "detail-link" })
                    .addClass("btn btn-dark ms-2")
                    .html(textoEnlace);
                if(producto) enlace.attr("data-producto-visitas", producto);
                boton.replaceWith(enlace);
            }
            const botonCompartir = footer.find("[name='share-whatsapp']");
            if(botonCompartir.length){
                const urlCompartida = crearUrlCompartida(tipo, item);
                const whatsapp = new URL("https://wa.me/");
                whatsapp.searchParams.set("text", `Mirá ${obtenerTextoPlano(item.name)} en Thienzo.dev: ${urlCompartida}`);
                const enlaceCompartir = $("<a>")
                    .attr({ href: whatsapp.href, target: "_blank", rel: "noopener noreferrer", name: "share-whatsapp", "aria-label": `Compartir ${obtenerTextoPlano(item.name)} por WhatsApp` })
                    .addClass("btn btn-whatsapp ms-2")
                    .html('<i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Compartir');
                botonCompartir.replaceWith(enlaceCompartir);
            }
            modal.element.find(".modal-title").html(item.name);
            const cuerpo = modal.element.find(".modal-body");
            const periodo = ["proyecto", "laboratorio"].includes(tipo) ? obtenerPeriodo(item) : "";
            const categoria = item.category || (tipo === "publicacion" ? [item.source, item.format].filter(Boolean).join(" · ") : "");
            const etiqueta = [categoria, periodo].filter(Boolean).join(" · ");
            if(etiqueta) cuerpo.append($("<p>").addClass("eyebrow").html(etiqueta));
            if(item.description) cuerpo.append($("<div>").addClass("detail-description").html(item.description));
            const detalle = item.details ? $("<div>").addClass("detail-extra").html(item.details) : null;
            if(detalle && !esFicha) cuerpo.append(detalle);
            if(item.status) cuerpo.append($("<p>").addClass("detail-status").html(item.status));

            const medios = Array.isArray(item.media) ? item.media.filter(medio => medio && ["image", "video"].includes(medio.type) && obtenerUrlSegura(medio.src)) : [];
            if(obtenerUrlSegura(item.image)) medios.unshift({ type: "image", src: item.image, alt: item.imageAlt || item.name });
            const usarCarrusel = medios.length > 1;
            const idCarrusel = "detail-carousel";
            const carrusel = usarCarrusel
                ? $("<div>").attr({ id: idCarrusel, role: "region", "aria-label": "Galería multimedia" }).addClass("carousel slide detail-carousel")
                : null;
            const diapositivas = usarCarrusel ? $("<div>").addClass("carousel-inner") : null;

            medios.forEach((medio, indice) => {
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
                if(usarCarrusel){
                    figura.append($("<div>").addClass("detail-carousel-frame").append(contenido));
                    diapositivas.append($("<div>").addClass("carousel-item").toggleClass("active", indice === 0).append(figura));
                }else{
                    figura.append(contenido);
                    cuerpo.append(figura);
                }
                figura.append($("<figcaption>").html(medio.caption || ""));
            });

            if(carrusel){
                const anterior = $("<button>").attr({ type: "button", "data-bs-target": "#" + idCarrusel, "data-bs-slide": "prev", "aria-label": "Anterior" })
                    .addClass("carousel-control-prev")
                    .append($("<span>").addClass("carousel-control-prev-icon").attr("aria-hidden", "true"), $("<span>").addClass("visually-hidden").text("Anterior"));
                const siguiente = $("<button>").attr({ type: "button", "data-bs-target": "#" + idCarrusel, "data-bs-slide": "next", "aria-label": "Siguiente" })
                    .addClass("carousel-control-next")
                    .append($("<span>").addClass("carousel-control-next-icon").attr("aria-hidden", "true"), $("<span>").addClass("visually-hidden").text("Siguiente"));
                const panel = $("<div>").addClass("detail-carousel-slides").append(diapositivas, anterior, siguiente);
                const indicadores = $("<div>").addClass("carousel-indicators");
                medios.forEach((medio, indice) => {
                    const punto = $("<button>").attr({
                        type: "button",
                        "data-bs-target": "#" + idCarrusel,
                        "data-bs-slide-to": indice,
                        "aria-label": `Mostrar ${medio.type === "image" ? "foto" : "video"} ${indice + 1}`,
                    });
                    if(indice === 0) punto.addClass("active").attr("aria-current", "true");
                    indicadores.append(punto);
                });
                const controles = $("<div>").addClass("detail-carousel-controls").append(indicadores);

                if(esFicha && medios.every(medio => medio.type === "image") && !window.matchMedia("(prefers-reduced-motion: reduce)").matches){
                    debeAvanzar = true;
                }

                carrusel.append(panel, controles);
                cuerpo.append(carrusel);
                carruselBootstrap = new bootstrap.Carousel(carrusel[0], { interval: 4000, pause: false });
                carrusel.on("click", "[data-bs-slide], [data-bs-slide-to]", detenerAvanceAutomatico);
                carrusel.on("pointerdown", detenerAvanceAutomatico);
                carrusel.on("keydown", event => {
                    if(["ArrowLeft", "ArrowRight"].includes(event.key)) detenerAvanceAutomatico();
                });
            }

            if(detalle && esFicha) cuerpo.append(detalle);
        },
        onShown: () => {
            if(producto) window.visitas?.enviarEvento("producto_ficha", { producto });
            else if(recurso){
                const seccion = { proyecto: "proyectos", laboratorio: "laboratorio", publicacion: "publicaciones" }[tipo];
                if(seccion) window.visitas?.enviarEvento("recurso_ficha", { seccion, recurso });
            }
            if(debeAvanzar) inicioAvanceAutomatico = setTimeout(() => carruselBootstrap?.cycle(), 1500);
        },
        onHide: () => {
            clearTimeout(inicioAvanceAutomatico);
            carruselBootstrap?.pause();
        },
        onHidden: () => {
            const cuerpo = modal.element.find(".modal-body");
            if(carruselBootstrap){
                carruselBootstrap.pause();
                const galeria = cuerpo.find(".detail-carousel");
                // Bootstrap puede estar terminando una transición cuando se cierra el modal.
                if(galeria.find(".carousel-item-next, .carousel-item-prev").length){
                    galeria[0].addEventListener("slid.bs.carousel", () => carruselBootstrap.dispose(), { once: true });
                }else{
                    carruselBootstrap.dispose();
                }
            }
            cuerpo.empty();
            modal.element.find(".modal-footer").removeClass("detail-modal-footer");
        },
    });
}

// Aplicar el tema antes de mostrar la página evita un cambio de color al cargar.
try{
    aplicarTema(localStorage.getItem(CLAVE_TEMA));
}catch(error){
    aplicarTema(document.documentElement.dataset.theme);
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
    if(event.key === CLAVE_TEMA) aplicarTema(event.newValue || document.documentElement.dataset.theme);
});
