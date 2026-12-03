# Current state (source of truth)

**Repository:** `mimr5445-dev/rws2`
**Branch:** `arena/5f304afc-rws2` (active; remain here)
**HEAD:** use `git rev-parse HEAD`; phases A–C merged, unified-project phase tracked in this branch
**Merged governance PR:** #2, merge commit `69425443b39f21eeacd661b85469802fa3d05738`.
**Preserved user work:** `browser-evidence/REAL-PROVIDER-VALIDATION-AR.md` remains untracked; preserve it.
**Current goal:** local/offline static globe stage for explanatory geography/history/politics/conflict scenes. Online providers are optional and not a baseline requirement.

## Latest delivery — Phase I: explanatory arrow and range

Two-point directional arrows and two-point illustrative circular ranges integrate with shared content, project/shot selection, PNG and WebM. WGS84-derived radius 100 m–1000 km; circle is approximate and not coverage/terrain/borders. Old builds reject the new item kinds. **890 full / 75 focused tests**, **173 build modules** passed; packaged Chromium tested creation, far-side behavior, project round-trip, selected preview PNG and WebM under blocked off-origin HTTP(S). See [phase record](sessions/RW-20261202-017-scene-symbols-phase.md). Vercel and real-phone acceptance remain open.

## Previous delivery — Phase H: shot workflow

Duplicate shots, opt in to update their saved camera pose, and preview one shot's item subset; preview can be exported as PNG and ends explicitly or on navigation. Shot writes validate before replacing state and old asynchronous part imports cannot append after project replacement. **884 full / 69 focused tests**, **173 build modules** passed; packaged Chromium checked copy/pose/export/import/reload and filtered-versus-restored PNG alongside video regressions. See [phase record](sessions/RW-20261202-016-shot-workflow-phase.md). Phone and Vercel acceptance remain open.

## Previous delivery — Phase G: video reliability

Recording uses a frozen project snapshot, renders first-shot content before creating the capture stream, cancels on scene/project changes and handles resize/early encoder termination without a partial download. **878 full / 63 focused tests**, **171 build modules** passed. Fresh packaged Chromium run and independent FFmpeg decode verified the first encoded frame excludes the test marker and contains credits, and the final frame differs; cancellation during preparation and active recording passed. One concurrent-load HTML-video timing assertion failed in an intermediate run and the harness was made independent of its wall-clock scheduling; that evidence is retained. See [phase record](sessions/RW-20261202-015-video-reliability-phase.md). No physical phone/Vercel or universal playback guarantee.

## Previous delivery — Phase F: local WebM sequence recording

Real-time browser recording of the scene with credits and per-shot filters; WebM support is browser-dependent. At most 120 s planned sequence, 100 MB recorded data, scene scaled to ≤1280×720 plus footer, target 24 fps, no audio/MP4/4K guarantee. Cancel or interruption discards partial files. **871 full / 56 focused tests**, **171 build modules** passed; final headless browser produced and decoded a changing WebM with 32 local responses and no observed external attempts/errors. A black time-zero decoded sample and later visible frames were observed. Physical phone and Vercel not verified. See [phase record](sessions/RW-20261202-014-local-video-phase.md).

## Previous delivery — Phase E: per-shot content selection

Shots can inherit all shared items or select a subset (including none) during sequence playback. The filter clears on stop/completion; deletion prunes references and project validation rejects dangling IDs. Older projects default to all. This is shared item definitions, not independent per-shot content editing (video was added in Phase F). **868 full tests / 53 focused / 171 build modules**; packaged Chromium test passed with 32 local responses and no off-origin attempts/errors. See [phase record](sessions/RW-20261202-013-shot-content-phase.md). Vercel/physical device acceptance remains open.

## Previous delivery — Phase D: unified project and timing

A single validated `rws2-project` file/storage key now combines project name, ordered camera poses with independent shot timing, shared authored content, default timing and content visibility. Legacy part files/keys remain supported/preserved. Import/new require inline confirmation, with session-only undo; invalid or stale file reads do not mutate the current project. **864 full tests**, **49 focused tests**, build/package **171 modules** passed. Packaged headless browser with off-origin HTTP(S) blocked passed actual combined export/import/undo and timed playback, with 32 local responses and no observed external attempts/errors. See [phase record](sessions/RW-20261202-012-unified-project-phase.md) and [browser run](../../browser-evidence/project-phase-2026-12-03T04-07-22-655Z/README.md). This supersedes earlier statements that timing is session-only or files must be separate; old part export controls remain available. Phase E adds shot-specific visibility subsets, not independent tracks or FOV (video was added in Phase F). User phone/Vercel verification and data redistribution review remain open.

## Previous delivery — Phase C: PNG and packaged local runtime

