# Execution evidence

## New module checks

- `npm test`: 19 passed, 0 failed.
- `npm run verify:skills`: 5 manifests validated; all required sections present. This is workspace manifest validation and explicitly reports that a new Codex session is required for host discovery.
- Vendored YouTube utilities: 6 Python files compiled in-memory; `hookscore.py` and `title.py` smoke-tested with JSON output.
- CODEX//FORGE conversion: 11 upstream skill directories converted with the reviewed converter; all 11 `PORT.json` manifests and file hashes validated with `allowHarness`; none are marked as real-session verified.
- CODEX//FORGE installer: one `jeffallan-yt-script` port passed the reviewed installer in dry-run mode against an isolated temporary skill root; no user skill root was modified.
- Converted port smoke checks: chapters, retention, and viral utilities executed from their isolated port directories with local dependencies bundled; no cross-port import remained.
- CODEX//FORGE baseline: upstream `npm test` passed 23 with 1 environment-skipped symlink test; `npm run check`, `npm run security`, and `npm run licenses` passed. The license audit still reports its two pre-existing unresolved catalog entries (`NOASSERTION`) as restricted.
- API catalog health: 2,336 active records, 17 docs-checked, no live-checked records, last refresh 2026-11-11. No provider data endpoint was called.

## Fresh Codex-session verification

Five independent fresh Codex sessions discovered, selected, and executed the five native manifests:

- `youtube-intelligence` selected `youtube` / `yt-plan` for AGENT//RECEIPT strategy; `PASS WITH CONDITIONS`.
- `api-intelligence-v2` selected `api` for logistics fraud discovery; 20 local candidates, 19 conditional and 1 rejected.
- `product-intelligence` selected `product`; six reusable portfolio components returned and verdict `NEEDS EVIDENCE`.
- `intelligence-router` routed YouTube, API, and product/review intents with `side_effects: []`.
- `intelligence-review` ran the release evidence/security review; 17 focused checks passed.

All five sessions reported no network, credentials, paid usage, publishing, destructive writes, or workspace edits. The router intentionally requires an explicit YouTube/video/channel signal; a generic “content strategy” phrase conservatively routes to review.

## Mandatory scenario coverage

The deterministic fixtures in `fixtures/scenarios.json` cover the requested scenarios. The tests directly exercise API recommendation/rejection, YouTube brief/profile/publishing gates, product evidence gaps, cross-module routing, malicious instruction detection, and default side-effect denial. The scenarios are mocked or source-audit cases, not claims of live provider success.

## Explicitly not verified here

- Live API availability, current pricing, terms, rate limits, privacy, or commercial-use permissions.
- Any YouTube account/channel analytics, upload, comment, or authentication action.
- Notion’s twelve-product source content, because the public page returned only a JavaScript shell through the approved extraction path.
- A full baseline run of AGENT//FACTORY from the bundle; its dependencies and E2E environment are separate from this new root project and must be run from `PROJECT-TAKEOFF/disposable-agent-factory-20261124`.
