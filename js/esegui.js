import { eseguiQuery, eseguiQueryGioco } from "./db.js";
import { freemode } from "./mod.js";

/* === ESEGUI: esegue la query sul database e mostra il risultato === */
const input = document.getElementById("input");

function messaggio(tabella, testo, numeroColonne = 1) {
  const cella = tabella.insertRow().insertCell();
  cella.colSpan = numeroColonne;
  cella.textContent = testo;
}

document.getElementById("esegui").addEventListener("click", () => {
  const tabella = document.querySelector("#outputTable table");
  tabella.replaceChildren();

  if (!input.value.trim()) return;

  let risultato;

  try {
    risultato = freemode
    ? eseguiQuery(input.value)
    : eseguiQueryGioco(input.value);
  } catch (e) {
    messaggio(tabella, "Errore SQL: " + e.message);
    return;
  }

  const { colonne, righe } = risultato;

  // INSERT, UPDATE, DELETE
  if (colonne.length === 0) {
    return messaggio(tabella, "Query eseguita");
  }

  // Intestazione della tabella
  const intestazione = tabella.createTHead().insertRow();

  colonne.forEach(c => {
    const th = document.createElement("th");
    th.textContent = c;
    th.scope = "col";
    intestazione.appendChild(th);
  });

  // SELECT senza risultati
  if (righe.length === 0) {
    return messaggio(tabella, "Nessun risultato", colonne.length);
  }

  // Righe della tabella
  const corpo = tabella.createTBody();

  righe.forEach(riga => {
    const tr = corpo.insertRow();

    riga.forEach(v => {
      tr.insertCell().textContent = v === null ? "NULL" : v;
    });
  });
});
