---

name: exartima-payload-schema
description: Define or change Exartima Payload collections, domain enum, validation hooks, and migrations. Use when editing payload.config.ts or collection schemas.
---

# Exartima Payload schema

Read the full playbook: `docs/agent/payload-schema.md`

## Domain enum (all six active)

`car` | `motorcycle` | `scooter` | `tool` | `construction` | `farmland`

## Collections

- `categories`
- `parts` (drafts/versions via `_status`; body **blocks**: `whatIs`, `whatItDoes`, `where`, `whenYouHear`; hidden `search_text_el`)
- `media` (Cloudinary uploads when configured)
- `content_reports` (created via `POST /api/reports`)
- `seed_imports` (hidden boot-seed ledger)
- `users` (admin only)

## Validation highlights

- `beforeChange` checks all 4 body blocks + `categories` on publish, and `image_alt_el` whenever `image` is set
- Reciprocal `relatedParts` on alias collisions and part-category domain overlap are checked on `seed/` by `tests/seed-lint.test.ts`
- Schema changes ship via committed migrations (`pnpm payload migrate:create`)
