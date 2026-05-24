# Playbook: Payload schema (Exartima)

Use when defining or changing **Payload collections**, hooks, or validation.

PRD: [../PRD.md](../PRD.md) §6, Appendix A.

## Collections (MVP)

### `categories`

| Field | Type | Notes |
|-------|------|-------|
| `slug` | text, unique | e.g. `frena` |
| `name_el` | text | Greek label |
| `description_el` | textarea | Optional short |
| `sort_order` | number | List order |
| `domains` | select hasMany | Domain enum |

### `parts`

| Field | Type | Notes |
|-------|------|-------|
| `slug` | text, unique | URL segment |
| `name_el` | text | Required |
| `summary_el` | textarea, max 160 | Required |
| `description_el` | richText | Required |
| `domains` | select hasMany | Default `car` |
| `categories` | relationship hasMany | Required |
| `aliases_el` | array of text | Required; index for search |
| `keywords_el` | array of text | Optional |
| `image` | upload → Cloudinary | Optional |
| `image_alt_el` | text | Required if image |
| `relatedParts` | relationship hasMany | Optional |
| `status` | select | `draft`, `published` |
| `publishedAt` | date | Set on publish hook |

### `content_reports` (Phase 2)

| Field | Type |
|-------|------|
| `part` | relationship |
| `issue_types` | select hasMany: name, description, image, category_domain |
| `message` | textarea |
| `page_url` | text |
| `status` | select: new, reviewed, fixed, dismissed |
| `admin_notes` | textarea |
| `reporter_ip_hash` | text |

## Domain enum

```typescript
type Domain =
  | 'car'
  | 'motorcycle'
  | 'scooter'
  | 'tool'
  | 'construction'
  | 'chorafi'; // farm
```

## Hooks

- **beforeChange (parts):** on `status` → `published` and no `publishedAt`, set `publishedAt = now`.
- **validate:** `image` present ⇒ `image_alt_el` required; `summary_el` length ≤160.

## Auth

- Single `users` collection; no public signup.
- Only developer account in v1.

## Search (app layer)

Index for public search: `name_el`, `aliases_el`, `keywords_el`, `summary_el`, plain text from `description_el`.

Rank alias exact matches above fuzzy body matches.
