# AGENTS.md — Exartima

This repository is optimized for **Cursor**, **OpenAI Codex**, **Claude Code**, and **OpenCode**.

## Start here (both tools)

Before non-trivial work, read **[docs/PRD.md](docs/PRD.md)** and follow the **MVP implementation order** below.

## Project snapshot

**Exartima** is a Greek-first web reference for car parts and garage slang. Users search or browse to learn what a part is and what their mechanic meant. Launches with **all six domains** (car first; moto, scooter, tool, construction, farm). Educational only — not repair advice.

**MVP north star:** **decoder-first** — slang/alias lookup from the συνεργείο is primary; category browse is secondary.

**Product phase:** MVP build complete + phases 2–6 built; prod running as private preview on Dokploy domain, public launch pending `exartima.app`. Current status: [README.md](README.md#product-phase).

## Stack (fixed)

| Layer              | Choice                                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| App                | Next.js App Router + Payload CMS 3 (embedded)                                                          |
| Runtime            | **Node 26 LTS** · TypeScript **`strict: true`**                                                        |
| Rendering          | **SSR** on every request                                                                               |
| Data               | **Payload Local API** (pages) · **Postgres SQL** (search only)                                         |
| Database           | **Postgres** — prod DB on VPS; separate local DB (`docker-compose`); no staging                        |
| Hosting            | **Single Hetzner VPS** · **Dokploy** + Traefik · **Cloudflare** (Full strict)                          |
| Domains            | `exartima.app` (prod only)                                                                             |
| Images             | **Cloudinary**                                                                                         |
| Analytics          | **PostHog Cloud EU** on production only, after consent (no Umami)                                      |
| Observability      | **Sentry** (errors) · **Uptime Kuma** (`/api/health`)                                                  |
| Public CSS         | **Native CSS** + CSS Modules (no Tailwind/CSS-in-JS)                                                   |
| Accessibility      | **WCAG 2.1 Level AA** (launch blocker)                                                                 |
| Public UI language | Greek (`lang="el"`)                                                                                    |
| Deploy             | **GitHub Actions** → public **GHCR** → Dokploy webhook; no build on VPS                                |
| Tests              | **Vitest** (search, seed lint); no Playwright E2E suite for MVP; **agent-browser** for local UI checks |
| Admin              | `/admin` on **prod** (Cloudflare Access + Payload login) and **local** (own DB)                        |

## Repository map (update when code exists)

```
docs/PRD.md                      Product requirements
docs/agent/                      Portable playbooks (all harnesses)
docs/content/priority-aliases.md Slang-first alias list + chip flags
seed/                            Git-canonical part/category seed (hybrid model)
scripts/                         Seed / utility scripts
AGENTS.md                        Onboarding (Codex auto-loads; Claude via CLAUDE.md symlink)
CLAUDE.md                        Symlink → AGENTS.md (Claude Code)
agents/                          Canonical subagents (edit here)
skills/                          Canonical skills (edit here)
.cursor/                         Cursor rules + symlinks to agents/ and skills/
.claude/                         Claude Code symlinks to agents/ and skills/
.opencode/                       OpenCode symlinks to agents/ and skills/
src/app/(frontend)/              Next.js public routes (SSR)
src/app/(payload)/               Payload admin + API routes
src/app/api/                     Public API routes (/api/health, /api/search-suggestions)
src/collections/                 Payload collections (categories, media, parts, users)
src/components/                  Shared React components (consent, lexical, media, search)
src/payload.config.ts            Payload + Next config entry
src/payload-types.ts             Generated Payload types
src/search/                      Postgres search + ranking + suggestions
src/shared/                      Pure helpers (chips, domains, Greek normalization, icons, etc.)
src/storage/                     Cloudinary adapter for Payload plugin
src/types/                       Additional global type declarations
tests/                           Vitest tests
src/app/(frontend)/styles.css    Global design tokens
```

## Git workflow (GitHub Flow)

Full spec: [docs/PRD.md §10.1–10.5](docs/PRD.md#10-infrastructure-tooling--styling).

| Rule              | Detail                                                                                             |
| ----------------- | -------------------------------------------------------------------------------------------------- |
| Branching         | **GitHub Flow** — `main` is deployable; feature branches → PR → merge                              |
| Production deploy | `main` → GHCR `:prod` → Dokploy → `exartima.app`; migrations + new seed slugs apply on boot        |
| Branch names      | Descriptive, e.g. `feat/homepage-search`, `fix/search-aria-live`                                   |
| Commits           | **Conventional Commits** — `feat: …`, `fix: …`, `docs: …`, `chore: …` (imperative, lowercase type) |
| Hooks             | **Lefthook** — pre-commit (Biome on staged files), pre-push (lint + typecheck + test)              |
| Direct to `main`  | Avoid for feature work; use branch + PR                                                            |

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

| Step   | Scope                                                                                                              |
| ------ | ------------------------------------------------------------------------------------------------------------------ |
| **1**  | Local monolith: Next.js + Payload + Postgres (`.env.example`, `pnpm dev`, `/admin`)                                |
| **2**  | Toolchain: Biome, Lefthook, Vitest smoke test                                                                      |
| **3**  | Collections `categories`, `parts` (body blocks), publish hooks — [payload-schema.md](docs/agent/payload-schema.md) |
| **4**  | Seed pipeline + **pilot** 3–5 parts; seed lint for alias collisions                                                |
| **5**  | Dockerfile (`standalone`, Node 26) + `GET /api/health` (Postgres check)                                            |
| **6**  | Public layout (`lang="el"`, skip link, footer) + legal pages                                                       |
| **7**  | Consent banner + PostHog gate (prod + opt-in only)                                                                 |
| **8**  | Homepage: hero search, chips, recent parts, categories                                                             |
| **9**  | Search: diacritic-insensitive, tiered ranking, disambiguation, `aria-live`                                         |
| **10** | Category + part pages; aliases; related sections                                                                   |
| **11** | STT (`el-GR`) on home + search                                                                                     |
| **12** | Cloudinary images (optional; no fallback icon when missing)                                                        |
| **13** | SEO: meta, sitemap, Open Graph; `noindex` env flag                                                                 |
| **14** | Scale seed to **~50** slang-first parts                                                                            |
| **15** | CI/CD: GitHub Actions → GHCR → Dokploy; prod `/admin` behind Cloudflare Access                                     |
| **16** | [a11y-aa.md](docs/agent/a11y-aa.md) launch gate — block launch if fail                                             |

**First PR:** steps 1–2 only. **Second PR:** steps 3–4. Do not ship CI/CD (step 15) before `/api/health` (step 5).

Full DoD and launch gate: PRD §13.

## Non-negotiables

- **Decoder-first** — optimize for slang/alias lookup, not even category coverage.
- **No** `/οροι-συνεργειου` (no separate garage glossary section).
- Aliases on part pages + search only.
- Canonical part URL: `/parts/:slug` (not nested under category). All routes are English/ASCII — UI copy stays Greek.
- Friend-tone Greek (εσύ); see PRD §8.
- WCAG **2.1 AA** on public site — not AAA, not deferred.
- **PostHog only after consent**; no analytics locally.
- **No staging.** Two separate environments: **prod** (VPS DB) and **local** (`docker-compose` DB). Never point local at prod.
- Prod content is edited in **prod `/admin`** (behind Cloudflare Access); no public registration.
- **Prod DB is canonical for content.** `seed/` only adds new slugs: each new slug in `seed/` is imported **once**, automatically on deploy (`SEED_ON_BOOT=1`, after migrations); `seed_imports` ledger means existing docs are never overwritten and deleted docs stay deleted. `pnpm seed --update` (overwrite) is for local only.
- Schema changes via committed migrations (`pnpm payload migrate:create`); prod applies them on boot. No manual prod DB commands.
- No commits unless the user asks.
- Do not commit `.env` or secrets.

## Harness layout (single source, symlinks)

Shared agent/skill content lives once under `agents/` and `skills/`. Each harness directory symlinks to those files — **edit the canonical paths**, not the symlinks.

| Harness         | Onboarding                           | Subagents                       | Skills                          | Rules / notes                                |
| --------------- | ------------------------------------ | ------------------------------- | ------------------------------- | -------------------------------------------- |
| **Cursor**      | [AGENTS.md](AGENTS.md)               | `.cursor/agents/` → `agents/`   | `.cursor/skills/` → `skills/`   | `.cursor/rules/` (Cursor-only)               |
| **Codex**       | [AGENTS.md](AGENTS.md) (auto-loaded) | —                               | —                               | Playbooks in `docs/agent/`                   |
| **Claude Code** | [CLAUDE.md](CLAUDE.md) → `AGENTS.md` | `.claude/agents/` → `agents/`   | `.claude/skills/` → `skills/`   | No duplicated rules; essentials in AGENTS.md |
| **OpenCode**    | [AGENTS.md](AGENTS.md)               | `.opencode/agents/` → `agents/` | `.opencode/skills/` → `skills/` | Playbooks in `docs/agent/`                   |

Playbooks in `docs/agent/` are harness-neutral and shared by all four.

## Specialized roles

| Role              | Subagent (`agents/`)   | Playbook                                                     |
| ----------------- | ---------------------- | ------------------------------------------------------------ |
| Content / Payload | `exartima-content.md`  | [docs/agent/content.md](docs/agent/content.md)               |
| Public frontend   | `exartima-frontend.md` | [docs/agent/frontend.md](docs/agent/frontend.md)             |
| Accessibility AA  | `exartima-a11y.md`     | [docs/agent/a11y-aa.md](docs/agent/a11y-aa.md)               |
| Infra / deploy    | `exartima-infra.md`    | [docs/agent/deploy-hetzner.md](docs/agent/deploy-hetzner.md) |

## Workflow index

| Task                           | Skill (`skills/`)          | Playbook                                            |
| ------------------------------ | -------------------------- | --------------------------------------------------- |
| MVP build sequence             | —                          | [mvp-build-order.md](docs/agent/mvp-build-order.md) |
| Git / commits / hooks          | —                          | [git-workflow.md](docs/agent/git-workflow.md)       |
| Write/edit part                | `exartima-write-part/`     | [content.md](docs/agent/content.md)                 |
| Suggest terms for approval (N) | `exartima-suggest-terms/`  | [suggest-terms.md](docs/agent/suggest-terms.md)     |
| Change schema                  | `exartima-payload-schema/` | [payload-schema.md](docs/agent/payload-schema.md)   |
| Review a11y                    | `exartima-a11y-aa/`        | [a11y-aa.md](docs/agent/a11y-aa.md)                 |
| Verify UI locally              | `exartima-ui-check/`       | [ui-check.md](docs/agent/ui-check.md)               |
| Deploy VPS                     | `exartima-deploy-hetzner/` | [deploy-hetzner.md](docs/agent/deploy-hetzner.md)   |

## Cursor-only

- **Rules:** `.cursor/rules/exartima-core.mdc` (always), `exartima-css.mdc`, `exartima-next-public.mdc`, `exartima-payload.mdc`.
- **Subagents:** Use Task tool with agents in `agents/` (also at `.cursor/agents/`).
- **Skills:** Read skill `SKILL.md` in `skills/` (also at `.cursor/skills/`), then linked playbook.

## Codex-only

- No `skills/` invocation — open the **playbook** from the workflow index.
- `AGENTS.md` is auto-loaded; **you must read `docs/PRD.md`** for full requirements.
- Optional personal overrides: `~/.codex/AGENTS.md` (not in repo).
- Keep combined project docs under ~32 KiB; long checklists live in `docs/agent/`.

## Claude Code-only

- `CLAUDE.md` symlinks to `AGENTS.md` — do not duplicate onboarding text.
- Subagents and skills resolve via `.claude/agents/` and `.claude/skills/` symlinks.
- Cursor rules (`.cursor/rules/`) are not mirrored; follow essentials in AGENTS.md + PRD.

## OpenCode-only

- Subagents and skills resolve via `.opencode/agents/` and `.opencode/skills/` symlinks.
- Read playbooks directly from `docs/agent/` when a skill points there.
- No duplicated onboarding — start from `AGENTS.md`.

## Working agreements

- PRD + this file override chat assumptions.
- **[README.md](README.md)** always includes a **Product phase** overview (current phase + roadmap table); update it when advancing phases — see PRD §11.
- Update this file when commands or paths change.
- Prefer minimal diffs; match existing conventions.
- Follow **GitHub Flow** and **Conventional Commits** (`feat: description`); respect **Lefthook** hooks.
- Payload `/admin` styling: default Payload UI — do not restyle unless asked.

## Domain enum (content)

`car` | `motorcycle` | `scooter` | `tool` | `construction` | `farmland` (farm)

All six domains are published at launch.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
