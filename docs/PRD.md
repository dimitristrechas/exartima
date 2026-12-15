# Exartima — Product Requirements Document

**Version:** 0.5 (Phases 0–6 built)  
**Status:** Phases 0–6 built & verified, running as private preview on Dokploy; `exartima.app` public launch pending domain purchase + post-redesign AA re-check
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

**Evolution:** Originally planned for **cars** first with motorcycles & scooters, garage **tools**, **οικοδομή (construction)**, and **χωράφι (farm)** deferred to later phases; all six domains are now built and launch together.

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

### Non-goals (v1 launch)

- Shopping, prices, suppliers, affiliate links (see [§14](#14-monetization-post-mvp) for optional later models).
- Any monetization UI (ads, donate, sponsors) — deferred until post-MVP ([§14](#14-monetization-post-mvp)).
- Repair guides, torque specs, fitment, OBD, maintenance schedules.
- User accounts, comments, crowdsourced edits.
- `/οροι-συνεργειου` or any separate A–Z garage-terms section.
- Greeklish or fuzzy typo-tolerant search (deferred post-launch).

### Success metrics

| Metric    | Target                                                                                                     |
| --------- | ---------------------------------------------------------------------------------------------------------- |
| Content   | **164 parts across 6 domains** (~87 `car`) seeded & verified; priority alias list covered; images optional |
| Discovery | Median time-to-part <30s from home (n=5)                                                                   |
| Quality   | 4/5 users can explain part after one page (qualitative)                                                    |
| Traffic   | Organic impressions for Greek part + slang (baseline TBD; see [§5.8](#58-seo--sharing))                    |

_Even category coverage is not a launch blocker; priority garage slang drives expansion._

---

## 5. Feature requirements

### 5.1 Homepage

1. **Hero search**: most prominent control (`π.χ. μπουζί ή τακάκια` placeholder); submits to `/search?q=` and offers live autocomplete suggestions (`GET /api/search-suggestions`).
2. **Speech-to-text** — mic beside search ([§5.2.1](#521-speech-to-text-mvp)).
3. **«Ακούγονται συχνά»**: **8 chips** (`HOME_CHIP_TERMS` in `src/shared/chips.ts`, synced with `chip: yes` terms in `docs/content/priority-aliases.md`).
4. **«Διάλεξε τομέα»**: links to `/categories?domain=...` for domains with published parts.
5. **«Προσφάτως προστέθηκαν»**: up to 12 newest `published` parts by `publishedAt` across all domains (non-car and multi-domain items show domain labels).
6. **Secondary:** `car` category links below.

### 5.2 Search

- **Matching:** case-insensitive, **diacritic-insensitive** (ά→α, etc.). No Greeklish or fuzzy substring matching at launch.
- **Autocomplete:** `GET /api/search-suggestions` triggers at `≥2` characters (150ms debounce, max 5 ranked suggestions) in an accessible `role="combobox"` / `role="listbox"` UI.
- **Index:** `name_el`, `aliases_el`, `keywords_el`, `summary_el`, and full text of all part body blocks (precomputed into hidden `search_text_el`). Implemented via **Postgres SQL** with app-layer Greek normalization.
- **Tiered ranking:** alias match → `name_el` → `summary_el` / `keywords_el` → block text. Alias hits appear under **Άμεση αντιστοίχιση όρου**; block-text-only hits under **Σχετικά εξαρτήματα**.
- Same field + STT on `/search`.
- **Disambiguation:** when one slang maps to multiple parts, list **all** alias hits in **Άμεση αντιστοίχιση όρου**, each with `summary_el`, category names, and domain labels when non-car/multi-domain. User picks the correct part.
- **Empty state:** «Δεν το βρήκαμε. Δοκίμασε άλλη λέξη.» plus **«Δημοφιλή όροι συνεργείου»** chips.

#### 5.2.1 Speech-to-text (MVP)

- Web Speech API, `el-GR`; mic on home + search.
- Flow: speak → fill field + announce transcript → **user confirms** search.
- `aria-label`: «Φωνητική αναζήτηση» / «Τέλος φωνητικής αναζήτησης»; hide if unsupported.
- Client-only; privacy note in disclaimer and privacy page (browser/vendor processing).
- Supplemental to typing; keyboard-accessible ([§9](#9-accessibility-wcag-21-aa)).

### 5.3 Shop terms & part pages

- Section **«Έτσι το λένε στο συνεργείο»** on every part (links each alias to `/search?q=...`).
- Body sections render as collapsible `<details>` accordions with **«Πότε το ακούς στο συνεργείο» (`whenYouHear`) first and expanded by default**, followed by **«Τι είναι και τι κάνει»** (`whatIs` + `whatItDoes`) and **«Πού βρίσκεται»** (`where`).
- **«Στείλ’ το σε φίλο»** (`ShareButton`): Web Share API with clipboard-copy fallback.
- **No** `/οροι-συνεργειου` route (ever).
- **`/ο/:alias` short redirect (built):** `src/proxy.ts` rewrites `/ο/:alias` to `/api/alias-redirect/[alias]` → **307** temporary redirect to `/parts/:slug` (1 match), `/search?q=` (multiple), or `404` (none).
- **Related parts on collisions:** when the same term appears in multiple parts’ `aliases_el`, those parts link each other via `relatedParts` (enforced for `seed/` by `tests/seed-lint.test.ts`). Linked parts that share an alias or an alias head word (first word, e.g. «τρόμπα βενζίνης» / «τρόμπα φρένων») show under **«Μην το μπερδέψεις με»**; other `relatedParts` under **«Σχετικά εξαρτήματα»**. A page can show both sections.

### 5.4 Catalog

- Flat categories across 6 domains (26 seeded in `seed/categories.json`; **13 `car` categories**: Φρένα, Ανάφλεξη, Συμπλέκτης, Υαλοκαθαριστήρες, Ανάρτηση, Κινητήρας, Ηλεκτρικά, Εξάτμιση, Μετάδοση, Κλιματισμός, Εσωτερικό, Αμάξωμα, Τιμόνι; plus 13 across moto/scooter, tools, construction, and farmland).
- `/categories` groups categories by domain and provides `?domain=` filter tabs. Domain labels on cards/headers are suppressed when an item belongs strictly to `['car']` (`shouldShowDomainLabels`).
- Canonical URL: `/parts/:partSlug`.

### 5.5 Media

- Images via **Cloudinary** (optional per part; delivered with `f_auto,q_auto,w_800` optimization).
- `image_alt_el` required when image set.
- Images are optional and not a launch blocker. A part without an image renders no image area: no fallback icon or placeholder.

### 5.6 Legal, privacy & trust (launch blockers)

- **`/disclaimer`** — educational liability; footer link on **every** public page.
- **`/privacy`**: PostHog disclosure, Sentry disclosure, content-report IP hashing disclosure, voice disclosure, and consent controls (**«Άλλαξε τις ρυθμίσεις απορρήτου»**); footer link on **every** public page.
- **`/about`**: brief project overview + link to `/disclaimer`.
- **Footer (all public pages):** Αποποίηση ευθύνης · Πολιτική απορρήτου · Σχετικά · «Ρυθμίσεις απορρήτου» (reopens the consent banner).
- **Consent banner (MVP):** strict **opt-in** before PostHog loads; **«Αποδοχή»** / **«Συνέχεια χωρίς ανάλυση»** (equals reject); choice in `localStorage` (`exartima-consent`); user can change anytime from the footer or privacy page.
- Part pages: one-liner educational disclaimer («Εκπαιδευτικό περιεχόμενο, δεν αντικαθιστά επίσκεψη σε συνεργείο.») linking to `/disclaimer`.
- Disclaimer example: [Appendix D](#appendix-d-legal-disclaimer-greek). Privacy page outline: [Appendix H](#appendix-h-privacy-page-outline).

### 5.7 Content flags (built)

- «Βρήκες λάθος;» (`ReportForm`) on every part page; issue types: `name`, `description`, `image`, `category_domain`, plus optional comment (`<= 2000` chars).
- Submits to `POST /api/reports` (in-memory rate limit: 5 requests / 10 min per HMAC-SHA256 hash of `cf-connecting-ip` / `x-forwarded-for`, keyed by `PAYLOAD_SECRET`).
- Writes to Payload `content_reports` via Local API (`create: () => false` externally); developer triage in `/admin`.

### 5.8 SEO & sharing

- Per-route Greek `<title>` and meta `description` (from `name_el` + `summary_el`).
- Auto-generated `sitemap.xml` for published parts and categories; `robots.txt` allows crawl on production.
- **Open Graph** tags (title, description, image: part image or default OG image).
- `NEXT_PUBLIC_NOINDEX=true` forces `noindex` on any non-production deploy target.
- JSON-LD structured data: deferred post-MVP.

---

## 6. Content model (Payload CMS)

**Authoring:** Payload `/admin` on **production** (`exartima.app/admin`), guarded by **Cloudflare Access** + Payload login; single developer account. Local dev has its own DB and admin (sandbox). Not git-only (Keystatic out).

**Source of truth:** the **production database** is canonical for content. Git seed files under `seed/` plus `docs/content/priority-aliases.md` **add new slugs**: each new slug in `seed/` is imported **once**, automatically on deploy (`SEED_ON_BOOT=1`, after migrations); `seed_imports` ledger means existing docs are never overwritten and deleted docs stay deleted ([§10.5](#105-deploy--environments)).

### Collection: `parts`

| Field            | Required    | Notes                                                                                                                   |
| ---------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------- |
| `slug`           | yes         | Stable ASCII id, e.g. `mpouzi`                                                                                          |
| `name_el`        | yes         | Official Greek name                                                                                                     |
| `summary_el`     | yes         | ≤160 chars; also search disambiguator                                                                                   |
| `body`           | yes         | **Blocks** (all 4 required on publish): `whatIs`, `whatItDoes`, `where`, `whenYouHear`: Lexical rich text; friend tone  |
| `domains`        | yes         | Default `["car"]`; see enum                                                                                             |
| `categories`     | yes         | Relation (`hasMany`); ≥1 required on publish                                                                            |
| `aliases_el`     | yes         | `text hasMany` array of shop terms                                                                                      |
| `keywords_el`    | no          | `text hasMany` extra search terms                                                                                       |
| `image`          | no          | Upload → `media` (Cloudinary via plugin when configured)                                                                |
| `image_alt_el`   | conditional | Required if `image` is set                                                                                              |
| `search_text_el` | auto        | Hidden field rebuilt on `beforeChange` for Postgres search                                                              |
| `relatedParts`   | conditional | Reciprocal links expected when alias overlaps another part ([§5.3](#53-shop-terms--part-pages); checked in `seed-lint`) |
| `_status`        | yes         | Payload drafts/versions (`draft` \| `published`)                                                                        |
| `publishedAt`    | auto        | Set on first publish                                                                                                    |

### Collection: `categories`

| Field                          | Required                          |
| ------------------------------ | --------------------------------- |
| `slug`, `name_el`, `domains`   | yes                               |
| `description_el`, `sort_order` | no (`sort_order` defaults to `0`) |

Other active collections: `media`, `content_reports`, `seed_imports` (hidden boot-seed ledger), and `users`. Full schema: [docs/agent/payload-schema.md](agent/payload-schema.md).

### Domain enum (all six active at launch)

| Slug           | Greek label          | Phase |
| -------------- | -------------------- | ----- |
| `car`          | Αυτοκίνητο           | 1     |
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
/categories           → Categories (grouped by domain; `?domain=` filters)
/categories/:slug     → Parts in category
/parts/:slug          → Part detail
/search?q=            → Search
/about                → About
/disclaimer           → Disclaimer (required)
/privacy              → Privacy + consent controls (required)
/ο/:alias             → 307 → part, /search?q=, or 404 (via src/proxy.ts)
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

| Area            | Decision                                                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| App             | Next.js App Router + Payload 3 (embedded monolith)                                                                                         |
| Runtime         | **Node 26 LTS** (`.nvmrc`); TypeScript **`strict: true`**                                                                                  |
| Rendering       | **SSR** on every request (`force-dynamic`)                                                                                                 |
| Data reads      | **Payload Local API** for pages; **Postgres SQL** for search only                                                                          |
| Search          | Diacritic-normalized, tiered ranking in **Postgres SQL** ([§5.2](#52-search))                                                              |
| DB              | **Postgres 19**: one Dokploy service (`exartima-db`, DB `exartima_prod`); local dev uses its own `docker-compose` DB                       |
| Hosting         | **Single Hetzner VPS (ARM64)** · **Dokploy** + Traefik · one application (`exartima-prod`)                                                 |
| Edge            | **Cloudflare** proxy (Full strict TLS); cache static assets only                                                                           |
| Domains         | `exartima.app` (prod only; running on Dokploy preview URL until purchased)                                                                 |
| Images          | Cloudinary (+ Payload plugin)                                                                                                              |
| Analytics       | **PostHog Cloud EU** on production only, after consent (currently `consent_accepted` only); no Umami                                       |
| Errors / uptime | **Sentry** (`tracesSampleRate: 0`, no PII); **Uptime Kuma** → `/api/health`                                                                |
| CSS             | Native CSS + CSS Modules; no Tailwind/CSS-in-JS                                                                                            |
| Admin           | `/admin` on prod behind **Cloudflare Access** (+ `/api/users`, `/api/graphql`, `/api/graphql-playground`); local admin on local DB         |
| Deploy          | **GitHub Actions** (`ubuntu-24.04-arm`) → public **GHCR** (`:prod`) → Dokploy webhook ([§10.5](#105-deploy--environments))                 |
| Tests           | **Vitest** unit/integration (search, seed lint, version sync); **agent-browser** for local UI checks                                       |
| Git & tooling   | **GitHub Flow**, **Conventional Commits**, **Lefthook**, **Biome**, **Renovate** (see [docs/agent/git-workflow.md](agent/git-workflow.md)) |

### 10.1 Git & branching

**Strategy:** [GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow). `main` is deployable; feature/fix branches (`feat/...`, `fix/...`) merge via PR after CI green. Avoid committing directly to `main` for feature work.

### 10.2 Commits

**Format:** [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`, `ci:`; optional scope like `feat(search): …`).

### 10.3 Git hooks (Lefthook)

Committed [lefthook.yml](../lefthook.yml) runs Biome on staged files (`pre-commit`) and `pnpm lint && pnpm typecheck && pnpm test` (`pre-push`). Install via `lefthook install`; never bypass with `--no-verify` unless explicitly asked.

### 10.4 Lint & format

**Decision:** [**Biome**](https://biomejs.dev/) (`biome.json`, `pnpm lint` → `biome check .`, `pnpm format` → `biome check --write .`) instead of ESLint+Prettier (`next lint` is removed in modern Next.js). Not a substitute for WCAG 2.1 AA ([§9](#9-accessibility-wcag-21-aa), [docs/agent/a11y-aa.md](agent/a11y-aa.md)).

### 10.5 Deploy & environments

| Environment    | Branch | Dokploy app     | Hostname         | GHCR tag | DB                     | Seed                 | Analytics               |
| -------------- | ------ | --------------- | ---------------- | -------- | ---------------------- | -------------------- | ----------------------- |
| **Production** | `main` | `exartima-prod` | `exartima.app`   | `:prod`  | `exartima_prod`        | `SEED_ON_BOOT=1`     | PostHog (after consent) |
| **Local**      | any    | —               | `localhost:3005` | —        | local `docker-compose` | `pnpm seed --update` | None                    |

No staging environment. Prod and local are **fully separate** databases. Prod content is edited in prod `/admin`; pending migrations and unseen `seed/` slugs apply automatically on container boot (`SEED_ON_BOOT=1`, `seed_imports` ledger).

**Backups:** Dokploy scheduled daily `pg_dump` of `exartima_prod` → Cloudflare R2 (14 retained).

**PostHog (production only):** load SDK **only after** consent. **No** session replay, **no** autocapture, anonymous users. Currently captures `consent_accepted` only (search/part event telemetry deferred post-launch); disclosed on `/privacy`.

**Sentry:** client + server + edge error reporting (`tracesSampleRate: 0`, PII disabled); not consent-gated; disclosed on `/privacy`.

**Uptime Kuma:** monitor `GET /api/health` on `exartima.app` (checks Postgres reachability and `POSTGRES_MAJOR`).

Full runbook: [docs/agent/deploy-hetzner.md](agent/deploy-hetzner.md).

### Environment variables (names only)

```
DATABASE_URI=
PAYLOAD_SECRET=
NEXT_PUBLIC_SITE_URL=
SITE_URL=
NEXT_PUBLIC_NOINDEX=
NOINDEX=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=
SENTRY_DSN=
NEXT_PUBLIC_SENTRY_DSN=
ADMIN_DISABLED=
SEED_ON_BOOT=
```

---

## 11. Roadmap

| Phase       | Scope                                                                                                         | Status                                                                   |
| ----------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| **0**       | PRD, AGENTS.md, docs/agent, harness skills/agents                                                             | **Complete**                                                             |
| **1 (MVP)** | App, ~50 slang-first car parts, search, STT, privacy/consent, PostHog, WCAG 2.1 AA                            | **Built**: Phase 1 AA baseline passed 2026-08-26; re-check before launch |
| **2**       | Content flags (`content_reports`), `/ο/` redirects, expanded car corpus (~87 parts)                           | **Built + verified**: ships at launch                                    |
| **3**       | Moto/scooter + domain filter                                                                                  | **Built + verified**: ships at launch                                    |
| **4**       | Tools (`tool`)                                                                                                | **Built + verified**: ships at launch                                    |
| **5**       | Construction (`construction`)                                                                                 | **Built + verified**: ships at launch                                    |
| **6**       | Farm (`farmland`)                                                                                             | **Built + verified**: ships at launch                                    |
| **7+**      | Optional: make/model, diagrams, cloud STT                                                                     | Future                                                                   |
| **8**       | Monetization pilot: voluntary support first; ads only if traffic justifies ([§14](#14-monetization-post-mvp)) | Future                                                                   |

Human-facing summary: [README.md](../README.md#product-phase).

---

## 12. Risks & open questions

- Solo author content velocity and keeping prod `/admin` edits vs `seed/` aligned.
- Wrong alias mapping → mitigated by `relatedParts` on collisions, `seed-lint`, and «Βρήκες λάθος;» (`content_reports`).
- STT Greek accuracy varies by browser.
- Legal text: adapt Appendix D and `/privacy` (plus configure `privacy@exartima.app` mail routing before public launch); consider counsel before scale.
- Monetization vs trust: ads or sponsors near educational copy can feel like upsell; keep editorial firewall ([§14](#14-monetization-post-mvp)).
- **Content evidence tiers (accepted 2026-08, research-based):** term evidence for aliases/`name_el` is tiered — **A** lexicographic/academic/journalistic (motori.gr glossary, ELETO terminology papers, Glavopoulos glossary, ΤΕΕ/ΕΛΟΤ, translatum); **A2** commercial taxonomies (Skroutz category tree, TecDoc-derived EL catalogs — strongest anchor for canonical `name_el`); **B** live usage (forums: autoin.gr etc., enthusiast blogs, Car.gr/used-parts listing titles, Skroutz search autocomplete as demand signal). Corroboration across tiers > single source; listings are count-with-threshold evidence only (AI-generated titles and copy-paste artifacts exist in the wild); copyrighted text is used for scoring, never republished. **Cypriot dialect variants are excluded entirely** (all phases, not just v1) — target register is mainland ΚΝΕ.
- **Resolved:** decoder-first north star; all six domains launch together; Postgres 19; `exartima.app` only (staging removed 2026-11); hybrid git seed; Dokploy + Traefik on single ARM64 Hetzner VPS; GHCR image deploy (no VPS build); scheduled `pg_dump` to R2; Cloudflare Full strict; SSR; Payload Local API + Postgres SQL search; Node 26 LTS; prod `/admin` behind Cloudflare Access; prod DB canonical, separate local DB; seed new slugs on boot; Sentry + Uptime Kuma; PostHog Cloud EU + consent banner; `/ο/:alias` 307 redirects; `content_reports` + `/api/reports`; tiered search; GitHub Flow, Conventional Commits, Lefthook, Biome, Vitest, Renovate.
- **Deferred (post-launch / not blocking preview):** Greeklish/fuzzy search, PostHog search/part event telemetry (`search_submitted`, `search_no_results`, `part_viewed`, etc.), JSON-LD, heavy real photography, **LLM-assisted term-extraction/suggestion pipeline with admin review**.
- **Pre-launch blockers (`exartima.app` cutover):** domain purchase + DNS/Cloudflare setup, `privacy@exartima.app` email routing, and updated WCAG 2.1 AA re-check covering post-Phase-1 UI changes.

---

## 13. For AI implementers (Cursor · Codex · Claude Code · OpenCode)

**Current phase:** Phases 0–6 built & verified; status table in [README.md](../README.md#product-phase).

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

All browser-based verification runs through the **agent-browser** CLI against `http://localhost:3005`. See the `exartima-ui-check` skill and [agent/ui-check.md](agent/ui-check.md).

### MVP build record

The original 16-step build sequence is complete; full step checklists are archived in [docs/agent/mvp-build-order.md](agent/mvp-build-order.md).

### Definition of done (current release scope)

| Feature         | Done when                                                                                                                                                              |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Search          | Diacritic-insensitive; `/api/search-suggestions` combobox; tiered ranking; grouped disambiguation; empty state + chips; `aria-live`                                    |
| STT             | Mic works or hidden; fills field; user confirms; disclaimer + privacy mention voice                                                                                    |
| Part page       | h1; `<details>` sections (`whenYouHear` first, then `overview`, `where`); aliases; `ShareButton`; related sections; `ReportForm`; disclaimer microcopy; optional image |
| Home            | Search dominant; 8 popular chips («Ακούγονται συχνά»); domain picker; up to 12 recent parts; `car` categories                                                          |
| Legal / privacy | Footer links everywhere; consent banner; `/privacy` with change-consent + accurate disclosures                                                                         |
| Analytics       | PostHog prod only, after opt-in (`consent_accepted`); no local script                                                                                                  |
| Observability   | Sentry errors (no PII); `/api/health` monitored on prod                                                                                                                |
| SEO             | Titles, descriptions, sitemap, OG; `NOINDEX` / `NEXT_PUBLIC_NOINDEX` support                                                                                           |
| Admin & Seed    | Single user; publish sets `publishedAt`; new `seed/` slugs imported once on boot (`seed_imports`)                                                                      |
| Content         | 164 seeded parts across 6 domains; all [priority-aliases.md](content/priority-aliases.md) terms resolve; collision `relatedParts` pass `seed-lint`                     |

### Launch gate (`exartima.app`)

All rows in the Definition of done table above, `privacy@exartima.app` email routing, Cloudflare Access on admin routes, plus updated WCAG 2.1 AA pass ([docs/agent/a11y-aa.md](agent/a11y-aa.md)). Not required for launch: Greeklish/fuzzy search, PostHog query telemetry, JSON-LD.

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

Canonical schema & hooks: [docs/agent/payload-schema.md](agent/payload-schema.md).

```typescript
// Implemented across src/payload.config.ts and src/collections/*.ts
type Domain = 'car' | 'motorcycle' | 'scooter' | 'tool' | 'construction' | 'farmland';

// parts: slug, name_el, summary_el, body (blocks: whatIs, whatItDoes, where, whenYouHear),
//   domains[], categories (hasMany), aliases_el (text hasMany), keywords_el (text hasMany),
//   image, image_alt_el, search_text_el (hidden), relatedParts, _status, publishedAt
// categories: slug, name_el, description_el?, sort_order, domains[]
// media: alt, upload (Cloudinary adapter when configured)
// content_reports: part, issue_types[], message?, page_url?, status, admin_notes?, reporter_ip_hash
// seed_imports: key (hidden boot-seed ledger)
// users: Payload auth collection
```

### Appendix B: Sample part record _(historical Phase 1 example)_

_Note: Live seeded `mpouzi` in [seed/parts.json](../seed/parts.json) uses `categories: ["anaptixi"]`, `aliases_el: ["μπουζί", "μπουζιά"]`, and Payload's `_status`._

```json
{
  "slug": "mpouzi",
  "name_el": "Μπουζί (μπουζί ανάφλεξης)",
  "summary_el": "Μικρό εξάρτημα που ανάβει το καύσιμο στον κύλινδρο — το ακούς συχνά σε service.",
  "body": {
    "whatIs": "Το μπουζί είναι ένα μικρό εξάρτημα στον κινητήρα που «ανάβει» το μείγμα αέρα–καυσίμου μέσα στον κύλινδρο.",
    "whatItDoes": "Δημιουργεί σπίθα στην κατάλληλη στιγμή ώστε να λειτουργεί ο κινητήρας.",
    "where": "Στον κινητήρα, ένα σε κάθε κύλινδρο (στα περισσότερα αυτοκίνητα).",
    "whenYouHear": "Σε service («αλλαγή μπουζιών»), όταν έχεις πρόβλημα ανάφλεξης ή κατανάλωση."
  },
  "domains": ["car"],
  "categories": ["kinitiras"],
  "aliases_el": ["μπουζί", "μπουζιά", "ντούζες"],
  "keywords_el": ["spark plug"],
  "_status": "published",
  "publishedAt": "2026-05-23T12:00:00.000Z",
  "image_alt_el": "Μπουζί ανάφλεξης για κινητήρα αυτοκινήτου"
}
```

Full page copy example: [Appendix F](#appendix-f-example-part-page-greek).

### Appendix C: UI copy examples

_Updated strings live in `src/app/` and `src/components/`; table below lists current UI alongside PRD baseline._

| Context                   | Current UI / baseline copy                                                               |
| ------------------------- | ---------------------------------------------------------------------------------------- |
| Search placeholder        | Hero: `π.χ. μπουζί ή τακάκια` · Inline: `Ψάξε εξάρτημα ή όρο που άκουσες στο συνεργείο…` |
| Search empty              | `Δεν το βρήκαμε. Δοκίμασε άλλη λέξη.`                                                    |
| STT button `aria-label`   | `Φωνητική αναζήτηση` / `Τέλος φωνητικής αναζήτησης`                                      |
| STT transcript prompt     | `Άκουσα: «…». Πάτησε Αναζήτηση για να συνεχίσεις.`                                       |
| Recent heading            | `Προσφάτως προστέθηκαν`                                                                  |
| Aliases heading           | `Έτσι το λένε στο συνεργείο`                                                             |
| Part disclaimer           | `Εκπαιδευτικό περιεχόμενο, δεν αντικαθιστά επίσκεψη σε συνεργείο.`                       |
| Consent accept            | `Αποδοχή`                                                                                |
| Consent continue without  | `Συνέχεια χωρίς ανάλυση`                                                                 |
| Privacy settings (footer) | `Ρυθμίσεις απορρήτου`                                                                    |
| Related (shared term)     | `Μην το μπερδέψεις με`                                                                   |
| Related (other)           | `Σχετικά εξαρτήματα`                                                                     |
| 404                       | `Δεν βρήκαμε αυτή τη σελίδα.`                                                            |
| Skip link                 | `Παράλειψη στο κύριο περιεχόμενο`                                                        |

### Appendix D: Legal disclaimer (Greek)

> **Προσοχή:** Προσαρμόστε και συμβουλευτείτε νομικό σύμβουλο πριν τη δημοσίευση.

**Αποποίηση ευθύνης**

Το exartima.app παρέχει **εκπαιδευτικό και ενημερωτικό περιεχόμενο** σχετικά με εξαρτήματα και όρους που ακούγονται σε συνεργεία. **Δεν** αποτελεί επαγγελματική συμβουλή για επισκευή, διάγνωση, ασφάλεια ή αγορά ανταλλακτικών.

Το περιεχόμενο **δεν αντικαθιστά** τεχνικό ή τον κατασκευαστή του οχήματός σου. Δεν εγγυόμαστε ότι οι πληροφορίες είναι πλήρεις, ενημερωμένες ή σωστές για κάθε όχημα.

**Δεν φέρουμε ευθύνη** για ζημία, κόστος ή αποτέλεσμα ασφαλείας από τη χρήση αυτής της ιστοσελίδας. Για επισκευές ή αγορές, **ρώτα έναν επαγγελματία**.

**Φωνητική αναζήτηση (προαιρετικά):** Αν χρησιμοποιείς το μικρόφωνο, η φωνή επεξεργάζεται από τον browser/συσκευή σου — **δεν αποθηκεύουμε** ηχητικό από εμάς. Το μικρόφωνο γεμίζει μόνο το πεδίο αναζήτησης.

Χρησιμοποιώντας το exartima.app, αποδέχεσαι αυτή την αποποίηση.

### Appendix E: Accessibility launch checklist

Canonical launch checklist: [docs/agent/a11y-aa.md](agent/a11y-aa.md). Latest audit & re-check scope: [docs/a11y-launch-gate-report.md](a11y-launch-gate-report.md).

### Appendix F: Example part page (Greek)

_Illustrative copy: live template renders `<details>` accordions with «Πότε το ακούς στο συνεργείο» first and open by default, followed by «Τι είναι και τι κάνει» and «Πού βρίσκεται»._

**Μπουζί (μπουζί ανάφλεξης)**

_Εκπαιδευτικό περιεχόμενο, δεν αντικαθιστά επίσκεψη σε συνεργείο._ [Αποποίηση ευθύνης](/disclaimer).

**Πότε το ακούς στο συνεργείο**  
Σε service («αλλαγή μπουζιών»), όταν έχεις πρόβλημα ανάφλεξης ή κατανάλωση.

**Τι είναι και τι κάνει**  
Το μπουζί είναι ένα μικρό εξάρτημα στον κινητήρα που «ανάβει» το μείγμα αέρα–καυσίμου μέσα στον κύλινδρο. Δημιουργεί σπίθα στην κατάλληλη στιγμή ώστε να λειτουργεί ο κινητήρας. Αν είναι φθαρμένο, μπορεί να έχεις δυσλειτουργία, τρεμούλο ή δυσκολία στο φούρνισμα.

**Πού βρίσκεται**  
Στον κινητήρα, ένα σε κάθε κύλινδρο (στα περισσότερα αυτοκίνητα).

**Έτσι το λένε στο συνεργείο**  
μπουζί · μπουζιά

### Appendix G: Original Phase 1 starter list (~25 historical sketch)

_Historical Phase 1 sketch: canonical seeded corpus (164 parts across 26 categories and 6 domains) lives in [seed/parts.json](../seed/parts.json), [seed/categories.json](../seed/categories.json), and [docs/content/priority-aliases.md](content/priority-aliases.md)._

| #   | slug                     | name_el                 | category    | aliases (sample)     |
| --- | ------------------------ | ----------------------- | ----------- | -------------------- |
| 1   | mpouzi                   | Μπουζί                  | kinitiras   | μπουζί, ντούζες      |
| 2   | filtro-aeros             | Φίλτρο αέρα             | kinitiras   | φίλτρο, φιλτρο αερα  |
| 3   | filtro-ladiou            | Φίλτρο λαδιού           | kinitiras   | φίλτρο λαδιού        |
| 4   | imantas-kinitira         | Ιμάντας κινητήρα        | kinitiras   | ιμάντας, τσιέλο      |
| 5   | takakia-frenon           | Τακάκια φρένων          | frena       | τακάκια, φρένα       |
| 6   | diskos-frenou            | Δίσκος φρένου           | frena       | δίσκος, δισκος       |
| 7   | ugro-frenon              | Υγρό φρένων             | frena       | φρένα, υγρό          |
| 8   | amortiser                | Αμορτισέρ               | anarsi      | αμορτισέρ, αμορτισερ |
| 9   | elatirio                 | Ελατήριο                | anarsi      | ελατήρια             |
| 10  | mpataria                 | Μπαταρία                | ilektrika   | μπαταρία, μπαταρια   |
| 11  | dynamo                   | Δυναμό (alternator)     | ilektrika   | δυναμό, δυναμο       |
| 12  | miza                     | Μίζα                    | ilektrika   | μίζα, μιζα           |
| 13  | fanari-empros            | Φανάρι εμπρός           | ilektrika   | φανάρια, προβολέας   |
| 14  | psalidi-yalokatharistira | Ψαλίδι υαλοκαθαριστήρα  | esoteriko   | ψαλίδια              |
| 15  | exatmisi                 | Εξάτμιση (καταλύτης)    | exatmisi    | εξάτμιση, καταλύτης  |
| 16  | silencer                 | Σιλενσιέρ               | exatmisi    | σιλενσιέρ            |
| 17  | symplektis               | Συμπλέκτης              | metadosi    | κλατς, συμπλεκτης    |
| 18  | sasman                   | Σασμάν                  | metadosi    | κιβώτιο              |
| 19  | imantas-xronismou        | Ιμάντας χρονισμού       | kinitiras   | ιμάντας, χρονισμός   |
| 20  | antlia-nerou             | Αντλία νερού            | kinitiras   | αντλία               |
| 21  | psygeio-nerou            | Ψυγείο νερού (radiator) | kinitiras   | ψυγείο, ραδιάτορα    |
| 22  | aerofrena                | Αεροφρένα               | frena       | αεροφρένα            |
| 23  | akromparalo              | Ακρόμπαρο               | anarsi      | ακρό, μπάρα          |
| 24  | rouleman-trohou          | Ρουλεμάν τροχού         | anarsi      | ρουλεμάν             |
| 25  | filtro-kabinas           | Φίλτρο καμπίνας         | klimatismos | φίλτρο καμπίνας      |

### Appendix H: Privacy page outline

> **Προσοχή:** Προσαρμόστε και συμβουλευτείτε νομικό σύμβουλο πριν τη δημοσίευση.

**Πολιτική απορρήτου** (`/privacy`) covers:

1. **Τι συλλέγουμε**: PostHog Cloud EU (μετά από consent, no session replay/autocapture, προς το παρόν καταγράφει μόνο την αποδοχή συναίνεσης); **Sentry** για τεχνικά σφάλματα (όχι analytics, χωρίς consent gate); αναφορές **«Βρήκες λάθος;»** (τύπος προβλήματος, προαιρετικό μήνυμα, URL σελίδας, και HMAC-SHA256 hash της IP για περιορισμό κατάχρησης).
2. **Τι δεν συλλέγουμε**: λογαριασμούς χρήστη, ηχητικό φωνητικής αναζήτησης (Web Speech API στον browser).
3. **Συναίνεση**: analytics μόνο μετά από «Αποδοχή»; «Συνέχεια χωρίς ανάλυση» = χωρίς PostHog.
4. **Άλλαξε τις ρυθμίσεις απορρήτου**: control to reopen consent banner.
5. **Διατήρηση δεδομένων**: link to PostHog policy; approximate retention (~12 μήνες).
6. **Επικοινωνία**: `privacy@exartima.app`.

---

_End of PRD_
