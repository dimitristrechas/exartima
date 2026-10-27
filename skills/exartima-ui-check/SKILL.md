---

name: exartima-ui-check
description: Verify Exartima public UI through the browser with agent-browser. Use proactively after every UI change and before claiming any public page works.
---

# Exartima UI check (agent-browser)

Read the full playbook: `docs/agent/ui-check.md`

**Target:** local `http://localhost:3000` with `pnpm dev` + seeded content.

## Quick checklist

- [ ] Postgres up (`docker compose up -d`) and `pnpm seed` run
- [ ] `pnpm dev` is running
- [ ] `agent-browser skills get core` loaded once in the session
- [ ] Snapshot each changed route's accessibility tree
- [ ] Test mobile viewport (320px)
- [ ] Confirm no PostHog/analytics requests on local/staging
- [ ] Keyboard interaction works where applicable
- [ ] Link findings to [a11y-aa.md](docs/agent/a11y-aa.md) where relevant

## Limits

- STT/voice cannot be automated — verify UI presence/keyboard only.
- Production `/admin` is blocked; never target it.
