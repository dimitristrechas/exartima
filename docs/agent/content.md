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
   - `whatItDoes` — Τι κάνει (shown under one heading with `whatIs`: «Τι είναι και τι κάνει»)
   - `where` — Πού βρίσκεται (απλά)
   - `whenYouHear` — Πότε το ακούς στο συνεργείο
4. **aliases_el** — All slang/shop terms users might search (lowercase variants OK).
5. **domains** — `["car"]` for v1.
6. **categories** — At least one; must share a domain with the part.
7. **relatedParts** — **Required** when alias overlaps another part; reciprocal links.
8. **status** — `draft` while WIP; `published` when live.
9. **publishedAt** — Set on first publish (drives homepage recent list).
10. **image**: optional. No image means no image area on the page.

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

- Linked parts sharing an alias or its head word (e.g. «τρόμπα βενζίνης» / «τρόμπα φρένων»): section **«Μην το μπερδέψεις με»**
- Other links: **«Σχετικά εξαρτήματα»**

## Images

- Upload via Payload → Cloudinary when available.
- Always set **image_alt_el** in Greek when image present.
- Otherwise leave it empty. No fallback icon or placeholder is shown.
- No unlicensed shop photos.

## Categories (v1 car)

Suggested slugs: `kinitiras`, `frena`, `anarsi`, `ilektrika`, `karossi`, `exatmisi`, `metadosi`, `klimatismos`, `esoteriko`.

## Authoring workflow

**Prod DB is canonical.** Live content is created and edited in **`https://exartima.app/admin`** (behind Cloudflare Access + Payload login). Use draft → publish for review.

`seed/` is a **bootstrap** source, not a mirror of prod:

1. Bulk-add new parts to `seed/` JSON; update `docs/content/priority-aliases.md` for new slang (`chip: true` for chips).
2. Try locally: `docker compose up -d`, `pnpm seed --update`, `pnpm dev`.
3. Commit seed + priority list.
4. Merge to `main`. On deploy the prod container imports **new** slugs automatically (`SEED_ON_BOOT=1`). Each slug is imported once (`seed_imports` ledger): existing prod docs are never overwritten, and parts you delete in admin stay deleted.

Editing an existing part's entry in `seed/` does **not** change prod — edit it in prod `/admin`. `pnpm seed --update` (overwrite) is for the local DB only.

## Seed list

See PRD Appendix G for ~25 starter parts; extend slang-first toward **~50** via priority alias list.
