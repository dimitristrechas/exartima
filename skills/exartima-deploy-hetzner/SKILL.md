---

name: exartima-deploy-hetzner
description: Deploy Exartima to Hetzner VPS with Dokploy, Traefik, GHCR images, Postgres, env vars, and PostHog consent. Use when setting up production or server configuration.
---

# Deploy Exartima to Hetzner

Read the full playbook: `docs/agent/deploy-hetzner.md`

## Reminders

- **Single Hetzner VPS (ARM64)** · **Dokploy** + Traefik · one app (`exartima-prod`); no staging
- **Cloudflare** proxy (Full strict); cache static only (or Dokploy basic auth + `NOINDEX=true` during private preview)
- **GHCR** public `linux/arm64` image `:prod` from `main`; **no build on VPS**
- **Migrations + seed:** automatic on container boot (`SEED_ON_BOOT=1`, `seed_imports` ledger)
- Prod `/admin`, `/api/users`, `/api/graphql`, `/api/graphql-playground` behind **Cloudflare Access**
- Prod DB on VPS (canonical content) + separate local DB; scheduled `pg_dump` backups to R2
- `NEXT_PUBLIC_POSTHOG_*` and `NEXT_PUBLIC_SENTRY_DSN` are build-time Docker args; PostHog runs prod-only after consent
- Never commit secrets
