# Next-session handoff

**Project:** RWS2 Offline-First Geospatial Scene Engine → Cinematic Runtime → future Studio
**Branch:** `arena/5f304afc-rws2` (active; remain here).
**Code baseline:** `b6048ff`; offline Earth starter changes are uncommitted on this branch.
**Preserved pre-existing work:** `browser-evidence/REAL-PROVIDER-VALIDATION-AR.md` is untracked historical work; preserve it and do not reset/clean the workspace.

## Product direction

The user wants a locally loaded static globe to use as a stage for explanatory geography/history/politics/conflict scenes, not live intelligence or continuous monitoring. Online providers are not a baseline dependency. See [`../architecture/decisions/ADR-0004-offline-first-static-world.md`](../architecture/decisions/ADR-0004-offline-first-static-world.md).

## First offline pack implemented

- `public/data-packs/earth-starter/`: generalized 1:50m Natural Earth country geography (756,420 bytes), manifest/checksum, README and included ISC notice.
- `src/offline/earthStarter.js`: TopoJSON decoder and local canvas painter for country fills, outlines and graticule.
- `src/browser-main.js` + `index.html`: harness uses local canvas imagery on a WGS84 ellipsoid; WORLD/SANAA camera buttons; Cesium drag/zoom controls remain available.
- No runtime dependency added and no remote imagery URL configured in this harness.
- **Not included:** real elevation, terrain tiles, relief data, satellite imagery or labels. Boundaries are generalized for context, not official/cadastral measurements. Data redistribution review remains.

## Validation and gap

- `npm test`: **821 passed, 0 failed, 5 suites**.
- `npm run build`: **passed, 159 modules transformed**.
- Local HTTP smoke: HTML, JS modules, manifest and TopoJSON returned 200 from Vite on port 5174.
- Full tests include six new tests for TopoJSON, tiling/painter, local-only entry references and pack checksum.
- A real browser and network-disabled request log **have not been run**. `playwright-core` is installed but no Chromium executable is available. HTTP 200 and mock-canvas tests are not visual proof. The Vite preview is running under the process label **Offline Earth Stage** on port 5174.

## Continue RW-NEXT-006 — status PARTIAL

**First action:** open the preview in a browser and verify the 3D globe/borders, dragging/rotation, wheel zoom, WORLD/SANAA buttons, console and render loop. Then block external networking and cold-start; inspect network requests for zero off-origin map/data requests. Save a screenshot and dated browser report without overwriting historical evidence.

**Acceptance still open:** actual visible local geography; movement controls; successful offline cold start; no remote requests; source/date/credits visible; redistribution review. If browser access remains unavailable, keep status PARTIAL. Ellipsoid is not terrain; no satellite imagery is bundled.

Task card: [`ACTIVE-TASKS.md`](ACTIVE-TASKS.md). Pack notes: `public/data-packs/earth-starter/README.md`. Session record: [`sessions/RW-20261202-003-earth-starter-pack.md`](sessions/RW-20261202-003-earth-starter-pack.md).

## Follow-on

After offline acceptance, define and implement local distance measurement semantics/tooling. Then assess optional regional terrain/imagery data and source rights. Keep data bundles small, versioned and licensed. Live-provider task `RW-NEXT-001` stays deferred. Separate backlog: Node support discrepancy, fresh-agent onboarding, source map, empty `src/src/geo/` investigation.
