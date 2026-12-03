# Known issues (active only)

Resolved or deferred issues remain recorded; do not delete historical evidence. Confidence labels distinguish confirmed cause from suspected cause.

| ID | Status | Priority | Summary | Impact / next action | Record |
|---|---|---|---|---|---|
| `DATA-001` | ACTIVE / partial implementation | P0 | Earth Starter v0.1.0 has generalized country geometry and local canvas painting, but real-browser network-disabled acceptance, local distance UI, elevation data and satellite imagery are not done. | Continue `RW-NEXT-006`: browser/network-disabled proof first; then data-rights and measurement work. Ellipsoid is not terrain. | [`../operations/ACTIVE-TASKS.md`](ACTIVE-TASKS.md) and [`../roadmap/CURRENT-MILESTONE.md`](../roadmap/CURRENT-MILESTONE.md) |
| `ERR-20261203-001` | HISTORICAL / environment-limited, root cause unknown | P3 for current offline goal | Historical OSM requests returned `ERR_CONNECTION_CLOSED`; Esri/ion/Re:Earth were not tested in that report. | Preserve as evidence for an optional online mode; this is not a blocker for the offline baseline. | [`errors/ERR-20261203-001-provider-egress.md`](errors/ERR-20261203-001-provider-egress.md) |
| `ISSUE-002` | DEFERRED / not an offline acceptance criterion | P3 | No verified live satellite imagery or actual provider terrain in historical browser evidence; harness used OSM and ellipsoid. | Keep `RW-NEXT-001` deferred unless an online mode is explicitly prioritized. This does not block local static data work. | [`experiments/EXP-20261203-002-provider-validation.md`](experiments/EXP-20261203-002-provider-validation.md) |
| `ISSUE-003` | ACTIVE / documentation inconsistency | P2 | `package.json` allows Node `>=22.12.0`; README states upstream supported ranges `>=24.14.0 <25 || >=26 <27`. Tests/build passed on 22.22.3, but support policy remains unclear. | Research exact runtime/source support and record decision before altering manifest/lock. | `docs/operations/ACTIVE-TASKS.md` (`RW-NEXT-002`) |
| `ISSUE-004` | ACTIVE / needs investigation | P3 | Empty nested path `src/src/geo` exists; no files found. | Determine provenance, then decide separately; do not delete now. | Governance audit / `RW-NEXT-005` |

## Closed/deferred issue policy

Keep resolved/deferred records and link new evidence. Mark deferral reason and the condition for reopening; do not erase history or relabel environment limitations as provider defects.
