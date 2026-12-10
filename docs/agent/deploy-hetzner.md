# Playbook: Deploy to Hetzner VPS (Exartima)

Use for **Dokploy**, Traefik, GHCR images, env, PostHog consent, observability — not feature UI.

PRD: [../PRD.md](../PRD.md) §10, §10.5.

## Architecture (MVP)

```
Internet → Cloudflare (proxy, Full strict TLS, static cache only)
        → Traefik (via Dokploy on single Hetzner VPS)
          └─ exartima-prod  → exartima.app → container (GHCR :prod)
                                              Postgres exartima_prod

Local dev → its own Postgres (docker-compose) — never the prod DB

Build: GitHub Actions on GitHub runners — NOT on the VPS (avoids CPU spikes).
Deploy: Action pushes image to public GHCR → Dokploy webhook → pull & run tagged image.
```

- **Single Hetzner VPS (ARM64, CAX)**; one **Dokploy application** (`exartima-prod`). **No staging environment.**
- **One prod Postgres database** (`exartima_prod`) — canonical for content. Local dev uses a separate `docker-compose` DB.
- **Prod `/admin`** is where live content is edited, guarded by **Cloudflare Access**.
- **PostHog Cloud EU** on production only, loaded after consent banner accept. Never locally.
- **Sentry** (free tier) for client/server errors; **Uptime Kuma** (on VPS) monitors `/api/health`.
- **Cloudflare:** orange-cloud DNS; **Full (strict)** to origin; cache static assets only (not SSR HTML).

## Current phase: private preview (no domain yet)

`exartima.app` is not bought yet. Prod runs on the Dokploy generated domain until it is.

