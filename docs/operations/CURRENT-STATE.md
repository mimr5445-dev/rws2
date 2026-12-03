# Current state (source of truth)

**Repository:** `mimr5445-dev/rws2`
**Branch:** `arena/5f304afc-rws2` (active; session branch restriction applies)
**HEAD:** `5ef39bf36bcb48fb887214a7357a762e5a7ee0ce` (`Replace studio with standalone globe engine`)
**Governance task:** `RW-20261203-001` documentation foundation delivered; no production implementation changes.
**Baseline at task start:** existing tree at the HEAD above, plus pre-existing untracked `browser-evidence/REAL-PROVIDER-VALIDATION-AR.md`; preserve that report. Documentation foundation now adds untracked `docs/`, root `AGENTS.md`/`GEMINI.md`, `.github/pull_request_template.md`, and one README onboarding link.
**Runtime used for checks:** Node `v22.22.3`, npm `10.9.8`; package declares `>=22.12.0`. Cesium 1.138.0, kdbush 4.0.2, Vite 6.4.4, vite-plugin-cesium 1.2.23; Cesium engine/widgets overrides 22.3.0.

## Status key

- **Verified:** directly exercised in this session with command/evidence stated.
- **Reported:** evidence exists from an earlier session, not rerun now.
- **Partial:** some parts exist or passed, but acceptance is incomplete.
- **Broken:** current failure directly reproduced and root cause known.
- **Not Started:** no implementation/evidence located.
- **Unknown:** repository audit did not establish the answer.

## Capability/status matrix

| Capability | Status | Evidence / boundary |
|---|---|---|
| WGS84 geodesy/math | **Verified (code/tests)** | `src/geo/`; `npm test` passed 815 tests. Not external geodetic certification. |
| Renderer abstraction and Cesium adapter | **Verified (code/tests/build)** | `src/render/contract/`, `src/render/cesium/`, `src/render/stub/`; build and tests pass. Cesium is the only production renderer found. |
| Browser WebGL globe rendering | **Reported** | Historical Chromium/SwiftShader run in `browser-evidence/validation-results.json`; not repeated for governance. |
| Geographic camera and camera flight | **Verified (Node tests); Reported (browser)** | Current Node suite passed; browser result is historical. |
| Scene document v7 validation, timeline and queue playback | **Verified (Node tests); Reported (browser)** | `src/director/` and `src/scenes/`; not a complete Studio or public Director product API. |
| Esri/OSM/ion imagery factories and switchable imagery port | **Partial** | Code/unit tests exist. Actual Esri image rendering unproven; prior OSM network errors are not evidence against other providers. |
| Real satellite imagery visible on the globe | **Unknown / Not Verified** | Harness selects OSM; no accepted evidence proves actual satellite tiles. OSM is not satellite imagery. |
| Cesium World Terrain | **Partial / Not Verified** | Factory requires ion token; none passed in the historical harness. No accepted mesh/elevation sample. |
| Re:Earth terrain | **Partial / Not Verified** | Factory/retry code exists; no live `layer.json`, mesh or height result. |
| Terrain elevation versus ellipsoid | **Not Verified** | Historical browser used `EllipsoidTerrainProvider`, which is not real terrain. |
| Shared provider status UI | **Not Started / Unknown** | Provider contract events exist in places; no validated user-facing provider status surface was found in the standalone smoke harness. |
| Scene editing Studio UI | **Not Started** | Authoring helpers exist; no complete editor found. |
| Stable universal asset/element registry | **Partial / Provisional** | Subsystem IDs/draw sets exist; no product-wide registry contract verified. |
| Encoded video production/export | **Not Started** | Image capture/conformance are not a production export workflow. |
| Current provider pricing/production legal review | **Unknown** | Local attribution/notices exist; current official terms/pricing review not completed. |
| Operating-system documentation foundation | **Verified (files/links/status)** | onboarding, charter, roadmap, architecture, ownership, quality gates, skills, task/session/error/experiment templates and state handoff are present. Relative Markdown links checked in 45 files; trailing-whitespace scan passed. Independent fresh-agent usability walkthrough not performed. |

## Current checks for RW-20261203-001

| Check | Result | Scope |
|---|---|---|
| `npm test` | **Verified PASS: 815 tests, 0 failures; 80 test files discovered, 5 suites** | Node v22.22.3. Current code regression suite; not browser/provider proof. |
| `npm run build` | **Verified PASS: Vite 6.4.4, 158 modules transformed** | Build only; not external-source connectivity. |
| Relative Markdown target validation | **Verified PASS: 45 Markdown files; all relative link targets exist and trailing whitespace scan passed** | Inline Python check; checks target existence, not heading anchors, semantics, or links to external sites. |
| Browser/provider network | **Not rerun** | Historical evidence remains Reported; see reports below. |
| Production-code diff review | **Verified: none** | Current task diff is documentation/instructions/PR template only; no `src/`, package manifest/lock, renderer, camera or Cesium implementation edits. |

## Historical evidence (preserved)

- `browser-evidence/REAL-BROWSER-REPORT-AR.md` and `validation-results.json`: prior Chromium 158 headless / WebGL2 / SwiftShader camera and scene run; 13 checks reported passing, but 387 OSM network failures and ellipsoid terrain. Not proof of satellite imagery or elevation.
- `browser-evidence/CAMERA-INPUT-AND-PROVIDER-AUDIT-AR.md`: past camera intervention and source audit; old baseline section was superseded in that report.
- `browser-evidence/REAL-PROVIDER-VALIDATION-AR.md`: retained pre-existing, untracked Arabic report. It says no new Esri/ion/Re:Earth requests or measurements were made; likely egress restriction is not a proven root cause. No live provider success is claimed.
- `docs/operations/experiments/EXP-20261203-002-provider-validation.md` indexes the prior report retrospectively; it does not assert a new experiment. `docs/operations/errors/ERR-20261203-001-provider-egress.md` classifies the blocker and preserves root-cause uncertainty.
- Prior commit/session claims of 5/5 camera regressions and 815/815 tests were previously reported. This governance session independently reran the current Node suite/build, not browser tests.

## Project state and next blocker

Stage 0 documentation foundation has been delivered in this task. A fresh-agent usability walkthrough remains desirable follow-up, not evidence of failure. Stage 1 is blocked because real imagery/terrain must be tested from a deployment-capable browser with provider access; World Terrain additionally needs a valid ion token supplied securely. See `NEXT-SESSION.md` and `ACTIVE-TASKS.md`.

## Known discrepancies and cautions

- `package.json` permits Node `>=22.12.0`, while README gives upstream-supported Node ranges `>=24.14.0 <25 || >=26 <27`. Tests/build passed on 22.22.3, but production support policy is unresolved; see `RW-NEXT-002`.
- Empty `src/src/geo/` exists in the checkout; it was not changed or removed. Investigate separately.
- Source manifest is high-level/provisional, not file-by-file provenance.
- Documentation describes future Studio/asset/export work as Not Started/Provisional; do not promote it based on roadmap or helpers alone.
