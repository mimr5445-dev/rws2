# Local camera bookmarks

## Scope
First authoring aid: save up to 20 named camera positions/orientations, restore via a 1.5-second camera flight, delete, export JSON and import additively. Arabic collapsible panel. LocalStorage is origin/browser-specific; no cloud account or sync. Export is a backup, not video or a complete scene document. No selection/layers/FOV/time saved and no sequence playback yet.

## Implementation
- `src/offline/cameraBookmarks.js`: versioned schema, normalization, finite/range validation, maximum 80-character names, 20 entries, 64,000-byte import cap, flight arguments.
- `src/offline/bookmarkPanel.js`: accessible controls, safe textContent labels, storage-error warnings and usable in-memory fallback; imports validate the entire file before appending. Duplicates allowed. Import never silently replaces current bookmarks. Corrupt stored data is not automatically overwritten on startup.
- `index.html`, `src/browser-main.js`: mount panel with existing camera contract; preserve local geography, selection and atmosphere-disabled setup. No new dependency or remote service.

## Validation
- Focused offline suite: 16 tests passed.
- Full Node suite: 831 passed, 0 failed, 5 suites.
- Production build: passed, 162 modules transformed.
- Diff whitespace check: passed.
- UI fixture tests cover save/reload/flight/delete, additive import and invalid-file preservation, blocked storage fallback. These do not establish actual DOM/WebGL behavior in a browser.

## Post-merge Vercel acceptance
User previews only via Vercel after merge. Open camera bookmarks panel, name and save two distinct views, restore them, reload to confirm persistence, export file, delete a shot and import file. Import appends entries (duplicates possible). Check touch layout and download/upload behavior. Deployment completion and visual acceptance are not verified here; offline browser acceptance remains open. User has not yet confirmed the prior country-selection interaction either.

Preserve `browser-evidence/REAL-PROVIDER-VALIDATION-AR.md` untouched and excluded.
