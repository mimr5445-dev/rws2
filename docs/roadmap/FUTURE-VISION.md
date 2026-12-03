# Future product vision

RWS2 evolves from a reusable globe engine into a cinematic animation engine and then a complete video-production studio. This is direction, not a claim that those future surfaces already exist.

A creator should eventually be able to open a studio, select an imagery/terrain configuration, choose or create a scene, place registered assets/elements, author camera and element timing, preview the whole timeline, save/reopen the project, and export a video with controlled quality and optional audio, titles and narration.

## Product layers

1. **Geospatial engine:** WGS84/geodesy, real image/height sources, rendering, camera, picking, lifecycle and diagnostics.
2. **Cinematic runtime:** validated scene model, Director commands, scheduler/timeline, deterministic playback/seek and element tracks.
3. **Content system:** stable element/asset identity, declared capabilities, reusable motions and effects.
4. **Authoring studio:** UI for project, globe, timeline, element properties, camera and playback; it consumes the public engine API.
5. **Media pipeline:** frame scheduling, output-quality controls, encoding, audio/text synchronization and recoverable exports.

## Long-term constraints

- Keep provider choice separate from scene/camera state.
- Keep Cesium as a replaceable renderer implementation behind the current contract; do not promise renderer portability until another implementation passes contract tests.
- Keep scene schema versioned and migratable; preserve the current v7 format until an explicit compatibility decision.
- Give elements stable IDs independent of display names and asset filenames. The complete universal registry has not yet been designed; keep it provisional until Stage 2/4.
- Treat license, attribution, network availability, cost and export rights as product requirements, not post-launch details.
- Add no new framework/encoder/audio dependency before the applicable stage compares options and records an ADR.
