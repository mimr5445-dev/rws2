# Current milestone

**Milestone:** Maintain continuous project operations and unblock Stage 1 real-provider baseline.
**Strategic stage:** Stage 0 documentation foundation delivered by `RW-20261203-001`; Stage 1 globe/data validation is the immediate product gate. A fresh-agent usability walkthrough remains unverified.
**No production-code work is authorized by this milestone document.**

## Evidence state (do not conflate)

- **Verified in this governance session:** `npm test` passed 815/815 tests (80 discovered test files; Node `v22.22.3`); `npm run build` passed (Vite transformed 158 modules). These verify current code-level checks/build only.
- **Reported by prior browser evidence, not rerun in this session:** Chromium 158 headless/SwiftShader produced WebGL2 frames and camera/scene demonstrations; a browser check recorded OSM tile request failures and no JS/render errors. See `browser-evidence/REAL-BROWSER-REPORT-AR.md` and `validation-results.json`.
- **Partial / blocked:** `browser-evidence/REAL-PROVIDER-VALIDATION-AR.md` records that external provider connectivity could not be tested from the restricted sandbox; no fresh imagery/terrain data was downloaded in that validation task.
- **Not verified:** Esri tiles rendered at target places; Cesium World Terrain with valid ion token; Re:Earth metadata/mesh/heights; independent height comparisons; deployment-origin connectivity; current provider pricing/terms review.

## Work completed

- Standalone engine extraction is committed at `5ef39bf` on `arena/5f304afc-rws2`; this task is documenting the current operating system, not repeating extraction.
- Existing engine includes geodesy, Cesium/stub renderers, public renderer ports, camera controls, v7 scene validation/timeline/queue, provider factories, and test fixtures.
- Provider tests/evidence show factories/interfaces and retry logic; they do not prove external provider reachability or imagery/terrain rendering.

## Current blockers and risks

1. Provider-host egress from this sandbox is unavailable; a deployment-capable browser/runtime is required.
2. No ion token was passed by `src/browser-main.js`; do not invent an authenticated World Terrain result.
3. No full studio UI or encoded video output exists; these are later milestones, not completed features.
4. The package's Node engine range (`>=22.12.0`) and README's stated upstream-supported Node ranges differ; verify and resolve before defining a production runtime.
5. README and AGENTS referenced `docs/source-mapping/UPSTREAM-MANIFEST.md`, which was absent at audit; the initial high-level manifest is added under `docs/source-mapping/` with incomplete mappings labeled provisional.
6. `src/src/geo` is an empty nested path in the checkout; it is not cleaned up in this governance task. Investigate before any removal.

## Exit criteria for this milestone

- New agent onboarding and task ownership flow works from repository files.
- Provider validation task has access to a permitted deployment-like network and, where required, a securely supplied ion token.
- Esri images are proven decoded and drawn at requested sites/zoom levels; World Terrain and Re:Earth are separately proven with mesh and elevation samples or recorded as blocked.
- Terms/attribution are reviewed before a production-default decision.
- No browser/providercapability claim is promoted from Reported to Verified without new evidence tied to a commit/environment.
