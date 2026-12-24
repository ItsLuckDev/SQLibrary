import { elencaTabelle, leggiTabella } from "./db.js";
/* === INFOBOX: finestra con tabella completa, schema DB o manuale SQL === */
const infoBox = document.getElementById("infoBox");
const pannelli = [
    "tabellaInfo",
    "schemaFrame",
    "manualeFrame",
    "esploraFrame"
].map(id => document.getElementById(id));

// mostra solo il pannello scelto e apre la finestra
function apri(id) {
  pannelli.forEach(p => p.hidden = p.id !== id);
  infoBox.showModal();
}

// Tabella risultante
document.getElementById("outputTable").addEventListener("click", () => {
  const preview = document.querySelector("#outputTable table");
  if (!preview.rows.length) return; // niente da mostrare prima di "Esegui"
  infoBox.querySelector(".resTable").innerHTML = preview.innerHTML;
  apri("tabellaInfo");
});

// BZ: lo schema DB si apre nella stessa infoBox, al posto della tabella
document.getElementById("schemaBtn").addEventListener("click", () => apri("schemaFrame"));

// Manuale SQL
document.getElementById("manualeBtn").addEventListener("click", () => apri("manualeFrame"));

// Zoom sullo schema: primo clic = 200% sul punto cliccato, secondo clic = dimensioni normali
const schema = document.querySelector(".schemaZoom");
const immagine = schema.querySelector("img");
const DURATA_ZOOM = 300; // ms, come la transition in infoBox.css
let base = null;         // dimensioni normali in pixel, salvate finché lo schema è ingrandito
let animazione = 0;

function dimensioni(w, h) {
  immagine.style.width = w + "px";
  immagine.style.height = h + "px";
}

// Per tutta la transizione tiene il punto cliccato (fx, fy = frazioni dell'immagine) sotto il cursore (ox, oy)
function segui(fx, fy, ox, oy) {
  const fine = performance.now() + DURATA_ZOOM + 50;
  cancelAnimationFrame(animazione);
  const passo = () => {
    schema.scrollLeft = fx * immagine.offsetWidth - ox;
    schema.scrollTop = fy * immagine.offsetHeight - oy;
    if (performance.now() < fine) animazione = requestAnimationFrame(passo);
  };
  passo();
}

// Torna allo stato iniziale, senza animazione
function azzeraZoom() {
  cancelAnimationFrame(animazione);
  immagine.classList.remove("zoom");
  immagine.style.width = immagine.style.height = "";
  schema.scrollTo(0, 0);
  base = null;
}

immagine.addEventListener("click", e => {
  if (!immagine.classList.contains("zoom")) {
    const img = immagine.getBoundingClientRect(), riquadro = schema.getBoundingClientRect();
    base ??= { w: immagine.clientWidth, h: immagine.clientHeight };
    dimensioni(base.w, base.h); // da "auto" a pixel: l'altezza "auto" non si può animare
    immagine.offsetWidth;       // fa applicare subito i pixel, così la transizione parte da qui
    immagine.classList.add("zoom");
    dimensioni(base.w * 2, base.h * 2);
    segui((e.clientX - img.left) / img.width, (e.clientY - img.top) / img.height, e.clientX - riquadro.left, e.clientY - riquadro.top);
  } else {
    immagine.classList.remove("zoom");
    dimensioni(base.w, base.h);
    // finita la transizione, l'immagine torna a seguire la larghezza della finestra
    setTimeout(() => { if (!immagine.classList.contains("zoom")) azzeraZoom(); }, DURATA_ZOOM + 50);
  }
});

infoBox.addEventListener("close", azzeraZoom);

/* === ESPLORATORE DATABASE === */

const sceltaTabella = document.getElementById("sceltaTabella");
const tabellaEsplora = document.getElementById("tabellaEsplora");
const esploraMessaggio = document.getElementById("esploraMessaggio");

function mostraTabella() {
    tabellaEsplora.replaceChildren();
    esploraMessaggio.textContent = "";

    if (!sceltaTabella.value) return;

    try {
        const { colonne, righe } = leggiTabella(sceltaTabella.value);

        // Intestazione
        const intestazione = tabellaEsplora.createTHead().insertRow();

        colonne.forEach(colonna => {
            const th = document.createElement("th");
            th.textContent = colonna;
            th.scope = "col";
            intestazione.appendChild(th);
        });

        // Dati
        const corpo = tabellaEsplora.createTBody();

        righe.forEach(riga => {
            const tr = corpo.insertRow();

            riga.forEach(valore => {
                tr.insertCell().textContent =
                    valore === null ? "NULL" : valore;
            });
        });

        esploraMessaggio.textContent = righe.length === 0
            ? "La tabella è vuota."
            : `Righe visualizzate: ${righe.length} (massimo 50)`;

    } catch (errore) {
        esploraMessaggio.textContent = errore.message;
    }
}

document.getElementById("esploraBtn").addEventListener("click", () => {
    sceltaTabella.replaceChildren();
    tabellaEsplora.replaceChildren();
    esploraMessaggio.textContent = "";

    try {
        const tabelle = elencaTabelle();

        tabelle.forEach(nome => {
            const opzione = document.createElement("option");

            opzione.value = nome;
            opzione.textContent = nome;

            sceltaTabella.appendChild(opzione);
        });

        if (tabelle.length === 0) {
            esploraMessaggio.textContent = "Nessuna tabella disponibile.";
        } else {
            mostraTabella();
        }

    } catch (errore) {
        esploraMessaggio.textContent = errore.message;
    }

    apri("esploraFrame");
});

sceltaTabella.addEventListener("change", mostraTabella);
