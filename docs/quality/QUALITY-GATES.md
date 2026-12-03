# Quality gates and evidence policy

## Claim states

- **Verified:** rerun in the named environment/commit with retained command or artifact.
- **Reported:** prior artifact/claim exists but was not rerun now.
- **Partial:** some acceptance criteria pass; significant criteria remain.
- **Broken:** failure reproduced and the failing behavior is established; root cause may still be unknown.
- **Not Started:** no implementation/test/evidence found.
- **Unknown:** audit did not establish the answer.

Use compound labels where needed, e.g. `Verified (Node tests); Reported (browser)`; do not collapse the more limited result into an unqualified PASS. Every status record includes date, commit, environment, scope and evidence link. Historical artifacts remain untouched; current interpretation may be superseded by a new record.

## Verification ladder

| Gate | What it establishes | Minimum evidence | Does not establish |
|---|---|---|---|
| Static/source review | Structure, type/docs and likely boundary correctness | files/line references, reviewer | Runtime behavior |
| Unit | Isolated deterministic function behavior | exact test/command and result | Browser, provider or integrated behavior |
| Integration | Real module boundaries cooperate in Node/test harness | integration test, inputs and outcome | External browser-origin network |
| Build/package | Bundle or package resolves | `npm run build` and output | UI correctness or remote resources |
| Browser | UI/JS/WebGL behavior in stated browser | browser/version, commit, console/page errors, screenshot/video | External tiles unless requested and rendered |
| Provider | Actual source data reaches and renders | origin, provider/source, request chain/status, decoded/drawn pixels, credits, location/zoom, time | Other providers or legal approval |
| Terrain | Non-ellipsoid elevations are loaded and meaningful | provider, mesh/metadata, sampled heights, ellipsoid comparison, independent references/tolerance | Universal coverage or accuracy elsewhere |
| Legal/operational | Current terms, quota, credentials, privacy and deployment suitability | official dated terms review, operator owner, environment | Technical rendering without runtime evidence |
| Production acceptance | User-visible end-to-end outcome | acceptance run/artifact, supported environment, known limitations and responsible review | Unspecified future workloads |

## Required test commands

Package scripts observed: `npm test`, `npm run test:unit` (both Node `node:test` over `src/**/*.test.mjs`), `npm run build`, `npm run dev`, `npm run preview`. Report exactly what ran. A test suite count and test-file count are not interchangeable. Browser harness selection and credentials are in `src/browser-main.js`/runtime setup and must be inspected per task.

## Browser/provider evidence checklist

Capture commit, URL/origin, browser+OS/GPU/WebGL, app runtime config without secrets, viewport/device scale, source and layer settings, locations/zoom/time, page/console errors, request DNS/TLS/HTTP/CORS outcomes where observable, tile decode/render evidence, attribution, retry/fallback, screenshots and height probes. Record restricted-network failures as environment-specific if root cause is unknown. Avoid logging query tokens/headers.

## Failure handling

- A failed request is evidence for that request and run only; do not generalize across providers.
- Record expected vs observed, reproduction, environment, suspected cause as a hypothesis, known cause only when established, and next discriminating experiment.
- Do not retry an unchanged failing experiment; note the changed condition first.
- Do not remove assertions, suppress browser/renderer errors, or relabel tests to create a pass.
- A report's existence is not validation of its claims; identify whether evidence was actually reviewed or rerun.
