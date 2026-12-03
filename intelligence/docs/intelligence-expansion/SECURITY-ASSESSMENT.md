# Security and supply-chain assessment

## Controls implemented

- External documents and source-derived text are flagged as untrusted data when they match common prompt-injection patterns.
- Suspicious routed requirements are blocked before handlers run; handler-declared side effects require typed, action-specific approvals in `src/core/approval.mjs`.
- Network, credentials, paid usage, publishing, and destructive writes are disabled by default.
- YouTube execution is limited to a local whitelist of vendored Python utilities. The utilities use Python standard-library modules and do not contain network, subprocess, OAuth, upload, or credential code in the reviewed revision. The interpreter must be a bare allowlisted Python command resolved from PATH; workspace-local executable lookalikes and arbitrary interpreter paths are rejected.
- Vendored utility scripts are hash-checked against `vendor/youtube-agent-skill/INTEGRITY.json`, with workspace/vendor input confinement, a 10 MB input limit, and a 15-second subprocess timeout.
- API recommendations keep unknown pricing, privacy, licensing, rate limits, geography, and availability unknown. Documentation presence is not operational proof.
- Generated API code requires an injected `fetch` implementation, HTTPS public destination, fixed GET behavior, redirect rejection, timeout, private/link-local/loopback/IPv4-mapped destination blocking, and no embedded URL credentials; it is not a provider authorization.
- Product outputs use `NEEDS EVIDENCE` rather than fabricated demand, market size, revenue, or profitability.
- Source provenance records revision, license, access status, and limitations.

## Remaining risks

1. Live source ingestion, arbitrary URLs, redirects, HTML/PDF parsing, and provider calls are not implemented. They require an allowlist, bounded size/timeouts, redirect policy, content-type validation, private-network blocking, and sandboxing before activation.
2. Personal data, credentials, and API keys are not sent by this workspace. Any future provider path needs redaction, retention/deletion rules, and approval.
3. Licensing and terms are not inferred from catalog entries. Every provider needs official commercial-use, storage, display, rate-limit, and privacy review.
4. New Codex skills require a fresh host discovery cycle. The current `verify:skills` check validates manifests and fixtures, not host-level dynamic loading.
5. The vendored YouTube source is pinned by the audit record, but future upstream updates must be reviewed and repinned; do not auto-update from `main`.
6. The API adapter still trusts the installed API-INTELLIGENCE module as the catalogue authority; live provider execution remains out of scope until a separate network policy is approved.

## Approval gates

No external publishing, automatic applications, paid API usage, secret handling, or destructive repository operation is enabled. Enable any of these only after a separate user-approved change with evidence and tests.
