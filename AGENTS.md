# Agent instructions — RWS2

RWS2 is a reusable WGS84 globe, renderer, geographic-camera, and scene runtime extracted from God's Eye View. Its long-term direction is a cinematic animation engine and, later, a video-production studio; the current repository is **not** that finished studio.

## Required entry point

1. Start at [`docs/START-HERE.md`](docs/START-HERE.md), then follow its ordered reading path.
2. Check [`docs/operations/CURRENT-STATE.md`](docs/operations/CURRENT-STATE.md), [`NEXT-SESSION.md`](docs/operations/NEXT-SESSION.md), active tasks, known issues, and current milestone before planning work.
3. Read the module boundary and contract for the unit you own. Do not infer authority from a file being easy to edit.

## Operating rules

- Preserve the extraction and behavior already present. Do not rebuild from scratch, broadly redesign, or repeat a proven experiment without a changed condition and a recorded reason.
- This is a modular JavaScript ES-module project using Cesium, Vite, Node's built-in test runner, and TypeScript declaration files for public contracts. Keep versions and tooling unchanged unless an approved ADR says otherwise.
- Keep camera/scene logic provider-neutral. Imagery and terrain remain independent. No production-code changes are authorized by a validation-only task.
- Respect [`docs/team/MODULE-OWNERSHIP.md`](docs/team/MODULE-OWNERSHIP.md). Shared contracts, scene schema, public exports, catalogues, package manifests/lockfiles, and build configuration require explicit integrator ownership.
- For parallel work, use isolated clones/worktrees provisioned for each agent; never have agents edit one working tree concurrently. Respect the active platform's branch restrictions. Do not create fake owners or assume a shared filesystem is safe.
- Record significant tests, experiments, failures, and handoffs under `docs/operations/`. Preserve historical reports; update current status by linking to evidence, not by rewriting history.
- Rendering/WebGL/provider claims require browser evidence. A page HTTP 200, provider object, `npm test`, or build is not proof that tiles decoded and drew. Keep JavaScript, WebGL, HTTP/network, image-render, and terrain-height results distinct.
- Never commit credentials or tokens; do not print them in logs. Keep provider datasets and large generated artifacts out of Git unless explicitly approved.
- Keep scene document version 7 compatible unless a reviewed schema-change decision authorizes migration and tests.
- Do not silently remove or reset existing changes. Never use destructive Git cleanup/reset to hide work.

## Before edits / handoff

Before the first edit, state the task, priority, owned module, allowed/forbidden paths, dependencies, tests, and practical acceptance evidence. If no task is ready, choose the highest-priority unblocked task in the roadmap and task list, within your authority. At completion update `CURRENT-STATE.md`, `NEXT-SESSION.md`, task status, and a session record; mark unverified items as such.

Detailed processes: [`docs/team/`](docs/team/), [`docs/quality/`](docs/quality/), and [`docs/agent-skills/`](docs/agent-skills/).
