# exartima

**Ελληνικά:** Εκπαιδευτικός οδηγός ανταλλακτικών και εργαλείων. Μάθε τι είναι κάθε εξάρτημα και τι σου λέει το συνεργείο.

**English:** A Greek-first educational reference for vehicle parts, tools, and shop/trade terminology across six domains (car, motorcycle, scooter, workshop tools, construction, farm).

## Product phase

**Current: Phases 0–6 built & verified, private preview live.** All 16 MVP build steps plus Phases 2–6 (164 parts across 26 categories and all six domains, `/ο/:alias` redirects, «Βρήκες λάθος;» reports, domain filter) are implemented. Production runs as a **private preview** on Dokploy (basic auth, `NOINDEX=true`) until `exartima.app` is purchased and the post-redesign AA re-check completes ([docs/a11y-launch-gate-report.md](docs/a11y-launch-gate-report.md)). Runbook: [docs/agent/deploy-hetzner.md](docs/agent/deploy-hetzner.md#current-phase-private-preview-no-domain-yet).

**North star:** decoder-first — users find parts by slang/alias from the συνεργείο.

| Phase       | Scope                                                                               | Status                                                                   |
| ----------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| **0**       | PRD, AGENTS.md, docs/agent, harness skills/agents                                   | **Complete**                                                             |
| **1 (MVP)** | App, ~50 slang-first car parts, search, STT, privacy/consent, PostHog, WCAG 2.1 AA  | **Built**: Phase 1 AA baseline passed 2026-08-26; re-check before launch |
| **2**       | Content flags (`content_reports`), `/ο/` redirects, expanded car corpus (~87 parts) | **Built + verified**: ships at launch                                    |
| **3**       | Moto/scooter + domain filter                                                        | **Built + verified**: ships at launch                                    |
| **4**       | Tools (`tool`)                                                                      | **Built + verified**: ships at launch                                    |
| **5**       | Construction (`construction`)                                                       | **Built + verified**: ships at launch                                    |
| **6**       | Farm (`farmland`)                                                                   | **Built + verified**: ships at launch                                    |
| **7+**      | Optional: make/model, diagrams, cloud STT                                           | Future                                                                   |
| **8**       | Monetization pilot (support link first; ads later)                                  | Future                                                                   |

Full roadmap: [docs/PRD.md §11](docs/PRD.md#11-roadmap). **Update this section when the project advances a phase.**

## Local development

Prerequisites: **Node 26 LTS** (see [.nvmrc](.nvmrc)), **pnpm** (`>=11`, pinned via `packageManager`), and **Docker** (for local Postgres).

```bash
cp .env.example .env      # set a random PAYLOAD_SECRET (e.g. openssl rand -hex 32)
docker compose up -d      # starts local Postgres on 127.0.0.1:5432
pnpm install
lefthook install          # installs pre-commit (Biome) and pre-push hooks
pnpm seed --update        # imports seed/categories.json and seed/parts.json locally
pnpm dev                  # starts Next.js + Payload on http://localhost:3005
```

Useful scripts:

| Command          | Purpose                                                       |
| ---------------- | ------------------------------------------------------------- |
| `pnpm dev`       | Local Next.js + Payload on `localhost:3005`                   |
| `pnpm devsafe`   | Clears `.next` and starts `dev` on port 3005                  |
| `pnpm lint`      | `biome check .`                                               |
| `pnpm format`    | `biome check --write .`                                       |
| `pnpm typecheck` | `tsc --noEmit`                                                |
| `pnpm test`      | `vitest run` (unit, search, seed lint, sync)                  |
| `pnpm seed`      | Imports unseen `seed/` slugs (`--update` overwrites local DB) |
| `pnpm build`     | Production Next.js standalone build                           |

## Documentation

| Doc                                                                  | Audience                                                          |
| -------------------------------------------------------------------- | ----------------------------------------------------------------- |
| [AGENTS.md](AGENTS.md)                                               | **AI agents (Cursor, Codex, Claude Code, OpenCode)** — start here |
| [docs/PRD.md](docs/PRD.md)                                           | Product requirements (full spec)                                  |
| [docs/agent/](docs/agent/)                                           | Role playbooks (content, frontend, a11y, schema, deploy, git)     |
| [docs/a11y-launch-gate-report.md](docs/a11y-launch-gate-report.md)   | WCAG 2.1 AA baseline report & post-MVP re-check scope             |
| [docs/content/priority-aliases.md](docs/content/priority-aliases.md) | Slang-first seed list + homepage chips                            |

### For AI agents (Cursor · Codex · Claude Code · OpenCode)

1. Read **[AGENTS.md](AGENTS.md)** (Claude Code: same file via [CLAUDE.md](CLAUDE.md))
2. Read **[docs/PRD.md](docs/PRD.md)** before non-trivial work
3. Use playbooks under [docs/agent/](docs/agent/) or skills under [skills/](skills/) (symlinked into each harness directory)

## Stack

- Next.js App Router + Payload CMS 3 · **Postgres 19** · **Node 26 LTS** · TypeScript `strict`
- **SSR** (`force-dynamic`) · Payload Local API (pages) + Postgres SQL (search)
- **Single Hetzner VPS (ARM64)** · **Dokploy** + Traefik · **Cloudflare** (Full strict)
- `exartima.app` only (no staging) · public GHCR `:prod` · no VPS build · prod `/admin` behind Cloudflare Access · scheduled `pg_dump` to Cloudflare R2
- Cloudinary (optional media) · **PostHog Cloud EU** (prod, after consent) · **Sentry** · **Uptime Kuma** (`/api/health`)
- Native CSS + CSS Modules · WCAG 2.1 AA · Greek UI (`lang="el"`) · Web Speech search (`el-GR`)
- GitHub Flow · Conventional Commits · Lefthook · Biome · **Vitest** · **agent-browser** (local UI checks)

## License

MIT (see [package.json](package.json))
