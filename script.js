// === CONFIGURACIÓN DE LA RULETA ===
let prizes = [
    "Libro de romance",
    "Ropa en Shein",
    "Accesorios en Shein",
    "1 Mc Donald",
    "15 dólares en Gaucho",
    "15 dólares en Shein",
    "Six pack de tangas",
    "Six pack de corpiños",
    "Peluche grande",
    "Dildo",
    "Peluquería",
    "Levantamiento de pestañas"
];

let colors = [
    "#ffb3c6", "#ffc8dd", "#ffafcc", "#bde0fe", 
    "#a2d2ff", "#ffdfd3", "#fec8d8", "#e4c1f9", 
    "#fcf6bd", "#d0f4de", "#a9def9", "#f8ad9d"
];

// === 1. MEZCLAR LOS PREMIOS AL AZAR ===
// Esto asegura que el orden cambie cada vez que se abre la página
function shuffleArrays(arr1, arr2) {
    for (let i = arr1.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        // Intercambiamos tanto el premio como el color para mantener la estética
        [arr1[i], arr1[j]] = [arr1[j], arr1[i]];
        [arr2[i], arr2[j]] = [arr2[j], arr2[i]];
    }
}
shuffleArrays(prizes, colors);

let spinsLeft = 3;
let currentDeg = 0;
let isSpinning = false;
let winningIndex = 0;

const canvas = document.getElementById("wheel");
const ctx = canvas.getContext("2d");
const spinBtn = document.getElementById("spin-btn");
const spinsLeftText = document.getElementById("spins-left");
const prizeList = document.getElementById("prize-list");
const availableList = document.getElementById("available-list");
const modal = document.getElementById("modal");
const modalPrizeText = document.getElementById("modal-prize-text");
const closeModalBtn = document.getElementById("close-modal");

// === FUNCIÓN PARA ACTUALIZAR LA LISTA LATERAL ===
function updateAvailableList() {
    availableList.innerHTML = ""; 
    prizes.forEach(prize => {
        let li = document.createElement("li");
        li.innerText = prize;
        availableList.appendChild(li);
    });
}

// === 2. DIBUJAR LA RULETA PERFECTAMENTE CENTRADA ===
function drawWheel() {
    const numSlices = prizes.length;
    const sliceAngle = (2 * Math.PI) / numSlices;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = centerX;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < numSlices; i++) {
        // Ajuste matemático: Centramos el premio 0 exactamente debajo de la flecha superior
        const startAngle = i * sliceAngle - Math.PI / 2 - sliceAngle / 2; 
        const endAngle = startAngle + sliceAngle;

        // Dibujar rebanada
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.fillStyle = colors[i % colors.length];
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();

        // Dibujar Texto
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(startAngle + sliceAngle / 2); 
        ctx.textAlign = "right";
        ctx.fillStyle = "#333333";
        ctx.font = "bold 14px Poppins";
        
        let text = prizes[i];
        if (text.length > 20) text = text.substring(0, 18) + "...";
        
        ctx.fillText(text, radius - 20, 5);
        ctx.restore();
    }
}

// Inicializar vistas
drawWheel();
updateAvailableList();

// === 3. LÓGICA DE GIRO 100% ALEATORIA ===
spinBtn.addEventListener("click", () => {
    if (isSpinning || spinsLeft <= 0) return;
    isSpinning = true;

    const numSlices = prizes.length;
    const sliceAngleDeg = 360 / numSlices;

    // A) Elegimos el ganador de forma totalmente aleatoria primero
    winningIndex = Math.floor(Math.random() * numSlices);

    // B) Calculamos los grados exactos para que la ruleta se detenga en el centro de ese premio
    const targetDegree = 360 - (winningIndex * sliceAngleDeg);

    // C) Le sumamos varias vueltas completas aleatorias (entre 5 y 8 vueltas) para el suspenso
    const extraSpins = (Math.floor(Math.random() * 4) + 5) * 360; 
    
    currentDeg = targetDegree + extraSpins;

    // Animación de giro
    canvas.style.transition = "transform 4s cubic-bezier(0.25, 1, 0.5, 1)";
    canvas.style.transform = `rotate(${currentDeg}deg)`;
});

// === 4. CUANDO LA RULETA SE DETIENE ===
canvas.addEventListener("transitionend", () => {
    isSpinning = false;
    // Mostrar modal con el premio (ya lo sabíamos desde que hizo clic)
    modalPrizeText.innerText = prizes[winningIndex];
    modal.classList.remove("modal-hidden");
    modal.classList.add("modal-visible");
});

// === CERRAR MODAL Y ACTUALIZAR LISTAS ===
closeModalBtn.addEventListener("click", () => {
    modal.classList.remove("modal-visible");
    modal.classList.add("modal-hidden");

    // Agregar premio a ganados
    const li = document.createElement("li");
    li.innerText = prizes[winningIndex];
    prizeList.appendChild(li);

    // Restar tirada
    spinsLeft--;
    spinsLeftText.innerText = `Tiradas restantes: ${spinsLeft}`;

    // Eliminar premio de la ruleta
    prizes.splice(winningIndex, 1);
    colors.splice(winningIndex, 1);
    updateAvailableList();

    // Resetear posición visual a 0 sin animación
    canvas.style.transition = "none";
    currentDeg = 0;
    canvas.style.transform = `rotate(0deg)`;
    drawWheel();
    
    canvas.offsetHeight; // Forzar lectura del DOM

    // Bloquear juego al terminar
    if (spinsLeft <= 0) {
        spinBtn.disabled = true;
        spinBtn.innerText = "¡Disfruta tus regalos!";
        spinsLeftText.innerText = "¡Ruleta finalizada!";
        availableList.innerHTML = "<li><em>¡Ya reclamaste todos tus premios por hoy! 💕</em></li>";
    }
});