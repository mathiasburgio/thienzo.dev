const FORMULARIO = document.getElementById("files-form");
const SELECTOR_NOMBRE = document.getElementById("name");
const INPUT_ARCHIVO = document.getElementById("archivo");
const INPUT_PASSWORD = document.getElementById("password");
const BOTON_VALIDAR_PASSWORD = document.getElementById("password-validate");
const BOTON_DESCARGAR_BACKUP = document.getElementById("backup-download");
const ESTADO_PASSWORD = document.getElementById("password-status");
const CUERPO_METRICAS = document.getElementById("metrics-body");
const ESTADO_METRICAS = document.getElementById("metrics-status");
const ESTADO = document.getElementById("files-status");
const BOTONES = FORMULARIO.querySelectorAll("button[type='submit']");
const FORMULARIO_IMAGEN = document.getElementById("image-form");
const INPUT_NOMBRE_IMAGEN = document.getElementById("image-name");
const INPUT_ARCHIVO_IMAGEN = document.getElementById("image-file");
const BOTON_SUBIR_IMAGEN = document.getElementById("image-upload");
const ESTADO_IMAGEN = document.getElementById("image-status");
const LISTA_IMAGENES = document.getElementById("image-list");
const ESTADO_LISTA_IMAGENES = document.getElementById("image-list-status");
const TAMANO_MAXIMO = 1024 * 1024;
const TAMANO_MAXIMO_IMAGEN = 200 * 1024;
const URL_IMAGENES = "/archivos/imagenes";
const EXTENSIONES_IMAGEN = new Map([
    ["image/jpeg", "jpg"],
    ["image/png", "png"],
    ["image/webp", "webp"],
]);

function actualizarEstado(elemento, mensaje, tipo){
    elemento.className = "files-status";
    elemento.textContent = mensaje;
    if(tipo) elemento.classList.add(tipo);
}

function encabezadosAdministracion(encabezados = {}){
    const password = INPUT_PASSWORD.value;
    if(!password.trim()) throw new Error("Ingresá la contraseña de administración.");
    return { ...encabezados, "X-Archivos-Password": password };
}

async function leerRespuesta(respuesta){
    const tipoContenido = respuesta.headers.get("content-type") || "";
    const resultado = tipoContenido.includes("application/json") ?
        await respuesta.json().catch(() => ({})) :
        { error: await respuesta.text() };
    if(!respuesta.ok) throw new Error(resultado.error || "No se pudo completar la operación.");
    return resultado;
}

async function copiarTexto(texto){
    try{
        await navigator.clipboard.writeText(texto);
    }catch(error){
        const campo = document.createElement("textarea");
        campo.value = texto;
        campo.setAttribute("readonly", "");
        campo.style.position = "fixed";
        campo.style.opacity = "0";
        document.body.append(campo);
        campo.select();
        const copiado = document.execCommand("copy");
        campo.remove();
        if(!copiado) throw error;
    }
}

function sincronizarSeleccionArchivo(){
    if(!INPUT_ARCHIVO.files.length) return;
    const opcion = Array.from(SELECTOR_NOMBRE.options).find(item => item.value === INPUT_ARCHIVO.files[0].name);
    if(opcion){
        SELECTOR_NOMBRE.value = opcion.value;
    }
}

async function gestionarArchivo(event){
    event.preventDefault();
    actualizarEstado(ESTADO, "");
    try{
        encabezadosAdministracion();
    }catch(error){
        actualizarEstado(ESTADO, error.message, "error");
        return;
    }
    if(!INPUT_ARCHIVO.files.length || INPUT_ARCHIVO.files[0].size > TAMANO_MAXIMO){
        actualizarEstado(ESTADO, "Seleccioná un archivo JS de hasta 1 MB.", "error");
        return;
    }

    BOTONES.forEach(boton => boton.disabled = true);
    try{
        const datos = new FormData();
        datos.set("name", SELECTOR_NOMBRE.value);
        datos.set("archivo", INPUT_ARCHIVO.files[0]);
        const respuesta = await fetch("/archivos/subir", {
                method: "POST",
                headers: encabezadosAdministracion(),
                body: datos,
                cache: "no-store",
        });

        if(!respuesta.ok) await leerRespuesta(respuesta);

        const resultado = await respuesta.json();
        actualizarEstado(ESTADO, resultado.message, "success");
        INPUT_ARCHIVO.value = "";
    }catch(error){
        actualizarEstado(ESTADO, error.message || "No se pudo conectar con el servidor.", "error");
    }finally{
        BOTONES.forEach(boton => boton.disabled = false);
    }
}

