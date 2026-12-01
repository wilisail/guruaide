# Lembar Guru architecture · v0.2.0

## Execution and storage

Vercel serves static HTML, JavaScript, JSON, images and the pinned Relate WASM engine. A dedicated browser Worker owns an in-memory Relate graph for the active case. Inputs are parameters, not interpolated Cypher. The UI calls fixed actions; arbitrary query entry is not exposed.

On **Save on Device**, the Worker opens `opfs://lembarguru-v1`, populates a persistent Relate graph with the same importer, stores the case snapshot, and releases the handle. Reload reads that saved case into the active graph. Opening a store to detect browser support does not automatically persist current form changes. Unsupported or unavailable OPFS is reported; JSON export remains available.

The native [single-file fixture](../examples/lembarguru-demo.rl) is for reproducibility and inspection. It is not opened by the browser. Both surfaces share [graph-core.js](../graph-core.js).

## Graph model

![Graph model](diagrams/graph-model.svg)

| Relationship | Meaning |
|---|---|
| Teacher → WORKS_AT → School | One case's fictional organisational context |
| Teacher → TEACHES → TeachingAssignment → CONTEXT_FOR → Case | Class, subject and period belonging to the case |
| Case → HAS_FACT → Fact | One source value per input key |
| FormTemplate → HAS_FIELD → Field → USES_FACT → Fact | Multiple output fields reuse the same fact |
| FormTemplate → REQUIRES → Requirement → CHECKS → Fact | A versioned completeness check with source provenance |
| FormTemplate → DEPENDS_ON → FormTemplate | B depends on A, C on B, D on C |
| Field → CARRIED_FROM → Field | Four D fields preserve their explicit C origin |
| FormTemplate / Requirement → SOURCED_FROM → Source | Original reference and current workflow guidance |

The importer normalises strings and explicit boolean confirmations. A false confirmation remains incomplete. A requirement's presence check is not an inference that a teacher performed an activity or qualifies for a benefit. The application gives no official performance rating.

## User flow

![User flow](diagrams/user-flow.svg)

## One trace

```cypher
MATCH (form:FormTemplate)-[:DEPENDS_ON*0..3]->(needed:FormTemplate)
MATCH (needed)-[:REQUIRES]->(rule:Requirement)-[:CHECKS]->(fact:Fact)
RETURN DISTINCT form.id AS form, needed.id AS origin,
rule.id AS rule, fact.key AS factKey, fact.present AS fulfilled,
rule.source AS source
ORDER BY form, origin, rule
LIMIT 500
```

For the initial synthetic example, C lacks `followupWhen`. The D result reaches this same requirement through C and identifies C as its origin. Editing timing changes one Fact node and both draft fields. It does not remove D's checks for completed action, progress or reflection.

## Source versions

The 2023 annex supplies the physical A–D form layout. The official teacher workflow guide updated 14 July 2026 supplies the current broad sequence and completion confirmations. This prototype does not assert a complete reconciliation of all current official account fields, validation rules or regional requirements. Readiness is explicitly scoped to an independent worksheet.

## Language

`?lang=id` and `?lang=en` share graph identifiers and rules. Display labels, explanations and template headings change language; user-entered facts stay as entered. Two explicitly fictional example files make both demonstrations readable. The original government PDF remains Indonesian.
