/* =========================================
   DEV-SENTIALS V1 — APPLICATION
========================================= */

"use strict";

/* =========================================
   HELPERS AND STORAGE
========================================= */

const $ = (selector, parent = document) =>
    parent.querySelector(selector);

const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

const pageContent = $("#pageContent");
const pageTitle = $("#pageTitle");

const originalDashboard = pageContent.innerHTML;

const STORAGE = {
    theme: "devsentials-theme",
    notes: "devsentials-notes",
    tasks: "devsentials-tasks",
    favorites: "devsentials-favorites"
};

function loadData(key, fallback) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    } catch {
        return fallback;
    }
}

function saveData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch {
        toast("Could not save data in this browser.");
        return false;
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function refreshIcons() {
    if (window.lucide) {
        lucide.createIcons();
    }
}

function toast(message) {
    const element = $("#appToast");
    if (!element) return;

    element.textContent = message;
    element.classList.add("show");

    clearTimeout(toast.timer);

    toast.timer = setTimeout(() => {
        element.classList.remove("show");
    }, 2300);
}

/* =========================================
   THEME
========================================= */

function setTheme(theme) {
    const selected = theme === "dark" ? "dark" : "light";

    document.body.classList.toggle(
        "dark-mode",
        selected === "dark"
    );

    try {
        localStorage.setItem(STORAGE.theme, selected);
    } catch {
        // Theme remains active for this session.
    }

    const themeSelect = $("#settingsTheme");

    if (themeSelect) {
        themeSelect.value = selected;
    }
}

setTheme(loadData(STORAGE.theme, "light"));

/* =========================================
   MOBILE SIDEBAR
========================================= */

const sidebar = $("#sidebar");
const sidebarOverlay = $("#sidebarOverlay");

function openMobileMenu() {
    sidebar?.classList.add("open");
    sidebarOverlay?.classList.add("show");
}

function closeMobileMenu() {
    sidebar?.classList.remove("open");
    sidebarOverlay?.classList.remove("show");
}

$("#menuToggle")?.addEventListener("click", () => {
    sidebar?.classList.contains("open")
        ? closeMobileMenu()
        : openMobileMenu();
});

sidebarOverlay?.addEventListener("click", closeMobileMenu);

/* =========================================
   NAVIGATION
========================================= */

function setActiveNav(page) {
    $$(".nav-link[data-page]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === page
        );
    });
}

