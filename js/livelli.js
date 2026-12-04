 
 export const livelli = [
  //primo livello
  {
    richiesta: "Mostrami tutti gli autori della biblioteca.",
    suggerimento: "Usa SELECT * FROM e il nome della tabella: l'asterisco significa \"tutte le colonne\".",
    concetti: ["SELECT"],
    soluzione: "SELECT * FROM autori;"
  },
  //secondo livello
  {
    richiesta: "Mi servono solo il nome e il cognome degli autori, in quest'ordine.",
    suggerimento: "Al posto dell'asterisco scrivi i nomi delle colonne separati da virgola.",
    concetti: ["SELECT"],
    soluzione: "SELECT nome, cognome FROM autori;"
  },
  {
    richiesta: "Cerco tutti i libri pubblicati dopo il 2018.",
    suggerimento: "Aggiungi WHERE alla fine e usa il simbolo > per confrontare l'anno.",
    concetti: ["SELECT", "WHERE"],
    soluzione: "SELECT * FROM libri WHERE anno > 2018;"
  },
  {
    richiesta: "Cerco tutti i libri di fantascienza.",
    suggerimento: "Con WHERE il testo va scritto tra apici, per esempio genere = 'giallo'.",
    concetti: ["SELECT", "WHERE"],
    soluzione: "SELECT * FROM libri WHERE genere = 'fantascienza';"
  },
  {
    richiesta: "Elencami tutti i libri in ordine alfabetico di titolo.",
    suggerimento: "ORDER BY va in fondo alla query, seguito dal nome della colonna.",
    concetti: ["SELECT", "ORDER BY"],
    soluzione: "SELECT * FROM libri ORDER BY titolo;"
  },
  {
    richiesta: "Cerco i libri di fantascienza pubblicati dopo il 2018, ordinati per titolo.",
    suggerimento: "Usa WHERE con due condizioni unite da AND, poi ORDER BY.",
    concetti: ["WHERE", "AND", "ORDER BY"],
    soluzione: "SELECT * FROM libri WHERE genere = 'fantascienza' AND anno > 2018 ORDER BY titolo;"
  },
  {
    richiesta: "Quanti libri ci sono in totale nella biblioteca?",
    suggerimento: "COUNT(*) conta le righe: scrivilo al posto delle colonne.",
    concetti: ["COUNT"],
    soluzione: "SELECT COUNT(*) FROM libri;"
  },
  {
    richiesta: "Vorrei sapere quanti libri ci sono per ogni genere.",
    suggerimento: "Raggruppa i libri per genere con GROUP BY e conta con COUNT(*).",
    concetti: ["COUNT", "GROUP BY"],
    soluzione: "SELECT genere, COUNT(*) FROM libri GROUP BY genere;"
  },
  {
    richiesta: "Mi servono i titoli dei libri con il cognome del loro autore, in quest'ordine.",
    suggerimento: "I dati sono in due tabelle: uniscile con JOIN ... ON libri.id_autore = autori.id.",
    concetti: ["SELECT", "JOIN"],
    soluzione: "SELECT libri.titolo, autori.cognome FROM libri JOIN autori ON libri.id_autore = autori.id;"
  }
];
