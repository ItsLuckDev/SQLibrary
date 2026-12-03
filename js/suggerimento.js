/* === SUGGERIMENTO DELLA BIBLIOTECARIA === */
const hintBtn = document.getElementById("hintBtn");
hintBtn.addEventListener("click", async () => {
  hintBtn.style.display = "none";
  const hint = document.getElementById("hint");
  hint.style.display = "block";
});
