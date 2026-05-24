# exartima

**Ελληνικά:** Εκπαιδευτικός οδηγός ανταλλακτικών αυτοκινήτου — μάθε τι είναι κάθε εξάρτημα και τι σου λέει το συνεργείο.

**English:** A Greek-first educational reference for car parts and garage/shop terminology.

## Status

**Phase 0** — PRD and agent toolkit (pre-development). Application code not started.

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
