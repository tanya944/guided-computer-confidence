
/*
* Tanya Salvatierra
* COMP 499 - Capstone Project
* Guided Computer Confidence
*
* Last Updated: 11/27/2026
*
* Loads and saves the user's assistance settings,
* displays learning progress, opens practice lessons,
* and sends help requests to the current webpage.
*/

// Stores the default assistance settings
const defaultSettings = {
    enabled: true,
    mode: "minimal",
    idleSeconds: 30,
    progress: {},
    snoozeUntil: 0
};

// Updates the pause button when another page changes the saved time
function updatePauseButton(until) {
    const button = document.getElementById("snooze");
    const paused = GCCPause.isPaused(until, Date.now());

    if (paused) {
        button.textContent = "Resume automatic hints";
    } else {
        button.textContent = "Pause automatic hints for 5 minutes";
    }
}

// Finds an element using its ID
function getElement(id) {
    return document.getElementById(id);
}

// Displays a status message in the popup
function showStatus(message) {
    getElement("status").textContent = message;
}

// Displays the user's learning progress
function showProgress(progress) {
    const progressContainer = getElement("progress");

    progressContainer.replaceChildren();

    const skills = {
        search: "Search fields",
        navigation: "Navigation",
        accounts: "Accounts and forms"
    };

    // Displays the results for each skill
    for (const skill of Object.keys(skills)) {
        const result = progress[skill] || {};
        const successes = result.successes || 0;

        let message = "Guidance available";

        if (result.reduced) {
            message = "Fewer automatic hints";
        }

        const line = document.createElement("p");
        line.className = "progress-line";

        line.textContent =
            skills[skill] + ": " +
            successes + " independent completions - " +
            message;

        progressContainer.appendChild(line);
    }
}

// Finds the currently active browser tab
async function getActiveTab() {
    const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true
    });

    if (tabs.length === 0) {
        return null;
    }

    return tabs[0];
}

// Checks whether guidance is running on the current webpage
async function checkGuidance() {
    const tab = await getActiveTab();

    if (tab === null || !tab.id) {
        showStatus("No active webpage found.");
        return;
    }

    try {
        const response = await chrome.tabs.sendMessage(
            tab.id,
            { type: "GCC_PING" }
        );

        if (response && response.ok) {
            let modeName = response.mode;

            if (modeName === "constant") {
                modeName = "Constant";
            } else if (modeName === "minimal") {
                modeName = "Minimal";
            } else if (modeName === "off") {
                modeName = "Off";
            }

            if (response.enabled) {
                showStatus(
                    "Guidance is running. Current mode: " +
                    modeName + "."
                );
            } else {
                showStatus("Guidance is currently disabled.");
            }
        } else {
            showStatus("The webpage did not respond.");
        }
    } catch (error) {
        showStatus(
            "Guidance is unavailable on this page. " +
            "Try refreshing a normal website."
        );
    }
}

// Sends a help request to the current webpage
async function sendRequest(type) {
    const tab = await getActiveTab();

    if (tab === null || !tab.id) {
        showStatus("No active webpage found.");
        return;
    }

    try {
        const response = await chrome.tabs.sendMessage(
            tab.id,
            { type: type }
        );

        if (response && response.ok) {
            if (response.message) {
                showStatus(response.message);
            } else {
                showStatus("Request completed.");
            }
        } else {
            if (response && response.message) {
                showStatus(response.message);
            } else {
                showStatus("Unable to complete the request.");
            }
        }
    } catch (error) {
        showStatus(
            "Unable to contact the webpage. " +
            "Refresh the page and try again."
        );
    }
}

// Saves a setting and confirms the change
async function saveSetting(settingName, settingValue, message) {
    const updatedSettings = {};

    updatedSettings[settingName] = settingValue;

    try {
        // Saves the new value in local extension storage
        await chrome.storage.local.set(updatedSettings);

        showStatus(message);
    } catch (error) {
        showStatus("Unable to save the setting.");
        console.error("[GCC] Storage error:", error);
    }
}

