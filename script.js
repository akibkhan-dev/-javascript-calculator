/**
 * Calculator Web Application — Vanilla JavaScript (ES6+)
 * Full Stack Development (FSD) – Assignment 5
 *
 * Features:
 * - Safe expression evaluation with true operator precedence (no eval / Function)
 * - Floating-point precision normalization
 * - Percentage calculations (multiplicative & additive conventions)
 * - Input validation & user-friendly error handling
 * - Full physical keyboard support with synchronized button feedback
 * - Persistent calculation history (last 5 items) & Light/Dark theme via localStorage
 */

"use strict";

/* ==========================================================================
   Constants & Storage Keys
   ========================================================================== */

const STORAGE_KEYS = {
  HISTORY: "calculator_assignment5_history",
  THEME: "calculator_assignment5_theme",
};

const MAX_HISTORY_ITEMS = 5;
const MAX_INPUT_DIGITS = 15;

const OPERATOR_SYMBOLS = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
};

/* ==========================================================================
   Application State
   ========================================================================== */

const state = {
  /** Array of numeric and operator tokens, e.g. [2, "+", 3, "*", 4] */
  tokens: [],
  /** Human-readable expression tokens matching `tokens`, e.g. ["200", "×", "10%"] */
  displayTokens: [],
  /** Current number being typed as a string */
  currentInput: "0",
  /** Optional display label for the current input (e.g. "10%" after pressing %) */
  currentInputLabel: null,
  /** Final completed expression shown above the result after pressing "=" */
  completedExpression: "",
  /** True right after "=" succeeds so typing a digit starts a fresh calculation */
  justCalculated: false,
  /** Last binary operation for repeated "=" clicks (e.g. 5 + 5 = 10, = 15) */
  lastOperator: null,
  lastOperand: null,
  /** Current error message (null when valid) */
  errorMessage: null,
  /** Saved calculation history (up to MAX_HISTORY_ITEMS) */
  history: [],
};

/* ==========================================================================
   DOM Element References
   ========================================================================== */

const displayContainer = document.getElementById("calculator-display");
const expressionDisplay = document.getElementById("expression-display");
const resultDisplay = document.getElementById("result-display");
const errorBanner = document.getElementById("error-banner");
const errorMessageEl = document.getElementById("error-message");
const keypad = document.querySelector(".keypad");
const operatorButtons = document.querySelectorAll(".key-operator");
const historyList = document.getElementById("history-list");
const historyEmpty = document.getElementById("history-empty");
const clearHistoryBtn = document.getElementById("clear-history-btn");
const themeToggleBtn = document.getElementById("theme-toggle");
const themeToggleLabel = document.getElementById("theme-toggle-label");

/* ==========================================================================
   Mathematical Precision & Formatting Utilities
   ========================================================================== */

/**
 * Eliminates common IEEE-754 floating-point artifacts (e.g. 0.1 + 0.2 -> 0.3).
 * @param {number} value
 * @returns {number}
 */
function normalizeFloat(value) {
  if (!Number.isFinite(value)) {
    return value;
  }
  if (Object.is(value, -0) || Math.abs(value) < 1e-15) {
    return 0;
  }
  return Number(value.toPrecision(12));
}

/**
 * Formats a numeric value cleanly for the calculator display.
 * Handles very large/small numbers with scientific notation and removes trailing zeros.
 * @param {number | string} rawValue
 * @returns {string}
 */
function formatResult(rawValue) {
  const num = typeof rawValue === "number" ? rawValue : Number(rawValue);
  if (!Number.isFinite(num)) {
    return "Error";
  }

  const normalized = normalizeFloat(num);
  const absVal = Math.abs(normalized);

  if (absVal !== 0 && (absVal >= 1e12 || absVal < 1e-7)) {
    return normalized.toExponential(6).replace(/\.?0+e/, "e");
  }

  return String(normalized);
}

/**
 * Formats a numeric string with grouping commas for readability while preserving
 * trailing decimal points or trailing fractional zeros during active typing.
 * @param {string} valueStr
 * @returns {string}
 */
