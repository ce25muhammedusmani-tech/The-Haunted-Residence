---
inclusion: fileMatch
fileMatchPattern: ["docs/ASSUMPTIONS.md", "docs/QA_REPORT.md", "src/architecture/**"]
---

# Assumptions policy

Uncertain design choices must not be invented as measured facts. Record them in `docs/ASSUMPTIONS.md` with a stable ID, a status (`KNOWN`, `ESTIMATED`, `ASSUMED`, `UNKNOWN`), the decision or evidence, and a change trigger.

When a dimension, opening, stair run, room extent or lighting choice changes, update the matching assumption row in the same change set. Meaningful technical choices belong in the relevant document under `docs/`; reference-derived facts belong in `docs/QA_REPORT.md`.

Specs in `.kiro/specs/` may reference assumption IDs so a requirement can be traced back to the evidence that justified it. If a new assumption is needed, add a new ID rather than overloading an existing one.
