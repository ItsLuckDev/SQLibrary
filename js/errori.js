/* === ERRORI: messaggi comprensibili per chi sta imparando SQL === */
// [errore di SQLite, spiegazione in italiano]; il gruppo tra parentesi (nome di tabella, colonna...) finisce nel messaggio
const traduzioni = [
  [/^near "(.*)": syntax error/, s => `Errore di sintassi vicino a "${s}": controlla parole chiave, virgole e apici.`],
  [/^incomplete input/, () => "La query è incompleta: manca qualcosa alla fine?"],
  [/^unrecognized token: (.*)/, s => `Simbolo non riconosciuto ${s}: forse un apice non chiuso?`],
  [/^no such table: (.*)/, t => `La tabella "${t}" non esiste: controlla il nome nello schema del database.`],
  [/^no such column: (.*)/, c => `La colonna "${c}" non esiste: controlla il nome nello schema del database.`],
  [/^ambiguous column name: (.*)/, c => `La colonna "${c}" è in più tabelle: specifica quale, per esempio libri.${c.split(".").pop()}.`],
  [/readonly database/, () => "Qui puoi solo leggere i dati (SELECT): modificarli non è consentito."],
];

// Messaggio da mostrare allo studente: spiegazione in italiano + errore originale di SQLite
export function spiegaErrore(errore) {
  for (const [regola, spiega] of traduzioni) {
    const trovato = errore.message.match(regola);
    if (trovato) return spiega(trovato[1]) + "\n(SQLite: " + errore.message + ")";
  }
  return errore.message; // errori nostri (già in italiano) o errori rari di SQLite, mostrati così come sono
}
