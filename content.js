
/*
Project: Guided Computer Confidence
Course: COMP 499 - Capstone Project

Purpose:
Detects common interactive webpage elements and
provides contextual guidance through hover tooltips.
Positions tooltips near the cursor without blocking interactions.

Author: Tanya Salvatierra
Date Created: 10/20/2026
Last Updated: 10/22/2026
*/

// Stores the user's guidance preference
let guidanceEnabled = true;

// Tracks the active element and tooltip
let activeElement = null;
let tooltip = null;
let hoverTimer = null;

// Tracks the cursor position
let cursorX = 0;
let cursorY = 0;

// Tracks cursor movement during the hover delay
let hoverStartX = 0;
let hoverStartY = 0;

// Defines tooltip timing and positioning
const HOVER_DELAY = 700;
const CURSOR_OFFSET_X = 16;
const CURSOR_OFFSET_Y = 20;
const SCREEN_PADDING = 8;
const MOVEMENT_TOLERANCE = 12;

// Provides explanations for common webpage elements
const guidanceMessages = {
    button: {
        title: "Button",
        description: "Buttons usually perform an action when selected."
    },

    link: {
        title: "Link",
        description: "Links usually take you to another page or section."
    },

    search: {
        title: "Search Field",
        description: "Search fields help you find information using keywords."
    },

    input: {
        title: "Text Field",
        description: "Text fields allow you to enter information."
    }
};

// Identifies common interactive webpage elements
function identifyElement(element) {
    if (!(element instanceof Element)) {
        return null;
    }

    // Finds the nearest supported interactive element
    const interactiveElement = element.closest(
        "button, a, input, textarea, " +
        "[role='button'], [role='link'], [role='searchbox']"
    );

    if (!interactiveElement) {
        return null;
    }

    const tag = interactiveElement.tagName.toLowerCase();
    const type = (
        interactiveElement.getAttribute("type") || ""
    ).toLowerCase();
    const role = (
        interactiveElement.getAttribute("role") || ""
    ).toLowerCase();

    // Recognizes search fields
    if (
        (tag === "input" && type === "search") ||
        role === "searchbox"
    ) {
        return {
            element: interactiveElement,
            type: "search"
        };
    }

    // Recognizes buttons
    if (
        tag === "button" ||
        role === "button" ||
        (tag === "input" &&
            ["button", "submit", "reset"].includes(type))
    ) {
        return {
            element: interactiveElement,
            type: "button"
        };
    }

    // Recognizes hyperlinks
    if (tag === "a" || role === "link") {
        return {
            element: interactiveElement,
            type: "link"
        };
    }

    // Recognizes text fields
    if (
        tag === "textarea" ||
        (tag === "input" &&
            ["text", "email", "url", "tel", ""].includes(type))
    ) {
        return {
            element: interactiveElement,
            type: "input"
        };
    }

    return null;
}

// Removes the current tooltip
function hideTooltip() {
    if (tooltip) {
        tooltip.remove();
        tooltip = null;
    }
}

// Stops pending guidance and removes the tooltip
function clearGuidance() {
    clearTimeout(hoverTimer);
    hoverTimer = null;

    hideTooltip();
}

// Positions the tooltip near the cursor
function positionTooltip() {
    if (!tooltip) {
        return;
    }

    // Measures the tooltip after it is added
    const tooltipRect = tooltip.getBoundingClientRect();

    // Places the tooltip below and right of the cursor
    let left = cursorX + CURSOR_OFFSET_X;
    let top = cursorY + CURSOR_OFFSET_Y;

    // Moves the tooltip left near the right screen edge
    if (left + tooltipRect.width > window.innerWidth) {
        left = cursorX - tooltipRect.width - CURSOR_OFFSET_X;
    }

    // Moves the tooltip above near the bottom screen edge
    if (top + tooltipRect.height > window.innerHeight) {
        top = cursorY - tooltipRect.height - CURSOR_OFFSET_Y;
    }

    // Keeps the tooltip inside the visible screen
    left = Math.max(
        SCREEN_PADDING,
        Math.min(
            left,
            window.innerWidth - tooltipRect.width - SCREEN_PADDING
        )
    );

    top = Math.max(
        SCREEN_PADDING,
        Math.min(
            top,
            window.innerHeight - tooltipRect.height - SCREEN_PADDING
        )
    );

    // Applies the final position
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
}

