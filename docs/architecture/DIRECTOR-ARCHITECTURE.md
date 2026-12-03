# Director and scene architecture

## What exists now

- `src/director/document.js`: bounded JSON validation and parse/stringify for `SCENE_DOCUMENT_VERSION = 7`.
- `src/director/camera.js`: resolves camera poses/moves from scene data and samples authored motion.
- `src/director/timeline.js`: timing, seek-state and camera progress calculations.
- `src/director/playback.js`: ordered queue, phase execution, cancellation checks, cleanup and injectable adapter.
- `src/scenes/playbackAdapter.js`: connects the portable runner to a host `director` object.
- `src/scenes/project.js`: project normalization, legacy conversion and scene/project utilities.

These pieces are tested and usable, but are not a full Studio, not a full authoring interface, and not evidence of a stable external Director SDK. Existing behavior must be preserved before redesign.

## Current scene pipeline

The schema accepts project metadata, scenes, anchors, shots and visual/data/interactions fields. Camera values are resolved by `resolveCameraPose/Move`; queue playback calls phase callbacks in order. `playSceneQueue` checks `token.cancelled` and `token.signal.aborted` after awaited phases, releases active scene resources in `finally`, and returns completed/cancelled status. It cannot interrupt an adapter that ignores cancellation.

## Target Director boundary (provisional)

```text
Scene Document → Validator/Normalizer → Director Session
 → Timeline/Motion Scheduler → Engine public APIs
 → Camera | Globe | registered Elements | Overlays | Effects
 → renderer-neutral events/status → Preview or Export
```

The Director should own orchestration/time and IDs; renderer adapters own drawing. The Studio authors documents and requests commands. Element modules declare their capabilities and accepted operations. Export consumes a deterministic frame/time source separately.

## Design gaps to resolve before Stage 2 implementation

1. Define a public Director session API from actual needs; don't create speculative API names and call them implemented.
2. Specify stable scene, shot and element identity separately from display names and asset references. Current schema has IDs but no verified universal registry.
3. Specify time authority: epoch-millisecond scene clock versus duration seconds in authored shots/camera flights; conversions must be explicit.
4. Specify keyframe interpolation/easing and synchronized tracks while preserving v7 compatibility.
5. Define cancellation/interrupt semantics across camera flight, full scene run, seek/resume, media and renderer lifecycle.
6. Define schema migration/version policy and safe validation. No YAML source is currently the canonical project format; v7 is JSON-based.
7. Define renderer-neutral track target commands and unsupported-capability behavior.

## Acceptance before Studio work

A versioned project with a multi-shot scene must validate, save/load round-trip, seek, replay deterministically, coordinate camera and at least one independently registered element, cancel/cleanup correctly, and run through the public facade in a browser. Schema/Director contract decisions need an ADR and corresponding tests before Studio uses them.
