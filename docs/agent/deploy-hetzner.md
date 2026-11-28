# Playbook: Deploy to Hetzner VPS (Exartima)

Use for **Dokploy**, Traefik, GHCR images, env, PostHog consent, observability — not feature UI.

PRD: [../PRD.md](../PRD.md) §10, §10.5.

## Architecture (MVP)

```
Internet → Cloudflare (proxy, Full strict TLS, static cache only)
        → Traefik (via Dokploy on single Hetzner VPS)
          └─ exartima-prod  → exartima.app → container (GHCR :prod)
                                              Postgres exartima_prod

Local dev ──SSH tunnel──→ same Postgres exartima_prod (one shared database)

Build: GitHub Actions on GitHub runners — NOT on the VPS (avoids CPU spikes).
Deploy: Action pushes image to public GHCR → Dokploy webhook → pull & run tagged image.
```

- **Single Hetzner VPS**; one **Dokploy application** (`exartima-prod`). **No staging environment.**
- **One Postgres database** (`exartima_prod`) shared by production and local dev.
- **PostHog Cloud EU** on production only, loaded after consent banner accept. Never locally.
- **Sentry** (free tier) for client/server errors; **Uptime Kuma** (on VPS) monitors `/api/health`.
- **Cloudflare:** orange-cloud DNS; **Full (strict)** to origin; cache static assets only (not SSR HTML).

## Step-by-step launch runbook (VPS + Dokploy already installed)

Assumes the Hetzner VPS, Dokploy, and a Cloudflare zone for `exartima.app` are already in place.

1. **Accounts / projects**
   - Create a Sentry project for Exartima; keep the DSN.
   - Create a PostHog Cloud EU project for production; keep the key + host.
   - Ensure the GitHub repo can push packages to GHCR (it does by default; the package will be created on first push and must be set **public**).

2. **Dokploy Postgres**
   - Create one Postgres service on the VPS with database `exartima_prod` and user `exartima_prod_user`.
   - Set a Dokploy **external port** (e.g. `5433`) so the DB is reachable from the VPS host for SSH tunnelling.
   - Keep that port **closed** in the Hetzner Cloud Firewall (Docker-published ports bypass `ufw`). Access is SSH tunnel only.

3. **Dokploy application**

   | App             | Hostname       | Image                                   | Branch |
   | --------------- | -------------- | --------------------------------------- | ------ |
   | `exartima-prod` | `exartima.app` | `ghcr.io/dimitristrechas/exartima:prod` | `main` |

4. **Environment variables**

   | Var                        | Prod (Dokploy)                                               | Local (`.env`)                                                 | Notes                                        |
   | -------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------- | -------------------------------------------- |
   | `DATABASE_URI`             | `postgres://exartima_prod_user:…@service:5432/exartima_prod` | `postgres://exartima_prod_user:…@127.0.0.1:5433/exartima_prod` | same DB; local goes through the SSH tunnel   |
   | `PAYLOAD_SECRET`           | long random                                                  | **same value as prod**                                         | shared DB → shared secret (sessions, tokens) |
   | `NEXT_PUBLIC_SITE_URL`     | `https://exartima.app`                                       | empty                                                          | canonical URL                                |
   | `NEXT_PUBLIC_POSTHOG_KEY`  | production key                                               | empty                                                          | consent-gated                                |
   | `NEXT_PUBLIC_POSTHOG_HOST` | `https://eu.i.posthog.com`                                   | empty                                                          | consent-gated                                |
   | `CLOUDINARY_*`             | account creds                                                | same                                                           | uploads from local admin land in Cloudinary  |
   | `SENTRY_DSN`               | optional                                                     | empty                                                          | server/edge errors                           |
   | `NEXT_PUBLIC_SENTRY_DSN`   | optional                                                     | empty                                                          | client errors                                |
   | `ADMIN_DISABLED`           | empty                                                        | empty                                                          | prod blocks admin by hostname; set to force  |

5. **GitHub secrets**
   - `DOKPLOY_PROD_WEBHOOK_URL`: copy the webhook URL from Dokploy → `exartima-prod` → Webhooks.

6. **Cloudflare**
   - Add orange-cloud A/AAAA records for `exartima.app` pointing to the VPS IP.
   - SSL/TLS → **Full (strict)**.
   - Create a cache rule that caches static assets only (e.g. `*.js`, `*.css`, images) and bypasses cache for HTML/SSR routes.

7. **Uptime Kuma**
   - Run Uptime Kuma on the VPS (e.g. as a Dokploy app or Docker Compose).
   - Add a monitor for `GET https://exartima.app/api/health`.

8. **Production deploy**
   - Merge to `main` to trigger the deploy workflow. Pending migrations run on server boot (`prodMigrations`).
   - Verify: `https://exartima.app` loads, `/admin`, `/api/users/*`, `/api/graphql` return 404, `/api/health` returns 200.
   - Trigger a test Sentry error and confirm it appears in the Sentry dashboard.
   - Confirm PostHog loads only after clicking «Αποδοχή» in the consent banner.

