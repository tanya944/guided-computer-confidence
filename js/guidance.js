/*
* Tanya Salvatierra
* COMP 499 - Capstone Project
* Guided Computer Confidence
*
* Last Updated: 11/27/2026
*
* Identifies common webpage controls and selects explanations
* based on their labels, attributes, and likely purpose.
*/

// Shares guidance functions with the website script
const GCC = (() => {
    const selector =
        "button, a[href], input, textarea, select, summary, " +
        "[role='button'], [role='link'], [role='searchbox'], " +
        "[role='checkbox'], [role='radio'], [role='menuitem'], [aria-expanded]";

    // Finds and identifies a supported website control
    function recognize(target) {
        if (!(target instanceof Element)) {
            return null;
        }

        const element = target.closest(selector);

        if (!element) {
            return null;
        }

        if (element.disabled || element.getAttribute("aria-disabled") === "true") {
            return null;
        }

        const tag = element.tagName.toLowerCase();
        const type = (element.getAttribute("type") || "").toLowerCase();
        const role = (element.getAttribute("role") || "").toLowerCase();

        // Checks labels without reading anything the user typed
        const possibleLabels = [
            element.getAttribute("aria-label"),
            element.getAttribute("title"),
            element.labels && element.labels[0] ? element.labels[0].textContent : null,
            tag === "input" ? element.getAttribute("placeholder") : null,
            tag === "input" ? null : (element.innerText || element.textContent)
        ];

        let label = "";

        for (const value of possibleLabels) {
            if (value && value.trim()) {
                label = value.trim().slice(0, 90).toLowerCase();
                break;
            }
        }

        let kind = "button";
        let skill = "navigation";

        // Identifies the control using its HTML and accessibility attributes
        if (tag === "select" || role === "menuitem" ||
            element.hasAttribute("aria-expanded") || tag === "summary") {
            kind = "menu";
        } else if (type === "search" || role === "searchbox") {
            kind = "search";
        } else if (type === "password") {
            kind = "password";
        } else if (type === "checkbox" || role === "checkbox") {
            kind = "checkbox";
        } else if (type === "radio" || role === "radio") {
            kind = "radio";
        } else if (tag === "textarea" ||
            (tag === "input" && ["text", "email", "tel", "url", ""].includes(type))) {
            kind = "input";
        } else if (tag === "a" || role === "link") {
            kind = "link";
        }

        // Groups controls into the three practice skills
        if (kind === "search" || kind === "input") {
            skill = "search";
        }

        if (kind === "password" ||
            /sign in|log in|login|account|register|password|submit|continue/.test(label)) {
            skill = "accounts";
        }

        if (kind === "checkbox" || kind === "radio") {
            skill = "accounts";
        }

        return { element: element, kind: kind, skill: skill, label: label };
    }

    // Chooses a basic, contextual, or exploratory explanation
    function explain(result, depth = "context") {
        const titles = {
            link: "Link", button: "Button", menu: "Menu", search: "Search field",
            input: "Text field", password: "Password field", checkbox: "Checkbox",
            radio: "Single choice"
        };

        const basicMessages = {
            link: "This may open another page or section.",
            button: "This control may perform an action.",
            menu: "This control may reveal more choices.",
            search: "Enter keywords to find information.",
            input: "Check the label to see what information belongs here.",
            password: "This field is for a password. Check that you trust the website.",
            checkbox: "This can turn an option on or off.",
            radio: "This selects one option from a group."
        };

        let title = titles[result.kind] || "Website control";
        let basic = basicMessages[result.kind] || "This is an interactive control.";
        let context = basic;
        let explore = "What are you trying to accomplish, and does this control seem related?";
        const label = result.label;

        // Uses the control label to provide more useful guidance
        if (/sign in|log in|login/.test(label)) {
            title = "Sign in";
            context = "This may lead to an existing account. Check the website address before entering credentials.";
            explore = "Are you trying to access an existing account or create a new one?";
        } else if (/sign up|register|create account/.test(label)) {
            title = "Create account";
            context = "This may start registration rather than sign you into an existing account.";
        } else if (/forgot|reset password/.test(label)) {
            title = "Password help";
            context = "This may help recover access if you cannot remember your password.";
        } else if (/search/.test(label) || result.kind === "search") {
            title = "Search";
            context = "This may search within this website, rather than the whole web.";
            explore = "Do you need information on this website or a different website?";
        } else if (/menu|more|navigation/.test(label) || result.kind === "menu") {
            title = "Navigation choices";
            context = "This may reveal additional sections or actions that are not visible yet.";
            explore = "Could the section you need be inside this menu?";
        } else if (/download|save/.test(label)) {
            title = "Save or download";
            context = "This may save a file or copy of the content. Check what is being saved.";
        } else if (/upload|choose file|attach/.test(label)) {
            title = "Choose a file";
            context = "This may let you select a file from your device to share with the website.";
        } else if (/next|continue/.test(label)) {
            title = "Continue";
            context = "This may advance to another step. Review your entries first.";
        } else if (/back|previous/.test(label)) {
            title = "Go back";
            context = "This may return to an earlier step or section.";
        } else if (/share/.test(label)) {
            title = "Share";
            context = "This may offer ways to send a link or content to someone else.";
        } else if (/filter|sort/.test(label)) {
            title = "Refine results";
            context = "This may change which results appear or how they are ordered.";
        } else if (result.kind === "link" &&
            result.element.closest("nav, [role='navigation']")) {
            title = "Navigation link";
            context = "This is part of the website navigation. Its wording may tell you which section it opens.";
        }

        let description = context;

        if (depth === "basic") {
            description = basic;
        } else if (depth === "explore") {
            description = explore;
        }

        return { title: title, description: description };
    }

    // Decides whether automatic guidance should appear
    function shouldHint(mode, skill, progress) {
        if (mode === "off") {
            return false;
        }

        if (mode === "constant") {
            return true;
        }

        const skillProgress = progress && progress[skill];

        if (skillProgress && skillProgress.reduced) {
            return false;
        }

        return true;
    }

    return { recognize: recognize, explain: explain, shouldHint: shouldHint };
})();