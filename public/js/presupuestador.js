import {
    CLAVE_DATOS, ESTADOS, TIPOS, PLAZOS, MONEDA, CANTIDAD, PERFIL_VACIO, PRESUPUESTO_VACIO,
    DATOS_INICIALES, claveBusqueda, prepararDatos, validarPresupuesto, crearId, subtotalLinea,
    totalPresupuesto,
} from "./presupuestador-datos.js";

const FORM_PRESUPUESTO = porId("form-presupuesto");
const FORM_PERFIL = porId("form-perfil");
const FORM_ITEM = porId("form-item");
const LINEAS = porId("lineas-presupuesto");
const BIENVENIDA = porId("bienvenida");
const EDITOR_ITEM = porId("editor-item");
const SELECTOR = porId("selector-items");
const ARCHIVO_CONFIGURACION = porId("archivo-configuracion");
const ARCHIVO_BIENVENIDA = porId("archivo-bienvenida");
const ARCHIVO_LOGO = porId("archivo-logo");
const BOTON_PDF = porId("generar-pdf");
const BOTON_GUARDAR = FORM_PRESUPUESTO.querySelector("button[type='submit']");
const COMPRESOR = "/resources/cdns/browser-image-compression-2.0.2.min.js";
const MAXIMO_RESPALDO = 15 * 1024 * 1024;

let datos = structuredClone(DATOS_INICIALES);
let contenidoGuardado = null;
let lecturaFallida = false;
let presupuestoId = null;
let cambiosPresupuesto = false;
let itemId = null;
let seleccion = new Set();
let perfilOcupado = false;
let logoOcupado = false;
let pdfOcupado = false;

function porId(id){
    return document.getElementById(id);
}

function mostrarEstado(mensaje, error = false){
    Swal.fire({
        toast: true,
        position: "top-end",
        target: document.querySelector("dialog[open]") ?? document.body,
        icon: error ? "error" : "success",
        titleText: mensaje,
        background: "var(--paper)",
        color: "var(--ink)",
        showConfirmButton: false,
        timer: error ? 5000 : 2500,
        timerProgressBar: true,
        returnFocus: false,
    });
}

function guardarDatos(siguiente, reemplazar = false){
    if(lecturaFallida && !reemplazar) throw new Error("Cargá un respaldo para recuperar los datos guardados.");
    const contenido = JSON.stringify(siguiente);
    try{
        if(localStorage.getItem(CLAVE_DATOS) !== contenidoGuardado){
            throw new Error("Los datos cambiaron en otra pestaña. Recargá esta página antes de seguir.");
        }
        localStorage.setItem(CLAVE_DATOS, contenido);
    }catch(error){
        if(error.name === "QuotaExceededError") throw new Error("No quedó espacio en el navegador para guardar los cambios.");
        if(error.name === "SecurityError") throw new Error("Este navegador bloqueó el almacenamiento local.");
        throw error;
    }
    datos = siguiente;
    contenidoGuardado = contenido;
    lecturaFallida = false;
}

function cargarCampos(formulario, valores, campos){
    for(const campo of Object.keys(campos)) formulario.elements.namedItem(campo).value = valores[campo] ?? campos[campo];
}

function leerCampos(formulario){
    return Object.fromEntries(Array.from(new FormData(formulario), ([campo, valor]) => [campo, valor.trim()]));
}

function mostrarPanel(nombre){
    for(const boton of document.querySelectorAll("[data-panel]")){
        const activo = boton.dataset.panel === nombre;
        if(activo) boton.setAttribute("aria-current", "true");
        else boton.removeAttribute("aria-current");
        porId("panel-" + boton.dataset.panel).hidden = !activo;
    }
}

function mostrarLogo(){
    const imagen = porId("logo-negocio");
    imagen.hidden = !datos.perfil.logo;
    porId("sin-logo").hidden = Boolean(datos.perfil.logo);
    porId("quitar-logo").hidden = !datos.perfil.logo;
    if(datos.perfil.logo) imagen.src = datos.perfil.logo;
    else imagen.removeAttribute("src");
}

