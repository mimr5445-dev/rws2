# Phase E — per-shot content selection

## Scope
Each saved camera shot may inherit all project content (legacy default), or select an explicit subset, including none. In shot edit, enable customization and tick items; playback applies that selection at the start of the shot and restores the normal shared layer when stopped, cancelled, completed or failed. The global content visibility switch still applies. Definitions remain shared: editing an item's title/geometry/color changes it in all shots that reference it. This is not independent copies, keyframe animation, a full Studio timeline, or encoded video. Single-shot camera navigation and PNG export use the normal shared layer, not the temporary playback filter.

The unified v1 project saves optional `contentIds` per shot; absent means all and an empty array means none. Validation rejects duplicate/invalid IDs and dangling project references before replacement. Deleting an item prunes its references atomically with content persistence. Existing projects have no field and retain previous behavior; older application versions may discard the new field when resaving. Import/export the **whole project** for this feature: standalone camera imports deliberately discard content references since their corresponding definitions are not included, and standalone content import rekeys IDs. Existing format/section limits still apply (including 64 KB camera section, 100 items, 20 shots and 256 KB project file).

## Verification
- `npm test`: 868 passed, 0 failed; focused offline suite: 53 passed.
- `npm run package:local`: build 171 modules. No new runtime services/dependencies.
- Real headless Chromium 158 software WebGL, 390×844, fresh context, service workers blocked and off-origin HTTP(S) requests aborted: 32 local responses, no observed external requests or console/page errors. [Final browser evidence](../../../browser-evidence/shot-content-phase-2026-12-03T04-25-25-853Z/result.json) tests project export/import and reload with explicit empty selection, timed playback and existing map/PNG. Automated layer integration tests additionally check all/subset/none, restoration and reference cleanup on deletion. This is not a physical touch device or Vercel deployment test.
- Earlier browser runs before final styling/size validation are retained as historical.

## Open acceptance
User phone/Vercel deployment, real offline device and data redistribution review remain unverified. Node 22.12+ and an installed WebGL2 browser are required for the local server; no PWA or video export is claimed.
