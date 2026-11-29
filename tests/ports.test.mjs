import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORTS = path.join(ROOT, 'ports');
const TEXT_EXTENSIONS = new Set(['.md', '.txt', '.json', '.mjs', '.js', '.ts', '.yaml', '.yml', '.toml', '.py', '.sh']);

function hash(file) {
  let bytes = fs.readFileSync(file);
  if (TEXT_EXTENSIONS.has(path.extname(file).toLowerCase())) bytes = Buffer.from(bytes.toString('utf8').replace(/\r\n/g, '\n'));
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

test('all converted YouTube ports satisfy the local Codex Forge manifest contract', () => {
  const index = JSON.parse(fs.readFileSync(path.join(PORTS, 'index.json'), 'utf8'));
  const dirs = fs.readdirSync(PORTS, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  assert.equal(index.length, 11);
  assert.deepEqual(index.map((entry) => entry.id).sort(), dirs);
  for (const id of dirs) {
    const root = path.join(PORTS, id);
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'PORT.json'), 'utf8'));
    assert.equal(manifest.install_contract, 'codex-forge-v1');
    assert.equal(manifest.verification_status, 'harness-verified');
    assert.equal(manifest.verification.real_codex_session, 'pending');
    assert.equal(manifest.source.attribution, 'Jake Schincariol');
    assert.equal(manifest.files['PORT.json'], undefined);
    for (const [relative, expected] of Object.entries(manifest.files)) assert.equal(hash(path.join(root, relative)), expected, `${id}/${relative}`);
  }
});

test('converted ports keep their local Python dependencies self-contained', () => {
  const python = process.env.PYTHON || 'python';
  const sampleRoot = path.join(ROOT, 'tests', 'fixtures');
  const cases = [
    ['jeffallan-yt-chapters', 'chapters.py', ['sample.srt', '--json'], /"valid"/],
    ['jeffallan-yt-retention', 'retention.py', ['retention.csv', '--json'], /"points"/],
    ['jeffallan-yt-viral', 'swipe.py', ['videos.json', '--json'], /"outliers"/],
  ];
  for (const [id, script, args, expected] of cases) {
    const port = path.join(PORTS, id);
    const output = execFileSync(python, [path.join(port, script), ...args.map((arg) => arg.includes('.') ? path.join(sampleRoot, arg) : arg)], { cwd: port, encoding: 'utf8', timeout: 15000, env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
    assert.match(output, expected, id);
  }
});