function guardarPerfil(evento){
    evento.preventDefault();
    try{
        guardarDatos({ ...datos, perfil: { ...leerCampos(FORM_PERFIL), logo: datos.perfil.logo } });
        FORM_PERFIL.dataset.modificado = "false";
        mostrarEstado("Datos del negocio guardados.");
    }catch(error){
        mostrarEstado(error.message, true);
    }
}

async function procesarLogotipo(){
    const archivo = ARCHIVO_LOGO.files[0];
    ARCHIVO_LOGO.value = "";
    if(!archivo || perfilOcupado || logoOcupado) return;
    try{
        logoOcupado = true;
        ARCHIVO_LOGO.disabled = true;
        if(!["image/jpeg", "image/png", "image/webp"].includes(archivo.type)){
            throw new Error("Elegí una imagen JPG, PNG o WebP.");
        }
        const comprimida = await imageCompression(archivo, {
            maxSizeMB: 0.2, maxWidthOrHeight: 300, fileType: archivo.type, useWebWorker: true,
            libURL: new URL(COMPRESOR, location.origin).href,
        });
        const logo = await imageCompression.getDataUrlFromFile(comprimida);
        await verificarLogo(logo);
        guardarDatos({ ...datos, perfil: { ...datos.perfil, logo } });
        mostrarLogo();
        mostrarEstado("Logo guardado en este navegador.");
    }catch(error){
        mostrarEstado(error.message || "No se pudo guardar la imagen.", true);
    }finally{
        logoOcupado = false;
        ARCHIVO_LOGO.disabled = false;
    }
}

async function verificarLogo(logo){
    if(!logo) return;
    const imagen = new Image();
    imagen.src = logo;
    await imagen.decode();
    if(imagen.naturalWidth > 300 || imagen.naturalHeight > 300 || logo.length > 400000){
        throw new Error("El logo guardado debe medir como máximo 300 × 300 px.");
    }
}

function descargarConfiguracion(){
    if(lecturaFallida){
        mostrarEstado("Los datos guardados no se pudieron leer.", true);
        return;
    }
    const archivo = new Blob([JSON.stringify(datos)], { type: "application/json" });
    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "presupuestador-thienzo-configuracion.json";
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    mostrarEstado("Copia preparada con el perfil, el catálogo y los presupuestos guardados.");
}

async function cargarConfiguracion(evento){
    const entrada = evento.currentTarget;
    const archivo = entrada.files[0];
    entrada.value = "";
    if(!archivo || perfilOcupado) return;
    if(logoOcupado){
        mostrarEstado("Esperá a que termine de guardarse el logo y volvé a elegir el archivo.", true);
        return;
    }
    try{
        perfilOcupado = true;
        if(archivo.size > MAXIMO_RESPALDO) throw new Error("El respaldo supera el tamaño admitido.");
        const respaldo = prepararDatos(await archivo.text());
        await verificarLogo(respaldo.perfil.logo);
        const hayDatos = lecturaFallida || datos.catalogo.length || datos.presupuestos.length
            || Object.values(datos.perfil).some(Boolean) || cambiosPresupuesto || FORM_PERFIL.dataset.modificado === "true";
        if(hayDatos && !window.confirm("La copia reemplazará el perfil, el catálogo y el historial de este navegador. Los cambios sin guardar también se perderán. ¿Cargar la configuración?")) return;
        guardarDatos({ ...respaldo, bienvenidaVista: true }, true);
        BIENVENIDA.close();
        cargarPantalla();
        mostrarPanel("presupuesto");
        mostrarEstado("Configuración cargada. Tu perfil, catálogo e historial ya están en este navegador.");
    }catch(error){
        const mensaje = error instanceof SyntaxError ? "Elegí un archivo JSON descargado desde el presupuestador." : error.message;
        mostrarEstado(mensaje, true);
    }finally{
        perfilOcupado = false;
    }
}

function siguienteNumero(){
    let mayor = 0n;
    for(const { numero } of datos.presupuestos){
        if(!/^\d{1,30}$/.test(numero)) continue;
        const candidato = BigInt(numero);
        if(candidato > mayor) mayor = candidato;
    }
    const siguiente = String(mayor + 1n);
    return siguiente.length <= 30 ? siguiente : "";
}

