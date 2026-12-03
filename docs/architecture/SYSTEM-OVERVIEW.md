# System overview

## Current repository shape

RWS2 is a JavaScript ES-module package (`type: module`) with a Cesium renderer adapter and TypeScript declaration files for public boundaries. The public facade is `src/engine.js`; the project schema and playback modules live in `src/director/` and `src/scenes/`. Vite serves a smoke harness (`src/browser-main.js`); it is not the future Studio.

## Runtime layers

```text
Consumer / future Studio
        │ public facade and renderer-neutral scene APIs
        ▼
src/engine.js  ── scene document / timeline / playback adapter
        │
        ├── geo/ + sky/          (math and sky helpers)
        ├── renderer contract   (frame, globe, draw, camera, query, input, effects, credits, quality)
        │       ├── Cesium adapter (production renderer present)
        │       └── stub renderer (deterministic/test implementation)
        ├── maps/                (provider factories, stack specs, retry)
        └── extension boundary (createOverlayLayer)
```

The contract declares behavior; `src/render/cesium/` owns Cesium-specific execution. `src/geo/` uses plain values and does not import Cesium. The stub is a test/alternate implementation, not evidence that all Cesium behavior has a second production renderer.

## Main runtime paths

- **Globe creation:** `createGlobeEngine()` creates/accepts a renderer, sets base imagery/terrain/photoreal independently, exposes renderer ports, and destroys owned resources.
- **Imagery/terrain:** public specs go through globe ports to provider factories and Cesium layers/providers; credits/errors/load state return through ports/events. The current smoke harness instead paints local country geometry into a canvas imagery layer over the ellipsoid; optional remote provider adapters are not used there.
- **Camera:** geographic inputs are converted to renderer pose/commands through camera port and helper modules; internal Cesium camera types should not leak across contract consumers.
- **Scenes:** JSON → bounded v7 validation → resolution/normalization → playback queue/timeline → adapter phases → camera/renderer-facing actions. Current adapter relies on injected host methods; public Director facade is not yet accepted as a complete product API.
- **Browser validation:** Vite smoke app + real browser/WebGL + request/render diagnostics. The browser evidence folder contains historical results; inspect timestamps and status notes before reuse.

## Runtime facts and technology

- Node observed in audit: 22.22.3; npm 10.9.8. `package.json` declares `>=22.12.0`, while README cites narrower upstream-supported Node ranges. Resolve this mismatch in a separate decision.
- Runtime dependencies: Cesium 1.138.0, kdbush 4.0.2. Development/build: Vite 6.4.4, vite-plugin-cesium 1.2.23, pbf 5.1.2. Overrides pin Cesium engine/widgets to 22.3.0/14.3.0.
- `npm test` uses Node's built-in `node:test` over `src/**/*.test.mjs`; tests are colocated. Public contract types are `.d.ts`; source is JS, not compiled TypeScript application code.
- Browser harness is configured via `vite.config.js`; tests in Node do not prove WebGL, external providers, licenses or production-origin connectivity.

## Offline-first product direction and current gap

The intended baseline is a static, local scene stage. The first country-boundary pack and canvas painter live under `public/data-packs/earth-starter/` and `src/offline/`; the harness now uses that local canvas imagery over an ellipsoid. It includes no actual elevation or satellite imagery. A real-browser run with external networking disabled has not been completed. See [`decisions/ADR-0004-offline-first-static-world.md`](decisions/ADR-0004-offline-first-static-world.md).

## Known architectural non-goals/current gaps

No full authoring UI, unified asset/element registry, production provider status panel, project workspace UI, audio production pipeline, or encoded video export workflow was found in the audit. Do not confuse screen capture, video imagery inputs, or conformance-only MediaRecorder exercise with production export.

## Related docs

- [`MODULE-BOUNDARIES.md`](MODULE-BOUNDARIES.md), [`DATA-FLOW.md`](DATA-FLOW.md), [`DIRECTOR-ARCHITECTURE.md`](DIRECTOR-ARCHITECTURE.md)
- [`contracts/README.md`](contracts/README.md)
- [`../operations/CURRENT-STATE.md`](../operations/CURRENT-STATE.md)
- [`../source-mapping/UPSTREAM-MANIFEST.md`](../source-mapping/UPSTREAM-MANIFEST.md)
