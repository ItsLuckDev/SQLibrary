/* === INFOBOX: finestra con tabella completa, schema DB o manuale SQL === */
const infoBox = document.getElementById("infoBox");
const pannelli = ["tabellaInfo", "schemaFrame", "manualeFrame"].map(id => document.getElementById(id));

// mostra solo il pannello scelto e apre la finestra
function apri(id) {
  pannelli.forEach(p => p.hidden = p.id !== id);
  infoBox.showModal();
}

// Tabella risultante
document.getElementById("outputTable").addEventListener("click", () => {
  const preview = document.querySelector("#outputTable table");
  if (!preview.rows.length) return; // niente da mostrare prima di "Esegui"
  infoBox.querySelector(".resTable").innerHTML = preview.innerHTML;
  apri("tabellaInfo");
});

// BZ: lo schema DB si apre nella stessa infoBox, al posto della tabella
document.getElementById("schemaBtn").addEventListener("click", () => apri("schemaFrame"));

// Manuale SQL
document.getElementById("manualeBtn").addEventListener("click", () => apri("manualeFrame"));
