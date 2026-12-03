# ADR-0003: Keep imagery, terrain and photoreal base independent

- **Status:** Accepted for current engine boundary; provider selection is not approved by this ADR
- **Date:** 2026-12-02
- **Context:** Globe image layers, height terrain and photoreal 3D tiles have different data, credentials, terms and failure modes. Current renderer and facade expose separate operations.
- **Decision:** Preserve independent imagery and terrain specs/operations; keep Google Photorealistic as explicit opt-in and not a synonym for satellite imagery. Keep camera and scene documents provider-neutral. Any future default requires real tile/render/height evidence and licensing review.
- **Evidence:** `src/render/contract/globe.d.ts`, `src/engine.js`, `src/maps/engine.js`, provider factories and `THIRD_PARTY_NOTICES.md`.
- **Consequences:** Provider-specific fallbacks/status must be scoped to that source and be visible; OSM street-map tiles must not silently masquerade as satellite imagery; Ellipsoid must not be labeled real terrain.
- **Unknowns:** Current sandbox did not prove Esri/ion/Re:Earth connectivity or quality. See `browser-evidence/REAL-PROVIDER-VALIDATION-AR.md`.
- **Revisit when:** An optional online-provider mode is explicitly prioritized and a deployment-origin test, current terms, measured coverage/quality and budget are available. This ADR does not select a source or make online data part of the offline baseline.
