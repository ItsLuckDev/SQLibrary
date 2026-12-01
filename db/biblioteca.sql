-- Schema e dati del gioco (SQLite), dal modello in db/proposta_schema_Luca.svg

-- === GENERAZIONE TABELLE === --
-- COLLATE NOCASE: 'orwell' trova 'Orwell' (shortcut: solo lettere ASCII, 'è' != 'È')
CREATE TABLE editori (
    id INT PRIMARY KEY,
    nome VARCHAR(50) COLLATE NOCASE,
    citta VARCHAR(50) COLLATE NOCASE
);

CREATE TABLE serie (
    id INT PRIMARY KEY,
    nome VARCHAR(100) COLLATE NOCASE
);

CREATE TABLE autori (
    id INT PRIMARY KEY,
    nome VARCHAR(50) COLLATE NOCASE,
    cognome VARCHAR(50) COLLATE NOCASE,
    nazionalita VARCHAR(30) COLLATE NOCASE,
    anno_nascita INT
);

CREATE TABLE libri (
    id INT PRIMARY KEY,
    titolo VARCHAR(100) COLLATE NOCASE,
    anno INT,
    genere VARCHAR(30) COLLATE NOCASE,
    pagine INT,
    id_autore INT,       -- autore principale (tutti gli autori sono in libri_autori)
    id_editore INT,
    id_serie INT,        -- NULL se il libro non fa parte di una serie
    numero_volume INT,   -- posizione nella serie, NULL se non fa parte di una serie
    FOREIGN KEY (id_autore) REFERENCES autori(id),
    FOREIGN KEY (id_editore) REFERENCES editori(id),
    FOREIGN KEY (id_serie) REFERENCES serie(id)
);

-- un libro può avere più autori e un autore più libri
CREATE TABLE libri_autori (
    id_libro INT,
    id_autore INT,
    PRIMARY KEY (id_libro, id_autore),
    FOREIGN KEY (id_libro) REFERENCES libri(id),
    FOREIGN KEY (id_autore) REFERENCES autori(id)
);

-- le copie fisiche di ogni libro sugli scaffali.
-- "in prestito" ed "esaurito" non si salvano: si calcolano dai prestiti aperti
CREATE TABLE copie (
    id INT PRIMARY KEY,
    id_libro INT,
    scaffale VARCHAR(3),
    stato VARCHAR(1) CHECK (stato IN ('B', 'R', 'S')), -- B = buona, R = in riparazione, S = smarrita
    FOREIGN KEY (id_libro) REFERENCES libri(id)
);

CREATE TABLE utenti (
    id INT PRIMARY KEY,
    nome VARCHAR(50) COLLATE NOCASE,
    cognome VARCHAR(50) COLLATE NOCASE,
    citta VARCHAR(50) COLLATE NOCASE
);

-- si presta una copia precisa, non un libro in generale
CREATE TABLE prestiti (
    id INT PRIMARY KEY,
    id_copia INT,
    id_utente INT,
    data_prestito DATE,
    data_restituzione DATE, -- NULL = non ancora restituito
    FOREIGN KEY (id_copia) REFERENCES copie(id),
    FOREIGN KEY (id_utente) REFERENCES utenti(id)
);

-- multe per i prestiti in ritardo (restituiti tardi o non ancora restituiti)
CREATE TABLE multe (
    id INT PRIMARY KEY,
    id_prestito INT,
    importo INT,  -- in euro
    pagata BOOLEAN, -- 1 = pagata, 0 = da pagare
    FOREIGN KEY (id_prestito) REFERENCES prestiti(id)
);

CREATE TABLE recensioni (
    id INT PRIMARY KEY,
    id_libro INT,
    id_utente INT,
    voto INT CHECK (voto BETWEEN 1 AND 5),
    commento VARCHAR(256) COLLATE NOCASE,
    FOREIGN KEY (id_libro) REFERENCES libri(id),
    FOREIGN KEY (id_utente) REFERENCES utenti(id)
);

-- === POPOLAMENTO === --

INSERT INTO editori VALUES
(1, 'Mondadori', 'Milano'),
(2, 'Einaudi', 'Torino'),
(3, 'Bompiani', 'Milano'),
(4, 'Fanucci', 'Roma'),
(5, 'La nave di Teseo', 'Milano');

INSERT INTO serie VALUES
(1, 'Terra di Mezzo'),
(2, 'Ciclo della Fondazione'),
(3, 'Ciclo dei Robot');

INSERT INTO autori VALUES
(1, 'George', 'Orwell', 'britannica', 1903),
(2, 'Italo', 'Calvino', 'italiana', 1923),
(3, 'Umberto', 'Eco', 'italiana', 1932),
(4, 'J.R.R.', 'Tolkien', 'britannica', 1892),
(5, 'Isaac', 'Asimov', 'statunitense', 1920),
(6, 'Kazuo', 'Ishiguro', 'britannica', 1954),
(7, 'Andy', 'Weir', 'statunitense', 1972),
(8, 'Kim Stanley', 'Robinson', 'statunitense', 1952),
(9, 'Sandro', 'Veronesi', 'italiana', 1959),
(10, 'Terry', 'Pratchett', 'britannica', 1948),
(11, 'Neil', 'Gaiman', 'britannica', 1960);

