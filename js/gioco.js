import { freemode } from "./mod.js";
import { livelli } from "./livelli.js";
import { eseguiQueryGioco } from "./db.js";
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


    let risSoluzione, risGiocatore;
    try {
      risSoluzione = eseguiQueryGioco(livello.soluzione);
      risGiocatore = eseguiQueryGioco(input.value);
    } catch (errore) {
      alert("La query ha un errore: " + errore.message);
      return;
    }

    const contaOrdine = /ORDER\s+BY/i.test(livello.soluzione);

    if (uguali(risSoluzione, risGiocatore, contaOrdine)) {
      const punti = tentativi * 10;   // 3 tentativi rimasti = 30 punti
      punteggio += punti;
      alert("Esatto! +" + punti + " punti");
      livelloSuccessivo();                                   // NUOVO
    } else {
      tentativi--;
      aggiornaBadge();
      if (tentativi > 0) {
        alert("Sbagliato, ti restano " + tentativi + " tentativi.");
      } else {
        alert("Tentativi finiti! La soluzione era:\n\n" + livello.soluzione);
        livelloSuccessivo();                                 // NUOVO
      }
    }
  });

  caricaLivello();
}