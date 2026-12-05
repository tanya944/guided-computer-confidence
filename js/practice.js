/*
* Tanya Salvatierra
* COMP 499 - Capstone Project
* Guided Computer Confidence
*
* Last Updated: 11/27/2026
*
* Runs practice tasks for different navigation skills and records
* task completion, mistakes, and requested hints locally.
*/

// Defines the six practice tasks
const tasks = [
    {
        skill: "search", layout: "A", page: "Learning Portal",
        goal: "Find a course using the website search field.",
        hint: "Look for the search field and enter a word or topic you'd like to find.",
        success: "search"
    },
    {
        skill: "search", layout: "B", page: "Course Directory",
        goal: "Find a course using a different website layout.",
        hint: "A search field may appear in a sidebar or under a magnifying-glass label.",
        success: "search"
    },
    {
        skill: "navigation", layout: "A", page: "Community Center",
        goal: "Open the Services section.",
        hint: "Look at the navigation options across the top of the page.",
        success: "services"
    },
    {
        skill: "navigation", layout: "B", page: "Community Hub",
        goal: "Find Services when navigation is hidden inside a menu.",
        hint: "Some websites hide navigation options behind a Menu button.",
        success: "services"
    },
    {
        skill: "accounts", layout: "A", page: "Student Portal",
        goal: "Find where an existing student would sign in.",
        hint: "Look for an option for an existing account, not registration.",
        success: "signin"
    },
    {
        skill: "accounts", layout: "B", page: "Learning Services",
        goal: "Find where an existing user would access their account on a different layout.",
        hint: "The account entry may be inside a menu. Look for an existing account option.",
        success: "signin"
    }
];

// Tracks the current practice session
let taskIndex = 0;
let startTime = 0;
let hintCount = 0;
let errorCount = 0;
let records = [];
let confidenceBefore = "";

// Finds an element by ID
function getElement(id) {
    return document.getElementById(id);
}

// Creates an element and adds it to the simulated website
function makeElement(tag, text, parent, attributes = {}) {
    const element = document.createElement(tag);

    if (text) {
        element.textContent = text;
    }

    for (const name of Object.keys(attributes)) {
        element.setAttribute(name, attributes[name]);
    }

    parent.appendChild(element);
    return element;
}

// Records an incorrect selection
function recordWrongChoice() {
    errorCount++;
    getElement("feedback").textContent =
        "That was a different option. Try another path, or request a hint.";
}

// Creates a practice button or link
function addAction(parent, label, action, tag = "button") {
    let attributes = { type: "button" };

    if (tag === "a") {
        attributes = { href: "#" };
    }

    const element = makeElement(tag, label, parent, attributes);

    element.addEventListener("click", (event) => {
        event.preventDefault();

        if (action === "menu") {
            const menu = getElement("inner-menu");
            menu.hidden = !menu.hidden;
        } else if (action === "search") {
            // Search buttons are checked by their own input handler
            return;
        } else if (action === tasks[taskIndex].success) {
            finishTask(true);
        } else {
            recordWrongChoice();
        }
    });

    return element;
}

// Checks whether the user entered something into the search field
function checkSearch(field) {
    const answer = field.value.trim();

    // Accepts any search query that is not empty
    if (answer.length > 0) {
        finishTask(true);
    } else {
        // Asks the user to enter something before searching
        errorCount++;

        getElement("feedback").textContent =
            "Enter something into the search field before searching.";
    }
}

// Builds the simulated website for the current task
function buildWebsite(task) {
    const site = getElement("site");
    site.replaceChildren();

    const navigation = makeElement("div", "", site, { class: "nav" });
    makeElement("strong", task.page, navigation);

    if (task.skill === "search") {
        if (task.layout === "A") {
            const field = makeElement("input", "", site, {
                type: "search", placeholder: "Search courses", "aria-label": "Search courses"
            });
            const button = addAction(site, "Search", "search");
            button.addEventListener("click", () => {
                checkSearch(field);
            });
        } else {
            addAction(navigation, "Browse", "wrong");
            const card = makeElement("div", "", site, { class: "card" });
            makeElement("p", "Course catalog", card);
            const field = makeElement("input", "", card, {
                type: "search", placeholder: "Find a subject", "aria-label": "Find a subject"
            });
            const button = addAction(card, "Find courses", "search");
            button.addEventListener("click", () => {
                checkSearch(field);
            });
        }
    } else if (task.skill === "navigation") {
        if (task.layout === "A") {
            const links = makeElement("div", "", navigation, { class: "links" });
            addAction(links, "Home", "wrong", "a");
            addAction(links, "Services", "services", "a");
            addAction(links, "Contact", "wrong", "a");
        } else {
            addAction(navigation, "Menu", "menu");
            const menu = makeElement("div", "", site, {
                class: "menu", id: "inner-menu", hidden: ""
            });
            addAction(menu, "About", "wrong");
            addAction(menu, "Services", "services");
            addAction(menu, "Events", "wrong");
        }
    } else if (task.skill === "accounts") {
        if (task.layout === "A") {
            const links = makeElement("div", "", navigation, { class: "links" });
            addAction(links, "Sign in", "signin", "a");
            addAction(links, "Create account", "wrong", "a");
        } else {
            addAction(navigation, "Menu", "menu");
            const menu = makeElement("div", "", site, {
                class: "menu", id: "inner-menu", hidden: ""
            });
            addAction(menu, "Register", "wrong");
            addAction(menu, "My account / Sign in", "signin");
            addAction(menu, "Help center", "wrong");
        }
    }
}

