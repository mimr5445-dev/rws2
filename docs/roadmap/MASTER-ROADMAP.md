# RWS2 Master Roadmap

A staged product and engineering plan, not a date-driven commitment. Completion depends on acceptance evidence, not elapsed time. Detailed current state: [`CURRENT-MILESTONE.md`](CURRENT-MILESTONE.md); product direction: [`FUTURE-VISION.md`](FUTURE-VISION.md).

## Dependencies at a glance

Operating system and explicit boundaries → useful offline globe/data baseline → stable Director/scene runtime → authoring studio → extensible assets/effects → deterministic media export → integrated production studio. Data provenance and redistribution rights precede bundling. Optional online providers are not a prerequisite; camera/scene contracts remain provider-independent.

## Stage 0 — Project operating system (foundation delivered)

**Outcome:** a new agent can find the current task, module ownership, evidence and next handoff without conversation memory.

**Deliverables:** onboarding/agent instructions; charter, roadmap and architecture; ownership/contracts; task/session/experiment/error records; reusable skills; quality and integration protocols.

**Acceptance:** required documents link to real files; repository audit records code/test/build/browser status with confidence labels; an agent can follow `START-HERE.md` to a registered task; no production code is changed merely for governance.

**Risk:** documents drift. Mitigation: update state/handoff in each task and verify links. Fresh-agent usability walkthrough remains follow-up.

## Stage 1 — Offline globe and static reference-data baseline (first product gate)

**Outcome:** user can open a globe, orient the camera, inspect selected country/reference geometry and make explicitly defined geographic measurements with network access disabled. Static terrain and imagery are included only where they materially help the explanatory scene use case and redistribution rights are clear.

**Workstreams:** verify the ellipsoid/geodesy/camera path without requests; define distance semantics (selected points, named capitals, centroids or nearest boundaries); inventory candidate boundary/label/terrain/imagery datasets by coverage, resolution, date, license, attribution, size and update policy; design a versioned local data-pack manifest; show missing/out-of-coverage data explicitly.

**Acceptance:** on a clean install with network disabled, load a declared local pack, show its source/date/coverage/credits, render the offline baseline, calculate a named distance locally with tested WGS84 semantics, and replay a camera scene without remote requests. Missing local data is explicit and never silently replaced by a live provider. Any static terrain pack includes non-ellipsoid samples and provenance. Imagery is not mandatory for the first milestone unless the selected source has approved offline redistribution rights.

**Dependencies:** Stage 0 boundaries; initial region/use-case selection; dataset/source and redistribution review. **Risks:** high-resolution global imagery can be very large or restricted; borders and names can be disputed/time-dependent; coverage and quality vary. Keep compact manifests in Git and distribute bulk assets separately with version/checksum. Online-provider validation is deferred and is not a release gate.

## Stage 2 — Director and scene runtime

**Outcome:** a validated scene script deterministically drives camera and independent elements through a public, renderer-neutral Director API.

**Work:** audit v7 schema and existing queue/timeline before extending; define stable identity/asset references; align timing, keyframes, interpolation/easing, cancellation/resume/replay and validation; expose commands through public engine contracts, not Cesium internals.

**Acceptance:** round-trip save/load; schema validation rejects unsafe/invalid docs; deterministic replay/seek; synchronized parallel tracks; cancellation and resource release; one complete multi-shot scene works in the browser and via tests using local or user-provided static scene data.

**Dependencies:** Stage 1 stable offline globe/camera baseline; current playback pieces. **Risk:** existing `createScenePlaybackAdapter` calls host-specific private methods; public Director boundary remains provisional.

## Stage 3 — Studio and authoring

**Outcome:** user can inspect/edit a project without implementing engine behavior in the UI.

**Work:** workspace, globe view, project/save/load, timeline, scene/shot editor, camera panel, asset/element inspector, layers and playback controls. UI consumes stable engine/Director contracts and the offline data-pack manifest.

**Acceptance:** create/edit/save/reopen/run a multi-shot project through UI with network disabled for baseline data; data source/date and errors are visible; UI never reaches into Cesium directly.

**Dependencies:** stages 1–2 contracts. **Risk:** UI work preceding stable project/Director contracts creates rewrites.

## Stage 4 — Elements, assets, motion and effects

**Outcome:** new elements join through registration and declare capabilities; core stays unchanged for ordinary additions.

**Work:** stable IDs and `AssetRef`; metadata and geographic frame; movement/rotation/scale/visibility tracks; reusable motion/effect catalog; overlay extensions; import/validation and license provenance.

**Acceptance:** add a sample non-domain-specific element through public registration, animate it with a scene, save/reload, dispose cleanly, and run without editing Cesium core. Creator-authored explanatory scenes about conflicts and politics are in scope; operational intelligence/targeting workflows are not.

**Dependencies:** Stage 2 identity/motion contracts and Stage 3 authoring integration.

## Stage 5 — Media output and video production

**Outcome:** reproducible rendered frames and encoded video with synchronized timing, optional audio, titles and subtitles.

**Work:** compare supported browser/server render pipelines only when a real use case is specified; separate preview from final render; control resolution/FPS; deterministic time stepping; encode/export and resume/error reporting; audio/text synchronization and licensing for bundled data and exports.

**Acceptance:** generate a playable video artifact from a saved multi-shot scene at declared resolution/FPS; inspect frame cadence, audio sync, failure recovery and rerender reproducibility. Renderer screenshots or `capture()` alone do not satisfy video export.

**Dependencies:** stable Director/time, studio project format, offline data-pack provenance/redistribution rights and output-resource budget.

## Stage 6 — Integrated studio and scale

**Outcome:** portable projects, reusable packs/templates, extension ecosystem, production reliability and manageable performance.

**Acceptance:** project transfer round-trip; extension compatibility/version policy; repeatable production exports; documented backup/recovery and supported runtime matrix; quality gates based on user-visible capabilities.

## Four-quarter planning (indicative only)

| Period | Focus | Gate |
|---|---|---|
| Q1 | Stage 0 and Stage 1 offline globe/data baseline; initial Director contract | Offline globe and measurements work with a versioned, legally distributable starter pack; task system in use |
| Q2 | Scene/Director completion and initial authoring workspace | Multi-shot scene authored, saved and replayed through public APIs |
| Q3 | General assets, elements, motion, effects and libraries | Registered sample extension animated through the Director |
| Q4 | Video output, audio/text and production hardening | Playable exported artifact and documented acceptance run |

These are targets, not promises. A data-rights, packaging or architecture blocker can move a gate; stages do not pass by calendar.

## Parallelizable work and hard sequencing

- After ownership/contracts stabilize: independent geo correctness, offline data-source research and Director-schema research can proceed in isolated worktrees, with one integrator on shared contracts.
- Optional provider connectivity/legal validation can run independently but must not block the offline core. Do not add silent fallbacks or online dependencies.
- Dataset-source research can be split among boundaries, terrain and imagery if the integrator owns the final manifest/pack contract and all notes are isolated.
- Do not parallelize edits to `package.json`/lockfile, public exports, contract types, scene schema, provider catalogue or top-level instructions.
- Do not begin Studio implementation before Director API/schema acceptance. Do not build an asset catalog tied to unstable IDs. Do not build final export before deterministic scene timing and offline data provenance/rights are settled.
