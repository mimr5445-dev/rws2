# RWS2 Project Charter

## What RWS2 is

RWS2 is the independent geospatial and cinematic runtime extracted from God's Eye View (upstream commit `ba0ee94c7e286790c72b596a37c5648d12b4e64f`). It provides a WGS84 globe, geodesy, a renderer contract with a Cesium adapter, geographic camera controls, and a validated version-7 scene/playback foundation.

## Why it exists

The source application combines reusable globe/camera/scene capabilities with product UI, domain datasets, and application-specific systems. RWS2 separates the reusable engine from those concerns so the engine can be tested, extended, and eventually used by a dedicated cinematic authoring and video-production studio. Extraction should preserve demonstrated behavior, not recreate it from memory.

## Source relationship and boundaries

- Preserve the upstream geodetic math, renderer behavior/contracts, Cesium adapter, camera helpers, scene schema/playback, and reusable visual primitives where they remain within the focused engine scope.
- Exclude the former application's country-intelligence UI, operational datasets, place databases/search, aircraft/ship/vehicle datasets, military-specific product flows, CCTV, news/weather/radio/voice/OpenAI systems, and unrelated studio UI. See root `AGENTS.md`, `README.md`, and `THIRD_PARTY_NOTICES.md`.
- Provenance is tied to the upstream commit above. [`source-mapping/UPSTREAM-MANIFEST.md`](source-mapping/UPSTREAM-MANIFEST.md) records only a high-level lineage map and must not be mistaken for a line-by-line mapping.

## Current engine capabilities

Present in code: Cesium-free WGS84/geodesy; renderer ports and shape checks; Cesium and stub renderers; independent imagery/terrain APIs; optional Google photoreal base; geographic camera and flights; scene document validation (version 7), timeline/seek/playback adapters; general draw/effects/overlay facilities; credits, render lifecycle and test fixtures.

Status caveat: interfaces and factories are not proof that a provider works in deployment. Real satellite tiles and real elevation data have not been proven in the available sandbox; the browser harness uses OSM and ellipsoid terrain. See `browser-evidence/REAL-PROVIDER-VALIDATION-AR.md`.

## Product vision

The long-term product is a full cinematic geospatial production studio: choose a globe/data source, author a scene and timeline, place reusable assets, direct camera and element motion, preview and save, then render synchronized video with optional text and audio. The engine and the studio are separate layers: the engine owns deterministic geospatial/render/scene services; the studio consumes stable public APIs and owns authoring UX/project workflows.

## Users

Initially: engineers and technical creators embedding a globe/camera/scene runtime. Later: creators who need to author, preview, save, and export cinematic geographic videos without writing Cesium-specific code.

## Engineering principles

1. Evidence before claims; preserve test and browser evidence with its environment and commit.
2. Keep provider, camera, scene, renderer, and authoring concerns separated by small contracts.
3. Keep WGS84/units/schema compatibility explicit; migrations are deliberate.
4. Add no dependencies or large datasets without a documented need and licensing review.
5. Extend working code incrementally; no broad rewrite without a verified problem.
6. Isolate parallel work by module and worktree; a single integrator owns shared interfaces.
7. Preserve historical reports and mark stale evidence instead of deleting it.

## Scope

**In scope now:** reusable globe/geodesy/rendering/camera/scene foundations, provider-independent abstractions, robust validation, and governance needed for continuous development.

**Future scope:** dedicated studio, generalized asset/element registry, authoring tools, cinematic output, and video/audio export, only after their prerequisites pass acceptance.

**Out of scope:** restoring the former operations/intelligence application or its domain data/UI; changing provider/camera behavior without assigned task; claiming an end-to-end video studio exists today.

## Product distinction

RWS2 currently contains an engine and a browser smoke harness, not a finished authoring studio. Scene data/runner and a renderer `capture()` operation are not equivalent to timeline UI, full production workflow, or encoded video export. Roadmap stages require user-visible acceptance evidence before they are called complete.
