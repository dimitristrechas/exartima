# WCAG 2.1 AA launch gate: Phase 1 baseline (re-check pending for post-MVP changes)

**Baseline date:** 2026-08-26 · **Step:** [MVP step 16](agent/mvp-build-order.md#step-16--accessibility-launch-gate) · **Branch:** `feat/a11y-launch-gate`

**Baseline result (Phase 1): PASS**, one fix applied during the 2026-08-26 pass (`aria-label="Breadcrumb"` → «Περιήγηση»).

> [!NOTE]
> **Re-verification needed before `exartima.app` public launch.** This report records the Phase 1 (`~50` car parts) baseline. Subsequent PRs (including `feat/ui-decoder-look`, `feat/related-parts-sections`, and Phases 2–6) changed visual tokens, page structure, and interactive controls:
> - **Palette & focus ring changed** in [src/app/(frontend)/styles.css](<../src/app/(frontend)/styles.css>): focus color is now `#b45309` (warm amber) on `#fbf7ef` / `#ffffff` with `#7a3e00` links and `#f5b301` accents (the `#0b5394` focus color and contrast numbers below were measured against the 2026-08-26 palette).
> - **Part page layout changed** in [src/app/(frontend)/parts/[slug]/page.tsx](<../src/app/(frontend)/parts/[slug]/page.tsx>): body sections now render as collapsible `<details>` accordions (`whenYouHear` first and open by default) rather than open `<section aria-labelledby>` blocks.
> - **New interactive controls added** after 2026-08-26 that were not part of this pass: search suggestions combobox/listbox ([SearchForm.tsx](../src/components/search/SearchForm.tsx)), `ShareButton` ([ShareButton.tsx](../src/components/share/ShareButton.tsx)), `ReportForm` ([ReportForm.tsx](../src/components/report/ReportForm.tsx)), `/categories?domain=` filter tabs, and homepage «Διάλεξε τομέα» cards.
> - **Correction to 2026-08-26 note below:** parts without an image render **no image area or placeholder** (`PartImage` is omitted when unset).

Method (2026-08-26): axe-core 4.13.0 (`wcag2a,wcag2aa,wcag21a,wcag21aa`) + agent-browser keyboard walkthrough against `localhost:3005` (dev, seeded ~50 parts), per [a11y-aa.md](agent/a11y-aa.md) / [PRD Appendix E](PRD.md#appendix-e-accessibility-launch-checklist).

## Automated (axe-core, 2026-08-26): 0 violations on Phase 1 routes

| Route                                 | Violations |
| ------------------------------------- | ---------- |
| `/`                                   | 0          |
| `/search?q=μπουζί`                    | 0          |
| `/search?q=δίσκος` (disambiguation)   | 0          |
| `/search?q=zzzzunknown` (empty state) | 0          |
| `/parts/mpouzi`, `/parts/sasman`      | 0          |
| `/categories`, `/categories/frena`    | 0          |
| `/disclaimer`, `/privacy`, `/about`   | 0          |

## Phase 1 checklist results (2026-08-26 snapshot)

### Keyboard & focus

- [x] Skip link «Παράλειψη στο κύριο περιεχόμενο» is first focusable; Enter → focus in `#main`
- [x] Tab order: skip → logo → search → mic → submit → chips → recent → categories → footer → consent
- [x] All Phase 1 actions keyboard-operable (search, mic, links, consent)
- [x] `:focus-visible` 3px solid `#0b5394` on real keyboard focus _(superseded by `#b45309` in current CSS, re-verify contrast)_
- [x] Consent banner keyboard-complete; reopen from footer moves focus to banner; no traps
- [x] No focus trap (banner focus managed, not trapped)

### Perceivable

- [x] `<html lang="el">` on every route incl. 404
- [x] Images: Greek `alt` (e.g. «Δοκιμαστική εικόνα μπουζιού»); no-image parts omit the image area (no broken `<img>`, no placeholder)
- [x] Contrast _(2026-08-26 palette)_: text 17.40:1, muted 7.78:1, links 7.84–10.50:1, footer link 8.98:1 (AA needs 4.5:1); focus ring 7.84:1 (needs 3:1) _(re-measure current tokens)_
- [x] Base font 16px at 320px
- [x] `prefers-reduced-motion`: no CSS animations/transitions exist — nothing to reduce

### Understandable

- [x] Search has visible `<label>` «Αναζήτηση εξαρτήματος ή όρου συνεργείου»
- [x] One `<h1>` per page (incl. 404 «Δεν βρήκαμε αυτή τη σελίδα.»)
- [x] Link text descriptive (part name + summary on cards)
- [x] Errors in plain Greek («Κανένα αποτέλεσμα» + chips)

### Robust

- [x] `<header>`, `<nav aria-label="Υποσέλιδο">`, `<main id="main">`, `<footer>`
- [x] Part page: fixed `h2` headings _(2026-08-26 used `<section aria-labelledby>`; current implementation uses `<details>` + `<summary><h2>` with `whenYouHear` first, re-verify)_
- [x] Results count in `aria-live="polite"` («Βρέθηκαν 4 αποτελέσματα»); suggestions count likewise
- [x] Breadcrumbs `<nav aria-label="Περιήγηση">` (fixed from English "Breadcrumb" during this pass)
- [x] Mic: `aria-label` «Φωνητική αναζήτηση» + `aria-pressed`; on home and search; fills input only, never auto-submits

### Automated & manual

- [x] axe: 0 violations on Phase 1 routes (table above)
- [x] 320px viewport (reflow): no horizontal scroll on Phase 1 flows; hero search dominant
- [x] Touch targets ≥44px _(2026-08-26 layout)_: chips 44, submit 44, footer button 44, mic 61, search input 61
- [x] Screen-reader smoke: verified via accessibility-tree snapshots (roles/names/live regions correct on search + part page). Human VoiceOver spot-check still recommended before public announce.

## Consent / analytics regression

- Fresh load: zero requests to any analytics host; `window.posthog` undefined after «Αποδοχή» and after «Συνέχεια χωρίς ανάλυση»
- Note: in `pnpm dev` a ~300-byte same-origin dev stub chunk (`posthog-js_dist_module`) is prefetched by the dev bundler; it contains no tracking and no PostHog host is contacted; `PostHogGate` returns before `import('posthog-js')` unless consent = accepted **and** key set

## Fixes applied (2026-08-26)

- `aria-label="Breadcrumb"` → `aria-label="Περιήγηση"` in `parts/[slug]`, `categories/[slug]`, `categories` pages (Greek UI copy per playbook)

## Sign-off (2026-08-26)

- `pnpm lint && pnpm typecheck && pnpm test`: green (14 files / 59 tests at time of report)
- axe re-run after fix — 0 violations
