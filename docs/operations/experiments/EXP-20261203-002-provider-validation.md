# Experiment — EXP-20261203-002

- **Date/time UTC:** Source report date not established; this record was added during governance foundation on 2026-12-02 and is retrospective.
- **Task / owner:** Provider validation / Quality & Validation.
- **Commit:** Not recorded by source report.
- **Question / hypothesis:** Can available evidence prove actual provider imagery or terrain in the sandbox? Hypothesis recorded by source report: restricted sandbox egress likely explains earlier OSM connection closures; not proven as root cause.
- **Environment:** Historical report describes Vite on sandbox port 5174, Chromium 158.0.8127.0 headless with SwiftShader/WebGL2; current harness OSM + ellipsoid and no ion token. It describes the network as restricted.
- **Prior experiment reviewed:** `browser-evidence/REAL-PROVIDER-VALIDATION-AR.md`; this record indexes the report and does not repeat the experiment.

## Method

Reviewed the preserved Arabic provider report and its scope; no new provider network requests were made during this governance task.

## Expected observation

To accept a source, require provider-specific decoded/drawn imagery or actual mesh/elevation evidence, not app HTTP 200 or provider factory existence.

## Actual observation

The report explicitly says Esri, ion/World Terrain and Re:Earth were not requested in the reported run; no provider-host DNS/TLS/HTTP/CORS measurements, drawn Esri tiles, terrain mesh, or elevation samples were captured. Historical OSM had 387 `ERR_CONNECTION_CLOSED` failures and no HTTP response. Browser WebGL2/ellipsoid results are separate and do not qualify as real data.

## Evidence

[`../../../browser-evidence/REAL-PROVIDER-VALIDATION-AR.md`](../../../browser-evidence/REAL-PROVIDER-VALIDATION-AR.md), [`../../../browser-evidence/validation-results.json`](../../../browser-evidence/validation-results.json) (historical), and [`../errors/ERR-20261203-001-provider-egress.md`](../errors/ERR-20261203-001-provider-egress.md).

## Interpretation

Result: **Partial / BLOCKED**. No live provider capability can be marked Verified from this report. Failure at OSM must not be generalized to Esri, ion, or Re:Earth. Terms/pricing have not been freshly checked.

## Next discriminating experiment

From a deployment-capable browser, separately request/render Esri imagery and Re:Earth terrain; test World Terrain with a valid ion token supplied securely. Capture origin, request chain and real render/height proof, plus current terms review.
