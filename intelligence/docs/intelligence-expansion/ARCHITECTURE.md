# Intelligence expansion architecture

Status: implemented local-first foundation, version `0.1.0`.

```text
User requirement
      |
      v
Intent router -----> existing capability discovery
   |       |                 |
   |       +--> API V2 ------+--> shared evidence review
   +----------> YouTube -----+             |
   +----------> Product -----+             v
                                  implementation plan
                                         |
                                         v
                                  human approval gate
```

The router selects the minimum relevant modules. A YouTube script request does not invoke API or product research. A creator-product request can select product, API, and YouTube when the requirement contains all three concerns.

## Boundaries

- YouTube uses the reviewed upstream prompt skills and six vendored standard-library Python utilities. It drafts; it does not upload, comment, authenticate, or publish.
- API V2 is an adapter over the existing user-global API-INTELLIGENCE skill and its SQLite snapshot. It does not create a second catalogue or execute provider data calls.
- Product Intelligence evaluates supplied evidence and scenario ranges. It does not fabricate market size, demand, revenue, or profitability.
- Intelligence Review carries verdicts, evidence, confidence, limitations, and next actions.
- All network, credential, paid, publishing, and destructive actions are disabled by default.

## Contracts

The public entry point is `src/index.mjs`. The individual module contracts are intentionally plain JSON so they can be called from Codex skills, tests, or future AGENT//FACTORY adapters without adding a service dependency.

`src/api/v2.mjs` accepts injected rows/providers in tests and dynamically composes the installed API skill when available. The generated integration code is an offline, injectable stub, not an authorization to call the provider.

## Reuse decisions

AGENT//FACTORY remains the orchestration/runtime source of truth. CODEX//FORGE remains the source of skill-porting patterns. RISK//SWARM, POLICY//AUDIT, and AGENT//RECEIPT are represented as integration boundaries and evidence-shape references rather than copied source. Job Apply Engine remains a case study only because its public repository reports `NOASSERTION` licensing.
