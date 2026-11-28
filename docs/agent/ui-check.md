# Playbook: Local UI checks with agent-browser (Exartima)

Verify all **public Next.js UI** through the browser using the **agent-browser** CLI.

- Skill: `skills/exartima-ui-check/`
- PRD: [../PRD.md](../PRD.md) §10, §13
- Related: [a11y-aa.md](a11y-aa.md), [frontend.md](frontend.md)

## Rule

Do not close a UI task by reading code alone. Run agent-browser against `http://localhost:3000`.

## Prerequisites

1. SSH tunnel to the prod Postgres open (see [deploy-hetzner.md](deploy-hetzner.md#postgres-shared-by-prod-and-local))
2. `pnpm install`
3. `pnpm seed` — published parts/categories exist
4. `pnpm dev` — Next.js on `http://localhost:3000`

## First time in a session

Load the current agent-browser workflows:

```bash
agent-browser skills get core      # start here
agent-browser skills get dogfood   # exploratory QA / bug hunts
```

## Standard pass

For each changed route:

1. **Navigate** to the route with agent-browser.
2. **Snapshot** the accessibility tree — confirm landmarks (`header`, `nav`, `main`, `footer`), one `h1`, Greek copy.
3. **Resize** to 320px viewport and confirm layout is usable (search dominant, no horizontal overflow).
4. **Interact:** submit forms, click chips, follow links, reopen consent banner.
5. **Network guard:** no PostHog / analytics requests locally.
6. **Screenshot** only for reporting; do not commit images.

## Route-specific checks

### Home `/`

- Hero search visually dominant.
- Chips from `docs/content/priority-aliases.md` work.
- «Προσφάτως προστέθηκαν» lists seeded parts.
- Footer links present.

### Search `/search?q=...`

- `?q=μπουζι` (no accent) finds `μπουζί`.
- `?q=δίσκος` shows two disambiguation rows.
- Empty query shows empty copy + chips.
- `aria-live="polite"` region announces result count.

### Category + part pages

- `/categories/[slug]` lists only parts in that category.
- `/parts/[slug]` shows fixed `h2` order, aliases section, related sections, disclaimer link.
- Breadcrumbs present.

### Legal pages `/disclaimer`, `/privacy`, `/about`

- Greek copy, one `h1`, footer links work.
- `/privacy` explains consent and voice/browser processing.

### Consent banner

- Banner appears on first load.
- «Αποδοχή» and «Συνέχεια χωρίς ανάλυση» both functional.
- «Ρυθμίσεις απορρήτου» reopens banner.
- Keyboard-complete, no focus trap.

## Keyboard / a11y tie-in

Use agent-browser keyboard actions (Tab, Enter, Space) for the keyboard-only walkthrough. The final launch-gate keyboard pass in [a11y-aa.md](a11y-aa.md) may still need a human spot-check, but agent-browser should clear it first.

## Limits

- **STT / voice input:** agent-browser cannot speak. Verify microphone UI presence, `aria-label`, and non-breaking behavior; manual voice check only if needed.
- **Real devices:** touch-target size and contrast still need spot-checks; document them in the a11y launch checklist.

## Scope

- **Local dev:** `http://localhost:3000` (default).
- **Production:** `exartima.app` may be checked manually (read-only); local `/admin` is the only admin environment.
- **Never** use agent-browser against `exartima.app/admin` or production admin paths.