function showPage(title, content, page) {
    pageTitle.textContent = title;
    pageContent.innerHTML = content;
    pageContent.classList.add("app-page");

    setActiveNav(page);
    closeMobileMenu();
    refreshIcons();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function navigate(page) {
    switch (page) {
        case "dashboard":
            pageContent.innerHTML = originalDashboard;
            pageContent.classList.remove("app-page");
            pageTitle.textContent = "Dashboard";

            setActiveNav("dashboard");
            closeMobileMenu();
            renderQuickTools();
            refreshIcons();

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
            break;

        case "tools":
            renderToolsPage();
            break;

        case "workspace":
            renderWorkspacePage();
            break;

        case "learning":
            renderLearningPage();
            break;

        case "discover":
            renderDiscoverPage();
            break;

        case "favorites":
            renderFavoritesPage();
            break;

        case "settings":
            renderSettingsPage();
            break;

        default:
            navigate("dashboard");
    }
}

/* =========================================
   TOOL INFORMATION
========================================= */

const toolInfo = {
    calculator: {
        name: "Calculator",
        description: "Quick and easy calculations.",
        icon: "calculator",
        color: "icon-blue"
    },

    "color-studio": {
        name: "Color Studio",
        description: "Explore colors and palettes.",
        icon: "palette",
        color: "icon-gold"
    },

    converter: {
        name: "Converter",
        description: "Convert different measurements.",
        icon: "repeat",
        color: "icon-green"
    },

    "text-counter": {
        name: "Text Counter",
        description: "Count words and characters.",
        icon: "text-cursor-input",
        color: "icon-purple"
    }
};

/* =========================================
   FAVORITES
========================================= */

function getFavorites() {
    const favorites = loadData(STORAGE.favorites, []);
    return Array.isArray(favorites) ? favorites : [];
}

function toggleFavorite(id) {
    if (!toolInfo[id]) return;

    let favorites = getFavorites();

    if (favorites.includes(id)) {
        favorites = favorites.filter(item => item !== id);
        toast("Removed from favorites");
    } else {
        favorites.push(id);
        toast("Added to favorites");
    }

    saveData(STORAGE.favorites, favorites);
}

function favoriteButtonHTML(id) {
    const active = getFavorites().includes(id);

    return `
        <button class="favorite-action" data-favorite="${id}">
            <i data-lucide="heart"></i>
            ${active ? "Remove from Favorites" : "Add to Favorites"}
        </button>
    `;
}

/* =========================================
   TOOL CARDS
========================================= */

function toolCardHTML(id) {
    const tool = toolInfo[id];
    if (!tool) return "";

    return `
        <article class="tool-card">
            <span class="quick-icon ${tool.color}">
                <i data-lucide="${tool.icon}"></i>
            </span>

            <h2>${tool.name}</h2>
            <p>${tool.description}</p>

            <button class="tool-button" data-tool="${id}">
                Open Tool
            </button>

            ${favoriteButtonHTML(id)}
        </article>
    `;
}

function renderQuickTools() {
    const container = $("#quickTools");
    if (!container) return;

    container.innerHTML = Object.keys(toolInfo)
        .map(id => toolCardHTML(id))
        .join("");

    refreshIcons();
}

function renderToolsPage() {
    const cards = Object.keys(toolInfo)
        .map(id => toolCardHTML(id))
        .join("");

    showPage("Tools", `
        <span class="section-label">YOUR TOOLBOX</span>
        <h1>Explore Tools</h1>
        <p>Useful tools for everyday tasks, all in one place.</p>

        <div class="app-tools-grid">
            ${cards}
        </div>
    `, "tools");
}

function renderFavoritesPage() {
    const favorites = getFavorites()
        .filter(id => toolInfo[id]);

    const cards = favorites.length
        ? favorites.map(id => toolCardHTML(id)).join("")
        : `
            <div class="empty-state">
                <h2>No favorites yet</h2>
                <p>Visit Tools and save your favorite tools here.</p>
                <button class="tool-button" data-page="tools">
                    Explore Tools
                </button>
            </div>
        `;

    showPage("Favorites", `
        <span class="section-label">SAVED ITEMS</span>
        <h1>Your Favorites</h1>
        <p>Your favorite tools are kept here for quick access.</p>

        <div class="app-tools-grid">
            ${cards}
        </div>
    `, "favorites");
}

/* =========================================
   OPEN TOOLS
========================================= */

function openTool(id) {
    if (!toolInfo[id]) return;

    const pages = {
        calculator: calculatorHTML(),
        "color-studio": colorStudioHTML(),
        converter: converterHTML(),
        "text-counter": textCounterHTML()
    };

    showPage(toolInfo[id].name, `
        <button class="text-button" data-page="tools">
            <i data-lucide="arrow-left"></i>
            Back to Tools
        </button>

        <div class="tool-heading">
            <span class="section-label">DEV-SENTIALS TOOL</span>
            <h1>${toolInfo[id].name}</h1>
            <p>${toolInfo[id].description}</p>
            ${favoriteButtonHTML(id)}
        </div>

        ${pages[id]}
    `, "tools");

    if (id === "converter") updateConverter();
    if (id === "text-counter") updateTextCounter();
}

/* =========================================
   CALCULATOR
========================================= */

function calculatorHTML() {
    const keys = [
        "C", "±", "%", "÷",
        "7", "8", "9", "×",
        "4", "5", "6", "−",
        "1", "2", "3", "+",
        "0", ".", "⌫", "="
    ];

    return `
        <div class="tool-card calculator-card">
            <input
                id="calcDisplay"
                class="calc-display"
                value="0"
                readonly
                aria-label="Calculator display"
            >

            <div class="calculator-grid">
                ${keys.map(key => `
                    <button
                        class="calc-key ${
                            ["÷", "×", "−", "+", "="].includes(key)
                                ? "calc-operator"
                                : ""
                        }"
                        data-calc="${key}"
                    >${key}</button>
                `).join("")}
            </div>
        </div>
    `;
}

let calcValue = "0";
let calcStored = null;
let calcOperator = null;
let calcReset = false;

function resetCalculator() {
    calcValue = "0";
    calcStored = null;
    calcOperator = null;
    calcReset = false;
    updateCalcDisplay();
}

function updateCalcDisplay() {
    const display = $("#calcDisplay");
    if (display) display.value = calcValue;
}

function calculate(a, b, operator) {
    switch (operator) {
        case "+": return a + b;
        case "−": return a - b;
        case "×": return a * b;
        case "÷": return b === 0 ? NaN : a / b;
        default: return b;
    }
}

function calculatorPress(key) {
    if (key === "C") {
        resetCalculator();
        return;
    }

    if (key === "⌫") {
        if (calcReset || calcValue === "Error") {
            calcValue = "0";
            calcReset = false;
        } else {
            calcValue = calcValue.length > 1
                ? calcValue.slice(0, -1)
                : "0";
        }
    } else if (key === "±") {
        if (calcValue !== "Error") {
            calcValue = String(Number(calcValue) * -1);
        }
    } else if (key === "%") {
        if (calcValue !== "Error") {
            calcValue = String(Number(calcValue) / 100);
        }
    } else if (["+", "−", "×", "÷"].includes(key)) {
        if (calcValue === "Error") return;

        if (calcOperator && !calcReset) {
            const result = calculate(
                calcStored,
                Number(calcValue),
                calcOperator
            );

            if (!Number.isFinite(result)) {
                calcValue = "Error";
                calcStored = null;
                calcOperator = null;
                calcReset = true;
                updateCalcDisplay();
                return;
            }

            calcValue = String(Number(result.toPrecision(10)));
        }

        calcStored = Number(calcValue);
        calcOperator = key;
        calcReset = true;
    } else if (key === "=") {
        if (
            calcOperator !== null &&
            calcStored !== null &&
            calcValue !== "Error"
        ) {
            const result = calculate(
                calcStored,
                Number(calcValue),
                calcOperator
            );

            calcValue = Number.isFinite(result)
                ? String(Number(result.toPrecision(10)))
                : "Error";

            calcStored = null;
            calcOperator = null;
            calcReset = true;
        }
    } else if (/^[0-9.]$/.test(key)) {
        if (calcValue === "Error" || calcReset) {
            calcValue = key === "." ? "0." : key;
            calcReset = false;
        } else if (key === "." && calcValue.includes(".")) {
            return;
        } else {
            calcValue = calcValue === "0" && key !== "."
                ? key
                : calcValue + key;
        }
    }

    updateCalcDisplay();
}