// Loads the user's saved settings when the popup opens
async function loadSettings() {
    try {
        const settings = await chrome.storage.local.get(
            defaultSettings
        );

        // Restores the guidance toggle and dropdown selections
        getElement("enabled").checked = settings.enabled;
        getElement("mode").value = settings.mode;
        getElement("idle").value = String(settings.idleSeconds);

        // Displays previously saved practice progress
        showProgress(settings.progress || {});
        updatePauseButton(settings.snoozeUntil);

        await checkGuidance();
    } catch (error) {
        showStatus("Unable to load saved settings.");
        console.error("[GCC] Settings error:", error);
    }
}

// Saves changes to the guidance toggle
getElement("enabled").addEventListener("change", async () => {
    const enabled = getElement("enabled").checked;

    if (enabled) {
        await saveSetting(
            "enabled",
            true,
            "Guidance enabled."
        );
    } else {
        await saveSetting(
            "enabled",
            false,
            "Guidance disabled."
        );
    }
});

// Saves the user's selected assistance mode
getElement("mode").addEventListener("change", async () => {
    const selectedMode = getElement("mode").value;

    let message = "";

    // Explains what the selected mode will do
    if (selectedMode === "constant") {
        message = "Constant mode: automatic hints appear when hovering over supported controls.";
    } else if (selectedMode === "minimal") {
        message = "Minimal mode: automatic hints decrease for independently practiced skills.";
    } else if (selectedMode === "off") {
        message = "Off mode: automatic hints disabled. Manual Help is still available.";
    }

    await saveSetting(
        "mode",
        selectedMode,
        message
    );
});

// Saves the inactivity reminder interval
getElement("idle").addEventListener("change", async () => {
    const seconds = Number(getElement("idle").value);

    if (seconds === 0) {
        await saveSetting(
            "idleSeconds",
            seconds,
            "Inactivity reminders disabled."
        );
    } else {
        await saveSetting(
            "idleSeconds",
            seconds,
            "Inactivity reminder set to " + seconds + " seconds."
        );
    }
});

// Starts manual help on the current webpage
getElement("request").addEventListener("click", async () => {
    await sendRequest("GCC_HELP");
});

// Saves pause or resume in local storage for all open webpages
getElement("snooze").addEventListener("click", async () => {
    const saved = await chrome.storage.local.get({ snoozeUntil: 0 });
    const paused = GCCPause.isPaused(saved.snoozeUntil, Date.now());
    let nextTime = 0;
    let message = "Automatic hints resumed.";

    if (!paused) {
        nextTime = GCCPause.pauseUntil(Date.now());
        message = "Automatic hints paused for five minutes. Manual Help remains available.";
    }

    await saveSetting("snoozeUntil", nextTime, message);
    updatePauseButton(nextTime);
});

// Opens the practice lessons in a new browser tab
getElement("practice").addEventListener("click", async () => {
    const practiceURL = chrome.runtime.getURL("practice.html");

    try {
        await chrome.tabs.create({
            url: practiceURL
        });
    } catch (error) {
        showStatus("Unable to open practice lessons.");
    }
});

// Clears locally stored learning progress
getElement("reset").addEventListener("click", async () => {
    try {
        await chrome.storage.local.set({
            progress: {},
            results: []
        });

        showProgress({});
        showStatus("Learning progress has been reset.");
    } catch (error) {
        showStatus("Unable to reset learning progress.");
    }
});

// Updates the popup when practice progress changes
chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") {
        return;
    }

    if (changes.snoozeUntil) {
        updatePauseButton(changes.snoozeUntil.newValue);
    }

    if (changes.progress) {
        const progress = changes.progress.newValue || {};
        showProgress(progress);
    }
});

// Refreshes the label when the saved pause expires while the popup is open
setInterval(async () => {
    const saved = await chrome.storage.local.get({ snoozeUntil: 0 });
    updatePauseButton(saved.snoozeUntil);
}, 2000);

// Loads settings when the popup opens
loadSettings();