// Displays contextual guidance
function showTooltip(element, type) {
    if (!guidanceEnabled || !element.isConnected) {
        return;
    }

    const message = guidanceMessages[type];

    if (!message) {
        return;
    }

    // Removes the previous tooltip
    hideTooltip();

    // Creates the tooltip container
    tooltip = document.createElement("div");
    tooltip.className = "gcc-tooltip";
    tooltip.setAttribute("role", "tooltip");

    // Creates the tooltip heading
    const title = document.createElement("strong");
    title.className = "gcc-tooltip-title";
    title.textContent = message.title;

    // Creates the tooltip description
    const description = document.createElement("p");
    description.className = "gcc-tooltip-description";
    description.textContent = message.description;

    // Adds the message to the tooltip
    tooltip.appendChild(title);
    tooltip.appendChild(description);

    // Adds the tooltip to the webpage
    document.body.appendChild(tooltip);

    // Positions the tooltip near the cursor
    positionTooltip();
}

// Starts guidance for the selected element
function startGuidance(result) {
    activeElement = result.element;
    clearGuidance();

    // Records the cursor's starting position
    hoverStartX = cursorX;
    hoverStartY = cursorY;

    // Waits before showing guidance
    hoverTimer = setTimeout(() => {
        hoverTimer = null;

        // Measures cursor movement during the delay
        const movement = Math.hypot(
            cursorX - hoverStartX,
            cursorY - hoverStartY
        );

        // Avoids showing guidance after significant movement
        if (movement > MOVEMENT_TOLERANCE) {
            return;
        }

        // Confirms the user is still hovering over the element
        const hoveredElement = document.elementFromPoint(
            cursorX,
            cursorY
        );

        if (
            guidanceEnabled &&
            activeElement === result.element &&
            hoveredElement &&
            (
                hoveredElement === result.element ||
                result.element.contains(hoveredElement)
            )
        ) {
            showTooltip(result.element, result.type);
        }
    }, HOVER_DELAY);
}

// Updates the cursor's position
document.addEventListener("mousemove", (event) => {
    cursorX = event.clientX;
    cursorY = event.clientY;
}, { passive: true });

// Detects when the cursor enters an interactive element
document.addEventListener("mouseover", (event) => {
    if (!guidanceEnabled) {
        return;
    }

    // Records the cursor position
    cursorX = event.clientX;
    cursorY = event.clientY;

    const result = identifyElement(event.target);

    // Clears guidance over unsupported elements
    if (!result) {
        activeElement = null;
        clearGuidance();
        return;
    }

    // Keeps guidance active for the same element
    if (activeElement === result.element) {
        return;
    }

    // Starts the hover guidance delay
    startGuidance(result);
});

// Hides guidance when leaving the active element
document.addEventListener("mouseout", (event) => {
    if (!activeElement) {
        return;
    }

    const nextElement = event.relatedTarget;

    // Keeps guidance while moving within the same element
    if (
        nextElement instanceof Node &&
        activeElement.contains(nextElement)
    ) {
        return;
    }

    // Removes guidance after leaving the element
    if (activeElement.contains(event.target)) {
        activeElement = null;
        clearGuidance();
    }
});

// Hides guidance after clicking
document.addEventListener("click", () => {
    activeElement = null;
    clearGuidance();
});

// Hides guidance while scrolling
window.addEventListener("scroll", () => {
    activeElement = null;
    clearGuidance();
}, true);

// Hides guidance when the browser window loses focus
window.addEventListener("blur", () => {
    activeElement = null;
    clearGuidance();
});

// Loads the saved guidance preference
chrome.storage.local.get(
    { guidanceEnabled: true },
    (result) => {
        guidanceEnabled = result.guidanceEnabled;

        // Clears guidance if the setting is disabled
        if (!guidanceEnabled) {
            activeElement = null;
            clearGuidance();
        }
    }
);

// Responds when the popup changes the guidance setting
chrome.storage.onChanged.addListener((changes, areaName) => {
    if (
        areaName !== "local" ||
        !changes.guidanceEnabled
    ) {
        return;
    }

    guidanceEnabled = changes.guidanceEnabled.newValue;

    // Removes guidance immediately when disabled
    if (!guidanceEnabled) {
        activeElement = null;
        clearGuidance();
    }
});