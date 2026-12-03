# Module ownership and file authority

Ownership means responsibility for changes, not a permanent claim by an individual. Paths below reflect the current tree and are provisional where the system is not yet implemented. See [`../architecture/MODULE-BOUNDARIES.md`](../architecture/MODULE-BOUNDARIES.md).

| Module | Default owner role | Allowed implementation paths (per assigned task) | Must not edit without integrator assignment |
|---|---|---|---|
| A. Globe Core & Geodesy | Geo specialist | `src/geo/**`, `src/geoDistance.js`, scoped pure geo helpers | renderer/contract, providers, scene schema, UI, package/shared exports |
| B. Renderer & Providers | Renderer/provider specialist | `src/render/cesium/**`, `src/render/stub/**`, `src/render/rendererOf.js`, `src/maps/**`, `src/queries/**`, scoped contract proposal | camera/Director policy, scene schema, UI, manifests/lock, root exports or shared contracts |
| C. Camera, Director & Scene Runtime | Camera/Director specialist | `src/director/**`, `src/scenes/**`, camera/flight helper files explicitly assigned | Cesium internals, provider factories, contract/schema shared changes, UI |
| D. Studio & Authoring (future) | Studio specialist | no complete implementation folder assigned; future standalone consumer paths only after decision | engine internals, public contracts, scene schema, package/build shared files |
| E. Assets, Elements & Effects | Assets/effects specialist | scoped `src/data/**`, `src/layers/**`, `src/overlays/**`, `src/render/motion/**`; renderer-specific draw paths only with B co-ownership | renderer contracts, provider code, global registry until ADR, content licensing changes without review |
| F. Media & Export (future) | Media specialist | no production export path currently; future isolated module after contract/ADR | camera/Director timing and package/encoder deps without integrator decision |
| G. Quality & Validation | QA reviewer | `*.test.mjs`, `src/testSupport/**`, `browser-evidence/**`, `docs/operations/experiments/**` when explicitly assigned | implementation ownership paths unless separately assigned; never hide production errors |
| Project Operations / Integrator | Integrator | `AGENTS.md`, `GEMINI.md`, `README.md` docs links, `docs/**`, `.github/pull_request_template.md` | implementation paths not in task; no deleting prior evidence |

## Shared files: explicit approval required

These are high-impact. Only integrator or expressly delegated owner changes them, with tests/review:

- `package.json`, `package-lock.json`, `.gitignore`, `vite.config.js`, `index.html`.
- `src/engine.js` public exports/facade.
- `src/render/contract/**` public types and contract version.
- `src/director/document.js`, `src/director/documentFields.js`, `src/scenes/project.js` serialized project/schema compatibility.
- `src/maps/catalog.js` and provider selection/default policy.
- Cross-module exports, plugin registration, renderer capabilities.
- Root agent instructions and project-wide architecture/roadmap.

A task may list one of these paths as allowed only after the contract/change has explicit integrator approval. Lockfile changes require explaining why, dependency review and a reproducible install/build.

## Worktree boundary

No two agents write to one checkout concurrently. The integrator provisions one isolated clone/worktree/branch per contributor when platform policy permits; otherwise work is sequential. An Arena session's branch restrictions take precedence—do not switch/create/push a different branch from a restricted session.
