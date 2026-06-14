# AGENTS.md — Exartima

This repository is optimized for **Cursor** and **OpenAI Codex**.

## Start here (both tools)

Before non-trivial work, read **[docs/PRD.md](docs/PRD.md)** and follow the **MVP implementation order** below.

## Project snapshot

**Exartima** is a Greek-first web reference for car parts and garage slang. Users search or browse to learn what a part is and what their mechanic meant. v1 is **cars only** (`domain: car`). Educational only — not repair advice.

**MVP north star:** **decoder-first** — slang/alias lookup from the συνεργείο is primary; category browse is secondary.

**Product phase:** **1 (MVP)** in progress — Phase 0 complete (PRD + `docs/agent/` + `.cursor/` toolkit). Current status: [README.md](README.md#product-phase).

## Stack (fixed)

| Layer | Choice |
|-------|--------|
| App | Next.js App Router + Payload CMS 3 (embedded) |
| Runtime | **Node 24 LTS** · TypeScript **`strict: true`** |
| Rendering | **SSR** on every request |
| Data | **Payload Local API** (pages) · **Postgres SQL** (search only) |
| Database | **Postgres** — one service, two DBs (staging / prod) |
| Hosting | **Single Hetzner VPS** · **Dokploy** + Traefik · **Cloudflare** (Full strict) |
| Domains | `exartima.app` (prod) · `staging.exartima.app` (staging, noindex) |
| Images | **Cloudinary** |
| Analytics | **PostHog Cloud EU** on production only, after consent (no Umami) |
| Observability | **Sentry** (errors) · **Uptime Kuma** (`/api/health`) |
| Public CSS | **Native CSS** + CSS Modules (no Tailwind/CSS-in-JS) |
| Accessibility | **WCAG 2.1 Level AA** (launch blocker) |
| Public UI language | Greek (`lang="el"`) |
| Deploy | **GitHub Actions** → public **GHCR** → Dokploy webhook; no build on VPS |
| Tests | **Vitest** (search, seed lint); no Playwright E2E for MVP |
| Admin | `/admin` on **staging only** |

## Repository map (update when code exists)

```
docs/PRD.md                      Product requirements
docs/agent/                      Portable playbooks (Codex + skills)
docs/content/priority-aliases.md Slang-first alias list + chip flags
seed/                            Git-canonical part/category seed (hybrid model)
AGENTS.md                        This file
.cursor/agents/                  Cursor subagents
.cursor/skills/                  Cursor skills
.cursor/rules/                   Cursor rules
app/                             Next.js public routes (TBD)
src/payload/                     Payload config & collections (TBD)
styles/ or app/globals.css       Design tokens (TBD)
```

## Git workflow (GitHub Flow)

Full spec: [docs/PRD.md §10.1–10.5](docs/PRD.md#10-infrastructure-tooling--styling).

| Rule | Detail |
|------|--------|
| Branching | **GitHub Flow** — `main` is deployable; feature branches → PR → merge |
| Staging deploy | `staging` branch → GHCR `:staging` → Dokploy → `staging.exartima.app` + **auto** `pnpm seed` |
| Production deploy | `main` → GHCR `:prod` → Dokploy → `exartima.app`; **manual** `pnpm seed` on promote |
| Branch names | Descriptive, e.g. `feat/homepage-search`, `fix/search-aria-live` |
| Commits | **Conventional Commits** — `feat: …`, `fix: …`, `docs: …`, `chore: …` (imperative, lowercase type) |
| Hooks | **Lefthook** — pre-commit (Biome on staged files), pre-push (lint + typecheck + test) |
| Direct to `main` | Avoid for feature work; use branch + PR |

After clone (once scaffold exists): `lefthook install`. Do not use `--no-verify` unless the user explicitly asks.

## Commands (update when package.json exists)

```bash
# Placeholders — replace with real scripts after scaffold
pnpm install
lefthook install  # git hooks (pre-commit, pre-push)
pnpm dev          # local Next.js + Payload
pnpm build
pnpm start        # production
pnpm lint         # biome check (target)
pnpm typecheck    # tsc --noEmit (target)
pnpm test         # vitest (target)
pnpm seed         # import seed/ into DB (target)
```

Do **not** invent secrets. Use `.env.example` when added.

## MVP implementation order

**16 sequential steps** — do not start step N+1 until step N verification passes. Full build spec + verify checklists: **[docs/agent/mvp-build-order.md](docs/agent/mvp-build-order.md)**.

| Step | Scope |
|------|--------|
| **1** | Local monolith: Next.js + Payload + Postgres (`docker-compose`, `.env.example`, `pnpm dev`, `/admin`) |
| **2** | Toolchain: Biome, Lefthook, Vitest smoke test |
| **3** | Collections `categories`, `parts` (body blocks), publish hooks — [payload-schema.md](docs/agent/payload-schema.md) |
| **4** | Seed pipeline + **pilot** 3–5 parts; seed lint for alias collisions |
| **5** | Dockerfile (`standalone`, Node 24) + `GET /api/health` (Postgres check) |
| **6** | Public layout (`lang="el"`, skip link, footer) + legal pages |
| **7** | Consent banner + PostHog gate (prod + opt-in only) |
| **8** | Homepage: hero search, chips, recent parts, categories |
| **9** | Search: diacritic-insensitive, tiered ranking, disambiguation, `aria-live` |
| **10** | Category + part pages; aliases; related sections |
| **11** | STT (`el-GR`) on home + search |
| **12** | Cloudinary + category placeholders (100% coverage) |
| **13** | SEO: meta, sitemap, Open Graph; staging `noindex` |
| **14** | Scale seed to **~50** slang-first parts |
| **15** | CI/CD: GitHub Actions → GHCR → Dokploy; staging auto-seed; prod `/admin` blocked |
| **16** | [a11y-aa.md](docs/agent/a11y-aa.md) launch gate — block launch if fail |

**First PR:** steps 1–2 only. **Second PR:** steps 3–4. Do not ship CI/CD (step 15) before `/api/health` (step 5).

Full DoD and launch gate: PRD §13.

## Non-negotiables

- **Decoder-first** — optimize for slang/alias lookup, not even category coverage.
- **No** `/οροι-συνεργειου` (no separate garage glossary section).
- Aliases on part pages + search only.
- Canonical part URL: `/εξαρτήματα/:slug` (not nested under category).
- Friend-tone Greek (εσύ); see PRD §8.
- WCAG **2.1 AA** on public site — not AAA, not deferred.
- **PostHog only after consent**; no analytics on staging.
- Single Payload admin on **staging** only (`staging.exartima.app/admin`); `/admin` blocked on prod; no public registration.
- Hybrid content: git seed canonical; export CMS edits before prod promote.
- No commits unless the user asks.
- Do not commit `.env` or secrets.

## Specialized roles

| Role | Cursor subagent | Codex / shared playbook |
|------|-----------------|-------------------------|
| Content / Payload | `.cursor/agents/exartima-content.md` | [docs/agent/content.md](docs/agent/content.md) |
| Public frontend | `.cursor/agents/exartima-frontend.md` | [docs/agent/frontend.md](docs/agent/frontend.md) |
| Accessibility AA | `.cursor/agents/exartima-a11y.md` | [docs/agent/a11y-aa.md](docs/agent/a11y-aa.md) |
| Infra / deploy | `.cursor/agents/exartima-infra.md` | [docs/agent/deploy-hetzner.md](docs/agent/deploy-hetzner.md) |

## Workflow index

| Task | Cursor skill | Playbook |
|------|--------------|----------|
| MVP build sequence | — | [mvp-build-order.md](docs/agent/mvp-build-order.md) |
| Git / commits / hooks | — | [git-workflow.md](docs/agent/git-workflow.md) |
| Write/edit part | `.cursor/skills/exartima-write-part/` | [content.md](docs/agent/content.md) |
| Change schema | `.cursor/skills/exartima-payload-schema/` | [payload-schema.md](docs/agent/payload-schema.md) |
| Review a11y | `.cursor/skills/exartima-a11y-aa/` | [a11y-aa.md](docs/agent/a11y-aa.md) |
| Deploy VPS | `.cursor/skills/exartima-deploy-hetzner/` | [deploy-hetzner.md](docs/agent/deploy-hetzner.md) |

## Cursor-only

- **Rules:** `.cursor/rules/exartima-core.mdc` (always), `exartima-css.mdc`, `exartima-next-public.mdc`, `exartima-payload.mdc`.
- **Subagents:** Use Task tool with agents above for focused work.
- **Skills:** Read skill `SKILL.md` then linked playbook.

## Codex-only

- No `.cursor/skills` — open the **playbook** from the table above.
- `AGENTS.md` is auto-loaded; **you must read `docs/PRD.md`** for full requirements.
- Optional personal overrides: `~/.codex/AGENTS.md` (not in repo).
- Keep combined project docs under ~32 KiB; long checklists live in `docs/agent/`.

## Working agreements

- PRD + this file override chat assumptions.
- **[README.md](README.md)** always includes a **Product phase** overview (current phase + roadmap table); update it when advancing phases — see PRD §11.
- Update this file when commands or paths change.
- Prefer minimal diffs; match existing conventions.
- Follow **GitHub Flow** and **Conventional Commits** (`feat: description`); respect **Lefthook** hooks.
- Payload `/admin` styling: default Payload UI — do not restyle unless asked.

## Domain enum (content)

`car` | `motorcycle` | `scooter` | `tool` | `construction` | `chorafi` (farm)

v1 publishes **`car` only**.
