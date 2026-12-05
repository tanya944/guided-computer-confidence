/*
* Tanya Salvatierra
* COMP 499 - Capstone Project
* Guided Computer Confidence
*
* Last Updated: 11/27/2026
*
* Tests the shared five-minute pause calculations and confirms
* that manually requested guidance remains available.
*/

const assert = require("node:assert/strict");
const pause = require("../js/pause.js");

// Uses a fixed time so tests do not wait five minutes
const startTime = 1000000;
const until = pause.pauseUntil(startTime);

// Checks the saved pause duration
assert.equal(until, startTime + 300000);

// Automatic guidance stays paused until the expiration time
assert.equal(pause.isPaused(until, startTime), true);
assert.equal(pause.isPaused(until, until - 1), true);
assert.equal(pause.isPaused(until, until), false);
assert.equal(pause.isPaused(until, until + 1), false);

// Manual Help is still available while automatic hints are paused
assert.equal(pause.allowsGuidance(until, startTime, false), false);
assert.equal(pause.allowsGuidance(until, startTime, true), true);

// Clearing the saved time immediately resumes automatic hints
assert.equal(pause.isPaused(0, startTime), false);
assert.equal(pause.allowsGuidance(0, startTime, false), true);

console.log("Shared pause tests passed.");