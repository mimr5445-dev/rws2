# Phase C — Still output and local runtime package

## Delivered
- PNG export of current scene canvas only, with wrapped Natural Earth/world-atlas attribution footer and ellipsoid/no-elevation statement. Stops playback/flights, waits for settled state and a frame, refuses timeout/failed settling, caps raster size to 4096px/8M scene pixels. Uses current map viewport (not guaranteed 4K or video).
- `npm run package:local` builds a static site plus standalone Node static server into ignored artifacts/, retaining engine/data/Cesium/kdbush notices, local startup guide and build metadata; tar.gz archive and checksum. Builder needs npm/Git/tar. Runtime needs preinstalled Node >=22.12 and WebGL2 browser, no npm install. Not an Android install/PWA.
- Server defaults to loopback, supports GET/HEAD and MIME, rejects symlink escape and non-read methods. Preview can explicitly bind 0.0.0.0. No API or cross-origin backend.
- New browser QA harness uses optional Chromium/Playwright packages outside repository dependencies. Browser binary became available via npm; bundled NSS/NSPR library path fixed launch failure.
- Browser evidence revealed far-side labels could leak beyond globe silhouette; added ellipsoid occlusion to authored point/label visibility, preserving route rendering. Covered by test.

## Verification
- Full suite: **856 passed, 0 failed, 5 suites**.
- Focused offline suite: **41 passed**.
- Build/package: PASS, **169 modules**; standalone runtime served the generated package.
- Real headless Chromium 158 + SwiftShader, fresh context, off-origin HTTP(S) blocked and zero observed attempts, cache disabled by routing, service workers blocked; 32 local HTTP responses, no console/page errors. Cold start, visible geography, drawer allocation, Yemen selection/focus, marker creation, PNG download, zoom/drag, persistence reload, WORLD/SANAA passed.
- Evidence and exact limits: [browser report](../../../browser-evidence/LOCAL-PACKAGE-VALIDATION-AR.md). Final run `local-package-2026-12-03T03-37-59-444Z/` uses runner-clock timestamp. Do not equate this with physical offline phone testing or full OS network isolation.
- Whitespace check passed. No new runtime dependency. Generated archive is ignored, not committed.

## Still partial
User's post-merge Vercel deployment/phone acceptance, other browser/device coverage, data redistribution review, unified scene document and video encoding. Phase C runtime/output implementation and bounded browser proof exist; broad distribution/legal acceptance is not complete. Preserve historical provider report untouched/excluded.
