---
name: exartima-deploy-hetzner
description: Deploy Exartima to Hetzner VPS with Dokploy, Traefik, GHCR images, Postgres, env vars, and PostHog consent. Use when setting up production, staging, or server configuration.
---

# Deploy Exartima to Hetzner

Read the full playbook: [docs/agent/deploy-hetzner.md](../../docs/agent/deploy-hetzner.md)

## Reminders

- **Single Hetzner VPS** · **Dokploy** + Traefik · two apps (`exartima-staging`, `exartima-prod`)
- **Cloudflare** proxy (Full strict); cache static only
- **GHCR** public images — branch tags `:staging` / `:prod`; **no build on VPS**
- GitHub Actions: lint, typecheck, test, docker build, push, Dokploy webhook
- **Seed:** auto on staging deploy; **manual** on prod promote
- `/admin` on **staging only** — blocked on prod
- One Postgres service, two DBs; volume snapshots for backup
- PostHog prod only, after consent; **Sentry** + **Uptime Kuma** `/api/health`
- Never commit secrets
