# Globe Engine

> **Project operations:** New contributors and agents should start with [`AGENTS.md`](AGENTS.md) and [`docs/START-HERE.md`](docs/START-HERE.md). The linked docs contain current state, task ownership, architecture, validation evidence and handoff.

A standalone WGS84 globe, geographic-camera and cinematic scene engine
extracted from [God's Eye View](https://github.com/bilawalsidhu/gods-eye-view)
at commit `ba0ee94c7e286790c72b596a37c5648d12b4e64f` (MIT). It has no
city, airport, vehicle, aircraft, ship, military, CCTV, news, weather,
earthquake, fire, radio, voice, OpenAI, place-search, or intelligence-HUD
dependencies.

## What is preserved

- **WGS84 / geodesy.** The upstream Cesium-free `geo/` library: geodetic ↔
  ECEF conversion, ENU frames, quaternions, geodesics, horizon, celestial
  positions, Julian dates, screen clustering and great-circle calculations.
- **Rendering and providers.** The upstream renderer contract and Cesium
  adapter: frame/input/query ports, globe/sky/effects/quality/credit ports,
  independent imagery and terrain providers, optional Google Photorealistic
  3D Tiles (never the default), and the same `CesiumWidget`/`Viewer` path
  the application used.
- **Geographic camera.** The renderer's camera port (`setView`, `flyTo`,
  `flyToBounds`, `lookAt`, `follow`, cancellation, easing, changed/move
  events), plus the original cinematic jump/flight/approach/orbit helpers,
  camera verbs, ground guard, route flight and look/zoom-out protection.
- **Scenes.** The official **version 7** scene-document validator, anchors,
  shots, explicit `move` curves, playback queue, playback clock,
  seek/resume state, replay, bounded scene sharing and data-pack/asset
  validation. The format is unchanged.
- **Sky and effects.** The Cesium-1.138.0-pinned star/Milky Way sky, bloom,
  sharpen, screen modulation, surface shading and scene occlusion helpers.

## Install / run

```sh
npm install
npm test
npm run build
npm run dev      # browser harness on 0.0.0.0:5173
```

`node_modules` and `dist` are generated and ignored. The package pins the
same runtime versions as upstream: Cesium `1.138.0`, kdbush `4.0.2`, Vite
`6.4.4`, and vite-plugin-cesium `1.2.23`.

> **Node version:** upstream declares Node
> `>=24.14.0 <25 || >=26 <27`. This extraction was tested with the available
> Node `22.22.3`; its tests pass there and Vite builds there, but Node 22 is
> **not** an upstream-supported runtime. The `engines` range is intentionally
> left permissive enough to run the extracted pure-JS code while this is
> documented; use an upstream-supported Node for production parity.

## Use

```js
import {
  createGlobeEngine,
  parseSceneDocument,
  stringifySceneDocument,
  resolveCameraPose,
  sampleCameraMove,
  createCameraMotion,
} from 'globe-engine';

const engine = await createGlobeEngine({
  container: document.getElementById('globe'),
  imagery: [{
    kind: 'xyz',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    tiling: 'webMercator',
    maxLevel: 19,
    credit: { text: '© OpenStreetMap contributors' },
  }],
  terrain: null,        // ellipsoid; or {kind:'quantizedMesh', url: ...}
  photoreal: null,      // opt-in only; not mixed with surface imagery
});

const { renderer } = engine;
renderer.camera.setView({
  destination: { lon: 35, lat: 31, height: 12000 },
  orientation: { heading: 0, pitch: -Math.PI / 4, roll: 0 },
});
await renderer.camera.flyTo(
  { lon: 35.2, lat: 31.1, height: 900 },
  { durationS: 2.5, easing: 'cubicInOut' },
).done;

// Official scene-document compatibility.
const project = parseSceneDocument(jsonText);
const roundTripped = parseSceneDocument(stringifySceneDocument(project));

// Independent overlay extension: no core changes.
const dispose = engine.addOverlay(({ draw, own }) => {
  const set = draw.points({ id: 'my-layer' });
  // ... update set from your own source ...
  own(() => set.remove?.());
});
```

## Provider independence and offline direction

The product target is an offline-first static scene stage, not a live-monitoring globe. The first local pack supplies generalized Natural Earth country geography and the smoke harness paints it locally on the ellipsoid; it includes no real elevation or satellite imagery. The packaged local build has passed a bounded headless browser test with off-origin networking blocked; physical-device and deployment acceptance remain open. See [`docs/architecture/decisions/ADR-0004-offline-first-static-world.md`](docs/architecture/decisions/ADR-0004-offline-first-static-world.md). Do not treat online provider support as a required product dependency.

### First local pack: Earth Starter

Run `npm run dev` or use the [local package guide](docs/operations/LOCAL-RUN-AR.md). The Arabic mobile UI switches between a local Natural Earth II shaded-relief raster bundled with Cesium and a locally painted political map; generalized borders overlay the natural style. Map style is saved in the project and falls back to political if raster assets fail. User-authored labels and scene symbols are supported. The 1:50m country geometry is about 756 KB and the low-resolution raster is illustrative, not current satellite imagery. Ground is WGS84 ellipsoid only: no terrain heights, live feed or required map service. Headless Chromium passed with off-origin networking blocked; this is not physical-phone or Vercel validation. See the [pack provenance](public/data-packs/earth-starter/README.md).

