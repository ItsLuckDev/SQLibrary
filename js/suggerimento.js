/* === SUGGERIMENTO DELLA BIBLIOTECARIA === */
const hintBtn = document.getElementById("hintBtn");
hintBtn.addEventListener("click", async () => {
  hintBtn.style.display = "none";
  const hint = document.getElementById("hint");
  hint.textContent = "Inserire qui il suggerimento per il livello"; //da cambiare con il suggerimento restituito dal DB
  hint.style.display = "block";
});
