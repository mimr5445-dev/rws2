# Known issues (active only)

Resolved issues remain in their historical records; do not delete them. Confidence labels distinguish confirmed cause from suspected cause.

| ID | Status | Priority | Summary | Impact / next action | Record |
|---|---|---|---|---|---|
| `ERR-20261203-001` | ACTIVE / environment-blocked; root cause likely, not fully diagnosed | P0 | Provider-host connectivity has not been proven. Historical OSM requests returned `ERR_CONNECTION_CLOSED`; sandbox egress is restricted. | Run provider tests from actual deployment-like browser; don't generalize OSM to Esri/ion/Re:Earth. | [`errors/ERR-20261203-001-provider-egress.md`](errors/ERR-20261203-001-provider-egress.md) |
| `ISSUE-002` | ACTIVE / not verified | P0 | No verified real satellite imagery or actual height terrain in the browser evidence; current smoke harness uses OSM and ellipsoid. | Resolve in `RW-NEXT-001`; no source selection or terrain success claim until pixels/heights verified. | [`experiments/EXP-20261203-002-provider-validation.md`](experiments/EXP-20261203-002-provider-validation.md) |
| `ISSUE-003` | ACTIVE / documentation inconsistency | P2 | `package.json` allows Node `>=22.12.0`; README states upstream supported ranges `>=24.14.0 <25 || >=26 <27`. Current tests/build passed on 22.22.3, but support policy is unclear. | Research exact source/runtime support and record decision before altering manifest/lock. | `docs/operations/ACTIVE-TASKS.md` (`RW-NEXT-002`) |
| `ISSUE-004` | ACTIVE / needs investigation | P3 | Empty nested path `src/src/geo` exists; no files found. | Determine whether generated/editor residue or intentional, then propose cleanup in a separately scoped task. Do not delete now. | Current audit recorded in governance session |

## Closed issue policy

When an issue is resolved, move it to an appendix or mark it `CLOSED` with resolution commit/evidence and link to its experiment/error record. Do not remove the history.
