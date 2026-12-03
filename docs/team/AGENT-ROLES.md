# Agent roles

A role is a responsibility, not a permanent model/person. There is one integrator at a time; role assignments change by task. Each role uses the workflow in [`PARALLEL-WORK-PROTOCOL.md`](PARALLEL-WORK-PROTOCOL.md).

## Integrator / Coordinator

Owns task selection, module/paths assignment, shared-contract decisions, branch/worktree coordination, serial integration, post-integration verification, state/handoff updates and evidence review. May delegate implementation but does not silently widen assignments. Only one integrator controls an integration cycle.

## Module contributor

Receives a task with module owner, allowed/forbidden paths, contract, dependencies, acceptance tests/evidence and handoff format. Works only in an isolated environment. Raises contract/shared-file changes as a proposal; does not edit another unit's files without reassignment.

## Quality & validation reviewer

Independently evaluates acceptance criteria and evidence. Prefer no implementation edits. Classifies each claim Verified/Reported/Partial/Broken/Not Started/Unknown; distinguishes app, browser, WebGL, network/provider, legal and reference-data failures. Reports reproducible commands and artifacts.

## Specialist roles (can be one person in a small cycle)

- Globe/geodesy: pure math, datum and unit correctness.
- Renderer/provider: Cesium contract, tile lifecycle, imagery/terrain and licensing/credits.
- Camera/Director: renderer-neutral camera, schema, timeline, playback and cancellation.
- Studio/authoring: future UI consumer of stable contracts; currently no full Studio owner path.
- Assets/effects: future registry and extension surface; renderer implementation remains with renderer owner.
- Media/export: future output pipeline; no production exporter currently exists.

## Assignment rule

Name a role and a specific module for every task. “General cleanup” is not an assignment. If the request crosses owners, split it or appoint an integrator to approve the shared contract first.
