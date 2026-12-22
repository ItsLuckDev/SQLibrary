/* === SUGGERIMENTO DELLA BIBLIOTECARIA === */
const hintBtn = document.getElementById("hintBtn");
hintBtn.addEventListener("click", () => {
  hintBtn.style.display = "none";
  const hint = document.getElementById("hint");
  hint.style.display = "block";
});