function editarPresupuesto(presupuesto){
    if(cambiosPresupuesto && !window.confirm("Hay cambios sin guardar en el presupuesto actual. ¿Descartarlos?")) return;
    presupuestoId = presupuesto?.id ?? null;
    const valores = presupuesto ?? { ...PRESUPUESTO_VACIO, numero: siguienteNumero() };
    cargarCampos(FORM_PRESUPUESTO, valores, PRESUPUESTO_VACIO);
    porId("titulo-presupuesto").textContent = presupuesto ? "Presupuesto n.º " + presupuesto.numero : "Nuevo presupuesto";
    LINEAS.replaceChildren();
    for(const linea of presupuesto?.lineas ?? []) agregarLinea(linea);
    cambiosPresupuesto = false;
    mostrarPanel("presupuesto");
    actualizarTotal();
}

function leerLinea(fila){
    const valores = { tipo: fila.dataset.tipo, origen: fila.dataset.origen || null };
    for(const campo of fila.querySelectorAll("[data-campo]")){
        valores[campo.dataset.campo] = campo.type === "number" ? campo.valueAsNumber : campo.value.trim();
    }
    return valores;
}

function agregarLinea(linea){
    const fila = porId("plantilla-linea").content.firstElementChild.cloneNode(true);
    fila.dataset.tipo = linea.tipo;
    if(linea.origen) fila.dataset.origen = linea.origen;
    for(const campo of fila.querySelectorAll("[data-campo]")) campo.value = linea[campo.dataset.campo];
    if(linea.tipo === "adicional"){
        fila.querySelector('[data-campo="cantidad"]').value = "1";
        fila.querySelector('[data-campo="cantidad"]').disabled = true;
        fila.querySelector('[data-campo="cantidad"]').classList.add("budget-readonly");
        fila.querySelector('[data-campo="unidad"]').value = "—";
        fila.querySelector('[data-campo="unidad"]').disabled = true;
        fila.querySelector('[data-campo="unidad"]').classList.add("budget-readonly");
    }
    LINEAS.append(fila);
    actualizarTotal();
    return fila;
}

function actualizarTotal(){
    const lineas = [];
    for(const fila of LINEAS.children){
        const linea = leerLinea(fila);
        lineas.push(linea);
        const subtotal = subtotalLinea(linea);
        fila.querySelector("[data-subtotal]").value = Number.isSafeInteger(subtotal) ? MONEDA.format(subtotal / 100) : "—";
    }
    const total = totalPresupuesto(lineas);
    porId("total-presupuesto").value = Number.isSafeInteger(total) ? MONEDA.format(total / 100) : "—";
    porId("sin-lineas").hidden = lineas.length > 0;
    porId("tabla-lineas").hidden = lineas.length === 0;
    const accionesBloqueadas = cambiosPresupuesto || !presupuestoId;
    porId("enviar-presupuesto").disabled = accionesBloqueadas;
    porId("copiar-presupuesto").disabled = accionesBloqueadas;
    BOTON_PDF.disabled = accionesBloqueadas || pdfOcupado;
    BOTON_GUARDAR.classList.toggle("budget-save-pending", cambiosPresupuesto);
}

function guardarPresupuesto(){
    if(!FORM_PRESUPUESTO.reportValidity()) return null;
    const presupuestoAnterior = datos.presupuestos.find(item => item.id === presupuestoId);
    const presupuesto = {
        ...leerCampos(FORM_PRESUPUESTO), id: presupuestoId ?? crearId(),
        lineas: Array.from(LINEAS.children, leerLinea),
        creado: presupuestoAnterior?.creado ?? presupuestoAnterior?.actualizado ?? Date.now(),
        actualizado: Date.now(),
    };
    if(!validarPresupuesto(presupuesto)){
        mostrarEstado("Ingresá un número de presupuesto y al menos un ítem con detalle, cantidad y precio válidos.", true);
        return null;
    }
    if(datos.presupuestos.some(item => item.id !== presupuesto.id && claveBusqueda(item.numero) === claveBusqueda(presupuesto.numero))){
        mostrarEstado("Ya existe un presupuesto con ese número.", true);
        FORM_PRESUPUESTO.elements.numero.focus();
        return null;
    }
    try{
        const presupuestos = datos.presupuestos.filter(item => item.id !== presupuesto.id);
        guardarDatos({ ...datos, presupuestos: [presupuesto, ...presupuestos] });
        presupuestoId = presupuesto.id;
        cambiosPresupuesto = false;
        porId("titulo-presupuesto").textContent = "Presupuesto n.º " + presupuesto.numero;
        actualizarTotal();
        mostrarHistorial();
        mostrarEstado("Presupuesto guardado en el historial.");
        return presupuesto;
    }catch(error){
        mostrarEstado(error.message, true);
        return null;
    }
}

