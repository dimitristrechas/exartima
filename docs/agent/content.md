# Playbook: Content & parts (Exartima)

Use when authoring or editing **parts** and **categories** in Payload, or seeding Greek copy.

PRD: [../PRD.md](../PRD.md) §6, Appendix B, F, G.

## Part writing template (friend tone, εσύ)

1. **name_el** — Common Greek name; add clarification in parentheses if needed: «Μπουζί (μπουζί ανάφλεξης)».
2. **summary_el** — ≤160 chars; one sentence hook.
3. **description_el** — Short blocks:
   - Τι είναι
   - Τι κάνει
   - Πού βρίσκεται (απλά)
   - Πότε το ακούς στο συνεργείο
4. **aliases_el** — All slang/shop terms users might search (lowercase variants OK).
5. **domains** — `["car"]` for v1.
6. **categories** — At least one; must share a domain with the part.
7. **status** — `draft` while WIP; `published` when live.
8. **publishedAt** — Set on first publish (drives homepage recent list).

## Avoid

- Imperative repair steps («άλλαξέ το έτσι»).
- Textbook tone or long spec lists.
- Wrong alias → wrong part (prefer disambiguation entries).

## Aliases & disambiguation

| Term | Risk | Action |
|------|------|--------|
| δίσκος | Brake vs clutch | Two parts + `relatedParts` |
| φίλτρο | Air/oil/fuel/cabin | Separate entries |
| σωλήνας | Context-dependent | Split by domain when meanings differ |

## Images

- Upload via Payload → Cloudinary.
- Always set **image_alt_el** in Greek when image present.
- No unlicensed shop photos.

## Categories (v1 car)

Suggested slugs: `kinitiras`, `frena`, `anarsi`, `ilektrika`, `karossi`, `exatmisi`, `metadosi`, `klimatismos`, `esoteriko`.

## Seed list

See PRD Appendix G for ~25 starter parts.
