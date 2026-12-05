# Calculator Web Application

**Full Stack Development (FSD) – Assignment 5**  
**MIT Academy of Engineering, Alandi, Pune**

A clean, modern, offline-ready Calculator Web Application built strictly with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)** — without any frameworks, external libraries, backend services, or `eval()`.

---

## Project File Structure

```text
calculator-assignment-5/
├── index.html      # Semantic HTML5 layout, display, 4×5 keypad, history panel
├── style.css       # CSS3 custom variables, Grid/Flexbox, Light/Dark themes, responsive rules
├── script.js       # ES6+ calculator engine, operator precedence evaluator, validation & events
└── README.md       # Project documentation, academic report, GitHub Pages guide & viva Q&A
```

---

## Quick Start (Runs 100% Offline)

1. Download or clone the folder containing `index.html`, `style.css`, `script.js`, and `README.md`.
2. Double-click `index.html` to open it directly in any modern browser (Chrome, Edge, Firefox, Safari).
3. No server, build tool, or internet connection is required.

---

## Academic Project Documentation

### 1. Title of the Project
**Calculator Web Application using HTML5, CSS3, and Vanilla JavaScript**

### 2. Aim
To design, develop, and test a fully functional, responsive Calculator Web Application using HTML5, CSS3, and Vanilla JavaScript that performs accurate arithmetic calculations with operator precedence, input validation, error handling, keyboard support, and dynamic DOM updates.

### 3. Objectives
- Structure an accessible calculator interface using semantic HTML5 elements.
- Style a clean, responsive layout with Light and Dark themes using CSS3 Grid, Flexbox, and CSS custom properties.
- Implement core mathematical operations (`+`, `−`, `×`, `÷`, `%`, decimals, negative values) using modular ES6+ JavaScript functions.
- Evaluate multi-operator expressions safely using standard mathematical operator precedence without `eval()` or `Function()`.
- Handle invalid inputs, floating-point precision artifacts, and edge cases such as division by zero gracefully.
- Support both mouse/touch input and physical keyboard controls with persistent calculation history using `localStorage`.

### 4. Software and Hardware Requirements

**Software Requirements:**
- Operating System: Windows 10/11, macOS, or Linux
- Code Editor: Visual Studio Code (or any text editor)
- Web Browser: Google Chrome, Mozilla Firefox, Microsoft Edge, or Safari (latest version)
- Version Control & Hosting: Git and GitHub Pages (optional for deployment)

**Hardware Requirements:**
- Processor: Dual-core CPU (1.5 GHz or higher)
- RAM: Minimum 2 GB (4 GB recommended)
- Storage: Less than 1 MB free disk space
- Display: Any desktop, tablet, or smartphone screen (320px width and above)

### 5. Technologies Used
- **HTML5**: Semantic document structure (`header`, `main`, `section`, `aside`, `output`, `button`) and ARIA accessibility attributes.
- **CSS3**: CSS custom properties (`:root` and `[data-theme="dark"]`), CSS Grid, Flexbox, transitions, and responsive media queries.
- **Vanilla JavaScript (ES6+)**: Modular functions, DOM manipulation, event delegation, keyboard event handling, safe two-pass expression evaluator, and Web Storage API (`localStorage`).

### 6. Working Principle
The calculator maintains a structured state object containing an array of mathematical tokens (numbers and operators), the currently entered number string, and status flags. Whenever the user clicks a button or presses a physical key, the corresponding handler validates the input, updates the state, and calls `updateDisplay()` to refresh the DOM without reloading the page. When `=` or `Enter` is pressed, the expression tokens are evaluated in two passes:
1. **First Pass**: Resolves high-precedence operations (`×` and `÷`) left-to-right, throwing a clear error if division by zero is detected.
2. **Second Pass**: Resolves low-precedence operations (`+` and `−`) left-to-right.
3. **Normalization**: Eliminates IEEE-754 floating-point noise (such as `0.1 + 0.2`) and formats the result cleanly before storing it in the 5-item history log.