function mostrarTabla(contenedor, encabezados, registros, vacio){
    contenedor.replaceChildren();
    if(!registros.length){
        const aviso = document.createElement("p");
        aviso.className = "budget-empty";
        aviso.textContent = vacio;
        contenedor.append(aviso);
        return;
    }
    const envoltorio = document.createElement("div");
    envoltorio.className = "budget-table-wrap";
    const tabla = document.createElement("table");
    tabla.className = "budget-table";
    const cabecera = document.createElement("thead");
    const filaCabecera = document.createElement("tr");
    for(const encabezado of encabezados){
        const celda = document.createElement("th");
        celda.scope = "col";
        celda.textContent = encabezado;
        filaCabecera.append(celda);
    }
    const cuerpo = document.createElement("tbody");
    for(const { celdas, acciones } of registros){
        const fila = document.createElement("tr");
        for(const valor of celdas){
            const celda = document.createElement("td");
            celda.textContent = valor;
            fila.append(celda);
        }
        const celdaAcciones = document.createElement("td");
        celdaAcciones.className = "budget-table-actions";
        for(const [etiqueta, accion] of acciones){
            const boton = document.createElement("button");
            boton.type = "button";
            boton.className = "btn btn-light btn-small";
            boton.textContent = etiqueta;
            boton.addEventListener("click", accion);
            celdaAcciones.append(boton);
        }
        fila.append(celdaAcciones);
        cuerpo.append(fila);
    }
    cabecera.append(filaCabecera);
    tabla.append(cabecera, cuerpo);
    envoltorio.append(tabla);
    contenedor.append(envoltorio);
}

function mostrarHistorial(){
    const consulta = claveBusqueda(porId("buscar-historial").value);
    const registros = datos.presupuestos
        .filter(item => claveBusqueda([item.numero, item.cliente, ESTADOS[item.estado]].join(" ")).includes(consulta))
        .map(item => ({
            celdas: ["N.º " + item.numero, item.cliente || "—", ESTADOS[item.estado],
                PLAZOS[item.plazo], MONEDA.format(totalPresupuesto(item.lineas) / 100)],
            acciones: [["Abrir", () => editarPresupuesto(item)]],
        }));
    mostrarTabla(porId("lista-historial"), ["Presupuesto", "Cliente", "Estado", "Plazo de entrega o atención", "Total", "Acciones"],
        registros, consulta ? "No hay coincidencias." : "Todavía no hay presupuestos guardados.");
}

function mostrarCatalogo(){
    const registros = datos.catalogo.map(item => ({
        celdas: item.tipo === "adicional"
            ? [TIPOS[item.tipo], item.detalle, "—", "—", MONEDA.format(item.precio), "—"]
            : [TIPOS[item.tipo], item.detalle, MONEDA.format(item.costo), CANTIDAD.format(item.margen) + " %", MONEDA.format(item.precio), item.unidad],
        acciones: [["Editar", () => editarItem(item)], ["Eliminar", () => eliminarItem(item)]],
    }));
    mostrarTabla(porId("lista-catalogo"), ["Tipo", "Detalle", "Costo", "Margen", "Precio final", "Unidad", "Acciones"],
        registros, "Todavía no hay productos, servicios ni adicionales.");
}

function actualizarTipoItem(){
    const adicional = FORM_ITEM.elements.tipo.value === "adicional";
    for(const etiqueta of FORM_ITEM.querySelectorAll("[data-comercial]")){
        etiqueta.hidden = adicional;
        etiqueta.querySelector("input").disabled = adicional;
    }
    porId("etiqueta-precio").textContent = adicional ? "Valor" : "Precio final";
}