PNG export and a standalone local Node runtime bundle are implemented. **856 full tests / 41 focused offline tests passed**, build/package passed (**169 modules**). A fresh headless Chromium 158 context successfully cold-started the packaged site with all off-origin HTTP(S) requests blocked, routing disabling cache and service workers blocked: **32 local responses, zero off-origin attempts, zero page/console errors**. Globe/drawer/Yemen focus/marker/PNG/zoom/drag/reload/WORLD/SANAA passed. See [browser evidence](../../browser-evidence/LOCAL-PACKAGE-VALIDATION-AR.md), [phase record](sessions/RW-20261202-011-local-output-phase.md), [local startup](LOCAL-RUN-AR.md). This supersedes earlier unavailable-browser notes, not a physical offline phone test. Vercel deployment/user phone acceptance and data redistribution review remain open. At that phase, no PWA or video export; Phase F adds WebM recording.

## Previous delivery — Phase B: explanatory content

Local markers/titles, two-point routes and WGS84 ellipsoid surface measurement now have click-to-create tools, title/color editing, deletion, show/hide, local persistence and validated additive JSON import/export. Content files are separate from camera-bookmark files, not a full Studio/video document. Nearly antipodal measurements are explicitly rejected. Latest verification: **852 full-suite tests**, **37 focused offline tests**, build **168 modules**, all passed. Phone/Vercel visual acceptance, actual deployment and offline browser proof remain pending. See [content-phase session](sessions/RW-20261202-010-scene-content-phase.md). Earlier test results below are historical.

## Previous delivery — Phase A: local scene preparation

Delivery now groups related features into phases per user direction. Phase A adds local source-language country search, bookmark renaming/reordering, sequence preview with transition/hold controls and safe stop/manual-interaction cancellation. Phone tools remain collapsed and non-overlapping. Latest full suite: **843 passed**; latest focused suite: **28 passed**; latest build: **165 modules**, passed. Deployed visual acceptance remains pending. See [phase session](sessions/RW-20261202-009-scene-authoring-phase.md) for exact validation scope and [delivery phases](../roadmap/DELIVERY-PHASES.md) for later planned packages. This is preview, not video export; global timing is session-only.

## Previous follow-up — compact mobile tools

User's phone screenshot showed overlapping panels. Tools now start collapsed behind one small toggle, open in a separate bottom grid row (not over the map), and close with X/Escape. Removed standing instructions and success diagnostics; attribution moved into tools. Viewer resizes with map area. Latest validation: **833 full-suite tests**, **18 focused offline tests**, build **163 modules**, all passed. Actual phone/Vercel acceptance remains pending. See [mobile tools session](sessions/RW-20261202-008-mobile-tools.md). Earlier counts below are historical.

## Previous follow-up — camera bookmarks

Named local camera bookmarks are implemented (20 maximum), with restore flight, deletion, additive validated JSON import and backup export. Persistence is browser/origin-specific with explicit memory-only warning on failure; these are camera poses, not scene/video exports. Latest checks: **831 full-suite tests**, **16 focused offline tests**, **162 production-build modules**, all passed. Vercel/browser acceptance remains pending. See [camera bookmarks session](sessions/RW-20261202-007-camera-bookmarks.md). The country-selection test counts below describe the prior iteration.

## Previous follow-up — local country interaction

User confirmed the altitude-related darkness disappeared after disabling atmosphere/fog. Local country click selection, source-language names, highlighted outlines and a main-component camera focus button are now implemented. Arabic controls are included; Arabic country-name translation is deferred. Latest full Node suite: **825 passed**; focused offline tests: **10 passed**; production build: **160 modules**. Visual acceptance of selection awaits post-merge Vercel deployment; offline browser acceptance remains open. See [country selection session](sessions/RW-20261202-006-country-selection.md). Earlier pack-baseline results below are historical to that implementation.

## Status key

- **Verified:** directly exercised in a named environment with command/evidence.
- **Reported:** prior evidence exists but was not rerun now.
- **Partial:** some criteria pass, acceptance incomplete.
- **Broken:** failure reproduced; root cause established.
- **Not Started:** implementation/evidence not found.
- **Unknown:** audit did not establish the answer.

## Latest phase J — visual consistency and resilience

Natural Earth II raster bundled locally with Cesium, transparent generalized borders, saved natural/political style with missing-asset/tile-error fallback, mobile styling, camera framing and best-effort screen-space label separation. The raster is coarse and does not provide actual elevation. Full tests 898/898, offline 83/83, package 175 modules; headless Chromium local/off-origin-blocked run: 106 local responses, no external attempts/errors. See [phase record](sessions/RW-20261202-018-visual-resilience-phase.md). Device, Vercel and redistribution acceptance remain open.

