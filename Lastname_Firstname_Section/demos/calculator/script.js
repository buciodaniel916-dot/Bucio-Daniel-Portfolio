/* Calculator functionality (JavaScript lab)
   Challenge feature added: keyboard support */

// ---------- Variables ----------
const display = document.getElementById("display");

let currentValue = "0";   // what is shown on the display
let previousValue = null; // first number of the operation
let operator = null;      // "+", "-", "*" or "/"
let resetDisplay = false; // true when the next digit should start a new number

// ---------- Functions ----------
function updateDisplay() {
  display.textContent = currentValue;
}

function inputNumber(digit) {
  if (currentValue === "Error" || resetDisplay) {
    currentValue = digit;
    resetDisplay = false;
  } else if (currentValue === "0") {
    currentValue = digit;
  } else {
    currentValue += digit;
  }
  updateDisplay();
}

function inputDecimal() {
  if (currentValue === "Error" || resetDisplay) {
    currentValue = "0.";
    resetDisplay = false;
  } else if (!currentValue.includes(".")) {
    currentValue += ".";
  }
  updateDisplay();
}

function clearCalculator() {
  currentValue = "0";
  previousValue = null;
  operator = null;
  resetDisplay = false;
  updateDisplay();
}

function calculate(a, b, op) {
  if (op === "+") {
    return a + b;
  } else if (op === "-") {
    return a - b;
  } else if (op === "*") {
    return a * b;
  } else if (op === "/") {
    if (b === 0) {
      return null; // division by zero
    }
    return a / b;
  }
  return b;
}

function showError() {
  currentValue = "Error";
  previousValue = null;
  operator = null;
  resetDisplay = true;
  updateDisplay();
}

function formatResult(result) {
  // avoids floating-point noise such as 0.1 + 0.2 = 0.30000000000000004
  return String(parseFloat(result.toFixed(10)));
}

function chooseOperator(op) {
  if (currentValue === "Error") {
    return;
  }

  if (operator !== null && !resetDisplay) {
    // chained calculation, e.g. 5 + 3 + ...
    const result = calculate(previousValue, parseFloat(currentValue), operator);
    if (result === null) {
      showError();
      return;
    }
    currentValue = formatResult(result);
    updateDisplay();
  }

  previousValue = parseFloat(currentValue);
  operator = op;
  resetDisplay = true;
}

function pressEquals() {
  if (operator === null || resetDisplay) {
    return;
  }

  const result = calculate(previousValue, parseFloat(currentValue), operator);
  if (result === null) {
    showError();
    return;
  }

  currentValue = formatResult(result);
  previousValue = null;
  operator = null;
  resetDisplay = true;
  updateDisplay();
}

function backspace() {
  if (currentValue === "Error" || resetDisplay) {
    return;
  }
  currentValue = currentValue.length > 1 ? currentValue.slice(0, -1) : "0";
  updateDisplay();
}

// ---------- Event handling: buttons ----------
const buttons = document.querySelectorAll(".btn");

buttons.forEach(function (button) {
  button.addEventListener("click", function () {
    if (button.dataset.number !== undefined) {
      inputNumber(button.dataset.number);
    } else if (button.dataset.operator !== undefined) {
      chooseOperator(button.dataset.operator);
    } else if (button.dataset.action === "decimal") {
      inputDecimal();
    } else if (button.dataset.action === "equals") {
      pressEquals();
    } else if (button.dataset.action === "clear") {
      clearCalculator();
    }
  });
});

// ---------- Challenge: keyboard support ----------
document.addEventListener("keydown", function (event) {
  const key = event.key;

  if (key >= "0" && key <= "9") {
    inputNumber(key);
  } else if (key === ".") {
    inputDecimal();
  } else if (key === "+" || key === "-" || key === "*" || key === "/") {
    event.preventDefault();
    chooseOperator(key);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    pressEquals();
  } else if (key === "Backspace") {
    backspace();
  } else if (key === "Escape" || key === "c" || key === "C") {
    clearCalculator();
  }
});
