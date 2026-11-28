---

name: exartima-deploy-hetzner
description: Deploy Exartima to Hetzner VPS with Dokploy, Traefik, GHCR images, Postgres, env vars, and PostHog consent. Use when setting up production or server configuration.
---

# Deploy Exartima to Hetzner

Read the full playbook: `docs/agent/deploy-hetzner.md`

## Reminders

- **Single Hetzner VPS** · **Dokploy** + Traefik · one app (`exartima-prod`); no staging
- **Cloudflare** proxy (Full strict); cache static only
- **GHCR** public image `:prod` from `main`; **no build on VPS**
- GitHub Actions: lint, typecheck, test, docker build, push, Dokploy webhook
- **Seed:** **manual**, run locally via SSH tunnel
- `/admin` **local only** — blocked on prod (with `/api/users`, `/api/graphql`)
- One Postgres DB shared by prod + local dev; volume snapshots for backup
- PostHog prod only, after consent; **Sentry** + **Uptime Kuma** `/api/health`
- Never commit secrets
