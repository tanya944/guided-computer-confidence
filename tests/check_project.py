
"""
* Tanya Salvatierra
* COMP 499 - Capstone Project
* Guided Computer Confidence
*
* Last Updated: 11/27/2026
*
* Checks that the required extension files exist
* and that the manifest references the correct files
* after organizing the JavaScript and CSS folders.
"""

import json
from pathlib import Path

# Finds the main project folder
project_folder = Path(__file__).resolve().parents[1]
manifest_path = project_folder / "manifest.json"

# Reads the extension configuration
with open(manifest_path, "r", encoding="utf-8") as file:
    manifest = json.load(file)

# Checks the manifest version
assert manifest["manifest_version"] == 3

# Checks the required project files
required_files = [
    "manifest.json",
    "README.md",
    "popup.html",
    "practice.html",
    "js/background.js",
    "js/guidance.js",
    "js/content.js",
    "js/popup.js",
    "js/practice.js",
    "css/content.css",
    "css/popup.css",
    "css/practice.css"
]

for filename in required_files:
    path = project_folder / filename

    if not path.is_file():
        raise FileNotFoundError("Missing file: " + filename)

# Checks the content scripts listed in the manifest
for script in manifest["content_scripts"]:
    referenced_files = script.get("js", []) + script.get("css", [])

    for filename in referenced_files:
        path = project_folder / filename

        if not path.is_file():
            raise FileNotFoundError("Missing manifest reference: " + filename)

# Checks the background service worker
background_file = manifest["background"]["service_worker"]
background_path = project_folder / background_file

if not background_path.is_file():
    raise FileNotFoundError("Missing background script: " + background_file)

# Checks the extension popup
popup_file = manifest["action"]["default_popup"]
popup_path = project_folder / popup_file

if not popup_path.is_file():
    raise FileNotFoundError("Missing popup file: " + popup_file)

print("Structure and manifest checks passed.")