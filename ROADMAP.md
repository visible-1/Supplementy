# Supplementy roadmap

Private tool: reaction/trigger diary, supplement & medicine log, Irish price catalogue.
Static web app (HTML/CSS/JS, no build step). Personal data stays in the phone's browser; backup via export.

## Done
- [x] **Step 1 — Reaction diary (v1):** log trigger, symptoms, severity, treatment, recovery, notes; summary stats; JSON backup/restore; CSV export for doctor.
- [x] **Step 1b — Voice entry:** speak a description; the form fills itself in for review.

## Next
- [ ] **Step 2 — Get it on the phone:** choose hosting (repo is private → GitHub Pages needs a paid plan, or make repo public, or another free static host). Add to home screen.
- [ ] **Step 3 — Medicines & supplements list:** name, dose, when, start/stop dates; emergency kit with expiry dates (EpiPen, inhaler).
- [ ] **Step 4 — Daily check-in:** sleep, bloating (0–10), cycle day, short notes — under 30 seconds.
- [ ] **Step 5 — Doctor summary:** one-page printable report (reactions, triggers, steroid courses, meds) for GP / immunologist.
- [ ] **Step 6 — Shop catalogue:** products, shops, price, shipping, cost per day (seed from the researched list kept off the repo).

## Later / maybe
- Make it installable and offline (PWA manifest + service worker).
- Charts: reactions per month, bloating vs cycle day.
- EpiPen expiry reminder.

## Open questions
- Hosting choice (Step 2).
