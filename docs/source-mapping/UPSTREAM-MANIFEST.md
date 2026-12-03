# Upstream source manifest (initial high-level map)

**Upstream:** [God's Eye View](https://github.com/bilawalsidhu/gods-eye-view)
**Recorded source revision:** `ba0ee94c7e286790c72b596a37c5648d12b4e64f` (also stated by `README.md`, `AGENTS.md`, `THIRD_PARTY_NOTICES.md`).
**Status:** HIGH-LEVEL / PROVISIONAL. This is not a line-by-line verified file map. Do not treat a retained name or comment as proof of exact provenance.

## Current directory-level lineage recorded in the extraction

| RWS2 paths | Extracted responsibility | Confidence |
|---|---|---|
| `src/geo/**`, `src/geoDistance.js` | Geodesy, WGS84, frames, vectors, geodesics, horizon and celestial/time math | High-level origin stated in README; detailed per-file history not audited here |
| `src/render/contract/**`, `src/render/cesium/**`, `src/render/stub/**` | Renderer contract, Cesium adapter/ports, conformance and stub | High-level origin stated in README/AGENTS; individual upstream mapping provisional |
| `src/camera.js`, `src/cameraVerbs.js`, `src/globeFlight.js`, `src/globeJump.js`, `src/orbit.js`, `src/scenes/cameraMotion.js` | Geographic camera and cinematic motion helpers | High-level mapping stated in README/AGENTS; exact extracted edits need per-file provenance review |
| `src/director/**`, `src/scenes/**` | Scene schema, playback, timing, project normalization and helper modules | Current RWS2 architecture; exact source commit mapping needs a future audit |
| `src/maps/**`, provider files in `src/render/cesium/` | Provider-independent specs and Cesium factories/adapters | Extraction/current adaptations; exact origin and modifications require file-level review |
| `src/data/**`, `src/layers/**`, `src/overlays/**` | Reusable data/visual primitives and extension paths retained by extraction | Not mapped file-by-file; check individual copyright/license and ownership before reuse |

## Exclusions and modifications

Root `README.md` and `AGENTS.md` state that the former application UI, operational datasets, place-search and domain-specific systems are intentionally excluded. The prior commit replaces a scenario-studio project with this standalone engine. The exact deletion-to-upstream correspondence has not been reconstructed; this document must not invent it.

## Next provenance task

A scoped documentation task should compare each retained file against the named upstream commit, record source path/commit/license/local edits and identify original or newly authored RWS2 files. Do not clone/copy the full upstream application into this repository as a shortcut. Update this manifest incrementally and preserve the recorded source revision.
