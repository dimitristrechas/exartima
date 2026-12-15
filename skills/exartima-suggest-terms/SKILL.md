---

name: exartima-suggest-terms
description: Propose N Greek garage terms/aliases for admin approval using web research and the accepted evidence tiers (A/A2/B). Use when the user asks to suggest, propose, or find a number of terms for review, e.g. "suggest 30 terms".
---

# Suggest Exartima terms for approval

Read the full playbook: `docs/agent/suggest-terms.md`

**Argument:** desired term count N (default 20 if unspecified) and optional target domain (defaults to `car`; any of the 6 active domains supported).

## Quick checklist

- [ ] Read PRD §12 evidence tiers + `docs/content/priority-aliases.md` + `seed/` (dedupe)
- [ ] Web research across Tier A / A2 / B sources
- [ ] Mainland ΚΝΕ only: no Cypriot variants; scoped to requested domain(s)
- [ ] Confidence: high / medium-high / medium / low per playbook rules (evidence-derived)
- [ ] Every term cites ≥1 real URL with tier tag
- [ ] Write `docs/content/proposals/YYYY-MM-DD-N-terms.md` + present table in chat
- [ ] All rows `pending` — **no** seed/Payload writes, **no** commits until admin decides
- [ ] After approval (only on request): move terms via `exartima-write-part` flow