### 7. Explanation of HTML Implementation
- `index.html` starts with `<!DOCTYPE html>` and includes UTF-8 encoding and a responsive viewport meta tag.
- The `<header>` contains the application title (`Calculator`), subtitle (`Smart & Simple Calculations`), and an accessible Light/Dark theme toggle button.
- The `<main>` workspace contains the calculator `<section>` and a companion `<aside>` for calculation history and keyboard shortcuts.
- Inside the display container, `<div id="expression-display">` shows the previous expression, `<output id="result-display">` displays the current value with `aria-live="polite"`, and `<div id="error-banner" role="alert">` announces validation errors.
- The keypad uses semantic `<button type="button">` elements arranged in a 4×5 grid with `data-action`, `data-value`, `data-key`, and `aria-label` attributes.

### 8. Explanation of CSS Implementation
- `style.css` defines semantic color, spacing, border-radius, and typography tokens inside `:root` (Light Theme) and overrides them cleanly inside `[data-theme="dark"]` (Dark Theme).
- `box-sizing: border-box` ensures predictable element sizing.
- CSS Grid (`grid-template-columns: repeat(4, minmax(0, 1fr))`) arranges the keypad evenly, while Flexbox aligns the display and header controls.
- `font-variant-numeric: tabular-nums` keeps digits vertically aligned during rapid typing.
- Responsive classes (`.size-md`, `.size-sm`, `.size-xs`) automatically shrink long numbers to prevent clipping, and `@media` queries adapt the layout cleanly across 1920px, 1366px, 768px, 390px, and 320px screens.
- Hover, active, `.is-pressed`, and `:focus-visible` states provide smooth tactile feedback, while `@media (prefers-reduced-motion: reduce)` respects user motion preferences.

### 9. Explanation of JavaScript Implementation
- `script.js` runs in `"use strict"` mode and organizes logic into clear, single-responsibility functions:
  - `appendNumber()` & `appendDecimal()`: Handle digit entry, leading zeros, digit limits, and duplicate decimal prevention.
  - `chooseOperator()`: Supports chaining operations, negative numbers, and safely replacing consecutive operators.
  - `percentage()`: Implements both multiplicative (`200 × 10% = 20`) and additive (`200 + 10% = 220`) percentage conventions.
  - `validateInput()` & `evaluateTokens()`: Validate expression syntax and evaluate with true operator precedence without `eval()`.
  - `calculate()`: Executes pending calculations, supports repeated `=` presses, and records history.
  - `clearEntry()`, `allClear()`, `backspace()`: Manage entry-level clearing, complete reset, and single-digit deletion.
  - `updateDisplay()` & `showError()`: Dynamically manipulate DOM `textContent` and `classList` states.
  - `handleKeypadClick()` & `handleKeyboardInput()`: Route mouse clicks (via event delegation) and keyboard events to the exact same functions.
  - `loadHistory()`, `saveHistory()`, `renderHistory()`, `clearHistory()`, `initTheme()`, `toggleTheme()`: Persist history and theme preferences in `localStorage`.

### 10. Features
- Basic arithmetic operations: Addition, Subtraction, Multiplication, Division.
- True mathematical operator precedence (`2 + 3 × 4 = 14`).
- Percentage calculations (`200 × 10% = 20`, `500 × 20% = 100`, `50% × 200 = 100`, `200 + 10% = 220`).
- Decimal and negative number support with floating-point normalization.
- Separate `AC` (All Clear), `C` (Clear Entry), and `Backspace` controls.
- Repeated `=` calculation support.
- Full physical keyboard support with matching button press animations.
- Clear error handling (division by zero, invalid expressions, overflow).
- Last 5 calculation history saved in `localStorage` with click-to-reuse and Clear History.
- Light and Dark theme switch persisted in `localStorage`.
- Fully responsive and accessible across desktop, tablet, and mobile viewports.

### 11. Testing Results

| Test Case | Input Sequence | Expected Output | Status |
| :--- | :--- | :--- | :--- |
| Addition | `25 + 15 =` | `40` | Pass |
| Subtraction | `50 - 20 =` | `30` | Pass |
| Multiplication | `12 × 5 =` | `60` | Pass |
| Division | `100 ÷ 4 =` | `25` | Pass |
| Percentage (×) | `200 × 10% =` | `20` | Pass |
| Percentage (×) | `500 × 20% =` | `100` | Pass |
| Percentage (of) | `50% × 200 =` | `100` | Pass |
| Decimal Addition | `12.5 + 7.5 =` | `20` | Pass |
| Decimal Multiplication | `10.25 × 2 =` | `20.5` | Pass |
| Operator Precedence | `2 + 3 × 4 =` | `14` | Pass |
| Division by Zero | `100 ÷ 0 =` | `Cannot divide by zero` | Pass |
| Simple Addition | `5 + 5 =` | `10` | Pass |
| All Clear | `AC` / `Esc` | Resets display & state to `0` | Pass |
| Clear Entry | `C` | Clears only current number | Pass |
| Backspace | `⌫` / `Backspace` | Deletes last entered digit | Pass |
| Floating-Point Precision | `0.1 + 0.2 =` | `0.3` | Pass |
| Repeated Equals | `5 + 5 = =` | `10`, then `15` | Pass |

