# Test matrix (initial)

| Area | Existing evidence location | Local check | External/acceptance check | Current known boundary |
|---|---|---|---|---|
| Geodesy/WGS84 | `src/geo/*.test.mjs`, `src/geoDistance.test.mjs` | `npm test` | Reference vectors/tolerances for new numerical contracts | Suite pass is not geodetic certification |
| Renderer contract | `src/render/contract/`, `src/render/rendererOf.test.mjs`, `src/render/conformance/` | `npm test`; contract/conformance suites | Browser on each supported adapter | Cesium is only production adapter found |
| Camera | `src/camera*.test.mjs`, `src/director/camera.test.mjs`, `src/scenes/cameraMotion.test.mjs` | `npm test` | Browser flight, framing, cancellation and target acceptance | Current local harness has camera view buttons; still needs visual browser test |
| Scene/document/playback | `src/director/*.test.mjs`, `src/scenes/*.test.mjs` | `npm test` | Save/load, seek, replay and visible multi-shot browser flow | v7 runner is not a full Director/Studio |
| Offline Earth pack | `src/offline/earthStarter.test.mjs`, `public/data-packs/earth-starter/` | `npm test`; pack checksum/decode/painter tests; `npm run build` | Real browser render and cold-start with external network disabled; confirm no off-origin requests | v0.1.0 is generalized country geometry over ellipsoid only; no elevation/imagery; redistribution review pending |
| Optional provider specs/retry | `src/maps/`, provider tests | `npm test` | Only if online mode is prioritized: real source imagery/terrain from intended origin | Live-provider work deferred; not offline release gate |
| Browser smoke | `src/browser-main.js`, `browser-evidence/` | `npm run dev` + supported browser | Capture page/JS/WebGL/request/render failures | Node build/test cannot substitute; current environment lacks Chromium binary |
| Video/export | renderer capture/conformance code | narrow test for declared API | Playable encoded file; cadence/audio/seek/reproducibility | Production exporter not found |
| Governance docs | `docs/**`, templates and links | internal-link/path checker; human review | Fresh-agent onboarding walkthrough | Recheck after doc changes |

This is a starter matrix, not a replacement for actual per-task test selection. Add targeted test paths as ownership and APIs stabilize.