function formatDisplayString(valueStr) {
  if (!valueStr || valueStr === "-") {
    return valueStr || "0";
  }
  if (valueStr.includes("e") || valueStr.includes("E")) {
    return valueStr;
  }

  const isNegative = valueStr.startsWith("-");
  const unsigned = isNegative ? valueStr.slice(1) : valueStr;
  const parts = unsigned.split(".");
  const integerPart = parts[0];
  const decimalPart = parts[1];

  const groupedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const sign = isNegative ? "−" : "";

  if (decimalPart !== undefined) {
    return `${sign}${groupedInteger}.${decimalPart}`;
  }
  return `${sign}${groupedInteger}`;
}

/**
 * Counts only numeric digits (excluding minus sign and decimal point).
 * @param {string} valueStr
 * @returns {number}
 */
function countDigits(valueStr) {
  return valueStr.replace(/[^0-9]/g, "").length;
}

/* ==========================================================================
   Safe Expression Evaluation (Operator Precedence without eval())
   ========================================================================== */

/**
 * Validates that a token array represents a well-formed mathematical expression:
 * odd length, alternating valid finite numbers and supported operators.
 * @param {Array<number | string>} tokens
 * @returns {{ valid: boolean, reason?: string }}
 */
function validateInput(tokens) {
  if (!Array.isArray(tokens) || tokens.length === 0) {
    return { valid: false, reason: "Enter a valid number" };
  }

  if (tokens.length % 2 === 0) {
    return { valid: false, reason: "Invalid Expression" };
  }

  const validOperators = new Set(["+", "-", "*", "/"]);

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (i % 2 === 0) {
      if (typeof token !== "number" || Number.isNaN(token) || !Number.isFinite(token)) {
        return { valid: false, reason: "Enter a valid number" };
      }
    } else if (!validOperators.has(token)) {
      return { valid: false, reason: "Invalid Expression" };
    }
  }

  return { valid: true };
}

/**
 * Evaluates a validated token array using standard mathematical operator precedence:
 * Pass 1 resolves multiplication (*) and division (/) left-to-right.
 * Pass 2 resolves addition (+) and subtraction (-) left-to-right.
 * Does NOT use eval() or Function().
 * @param {Array<number | string>} inputTokens
 * @returns {number}
 */
function evaluateTokens(inputTokens) {
  const validation = validateInput(inputTokens);
  if (!validation.valid) {
    throw new Error(validation.reason || "Invalid Expression");
  }

  // Pass 1: High-precedence operators (* and /)
  const reducedTokens = [inputTokens[0]];

  for (let i = 1; i < inputTokens.length; i += 2) {
    const operator = inputTokens[i];
    const rightOperand = inputTokens[i + 1];

    if (operator === "*" || operator === "/") {
      const leftOperand = reducedTokens.pop();
      let intermediate;

      if (operator === "*") {
        intermediate = leftOperand * rightOperand;
      } else {
        if (rightOperand === 0) {
          throw new Error("Cannot divide by zero");
        }
        intermediate = leftOperand / rightOperand;
      }

      if (!Number.isFinite(intermediate)) {
        throw new Error("Result out of range");
      }

      reducedTokens.push(normalizeFloat(intermediate));
    } else {
      reducedTokens.push(operator, rightOperand);
    }
  }

  // Pass 2: Low-precedence operators (+ and -)
  let result = reducedTokens[0];

  for (let i = 1; i < reducedTokens.length; i += 2) {
    const operator = reducedTokens[i];
    const rightOperand = reducedTokens[i + 1];

    if (operator === "+") {
      result = result + rightOperand;
    } else if (operator === "-") {
      result = result - rightOperand;
    }

    if (!Number.isFinite(result)) {
      throw new Error("Result out of range");
    }
  }

  return normalizeFloat(result);
}

/* ==========================================================================
   Error Handling Helpers
   ========================================================================== */

/**
 * Displays a clear error message in the calculator display without crashing.
 * @param {string} message
 */
function showError(message) {
  state.errorMessage = message;
  updateDisplay();

  // Trigger a brief shake feedback on the display container
  displayContainer.classList.remove("shake");
  void displayContainer.offsetWidth;
  displayContainer.classList.add("shake");
}

/**
 * Clears any active error state.
 */
function clearError() {
  state.errorMessage = null;
}

/* ==========================================================================
   Core Calculator Operations
   ========================================================================== */

/**
 * Appends a numeric digit (0-9) to the current entry.
 * @param {string} digit
 */
