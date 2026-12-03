# Skill: Session handoff

1. Keep one session record per meaningful task in `docs/operations/sessions/`; use `SESSION-TEMPLATE.md`.
2. Record what actually changed and what did not. Include branch/base/HEAD as observed, exact commands/results, evidence links, deviations, remaining acceptance and next owner/task.
3. Update task state and dependencies in `ACTIVE-TASKS.md`; do not leave completed or blocked work mislabeled active.
4. Update `CURRENT-STATE.md` only with current evidence and scoped status labels; preserve historical artifacts and link rather than rewrite.
5. Update `KNOWN-ISSUES.md` for newly reproduced defects, resolved issues (keep history) or clarified environment blockers.
6. Set `NEXT-SESSION.md` to a single executable next action with module, paths, tests, evidence, dependency and forbidden changes.
7. Run internal relative-link/path validation over new/changed Markdown, and inspect Git diff/status. Never remove unrelated untracked work.
8. The handoff is not complete until the next agent can identify task, permissions, blockers and first action without chat context.
