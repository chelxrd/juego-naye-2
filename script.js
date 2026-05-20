// --- BASE DE DATOS DE FOTOS LOCALES ---
const imagenesUnicas = [
    "foto1.jpg", 
    "foto2.jpg", 
    "foto3.jpg", 
    "foto4.jpg", 
    "foto5.jpg", 
    "foto6.jpg", 
    "foto7.jpg", 
    "foto8.jpg",
    "foto9.jpg",
    "foto10.jpg",
    "foto11.jpg",
    "foto12.jpg"
];

let listaCartas = [...imagenesUnicas, ...imagenesUnicas];
let cartasVolteadas = [];
let parejasEncontradas = 0;
let movimientos = 0;
let lives = 10;
let tiempoRestante = 90; 
let timerInterval;
let juegoBloqueado = true; 

// Elementos DOM
const tablero = document.getElementById("tablero");
const timerDisplay = document.getElementById("timer").querySelector("span");
const movesDisplay = document.getElementById("moves").querySelector("span");
const heartsContainer = document.getElementById("hearts-container");
const statusText = document.getElementById("game-status-text");
const msgBox = document.getElementById("msgBox");
const msgText = document.getElementById("msgText");
const actionBtn = document.getElementById("actionBtn");

// --- SINTETIZADOR DE AUDIO NATIVO ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
    if (audioCtx.state === 'suspended') { audioCtx.resume(); }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'flip') {
        osc.frequency.setValueAtTime(400, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.1);
        osc.start(); osc.stop(audioCtx.currentTime + 0.1);
    } else if (type === 'match') {
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); 
        osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.08); 
        osc.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.16); 
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.3);
        osc.start(); osc.stop(audioCtx.currentTime + 0.3);
    } else if (type === 'error') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(100, audioCtx.currentTime + 0.25);
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.25);
        osc.start(); osc.stop(audioCtx.currentTime + 0.25);
    } else if (type === 'win') {
        osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1174.66, audioCtx.currentTime + 0.4);
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.5);
        osc.start(); osc.stop(audioCtx.currentTime + 0.5);
    }
}

function mezclarCartas() {
    for (let i = listaCartas.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [listaCartas[i], listaCartas[j]] = [listaCartas[j], listaCartas[i]];
    }
}

function crearTablero() {
    tablero.innerHTML = "";
    mezclarCartas();

    listaCartas.forEach((url, index) => {
        const cartaDOM = document.createElement("div");
        cartaDOM.classList.add("carta");
        cartaDOM.dataset.image = url;
        
        cartaDOM.innerHTML = `
            <div class="cara back">❤️</div>
            <div class="cara front"><img src="${url}" alt="foto"></div>
        `;
        cartaDOM.addEventListener("click", voltearCarta);
        tablero.appendChild(cartaDOM);
    });
}

function iniciarSecuenciaAnimacion() {
    juegoBloqueado = true;
    statusText.innerText = "👀 ¡Memoriza rápido las fotos! (3s)";
    
    const todasLasCartas = document.querySelectorAll(".carta");
    todasLasCartas.forEach(carta => carta.classList.add("flipped"));

    setTimeout(() => {
        statusText.innerText = "🔀 ¡Barajando el tablero...!";
        todasLasCartas.forEach(carta => {
            carta.classList.remove("flipped");
            carta.classList.add("shuffling");
        });

        setTimeout(() => {
            todasLasCartas.forEach(carta => carta.classList.remove("shuffling"));
            statusText.innerText = "🚀 ¡A jugar! Encuentra los pares";
            juegoBloqueado = false;
            startTimer();
        }, 1200);

    }, 3000);
}

function voltearCarta() {
    if (juegoBloqueado) return;
    if (this.classList.contains("flipped")) return;

    playSound('flip');
    this.classList.add("flipped");
    cartasVolteadas.push(this);

    if (cartasVolteadas.length === 2) {
        movimientos++;
        movesDisplay.innerText = movimientos;
        verificarPareja();
    }
}

function verificarPareja() {
    juegoBloqueado = true;
    const [carta1, carta2] = cartasVolteadas;

    if (carta1.dataset.image === carta2.dataset.image) {
        playSound('match');
        parejasEncontradas++;
        cartasVolteadas = [];
        juegoBloqueado = false;

        if (parejasEncontradas === imagenesUnicas.length) {
            finalizarJuego(true);
        }
    } else {
        playSound('error');
        setTimeout(() => {
            carta1.classList.remove("flipped");
            carta2.classList.remove("flipped");
            cartasVolteadas = [];
            juegoBloqueado = false;
            reducirVida();
        }, 1000);
    }
}

function reducirVida() {
    lives--;
    let heartsHtml = "";
    for (let i = 0; i < lives; i++) heartsHtml += "❤️";
    if (heartsHtml === "") heartsHtml = "❌ Sin vidas";
    heartsContainer.innerHTML = heartsHtml;

    if (lives <= 0) {
        finalizarJuego(false);
    }
}

function startTimer() {
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        tiempoRestante--;
        timerDisplay.innerText = tiempoRestante;

        if (tiempoRestante <= 0) {
            finalizarJuego(false);
        }
    }, 1000);
}

function finalizarJuego(gano) {
    clearInterval(timerInterval);
    juegoBloqueado = true;
    msgBox.style.display = "block";

    if (gano) {
        playSound('win');
        statusText.innerText = "¡Victoria magistral! 🎉";
        msgText.innerHTML = `¡Eres increíble, Naye! 🏆👑<br>Superaste el tablero gigante de 24 cartas con ${lives} corazones restantes. ¡Tu memoria es perfecta! ❤️`;
        actionBtn.innerText = "Volver a dominar 👑";
    } else {
        statusText.innerText = "¡Game Over! 💔";
        msgText.innerHTML = "El tablero de 24 cartas te superó esta vez. ¡No te rindas, mi reina!";
        actionBtn.innerText = "Volver a Intentar 🔄";
    }
}

function prepararNuevaPartida() {
    parejasEncontradas = 0;
    movimientos = 0;
    tiempoRestante = 90;
    lives = 10;
    cartasVolteadas = [];
    
    movesDisplay.innerText = movimientos;
    timerDisplay.innerText = tiempoRestante;
    
    let heartsHtml = "";
    for (let i = 0; i < lives; i++) heartsHtml += "❤️";
    heartsContainer.innerHTML = heartsHtml;
    
    msgBox.style.display = "none";
    
    crearTablero();
    iniciarSecuenciaAnimacion();
}

actionBtn.addEventListener("click", prepararNuevaPartida);

// Arranca la primera partida
prepararNuevaPartida();