function editarItem(item){
    itemId = item?.id ?? null;
    FORM_ITEM.reset();
    if(item){
        for(const campo of ["tipo", "detalle", "costo", "margen", "precio", "unidad"]){
            FORM_ITEM.elements[campo].value = item[campo];
        }
    }
    actualizarTipoItem();
    porId("titulo-editor-item").textContent = item ? "Editar ítem" : "Nuevo ítem";
    EDITOR_ITEM.showModal();
}

function gestionarCatalogo(evento){
    evento.preventDefault();
    const campos = leerCampos(FORM_ITEM);
    const adicional = campos.tipo === "adicional";
    if(!campos.detalle || (!adicional && !campos.unidad)){
        mostrarEstado("Ingresá el detalle y la unidad del ítem.", true);
        return;
    }
    const item = {
        id: itemId ?? crearId(), tipo: campos.tipo, detalle: campos.detalle, precio: Number(campos.precio),
        costo: adicional ? 0 : Number(campos.costo), margen: adicional ? 0 : Number(campos.margen),
        unidad: adicional ? "un." : campos.unidad,
    };
    try{
        const catalogo = itemId ? datos.catalogo.map(registro => registro.id === itemId ? item : registro) : [...datos.catalogo, item];
        guardarDatos({ ...datos, catalogo });
        mostrarCatalogo();
        EDITOR_ITEM.close();
        mostrarEstado("Ítem guardado en el catálogo.");
    }catch(error){
        mostrarEstado(error.message, true);
    }
}

function eliminarItem(item){
    if(!window.confirm("¿Eliminar este ítem del catálogo? Las copias en tus presupuestos se conservan.")) return;
    try{
        guardarDatos({ ...datos, catalogo: datos.catalogo.filter(registro => registro.id !== item.id) });
        mostrarCatalogo();
        mostrarEstado("Ítem eliminado del catálogo.");
    }catch(error){
        mostrarEstado(error.message, true);
    }
}

function mostrarOpciones(){
    const contenedor = porId("opciones-items");
    const consulta = claveBusqueda(porId("buscar-items").value);
    const items = datos.catalogo.filter(item => claveBusqueda(TIPOS[item.tipo] + " " + item.detalle).includes(consulta));
    contenedor.replaceChildren();
    if(!items.length){
        const aviso = document.createElement("p");
        aviso.className = "budget-empty";
        aviso.textContent = consulta ? "No hay coincidencias." : "Creá ítems en Catálogo para poder seleccionarlos.";
        contenedor.append(aviso);
    }
    for(const item of items){
        const etiqueta = document.createElement("label");
        const control = document.createElement("input");
        const detalle = document.createElement("span");
        control.type = "checkbox";
        control.value = item.id;
        control.checked = seleccion.has(item.id);
        detalle.textContent = TIPOS[item.tipo] + " · " + item.detalle + " · " + MONEDA.format(item.precio);
        etiqueta.append(control, detalle);
        contenedor.append(etiqueta);
    }
}

function aplicarSeleccion(evento){
    evento.preventDefault();
    const agregados = new Set();
    const disponibles = new Set(datos.catalogo.map(item => item.id));
    for(const fila of Array.from(LINEAS.children)){
        const origen = fila.dataset.origen;
        if(origen && disponibles.has(origen) && !seleccion.has(origen)){
            // Quitar una selección quita su copia; los ítems borrados del catálogo se conservan.
            fila.remove();
            cambiosPresupuesto = true;
        }else if(origen){
            agregados.add(origen);
        }
    }
    for(const item of datos.catalogo){
        if(!seleccion.has(item.id) || agregados.has(item.id)) continue;
        agregarLinea({ origen: item.id, tipo: item.tipo, detalle: item.detalle, precio: item.precio, unidad: item.unidad, cantidad: 1 });
        cambiosPresupuesto = true;
    }
    SELECTOR.close();
    actualizarTotal();
}