-- pagine indicative: cambiano da un'edizione all'altra
INSERT INTO libri VALUES
(1, '1984', 1949, 'distopia', 330, 1, 1, NULL, NULL),
(2, 'La fattoria degli animali', 1945, 'romanzo', 140, 1, 1, NULL, NULL),
(3, 'Il barone rampante', 1957, 'romanzo', 280, 2, 2, NULL, NULL),
(4, 'Le città invisibili', 1972, 'romanzo', 170, 2, 2, NULL, NULL),
(5, 'Il nome della rosa', 1980, 'giallo', 540, 3, 3, NULL, NULL),
(6, 'Il Signore degli Anelli', 1954, 'fantasy', 1300, 4, 3, 1, 2),
(7, 'Lo Hobbit', 1937, 'fantasy', 300, 4, 3, 1, 1),
(8, 'Io, robot', 1950, 'fantascienza', 250, 5, 1, 3, 1),
(9, 'Fondazione', 1951, 'fantascienza', 260, 5, 1, 2, 1),
(10, 'Fondazione e Impero', 1952, 'fantascienza', 280, 5, 1, 2, 2),
(11, 'Klara e il Sole', 2021, 'fantascienza', 300, 6, 2, NULL, NULL),
(12, 'Project Hail Mary', 2021, 'fantascienza', 480, 7, 1, NULL, NULL),
(13, 'Il Ministero per il futuro', 2020, 'fantascienza', 560, 8, 4, NULL, NULL),
(14, 'Il colibrì', 2019, 'romanzo', 370, 9, 5, NULL, NULL),
(15, 'Buona Apocalisse a tutti!', 1990, 'fantasy', 400, 10, 1, NULL, NULL);

INSERT INTO libri_autori VALUES
(1, 1), (2, 1),
(3, 2), (4, 2),
(5, 3),
(6, 4), (7, 4),
(8, 5), (9, 5), (10, 5),
(11, 6),
(12, 7),
(13, 8),
(14, 9),
(15, 10), (15, 11); -- scritto a quattro mani

INSERT INTO copie VALUES
(1, 1, 'A1', 'B'),
(2, 1, 'A1', 'B'),
(3, 2, 'A1', 'B'),
(4, 3, 'A2', 'B'),
(5, 3, 'A2', 'B'),
(6, 4, 'A2', 'B'),
(7, 5, 'B1', 'B'),
(8, 5, 'B1', 'R'),
(9, 6, 'C1', 'B'),
(10, 6, 'C1', 'B'),
(11, 7, 'C1', 'S'),
(12, 8, 'C2', 'B'),
(13, 9, 'C2', 'B'),
(14, 10, 'C2', 'S'),
(15, 11, 'C3', 'B'),
(16, 12, 'C3', 'B'),
(17, 13, 'C3', 'B'),
(18, 14, 'A3', 'B'),
(19, 15, 'C1', 'B');

INSERT INTO utenti VALUES
(1, 'Giocatore', NULL, NULL),
(2, 'Anna', 'Rossi', 'Milano'),
(3, 'Marco', 'Bianchi', 'Torino'),
(4, 'Sara', 'Verdi', 'Roma');

INSERT INTO prestiti VALUES
(1, 1, 1, '2026-01-10', '2026-01-20'),
(2, 4, 1, '2026-02-05', NULL),
(3, 3, 2, '2026-02-10', '2026-02-18'),
(4, 7, 3, '2026-03-01', NULL),
(5, 9, 4, '2026-03-05', '2026-03-15'),
(6, 1, 3, '2026-04-01', NULL),
(7, 6, 2, '2026-04-10', NULL),
(8, 5, 4, '2026-05-01', '2026-05-12'),
(9, 15, 2, '2026-05-10', '2026-07-01'),
(10, 16, 4, '2026-06-01', '2026-06-20');

INSERT INTO multe VALUES
(1, 9, 5, 1),
(2, 4, 12, 0),
(3, 6, 3, 0);

INSERT INTO recensioni VALUES
(1, 1, 1, 5, 'Inquietante e attualissimo'),
(2, 2, 2, 4, 'Breve ma potente'),
(3, 6, 4, 5, 'Un capolavoro'),
(4, 3, 4, 3, 'Un po'' lento all''inizio'),
(5, 11, 2, 4, 'Delicato e malinconico'),
(6, 12, 4, 5, 'Non riuscivo a smettere di leggere'),
(7, 1, 2, 4, NULL),
(8, 7, 3, 2, 'Preferisco il film');
