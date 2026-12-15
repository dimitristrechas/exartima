# Playbook: Deploy to Hetzner VPS (Exartima)

Use for **Dokploy**, Traefik, GHCR images, env vars, backups, PostHog/Sentry, and security: not public feature UI.

PRD: [../PRD.md](../PRD.md) §10, §10.5.

## Architecture

```
Internet → Cloudflare (proxy, Full strict TLS, static cache only)
        → Traefik (via Dokploy on single ARM64 Hetzner VPS)
          └─ exartima-prod → exartima.app → ghcr.io/dimitristrechas/exartima:prod
                                                └─ Postgres exartima_prod (Dokploy service exartima-db)

Local dev → its own Postgres (docker-compose) — never the prod DB
Build     → GitHub Actions (ubuntu-24.04-arm) → public GHCR :prod → Dokploy webhook (no VPS build)
```

- **No staging environment.** Prod DB (`exartima_prod`) is canonical for content; local dev uses its own DB.
- **Prod admin:** `/admin`, `/api/users`, `/api/graphql`, `/api/graphql-playground` behind **Cloudflare Access** + Payload login (`ADMIN_DISABLED=1` acts as an emergency 404 kill switch in [src/proxy.ts](../../src/proxy.ts)).

## Current phase: private preview (no domain yet)

`exartima.app` is not purchased yet. Prod runs on the Dokploy generated domain until cutover:

