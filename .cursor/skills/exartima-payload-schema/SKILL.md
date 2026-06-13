---
name: exartima-payload-schema
description: Define or change Exartima Payload collections, domain enum, validation hooks, and content_reports for Phase 2. Use when editing payload.config.ts or collection schemas.
---

# Exartima Payload schema

Read the full playbook: [docs/agent/payload-schema.md](../../docs/agent/payload-schema.md)

## Domain enum

`car` | `motorcycle` | `scooter` | `tool` | `construction` | `chorafi`

v1 content uses **`car` only**.

## MVP collections

- `categories`
- `parts` (body **blocks**: whatIs, whatItDoes, where, whenYouHear)
- `users` (admin only)

Phase 2: `content_reports`

## Validation highlights

- All body blocks required on publish
- `relatedParts` reciprocal when aliases overlap
- 100% image or category placeholder at publish
- Search SQL + seed lint covered by Vitest
