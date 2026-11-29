# CODEX-FORGE Intelligence Expansion

Local-first, evidence-gated intelligence modules for the existing Codex ecosystem.

This workspace adds three composable capabilities—YouTube, API, and Product Intelligence—plus a shared review layer and intent router. It reuses the installed API-INTELLIGENCE SQLite catalogue rather than rebuilding it, and it keeps network calls, credentials, paid usage, external publishing, and destructive writes disabled by default.

## Quick start

```powershell
npm test
npm run verify:skills
npm run demo
```

The public module surface is `src/index.mjs`. Native skill manifests are under `skills/`. A fresh Codex session is required for host-level discovery of newly added manifests; `verify:skills` validates their contracts in the current workspace.

The eleven converted, hash-validated CODEX//FORGE ports are under `ports/`. Their manifests are intentionally `harness-verified` with `real_codex_session: pending`; install them only through the reviewed CODEX//FORGE installer after a fresh Codex-session verification.

## Scope and limitations

- YouTube source was reviewed and pinned; six dependency-free Python utilities are vendored with MIT attribution. The workflows draft only and never publish.
- API V2 composes the installed API-INTELLIGENCE skill. Unknown pricing, privacy, licensing, limits, geography, and availability remain unknown.
- Product Intelligence uses supplied evidence and ranges. It does not fabricate demand, market size, competitor revenue, or profitability.
- The requested Notion page was inaccessible beyond a JavaScript shell, so no Notion-specific product claims are included.

See [architecture](docs/intelligence-expansion/ARCHITECTURE.md), [source provenance](docs/intelligence-expansion/SOURCE-PROVENANCE.md), [overlap matrix](docs/intelligence-expansion/CAPABILITY-OVERLAP-MATRIX.md), [security assessment](docs/intelligence-expansion/SECURITY-ASSESSMENT.md), and [execution evidence](docs/intelligence-expansion/EXECUTION-EVIDENCE.md).

For host discovery and port installation, follow [migration instructions](docs/intelligence-expansion/MIGRATION.md); no global skill root is changed automatically.
