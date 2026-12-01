/* === GIOCA: manda alla pagina del gioco === */
document.getElementById("gioca").addEventListener("click", () => {
    window.location.href = "gioco.html";
});

/* === ESERCITATI: setta i parametri del gioco e manda alla freemode === */
document.getElementById("esercitati").addEventListener("click", () => {
    window.location.href = "gioco.html?mod=freeMode";
});