# RWS2 Project Charter

## What RWS2 is

RWS2 is a geospatial and cinematic scene engine extracted from God's Eye View (upstream commit `ba0ee94c7e286790c72b596a37c5648d12b4e64f`). It provides WGS84 geodesy, a renderer contract with a Cesium adapter, geographic cameras, and a validated version-7 scene/playback foundation.

## Why it exists

RWS2 is becoming an **offline-first visual stage** for creator-authored explanatory scenes about geography, history, politics and conflicts. The user does not want the everyday workflow to depend on live providers or real-time feeds. Static, dated data is sufficient for the intended stories; the project is not a live Earth-monitoring or intelligence product. This direction is recorded in [`architecture/decisions/ADR-0004-offline-first-static-world.md`](architecture/decisions/ADR-0004-offline-first-static-world.md).

The source application combined reusable globe/camera/scene capabilities with product UI, domain datasets and application-specific systems. Preserve the working engine; add only the small, licensed, versioned reference-data packs needed for this product, rather than restoring that application wholesale.

## Source relationship and boundaries

- Preserve the upstream geodetic math, renderer behavior/contracts, Cesium adapter, camera helpers, scene schema/playback and reusable visual primitives where they fit the focused engine.
- Do not restore operational intelligence workflows, surveillance, live tracking, target selection, intelligence feeds, the former product UI, or unrelated domain datasets. Creator-authored explanatory scenes about conflicts and politics are in scope; operational intelligence is not.
- Provenance is tied to the upstream commit above. [`source-mapping/UPSTREAM-MANIFEST.md`](source-mapping/UPSTREAM-MANIFEST.md) is only a provisional high-level lineage map, not a file-by-file audit.

## Current engine capabilities

Present in code: Cesium-free WGS84/geodesy; renderer ports and shape checks; Cesium and stub renderers; independent imagery/terrain APIs; optional Google photoreal base; geographic camera/flights; scene document v7 validation, timeline/seek/playback adapters; draw/effects/overlay facilities, credits, lifecycle and test fixtures.

**First offline pack delivered for testing:** generalized Natural Earth country geometry is bundled locally and painted by the smoke harness over the WGS84 ellipsoid. The pack does not include elevation or satellite imagery, and no real-browser network-disabled acceptance run has yet been performed. The earlier provider report is historical and does not determine the offline-first product gate.

## Product vision

A creator opens the globe without network access, authors a dated explanatory scene, chooses a location, measures a clearly defined distance, directs the camera and elements, previews, saves and later exports the same scene. Local, versioned reference data supports the scene. Optional online sources may be offered separately but must never be required for normal use or silently replace missing offline data.

The longer-term studio may add timeline editing, reusable assets, text/audio and video output, subject to separate contracts and acceptance gates.

## Engineering principles

1. Evidence before claims; preserve evidence with environment, commit, data source and snapshot date.
2. Offline baseline first; remote data is optional and explicitly selected.
3. Keep provider, camera, scene, renderer and authoring concerns separated.
4. Keep WGS84, units, measurement definitions and schema compatibility explicit.
5. Version data packs with provenance, date, coverage, license, attribution and checksums; do not commit bulk data before size/rights review.
6. Add no dependency or large dataset without a documented need and licensing/distribution review.
7. Extend working code incrementally; no broad rewrite without a verified problem.
8. Preserve historical reports and mark changed priorities rather than deleting evidence.

## Scope

**In scope now:** existing reusable engine foundations, local/geodesic measurements, offline-first data-pack design and a bounded offline globe baseline.

**Future scope:** dedicated authoring studio, generalized asset registry, regional static data packs, cinematic output and video/audio export, after their prerequisites pass acceptance.

**Out of scope:** restoring the former operations/intelligence application; live surveillance/tracking or targeting; making real-time provider service a baseline dependency; claiming that unimplemented offline datasets or video export already exist.

## Product distinction

RWS2 currently contains an engine and browser smoke harness, not the offline data pack or finished authoring studio. Code that can call an online provider does not satisfy offline acceptance. Scene data/runner and renderer `capture()` are not equivalent to timeline UI or encoded video export.
