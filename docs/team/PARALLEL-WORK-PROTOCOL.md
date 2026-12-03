# Parallel work protocol

Use parallelism only after the integrator assigns non-overlapping modules and records shared dependencies. At Stage 0, keep to at most three development contributors; quality review can be independent and read-only.

## Before starting

1. Integrator records one task ID per contributor, one owner module, explicit allowed/forbidden paths and acceptance evidence.
2. Check each task's dependencies/contracts. If two tasks need the same contract, serialize the contract decision before parallel implementation.
3. Provision separate checkout/worktree/branch per agent when permitted; each gets a task-specific path and commit base. Do not point two agents at the same working directory.
4. If platform rules require one branch, do not make another branch; use separate provisioned copies or sequence the work. Platform rules always override examples.
5. Give reviewers read-only evidence access where possible; never hand out provider tokens in task text or logs.

## Good first parallel split (after ownership and current task are agreed)

- Geo specialist: audit pure WGS84 distance semantics and reference vectors, no renderer edits.
- Data specialist: compare candidate static boundary/reference datasets and record licensing, attribution, snapshot date, coverage and size in an isolated research note; no bulk downloads into Git.
- Terrain/imagery specialist: separately assess whether regional static elevation or imagery is useful and redistributable offline; no online dependency or production code.
- Director specialist: map existing v7/playback boundary and propose contracts, docs/tests only until shared API approval.
- Integrator owns shared contracts and final data-pack manifest. QA independently checks claims.

Optional online-provider research is not a prerequisite for these tasks. Do not run Studio, media export or asset registry work in parallel before prerequisite contracts are accepted.

## During work

- Contributors write only their allowed paths and keep progress in their isolated branch.
- A needed cross-owner edit becomes a contract-change request: current behavior, proposed signature/data, compatibility, tests, consumers, migration and affected owners.
- No cherry-pick/merge by contributors into the shared integration branch. No concurrent edits of lockfiles, root docs, schema, exports or catalog.
- Preserve existing unrelated/uncommitted work; do not use `git clean`, `reset --hard`, force-push or history rewrite to simplify integration.

## Finish

Contributor provides commit/base, changed paths, tests, evidence, unresolved failures and explicit claim confidence. Integrator reviews each branch serially using `INTEGRATION-PROTOCOL.md`, tests combined integration, updates task/state/handoff, then starts the next merge. A branch-level PASS is not an integrated PASS.
