const FORMULARIO = document.getElementById("files-form");
const SELECTOR_NOMBRE = document.getElementById("name");
const INPUT_ARCHIVO = document.getElementById("archivo");
const INPUT_PASSWORD = document.getElementById("password");
const ESTADO = document.getElementById("files-status");
const ENLACE_PLANTILLA = document.getElementById("template-download");
const BOTONES = FORMULARIO.querySelectorAll("button[type='submit']");
const PLANTILLAS = new Set([
    "inicio-productos.json",
    "inicio-proyectos.json",
    "inicio-laboratorio.json",
    "inicio-publicaciones.json",
]);
const TAMANO_MAXIMO = 1024 * 1024;

function actualizarPlantilla(){
    const disponible = PLANTILLAS.has(SELECTOR_NOMBRE.value);
    ENLACE_PLANTILLA.hidden = !disponible;
    if(disponible){
        ENLACE_PLANTILLA.href = "/resources/templates/" + SELECTOR_NOMBRE.value;
        ENLACE_PLANTILLA.download = SELECTOR_NOMBRE.value;
    }
}

function sincronizarSeleccionArchivo(){
    if(!INPUT_ARCHIVO.files.length) return;
    const opcion = Array.from(SELECTOR_NOMBRE.options).find(item => item.value === INPUT_ARCHIVO.files[0].name);
    if(opcion){
        SELECTOR_NOMBRE.value = opcion.value;
        actualizarPlantilla();
    }
}

async function gestionarArchivo(event){
    event.preventDefault();
    const accion = event.submitter?.value;
    if(accion !== "subir" && accion !== "descargar") return;

    ESTADO.className = "files-status";
    ESTADO.textContent = "";
    if(accion === "subir" && (!INPUT_ARCHIVO.files.length || INPUT_ARCHIVO.files[0].size > TAMANO_MAXIMO)){
        ESTADO.classList.add("error");
        ESTADO.textContent = "Seleccioná un archivo JSON de hasta 1 MB.";
        return;
    }

    BOTONES.forEach(boton => boton.disabled = true);
    try{
        let respuesta;
        if(accion === "subir"){
            const datos = new FormData();
            datos.set("name", SELECTOR_NOMBRE.value);
            datos.set("password", INPUT_PASSWORD.value);
            datos.set("archivo", INPUT_ARCHIVO.files[0]);
            respuesta = await fetch("/archivos/subir", {
                method: "POST",
                body: datos,
                cache: "no-store",
            });
        }else{
            respuesta = await fetch("/archivos/descargar", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: SELECTOR_NOMBRE.value, password: INPUT_PASSWORD.value }),
                cache: "no-store",
            });
        }

        if(!respuesta.ok){
            const tipoContenido = respuesta.headers.get("content-type") || "";
            const resultado = tipoContenido.includes("application/json") ?
                await respuesta.json().catch(() => ({})) :
                { error: await respuesta.text() };
            throw new Error(resultado.error || "No se pudo completar la operación.");
        }

        if(accion === "descargar"){
            const url = URL.createObjectURL(await respuesta.blob());
            const enlace = document.createElement("a");
            enlace.href = url;
            enlace.download = SELECTOR_NOMBRE.value;
            document.body.appendChild(enlace);
            enlace.click();
            enlace.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            ESTADO.textContent = "La descarga comenzó.";
        }else{
            const resultado = await respuesta.json();
            ESTADO.textContent = resultado.message;
            INPUT_ARCHIVO.value = "";
        }
        ESTADO.classList.add("success");
    }catch(error){
        ESTADO.classList.add("error");
        ESTADO.textContent = error.message || "No se pudo conectar con el servidor.";
    }finally{
        BOTONES.forEach(boton => boton.disabled = false);
    }
}

SELECTOR_NOMBRE.addEventListener("change", actualizarPlantilla);
INPUT_ARCHIVO.addEventListener("change", sincronizarSeleccionArchivo);
FORMULARIO.addEventListener("submit", gestionarArchivo);
actualizarPlantilla();
