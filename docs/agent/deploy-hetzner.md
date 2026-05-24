# Playbook: Deploy to Hetzner VPS (Exartima)

Use for **server setup**, Docker, reverse proxy, env, Umami — not feature UI.

PRD: [../PRD.md](../PRD.md) §10.

## Architecture (MVP)

```
Internet → Caddy/Nginx (TLS) → Next.js + Payload (Node :3000)
                              → optional Postgres container
Umami: same VPS or separate (TBD)
```

## Environment

Copy `.env.example` → `.env` on server. Never commit secrets.

Required vars: see PRD §10 (`PAYLOAD_SECRET`, `DATABASE_URI`, Cloudinary, Umami public URLs).

## Docker Compose (sketch)

```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
    env_file: .env
    restart: unless-stopped
  # postgres:
  #   image: postgres:16
  #   ...
```

## Reverse proxy

- Terminate TLS (Let's Encrypt).
- Proxy `/` → `localhost:3000`.
- Only 80/443 public; do not expose DB port.

## Admin access

- Recommended: `staging.exartima.gr/admin` for edits; production read-heavy.
- Strong password; rate-limit `/admin` if possible.

## Deploy flow (manual MVP)

1. `git pull` on VPS (or CI SSH deploy).
2. `pnpm install && pnpm build`.
3. Restart app container / systemd unit.
4. Smoke test: home, search, `/admin`, legal page.

## Backups

- DB volume snapshots if Postgres.
- Document restore procedure in runbook (TBD).

## Umami

- Inject script via `NEXT_PUBLIC_UMAMI_*` in root layout.
- `async defer` — do not block render.

## Security

- Firewall: 22 (SSH restricted), 80, 443 only.
- Keep OS and images updated.
- No secrets in logs.