/* =========================================
   COLOR STUDIO
========================================= */

function colorStudioHTML() {
    return `
        <div class="tool-card">
            <h2>Color Picker</h2>
            <p>Choose a color and copy its HEX or RGB value.</p>

            <label for="colorPicker">Choose your color</label>
            <input type="color" id="colorPicker" value="#c59a4a">

            <div
                id="colorPreview"
                class="color-preview"
                style="background:#c59a4a"
            ></div>

            <label for="colorHex">HEX code</label>
            <div class="color-code-row">
                <input id="colorHex" value="#C59A4A" readonly>
                <button class="tool-button" data-copy-color="hex">
                    Copy HEX
                </button>
            </div>

            <label for="colorRgb">RGB value</label>
            <div class="color-code-row">
                <input id="colorRgb" value="197, 154, 74" readonly>
                <button class="tool-button" data-copy-color="rgb">
                    Copy RGB
                </button>
            </div>
        </div>
    `;
}

function updateColor() {
    const picker = $("#colorPicker");
    if (!picker) return;

    const hex = picker.value.toUpperCase();

    const red = parseInt(hex.slice(1, 3), 16);
    const green = parseInt(hex.slice(3, 5), 16);
    const blue = parseInt(hex.slice(5, 7), 16);

    $("#colorPreview").style.background = hex;
    $("#colorHex").value = hex;
    $("#colorRgb").value = `${red}, ${green}, ${blue}`;
}

/* =========================================
   UNIT CONVERTER
========================================= */

const conversionUnits = {
    length: {
        Meter: 1,
        Kilometer: 1000,
        Centimeter: 0.01,
        Millimeter: 0.001,
        Mile: 1609.344,
        Foot: 0.3048,
        Inch: 0.0254
    },

    weight: {
        Kilogram: 1,
        Gram: 0.001,
        Milligram: 0.000001,
        Pound: 0.45359237,
        Ounce: 0.028349523125
    }
};

function converterHTML() {
    return `
        <div class="tool-card">
            <h2>Unit Converter</h2>
            <p>Convert between common measurement units.</p>

            <label for="conversionType">Conversion type</label>
            <select id="conversionType">
                <option value="length">Length</option>
                <option value="weight">Weight</option>
                <option value="temperature">Temperature</option>
            </select>

            <label for="convertValue">Amount</label>
            <input id="convertValue" type="number" value="1" step="any">

            <label for="convertFrom">From</label>
            <select id="convertFrom"></select>

            <label for="convertTo">To</label>
            <select id="convertTo"></select>

            <button class="tool-button" id="convertButton">
                Convert
            </button>

            <h2 class="conversion-result" id="convertResult">
                Result: 1
            </h2>
        </div>
    `;
}

function getUnits(type) {
    if (type === "temperature") {
        return ["Celsius", "Fahrenheit", "Kelvin"];
    }

    return Object.keys(conversionUnits[type] || {});
}

function updateConverter() {
    const type = $("#conversionType")?.value;
    if (!type) return;

    const units = getUnits(type);
    const from = $("#convertFrom");
    const to = $("#convertTo");

    from.innerHTML = units.map(unit =>
        `<option value="${unit}">${unit}</option>`
    ).join("");

    to.innerHTML = units.map(unit =>
        `<option value="${unit}">${unit}</option>`
    ).join("");

    if (units.length > 1) {
        to.selectedIndex = 1;
    }

    convertUnits();
}

function temperatureToCelsius(value, unit) {
    if (unit === "Fahrenheit") return (value - 32) * 5 / 9;
    if (unit === "Kelvin") return value - 273.15;
    return value;
}

function celsiusToTemperature(value, unit) {
    if (unit === "Fahrenheit") return value * 9 / 5 + 32;
    if (unit === "Kelvin") return value + 273.15;
    return value;
}

function convertUnits() {
    const type = $("#conversionType")?.value;
    if (!type) return;

    const value = Number($("#convertValue").value);
    const from = $("#convertFrom").value;
    const to = $("#convertTo").value;
    const resultElement = $("#convertResult");

    if ($("#convertValue").value.trim() === "" || !Number.isFinite(value)) {
        resultElement.textContent = "Enter a valid amount.";
        return;
    }

    let result;

    if (type === "temperature") {
        if (from === "Kelvin" && value < 0) {
            resultElement.textContent = "Kelvin cannot be below zero.";
            return;
        }

        const celsius = temperatureToCelsius(value, from);

        if (celsius < -273.15) {
            resultElement.textContent = "That temperature is below absolute zero.";
            return;
        }

        result = celsiusToTemperature(celsius, to);
    } else {
        const factors = conversionUnits[type];
        result = value * factors[from] / factors[to];
    }

    resultElement.textContent =
        `Result: ${Number(result.toPrecision(9))} ${to}`;
}