function appendNumber(digit) {
  if (!/^[0-9]$/.test(digit)) {
    return;
  }

  if (state.errorMessage) {
    allClear();
  }

  if (state.justCalculated) {
    state.tokens = [];
    state.displayTokens = [];
    state.completedExpression = "";
    state.currentInput = digit;
    state.currentInputLabel = null;
    state.justCalculated = false;
    updateDisplay();
    return;
  }

  // If the current value came from a percentage conversion, start a fresh entry
  if (state.currentInputLabel !== null) {
    state.currentInput = digit;
    state.currentInputLabel = null;
    updateDisplay();
    return;
  }

  // Prevent excessively long digit entries
  if (countDigits(state.currentInput) >= MAX_INPUT_DIGITS) {
    return;
  }

  if (state.currentInput === "0") {
    state.currentInput = digit;
  } else if (state.currentInput === "-0") {
    state.currentInput = `-${digit}`;
  } else {
    state.currentInput += digit;
  }

  updateDisplay();
}

/**
 * Appends a decimal point (.) while preventing duplicate decimals in one number.
 */
function appendDecimal() {
  if (state.errorMessage) {
    allClear();
  }

  if (state.justCalculated) {
    state.tokens = [];
    state.displayTokens = [];
    state.completedExpression = "";
    state.currentInput = "0.";
    state.currentInputLabel = null;
    state.justCalculated = false;
    updateDisplay();
    return;
  }

  if (state.currentInputLabel !== null) {
    state.currentInput = "0.";
    state.currentInputLabel = null;
    updateDisplay();
    return;
  }

  if (state.currentInput === "" || state.currentInput === "-") {
    state.currentInput = state.currentInput === "-" ? "-0." : "0.";
    updateDisplay();
    return;
  }

  // Reject multiple decimal points in the same number
  if (state.currentInput.includes(".")) {
    return;
  }

  state.currentInput += ".";
  updateDisplay();
}

/**
 * Handles operator selection (+, -, *, /).
 * Supports starting negative numbers, replacing consecutive operators safely,
 * and chaining calculations onto a previous result.
 * @param {string} operator
 */
function chooseOperator(operator) {
  if (!OPERATOR_SYMBOLS[operator]) {
    return;
  }

  if (state.errorMessage) {
    allClear();
  }

  // Continuing from a completed result
  if (state.justCalculated) {
    const resultNum = Number(state.currentInput);
    if (!Number.isFinite(resultNum)) {
      showError("Enter a valid number");
      return;
    }
    state.tokens = [resultNum, operator];
    state.displayTokens = [formatResult(resultNum), OPERATOR_SYMBOLS[operator]];
    state.currentInput = "";
    state.currentInputLabel = null;
    state.completedExpression = "";
    state.justCalculated = false;
    updateDisplay();
    return;
  }

  // Allow negative sign at the very beginning (when fresh 0)
  if (
    operator === "-" &&
    state.tokens.length === 0 &&
    (state.currentInput === "0" || state.currentInput === "")
  ) {
    state.currentInput = "-";
    state.currentInputLabel = null;
    updateDisplay();
    return;
  }

  // If no new number has been entered after a pending operator
  if (state.currentInput === "") {
    if (state.tokens.length > 0) {
      const lastToken = state.tokens[state.tokens.length - 1];
      // Allow negative second operand after multiplication or division (e.g. 12 × -3)
      if (operator === "-" && (lastToken === "*" || lastToken === "/")) {
        state.currentInput = "-";
        updateDisplay();
        return;
      }
      // Replace consecutive operator cleanly instead of creating invalid syntax
      state.tokens[state.tokens.length - 1] = operator;
      state.displayTokens[state.displayTokens.length - 1] = OPERATOR_SYMBOLS[operator];
      updateDisplay();
      return;
    }
    state.currentInput = "0";
  }

  // Prevent committing a lone minus sign as an operand
  if (state.currentInput === "-") {
    if (state.tokens.length > 0) {
      state.currentInput = "";
      state.tokens[state.tokens.length - 1] = operator;
      state.displayTokens[state.displayTokens.length - 1] = OPERATOR_SYMBOLS[operator];
      updateDisplay();
      return;
    }
    showError("Enter a valid number");
    return;
  }

  const parsedNumber = Number(state.currentInput);
  if (Number.isNaN(parsedNumber) || !Number.isFinite(parsedNumber)) {
    showError("Enter a valid number");
    return;
  }

  const displayOperand = state.currentInputLabel || formatResult(parsedNumber);
  state.tokens.push(parsedNumber, operator);
  state.displayTokens.push(displayOperand, OPERATOR_SYMBOLS[operator]);
  state.currentInput = "";
  state.currentInputLabel = null;
  state.completedExpression = "";
  updateDisplay();
}

