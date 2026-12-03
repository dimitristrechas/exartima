# Exartima — Product Requirements Document

**Version:** 0.4 (Phase 1)  
**Status:** MVP build complete, WCAG 2.1 AA launch gate passed 2026-08-26 — production launch pending (all six domains)
**Canonical agent entry:** [AGENTS.md](../AGENTS.md)

---

## 1. Overview & vision

**One-liner (Greek-facing):**  
_Εξάρτημα — μάθε τα ανταλλακτικά του αυτοκινήτου σου και κατάλαβε τι σου λέει το συνεργείο._

**Problem:** Greek drivers often hear informal or technical terms at garages (“μπουζί”, “δίσκος”, “ψαλίδι”) without knowing the official part name, what it does, or whether it matters for their car.

**Solution:** A free-at-launch, Greek-first web reference that:

1. Lists **common universal parts** with short explanations and optional photos.
2. Lets users **look up slang/shop terms** and land on the correct part entry.

**Positioning:** Educational reference (Wikipedia-for-parts-lite). Not e-commerce, not repair instructions, not VIN-specific fitment in v1.

**Brand voice:** Direct and friendly — like explaining to a friend in the garage. Plain Greek, **εσύ**, short sentences. See [§8 Brand & language](#8-brand--language).

**Evolution:** Start with **cars**; later motorcycles & scooters, garage **tools**, **οικοδομή (construction)**, **χωράφι (farm)** — schema supports all from day 1.

**MVP north star (decoder-first):** Launch success is defined by **slang/alias lookup** — the user heard a term at the συνεργείο and finds the right part quickly. Category browse and «Προσφάτως προστέθηκαν» are **secondary** discovery paths.

---

## 2. Problem statement

Users leave the συνεργείο with unfamiliar words on an invoice or in conversation. Existing resources are often English-heavy, too technical, or tied to shopping. Exartima explains **what the part is**, **what it does**, and **how people name it in the shop** — in Greek, on mobile, at the moment they need it.

---

## 3. Users & personas

| Persona                           | Need                          | Success moment                                  |
| --------------------------------- | ----------------------------- | ----------------------------------------------- |
| **Νέος οδηγός** _(primary)_       | Decode what the mechanic said | Finds “μπουζί” → spark plug + plain explanation |
| **DIY-curious** _(secondary)_     | Learn what parts exist and do | Browses “Φρένα” → understands pad vs disc       |
| **Έμπορος/συνεργείο (secondary)** | Quick term reminder           | Uses search; not primary in v1                  |

**Assumptions:**

- Mobile-first; Greek UI only in v1.
- Universal/common parts (not make/model-specific in v1).
- Launch domains: all six. All six domains (`car`, `motorcycle`, `scooter`, `tool`, `construction`, `farmland`) launch together (decided 2026-11). Original v1 plan was `car` only.
- Single author (developer); no editorial review in v1.
- **Slang-first content:** corpus seeded from a priority alias list ([§6](#6-content-model-payload-cms)), not balanced category quotas.

---

## 4. Goals, non-goals & success metrics

### Goals (v1)

- Find any supported part via browse, search, or slang alias.
- Each part page answers: _Τι είναι; Τι κάνει; Πού βρίσκεται (απλά); Πότε ακούς γι’ αυτό στο συνεργείο;_
- Readable by non-experts.
- **WCAG 2.1 Level AA** on public site from launch.

### Non-goals (v1)

- Shopping, prices, suppliers, affiliate links (see [§14](#14-monetization-post-mvp) for optional later models).
- Any monetization UI (ads, donate, sponsors) — deferred until post-MVP ([§14](#14-monetization-post-mvp)).
- Repair guides, torque specs, fitment, OBD, maintenance schedules.
- User accounts, comments, crowdsourced edits.
- `/οροι-συνεργειου` or any separate A–Z garage-terms section.
- Moto/scooter/tools/construction/farm **content** (later phases).
- Domain filter UI until that domain has content.
- User content flags (Phase 2).

### Success metrics

| Metric    | Target                                                                                                                         |
| --------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Content   | **~50 parts** at launch (slang-first); priority alias list covered; **100%** with Cloudinary image **or** category placeholder |
| Discovery | Median time-to-part <30s from home (n=5)                                                                                       |
| Quality   | 4/5 users can explain part after one page (qualitative)                                                                        |
| Traffic   | Organic impressions for Greek part + slang (baseline TBD; see [§5.8](#58-seo--sharing))                                        |

_Scale toward ~80 parts in Phase 2; even category coverage is not a launch blocker._

---

## 5. Feature requirements

### 5.1 Homepage

1. **Hero search** — most prominent control; placeholder e.g. «Ψάξε εξάρτημα ή όρο που άκουσες στο συνεργείο…»; submits to `/search?q=`.
2. **Speech-to-text** — mic beside search ([§5.2.1](#521-speech-to-text-mvp)).
3. **«Προσφάτως προστέθηκαν»** — 8–12 newest `published` parts by `publishedAt`.
4. **Secondary:** category links.
5. **«Δημοφιλή όροι συνεργείου»** — **6–10 chips** from `docs/content/priority-aliases.md` (terms flagged `chip: true`); on homepage and search empty state ([§5.2](#52-search)).

### 5.2 Search

- **Matching (MVP):** case-insensitive, **diacritic-insensitive** (ά→α, etc.). No Greeklish or fuzzy substring matching at launch.
- **Index:** `name_el`, `aliases_el`, `keywords_el`, `summary_el`, and full text of all part body blocks ([§6](#6-content-model-payload-cms)). Implemented via **Postgres SQL** with app-layer Greek normalization.
- **Tiered ranking:** alias match → `name_el` → `summary_el` / `keywords_el` → block text. Alias hits appear under **Άμεση αντιστοίχιση όρου**; block-text-only hits under **Σχετικά εξαρτήματα**.
- Same field + STT on `/search`.
- **Disambiguation:** when one slang maps to multiple parts, list **all** alias hits in **Άμεση αντιστοίχιση όρου**, each with a one-line disambiguator (`summary_el` snippet or category name). User picks the correct part.
- **Empty state:** «Δεν το βρήκαμε — δοκίμασε άλλη λέξη.» plus **6–10 «Δημοφιλή όροι» chips** (soft coverage signal).

#### 5.2.1 Speech-to-text (MVP)

- Web Speech API, `el-GR`; mic on home + search.
- Flow: speak → fill field → **user confirms** search.
- Labels: «Πες τον όρο» / «Ακούω…»; hide if unsupported.
- Client-only; privacy note in disclaimer (browser/vendor processing).
- Supplemental to typing; keyboard-accessible ([§9](#9-accessibility-wcag-21-aa)).

### 5.3 Shop terms (on part pages)

- Section **«Έτσι το λένε στο συνεργείο»** on every part.
- Search ranks alias hits first.
- **No** `/οροι-συνεργειου` route (ever).
- Optional `/ο/:aliasSlug` → 301 to part (Phase 2 nice-to-have).
- **Related parts on collisions:** when the same term appears in multiple parts’ `aliases_el`, those parts **must** link each other via `relatedParts` (enforced at publish / seed lint). Section heading: **«Μην το μπερδέψεις με»**. Other optional `relatedParts` use heading **«Σχετικά εξαρτήματα»**.

### 5.4 Catalog

- Flat categories (v1 `car`): Κινητήρας, Φρένα, Ανάρτηση, Ηλεκτρικά, Καρόσσι, Εξάτμιση, Μετάδοση, Κλιματισμός, Εσωτερικό.
- Part cards: name, teaser, thumbnail or placeholder.
- Canonical URL: `/parts/:partSlug`.

### 5.5 Media

- Images via **Cloudinary** (optional per part).
- `image_alt_el` required when image set.
- **Launch requirement:** every published part has a Cloudinary image **or** category placeholder (icon / neutral SVG). Real photos are not a launch blocker.
- Placeholder when no image (category icon / neutral SVG).

### 5.6 Legal, privacy & trust (launch blockers)

- **`/disclaimer`** — educational liability; footer link on **every** public page.
- **`/privacy`** — PostHog disclosure, normalized search-term telemetry, consent controls (**«Άλλαξε τις ρυθμίσεις απορρήτου»**); footer link on **every** public page.
- **`/about`** — minimal OK.
- **Footer (all public pages):** Αποποίηση ευθύνης · Πολιτική απορρήτου · Σχετικά. Footer also exposes **«Ρυθμίσεις απορρήτου»** to reopen the consent banner.
- **Consent banner (MVP):** strict **opt-in** before PostHog loads; **«Αποδοχή»** / **«Συνέχεια χωρίς ανάλυση»** (equals reject); choice in `localStorage`; user can change anytime from the privacy page.
- Part pages: one-liner educational disclaimer linking to `/disclaimer` only (not analytics copy).
- Disclaimer example: [Appendix D](#appendix-d-legal-disclaimer-greek). Privacy page outline: [Appendix H](#appendix-h-privacy-page-outline).

### 5.7 Content flags (Phase 2+)

- «Βρήκες λάθος;» on part pages; types: `name`, `description`, `image`, `category_domain`.
- Payload `content_reports`; developer triage in `/admin`.
- Phases 3–6 extend to other domains.

### 5.8 SEO & sharing

- Per-route Greek `<title>` and meta `description` (from `name_el` + `summary_el`).
- Auto-generated `sitemap.xml` for published parts and categories; `robots.txt` allows crawl on production.
- **Open Graph** tags (title, description, image — part image or placeholder).
- `NEXT_PUBLIC_NOINDEX=true` forces `noindex` on any non-production deploy target.
- JSON-LD structured data: deferred post-MVP.

---

## 6. Content model (Payload CMS)

**Authoring:** Payload `/admin` on **production** (`exartima.app/admin`), guarded by **Cloudflare Access** + Payload login; single developer account. Local dev has its own DB and admin (sandbox). Not git-only (Keystatic out).

**Source of truth:** the **production database** is canonical for content. Git seed files under `seed/` plus `docs/content/priority-aliases.md` **add new slugs**: each new slug in `seed/` is imported **once**, automatically on deploy (`SEED_ON_BOOT=1`, after migrations); `seed_imports` ledger means existing docs are never overwritten and deleted docs stay deleted ([§10.5](#105-deploy--environments)).

### Collection: `parts`

| Field          | Required    | Notes                                                                                                                                                   |
| -------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `slug`         | yes         | Stable id, e.g. `mpouzi`                                                                                                                                |
| `name_el`      | yes         | Official Greek name                                                                                                                                     |
| `summary_el`   | yes         | ≤160 chars; also search disambiguator                                                                                                                   |
| `body`         | yes         | **Blocks** (all required on publish): `whatIs`, `whatItDoes`, `where`, `whenYouHear` — rich text; friend tone; public template renders fixed `h2` order |
| `domains`      | yes         | Default `["car"]`; see enum                                                                                                                             |
| `categories`   | yes         | Relation; ≥1                                                                                                                                            |
| `aliases_el`   | yes         | Array of shop terms                                                                                                                                     |
| `keywords_el`  | no          | Extra search                                                                                                                                            |
| `image`        | no          | Cloudinary via plugin                                                                                                                                   |
| `image_alt_el` | conditional | Required if image                                                                                                                                       |
| `relatedParts` | conditional | Required when alias overlaps with another part ([§5.3](#53-shop-terms-on-part-pages))                                                                   |
| `status`       | yes         | `draft` \| `published`                                                                                                                                  |
| `publishedAt`  | yes         | On first publish                                                                                                                                        |

### Collection: `categories`

| Field                                             | Required |
| ------------------------------------------------- | -------- |
| `slug`, `name_el`, `description_el`, `sort_order` | yes      |
| `domains`                                         | yes      |

### Domain enum

| Slug           | Greek label          | Phase |
| -------------- | -------------------- | ----- |
| `car`          | Αυτοκίνητο           | v1    |
| `motorcycle`   | Μοτοσυκλέτα          | 3     |
| `scooter`      | Σκούτερ              | 3     |
| `tool`         | Εργαλεία (συνεργείο) | 4     |
| `construction` | Οικοδομή             | 5     |
| `farmland`     | Χωράφι (φάρμα)       | 6     |

`farmland` = **farm** (αγροτικά), not abstract “field”.

### Disambiguation examples (document in content)

| Term    | May mean                             | Action                           |
| ------- | ------------------------------------ | -------------------------------- |
| δίσκος  | Brake disc vs clutch disc            | Separate entries + related links |
| σωλήνας | Brake line vs fuel line vs farm hose | Domain-specific entries          |
| φίλτρο  | Air / oil / fuel / cabin             | Separate entries                 |

---

## 7. Information architecture

### Sitemap (v1)

```
/                     → Home
/categories           → Categories
/categories/:slug     → Parts in category
/parts/:slug          → Part detail
/search?q=            → Search
/about                → About
/disclaimer           → Disclaimer (required)
/privacy              → Privacy + consent controls (required)
/ο/:alias             → Optional 301 → part (Phase 2)
```

**URLs are English/ASCII (not Greek or Greeklish)** — UI text and page content remain Greek (`lang="el"`). ASCII routes avoid Unicode normalization issues and improve shareability.

**Domain:** Production `https://exartima.app` (no staging environment).

### User flows

1. Home → search or «Προσφάτως προστέθηκαν» → part.
2. Home → type slang → top result → part + aliases section.
3. Home → category → part list → part.
4. Search → disambiguation → correct part.
5. (Phase 2) Part → flag error → admin triage.

---

## 8. Brand & language

- UI: 100% Greek; `lang="el"`.
- Friend tone: see [Appendix C](#appendix-c-ui-copy-examples).
- Legal: plain Greek, still binding ([Appendix D](#appendix-d-legal-disclaimer-greek)).

---

## 9. Accessibility (WCAG 2.1 AA)

**Target:** WCAG 2.1 **Level AA** (A + AA criteria). Not AAA.

**Launch blockers** — full checklist: [Appendix E](#appendix-e-accessibility-launch-checklist) and [docs/agent/a11y-aa.md](agent/a11y-aa.md).

Summary:

- Skip link «Παράλειψη στο κύριο περιεχόμενο» → `#main`.
- Keyboard-complete; `:focus-visible`; 44px touch targets.
- Semantic HTML; one `h1` per page; search `aria-live` for results.
- STT supplemental only; labeled mic control.
- Consent banner: keyboard-complete; focus trap or logical tab order; `aria-live` for status if needed.
- Contrast ≥4.5:1 text; `prefers-reduced-motion` respected.

Payload `/admin`: default UI; custom a11y out of scope v1.

---

## 10. Infrastructure, tooling & styling

| Area            | Decision                                                                                                             |
| --------------- | -------------------------------------------------------------------------------------------------------------------- |
| App             | Next.js App Router + Payload 3 (embedded monolith)                                                                   |
| Runtime         | **Node 26 LTS**; TypeScript **`strict: true`**                                                                       |
| Rendering       | **SSR** on every request (no ISR/SSG cache for MVP)                                                                  |
| Data reads      | **Payload Local API** for pages; **Postgres SQL** for search only                                                    |
| Search          | Diacritic-normalized, tiered ranking in **Postgres SQL** ([§5.2](#52-search))                                        |
| DB              | **Postgres** — one Dokploy service, one DB (`exartima_prod`); local dev uses its own `docker-compose` DB             |
| Hosting         | **Single Hetzner VPS** · **Dokploy** + Traefik · one application                                                     |
| Edge            | **Cloudflare** proxy (Full strict TLS); cache static assets only                                                     |
| Domains         | `exartima.app` (prod only)                                                                                           |
| Images          | Cloudinary (+ Payload plugin)                                                                                        |
| Analytics       | **PostHog Cloud EU** on production only; explicit events; no Umami                                                   |
| Errors / uptime | **Sentry** (free tier); **Uptime Kuma** → `/api/health`                                                              |
| CSS             | Native CSS + CSS Modules; no Tailwind/CSS-in-JS                                                                      |
| Admin           | `/admin` on prod behind **Cloudflare Access** (+ `/api/users`, `/api/graphql`); local admin on local DB              |
| Deploy          | **GitHub Actions** → public **GHCR** (`:prod`) → Dokploy webhook ([§10.5](#105-deploy--environments))                |
| Tests           | **Vitest** unit/integration (search, seed lint); no browser E2E suite for MVP; **agent-browser** for local UI checks |
| Git workflow    | **GitHub Flow** (see [§10.1](#101-git--branching))                                                                   |
| Commits         | **Conventional Commits** — `feat: …` pattern (see [§10.2](#102-commits))                                             |
| Git hooks       | **Lefthook** — pre-commit + pre-push (see [§10.3](#103-git-hooks-lefthook))                                          |
| Lint & format   | **Biome** (see [§10.4](#104-lint--format))                                                                           |

### 10.1 Git & branching

**Strategy:** [GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow).

| Rule           | Detail                                                                  |
| -------------- | ----------------------------------------------------------------------- |
| Default branch | `main` — always deployable                                              |
| Feature work   | Branch from `main`, e.g. `feat/homepage-search`, `fix/search-aria-live` |
| Integration    | Open a PR into `main`; review + CI green before merge                   |
| Releases       | Tag or deploy from `main` (no long-lived `develop` in v1)               |
| Hotfixes       | Short branch from `main` → PR → merge → deploy                          |

Agents and humans: do not commit directly to `main` for feature work; use a branch and PR unless the user explicitly requests otherwise.

### 10.2 Commits

**Format:** [Conventional Commits](https://www.conventionalcommits.org/) — lowercase type, colon, space, imperative summary:

```
feat: add hero search on homepage
fix: correct aria-live region on search results
docs: document lefthook setup in AGENTS.md
chore: bump payload dependency
```

| Type       | Use for                                            |
| ---------- | -------------------------------------------------- |
| `feat`     | New user-facing capability                         |
| `fix`      | Bug fix                                            |
| `docs`     | Documentation only                                 |
| `chore`    | Tooling, deps, config (no product behavior change) |
| `refactor` | Code change without behavior change                |
| `test`     | Tests only                                         |
| `ci`       | CI/CD config                                       |

Optional scope: `feat(search): alias-first ranking`. Body/footer optional for breaking changes or issue refs.

### 10.3 Git hooks (Lefthook)

**Tool:** [Lefthook](https://github.com/evilmartians/lefthook) — fast, language-agnostic hook runner (committed `lefthook.yml`).

| Hook           | Purpose (target)                                            |
| -------------- | ----------------------------------------------------------- |
| **pre-commit** | Format + lint staged files (Biome); block commit on failure |
| **pre-push**   | `pnpm lint` (full tree), `pnpm typecheck`, `pnpm test`      |

Install after clone: `lefthook install` (document in README when scaffold exists). Hooks are mandatory for contributors; agents must not bypass with `--no-verify` unless the user explicitly requests it.

Commit-message validation (Conventional Commits) may run on `commit-msg` via Lefthook once configured.

### 10.4 Lint & format

**Decision (greenfield):** [**Biome**](https://biomejs.dev/) — unified linter + formatter (single `biome.json`, `pnpm lint` → `biome check`).

| Option             | Fit for Exartima                                                                                                                                                                                            |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Biome** (chosen) | New Next.js + TS repo; one config; very fast local + CI; built-in React/TS rules; partial `jsx-a11y`; Next.js domain in Biome 2. Matches minimal tooling and Lefthook speed.                                |
| ESLint + Prettier  | Mature ecosystem; best when you need many ESLint plugins or existing config. More moving parts (`eslint-config-prettier`, slower).                                                                          |
| Oxlint (+ Oxfmt)   | Lint-only speed leader; Next.js plugin available in `create-next-app`. Formatting is separate (Oxfmt). Good for huge repos or incremental ESLint migration — heavier than Biome for a small greenfield app. |

**Not a substitute for launch a11y:** WCAG 2.1 AA remains the manual checklist ([§9](#9-accessibility-wcag-21-aa), [Appendix E](#appendix-e-accessibility-launch-checklist)) — Biome catches some markup issues only.

**Next.js note:** `next lint` is deprecated/removed in recent Next.js versions; run Biome directly in scripts and Lefthook, not via a Next.js wrapper.

### 10.5 Deploy & environments

| Environment    | Branch | Dokploy app     | Hostname         | GHCR tag | DB                     | Seed                 | Analytics               |
| -------------- | ------ | --------------- | ---------------- | -------- | ---------------------- | -------------------- | ----------------------- |
| **Production** | `main` | `exartima-prod` | `exartima.app`   | `:prod`  | `exartima_prod`        | —                    | PostHog (after consent) |
| **Local**      | any    | —               | `localhost:3005` | —        | local `docker-compose` | `pnpm seed --update` | None                    |

No staging environment. Prod and local are **fully separate** databases. Prod content is edited in prod `/admin`; new seed slugs and migrations apply automatically when the new container boots.

**Platform:** single Hetzner VPS; **Dokploy** + Traefik; **Cloudflare** proxy (Full strict). One prod Postgres database (no external port). `/admin` behind Cloudflare Access. Schema changes ship as committed migrations; prod applies them on boot.

**Build & deploy:** GitHub Actions on GitHub runners runs lint, typecheck, Vitest, then `docker build` and push to **public GHCR** — **no build on the VPS**. Action calls Dokploy webhook; Dokploy pulls `:prod` and restarts the container. On boot the container applies pending migrations, then imports new `seed/` slugs (`SEED_ON_BOOT=1`).

PR CI: lint + typecheck + test (optionally Docker build without push).

**Backups:** Dokploy / VPS volume snapshots (no off-box `pg_dump` for MVP).

**PostHog (production only):** load script **only after** consent. **No** session replay, **no** autocapture, anonymous users. Explicit events: `search_submitted`, `search_no_results`, `search_result_click`, `part_viewed`, `popular_term_chip_click`, `consent_accepted`, `consent_rejected`. Search events include **normalized query** (lowercase, diacritic-stripped — same as search index); disclosed on `/privacy`.

**Sentry:** client + server errors (free tier); not consent-gated; brief disclosure on `/privacy`.

**Uptime Kuma:** monitor `GET /api/health` on `exartima.app` (includes Postgres check).

Playbook: [docs/agent/deploy-hetzner.md](agent/deploy-hetzner.md).

### Environment variables (names only)

```
DATABASE_URI=
PAYLOAD_SECRET=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=
SENTRY_DSN=
NEXT_PUBLIC_SENTRY_DSN=
```

---

## 11. Roadmap

| Phase       | Scope                                                                                                          | Status                                                  |
| ----------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| **0**       | PRD, AGENTS.md, docs/agent, .cursor toolkit                                                                    | **Complete**                                            |
| **1 (MVP)** | App, ~50 slang-first car parts, search, STT, privacy/consent, PostHog, AA launch                               | **Build complete — launch gate passed; launch pending** |
| **2**       | Content flags, `/ο/` redirects, more parts                                                                     | Built + verified — ships at launch                      |
| **3**       | Moto/scooter + domain filter                                                                                   | Built + verified — ships at launch                      |
| **4**       | Tools (`tool`)                                                                                                 | Built + verified — ships at launch                      |
| **5**       | Construction                                                                                                   | Built + verified — ships at launch                      |
| **6**       | Farm (`farmland`)                                                                                              | Built + verified — ships at launch                      |
| **7+**      | Optional: make/model, diagrams, cloud STT                                                                      | Future                                                  |
| **8**       | Monetization pilot — voluntary support first; ads only if traffic justifies ([§14](#14-monetization-post-mvp)) | Future                                                  |

Human-facing summary: [README.md](../README.md#product-phase).

---

## 12. Risks & open questions

- Solo author content velocity (~50 slang-first parts).
- Wrong alias mapping → Phase 2 flags; mitigated by `relatedParts` on collisions and PostHog `search_no_results`.
- STT Greek accuracy varies by browser.
- Legal text: adapt Appendix D and Appendix H; consider counsel before scale.
- Monetization vs trust: ads or sponsors near educational copy can feel like upsell; keep editorial firewall ([§14](#14-monetization-post-mvp)).
- **Content evidence tiers (accepted 2026-08, research-based):** term evidence for aliases/`name_el` is tiered — **A** lexicographic/academic/journalistic (motori.gr glossary, ELETO terminology papers, Glavopoulos glossary, ΤΕΕ/ΕΛΟΤ, translatum); **A2** commercial taxonomies (Skroutz category tree, TecDoc-derived EL catalogs — strongest anchor for canonical `name_el`); **B** live usage (forums: autoin.gr etc., enthusiast blogs, Car.gr/used-parts listing titles, Skroutz search autocomplete as demand signal). Corroboration across tiers > single source; listings are count-with-threshold evidence only (AI-generated titles and copy-paste artifacts exist in the wild); copyrighted text is used for scoring, never republished. **Cypriot dialect variants are excluded entirely** (all phases, not just v1) — target register is mainland ΚΝΕ.
- **Resolved:** decoder-first north star; slang-first ~50 parts; Postgres; `exartima.app` only (staging removed 2026-11); hybrid git seed; Dokploy + Traefik on single Hetzner VPS; GHCR image deploy (no VPS build); Cloudflare Full strict; SSR; Payload Local API + Postgres SQL search; Node 26 LTS; prod `/admin` behind Cloudflare Access; prod DB canonical, separate local DB; seed new slugs on boot; Sentry + Uptime Kuma; PostHog Cloud EU + consent banner; tiered search; GitHub Flow, Conventional Commits, Lefthook, Biome, Vitest (§10.1–10.5).
- **Deferred (not launch-blocking):** Greeklish search, `/ο/:alias` redirects, content flags, JSON-LD, ≥80 parts, heavy real photography beyond placeholders. **LLM-assisted term-extraction/suggestion pipeline with admin review** — tiers accepted (see above) but no pipeline, tooling, or scraping is built for now; MVP content remains hand-authored from the accepted source tiers.

---

## 13. For AI implementers (Cursor · Codex · Claude Code · OpenCode)

**Current phase:** **1 (MVP)** — Phase 0 complete. Follow MVP build order below; status table in [README.md](../README.md#product-phase).

### Tool matrix

Shared content: `agents/`, `skills/`, and `docs/agent/` (canonical). Harness directories symlink to `agents/` and `skills/` — see [AGENTS.md](../AGENTS.md#harness-layout-single-source-symlinks).

| Artifact                  | Cursor                     | Codex                   | Claude Code                | OpenCode                     |
| ------------------------- | -------------------------- | ----------------------- | -------------------------- | ---------------------------- |
| [AGENTS.md](../AGENTS.md) | Onboarding                 | Auto-loaded             | Via `CLAUDE.md` symlink    | Onboarding                   |
| This PRD                  | Read for tasks             | Read when AGENTS says   | Read when AGENTS says      | Read when AGENTS says        |
| [docs/agent/](agent/)     | Via skills                 | Read playbooks directly | Via skills                 | Read playbooks directly      |
| `agents/`                 | `.cursor/agents/` symlinks | —                       | `.claude/agents/` symlinks | `.opencode/agents/` symlinks |
| `skills/`                 | `.cursor/skills/` symlinks | N/A                     | `.claude/skills/` symlinks | `.opencode/skills/` symlinks |
| `.cursor/rules/`          | Rules                      | Essentials in AGENTS.md | Essentials in AGENTS.md    | Essentials in AGENTS.md      |

All browser-based verification in the MVP build order runs through the **agent-browser** CLI against `http://localhost:3000`. See the `exartima-ui-check` skill and [agent/ui-check.md](agent/ui-check.md).

### MVP build order

**16 sequential steps** with per-step verification checklists. Canonical spec: [docs/agent/mvp-build-order.md](agent/mvp-build-order.md). Summary (same order as [AGENTS.md](../AGENTS.md#mvp-implementation-order)):

1. Local monolith — Next.js + Payload + Postgres (`docker-compose`, `pnpm dev`, `/admin`)
2. Toolchain — Biome, Lefthook, Vitest
3. Collections — `categories`, `parts` (body blocks), publish hooks; [Appendix A](#appendix-a-payload-schema-sketch)
4. Seed pipeline + **pilot** 3–5 parts; seed lint for alias collisions + `relatedParts`
5. Dockerfile (`standalone`, Node 26) + `GET /api/health` (Postgres check)
6. Public layout (`lang="el"`, skip link, footer) + `/disclaimer`, `/privacy`, `/about`
7. Consent banner (opt-in PostHog); no analytics locally
8. Homepage — hero search, popular-term chips, recent parts, categories
9. `/search` — diacritic-insensitive, tiered ranking, disambiguation, empty state + chips, `aria-live`
10. `/categories`, `/parts/[slug]` — blocks, aliases, related sections, disclaimer microcopy
11. STT (`el-GR`) on home + search
12. Cloudinary uploads + category placeholders (100% coverage)
13. SEO — meta tags, `sitemap.xml`, Open Graph; `noindex` env flag
14. Scale seed to **~50** slang-first parts ([priority-aliases.md](../content/priority-aliases.md))
15. GitHub Actions → GHCR → Dokploy; prod `/admin` behind Cloudflare Access; `/api/health` monitored ([§10.5](#105-deploy--environments))
16. [Appendix E](#appendix-e-accessibility-launch-checklist) / [a11y-aa.md](agent/a11y-aa.md) — **block launch if fail**

**PR guidance:** first mergeable PR = steps 1–2; second = steps 3–4. Do not ship CI/CD (step 15) before `/api/health` (step 5).

### Definition of done (MVP features)

| Feature         | Done when                                                                                       |
| --------------- | ----------------------------------------------------------------------------------------------- |
| Search          | Diacritic-insensitive; tiered ranking; grouped disambiguation; empty state + chips; `aria-live` |
| STT             | Mic works or hidden; fills field; user confirms; disclaimer mentions voice                      |
| Part page       | h1; four block sections; aliases; related sections; disclaimer microcopy; image or placeholder  |
| Home            | Search dominant; 6–10 popular chips; 8–12 recent; AA pass                                       |
| Legal / privacy | Three footer links everywhere; consent banner; privacy page with change-consent                 |
| Analytics       | PostHog prod only, after opt-in; normalized query events; no local script                       |
| Observability   | Sentry errors; `/api/health` monitored on prod                                                  |
| SEO             | Titles, descriptions, sitemap, OG; `noindex` env flag                                           |
| Admin           | Single user; publish sets `publishedAt`; new `seed/` slugs imported on deploy                   |
| Content         | ~50 slang-first parts; priority aliases resolve; collision `relatedParts` complete              |

### Launch gate (`exartima.app`)

All rows in the Definition of done table above, plus Appendix E pass. Not required for day one: Greeklish, `/ο/:alias`, content flags, JSON-LD, ≥80 parts.

### README

- [README.md](../README.md) must include a **Product phase** section: highlight the current phase, one-line status, and a roadmap table aligned with [§11](#11-roadmap). Agents update it when the project moves to a new phase.

### Canonical naming

- Part slug: lowercase Greek transliteration or descriptive, e.g. `mpouzi`, `takakia-frenon`.
- Category slug: e.g. `frena`, `kinitiras`.
- Routes: English/ASCII only (not Greek or Greeklish) per §7.

---

## 14. Monetization (post-MVP)

**MVP (Phases 0–1):** No revenue features — no display ads, no «στήριξε» / Buy Me a Coffee block, no affiliate or sponsor modules. PostHog analytics on production only, after consent ([§10](#10-infrastructure-tooling--styling)). Keeps launch focused on content, AA, and trust.

**Goal (later):** Cover hosting (Hetzner), Cloudinary, domain, and solo-author time **without** turning Exartima into a shop or repair upsell site. Revenue must stay secondary to the educational reference.

### 14.1 Principles

| Principle     | Rule                                                                                                                                                 |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Trust         | Monetization never changes part copy, search ranking, or alias mapping for payment.                                                                  |
| Transparency  | When any revenue exists, state it plainly on `/about` and in an addendum to [Appendix D](#appendix-d-legal-disclaimer-greek).                        |
| Accessibility | Donate controls and ad containers meet [§9](#9-accessibility-wcag-21-aa); no auto-playing audio/video ads; respect `prefers-reduced-motion`.         |
| Privacy       | Third-party ad or payment scripts need a cookie/consent story if they set non-essential cookies (EU/Greece). Prefer providers with minimal tracking. |
| Greek UX      | User-facing labels in Greek (e.g. «Στήριξε το Exartima», not English-only vendor defaults).                                                          |

### 14.2 Recommended rollout

| Stage                     | When                                                                                  | What to ship                                                                                                                                                                                |
| ------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A — Voluntary support** | Phase 8 (or late Phase 2 if costs bite early)                                         | Single low-friction link: Buy Me a Coffee, Ko-fi, GitHub Sponsors, or PayPal «δωρεά». Footer + optional line on `/about`.                                                                   |
| **B — Display ads**       | Only after baseline traffic (e.g. sustained organic sessions — target TBD in PostHog) | Small, static-friendly placements; evaluate **Carbon** (tech audience) or **Google AdSense** (broader fill).                                                                                |
| **C — Sponsorship**       | Optional, much later                                                                  | Fixed «υποστηρίζεται από …» on a **named** page or newsletter — never blended into part body blocks.                                                                                        |
| **D — Affiliate / leads** | Deprioritized                                                                         | Part-price or supplier links conflict with v1 positioning ([§4](#4-goals-non-goals--success-metrics)); if ever considered, separate route, clear «διαφήμιση» labeling, no impact on search. |

Start with **A**; add **B** only if support does not cover costs and metrics justify ad UX cost.

### 14.3 Options (comparison)

| Model                             | Examples                                                                                                  | Pros                                                                                                  | Cons                                                                                                     | Fit for Exartima                                                 |
| --------------------------------- | --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| **Voluntary support**             | [Buy Me a Coffee](https://www.buymeacoffee.com/), [Ko-fi](https://ko-fi.com/), GitHub Sponsors, PayPal.me | Simple, no paywall, aligns with «free reference»; low engineering; readers who value the site can tip | Unpredictable income; not scalable alone                                                                 | **Best first step** — matches solo author and friend-tone brand  |
| **Display ads**                   | AdSense, Carbon, Ezoic (avoid unless desperate)                                                           | Passive income at scale                                                                               | Clutter, CLS/layout risk, a11y and consent burden; can cheapen trust on medical-adjacent «parts» content | **Second** — use sparingly, below educational content            |
| **Sponsored content**             | Garage chain, parts retailer                                                                              | Higher CPM than generic ads                                                                           | Editorial conflict; users may assume sponsored copy is biased                                            | Only with firewall + explicit label; not in part body            |
| **Affiliate / marketplace links** | Skroutz, e-shops, «αγόρασε εδώ»                                                                           | High per-click value in auto vertical                                                                 | Feels like e-commerce; competes with «not a shop» promise                                                | **Not recommended** for core UX; if tested, isolate and disclose |
| **Premium / paywall**             | Substack-style, PDF guides                                                                                | Recurring revenue                                                                                     | Cuts reach; wrong for a broad Greek reference in early growth                                            | **Out of scope** until brand and corpus are very large           |
| **API / B2B licensing**           | White-label term API for apps                                                                             | Scalable                                                                                              | Needs product and sales motion                                                                           | Phase 7+ fantasy only                                            |

### 14.4 Placement rules (if display ads)

- **Never** in or above hero search, inside search results, or inside STT controls.
- **Allowed:** footer band, below part article (after aliases section), category list sidebar on desktop only if layout still passes AA at 320px width.
- **Forbidden:** interstitials, pop-unders, sticky overlays covering content, auto-play video.
- Cap ad density (e.g. ≤1 unit per part page, ≤2 on long category pages).
- Load ads **async**; do not block LCP of title and explanation.

### 14.5 Implementation notes (when building Phase 8)

- Env-driven: `NEXT_PUBLIC_SUPPORT_URL=` (or provider-specific IDs); feature-flag monetization in layout.
- No new Payload collections required for support link; ad slots can be static components + third-party script in root layout or part template.
- Extend disclaimer ([Appendix D](#appendix-d-legal-disclaimer-greek)) with a short paragraph: optional donations, and if applicable that third-party ads may use cookies — link to cookie policy when added.
- Re-run [Appendix E](#appendix-e-accessibility-launch-checklist) after adding donate button or ad regions.

### 14.6 Suggested Greek copy (Phase 8)

| Context                | Copy                                                                                                                   |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Footer support link    | Στήριξε το Exartima (προαιρετική δωρεά)                                                                                |
| About page             | Αν σου είναι χρήσιμο το site, μπορείς να στηρίξεις το κόστος hosting και τη συντήρηση περιεχομένου — χωρίς paywall.    |
| Ad disclosure (if ads) | Χρησιμοποιούμε διακριτικές διαφημίσεις για να καλύπτουμε τα έξοδα λειτουργίας. Δεν επηρεάζουν το εκπαιδευτικό κείμενο. |

---

## Appendices

### Appendix A: Payload schema sketch

See [docs/agent/payload-schema.md](agent/payload-schema.md) for collection definitions and validation rules.

```typescript
// Illustrative — implement in payload.config.ts
type Domain = 'car' | 'motorcycle' | 'scooter' | 'tool' | 'construction' | 'farmland';

// parts: slug, name_el, summary_el, body (blocks: whatIs, whatItDoes, where, whenYouHear),
//   domains[], categories (hasMany), aliases_el (array), keywords_el, image, image_alt_el,
//   relatedParts, status, publishedAt
// categories: slug, name_el, description_el, sort_order, domains[]
// priority-aliases: docs/content/priority-aliases.md (term → slug(s), chip flag)
```

### Appendix B: Sample part record

```json
{
  "slug": "mpouzi",
  "name_el": "Μπουζί (μπουζί ανάφλεξης)",
  "summary_el": "Μικρό εξάρτημα που ανάβει το καύσιμο στον κύλινδρο — το ακούς συχνά σε service.",
  "body": {
    "whatIs": "Το μπουζί είναι ένα μικρό εξάρτημα στον κινητήρα που «ανάβει» το μείγμα αέρα–καυσίμου μέσα στον κύλινδρο.",
    "whatItDoes": "Δημιουργεί σπίθα στην κατάλληλη στιγμή ώστε να λειτουργεί ο κινητήρας.",
    "where": "Στον κινητήρα, ένα σε κάθε κύλινδρο (στα περισσότερα αυτοκινήτων).",
    "whenYouHear": "Σε service («αλλαγή μπουζιών»), όταν έχεις πρόβλημα ανάφλεξης ή κατανάλωση."
  },
  "domains": ["car"],
  "categories": ["kinitiras"],
  "aliases_el": ["μπουζί", "μπουζιά", "ντούζες"],
  "keywords_el": ["spark plug"],
  "status": "published",
  "publishedAt": "2026-05-23T12:00:00.000Z",
  "image_alt_el": "Μπουζί ανάφλεξης για κινητήρα αυτοκινήτου"
}
```

Full page copy: [Appendix F](#appendix-f-example-part-page-greek).

### Appendix C: UI copy examples

| Context                   | Copy                                                   |
| ------------------------- | ------------------------------------------------------ |
| Search placeholder        | Ψάξε εξαρτημα ή όρο που άκουσες στο συνεργείο…         |
| Search empty              | Δεν το βρήκαμε — δοκίμασε άλλη λέξη.                   |
| STT button                | Πες τον όρο                                            |
| STT listening             | Ακούω…                                                 |
| STT unsupported           | Ο browser σου δεν υποστηρίζει φωνή — γράψε τον όρο.    |
| Recent heading            | Προσφάτως προστέθηκαν                                  |
| Aliases heading           | Έτσι το λένε στο συνεργείο                             |
| Part disclaimer           | Εκπαιδευτικό περιεχόμενο — όχι επαγγελματική συμβουλή. |
| Consent accept            | Αποδοχή                                                |
| Consent continue without  | Συνέχεια χωρίς ανάλυση                                 |
| Privacy settings (footer) | Ρυθμίσεις απορρήτου                                    |
| Related (collision)       | Μην το μπερδέψεις με                                   |
| Related (optional)        | Σχετικά εξαρτήματα                                     |
| 404                       | Δεν βρήκαμε αυτή τη σελίδα.                            |
| Skip link                 | Παράλειψη στο κύριο περιεχόμενο                        |

### Appendix D: Legal disclaimer (Greek)

> **Προσοχή:** Προσαρμόστε και συμβουλευτείτε νομικό σύμβουλο πριν τη δημοσίευση.

**Αποποίηση ευθύνης**

Το Exartima παρέχει **εκπαιδευτικό και ενημερωτικό περιεχόμενο** σχετικά με εξαρτήματα και όρους που ακούγονται σε συνεργεία. **Δεν** αποτελεί επαγγελματική συμβουλή για επισκευή, διάγνωση, ασφάλεια ή αγορά ανταλλακτικών.

Το περιεχόμενο **δεν αντικαθιστά** τεχνικό ή τον κατασκευαστή του οχήματός σου. Δεν εγγυόμαστε ότι οι πληροφορίες είναι πλήρεις, ενημερωμένες ή σωστές για κάθε όχημα.

**Δεν φέρουμε ευθύνη** για ζημία, κόστος ή αποτέλεσμα ασφαλείας από τη χρήση αυτής της ιστοσελίδας. Για επισκευές ή αγορές, **ρώτα έναν επαγγελματία**.

**Φωνητική αναζήτηση (προαιρετικά):** Αν χρησιμοποιείς το μικρόφωνο, η φωνή επεξεργάζεται από τον browser/συσκευή σου — **δεν αποθηκεύουμε** ηχητικό από εμάς. Το μικρόφωνο γεμίζει μόνο το πεδίο αναζήτησης.

Χρησιμοποιώντας το Exartima, αποδέχεσαι αυτή την αποποίηση.

### Appendix E: Accessibility launch checklist

- [ ] Keyboard: Home → search → results → part → footer legal → back
- [ ] Consent banner: keyboard-complete; accept and «Συνέχεια χωρίς ανάλυση»; reopen from footer
- [ ] Skip link focuses `#main`
- [ ] axe/Lighthouse: no **critical** a11y issues on home, search, part, disclaimer, privacy
- [ ] 200% zoom on 320px width: no broken layout / horizontal scroll on main flows
- [ ] VoiceOver or TalkBack: search field, result count, part title announced
- [ ] Focus visible on all interactive elements
- [ ] Images have correct `alt` (or decorative `alt=""`)
- [ ] Search has accessible name; results use `aria-live="polite"`
- [ ] Mic button: keyboard + accessible name; works without mouse
- [ ] Color contrast meets AA on text and controls

### Appendix F: Example part page (Greek)

**Μπουζί (μπουζί ανάφλεξης)**

_Εκπαιδευτικό περιεχόμενο — όχι επαγγελματική συμβουλή._ [Αποποίηση ευθύνης](/disclaimer)

**Τι είναι**  
Το μπουζί είναι ένα μικρό εξάρτημα στον κινητήρα που «ανάβει» το μείγμα αέρα–καυσίμου μέσα στον κύλινδρο.

**Τι κάνει**  
Δημιουργεί σπίθα στην κατάλληλη στιγμή ώστε να λειτουργεί ο κινητήρας. Αν είναι φθαρμένο, μπορεί να έχεις δυσλειτουργία, τρεμούλο ή δυσκολία στο φούρνισμα.

**Πού βρίσκεται**  
Στον κινητήρα, ένα σε κάθε κύλινδρο (στα περισσότερα αυτοκίνητα).

**Πότε το ακούς στο συνεργείο**  
Σε service («αλλαγή μπουζιών»), όταν έχεις πρόβλημα ανάφλεξης ή κατανάλωση.

**Έτσι το λένε στο συνεργείο**  
μπουζί · μπουζιά · ντούζες

### Appendix H: Privacy page outline

> **Προσοχή:** Προσαρμόστε και συμβουλευτείτε νομικό σύμβουλο πριν τη δημοσίευση.

**Πολιτική απορρήτου** (`/privacy`) should cover:

1. **Τι συλλέγουμε** — PostHog Cloud EU (explicit events only, μετά από consent; no session replay); normalized όροι αναζήτησης για βελτίωση περιεχομένου. **Sentry** για τεχνικά σφάλματα (όχι analytics, χωρίς consent gate).
2. **Τι δεν συλλέγουμε** — λογαριασμούς, φωνητικό (STT stays in browser per Appendix D).
3. **Νομική βάση / consent** — analytics μόνο μετά από «Αποδοχή»; «Συνέχεια χωρίς ανάλυση» = χωρίς PostHog.
4. **Άλλαξε τις ρυθμίσεις** — control to reopen consent banner.
5. **Retention** — link to PostHog policy; state approximate retention.
6. **Επικοινωνία** — contact for privacy questions.

### Appendix G: Starter part list (~25, v1 `car`)

_Slang-first seed: extend toward **~50** using `docs/content/priority-aliases.md`, not category quotas._

| #   | slug                   | name_el                 | category    | aliases (sample)     |
| --- | ---------------------- | ----------------------- | ----------- | -------------------- |
| 1   | mpouzi                 | Μπουζί                  | kinitiras   | μπουζί, ντούζες      |
| 2   | filtro-aeros           | Φίλτρο αέρα             | kinitiras   | φίλτρο, φιλτρο αερα  |
| 3   | filtro-ladiou          | Φίλτρο λαδιού           | kinitiras   | φίλτρο λαδιού        |
| 4   | imantas-kinitira       | Ιμάντας κινητήρα        | kinitiras   | ιμάντας, τσιέλο      |
| 5   | takakia-frenon         | Τακάκια φρένων          | frena       | τακάκια, φρένα       |
| 6   | diskos-frenou          | Δίσκος φρένου           | frena       | δίσκος, δισκος       |
| 7   | ugro-frenon            | Υγρό φρένων             | frena       | φρένα, υγρό          |
| 8   | amortiser              | Αμορτισέρ               | anarsi      | αμορτισέρ, αμορτισερ |
| 9   | ελατηριο               | Ελατήριο                | anarsi      | ελατήρια             |
| 10  | μπαταρια               | Μπαταρία                | ilektrika   | μπαταρία, μπαταρια   |
| 11  | δυναμό                 | Δυναμό (alternator)     | ilektrika   | δυναμό, δυναμο       |
| 12  | μίζα                   | Μίζα                    | ilektrika   | μίζα, μιζα           |
| 13  | φανάρι-εμπρός          | Φανάρι εμπρός           | ilektrika   | φανάρια, προβολέας   |
| 14  | ψαλίδι-υαλοκαθαριστήρα | Ψαλίδι υαλοκαθαριστήρα  | esoteriko   | ψαλίδια              |
| 15  | εξάτμιση               | Εξάτμιση (καταλύτης)    | exatmisi    | εξάτμιση, καταλύτης  |
| 16  | σιλαντέρ               | Σιλενσιέρ               | exatmisi    | σιλενσιέρ            |
| 17  | συμπλέκτης             | Συμπλέκτης              | metadosi    | κλατς, συμπλεκτης    |
| 18  | σασμάν                 | Σασμάν                  | metadosi    | κιβώτιο              |
| 19  | ιμάντας-χρονισμού      | Ιμάντας χρονισμού       | kinitiras   | ιμάντας, χρονισμός   |
| 20  | αντλία-νερού           | Αντλία νερού            | kinitiras   | αντλία               |
| 21  | ψυγείο-νερού           | Ψυγείο νερού (radiator) | kinitiras   | ψυγείο, ραδιάτορα    |
| 22  | αεροφρένα              | Αεροφρένα               | frena       | αεροφρένα            |
| 23  | ακρόμπαραλο            | Ακρόμπαρλο              | anarsi      | ακρό, μπάρα          |
| 24  | ρουλεμάν-τροχού        | Ρουλεμάν τροχού         | anarsi      | ρουλεμάν             |
| 25  | φίλτρο-καμπίνας        | Φίλτρο καμπίνας         | klimatismos | φίλτρο καμπίνας      |

_Fix typos in slugs when implementing (e.g. use ASCII transliteration consistently)._

---

_End of PRD_
