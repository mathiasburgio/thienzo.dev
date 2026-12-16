(() => {
    const CLAVE_TEMA = "thienzo-theme";
    const PREFERENCIA_SISTEMA = window.matchMedia?.("(prefers-color-scheme: dark)");

    function temaGuardado(){
        try{
            const tema = localStorage.getItem(CLAVE_TEMA);
            return tema === "dark" || tema === "light" ? tema : null;
        }catch(error){
            return null;
        }
    }

    function temaDelDispositivo(){
        return PREFERENCIA_SISTEMA?.matches ? "dark" : "light";
    }

    function aplicarTema(tema){
        document.documentElement.dataset.theme = tema;
        const selector = document.getElementById("dark-mode");
        if(selector) selector.checked = tema === "dark";
        const color = document.querySelector('meta[name="theme-color"]');
        if(color) color.content = tema === "dark" ? "#10141c" : "#f8f9fb";
    }

    aplicarTema(temaGuardado() || temaDelDispositivo());

    document.addEventListener("DOMContentLoaded", () => {
        const selector = document.querySelector("#dark-mode[data-tema-manual]");
        if(!selector) return;
        aplicarTema(document.documentElement.dataset.theme);
        selector.addEventListener("change", () => {
            const tema = selector.checked ? "dark" : "light";
            aplicarTema(tema);
            try{ localStorage.setItem(CLAVE_TEMA, tema); }catch(error){}
        });
    }, { once: true });

    if(PREFERENCIA_SISTEMA){
        const actualizarPreferenciaSistema = () => aplicarTema(temaGuardado() || temaDelDispositivo());
        if(PREFERENCIA_SISTEMA.addEventListener){
            PREFERENCIA_SISTEMA.addEventListener("change", actualizarPreferenciaSistema);
        }else if(PREFERENCIA_SISTEMA.addListener){
            PREFERENCIA_SISTEMA.addListener(actualizarPreferenciaSistema);
        }
    }

    window.addEventListener("storage", event => {
        if(event.key === CLAVE_TEMA) aplicarTema(temaGuardado() || temaDelDispositivo());
    });
})();
