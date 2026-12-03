# Phase H — shot workflow

## Delivered
- Duplicate a saved camera shot immediately after the original, carrying its pose, per-shot timing and item selection; the copy's name gains an Arabic suffix, bounded to 80 characters. The existing 20-shot limit and project/bookmark size validation apply.
- In shot edit, optionally capture the **current** camera pose on save; without opting in, editing name/timing/content preserves the saved pose. Capturing an invalid camera pose fails without saving a partial change. FOV/unsaved camera state remains outside the project schema.
- Preview a single shot with its selected shared items, with an explicit end button. Preview stays active after the flight and can be used for PNG export: PNG captures the **current** frame, so wait for the movement to finish before downloading. Navigating, playback, shot/content edits, project replacement or explicitly ending it clears the temporary filter. The global content visibility control still applies. The normal shot-name navigation remains unfiltered. Country selection outlines are transient and can still appear in a preview/PNG.
- Shot mutations are fully validated before assignment. A pending legacy bookmark file read is ignored if a new project replaces the current project. Preview does not let cancelled video cleanup erase the preview belonging to the new action.
- No project format version change and no new runtime services/dependencies. Item definitions remain shared between shots; this is not separate per-shot copies or a full timeline editor.

## Verification
- Full `npm test`: **884 passed**, 5 suites. Focused offline suite: **69 passed**. `npm run package:local`: **173 modules**.
- [Final packaged browser run](../../../browser-evidence/shot-workflow-2026-12-03T05-10-12-533Z/result.json): fresh headless Chromium 158/SwiftShader 390×844 context with off-origin HTTP(S) blocked, service workers blocked, routing cache disabled; **32 local responses**, zero observed off-origin attempts and console/page errors. Actual duplicate, edit pose, project export/import/reload, preview filtered PNG and restored PNG, and automatic preview clearing on navigation passed. Verified screenshots/PNGs contain the expected marker absence/presence with local credits. Existing WebM playback and independent FFmpeg frame/interrupt checks passed too. Screenshot `shot-editor-phone.png` shows separate map/tools space on a simulated viewport, not a physical phone.
- Unit tests cover copy isolation, limits/name length, optional/invalid pose, preview retention/clearing, stale legacy import and cancelled-video/new-preview ownership.

## Open acceptance
Vercel deployment and actual phone/touch acceptance are not verified; request blocking is not whole-machine isolation. WebM remains real-time browser-dependent (no audio/MP4/4K or deterministic timing). Source-data redistribution review remains open. User must explicitly move/export projects between origins.
