import { eseguiIsolata, varianti } from "./db.js";

/* === VERIFICA: confronta i RISULTATI delle query, mai il testo === */

// Forma "canonica" di una tabella (righe di valori già in JSON, colonne già nell'ordine della soluzione).
// criterio = posizioni delle colonne che decidono l'ordine delle righe, null = ordine libero.
function canonica(tabella, criterio) {
  const righe = tabella.map(riga => JSON.stringify(riga));
  if (!criterio) return JSON.stringify(righe.sort());

  // ordine richiesto: righe consecutive di pari merito (stesso valore del criterio) formano un blocco,
  // dentro il blocco l'ordine è libero, ma i blocchi devono restare nella sequenza giusta
  const blocchi = [];
  let ultimo;
  tabella.forEach((riga, i) => {
    const valore = JSON.stringify(criterio.map(c => riga[c]));
    if (valore !== ultimo) blocchi.push([]);
    blocchi.at(-1).push(righe[i]);
    ultimo = valore;
  });
  return JSON.stringify(blocchi.map(blocco => blocco.sort()));
}

// Prova i modi di riordinare le colonne di B per farle combaciare con quelle di A:
// sempre la STESSA permutazione per tutte le righe, così le tuple restano intere.
// Si provano solo colonne con gli stessi valori, e tra colonne identiche di B se ne prova una sola.
function esistePermutazione(A, B, nColonne, combacia) {
  const valori = (T, c) => T.map(riga => riga[c]);
  const firmaA = [], firmaB = [], contenutoB = [];
  for (let c = 0; c < nColonne; c++) {
    firmaA.push(JSON.stringify(valori(A, c).sort()));
    firmaB.push(JSON.stringify(valori(B, c).sort()));
    contenutoB.push(JSON.stringify(valori(B, c)));
  }
  const scelta = []; // scelta[i] = colonna di B messa al posto i
  function prova(i) {
    if (i === nColonne) return combacia(B.map(riga => scelta.map(c => riga[c])));
    const provate = new Set();
    for (let c = 0; c < nColonne; c++) {
      if (scelta.includes(c) || firmaB[c] !== firmaA[i] || provate.has(contenutoB[c])) continue;
      provate.add(contenutoB[c]);
      scelta.push(c);
      if (prova(i + 1)) return true;
      scelta.pop();
    }
    return false;
  }
  return prova(0);
}

// ordineRighe: false = ordine libero; true = conta l'ordine di tutta la riga;
// ["titolo"] = righe ordinate per titolo, a parità di titolo qualsiasi ordine va bene.
export function stessoRisultato(atteso, ottenuto, { ordineRighe, ordineColonne }) {
  const n = atteso.colonne.length;
  if (n !== ottenuto.colonne.length || atteso.righe.length !== ottenuto.righe.length) return false;

  const criterio = ordineRighe === true ? atteso.colonne.map((_, c) => c)
    : ordineRighe ? ordineRighe.map(nome => {
        const c = atteso.colonne.indexOf(nome);
        if (c < 0) throw new Error(`ordineRighe: la colonna "${nome}" non è nel risultato della soluzione`);
        return c;
      })
    : null;

  // JSON distingue 1 da '1' e NULL da 'NULL'; le righe duplicate restano tutte; i nomi delle colonne (alias) non contano
  const A = atteso.righe.map(riga => riga.map(v => JSON.stringify(v)));
  const B = ottenuto.righe.map(riga => riga.map(v => JSON.stringify(v)));
  const obiettivo = canonica(A, criterio);
  const combacia = T => canonica(T, criterio) === obiettivo;

  return ordineColonne ? combacia(B) : esistePermutazione(A, B, n, combacia);
}

// Spiega perché un risultato è sbagliato, senza mostrare la soluzione
function motivo(atteso, ottenuto, livello) {
  if (atteso.colonne.length !== ottenuto.colonne.length) return "il numero di colonne non è quello richiesto.";
  if (atteso.righe.length !== ottenuto.righe.length) return "il numero di righe non è quello richiesto.";
  if (livello.ordineRighe && stessoRisultato(atteso, ottenuto, { ...livello, ordineRighe: false }))
    return "le righe sono giuste, ma non sono nell'ordine richiesto.";
  if (livello.ordineColonne && stessoRisultato(atteso, ottenuto, { ...livello, ordineColonne: false }))
    return "le colonne giuste ci sono, ma non nell'ordine richiesto.";
  return "i valori nella tabella non sono quelli richiesti.";
}

// Esegue soluzione e query del giocatore su TUTTE le varianti dei dati.
// Restituisce { corretta, motivo }; lancia un errore se la query del giocatore non è valida.
export function verificaQuery(livello, query) {
  for (const [i, variante] of varianti.entries()) {
    const atteso = eseguiIsolata(livello.soluzione, variante);
    const ottenuto = eseguiIsolata(query, variante);
    if (!stessoRisultato(atteso, ottenuto, livello)) {
      return {
        corretta: false,
        motivo: i === 0 ? motivo(atteso, ottenuto, livello)
          : "sui dati attuali il risultato coincide, ma con altri dati non funzionerebbe: hai usato valori fissi al posto di una condizione generale?"
      };
    }
  }
  return { corretta: true, motivo: "" };
}
