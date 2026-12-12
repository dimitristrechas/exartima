# Playbook: Local UI checks with agent-browser (Exartima)

Verify all **public Next.js UI** through the browser using the **agent-browser** CLI.

- Skill: `skills/exartima-ui-check/`
- PRD: [../PRD.md](../PRD.md) §10, §13
- Related: [a11y-aa.md](a11y-aa.md), [frontend.md](frontend.md)

## Rule

Do not close a UI task by reading code alone. Run `agent-browser` against `http://localhost:3005`.

## Prerequisites

1. Local Postgres up: `docker compose up -d`
2. `pnpm install`
3. `pnpm seed --update` — published parts/categories exist
4. `pnpm dev`: Next.js on `http://localhost:3005`

## First time in a session

```bash
agent-browser skills get core      # start here
agent-browser skills get dogfood   # exploratory QA / bug hunts
```

## Standard pass

For each changed route:

1. **Navigate** to the route on `http://localhost:3005`.
2. **Snapshot** the accessibility tree — confirm landmarks (`header`, `nav`, `main`, `footer`), one `h1`, Greek copy.
3. **Resize** to 320px viewport and confirm layout is usable (search dominant, no horizontal overflow).
4. **Interact:** submit forms, type ≥2 chars for autocomplete suggestions, click chips, toggle `<details>` accordions, test `ShareButton` / `ReportForm`, reopen consent banner.
5. **Network guard:** no PostHog requests locally (`NEXT_PUBLIC_POSTHOG_KEY` unset).
6. **Screenshot** only for reporting; do not commit images.

## Route-specific checks

### Home `/`

- Hero search visually dominant.
- «Ακούγονται συχνά» chips work.
- «Διάλεξε τομέα» links reach `/categories?domain=...`.
- «Προσφάτως προστέθηκαν» lists newest seeded parts.
- Footer links present.

### Search `/search?q=...`

- Typing ≥2 chars opens suggestion listbox; keyboard Up/Down/Enter/Escape work.
- `?q=μπουζι` (no accent) finds `μπουζί`.
- `?q=δίσκος` shows two disambiguation rows under «Άμεση αντιστοίχιση όρου».
- Empty query / unknown query shows empty copy + «Δημοφιλή όροι συνεργείου» chips.
- `aria-live="polite"` region announces result count.

### Category + part pages + `/ο/:alias`

- `/categories` groups categories by domain; `?domain=...` filter tabs update active state (`aria-current="page"`).
- `/categories/[slug]` lists only parts in that category.
- `/parts/[slug]` shows `<details>` sections (`whenYouHear` open first, `overview` and `where` collapsible), aliases, `ShareButton`, «Μην το μπερδέψεις με» / «Σχετικά εξαρτήματα», `ReportForm`, breadcrumbs, disclaimer link.
- `/ο/μπουζί` redirects (307) to `/parts/mpouzi`; `/ο/δίσκος` redirects (307) to `/search?q=...`.

### Legal pages `/disclaimer`, `/privacy`, `/about`

- Greek copy, one `h1`, footer links work.
- `/privacy` discloses PostHog (consent-only), Sentry, content reports, and voice/browser processing.

### Consent banner

- Appears on first load; «Αποδοχή» and «Συνέχεια χωρίς ανάλυση» persist in `localStorage`.
- «Ρυθμίσεις απορρήτου» in footer or `/privacy` reopens banner and moves focus to it.
- Keyboard-complete, no focus trap.

## Limits

- **STT / voice input:** `agent-browser` cannot speak. Verify microphone UI presence, `aria-label`, and non-breaking behavior; manual voice check only if needed.
- **Real devices:** touch-target size and contrast still need spot-checks; document them in the a11y checklist.

## Scope

- **Local dev:** `http://localhost:3005`.
- **Production:** never target production `/admin` or submit test content reports against prod.
