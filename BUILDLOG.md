# Build log

## 2026-12-04 — Step 1: reaction diary v1
- Added `index.html`, `style.css`, `app.js` — single static page, no frameworks, no build step.
- Data stored in `localStorage` (key `supplementy.reactions.v1`); asks the browser for persistent storage; warns if storage is blocked (private mode).
- Fields: date/time, trigger type (Chemical/Food/Dust/Other/Unknown), trigger detail, symptoms, severity, treatment used, recovery time, notes.
- Summary: reactions in last 30 days and this year, steroid courses, EpiPen uses, most common trigger.
- Export: JSON backup + restore (merges, skips duplicates); CSV for doctors (opens in Excel).
- Safety banner: EpiPen first, then call 112.
- Tested in headless Chromium at Pixel 7 size, light and dark mode: save, reload persistence, no console errors.
- Run locally: `python3 -m http.server` in the project folder, then open http://localhost:8000.

## 2026-12-04 — Step 1b: voice entry
- "🎤 Speak the entry" button in the form (browsers with the Web Speech API, e.g. Chrome on Android). Language `en-IE`, live transcript shown.
- Spoken text is parsed into ticks: trigger type, symptoms, severity, treatment, recovery time; full transcript saved in Notes. User checks ticks before saving.
- Handles simple negation ("no throat swelling", "did not use the inhaler").
- Unsupported browsers see a hint to use the keyboard's 🎤 key instead.
- Privacy: speech-to-text runs through the browser's speech service (Google on Android); only the text is stored, on the phone.
- Tested parser with 3 sample sentences and the full flow with a simulated microphone; no console errors.

## 2026-12-04 — Step 2: live on GitHub Pages
- Rebuilt git history to remove the personal shopping list before going public (force-push, user approved). List kept off-repo.
- Repo made public; Pages serves the branch root at https://visible-1.github.io/Supplementy/ (checked: HTTP 200).
- Rule from now on: no personal health data, doses or notes in the repo — personal data lives only in the phone's browser.
