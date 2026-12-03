# Data and control flow

## Globe/provider flow (observed)

```text
consumer options / runtime credentials
  → src/engine.js createGlobeEngine
  → RendererPlugin.create / renderer.globe.setBase
  → imagery specs and terrain specs remain independent
  → src/render/cesium/imagery.js + mapImagery.js / globe.js + mapTerrain.js
  → Cesium imagery layer / terrain provider / tile requests
  → credits, tileError, progress, settle result, render requests
  → consumer/UI (current standalone harness has limited status display)
```

Credentials are passed at runtime through `CreateOptions`; never store them in scene documents, reports, screenshots, tests or Git. A provider being constructed or metadata responding is not the same as decoded imagery drawn or elevation loaded.

## Camera flow

```text
consumer geographic intent
  → camera helper / renderer camera port
  → contract camera commands, flights and event/result values
  → Cesium camera implementation OR stub implementation
  → camera state/events returned through port
```

Scene intent must not name `Cesium.Camera`, tile URL internals or provider instances. Units and frame semantics are in `contracts/README.md` and `src/render/contract/camera.d.ts`.

## Scene/playback flow (observed, with provisional Director boundary)

```text
versioned JSON
  → parseSceneDocument / validateSceneDocument (v7)
  → scene normalization and camera/anchor resolution
  → buildPlaybackQueue + scene timing/seek state
  → playSceneQueue phases (select, visual, layers, travel, settle, hold, complete)
  → injected scene playback adapter / renderer-neutral camera and globe APIs
  → Cesium rendering
```

`playSceneQueue` owns queue/cancellation checks; the adapter owns actual host work and must honor the token. The existing adapter binds to injected director methods; that is evidence of current structure, not proof that the future public Director API is complete.

## Offline-first static data flow (partially implemented)

```text
versioned local data-pack manifest
  → local country/reference geometry + optional static terrain/imagery
  → local renderer/provider adapter
  → scene camera, authored measurements and explanatory overlays
```

The current Earth Starter v0.1.0 loads a local generalized country-boundary TopoJSON and paints canvas imagery over an ellipsoid; browser-level network-disabled acceptance remains pending. The baseline must not silently request remote tiles when local data is missing or out of coverage. Show pack source/date/coverage/credits and make unavailable layers explicit. Local distance calculations need explicit point/geometry semantics; there is no single canonical “distance between countries.” See ADR-0004.

## Future Studio and media flow (target, not implemented)

```text
Studio authoring → validated project/scene → Director + timeline scheduler
 → public engine APIs (camera, globe, elements, overlays, effects)
 → renderer frames → preview or separate export pipeline → video/audio artifact
```

This is a target boundary. Do not let UI implement scene execution or assume screenshot capture is video export.

## Lifecycle and errors

Creation accepts a container, runtime credentials, optional clock/signal and renderer/plugin. Destroy is explicit and should release renderer resources/listeners. Network/provider failures, render-loop errors, invalid scene documents, cancellation and user-facing status are distinct error classes; preserve that distinction in future status/event contracts.
