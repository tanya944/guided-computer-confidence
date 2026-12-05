
/*
* Tanya Salvatierra
* COMP 499 - Capstone Project
* Guided Computer Confidence
*
* Last Updated: 11/27/2026
*
* Tests basic webpage control recognition and checks the rules
* used to decide when automatic guidance should be reduced.
*/

const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

// Creates a small fake element for testing
class TestElement {
    constructor(tag, type, label) {
        this.tagName = tag.toUpperCase();
        this.type = type;
        this.label = label;
        this.disabled = false;
    }

    closest(selector) {
        if (selector === "nav, [role='navigation']") {
            return null;
        }

        return this;
    }

    getAttribute(name) {
        if (name === "type") {
            return this.type;
        }

        if (name === "aria-label") {
            return this.label;
        }

        return null;
    }

    hasAttribute(name) {
        return false;
    }
}

// Loads the guidance functions into a test environment
const filename = path.join(__dirname, "..", "js", "guidance.js");
const source = fs.readFileSync(filename, "utf8");

const context = {
    Element: TestElement
};

vm.createContext(context);
vm.runInContext(source + "\nthis.guidance = GCC;", context);

const guidance = context.guidance;

// Checks search-field recognition
const search = new TestElement("input", "search", "Search courses");
const searchResult = guidance.recognize(search);

assert.equal(searchResult.kind, "search");
assert.equal(searchResult.skill, "search");

// Checks that sign-in links use account guidance
const signIn = new TestElement("a", "", "Sign in");
const signInResult = guidance.recognize(signIn);

assert.equal(signInResult.skill, "accounts");
assert.equal(guidance.explain(signInResult).title, "Sign in");

// Checks the three assistance modes
assert.equal(guidance.shouldHint("constant", "search", {}), true);
assert.equal(guidance.shouldHint("off", "search", {}), false);
assert.equal(guidance.shouldHint("minimal", "search", {}), true);

// Checks if guidance decreases after independent practice
const progress = {
    search: {
        successes: 2,
        reduced: true
    }
};

assert.equal(
    guidance.shouldHint("minimal", "search", progress),
    false
);

// Confirms that practicing search does not remove hints for other skills
assert.equal(guidance.shouldHint("minimal", "navigation", progress), true);
assert.equal(guidance.shouldHint("constant", "search", progress), true);
assert.equal(guidance.shouldHint("off", "navigation", progress), false);

console.log("Guidance recognition and mode tests passed.");