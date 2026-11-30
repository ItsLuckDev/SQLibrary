/* === DATABASE: SQLite in memoria tramite sql.js === */
const SQL = await initSqlJs({ locateFile: file => `lib/${file}` }); // init del db
const schema = await (await fetch("db/biblioteca.sql")).text(); // carica lo schema
let db;

// Crea un database nuovo (quindi pulito: tra un livello e l'altro pialliamo tutto, altrimenti chissà che danni può fare il giocatore)
export function resetDb() {
  db = new SQL.Database();             
  db.run("PRAGMA foreign_keys = ON");  // in SQLite le chiavi esterne sono spente di default, non ha molto senso ma vabbè...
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
