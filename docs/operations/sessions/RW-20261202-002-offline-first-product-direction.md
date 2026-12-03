# Session record — RW-20261202-002

- **Date (UTC):** 2026-12-02
- **Task:** Record the offline-first static-world product direction
- **Branch / base / current HEAD:** `arena/5f304afc-rws2` / `cae491116974f08054a3bd03deebf886ba77f4ef` / `b6048ff` (code HEAD unchanged during this documentation update)
- **Role / module:** Project Operations / Integrator
- **Status:** DONE — direction and next research task recorded; no dataset or runtime acceptance claimed.

## Goal and scope

Reflect the user's clarification that RWS2 should be a static offline visual stage for explanatory scenes about geography, history, politics and conflicts, not a live intelligence or monitoring product. Normal globe/camera/measurement/scene flow should not require online providers. This task is documentation only.

## Starting state / preserved work

- Governance foundation was merged as PR #2; current branch remains `arena/5f304afc-rws2`.
- `browser-evidence/REAL-PROVIDER-VALIDATION-AR.md` remains untracked historical work and was not modified or staged.
- Existing app harness uses OSM and ellipsoid. No curated offline country-boundary, terrain or imagery pack was found; no network-disabled run was performed.

## Changes made (paths)

- Added `docs/architecture/decisions/ADR-0004-offline-first-static-world.md`.
- Updated `docs/PROJECT-CHARTER.md`, `docs/roadmap/{MASTER-ROADMAP,CURRENT-MILESTONE,FUTURE-VISION}.md`, `docs/operations/{CURRENT-STATE,KNOWN-ISSUES,ACTIVE-TASKS,NEXT-SESSION}.md`, `docs/architecture/{DATA-FLOW,SYSTEM-OVERVIEW}.md`, `docs/architecture/decisions/ADR-0003-provider-boundaries.md`, `docs/team/PARALLEL-WORK-PROTOCOL.md`, and `README.md`.
- Reprioritized live-provider validation as deferred optional-online work; registered `RW-NEXT-006` as ready research for an offline starter pack.
- No source code, dependencies, large datasets or provider configuration were changed.

## Verification actually performed

| Command / method | Environment | Result | Evidence |
|---|---|---|---|
| Relative Markdown target + trailing whitespace scan | Workspace checkout | PASS: 47 Markdown files; relative targets exist and no trailing whitespace | Inline Python check; does not verify anchors/external links or factual claims |
| `git diff --check` | Workspace checkout | PASS | No whitespace errors in tracked diff |
| Production path review | Workspace checkout | No changes in `src/`, package manifests or Vite config | Documentation-only diff |
| Node tests / build / browser offline | — | Not rerun for this documentation-only scope | Prior baseline is recorded separately; offline runtime remains unverified |

## Evidence classification

| Claim | Status | Evidence / limitation |
|---|---|---|
| User's offline-first product direction is documented | Verified (docs updated) | ADR, charter, roadmap and next task updated. |
| Existing local math/camera can support offline use | Partial / not end-to-end tested | Local WGS84 code exists, but a network-disabled runtime run was not performed. |
| Bundled static country borders/terrain/imagery are available | Not Started | No curated local data pack found or added. |
| Candidate datasets are legally distributable offline | Unknown | No dataset/provider legal review performed. |
| Live provider failure is a product blocker | No; deferred | Historical report remains evidence only and is not generalized across providers. |

## Decisions and deviations

- Use local WGS84 calculations for explicit measurement semantics instead of a precomputed all-pairs country-distance table.
- Keep small manifests in Git; do not add bulk rasters/terrain until size and redistribution rights are reviewed.
- Static packages must identify snapshot date, source, coverage, credits and update policy; disputed borders/names need transparent treatment.
- Live-provider validation is deferred unless an online mode is explicitly reprioritized. No specific static data source was selected.

## Blockers / next action

`RW-NEXT-006` (P0, READY): determine initial geographic scope and minimum layers; compare candidate data by source/date/coverage/resolution, offline/export redistribution rights, attribution, size, format and update process. Docs/research only at first; no bulk data or production implementation until reviewed.
