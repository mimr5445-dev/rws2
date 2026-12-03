# Third-party notices

`globe-engine` is extracted from **God's Eye View** by Bilawal Sidhu and
contributors, copyright (c) 2026 Bilawal Sidhu, under the MIT License; see
`LICENSE`. Upstream source: https://github.com/bilawalsidhu/gods-eye-view at
commit `ba0ee94c7e286790c72b596a37c5648d12b4e64f`.

## Runtime libraries

- **CesiumJS 1.138.0** (Apache-2.0), © Cesium GS, Inc. Used for globe
  rendering, terrain/imagery providers, camera, picking and math. Cesium's
  own third-party notices ship inside the npm package (`ThirdParty.json`,
  `ThirdParty.extra.json`, and the notices bundled by the distribution).
  The renderer is pinned to 1.138.0 because upstream validates its private
  sky/depth/screen-modulation contracts against that version.
- **kdbush 4.0.2** (ISC), © Vladimir Agafonkin / Mourner. Used by
  `geo/screenCluster.js` for screen-space clustering.
- **Vite 6.4.4** and **vite-plugin-cesium 1.2.23** are development/build
  tools only; they are not browser runtime dependencies of the engine.

## Imagery and terrain sources (not bundled)

These are network services selected by the caller. They are not datasets in
this repository, and their use is subject to the provider's terms and
attribution requirements.

| Source | Purpose | Attribution / terms |
|---|---|---|
| OpenStreetMap raster tiles | Default example imagery | © OpenStreetMap contributors; ODbL and the tile usage policy apply. |
| Esri World Imagery | Optional imagery via the map engine | "Powered by Esri — Source: Esri, Vantor, Earthstar Geographics, and the GIS User Community". |
| Cesium ion world imagery / World Terrain | Optional `world` imagery and terrain, caller token | Cesium ion terms; Bing attribution is supplied by the ion endpoint. |
| Re:Earth / Mapterhorn keyless terrain | Optional keyless quantized-mesh terrain | CC BY 4.0, as documented upstream. |
| Google Photorealistic 3D Tiles | Optional photoreal base, caller credential | Google Maps Platform terms; never enabled by default and never mixed with surface imagery by default. |

## Bundled sky data

The only non-source data carried into this repository is the small sky set
in `src/data/local_data/sky/` (about 298 KB total):

- **Yale Bright Star Catalogue, 5th Revised Edition** (Hoffleit & Warren
  1991), CDS catalogue V/50, public domain. CDS requests acknowledgement.
- **Milky Way panorama**, ESO image eso0932a, **CC BY 4.0**, credit
  **ESO/S. Brunier**. Changes: resampled, stars removed, Jupiter painted
  over, blurred, reprojected to ICRF cube faces, black-level adjusted, saved
  as WebP. The full provenance and build notes are retained in
  `src/data/local_data/sky/README.md`.

No city, airport, vehicle, aircraft, ship, military, CCTV, news, weather,
radio, voice, OpenAI, or other operational datasets are included.
