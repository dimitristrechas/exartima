# AGENTS.md — Exartima

This repository is configured for **Cursor**, **OpenAI Codex**, **Claude Code**, and **OpenCode**.

## Start here (all harnesses)

Before non-trivial work, read **[docs/PRD.md](docs/PRD.md)** and check the relevant playbook under **[docs/agent/](docs/agent/)**.

## Project snapshot

**Exartima** is a Greek-first educational reference for parts, tools, and garage slang across **all six domains** (`car`, `motorcycle`, `scooter`, `tool`, `construction`, `farmland`). Educational only: not repair advice.

**North star:** **decoder-first**. Slang/alias lookup from the συνεργείο is primary; category browse is secondary.

**Product phase:** Phases 0–6 built & verified (164 parts, 26 categories); prod runs as private preview on Dokploy, public launch on `exartima.app` pending domain + updated AA re-check. Current status: [README.md](README.md#product-phase).

## Stack (fixed)

| Layer              | Choice                                                                                              |
| ------------------ | --------------------------------------------------------------------------------------------------- |
| App                | Next.js App Router + Payload CMS 3 (embedded)                                                       |
| Runtime            | **Node 26 LTS** (`.nvmrc`) · TypeScript **`strict: true`**                                          |
| Rendering          | **SSR** on every request (`force-dynamic`)                                                          |
| Data               | **Payload Local API** (pages) · **Postgres SQL** (search only)                                      |
| Database           | **Postgres 19**: prod DB on VPS (`exartima_prod`); separate local DB (`docker-compose`); no staging |
| Hosting            | **Single Hetzner VPS (ARM64)** · **Dokploy** + Traefik · **Cloudflare** (Full strict)               |
| Domains            | `exartima.app` (prod only)                                                                          |
| Images             | **Cloudinary** (optional)                                                                           |
| Analytics          | **PostHog Cloud EU** on production only, after consent (currently records `consent_accepted` only)  |
| Observability      | **Sentry** (errors, no PII) · **Uptime Kuma** (`/api/health`)                                       |
| Public CSS         | **Native CSS** + CSS Modules (no Tailwind/CSS-in-JS)                                                |
| Accessibility      | **WCAG 2.1 Level AA** (launch blocker)                                                              |
| Public UI language | Greek (`lang="el"`)                                                                                 |
| Deploy             | **GitHub Actions** (`ubuntu-24.04-arm`) → public **GHCR** (`:prod`) → Dokploy webhook; no VPS build |
| Tests              | **Vitest** (unit, search, seed lint, version sync); **agent-browser** for local UI checks           |
| Admin              | `/admin` on **prod** (Cloudflare Access + Payload login) and **local** (own DB)                     |

## Repository map

```
docs/PRD.md                      Product requirements
docs/a11y-launch-gate-report.md  Phase 1 AA baseline & post-MVP re-check scope
docs/agent/                      Portable playbooks (canonical role/workflow guides)
docs/content/priority-aliases.md Slang-first alias list + chip flags
docs/content/proposals/          Admin-reviewed term proposal logs
seed/                            Bootstrap categories.json + parts.json
scripts/                         CLI scripts (seed.ts, generate-og-image.ts)
AGENTS.md                        Onboarding (Codex auto-loads; Claude via CLAUDE.md symlink)
CLAUDE.md                        Symlink → AGENTS.md (Claude Code)
agents/                          Canonical subagents (edit here)
skills/                          Canonical skills (edit here)
.cursor/                         Cursor rules + symlinks to agents/ and skills/
.claude/                         Claude Code symlinks to agents/ and skills/
.opencode/                       OpenCode symlinks to agents/ and skills/
src/app/(frontend)/              Next.js public routes (SSR) + styles.css
src/app/(payload)/               Payload admin + REST/GraphQL API routes
src/app/api/                     Public APIs (/api/alias-redirect, /api/health, /api/reports, /api/search-suggestions)
src/collections/                 Payload collections (categories, content_reports, media, parts, seed_imports, users)
src/components/                  UI components (brand, consent, lexical, media, report, search, share)
src/migrations/                  Committed Postgres migrations (prodMigrations)
src/reports/                     Report validation, alias-redirect resolution, rate limiter
src/search/                      Postgres search query, tiered ranking, suggestions
src/seed/                        runSeed.ts (boot + CLI seed runner)
src/shared/                      Pure helpers (chips, cloudinaryUrl, domains, lexicalText, normalizeGreek, ogImage, partBlocks, postgres, relatedParts, siteUrl, tableExists)
src/storage/                     Cloudinary adapter for Payload cloud-storage plugin
src/types/                       Global type declarations (Web Speech API)
src/proxy.ts                     Admin kill-switch, /ο/:alias rewrite, X-Robots-Tag noindex
src/instrumentation.ts           Sentry init + startup Payload init when SEED_ON_BOOT=1
tests/                           Vitest suite
```

## Git workflow

See [docs/agent/git-workflow.md](docs/agent/git-workflow.md) and [docs/PRD.md §10.1–10.4](docs/PRD.md#101-git--branching).

- **Branching:** GitHub Flow. Branch from `main`, PR → CI green → merge (`main` deploys to prod). Avoid direct feature commits to `main`.
- **Commits:** Conventional Commits (`feat: …`, `fix: …`, `docs: …`, `chore: …`).
- **Hooks:** Lefthook (`lefthook install`) runs Biome on pre-commit and `lint` + `typecheck` + `test` on pre-push. Never pass `--no-verify` unless the user asks.

## Commands

```bash
pnpm install              # install dependencies
lefthook install          # install git hooks
pnpm dev                  # local Next.js + Payload on http://localhost:3005
pnpm devsafe              # clear .next and run dev on port 3005
pnpm build                # production standalone build
pnpm start                # run production server
pnpm lint                 # biome check .
pnpm format               # biome check --write .
pnpm typecheck            # tsc --noEmit
pnpm test                 # vitest run
pnpm seed                 # import new seed/ slugs (--update overwrites local DB)
pnpm payload              # Payload CLI (e.g. migrate:create)
pnpm generate:types       # regenerate src/payload-types.ts
pnpm generate:importmap   # regenerate Payload admin importMap
```

Do **not** invent secrets. Copy `.env.example` to `.env` for local configuration. MCP server configs for harnesses live in `.mcp.json`, `.cursor/mcp.json`, and `opencode.json`.

## MVP build record

All **16 MVP steps** are complete; historical checklists live in **[docs/agent/mvp-build-order.md](docs/agent/mvp-build-order.md)**.

## Non-negotiables

- **Decoder-first** — optimize for slang/alias lookup, not even category coverage.
- **No** `/οροι-συνεργειου` (no separate garage glossary section); aliases live on part pages and search.
- Canonical part URL: `/parts/:slug` (English/ASCII routes; UI copy Greek; `/ο/:alias` 307 redirects via `src/proxy.ts`).
- Friend-tone Greek (εσύ); see [docs/PRD.md §8](docs/PRD.md#8-brand--language).
- WCAG **2.1 AA** on public site — not AAA, not deferred.
- **PostHog only after consent**; no analytics locally.
- **No staging.** Separate prod and local DBs (`exartima_prod` vs `docker-compose`); never point local at prod.
- **Prod DB is canonical for content** (edited in prod `/admin` behind Cloudflare Access; no public registration). `SEED_ON_BOOT=1` runs migrations and imports unseen `seed/` slugs once (`seed_imports` ledger); `pnpm seed --update` is local only.
- Schema changes via committed migrations (`pnpm payload migrate:create`); no manual prod DB edits.
- No commits unless the user asks; never commit `.env` or secrets.

## Harness layout (single source, symlinks)

Shared agent/skill content lives once under `agents/` and `skills/`. Each harness directory symlinks to those files — **edit the canonical paths**, not the symlinks.

| Harness         | Onboarding                           | Subagents                       | Skills                          | Rules / notes                       |
| --------------- | ------------------------------------ | ------------------------------- | ------------------------------- | ----------------------------------- |
| **Cursor**      | [AGENTS.md](AGENTS.md)               | `.cursor/agents/` → `agents/`   | `.cursor/skills/` → `skills/`   | `.cursor/rules/` (Cursor-only)      |
| **Codex**       | [AGENTS.md](AGENTS.md) (auto-loaded) | -                               | -                               | Playbooks in `docs/agent/`          |
| **Claude Code** | [CLAUDE.md](CLAUDE.md) → `AGENTS.md` | `.claude/agents/` → `agents/`   | `.claude/skills/` → `skills/`   | Essentials in AGENTS.md + playbooks |
| **OpenCode**    | [AGENTS.md](AGENTS.md)               | `.opencode/agents/` → `agents/` | `.opencode/skills/` → `skills/` | Playbooks in `docs/agent/`          |

## Specialized roles & workflows

| Task / Role                    | Subagent (`agents/`)   | Skill (`skills/`)          | Playbook (`docs/agent/`)                            |
| ------------------------------ | ---------------------- | -------------------------- | --------------------------------------------------- |
| Content / Payload authoring    | `exartima-content.md`  | `exartima-write-part/`     | [content.md](docs/agent/content.md)                 |
| Suggest terms for approval (N) | -                      | `exartima-suggest-terms/`  | [suggest-terms.md](docs/agent/suggest-terms.md)     |
| Change Payload schema          | -                      | `exartima-payload-schema/` | [payload-schema.md](docs/agent/payload-schema.md)   |
| Public frontend                | `exartima-frontend.md` | -                          | [frontend.md](docs/agent/frontend.md)               |
| Verify UI locally              | -                      | `exartima-ui-check/`       | [ui-check.md](docs/agent/ui-check.md)               |
| Accessibility AA review        | `exartima-a11y.md`     | `exartima-a11y-aa/`        | [a11y-aa.md](docs/agent/a11y-aa.md)                 |
| Infra / Hetzner deploy         | `exartima-infra.md`    | `exartima-deploy-hetzner/` | [deploy-hetzner.md](docs/agent/deploy-hetzner.md)   |
| Git / commits / hooks / CI     | -                      | -                          | [git-workflow.md](docs/agent/git-workflow.md)       |
| Historical MVP build sequence  | -                      | -                          | [mvp-build-order.md](docs/agent/mvp-build-order.md) |

## Working agreements

- [docs/PRD.md](docs/PRD.md) + this file override chat assumptions.
- **[README.md](README.md)** always includes a **Product phase** overview; update it when advancing phases.
- Update this file when commands or paths change.
- Prefer minimal diffs; match existing conventions.
- Payload `/admin` styling: default Payload UI — do not restyle unless asked.

## Domain enum (all six published)

`car` | `motorcycle` | `scooter` | `tool` | `construction` | `farmland`

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