/**
 * Applies percentage conversion to the current number using a clear convention:
 * - Following '+' or '-': converts x into (baseValue * x) / 100
 *   Example: 200 + 10% -> 200 + 20 = 220
 * - Following '×', '÷', or standalone: converts x into x / 100
 *   Examples: 200 × 10% -> 200 × 0.1 = 20; 50% × 200 -> 0.5 × 200 = 100
 */
function percentage() {
  if (state.errorMessage) {
    return;
  }

  if (state.currentInput === "" || state.currentInput === "-") {
    showError("Enter a valid number");
    return;
  }

  const currentVal = Number(state.currentInput);
  if (Number.isNaN(currentVal) || !Number.isFinite(currentVal)) {
    showError("Enter a valid number");
    return;
  }

  // If pressed immediately after "=", treat result as a standalone percentage
  if (state.justCalculated) {
    state.tokens = [];
    state.displayTokens = [];
    state.completedExpression = "";
    state.justCalculated = false;
  }

  const lastOperator =
    state.tokens.length > 0 ? state.tokens[state.tokens.length - 1] : null;
  const originalLabel = `${formatResult(currentVal)}%`;

  let convertedValue;
  if (lastOperator === "+" || lastOperator === "-") {
    // Evaluate base value preceding the '+' or '-' operator
    const baseTokens = state.tokens.slice(0, -1);
    try {
      const baseValue = evaluateTokens(baseTokens);
      convertedValue = normalizeFloat((baseValue * currentVal) / 100);
    } catch (err) {
      showError(err.message || "Invalid Expression");
      return;
    }
  } else {
    convertedValue = normalizeFloat(currentVal / 100);
  }

  state.currentInput = formatResult(convertedValue);
  state.currentInputLabel = originalLabel;
  updateDisplay();
}

/**
 * Evaluates the pending mathematical expression with operator precedence.
 * Supports repeated "=" presses to reapply the previous operator & operand.
 */
function calculate() {
  if (state.errorMessage) {
    return;
  }

  // Case 1: Repeated "=" press right after a completed calculation
  if (state.justCalculated) {
    if (state.lastOperator !== null && state.lastOperand !== null) {
      const currentNum = Number(state.currentInput);
      const repeatTokens = [currentNum, state.lastOperator, state.lastOperand];
      const expressionText = `${formatResult(currentNum)} ${OPERATOR_SYMBOLS[state.lastOperator]} ${formatResult(state.lastOperand)}`;

      try {
        const result = evaluateTokens(repeatTokens);
        const formattedResult = formatResult(result);
        state.completedExpression = `${expressionText} =`;
        state.currentInput = formattedResult;
        state.currentInputLabel = null;
        addHistoryItem(expressionText, formattedResult);
        updateDisplay();
      } catch (err) {
        showError(err.message || "Invalid Expression");
      }
    }
    return;
  }

  // Case 2: No pending operators (single number entered)
  if (state.tokens.length === 0) {
    if (state.currentInput === "" || state.currentInput === "-") {
      showError("Enter a valid number");
      return;
    }
    const singleVal = Number(state.currentInput);
    if (Number.isNaN(singleVal) || !Number.isFinite(singleVal)) {
      showError("Enter a valid number");
      return;
    }
    const formatted = formatResult(singleVal);
    if (state.currentInputLabel) {
      state.completedExpression = `${state.currentInputLabel} =`;
      addHistoryItem(state.currentInputLabel, formatted);
    }
    state.currentInput = formatted;
    state.currentInputLabel = null;
    state.justCalculated = true;
    updateDisplay();
    return;
  }

  // Case 3: Trailing operator with missing right operand (e.g. "12 + =")
  if (state.currentInput === "" || state.currentInput === "-") {
    showError("Invalid Expression");
    return;
  }

  const finalOperand = Number(state.currentInput);
  if (Number.isNaN(finalOperand) || !Number.isFinite(finalOperand)) {
    showError("Enter a valid number");
    return;
  }

  const fullTokens = [...state.tokens, finalOperand];
  const displayFinalOperand = state.currentInputLabel || formatResult(finalOperand);
  const fullDisplayTokens = [...state.displayTokens, displayFinalOperand];
  const expressionText = fullDisplayTokens.join(" ");

  try {
    const result = evaluateTokens(fullTokens);
    const formattedResult = formatResult(result);

    // Remember last binary step for repeated "=" presses
    state.lastOperator = state.tokens[state.tokens.length - 1];
    state.lastOperand = finalOperand;

    state.tokens = [];
    state.displayTokens = [];
    state.completedExpression = `${expressionText} =`;
    state.currentInput = formattedResult;
    state.currentInputLabel = null;
    state.justCalculated = true;

    addHistoryItem(expressionText, formattedResult);
    updateDisplay();
  } catch (err) {
    showError(err.message || "Invalid Expression");
  }
}

