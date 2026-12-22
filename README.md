# SQLibrary

Gioco didattico per imparare SQL: il giocatore aiuta la bibliotecaria a rispondere alle richieste dei clienti scrivendo query sul database di una biblioteca. Progetto per il corso di ICDD.

Funziona interamente nel browser, **senza server applicativo e senza internet**: il database è SQLite compilato in WebAssembly ([sql.js](https://sql.js.org) 1.17.0) e tutte le librerie sono in `lib/`.

## Avvio

Il gioco legge lo schema (`db/biblioteca.sql`) con `fetch`, che i browser bloccano sui file aperti con doppio clic (`file://`). Basta un qualsiasi server statico locale, per esempio:

```sh
python3 -m http.server 8000
```

e poi aprire <http://localhost:8000/home.html>.

## Modalità

| | **Gioca** | **Esercitati** |
|---|---|---|
| Istruzioni per esecuzione | una sola | più istruzioni, separate da `;` |
| Database del terminale | sola lettura | lettura e scrittura |
| Modifiche | impossibili | restano per tutta la sessione |
| Database ripristinato | a ogni livello | solo ricaricando la pagina |
| Verifica della soluzione | sì (9 livelli, 3 tentativi, 10 punti per tentativo rimasto) | no |

In Esercitati, con più istruzioni si vede il risultato dell'ultima.

## Struttura

```
home.html, gioco.html   pagine (gioco.html?mod=freeMode = Esercitati)
css/                    stili, un file per componente
db/biblioteca.sql       schema e dati del database
db/schema.svg           schema mostrato nel gioco
lib/                    sql.js e highlight.js in locale
js/
  db.js         database: creazione, esecuzione delle query, varianti dei dati per la verifica
  verifica.js   confronto tra il risultato del giocatore e quello della soluzione
  errori.js     traduzione degli errori di SQLite in messaggi per studenti
  livelli.js    i 9 livelli: richiesta, suggerimento, soluzione, regole sull'ordine
  gioco.js      punteggio, tentativi, cambio livello
  esegui.js     pulsante Esegui: mostra il risultato nella tabella
  manuale.js    colora la sintassi degli esempi del manuale (il manuale è HTML statico in gioco.html)
  mod.js        legge la modalità dall'URL
  terminale.js, suggerimento.js, infoBox.js, cliente.js, tornaHome.js, home.js   interfaccia
test/
  verifica.test.mjs   test automatici della verifica (Node)
  browser.mjs         test di integrazione in Firefox
```

## Come funziona la verifica

La verifica **non confronta mai il testo delle query**: esegue la soluzione del livello e la query del giocatore e confronta le tabelle risultanti. Così `anno >= 2019` e `NOT anno <= 2018` sono entrambe giuste.

1. **Isolamento.** Ogni esecuzione avviene su un database nuovo, creato apposta, in sola lettura (`PRAGMA query_only`) e buttato via subito dopo. Soluzione e giocatore partono quindi dallo stesso stato e non possono influenzarsi; `DELETE`, `DROP`, `UPDATE`, anche con `RETURNING`, falliscono.
2. **Una sola istruzione.** Prima di eseguire si contano le istruzioni: `SELECT ...; DROP TABLE ...` viene rifiutata invece di eseguire in silenzio solo la prima parte.
3. **Confronto dei valori.** I valori vengono convertiti in JSON, che distingue `1` da `'1'` e `NULL` dalla stringa `'NULL'`. Le righe duplicate contano; i nomi delle colonne no, quindi gli alias sono liberi.
4. **Ordine delle righe** (`ordineRighe` nel livello):
   - `false`: qualsiasi ordine va bene;
   - `["titolo"]`: le righe devono essere ordinate per titolo, ma righe con lo stesso titolo (pari merito) possono stare in qualsiasi ordine;
   - `true`: conta l'ordine di tutta la riga.
5. **Ordine delle colonne** (`ordineColonne`): se è `false` si cerca una permutazione delle colonne del giocatore che renda le tabelle uguali. È sempre la stessa permutazione per tutte le righe, così le tuple restano intere; anche con colonne che contengono gli stessi valori si provano tutte le permutazioni possibili.
6. **Più dataset.** Il confronto si ripete su tre versioni dei dati (`varianti` in `db.js`):
   - i dati originali;
   - i dati con righe in più (un libro esattamente del 2018, valori NULL, due autori omonimi);
   - i dati con alcuni valori cambiati.

   Una query giusta "per caso" viene rifiutata, per esempio `SELECT 15` al posto di `COUNT(*)` o `anno > 2015` al posto di `anno > 2018`. Il risultato atteso è sempre calcolato al momento eseguendo la soluzione: non ci sono risultati salvati a mano.

Se la risposta è sbagliata, il gioco spiega il motivo senza mostrare la soluzione:
- numero di colonne o di righe diverso;
- ordine sbagliato;
- valori diversi;
- "giusta solo su questi dati".

Gli errori di SQL (sintassi, tabella o colonna inesistente, colonna ambigua, tentativo di modifica) sono spiegati in italiano, con l'errore originale di SQLite tra parentesi. Una query con errori non consuma tentativi.

## Test

Test automatici della verifica (Node 22+, nessuna dipendenza):

```sh
node --test test/verifica.test.mjs
```

Test di integrazione nel browser: partita completa dei 9 livelli con soluzioni alternative, risposte sbagliate, tentativi esauriti, suggerimenti, modalità Esercitati, assenza di richieste esterne ed errori in console. Usa il Firefox installato tramite WebDriver BiDi, senza dipendenze:

```sh
python3 -m http.server 8123 --bind 127.0.0.1 &
firefox --headless --remote-debugging-port 9222 --profile "$(mktemp -d)" &
node test/browser.mjs
```

## Limiti noti

- sql.js restituisce interi e decimali come numeri JavaScript: `15` e `15.0` risultano uguali.
- Per il pari merito nell'ordinamento si usa l'uguaglianza esatta dei valori, mentre SQLite con `COLLATE NOCASE` considera uguali `'Abc'` e `'abc'`. Due titoli che differiscono solo per le maiuscole verrebbero trattati come valori diversi: oggi nei dati non ce ne sono.
- Le varianti dei dati riducono le soluzioni giuste per caso ma non le escludono del tutto: una query scritta apposta per tutti e tre i dataset passerebbe.
- Esercitati non usa transazioni: se in uno script la terza istruzione fallisce, le prime due restano eseguite (come nel terminale di SQLite).
