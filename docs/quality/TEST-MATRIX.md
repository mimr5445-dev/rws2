# Test matrix (initial)

| Area | Existing evidence location | Local check | External/acceptance check | Current known boundary |
|---|---|---|---|---|
| Geodesy/WGS84 | `src/geo/*.test.mjs`, `src/geoDistance.test.mjs` | `npm test` | Reference vectors/tolerances for any new numerical contract | Suite pass is not geodetic certification |
| Renderer contract | `src/render/contract/`, `src/render/rendererOf.test.mjs`, `src/render/conformance/` | `npm test`; contract/conformance suites | Browser on each supported adapter | Cesium is only production adapter found |
| Camera | `src/camera*.test.mjs`, `src/director/camera.test.mjs`, `src/scenes/cameraMotion.test.mjs` | `npm test` | Browser flight, framing, cancellation and target acceptance | Browser evidence historical unless rerun |
| Scene/document/playback | `src/director/*.test.mjs`, `src/scenes/*.test.mjs` | `npm test` | Save/load, seek, replay and visible multi-shot browser flow | v7 runner not a full Director/Studio |
| Provider specs/retry | `src/maps/`, `src/scenes/providerIndependence.test.mjs`, renderer Cesium provider tests | `npm test` | real imagery and terrain from intended origin | no current live source proof |
| Browser smoke | `src/browser-main.js`, `browser-evidence/` | `npm run dev` + supported browser | capture page/JS/WebGL/request/render failures | Node build/test cannot substitute |
| Video/export | renderer capture/conformance code | narrow test only for declared API | playable encoded file; cadence/audio/seek/reproducibility | production exporter not found |
| Governance docs | `docs/**`, templates and links | internal-link/path checker; human review | fresh-agent onboarding walk-through | must recheck after doc changes |

This is a starter matrix, not a replacement for actual per-task test selection. Add targeted test paths as ownership and APIs stabilize.