/**
 * C — Clear Entry: clears only the currently entered number while preserving
 * the rest of the expression. Recovers cleanly from an error state.
 */
function clearEntry() {
  if (state.errorMessage) {
    clearError();
    state.currentInput = state.tokens.length > 0 ? "" : "0";
    state.currentInputLabel = null;
    updateDisplay();
    return;
  }

  if (state.justCalculated) {
    allClear();
    return;
  }

  state.currentInput = "0";
  state.currentInputLabel = null;
  updateDisplay();
}

/**
 * AC — All Clear: completely resets the calculator state and display.
 */
function allClear() {
  state.tokens = [];
  state.displayTokens = [];
  state.currentInput = "0";
  state.currentInputLabel = null;
  state.completedExpression = "";
  state.justCalculated = false;
  state.lastOperator = null;
  state.lastOperand = null;
  state.errorMessage = null;
  updateDisplay();
}

/**
 * Backspace: removes the last character from the active number entry.
 * Resets empty entries safely to "0" without breaking pending expressions.
 */
function backspace() {
  if (state.errorMessage) {
    clearError();
    updateDisplay();
    return;
  }

  // If a calculation just finished, clear the expression line but keep editing result
  if (state.justCalculated) {
    state.completedExpression = "";
    state.justCalculated = false;
  }

  state.currentInputLabel = null;

  // If user pressed an operator and immediately hits backspace, remove that pending operator
  if (state.currentInput === "" && state.tokens.length >= 2) {
    state.tokens.pop(); // remove operator
    state.displayTokens.pop();
    const previousNumber = state.tokens.pop();
    state.displayTokens.pop();
    state.currentInput = formatResult(previousNumber);
    updateDisplay();
    return;
  }

  if (state.currentInput.length <= 1 || state.currentInput === "-0") {
    state.currentInput = "0";
  } else {
    const trimmed = state.currentInput.slice(0, -1);
    state.currentInput = trimmed === "-" || trimmed === "" ? "0" : trimmed;
  }

  updateDisplay();
}

/* ==========================================================================
   DOM Rendering & Display Updates
   ========================================================================== */

/**
 * Builds the secondary expression line shown above the primary readout.
 * @returns {string}
 */
function getExpressionLineText() {
  if (state.completedExpression) {
    return state.completedExpression;
  }

  const parts = [...state.displayTokens];
  if (state.currentInputLabel) {
    parts.push(state.currentInputLabel);
  }
  return parts.join(" ");
}

/**
 * Dynamically scales the main display font size based on string length
 * to prevent text clipping or horizontal overflow.
 * @param {string} displayText
 */
function applyResponsiveFontScale(displayText) {
  resultDisplay.classList.remove("size-md", "size-sm", "size-xs");
  const len = displayText.length;

  if (len >= 17) {
    resultDisplay.classList.add("size-xs");
  } else if (len >= 13) {
    resultDisplay.classList.add("size-sm");
  } else if (len >= 10) {
    resultDisplay.classList.add("size-md");
  }
}

/**
 * Highlights the currently active pending operator button on the keypad.
 */
function updateActiveOperatorIndicator() {
  const activeOp =
    !state.errorMessage &&
    state.currentInput === "" &&
    state.tokens.length > 0
      ? state.tokens[state.tokens.length - 1]
      : null;

  operatorButtons.forEach((btn) => {
    if (btn.dataset.value === activeOp) {
      btn.classList.add("is-active");
    } else {
      btn.classList.remove("is-active");
    }
  });
}

