# Mobile-first compact tools

## User feedback
User's phone screenshot shows selection, bookmarks and diagnostics obscuring most of the globe. User requested a small tools icon, explicit open/X close, no map occlusion when open, no instructional paragraphs or bottom diagnostic banner. User inspects post-merge Vercel only.

## Changes
- One small Arabic tools toggle; tools initially hidden. Removed floating brand, camera controls, country card, bookmarks card and diagnostic footer.
- Tools use a separate normal-flow grid row below the map, capped at 42dvh (45dvh in short landscape) with independent scrolling. Map remains in the other row rather than underneath the panel. ResizeObserver calls viewer.resize/requestRender when map dimensions change.
- X and Escape collapse tools; focus returns to toggle. All actions retained within panel. Bookmark controls are nested in a collapsed details section. Safe-area padding and 44px action targets.
- Removed standing instructional paragraphs. Attribution remains available inside collapsed source details; package license files remain unchanged. Bookmark operation/error feedback remains inside tools. Startup errors open tools and show error; successful startup no longer prints a diagnostic block.
- Clicking a country does not auto-open tools or create another floating card.

## Validation
18 focused offline tests and 833 full-suite tests passed (0 failures, 5 full-suite suites). Build passed (163 modules). Source layout checks and fixture tests cover closed/open/X/Escape/focus state and grid reservation; these are not pixel/browser evidence.

## Pending
Actual phone layout, dynamic browser bars, soft keyboard, landscape, map resize/projection, touch rotation and import/download need post-merge Vercel verification. No working browser binary in workspace; no visual acceptance or deployment completion claimed. Offline browser acceptance remains open. Preserve historical provider report untouched.
