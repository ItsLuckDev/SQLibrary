/* === MODALITÀ: gioco normale o freemode, letta dall'URL === */
export const freemode = new URLSearchParams(window.location.search).get("mod") === "freeMode";

// freemode: la classe sul body nasconde via CSS gli elementi del gioco
if (freemode) document.body.classList.add("freemode");
