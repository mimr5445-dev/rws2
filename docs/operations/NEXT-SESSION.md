# Next-session handoff

- Work only on active branch `arena/5f304afc-rws2`; use `git status`/`git log` for current HEAD. Development is delivered in coherent phase packages, with merge needed before user can preview through Vercel.
- Preserve `browser-evidence/REAL-PROVIDER-VALIDATION-AR.md` untouched and excluded from commits unless user explicitly directs otherwise.
- User uses a phone. Keep only the small tools toggle over the map; tools reserve a separate bottom row, close with X, stay collapsed initially. No floating explanatory panels or permanent diagnostics.

## Implemented

Local Natural Earth generalized country basemap over WGS84 ellipsoid; readable atmosphere-disabled setup; selection/source-language search; camera bookmarks/rename/reorder/sequence; user-authored titled markers/two-point routes/WGS84 ellipsoid measurement with content import/export; PNG scene export; portable local runtime packaging. No elevation or satellite imagery, no video or PWA. Unified project files now combine content, camera bookmarks, per-shot/default timing and visibility; old part files remain compatible. Per-shot selection of shared items is implemented for sequence playback; independent item copies/tracks and FOV are not. Saved work is origin/browser-specific.

## Latest verification

- 868 full-suite tests, 53 focused offline tests passed; build/package passed, 171 modules.
- `npm run package:local` produces ignored artifacts/rws2-local and tar.gz/checksum; runtime Node only (browser/Node preinstalled).
- A real headless Chromium test now passed on the packaged local server with fresh context, off-origin HTTP(S) blocked, cache disabled by routing and service workers blocked: 32 local responses, zero off-origin attempts or page/console errors. Screenshot and PNG output inspected. Latest shot-content browser run also passed combined export/import/undo, per-shot timing playback and empty content selection reload; layer integration tests cover subset visibility and deletion pruning. This supersedes earlier browser-binary-unavailable notes.
- See [browser evidence](../../browser-evidence/LOCAL-PACKAGE-VALIDATION-AR.md), [phase session](sessions/RW-20261202-011-local-output-phase.md), [local startup guide](LOCAL-RUN-AR.md). QA packages are in /tmp/rws2-browser, not app dependencies; NSS/NSPR needed LD_LIBRARY_PATH=/tmp/al2023/lib. Script creates new dated evidence directories.
- Historical evidence is preserved; final accepted test run is the one linked by browser report. Runner clock supplied evidence timestamps.

## Next acceptance/actions

1. After merge, user confirms PNG download and current phone UI on Vercel. Do not infer successful deployment from merge.
2. Test local runtime on a real user computer/browser with external networking blocked; import user's backup files from Vercel explicitly. Headless Linux viewport checks are not touch/Android acceptance.
3. Latest unified-project phase: [session](sessions/RW-20261202-012-unified-project-phase.md), [browser evidence](../../browser-evidence/project-phase-2026-12-03T04-07-22-655Z/README.md). Check user phone workflow for project import, timing and file downloads.
4. Resolve underlying Natural Earth data redistribution review before wider/commercial distribution; this remains open, so broad pack acceptance is PARTIAL.
5. See [Phase E](sessions/RW-20261202-013-shot-content-phase.md); choose next coherent package: independent content editing/timeline or separately scoped video encoding. Unified project container is implemented, but not a complete Studio. Do not promise video from PNG/camera playback.

No live intelligence or monitoring requirement; online providers remain optional/deferred. Source-lineage review, Node metadata discrepancy and other backlog items remain separately tracked in ACTIVE-TASKS.
