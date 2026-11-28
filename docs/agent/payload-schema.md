# Playbook: Payload schema (Exartima)

Use when defining or changing **Payload collections**, hooks, or validation.

PRD: [../PRD.md](../PRD.md) §6, Appendix A.

## Collections (MVP)

### `categories`

| Field            | Type           | Notes          |
| ---------------- | -------------- | -------------- |
| `slug`           | text, unique   | e.g. `frena`   |
| `name_el`        | text           | Greek label    |
| `description_el` | textarea       | Optional short |
| `sort_order`     | number         | List order     |
| `domains`        | select hasMany | Domain enum    |

### `parts`

| Field          | Type                 | Notes                                         |
| -------------- | -------------------- | --------------------------------------------- |
| `slug`         | text, unique         | URL segment                                   |
| `name_el`      | text                 | Required                                      |
| `summary_el`   | textarea, max 160    | Required; search disambiguator                |
| `body`         | **blocks** (group)   | All required on publish — see below           |
| `domains`      | select hasMany       | Default `car`                                 |
| `categories`   | relationship hasMany | Required                                      |
| `aliases_el`   | array of text        | Required; index for search                    |
| `keywords_el`  | array of text        | Optional                                      |
| `image`        | upload → Cloudinary  | Optional                                      |
| `image_alt_el` | text                 | Required if image                             |
| `relatedParts` | relationship hasMany | **Required** when alias overlaps another part |
| `status`       | select               | `draft`, `published`                          |
| `publishedAt`  | date                 | Set on publish hook                           |

#### Part body blocks (`body`)

| Block field   | Public `h2`                 | Required on publish |
| ------------- | --------------------------- | ------------------- |
| `whatIs`      | Τι είναι                    | yes                 |
| `whatItDoes`  | Τι κάνει                    | yes                 |
| `where`       | Πού βρίσκεται               | yes                 |
| `whenYouHear` | Πότε το ακούς στο συνεργείο | yes                 |

Each block: rich text; friend tone (εσύ). Public template renders fixed heading order for a11y.

### `content_reports` (Phase 2)

| Field              | Type                                                      |
| ------------------ | --------------------------------------------------------- |
| `part`             | relationship                                              |
| `issue_types`      | select hasMany: name, description, image, category_domain |
| `message`          | textarea                                                  |
| `page_url`         | text                                                      |
| `status`           | select: new, reviewed, fixed, dismissed                   |
| `admin_notes`      | textarea                                                  |
| `reporter_ip_hash` | text                                                      |

## Domain enum

```typescript
type Domain = 'car' | 'motorcycle' | 'scooter' | 'tool' | 'construction' | 'farmland'; // farm
```

## Hooks & validation

- **beforeChange (parts):** on `status` → `published` and no `publishedAt`, set `publishedAt = now`.
- **validate:** `image` present ⇒ `image_alt_el` required; `summary_el` length ≤160.
- **validate (publish):** all four `body` blocks non-empty.
- **validate (publish):** every published part has `image` **or** category placeholder (app/plugin layer).
- **seed lint / beforeChange:** if term in `aliases_el` overlaps another published part, require reciprocal `relatedParts`.

## Auth

- Single `users` collection; no public signup.
- Only developer account in v1.
- Recommended: draft in **local** admin (writes to prod DB as draft); promote via git seed ([PRD §10.5](../PRD.md#105-deploy--environments)).

## Content source (hybrid)

- Canonical for MVP: `seed/` JSON + [priority-aliases.md](../content/priority-aliases.md).
- **Seed:** manual `pnpm seed` from local (via SSH tunnel) — writes to production.
- **Schema:** `pnpm payload migrate:create`; prod runs pending migrations on boot. `push` is off — never rely on dev auto-sync.
- **Production:** `pnpm seed` manually when promoting content; CMS edits export back to git before prod promote.

## Search (app layer)

**Implementation:** dedicated **Postgres SQL** module (not Payload `find`). Public pages use Payload Local API only.

**Matching:** case-insensitive, diacritic-insensitive (ά→α). No Greeklish/fuzzy at MVP.

**Index:** `name_el`, `aliases_el`, `keywords_el`, `summary_el`, plain text from all `body` blocks.

**Tiered ranking:**

1. Alias match → **Άμεση αντιστοίχιση όρου** (multiple rows with `summary_el`/category disambiguator when needed)
2. `name_el`
3. `summary_el` / `keywords_el`
4. Block text only → **Σχετικά εξαρτήματα**

**Tests:** Vitest for normalization and ranking helpers.
