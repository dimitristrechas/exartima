# AGENTS.md — Exartima

This repository is optimized for **Cursor** and **OpenAI Codex**.

## Start here (both tools)

Before non-trivial work, read **[docs/PRD.md](docs/PRD.md)** and follow the **MVP implementation order** below.

## Project snapshot

**Exartima** is a Greek-first web reference for car parts and garage slang. Users search or browse to learn what a part is and what their mechanic meant. v1 is **cars only** (`domain: car`). Educational only — not repair advice.

**Product phase:** **1 (MVP)** in progress — Phase 0 complete (PRD + `docs/agent/` + `.cursor/` toolkit). Current status: [README.md](README.md#product-phase).

## Stack (fixed)

| Layer | Choice |
|-------|--------|
| App | Next.js + Payload CMS 3 |
| Hosting | Self-managed **Hetzner VPS** |
| Images | **Cloudinary** |
| Analytics | **Umami** (async script) |
| Public CSS | **Native CSS** + CSS Modules (no Tailwind/CSS-in-JS) |
| Accessibility | **WCAG 2.1 Level AA** (launch blocker) |
| Public UI language | Greek (`lang="el"`) |

## Repository map (update when code exists)

```
docs/PRD.md              Product requirements
docs/agent/              Portable playbooks (Codex + skills)
AGENTS.md                This file
.cursor/agents/          Cursor subagents
.cursor/skills/          Cursor skills
.cursor/rules/           Cursor rules
app/                     Next.js public routes (TBD)
src/payload/             Payload config & collections (TBD)
styles/ or app/globals.css   Design tokens (TBD)
```

## Git workflow (GitHub Flow)

Full spec: [docs/PRD.md §10.1–10.4](docs/PRD.md#10-infrastructure-tooling--styling).

| Rule | Detail |
|------|--------|
| Branching | **GitHub Flow** — `main` is deployable; feature branches → PR → merge |
| Branch names | Descriptive, e.g. `feat/homepage-search`, `fix/search-aria-live` |
| Commits | **Conventional Commits** — `feat: …`, `fix: …`, `docs: …`, `chore: …` (imperative, lowercase type) |
| Hooks | **Lefthook** — pre-commit (Biome on staged files), pre-push (lint + typecheck) |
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
```

Do **not** invent secrets. Use `.env.example` when added.

## MVP implementation order

1. Scaffold Next.js + Payload (SQLite); **Biome** + **Lefthook**; env template.
2. Collections `categories`, `parts` — see [docs/agent/payload-schema.md](docs/agent/payload-schema.md).
3. Seed categories + pilot parts; scale to ~80 car parts.
4. Layout: `lang="el"`, skip link, footer with `/αποποίηση-ευθύνης`.
5. Legal + about pages.
6. Homepage: hero search, «Προσφάτως προστέθηκαν», categories.
7. Search with alias-first ranking + `aria-live`.
8. Category + part pages; «Έτσι το λένε στο συνεργείο».
9. STT (el-GR) on home + search — supplemental to typing.
10. Cloudinary in admin; Umami in layout.
11. Run [docs/agent/a11y-aa.md](docs/agent/a11y-aa.md) checklist — block launch if fail.

Full DoD: PRD §13.

## Non-negotiables

- **No** `/οροι-συνεργειου` (no separate garage glossary section).
- Aliases on part pages + search only.
- Canonical part URL: `/εξαρτήματα/:slug` (not nested under category).
- Friend-tone Greek (εσύ); see PRD §8.
- WCAG **2.1 AA** on public site — not AAA, not deferred.
- Single Payload admin (developer only); no public registration.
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
