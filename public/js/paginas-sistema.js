try{
    document.documentElement.dataset.theme = localStorage.getItem("thienzo-theme") === "dark" ? "dark" : "light";
}catch(error){
    document.documentElement.dataset.theme = "light";
}