function textoPresupuesto(presupuesto){
    const datosMensaje = [];
    const saludo = presupuesto.cliente ? "Hola, " + presupuesto.cliente + "." : "¡Hola!";
    datosMensaje.push(saludo + " Te paso el presupuesto n.º " + presupuesto.numero + ":");
    datosMensaje.push("");
    for(const linea of presupuesto.lineas){
        const cantidad = linea.tipo === "adicional" ? "Adicional · " : CANTIDAD.format(linea.cantidad) + " " + linea.unidad + " · ";
        datosMensaje.push("• " + cantidad + linea.detalle + ": " + MONEDA.format(subtotalLinea(linea) / 100));
    }
    datosMensaje.push("", "Total: " + MONEDA.format(totalPresupuesto(presupuesto.lineas) / 100) + " ARS");
    datosMensaje.push("Plazo: " + PLAZOS[presupuesto.plazo] + ".");
    if(presupuesto.direccion) datosMensaje.push("Dirección: " + presupuesto.direccion + ".");
    const firma = datos.perfil.responsable || datos.perfil.empresa;
    datosMensaje.push("", "¿Te parece bien? Confirmame y coordinamos.", ...(firma ? [firma] : []));
    return datosMensaje.join("\n");
}

function numeroWhatsApp(telefono){
    const digitos = telefono.replace(/\D/g, "");
    return /^\d{8,10}$/.test(digitos) ? "549" + digitos : "";
}

async function compartirPresupuesto(accion){
    const digitos = numeroWhatsApp(FORM_PRESUPUESTO.elements.telefono.value);
    if(accion === "whatsapp" && !digitos){
        mostrarEstado("Ingresá el número de WhatsApp con el código de área.", true);
        FORM_PRESUPUESTO.elements.telefono.focus();
        return;
    }
    if(cambiosPresupuesto || !presupuestoId) return;
    const presupuesto = datos.presupuestos.find(item => item.id === presupuestoId);
    if(!presupuesto) return;
    const mensaje = textoPresupuesto(presupuesto);
    if(accion === "whatsapp"){
        const enlace = document.createElement("a");
        enlace.href = "https://wa.me/" + digitos + "?" + new URLSearchParams({ text: mensaje });
        enlace.target = "_blank";
        enlace.rel = "noopener noreferrer";
        enlace.click();
        mostrarEstado("Presupuesto guardado. Revisá el mensaje en WhatsApp antes de enviarlo.");
        return;
    }
    try{
        await navigator.clipboard.writeText(mensaje);
        mostrarEstado("Presupuesto guardado y copiado.");
    }catch{
        porId("texto-para-copiar").value = mensaje;
        porId("copia-manual").showModal();
        porId("texto-para-copiar").select();
    }
}

