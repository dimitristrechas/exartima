# Playbook: MVP build order (16 steps, completed)

> **Status:** All 16 MVP steps **complete** (and Phases 2–6 built). Kept as the historical Phase 1 build record. Current specs live in [frontend.md](frontend.md), [payload-schema.md](payload-schema.md), [content.md](content.md), and [deploy-hetzner.md](deploy-hetzner.md); local dev runs on `http://localhost:3005`.

Full DoD and launch gate: [PRD §13](../PRD.md#13-for-ai-implementers-cursor--codex--claude-code--opencode).

## Why 16 steps (not 14)

The original 14-step list bundled local scaffold, toolchain, Docker, and CI/CD into step 1 while repeating deploy in step 13. This order split those concerns and moved `/api/health` before first deploy, pilot seed before UI that needs content, and content scale (~50 parts) before production launch.

## PR scope guidance

| PR  | Steps | Scope                                      |
| --- | ----- | ------------------------------------------ |
| 1   | 1–2   | Local monolith + toolchain                 |
| 2   | 3–4   | Collections + pilot seed                   |
| 3   | 5–7   | Docker/health, layout, consent             |
| 4+  | 8–16  | Features, content scale, deploy, a11y gate |

---

## Step 1 — Local monolith (Next.js + Payload + Postgres)

**Build:** Next.js App Router, Payload 3 embedded, Postgres adapter, `.env.example` + `docker-compose.yml` (local Postgres), Node 26 LTS, TypeScript `strict`, SSR default.

**Verify:**

- `docker compose up -d` → Postgres healthy
- `pnpm install && pnpm dev` → app on `http://localhost:3005`
- `http://localhost:3005/admin` → Payload login (create first user)
- No secrets committed; `.env.example` lists `DATABASE_URI`, `PAYLOAD_SECRET`

---

## Step 2 — Toolchain (Biome, Lefthook, Vitest)

**Build:** `biome.json`, `lefthook.yml`, `pnpm lint` / `typecheck` / `test`, one smoke Vitest test.

**Verify:**

- `lefthook install` succeeds
- `pnpm lint && pnpm typecheck && pnpm test` all exit 0
- Staged commit triggers Biome on changed files (pre-commit)
- `git push` runs lint + typecheck + test (pre-push)

---

## Step 3 — Payload collections + publish rules

**Build:** `categories`, `parts` with four body blocks, domain enum, hooks per [payload-schema.md](payload-schema.md): `publishedAt` on first publish, block validation, `image_alt_el` when image set (plus `seed/` alias-collision `relatedParts` checked in `seed-lint`).

**Verify:**

- In `/admin`: create category + part draft → publish blocked if any body block empty
- Publish draft → `publishedAt` set automatically
- Part with image but no `image_alt_el` → validation error
- `pnpm typecheck` passes with generated Payload types

---

## Step 4 — Seed pipeline + pilot content

**Build:** `seed/` (categories + **3–5 pilot parts** from [priority-aliases.md](../content/priority-aliases.md)), `pnpm seed`, Vitest **seed lint** (alias overlap → reciprocal `relatedParts`; include `δίσκος` disambiguation pair when both slugs exist).

**Verify:**

- `pnpm seed` idempotent (run twice, no duplicates)
- After seed: `/admin` shows published parts; Local API returns them
- Seed lint test **fails** if you remove `relatedParts` on a collision part, **passes** when fixed
- At least one part findable by alias `μπουζί`

---

## Step 5 — Docker image + health endpoint

**Build:** Multi-stage Dockerfile (`output: 'standalone'`, Node 26), `.dockerignore`, `GET /api/health` → 200 only if Postgres reachable.

**Verify:**

- `docker build -t exartima:local .` succeeds
- Run container with env → `curl localhost:3000/api/health` → `200` JSON (container port 3000)
- Stop Postgres → health returns non-200
- Image runs without `.env` in layers

---

## Step 6 — Public layout + static legal pages

**Build:** Root layout `lang="el"`, skip link → `#main`, landmarks, footer (Αποποίηση · Πολιτική · Σχετικά · Ρυθμίσεις απορρήτου), native CSS tokens, routes: `/disclaimer`, `/privacy`, `/about`.

**Verify:**

- **agent-browser pass** per [ui-check.md](ui-check.md) on `/`, `/disclaimer`, `/privacy`, `/about`
- Every route renders Greek copy, one `h1`, footer links work from `/` and legal pages
- Tab: skip link is first focusable → lands on `main`
- No Tailwind/CSS-in-JS on public pages
- View source: `lang="el"`

**Mini a11y:** skip link, one `h1`, focus visible on interactive elements.

---

## Step 7 — Consent banner + PostHog gate

**Build:** Opt-in banner («Αποδοχή» / «Συνέχεια χωρίς ανάλυση»), `localStorage`, footer reopens banner; PostHog loads **only** when consent accepted + `NEXT_PUBLIC_POSTHOG_KEY` set.

**Verify:**

- **agent-browser pass** per [ui-check.md](ui-check.md): clean-profile check for consent banner and zero PostHog requests
- Fresh browser: no PostHog network requests until «Αποδοχή»
- «Συνέχεια χωρίς ανάλυση» → still no PostHog
- Reload → choice persisted
- «Ρυθμίσεις απορρήτου» reopens banner
- `pnpm dev` with empty PostHog keys → no analytics script in HTML

**Mini a11y:** consent banner keyboard-complete; logical tab order.

---

## Step 8 — Homepage (decoder entry)

**Build:** Hero search → `/search?q=`, chips (`priority-aliases.md` / `src/shared/chips.ts`), recent published parts, category links secondary.

**Verify:**

- **agent-browser pass** per [ui-check.md](ui-check.md) on `/` and `/search?q=...`
- Search box visually dominant on mobile 320px
- Submit «μπουζί» → navigates to search with `q` encoded
- Chip click → same
- «Προσφάτως προστέθηκαν» lists seeded parts by `publishedAt` DESC
- Category links reach `/categories/...`

---

## Step 9 — Search (decoder core)

**Build:** `/search`, Postgres SQL module, Greek diacritic normalization, tiered ranking, groups «Άμεση αντιστοίχιση όρου» / «Σχετικά εξαρτήματα», disambiguation rows, empty state + chips, `aria-live="polite"`.

**Verify:**

- **agent-browser pass** per [ui-check.md](ui-check.md) on `/search?q=...`
- `?q=μπουζι` (no accent) finds `μπουζί`
- `?q=δίσκος` shows **two** alias rows with disambiguator (`summary_el` + category)
- Unknown query → empty copy + chips
- Result count updates in `aria-live` region
- Vitest: ranking order tests (alias beats name beats body)

---

## Step 10 — Category + part pages

**Build:** `/categories`, `/categories/[slug]`, `/parts/[slug]`: blocks, «Έτσι το λένε στο συνεργείο», «Μην το μπερδέψεις με» / «Σχετικά εξαρτήματα», breadcrumbs, disclaimer microcopy → `/disclaimer`. (Note: later redesigned in `feat/ui-decoder-look` to collapsible `<details>` with `whenYouHear` first.)

**Verify:**

- **agent-browser pass** per [ui-check.md](ui-check.md) on `/categories`, `/categories/[slug]`, `/parts/[slug]`
- `/parts/mpouzi` (or pilot slug): three sections, aliases, one `h1`
- Collision parts show «Μην το μπερδέψεις με» with reciprocal links
- Category page lists only parts in that category
- Canonical URL is `/parts/:slug` (not nested under category)

---

## Step 11 — Speech-to-text (supplemental)

**Build:** Web Speech API `el-GR` on home + search; hide if unsupported; fill input only (user submits).

**Verify:**

- **agent-browser pass** per [ui-check.md](ui-check.md): mic control visible/keyboard-operable on home and search; voice input itself stays manual
- Chrome/el-GR: mic fills field, does not auto-search
- Unsupported browser: mic control absent (not broken button)
- Mic has `aria-label`; operable via keyboard
- Privacy page mentions voice/browser processing

---

## Step 12 — Cloudinary images

**Build:** Cloudinary plugin. Images are optional; parts without one render no image area (no fallback icon).

**Verify:**

- **agent-browser pass** per [ui-check.md](ui-check.md): image renders with `image_alt_el`; nothing renders when no image
- Upload image in admin → renders on part page with `image_alt_el`
- Part without image → no image area (no broken `<img>`, no icon)

---

## Step 13 — SEO + noindex flag

**Build:** Per-route `<title>` + meta description, `sitemap.xml`, Open Graph, `robots.txt`; `NEXT_PUBLIC_NOINDEX=true` / `NOINDEX=true` → `noindex` / `X-Robots-Tag`.

**Verify:**

- **agent-browser pass** per [ui-check.md](ui-check.md): OG tags present in page source; `noindex` when flag set
- Part page OG tags present (title, description, part image or default OG image)
- `/sitemap.xml` lists published parts + categories
- With `NEXT_PUBLIC_NOINDEX=true`: `noindex` in HTML or header

---

## Step 14 — Scale content to ~50 parts

**Build:** Expand `seed/` + `priority-aliases.md` toward ~50 slang-first parts; all priority aliases resolve; all collision `relatedParts` complete. _(Later expanded in Phases 2–6 to 164 parts across all 6 domains.)_

**Verify:**

- **agent-browser pass** per [ui-check.md](ui-check.md): spot-check 10 random aliases from priority list → correct part(s) in search
- `pnpm seed && pnpm test` (seed lint) green
- `published` count ≈ 50 in admin or via script

---

## Step 15 — CI/CD + production

**Build:** GitHub Actions (lint, typecheck, test, docker push GHCR), Dokploy prod app, prod `/admin` + `/api/users` + `/api/graphql` + `/api/graphql-playground` behind Cloudflare Access, Sentry wired, Uptime Kuma on `/api/health`.

**Verify:**

- PR → CI green
- Local `/admin` works; `exartima.app/admin` → Cloudflare Access challenge, then Payload login
- Uptime Kuma green
- Sentry test error appears in dashboard
- Prod: PostHog only after consent (step 7) on real domain

See [deploy-hetzner.md](deploy-hetzner.md) for Dokploy/Traefik/Cloudflare detail.

---

## Step 16 — Accessibility launch gate

**Build:** Full pass of [a11y-aa.md](a11y-aa.md) / PRD Appendix E; fix blockers.

**Verify:**

- **agent-browser pass** per [ui-check.md](ui-check.md): keyboard walkthrough home → search → part → legal pages → consent
- axe or equivalent: no critical violations on home, search, part, legal
- Contrast check on text + chips + focus rings
- 44px touch targets on search, chips, mic, consent buttons
- Document pass/fail checklist — **launch blocked if any fail**

**Status:** Phase 1 baseline passed **2026-08-26** ([../a11y-launch-gate-report.md](../a11y-launch-gate-report.md)); requires re-verification for post-MVP UI changes before `exartima.app` public launch.
