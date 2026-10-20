
/*
Project: Guided Computer Confidence
Course: COMP 499 - Capstone Project

Purpose:
Controls the extension popup settings.
Saves and restores the user's guidance preference.

Author: Tanya Salvatierra
Date Created: 10/19/2026
Last Updated: 10/20/2026
*/

// Waits until the popup has loaded
document.addEventListener("DOMContentLoaded", () => {

    // Finds the guidance checkbox
    const guidanceToggle = document.getElementById("guidance-toggle");

    // Stops if the checkbox is missing
    if (!guidanceToggle) {
        console.error("Guidance toggle not found.");
        return;
    }

    // Loads the user's saved guidance preference
    chrome.storage.local.get({ guidanceEnabled: true }, (result) => {
        guidanceToggle.checked = result.guidanceEnabled;
    });

    // Saves the preference when the checkbox changes
    guidanceToggle.addEventListener("change", () => {
        const guidanceEnabled = guidanceToggle.checked;

        chrome.storage.local.set({ guidanceEnabled }, () => {
            if (chrome.runtime.lastError) {
                console.error(
                    "Unable to save guidance preference:",
                    chrome.runtime.lastError.message
                );
            }
        });
    });
});