/* =========================================
   TEXT COUNTER
========================================= */

function textCounterHTML() {
    return `
        <div class="tool-card">
            <h2>Text Counter</h2>
            <p>Type or paste text below to see its statistics.</p>

            <textarea
                id="counterText"
                placeholder="Start typing here..."
                rows="9"
            ></textarea>

            <div class="counter-stats">
                <p>Words<strong id="wordCount">0</strong></p>
                <p>Characters<strong id="characterCount">0</strong></p>
                <p>Without spaces<strong id="noSpaceCount">0</strong></p>
                <p>Sentences<strong id="sentenceCount">0</strong></p>
            </div>

            <button class="tool-button" id="clearCounter">
                Clear text
            </button>
        </div>
    `;
}

function updateTextCounter() {
    const text = $("#counterText")?.value ?? "";
    const trimmed = text.trim();

    const words = trimmed ? trimmed.split(/\s+/).length : 0;

    const sentences = trimmed
        ? (trimmed.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []).length
        : 0;

    $("#wordCount").textContent = words;
    $("#characterCount").textContent = text.length;
    $("#noSpaceCount").textContent = text.replace(/\s/g, "").length;
    $("#sentenceCount").textContent = sentences;
}

/* =========================================
   WORKSPACE
========================================= */

function getNotes() {
    const notes = loadData(STORAGE.notes, []);
    return Array.isArray(notes) ? notes : [];
}

function getTasks() {
    const tasks = loadData(STORAGE.tasks, []);
    return Array.isArray(tasks) ? tasks : [];
}

function renderWorkspacePage() {
    showPage("Workspace", `
        <span class="section-label">YOUR PERSONAL SPACE</span>
        <h1>Workspace</h1>
        <p>Keep track of your thoughts and what needs to get done.</p>

        <div class="workspace-grid">

            <section class="tool-card">
                <h2>Quick Notes</h2>
                <p>Save ideas and important information.</p>

                <form id="noteForm">
                    <label for="noteTitle">Title</label>
                    <input
                        id="noteTitle"
                        type="text"
                        placeholder="Give your note a title"
                        maxlength="80"
                        required
                    >

                    <label for="noteContent">Your note</label>
                    <textarea
                        id="noteContent"
                        placeholder="Write your note..."
                        maxlength="5000"
                        required
                    ></textarea>

                    <button class="tool-button" type="submit">
                        Save Note
                    </button>
                </form>

                <div id="notesList"></div>
            </section>

            <section class="tool-card">
                <h2>My Tasks</h2>
                <p>Keep track of what you need to do.</p>

                <form id="taskForm">
                    <label for="taskInput">New task</label>
                    <input
                        id="taskInput"
                        type="text"
                        placeholder="Add a task..."
                        maxlength="180"
                        required
                    >

                    <button class="tool-button" type="submit">
                        Add Task
                    </button>
                </form>

                <div id="tasksList"></div>
            </section>

        </div>
    `, "workspace");

    renderNotes();
    renderTasks();
}

function renderNotes() {
    const list = $("#notesList");
    if (!list) return;

    const notes = getNotes();

    if (!notes.length) {
        list.innerHTML = "<p>No notes yet. Create your first one above.</p>";
        return;
    }

    list.innerHTML = notes.map(note => `
        <article class="saved-note">
            <h3>${escapeHTML(note.title)}</h3>
            <p>${escapeHTML(note.content)}</p>
            <button class="text-button" data-delete-note="${note.id}">
                Delete note
            </button>
        </article>
    `).join("");
}

function renderTasks() {
    const list = $("#tasksList");
    if (!list) return;

    const tasks = getTasks();

    if (!tasks.length) {
        list.innerHTML = "<p>No tasks yet. Add something you need to do.</p>";
        return;
    }

    list.innerHTML = tasks.map(task => `
        <div class="saved-task">
            <label>
                <input
                    type="checkbox"
                    data-task-check="${task.id}"
                    ${task.done ? "checked" : ""}
                >
                <span class="${task.done ? "task-done" : ""}">
                    ${escapeHTML(task.text)}
                </span>
            </label>

            <button class="text-button" data-delete-task="${task.id}">
                Delete
            </button>
        </div>
    `).join("");
}

/* =========================================
   LEARNING RESOURCES
========================================= */

