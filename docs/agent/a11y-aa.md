# Playbook: WCAG 2.1 AA (Exartima public site)

Use when building or reviewing **public** Next.js UI. Target: **WCAG 2.1 Level AA** (not AAA).

PRD: [../PRD.md](../PRD.md) §9, Appendix E.

## Launch checklist (all required)

### Keyboard & focus

- [ ] Skip link «Παράλειψη στο κύριο περιεχόμενο» → `#main` is first focusable.
- [ ] Logical tab order across header, search/controls, main content, and footer.
- [ ] All actions work without mouse (search, combobox suggestions, mic, `<details>` accordions, share button, report form checkboxes/submit, domain filter tabs, consent).
- [ ] `:focus-visible` clear on buttons, links, inputs, and `<summary>` toggles.
- [ ] Consent banner: keyboard-complete; «Αποδοχή» and «Συνέχεια χωρίς ανάλυση»; reopen from footer/privacy «Ρυθμίσεις απορρήτου» manages focus and restores it to trigger on close.
- [ ] No focus traps anywhere.

### Perceivable

- [ ] `<html lang="el">` on every route including 404.
- [ ] Images: meaningful `alt` in Greek (`image_alt_el`); no-image parts render nothing (no broken `<img>`).
- [ ] Text contrast ≥4.5:1 (normal), ≥3:1 (large UI & focus indicators) against current tokens in [src/app/(frontend)/styles.css](<../../src/app/(frontend)/styles.css>).
- [ ] Base font ≥16px mobile.
- [ ] `prefers-reduced-motion`: no unguarded non-essential animations/transitions.

### Understandable

- [ ] Search has visible `<label>` («Αναζήτηση εξαρτήματος ή όρου συνεργείου»).
- [ ] One `<h1>` per page.
- [ ] Link text descriptive (part name + summary on cards).
- [ ] Errors and status messages in plain Greek (search empty state, report form validation/success, share copy feedback).

### Robust

- [ ] `<header>`, `<nav>`, `<main id="main">`, `<footer>`, `<search>`.
- [ ] Search combobox (`role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, `role="listbox"` / `role="option"`) + `aria-live="polite"` for suggestion and result counts.
- [ ] Part page `<details>` sections use `<summary><h2>` cleanly and disclose expanded/collapsed state.
- [ ] Breadcrumbs: `<nav aria-label="Περιήγηση">`; domain tabs use `aria-current="page"`.
- [ ] Mic: `aria-label` («Φωνητική αναζήτηση» / «Τέλος φωνητικής αναζήτησης») + `aria-pressed`; supplemental only.
- [ ] Report form: `<fieldset>` / `<legend>`, labeled `<textarea>`, `aria-live="polite"` error region, `role="status"` confirmation.

### Automated & manual

- [ ] axe or Lighthouse: **0 critical/serious violations** on `/`, `/search`, `/parts/[slug]`, `/categories`, `/disclaimer`, `/privacy`, `/about`.
- [ ] 200% zoom @320px width: usable, no horizontal scroll on main flows.
- [ ] Touch targets ≥44×44px on mobile interactive controls.
- [ ] VoiceOver or TalkBack smoke test on search, `<details>` accordions, and report/consent controls.

## Common failures to avoid

- Placeholder-only labels (no accessible name).
- Icon-only mic without `aria-label`.
- Color-only status indicators.
- Auto-submit voice without user confirmation (use fill + confirm).
- Missing footer links to `/disclaimer`, `/privacy`, `/about`, or «Ρυθμίσεις απορρήτου».
- PostHog loading before consent (must be opt-in).

## Out of scope

- Payload `/admin` custom a11y.
- Formal third-party audit certificate.
- AAA conformance.

## CSS reminders

Implement in native CSS: contrast tokens, `:focus-visible`, 44×44px min touch targets in [src/app/(frontend)/styles.css](<../../src/app/(frontend)/styles.css>) (see `.cursor/rules/exartima-css.mdc`).
