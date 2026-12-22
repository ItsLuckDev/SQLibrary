import { eseguiQuery, eseguiScript } from "./db.js";
import { spiegaErrore } from "./errori.js";
import { freemode } from "./mod.js";

/* === ESEGUI: esegue la query sul database e mostra il risultato === */
const input = document.getElementById("input");

function messaggio(tabella, testo) {
  tabella.insertRow().insertCell().textContent = testo;
}

document.getElementById("esegui").addEventListener("click", () => {
  const tabella = document.querySelector("table");
  tabella.replaceChildren(); // svuota il risultato precedente
  if (!input.value) return; // terminale vuoto: tabella vuota

  let risultato;
  try {
    // .value: il testo scritto, non l'elemento <textarea>. Esercitati: più istruzioni e scrittura; Gioco: una sola query, in sola lettura
    risultato = freemode ? eseguiScript(input.value) : eseguiQuery(input.value);
  } catch (e) {
    messaggio(tabella, spiegaErrore(e)); // query sbagliata: il giocatore deve vedere l'errore
    return;
  }
  const { colonne, righe } = risultato;

  if (colonne.length === 0) return messaggio(tabella, "Query eseguita");  // INSERT/UPDATE/DELETE
  if (righe.length === 0) return messaggio(tabella, "Nessun risultato");  // SELECT vuota

  // intestazione
  const intestazione = tabella.createTHead().insertRow();
  colonne.forEach(c => intestazione.appendChild(document.createElement("th")).textContent = c);

  // righe della tabella (array di valori, nello stesso ordine di colonne)
  righe.forEach(riga => {
    const tr = tabella.insertRow(); // finisce in un <tbody> creato in automatico
    riga.forEach(v => tr.insertCell().textContent = v);
  });
});