import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skillNames = ['youtube-intelligence', 'api-intelligence-v2', 'product-intelligence', 'intelligence-router', 'intelligence-review'];
const required = ['name:', 'description:', 'Invocation criteria', 'Non-invocation criteria', 'Security boundaries', 'Failure handling', 'Evaluation fixtures', 'Version information', 'Source attribution'];
const results = skillNames.map((name) => {
  const file = path.join(root, 'skills', name, 'SKILL.md');
  const text = fs.readFileSync(file, 'utf8');
  const missing = required.filter((marker) => !text.includes(marker));
  return { name, file: path.relative(root, file), discovered: missing.length === 0, missing };
});
const ok = results.every((result) => result.discovered);
console.log(JSON.stringify({ workspace: root, discovery_mode: 'manifest_validation', requires_new_codex_session: true, results }, null, 2));
if (!ok) process.exitCode = 1;
