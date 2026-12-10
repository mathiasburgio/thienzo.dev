try{
    const tema = localStorage.getItem("thienzo-theme");
    const oscuro = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.dataset.theme = tema === "dark" || tema === "light"
        ? tema
        : document.documentElement.dataset.theme || (oscuro ? "dark" : "light");
}catch(error){
    const oscuro = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.dataset.theme = document.documentElement.dataset.theme || (oscuro ? "dark" : "light");
}