const languages = [
    {
        name: "HTML",
        slug: "html5",
        color: "E34F26",
        description: "Learn the structure and building blocks of websites.",
        category: "Web",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTML"
    },
    {
        name: "CSS",
        slug: "css",
        color: "663399",
        description: "Style websites with layouts, colors, and animations.",
        category: "Web",
        url: "https://developer.mozilla.org/en-US/docs/Web/CSS"
    },
    {
        name: "JavaScript",
        slug: "javascript",
        color: "F7DF1E",
        description: "Make websites interactive and build applications.",
        category: "Web",
        url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript"
    },
    {
        name: "Python",
        slug: "python",
        color: "3776AB",
        description: "Explore automation, applications, and data science.",
        category: "General",
        url: "https://docs.python.org/3/tutorial/"
    },
    {
        name: "Java",
        slug: "openjdk",
        color: "437291",
        description: "Learn an established language for applications.",
        category: "General",
        url: "https://dev.java/learn/"
    },
    {
        name: "C",
        slug: "c",
        color: "A8B9CC",
        description: "Understand programming fundamentals and memory.",
        category: "General",
        url: "https://en.cppreference.com/w/c"
    },
    {
        name: "C++",
        slug: "cplusplus",
        color: "00599C",
        description: "Build performance-focused software and applications.",
        category: "General",
        url: "https://www.learncpp.com/"
    },
    {
        name: "C#",
        slug: "csharp",
        color: "512BD4",
        description: "Create applications and explore the .NET ecosystem.",
        category: "General",
        url: "https://learn.microsoft.com/en-us/dotnet/csharp/"
    },
    {
        name: "TypeScript",
        slug: "typescript",
        color: "3178C6",
        description: "Add static types to JavaScript projects.",
        category: "Web",
        url: "https://www.typescriptlang.org/docs/"
    },
    {
        name: "PHP",
        slug: "php",
        color: "777BB4",
        description: "Learn server-side web development.",
        category: "Web",
        url: "https://www.php.net/manual/en/"
    },
    {
        name: "Swift",
        slug: "swift",
        color: "F05138",
        description: "Explore development for Apple platforms.",
        category: "Mobile",
        url: "https://www.swift.org/documentation/"
    },
    {
        name: "Kotlin",
        slug: "kotlin",
        color: "7F52FF",
        description: "Build modern applications with Kotlin.",
        category: "Mobile",
        url: "https://kotlinlang.org/docs/home.html"
    },
    {
        name: "Go",
        slug: "go",
        color: "00ADD8",
        description: "Learn a language designed for efficient software.",
        category: "General",
        url: "https://go.dev/learn/"
    },
    {
        name: "Rust",
        slug: "rust",
        color: "DEA584",
        description: "Explore performance and memory-safe programming.",
        category: "General",
        url: "https://www.rust-lang.org/learn"
    },
    {
        name: "Ruby",
        slug: "ruby",
        color: "CC342D",
        description: "Learn a flexible language with readable syntax.",
        category: "General",
        url: "https://www.ruby-lang.org/en/documentation/"
    },
    {
        name: "SQL",
        slug: "postgresql",
        color: "4169E1",
        description: "Learn to work with databases and information.",
        category: "Data",
        url: "https://www.w3schools.com/sql/"
    },
    {
        name: "R",
        slug: "r",
        color: "276DC3",
        description: "Explore statistics and data analysis.",
        category: "Data",
        url: "https://cran.r-project.org/manuals.html"
    },
    {
        name: "Dart",
        slug: "dart",
        color: "0175C2",
        description: "Learn the language used with Flutter.",
        category: "Mobile",
        url: "https://dart.dev/learn"
    },
    {
        name: "Lua",
        slug: "lua",
        color: "2C2D72",
        description: "Explore lightweight scripting and game development.",
        category: "General",
        url: "https://www.lua.org/docs.html"
    },
    {
        name: "Bash",
        slug: "gnubash",
        color: "4EAA25",
        description: "Learn command-line scripting and automation.",
        category: "General",
        url: "https://www.gnu.org/software/bash/manual/"
    }
];

function languageCardHTML(language) {
    return `
        <article class="tool-card resource-card">
            <img
                class="resource-logo"
                src="https://cdn.simpleicons.org/${language.slug}/${language.color}"
                alt="${language.name} logo"
                loading="lazy"
            >

            <span class="resource-category">${language.category}</span>

            <h2>${language.name}</h2>
            <p class="resource-description">${language.description}</p>

            <a
                class="tool-button"
                href="${language.url}"
                target="_blank"
                rel="noopener noreferrer"
            >
                Start learning
                <i data-lucide="external-link"></i>
            </a>
        </article>
    `;
}

let selectedLanguageCategory = "All";

function renderLearningPage() {
    const categories = ["All", "Web", "General", "Mobile", "Data"];

    showPage("Learning", `
        <span class="section-label">GROW YOUR SKILLS</span>
        <h1>Learning</h1>
        <p>Explore programming languages and start building your skills.</p>

        <input
            class="resource-search"
            id="languageSearch"
            type="search"
            placeholder="Search programming languages..."
            aria-label="Search programming languages"
        >

        <div class="resource-tabs">
            ${categories.map(category => `
                <button
                    class="resource-tab ${selectedLanguageCategory === category ? "active" : ""}"
                    data-language-category="${category}"
                >
                    ${category}
                </button>
            `).join("")}
        </div>

        <div class="resource-grid" id="languageGrid"></div>
    `, "learning");

    renderLanguageCards();
}

