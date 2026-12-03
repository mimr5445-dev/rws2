# Contracts inventory and conventions

## Existing contracts

- `src/render/contract/*.d.ts`: renderer/frame/globe/draw/camera/query/input/effects/credits/quality types.
- `src/render/contract/index.js`: capability/port descriptors and renderer shape checks. Current `CONTRACT_VERSION` is `'0'`.
- `src/director/document.js`: scene document version 7 and bounded validation.
- `src/render/contract/renderer.d.ts`: runtime creation credentials/signals, renderer capabilities and capture API.
- `src/render/contract/globe.d.ts`: independent `ImagerySpec`, `TerrainSpec`, photo base and provider-neutral surface operations.

## Data conventions observed

- Geodetic position fields are named `lon`, `lat`, `height` or `alt`; degrees and metres are documented at contract boundaries.
- ECEF is WGS84 Earth-centred, Earth-fixed metres.
- Contract angles are radians unless the field explicitly says degrees. Scene authoring fields in some project paths use degrees; read the exact schema/resolver and convert at the boundary.
- Renderer event/scene times use epoch milliseconds where typed; camera durations commonly use seconds (`durationS`); authored shot durations/holds use seconds. Never pass one unit where another is expected.
- Camera local frame uses ENU; heading is clockwise from north, pitch negative downward, roll around view direction (camera contract).
- Screen coordinates are CSS pixels from the renderer canvas top-left.
- Surface heights are physical metres above ellipsoid; displayed terrain may be exaggerated, but samples remain unexaggerated.
- ESM imports include `.js` in implementation. Source uses JavaScript + JSDoc and `.d.ts` declarations; no TypeScript compilation step is present.

## Provisional / not yet a stable public contract

- Product-wide asset/element IDs and capability registration.
- Complete Director/session API and track commands.
- Provider status/progress surfaced to Studio.
- Export frame clock and video/audio artifact metadata.

Do not create interfaces for these and mark them complete until a scoped task defines requirements, failure/lifecycle behavior, tests, and owners. Cross-contract changes need an integrator review and ADR when they change data compatibility, extension boundaries, or cost/licensing.
