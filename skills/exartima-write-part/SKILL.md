---

name: exartima-write-part
description: Write or edit Exartima parts and categories in Payload with friend-tone Greek, aliases, and publishedAt. Use when adding parts, shop slang, or category content across any domain.
---

# Write Exartima part content

Read the full playbook: `docs/agent/content.md`

PRD schema & appendices: `docs/PRD.md` §6 and `seed/parts.json` / `seed/categories.json` for current examples.

## Quick checklist

- [ ] `summary_el` ≤160 chars
- [ ] `body` blocks: `whatIs` / `whatItDoes` / `where` / `whenYouHear` (all required on publish)
- [ ] `aliases_el` includes shop terms users search
- [ ] `relatedParts` reciprocal when an alias overlaps another part
- [ ] `domains` set from the 6 active domains (`car`, `motorcycle`, `scooter`, `tool`, `construction`, `farmland`) and `categories` share a domain
- [ ] `image_alt_el` if `image` is set (image optional, no fallback icon)
- [ ] Entry in `docs/content/priority-aliases.md` if adding a priority slang term
- [ ] `_status: 'published'` (`publishedAt` sets automatically on first publish)
- [ ] Live edits: prod `/admin`. New slugs: add to `seed/`, merge: imported once on boot (`SEED_ON_BOOT=1`)
