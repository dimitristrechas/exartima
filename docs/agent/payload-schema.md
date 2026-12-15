# Playbook: Payload schema (Exartima)

Use when defining or changing **Payload collections**, hooks, validation, or migrations.

PRD: [../PRD.md](../PRD.md) §6, Appendix A.

## Collections

### `categories` ([src/collections/Categories.ts](../../src/collections/Categories.ts))

| Field            | Type           | Notes                         |
| ---------------- | -------------- | ----------------------------- |
| `slug`           | text, unique   | Required; ASCII, e.g. `frena` |
| `name_el`        | text           | Required; Greek label         |
| `description_el` | textarea       | Optional short description    |
| `sort_order`     | number         | List order (default `0`)      |
| `domains`        | select hasMany | Required; default `['car']`   |

### `parts` ([src/collections/Parts.ts](../../src/collections/Parts.ts))

Drafts/versions enabled (`versions: { drafts: true }`, uses Payload's built-in `_status`: `'draft' | 'published'`).

| Field            | Type                 | Notes                                                                         |
| ---------------- | -------------------- | ----------------------------------------------------------------------------- |
| `slug`           | text, unique         | Required; ASCII URL segment                                                   |
| `name_el`        | text                 | Required                                                                      |
| `summary_el`     | textarea, max 160    | Required; search disambiguator (`maxLength: 160`)                             |
| `body`           | blocks               | Required; `whatIs`, `whatItDoes`, `where`, `whenYouHear` (`richText content`) |
| `domains`        | select hasMany       | Required; default `['car']`                                                   |
| `categories`     | relationship hasMany | Required (`≥1` enforced on publish)                                           |
| `aliases_el`     | text hasMany         | Required; shop terms for search & display                                     |
| `keywords_el`    | text hasMany         | Optional extra search terms                                                   |
| `image`          | upload → `media`     | Optional                                                                      |
| `image_alt_el`   | text                 | Required whenever `image` is set                                              |
| `search_text_el` | textarea             | Hidden (`admin.hidden: true`); computed in `beforeChange`                     |
| `relatedParts`   | relationship hasMany | Reciprocal links for disambiguation / related items                           |
| `publishedAt`    | date                 | Read-only sidebar; set on first publish                                       |

#### Part body blocks (`body`)

| Block slug    | Label                       | Public `h2` / order on page               |
| ------------- | --------------------------- | ----------------------------------------- |
| `whatIs`      | Τι είναι                    | Merged as `Τι είναι και τι κάνει` (2nd)   |
| `whatItDoes`  | Τι κάνει                    | Merged as `Τι είναι και τι κάνει` (2nd)   |
| `where`       | Πού βρίσκεται               | `Πού βρίσκεται` (3rd)                     |
| `whenYouHear` | Πότε το ακούς στο συνεργείο | `Πότε το ακούς στο συνεργείο` (1st, open) |

### `media` ([src/collections/Media.ts](../../src/collections/Media.ts))

Upload collection (`read: () => true`, required `alt` text). When `CLOUDINARY_*` env vars are set, [src/payload.config.ts](../../src/payload.config.ts) enables `@payloadcms/plugin-cloud-storage` with [src/storage/cloudinaryAdapter.ts](../../src/storage/cloudinaryAdapter.ts) (uploads to folder `exartima` with `overwrite: true`, keyed by filename stem).

### `content_reports` ([src/collections/ContentReports.ts](../../src/collections/ContentReports.ts))

Access: `create: () => false` (public form posts to `POST /api/reports`, which uses Local API + rate limiting); read/update/delete require logged-in user.

| Field              | Type                 | Notes                                                        |
| ------------------ | -------------------- | ------------------------------------------------------------ |
| `part`             | relationship → parts | Required                                                     |
| `issue_types`      | select hasMany       | Required (`name`, `description`, `image`, `category_domain`) |
| `message`          | textarea             | Optional (max 2000 chars validated in API)                   |
| `page_url`         | text                 | Optional site-relative path                                  |
| `status`           | select               | Required (`new`, `reviewed`, `fixed`, `dismissed`)           |
| `admin_notes`      | textarea             | Optional triage notes                                        |
| `reporter_ip_hash` | text                 | Read-only HMAC-SHA256 IP hash for abuse rate limiting        |

### `seed_imports` ([src/collections/SeedImports.ts](../../src/collections/SeedImports.ts))

Hidden admin ledger (`key` text, unique/indexed) tracking imported `seed/` slugs so boot seeding (`SEED_ON_BOOT=1`) never overwrites admin edits or recreates deleted docs.

### `users` ([src/collections/Users.ts](../../src/collections/Users.ts))

Payload auth collection (`email` + auth); single admin account, no public registration.

## Domain enum (all six active)

```typescript
type Domain = 'car' | 'motorcycle' | 'scooter' | 'tool' | 'construction' | 'farmland';
```

## Hooks, validation & migrations

- **`Parts` `beforeChange`:**
  - On first publish transition (`_status === 'published'`): verifies all 4 body blocks have non-empty Lexical content, `categories.length > 0`, and sets `publishedAt` if unset.
  - On every save: requires `image_alt_el` when `image` is present; rebuilds `search_text_el` via `buildSearchText({ ...originalRecord, ...dataRecord })`.
- **Seed lint ([tests/seed-lint.test.ts](../../tests/seed-lint.test.ts)):** validates `seed/` constraints not enforced in `Parts.beforeChange`: unique slugs, `summary_el <= 160`, all 4 body blocks non-empty, valid domains, part/category shared domain, reciprocal `relatedPartSlugs`, and reciprocal `relatedParts` on any overlapping alias.
- **Schema migrations:** local `pnpm dev` auto-pushes schema; production applies committed migrations in `src/migrations/` on boot (`prodMigrations`). Create migrations with `pnpm payload migrate:create <name>`, and run `pnpm generate:types` / `pnpm generate:importmap` when changing collections or admin components.

## Search (app layer)

- **Query (`src/search/query.ts`):** Postgres SQL `LIKE` over `translate(lower(search_text_el), ACCENT_FROM, ACCENT_TO)` for `_status = 'published'`.
- **Ranking (`src/search/ranking.ts`):** alias match → `name_el` → `summary_el` / `keywords_el` → body text (`Σχετικά εξαρτήματα`), prioritizing exact alias hits and Greek alphabetical tie-break.
- **Public pages:** use Payload Local API only: never hand-write SQL outside `src/search/` and `src/migrations/`.
