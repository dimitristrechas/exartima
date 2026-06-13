# Playbook: Deploy to Hetzner VPS (Exartima)

Use for **Dokploy**, Traefik, GHCR images, env, PostHog consent, observability — not feature UI.

PRD: [../PRD.md](../PRD.md) §10, §10.5.

## Architecture (MVP)

```
Internet → Cloudflare (proxy, Full strict TLS, static cache only)
        → Traefik (via Dokploy on single Hetzner VPS)
          ├─ exartima-staging  → staging.exartima.app  → container (GHCR :staging)
          │                     Postgres exartima_staging
          └─ exartima-prod     → exartima.app          → container (GHCR :prod)
                                Postgres exartima_prod

Postgres: one Dokploy Postgres service, two logical databases (separate DB users per env).

Build: GitHub Actions on GitHub runners — NOT on the VPS (avoids CPU spikes).
Deploy: Action pushes image to public GHCR → Dokploy webhook → pull & run tagged image.
```

- **Single Hetzner VPS**; two **Dokploy applications** (`exartima-staging`, `exartima-prod`).
- **Postgres** from day one (one service, `exartima_staging` + `exartima_prod` DBs).
- **No analytics** on staging.
- **PostHog Cloud EU** on production only, loaded after consent banner accept.
- **Sentry** (free tier) for client/server errors; **Uptime Kuma** (on VPS) monitors `/api/health` on both hostnames.
- **Cloudflare:** orange-cloud DNS; **Full (strict)** to origin; cache static assets only (not SSR HTML).

## Dokploy applications

| Dokploy app | Hostname | Image tag | Branch | `/admin` |
|-------------|----------|-----------|--------|----------|
| `exartima-staging` | `staging.exartima.app` | `ghcr.io/<owner>/exartima:staging` | `staging` | **Enabled** — CMS drafts |
| `exartima-prod` | `exartima.app` | `ghcr.io/<owner>/exartima:prod` | `main` | **Blocked** — public routes only |

Block `/admin` (and admin API routes) on production via Traefik middleware or app middleware.

## Postgres

- One Dokploy **Postgres** service on the VPS.
- Two databases: `exartima_staging`, `exartima_prod`.
- **Separate DB user per environment** (staging user cannot access prod DB).
- Do not expose Postgres port publicly.

## Environment

Configure env vars in each Dokploy app. Never commit secrets.

Required vars: see PRD §10 (`PAYLOAD_SECRET`, `DATABASE_URI`, Cloudinary, `NEXT_PUBLIC_POSTHOG_*`, `SENTRY_DSN`).

Staging: omit or leave empty PostHog keys so analytics never loads.

## Docker image (built in CI, not on VPS)

- **Node 24 LTS**; Next.js `output: 'standalone'`.
- Multi-stage Dockerfile; `.dockerignore` excludes `.env` and secrets.
- **Public GHCR** package — no registry login on Dokploy; no secrets in build args or layers.
- **Branch tags:** `:staging` on push to `staging`; `:prod` on merge to `main`.

Dokploy runs the pre-built image only — no `docker build` on Hetzner.

## Deploy flow (GitHub Actions → GHCR → Dokploy)

| Step | Where | What |
|------|-------|------|
| 1 | GitHub Actions | `pnpm lint`, `pnpm typecheck`, `pnpm test` (Vitest) |
| 2 | GitHub Actions | `docker build` + push to `ghcr.io/.../exartima:<tag>` |
| 3 | GitHub Actions | Call Dokploy deploy webhook for target app |
| 4 | Dokploy | Pull tagged image, restart container |
| 5 | Staging only | Post-deploy hook runs `pnpm seed` (auto) |
| 6 | Prod | Seed **manual** when promoting content (see below) |

| Branch | Dokploy app | Host | DB | Seed |
|--------|-------------|------|-----|------|
| `staging` | `exartima-staging` | `staging.exartima.app` | `exartima_staging` | **Auto** on deploy |
| `main` | `exartima-prod` | `exartima.app` | `exartima_prod` | **Manual** on promote |

PR CI (feature branches): lint + typecheck + test; optionally Docker build without push.

Manual fallback: trigger Dokploy redeploy to re-pull current tag; run `pnpm seed` in a one-off container or Dokploy job.

## Seed (hybrid content)

- **Staging:** `pnpm seed` runs automatically after each staging deploy — preview matches `seed/` + `priority-aliases.md`.
- **Production:** run `pnpm seed` manually when intentionally promoting content (after exporting any staging CMS edits back to git).
- CMS work happens on `staging.exartima.app/admin` only.

## Health checks (Uptime Kuma)

- Monitor `GET /api/health` on **both** `exartima.app` and `staging.exartima.app`.
- Route returns 200 only if app is up **and** Postgres is reachable (`SELECT 1` or Payload ping).
- Unauthenticated; not a public HTML route.

## Reverse proxy & TLS

- **Traefik** via Dokploy routes hostnames to app containers.
- **Cloudflare Full (strict):** HTTPS end-to-end; Traefik uses Let's Encrypt or Cloudflare Origin Certificate.
- Only 80/443 public; do not expose DB port.
- Staging: `X-Robots-Tag: noindex` or meta `noindex` (PRD §5.8).

## Backups

- **Dokploy / VPS volume snapshots** on schedule (no off-box `pg_dump` for MVP).
- Document restore procedure in runbook (TBD).
- Note: prod CMS edits not exported to `seed/` exist only in DB snapshots.

## PostHog (production only)

- Load SDK **only after** consent (`localStorage` preference).
- Explicit events only — no session replay, no autocapture (PRD §10.5).
- Normalized search queries in events; disclosed on `/πολιτική-απορρήτου`.

## Sentry (both environments)

- Client + server error reporting via Sentry free tier.
- **Not** gated by consent banner (operational monitoring, not analytics).
- Brief disclosure on `/πολιτική-απορρήτου` (separate from PostHog).

## Security

- Firewall: 22 (SSH restricted), 80, 443 only.
- `/admin` blocked on production.
- Keep OS, Dokploy, and images updated.
- No secrets in logs or public GHCR layers.
