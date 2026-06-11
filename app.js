import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {
getFirestore,
collection,
addDoc,
getDocs,
doc,
updateDoc
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const firebaseConfig = {
apiKey: "AIzaSyDIQVHW-W6TeUpHkRCxurwNUryu00Na_vM",
authDomain: "tinder-match-rueda.firebaseapp.com",
projectId: "tinder-match-rueda",
storageBucket: "tinder-match-rueda.firebasestorage.app",
messagingSenderId: "502983459956",
appId: "1:502983459956:web:f430fd90b41f0054cafd21"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

let ultimoUsuario = null;

function actualizarContador() {

const target = new Date("2026-08-30T00:00:00");

const diff = target - new Date();

const days = Math.floor(diff / 86400000);

document.getElementById("countdown").innerText =
`Faltan ${days} días para la Rueda Gigante`;

}

function scoreMatch(usuario, candidato) {

if (usuario.rol === candidato.rol) return 0;

let score = 0;

if (usuario.nivel === candidato.nivel) {

```
score += 50;
```

} else {

```
if (usuario.flexible && candidato.flexible) {
  score += 20;
} else {
  return 0;
}
```

}

usuario.disponibilidad.forEach(dia => {

```
if (
  candidato.disponibilidad &&
  candidato.disponibilidad.includes(dia)
) {
  score += 10;
}
```

});

return Math.min(score,100);

}

async function cargarEstadisticas() {

const snapshot =
await getDocs(collection(db,"participantes"));

let rojaGuias = 0;
let rojaSeguidores = 0;

let azulGuias = 0;
let azulSeguidores = 0;

let blancaGuias = 0;
let blancaSeguidores = 0;

snapshot.forEach(docSnap => {

```
const p = docSnap.data();

if (p.tienePareja) return;

if (p.nivel === "Roja") {

  if (p.rol === "Guía") {
    rojaGuias++;
  } else {
    rojaSeguidores++;
  }

}

if (p.nivel === "Azul") {

  if (p.rol === "Guía") {
    azulGuias++;
  } else {
    azulSeguidores++;
  }

}

if (p.nivel === "Blanca") {

  if (p.rol === "Guía") {
    blancaGuias++;
  } else {
    blancaSeguidores++;
  }

}
```

});

document.getElementById("rojaGuias").textContent =
rojaGuias;

document.getElementById("rojaSeguidores").textContent =
rojaSeguidores;

document.getElementById("azulGuias").textContent =
azulGuias;

document.getElementById("azulSeguidores").textContent =
azulSeguidores;

document.getElementById("blancaGuias").textContent =
blancaGuias;

document.getElementById("blancaSeguidores").textContent =
blancaSeguidores;

}

async function cargarParejas() {

const snapshot =
await getDocs(collection(db,"parejas"));

let roja = 0;
let azul = 0;
let blanca = 0;

snapshot.forEach(docSnap => {

```
const pareja = docSnap.data();

if (pareja.nivel === "Roja") roja++;
if (pareja.nivel === "Azul") azul++;
if (pareja.nivel === "Blanca") blanca++;
```

});

document.getElementById("parejasRoja").textContent =
roja;

document.getElementById("parejasAzul").textContent =
azul;

document.getElementById("parejasBlanca").textContent =
blanca;

}

async function mostrarMatches(usuario) {

const snapshot =
await getDocs(collection(db,"participantes"));

let matches = [];

snapshot.forEach(docSnap => {

```
const candidato = docSnap.data();

if (candidato.tienePareja) return;

if (
  candidato.whatsapp === usuario.whatsapp
) return;

const score =
  scoreMatch(usuario,candidato);

if (score > 0) {

  matches.push({
    ...candidato,
    score
  });

}
```

});

matches.sort((a,b)=>b.score-a.score);

const box =
document.getElementById("matches");

box.innerHTML = "";

if(matches.length === 0){

```
box.innerHTML =
  "No encontramos coincidencias todavía.";

return;
```

}

matches.slice(0,5).forEach(match => {

```
box.innerHTML += `
  <div class="person match">
    <strong>${match.nombre}</strong><br>
    ${match.rol} • ${match.nivel}<br>
    ❤️ Compatibilidad: ${match.score}%<br>
    📱 ${match.whatsapp}
  </div>
`;
```

});

}

document
.getElementById("participantForm")
.addEventListener("submit", async e => {

e.preventDefault();

const disponibilidad = [];

document
.querySelectorAll(".days input:checked")
.forEach(c =>
disponibilidad.push(c.value)
);

const participante = {

```
nombre:
  document.getElementById("nombre").value,

whatsapp:
  document.getElementById("whatsapp").value,

rol:
  document.getElementById("rol").value,

nivel:
  document.getElementById("nivel").value,

flexible:
  document.getElementById("flexible").checked,

disponibilidad,

tienePareja:false,

fecha:Date.now()
```

};

await addDoc(
collection(db,"participantes"),
participante
);

ultimoUsuario = participante;

await mostrarMatches(participante);

await cargarEstadisticas();

alert("Registro completado");

});

document
.getElementById("confirmarPareja")
.addEventListener("click", async () => {

if(!ultimoUsuario){

```
alert(
  "Primero debes registrarte."
);

return;
```

}

const telefonoPareja =
document.getElementById(
"parejaWhatsapp"
).value;

if(!telefonoPareja){

```
alert("Indica el WhatsApp.");

return;
```

}

await addDoc(
collection(db,"parejas"),
{
usuario:
ultimoUsuario.whatsapp,
pareja:
telefonoPareja,
nivel:
ultimoUsuario.nivel,
fecha:
Date.now()
}
);

alert(
"Pareja confirmada."
);

await cargarParejas();

});

actualizarContador();
cargarEstadisticas();
cargarParejas();
