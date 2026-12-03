# ADR-0002: Preserve WGS84 and explicit coordinate units

- **Status:** Accepted for current public contract; feature-specific ambiguities remain provisional
- **Date:** 2026-12-02
- **Context:** Geodesy, renderer, camera and scene layers interoperate; silent degree/radian or ellipsoid/terrain-height mixing would corrupt camera, picking and export.
- **Decision:** Preserve the existing conventions: WGS84 ECEF metres; `lon/lat` in degrees unless function/type names say radians; geometric angles in radians unless explicitly degrees; absolute physical heights in metres above WGS84 ellipsoid; ENU for named local frames; epoch milliseconds for scene/event timestamps; seconds for camera flight/shot duration fields. Follow exact local type docs where a specific API says otherwise.
- **Evidence:** `src/render/contract/common.d.ts`, `camera.d.ts`, `globe.d.ts`, `src/geo/ellipsoid.js`, and `src/director/document.js`.
- **Consequences:** Conversion happens at module boundaries; typed field names and tests must include units and reference. Terrain exaggeration affects drawing only, not physical height samples.
- **Risks:** `alt`/`height`, scene project migration, and timing conversions need local inspection; do not generalize one resolver's conventions to every field.
- **Revisit when:** a new datum/vertical reference or public scene timing model is proposed. Add migration/reference tests before changing serialized data.
