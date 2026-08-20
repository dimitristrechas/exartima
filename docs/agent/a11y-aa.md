# Playbook: WCAG 2.1 AA (Exartima public site)

Use when building or reviewing **public** Next.js UI. Target: **WCAG 2.1 Level AA** (not AAA).

PRD: [../PRD.md](../PRD.md) §9, Appendix E.

## Launch checklist (all required)

### Keyboard & focus

- [ ] Skip link «Παράλειψη στο κύριο περιεχόμενο» → `#main` is first focusable.
- [ ] Tab order: search → recent → nav → content → footer.
- [ ] All actions work without mouse (search, mic, links, forms).
- [ ] `:focus-visible` clear on buttons, links, inputs.
- [ ] Consent banner: keyboard-complete; accept and «Συνέχεια χωρίς ανάλυση»; reopen from footer «Ρυθμίσεις απορρήτου».
- [ ] No focus trap except consent banner (manage focus appropriately).

### Perceivable

- [ ] `<html lang="el">`.
- [ ] Images: meaningful `alt` in Greek; decorative `alt=""`.
- [ ] Text contrast ≥4.5:1 (normal), ≥3:1 (large UI).
- [ ] Base font ≥16px mobile.
- [ ] `prefers-reduced-motion`: reduce/disable non-essential motion.

### Understandable

- [ ] Search has visible `<label>` or `aria-label`.
- [ ] One `<h1>` per page.
- [ ] Link text descriptive (part name on cards).
- [ ] Errors in plain Greek.

### Robust

- [ ] `<header>`, `<nav>`, `<main id="main">`, `<footer>`.
- [ ] Part page: `<article>` or clear structure.
- [ ] Search results: `aria-live="polite"` announces count.
- [ ] Breadcrumbs: `<nav aria-label="Διαδρομή">`.
- [ ] Mic: `aria-label` «Πες τον όρο»; not the only input method.

### Automated & manual

- [ ] axe or Lighthouse: **no critical** issues on home, search, part, disclaimer, privacy.
- [ ] 200% zoom @320px width: usable, no horizontal scroll on main flows.
- [ ] VoiceOver or TalkBack smoke test on search + part page.

## Common failures to avoid

- Placeholder-only labels (no accessible name).
- Icon-only mic without `aria-label`.
- Color-only status indicators.
- Auto-submit voice without user confirmation (use fill + confirm).
- Missing footer links to `/αποποίηση-ευθύνης`, `/πολιτική-απορρήτου`, `/σχετικά`.
- PostHog loading before consent (must be opt-in).

## Out of scope v1

- Payload admin custom a11y.
- Formal third-party audit certificate.
- AAA conformance.

## CSS reminders

Implement in native CSS: contrast tokens, `:focus-visible`, 44×44px min touch targets. See `.cursor/rules/exartima-css.mdc`.