function renderLanguageCards() {
    const grid = $("#languageGrid");
    if (!grid) return;

    const query = ($("#languageSearch")?.value || "").toLowerCase();

    const filtered = languages.filter(language => {
        const matchesCategory =
            selectedLanguageCategory === "All" ||
            language.category === selectedLanguageCategory;

        const matchesSearch =
            language.name.toLowerCase().includes(query) ||
            language.description.toLowerCase().includes(query);

        return matchesCategory && matchesSearch;
    });

    grid.innerHTML = filtered.length
        ? filtered.map(languageCardHTML).join("")
        : `
            <div class="empty-state">
                <h2>No languages found</h2>
                <p>Try another search.</p>
            </div>
        `;

    refreshIcons();
}

/* =========================================
   DISCOVER RESOURCES
========================================= */

const discoveries = [
    {
        name: "GitHub",
        slug: "github",
        color: "181717",
        description: "Explore repositories, share code, and collaborate.",
        category: "Development",
        url: "https://github.com/"
    },
    {
        name: "Figma",
        slug: "figma",
        color: "F24E1E",
        description: "Design interfaces, prototypes, and creative projects.",
        category: "Design",
        url: "https://www.figma.com/"
    },
    {
        name: "CodePen",
        slug: "codepen",
        color: "000000",
        description: "Experiment with HTML, CSS, and JavaScript.",
        category: "Development",
        url: "https://codepen.io/"
    },
    {
        name: "Replit",
        slug: "replit",
        color: "F26207",
        description: "Write and run code in an online workspace.",
        category: "Development",
        url: "https://replit.com/"
    },
    {
        name: "Stack Overflow",
        slug: "stackoverflow",
        color: "F58025",
        description: "Find programming answers and community discussions.",
        category: "Learning",
        url: "https://stackoverflow.com/"
    },
    {
        name: "MDN Web Docs",
        slug: "mdnwebdocs",
        color: "000000",
        description: "Read web development documentation and guides.",
        category: "Learning",
        url: "https://developer.mozilla.org/"
    },
    {
        name: "W3Schools",
        slug: "w3schools",
        color: "04AA6D",
        description: "Learn web technologies through simple tutorials.",
        category: "Learning",
        url: "https://www.w3schools.com/"
    },
    {
        name: "Canva",
        slug: "canva",
        color: "00C4CC",
        description: "Create graphics, presentations, and visual designs.",
        category: "Design",
        url: "https://www.canva.com/"
    },
    {
        name: "Notion",
        slug: "notion",
        color: "000000",
        description: "Organize notes, projects, and information.",
        category: "Productivity",
        url: "https://www.notion.com/"
    },
    {
        name: "Trello",
        slug: "trello",
        color: "0052CC",
        description: "Organize projects with boards and task lists.",
        category: "Productivity",
        url: "https://trello.com/"
    },
    {
        name: "Vercel",
        slug: "vercel",
        color: "000000",
        description: "Deploy websites and front-end applications.",
        category: "Development",
        url: "https://vercel.com/"
    },
    {
        name: "Netlify",
        slug: "netlify",
        color: "00C7B7",
        description: "Build and deploy websites.",
        category: "Development",
        url: "https://www.netlify.com/"
    },
    {
        name: "Dribbble",
        slug: "dribbble",
        color: "EA4C89",
        description: "Discover creative work and design inspiration.",
        category: "Design",
        url: "https://dribbble.com/"
    },
    {
        name: "Behance",
        slug: "behance",
        color: "1769FF",
        description: "Explore portfolios and creative projects.",
        category: "Design",
        url: "https://www.behance.net/"
    },
    {
        name: "Unsplash",
        slug: "unsplash",
        color: "000000",
        description: "Find photography and visual inspiration.",
        category: "Design",
        url: "https://unsplash.com/"
    },
    {
        name: "Google Fonts",
        slug: "googlefonts",
        color: "4285F4",
        description: "Explore fonts for websites and creative projects.",
        category: "Design",
        url: "https://fonts.google.com/"
    },
    {
        name: "FreeCodeCamp",
        slug: "freecodecamp",
        color: "0A0A23",
        description: "Practice coding with free interactive lessons.",
        category: "Learning",
        url: "https://www.freecodecamp.org/"
    },
    {
        name: "Codewars",
        slug: "codewars",
        color: "B1361E",
        description: "Practice programming through coding challenges.",
        category: "Learning",
        url: "https://www.codewars.com/"
    },
    {
        name: "Product Hunt",
        slug: "producthunt",
        color: "DA552F",
        description: "Discover new products and digital tools.",
        category: "Productivity",
        url: "https://www.producthunt.com/"
    },
    {
        name: "Visual Studio Code",
        slug: "visualstudiocode",
        color: "007ACC",
        description: "Explore the code editor and its extensions.",
        category: "Development",
        url: "https://code.visualstudio.com/"
    },
    {
        name: "Dev.to",
        slug: "devdotto",
        color: "0A0A0A",
        description: "Read articles and connect with developers.",
        category: "Learning",
        url: "https://dev.to/"
    },
    {
        name: "Firebase",
        slug: "firebase",
        color: "DD2C00",
        description: "Explore tools for building applications.",
        category: "Development",
        url: "https://firebase.google.com/"
    }
];

