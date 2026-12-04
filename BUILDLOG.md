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

## 2026-12-04 — Step 2b: share, backup reminder, spreadsheet import
- **Share backup / Share spreadsheet**: uses the phone's share sheet (Web Share API) to send to Drive, Gmail, WhatsApp. Backup is shared as `.txt` because Chrome on Android refuses to share `.json`. Falls back to download where sharing isn't supported.
- **Backup reminder**: banner when there are entries and no backup in 14+ days; "Last backup" shown in the backup card. Timestamp kept in `localStorage` (`supplementy.lastBackup`).
- **Import** (one button) accepts JSON/TXT backups and CSV spreadsheets. CSV: flexible headings, comma or semicolon separated, Irish day-first dates (14/03/2026) or ISO. Symptoms/treatment/trigger text is matched with the voice-entry keyword rules ("ventolin" → Inhaler). Unreadable dates are reported by row; duplicates (same id, or same date + trigger) are skipped.
- **Spreadsheet template** download with one example row (ignored on import).
- Fix: `[hidden]` now always hides elements (CSS `display:flex` was overriding it).
- Tested: CSV import of 4 rows (3 imported, 1 bad date reported), re-import skips duplicates, backup clears the banner, .txt restore into empty storage. No console errors.
