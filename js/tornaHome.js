import { freemode } from "./mod.js";

/* === TORNA ALLA HOME: chiede conferma perché uscendo si perde tutto === */
const avviso = freemode
  ? "Vuoi tornare alla home? Le modifiche al database andranno perse."
  : "Vuoi tornare alla home? Dovrai ricominciare i livelli da capo.";

document.getElementById("homeBtn").addEventListener("click", () => {
  if (confirm(avviso)) window.location.href = "home.html";
});
