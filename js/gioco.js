import { freemode } from "./mod.js";
import { livelli } from "./livelli.js";
import { resetDb } from "./db.js";
import { verificaQuery } from "./verifica.js";
import { spiegaErrore } from "./errori.js";
import { cambiaCliente } from "./cliente.js";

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

    tentativi = 3;
    resetDb(true);    // livello nuovo = database del terminale pulito, in sola lettura
    input.value = "";
    document.getElementById("highlight").innerHTML = "";
    document.querySelector("#outputTable table").replaceChildren();

    richiesta.textContent = livello.richiesta;
    concetti.textContent = "- Concetti del livello: " + livello.concetti.join(" • ") + " -";
    hint.textContent = livello.suggerimento;  // testo pronto, ma ancora nascosto
    hint.style.display = "";                  // nasconde di nuovo il balloon
    hintBtn.style.display = "";               // rimette il bottone "Suggerimento?"

    cambiaCliente();
    aggiornaBadge();
  }

  function aggiornaBadge() {
    badgeLivello.textContent = "Livello " + (indice + 1);
    badgePunteggio.textContent = "Punteggio: " + punteggio;
    badgeTentativi.textContent = "Tentativi: " + tentativi;
  }

  function livelloSuccessivo() {
    indice++;
    if (indice < livelli.length) {
      caricaLivello();
    } else {
      alert("Hai finito tutti i livelli! Punteggio finale: " + punteggio);
      window.location.href = "home.html";
    }
  }

  verifica.addEventListener("click", () => {
    const livello = livelli[indice];

    if (!input.value.trim()) {
      alert("Scrivi prima una query nel terminale!");
      return;
    }

    let esito;
    try {
      esito = verificaQuery(livello, input.value); // confronta i risultati su più versioni dei dati
    } catch (errore) {
      alert("La query ha un errore. " + spiegaErrore(errore)); // errore di scrittura: nessun tentativo perso
      return;
    }

    if (esito.corretta) {
      const punti = tentativi * 10;   // 3 tentativi rimasti = 30 punti
      punteggio += punti;
      alert("Esatto! +" + punti + " punti");
      livelloSuccessivo();
    } else {
      tentativi--;
      aggiornaBadge();
      if (tentativi > 0) {
        alert("Sbagliato: " + esito.motivo + "\n" + (tentativi === 1 ? "Ti resta 1 tentativo." : "Ti restano " + tentativi + " tentativi."));
      } else {
        alert("Tentativi finiti! La soluzione era:\n\n" + livello.soluzione);
        livelloSuccessivo();
      }
    }
  });

  caricaLivello();
}