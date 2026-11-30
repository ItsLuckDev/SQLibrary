/* === ESEGUI: manda la query al server e mostra il risultato === */
const input = document.getElementById("input");

document.getElementById("esegui").addEventListener("click", async () => {
  const tabella = document.querySelector("table");
  tabella.replaceChildren(); // svuota il risultato precedente
  if (!input.value) return; // terminale vuoto: tabella vuota, niente richiesta al server

  const resp = await fetch("server.php", {
    method: "POST",
    body: JSON.stringify({ query: input.value.toLowerCase() })
  });

  const { colonne, righe, errore } = await resp.json();

  // {errore: ...} oppure {ok: true}: non è una tabella
  if (!righe) { tabella.insertRow().insertCell().textContent = errore ?? "Query eseguita"; return; }
  if (righe.length === 0) { tabella.insertRow().insertCell().textContent = "Nessun risultato"; return; }

  // intestazione
  const intestazione = tabella.createTHead().insertRow();
  colonne.forEach(c => intestazione.appendChild(document.createElement("th")).textContent = c);

  // righe della tabella (array di valori, nello stesso ordine di colonne)
  righe.forEach(riga => {
    const tr = tabella.insertRow(); // finisce in un <tbody> creato in automatico
    riga.forEach(v => tr.insertCell().textContent = v);
  });
});
