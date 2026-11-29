# CODEX-FORGE Intelligence Expansion

Local-first, evidence-gated intelligence modules for the existing Codex ecosystem. The release adds YouTube strategy, API discovery, commercial product evaluation, critical review, and a minimum-capability router without making network, credential, paid, publishing, or destructive actions implicit.

## Quick start

```powershell
npm test
npm run verify:skills
npm run verify:ports
npm run demo
```

The public module surface is [`src/index.mjs`](src/index.mjs). Native manifests live in [`skills/`](skills/). Each fresh Codex session can discover a manifest, select it from an intent, and execute the corresponding local module. The current release has independently verified all five manifests in fresh sessions; `verify:skills` remains the deterministic contract check.

## Practical usage

```js
import { executeWorkflow, routeRequirement } from './src/index.mjs';

const requirement = 'YouTube content strategy for AGENT//RECEIPT';
console.log(routeRequirement(requirement));
console.log(await executeWorkflow(requirement));
```

For a complete deterministic run, use `npm run demo`. The release kit in [`PROJECT-TAKEOFF/CODEX-FORGE-PHASE-7-RELEASE/`](PROJECT-TAKEOFF/CODEX-FORGE-PHASE-7-RELEASE/) contains three scenario transcripts, release notes, terminal evidence, and community copy.

## Architecture

1. `src/router.mjs` classifies intent and selects only the minimum relevant modules.
2. `src/core/evidence.mjs` normalizes evidence, verdicts, and suspicious embedded instructions.
3. `src/core/approval.mjs` enforces typed approval for external network, credentials, paid usage, publishing, and destructive writes.
4. `src/youtube`, `src/api`, and `src/product` execute local evidence-gated workflows.
5. [`ports/`](ports/) contains eleven converted, hash-validated CODEX//FORGE ports; their metadata remains `harness-verified` with `real_codex_session: pending` until installed and verified in a host session.

The API module composes the existing user-global API-INTELLIGENCE SQLite catalogue rather than creating a second catalogue. The current snapshot has 2,336 active records, but provider terms and live availability are not inferred from catalogue presence.

## Verified capabilities

- YouTube content strategy for AGENT//RECEIPT: selected `youtube`/`yt-plan`, generated a brief, and kept publishing approval-gated.
- Logistics fraud API discovery: selected `api`, returned conditional local candidates, and deferred integration while pricing, privacy, and commercial terms remain unknown.
- Commercial product evaluation: selected `product` plus review, returned `NEEDS EVIDENCE`, and surfaced reusable portfolio components with licensing boundaries.
- Five fresh-session native-skill checks: all manifests discovered, selected, and executed locally with no side effects.
- Eleven converted YouTube ports: manifest and integrity checks pass; isolated utility smoke tests pass.

## Limitations and safety boundaries

- “Content strategy” must include an explicit YouTube/video/channel signal for the current keyword router; otherwise it conservatively routes to review.
- YouTube workflows draft; they do not authenticate, upload, comment, or publish.
- API recommendations are candidates, not procurement approval. Live pricing, privacy, rate limits, geography, availability, and commercial-use rights remain unknown until separately verified.
- Product evaluation does not invent demand, market size, revenue, or profitability. Missing problem/customer/alternative evidence produces `NEEDS EVIDENCE`.
- The referenced Notion page returned a JavaScript shell without source content, so no claims were extracted from it. PULSE was not found in the owner account or checked-out ecosystem; no replacement repository was created.
- The canonical GitHub repository is `Jeevan-0508/codex-forge`, but commit `0a09b4a` has a separate root history from canonical `main`. The feature branch is therefore preserved locally and is not force-merged into unrelated history.

See [architecture](docs/intelligence-expansion/ARCHITECTURE.md), [source provenance](docs/intelligence-expansion/SOURCE-PROVENANCE.md), [overlap matrix](docs/intelligence-expansion/CAPABILITY-OVERLAP-MATRIX.md), [security assessment](docs/intelligence-expansion/SECURITY-ASSESSMENT.md), [execution evidence](docs/intelligence-expansion/EXECUTION-EVIDENCE.md), and [migration instructions](docs/intelligence-expansion/MIGRATION.md).
