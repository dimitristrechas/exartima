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
- `parts`
- `users` (admin only)

Phase 2: `content_reports`
