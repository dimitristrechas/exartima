# exartima

**Ελληνικά:** Εκπαιδευτικός οδηγός ανταλλακτικών αυτοκινήτου — μάθε τι είναι κάθε εξάρτημα και τι σου λέει το συνεργείο.

**English:** A Greek-first educational reference for car parts and garage/shop terminology.

## Product phase

**Current: Phase 1 (MVP)** — scaffold Next.js + Payload, collections, and public UI. Phase 0 (PRD + agent toolkit) is **complete**.

| Phase | Scope | Status |
|-------|--------|--------|
| **0** | PRD, AGENTS.md, docs/agent, .cursor toolkit | **Complete** |
| **1 (MVP)** | App, ~80 car parts, search, STT, legal, WCAG 2.1 AA launch | **In progress** |
| **2** | Content flags, `/ο/` redirects, more parts | Planned |
| **3** | Moto/scooter + domain filter | Planned |
| **4** | Tools (`tool`) | Planned |
| **5** | Construction | Planned |
| **6** | Farm (`chorafi`) | Planned |
| **7+** | Optional: make/model, diagrams, cloud STT | Future |
| **8** | Monetization pilot (support link first; ads later) | Future |

Full roadmap: [docs/PRD.md §11](docs/PRD.md#11-roadmap). **Update this section when the project advances a phase.**

## Documentation

| Doc | Audience |
|-----|----------|
| [AGENTS.md](AGENTS.md) | **AI agents (Cursor & Codex)** — start here |
| [docs/PRD.md](docs/PRD.md) | Product requirements (full spec) |
| [docs/agent/](docs/agent/) | Role playbooks (content, frontend, a11y, deploy) |

### For Cursor & Codex

1. Read **[AGENTS.md](AGENTS.md)**
2. Read **[docs/PRD.md](docs/PRD.md)** before implementation work
3. Use playbooks under `docs/agent/` or `.cursor/skills/` for specialized tasks

## Planned stack (MVP)

- Next.js + Payload CMS 3 · Hetzner VPS · Cloudinary · Umami
- Native CSS · WCAG 2.1 AA · Greek UI · Web Speech search (el-GR)
- Git: GitHub Flow · Conventional Commits (`feat: …`) · Lefthook · Biome (lint + format)

## License

TBD
