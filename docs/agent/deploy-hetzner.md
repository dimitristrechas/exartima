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

## Step-by-step launch runbook (VPS + Dokploy already installed)

Assumes the Hetzner VPS, Dokploy, and a Cloudflare zone for `exartima.app` are already in place.

1. **Accounts / projects**
   - Create a Sentry project for Exartima; keep the DSN.
   - Create a PostHog Cloud EU project for production; keep the key + host.
   - Ensure the GitHub repo can push packages to GHCR (it does by default; the package will be created on first push and must be set **public**).

2. **Dokploy Postgres**
   - Create one Postgres service on the VPS.
   - Create databases `exartima_staging` and `exartima_prod`.
   - Create separate users: `exartima_staging_user` (owns only `exartima_staging`) and `exartima_prod_user` (owns only `exartima_prod`).
   - Do **not** expose the Postgres port publicly.

3. **Dokploy applications**

   | App                | Hostname               | Image                                      | Branch    |
   | ------------------ | ---------------------- | ------------------------------------------ | --------- |
   | `exartima-staging` | `staging.exartima.app` | `ghcr.io/dimitristrechas/exartima:staging` | `staging` |
   | `exartima-prod`    | `exartima.app`         | `ghcr.io/dimitristrechas/exartima:prod`    | `main`    |

   For each app, set the environment variables below. Staging leaves PostHog keys empty.

4. **Environment variables per app**

   | Var                        | Staging                                                            | Prod                                                         | Notes                                                |
   | -------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------ | ---------------------------------------------------- |
   | `DATABASE_URI`             | `postgres://exartima_staging_user:…@service:5432/exartima_staging` | `postgres://exartima_prod_user:…@service:5432/exartima_prod` | per-env user                                         |
   | `PAYLOAD_SECRET`           | long random                                                        | long random                                                  | `openssl rand -hex 32`                               |
   | `NEXT_PUBLIC_SITE_URL`     | `https://staging.exartima.app`                                     | `https://exartima.app`                                       | canonical URL                                        |
   | `NEXT_PUBLIC_POSTHOG_KEY`  | empty                                                              | production key                                               | consent-gated                                        |
   | `NEXT_PUBLIC_POSTHOG_HOST` | empty                                                              | `https://eu.i.posthog.com`                                   | consent-gated                                        |
   | `CLOUDINARY_CLOUD_NAME`    | same                                                               | same                                                         | Cloudinary account                                   |
   | `CLOUDINARY_API_KEY`       | same                                                               | same                                                         |                                                      |
   | `CLOUDINARY_API_SECRET`    | same                                                               | same                                                         |                                                      |
   | `SENTRY_DSN`               | optional                                                           | optional                                                     | server/edge errors                                   |
   | `NEXT_PUBLIC_SENTRY_DSN`   | optional                                                           | optional                                                     | client errors                                        |
   | `ADMIN_DISABLED`           | empty                                                              | empty                                                        | prod blocks `/admin` by hostname; set to force block |

5. **GitHub secrets**
   - `DOKPLOY_STAGING_WEBHOOK_URL`: copy the webhook URL from Dokploy → `exartima-staging` → Webhooks.
   - `DOKPLOY_PROD_WEBHOOK_URL`: copy the webhook URL from Dokploy → `exartima-prod` → Webhooks.

6. **Staging auto-seed hook**
   - In Dokploy → `exartima-staging` → Advanced → Post-deployment command, add:

     ```
     tsx scripts/seed.ts
     ```
   - The image installs `tsx` globally and copies `scripts/`, `seed/`, and `src/` for this purpose.

7. **Cloudflare**
   - Add orange-cloud A/AAAA records for `exartima.app` / `staging.exartima.app` pointing to the VPS IP.
   - SSL/TLS → **Full (strict)**.
   - Create a cache rule that caches static assets only (e.g. `*.js`, `*.css`, images) and bypasses cache for HTML/SSR routes.

8. **First staging deploy**
   - From `main`, create and push a `staging` branch:

     ```bash
     git checkout -b staging
     git push -u origin staging
     ```
   - GitHub Actions builds and pushes `:staging`, then calls the Dokploy staging webhook.
   - Verify: `https://staging.exartima.app` loads, seeded parts are visible, `/admin` works, `X-Robots-Tag: noindex` is present, no PostHog network requests.

9. **Uptime Kuma**
   - Run Uptime Kuma on the VPS (e.g. as a Dokploy app or Docker Compose).
   - Add monitors for `GET https://exartima.app/api/health` and `GET https://staging.exartima.app/api/health`.

