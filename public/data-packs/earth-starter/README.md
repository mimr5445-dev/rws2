# RWS2 Offline Earth Starter — v0.1.0

A first compact, local basemap pack for moving the RWS2 globe without contacting a map provider. This pack contains generalized country geometry, not satellite imagery or elevation data. The app also serves a separate low-resolution Natural Earth II raster bundled with Cesium. The globe's ground is the WGS84 ellipsoid; do not describe it as real terrain.

## Contents and limits

- `countries-50m.json`: Natural Earth 4.1.0 country/land TopoJSON, distributed by `world-atlas@2.0.2`; 1:50m small-scale detail, about 756 KB.
- `manifest.json`: version, source, coverage, checksum, credits and explicit ellipsoid-only terrain status.
- `WORLD-ATLAS-LICENSE.txt`: ISC license text distributed with the npm package.

This is a compact world overview. It is not a legal source for official borders, cadastral boundaries or precise nearest-border measurements. Names, boundaries and disputed areas are source- and date-dependent. The geometry pack itself contains no imagery, terrain heights, live feed, credentials or remote tile URLs.

## Offline behavior

The browser harness loads the manifest and TopoJSON from this same local app's `public/data-packs/` directory. The political imagery and transparent borders are painted in memory from local geometry. The optional natural style loads the Natural Earth II raster from local Cesium assets; no map service is called. The engine and Cesium assets are served by the local app. This is not yet an installer or a signed production data package.

## Provenance and rights

The world-atlas package README identifies its files as TopoJSON derived from Natural Earth 4.1.0. The package is licensed ISC; the included notice is retained. This repository has not completed a separate commercial redistribution/legal review of the underlying dataset. Keep this provenance with the geometry and review rights before wider distribution.

Source package: <https://www.npmjs.com/package/world-atlas>  
Source repository: <https://github.com/topojson/world-atlas>

## Natural Earth II raster bundled with Cesium

The app build copies `Assets/Textures/NaturalEarthII` from the locked Cesium npm package (42 JPEG tiles at geographic levels 0–2, approximately 478 KB total). Cesium identifies this as Natural Earth II shaded relief, water and drainages; Cesium's bundled `LICENSE.md` identifies Natural Earth as public domain. The package and source notices are retained in the local package. This low-resolution illustrative cartography is not current imagery, detailed local terrain, or elevation data. The fallback uses the local political painter if the raster is unavailable. Redistribution/legal review of the combined data remains open.
