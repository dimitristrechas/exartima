# Playbook: Git workflow (Exartima)

Branching, commits, and local hooks. PRD: [../PRD.md](../PRD.md) §10.1–10.4.

## GitHub Flow

1. Branch from `main` (e.g. `feat/hero-search`).
2. Commit with Conventional Commits.
3. Open PR → review → merge when CI/hooks pass.
4. Deploy from `main`.

`main` stays deployable. No long-lived `develop` in v1.

## Commits

```
<type>: <imperative summary>
```

Examples: `feat: add STT on search page`, `fix: footer legal link on part template`.

Types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`. Optional scope: `feat(search): …`.

## Lefthook

Config: `lefthook.yml` (committed). Install once per clone:

```bash
lefthook install
```

| Hook       | Typical commands                           |
| ---------- | ------------------------------------------ |
| pre-commit | Biome on staged files                      |
| pre-push   | `pnpm lint`, `pnpm typecheck`, `pnpm test` |

Do not skip hooks unless the user explicitly requests `--no-verify`.

## CI (GitHub Actions)

On PRs and deploy branches: `pnpm lint`, `pnpm typecheck`, `pnpm test` (Vitest), then Docker build.

Deploy branches: push image to public GHCR (`:staging` / `:prod`), trigger Dokploy webhook. See [deploy-hetzner.md](deploy-hetzner.md).

## Lint & format

**Biome** — `pnpm lint` → `biome check`. See PRD §10.4 for ESLint/Oxlint comparison.

WCAG AA launch checklist is separate ([a11y-aa.md](a11y-aa.md)).
