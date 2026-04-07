// --- АНИМАЦИЯ МАТРИЦЫ ---
const canvas = document.getElementById('matrixCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
const symbols = "Σπ∞∫√λΔΩfx=10+-*/%".split("");
const fontSize = 16;
const drops = Array(Math.floor(canvas.width / fontSize)).fill(1);

function drawMatrix() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#00f2ff33";
    for (let i = 0; i < drops.length; i++) {
        const text = symbols[Math.floor(Math.random() * symbols.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
    }
}
setInterval(drawMatrix, 50);

// --- ЛОГИКА КАЛЬКУЛЯТОРА ---
let currentInput = '0';
let previousInput = '';
let operation = ''; // Теперь пустая строка вместо null
let history = JSON.parse(localStorage.getItem('calcHistory')) || [];

const currentDisplay = document.getElementById('current-operand');
const previousDisplay = document.getElementById('previous-operand');
const historyList = document.getElementById('history-list');
const historyModal = document.getElementById('historyModal');

updateDisplay();

document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', () => processInput(button.getAttribute('data-key')));
});

window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && historyModal.classList.contains('active')) {
        closeHistory();
        return;
    }
    const btn = document.querySelector(`.btn[data-key="${e.key}"]`);
    if (btn) {
        btn.classList.add('pressed');
        setTimeout(() => btn.classList.remove('pressed'), 150);
        processInput(e.key);
    }
});

function processInput(key) {
    if (!isNaN(key) || key === '.') appendNumber(key);
    else if (['+', '-', '*', '/'].includes(key)) setOperation(key);
    else if (key === 'Enter' || key === '=') compute();
    else if (key === 'Escape') clearAll();
    else if (key === 'p') appendNumber(Math.PI.toFixed(4));
    else if (key === 's') squareRoot();
    updateDisplay();
}

function appendNumber(num) {
    if (currentInput === '0' && num !== '.') {
        currentInput = num.toString();
    } else {
        if (num === '.' && currentInput.includes('.')) return;
        currentInput += num.toString();
    }
}

function setOperation(op) {
    if (currentInput === '') return;
    if (previousInput !== '') compute();
    operation = op;
    previousInput = currentInput;
    currentInput = '0';
}

function compute() {
    let result;
    const prev = parseFloat(previousInput);
    const curr = parseFloat(currentInput);

    if (isNaN(prev) || isNaN(curr) || operation === '') return;

    switch (operation) {
        case '+': result = prev + curr; break;
        case '-': result = prev - curr; break;
        case '*': result = prev * curr; break;
        case '/': 
            result = curr === 0 ? "Ошибка" : prev / curr; 
            break;
        default: return;
    }

    const fullEquation = `${prev} ${operation} ${curr} = ${result}`;
    addToHistory(fullEquation);
    
    currentInput = result.toString();
    operation = ''; // Сбрасываем операцию в пустую строку
    previousInput = '';
}

function squareRoot() {
    const val = parseFloat(currentInput);
    if (val < 0) {
        currentInput = "Ошибка";
    } else {
        const res = Math.sqrt(val);
        addToHistory(`√(${val}) = ${res}`);
        currentInput = res.toString();
    }
}

function clearAll() {
    currentInput = '0';
    previousInput = '';
    operation = '';
    updateDisplay();
}

function clearCurrent() {
    currentInput = '0';
    updateDisplay();
}

function updateDisplay() {
    currentDisplay.innerText = currentInput;
    // Если операции нет, выводим пустоту, а не null
    if (operation !== '') {
        previousDisplay.innerText = `${previousInput} ${operation}`;
    } else {
        previousDisplay.innerText = '';
    }
}

// --- ИСТОРИЯ ---
function openHistory() {
    updateHistoryDisplay();
    historyModal.classList.add('active');
}

function closeHistory() {
    historyModal.classList.remove('active');
}

function closeHistoryViaOverlay(event) {
    if (event.target === historyModal) closeHistory();
}

function addToHistory(entry) {
    if (entry.includes("Ошибка")) return;
    history.unshift(entry);
    if (history.length > 30) history.pop();
    localStorage.setItem('calcHistory', JSON.stringify(history));
}

function updateHistoryDisplay() {
    if (history.length === 0) {
        historyList.innerHTML = '<div style="text-align:center; opacity:0.5; margin-top:20px;">История пуста</div>';
    } else {
        historyList.innerHTML = history.map(item => `<div class="history-item">${item}</div>`).join('');
    }
}

function clearHistory() {
    history = [];
    localStorage.removeItem('calcHistory');
    updateHistoryDisplay();
}