# Local country selection — first iteration

## Context
User confirmed darkness disappeared after disabling atmosphere/fog. This is deployed user feedback, not an independent browser trace. Preserve those starter settings. User can inspect changes only via Vercel after merge.

## Implemented
- Click globe to select a country from bundled generalized geometry; click ocean/space or clear button to deselect.
- Display source-language country name using textContent (no markup injection).
- Highlight selected boundaries with local Cesium polylines.
- Explicit focus button flies to padded bounds of the largest component (not all distant territories); existing WORLD/SANAA controls remain.
- Arabic control text; country names remain source-language English. Reviewed Arabic country labels and map-wide labels are deferred, not delivered here.
- Pure local point-in-polygon lookup handles holes, multipolygons and antimeridian unwrapping. Shared borders and polar geometry remain approximate; this is not an authoritative territorial lookup.

## Validation
- Focused offline tests: 10 passed, including selection holes/ocean, dateline crossing, largest-component focus and Yemen/Sanaa from bundled data.
- Full Node suite: 825 passed, 0 failed, 5 suites.
- Production build: passed, 160 modules transformed.
- Diff whitespace check passed.
- No new runtime dependency, map service or data download.

## Pending deployment acceptance
After Vercel deploy, select Yemen and another country, inspect outline/name, use focus, clear, WORLD and SANAA, test ocean/space and touch. JS/WebGL visual correctness and external-network-disabled browser startup remain unverified in this environment. Confirm deployment independently; merge is not deployment proof.

Historical provider report remains untouched and excluded.
