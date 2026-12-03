# Phase B — Explanatory scene content

## Delivered package
- Local user-authored markers with titles, two-point routes and WGS84 ellipsoid surface measurements, created by clicking/tapping the map after selecting a tool.
- Transient first-point preview, cancel, automatic return to normal country selection after creation. Country picking is not triggered while drawing. Starting camera sequence cancels pending drawing; starting drawing stops camera playback.
- Editable title/color, deletion and show/hide for the content layer (not the base geography). Rendering owns only its own entities, preserving country outlines and camera tools.
- Browser-local autosave, explicit blocked-storage warning, versioned JSON export and additive import with new IDs. Import validates all items before appending; count limit 100, title limit 80 chars, coordinate/color/ID/kind validation, import byte limit 128000. No silent replacement or remote service.
- Controls stay in a collapsed section of the bounded tools row. No extra fixed popup or instructional footer. Short active drawing/error feedback only. Source details explain measurement semantics.

## Measurement definition
Distance between two selected geographic points along the WGS84 ellipsoid, using the existing Vincenty inverse implementation. Not road, terrain-following, elevation-aware, or country-boundary distance. Conservatively reject separations over 179 angular degrees to avoid nearly antipodal nonconvergence; no spherical fallback is silently represented as WGS84. User routes are explanatory annotations, not navigation. Rendered lines sit slightly above the ellipsoid for visibility.

## File scope
`rws2-scene-content` version 1 contains title/color/kind/coordinates/ID for content items only. Camera bookmarks retain their existing separate file; this is not a unified Studio scene or video export. Visibility/drafts are session-only. Existing bookmarks remain compatible.

## Validation
- 37 focused offline tests passed.
- Full suite: 852 passed, 0 failed, 5 suites.
- Production build passed: 168 modules.
- Diff whitespace check passed.
- New coverage: content round-trip and invalid data/count/size/IDs, WGS84 equatorial reference/zero/dateline and antipode rejection, two-click state/cancel, panel edit/delete/visibility, additive re-keyed import and invalid-file preservation, blocked storage, rendering ownership and measurement labeling. Tests use fixtures, not a WebGL browser.

## Post-merge Vercel acceptance (pending)
On phone: open tools > scene content, create a named marker, draw a two-point route, measure two points; edit color/title, hide/show/delete; refresh, export/import, and verify camera playback/country selection still work. Confirm touch placement, text rendering, legibility and map visibility. Actual deployment, phone/WebGL visual acceptance and offline browser startup remain unverified here.

Next planned package is distribution/output acceptance, not a claim of offline browser acceptance or video support. Historical provider report remains excluded and untouched.
