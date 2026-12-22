/* === DATABASE: SQLite in memoria tramite sql.js === */
const SQL = await initSqlJs({ locateFile: file => `lib/${file}` }); // init del db
const risposta = await fetch("db/biblioteca.sql");

if (!risposta.ok) {
    throw new Error("Impossibile caricare il database della biblioteca");
}

const schema = await risposta.text(); // carica lo schema
let db;

// Crea un database nuovo (quindi pulito: tra un livello e l'altro pialliamo tutto, altrimenti chissà che danni può fare il giocatore)
export function resetDb() {
    if (db) {
        db.close();
    }

    db = new SQL.Database();
    db.run("PRAGMA foreign_keys = ON");
    db.exec(schema);
}
resetDb();

export function eseguiQuery(query) {
  const stmt = db.prepare(query);      // errore di sintassi = eccezione (e stmt non esiste)
  try {
    const colonne = stmt.getColumnNames(); // [] se non è una SELECT
    const righe = [];
    while (stmt.step())
        righe.push(stmt.get()); // fornisce le righe una per una
    return { colonne, righe };
  } 
  
  finally {
    stmt.free(); // finally = free del C altrimenti la roba rimane allocata anche se non serve
  }
}
// In modalità Gioca il database è di sola lettura
export function eseguiQueryGioco(query) {
    // Ignora gli eventuali commenti iniziali
    const comando = query.replace(
        /^(?:\s+|--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)*/,
        ""
    );

    if (!/^(SELECT|WITH)\b/i.test(comando)) {
        throw new Error(
            "In modalità Gioca sono consentite solo query di lettura."
        );
    }

    resetDb();
    db.run("PRAGMA query_only = ON");

    try {
        return eseguiQuery(query);
    } finally {
        db.run("PRAGMA query_only = OFF");
    }
}