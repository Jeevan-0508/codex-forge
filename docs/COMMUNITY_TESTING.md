# Community testing: Cross-platform skill portability

Independent reproduction and constructive criticism are welcome. This guide verifies the local checkout, Node CLI, guarded installer, and installed `seo-audit` port. It does not by itself verify discovery in a real Codex session; record `codex_version: not-run` unless you also perform that separate check.

## Clean-room reproduction

Requirements: Node.js 20+ and Git. Run these commands from the repository root. No `npm install` is required.

### Windows PowerShell

```powershell
$ErrorActionPreference = 'Stop'
$runRoot = Join-Path ([System.IO.Path]::GetTempPath()) ("codex-forge-community-" + [guid]::NewGuid().ToString('N'))
$skillRoot = Join-Path $runRoot 'skills'
$report = Join-Path $runRoot 'seo-report.json'
$previousSkillRoot = $env:CODEX_SKILL_ROOT
New-Item -ItemType Directory -Path $runRoot -Force | Out-Null

try {
  $env:CODEX_SKILL_ROOT = $skillRoot
  git rev-parse HEAD
  node --version
  npm --version
  node packages/cli/cli.mjs port inspect seo-audit
  node packages/cli/cli.mjs port install seo-audit --dry-run
  node packages/cli/cli.mjs port install seo-audit
  node (Join-Path $skillRoot 'seo-audit/scripts/seo-audit.mjs') audit (Join-Path (Get-Location) 'demos/seo-audit/index.html') --out $report
  Get-Content -Raw $report
  node packages/cli/cli.mjs port uninstall seo-audit --approve
  if (Test-Path -LiteralPath (Join-Path $skillRoot 'seo-audit')) { throw 'uninstall left the live seo-audit directory in place' }
  Write-Output "EVIDENCE_DIRECTORY=$runRoot"
} finally {
  if ($null -eq $previousSkillRoot) {
    Remove-Item Env:CODEX_SKILL_ROOT -ErrorAction SilentlyContinue
  } else {
    $env:CODEX_SKILL_ROOT = $previousSkillRoot
  }
}
```

### macOS, Linux, and other POSIX shells

```sh
set -eu
run_root="$(mktemp -d "${TMPDIR:-/tmp}/codex-forge-community.XXXXXX")"
skill_root="$run_root/skills"
report="$run_root/seo-report.json"
if [ "${CODEX_SKILL_ROOT+x}" = x ]; then previous_skill_root="$CODEX_SKILL_ROOT"; had_skill_root=1; else had_skill_root=0; fi
restore_skill_root() {
  if [ "$had_skill_root" -eq 1 ]; then export CODEX_SKILL_ROOT="$previous_skill_root"; else unset CODEX_SKILL_ROOT; fi
}
trap restore_skill_root EXIT

export CODEX_SKILL_ROOT="$skill_root"
git rev-parse HEAD
node --version
npm --version
node packages/cli/cli.mjs port inspect seo-audit
node packages/cli/cli.mjs port install seo-audit --dry-run
node packages/cli/cli.mjs port install seo-audit
node "$skill_root/seo-audit/scripts/seo-audit.mjs" audit "$(pwd)/demos/seo-audit/index.html" --out "$report"
cat "$report"
node packages/cli/cli.mjs port uninstall seo-audit --approve
if [ -e "$skill_root/seo-audit" ]; then printf 'uninstall left the live seo-audit directory in place\n' >&2; exit 1; fi
printf 'EVIDENCE_DIRECTORY=%s\n' "$run_root"
```

The commands use a new directory under the operating system's temporary area and limit `CODEX_SKILL_ROOT` to the current shell. The `finally`/`trap` restores the caller's previous environment value. The uninstall command moves the port into a recoverable backup inside the temporary root; it does not remove that root. Copy or sanitize the JSON report and terminal output first, then remove only the printed, unique evidence directory when finished:

```powershell
Remove-Item -LiteralPath $runRoot -Recurse -Force
```

```sh
rm -rf -- "$run_root"
```

Do not substitute `~/.agents/skills`, a shared directory, or a directory containing another installation. Do not upload credentials, proprietary source, unsanitized logs, or the temporary root. If a command fails, keep the evidence directory until the failure details have been recorded, then remove it using the exact generated path.

The repository also provides `npm run onboarding:acceptance`. It performs the same local acceptance path in a unique temporary directory and prints machine-readable JSON. Its `evidence_directory` is intentionally retained for inspection; the script itself does not change global Codex configuration.

## Evidence and report fields

Submit one sanitized report per environment. Use `pass`, `fail`, or `not-run` rather than leaving a field ambiguous. Include:

| Field | Required value |
| --- | --- |
| `result` | Overall `pass` or `fail`; use `not-run` for an unperformed scope. |
| `commit_sha` | Output of `git rev-parse HEAD`. |
| `source` | Local checkout, including clone URL if known; do not claim a clean clone unless it was used. |
| `os`, `architecture`, `shell` | OS/version, CPU architecture, and shell/version. |
| `node_version`, `npm_version` | Exact command output. |
| `codex_version` | Exact Codex CLI version, or `not-run` for this local-only path. |
| `commands` | Exact commands run, including flags and working directory. |
| `skill_root` | The generated temporary path, or a redacted form that still proves it was isolated. |
| `port` | `seo-audit`. |
| `expected` / `observed` | Separate statements for inspect, dry-run, install, audit, and uninstall. |
| `dry_run_previewed` | `true` only when the JSON result reported `dryRun: true`. |
| `audit_report` | Output path, `tool`, numeric `score`, and whether the JSON parsed successfully. |
| `uninstalled` | `true` only when the installed port was absent after uninstall; include the recoverable backup result. |
| `cleanup` | Whether evidence was copied/sanitized and whether the temporary root was removed. |
| `network`, `credentials`, `package_install`, `paid_services` | `none`/`not-used` or a precise, sanitized explanation. |
| `failure_details` | Error text and relevant output for failures; never include secrets. |

For a real Codex-session compatibility result, add the fresh-session command or prompt, the exact Codex version, whether `$seo-audit` was discovered from the temporary root, and the generated artifact paths. Keep local installer results and real-session results clearly separated.

Open a focused issue at https://github.com/Jeevan-0508/codex-forge/issues/new after checking existing reports. For suspected security vulnerabilities, use the repository's private reporting channel if available; do not publish exploit details or secrets.

No stars, endorsements, or positive reviews are requested. Negative results are equally useful.
