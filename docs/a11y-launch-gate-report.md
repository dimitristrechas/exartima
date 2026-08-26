# WCAG 2.1 AA launch gate — PASS

**Date:** 2026-08-26 · **Step:** [MVP step 16](agent/mvp-build-order.md#step-16--accessibility-launch-gate) · **Branch:** `feat/a11y-launch-gate`

**Result: PASS — no launch blockers.** One fix applied during the pass (breadcrumb `aria-label` → Greek «Περιήγηση»).

Method: axe-core 4.13.0 (`wcag2a,wcag2aa,wcag21a,wcag21aa`) + agent-browser keyboard walkthrough against `localhost:3005` (dev, seeded ~50 parts), per [a11y-aa.md](agent/a11y-aa.md) / [PRD Appendix E](../PRD.md#appendix-e-accessibility-launch-checklist).

## Automated (axe-core) — 0 violations on all routes

| Route                                        | Violations |
| -------------------------------------------- | ---------- |
| `/`                                          | 0          |
| `/search?q=μπουζί`                           | 0          |
| `/search?q=δίσκος` (disambiguation)          | 0          |
| `/search?q=zzzzunknown` (empty state)        | 0          |
| `/parts/mpouzi`, `/parts/sasman`             | 0          |
| `/categories`, `/categories/frena`           | 0          |
| `/disclaimer`, `/privacy`, `/about`          | 0          |

## Checklist results (a11y-aa.md / Appendix E)

### Keyboard & focus

- [x] Skip link «Παράλειψη στο κύριο περιεχόμενο» is first focusable; Enter → focus in `#main`
- [x] Tab order: skip → logo → search → mic → submit → chips → recent → categories → footer → consent
- [x] All actions keyboard-operable (search, mic, links, consent)
- [x] `:focus-visible` 3px solid `#0b5394` on real keyboard focus (verified via Tab presses)
- [x] Consent banner keyboard-complete; reopen from footer moves focus to banner; no traps
- [x] No focus trap (banner focus managed, not trapped)

### Perceivable

- [x] `<html lang="el">` on every route incl. 404
- [x] Images: Greek `alt` (e.g. «Δοκιμαστική εικόνα μπουζιού»); no-image parts render placeholder (no broken `<img>`, no unnamed images)
- [x] Contrast: text 17.40:1, muted 7.78:1, links 7.84–10.50:1, footer link 8.98:1 (AA needs 4.5:1); focus ring 7.84:1 (needs 3:1)
- [x] Base font 16px at 320px
- [x] `prefers-reduced-motion`: no CSS animations/transitions exist — nothing to reduce

### Understandable

- [x] Search has visible `<label>` «Αναζήτηση εξαρτήματος ή όρου συνεργείου»
- [x] One `<h1>` per page (incl. 404 «Δεν βρήκαμε αυτή τη σελίδα.»)
- [x] Link text descriptive (part name + summary on cards)
- [x] Errors in plain Greek («Κανένα αποτέλεσμα» + chips)

### Robust

- [x] `<header>`, `<nav aria-label="Υποσέλιδο">`, `<main id="main">`, `<footer>`
- [x] Part page: `<section aria-labelledby>` blocks in fixed `h2` order
- [x] Results count in `aria-live="polite"` («Βρέθηκαν 4 αποτελέσματα»); suggestions count likewise
- [x] Breadcrumbs `<nav aria-label="Περιήγηση">` (fixed from English "Breadcrumb" during this pass)
- [x] Mic: `aria-label` «Φωνητική αναζήτηση» + `aria-pressed`; on home and search; fills input only, never auto-submits

### Automated & manual

- [x] axe: 0 violations (table above)
- [x] 320px viewport (reflow): no horizontal scroll on home, search (3 states), part, category; hero search dominant
- [x] Touch targets ≥44px: chips 44, submit 44, footer button 44, mic 61, search input 61
- [x] Screen-reader smoke: verified via accessibility-tree snapshots (roles/names/live regions correct on search + part page). Human VoiceOver spot-check still recommended before public announce — not a blocker.

## Consent / analytics regression

- Fresh load: zero requests to any analytics host; `window.posthog` undefined after «Αποδοχή» and after «Συνέχεια χωρίς ανάλυση»
- Note: in `pnpm dev` a ~300-byte same-origin webpack stub chunk (`posthog-js_dist_module`) is prefetched by the dev bundler — it contains no tracking and no PostHog host is contacted; `PostHogGate` returns before `import('posthog-js')` unless consent = accepted **and** key set

## Fixes applied

- `aria-label="Breadcrumb"` → `aria-label="Περιήγηση"` in `parts/[slug]`, `categories/[slug]`, `categories` pages (Greek UI copy per playbook)

## Sign-off

- `pnpm lint && pnpm typecheck && pnpm test` — green (14 files / 59 tests)
- axe re-run after fix — 0 violations
