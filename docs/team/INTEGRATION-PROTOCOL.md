# Integration protocol

## Intake

For each submitted task/branch, capture task ID, base commit, contributor role, target contract, allowed paths and acceptance evidence. Never assume branch content is limited to the task.

## Review sequence

1. Inspect branch/current status before touching it; identify every changed, deleted, untracked and generated file.
2. Compare changed paths with task ownership; reject or split scope expansion. Preserve unrelated existing work.
3. Review public contracts/schema/IDs, dependency/lockfile changes, credentials, license/attribution, lifecycle and teardown.
4. Review test value: do assertions prove requested behavior, and are failures surfaced rather than suppressed?
5. Run narrow tests for each touched module, then integration tests and build when risk warrants.
6. For visual/provider changes, use a real browser and confirm actual decoded/drawn content; capture request errors, page errors, render errors and screenshots. Do not hide WebGL errors or infer from page HTTP 200.
7. Integrate one change at a time using repository/platform-approved GitHub flow. Never merge simultaneous branches without first testing the combination.
8. Re-run relevant checks after integration on the resulting commit.
9. Update task state, operation records, known issues, `CURRENT-STATE.md` and `NEXT-SESSION.md`.

## Shared interface changes

For contract/schema/package/catalog/export changes, require an integrator-approved proposal with consumer list, compatibility plan, migration, tests and rollback strategy. If the change is merely provisional, label it so. Add an ADR only for directionally important decisions, not every implementation detail.

## Release / PR checks

Use a PR and human/code-owner review when GitHub rules/owners are actually configured. Repository docs can recommend branch protection but cannot enable it. Do not invent CODEOWNERS accounts. A successful GitHub merge does not replace post-merge runtime/provider acceptance.
