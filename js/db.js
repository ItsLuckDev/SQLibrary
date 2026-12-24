/* === DATABASE: SQLite in memoria tramite sql.js === */
const SQL = await initSqlJs({ locateFile: file => `lib/${file}` }); // init del db
const risposta = await fetch("db/biblioteca.sql");
if (!risposta.ok) throw new Error("Impossibile caricare il database della biblioteca");
const schema = await risposta.text(); // carica lo schema
let db; // il database del terminale (pulsante Esegui)
const VUOTA = "Il terminale è vuoto (o contiene solo commenti): scrivi una query.";

// Varianti dei dati per la verifica: stesso schema, dati diversi.
// Una query giusta "per caso" sui dati originali (es. SELECT 15 al posto di COUNT(*)) sbaglia almeno su una variante.
export const varianti = [
  "", // dati originali
  `-- righe in più: valori al limite, NULL, omonimi
  INSERT INTO autori VALUES
  (12, NULL, 'Anonimo', NULL, NULL),
  (13, 'Mario', 'Rossi', 'italiana', 1970),
  (14, 'Mario', 'Rossi', 'italiana', 1985);
  INSERT INTO libri VALUES
  (16, 'Anno di confine', 2018, 'fantascienza', 200, 13, 2, NULL, NULL),
  (17, 'Zero assoluto', 2016, 'fantascienza', 150, 14, 4, NULL, NULL),
  (18, 'Senza genere', 2022, NULL, NULL, 12, 1, NULL, NULL),
  (19, 'Delitto al faro', 2023, 'giallo', 310, 13, 3, NULL, NULL);`,
  `-- valori cambiati: chi ha copiato id o titoli dai dati originali sbaglia
  UPDATE libri SET anno = 2024, genere = 'fantascienza' WHERE id = 1;
  UPDATE libri SET anno = 2000 WHERE id = 12;
  UPDATE libri SET genere = 'romanzo' WHERE id = 9;
  UPDATE autori SET nome = NULL WHERE id = 6;`
];

// Crea un database nuovo e pulito, con l'eventuale variante dei dati applicata sopra
function nuovoDb(variante = "", solaLettura = false) {
  const nuovo = new SQL.Database();
  nuovo.run("PRAGMA foreign_keys = ON");  // in SQLite le chiavi esterne sono spente di default, non ha molto senso ma vabbè...
  nuovo.exec(schema + variante);
  if (solaLettura) nuovo.run("PRAGMA query_only = ON"); // INSERT/UPDATE/DELETE/DROP falliscono (anche DELETE ... RETURNING)
  return nuovo;
}

// Ricrea il database del terminale: in Gioco a ogni livello e in sola lettura, in Esercitati una volta sola
export function resetDb(solaLettura = false) {
  db?.close();
  db = nuovoDb("", solaLettura);
}
resetDb();

// Legge colonne e righe di un'istruzione già preparata
function leggi(stmt) {
  const colonne = stmt.getColumnNames(); // [] se non è una SELECT
  const righe = [];
  while (stmt.step())
    righe.push(stmt.get()); // fornisce le righe una per una
  return { colonne, righe };
}

// Gioco: esattamente UNA istruzione
export function eseguiQuery(query, database = db) {
  // prepare() compilerebbe solo la prima istruzione e ignorerebbe le altre in silenzio: le contiamo prima
  let n = 0;
  for (const s of database.iterateStatements(query)) { s.free(); n++; }
  if (n === 0) throw new Error(VUOTA);
  if (n > 1) throw new Error("Scrivi una sola istruzione alla volta: qui non si possono eseguire più query insieme.");

  const stmt = database.prepare(query); // errore di sintassi = eccezione (e stmt non esiste)
  try {
    return leggi(stmt);
  } finally {
    stmt.free(); // finally = free del C altrimenti la roba rimane allocata anche se non serve
  }
}

// Esercitati: tutte le istruzioni in fila, le modifiche restano; si mostra il risultato dell'ultima.
// Se un'istruzione fallisce, quelle prima restano eseguite (come in un vero terminale SQLite).
export function eseguiScript(script) {
  let risultato = null;
  for (const stmt of db.iterateStatements(script)) {
    try {
      risultato = leggi(stmt);
    } finally {
      stmt.free();
    }
  }
  if (!risultato) throw new Error(VUOTA);
  return risultato;
}

// Verifica: ogni esecuzione ha un database tutto suo, di sola lettura, buttato via subito dopo.
// Così soluzione e giocatore partono dallo stesso stato e non possono influenzarsi a vicenda.
export function eseguiIsolata(query, variante) {
  const temp = nuovoDb(variante, true);
  try {
    return eseguiQuery(query, temp);
  } finally {
    temp.close();
  }
}
/* === ESPLORATORE DATABASE === */

// Recupera automaticamente i nomi delle tabelle
export function elencaTabelle() {
    const risultato = eseguiQuery(`
        SELECT name
        FROM sqlite_master
        WHERE type = 'table'
        AND name NOT GLOB 'sqlite_*'
        ORDER BY name;
    `);

    return risultato.righe.map(riga => riga[0]);
}

// Recupera le colonne e fino a 50 righe di una tabella
export function leggiTabella(nome) {
    if (!elencaTabelle().includes(nome)) {
        throw new Error("Tabella non trovata.");
    }

    const nomeSicuro = nome.replaceAll('"', '""');

    return eseguiQuery(
        `SELECT * FROM "${nomeSicuro}" LIMIT 50;`
    );
}
