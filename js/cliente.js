/* === CLIENTE RANDOM === */
let avatarClienti = [];
for (let i = 1; i <= 13; i++) avatarClienti.push(`img/customersCC/Cliente${i}.png`);

const avatar = document.getElementById("customer");
avatar.src = avatarClienti[Math.floor(Math.random() * avatarClienti.length)];
