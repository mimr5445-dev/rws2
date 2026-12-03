# Next-session handoff

**Project:** RWS2 Geospatial Engine → Cinematic Runtime → future Video Production Studio
**Current milestone:** Stage 0 documentation foundation delivered; Stage 1 real-provider baseline blocked.
**Last verified code commit:** `5ef39bf36bcb48fb887214a7357a762e5a7ee0ce`
**Current branch:** `arena/5f304afc-rws2` (active; remain on this branch).
**Preserved pre-existing work:** `browser-evidence/REAL-PROVIDER-VALIDATION-AR.md` was untracked at task start and remains preserved. Do not reset/clean or delete it.

## What was completed

Task `RW-20261203-001` delivered the repository operating-system docs. See [`sessions/RW-20261203-001-governance-foundation.md`](sessions/RW-20261203-001-governance-foundation.md) for scope, verification and limitations. The current task did not change production implementation.

## Verified checks

- `npm test`: 815/815 passed, 0 failures, on Node v22.22.3 (80 test files discovered; 5 suites).
- `npm run build`: passed; Vite transformed 158 modules.
- Relative Markdown target check: 45 files, all relative link targets exist; trailing-whitespace scan passed. Heading anchors/external links were not validated.
- Independent fresh-agent usability walkthrough not done.

## Reported or not verified

- Prior Chromium report has WebGL2 and camera/scene checks, but 387 OSM requests failed; it used ellipsoid terrain. It does not prove satellite imagery or elevation.
- Esri, ion/World Terrain and Re:Earth have not been tested with live provider tiles in the reported evidence.
- No valid ion token was passed. Never invent a result or put a token in Git/logs.
- Studio authoring UI and encoded video export are not implemented/verified.

## Next task — RW-NEXT-001

**Title:** Real provider connectivity and baseline validation from a deployment-capable browser.
**Priority/status:** P0 / BLOCKED. Resume only when a runner can reach provider hosts; World Terrain additionally requires a valid ion token injected securely.
**Role:** Quality & Validation lead; provider-module reviewer consults.
**Allowed paths:** `browser-evidence/**`, `docs/operations/**` only. No production code.
**First action:** inspect the preserved provider report and current browser harness/config; confirm current origin/network permissions and safe credential provision before making requests.

**Acceptance:** prove actual Esri imagery decoded and visibly drawn at named locations/multiple zooms; test World Terrain and Re:Earth separately with metadata/mesh and non-ellipsoid elevation samples compared to independent references; capture attribution and source-specific failures. Record DNS/TLS/HTTP/CORS only when observable. If blocked, preserve exact observations and keep status blocked. Do not generalize OSM failures to another provider or equate Google Photorealistic with satellite imagery.

Detailed card: [`ACTIVE-TASKS.md`](ACTIVE-TASKS.md). Procedure: [`../agent-skills/PROVIDER-VALIDATION.md`](../agent-skills/PROVIDER-VALIDATION.md), [`../quality/QUALITY-GATES.md`](../quality/QUALITY-GATES.md).

## Important warnings

- Current harness selects OSM and ellipsoid; no in-app source selector. App HTTP 200 is not provider proof.
- OSM is street-map imagery, not satellite imagery. Ellipsoid is not actual terrain.
- A failure at one provider does not establish failure of another.
- `package.json` and README differ on Node support; do not alter either as a side effect of provider validation.
- Check current Git status before work. Preserve all unrelated changes and obey the current branch restriction.