async function generarPdf(){
    if(pdfOcupado) return;
    const estado = FORM_PRESUPUESTO.elements.estado.value;
    if(!["aprobado", "finalizado"].includes(estado)){
        Swal.fire({
            toast: true,
            position: "top-end",
            icon: "warning",
            titleText: "Para generar la constancia en PDF, cambiá el estado a Aprobado o Finalizado.",
            background: "var(--paper)",
            color: "var(--ink)",
            showConfirmButton: false,
            timer: 4000,
            timerProgressBar: true,
        });
        return;
    }
    if(cambiosPresupuesto || !presupuestoId) return;
    const presupuesto = datos.presupuestos.find(item => item.id === presupuestoId);
    if(!presupuesto) return;
    const perfil = datos.perfil;
    pdfOcupado = true;
    actualizarTotal();
    try{
        const resultado = await new Impresor().print({
            template: "/printables/constancia-trabajo.html",
            prePrint: async ($doc, ventana) => {
                ventana.document.title = "Constancia - Presupuesto " + presupuesto.numero;
                const fichas = {
                    empresa: perfil.empresa || perfil.responsable,
                    responsable: perfil.empresa && perfil.responsable,
                    contacto: [perfil.direccion, perfil.web].filter(Boolean).join(" · "),
                    whatsapp: perfil.telefono && "WhatsApp +54 9 " + perfil.telefono,
                    numero: presupuesto.numero, cliente: presupuesto.cliente,
                    fechaCreacion: presupuesto.creado ? new Date(presupuesto.creado).toLocaleDateString("es-AR") : "",
                    telefono: presupuesto.telefono, direccion: presupuesto.direccion,
                    plazo: PLAZOS[presupuesto.plazo], alias: perfil.alias, titular: perfil.titular,
                    total: MONEDA.format(totalPresupuesto(presupuesto.lineas) / 100) + " ARS",
                };
                for(const [campo, valor] of Object.entries(fichas)){
                    $doc.find("[data-dato='" + campo + "']").text(valor);
                    if(!valor) $doc.find("[data-opcional='" + campo + "']").attr("hidden", "");
                }
                const whatsapp = numeroWhatsApp(perfil.telefono);
                if(whatsapp){
                    $doc.find("[data-dato='whatsapp']").attr("href", "https://wa.me/" + whatsapp);
                    $doc.find("[data-dato='whatsapp']").text("WhatsApp +54 9 " + perfil.telefono);
                }
                if(!perfil.alias && !perfil.titular) $doc.find("#transferencia").attr("hidden", "");
                for(const linea of presupuesto.lineas){
                    const fila = $doc.find("#plantilla-renglon")[0].content.firstElementChild.cloneNode(true);
                    const detalle = linea.tipo === "adicional" ? "Adicional · " + linea.detalle : linea.detalle;
                    const cantidad = linea.tipo === "adicional" ? "—" : CANTIDAD.format(linea.cantidad) + " " + linea.unidad;
                    const valores = [detalle, cantidad, MONEDA.format(linea.precio), MONEDA.format(subtotalLinea(linea) / 100)];
                    valores.forEach((valor, indice) => { fila.cells[indice].textContent = valor; });
                    $doc.find("#renglones").append(fila);
                }
                if(perfil.logo){
                    const imagen = $doc.find("#logo")[0];
                    imagen.src = perfil.logo;
                    await imagen.decode();
                    imagen.hidden = false;
                }
            },
        });
        if(!resultado.ok) throw new Error(resultado.error);
        mostrarEstado("Constancia preparada. Elegí Guardar como PDF en el diálogo de impresión.");
    }catch(error){
        mostrarEstado(error.message || "No se pudo preparar la constancia.", true);
    }finally{
        pdfOcupado = false;
        actualizarTotal();
    }
}

function cargarPantalla(){
    cambiosPresupuesto = false;
    editarPresupuesto();
    const { logo, ...perfil } = PERFIL_VACIO;
    cargarCampos(FORM_PERFIL, datos.perfil, perfil);
    FORM_PERFIL.dataset.modificado = "false";
    mostrarLogo();
    mostrarCatalogo();
    mostrarHistorial();
}