10. **Production deploy**
    - Merge `main` (or promote `staging` after verifying it) to trigger the prod workflow.
    - Verify: `https://exartima.app` loads, `/admin` returns 404, `/api/health` returns 200.
    - Trigger a test Sentry error and confirm it appears in the Sentry dashboard.
    - Confirm PostHog loads only after clicking «Αποδοχή» in the consent banner.
    - Seed production manually when promoting content:

      ```bash
      # via Dokploy one-off terminal / job in the prod container
      tsx scripts/seed.ts
      ```

## Dokploy applications

| Dokploy app        | Hostname               | Image tag                          | Branch    | `/admin`                         |
| ------------------ | ---------------------- | ---------------------------------- | --------- | -------------------------------- |
| `exartima-staging` | `staging.exartima.app` | `ghcr.io/<owner>/exartima:staging` | `staging` | **Enabled** — CMS drafts         |
| `exartima-prod`    | `exartima.app`         | `ghcr.io/<owner>/exartima:prod`    | `main`    | **Blocked** — public routes only |

`/admin` is blocked on production by `src/proxy.ts` when the host is `exartima.app` / `www.exartima.app`. You can also force the block anywhere by setting `ADMIN_DISABLED=1`.

## Postgres

- One Dokploy **Postgres** service on the VPS.
- Two databases: `exartima_staging`, `exartima_prod`.
- **Separate DB user per environment** (staging user cannot access prod DB).
- Do not expose Postgres port publicly.

## Environment

Configure env vars in each Dokploy app. Never commit secrets.

Required vars: see PRD §10 (`PAYLOAD_SECRET`, `DATABASE_URI`, Cloudinary, `NEXT_PUBLIC_POSTHOG_*`, `SENTRY_DSN`, `ADMIN_DISABLED`).

Staging: omit or leave empty PostHog keys so analytics never loads.

## Docker image (built in CI, not on VPS)

- **Node 26 LTS**; Next.js `output: 'standalone'`.
- Multi-stage Dockerfile; `.dockerignore` excludes `.env` and secrets.
- `tsx` is installed globally in the runner stage so the staging post-deploy hook can run `scripts/seed.ts`.
- **Public GHCR** package — no registry login on Dokploy; no secrets in build args or layers.
- **Branch tags:** `:staging` on push to `staging`; `:prod` on merge to `main`.

Dokploy runs the pre-built image only — no `docker build` on Hetzner.

## Deploy flow (GitHub Actions → GHCR → Dokploy)

| Step | Where          | What                                                  |
| ---- | -------------- | ----------------------------------------------------- |
| 1    | GitHub Actions | `pnpm lint`, `pnpm typecheck`, `pnpm test` (Vitest)   |
| 2    | GitHub Actions | `docker build` + push to `ghcr.io/.../exartima:<tag>` |
| 3    | GitHub Actions | Call Dokploy deploy webhook for target app            |
| 4    | Dokploy        | Pull tagged image, restart container                  |
| 5    | Staging only   | Post-deploy hook runs `tsx scripts/seed.ts` (auto)    |
| 6    | Prod           | Seed **manual** when promoting content (see below)    |

| Branch    | Dokploy app        | Host                   | DB                 | Seed                  |
| --------- | ------------------ | ---------------------- | ------------------ | --------------------- |
| `staging` | `exartima-staging` | `staging.exartima.app` | `exartima_staging` | **Auto** on deploy    |
| `main`    | `exartima-prod`    | `exartima.app`         | `exartima_prod`    | **Manual** on promote |

PR CI (feature branches): lint + typecheck + test; optionally Docker build without push.

Manual fallback: trigger Dokploy redeploy to re-pull current tag; run `tsx scripts/seed.ts` in a one-off container or Dokploy job.

## Seed (hybrid content)

- **Staging:** `tsx scripts/seed.ts` runs automatically after each staging deploy — preview matches `seed/` + `priority-aliases.md`.
- **Production:** run `tsx scripts/seed.ts` manually when intentionally promoting content (after exporting any staging CMS edits back to git).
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
- Normalized search queries in events; disclosed on `/privacy`.

## Sentry (both environments)

- Client + server error reporting via Sentry free tier.
- **Not** gated by consent banner (operational monitoring, not analytics).
- Brief disclosure on `/privacy` (separate from PostHog).

## Security

- Firewall: 22 (SSH restricted), 80, 443 only.
- `/admin` blocked on production.
- Keep OS, Dokploy, and images updated.
- No secrets in logs or public GHCR layers.
