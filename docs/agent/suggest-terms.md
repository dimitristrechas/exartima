# Playbook: Suggest terms for approval (Exartima)

Use when the user asks the agent to **propose N garage terms / aliases / parts** for admin review, e.g. «πρότεινε 30 όρους», "suggest 20 terms", `/exartima-suggest-terms 15`.

**This is research-only.** It does not write to `seed/`, Payload, or `docs/content/priority-aliases.md`, and it does not commit. The admin approves/rejects; approved terms enter content via the [write-part flow](content.md).

PRD: [../PRD.md](../PRD.md) §12 (evidence tiers), §5.2 (search), §6 (content model). Priority aliases: [priority-aliases.md](../content/priority-aliases.md).

## Invocation

- Argument: **desired term count N** (default **20** if unspecified) and optional target domain (defaults to `car`; any of the 6 active domains supported: `car`, `motorcycle`, `scooter`, `tool`, `construction`, `farmland`).
- All four harnesses: Claude Code / OpenCode / Cursor via the `exartima-suggest-terms` skill; Codex by reading this playbook directly.

## Workflow

1. **Load context:** read PRD §12 evidence tiers, `docs/content/priority-aliases.md`, and `seed/` to know existing terms.
2. **Research (web search required):** find candidate terms from the accepted tiers:
   - **Tier A** — lexicographic/academic/journalistic: motori.gr glossary, ELETO terminology papers, Glavopoulos glossary, ΤΕΕ/ΕΛΟΤ, translatum.
   - **Tier A2** — commercial taxonomies: Skroutz category tree, TecDoc-derived Greek catalogs (strongest anchor for canonical `name_el`).
   - **Tier B** — live usage: forums (autoin.gr etc.), enthusiast blogs, Car.gr / used-parts listing titles, Skroutz search autocomplete (demand signal).
3. **Filter:**
   - Mainland Standard Modern Greek (ΚΝΕ) register only — **exclude Cypriot variants entirely** (e.g. στόπερ, ριμς, ραδιατέρ).
   - Scope to requested domain(s) (default `car`).
   - Deduplicate against existing terms and previous proposals in `docs/content/proposals/`.
   - Driver-culture slang that is not a part/alias/tool (e.g. κόντρα, λέζας) is out of scope.
4. **Score confidence** (evidence-derived, never model self-report):

   | Band        | Rule                                                         |
   | ----------- | ------------------------------------------------------------ |
   | high        | term in ≥2 Tier A/A2 sources                                 |
   | medium-high | 1 Tier A/A2 + ≥2 independent Tier B usages                   |
   | medium      | 1 Tier A/A2, or ≥3 independent Tier B usages                 |
   | low         | Tier B only / single mention — flag "needs domain knowledge" |

5. **Write proposal file** `docs/content/proposals/YYYY-MM-DD-N-terms.md` with the table below, and **present it in chat** for the admin. Stop there.

## Proposal format

```markdown
# Term proposals — YYYY-MM-DD (N requested)

| term    | proposed part / mapping       | confidence | evidence (tier, source, URL)         | status  |
| ------- | ----------------------------- | ---------- | ------------------------------------ | ------- |
| τακάκια | brake pads (`takakia-frenon`) | high       | A2 skroutz taxonomy …; A motori.gr … | pending |
```

- One evidence row per source; **every term must cite ≥1 real URL** — no uncited terms, ever.
- Ambiguous terms (multiple parts): list mappings together and mark **disambiguation**.
- `status` starts `pending`; admin marks `approved` / `rejected` (optionally with reason).

## After approval (separate step, on admin request)

Move approved terms into `docs/content/priority-aliases.md` (+ `seed/` entries) via the [content playbook](content.md); mark the proposal rows `approved` for the audit trail.

## Evidence rules

- Listings and forum text are used for **scoring only** — never republished into part bodies.
- Listings are count-with-threshold evidence (AI-generated titles exist in the wild).
- Cross-tier corroboration beats single-source frequency.
