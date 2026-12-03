# Phase I — explanatory arrows and circular ranges

## Delivered
- Two-click directional arrow: first point is origin, second is tip. Uses a local Cesium geodesic polyline arrow material, with a clear arrowhead (no endpoint dot covering it). Different points at least one metre apart are required; the existing >179° near-antipodal rejection applies.
- Two-click circular range: first point is center, second sets its radius. Radius is WGS84 inverse surface distance, bounded 100 m–1000 km. The displayed Cesium ellipsoid ellipse is illustrative/approximate, not an exact equidistant boundary, terrain, visibility/coverage, legal border or real-time intelligence. No terrain/elevation data is added. Center label/point hide when behind the ellipsoid; actual opposite-side check also verified circle and arrow do not appear through the globe in this tested scene.
- Both are authored content: color/title edit, delete, global visibility, saved locally and in unified/part JSON, per-shot item selection, single-shot PNG preview and WebM sequence. They share definitions across shots; no independent per-shot geometries. Circle radius is displayed in the item list.
- Complete candidate content/project validation before mutating panel state; pending part-file import is ignored after project replacement. Existing 100-item, file-size and shot reference validation remain.

## Compatibility
Old existing projects load unchanged in the new build. File version/key remain v1, but **older builds do not understand the new `arrow`/`circle` kinds** and reject projects or part files containing them; do not save such work with an older build. Export a unified backup before changing versions/origins. Camera-only files do not include item definitions. New kinds require no new internet service or runtime dependency.

## Validation
- `npm test`: **890 passed**, 5 suites. Focused offline suite: **75 passed**. Production build/local package: **173 modules**.
- [Final browser run](../../../browser-evidence/scene-symbols-2026-12-03T05-20-09-767Z/result.json): real headless Chromium 158/SwiftShader, fresh 390×844 context, off-origin HTTP(S) blocked, service workers blocked/cache disabled by routing; **32 local responses**, no observed off-origin requests or console/page errors. Created both by map clicks, visually checked directional arrow and range, checked far-side occlusion, exported/imported/reloaded unified project including the new kinds and per-shot selections, checked selective PNG preview and restored PNG, decoded WebM first/last frames with QA-only FFmpeg and exercised cancellation. Screenshots show viewport behavior, not physical phone or Vercel deployment.
- Unit tests cover valid/invalid geometry, zero/large radius and retry, dateline arrow, two-click drawing, rendering/occlusion, integrated project validation and stale async import. These do not prove geometric precision over all latitudes or physical phone behavior.

## Open acceptance
Real touch/phone and Vercel deployment, whole-machine offline use, broader distribution/data licensing review and cross-browser WebM quality remain open. User uses explicit file transfer between origins.
