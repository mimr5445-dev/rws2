# Start here — RWS2

This is the onboarding path for an agent or engineer who has not seen prior conversations. Read only the active history relevant to your assigned module; do not bulk-read archived logs.

## First entry: required order

1. Confirm `pwd` and repository identity are the `rws2` checkout. Do not assume a similar project or stale worktree is correct.
2. Read [`/AGENTS.md`](../AGENTS.md) and, if using Gemini, [`/GEMINI.md`](../GEMINI.md). Check which instructions actually reached the current tool/session; do not assume automatic loading.
3. Read [`/README.md`](../README.md) for install, run, scope, and public usage.
4. Read [`PROJECT-CHARTER.md`](PROJECT-CHARTER.md).
5. Read [`operations/CURRENT-STATE.md`](operations/CURRENT-STATE.md).
6. Read [`operations/NEXT-SESSION.md`](operations/NEXT-SESSION.md).
7. Read [`roadmap/MASTER-ROADMAP.md`](roadmap/MASTER-ROADMAP.md).
8. Read [`roadmap/CURRENT-MILESTONE.md`](roadmap/CURRENT-MILESTONE.md) and the relevant phase in the master roadmap.
9. Read [`architecture/SYSTEM-OVERVIEW.md`](architecture/SYSTEM-OVERVIEW.md).
10. Read the assigned module's section in [`architecture/MODULE-BOUNDARIES.md`](architecture/MODULE-BOUNDARIES.md), [`team/MODULE-OWNERSHIP.md`](team/MODULE-OWNERSHIP.md), and relevant contract notes in [`architecture/contracts/README.md`](architecture/contracts/README.md).
11. Read [`operations/ACTIVE-TASKS.md`](operations/ACTIVE-TASKS.md) and [`operations/KNOWN-ISSUES.md`](operations/KNOWN-ISSUES.md).
12. Read [`quality/QUALITY-GATES.md`](quality/QUALITY-GATES.md) and [`quality/DEFINITION-OF-DONE.md`](quality/DEFINITION-OF-DONE.md); use the relevant procedure in [`agent-skills/README.md`](agent-skills/README.md).
13. Read the latest handoff or session record for this module linked by `NEXT-SESSION.md`; read older experiment/error files only when relevant.
14. Inspect the actual code, tests, reports, and `package.json` for the task. Never treat a document as more current than the checkout evidence.
15. Check `git branch --show-current`, `git status --short`, and the base/HEAD commit. Preserve pre-existing user changes.
16. Only then begin work.

## Before the first edit

Write down in the task handoff:

- Task ID, status, priority, goal, and why it is next.
- Owning module and files explicitly allowed to change.
- Shared/forbidden files and required integrator approvals.
- Contracts and dependencies involved.
- Tests and practical acceptance evidence required.
- Whether a relevant experiment already exists and why it should or should not be repeated.

If no task is `READY`, choose the highest-priority unblocked task in the roadmap and register it before implementation. Do not wait for a user to retell project history; ask only for missing credentials, deployment access, or a genuinely blocking decision.

## At completion

1. Review changed paths and ensure they stay within ownership.
2. Run the smallest sufficient tests, then broader integration checks when risk requires.
3. For browser/render/provider changes, capture browser and network evidence; report unavailable environments as `BLOCKED`/`PARTIAL`.
4. Record commands, commit, result, artifacts, failures, and unresolved questions in a new session/experiment record. Do not overwrite old records.
5. Update active task, current state, and next-session handoff. Do not mark a phase complete from tests that do not prove its acceptance criteria.

See [`quality/QUALITY-GATES.md`](quality/QUALITY-GATES.md) for the exact status vocabulary and evidence levels; use [`agent-skills/README.md`](agent-skills/README.md) for repeatable operating procedures.
