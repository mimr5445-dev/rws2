# Phase D — Unified project and per-shot timing

## Implemented
- `rws2-project` version 1 combines project name, ordered named camera bookmarks, optional per-shot duration/hold, default timing, authored content items and content-layer visibility. One canonical browser-local key `rws2.project.v1` holds the full validated snapshot; no split-key project replacement.
- Legacy camera/content files remain importable through existing additive part controls. On startup, if no canonical key exists, valid old localStorage sections are read into memory without rewriting/deleting either old key. A later edit persists the canonical snapshot. Canonical state takes precedence, including an explicitly empty project. Corrupt canonical input is not silently overwritten on startup.
- Project panel inside bounded phone tools: rename, export JSON, choose file, inspect summary and explicitly confirm replacement; cancel leaves all current data unchanged. New project also requires confirmation. One prior snapshot can be restored until reload; subsequent edits after import are also reverted by that snapshot restore.
- File validation happens before mutation; 256000-byte cap, existing 20-shot/100-content limits, bounded names/colors/coordinates/timing and version checking. Stale asynchronous file reads cannot revive an obsolete preview.
- Independent transition/hold per camera shot, editable with its name. New shots capture current defaults; legacy untimed shots use project defaults. Zero hold is valid. Existing bookmark files preserve optional timing fields. Default timing and visibility are now persisted/exported in unified projects.
- Project replacement stops playback/flights and pending drawing, clears transient country selection and refreshes both panels/layers. Runtime storage failure retains complete memory state and reports export-needed warning. No cloud service or new dependency.

## Scope boundaries
One project has an ordered camera list and one shared content layer; this is not per-shot content tracks, a multi-scene Studio/timeline or video encoding. File does not include current unsaved camera, selection, draft, FOV/lens, time, base datasets or source files. Existing v7 engine scene format is untouched. Legacy source keys are retained as historical backups, not mirrored after migration; old app versions will not read canonical new-project edits.

## Validation
- Focused offline suite: **49 tests passed**.
- Full suite: **864 passed, 0 failed, 5 suites**.
- Production build/package: **171 modules**, passed.
- New tests cover project schema/limits, round-trip, migration preserving old keys, canonical precedence, atomic validation/storage writes, copy isolation, blocked/corrupt storage, import preview/cancel/undo, stale file reads and per-shot timing with legacy fallback.
- Packaged headless Chromium 158/SwiftShader test passed with fresh context, off-origin HTTP(S) blocked, cache disabled by routing and SW blocked. 32 local responses, zero external attempts/console/page errors. It saved a timed shot, exported the combined project, confirmed new/undo, imported the file after preview and played it; PNG/marker/reload/map controls still passed.
- Evidence: [project browser run](../../../browser-evidence/project-phase-2026-12-03T04-07-22-655Z/result.json), exported sample JSON, phone images and PNG in the same directory. Timestamp comes from runner clock. Node fixtures/browser viewport are not physical phone acceptance.

## Pending
Post-merge Vercel deployment and user's phone verification, broader browser/device testing and data redistribution review. No physical-network-disconnection claim, no PWA/video. Historical provider evidence remains untouched and excluded. This phase does not close prior legal/device acceptance gaps.
