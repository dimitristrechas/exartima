# exartima

**Ελληνικά:** Εκπαιδευτικός οδηγός ανταλλακτικών αυτοκινήτου — μάθε τι είναι κάθε εξάρτημα και τι σου λέει το συνεργείο.

**English:** A Greek-first educational reference for car parts and garage/shop terminology.

## Product phase

**Current: Phase 1 (MVP)** — all **16 build steps complete**; [WCAG 2.1 AA launch gate **passed** 2026-08-26](docs/a11y-launch-gate-report.md). Production runs as a **private preview** on the Dokploy domain (basic auth, `noindex`) until `exartima.app` is bought; public launch with all six domains (phases 2–6 included). Runbook: [docs/agent/deploy-hetzner.md](docs/agent/deploy-hetzner.md#current-phase-private-preview-no-domain-yet). Build order: [docs/agent/mvp-build-order.md](docs/agent/mvp-build-order.md).

**North star:** decoder-first — users find parts by slang/alias from the συνεργείο.

| Phase       | Scope                                                                                     | Status                                                                   |
| ----------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| **0**       | PRD, AGENTS.md, docs/agent, .cursor toolkit                                               | **Complete**                                                             |
| **1 (MVP)** | App, ~50 slang-first car parts, search, STT, privacy/consent, PostHog, WCAG 2.1 AA launch | **Build complete — launch gate passed**                                  |
| **2**       | Content flags, `/ο/` redirects, more parts (~80)                                          | **Built + verified** — 86 car parts, flags + `/ο/`; ships at launch      |
| **3**       | Moto/scooter + domain filter                                                              | **Built + verified** — content published, domain filter; ships at launch |
| **4**       | Tools (`tool`)                                                                            | **Built + verified** — content published, domain filter; ships at launch |
| **5**       | Construction                                                                              | **Built + verified** — content published, domain filter; ships at launch |
| **6**       | Farm (`farmland`)                                                                         | **Built + verified** — content published, domain filter; ships at launch |
| **7+**      | Optional: make/model, diagrams, cloud STT                                                 | Future                                                                   |
| **8**       | Monetization pilot (support link first; ads later)                                        | Future                                                                   |

Full roadmap: [docs/PRD.md §11](docs/PRD.md#11-roadmap). **Update this section when the project advances a phase.**

## Documentation

| Doc                                                                  | Audience                                                          |
| -------------------------------------------------------------------- | ----------------------------------------------------------------- |
| [AGENTS.md](AGENTS.md)                                               | **AI agents (Cursor, Codex, Claude Code, OpenCode)** — start here |
| [docs/PRD.md](docs/PRD.md)                                           | Product requirements (full spec)                                  |
| [docs/agent/](docs/agent/)                                           | Role playbooks (content, frontend, a11y, deploy)                  |
| [docs/agent/mvp-build-order.md](docs/agent/mvp-build-order.md)       | **16-step MVP sequence** with verification checklists             |
| [docs/content/priority-aliases.md](docs/content/priority-aliases.md) | Slang-first seed list + homepage chips                            |

### For AI agents (Cursor · Codex · Claude Code · OpenCode)

1. Read **[AGENTS.md](AGENTS.md)** (Claude Code: same file via [CLAUDE.md](CLAUDE.md))
2. Read **[docs/PRD.md](docs/PRD.md)** before implementation work
3. Use playbooks under `docs/agent/` or skills under `skills/` (symlinked into each harness directory)

## Planned stack (MVP)

- Next.js App Router + Payload CMS 3 · **Postgres** · **Node 26 LTS** · TypeScript strict
- **SSR** · Payload Local API (pages) + Postgres SQL (search)
- **Single Hetzner VPS** · **Dokploy** + Traefik · **Cloudflare** (Full strict)
- `exartima.app` only (no staging) · GHCR image `:prod` · no VPS build · prod `/admin` behind Cloudflare Access · local dev has its own Postgres + admin
- Cloudinary · **PostHog Cloud EU** (prod, after consent) · **Sentry** · **Uptime Kuma**
- Native CSS · WCAG 2.1 AA · Greek UI · Web Speech search (el-GR)
- Git: GitHub Flow · Conventional Commits · Lefthook · Biome · **Vitest** · **agent-browser** (local UI checks) · GitHub Actions → GHCR → Dokploy

## License

TBD