function crearElemento(etiqueta, clase, texto){
    const elemento = document.createElement(etiqueta);
    if(clase) elemento.className = clase;
    if(texto !== undefined) elemento.textContent = texto;
    return elemento;
}

function crearTarjetaImagen(imagen){
    const articulo = crearElemento("article", "image-item");
    articulo.dataset.name = imagen.name;

    const contenido = crearElemento("div", "image-item-info");
    contenido.append(crearElemento("p", "image-item-name", imagen.name));
    articulo.append(contenido);

    const acciones = crearElemento("div", "image-item-actions");
    const enlace = crearElemento("a", "", "Ver");
    enlace.href = imagen.url;
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
    enlace.setAttribute("aria-label", "Abrir " + imagen.name + " en una pestaña nueva");
    enlace.className = "image-preview-link";
    const vistaPrevia = crearElemento("img", "image-preview");
    vistaPrevia.src = imagen.url;
    vistaPrevia.alt = "";
    vistaPrevia.loading = "lazy";
    enlace.append(vistaPrevia);
    acciones.append(enlace);

    const copiar = crearElemento("button", "", "Copiar URL");
    copiar.type = "button";
    copiar.dataset.action = "copiar";
    acciones.append(copiar);

    const renombrar = crearElemento("button", "", "Renombrar");
    renombrar.type = "button";
    renombrar.dataset.action = "renombrar";
    acciones.append(renombrar);

    const eliminar = crearElemento("button", "image-delete", "Eliminar");
    eliminar.type = "button";
    eliminar.dataset.action = "eliminar";
    acciones.append(eliminar);
    articulo.append(acciones);

    const editor = crearElemento("div", "image-item-rename");
    editor.hidden = true;
    const entrada = document.createElement("input");
    entrada.type = "text";
    entrada.maxLength = 80;
    entrada.value = imagen.name.replace(/\.[^.]+$/, "");
    entrada.setAttribute("aria-label", "Nuevo nombre para " + imagen.name);
    entrada.dataset.imageRename = "";
    editor.append(entrada);

    const accionesEdicion = crearElemento("div", "image-item-edit-actions");
    const guardar = crearElemento("button", "", "Guardar");
    guardar.type = "button";
    guardar.dataset.action = "guardar-renombre";
    accionesEdicion.append(guardar);

    const cancelar = crearElemento("button", "", "Cancelar");
    cancelar.type = "button";
    cancelar.dataset.action = "cancelar-renombre";
    accionesEdicion.append(cancelar);
    editor.append(accionesEdicion);
    articulo.append(editor);
    return articulo;
}

async function cargarImagenes(){
    const password = INPUT_PASSWORD.value;
    actualizarEstado(ESTADO_LISTA_IMAGENES, "Cargando imágenes...");
    try{
        const respuesta = await fetch(URL_IMAGENES, {
            headers: encabezadosAdministracion(),
            cache: "no-store",
        });
        const resultado = await leerRespuesta(respuesta);
        if(password !== INPUT_PASSWORD.value) return false;
        LISTA_IMAGENES.replaceChildren();
        if(!resultado.images.length){
            LISTA_IMAGENES.append(crearElemento("p", "files-empty", "Todavía no hay imágenes cargadas."));
        }else{
            resultado.images.forEach(imagen => LISTA_IMAGENES.append(crearTarjetaImagen(imagen)));
        }
        actualizarEstado(ESTADO_LISTA_IMAGENES, "Lista actualizada.", "success");
        return true;
    }catch(error){
        if(password === INPUT_PASSWORD.value) actualizarEstado(ESTADO_LISTA_IMAGENES, error.message || "No se pudieron cargar las imágenes.", "error");
        return false;
    }
}

async function validarPassword(){
    const password = INPUT_PASSWORD.value;
    BOTON_VALIDAR_PASSWORD.disabled = true;
    BOTON_DESCARGAR_BACKUP.disabled = true;
    actualizarEstado(ESTADO_PASSWORD, "Validando contraseña...");
    const validada = await cargarImagenes();
    if(password === INPUT_PASSWORD.value){
        BOTON_DESCARGAR_BACKUP.disabled = !validada;
        actualizarEstado(ESTADO_PASSWORD, validada ? "Contraseña validada." : "No se pudo validar la contraseña.", validada ? "success" : "error");
        if(validada) await cargarMetricas();
    }
    BOTON_VALIDAR_PASSWORD.disabled = false;
}