for(const boton of document.querySelectorAll("[data-panel]")){
    boton.addEventListener("click", () => mostrarPanel(boton.dataset.panel));
}
porId("descargar-configuracion").addEventListener("click", descargarConfiguracion);
porId("cargar-configuracion").addEventListener("click", () => ARCHIVO_CONFIGURACION.click());
porId("cargar-desde-bienvenida").addEventListener("click", () => ARCHIVO_BIENVENIDA.click());
ARCHIVO_CONFIGURACION.addEventListener("change", cargarConfiguracion);
ARCHIVO_BIENVENIDA.addEventListener("change", cargarConfiguracion);
ARCHIVO_LOGO.addEventListener("change", procesarLogotipo);
porId("quitar-logo").addEventListener("click", () => {
    if(logoOcupado) return;
    try{
        guardarDatos({ ...datos, perfil: { ...datos.perfil, logo: "" } });
        mostrarLogo();
        mostrarEstado("Logo eliminado.");
    }catch(error){
        mostrarEstado(error.message, true);
    }
});
porId("empezar").addEventListener("click", () => {
    if(perfilOcupado) return;
    BIENVENIDA.close();
    mostrarPanel(lecturaFallida ? "presupuesto" : "negocio");
    if(lecturaFallida){
        mostrarEstado("No se pudieron leer los datos guardados. Cargá una copia para recuperarlos.", true);
        return;
    }
    try{
        guardarDatos({ ...datos, bienvenidaVista: true });
    }catch(error){
        mostrarEstado(error.message, true);
    }
});
BIENVENIDA.addEventListener("cancel", evento => {
    evento.preventDefault();
    porId("empezar").click();
});
FORM_PERFIL.addEventListener("submit", guardarPerfil);
FORM_PERFIL.addEventListener("input", evento => {
    if(evento.target !== ARCHIVO_LOGO) FORM_PERFIL.dataset.modificado = "true";
});
porId("nuevo-presupuesto").addEventListener("click", () => editarPresupuesto());
porId("buscar-historial").addEventListener("input", mostrarHistorial);
porId("nuevo-item").addEventListener("click", () => editarItem());
porId("cancelar-item").addEventListener("click", () => EDITOR_ITEM.close());
FORM_ITEM.elements.tipo.addEventListener("change", actualizarTipoItem);
FORM_ITEM.addEventListener("input", evento => {
    const costo = FORM_ITEM.elements.costo.valueAsNumber;
    const margenInput = FORM_ITEM.elements.margen;
    const precioInput = FORM_ITEM.elements.precio;
    if(evento.target.name === "precio"){
        const precio = precioInput.valueAsNumber;
        margenInput.value = Number.isFinite(costo) && costo > 0 && Number.isFinite(precio)
            ? String(Math.round((precio - costo) / costo * 100))
            : "0";
        return;
    }
    if(!["costo", "margen"].includes(evento.target.name)) return;
    const margen = margenInput.valueAsNumber;
    const precio = Math.round(costo * (100 + margen)) / 100;
    precioInput.value = Number.isFinite(precio) ? precio : "";
});
FORM_ITEM.addEventListener("submit", gestionarCatalogo);
porId("agregar-linea").addEventListener("click", () => {
    const fila = agregarLinea({ tipo: "manual", detalle: "", cantidad: 1, unidad: "un.", precio: "" });
    cambiosPresupuesto = true;
    actualizarTotal();
    fila.querySelector('[data-campo="detalle"]').focus();
});
porId("seleccionar-items").addEventListener("click", () => {
    seleccion = new Set(Array.from(LINEAS.children, fila => fila.dataset.origen).filter(Boolean));
    porId("buscar-items").value = "";
    mostrarOpciones();
    SELECTOR.showModal();
});
porId("cancelar-selector").addEventListener("click", () => SELECTOR.close());
porId("buscar-items").addEventListener("input", mostrarOpciones);
porId("opciones-items").addEventListener("change", evento => {
    const control = evento.target;
    if(control.checked) seleccion.add(control.value);
    else seleccion.delete(control.value);
});
porId("form-selector").addEventListener("submit", aplicarSeleccion);
LINEAS.addEventListener("click", evento => {
    const boton = evento.target.closest("[data-quitar]");
    if(!boton) return;
    const fila = boton.closest(".budget-line");
    fila.remove();
    cambiosPresupuesto = true;
    actualizarTotal();
});
LINEAS.addEventListener("input", () => {
    cambiosPresupuesto = true;
    actualizarTotal();
});
FORM_PRESUPUESTO.addEventListener("input", () => {
    cambiosPresupuesto = true;
    actualizarTotal();
});
FORM_PRESUPUESTO.addEventListener("submit", evento => {
    evento.preventDefault();
    guardarPresupuesto();
});
porId("enviar-presupuesto").addEventListener("click", () => compartirPresupuesto("whatsapp"));
porId("copiar-presupuesto").addEventListener("click", () => compartirPresupuesto("copiar"));
BOTON_PDF.addEventListener("click", generarPdf);
window.addEventListener("storage", evento => {
    if(evento.key === CLAVE_DATOS || evento.key === null) mostrarEstado("Los datos cambiaron en otra pestaña. Recargá esta página para ver la última versión.", true);
});

try{
    contenidoGuardado = localStorage.getItem(CLAVE_DATOS);
    if(contenidoGuardado !== null) datos = prepararDatos(contenidoGuardado);
}catch{
    lecturaFallida = true;
}
cargarPantalla();
if(!datos.bienvenidaVista) BIENVENIDA.showModal();
if(lecturaFallida) mostrarEstado("No se pudieron leer los datos del navegador. Podés cargar una copia guardada.", true);