function discoveryCardHTML(item) {
    return `
        <article class="tool-card resource-card">
            <img
                class="resource-logo"
                src="https://cdn.simpleicons.org/${item.slug}/${item.color}"
                alt="${item.name} logo"
                loading="lazy"
            >

            <span class="resource-category">${item.category}</span>

            <h2>${item.name}</h2>
            <p class="resource-description">${item.description}</p>

            <a
                class="tool-button"
                href="${item.url}"
                target="_blank"
                rel="noopener noreferrer"
            >
                Visit website
                <i data-lucide="external-link"></i>
            </a>
        </article>
    `;
}

let selectedDiscoveryCategory = "All";

function renderDiscoverPage() {
    const categories = [
        "All",
        "Development",
        "Design",
        "Learning",
        "Productivity"
    ];

    showPage("Discover", `
        <span class="section-label">EXPLORE SOMETHING NEW</span>
        <h1>Discover</h1>
        <p>Useful websites, platforms, and resources worth exploring.</p>

        <input
            class="resource-search"
            id="discoverySearch"
            type="search"
            placeholder="Search websites and platforms..."
            aria-label="Search discoveries"
        >

        <div class="resource-tabs">
            ${categories.map(category => `
                <button
                    class="resource-tab ${selectedDiscoveryCategory === category ? "active" : ""}"
                    data-discovery-category="${category}"
                >
                    ${category}
                </button>
            `).join("")}
        </div>

        <div class="resource-grid" id="discoveryGrid"></div>
    `, "discover");

    renderDiscoveryCards();
}

function renderDiscoveryCards() {
    const grid = $("#discoveryGrid");
    if (!grid) return;

    const query = ($("#discoverySearch")?.value || "").toLowerCase();

    const filtered = discoveries.filter(item => {
        const matchesCategory =
            selectedDiscoveryCategory === "All" ||
            item.category === selectedDiscoveryCategory;

        const matchesSearch =
            item.name.toLowerCase().includes(query) ||
            item.description.toLowerCase().includes(query);

        return matchesCategory && matchesSearch;
    });

    grid.innerHTML = filtered.length
        ? filtered.map(discoveryCardHTML).join("")
        : `
            <div class="empty-state">
                <h2>No websites found</h2>
                <p>Try another search.</p>
            </div>
        `;

    refreshIcons();
}

/* =========================================
   SETTINGS
========================================= */

function renderSettingsPage() {
    const currentTheme = document.body.classList.contains("dark-mode")
        ? "dark"
        : "light";

    showPage("Settings", `
        <span class="section-label">MAKE IT YOURS</span>
        <h1>Settings</h1>
        <p>Manage your Dev-sentials preferences.</p>

        <section class="tool-card settings-card">
            <h2>Appearance</h2>
            <p>Choose how Dev-sentials looks.</p>

            <label for="settingsTheme">Theme</label>
            <select id="settingsTheme">
                <option value="light" ${currentTheme === "light" ? "selected" : ""}>
                    Light mode
                </option>
                <option value="dark" ${currentTheme === "dark" ? "selected" : ""}>
                    Dark mode
                </option>
            </select>
        </section>

        <section class="tool-card settings-card">
            <h2>Saved Data</h2>
            <p>Clear your saved notes, tasks, and favorites.</p>

            <button class="tool-button" id="clearSavedData">
                Clear saved data
            </button>
        </section>

        <section class="tool-card settings-card">
            <h2>About Dev-sentials</h2>
            <p>Version 1.0</p>
            <p>Everything you need. All in one place.</p>
        </section>
    `, "settings");
}

/* =========================================
   CLIPBOARD
========================================= */

async function copyText(text) {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
        } else {
            const temporaryInput = document.createElement("textarea");

            temporaryInput.value = text;
            temporaryInput.style.position = "fixed";
            temporaryInput.style.opacity = "0";

            document.body.appendChild(temporaryInput);
            temporaryInput.select();

            const copied = document.execCommand("copy");
            temporaryInput.remove();

            if (!copied) throw new Error("Copy failed");
        }

        toast("Copied to clipboard");
    } catch {
        toast("Copy was unavailable in this browser.");
    }
}

/* =========================================
   CLICK EVENTS
========================================= */

