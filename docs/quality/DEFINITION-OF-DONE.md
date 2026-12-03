# Definition of Done

A task is **DONE** only when all applicable items below are true; otherwise use PARTIAL/BLOCKED/REVIEW and name the remaining criteria.

## Scope and implementation

- The result matches the registered task and allowed paths; unrelated/user work is preserved.
- The user-visible outcome or blocking condition removed is stated concretely.
- The change fits current module boundaries; shared contract/schema/package/catalog changes have integrator approval and migration/compatibility review.
- Credentials, personal data, third-party attribution and license boundaries are respected.
- Lifecycle, cancellation, disposal, error and fallback behavior are handled where relevant.

## Validation

- Acceptance criteria are mapped to specific evidence; relevant tests ran after the final integration.
- Build/package checks are run when relevant.
- Browser/WebGL/provider/E2E checks are run for visual/network behavior; no lower-level test is presented as their substitute.
- Failure output and known limitations remain visible. Stale or environment-specific outcomes are labeled.
- Evidence names commit, runtime/browser and source/configuration, and can be repeated without secrets.

## Operations

- Active-task state and owner are correct; blockers and next action are explicit.
- Significant experiments, incidents and errors have append-only records with links.
- `CURRENT-STATE.md` summarizes confirmed state and `NEXT-SESSION.md` gives one executable next task.
- Internal links, file paths and commands introduced by the task have been checked.
- Final handoff explains changes, test outcomes, unmet acceptance and any required human/operator action.

Do not mark roadmap stages done because their documents, interfaces, mocks or tests exist; stage acceptance is user-visible and evidence-based.