9. **First admin user + content**
   - Open the SSH tunnel, run `pnpm dev`, create the single admin user at `http://localhost:3005/admin`.
   - Seed when promoting content: `pnpm seed` (runs locally, writes to production).

## Dokploy applications

| Dokploy app     | Hostname       | Image tag                       | Branch | `/admin`                         |
| --------------- | -------------- | ------------------------------- | ------ | -------------------------------- |
| `exartima-prod` | `exartima.app` | `ghcr.io/<owner>/exartima:prod` | `main` | **Blocked** — public routes only |

`src/proxy.ts` returns 404 for `/admin`, `/api/users/*`, `/api/graphql*` when the host is `exartima.app` / `www.exartima.app` (also anywhere with `ADMIN_DISABLED=1`). This also closes Payload's `/api/users/first-register` on prod. Admin is used **locally only**, against the shared database.

## Postgres (shared by prod and local)

- One Dokploy **Postgres** service, one database `exartima_prod`.
- Local dev connects through an SSH tunnel — never a publicly open port:

  ```bash
  ssh -N -L 5433:127.0.0.1:<db-external-port> <vps>
  ```

- **Every local write is a production write:** admin edits, `pnpm seed`, `pnpm payload migrate`.
- Payload `push` is **off** (`src/payload.config.ts`) so `pnpm dev` never auto-syncs schema into prod.

## Schema changes (migrations)

1. Change the collection config.
2. `pnpm payload migrate:create <name>` — diffs against the last migration snapshot; commit the generated files.
3. Deploy: prod runs pending migrations on boot (`prodMigrations`). Prefer **additive** changes so the running prod container keeps working.
4. Need the new schema locally before deploy? `pnpm payload migrate` (via tunnel) — it changes prod immediately.

## Environment

Configure env vars in the Dokploy app and local `.env`. Never commit secrets.

Required vars: see PRD §10 (`PAYLOAD_SECRET`, `DATABASE_URI`, Cloudinary, `NEXT_PUBLIC_POSTHOG_*`, `SENTRY_DSN`, `ADMIN_DISABLED`).

Local: leave PostHog keys empty so analytics never loads.

## Docker image (built in CI, not on VPS)

- **Node 26 LTS**; Next.js `output: 'standalone'`.
- Multi-stage Dockerfile; `.dockerignore` excludes `.env` and secrets.
- **Public GHCR** package — no registry login on Dokploy; no secrets in build args or layers.
- **Tags:** `:prod` + commit SHA on merge to `main`.

Dokploy runs the pre-built image only — no `docker build` on Hetzner.

## Deploy flow (GitHub Actions → GHCR → Dokploy)

| Step | Where          | What                                                  |
| ---- | -------------- | ----------------------------------------------------- |
| 1    | GitHub Actions | `pnpm lint`, `pnpm typecheck`, `pnpm test` (Vitest)   |
| 2    | GitHub Actions | `docker build` + push to `ghcr.io/.../exartima:<tag>` |
| 3    | GitHub Actions | Call Dokploy prod deploy webhook                      |
| 4    | Dokploy        | Pull `:prod`, restart; pending migrations run on boot |
| 5    | Local          | Seed **manual** when promoting content (see below)    |

PR CI (feature branches): lint + typecheck + test.

Manual fallback: trigger Dokploy redeploy to re-pull current tag.

## Seed (hybrid content)

- `pnpm seed` runs **locally** through the SSH tunnel and writes straight to production. Manual only — no deploy hook.
- Export any local-admin CMS edits back to `seed/` before re-seeding, or seed overwrites them.
- CMS work happens in local `/admin` only.

## Health checks (Uptime Kuma)

- Monitor `GET /api/health` on `exartima.app`.
- Route returns 200 only if app is up **and** Postgres is reachable (`SELECT 1` or Payload ping).
- Unauthenticated; not a public HTML route.

## Reverse proxy & TLS

- **Traefik** via Dokploy routes hostnames to app containers.
- **Cloudflare Full (strict):** HTTPS end-to-end; Traefik uses Let's Encrypt or Cloudflare Origin Certificate.
- Only 80/443 public; DB reachable via SSH tunnel only.
- `NEXT_PUBLIC_NOINDEX=true` forces `X-Robots-Tag: noindex` on any deploy target (PRD §5.8).

## Backups

- **Dokploy / VPS volume snapshots** on schedule (no off-box `pg_dump` for MVP).
- Document restore procedure in runbook (TBD).
- Note: CMS edits not exported to `seed/` exist only in DB snapshots. Snapshot before running `pnpm seed` or migrations locally.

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
- `/admin`, `/api/users/*`, `/api/graphql*` blocked on production.
- Keep OS, Dokploy, and images updated.
- No secrets in logs or public GHCR layers.
