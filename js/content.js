
/*
* Tanya Salvatierra
* COMP 499 - Capstone Project
* Guided Computer Confidence
*
* Last Updated: 11/27/2026
*
* Recognizes common webpage controls and displays contextual
* explanations based on the user's assistance settings.
* Provides automatic guidance, manual help, inactivity reminders,
* and an accessible settings panel directly on the webpage.
*/

(() => {
    "use strict";

    // Prevents duplicate controls when the script loads again
    if (document.getElementById("gcc-help-button")) {
        return;
    }

    // Stores the default assistance settings
    const defaultSettings = {
        enabled: true,
        mode: "minimal",
        idleSeconds: 30,
        progress: {},
        snoozeUntil: 0
    };

    let settings = {
        ...defaultSettings
    };

    // Tracks the current webpage control and tooltip
    let currentControl = null;
    let tooltip = null;
    let hoverTimer = null;
    let noticeTimer = null;

    // Tracks cursor movement and inactivity
    let cursorX = 40;
    let cursorY = 40;
    let lastActivity = Date.now();
    let reminderShown = false;

    // Tracks manual help selection
    let selectingControl = false;
    let highlightedControl = null;
    let previousOutline = "";
    let previousOutlineOffset = "";

    // Tracks the settings panel
    let settingsOpen = false;
    let previousFocus = null;

    const HOVER_DELAY = 700;
    const SCREEN_PADDING = 8;

    // Creates the floating controls container
    const controls = document.createElement("div");
    controls.id = "gcc-controls";

    // Creates the Settings button
    const settingsButton = document.createElement("button");
    settingsButton.id = "gcc-settings-button";
    settingsButton.type = "button";
    settingsButton.textContent = "⚙ Settings";
    settingsButton.setAttribute("aria-expanded", "false");
    settingsButton.setAttribute("aria-controls", "gcc-settings-panel");

    // Creates the Help button
    const helpButton = document.createElement("button");
    helpButton.id = "gcc-help-button";
    helpButton.type = "button";
    helpButton.textContent = "? Help";
    helpButton.setAttribute(
        "aria-label",
        "Select a website control for guidance"
    );

    controls.appendChild(settingsButton);
    controls.appendChild(helpButton);
    document.documentElement.appendChild(controls);

    // Creates the settings panel
    const settingsPanel = document.createElement("section");
    settingsPanel.id = "gcc-settings-panel";
    settingsPanel.hidden = true;
    settingsPanel.setAttribute("aria-label", "Guided Computer Confidence settings");

    // Adds the panel heading
    const panelHeader = document.createElement("div");
    panelHeader.className = "gcc-panel-header";

    const panelTitle = document.createElement("h2");
    panelTitle.textContent = "Guided Computer Confidence";

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "gcc-close-button";
    closeButton.textContent = "×";
    closeButton.setAttribute("aria-label", "Close settings");

    panelHeader.appendChild(panelTitle);
    panelHeader.appendChild(closeButton);
    settingsPanel.appendChild(panelHeader);

    // Creates the guidance toggle
    const enabledLabel = document.createElement("label");
    enabledLabel.className = "gcc-setting-row";

    const enabledText = document.createElement("span");
    enabledText.textContent = "Enable guidance";

    const enabledInput = document.createElement("input");
    enabledInput.type = "checkbox";
    enabledInput.id = "gcc-enabled";

    enabledLabel.appendChild(enabledText);
    enabledLabel.appendChild(enabledInput);
    settingsPanel.appendChild(enabledLabel);

    // Creates the assistance mode dropdown
    const modeLabel = document.createElement("label");
    modeLabel.className = "gcc-field-label";
    modeLabel.textContent = "Assistance mode";
    modeLabel.htmlFor = "gcc-mode";

    const modeSelect = document.createElement("select");
    modeSelect.id = "gcc-mode";

    const modes = [
        ["constant", "Constant - automatic hints"],
        ["minimal", "Minimal - reduce practiced skills"],
        ["off", "Off - manual help only"]
    ];

    for (const mode of modes) {
        const option = document.createElement("option");
        option.value = mode[0];
        option.textContent = mode[1];
        modeSelect.appendChild(option);
    }

    settingsPanel.appendChild(modeLabel);
    settingsPanel.appendChild(modeSelect);

    // Creates the inactivity reminder dropdown
    const idleLabel = document.createElement("label");
    idleLabel.className = "gcc-field-label";
    idleLabel.textContent = "Inactivity reminder";
    idleLabel.htmlFor = "gcc-idle";

    const idleSelect = document.createElement("select");
    idleSelect.id = "gcc-idle";

    const idleOptions = [
        [0, "Disabled"],
        [15, "15 seconds"],
        [30, "30 seconds"],
        [60, "60 seconds"]
    ];

    for (const optionData of idleOptions) {
        const option = document.createElement("option");
        option.value = optionData[0];
        option.textContent = optionData[1];
        idleSelect.appendChild(option);
    }

    settingsPanel.appendChild(idleLabel);
    settingsPanel.appendChild(idleSelect);

    // Creates the pause button
    const pauseButton = document.createElement("button");
    pauseButton.type = "button";
    pauseButton.className = "gcc-secondary-button";
    pauseButton.textContent = "Pause automatic hints for 5 minutes";

    settingsPanel.appendChild(pauseButton);

    // Creates the learning progress section
    const progressTitle = document.createElement("h3");
    progressTitle.textContent = "Learning progress";

    const progressContainer = document.createElement("div");
    progressContainer.id = "gcc-progress";

    settingsPanel.appendChild(progressTitle);
    settingsPanel.appendChild(progressContainer);

    // Creates the practice and reset buttons
    const practiceButton = document.createElement("button");
    practiceButton.type = "button";
    practiceButton.className = "gcc-primary-button";
    practiceButton.textContent = "Open practice lessons";

    const resetButton = document.createElement("button");
    resetButton.type = "button";
    resetButton.className = "gcc-secondary-button";
    resetButton.textContent = "Reset learning progress";

    settingsPanel.appendChild(practiceButton);
    settingsPanel.appendChild(resetButton);

    // Displays messages about saved settings
    const panelStatus = document.createElement("p");
    panelStatus.id = "gcc-panel-status";
    panelStatus.setAttribute("role", "status");

    settingsPanel.appendChild(panelStatus);
    document.documentElement.appendChild(settingsPanel);

    // Checks if an element belongs to the extension
    function isExtensionControl(element) {
        if (!(element instanceof Element)) {
            return false;
        }

        const extensionElement = element.closest(
            "#gcc-controls, #gcc-settings-panel, .gcc-tooltip"
        );

        return extensionElement !== null;
    }

    // Finds a recognized website control
    function findControl(element) {
        if (!(element instanceof Element)) {
            return null;
        }

        if (isExtensionControl(element)) {
            return null;
        }

        return GCC.recognize(element);
    }

    // Records activity without collecting typed information
    function recordActivity() {
        lastActivity = Date.now();
        reminderShown = false;

        helpButton.classList.remove("gcc-attention");
    }

    // Removes the current guidance message
    function removeTooltip() {
        clearTimeout(hoverTimer);
        clearTimeout(noticeTimer);

        hoverTimer = null;
        noticeTimer = null;

        if (tooltip !== null) {
            tooltip.remove();
            tooltip = null;
        }
    }

    // Positions guidance beside the cursor
    function positionTooltip() {
        if (tooltip === null) {
            return;
        }

        const rectangle = tooltip.getBoundingClientRect();

        let left = cursorX + 16;
        let top = cursorY + 20;

        // Moves the tooltip away from screen edges
        if (left + rectangle.width > window.innerWidth - SCREEN_PADDING) {
            left = cursorX - rectangle.width - 16;
        }

        if (top + rectangle.height > window.innerHeight - SCREEN_PADDING) {
            top = cursorY - rectangle.height - 16;
        }

        left = Math.max(
            SCREEN_PADDING,
            Math.min(left, window.innerWidth - rectangle.width - SCREEN_PADDING)
        );

        top = Math.max(
            SCREEN_PADDING,
            Math.min(top, window.innerHeight - rectangle.height - SCREEN_PADDING)
        );

        tooltip.style.left = left + "px";
        tooltip.style.top = top + "px";
    }

    // Displays a guidance message
    function displayMessage(titleText, descriptionText, duration = 0) {
        removeTooltip();

        tooltip = document.createElement("div");
        tooltip.className = "gcc-tooltip";
        tooltip.setAttribute("role", "status");

        const title = document.createElement("strong");
        title.className = "gcc-tooltip-title";
        title.textContent = titleText;

        const description = document.createElement("p");
        description.className = "gcc-tooltip-description";
        description.textContent = descriptionText;

        tooltip.appendChild(title);
        tooltip.appendChild(description);

        document.documentElement.appendChild(tooltip);
        positionTooltip();

        // Removes temporary messages after the selected delay
        if (duration > 0) {
            const displayedTooltip = tooltip;

            noticeTimer = setTimeout(() => {
                if (tooltip === displayedTooltip) {
                    removeTooltip();
                }
            }, duration);
        }
    }

    // Displays a short notice above the Help button
    function showNotice(message, duration = 5000) {
        displayMessage("Guided Computer Confidence", message, duration);

        tooltip.style.left = "auto";
        tooltip.style.top = "auto";
        tooltip.style.right = "18px";
        tooltip.style.bottom = "70px";
    }

    // Checks whether automatic explanations are allowed
    function canShowAutomaticGuidance(result) {
        if (!settings.enabled || selectingControl || settingsOpen) {
            return false;
        }

        if (GCCPause.isPaused(settings.snoozeUntil, Date.now())) {
            return false;
        }

        // Constant mode allows all recognized controls
        if (settings.mode === "constant") {
            return true;
        }

        // Off mode only allows manual assistance
        if (settings.mode === "off") {
            return false;
        }

        // Minimal mode checks progress for the current skill
        if (settings.mode === "minimal") {
            return GCC.shouldHint(
                "minimal",
                result.skill,
                settings.progress
            );
        }

        return false;
    }

    // Explains the selected website control
    function showGuidance(result, manual = false) {
        if (!settings.enabled) {
            return;
        }

        if (!result || !result.element.isConnected) {
            return;
        }

        if (!manual && !canShowAutomaticGuidance(result)) {
            return;
        }

        let depth = "context";

        if (manual) {
            depth = "explore";
        }

        const explanation = GCC.explain(result, depth);

        let duration = 0;

        if (manual) {
            duration = 6500;
        }

        displayMessage(
            explanation.title,
            explanation.description,
            duration
        );
    }

    // Removes the outline from a previously highlighted control
    function clearHighlight() {
        if (highlightedControl !== null) {
            highlightedControl.style.outline = previousOutline;
            highlightedControl.style.outlineOffset = previousOutlineOffset;
        }

        highlightedControl = null;
        previousOutline = "";
        previousOutlineOffset = "";
    }

    // Highlights a control during manual help selection
    function highlightControl(element) {
        if (highlightedControl === element) {
            return;
        }

        clearHighlight();

        if (element === null) {
            return;
        }

        highlightedControl = element;
        previousOutline = element.style.outline;
        previousOutlineOffset = element.style.outlineOffset;

        element.style.outline = "3px solid #7b9e91";
        element.style.outlineOffset = "3px";
    }

    // Stops manual help and restores the normal cursor
    function stopSelection() {
        selectingControl = false;

        clearHighlight();
        removeTooltip();

        helpButton.textContent = "? Help";
        document.documentElement.style.cursor = "";
    }

    // Starts manual help so the user can choose a control
    function startSelection() {
        if (!settings.enabled) {
            showNotice("Enable guidance in Settings first.");
            return false;
        }

        closeSettings();

        selectingControl = true;
        currentControl = null;

        clearHighlight();
        removeTooltip();

        helpButton.textContent = "Cancel Help";

        // Uses the question-mark cursor during selection
        document.documentElement.style.cursor = "help";

        showNotice(
            "Select a button, link, search field, or menu " +
            "to receive an explanation. Press Escape to cancel.",
            6000
        );

        return true;
    }

    // Updates the pause button using the same saved time as the toolbar popup
    function updatePauseButton() {
        const paused = GCCPause.isPaused(settings.snoozeUntil, Date.now());

        if (paused) {
            pauseButton.textContent = "Resume automatic hints";
        } else {
            pauseButton.textContent = "Pause automatic hints for 5 minutes";
        }
    }

    // Displays the current learning progress
    function showProgress() {
        progressContainer.replaceChildren();

        const skills = {
            search: "Search fields",
            navigation: "Navigation",
            accounts: "Accounts and forms"
        };

        // Displays the independent completion count for each skill
        for (const skill of Object.keys(skills)) {
            const result = settings.progress[skill] || {};
            const successes = result.successes || 0;

            let message = "Guidance available";

            if (result.reduced) {
                message = "Fewer automatic hints";
            }

            const line = document.createElement("p");
            line.className = "gcc-progress-line";

            line.textContent =
                skills[skill] + ": " +
                successes + " independent completions - " +
                message;

            progressContainer.appendChild(line);
        }
    }

    // Updates the controls when saved settings change
    function updateSettings() {
        enabledInput.checked = settings.enabled;
        modeSelect.value = settings.mode;
        idleSelect.value = String(settings.idleSeconds);

        showProgress();
        updatePauseButton();

        // Keeps Settings accessible even when guidance is disabled
        helpButton.hidden = !settings.enabled;

        if (!settings.enabled) {
            stopSelection();
        } else if (!selectingControl) {
            removeTooltip();
        }

        lastActivity = Date.now();
        reminderShown = false;
    }

    // Opens the settings panel without leaving the webpage
    function openSettings() {
        if (selectingControl) {
            stopSelection();
        }

        removeTooltip();

        previousFocus = document.activeElement;
        settingsOpen = true;

        settingsPanel.hidden = false;
        settingsButton.setAttribute("aria-expanded", "true");

        updateSettings();
        closeButton.focus();
    }

    // Closes the settings panel and restores keyboard focus
    function closeSettings() {
        if (!settingsOpen) {
            return;
        }

        settingsOpen = false;
        settingsPanel.hidden = true;

        settingsButton.setAttribute("aria-expanded", "false");

        if (previousFocus && previousFocus.isConnected) {
            previousFocus.focus();
        }

        previousFocus = null;
    }

    // Saves a setting to local extension storage
    async function saveSetting(name, value, message) {
        const updatedSetting = {};
        updatedSetting[name] = value;

        try {
            await chrome.storage.local.set(updatedSetting);
            panelStatus.textContent = message;
        } catch (error) {
            panelStatus.textContent = "Unable to save the setting.";
            console.error("[GCC] Storage error:", error);
        }
    }

    // Opens or closes Settings using the floating button
    settingsButton.addEventListener("click", () => {
        recordActivity();

        if (settingsOpen) {
            closeSettings();
        } else {
            openSettings();
        }
    });

    closeButton.addEventListener("click", closeSettings);

    // Starts or cancels manual help
    helpButton.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();

        recordActivity();

        if (selectingControl) {
            stopSelection();
        } else {
            startSelection();
        }
    });

    // Saves changes to the guidance toggle
    enabledInput.addEventListener("change", async () => {
        await saveSetting(
            "enabled",
            enabledInput.checked,
            enabledInput.checked
                ? "Guidance enabled."
                : "Guidance disabled."
        );
    });

    // Saves the selected assistance mode
    modeSelect.addEventListener("change", async () => {
        await saveSetting(
            "mode",
            modeSelect.value,
            "Assistance mode updated."
        );
    });

    // Saves the selected inactivity reminder
    idleSelect.addEventListener("change", async () => {
        const seconds = Number(idleSelect.value);

        await saveSetting(
            "idleSeconds",
            seconds,
            seconds === 0
                ? "Inactivity reminders disabled."
                : "Inactivity reminder updated."
        );
    });

    // Saves pause state so both settings panels use the same expiration time
    pauseButton.addEventListener("click", async () => {
        const paused = GCCPause.isPaused(settings.snoozeUntil, Date.now());
        let nextTime = 0;
        let message = "Automatic hints resumed.";

        if (!paused) {
            nextTime = GCCPause.pauseUntil(Date.now());
            message = "Automatic hints paused for five minutes. Manual Help is available.";
        }

        await saveSetting("snoozeUntil", nextTime, message);
        currentControl = null;
        removeTooltip();
    });

    // Opens practice lessons through the background script
    practiceButton.addEventListener("click", async () => {
        try {
            const response = await chrome.runtime.sendMessage({
                type: "GCC_OPEN_PRACTICE"
            });

            if (response && response.ok) {
                panelStatus.textContent = "Practice lessons opened.";
            } else {
                panelStatus.textContent =
                    "Unable to open practice lessons.";
            }
        } catch (error) {
            panelStatus.textContent =
                "Unable to open practice lessons.";
        }
    });

    // Resets locally stored practice progress
    resetButton.addEventListener("click", async () => {
        try {
            await chrome.storage.local.set({
                progress: {},
                results: []
            });

            panelStatus.textContent = "Learning progress reset.";
        } catch (error) {
            panelStatus.textContent =
                "Unable to reset learning progress.";
        }
    });

    // Tracks cursor movement and highlights selected controls
    document.addEventListener("mousemove", (event) => {
        cursorX = event.clientX;
        cursorY = event.clientY;

        recordActivity();

        if (selectingControl) {
            const result = findControl(event.target);

            if (result !== null) {
                highlightControl(result.element);
            } else {
                clearHighlight();
            }
        }
    }, { passive: true });

    // Displays automatic guidance after hovering over a control
    document.addEventListener("mouseover", (event) => {
        if (!settings.enabled || selectingControl || settingsOpen) {
            return;
        }

        const result = findControl(event.target);

        if (result === null) {
            currentControl = null;
            removeTooltip();
            return;
        }

        if (
            currentControl !== null &&
            currentControl.element === result.element
        ) {
            return;
        }

        currentControl = result;
        removeTooltip();

        cursorX = event.clientX;
        cursorY = event.clientY;

        // Waits before displaying an automatic explanation
        hoverTimer = setTimeout(() => {
            if (currentControl === null) {
                return;
            }

            if (currentControl.element !== result.element) {
                return;
            }

            const hoveredElement = document.elementFromPoint(
                cursorX,
                cursorY
            );

            if (
                hoveredElement !== null &&
                result.element.contains(hoveredElement)
            ) {
                showGuidance(result);
            }
        }, HOVER_DELAY);
    });

    // Removes guidance after leaving the current control
    document.addEventListener("mouseout", (event) => {
        if (selectingControl || currentControl === null) {
            return;
        }

        const nextElement = event.relatedTarget;
        const element = currentControl.element;

        if (
            nextElement instanceof Node &&
            element.contains(nextElement)
        ) {
            return;
        }

        if (element.contains(event.target)) {
            currentControl = null;
            removeTooltip();
        }
    });

    // Provides automatic guidance during keyboard navigation
    document.addEventListener("focusin", (event) => {
        if (!settings.enabled || selectingControl || settingsOpen) {
            return;
        }

        const result = findControl(event.target);

        if (result === null) {
            return;
        }

        currentControl = result;
        removeTooltip();

        hoverTimer = setTimeout(() => {
            if (document.activeElement === result.element) {
                showGuidance(result);
            }
        }, HOVER_DELAY);
    });

    // Explains a selected control without activating it
    document.addEventListener("click", (event) => {
        recordActivity();

        if (isExtensionControl(event.target)) {
            return;
        }

        if (selectingControl) {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();

            const result = findControl(event.target);

            stopSelection();

            if (result !== null) {
                currentControl = result;
                showGuidance(result, true);
            } else {
                showNotice(
                    "This control is not recognized yet."
                );
            }

            return;
        }

        currentControl = null;
        removeTooltip();
    }, true);

    // Prevents selected controls from receiving mouse clicks
    document.addEventListener("mousedown", (event) => {
        if (!selectingControl || isExtensionControl(event.target)) {
            return;
        }

        event.preventDefault();
        event.stopImmediatePropagation();
    }, true);

    // Cancels manual selection or closes Settings with Escape
    document.addEventListener("keydown", (event) => {
        recordActivity();

        if (event.key !== "Escape") {
            return;
        }

        if (selectingControl) {
            event.preventDefault();
            stopSelection();
        } else if (settingsOpen) {
            event.preventDefault();
            closeSettings();
        } else {
            removeTooltip();
        }
    }, true);

    // Removes automatic tooltips when scrolling
    document.addEventListener("scroll", () => {
        if (!selectingControl && !settingsOpen) {
            removeTooltip();
        }
    }, true);

    // Reminds users that Help is available after inactivity
    function checkInactivity() {
        if (!settings.enabled || settings.mode === "off") {
            return;
        }

        if (selectingControl || settingsOpen) {
            return;
        }

        if (settings.idleSeconds <= 0) {
            return;
        }

        if (GCCPause.isPaused(settings.snoozeUntil, Date.now()) || reminderShown) {
            return;
        }

        const inactiveTime = Date.now() - lastActivity;

        if (inactiveTime >= settings.idleSeconds * 1000) {
            reminderShown = true;

            helpButton.classList.add("gcc-attention");

            setTimeout(() => {
                helpButton.classList.remove("gcc-attention");
            }, 2500);

            if (tooltip === null) {
                showNotice(
                    "Need a hand? Select Help whenever " +
                    "you'd like an explanation.",
                    5000
                );
            }
        }
    }

    // Checks for inactivity and refreshes the pause button after expiration
    setInterval(() => {
        checkInactivity();
        updatePauseButton();
    }, 2000);

    // Responds to requests from the toolbar popup
    chrome.runtime.onMessage.addListener((message, sender, reply) => {
        if (!message || !message.type) {
            return;
        }

        if (message.type === "GCC_PING") {
            reply({
                ok: true,
                enabled: settings.enabled,
                mode: settings.mode
            });
        }

        if (message.type === "GCC_HELP") {
            const started = startSelection();

            reply({
                ok: started,
                message: started
                    ? "Select a webpage control for guidance."
                    : "Guidance is disabled."
            });
        }

        if (message.type === "GCC_SNOOZE") {
            // Saves the pause so it applies to every open webpage
            const nextTime = GCCPause.pauseUntil(Date.now());
            chrome.storage.local.set({ snoozeUntil: nextTime }).then(() => {
                currentControl = null;
                removeTooltip();
                reply({ ok: true, message: "Automatic hints paused for five minutes." });
            });
            return true;
        }
    });

    // Loads previously saved assistance settings
    chrome.storage.local.get(defaultSettings, (savedSettings) => {
        settings = {
            ...defaultSettings,
            ...savedSettings
        };

        updateSettings();
    });

    // Updates the webpage when settings change anywhere
    chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== "local") {
            return;
        }

        for (const key of Object.keys(defaultSettings)) {
            if (changes[key]) {
                settings[key] = changes[key].newValue;
            }
        }

        updateSettings();
    });

    console.info("[GCC] Guidance script loaded.");
})();