## Capability/status matrix

| Capability | Status | Evidence / boundary |
|---|---|---|
| WGS84 geodesy/math | **Verified (code/tests)** | `src/geo/`; full Node suite passed. Not external geodetic certification. |
| Renderer abstraction and Cesium adapter | **Verified (code/tests/build)** | `src/render/contract/`, Cesium and stub adapters; Cesium is the only production renderer found. |
| Camera/scene v7 foundation | **Verified (Node tests); Reported (browser)** | Camera, timeline, validation and queue exist; not a complete Studio/Director API. |
| Offline Earth starter pack | **Partial / legal and device acceptance** | Local geometry decoded/checksummed; packaged headless browser cold-start/render passed under off-origin blocking. Physical user-device testing and redistribution review remain. |
| Local packaged harness | **Verified in bounded headless test** | Chromium/SwiftShader renders with off-origin HTTP(S) blocked, no observed external requests or errors. See final browser report; not all-device/OS-network certification. |
| Country borders/place references | **Partial** | Generalized Natural Earth country geometry included. Not authoritative/cadastral; no labels/place-name UI; redistribution review pending. |
| Offline elevation/terrain | **Not Started** | Ellipsoid only; no elevation samples or terrain tiles in pack. |
| Satellite imagery | **Not Started** | No current satellite imagery bundled. Local Natural Earth II shaded-relief raster is illustrative, not a live satellite source. |
| Local distance measurement | **Partial / code tested; browser pending** | Two user-selected points measured on WGS84 ellipsoid in Phase B. Not nearest-border, capital, road or terrain distance. Conservative near-antipode rejection; phone acceptance pending. |
| Optional live providers | **Partial / deferred** | Factories/tests exist, but live results unverified. Not a blocker for offline baseline. |
| Scene authoring Studio | **Not Started** | Helpers exist; no complete editor. |
| Universal asset registry | **Partial / provisional** | Subsystem IDs/draw sets exist; no product-wide contract. |
| Encoded video export | **Partial** | Phase F provides browser-dependent real-time WebM; device/deployment/quality acceptance pending, no audio/MP4/4K or deterministic rendering. |

## Validation for RW-NEXT-006

| Check | Result | Scope |
|---|---|---|
| `node --test src/offline/earthStarter.test.mjs` | **PASS: 6 tests** | TopoJSON transform/reverse arcs, tile bounds, canvas painter, local-only harness references, pack checksum and country geometry. |
| `npm test` | **PASS: 821 tests, 0 failures, 5 suites** | Node v22.22.3; code and deterministic offline-pack tests. |
| `npm run build` | **PASS: 159 modules transformed** | Vite 6.4.4; includes local data pack in build. |
| Local HTTP smoke | **PASS: HTTP 200** | Page, app module, offline module, pack manifest and TopoJSON on local Vite port 5174. |
| Real browser with off-origin HTTP(S) blocked | **PASS (headless bounded scope)** | Packaged local server, fresh Chromium/SwiftShader context, 32 local responses and zero external attempts/errors; screenshots and PNG. Not physical phone or whole-OS offline proof. |
| Data redistribution review | **NOT DONE** | Package notice/provenance retained; separate review of underlying data rights needed before wider/commercial distribution. |

## Pack and provenance

- Pack path: `public/data-packs/earth-starter/`; manifest + 1:50m generalized Natural Earth 4.1.0 country geometry distributed by `world-atlas@2.0.2` (756,420 bytes), ISC notice retained.
- `src/offline/earthStarter.js` decodes topology and paints local canvas base; no runtime package was added.
- Current Earth surface is WGS84 ellipsoid, not actual terrain. The app now includes local low-resolution Natural Earth II shaded relief and user-authored labels; no elevation samples or current satellite image.
- Static source check confirms app entry/config points to local assets and has no external URL, but transitive runtime requests require browser verification.
- Source data is locally bundled under a permissive package notice, not exclusive RWS2-owned data; preserve attribution/provenance and review redistribution rights.

## Product direction / historical evidence

`docs/architecture/decisions/ADR-0004-offline-first-static-world.md` records offline-first use for explanatory scenes—not operational intelligence or continuous monitoring. The old OSM/provider reports remain historical; OSM failure is not generalized to other providers.

## Next action and risks

`RW-NEXT-006` remains **PARTIAL** for redistribution review and broader device acceptance. Bounded headless local-start/render/request evidence now exists; verify actual phone/Vercel PNG behavior and a user computer local run next. Do not generalize one headless environment to all devices or physical offline certification.

Remaining risks: generalized borders may not suit precise measurements; measurement semantics are not defined; terrain/imagery data packs need source/license/size review; Node engine declaration still differs from README; empty `src/src/geo/` remains a separate backlog item.
