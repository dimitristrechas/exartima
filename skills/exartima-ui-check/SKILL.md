---

name: exartima-ui-check
description: Verify Exartima public UI through the browser with agent-browser. Use proactively after every UI change and before claiming any public page works.
---

# Exartima UI check (agent-browser)

Read the full playbook: `docs/agent/ui-check.md`

**Target:** local `http://localhost:3005` with `pnpm dev` + seeded content.

## Quick checklist

- [ ] Local Postgres up (`docker compose up -d`) and seeded
- [ ] `pnpm dev` is running (`http://localhost:3005`)
- [ ] `agent-browser skills get core` loaded once in the session
- [ ] Snapshot each changed route's accessibility tree
- [ ] Test mobile viewport (320px)
- [ ] Confirm no PostHog/analytics requests locally
- [ ] Keyboard interaction works where applicable
- [ ] Link findings to [a11y-aa.md](../../docs/agent/a11y-aa.md) where relevant

## Limits

- STT/voice cannot be automated — verify UI presence/keyboard only.
- Never target production `/admin` (live content).
