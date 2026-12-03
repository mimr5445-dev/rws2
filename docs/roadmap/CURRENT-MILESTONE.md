# Current milestone

**Milestone:** Complete the first offline Earth starter proof with a real browser.
**Strategic stage:** Stage 0 operating-system docs delivered. Stage 1 now targets a static offline globe/data baseline; live-provider validation is deferred.
**Product intent:** local geographic context for creator-authored explanations of geography, history, politics and conflicts—not live intelligence or surveillance.

## Evidence state

- **Verified in Node/build:** WGS84/camera/scene code checks pass; offline starter tests decode local country topology and exercise the canvas painter.
- **Verified pack contents:** `public/data-packs/earth-starter/` includes 756,420-byte generalized 1:50m Natural Earth country geometry, a manifest/hash, README and retained ISC notice.
- **Verified build:** `npm test` passed 821 tests; `npm run build` passed with 159 modules transformed.
- **Verified local serving:** app/module/manifest/data requests to Vite localhost all returned HTTP 200.
- **Not verified:** actual Cesium WebGL render, visible borders, working drag/zoom in a browser, cold-start with network disabled, zero off-origin requests.
- **Explicit limits:** ellipsoid only; no elevation/terrain tiles, satellite imagery, relief shading data or place labels. Data is generalized context, not authoritative/cadastral borders. Redistribution rights need review.
- **Historical only:** prior Chromium/provider reports relate to the older OSM+ellipsoid harness and do not prove current offline behavior.

## Work completed

- Governance foundation merged through PR #2 (`69425443b39f21eeacd661b85469802fa3d05738`).
- First local country geometry pack and local canvas painter added; harness controls for whole-world and Sana'a views wired. No runtime dependency added and no remote map source configured in this harness.
- Product direction and limitations recorded in ADR-0004, charter, roadmap and task records.

## Current blocker

A real browser binary is absent in the workspace (`playwright-core` exists without its Chromium executable). The Vite preview is available as **Offline Earth Stage** on port 5174 for a browser-capable user, but HTTP 200/unit tests are not visual acceptance.

## Exit criteria for this milestone

- Real browser shows the globe and country geometry from the local pack with no JS/WebGL/render errors.
- Drag-to-rotate, wheel-to-zoom, and WORLD/SANAA camera buttons work.
- A clean start with external network disabled succeeds; network log confirms no off-origin map/data requests for the baseline.
- Pack source/date/coverage/credits are inspectable; source redistribution rights are reviewed.
- Ellipsoid is labeled honestly; no claim of actual terrain or satellite imagery.

## Follow-on

After this acceptance, implement a local distance tool with explicit WGS84 semantics. Then evaluate a small regional elevation pack and imagery only if the explanatory-scene use case needs them and redistribution rights are verified. Avoid bulk datasets in Git until package size and licensing are reviewed.
