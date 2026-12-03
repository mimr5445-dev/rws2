# Active task register

Task states: `BACKLOG`, `READY`, `IN_PROGRESS`, `BLOCKED`, `REVIEW`, `DONE`, `PARTIAL`. Do not infer a pass from code/interface existence. Full acceptance and handoff fields are in [`../team/TASK-TEMPLATE.md`](../team/TASK-TEMPLATE.md).

| Task ID | Priority | Module/role | Status | Goal / acceptance | Allowed paths |
|---|---|---|---|---|---|
| `RW-20261203-001` | P0 | Project Operations / Integrator | **DONE** | Establish linked operating system, record code/evidence states, validate links, preserve history. Done: docs/skills/templates/ownership/roadmap delivered; 45-file relative link check passed; 815/815 tests and build passed; no production code changed. Limitation: independent fresh-agent usability walkthrough not performed. | `AGENTS.md`, `GEMINI.md`, `README.md` docs link, `docs/**`, `.github/pull_request_template.md` |
| `RW-NEXT-001` | P0 | Quality & Validation with Provider module reviewer | **BLOCKED** | Prove or accurately block Esri imagery, ion/World Terrain with secure token, and Re:Earth terrain via deployment-like browser. Require visibly drawn tiles and independent height comparisons. No production changes. Blocked by provider-host egress and ion credential availability. | `browser-evidence/**`, `docs/operations/**` only |
| `RW-NEXT-002` | P1 | Globe Core / Integrator | **BACKLOG** | Resolve Node engine declaration versus upstream-supported Node statement by checking exact runtime/build/source requirements and recording a decision; no package metadata change before explicit approval. | Research/docs first; package manifest/lock only after integrator approval |
| `RW-NEXT-003` | P2 | Project Operations / Integrator | **BACKLOG** | Conduct an independent fresh-agent onboarding dry run; note navigation friction and correct docs without altering production behavior. | `docs/**`, `AGENTS.md`, `GEMINI.md` only |
| `RW-NEXT-004` | P2 | Project Operations / Source-mapping reviewer | **BACKLOG** | Compare retained files to recorded upstream commit and expand the high-level manifest into per-file lineage/license/local-change notes; do not copy the upstream application into this repo. | `docs/source-mapping/**` only |
| `RW-NEXT-005` | P3 | Project Operations / Integrator | **BACKLOG** | Investigate empty `src/src/geo/` path; establish provenance and decide whether it is intentional. Do not remove until separately reviewed. | Research first; any cleanup requires explicit scoped approval |

## RW-NEXT-001 task card

- **Owning module:** G Quality & Validation; B Renderer/provider reviewer consulted, not parallel editor.
- **Goal:** Test actual provider requests and visible content per source from the intended deployment-like browser origin.
- **Current evidence:** Historical OSM `ERR_CONNECTION_CLOSED`; Esri/ion/Re:Earth not requested. No live image render, mesh or height samples.
- **Allowed:** `browser-evidence/**`, `docs/operations/**`. **Forbidden:** production implementation, dependencies, provider defaults, credentials in repo/logs.
- **Dependencies:** runner with provider-host network access; secure valid ion token if testing World Terrain; current official terms/credit review before recommendations.
- **Acceptance:** source-by-source DNS/TLS/HTTP/CORS where observable; imagery actually decoded and drawn at Sana'a/Aden/mountain/coast/non-Yemen locations and multiple zooms; terrain metadata/mesh and non-ellipsoid sample heights checked against independent named references/tolerance; attribution, retries/failures recorded. If environment prevents any step, report BLOCKED/Partial, never fabricated success.
- **Task template:** `docs/team/TASK-TEMPLATE.md`; browser procedure: `docs/agent-skills/PROVIDER-VALIDATION.md`.

No production task is authorized merely by roadmap items. Reprioritize only when a dependency or blocker changes with evidence.
