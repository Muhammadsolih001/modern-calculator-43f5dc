document.addEventListener('DOMContentLoaded', () => {
    const currentOperandEl = document.getElementById('current-operand');
    const previousOperandEl = document.getElementById('previous-operand');
    const historyListEl = document.getElementById('history-list');
    const clearHistoryBtn = document.getElementById('clear-history');
    const themeToggleBtn = document.getElementById('theme-toggle');

    let currentOperand = '0';
    let previousOperand = '';
    let operation = null;
    let resetScreen = false;
    let history = [];

    // Load history from localStorage safely
    try {
        const savedHistory = localStorage.getItem('calc_history');
        if (savedHistory) {
            history = JSON.parse(savedHistory);
            renderHistory();
        }
    } catch (e) {
        console.error("Tarixni yuklashda xatolik:", e);
        history = [];
    }

    // Theme Toggle
    themeToggleBtn.addEventListener('click', () => {
        try {
            document.documentElement.classList.toggle('dark');
            const isDark = document.documentElement.classList.contains('dark');
            localStorage.setItem('calc_theme', isDark ? 'dark' : 'light');
        } catch (e) {
            console.error("Mavzuni o'zgartirishda xatolik:", e);
        }
    });

    // Initialize theme from storage
    try {
        const savedTheme = localStorage.getItem('calc_theme');
        if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    } catch (e) {
        document.documentElement.classList.add('dark');
    }

    // Number clicks
    document.querySelectorAll('[data-number]').forEach(button => {
        button.addEventListener('click', () => {
            appendNumber(button.getAttribute('data-number'));
            updateDisplay();
        });
    });

    // Operator clicks
    document.querySelectorAll('[data-operator]').forEach(button => {
        button.addEventListener('click', () => {
            chooseOperation(button.getAttribute('data-operator'));
            updateDisplay();
        });
    });

    // Equals click
    const equalsBtn = document.querySelector('[data-action="equals"]');
    if (equalsBtn) {
        equalsBtn.addEventListener('click', () => {
            compute();
            updateDisplay();
        });
    }

    // Clear click
    const clearBtn = document.querySelector('[data-action="clear"]');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            clearAll();
            updateDisplay();
        });
    }

    // Delete click
    const deleteBtn = document.querySelector('[data-action="delete"]');
    if (deleteBtn) {
        deleteBtn.addEventListener('click', () => {
            deleteNumber();
            updateDisplay();
        });
    }

    // Percent click
    const percentBtn = document.querySelector('[data-action="percent"]');
    if (percentBtn) {
        percentBtn.addEventListener('click', () => {
            computePercent();
            updateDisplay();
        });
    }

    // Sqrt click
    const sqrtBtn = document.querySelector('[data-action="sqrt"]');
    if (sqrtBtn) {
        sqrtBtn.addEventListener('click', () => {
            computeSqrt();
            updateDisplay();
        });
    }

    // Clear History
    if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener('click', () => {
            history = [];
            try {
                localStorage.removeItem('calc_history');
            } catch (e) {
                console.error("Tarixni tozalashda xatolik:", e);
            }
            renderHistory();
        });
    }

    // Keyboard support
    window.addEventListener('keydown', (e) => {
        try {
            if ((e.key >= '0' && e.key <= '9') || e.key === '.') {
                appendNumber(e.key);
                updateDisplay();
            }
            if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
                let op = e.key;
                chooseOperation(op);
                updateDisplay();
            }
            if (e.key === 'Enter' || e.key === '=') {
                e.preventDefault();
                compute();
                updateDisplay();
            }
            if (e.key === 'Backspace') {
                e.preventDefault();
                deleteNumber();
                updateDisplay();
            }
            if (e.key === 'Escape') {
                e.preventDefault();
                clearAll();
                updateDisplay();
            }
        } catch (err) {
            console.error("Klaviatura xatoligi:", err);
            clearAll();
            updateDisplay();
        }
    });

    function appendNumber(number) {
        try {
            if (resetScreen) {
                currentOperand = '';
                resetScreen = false;
            }
            if (number === '.' && currentOperand.includes('.')) return;
            if (currentOperand === '0' && number !== '.') {
                currentOperand = number;
            } else {
                currentOperand += number;
            }
        } catch (e) {
            console.error("Raqam qo'shishda xatolik:", e);
            currentOperand = number;
        }
    }

    function chooseOperation(op) {
        try {
            if (currentOperand === '') return;
            if (previousOperand !== '') {
                compute();
            }
            operation = op;
            previousOperand = currentOperand;
            resetScreen = true;
        } catch (e) {
            console.error("Amal tanlashda xatolik:", e);
        }
    }

    function compute() {
        try {
            let computation;
            const prev = parseFloat(previousOperand);
            const current = parseFloat(currentOperand);
            if (isNaN(prev) || isNaN(current)) return;

            let symbol = operation;
            switch (operation) {
                case '+':
                    computation = prev + current;
                    break;
                case '-':
                    computation = prev - current;
                    break;
                case '*':
                    computation = prev * current;
                    break;
                case '/':
                    if (current === 0) {
                        alert("Nolga bo'lish mumkin emas!");
                        clearAll();
                        return;
                    }
                    computation = prev / current;
                    break;
                default:
                    return;
            }

            // Round to avoid floating point issues
            computation = Math.round(computation * 100000000) / 100000000;

            const historyItem = `${previousOperand} ${symbol} ${currentOperand} = ${computation}`;
            addToHistory(historyItem);

            currentOperand = computation.toString();
            operation = null;
            previousOperand = '';
            resetScreen = true;
        } catch (e) {
            console.error("Hisoblashda xatolik:", e);
            currentOperand = 'Xatolik';
            resetScreen = true;
        }
    }

    function computePercent() {
        try {
            const current = parseFloat(currentOperand);
            if (isNaN(current)) return;
            let computation = current / 100;
            addToHistory(`${current}% = ${computation}`);
            currentOperand = computation.toString();
            resetScreen = true;
        } catch (e) {
            console.error("Foiz hisoblashda xatolik:", e);
        }
    }

    function computeSqrt() {
        try {
            const current = parseFloat(currentOperand);
            if (isNaN(current) || current < 0) {
                alert("Noto'g'ri qiymat ildiz ostida!");
                return;
            }
            let computation = Math.sqrt(current);
            computation = Math.round(computation * 100000000) / 100000000;
            addToHistory(`√(${current}) = ${computation}`);
            currentOperand = computation.toString();
            resetScreen = true;
        } catch (e) {
            console.error("Ildiz chiqarishda xatolik:", e);
        }
    }

    function clearAll() {
        currentOperand = '0';
        previousOperand = '';
        operation = null;
        resetScreen = false;
    }

    function deleteNumber() {
        try {
            if (resetScreen) return;
            if (currentOperand.length === 1 || (currentOperand.length === 2 && currentOperand.startsWith('-'))) {
                currentOperand = '0';
            } else {
                currentOperand = currentOperand.slice(0, -1);
            }
        } catch (e) {
            console.error("O'chirishda xatolik:", e);
            currentOperand = '0';
        }
    }

    function updateDisplay() {
        try {
            currentOperandEl.textContent = formatNumber(currentOperand);
            if (operation != null) {
                previousOperandEl.textContent = `${formatNumber(previousOperand)} ${getSymbol(operation)}`;
            } else {
                previousOperandEl.textContent = '';
            }
        } catch (e) {
            console.error("Ekranni yangilashda xatolik:", e);
        }
    }

    function formatNumber(numStr) {
        try {
            if (numStr === 'Xatolik') return numStr;
            const parts = numStr.split('.');
            const integerPart = parseFloat(parts[0]);
            if (isNaN(integerPart)) return numStr;
            let formattedInteger = integerPart.toLocaleString('en');
            if (parts.length > 1) {
                return `${formattedInteger}.${parts[1]}`;
            }
            return formattedInteger;
        } catch (e) {
            return numStr;
        }
    }

    function getSymbol(op) {
        switch(op) {
            case '*': return '×';
            case '/': return '÷';
            default: return op;
        }
    }

    function addToHistory(item) {
        try {
            history.unshift(item);
            if (history.length > 20) {
                history.pop();
            }
            localStorage.setItem('calc_history', JSON.stringify(history));
            renderHistory();
        } catch (e) {
            console.error("Tarixga qo'shishda xatolik:", e);
        }
    }

    function renderHistory() {
        try {
            if (!historyListEl) return;
            historyListEl.innerHTML = '';
            if (history.length === 0) {
                historyListEl.innerHTML = '<li class="text-gray-400 dark:text-gray-500 text-center py-4">Tarix bo\'sh</li>';
                return;
            }
            history.forEach(item => {
                const li = document.createElement('li');
                li.className = 'p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-sm text-gray-700 dark:text-gray-300 font-mono tracking-wide hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer';
                li.textContent = item;
                li.addEventListener('click', () => {
                    const parts = item.split('=');
                    if (parts.length === 2) {
                        currentOperand = parts[1].trim().replace(/,/g, '');
                        resetScreen = true;
                        updateDisplay();
                    }
                });
                historyListEl.appendChild(li);
            });
        } catch (e) {
            console.error("Tarixni chiqarishda xatolik:", e);
        }
    }
});