// Configuración de Símbolos y Pesos (Probabilidades)
const symbolsConfig = [
    { char: '🍒', weight: 32.24, payout: 50 },
    { char: '🍋', weight: 25.00, payout: 100 },
    { char: '🔔', weight: 20.00, payout: 250 },
    { char: '⭐', weight: 15.00, payout: 500 },
    { char: '7', weight: 7.76, payout: 5000 }
];

let balance = 1000;
const spinCost = 10;
let isSpinning = false;

function spin() {
    if (isSpinning || balance < spinCost) {
        if (balance < spinCost) alert("Saldo insuficiente");
        return;
    }

    balance -= spinCost;
    isSpinning = true;
    updateDisplay();

    const reels = [
        document.getElementById('reel1'),
        document.getElementById('reel2'),
        document.getElementById('reel3')
    ];

    const spinBtn = document.getElementById('spin-btn');
    spinBtn.disabled = true;

    // Resetear mensaje educativo durante el giro
    document.getElementById('edu-message').textContent = "Calculando resultados independientes...";

    reels.forEach(r => r.classList.add('spinning'));

    const result = generateResult();

    // Animación secuencial
    setTimeout(() => {
        reels.forEach((reel, i) => {
            setTimeout(() => {
                reel.classList.remove('spinning');
                reel.textContent = result[i];
                if (i === 2) finalizeSpin(result);
            }, i * 500);
        });
    }, 1000);
}

function generateResult() {
    const getSymbol = () => {
        const rand = Math.random() * 100;
        let cumulative = 0;
        for (const s of symbolsConfig) {
            cumulative += s.weight;
            if (rand < cumulative) return s.char;
        }
        return symbolsConfig[0].char;
    };

    let r1 = getSymbol();
    let r2 = getSymbol();
    let r3 = getSymbol();

    // Simulación del Mito: Forzar "Casi Gano" visualmente el 40% de las veces que se pierde
    if (r1 !== r2 || r1 !== r3) {
        if (Math.random() < 0.40) {
            r2 = r1; // Dos iguales para crear la ilusión
            do {
                r3 = getSymbol(); // El tercero DEBE ser diferente
            } while (r3 === r1);
        }
    }

    return [r1, r2, r3];
}

function finalizeSpin(result) {
    isSpinning = false;
    document.getElementById('spin-btn').disabled = false;

    if (result[0] === result[1] && result[1] === result[2]) {
        const config = symbolsConfig.find(s => s.char === result[0]);
        balance += config.payout;
        document.getElementById('last-win').textContent = config.payout;
        alert(`¡Ganaste ${config.payout}! ¿Fue suerte o precisión?`);
    } else {
        document.getElementById('last-win').textContent = "0";
    }

    updateDisplay();
    analyzeMyth(result);
}

function analyzeMyth(result) {
    const eduText = document.getElementById('edu-message');
    
    if (result[0] === result[1] && result[1] !== result[2]) {
        // El escenario del MITO
        eduText.innerHTML = `<strong>⚠️ ILUSIÓN DETECTADA:</strong> Viste dos <strong>"${result[0]}"</strong> y sentiste que estuviste "cerca". Sin embargo, matemáticamente, el tercer rodillo no sabía qué salió en los dos anteriores. <strong>Estar cerca visualmente no aumenta tu probabilidad real en el azar.</strong>`;
        document.getElementById('edu-panel').style.background = "#4b1b1b"; // Rojo oscuro para advertencia
    } else {
        eduText.innerHTML = "<strong>HECHO:</strong> Cada rodillo es un evento aleatorio e independiente. El resultado de este giro no tiene ninguna relación con el siguiente. La precisión es una ilusión en un sistema de azar puro.";
        document.getElementById('edu-panel').style.background = "var(--casino-green)"; // Volver a verde
    }
}

function updateDisplay() {
    document.getElementById('balance').textContent = balance;
}

updateDisplay();
