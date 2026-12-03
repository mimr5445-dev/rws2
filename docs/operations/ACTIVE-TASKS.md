# Active task register

Task states: `BACKLOG`, `READY`, `IN_PROGRESS`, `BLOCKED`, `REVIEW`, `DONE`, `PARTIAL`. Do not infer a pass from code/interface existence. Full task fields: [`../team/TASK-TEMPLATE.md`](../team/TASK-TEMPLATE.md).

| Task ID | Priority | Module/role | Status | Goal / acceptance | Allowed paths |
|---|---|---|---|---|---|
| `RW-20261203-001` | P0 | Project Operations / Integrator | **DONE** | Operating-system docs delivered; originally checked 45-file links, 815/815 tests/build. Fresh-agent walkthrough not performed. Merged as PR #2. | Completed: docs/instructions/README link/PR template |
| `RW-20261202-002` | P0 | Project Operations / Integrator | **DONE** | Offline-first direction recorded in ADR/charter/roadmap/handoff. No implementation then. | Completed: docs and README |
| `RW-NEXT-001` | P3 (deferred) | Quality & Validation / Provider reviewer | **BACKLOG** | Historical live-provider plan retained for an optional online mode. Not a blocker or acceptance gate for the offline-first product. Revisit only if online mode is requested. | `browser-evidence/**`, `docs/operations/**` only |
| `RW-NEXT-002` | P1 | Globe Core / Integrator | **BACKLOG** | Resolve Node engine declaration versus upstream-supported Node statement; decide/document before any package metadata change. | Research/docs first; package manifest/lock only after integrator approval |
| `RW-NEXT-003` | P2 | Project Operations / Integrator | **BACKLOG** | Independent fresh-agent onboarding dry run. | `docs/**`, `AGENTS.md`, `GEMINI.md` only |
| `RW-NEXT-004` | P2 | Project Operations / Source-mapping reviewer | **BACKLOG** | Per-file upstream lineage/license/local-change mapping. | `docs/source-mapping/**` only |
| `RW-NEXT-005` | P3 | Project Operations / Integrator | **BACKLOG** | Investigate empty `src/src/geo/`; do not remove without review. | Research first; cleanup only after explicit task |
| `RW-NEXT-006` | P0 | Data & Geospatial / Integrator | **PARTIAL** | First movable offline Earth pack implemented; tests/build pass. Headless packaged browser acceptance under off-origin blocking passed; user-device acceptance and data redistribution review remain. No elevation or satellite imagery yet. | `public/data-packs/earth-starter/**`, `src/offline/**`, `src/browser-main.js`, `src/offline/*.test.mjs`, `index.html`, relevant `docs/**` |

## Latest acceptance update

Phase C now includes packaged local startup and PNG output; 856 tests/build/package pass. Real headless Chromium rendering and interaction passed under off-origin HTTP(S) blocking, zero external attempts/errors, 32 local responses. See [browser evidence](../../browser-evidence/LOCAL-PACKAGE-VALIDATION-AR.md). Underlying data rights and user-device acceptance remain open, so RW-NEXT-006 stays PARTIAL. Earlier implementation notes below are historical and their browser-unavailable statements are superseded by this update.

## RW-NEXT-006 — Offline Earth starter pack

- **Goal:** Create and verify a compact local world overview and movable globe with no map-service dependency in the smoke harness.
- **Implemented:** `public/data-packs/earth-starter/` contains `countries-50m.json` (756,420 bytes), manifest/checksum, README and retained ISC notice. Source is Natural Earth 4.1.0 generalized 1:50m country geometry distributed by `world-atlas@2.0.2`. `src/offline/earthStarter.js` decodes TopoJSON and paints local canvas imagery; `src/browser-main.js` uses it over the ellipsoid with WORLD/SANAA buttons. Existing Cesium drag/zoom remains available. No runtime dependency added.
- **Scope and limits:** generalized country context only; not official/cadastral boundaries. No elevations, satellite imagery, relief or text labels. The local package file is under 1 MB. Underlying data redistribution requires review; this does not grant exclusive ownership of the source data.
- **Validation:** focused 6 offline-pack tests passed; full `npm test` passes 821/821; `npm run build` passes with 159 modules transformed; local Vite requests for HTML/module/manifest/geometry returned 200. Static source test confirms harness entry has no external URL.
- **Pending:** no Chromium executable available (`playwright-core` present, browser binary absent), so no visual WebGL, drag/zoom or browser request log with network disabled. Keep status PARTIAL.
- **First action:** inspect live preview `Offline Earth Stage` on port 5174 in a real browser; test visible globe/borders, controls and console; then cold-start with external networking blocked and capture requests/screenshot. Preserve historic provider report.
- **Forbidden:** silent remote fallback, credentials, unreviewed bulk additions, claims that ellipsoid is real terrain or that this data is exclusively owned.
- **Next:** after offline acceptance, define distance measurement semantics and a local tool; only then evaluate regional elevation/imagery packs and rights.

Live-provider task `RW-NEXT-001` stays deferred and must not block this offline work.
