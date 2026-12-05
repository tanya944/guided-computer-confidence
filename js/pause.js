
/*
* Tanya Salvatierra
* COMP 499 - Capstone Project
* Guided Computer Confidence
*
* Last Updated: 11/27/2026
*
* Calculates when automatic guidance should pause
* or resume without disabling help requested by the user.
*/

// Stores the functions used for pausing automatic guidance
const GCCPause = {

    // Calculates the time five minutes from now
    pauseUntil(currentTime) {
        const fiveMinutes = 5 * 60 * 1000;

        return currentTime + fiveMinutes;
    },

    // Checks whether the pause period is still active
    isPaused(until, currentTime) {
        if (typeof until !== "number") {
            return false;
        }

        if (currentTime < until) {
            return true;
        }

        return false;
    },

    // Allows manual help even when automatic hints are paused
    allowsGuidance(until, currentTime, manual) {
        if (manual) {
            return true;
        }

        if (this.isPaused(until, currentTime)) {
            return false;
        }

        return true;
    }
};

// Allows Node.js to use these functions during testing
if (typeof module !== "undefined" && module.exports) {
    module.exports = GCCPause;
}