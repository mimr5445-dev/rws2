# Future product vision

RWS2 evolves from a reusable globe engine into an offline-first cinematic animation engine and then a video-production studio. This is direction, not a claim that those future surfaces or datasets already exist.

A creator should be able to open the globe with network access disabled, use a pinned local world/reference-data pack, choose or create a scene, place registered assets/elements, author camera and element timing, preview the timeline, save/reopen the project, and export a video with controlled quality and optional audio, titles and narration. Optional online sources are separate opt-ins, not runtime requirements.

## Product layers

1. **Geospatial engine:** WGS84/geodesy, offline local reference geometry and selected static height/imagery packs, rendering, camera, picking, lifecycle and diagnostics.
2. **Cinematic runtime:** validated scene model, Director commands, scheduler/timeline, deterministic playback/seek and element tracks.
3. **Content system:** stable element/asset identity, declared capabilities, reusable motions and effects.
4. **Authoring studio:** UI for project, globe, timeline, element properties, camera and playback; it consumes the public engine API.
5. **Media pipeline:** frame scheduling, output-quality controls, encoding, audio/text synchronization and recoverable exports.

## Long-term constraints

- Keep any optional provider choice separate from scene/camera state; the normal offline workflow must not fetch remote tiles.
- Keep Cesium as a replaceable renderer implementation behind the current contract; do not promise renderer portability until another implementation passes contract tests.
- Keep scene schema versioned and migratable; preserve the current v7 format until an explicit compatibility decision.
- Give elements stable IDs independent of display names and asset filenames. The complete universal registry has not yet been designed; keep it provisional until Stage 2/4.
- Treat license, attribution, pack size, snapshot date, update cadence and offline redistribution/video-export rights as product requirements. Network availability is not a baseline dependency.
- Add no new framework/encoder/audio dependency or bulk dataset before the applicable stage compares options, source rights and distribution cost, and records an ADR.