/**
 * Synchronizes the calculator display DOM with the current application state.
 */
function updateDisplay() {
  expressionDisplay.textContent = getExpressionLineText();

  if (state.errorMessage) {
    displayContainer.classList.add("has-error");
    resultDisplay.classList.add("is-error-state");
    resultDisplay.classList.remove("size-md", "size-sm", "size-xs");
    resultDisplay.textContent = "Error";
    errorMessageEl.textContent = state.errorMessage;
    errorBanner.hidden = false;
    updateActiveOperatorIndicator();
    return;
  }

  displayContainer.classList.remove("has-error");
  resultDisplay.classList.remove("is-error-state");
  errorBanner.hidden = true;
  errorMessageEl.textContent = "";

  // Determine main readout text
  let readoutRaw = state.currentInput;
  if (readoutRaw === "" && state.tokens.length >= 2) {
    readoutRaw = formatResult(state.tokens[state.tokens.length - 2]);
  }

  const formattedReadout = formatDisplayString(readoutRaw || "0");
  resultDisplay.textContent = formattedReadout;
  applyResponsiveFontScale(formattedReadout);
  updateActiveOperatorIndicator();
}

/* ==========================================================================
   Calculation History (Last 5 Items in localStorage)
   ========================================================================== */

/**
 * Loads saved calculation history safely from localStorage.
 */
function loadHistory() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) {
      state.history = [];
      return;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      state.history = parsed
        .filter(
          (item) =>
            item &&
            typeof item.expression === "string" &&
            typeof item.result === "string"
        )
        .slice(0, MAX_HISTORY_ITEMS);
    }
  } catch {
    state.history = [];
  }
}

/**
 * Persists calculation history safely to localStorage.
 */
function saveHistory() {
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.HISTORY,
      JSON.stringify(state.history)
    );
  } catch {
    // Ignore storage quota or private browsing restrictions gracefully
  }
}

/**
 * Adds a completed calculation to the top of the history list (max 5).
 * @param {string} expression
 * @param {string} result
 */
function addHistoryItem(expression, result) {
  state.history.unshift({ expression, result });
  if (state.history.length > MAX_HISTORY_ITEMS) {
    state.history = state.history.slice(0, MAX_HISTORY_ITEMS);
  }
  saveHistory();
  renderHistory();
}

/**
 * Clears all saved calculation history.
 */
function clearHistory() {
  state.history = [];
  saveHistory();
  renderHistory();
}

/**
 * Reuses a clicked history result as the active calculator input.
 * @param {string} resultValue
 */
function loadHistoryResult(resultValue) {
  clearError();
  if (state.justCalculated) {
    state.tokens = [];
    state.displayTokens = [];
    state.completedExpression = "";
    state.justCalculated = false;
  }
  state.currentInput = resultValue;
  state.currentInputLabel = null;
  updateDisplay();
}

/**
 * Renders the calculation history list using safe DOM node creation.
 */
function renderHistory() {
  historyList.textContent = "";

  if (state.history.length === 0) {
    historyEmpty.hidden = false;
    clearHistoryBtn.disabled = true;
    return;
  }

  historyEmpty.hidden = true;
  clearHistoryBtn.disabled = false;

  state.history.forEach((entry) => {
    const listItem = document.createElement("li");

    const itemButton = document.createElement("button");
    itemButton.type = "button";
    itemButton.className = "history-item-btn";
    itemButton.setAttribute(
      "aria-label",
      `Reuse result ${entry.result} from ${entry.expression}`
    );

    const exprSpan = document.createElement("span");
    exprSpan.className = "history-expression";
    exprSpan.textContent = `${entry.expression} =`;

    const resultSpan = document.createElement("span");
    resultSpan.className = "history-result";
    resultSpan.textContent = formatDisplayString(entry.result);

    itemButton.appendChild(exprSpan);
    itemButton.appendChild(resultSpan);
    itemButton.addEventListener("click", () => loadHistoryResult(entry.result));

    listItem.appendChild(itemButton);
    historyList.appendChild(listItem);
  });
}

/* ==========================================================================
   Light / Dark Theme Persistence
   ========================================================================== */

