# Skill: Test and capture evidence

1. Read task acceptance and choose the lowest sufficient tests plus all higher-level tests required by behavior (see `docs/quality/QUALITY-GATES.md`).
2. Inspect available scripts and current Node/runtime version; do not invent package scripts or upgrade dependencies as a side effect.
3. Run focused checks first, then required project tests/build after final integration. Capture the actual command, exit status, counts and relevant logs. Keep secrets out of output.
4. For browser-facing behavior, run the app in a real browser if available. Capture commit, browser, origin, viewport, console/page/renderer/network errors and visible result. Page load alone is not a feature pass.
5. For providers, capture the exact provider/type independently; distinguish imagery pixels from metadata, terrain mesh from elevation, and ellipsoid from terrain. Do not infer one source from another.
6. Store concise, dated artifacts under `browser-evidence/` for browser runs and append experiment/session/error records under `docs/operations/`. Do not overwrite old evidence; link a new result and mark superseded status.
7. For an unavailable environment, record the blocking requirement and what was not tested. Do not describe an attempted-but-unreachable provider as broken unless failure was reproduced and root cause known.
8. Review the final diff/status for unrelated production changes, secrets, generated files and missing handoff updates.
