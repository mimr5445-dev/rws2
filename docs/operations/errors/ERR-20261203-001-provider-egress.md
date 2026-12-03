# Error record — ERR-20261203-001

- **First observed (UTC):** Not stated in the source report; see linked historical evidence.
- **Last reproduced (UTC):** Not reproduced during governance task.
- **Status:** OPEN / environment-blocked; cause not fully diagnosed.
- **Task / commit:** Provider-validation work preceding `RW-20261203-001`; source report does not identify a single reproducible commit.
- **Severity / affected module:** P0 validation blocker; browser/provider validation environment.

## Expected / actual

Expected: browser-origin requests to external map providers produce inspectable network responses for the provider-validation task. Actual: historical OSM browser requests recorded `net::ERR_CONNECTION_CLOSED` (387 requests); no HTTP response or DNS/TLS diagnostic was retained. Esri, ion and Re:Earth were not requested in that run.

## Reproduction and environment

The source report describes a restricted sandbox, Vite app, Chromium headless evidence and no valid ion token. This record does not claim a new reproduction. See [`../../../browser-evidence/REAL-PROVIDER-VALIDATION-AR.md`](../../../browser-evidence/REAL-PROVIDER-VALIDATION-AR.md) and [`../experiments/EXP-20261203-002-provider-validation.md`](../experiments/EXP-20261203-002-provider-validation.md).

## Evidence

Historical browser evidence and report only. No packet trace, DNS result, TLS result, HTTP response, or provider-host test from this governance session.

## Scope / impact

Prevents acceptance of real imagery/terrain in the current validation environment. Does not prove that OSM's service or any other provider is broken.

## Root cause

Unknown. Restricted sandbox egress is the report's likely explanation, but the exact close point is not established.

## Mitigation / verification

Use a deployment-capable browser/network and capture per-host DNS/TLS/HTTP/CORS where available. Test providers independently. World Terrain also requires a securely supplied valid ion token.

## Owner / next action

`RW-NEXT-001`, Quality & Validation with provider-module reviewer.
