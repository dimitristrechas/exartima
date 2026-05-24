# Playbook: Public frontend (Exartima)

Use for **Next.js public routes**, components, search, STT, Greek URLs.

PRD: [../PRD.md](../PRD.md) §5, §7, §10.

## Routes (v1)

| Route | Purpose |
|-------|---------|
| `/` | Hero search, recent parts, categories |
| `/αναζήτηση` | Search results |
| `/κατηγορίες` | Category index |
| `/κατηγορίες/[slug]` | Parts in category |
| `/εξαρτήματα/[slug]` | Part detail |
| `/σχετικά` | About |
| `/αποποίηση-ευθύνης` | Legal (footer everywhere) |

## Homepage rules

1. Search is **visually dominant** (hero).
2. «Προσφάτως προστέθηκαν»: 8–12 items, `publishedAt` DESC, `status=published`, `domains` includes `car`.
3. Categories secondary (below fold OK).

## Search

- Query param `?q=`.
- Group results: alias hit vs related.
- Empty state: PRD Appendix C copy.
- `aria-live="polite"` for result count.

## Part page

- `h1` = `name_el`.
- Section **«Έτσι το λένε στο συνεργείο»** listing `aliases_el`.
- Optional disclaimer line + link to legal page.
- Breadcrumbs: `Αρχική > Category > Part`.

## Speech-to-text

- Web Speech API, `lang: 'el-GR'`.
- Component: detect support; hide if missing.
- Fill input; **user submits** (no auto-search by default).
- States: idle, listening, error — see PRD §5.2.1.
- Keyboard-activatable mic with `aria-label`.

## Styling

- **Native CSS only** — CSS Modules + global tokens.
- No Tailwind, styled-components, Emotion on public UI.
- Files: `styles/tokens.css`, `app/globals.css`, `*.module.css`.
- Use `:focus-visible`, `clamp()`, grid/flex, logical properties.
- Payload admin: do not style.

## Data fetching

- Fetch published parts/categories from Payload local API or direct DB in Server Components.
- On publish: visible immediately (SSR) or `revalidatePath` — prefer simple SSR for MVP.

## SEO (implement when stable)

- Unique `<title>` and meta description per part.
- Canonical URL per part slug.
