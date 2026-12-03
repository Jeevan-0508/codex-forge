# Migration and installation

This workspace does not modify the global Codex skill root automatically.

1. Start a fresh Codex session and run the local manifest/utility checks:

   ```powershell
   npm test
   npm run verify:skills
   npm run verify:ports
   ```

2. Use the reviewed CODEX//FORGE installer against a selected port directory in dry-run mode. The current ports are intentionally `harness-verified` with `real_codex_session: pending`, so normal installation must remain blocked until the fresh-session check is complete.

3. After real Codex verification, promote only the verified port's `verification_status` to `runtime-verified`, update its manifest hash metadata, and install through CODEX//FORGE with an isolated `CODEX_SKILL_ROOT` first. Keep overwrite approval explicit.

The API module needs the existing user-global API-INTELLIGENCE skill at its approved path (`~/.agents/skills/api-intelligence/scripts/api-intelligence.mjs`). If it is unavailable, API recommendations fail closed rather than creating a replacement catalogue.
