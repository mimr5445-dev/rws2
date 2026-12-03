# Agent guidance for globe-engine

This repository is a focused extraction of the reusable globe/camera/scene
engine from God's Eye View. Keep it focused.

## Rules

1. **Do not add application systems.** No city/airport/vehicle/aircraft/ship
   databases, military symbols/models, radio/audio/voice/OpenAI, news,
   weather, earthquake, fire, CCTV/street-level, place search, or
   intelligence HUDs. Tests that need such data belong upstream, not here.
2. **Preserve upstream behavior.** Copy implementations, do not rewrite them
   from scratch. When a source file mixes engine code with application data,
   split it surgically and record the change in
   `docs/source-mapping/UPSTREAM-MANIFEST.md`.
3. **Keep the scene-document format compatible.** `SCENE_DOCUMENT_VERSION`
   is 7. Do not add/remove fields to suit a new folder layout. Parse and
   stringify must remain round-trip safe, and invalid documents must be
   rejected without executing anything.
4. **Keep the renderer contract.** New renderer features belong in a
   contract port and the Cesium adapter, not in ad-hoc globals. Browser
   code must use the ports; only the adapter's documented escape hatch
   (`cesiumViewerOf`) may expose Cesium objects.
5. **Imagery and terrain stay independent.** Never make one require the
   other, never enable Google Photorealistic 3D Tiles by default, and never
   mix it with surface imagery by default. Credentials are runtime inputs;
   never commit keys or personal settings.
6. **Use the extension boundary for overlays.** `createOverlayLayer()`
   supplies draw/query/frame/globe/camera/input/effects. Core modules must
   not import specific overlays.
7. **Camera must not import UI.** Follow/orbit/zoom/cancellation go through
   the renderer camera port and the reusable leaf services in
   `cameraVerbs.js`, `globeJump.js`, `globeFlight.js`, `orbit.js`, and
   `scenes/cameraMotion.js`.
8. **Dependencies are pinned and proven.** Runtime dependencies are Cesium
   `1.138.0` and kdbush `4.0.2`. Do not copy upstream's full package.json,
   Vue, Pinia, or application libraries. Update the manifest when a
   dependency or upstream pin changes.
9. **Secrets/assets.** The only bundled data is the small sky set documented
   in `THIRD_PARTY_NOTICES.md`. Keep large assets and provider datasets out
   of Git. Never commit `.env`, tokens, or personal settings.
10. **Build is not runtime proof.** Run `npm test` and, where a browser is
    available, exercise the browser harness (`npm run dev`) before claiming
    rendering/camera/scene success. Keep build, unit/integration, and
    browser results separate.

## Layout

- `src/geo/`, `src/geoDistance.js`, `src/sky/` — renderer-independent math and
  sky data/helpers.
- `src/render/contract/` — the renderer contract and shape checker.
- `src/render/cesium/` — the Cesium adapter and ports.
- `src/maps/`, `src/render/cesium/mapImagery.js`, `mapTerrain.js`,
  `google3d.js` — independent imagery/terrain/photoreal providers.
- `src/camera.js`, `src/cameraVerbs.js`, `src/globeFlight.js`,
  `src/globeJump.js`, `src/orbit.js`, `src/scenes/cameraMotion.js` — camera
  control and cinematic transitions.
- `src/director/`, `src/scenes/` — scene documents, playback/seek, adapter
  and scene policy.
- `src/engine.js` — the public facade and extension boundary.
- `src/testSupport/` — fake ports/scenes used by the upstream tests.
- `docs/source-mapping/` — provenance, dependency closure, and changes.

## Upstream

Source: https://github.com/bilawalsidhu/gods-eye-view
Commit: `ba0ee94c7e286790c72b596a37c5648d12b4e64f`

Keep the upstream clone temporary. Do not place a full copy of God's Eye
View in this repository, and do not modify the upstream repository.