### 12. Conclusion
The Calculator Web Application successfully demonstrates core Full Stack Development frontend fundamentals — semantic HTML5, modern responsive CSS3, and modular Vanilla JavaScript. By avoiding `eval()` and implementing a dedicated two-pass precedence engine with strict validation, the application achieves high accuracy, reliability, accessibility, and zero-dependency portability suitable for academic demonstration and static web deployment.

---

## GitHub Pages Deployment Instructions

Follow these steps to publish the calculator live on GitHub Pages for free:

### Step 1: Prepare the Project Folder
Ensure your folder `calculator-assignment-5` contains these 4 files at its root:
- `index.html`
- `style.css`
- `script.js`
- `README.md`

### Step 2: Create a GitHub Repository
1. Log in to [GitHub](https://github.com).
2. Click **+** (top right) → **New repository**.
3. Enter a repository name such as `calculator-assignment-5`.
4. Select **Public** visibility and click **Create repository**.

### Step 3: Upload the Project Files
**Option A — Using GitHub Web Upload (Simplest):**
1. Inside your new repository, click **uploading an existing file**.
2. Drag and drop `index.html`, `style.css`, `script.js`, and `README.md`.
3. Add a commit message (e.g., `Add Calculator Web Application - FSD Assignment 5`) and click **Commit changes**.

**Option B — Using Git CLI:**
```bash
git init
git add index.html style.css script.js README.md
git commit -m "Initial commit: Calculator Web Application"
git branch -M main
git remote add origin https://github.com/<your-username>/calculator-assignment-5.git
git push -u origin main
```

### Step 4: Enable GitHub Pages
1. Go to your repository **Settings** tab.
2. Click **Pages** in the left sidebar.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**.
4. Under **Branch**, select `main` and folder `/ (root)`, then click **Save**.

### Step 5: Obtain the Live URL
Wait 1–2 minutes and refresh the Pages settings screen. GitHub will display your live URL in the format:
```text
https://<your-username>.github.io/calculator-assignment-5/
```

### Step 6: Post-Deployment Verification
1. Open the live URL in both desktop and mobile browsers.
2. Verify CSS styling and JavaScript load with zero errors in DevTools (`F12 → Console`).
3. Test `2 + 3 × 4 = 14`, `200 × 10% = 20`, `100 ÷ 0` (error), keyboard shortcuts, theme toggle, and refresh the page to confirm `localStorage` history persists.

---

## Viva Preparation — 20 Important Questions & Answers

1. **What is semantic HTML5, and which semantic tags are used in this project?**  
   Semantic HTML5 uses tags that clearly describe their meaning to browsers and assistive technologies. This project uses `<header>`, `<main>`, `<section>`, `<aside>`, `<output>`, `<button>`, and `<dl>`.

2. **Why should we specify `type="button"` on calculator `<button>` elements?**  
   By default, a `<button>` inside a form acts as `type="submit"`, which can trigger unwanted page reloads. Setting `type="button"` guarantees buttons only run their JavaScript click handlers.

3. **What is the purpose of CSS custom properties (CSS variables)?**  
   CSS variables (defined with `--variable-name` inside `:root`) store reusable values for colors, spacing, and radii. They make Light/Dark theme switching clean because changing `data-theme="dark"` updates every color in one place.

4. **Why did you use CSS Grid for the keypad instead of HTML tables?**  
   CSS Grid is built for responsive 2D layouts, allows uniform spacing with `gap`, adapts cleanly across screen sizes, and separates presentation from semantic structure.

5. **What does `box-sizing: border-box` do?**  
   It includes an element's `padding` and `border` inside its declared `width` and `height`, preventing unexpected overflow on smaller screens.

6. **How does `font-variant-numeric: tabular-nums` improve a calculator display?**  
   It gives every digit (`0`–`9`) equal horizontal width so numbers do not jump left or right while typing or updating results.

7. **What is the DOM (Document Object Model)?**  
   The DOM is the browser's in-memory tree representation of an HTML document. JavaScript uses DOM APIs like `document.getElementById()`, `querySelector()`, `textContent`, and `classList` to read and update the page dynamically without reloading.

8. **Why is `textContent` safer than `innerHTML` when updating the display and history?**  
   `textContent` inserts plain text only and never parses HTML tags, which prevents Cross-Site Scripting (XSS) vulnerabilities and is faster for the browser to render.

9. **What is event delegation, and how is it used in this calculator?**  
   Event delegation attaches a single `click` event listener to the parent `.keypad` container instead of attaching 20 separate listeners to individual buttons. `event.target.closest("button.key")` identifies which button was clicked.

10. **Why should `eval()` never be used in a JavaScript calculator?**  
    `eval()` executes arbitrary JavaScript code, which introduces serious security risks (code injection), makes error handling unpredictable, and is bad software engineering practice.

11. **How does your calculator achieve mathematical operator precedence (BODMAS/PEMDAS) without `eval()`?**  
    It stores numbers and operators in a token array and runs a two-pass evaluator: Pass 1 computes all `*` and `/` operations left-to-right, and Pass 2 computes the remaining `+` and `-` operations left-to-right. Thus `2 + 3 × 4` evaluates as `2 + 12 = 14`.

12. **What is the difference between `const` and `let` in ES6+ JavaScript?**  
    `const` declares a block-scoped binding that cannot be reassigned (used for DOM references, constants, and state objects), whereas `let` declares a block-scoped variable whose value can change (used for loop counters and intermediate calculations).

13. **Why does `0.1 + 0.2` equal `0.30000000000000004` in JavaScript, and how did you fix it?**  
    JavaScript uses IEEE-754 64-bit binary floating-point numbers, where certain base-10 fractions cannot be represented exactly. The `normalizeFloat()` function fixes this by normalizing results with `Number(value.toPrecision(12))`.

14. **How does the percentage (`%`) operation work in this application?**  
    Following `+` or `−`, `%` computes a percentage of the preceding base value (e.g., `200 + 10% = 220`). Following `×`, `÷`, or standalone, `%` divides the number by 100 (e.g., `200 × 10% = 20`, `50% × 200 = 100`).

15. **What is the difference between `AC` (All Clear) and `C` (Clear Entry)?**  
    `AC` completely resets the calculator — clearing the current entry, pending operators, expression history display, and error state. `C` clears only the currently typed number while keeping the pending expression intact.

16. **How is division by zero handled?**  
    Before dividing in `evaluateTokens()`, the code explicitly checks `if (rightOperand === 0)` and throws an error caught by `calculate()`, which displays `"Cannot divide by zero"` via `showError()` without crashing the app.

17. **How does keyboard support work, and why is `event.preventDefault()` needed?**  
    A `keydown` listener on `document` maps physical keys (`0–9`, `+`, `-`, `*`, `/`, `%`, `.`, `Enter`, `=`, `Backspace`, `Escape`) to the same calculator functions. `event.preventDefault()` prevents default browser behaviors like Quick Find on `/` or triggering a focused button on `Enter`.

18. **How is `localStorage` used in this application?**  
    `localStorage` stores two small keys in the browser: the last 5 calculation history items (serialized with `JSON.stringify()` and restored with `JSON.parse()`) and the user's selected Light/Dark theme.

19. **How does responsive design ensure the calculator works on mobile phones as small as 320px?**  
    Using relative units, CSS Grid with `minmax(0, 1fr)`, `overflow-x: hidden`, touch-friendly button heights (`>= 48px`), automatic display font scaling, and `@media` breakpoints at `820px`, `420px`, and `340px`.

20. **What accessibility features are included in this calculator?**  
    Semantic HTML elements, descriptive `aria-label` attributes on icon/symbol buttons, `aria-live="polite"` on the display, `role="alert"` on error messages, high WCAG color contrast in both Light and Dark themes, `:focus-visible` keyboard outlines, and `prefers-reduced-motion` support.