document.addEventListener("click", event => {

    // Brand
    const brand = event.target.closest(".brand[data-page]");

    if (brand) {
        event.preventDefault();
        navigate("dashboard");
        return;
    }

    // Language category
    const languageCategory = event.target.closest("[data-language-category]");

    if (languageCategory) {
        selectedLanguageCategory = languageCategory.dataset.languageCategory;

        $$(".resource-tab[data-language-category]").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.languageCategory === selectedLanguageCategory
            );
        });

        renderLanguageCards();
        return;
    }

    // Discovery category
    const discoveryCategory = event.target.closest("[data-discovery-category]");

    if (discoveryCategory) {
        selectedDiscoveryCategory = discoveryCategory.dataset.discoveryCategory;

        $$(".resource-tab[data-discovery-category]").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.discoveryCategory === selectedDiscoveryCategory
            );
        });

        renderDiscoveryCards();
        return;
    }

    // Favorites
    const favoriteButton = event.target.closest("[data-favorite]");

    if (favoriteButton) {
        const id = favoriteButton.dataset.favorite;

        toggleFavorite(id);

        if (pageTitle.textContent === "Favorites") {
            renderFavoritesPage();
        } else {
            const active = getFavorites().includes(id);

            favoriteButton.innerHTML = `
                <i data-lucide="heart"></i>
                ${active ? "Remove from Favorites" : "Add to Favorites"}
            `;

            refreshIcons();
        }

        return;
    }

    // Calculator
    const calculatorKey = event.target.closest("[data-calc]");

    if (calculatorKey) {
        calculatorPress(calculatorKey.dataset.calc);
        return;
    }

    // Tool opening
    const toolButton = event.target.closest("[data-tool]");

    if (toolButton) {
        openTool(toolButton.dataset.tool);
        return;
    }

    // Navigation
    const pageButton = event.target.closest("[data-page]");

    if (pageButton) {
        navigate(pageButton.dataset.page);
        return;
    }

    // Copy color
    const copyColorButton = event.target.closest("[data-copy-color]");

    if (copyColorButton) {
        const type = copyColorButton.dataset.copyColor;

        const value = type === "hex"
            ? $("#colorHex")?.value
            : $("#colorRgb")?.value;

        if (value) copyText(value);
        return;
    }

    // Convert
    if (event.target.closest("#convertButton")) {
        convertUnits();
        return;
    }

    // Clear text
    if (event.target.closest("#clearCounter")) {
        const input = $("#counterText");

        if (input) {
            input.value = "";
            updateTextCounter();
            input.focus();
        }

        return;
    }

    // Delete note
    const deleteNote = event.target.closest("[data-delete-note]");

    if (deleteNote) {
        const id = Number(deleteNote.dataset.deleteNote);

        saveData(
            STORAGE.notes,
            getNotes().filter(note => note.id !== id)
        );

        renderNotes();
        toast("Note deleted");
        return;
    }

    // Delete task
    const deleteTask = event.target.closest("[data-delete-task]");

    if (deleteTask) {
        const id = Number(deleteTask.dataset.deleteTask);

        saveData(
            STORAGE.tasks,
            getTasks().filter(task => task.id !== id)
        );

        renderTasks();
        toast("Task deleted");
        return;
    }

    // Clear saved data
    if (event.target.closest("#clearSavedData")) {
        const confirmed = confirm(
            "Clear all saved notes, tasks, and favorites? This cannot be undone."
        );

        if (confirmed) {
            [
                STORAGE.notes,
                STORAGE.tasks,
                STORAGE.favorites
            ].forEach(key => {
                localStorage.removeItem(key);
            });

            toast("Saved data cleared");
            renderSettingsPage();
        }
    }
});

/* =========================================
   INPUT EVENTS
========================================= */

document.addEventListener("input", event => {
    if (event.target.id === "colorPicker") {
        updateColor();
    }

    if (event.target.id === "counterText") {
        updateTextCounter();
    }

    if (event.target.id === "convertValue") {
        convertUnits();
    }

    if (event.target.id === "languageSearch") {
        renderLanguageCards();
    }

    if (event.target.id === "discoverySearch") {
        renderDiscoveryCards();
    }
});

/* =========================================
   CHANGE EVENTS
========================================= */

document.addEventListener("change", event => {

    if (event.target.id === "conversionType") {
        updateConverter();
    }

    if (
        event.target.id === "convertFrom" ||
        event.target.id === "convertTo"
    ) {
        convertUnits();
    }

    if (event.target.id === "settingsTheme") {
        setTheme(event.target.value);
        toast("Appearance updated");
    }

    // Task completion
    if (event.target.matches("[data-task-check]")) {
        const id = Number(event.target.dataset.taskCheck);
        const checked = event.target.checked;

        const tasks = getTasks().map(task =>
            task.id === id
                ? { ...task, done: checked }
                : task
        );

        saveData(STORAGE.tasks, tasks);
        renderTasks();
    }
});

/* =========================================
   FORM EVENTS
========================================= */

document.addEventListener("submit", event => {

    // Save note
    if (event.target.id === "noteForm") {
        event.preventDefault();

        const title = $("#noteTitle").value.trim();
        const content = $("#noteContent").value.trim();

        if (!title || !content) return;

        const notes = getNotes();

        notes.unshift({
            id: Date.now(),
            title,
            content
        });

        if (saveData(STORAGE.notes, notes)) {
            event.target.reset();
            renderNotes();
            toast("Note saved");
        }
    }

    // Add task
    if (event.target.id === "taskForm") {
        event.preventDefault();

        const input = $("#taskInput");
        const text = input.value.trim();

        if (!text) return;

        const tasks = getTasks();

        tasks.unshift({
            id: Date.now(),
            text,
            done: false
        });

        if (saveData(STORAGE.tasks, tasks)) {
            event.target.reset();
            renderTasks();
            toast("Task added");
        }
    }
});

/* =========================================
   START APPLICATION
========================================= */

renderQuickTools();
refreshIcons();