/**
 * Applies the specified theme ("light" or "dark") and updates accessibility attributes.
 * @param {"light" | "dark"} theme
 */
function applyTheme(theme) {
  const safeTheme = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", safeTheme);

  const isDark = safeTheme === "dark";
  themeToggleBtn.setAttribute("aria-pressed", String(isDark));
  themeToggleBtn.setAttribute(
    "aria-label",
    isDark ? "Switch to light theme" : "Switch to dark theme"
  );
  themeToggleLabel.textContent = isDark ? "Light" : "Dark";
}

/**
 * Initializes the theme from localStorage (defaults to light theme).
 */
function initTheme() {
  let savedTheme = "light";
  try {
    const stored = window.localStorage.getItem(STORAGE_KEYS.THEME);
    if (stored === "dark" || stored === "light") {
      savedTheme = stored;
    }
  } catch {
    savedTheme = "light";
  }
  applyTheme(savedTheme);
}

/**
 * Toggles between Light and Dark themes and saves preference.
 */
function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  applyTheme(next);
  try {
    window.localStorage.setItem(STORAGE_KEYS.THEME, next);
  } catch {
    // Ignore storage errors gracefully
  }
}

/* ==========================================================================
   Event Handling (Mouse & Keyboard)
   ========================================================================== */

/**
 * Briefly animates the corresponding keypad button when triggered via keyboard.
 * @param {string} keySelectorValue
 */
function flashKeypadButton(keySelectorValue) {
  const button = keypad.querySelector(`[data-key="${CSS.escape(keySelectorValue)}"]`);
  if (!button) {
    return;
  }
  button.classList.add("is-pressed");
  window.setTimeout(() => {
    button.classList.remove("is-pressed");
  }, 130);
}

/**
 * Handles clicks on the calculator keypad via event delegation.
 * @param {MouseEvent} event
 */
function handleKeypadClick(event) {
  const button = event.target.closest("button.key");
  if (!button) {
    return;
  }

  const { action, value } = button.dataset;

  switch (action) {
    case "number":
      appendNumber(value);
      break;
    case "decimal":
      appendDecimal();
      break;
    case "operator":
      chooseOperator(value);
      break;
    case "percentage":
      percentage();
      break;
    case "calculate":
      calculate();
      break;
    case "clear-entry":
      clearEntry();
      break;
    case "all-clear":
      allClear();
      break;
    case "backspace":
      backspace();
      break;
    default:
      break;
  }
}

/**
 * Handles physical keyboard input and maps keys to the same calculation functions.
 * @param {KeyboardEvent} event
 */
function handleKeyboardInput(event) {
  // Do not hijack browser shortcuts like Ctrl+R, Ctrl+C, Cmd+L, etc.
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return;
  }

  const { key } = event;

  if (/^[0-9]$/.test(key)) {
    event.preventDefault();
    appendNumber(key);
    flashKeypadButton(key);
    return;
  }

  if (key === ".") {
    event.preventDefault();
    appendDecimal();
    flashKeypadButton(".");
    return;
  }

  if (key === "+" || key === "-" || key === "*" || key === "/") {
    event.preventDefault();
    chooseOperator(key);
    flashKeypadButton(key);
    return;
  }

  if (key === "%") {
    event.preventDefault();
    percentage();
    flashKeypadButton("%");
    return;
  }

  if (key === "Enter" || key === "=") {
    event.preventDefault();
    calculate();
    flashKeypadButton("Enter");
    return;
  }

  if (key === "Backspace") {
    event.preventDefault();
    backspace();
    flashKeypadButton("Backspace");
    return;
  }

  if (key === "Escape") {
    event.preventDefault();
    allClear();
    flashKeypadButton("Escape");
    return;
  }

  if (key === "Delete") {
    event.preventDefault();
    clearEntry();
    flashKeypadButton("Delete");
  }
}

/* ==========================================================================
   Application Initialization
   ========================================================================== */

function initCalculator() {
  initTheme();
  loadHistory();
  renderHistory();
  updateDisplay();

  keypad.addEventListener("click", handleKeypadClick);
  document.addEventListener("keydown", handleKeyboardInput);
  clearHistoryBtn.addEventListener("click", clearHistory);
  themeToggleBtn.addEventListener("click", toggleTheme);
}

initCalculator();
