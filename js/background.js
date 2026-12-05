/*
* Tanya Salvatierra
* COMP 499 - Capstone Project
* Guided Computer Confidence
*
* Last Updated: 11/27/2026
*
* Listens for the browser's help shortcut and sends a request
* to display guidance on the active webpage.
*/

// Listens for the browser's help shortcut
chrome.commands.onCommand.addListener(async (command) => {
    if (command !== "request-guidance") {
        return;
    }

    // Finds the active browser tab
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const tab = tabs[0];

    if (!tab || !tab.id) {
        return;
    }

    // Sends the request if guidance is available on the page
    try {
        await chrome.tabs.sendMessage(tab.id, { type: "GCC_HELP" });
    } catch (error) {
        console.info("Guidance is not available on this page.");
    }
});

// Opens the practice page when requested from webpage Settings
chrome.runtime.onMessage.addListener((message, sender, reply) => {
    if (!message || message.type !== "GCC_OPEN_PRACTICE") {
        return;
    }

    // Opens the practice page in a new browser tab
    const practiceURL = chrome.runtime.getURL("practice.html");

    chrome.tabs.create({
        url: practiceURL
    }).then(() => {
        reply({
            ok: true
        });
    }).catch((error) => {
        console.error("[GCC] Unable to open practice:", error);

        reply({
            ok: false
        });
    });

    // Keeps the response available while the new tab opens
    return true;
});