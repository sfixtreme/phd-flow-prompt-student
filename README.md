# PHD Flow Prompt Studio — Student Edition

A mobile-first prompt transformer for AI video training. Students enter a plain-language idea and Gemini returns Natural Language, Structured Prompt, and JSON Prompt versions.

## Files in this package

- `index.html` — student-facing web app
- `Code.gs` — Google Apps Script backend (Gemini API key stays server-side)
- `manifest.json` — PWA metadata
- `service-worker.js` — basic offline shell caching
- `README.md` — setup guide

## A. Configure Gemini backend

1. Open [Google AI Studio](https://aistudio.google.com/app/apikey) and create a Gemini API key.
2. Open [Google Apps Script](https://script.google.com/) and create a new project.
3. Paste the contents of `Code.gs` into the Apps Script editor.
4. Open **Project Settings → Script Properties** and add:
   - Property: `GEMINI_API_KEY`
   - Value: your Gemini API key
5. Select **Deploy → New deployment → Web app**.
6. Set **Execute as: Me**.
7. Set **Who has access: Anyone** (required for student browsers to call the endpoint).
8. Deploy and copy the Web App URL ending in `/exec`.

Do not put the Gemini API key in `index.html`.

## B. Connect the student app

1. Open the published GitHub Pages website.
2. Expand **Sambungan Gemini (tetapan trainer)**.
3. Paste the Apps Script Web App URL and save.
4. Enter a sample idea and press **Transform My Prompt**.

The endpoint URL is stored in that browser's local storage. Configure it on each device/browser if students use separate devices.

## C. Publish with GitHub Pages

1. Upload all files in this package to the root of `sfixtreme/phd-flow-prompt-student`.
2. In repository **Settings → Pages**, choose **Deploy from a branch**.
3. Select branch `main` and folder `/ (root)`, then Save.
4. Wait for GitHub Pages to publish.

Expected website URL:
https://sfixtreme.github.io/phd-flow-prompt-student/

## D. Important notes

- The frontend does not contain the Gemini API key.
- Apps Script is a simple training backend, not a production authentication or rate-limiting system. Anyone who obtains the public endpoint URL may be able to call it. Monitor usage and rotate the key if exposed.
- Gemini model availability and free-tier quotas can change. The model is configured at the top of `Code.gs` as `gemini-2.5-flash`.
- JSON is a structured data representation; video generators may treat pasted JSON as ordinary prompt text rather than special parameters.
- If the browser reports a CORS/network error when calling Apps Script, use the Apps Script URL from the latest deployment and verify that access is set to Anyone. Some browser/network environments may restrict cross-origin requests.
