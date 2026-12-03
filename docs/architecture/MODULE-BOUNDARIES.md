# Module boundaries (initial, evidence-based)

This map describes the current tree, not a proposed rewrite. Detailed path ownership is in [`../team/MODULE-OWNERSHIP.md`](../team/MODULE-OWNERSHIP.md). Some boundaries are provisional because no full second renderer, Studio, or export subsystem exists.

## A — Globe Core & Geodesy

**Current paths:** `src/geo/`, `src/geoDistance.js`, selected pure helpers in `src/globeInView.js`, `src/cockpitOrbital.js`.
**Owns:** WGS84/ECEF conversions, vector/frames/geodesics/quaternions/celestial/time math.
**Exports:** plain-number/object math functions through `src/geo/index.js` and `src/engine.js`.
**Must not own:** Cesium objects, provider fetches, scene persistence, UI.
**Contract:** degrees at named lon/lat boundaries; WGS84 ellipsoid heights in metres; ECEF metres. Confirm each helper's own documentation where it differs. Avoid new cross-module imports without review.

## B — Renderer & Data Providers

**Current paths:** `src/render/contract/`, `src/render/cesium/`, `src/render/stub/`, `src/render/rendererOf.js`, `src/maps/`, `src/queries/`.
**Owns:** renderer ports, Cesium implementation, input/frame/draw/query/effects lifecycle, imagery/terrain factory integration, credits, provider events and retries.
**Exports:** renderer/globe contracts and provider-neutral specs; only adapter code may use Cesium internals.
**Must not own:** scene authoring, timeline policy, UI or source-specific camera scripts.
**Boundary:** tile/provider APIs versus user-visible status still require Stage 1 validation and likely a consumer-level status surface.

## C — Camera, Director & Scene Runtime

**Current paths:** `src/camera.js`, `src/cameraVerbs.js`, `src/globeFlight.js`, `src/globeJump.js`, `src/orbit.js`, `src/scenes/`, `src/director/`.
**Owns:** renderer-neutral pose/flight operations, scene schema v7, camera resolution, timeline/seek/queue, cancellation tokens, injected playback adapter.
**Must not own:** Cesium provider/tile internals or Studio UI.
**Provisional boundary:** current `scenes/playbackAdapter.js` binds to host methods and does not yet establish a stable end-user Director API.

## D — Studio & Authoring (future; no complete module present)

**Current related code:** scene normalization/edit helpers in `src/scenes/project.js`, `src/director/authoring.js`, `src/director/interactions/`; these are not a full Studio.
**Future ownership:** project UX, timeline editor, scene/shot authoring, settings/assets panels, import/export of project documents.
**Rule:** consume public facade/Director contracts; do not directly operate Cesium internals or duplicate playback logic.

## E — Assets, Elements & Effects

**Current related code:** renderer-neutral data helpers under `src/data/`, `src/layers/`, `src/overlays/`, `src/render/motion/`; draw/effect implementations remain in renderer B.
**Owns:** future stable asset/element metadata, IDs, capabilities and reusable motions/effects.
**Provisional:** current draw-set IDs and icon/model types are subsystem-level; no global asset registry has been verified. Keep registry design pending Stage 2/4.

## F — Media & Export (future; no production exporter present)

**Current related code:** renderer image capture contract and timed imagery/video inputs. No production video encoder/export pipeline was found.
**Future ownership:** deterministic frame scheduling, encode/output, quality/FPS, audio/text synchronization and export lifecycle.
**Rule:** do not modify camera/scene implementation to hide export limitations; define a separate contract after technology evaluation.

## G — Quality & Validation

**Current paths:** colocated `*.test.mjs`, `src/render/conformance/`, `src/testSupport/`, `browser-evidence/`, `docs/operations/experiments/`.
**Owns:** independent acceptance checks, test fixtures, evidence standards and failure classification.
**Default:** reviewer/validator should not change implementation code unless assigned a separate owner scope.

## Cross-boundary protocol

- Changes stay within the owning unit's paths listed in `MODULE-OWNERSHIP.md`.
- Contract/schema/export/package/catalog changes require an integrator task and compatibility review.
- A contributor needing another unit's change writes a request with the exact contract delta; it does not edit that unit silently.
- Shared work is integrated serially and tested again after integration.
