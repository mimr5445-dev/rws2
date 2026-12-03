# Coherent delivery phases

User direction: deliver useful batches, not isolated buttons. Mobile tools must remain collapsed by default and must reserve map space when open. User previews through Vercel after merge. Build/unit evidence is not deployed visual acceptance.

## Phase A — Local scene preparation and preview
Implemented; awaiting post-merge deployed acceptance. Local country search and selection; saved camera poses with rename/order/import/export; sequential preview with bounded global transition/hold timing and safe stop. At that phase no video export; Phase F adds WebM. See [implementation record](../operations/sessions/RW-20261202-009-scene-authoring-phase.md).

## Phase B — Explanatory scene content (implemented; deployed acceptance pending)
Local markers/titles, two-point routes, editable title/color, WGS84 ellipsoid point-to-point distance, show/hide/delete, browser-local saving and a versioned additive content JSON file. Camera bookmarks remain compatible but separate; no unified Studio document. Automated validation passed; phone/Vercel acceptance remains pending. See [content-phase record](../operations/sessions/RW-20261202-010-scene-content-phase.md) for measurement definition, limits and evidence. No intelligence/live-data dependencies.

## Phase C — Local runtime and still output (implemented; broader acceptance partial)
Standalone local serving/setup package, PNG output with attribution and a real headless Chromium clean start under off-origin HTTP(S) blocking now pass. See [output-phase record](../operations/sessions/RW-20261202-011-local-output-phase.md) and [browser evidence](../../browser-evidence/LOCAL-PACKAGE-VALIDATION-AR.md). User-device/Vercel acceptance and source-data redistribution review remain open. No physical offline-phone certification or PWA; Phase F adds browser-dependent WebM recording; the Phase D project container below now unifies authored content and camera bookmarks without becoming a complete Studio scene document. Actual elevation and higher-resolution licensed imagery remain separate data decisions; local low-resolution Natural Earth II shaded relief is now included.

Each phase needs automated checks, explicit limitations, one coherent PR and post-merge Vercel feedback. Broader distribution/offline acceptance is not complete until its own checks pass.

## Phase D — Unified project and timing (implemented; deployed acceptance pending)
One project name/file/localStorage snapshot combines camera poses/order/per-shot and default timing plus a shared authored-content layer/visibility. Preserve/migrate old sections, validate complete imports before explicit inline confirmation, allow session-only undo. Legacy part files remain supported. See [phase record](../operations/sessions/RW-20261202-012-unified-project-phase.md). Headless export/import/undo/playback passed; user-device/legal acceptance remains open. Not independent per-shot content tracks or FOV; Phase F adds WebM recording.

## Phase E — Per-shot content selection (implemented; deployed acceptance pending)
During sequence playback each shot inherits all shared items or chooses a subset including none. Selection persists in unified project files, and deleting an item prunes references. This is not independent per-shot definitions. See [phase record](../operations/sessions/RW-20261202-013-shot-content-phase.md).

## Phase F — Browser WebM recording (implemented; deployed acceptance pending)
Real-time scene-only WebM with credits and shot content selection, cancellation, bounded duration/size and codec detection. No MP4/audio or deterministic/4K promise. See [phase record](../operations/sessions/RW-20261202-014-local-video-phase.md).

## Phase G — Recording reliability (implemented; deployed acceptance pending)
Freeze project snapshot, ensure first shot is rendered before capture stream creation, cancel preparation/recording on scene or project interruption, reject resize and unexpected encoder stop. Independent encoded-frame inspection and automated interruption tests passed. See [phase record](../operations/sessions/RW-20261202-015-video-reliability-phase.md).

## Phase H — Shot workflow (implemented; deployed acceptance pending)
Copy an existing shot, optionally replace its pose with the current camera, and preview its shared-item selection with filtered PNG output. [Phase record](../operations/sessions/RW-20261202-016-shot-workflow-phase.md).

## Phase I — Explanatory scene symbols (implemented; deployed acceptance pending)
Local two-point directional arrows and illustrative circular ranges with bounded WGS84-derived radius integrate with project, per-shot selection and output. Older builds reject these new item kinds. [Phase record](../operations/sessions/RW-20261202-017-scene-symbols-phase.md).

## Later candidates (not implemented)
Independent per-shot content tracks and richer timeline editing; deterministic export/MP4/audio and broader video capability/performance/output acceptance. Do not infer support from unified JSON or sequence preview.
