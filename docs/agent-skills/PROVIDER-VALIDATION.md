# Skill: Provider validation

This procedure validates evidence only; implementation and provider selection require a separate authorized task.

## Preconditions

- Use a deployment-capable browser/origin that matches the planned app environment as closely as possible.
- Ensure credentials are injected securely at runtime (environment/secret facility). Never put tokens in repo, task text, screenshots, URLs in reports, shell history or logs. Note only credential presence/type and redacted source.
- Confirm terms, required credits and allowed use from current official provider terms before recommending production use.
- Record commit, browser/OS/GPU/WebGL and date.

## Independent checks

1. **App/network path:** distinguish application load from provider hosts. Capture DNS/TLS/HTTP/CORS only when observable; don't claim root cause from `ERR_CONNECTION_CLOSED` alone.
2. **Imagery:** select imagery source explicitly, verify correct source/layer, load tiles at named locations and zooms, verify image decode and actual globe pixels. Include screen captures and attribution. OSM street tiles are not satellite imagery.
3. **Terrain:** independently select source; record metadata/availability and actual mesh requests; sample more than one non-flat location and compare with ellipsoid and named independent reference/tolerance. Ellipsoid fallback is not terrain success.
4. **Photoreal:** treat 3D tiles as a separate opt-in source, not as satellite imagery. Record credential, coverage and visual result independently.
5. Record provider-specific successes/failures, fallback, retries, heights, citations/terms and exact unresolved issues. Failure at one source does not generalize to another.

## Report

Use `docs/operations/experiments/EXPERIMENT-TEMPLATE.md` or a language-appropriate browser-evidence report. A provider status becomes Verified only when the acceptance evidence is captured; if a required token/network is absent, use BLOCKED/Unknown or Partial.
