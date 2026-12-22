/* === CLIENTE RANDOM === */
let avatarClienti = [];

for (let i = 1; i <= 13; i++) {
    avatarClienti.push(`img/customersCC/Cliente${i}.png`);
}

let precedente = -1;

export function cambiaCliente() {
    const avatar = document.getElementById("customer");

    let indice;

    do {
        indice = Math.floor(Math.random() * avatarClienti.length);
    } while (indice === precedente);

    precedente = indice;
    avatar.src = avatarClienti[indice];
}
