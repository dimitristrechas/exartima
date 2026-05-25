# Exartima — Product Requirements Document

**Version:** 0.2 (Phase 1)  
**Status:** MVP in progress — Phase 0 (PRD + agent toolkit) complete  
**Canonical agent entry:** [AGENTS.md](../AGENTS.md)

---

## 1. Overview & vision

**One-liner (Greek-facing):**  
*Εξάρτημα — μάθε τα ανταλλακτικά του αυτοκινήτου σου και κατάλαβε τι σου λέει το συνεργείο.*

**Problem:** Greek drivers often hear informal or technical terms at garages (“μπουζί”, “δίσκος”, “ψαλίδι”) without knowing the official part name, what it does, or whether it matters for their car.

**Solution:** A free-at-launch, Greek-first web reference that:

1. Lists **common universal parts** with short explanations and optional photos.
2. Lets users **look up slang/shop terms** and land on the correct part entry.

**Positioning:** Educational reference (Wikipedia-for-parts-lite). Not e-commerce, not repair instructions, not VIN-specific fitment in v1.

**Brand voice:** Direct and friendly — like explaining to a friend in the garage. Plain Greek, **εσύ**, short sentences. See [§8 Brand & language](#8-brand--language).

**Evolution:** Start with **cars**; later motorcycles & scooters, garage **tools**, **οικοδομή (construction)**, **χωράφι (farm)** — schema supports all from day 1.

---

## 2. Problem statement

Users leave the συνεργείο with unfamiliar words on an invoice or in conversation. Existing resources are often English-heavy, too technical, or tied to shopping. Exartima explains **what the part is**, **what it does**, and **how people name it in the shop** — in Greek, on mobile, at the moment they need it.

---

## 3. Users & personas

| Persona | Need | Success moment |
|---------|------|----------------|
| **Νέος οδηγός** | Decode what the mechanic said | Finds “μπουζί” → spark plug + plain explanation |
| **DIY-curious** | Learn what parts exist and do | Browses “Φρένα” → understands pad vs disc |
| **Έμπορος/συνεργείο (secondary)** | Quick term reminder | Uses search; not primary in v1 |

**Assumptions:**

- Mobile-first; Greek UI only in v1.
- Universal/common parts (not make/model-specific in v1).
- v1 domain: `car` only.
- Single author (developer); no editorial review in v1.

---

## 4. Goals, non-goals & success metrics

### Goals (v1)

- Find any supported part via browse, search, or slang alias.
- Each part page answers: *Τι είναι; Τι κάνει; Πού βρίσκεται (απλά); Πότε ακούς γι’ αυτό στο συνεργείο;*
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

| Metric | Target |
|--------|--------|
| Content | ≥80 parts, ≥150 aliases, ≥90% with image or placeholder |
| Discovery | Median time-to-part <30s from home (n=5) |
| Quality | 4/5 users can explain part after one page (qualitative) |
| Traffic | Organic impressions for Greek part + slang (baseline TBD) |

---

## 5. Feature requirements

### 5.1 Homepage

1. **Hero search** — most prominent control; placeholder e.g. «Ψάξε εξάρτημα ή όρο που άκουσες στο συνεργείο…»; submits to `/αναζήτηση?q=`.
2. **Speech-to-text** — mic beside search ([§5.2.1](#521-speech-to-text-mvp)).
3. **«Προσφάτως προστέθηκαν»** — 8–12 newest `published` parts by `publishedAt`.
4. **Secondary:** category links; optional «Δημοφιλή όροι συνεργείου» chips.

### 5.2 Search

- Index: `name_el`, `aliases_el`, `keywords_el`, `summary_el`, `description_el`.
- Same field + STT on `/αναζήτηση`.
- Results: **Άμεση αντιστοίχιση όρου** vs **Σχετικά εξαρτήματα**.
- Empty: «Δεν το βρήκαμε — δοκίμασε άλλη λέξη.»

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
- Optional `/ο/:aliasSlug` → 301 to part (nice-to-have).
- Disambiguation when one slang maps to multiple parts.

### 5.4 Catalog

- Flat categories (v1 `car`): Κινητήρας, Φρένα, Ανάρτηση, Ηλεκτρικά, Καρόσσι, Εξάτμιση, Μετάδοση, Κλιματισμός, Εσωτερικό.
- Part cards: name, teaser, thumbnail or placeholder.
- Canonical URL: `/εξαρτήματα/:partSlug`.

### 5.5 Media

- Images via **Cloudinary** (optional per part).
- `image_alt_el` required when image set.
- Placeholder when no image (category icon / neutral SVG).

### 5.6 Legal & trust (launch blockers)

- **`/αποποίηση-ευθύνης`** — footer link on **every** public page.
- **`/σχετικά`** — minimal OK.
- Optional one-liner on part pages linking to disclaimer.
- Full example text: [Appendix D](#appendix-d-legal-disclaimer-greek).

### 5.7 Content flags (Phase 2+)

- «Βρήκες λάθος;» on part pages; types: `name`, `description`, `image`, `category_domain`.
- Payload `content_reports`; developer triage in `/admin`.
- Phases 3–6 extend to other domains.

---

## 6. Content model (Payload CMS)

**Authoring:** Payload `/admin` on Hetzner; single developer account. Not git-only (Keystatic out).

### Collection: `parts`

| Field | Required | Notes |
|-------|----------|-------|
| `slug` | yes | Stable id, e.g. `mpouzi` |
| `name_el` | yes | Official Greek name |
| `summary_el` | yes | ≤160 chars |
| `description_el` | yes | Rich text; friend tone |
| `domains` | yes | Default `["car"]`; see enum |
| `categories` | yes | Relation; ≥1 |
| `aliases_el` | yes | Array of shop terms |
| `keywords_el` | no | Extra search |
| `image` | no | Cloudinary via plugin |
| `image_alt_el` | conditional | Required if image |
| `relatedParts` | no | Relation |
| `status` | yes | `draft` \| `published` |
| `publishedAt` | yes | On first publish |

### Collection: `categories`

| Field | Required |
|-------|----------|
| `slug`, `name_el`, `description_el`, `sort_order` | yes |
| `domains` | yes |

### Domain enum

| Slug | Greek label | Phase |
|------|---------------|-------|
| `car` | Αυτοκίνητο | v1 |
| `motorcycle` | Μοτοσυκλέτα | 3 |
| `scooter` | Σκούτερ | 3 |
| `tool` | Εργαλεία (συνεργείο) | 4 |
| `construction` | Οικοδομή | 5 |
| `chorafi` | Χωράφι (φάρμα) | 6 |

`chorafi` = **farm** (αγροτικά), not abstract “field”.

### Disambiguation examples (document in content)

| Term | May mean | Action |
|------|----------|--------|
| δίσκος | Brake disc vs clutch disc | Separate entries + related links |
| σωλήνας | Brake line vs fuel line vs farm hose | Domain-specific entries |
| φίλτρο | Air / oil / fuel / cabin | Separate entries |

---

## 7. Information architecture

### Sitemap (v1)

```
/                          → Home
/κατηγορίες                → Categories
/κατηγορίες/:slug          → Parts in category
/εξαρτήματα/:slug          → Part detail
/αναζήτηση?q=              → Search
/σχετικά                   → About
/αποποίηση-ευθύνης         → Legal (required)
/ο/:alias                  → Optional 301 → part
```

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
- Contrast ≥4.5:1 text; `prefers-reduced-motion` respected.

Payload `/admin`: default UI; custom a11y out of scope v1.

---

## 10. Infrastructure, tooling & styling

| Area | Decision |
|------|----------|
| App | Next.js + Payload 3 on Hetzner VPS |
| DB | SQLite (MVP) or Postgres |
| Images | Cloudinary (+ Payload plugin) |
| Analytics | Umami (async script) |
| CSS | Native CSS + CSS Modules; no Tailwind/CSS-in-JS |
| Admin | `/admin`; recommend `staging.*` for edits |
| Git workflow | **GitHub Flow** (see [§10.1](#101-git--branching)) |
| Commits | **Conventional Commits** — `feat: …` pattern (see [§10.2](#102-commits)) |
| Git hooks | **Lefthook** — pre-commit + pre-push (see [§10.3](#103-git-hooks-lefthook)) |
| Lint & format | **Biome** (see [§10.4](#104-lint--format)) |

### 10.1 Git & branching

**Strategy:** [GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow).

| Rule | Detail |
|------|--------|
| Default branch | `main` — always deployable |
| Feature work | Branch from `main`, e.g. `feat/homepage-search`, `fix/search-aria-live` |
| Integration | Open a PR into `main`; review + CI green before merge |
| Releases | Tag or deploy from `main` (no long-lived `develop` in v1) |
| Hotfixes | Short branch from `main` → PR → merge → deploy |

Agents and humans: do not commit directly to `main` for feature work; use a branch and PR unless the user explicitly requests otherwise.

### 10.2 Commits

**Format:** [Conventional Commits](https://www.conventionalcommits.org/) — lowercase type, colon, space, imperative summary:

```
feat: add hero search on homepage
fix: correct aria-live region on search results
docs: document lefthook setup in AGENTS.md
chore: bump payload dependency
```

| Type | Use for |
|------|---------|
| `feat` | New user-facing capability |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `chore` | Tooling, deps, config (no product behavior change) |
| `refactor` | Code change without behavior change |
| `test` | Tests only |
| `ci` | CI/CD config |

Optional scope: `feat(search): alias-first ranking`. Body/footer optional for breaking changes or issue refs.

### 10.3 Git hooks (Lefthook)

**Tool:** [Lefthook](https://github.com/evilmartians/lefthook) — fast, language-agnostic hook runner (committed `lefthook.yml`).

| Hook | Purpose (target) |
|------|------------------|
| **pre-commit** | Format + lint staged files (Biome); block commit on failure |
| **pre-push** | `pnpm lint` (full tree), `pnpm typecheck`, optionally `pnpm build` |

Install after clone: `lefthook install` (document in README when scaffold exists). Hooks are mandatory for contributors; agents must not bypass with `--no-verify` unless the user explicitly requests it.

Commit-message validation (Conventional Commits) may run on `commit-msg` via Lefthook once configured.

### 10.4 Lint & format

**Decision (greenfield):** [**Biome**](https://biomejs.dev/) — unified linter + formatter (single `biome.json`, `pnpm lint` → `biome check`).

| Option | Fit for Exartima |
|--------|------------------|
| **Biome** (chosen) | New Next.js + TS repo; one config; very fast local + CI; built-in React/TS rules; partial `jsx-a11y`; Next.js domain in Biome 2. Matches minimal tooling and Lefthook speed. |
| ESLint + Prettier | Mature ecosystem; best when you need many ESLint plugins or existing config. More moving parts (`eslint-config-prettier`, slower). |
| Oxlint (+ Oxfmt) | Lint-only speed leader; Next.js plugin available in `create-next-app`. Formatting is separate (Oxfmt). Good for huge repos or incremental ESLint migration — heavier than Biome for a small greenfield app. |

**Not a substitute for launch a11y:** WCAG 2.1 AA remains the manual checklist ([§9](#9-accessibility-wcag-21-aa), [Appendix E](#appendix-e-accessibility-launch-checklist)) — Biome catches some markup issues only.

**Next.js note:** `next lint` is deprecated/removed in recent Next.js versions; run Biome directly in scripts and Lefthook, not via a Next.js wrapper.

### Environment variables (names only)

```
DATABASE_URI=
PAYLOAD_SECRET=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
NEXT_PUBLIC_UMAMI_WEBSITE_ID=
NEXT_PUBLIC_UMAMI_SCRIPT_URL=
```

### Umami snippet (pattern)

```html
<script async defer src="${NEXT_PUBLIC_UMAMI_SCRIPT_URL}"
  data-website-id="${NEXT_PUBLIC_UMAMI_WEBSITE_ID}"></script>
```

---

## 11. Roadmap

| Phase | Scope | Status |
|-------|--------|--------|
| **0** | PRD, AGENTS.md, docs/agent, .cursor toolkit | **Complete** |
| **1 (MVP)** | App, ~80 car parts, search, STT, legal, AA launch | **In progress** |
| **2** | Content flags, `/ο/` redirects, more parts | Planned |
| **3** | Moto/scooter + domain filter | Planned |
| **4** | Tools (`tool`) | Planned |
| **5** | Construction | Planned |
| **6** | Farm (`chorafi`) | Planned |
| **7+** | Optional: make/model, diagrams, cloud STT | Future |
| **8** | Monetization pilot — voluntary support first; ads only if traffic justifies ([§14](#14-monetization-post-mvp)) | Future |

Human-facing summary: [README.md](../README.md#product-phase).

---

## 12. Risks & open questions

- Solo author content velocity.
- Wrong alias mapping → Phase 2 flags.
- STT Greek accuracy varies by browser.
- Legal text: adapt Appendix D; consider counsel before scale.
- Open: production domain, Umami co-location, CI vs manual deploy, cookie banner (required if display ads or non-essential trackers — [§14](#14-monetization-post-mvp)).
- Monetization vs trust: ads or sponsors near educational copy can feel like upsell; keep editorial firewall ([§14](#14-monetization-post-mvp)).
- Resolved: GitHub Flow, Conventional Commits, Lefthook hooks, Biome for lint/format (§10.1–10.4).

---

## 13. For AI implementers (Cursor & Codex)

**Current phase:** **1 (MVP)** — Phase 0 complete. Follow MVP build order below; status table in [README.md](../README.md#product-phase).

### Tool matrix

| Artifact | Cursor | Codex |
|----------|--------|-------|
| [AGENTS.md](../AGENTS.md) | Onboarding | Auto-loaded |
| This PRD | Read for tasks | Read when AGENTS says |
| [docs/agent/](agent/) | Via skills | Read playbooks directly (incl. [git-workflow.md](agent/git-workflow.md)) |
| `.cursor/agents/` | Subagents | Use `docs/agent/*.md` |
| `.cursor/skills/` | Skills | N/A |
| `.cursor/rules/` | Rules | Essentials in AGENTS.md |

### MVP build order

1. Scaffold Next.js + Payload (SQLite); **Biome** + **Lefthook** (`lefthook.yml`, `biome.json`); Docker sketch for Hetzner.
2. Define `categories` + `parts` collections per [Appendix A](#appendix-a-payload-schema-sketch).
3. Seed categories + 10 pilot parts; then scale to ~80.
4. Public layout: `lang="el"`, skip link, footer with legal link.
5. `/αποποίηση-ευθύνης` + `/σχετικά`.
6. Homepage: hero search, recent parts, categories.
7. `/αναζήτηση` with alias-first ranking + `aria-live`.
8. `/κατηγορίες`, `/εξαρτήματα/[slug]`, aliases section.
9. STT component (el-GR) on home + search.
10. Cloudinary uploads in admin.
11. Umami script in root layout.
12. Run [Appendix E](#appendix-e-accessibility-launch-checklist) — **block launch if fail**.

### Definition of done (MVP features)

| Feature | Done when |
|---------|-----------|
| Search | Label/aria-label, keyboard, grouped results, empty state, `aria-live` count |
| STT | Mic works or hidden; fills field; user confirms; disclaimer mentions voice |
| Part page | h1, aliases section, disclaimer link, alt on images |
| Home | Search dominant; 8–12 recent; AA pass |
| Legal | `/αποποίηση-ευθύνης` in footer everywhere |
| Admin | Single user; publish sets `publishedAt`; Cloudinary image |

### README

- [README.md](../README.md) must include a **Product phase** section: highlight the current phase, one-line status, and a roadmap table aligned with [§11](#11-roadmap). Agents update it when the project moves to a new phase.

### Canonical naming

- Part slug: lowercase Greek transliteration or descriptive, e.g. `mpouzi`, `takakia-frenon`.
- Category slug: e.g. `frena`, `kinitiras`.
- Routes: Greek path segments as in §7.

---

## 14. Monetization (post-MVP)

**MVP (Phases 0–1):** No revenue features — no display ads, no «στήριξε» / Buy Me a Coffee block, no affiliate or sponsor modules. Umami analytics only ([§10](#10-infrastructure-tooling--styling)). Keeps launch focused on content, AA, and trust.

**Goal (later):** Cover hosting (Hetzner), Cloudinary, domain, and solo-author time **without** turning Exartima into a shop or repair upsell site. Revenue must stay secondary to the educational reference.

### 14.1 Principles

| Principle | Rule |
|-----------|------|
| Trust | Monetization never changes part copy, search ranking, or alias mapping for payment. |
| Transparency | When any revenue exists, state it plainly on `/σχετικά` and in an addendum to [Appendix D](#appendix-d-legal-disclaimer-greek). |
| Accessibility | Donate controls and ad containers meet [§9](#9-accessibility-wcag-21-aa); no auto-playing audio/video ads; respect `prefers-reduced-motion`. |
| Privacy | Third-party ad or payment scripts need a cookie/consent story if they set non-essential cookies (EU/Greece). Prefer providers with minimal tracking. |
| Greek UX | User-facing labels in Greek (e.g. «Στήριξε το Exartima», not English-only vendor defaults). |

### 14.2 Recommended rollout

| Stage | When | What to ship |
|-------|------|----------------|
| **A — Voluntary support** | Phase 8 (or late Phase 2 if costs bite early) | Single low-friction link: Buy Me a Coffee, Ko-fi, GitHub Sponsors, or PayPal «δωρεά». Footer + optional line on `/σχετικά`. |
| **B — Display ads** | Only after baseline traffic (e.g. sustained organic sessions — target TBD in Umami) | Small, static-friendly placements; evaluate **Carbon** (tech audience) or **Google AdSense** (broader fill). |
| **C — Sponsorship** | Optional, much later | Fixed «υποστηρίζεται από …» on a **named** page or newsletter — never blended into part `description_el`. |
| **D — Affiliate / leads** | Deprioritized | Part-price or supplier links conflict with v1 positioning ([§4](#4-goals-non-goals--success-metrics)); if ever considered, separate route, clear «διαφήμιση» labeling, no impact on search. |

Start with **A**; add **B** only if support does not cover costs and metrics justify ad UX cost.

### 14.3 Options (comparison)

| Model | Examples | Pros | Cons | Fit for Exartima |
|-------|----------|------|------|------------------|
| **Voluntary support** | [Buy Me a Coffee](https://www.buymeacoffee.com/), [Ko-fi](https://ko-fi.com/), GitHub Sponsors, PayPal.me | Simple, no paywall, aligns with «free reference»; low engineering; readers who value the site can tip | Unpredictable income; not scalable alone | **Best first step** — matches solo author and friend-tone brand |
| **Display ads** | AdSense, Carbon, Ezoic (avoid unless desperate) | Passive income at scale | Clutter, CLS/layout risk, a11y and consent burden; can cheapen trust on medical-adjacent «parts» content | **Second** — use sparingly, below educational content |
| **Sponsored content** | Garage chain, parts retailer | Higher CPM than generic ads | Editorial conflict; users may assume sponsored copy is biased | Only with firewall + explicit label; not in part body |
| **Affiliate / marketplace links** | Skroutz, e-shops, «αγόρασε εδώ» | High per-click value in auto vertical | Feels like e-commerce; competes with «not a shop» promise | **Not recommended** for core UX; if tested, isolate and disclose |
| **Premium / paywall** | Substack-style, PDF guides | Recurring revenue | Cuts reach; wrong for a broad Greek reference in early growth | **Out of scope** until brand and corpus are very large |
| **API / B2B licensing** | White-label term API for apps | Scalable | Needs product and sales motion | Phase 7+ fantasy only |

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

| Context | Copy |
|---------|------|
| Footer support link | Στήριξε το Exartima (προαιρετική δωρεά) |
| About page | Αν σου είναι χρήσιμο το site, μπορείς να στηρίξεις το κόστος hosting και τη συντήρηση περιεχομένου — χωρίς paywall. |
| Ad disclosure (if ads) | Χρησιμοποιούμε διακριτικές διαφημίσεις για να καλύπτουμε τα έξοδα λειτουργίας. Δεν επηρεάζουν το εκπαιδευτικό κείμενο. |

---

## Appendices

### Appendix A: Payload schema sketch

See [docs/agent/payload-schema.md](agent/payload-schema.md) for collection definitions and validation rules.

```typescript
// Illustrative — implement in payload.config.ts
type Domain = 'car' | 'motorcycle' | 'scooter' | 'tool' | 'construction' | 'chorafi';

// parts: slug, name_el, summary_el, description (richText), domains[],
//   categories (hasMany), aliases_el (array), keywords_el, image, image_alt_el,
//   relatedParts, status, publishedAt
// categories: slug, name_el, description_el, sort_order, domains[]
```

### Appendix B: Sample part record

```json
{
  "slug": "mpouzi",
  "name_el": "Μπουζί (μπουζί ανάφλεξης)",
  "summary_el": "Μικρό εξάρτημα που ανάβει το καύσιμο στον κύλινδρο — το ακούς συχνά σε service.",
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

| Context | Copy |
|---------|------|
| Search placeholder | Ψάξε εξαρτημα ή όρο που άκουσες στο συνεργείο… |
| Search empty | Δεν το βρήκαμε — δοκίμασε άλλη λέξη. |
| STT button | Πες τον όρο |
| STT listening | Ακούω… |
| STT unsupported | Ο browser σου δεν υποστηρίζει φωνή — γράψε τον όρο. |
| Recent heading | Προσφάτως προστέθηκαν |
| Aliases heading | Έτσι το λένε στο συνεργείο |
| Part disclaimer | Εκπαιδευτικό περιεχόμενο — όχι επαγγελματική συμβουλή. |
| 404 | Δεν βρήκαμε αυτή τη σελίδα. |
| Skip link | Παράλειψη στο κύριο περιεχόμενο |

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
- [ ] Skip link focuses `#main`
- [ ] axe/Lighthouse: no **critical** a11y issues on home, search, part, disclaimer
- [ ] 200% zoom on 320px width: no broken layout / horizontal scroll on main flows
- [ ] VoiceOver or TalkBack: search field, result count, part title announced
- [ ] Focus visible on all interactive elements
- [ ] Images have correct `alt` (or decorative `alt=""`)
- [ ] Search has accessible name; results use `aria-live="polite"`
- [ ] Mic button: keyboard + accessible name; works without mouse
- [ ] Color contrast meets AA on text and controls

### Appendix F: Example part page (Greek)

**Μπουζί (μπουζί ανάφλεξης)**

*Εκπαιδευτικό περιεχόμενο — όχι επαγγελματική συμβουλή.* [Αποποίηση ευθύνης](/αποποίηση-ευθύνης)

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

### Appendix G: Starter part list (~25, v1 `car`)

| # | slug | name_el | category | aliases (sample) |
|---|------|---------|----------|------------------|
| 1 | mpouzi | Μπουζί | kinitiras | μπουζί, ντούζες |
| 2 | filtro-aeros | Φίλτρο αέρα | kinitiras | φίλτρο, φιλτρο αερα |
| 3 | filtro-ladiou | Φίλτρο λαδιού | kinitiras | φίλτρο λαδιού |
| 4 | imantas-kinitira | Ιμάντας κινητήρα | kinitiras | ιμάντας, τσιέλο |
| 5 | takakia-frenon | Τακάκια φρένων | frena | τακάκια, φρένα |
| 6 | diskos-frenou | Δίσκος φρένου | frena | δίσκος, δισκος |
| 7 | ugro-frenon | Υγρό φρένων | frena | φρένα, υγρό |
| 8 | amortiser | Αμορτισέρ | anarsi | αμορτισέρ, αμορτισερ |
| 9 | ελατηριο | Ελατήριο | anarsi | ελατήρια |
| 10 | μπαταρια | Μπαταρία | ilektrika | μπαταρία, μπαταρια |
| 11 | δυναμό | Δυναμό (alternator) | ilektrika | δυναμό, δυναμο |
| 12 | μίζα | Μίζα | ilektrika | μίζα, μιζα |
| 13 | φανάρι-εμπρός | Φανάρι εμπρός | ilektrika | φανάρια, προβολέας |
| 14 | ψαλίδι-υαλοκαθαριστήρα | Ψαλίδι υαλοκαθαριστήρα | esoteriko | ψαλίδια |
| 15 | εξάτμιση | Εξάτμιση (καταλύτης) | exatmisi | εξάτμιση, καταλύτης |
| 16 | σιλαντέρ | Σιλενσιέρ | exatmisi | σιλενσιέρ |
| 17 | συμπλέκτης | Συμπλέκτης | metadosi | κλατς, συμπλεκτης |
| 18 | σασμάν | Σασμάν | metadosi | κιβώτιο |
| 19 | ιμάντας-χρονισμού | Ιμάντας χρονισμού | kinitiras | ιμάντας, χρονισμός |
| 20 | αντλία-νερού | Αντλία νερού | kinitiras | αντλία |
| 21 | ψυγείο-νερού | Ψυγείο νερού (radiator) | kinitiras | ψυγείο, ραδιάτορα |
| 22 | αεροφρένα | Αεροφρένα | frena | αεροφρένα |
| 23 | ακρόμπαραλο | Ακρόμπαρλο | anarsi | ακρό, μπάρα |
| 24 | ρουλεμάν-τροχού | Ρουλεμάν τροχού | anarsi | ρουλεμάν |
| 25 | φίλτρο-καμπίνας | Φίλτρο καμπίνας | klimatismos | φίλτρο καμπίνας |

*Fix typos in slugs when implementing (e.g. use ASCII transliteration consistently).*

---

*End of PRD*
