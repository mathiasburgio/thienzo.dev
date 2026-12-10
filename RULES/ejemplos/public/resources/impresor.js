class Impresor{
    constructor(debug=false){
        this.posPrinter = null;
        this.debug = debug;
        this.model = "";
        this.urlPosPrinter = "http://localhost:9005";
        this.tab = null;

        if(debug) this.showIframe();
    }
    static usaImpresoraElectron(){
        const ruta = window.location.pathname.replace(/\/+$/, "");
        
        //descomentar esto si se quiere limitar la impresión a ciertas rutas en Electron
        //const rutasImpresionElectron = ["/dashboard/vender", "/dashboard/vender-tactil"]; 
        //return window.electronAPI?.isElectron === true && rutasImpresionElectron.includes(ruta);

        return window.electronAPI?.isElectron === true
    }
    static modalConfiguracionElectron(){
        const api = window.electronAPI;
        if(!api?.isElectron) return;

        modal.show({
            title: "Configurar impresora",
            body: `
                <div class="form-group">
                    <label for="impresora-electron-nombre">Impresora</label>
                    <div class="input-group">
                        <select class="form-control" id="impresora-electron-nombre" disabled></select>
                        <div class="input-group-append">
                            <button type="button" class="btn btn-outline-secondary" name="actualizar-impresoras" title="Actualizar impresoras" aria-label="Actualizar impresoras"><i class="fas fa-sync-alt" aria-hidden="true"></i></button>
                        </div>
                    </div>
                </div>
                <div class="form-group">
                    <label for="impresora-electron-papel">Tamaño de papel</label>
                    <select class="form-control" id="impresora-electron-papel">
                        <option value="A4">A4</option>
                        <option value="58">Térmica de 58 mm</option>
                        <option value="80">Térmica de 80 mm</option>
                    </select>
                </div>
                <div class="small mb-3 d-none" role="status" name="estado-impresora"></div>
                <div class="alert alert-info d-none" name="confirmar-prueba" role="group" aria-labelledby="impresora-electron-pregunta">
                    <p class="mb-2" id="impresora-electron-pregunta">Elegí la impresora en el navegador. ¿Salió la impresión?</p>
                    <button type="button" class="btn btn-sm btn-primary" name="prueba-si">Sí</button>
                    <button type="button" class="btn btn-sm btn-outline-secondary ml-1" name="prueba-no">No</button>
                </div>
                <button type="button" class="btn btn-primary btn-block" name="configurar-impresora" disabled>Configurar</button>
                <button type="button" class="btn btn-outline-secondary btn-block" name="impresora-avanzada">Configuración avanzada</button>`,
            onShown: ()=>{
                const cuerpo = modal.element.find(".modal-body");
                const nombre = cuerpo.find("#impresora-electron-nombre");
                const papel = cuerpo.find("#impresora-electron-papel");
                const actualizar = cuerpo.find("[name='actualizar-impresoras']");
                const configurar = cuerpo.find("[name='configurar-impresora']");
                const avanzada = cuerpo.find("[name='impresora-avanzada']");
                const estado = cuerpo.find("[name='estado-impresora']");
                const confirmacion = cuerpo.find("[name='confirmar-prueba']");
                const controles = nombre.add(papel).add(actualizar);
                const puedeConfigurar = typeof api.configurarImpresora === "function";

                const mostrarEstado = (mensaje, error=false)=>estado.text(mensaje)
                    .toggleClass("d-none", !mensaje).toggleClass("text-danger", error);
                const habilitarConfiguracion = ()=>configurar.prop("disabled", !puedeConfigurar || !nombre.val());

                const cargarImpresoras = async (inicial=false)=>{
                    controles.add(configurar).prop("disabled", true);
                    mostrarEstado("Buscando impresoras de Windows…");
                    try{
                        const [impresoras, conf] = await Promise.all([
                            api.printersList(), 
                            inicial ? api.getConfig() : null
                        ]);
                        const guardada = conf?.printer;
                        const seleccion = nombre.val() || guardada?.name || "";
                        nombre.empty().append($("<option>", {value: "", text: "Seleccioná una impresora"}));
                        for(const impresora of impresoras){
                            nombre.append($("<option>", {value: impresora.name, text: impresora.displayName || impresora.name}));
                        }
                        nombre.val(impresoras.some(impresora=>impresora.name === seleccion) ? seleccion : "");
                        if((guardada?.strategy || guardada?.printStrategy) === "ticketera"){
                            const papelGuardado = Number(guardada.paper);
                            const ancho = Number(guardada.charsPerLine);
                            const papelAnterior = ancho !== 58 && ancho > 40 ? 80 : 58;
                            papel.val([58, 80].includes(papelGuardado) ? papelGuardado : papelAnterior);
                        }
                        if(!impresoras.length) mostrarEstado("Windows no encontró impresoras. Conectá una y actualizá el listado.");
                        else if(!puedeConfigurar) mostrarEstado("Actualizá Mateflix Electron para usar la configuración rápida.");
                        else mostrarEstado("");
                    }catch(err){
                        mostrarEstado(err.message || "No se pudieron cargar las impresoras.", true);
                    }finally{
                        controles.prop("disabled", false);
                        habilitarConfiguracion();
                    }
                };

                nombre.on("change", habilitarConfiguracion);
                actualizar.on("click", ()=>cargarImpresoras());
                avanzada.on("click", async ()=>{
                    avanzada.prop("disabled", true);
                    try{
                        await api.gotoConfiguracion();
                    }catch(err){
                        mostrarEstado(err.message || "No se pudo abrir la configuración avanzada.", true);
                    }finally{
                        avanzada.prop("disabled", false);
                    }
                });
                configurar.on("click", async ()=>{
                    const nombreImpresora = nombre.val();
                    const tamanio = papel.val();
                    if(!nombreImpresora || !puedeConfigurar) return;
                    controles.add(configurar).add(avanzada).prop("disabled", true);
                    mostrarEstado(tamanio === "A4" ? "Abriendo la prueba en el navegador…" : "Configurando LPT1… Si Windows solicita permiso, aceptalo para continuar.");
                    try{
                        const resultado = await api.configurarImpresora({nombre: nombreImpresora, papel: tamanio === "A4" ? tamanio : Number(tamanio)});
                        if(!resultado?.ok || resultado.errorPrueba){
                            throw new Error(resultado?.errorPrueba || resultado?.error || "No se pudo configurar la impresora.");
                        }
                        mostrarEstado("");
                        confirmacion.removeClass("d-none").find("[name='prueba-si']").focus();
                    }catch(err){
                        mostrarEstado(err.message || "No se pudo configurar la impresora.", true);
                    }finally{
                        avanzada.prop("disabled", false);
                        if(confirmacion.hasClass("d-none")){
                            controles.prop("disabled", false);
                            habilitarConfiguracion();
                        }
                    }
                });

                confirmacion.find("[name='prueba-si']").on("click", ()=>{
                    modal.hide();
                    menu.toast({level: "success", title: "Impresora", message: "Impresora configurada y prueba confirmada."});
                });
                
                confirmacion.find("[name='prueba-no']").on("click", ()=>{
                    confirmacion.addClass("d-none");
                    mostrarEstado("Revisá la conexión y el papel. Podés volver a configurar para repetir la prueba o abrir la configuración avanzada.");
                    controles.prop("disabled", false);
                    habilitarConfiguracion();
                    configurar.focus();
                });
                void cargarImpresoras(true);
            }
        });
    }
    showIframe(){
        $("#impresor").css("width", "90vw").css("height", "50vh").css("margin-top", "30px").removeClass("d-none").addClass("m-auto")
    }
    async pingPosPrinter(){
        try{
            let resp = await $.get({
                url: this.urlPosPrinter + "/ping",
                cache: false,
                processData: false,
                timeout: 1000
            });
            return (resp === "pong");
        }catch(err){
            return false;
        }
    }
    async printPosPrinter(lines){
        try{
            let resp = await $.post({
                url: this.urlPosPrinter + "/print",
                data: JSON.stringify(lines),
                contentType: "application/json; charset=utf-8",
                cache: false,
                processData: false,
                timeout: 1000
            });
            return resp;
        }catch(err){
            return false;
        }
    }
    async print({template, prePrint=null, wait=200}){
        try{
            $("#impresor").remove();
            const iframe = $("<iframe>", {id: "impresor", class: "d-none", src: template});
            await new Promise((resolve, reject)=>{
                const timeout = setTimeout(()=>reject(new Error("No se pudo cargar la plantilla de impresión.")), 8000);
                iframe.one("load", ()=>{
                    clearTimeout(timeout);
                    resolve();
                });
                $("body").append(iframe);
            });
            this.tab = iframe[0].contentWindow;
            const $doc = $(this.tab.document);
            if(prePrint) await prePrint($doc, this.tab);
            this.setBackgrounds($doc);
            await new Promise(resolve=>setTimeout(resolve, wait));
            const api = window.electronAPI;
            if(!api?.isElectron){
                this.tab.print();
                return {ok: true};
            }
            if(!Impresor.usaImpresoraElectron()){
                if(!api.abrirDocumentoImpresion) throw new Error("Actualizá Mateflix Electron para imprimir desde el navegador.");
                const resultado = await api.abrirDocumentoImpresion(this.prepararDocumentoNavegador());
                if(!resultado?.ok) throw new Error(resultado?.error || "No se pudo abrir la impresión en el navegador.");
                return {ok: true};
            }
            const {printer} = await api.getConfig();
            const html = this.tab.document.documentElement.outerHTML;
            if((printer?.strategy || printer?.printStrategy) === "preview"){
                const resultado = await api.htmlToPdf(html, true);
                if(resultado?.ok === false) throw new Error(resultado.error);
                return {ok: true};
            }
            const resultado = await api.printHTML(html, true, printer?.name);
            if(resultado?.ok === false) throw new Error(resultado.error);
            return {ok: true};
        }catch(err){
            const error = err.message || "No se pudo imprimir.";
            if(typeof menu !== "undefined") menu.toast({level: "warning", title: "Impresión", message: error});
            return {ok: false, error};
        }
    }
    prepararDocumentoNavegador(){
        const documento = this.tab.document;
        const copia = documento.documentElement.cloneNode(true);
        copia.querySelectorAll("base").forEach(base=>base.remove());
        const base = documento.createElement("base");
        base.href = documento.URL;
        copia.querySelector("head").prepend(base);

        const originales = documento.querySelectorAll("canvas");
        copia.querySelectorAll("canvas").forEach((canvas, indice)=>{
            const imagen = documento.createElement("img");
            for(const atributo of canvas.attributes) imagen.setAttribute(atributo.name, atributo.value);
            imagen.src = originales[indice].toDataURL();
            canvas.replaceWith(imagen);
        });
        return "<!doctype html>" + copia.outerHTML;
    }
    setBackgrounds($doc){
        $doc.find(".bg-light, .bg-light td, .bg-light th").attr("style", "background: #eee !important");
        $doc.find(".bg-danger, .bg-danger td, .bg-danger th").attr("style", "background: #dc3545 !important");
        $doc.find(".bg-info, .bg-info td, .bg-info th").attr("style", "background: #17a2b8 !important");
        $doc.find(".bg-primary, .bg-primary td, .bg-primary th").attr("style", "background: #007bff !important");
        $doc.find(".bg-secondary, .bg-secondary td, .bg-secondary th").attr("style", "background: #6c757d !important");
        $doc.find(".bg-dark, .bg-dark td, .bg-dark th").attr("style", "background: #343a40 !important");
        $doc.find(".bg-warning, .bg-warning td, .bg-warning th").attr("style", "background: #ffc107 !important");
        $doc.find(".thead-dark, .thead-dark th").attr("style", "background: #343a40 !important; color: white !important");
    }
}