For optional online modes, imagery and terrain are separate `globe` port concerns:

- `setImagery([...])` replaces imagery only.
- `setTerrain(spec)` replaces terrain only (`null` = WGS84 ellipsoid).
- `setPhotoreal(spec)` is an explicit opt-in and hides the globe surface;
  the engine never enables Google 3D Tiles by default.
- World terrain and ion imagery need an explicit token; keyless terrain uses
  Re:Earth/Mapterhorn; OSM and Esri imagery are available without a key.
- Credentials are passed at runtime and are never stored in this repository.

## Architecture / extension boundary

`src/engine.js` is the facade. The renderer contract (`src/render/contract`)
keeps UI and providers out of the core. New overlays should use
`createOverlayLayer(renderer, setup)` and the `draw`/`query`/`frame` ports.
The core does not import overlay code, and overlays do not need to edit the
engine. For embedding or tests, `createGlobeEngine` also accepts either a
pre-created contract `renderer` or a custom `plugin` (never both); otherwise
it creates the default Cesium renderer.

The camera's extracted UI coupling is narrow and documented in
`docs/source-mapping/UPSTREAM-MANIFEST.md`: upstream `cameraVerbs.js` keeps
its motion/easing implementation, while follow state comes through the
renderer camera port and the app's shared render governor / reduced-motion
modules remain reusable leaf services. Place search, city and landmark
*databases* are not included; geographic framing helpers accept
caller-provided places.

## Tests

```sh
npm test
```

The Node suite runs the retained upstream geo/director/scene/camera/sky/render
tests that do not require God's Eye View's Vue/Pinia UI, application layers, or
application datasets. It also runs extraction-specific coverage for
dateline/polar/WGS84 heights, scene JSON round-trip and invalid-file
rejection, provider independence, camera/move cancellation, and the runtime
package/data boundary. `src/testSupport/` is test-only and excluded from the
runtime dependency scan; its fixtures are not part of the published engine.
The source/runtime independence check permits the retained star catalogue and camera conformance golden in the runtime source tree; the separately licensed Earth Starter JSON lives under `public/data-packs/` with provenance. These tests do not replace real
browser/WebGL validation: `npm run dev` serves `src/browser-main.js`'s smoke
harness, which must be exercised in a browser separately.

## License and attribution

MIT, preserving the upstream copyright; see `LICENSE`.
`THIRD_PARTY_NOTICES.md` records Cesium, kdbush, imagery/terrain providers,
and the bundled star/Milky Way data provenance. The sky data is the only
non-source data included (about 298 KB).

## Local runtime package and still output

`npm run package:local` builds an ignored `artifacts/rws2-local.tar.gz` containing the static site, a Node-only local server, startup guide and notices. With Node and a WebGL2 browser already installed, runtime needs no npm install. See [Arabic local startup guide](docs/operations/LOCAL-RUN-AR.md). This is not a phone PWA. PNG export is available inside the collapsed tools panel; it includes data attribution and excludes HTML controls.

A bounded packaged-browser/off-origin-blocking run now passes; see [exact evidence and limits](browser-evidence/LOCAL-PACKAGE-VALIDATION-AR.md). This does not establish all-device offline behavior or finish data redistribution review.

## Unified local projects

Tools → Project exports/imports a versioned JSON snapshot of project name, ordered camera bookmarks with per-shot transition/hold times, default timing and shared authored content/visibility. Import/new require confirmation and allow one session-only undo. Older part files remain supported; pre-project localStorage keys are migrated in memory without deletion, then later edits use one canonical project key. Per-shot selection of shared elements during playback is supported; independent per-shot element copies and a complete Studio document are not. Browser-dependent, real-time WebM sequence recording is available with credits and no audio; see [video limits](docs/operations/sessions/RW-20261202-014-local-video-phase.md) and [reliability checks](docs/operations/sessions/RW-20261202-015-video-reliability-phase.md). See [project phase](docs/operations/sessions/RW-20261202-012-unified-project-phase.md) and [shot content phase and limits](docs/operations/sessions/RW-20261202-013-shot-content-phase.md).


Shot controls include copying a shot, optionally updating its pose from the current camera, and previewing its selected shared items. PNG export during preview captures the current frame and retains the preview until it is ended or interrupted. See [shot workflow and limits](docs/operations/sessions/RW-20261202-016-shot-workflow-phase.md).


Scene elements include directional two-point arrows and illustrative circles defined by center and edge. Circle radius is WGS84 surface distance (100 m–1000 km); the displayed shape is approximate, not terrain or actual coverage. Existing projects load in the new version, but older builds reject files containing the new element kinds. See [scene symbols and limits](docs/operations/sessions/RW-20261202-017-scene-symbols-phase.md).
