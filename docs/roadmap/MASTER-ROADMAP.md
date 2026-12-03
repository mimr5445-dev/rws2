# RWS2 Master Roadmap

A staged product and engineering plan, not a date-driven commitment. Completion depends on acceptance evidence, not elapsed time. Detailed current state: [`CURRENT-MILESTONE.md`](CURRENT-MILESTONE.md); product direction: [`FUTURE-VISION.md`](FUTURE-VISION.md).

## Dependencies at a glance

Operating system and explicit boundaries → real globe/data baseline → stable Director/scene runtime → authoring studio → extensible assets/effects → deterministic media export → integrated production studio. Provider evidence and licensing must precede a production default. The camera/scene contract must not depend on a particular imagery or terrain provider.

## Stage 0 — Project operating system (current foundation)

**Outcome:** a new agent can find the current task, module ownership, evidence, and next handoff without conversation memory.

**Deliverables:** onboarding/agent instructions; charter, roadmap and architecture; ownership/contracts; task/session/experiment/error records; reusable skills; quality and integration protocols.

**Acceptance:** required documents link to real files; repository audit records code/test/build/browser status with confidence labels; an agent can follow `START-HERE.md` to a registered task; no production code is changed merely for governance.

**Risk:** documents drift. Mitigation: update state/handoff in each task and verify links.

## Stage 1 — Complete and prove the globe core (first product gate)

**Outcome:** user sees the globe with real satellite imagery and real relief, can change providers, navigate between places, and understand load/failure state.

**Workstreams:** WGS84 and unit invariants; renderer and provider boundaries; imagery/terrain source selection and licensing; tile lifecycle/retry/credits/status; reliable camera movements and target framing; external-provider browser tests.

**Acceptance:** image tiles decode and visibly render at named urban/rural/coastal/mountain locations and multiple levels; terrain provider downloads height tiles and sampled elevations differ from ellipsoid and agree with independent references within an agreed tolerance; switching imagery and terrain independently leaves camera/scene state intact; credits and actionable failures appear; the test runs from the intended deployment origin. Build/unit tests alone do not pass this gate.

**Dependencies:** Stage 0 boundaries; reachable providers; approved tokens/terms. **Risks:** egress, quotas, uneven coverage, licenses and tile rate limits. No source is production-approved until evidence and terms review exist.

## Stage 2 — Director and scene runtime

**Outcome:** a validated scene script deterministically drives camera and independent elements through a public, renderer-neutral Director API.

**Work:** audit v7 schema and existing queue/timeline before extending; define stable identity/asset references; align timing, keyframes, interpolation/easing, cancellation/resume/replay and validation; expose commands through public engine contracts, not Cesium internals.

**Acceptance:** round-trip save/load; schema validation rejects unsafe/invalid docs; deterministic replay/seek; synchronized parallel tracks; cancellation and resource release; one complete multi-shot scene works in the browser and via tests.

**Dependencies:** Stage 1 stable globe/camera; current playback pieces. **Risk:** existing `createScenePlaybackAdapter` calls host-specific private methods; public Director boundary remains provisional.

## Stage 3 — Studio and authoring

**Outcome:** user can inspect/edit a project without implementing engine behavior in the UI.

**Work:** workspace, globe view, project/save/load, timeline, scene/shot editor, camera panel, asset/element inspector, layers and playback controls. UI consumes stable engine/Director contracts.

**Acceptance:** create/edit/save/reopen/run a multi-shot project through UI; error/loading status is visible; UI never reaches into Cesium directly.

**Dependencies:** stages 1–2 contracts. **Risk:** UI work preceding stable project/Director contracts creates rewrites.

## Stage 4 — Elements, assets, motion and effects

**Outcome:** new elements join through registration and declare capabilities; core stays unchanged for ordinary additions.

**Work:** stable IDs and `AssetRef`; metadata and geographic frame; movement/rotation/scale/visibility tracks; reusable motion/effect catalog; overlay extensions; import/validation and license provenance.

**Acceptance:** add a sample non-domain-specific element through public registration, animate it with a scene, save/reload, dispose cleanly, and run without editing Cesium core. Do not begin military-specific content before prior gates and its own scope/legal review.

**Dependencies:** Stage 2 identity/motion contracts and Stage 3 authoring integration.

## Stage 5 — Media output and video production

**Outcome:** reproducible rendered frames and encoded video with synchronized timing, optional audio, titles and subtitles.

**Work:** compare supported browser/server render pipelines only when a real use case is specified; separate preview from final render; control resolution/FPS; deterministic time stepping; encode/export and resume/error reporting; audio/text synchronization and licensing.

**Acceptance:** generate a playable video artifact from a saved multi-shot scene at declared resolution/FPS; inspect frame cadence, audio sync, failure recovery, and rerender reproducibility. Renderer screenshots or `capture()` alone do not satisfy video export.

**Dependencies:** stable Director/time, studio project format, provider reliability and output-resource budget.

## Stage 6 — Integrated studio and scale

**Outcome:** portable projects, reusable packs/templates, extension ecosystem, production reliability and manageable performance.

**Acceptance:** project transfer round-trip; extension compatibility/version policy; repeatable production exports; documented backup/recovery and supported runtime matrix; quality gates based on user-visible capabilities.

## Four-quarter planning (indicative only)

| Period | Focus | Gate |
|---|---|---|
| Q1 | Stage 0 and Stage 1 globe/data proof; initial Director contract | Real images and heights proven, provider terms reviewed, task system in use |
| Q2 | Scene/Director completion and initial authoring workspace | Multi-shot scene authored, saved, replayed through public APIs |
| Q3 | General assets, elements, motion, effects and libraries | Registered sample extension animated through the Director |
| Q4 | Video output, audio/text and production hardening | Playable exported artifact and documented acceptance run |

These are targets, not promises. A provider or architecture blocker can move a gate; stages do not pass by calendar.

## Parallelizable work and hard sequencing

- After ownership/contracts stabilize: independent geo correctness, provider proof, and Director-schema research can proceed in isolated worktrees, with one integrator on shared contracts.
- Provider connectivity/legal validation can run independently of core math; do not implement fallbacks while its result is unknown.
- Do not parallelize edits to `package.json`/lockfile, public exports, contract types, scene schema, provider catalogue, or top-level instructions.
- Do not begin Studio implementation before Director API/schema acceptance. Do not build an asset catalog tied to unstable IDs. Do not build final export before deterministic scene timing and real browser baseline.
