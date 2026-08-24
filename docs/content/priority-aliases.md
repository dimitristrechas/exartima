# Priority aliases (slang-first seed)

Canonical list for MVP content seeding and homepage/search chips.  
PRD: [§6](../PRD.md#6-content-model-payload-cms), [§5.1](../PRD.md#51-homepage).

**Rules:**

- Add terms people actually hear at the συνεργείο before filling categories evenly.
- `chip: true` — show on homepage and search empty state (target **6–10** at launch).
- Multiple `part_slug` values — search disambiguation (grouped rows).
- Reciprocal `relatedParts` required when alias overlaps.
- **Target register: mainland Standard Modern Greek (ΚΝΕ).** Exclude Cypriot dialect variants entirely (e.g. στόπερ, ριμς, ραδιατέρ — ELETO Cypriot-terminology paper) from aliases and seeds in all phases, not just v1.
- Sources for term evidence are tiered; see PRD [§12](../PRD.md#12-risks--open-questions).

| term | part_slug(s) | chip | notes |
|------|--------------|------|-------|
| μπουζί | mpouzi | yes | |
| τακάκια | takakia-frenon | yes | |
| δίσκος | diskos-frenou, diskos-symplekti | yes | disambiguation |
| φίλτρο | filtro-aeros, filtro-ladiou, filtro-kabinas | no | disambiguation — add slugs as parts ship |
| ψαλίδι | psalidi-yalokatharistira | yes | |
| αμορτισέρ | amortiser | yes | |
| μπαταρία | mpataria | yes | |

*Expand toward ~50 parts; fix slug typos to match `seed/` (ASCII transliteration).*
