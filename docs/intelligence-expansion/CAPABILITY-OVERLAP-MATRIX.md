# Capability overlap matrix

| Capability / artifact | Evidence | Operational status | Reuse decision |
|---|---|---|---|
| AGENT//FACTORY | Local snapshot with package scripts, runtime, dashboard, catalog and tests; upstream repository is Apache-2.0. | Runnable in the snapshot; baseline checks must be run separately. | Keep as core orchestration/runtime; do not duplicate its role catalog. |
| CODEX//FORGE | Public repository metadata and launch assets; no local checkout in the supplied bundle. | Source-verified, not locally runnable here. | Use its skill-porting/hash-validation boundary as a pattern, not copied implementation. |
| API-INTELLIGENCE | User-global skill and SQLite snapshot, health reports 2,336 records. | Operational locally; existing tests are available. | Compose it through API V2; do not rebuild SQLite/FTS. |
| PULSE | No local artifact and no `PULSE`/`pulse` GitHub repository in the account inventory. | Absent / blocked for integration. | Do not invent or integrate. |
| RISK//SWARM | Public repository metadata plus supplied portfolio evidence; no local checkout in bundle. | Source-verified, integration not rerun here. | Reuse review concepts through evidence contracts only. |
| AGENT//RECEIPT | Public repository metadata plus supplied launch evidence; no local checkout in bundle. | Source-verified, integration not rerun here. | Reuse authorization/provenance receipt shape only. |
| POLICY//AUDIT | Public repository metadata plus supplied portfolio evidence; no local checkout in bundle. | Source-verified, integration not rerun here. | Reuse regulation-control-evidence-gap concepts only. |
| Job Apply Engine | Public repository metadata; license is `NOASSERTION`. | Not locally available; licensing unresolved. | Case-study only until owner confirms license and reuse rights. |
| YouTube Agent Skill | Detached clone inspected at pinned commit; no tests/CI/package manifest. | Six utilities smoke-tested; prompt workflows converted to native manifests. | Vendor reviewed utilities and preserve source license; retain approval gate. |

The matrix distinguishes source presence from runtime proof. A README or repository description is never treated as proof of operational behavior.
