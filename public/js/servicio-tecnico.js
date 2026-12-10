const CLAVE_TEMA = "thienzo-theme";

function aplicarTema(tema){
    const valor = tema === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = valor;
    const selector = document.getElementById("dark-mode");
    if(selector) selector.checked = valor === "dark";
}

try{
    aplicarTema(localStorage.getItem(CLAVE_TEMA));
}catch(error){
    aplicarTema("light");
}

document.addEventListener("DOMContentLoaded", () => {
    inicializarContacto(new Modal());
    aplicarTema(document.documentElement.dataset.theme);
    document.getElementById("dark-mode").addEventListener("change", event => {
        const tema = event.target.checked ? "dark" : "light";
        aplicarTema(tema);
        try{ localStorage.setItem(CLAVE_TEMA, tema); }catch(error){}
    });

    const anio = document.getElementById("currentYear");
    if(anio) anio.textContent = new Date().getFullYear();
});

window.addEventListener("storage", event => {
    if(event.key === CLAVE_TEMA) aplicarTema(event.newValue);
});
