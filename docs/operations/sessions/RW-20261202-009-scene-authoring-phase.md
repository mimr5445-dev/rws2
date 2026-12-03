# Phase A — Local scene preparation and preview

## Delivery approach
User requests coherent development phases rather than one small feature per turn. Preserve phone-first tools, post-merge Vercel verification, local operation and historical evidence. Deliver related features/tests/docs in one package. Do not treat planned future phases as implemented.

## Implemented package
- Local source-language country search with bounded results, accent/case-insensitive matching, prefix ranking and selection. Search is collapsed inside tools; no remote lookup or automatic overlay.
- Camera bookmark renaming and up/down ordering; current JSON format remains compatible and stores names/order/poses.
- Sequential playback using saved positions/orientations. Global transition 0.5–30s and hold 0–30s; default 2s each. Timing controls are session-only, not part of exported bookmark files.
- Stop cancels only the owned flight, settles a hold immediately, clears its timer and prevents old runs advancing. External flight cancellation halts sequence. Canvas mouse/pinch/wheel interaction, another selected destination and hiding the page stop playback. Closing tools does not stop playback.
- Editing/import disabled during playback; status and all controls stay inside the bounded non-overlapping bottom tools row. No new dependency, remote service, geographic dataset or atmospheric change.

## Validation
- 28 focused offline tests pass: sequence order/timing/orientation, stop in flight/hold, replacement snapshot isolation, external cancellation, errors/validation, search, renaming and ordering, UI disabled/restored states, existing geography/mobile tools.
- Full Node suite: 843 passed, 0 failed, 5 suites (rerun on final implementation).
- Latest build: passed, 165 modules. Latest diff check: passed.
- No actual browser/WebGL/phone execution performed; tests do not establish frame pacing, touch behavior or visual correctness.

## Acceptance on Vercel after merge
Search Yemen, select/focus it; save two or three camera poses, rename/reorder, reload and check persistence, export/import backup, run sequence with short timing, stop during flight and hold, interact manually and hide/return to page. Ensure closing tools exposes the map and does not interrupt playback. Actual deployment completion and acceptance remain pending.

## Limits
This is position/orientation sequence preview, not a full Studio, deterministic timeline, encoded video export, or scene package. Country names remain source-language; translated labels, full scene state and offline browser acceptance remain open. Global timing is not persisted/exported. Underlying data rights review remains open. Historic provider evidence is untouched and excluded.
