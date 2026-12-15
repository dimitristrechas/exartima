# Playbook: Public frontend (Exartima)

Use for **Next.js public routes**, components, search, STT, and short alias URLs.

PRD: [../PRD.md](../PRD.md) §5, §7, §10.

## Routes

| Route                | Purpose                                                                                                                                                                                                                 |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                  | Hero search, popular chips («Ακούγονται συχνά»), domain picker («Διάλεξε τομέα»), recent parts, car categories                                                                                                          |
| `/search`            | Search results (`?q=`)                                                                                                                                                                                                  |
| `/categories`        | Category index (grouped by domain; `?domain=` filters)                                                                                                                                                                  |
| `/categories/[slug]` | Parts in category                                                                                                                                                                                                       |
| `/parts/[slug]`      | Part detail                                                                                                                                                                                                             |
| `/about`             | About                                                                                                                                                                                                                   |
| `/disclaimer`        | Disclaimer (footer everywhere)                                                                                                                                                                                          |
| `/privacy`           | Privacy + consent controls (footer everywhere)                                                                                                                                                                          |
| `/ο/:alias`          | **307** → part (unique alias), `/search?q=` (ambiguous), or 404 (none). Rewritten by `src/proxy.ts` to `/api/alias-redirect/[alias]` (**do not** use a literal `ο/` folder: Next skips non-ASCII route directory names) |

**Domain:** `exartima.app` (prod only; no staging).

## Homepage rules

1. Search is **visually dominant** (hero).
2. **«Ακούγονται συχνά»:** chips from `HOME_CHIP_TERMS` ([src/shared/chips.ts](../../src/shared/chips.ts)), kept in sync with `chip: yes` rows in [priority-aliases.md](../content/priority-aliases.md) via `tests/chips-consistency.test.ts`.
3. **«Διάλεξε τομέα»:** links to `/categories?domain=...` for domains with published parts.
4. **«Προσφάτως προστέθηκαν»:** 12 newest `published` parts by `publishedAt` DESC across all domains; non-car / multi-domain items show domain labels (`shouldShowDomainLabels`).
5. **«Κατηγορίες»:** `car` categories below the fold.

## Search & autocomplete

- Query param `?q=`; autocomplete via `GET /api/search-suggestions` (`suggestParts`, `>= 2` chars, 150ms debounce, up to 5 options, full `role="combobox"` / `role="listbox"` keyboard pattern).
- **Diacritic-insensitive** matching (`normalizeGreek`); **tiered ranking** (alias → name → summary/keywords → block text).
- Group results: **Άμεση αντιστοίχιση όρου** vs **Σχετικά εξαρτήματα**.
- Disambiguation: multiple alias hits as separate rows with `summary_el`, categories, and domain labels when non-car/multi-domain.
- Empty state: «Δεν το βρήκαμε. Δοκίμασε άλλη λέξη.» + «Δημοφιλή όροι συνεργείου» chips.
- `aria-live="polite"` announces result count and suggestion count.

## Part page

- `h1` = `name_el` + `summary_el`, categories, domains, and **«Έτσι το λένε στο συνεργείο»** (`aliases_el` linking to `/search?q=...`).
- Image shown only when set (`PartImage` applies Cloudinary `f_auto,q_auto,w_800` transform). No fallback icon or placeholder when missing.
- Collapsible `<details>` sections: **`whenYouHear` («Πότε το ακούς στο συνεργείο») renders first and starts `open`**, followed by `overview` («Τι είναι και τι κάνει», merged `whatIs` + `whatItDoes`) and `where` («Πού βρίσκεται»).
- `ShareButton` («Στείλ’ το σε φίλο»: Web Share API with clipboard fallback).
- **«Μην το μπερδέψεις με»** for `relatedParts` sharing an alias or its head word (`partitionRelated`); **«Σχετικά εξαρτήματα»** for other links. Both can render.
- `ReportForm` («Βρήκες λάθος;» → `POST /api/reports`).
- Disclaimer microcopy + link to `/disclaimer`.
- Breadcrumbs: `Αρχική > Primary Category > Part`.

## Consent & analytics

- Consent banner before PostHog: «Αποδοχή» / «Συνέχεια χωρίς ανάλυση» (`localStorage` key `exartima-consent`).
- Footer: Αποποίηση ευθύνης · Πολιτική απορρήτου · Σχετικά · «Ρυθμίσεις απορρήτου».
- `PostHogGate` runs only when accepted **and** `NEXT_PUBLIC_POSTHOG_KEY` is set (empty locally). Currently captures `consent_accepted` only.

## Speech-to-text

- Web Speech API, `lang: 'el-GR'`.
- Component (`SearchForm.tsx`): detect support; hide if missing.
- Fill input + announce transcript; **user submits** (no auto-search).
- Keyboard-activatable mic button with `aria-label` («Φωνητική αναζήτηση» / «Τέλος φωνητικής αναζήτησης») and `aria-pressed`.

## Styling

- **Native CSS only** — CSS Modules + global tokens.
- No Tailwind, styled-components, Emotion on public UI.
- Files: [src/app/(frontend)/styles.css](<../../src/app/(frontend)/styles.css>) and `*.module.css`.
- Use `:focus-visible`, `clamp()`, grid/flex, logical properties.
- Payload admin: do not restyle.

## Data fetching

- **SSR on every request** (`export const dynamic = 'force-dynamic'`).
- **Payload Local API** for all public page reads (`payload.find`, etc.).
- **Postgres SQL** in [src/search/query.ts](../../src/search/query.ts) only: diacritic-insensitive matching over `search_text_el`; `normalizeGreek` is shared with ranking, suggestions, related-part head matching, and `/ο/` redirects.
- Do not hand-write SQL outside the search module and migrations.

## Health & SEO

- `GET /api/health`: 200 if app + Postgres OK and server major matches `POSTGRES_MAJOR`; used by Uptime Kuma on prod.
- Unique `<title>`, meta description, canonical URL, and Open Graph image (part image or `/og-default.png`).
- `robots.ts` disallows `/admin/` and `/api/`; `sitemap.ts` lists static routes, published parts, and categories.
- `NEXT_PUBLIC_NOINDEX=true` or `NOINDEX=true`: `X-Robots-Tag: noindex, nofollow` and `<meta name="robots" content="noindex, nofollow">`.

## Verify in browser

Check UI changes locally with **agent-browser** against `http://localhost:3005`. Use the `exartima-ui-check` skill and follow [ui-check.md](ui-check.md) and [a11y-aa.md](a11y-aa.md).
