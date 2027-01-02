# Playbook: Git workflow (Exartima)

Branching, commits, hooks, CI, and dependency updates. PRD: [../PRD.md](../PRD.md) §10.1–10.4.

## GitHub Flow

1. Branch from `main` (e.g. `feat/hero-search`, `fix/search-aria-live`).
2. Commit with Conventional Commits.
3. Open PR → review → merge when CI/hooks pass.
4. Deploy from `main`.

`main` stays deployable. No long-lived `develop` branch.

## Commits

```
<type>: <imperative summary>
```

Examples: `feat: add STT on search page`, `fix: footer legal link on part template`.

Types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`. Optional scope: `feat(search): …`.

## Lefthook

Config: [lefthook.yml](../../lefthook.yml). Install once per clone:

```bash
lefthook install
```

| Hook       | Commands                                                       |
| ---------- | -------------------------------------------------------------- |
| pre-commit | `biome check --no-errors-on-unmatched --write` on staged files |
| pre-push   | `pnpm lint`, `pnpm typecheck`, `pnpm test`                     |

Do not skip hooks unless the user explicitly requests `--no-verify`.

## CI & Deploy (GitHub Actions)

- **PRs ([.github/workflows/ci.yml](../../.github/workflows/ci.yml)):** `pnpm lint`, `pnpm typecheck`, `pnpm test` (Vitest) on `ubuntu-latest`, plus `linux/arm64` Docker build check on `ubuntu-24.04-arm`.
- **Deploy ([.github/workflows/deploy.yml](../../.github/workflows/deploy.yml)):** on push to `main`, runs checks, builds/pushes `linux/arm64` image (`:prod` + `:<sha>`) to public GHCR, and triggers the Dokploy webhook. See [deploy-hetzner.md](deploy-hetzner.md).

## Dependency updates (Renovate)

- Self-hosted via [.github/workflows/renovate.yml](../../.github/workflows/renovate.yml) + [renovate.json](../../renovate.json) + [.github/renovate/config.js](../../.github/renovate/config.js). Shared settings (schedule, release-age holds, major grouping) come from [`dimitristrechas/renovate-config`](https://github.com/dimitristrechas/renovate-config); `renovate.json` holds only what is specific to this repo.
- **Schedule:** minor/patch/digest updates and lock file maintenance run on Mondays, majors daily before 10am Athens time. Security fixes ignore the schedule. GitHub can delay scheduled runs by hours, so avoid narrow windows: `schedule:weekly` (Monday before 4am) rarely matches.
- Minor/patch/digest deps automerge after CI, **except** `react`/`react-dom`, `@biomejs/biome` (runs `biome migrate` + format on branch), `node` major, and `postgres` (exact minor tag, no digest). Majors are grouped per ecosystem (npm, Actions, Docker) and merged by hand. Payload minor/patch is its own group, automerged.
- **Postgres & Node sync:** [tests/versions-sync.test.ts](../../tests/versions-sync.test.ts) fails CI if [Dockerfile](../../Dockerfile) drifts from [.nvmrc](../../.nvmrc) or [docker-compose.yml](../../docker-compose.yml) drifts from `POSTGRES_MAJOR` in [src/shared/postgres.ts](../../src/shared/postgres.ts).

## Lint & format

**Biome** ([biome.json](../../biome.json)): `pnpm lint` runs `biome check .`; `pnpm format` runs `biome check --write .`. Excludes generated `src/payload-types.ts`, `src/app/(payload)`, `src/migrations`, and `pnpm-lock.yaml`.

WCAG AA launch checklist is separate ([a11y-aa.md](a11y-aa.md)).
