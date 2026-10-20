/*
Project: Guided Computer Confidence
Course: COMP 499 - Capstone Project

Purpose:
Detects common interactive webpage elements and
provides contextual guidance through hover tooltips.

Author: Tanya Salvatierra
Date Created: 10/20/2026
Last Updated: 10/20/2026
*/

// Stores the user's guidance preference
let guidanceEnabled = true;

// Tracks the current element and tooltip
let activeElement = null;
let tooltip = null;
let hoverTimer = null;

// Defines the delay before showing guidance
const HOVER_DELAY = 700;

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
        description: "Text fields allow you to enter information."
    }
};

// Identitiefs the type of interactive element
function identifyElement(element) {
    if (!element) {
        return null;
    }

    const interactiveElement = element.closest(
        "button, a, input, textarea, [role='button'], [role='link'], [role='searchbox']"
    );


    if (!interactiveElement) {
        return null;
    }

    const tag = interactiveElement.tagName.toLowerCase();
    const type = (interactiveElement.getAttribute("type") || "").toLowerCase();
    const role = interactiveElement.getAttribute("role");

    // Recognizes buttons
    if (tag === "button" || role === "button") {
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

    // Recognizes search fields
    if (tag === "search" || role === "searchbox") {
        return {
            element: interactiveElement,
            type: "search"
        };
    }
    // Recognizes text fields
    if (
        tag === "textarea" ||
        (tag === "input" && ["text", "email", "url", "tel", ""].includes(type))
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

// Stops any pending guidance
function clearGuidance() {
    clearTimeout(hoverTimer);
    hoverTimer = null;

    hideTooltip();
}

// Displays guidance beside the selected element
function showTooltip(element, type) {
    if (!guidanceEnabled) {
        return;
    }

    const message = guidanceMessages[type];

    if (!message) {
        return;
    }

    // Removes any previous tooltip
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

    tooltip.appendChild(title);
    tooltip.appendChild(description);

    document.body.appendChild(tooltip);

    // Positions the tooltip near the element
    const elementRect = element.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();

    const spacing = 8;

    let top = elementRect.bottom + spacing;
    let left = elementRect.left;

    // Moves the tooltip above if space is limited
    if (top + tooltipRect.height > window.innerHeight) {
        top = elementRect.top - tooltipRect.height - spacing;
    }

    // Keeps the tooltip inside the visible page
    left = Math.max(
        spacing,
        Math.min(left, window.innerWidth - tooltipRect.width - spacing)
    );

    top = Math.max(
        spacing,
        Math.min(top, window.innerHeight - tooltipRect.height - spacing)
    );

    tooltip.style.top = `${top}px`;
    tooltip.style.left = `${left}px`;
}

// Detects when the cursor moves over an element
document.addEventListener("mouseover", (event) => {
    if (!guidanceEnabled) {
        return;
    }

    const result = identifyElement(event.target);

    // Clears guidance when no interactive element is found
    if (!result) {
        activeElement = null;
        clearGuidance();
        return;
    }

    // Prevents restarting guidance for the same element
    if (activeElement === result.element) {
        return;
    }

    activeElement = result.element;
    clearGuidance();

    // Waits before showing contextual guidance
    hoverTimer = setTimeout(() => {
        if (activeElement === result.element && guidanceEnabled) {
            showTooltip(result.element, result.type);
        }
    }, HOVER_DELAY);
});

// Hides guidance when leaving the active element
document.addEventListener("mouseout", (event) => {
    if (!activeElement) {
        return;
    }

    const nextElement = event.relatedTarget;

    // Keeps guidance while moving inside the same element
    if (nextElement && activeElement.contains(nextElement)) {
        return;
    }

    if (activeElement.contains(event.target)) {
        activeElement = null;
        clearGuidance();
    }
});

// Hides guidance when clicking an element
document.addEventListener("click", () => {
    activeElement = null;
    clearGuidance();
});

// Hides guidance when scrolling
window.addEventListener("scroll", () => {
    activeElement = null;
    clearGuidance();
}, true);

// Loads the saved guidance preference
chrome.storage.local.get({ guidanceEnabled: true }, (result) => {
    guidanceEnabled = result.guidanceEnabled;
});

// Updates guidance when the popup setting changes
chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local" || !changes.guidanceEnabled) {
        return;
    }

    guidanceEnabled = changes.guidanceEnabled.newValue;

    // Removes guidance immediately when disabled
    if (!guidanceEnabled) {
        activeElement = null;
        clearGuidance();
    }
});