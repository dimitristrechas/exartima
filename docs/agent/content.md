# Playbook: Content & parts (Exartima)

Use when authoring or editing **parts** and **categories** in Payload or `seed/`.

PRD: [../PRD.md](../PRD.md) §6. Priority aliases: [priority-aliases.md](../content/priority-aliases.md). Schema details: [payload-schema.md](payload-schema.md).

## Content strategy

- **Decoder-first & slang-first:** prioritize garage/trade terms users hear over balanced category quotas.
- **All six domains are published:** `car` (~87 seeded parts across 13 categories), `motorcycle`, `scooter`, `tool`, `construction`, and `farmland` (~164 total seeded parts across 26 categories in [seed/parts.json](../../seed/parts.json) and [seed/categories.json](../../seed/categories.json)).
- **Register:** mainland Standard Modern Greek (ΚΝΕ) only: exclude Cypriot dialect variants across all domains.

## Part writing template (friend tone, εσύ)

1. **`name_el`**: Common Greek name; add clarification in parentheses if needed: «Μπουζί» or «Τουρμπίνα (υπερσυμπιεστής)».
2. **`summary_el`**: ≤160 chars; one-sentence hook; also serves as search disambiguator.
3. **`body` blocks** (all 4 required on publish):
   - `whatIs` — Τι είναι
   - `whatItDoes`: Τι κάνει (rendered merged with `whatIs` under «Τι είναι και τι κάνει»)
   - `where` — Πού βρίσκεται (απλά)
   - `whenYouHear`: Πότε το ακούς στο συνεργείο (**rendered first and open by default** on the part page)
4. **`aliases_el`**: Shop/slang terms users search.
5. **`domains`**: One or more from the 6-domain enum.
6. **`categories`**: At least one; should share a domain with the part (enforced for `seed/` in `tests/seed-lint.test.ts`).
7. **`relatedParts`**: Reciprocal links required when an alias overlaps another part (enforced for `seed/` in `tests/seed-lint.test.ts`).
8. **`_status` / `publishedAt`**: `draft` while WIP; `published` sets `publishedAt` automatically on first publish (drives homepage recent list).
9. **`image` / `image_alt_el`**: Optional; no fallback icon or placeholder when unset.

## Avoid

- Imperative repair steps («άλλαξέ το έτσι»).
- Textbook tone or long spec lists.
- Mapping an ambiguous alias to only one part without disambiguation.

## Aliases & disambiguation

| Term    | Risk               | Action                                                                       |
| ------- | ------------------ | ---------------------------------------------------------------------------- |
| δίσκος  | Brake vs clutch    | Two parts + reciprocal `relatedParts`; search shows both with disambiguators |
| φίλτρο  | Air/oil/fuel/cabin | Separate entries                                                             |
| σωλήνας | Context-dependent  | Split by domain when meanings differ                                         |

On part pages, [partitionRelated](../../src/shared/relatedParts.ts) splits `relatedParts` into:

- **«Μην το μπερδέψεις με»** for linked parts sharing an alias or its first word (e.g. «τρόμπα βενζίνης» / «τρόμπα φρένων»)
- **«Σχετικά εξαρτήματα»** for all other linked parts

## Images

- Upload via Payload `/admin` → Cloudinary when `CLOUDINARY_*` is configured.
- Always set **`image_alt_el`** in Greek when an image is attached.
- Note: [cloudinaryAdapter.ts](../../src/storage/cloudinaryAdapter.ts) uses `overwrite: true` keyed by filename stem in folder `exartima`, so use distinct filenames.
- No unlicensed shop photos.

## Authoring workflow

- **Live edits:** edit existing parts in **prod `/admin`** (see [deploy-hetzner.md](deploy-hetzner.md)).
- **New seed entries:** add new parts/categories to `seed/`, update [priority-aliases.md](../content/priority-aliases.md), test locally (`docker compose up -d && pnpm seed --update && pnpm dev` + `pnpm test` for seed lint), commit, and merge to `main`.
- On prod boot (`SEED_ON_BOOT=1`), only slugs not yet in `seed_imports` are created; existing prod docs are never overwritten. `pnpm seed --update` overwrites from `seed/` and is for local dev only.
