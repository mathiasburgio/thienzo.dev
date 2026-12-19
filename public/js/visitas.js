(() => {
    const CLAVE_VISITANTE = "thienzo-visitante-id";
    const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const PARAMETRO_UTM = /^utm_[a-z0-9_]{1,36}$/i;
    const PAGINAS = new Map([
        ["/", "/"], ["/html/index.html", "/"],
        ["/hardware", "/hardware"], ["/productos", "/hardware"], ["/html/hardware.html", "/hardware"],
        ["/servicio-tecnico", "/servicio-tecnico"], ["/html/servicio-tecnico.html", "/servicio-tecnico"],
        ["/descargas", "/descargas"], ["/html/descargas.html", "/descargas"],
        ["/presupuestador", "/presupuestador"], ["/html/presupuestador.html", "/presupuestador"],
    ]);

    let visitanteId;
    let pagina;
    let utm;

    function generarUuid(){
        if(crypto.randomUUID) return crypto.randomUUID();

        const bytes = crypto.getRandomValues(new Uint8Array(16));
        bytes[6] = (bytes[6] & 0x0f) | 0x40;
        bytes[8] = (bytes[8] & 0x3f) | 0x80;
        const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
        return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }

    function obtenerPagina(url){
        if(url.origin !== window.location.origin) return;
        return PAGINAS.get(url.pathname.toLowerCase().replace(/\/+$/, "") || "/");
    }

    function enviarEvento(tipo, datos = {}){
        if(!visitanteId || !pagina) return;

        const body = JSON.stringify({ eventoId: generarUuid(), visitanteId, tipo, pagina, utm, ...datos });
        // Los clics deben poder enviarse aunque el enlace navegue fuera de la página.
        fetch("/visitas/evento", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body,
            keepalive: true,
        }).catch(() => {});
    }

    function registrarEnlace(event){
        if(event.defaultPrevented || (event.type === "auxclick" && event.button !== 1)) return;

        const enlace = event.target.closest?.("a[href]");
        if(!enlace) return;

        let url;
        try{
            url = new URL(enlace.getAttribute("href"), document.baseURI);
        }catch{
            return;
        }

        const producto = enlace.dataset.productoVisitas;
        const destino = obtenerPagina(url);
        if(producto && ["http:", "https:"].includes(url.protocol)){
            const destinoProducto = `${url.origin}${url.pathname}`;
            enviarEvento("producto_sitio", { producto, destino: destinoProducto.length <= 1000 ? destinoProducto : url.origin });
        }else if(destino && destino !== "/"){
            enviarEvento("click_pagina", { destino });
        }
    }

    function inicializarVisitas(){
        pagina = document.body.dataset.paginaVisitas;
        if(!pagina || !window.crypto?.getRandomValues) return;

        try{
            visitanteId = localStorage.getItem(CLAVE_VISITANTE);
            if(!UUID_V4.test(visitanteId)){
                visitanteId = generarUuid();
                localStorage.setItem(CLAVE_VISITANTE, visitanteId);
            }
        }catch{
            visitanteId ||= generarUuid();
        }

        const parametros = new Map();
        for(const [nombre, valor] of new URLSearchParams(window.location.search)){
            const clave = nombre.toLowerCase();
            if(PARAMETRO_UTM.test(clave) && valor.trim() && !parametros.has(clave)){
                parametros.set(clave, valor.trim().slice(0, 200));
                if(parametros.size === 12) break;
            }
        }
        if(parametros.size) utm = Object.fromEntries(parametros);

        const origen = document.referrer ? obtenerPagina(new URL(document.referrer)) : undefined;
        enviarEvento("pagina", { origen: origen === pagina ? undefined : origen });

        window.addEventListener("pageshow", event => {
            if(event.persisted) enviarEvento("pagina");
        });
        if(pagina === "/"){
            document.addEventListener("click", registrarEnlace);
            document.addEventListener("auxclick", registrarEnlace);
        }
    }

    window.visitas = { enviarEvento };
    inicializarVisitas();
})();
