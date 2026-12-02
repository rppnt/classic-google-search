# Classic Google Search

A lightweight Chrome extension that removes the new **Gemini / AI Mode sidebar** from Google Search (projects, history, notebooks, "New thread") and brings back the **classic header**, with the Google logo sitting next to the search box.

## What it does

- **Hides the AI Mode / Gemini sidebar** on the left side of Google Search.
- **Removes the logo Google leaves in the top-left corner**: the small "G" or the "Google" wordmark.
- **Restores the Google logo next to the search box.** It uses Google's own logo, including the daily doodle. If Google doesn't render one, it adds the standard logo in the same place.
- **Removes the second logo Google sometimes puts inside the search box.**
- **Fixes the grey line under the tabs** (All, Images, Videos…) so it runs edge to edge again.
- **No flicker.** It runs from the very first moment the page loads and keeps the page hidden for a few milliseconds until the header is fixed, with a 1.5 s safety limit.

## Installation

The extension is not on the Chrome Web Store, so you load it manually:

1. Download this repository (**Code → Download ZIP**) and unzip it, or clone it:
   ```bash
   git clone https://github.com/rppnt/classic-google-search.git
   ```
2. Open `chrome://extensions` (or `edge://extensions`, `brave://extensions`).
3. Turn on **Developer mode** (top-right corner).
4. Click **Load unpacked** and select the extension folder.
5. Reload any open Google tab.

To update, pull or download the latest version and click the **↻ reload** button on the extension card.

## Supported sites

Google Search on **all 187 Google Search domains** (`www.google.com`, `www.google.es`, `www.google.co.uk`, `www.google.com.mx`…), taken from Google's official list at [google.com/supported_domains](https://www.google.com/supported_domains).

It only runs on the homepage (`/`), search results (`/search`) and `/webhp`. It needs no extra permissions.

## How it works

Google uses obfuscated class names that change often, so the extension doesn't rely on them alone. It combines:

- **Known selectors.** These are the sidebar's current class names and `jsname`.
- **Accessible labels.** The sidebar's buttons are recognized by labels such as "Open sidebar", "AI Mode history" and "New thread", in English and Spanish.
- **Layout heuristics.** Fixed panels stuck to the left edge that link to AI Mode are treated as the sidebar.

A `MutationObserver` started at `document_start` fixes each part of the page in the same frame it appears, before the browser paints it.

## Files

| File | Purpose |
| --- | --- |
| `manifest.json` | Manifest V3 configuration |
| `styles.css` | Rules applied before the page renders (sidebar, corner logo, in-box logo) |
| `content.js` | Detection logic, logo restoration, header line fix |
| `icons/` | Extension icons |

## Limitations

- Chrome's **New Tab page** sidebar can't be changed by extensions, because Chrome doesn't allow it.
- Google changes its layout often. If something breaks after a Google update, please open an issue with a screenshot.

## Permissions

The extension needs **no special permissions**. It only injects a content script and a stylesheet into Google Search pages. It doesn't collect, store or send any data.

## License

[MIT](LICENSE) © 2026 rppnt