// Displays the next task
function showTask() {
    if (taskIndex >= tasks.length) {
        showSummary();
        return;
    }

    const task = tasks[taskIndex];
    startTime = performance.now();
    hintCount = 0;
    errorCount = 0;

    getElement("step").textContent = "Task " + (taskIndex + 1) + " of " + tasks.length;
    getElement("phase").textContent = task.skill + " - Layout " + task.layout;
    getElement("instruction").textContent = task.goal;
    getElement("hint-text").textContent = "";
    getElement("feedback").textContent = "";
    buildWebsite(task);
}

// Saves the current task result and continues
function finishTask(completed) {
    const task = tasks[taskIndex];
    const seconds = Math.round((performance.now() - startTime) / 1000);

    records.push({
        skill: task.skill,
        layout: task.layout,
        completed: completed,
        hints: hintCount,
        errors: errorCount,
        seconds: seconds
    });

    taskIndex++;
    showTask();
}

// Displays the results after all six tasks
function showSummary() {
    getElement("lesson").hidden = true;
    getElement("summary").hidden = false;
    const results = getElement("results");
    results.replaceChildren();

    for (const record of records) {
        const outcome = record.completed ? "Completed" : "Skipped";
        const text = record.skill + " " + record.layout + ": " + outcome +
            " - " + record.hints + " hints - " + record.errors +
            " wrong selections - " + record.seconds + "s";
        makeElement("p", text, results);
    }
}

// Starts the practice session after a confidence rating
getElement("start").addEventListener("click", () => {
    confidenceBefore = getElement("confidence").value;

    if (!confidenceBefore) {
        alert("Choose a confidence rating first.");
        return;
    }

    getElement("setup").hidden = true;
    getElement("lesson").hidden = false;
    showTask();
});

// Shows the optional hint for the current task
getElement("hint").addEventListener("click", () => {
    hintCount++;
    getElement("hint-text").textContent = tasks[taskIndex].hint;
});

// Allows the user to skip a task
getElement("skip").addEventListener("click", () => {
    finishTask(false);
});

// Saves practice results and updates independent progress
getElement("save").addEventListener("click", async () => {
    const confidenceAfter = getElement("after").value;

    if (!confidenceAfter) {
        getElement("saved").textContent = "Choose a confidence rating to save.";
        return;
    }

    const stored = await chrome.storage.local.get({ progress: {}, results: [] });
    const progress = { ...stored.progress };

    // Counts only independent successes in the second layout
    for (const record of records) {
        if (record.layout === "B" && record.completed &&
            record.hints === 0 && record.errors === 0) {
            const skillProgress = progress[record.skill] || {
                successes: 0, reduced: false
            };

            skillProgress.successes++;
            skillProgress.reduced = skillProgress.successes >= 2;
            progress[record.skill] = skillProgress;
        }
    }

    const session = {
        date: new Date().toISOString(),
        before: Number(confidenceBefore),
        after: Number(confidenceAfter),
        tasks: records
    };

    const recentResults = stored.results.slice(-19);
    recentResults.push(session);

    await chrome.storage.local.set({ progress: progress, results: recentResults });
    getElement("saved").textContent =
        "Results saved locally. Two independent transfer completions reduce automatic hints in Minimal mode.";
    getElement("save").disabled = true;
});

// Resets the practice page for another session
getElement("again").addEventListener("click", () => {
    taskIndex = 0;
    records = [];
    getElement("save").disabled = false;
    getElement("saved").textContent = "";
    getElement("summary").hidden = true;
    getElement("setup").hidden = false;
});