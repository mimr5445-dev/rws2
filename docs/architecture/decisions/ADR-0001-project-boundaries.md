# ADR-0001: Keep RWS2 a focused engine extraction

- **Status:** Accepted (existing repository boundary; reaffirmed by audit)
- **Date:** 2026-12-02
- **Context:** The source application combines a reusable globe/camera/scene runtime with application-specific UI, operational data and product features. RWS2 currently contains the extracted engine, not the former Studio/application.
- **Decision:** Keep this repository focused on WGS84/geodesy, renderer contracts/adapters, providers, camera, scene runtime and reusable extensions. Build any future authoring/video Studio as a consumer of public engine APIs, not by restoring unrelated source-app systems in the engine core.
- **Evidence:** `README.md`, `AGENTS.md`, public facade `src/engine.js`, upstream reference/commit recorded in `THIRD_PARTY_NOTICES.md` and `docs/source-mapping/UPSTREAM-MANIFEST.md`.
- **Consequences:** Existing behavior is preserved; provider/UI/data responsibilities stay modular. The future Studio remains a roadmap goal, not a present capability.
- **Risks:** Source provenance is only high-level in the manifest; complete per-file upstream mapping remains provisional.
- **Revisit when:** A product requirement proves an excluded feature belongs in the reusable engine or a separate Studio repository boundary is chosen. Record a new ADR; do not rewrite this history.