| Item        | Value                                                                                                   |
| ----------- | ------------------------------------------------------------------------------------------------------- |
| URL         | `http://exartima-prod-0nai5m-dab709-5-75-152-4.sslip.io` (HTTP only; LE cert failed)                    |
| Dokploy     | project `exartima` → env `production` → app `exartima-prod`, Postgres `exartima-db`                     |
| Access      | Dokploy **Security → basic auth** on the whole app (user `exartima`); Payload login on `/admin`         |
| Indexing    | `NOINDEX=true` → `X-Robots-Tag: noindex, nofollow` + `<meta name="robots" content="noindex, nofollow">` |
| Site URL    | `SITE_URL=<sslip url>` (runtime fallback; leave build-time `NEXT_PUBLIC_SITE_URL` unset)                |
| Cloudinary  | on (`CLOUDINARY_*` set in Dokploy)                                                                      |
| Off for now | Cloudflare (DNS, Access, origin lock), PostHog, Sentry, Uptime Kuma (basic auth blocks healthchecks)    |
| Backups     | daily scheduled `pg_dump` to Cloudflare R2 (see [Backups](#backups))                                    |

Payload auth cookies are not marked `secure`, so `/admin` login works over plain HTTP during private preview.

### Cutover once `exartima.app` exists

1. Cloudflare zone + orange-cloud A/AAAA records + SSL/TLS **Full (strict)** + Access app + static-only cache rule (runbook step 6).
2. Email routing for `privacy@exartima.app` (referenced on `/privacy`): e.g. Cloudflare Email Routing to the maintainer inbox.
3. Dokploy: add domain `exartima.app` (HTTPS, Let's Encrypt), remove the sslip domain.
4. Env: set `SITE_URL=https://exartima.app` (or `NEXT_PUBLIC_SITE_URL`) and remove `NOINDEX`.
5. Remove Dokploy basic auth (Security tab); admin paths are then guarded by Cloudflare Access.
6. Hetzner Cloud Firewall: allow 80/443 **only from Cloudflare IP ranges** (Docker bypasses `ufw`, so use Hetzner's firewall).
7. Enable client Sentry/PostHog by setting GitHub repo **Variables** `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`, and `NEXT_PUBLIC_SENTRY_DSN` (passed as Docker `build-args` in [.github/workflows/deploy.yml](../../.github/workflows/deploy.yml) / [Dockerfile](../../Dockerfile)), and `SENTRY_DSN` in Dokploy runtime env.
8. Add Uptime Kuma monitor on `https://exartima.app/api/health`.

Same DB; no content migration needed.

## Launch runbook (VPS + Dokploy already installed)

1. **Accounts / packages:** Create Sentry project (keep DSN) and PostHog Cloud EU project (keep key + host). Ensure public GHCR package `ghcr.io/dimitristrechas/exartima` is **public** (no registry login needed on Dokploy).
2. **Dokploy Postgres:** Create service `exartima-db` (`exartima_prod` DB, `exartima_prod_user`), no external port. Pin the exact `postgres:<tag>` (exact minor, no digest) from [docker-compose.yml](../../docker-compose.yml).
3. **Dokploy app:** `exartima-prod`, image `ghcr.io/dimitristrechas/exartima:prod`, branch `main`.
4. **GitHub secret:** `DOKPLOY_PROD_WEBHOOK_URL` from Dokploy → `exartima-prod` → Webhooks.
5. **Cloudflare:**
   - Cache rule: cache static assets only (`*.js`, `*.css`, images); bypass cache for HTML/SSR routes.
   - Zero Trust → Access → Self-hosted app on `exartima.app` covering `/admin`, `/api/users`, `/api/graphql`, `/api/graphql-playground` (policy: Allow email OTP, 24h session).
   - Hetzner Cloud Firewall: restrict 80/443 to Cloudflare IPs (so `cf-connecting-ip` cannot be spoofed directly against the VPS).
6. **Deploy & verify:** Push/merge to `main` → verify `/`, `/api/health` (200), Cloudflare Access prompt on `/admin`, `/api/users/me`, `/api/graphql` (incognito), Sentry test error, and PostHog loading only after «Αποδοχή». Create the single admin user at `/admin` (first-register only works when `users` is empty).

## Environment variables

| Var                        | Where set (prod)                | Required?   | Notes                                                                  |
| -------------------------- | ------------------------------- | ----------- | ---------------------------------------------------------------------- |
| `DATABASE_URI`             | Dokploy runtime                 | **Yes**     | `postgres://exartima_prod_user:…@exartima-db:5432/exartima_prod`       |
| `PAYLOAD_SECRET`           | Dokploy runtime                 | **Yes**     | Long random (`openssl rand -hex 32`); also signs report IP HMAC        |
| `SEED_ON_BOOT`             | `Dockerfile` (`=1`)             | Prod yes    | Runs migrations + imports new `seed/` slugs on boot                    |
| `SITE_URL`                 | Dokploy runtime                 | Recommended | Runtime canonical/sitemap/OG base (fallback to `NEXT_PUBLIC_SITE_URL`) |
| `NOINDEX`                  | Dokploy runtime                 | Preview     | `true` forces `noindex, nofollow`                                      |
| `CLOUDINARY_CLOUD_NAME`    | Dokploy runtime                 | Optional    | Media adapter disabled when unset                                      |
| `CLOUDINARY_API_KEY`       | Dokploy runtime                 | Optional    |                                                                        |
| `CLOUDINARY_API_SECRET`    | Dokploy runtime                 | Optional    |                                                                        |
| `SENTRY_DSN`               | Dokploy runtime                 | Optional    | Server/edge errors (`tracesSampleRate: 0`, no PII)                     |
| `NEXT_PUBLIC_SENTRY_DSN`   | GitHub repo vars (`build-args`) | Optional    | Build-time inlined into client bundle                                  |
| `NEXT_PUBLIC_POSTHOG_KEY`  | GitHub repo vars (`build-args`) | Optional    | Build-time inlined; consent-gated (empty locally)                      |
| `NEXT_PUBLIC_POSTHOG_HOST` | GitHub repo vars (`build-args`) | Optional    | Defaults to `https://eu.i.posthog.com`                                 |
| `ADMIN_DISABLED`           | Dokploy runtime                 | Emergency   | `1` or `true` returns 404 on admin/auth/GraphQL routes                 |

## Postgres, migrations & boot seed

- **Version lock:** Prod (Dokploy) and local ([docker-compose.yml](../../docker-compose.yml)) must use the identical `postgres:<tag>` (exact minor, no digest) image.
  - Renovate Postgres PRs never automerge ([renovate.json](../../renovate.json)): update Dokploy's image first, then merge.
  - Majors are disabled in Renovate: major upgrades require `pg_upgrade` on prod plus bumping `POSTGRES_MAJOR` in [src/shared/postgres.ts](../../src/shared/postgres.ts).
  - `/api/health` returns `503` (`postgres_version_mismatch`) on major mismatch; [tests/versions-sync.test.ts](../../tests/versions-sync.test.ts) checks `docker-compose.yml` ↔ `POSTGRES_MAJOR` and `.nvmrc` ↔ `Dockerfile`.
- **Boot sequence ([src/instrumentation.ts](../../src/instrumentation.ts) → [src/payload.config.ts](../../src/payload.config.ts)):** When `SEED_ON_BOOT=1`, Payload initializes at startup, applies pending `prodMigrations` (failure stops boot), then runs `runSeed` to import any `seed/` slugs not yet recorded in `seed_imports` (logs error without taking the site down; never overwrites existing docs or recreates deleted ones).
- **Schema changes:** Create migrations locally via `pnpm payload migrate:create <name>`, commit under `src/migrations/`, and deploy (prefer additive changes).

## Docker & CI/CD

- **Node 26 LTS** pinned in [.nvmrc](../../.nvmrc) and [Dockerfile](../../Dockerfile); Next.js `output: 'standalone'`.
- **Platform:** `linux/arm64` only, built natively on `ubuntu-24.04-arm` in [.github/workflows/ci.yml](../../.github/workflows/ci.yml) (PR build check) and [.github/workflows/deploy.yml](../../.github/workflows/deploy.yml) (`main` → pushes `:prod` + `:<sha>` to public GHCR, then POSTs `DOKPLOY_PROD_WEBHOOK_URL`).
- `.dockerignore` excludes `.env*`, `docs/`, `tests/`, `media/`, and harness folders from image context; no secrets in build layers.

## Backups

- **Dokploy scheduled `pg_dump`** of `exartima_prod` → Cloudflare R2 destination `R2-dimitristrechas`, prefix `exartima/`.
- Runs daily at `03:00` (`0 3 * * *`), retaining the latest **14** dumps (`exartima/exartima-db-c9r5br/backup-*.sql.gz`).
- Manual run / restore: Dokploy → `exartima-db` → Backups → Run / Restore. **Note:** restore procedure is still untested.

## Observability & Analytics

- **Uptime Kuma:** monitors `GET /api/health` (unauthenticated JSON; verifies app + Postgres reachability + `POSTGRES_MAJOR`).
- **Sentry:** client + server + edge error reporting (`tracesSampleRate: 0`, `dataCollection` PII flags off). Operational monitoring, not consent-gated; disclosed on `/privacy`.
- **PostHog Cloud EU:** [PostHogGate.tsx](../../src/components/consent/PostHogGate.tsx) loads `posthog-js` only after `localStorage` consent (`Αποδοχή`) and when `NEXT_PUBLIC_POSTHOG_KEY` is non-empty (`autocapture: false`, `capture_pageview: false`, `capture_pageleave: false`). Currently captures `consent_accepted` only (search/part telemetry not yet wired).

## Security checklist

- Hetzner Cloud Firewall: ports 22 (SSH restricted), 80, 443 (Cloudflare IPs only after cutover). DB has no public port.
- Keep OS, Dokploy, and pinned container versions updated (via Renovate + CI).
- Never commit `.env` or secrets.
