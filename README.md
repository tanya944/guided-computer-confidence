# Guided Computer Confidence

Guided Computer Confidence is a browser extension designed to help adults with limited digital literacy become more comfortable navigating unfamiliar websites without relying on memorized steps.

## Project Overview

Many people learn to complete everyday tasks online by repeating the same steps until they become familiar with them. However, when a website changes or something looks different, they may struggle to figure out what to do next.

Guided Computer Confidence aims to help users understand common website elements and become more confident navigating unfamiliar pages. The extension provides short explanations, optional assistance, and practice exercises to help users develop skills they can apply across different websites.

Rather than telling users exactly what to click, the goal is to help them understand their options and gradually become less dependent on assistance.

## Project Objectives

- Help users recognize and understand common website elements.
- Provide explanations based on what users are interacting with.
- Encourage users to explore unfamiliar websites independently.
- Reduce assistance as users become more familiar with certain interactions.
- Help users apply what they've learned to different websites.

## Core Features

- **Contextual Guidance:** Recognizes common website elements such as buttons, links, search fields, menus, and forms.
- **Hover Explanations:** Provides short explanations based on the purpose of an element when users hover over it.
- **Floating Help Button:** Allows users to request assistance whenever they need it.
- **Three Assistance Modes:** Allows users to choose between Constant, Minimal, and Off.
- **Inactivity Reminders:** Gently reminds users that help is available after a period without interaction.
- **Practice Exercises:** Provides tasks involving searching, navigating menus, and accessing accounts using different website layouts.
- **Adaptive Assistance:** Reduces automatic hints for specific skills after users successfully complete practice tasks independently.
- **Local Storage:** Saves assistance settings and practice progress without collecting passwords or browsing history.

## Technology Stack

- HTML
- CSS
- JavaScript
- Chrome/Edge Manifest V3
- Browser Extension APIs
- Python (basic project testing)

## Installation

1. Download or clone the repository.
2. Open Microsoft Edge or Google Chrome.
3. Navigate to `edge://extensions` or `chrome://extensions`.
4. Enable Developer mode.
5. Select **Load unpacked** and choose the folder containing `manifest.json`.
6. Open a website and refresh the page to begin using the extension.

## How to Use

1. Click the Extensions icon (puzzle piece) in the Chrome or Edge toolbar.
2. Select **Guided Computer Confidence** to open the extension settings.
3. Choose an assistance mode and adjust the inactivity reminder if needed.
4. Browse websites normally. Depending on the selected mode, explanations will appear when hovering over supported elements.
5. Click the floating **? Help** button to select a webpage element for an explanation.
6. To practice navigating different layouts, open the extension settings and select **Open practice lessons**.

The extension's settings and practice lessons are accessed through the browser toolbar, while the floating Help button provides assistance directly on webpages.

## Assistance Modes

- **Constant:** Automatically displays explanations when users hover over supported website elements.
- **Minimal:** Provides automatic explanations but gradually reduces them for skills users have successfully practiced independently.
- **Off:** Disables automatic explanations while keeping manual assistance available.

## Testing

The project includes basic tests for checking the extension's files and guidance functionality.

To run the tests:

```bash
node tests/test_guidance.js
python tests/check_project.py
```

The extension can also be tested directly through Chrome or Edge Developer Mode.

Testing includes checking hover explanations, assistance settings, practice exercises, saved progress, and whether automatic guidance decreases after successful practice.

## Development Status

**Current Phase:** Prototype Testing and Refinement

### Completed

- Initial browser extension structure
- Extension popup and user settings
- Light and dark mode support
- Recognition of common website elements
- Contextual hover explanations
- Floating Help button and inactivity reminders
- Three assistance modes
- Practice exercises with different website layouts
- Basic progress tracking and adaptive assistance

### In Progress

- Testing functionality across different websites
- Improving the accuracy of contextual explanations
- Refining practice exercises and guidance behavior

### Planned

- Accessibility and usability improvements
- User testing and feedback
- Further refinement based on testing results

## Project Goal

To help users move beyond memorizing specific steps and develop the confidence and understanding needed to navigate unfamiliar websites independently.