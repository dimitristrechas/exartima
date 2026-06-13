---
name: exartima-write-part
description: Write or edit Exartima car parts and categories in Payload with friend-tone Greek, aliases, and publishedAt. Use when adding parts, shop slang, or category content.
---

# Write Exartima part content

Read the full playbook: [docs/agent/content.md](../../docs/agent/content.md)

PRD appendices: sample JSON (B), example page (F), starter list (G) in [docs/PRD.md](../../docs/PRD.md).

## Quick checklist

- [ ] `summary_el` ≤160 chars
- [ ] `body` blocks: τι είναι / τι κάνει / πού / πότε στο συνεργείο (all required)
- [ ] `aliases_el` includes shop terms users search
- [ ] `relatedParts` if alias overlaps another part
- [ ] `domains: ["car"]` for v1
- [ ] `image_alt_el` if image set; else category placeholder
- [ ] Entry in `docs/content/priority-aliases.md` if new slang term
- [ ] `publishedAt` on publish
- [ ] Staging: push `staging` branch → auto-seed; prod: manual `pnpm seed` on promote
