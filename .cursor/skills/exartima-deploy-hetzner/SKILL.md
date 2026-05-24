---
name: exartima-deploy-hetzner
description: Deploy Exartima to Hetzner VPS with Docker, TLS, env vars, and Umami. Use when setting up production, staging, or server configuration.
---

# Deploy Exartima to Hetzner

Read the full playbook: [docs/agent/deploy-hetzner.md](../../docs/agent/deploy-hetzner.md)

## Reminders

- Next.js + Payload on VPS (not Vercel)
- TLS at reverse proxy; ports 80/443 only
- Never commit secrets
- Recommend staging subdomain for `/admin`
