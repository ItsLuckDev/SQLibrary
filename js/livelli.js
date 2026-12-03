export const livelli = [
  {
    richiesta: "Cerco i libri di fantascienza pubblicati dopo il 2018, ordinati per titolo.",
    suggerimento: "Usa SELECT sulla tabella libri, filtra con WHERE (genere e anno) e ordina con ORDER BY.",
    concetti: ["SELECT", "WHERE", "ORDER BY"],
    soluzione: "SELECT * FROM libri WHERE genere = 'fantascienza' AND anno > 2018 ORDER BY titolo;"
  }
];