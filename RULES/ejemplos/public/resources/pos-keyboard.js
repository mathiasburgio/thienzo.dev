class PosKeyboard{
    constructor(){
        this.initialized = false;
        this.isOpen = false;
        this.maxWidth = "100%";
        this.resolvePromise = null;
        this.teclaCierre = null;
        this.reemplazarValor = false;
        this.htmlElements = {
            backdrop: null,
            keyboard: null,
            display: null,
            label: null,
            keys: null
        }
    }
    async init(locationHtml = "/html/PosKeyboard.html") {
        if (this.initialized) return;
        try {
            const html = await fetch(locationHtml, {signal: AbortSignal.timeout(6000)});
            if(!html.ok) throw new Error("No se pudo cargar el teclado táctil");
            const htmlText = await html.text();
            document.body.insertAdjacentHTML("beforeend", htmlText);

            this.htmlElements.backdrop = document.getElementById('posBackdrop');
            this.htmlElements.keyboard = document.getElementById('posKeyboard');
            this.htmlElements.display = document.getElementById('posDisplay');
            this.htmlElements.label = document.getElementById('posKeyboardLabel');
            this.htmlElements.keys = document.querySelectorAll('.pos-key');

            this.htmlElements.keys.forEach(key => {
                key.addEventListener('click', (e) => {
                    e.preventDefault(); 
                    const val = key.getAttribute('data-val');
                    const action = key.getAttribute('data-action');
                    let cur = this.reemplazarValor ? '' : this.htmlElements.display.value;

                    if (val !== null) {
                        this.reemplazarValor = false;
                        if (key.classList.contains('key-frac') || key.classList.contains('key-qty')) {
                            this.htmlElements.display.value = val;
                        } else {
                            if (val === '.' && cur.includes('.')) return;
                            this.htmlElements.display.value = (cur === '0' && val !== '.') ? val : cur + val;
                        }
                    } else if (action !== null) {
                        if(action === 'clear' || action === 'delete') this.reemplazarValor = false;
                        if (action === 'clear') this.htmlElements.display.value = '';
                        if (action === 'delete') this.htmlElements.display.value = cur.slice(0, -1);
                        if (action === 'cancel') this.close(null);
                        if (action === 'accept') this.close(this.htmlElements.display.value);
                    }
                });
            });

            document.addEventListener('keydown', (e) => {
                if (!this.isOpen || $("body").hasClass("pos-keyboard-open") == false) return;
                e.stopImmediatePropagation();
                if (e.key === 'Escape') { e.preventDefault(); this.teclaCierre = e.key; this.close(null); }
                else if (e.key === 'Enter') { e.preventDefault(); this.teclaCierre = e.key; this.close(this.htmlElements.display.value); }
                else if (e.key === 'Backspace') { e.preventDefault(); this.htmlElements.display.value = this.reemplazarValor ? '' : this.htmlElements.display.value.slice(0, -1); this.reemplazarValor = false; }
                else if (/^[0-9\.]$/.test(e.key)) {
                    e.preventDefault();
                    if(this.reemplazarValor) this.htmlElements.display.value = '';
                    this.reemplazarValor = false;
                    if (e.key === '.' && this.htmlElements.display.value.includes('.')) return;
                    this.htmlElements.display.value += e.key;
                }
            }, true);
            document.addEventListener('keyup', e=>{
                if(!this.isOpen && e.key !== this.teclaCierre) return;
                e.preventDefault();
                e.stopImmediatePropagation();
                if(e.key === this.teclaCierre) this.teclaCierre = null;
            }, true);

            this.htmlElements.backdrop.addEventListener('click', () => this.close(null));

            this.initialized = true;
            console.log("POS Keyboard loaded");
        } catch (err) {
            console.error("Error cargando POS Keyboard:", err);
        }
    }
    bind($elements, label='', value=null, width=null, callback=null){
        if($elements instanceof jQuery == false) throw new Error("PosKeyboard.bind requiere un elemento jQuery o un selector");
        //if(Array.isArray($elements) == false) $elements = [$elements];

        $elements.off("click.posKeyboard").on("click.posKeyboard", async (e) => {
            e.preventDefault();
            const $target = $(e.currentTarget);
            if($target.is(":disabled") || this.isOpen) return;
            const initialValue = value ?? $target.data("poskeyboard-value") ?? ($target.is("input[type='number'], input[mask-original-type='number']") ? numberFormatter.getValue($target) : $target.val()) ?? '';
            const labelText = label || $target.data("poskeyboard-label") || $target.attr("name") || '';
            const maxWidth = width || $target.data("poskeyboard-width") || this.maxWidth;
            let resp = await this.open({initialValue, labelText, maxWidth});
            if(resp === null) return;
            if($target.is("input")){
                if($target.is("input[type='number'], input[mask-original-type='number']")) numberFormatter.setValue($target, utils.getNumber(resp, 0));
                else $target.val(resp);
                $target.trigger("change");
            }
            if(callback) callback(resp, $target);
        });
    }
    open({initialValue = '', labelText = '', maxWidth = this.maxWidth}) {
        return new Promise((resolve) => {
            $("body").addClass("pos-keyboard-open");
            this.isOpen = true;
            this.resolvePromise = resolve;
            this.reemplazarValor = true;
            this.htmlElements.display.value = initialValue;
            this.htmlElements.label.innerText = labelText;
            this.htmlElements.keyboard.style.maxWidth = maxWidth;
            
            this.htmlElements.backdrop.classList.add('show');
            this.htmlElements.keyboard.classList.add('show');
            document.body.classList.add('pos-keyboard-open');
        });
    }
    close(returnValue){
        $("body").removeClass("pos-keyboard-open");
        this.isOpen = false;
        this.htmlElements.backdrop.classList.remove('show');
        this.htmlElements.keyboard.classList.remove('show');
        document.body.classList.remove('pos-keyboard-open');
        
        if (this.resolvePromise) {
            this.resolvePromise(returnValue);
            this.resolvePromise = null;
        }
    }
}
