# Playbook: Public frontend (Exartima)

Use for **Next.js public routes**, components, search, STT, Greek URLs.

PRD: [../PRD.md](../PRD.md) §5, §7, §10.

## Routes (v1)

| Route                | Purpose                                                                                                                                                                                                                                                |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`                  | Hero search, popular-term chips, recent parts, categories                                                                                                                                                                                              |
| `/search`            | Search results                                                                                                                                                                                                                                         |
| `/categories`        | Category index (grouped by domain; `?domain=` filters)                                                                                                                                                                                                 |
| `/categories/[slug]` | Parts in category                                                                                                                                                                                                                                      |
| `/parts/[slug]`      | Part detail                                                                                                                                                                                                                                            |
| `/about`             | About                                                                                                                                                                                                                                                  |
| `/disclaimer`        | Disclaimer (footer everywhere)                                                                                                                                                                                                                         |
| `/privacy`           | Privacy + consent controls (footer everywhere)                                                                                                                                                                                                         |
| `/ο/:alias`          | Phase 2: 301 → part (unique alias) or `/search` (ambiguous). Via `proxy.ts` rewrite to `/api/alias-redirect/[alias]` — **do not** use a literal `ο/` route folder: Next does not register routes under non-ASCII directory names (verified 2026-10-28) |

**Domain:** `exartima.app` (prod only; no staging).

## Homepage rules

1. Search is **visually dominant** (hero).
2. **«Δημοφιλή όροι συνεργείου»:** 6–10 chips from `docs/content/priority-aliases.md`.
3. «Προσφάτως προστέθηκαν»: 8–12 items, `publishedAt` DESC, `status=published`, `domains` includes `car`.
4. Categories secondary (below fold OK).

## Search

- Query param `?q=`.
- **Diacritic-insensitive** matching; **tiered ranking** (alias → name → summary/keywords → block text).
- Group results: **Άμεση αντιστοίχιση όρου** vs **Σχετικά εξαρτήματα**.
- Disambiguation: multiple alias hits as separate rows with `summary_el`/category disambiguator.
- Empty state: PRD Appendix C copy + popular-term chips.
- `aria-live="polite"` for result count.

## Part page

- `h1` = `name_el`.
- Three sections with fixed `h2` order: Τι είναι και τι κάνει (`whatIs` + `whatItDoes` merged) / Πού βρίσκεται / Πότε…
- Section **«Έτσι το λένε στο συνεργείο»** listing `aliases_el`.
- **«Μην το μπερδέψεις με»** for `relatedParts` sharing an alias or its head word (`partitionRelated`); **«Σχετικά εξαρτήματα»** for other links. Both can render.
- Disclaimer microcopy + link to `/disclaimer` only.
- Breadcrumbs: `Αρχική > Category > Part`.
- Image shown only when set. No fallback icon or placeholder.

## Consent & analytics

- Consent banner before PostHog: «Αποδοχή» / «Συνέχεια χωρίς ανάλυση».
- Footer: Αποποίηση ευθύνης · Πολιτική απορρήτου · Σχετικά · «Ρυθμίσεις απορρήτου».
- PostHog on **production only**, after opt-in; no script locally.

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

- **SSR on every request** — Server Components fetch on each request (no ISR/SSG cache for MVP).
- **Payload Local API** for all public page reads (`payload.find`, etc.).
- **Postgres SQL** in a dedicated search module only — tiered ranking, Greek normalization (shared with PostHog query normalization).
- Do not hand-write SQL outside the search module.

## Health

- `GET /api/health` — 200 if app + Postgres OK; used by Uptime Kuma on prod.

## SEO (MVP)

- Unique `<title>` and meta description per part (`name_el` + `summary_el`).
- Canonical URL per part slug.
- `sitemap.xml` for published routes; Open Graph (part image or default OG image).
- `NEXT_PUBLIC_NOINDEX=true`: `noindex`.

## Verify in browser

All UI changes must be checked with the **agent-browser** CLI against `http://localhost:3000`. Use the `exartima-ui-check` skill and follow [docs/agent/ui-check.md](ui-check.md).

- Verify changed routes render and interact correctly.
- Confirm mobile viewport (320px) usability.
- Confirm no PostHog/analytics requests locally.
- Link a11y findings to [a11y-aa.md](a11y-aa.md).