| Item        | Value                                                                                           |
| ----------- | ----------------------------------------------------------------------------------------------- |
| URL         | `http://exartima-prod-0nai5m-dab709-5-75-152-4.sslip.io` (HTTP only; LE cert failed)            |
| Dokploy     | project `exartima` → env `production` → app `exartima-prod`, Postgres `exartima-db`             |
| Access      | Dokploy **Security → basic auth** on the whole app (user `exartima`); Payload login on `/admin` |
| Indexing    | `NOINDEX=true` → `X-Robots-Tag: noindex, nofollow` everywhere                                   |
| Site URL    | `SITE_URL=<sslip url>` (runtime; `NEXT_PUBLIC_SITE_URL` is build time, leave unset)             |
| Cloudinary  | on (`CLOUDINARY_*` set in Dokploy)                                                              |
| Off for now | Cloudflare (DNS, Access, origin lock), PostHog, Sentry, Uptime Kuma (basic auth blocks it)      |
| Backups     | daily to R2, see [Backups](#backups)                                                            |

Payload auth cookies are not `secure`, so `/admin` login works over plain HTTP.

### Cutover once `exartima.app` exists

1. Cloudflare zone + DNS + Full (strict) + Access on admin paths + cache rule (runbook step 6).
2. Dokploy: add domain `exartima.app` (HTTPS, Let's Encrypt), remove the sslip domain.
3. Env: `SITE_URL=https://exartima.app`, remove `NOINDEX`.
4. Remove basic auth (Security tab). Admin is then guarded by Cloudflare Access.
5. Hetzner firewall: 80/443 from Cloudflare IP ranges only.
6. Client Sentry/PostHog: `NEXT_PUBLIC_*` are inlined at build, so pass them as build args in `deploy.yml` (GitHub repo variables → Dockerfile `ARG`) before enabling.
7. Uptime Kuma monitor on `https://exartima.app/api/health`.

Same DB; no content migration.

## Step-by-step launch runbook (VPS + Dokploy already installed)

Assumes the Hetzner VPS, Dokploy, and a Cloudflare zone for `exartima.app` are already in place.

1. **Accounts / projects**
   - Create a Sentry project for Exartima; keep the DSN.
   - Create a PostHog Cloud EU project for production; keep the key + host.
   - Ensure the GitHub repo can push packages to GHCR (it does by default; the package will be created on first push and must be set **public**).

2. **Dokploy Postgres**
   - Create one Postgres service on the VPS with database `exartima_prod` and user `exartima_prod_user`.
   - Docker image: copy the exact `postgres:<tag>@sha256:<digest>` from `docker-compose.yml` (see [Postgres](#postgres)).
   - No external port needed — migrations and seed run inside the app container on boot.

3. **Dokploy application**

   | App             | Hostname       | Image                                   | Branch |
   | --------------- | -------------- | --------------------------------------- | ------ |
   | `exartima-prod` | `exartima.app` | `ghcr.io/dimitristrechas/exartima:prod` | `main` |

4. **Environment variables**

   | Var                        | Prod (Dokploy)                                               | Local (`.env`)                                         | Notes                                     |
   | -------------------------- | ------------------------------------------------------------ | ------------------------------------------------------ | ----------------------------------------- |
   | `DATABASE_URI`             | `postgres://exartima_prod_user:…@service:5432/exartima_prod` | `postgres://postgres:postgres@127.0.0.1:5432/exartima` | separate DBs                              |
   | `PAYLOAD_SECRET`           | long random                                                  | any (different from prod)                              | sessions, tokens, report IP HMAC          |
   | `NEXT_PUBLIC_SITE_URL`     | `https://exartima.app`                                       | empty                                                  | canonical URL                             |
   | `NEXT_PUBLIC_POSTHOG_KEY`  | production key                                               | empty                                                  | consent-gated                             |
   | `NEXT_PUBLIC_POSTHOG_HOST` | `https://eu.i.posthog.com`                                   | empty                                                  | consent-gated                             |
   | `CLOUDINARY_*`             | account creds                                                | same or empty                                          | local uploads land in the same Cloudinary |
   | `SENTRY_DSN`               | optional                                                     | empty                                                  | server/edge errors                        |
   | `NEXT_PUBLIC_SENTRY_DSN`   | optional                                                     | empty                                                  | client errors                             |
   | `ADMIN_DISABLED`           | empty                                                        | empty                                                  | `1` = kill switch: 404 admin + auth APIs  |

5. **GitHub secrets**
   - `DOKPLOY_PROD_WEBHOOK_URL`: copy the webhook URL from Dokploy → `exartima-prod` → Webhooks.

6. **Cloudflare**
   - Add orange-cloud A/AAAA records for `exartima.app` pointing to the VPS IP.
   - SSL/TLS → **Full (strict)**.
   - Create a cache rule that caches static assets only (e.g. `*.js`, `*.css`, images) and bypasses cache for HTML/SSR routes.
   - **Zero Trust → Access → Applications → Self-hosted**, domain `exartima.app`, paths `/admin`, `/api/users`, `/api/graphql` (one app, multiple paths). Policy: **Allow** → Emails = your address; login method One-time PIN. Session 24h.
   - Origin lock: Hetzner Cloud Firewall allows 80/443 **only from Cloudflare IP ranges**, so Access (and `cf-connecting-ip`) can't be bypassed by hitting the VPS IP.

7. **Uptime Kuma**
   - Run Uptime Kuma on the VPS (e.g. as a Dokploy app or Docker Compose).
   - Add a monitor for `GET https://exartima.app/api/health`.

8. **Production deploy**
   - Merge to `main` to trigger the deploy workflow. Pending migrations run on server boot (`prodMigrations`).
   - Verify: `https://exartima.app` loads; `/admin`, `/api/users/me`, `/api/graphql` show the Cloudflare Access challenge (incognito); `/api/health` returns 200.
   - Trigger a test Sentry error and confirm it appears in the Sentry dashboard.
   - Confirm PostHog loads only after clicking «Αποδοχή» in the consent banner.

9. **First admin user + content**
   - Pass Cloudflare Access, then create the single admin user at `https://exartima.app/admin` (first-register only works while no users exist).
   - Content: the first boot already imported `seed/`; nothing to run.

## Dokploy applications

| Dokploy app     | Hostname       | Image tag                       | Branch | `/admin`                      |
| --------------- | -------------- | ------------------------------- | ------ | ----------------------------- |
| `exartima-prod` | `exartima.app` | `ghcr.io/<owner>/exartima:prod` | `main` | **Cloudflare Access** + login |

Prod `/admin`, `/api/users/*`, `/api/graphql*` are guarded by **Cloudflare Access** (edge) and Payload login (app). `ADMIN_DISABLED=1` is an emergency kill switch: `src/proxy.ts` then returns 404 for those paths.

## Postgres

- **Prod:** one Dokploy Postgres service, database `exartima_prod` — canonical content.
- **Local:** `docker compose up -d` → separate DB; `pnpm seed --update` fills it from `seed/`.
- **Same version everywhere:** `docker-compose.yml` is the source of truth for the Postgres image (tag + digest). The Dokploy service uses the identical string.
  - Renovate Postgres PRs never automerge; set the new image in Dokploy, then merge.
  - Majors are disabled in Renovate: they need `pg_upgrade` on prod plus a `POSTGRES_MAJOR` bump in `src/shared/postgres.ts`.
  - `/api/health` returns 503 (`postgres_version_mismatch`) if the server major differs from `POSTGRES_MAJOR`; `tests/versions-sync.test.ts` ties the constant to `docker-compose.yml`.
- No manual prod DB commands. On container start (`src/instrumentation.ts` → Payload init): pending migrations (`prodMigrations`), then boot seed (`SEED_ON_BOOT=1`, set in the Dockerfile).
- Boot seed failure is logged and does not take the site down; a migration failure does (fix + redeploy).
- Schema migrations skip when their table already exists (DB created by dev `push`), so first deploy onto an existing DB is safe. Data migrations (e.g. `rebuild_search_text`) run once like any other.

## Schema changes (migrations)

1. Change the collection config.
2. `pnpm payload migrate:create <name>` — diffs against the last migration snapshot; commit the generated files.
3. Deploy: prod runs pending migrations on boot (`prodMigrations`). Prefer **additive** changes so the running prod container keeps working.
4. Locally, `pnpm dev` auto-pushes schema to the local DB (dev only).

## Environment

Configure env vars in the Dokploy app and local `.env`. Never commit secrets.

Required vars: see PRD §10 (`PAYLOAD_SECRET`, `DATABASE_URI`, Cloudinary, `NEXT_PUBLIC_POSTHOG_*`, `SENTRY_DSN`, `ADMIN_DISABLED`).

Local: leave PostHog keys empty so analytics never loads.

## Docker image (built in CI, not on VPS)

- **Node 26 LTS**; Next.js `output: 'standalone'`.
- Multi-stage Dockerfile; `.dockerignore` excludes `.env` and secrets.
- **Public GHCR** package — no registry login on Dokploy; no secrets in build args or layers.
- **Tags:** `:prod` + commit SHA on merge to `main`.
- **Platform:** `linux/arm64` only, built natively on `ubuntu-24.04-arm` (VPS is ARM64; an amd64 image fails with `no matching manifest for linux/arm64/v8`). CI's Docker build check uses the same runner.

Dokploy runs the pre-built image only — no `docker build` on Hetzner.

## Deploy flow (GitHub Actions → GHCR → Dokploy)

| Step | Where          | What                                                  |
| ---- | -------------- | ----------------------------------------------------- |
| 1    | GitHub Actions | `pnpm lint`, `pnpm typecheck`, `pnpm test` (Vitest)   |
| 2    | GitHub Actions | `docker build` + push to `ghcr.io/.../exartima:<tag>` |
| 3    | GitHub Actions | Call Dokploy prod deploy webhook                      |
| 4    | Dokploy        | Pull `:prod`, restart; pending migrations run on boot |
| 5    | Container boot | Migrations, then import new `seed/` slugs             |

PR CI (feature branches): lint + typecheck + test.

Manual fallback: trigger Dokploy redeploy to re-pull current tag.

## Seed (hybrid content)

- Prod DB is canonical; content is edited in prod `/admin`.
- Automatic on every boot (`SEED_ON_BOOT=1`): each `seed/` slug is imported **once**, tracked in the hidden `seed_imports` collection.
- Existing docs are adopted, never overwritten; docs deleted in admin are not re-created.
- `pnpm seed --update` overwrites from `seed/` — local DB only.

## Health checks (Uptime Kuma)

- Monitor `GET /api/health` on `exartima.app`.
- Route returns 200 only if app is up **and** Postgres is reachable (`SELECT 1` or Payload ping).
- Unauthenticated; not a public HTML route.

## Reverse proxy & TLS

- **Traefik** via Dokploy routes hostnames to app containers.
- **Cloudflare Full (strict):** HTTPS end-to-end; Traefik uses Let's Encrypt or Cloudflare Origin Certificate.
- Only 80/443 public (Cloudflare IPs only); DB has no external port.
- `NEXT_PUBLIC_NOINDEX=true` forces `X-Robots-Tag: noindex` on any deploy target (PRD §5.8).

## Backups

- **Dokploy scheduled `pg_dump`** of `exartima_prod` → R2 destination `R2-dimitristrechas`, prefix `exartima/`.
- Daily at 03:00 (server time, `0 3 * * *`), keeps the latest **14**.
- Files: `exartima/exartima-db-c9r5br/backup-*.sql.gz`. Manual run: Dokploy → `exartima-db` → Backups → Run.
- Restore: Dokploy → `exartima-db` → Backups → Restore (pick file). Restore procedure still untested.
- Prod content lives only in the DB, so these dumps are the backup.

## PostHog (production only)

- Load SDK **only after** consent (`localStorage` preference).
- Explicit events only — no session replay, no autocapture (PRD §10.5).
- Normalized search queries in events; disclosed on `/privacy`.

## Sentry (production)

- Client + server error reporting via Sentry free tier.
- **Not** gated by consent banner (operational monitoring, not analytics).
- Brief disclosure on `/privacy` (separate from PostHog).

## Security

- Firewall: 22 (SSH restricted), 80, 443 only (Hetzner Cloud Firewall — Docker bypasses `ufw`).
- `/admin`, `/api/users/*`, `/api/graphql*` behind Cloudflare Access on production.
- Keep OS, Dokploy, and images updated.
- No secrets in logs or public GHCR layers.