async function cargarMetricas(){
    const password = INPUT_PASSWORD.value;
    actualizarEstado(ESTADO_METRICAS, "Cargando métricas...");
    try{
        const respuesta = await fetch("/archivos/metricas", { headers: encabezadosAdministracion(), cache: "no-store" });
        const resultado = await leerRespuesta(respuesta);
        if(password !== INPUT_PASSWORD.value) return;
        CUERPO_METRICAS.replaceChildren();
        for(const metrica of resultado.metricas){
            const fila = document.createElement("tr");
            const nombre = metrica._id.seccion ? `(${metrica._id.seccion}) ${metrica._id.recurso}` : metrica._id.recurso;
            for(const valor of [nombre, metrica.anterior, metrica.actual, metrica.total]){
                fila.append(crearElemento("td", "", String(valor)));
            }
            CUERPO_METRICAS.append(fila);
        }
        if(!resultado.metricas.length){
            const fila = document.createElement("tr");
            const celda = crearElemento("td", "", "Todavía no hay métricas registradas.");
            celda.colSpan = 4;
            fila.append(celda);
            CUERPO_METRICAS.append(fila);
        }
        actualizarEstado(ESTADO_METRICAS, "");
    }catch(error){
        if(password === INPUT_PASSWORD.value) actualizarEstado(ESTADO_METRICAS, error.message || "No se pudieron cargar las métricas.", "error");
    }
}

async function descargarBackup(){
    BOTON_DESCARGAR_BACKUP.disabled = true;
    actualizarEstado(ESTADO_PASSWORD, "Preparando backup...");
    const password = INPUT_PASSWORD.value;
    try{
        const respuesta = await fetch("/archivos/backup", {
            method: "POST",
            headers: encabezadosAdministracion(),
            cache: "no-store",
        });
        if(!respuesta.ok) await leerRespuesta(respuesta);
        const url = URL.createObjectURL(await respuesta.blob());
        const enlace = document.createElement("a");
        enlace.href = url;
        enlace.download = "backup-thienzo.zip";
        document.body.append(enlace);
        enlace.click();
        enlace.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        if(password === INPUT_PASSWORD.value) actualizarEstado(ESTADO_PASSWORD, "La descarga del backup comenzó.", "success");
    }catch(error){
        if(password === INPUT_PASSWORD.value) actualizarEstado(ESTADO_PASSWORD, error.message || "No se pudo descargar el backup.", "error");
    }finally{
        if(password === INPUT_PASSWORD.value) BOTON_DESCARGAR_BACKUP.disabled = false;
    }
}

async function subirImagen(event){
    event.preventDefault();
    actualizarEstado(ESTADO_IMAGEN, "");
    if(!INPUT_ARCHIVO_IMAGEN.files.length){
        actualizarEstado(ESTADO_IMAGEN, "Seleccioná una imagen.", "error");
        return;
    }

    const archivoOriginal = INPUT_ARCHIVO_IMAGEN.files[0];
    if(!EXTENSIONES_IMAGEN.has(archivoOriginal.type)){
        actualizarEstado(ESTADO_IMAGEN, "Usá una imagen JPEG, PNG o WebP.", "error");
        return;
    }
    let encabezados;
    try{
        encabezados = encabezadosAdministracion();
    }catch(error){
        actualizarEstado(ESTADO_IMAGEN, error.message, "error");
        return;
    }

    BOTON_SUBIR_IMAGEN.disabled = true;
    try{
        if(typeof imageCompression !== "function") throw new Error("No se pudo cargar el compresor de imágenes.");
        actualizarEstado(ESTADO_IMAGEN, "Comprimiendo imagen en este navegador...");
        const comprimida = await imageCompression(archivoOriginal, {
            maxSizeMB: TAMANO_MAXIMO_IMAGEN / (1024 * 1024),
            fileType: "image/webp",
            initialQuality: 0.85,
            maxIteration: 5,
            alwaysKeepResolution: true,
            useWebWorker: true,
            libURL: new URL("/resources/cdns/browser-image-compression-2.0.2.min.js", location.origin).href,
        });
        if(comprimida.type !== "image/webp") throw new Error("Este navegador no pudo convertir la imagen a WebP.");
        if(comprimida.size > TAMANO_MAXIMO_IMAGEN) throw new Error("La imagen supera los 200 KB sin reducir demasiado su calidad. Probá con una imagen de menores dimensiones.");

        const extension = EXTENSIONES_IMAGEN.get(comprimida.type || archivoOriginal.type);
        if(!extension) throw new Error("El navegador generó un formato de imagen no admitido.");
        const baseNombre = INPUT_NOMBRE_IMAGEN.value.trim() || archivoOriginal.name.replace(/\.[^.]+$/, "");
        if(!baseNombre) throw new Error("Ingresá un nombre válido para la imagen.");
        const archivo = new File([comprimida], `${baseNombre}.${extension}`, { type: comprimida.type || archivoOriginal.type });
        const datos = new FormData();
        datos.set("name", baseNombre);
        datos.set("archivo", archivo);

        actualizarEstado(ESTADO_IMAGEN, "Subiendo imagen...");
        const respuesta = await fetch(URL_IMAGENES + "/subir", {
            method: "POST",
            headers: encabezados,
            body: datos,
            cache: "no-store",
        });
        const resultado = await leerRespuesta(respuesta);
        actualizarEstado(ESTADO_IMAGEN, resultado.message, "success");
        FORMULARIO_IMAGEN.reset();
        await cargarImagenes();
    }catch(error){
        actualizarEstado(ESTADO_IMAGEN, error.message || "No se pudo subir la imagen.", "error");
    }finally{
        BOTON_SUBIR_IMAGEN.disabled = false;
    }
}

