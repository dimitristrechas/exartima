# Playbook: Content & parts (Exartima)

Use when authoring or editing **parts** and **categories** in Payload, or seeding Greek copy.

PRD: [../PRD.md](../PRD.md) §6, Appendix B, F, G. Priority aliases: [priority-aliases.md](../content/priority-aliases.md).

## Content strategy (MVP)

- **Slang-first:** seed from `docs/content/priority-aliases.md`, not balanced category quotas.
- Launch target: **~50 parts** with priority garage terms resolving cleanly.
- **Decoder-first:** aliases matter more than filling every category evenly.

## Part writing template (friend tone, εσύ)

1. **name_el** — Common Greek name; add clarification in parentheses if needed: «Μπουζί (μπουζί ανάφλεξης)».
2. **summary_el** — ≤160 chars; one sentence hook; also used as search disambiguator.
3. **body** blocks (all required on publish):
   - `whatIs` — Τι είναι
   - `whatItDoes` — Τι κάνει
   - `where` — Πού βρίσκεται (απλά)
   - `whenYouHear` — Πότε το ακούς στο συνεργείο
4. **aliases_el** — All slang/shop terms users might search (lowercase variants OK).
5. **domains** — `["car"]` for v1.
6. **categories** — At least one; must share a domain with the part.
7. **relatedParts** — **Required** when alias overlaps another part; reciprocal links.
8. **status** — `draft` while WIP; `published` when live.
9. **publishedAt** — Set on first publish (drives homepage recent list).
10. **image** or category **placeholder** — required before publish.

## Avoid

- Imperative repair steps («άλλαξέ το έτσι»).
- Textbook tone or long spec lists.
- Wrong alias → wrong part (prefer disambiguation entries).

## Aliases & disambiguation

| Term    | Risk               | Action                                                                       |
| ------- | ------------------ | ---------------------------------------------------------------------------- |
| δίσκος  | Brake vs clutch    | Two parts + reciprocal `relatedParts`; search shows both with disambiguators |
| φίλτρο  | Air/oil/fuel/cabin | Separate entries                                                             |
| σωλήνας | Context-dependent  | Split by domain when meanings differ                                         |

On part pages:

- Collision pairs: section **«Μην το μπερδέψεις με»**
- Other optional links: **«Σχετικά εξαρτήματα»**

## Images

- Upload via Payload → Cloudinary when available.
- Always set **image_alt_el** in Greek when image present.
- Otherwise use category placeholder SVG (launch requires one or the other).
- No unlicensed shop photos.

## Categories (v1 car)

Suggested slugs: `kinitiras`, `frena`, `anarsi`, `ilektrika`, `karossi`, `exatmisi`, `metadosi`, `klimatismos`, `esoteriko`.

## Seed workflow (hybrid)

1. Add/update part in `seed/` JSON (canonical).
2. Update `docs/content/priority-aliases.md` for new slang terms (`chip: true` for homepage/search chips).
3. Run `pnpm seed` locally (SSH tunnel) → writes to **production**; preview on local `/admin` and public routes. Use `status: draft` to stage parts unpublished.
4. Export any local-admin CMS tweaks back to `seed/`; commit seed + priority list.
5. Merge to `main` → prod deploy (image only); run **`pnpm seed` manually** on prod when ready to promote.

## Seed list

See PRD Appendix G for ~25 starter parts; extend slang-first toward **~50** via priority alias list.
