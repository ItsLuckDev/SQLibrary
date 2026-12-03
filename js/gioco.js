import { freemode } from "./mod.js";
import { livelli } from "./livelli.js";
import { eseguiQuery, resetDb } from "./db.js";

// In modalità "Esercitati" non ci sono livelli, quindi non facciamo niente
if (!freemode) avviaGioco();

function avviaGioco() {
  let indice = 0;       // 0 = primo livello
  let punteggio = 0;
  let tentativi = 3;

  const richiesta = document.getElementById("richiesta");
  const concetti = document.getElementById("concetti");
  const badgeLivello = document.getElementById("badgeLivello");
  const badgePunteggio = document.getElementById("badgePunteggio");
  const badgeTentativi = document.getElementById("badgeTentativi");
  const hint = document.getElementById("hint");
  const hintBtn = document.getElementById("hintBtn");
  const input = document.getElementById("input");
  const verifica = document.getElementById("verifica");

  function caricaLivello() {
    const livello = livelli[indice];

    richiesta.textContent = livello.richiesta;
    concetti.textContent = "- Concetti del livello: " + livello.concetti.join(" • ") + " -";
    hint.textContent = livello.suggerimento;  // testo pronto, ma ancora nascosto
    hint.style.display = "";                  // nasconde di nuovo il balloon
    hintBtn.style.display = "";               // rimette il bottone "Suggerimento?"

    badgeLivello.textContent = "Livello " + (indice + 1);
    badgePunteggio.textContent = "Punteggio: " + punteggio;
    badgeTentativi.textContent = "Tentativi: " + tentativi;
  }

  // Dice se due risultati sono uguali (stesse colonne, stesse righe)
  function uguali(a, b, contaOrdine) {
    if (a.colonne.length !== b.colonne.length) return false;
    if (a.righe.length !== b.righe.length) return false;

    const righeA = a.righe.map(r => JSON.stringify(r));
    const righeB = b.righe.map(r => JSON.stringify(r));

    // se la soluzione non ha ORDER BY, l'ordine delle righe non conta
    if (!contaOrdine) {
      righeA.sort();
      righeB.sort();
    }
    return righeA.every((r, i) => r === righeB[i]);
  }

  verifica.addEventListener("click", () => {
    const livello = livelli[indice];

    if (!input.value.trim()) {
      alert("Scrivi prima una query nel terminale!");
      return;
    }

    resetDb(); // database di nuovo come all'inizio

    let risSoluzione, risGiocatore;
    try {
      risSoluzione = eseguiQuery(livello.soluzione);
      risGiocatore = eseguiQuery(input.value);
    } catch (errore) {
      alert("La query ha un errore: " + errore.message);
      return;
    }

    const contaOrdine = /ORDER\s+BY/i.test(livello.soluzione);

    if (uguali(risSoluzione, risGiocatore, contaOrdine)) {
      alert("Esatto!");
    } else {
      alert("Sbagliato, riprova.");
    }
  });

  caricaLivello();
}