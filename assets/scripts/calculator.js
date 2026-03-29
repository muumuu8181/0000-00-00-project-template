// Simple Calculator Logic

let displayValue = '';

function appendToDisplay(value) {
    const display = document.getElementById('calc-display');

    // Check if the last character is an operator and the new value is also an operator
    if (isOperator(value) && isOperator(displayValue.slice(-1))) {
        // Replace the last operator with the new one
        displayValue = displayValue.slice(0, -1) + value;
    } else {
        displayValue += value;
    }

    updateDisplay();
}

function clearDisplay() {
    displayValue = '';
    updateDisplay();
}

function deleteLastChar() {
    displayValue = displayValue.slice(0, -1);
    updateDisplay();
}

function calculateResult() {
    try {
        // Use Function constructor instead of eval for slightly better security,
        // though for a client-side calculator eval is generally acceptable if input is controlled.
        // Handling basic arithmetic.

        // Catch division by zero or other potential issues manually if needed,
        // but JavaScript returns Infinity for division by zero.

        if (displayValue === '') return;

        // Replace 'x' with '*' and '÷' with '/' if we use those symbols in UI
        let expression = displayValue.replace(/×/g, '*').replace(/÷/g, '/');

        // Evaluate the expression
        // Using a safer alternative to eval for simple math
        const result = new Function('return ' + expression)();

        if (!isFinite(result) || isNaN(result)) {
            displayValue = 'Error';
        } else {
            displayValue = String(result);
        }
    } catch (error) {
        displayValue = 'Error';
    }
    updateDisplay();
}

function updateDisplay() {
    const display = document.getElementById('calc-display');
    display.value = displayValue;
}

function isOperator(char) {
    return ['+', '-', '*', '/', '%'].includes(char);
}

// Handle keyboard input
document.addEventListener('keydown', function(event) {
    const key = event.key;

    if (/[0-9]/.test(key)) {
        appendToDisplay(key);
    } else if (['+', '-', '*', '/'].includes(key)) {
        appendToDisplay(key);
    } else if (key === 'Enter' || key === '=') {
        calculateResult();
    } else if (key === 'Backspace') {
        deleteLastChar();
    } else if (key === 'Escape') {
        clearDisplay();
    } else if (key === '.') {
        appendToDisplay('.');
    }
});