async function gestionarImagen(event){
    const boton = event.target.closest("button[data-action]");
    if(!boton) return;
    const tarjeta = boton.closest(".image-item");
    const nombre = tarjeta.dataset.name;
    const accion = boton.dataset.action;

    if(accion === "renombrar"){
        const editor = tarjeta.querySelector(".image-item-rename");
        editor.hidden = false;
        tarjeta.querySelector("[data-image-rename]").focus();
        return;
    }
    if(accion === "cancelar-renombre"){
        tarjeta.querySelector(".image-item-rename").hidden = true;
        return;
    }
    if(accion === "eliminar" && !confirm(`¿Eliminar la imagen «${nombre}»? Dejará de estar disponible en las páginas que la usen.`)) return;
    if(accion === "copiar"){
        const url = new URL("/uploads/images/" + encodeURIComponent(nombre), location.origin).href;
        try{
            await copiarTexto(url);
            actualizarEstado(ESTADO_LISTA_IMAGENES, "URL copiada al portapapeles.", "success");
        }catch(error){
            actualizarEstado(ESTADO_LISTA_IMAGENES, "No se pudo copiar la URL. Abrí el enlace y copialo desde la barra de direcciones.", "error");
        }
        return;
    }

    let cuerpo;
    if(accion === "guardar-renombre"){
        const nuevoNombre = tarjeta.querySelector("[data-image-rename]").value.trim();
        if(!nuevoNombre){
            actualizarEstado(ESTADO_LISTA_IMAGENES, "Ingresá un nombre nuevo para la imagen.", "error");
            return;
        }
        cuerpo = { name: nombre, newName: nuevoNombre };
    }else{
        cuerpo = { name: nombre };
    }

    boton.disabled = true;
    try{
        const endpoint = accion === "eliminar" ? "eliminar" : "renombrar";
        const respuesta = await fetch(URL_IMAGENES + "/" + endpoint, {
            method: "POST",
            headers: encabezadosAdministracion({ "Content-Type": "application/json" }),
            body: JSON.stringify(cuerpo),
            cache: "no-store",
        });
        const resultado = await leerRespuesta(respuesta);
        actualizarEstado(ESTADO_LISTA_IMAGENES, resultado.message, "success");
        await cargarImagenes();
    }catch(error){
        actualizarEstado(ESTADO_LISTA_IMAGENES, error.message || "No se pudo completar la acción.", "error");
    }finally{
        boton.disabled = false;
    }
}

INPUT_ARCHIVO.addEventListener("change", sincronizarSeleccionArchivo);
FORMULARIO.addEventListener("submit", gestionarArchivo);
FORMULARIO_IMAGEN.addEventListener("submit", subirImagen);
BOTON_VALIDAR_PASSWORD.addEventListener("click", validarPassword);
BOTON_DESCARGAR_BACKUP.addEventListener("click", descargarBackup);
INPUT_PASSWORD.addEventListener("input", () => {
    BOTON_DESCARGAR_BACKUP.disabled = true;
    actualizarEstado(ESTADO_PASSWORD, "");
    LISTA_IMAGENES.replaceChildren(crearElemento("p", "files-empty", "Ingresá y validá la contraseña para ver las imágenes."));
    actualizarEstado(ESTADO_LISTA_IMAGENES, "");
    const fila = document.createElement("tr");
    const celda = crearElemento("td", "", "Validá la contraseña para ver las métricas.");
    celda.colSpan = 4;
    fila.append(celda);
    CUERPO_METRICAS.replaceChildren(fila);
    actualizarEstado(ESTADO_METRICAS, "");
});
LISTA_IMAGENES.addEventListener("click", gestionarImagen);
