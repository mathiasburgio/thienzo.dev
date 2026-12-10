let cargaContacto = null;

async function mostrarContacto(modal){
    try{
        if(!cargaContacto){
            cargaContacto = fetch("/html/contacto.html")
                .then(respuesta => {
                    if(!respuesta.ok) throw new Error("No se pudo cargar el contacto");
                    return respuesta.text();
                })
                .then(html => {
                    const documento = new DOMParser().parseFromString(html, "text/html");
                    const contenido = documento.getElementById("modal-contacto");
                    if(!contenido) throw new Error("Contenido de contacto inválido");
                    document.getElementById("modales").appendChild(contenido);
                    return contenido;
                });
        }
        const contenido = await cargaContacto;
        if(modal.element.hasClass("show")) return;
        modal.show({
            title: "¿En qué podemos ayudarte?",
            body: contenido.innerHTML,
            size: "lg",
        });
    }catch(error){
        cargaContacto = null;
        console.error("No se pudo cargar el contacto:", error);
        if(modal.element.hasClass("show")) return;
        modal.show({
            title: "Contacto",
            body: '<p>No se pudieron cargar las opciones. Podés <a href="https://wa.me/5492227571951" target="_blank" rel="noopener noreferrer">escribirme por WhatsApp</a>.</p>',
            buttons: "close",
        });
    }
}

function inicializarContacto(modal){
    modal.element.find(".btn-close").attr("aria-label", "Cerrar");
    document.querySelectorAll('a[href="#contacto"], a[href="/#contacto"], [data-contact-dialog]').forEach(enlace => {
        enlace.addEventListener("click", event => {
            if(event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            const menu = document.querySelector(".mobile-nav");
            if(menu) menu.open = false;
            mostrarContacto(modal);
        });
    });
    if(window.location.hash === "#contacto") mostrarContacto(modal);
}
