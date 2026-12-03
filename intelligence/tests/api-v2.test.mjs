import test from 'node:test';
import assert from 'node:assert/strict';
import { assessMcpCompatibility, buildSyncPlan, generateIntegrationStub, recommendApisFromRows } from '../src/api/v2.mjs';

test('API V2 composes the existing catalogue without building a duplicate', () => {
  const result = recommendApisFromRows([
    { id: 1, name: 'Good API', description: 'logistics fraud intelligence data', docs_url: 'https://example.test/good', auth: 'apiKey', verification_status: 'docs-checked' },
    { id: 2, name: 'Non-commercial API', description: 'logistics fraud intelligence non-commercial use only', docs_url: 'https://example.test/bad', auth: 'No', verification_status: 'docs-checked' },
  ], { query: 'logistics fraud intelligence', commercial_use: 'must allow commercial use' });
  assert.equal(result.provenance.duplicate_catalogue_built, false);
  assert.equal(result.best_matches[0].name, 'Good API');
  assert.match(result.rejected_candidates[0].rejection_reasons.join(' '), /commercial/i);
});

test('unknown pricing and privacy remain unknown', () => {
  const result = recommendApisFromRows([{ id: 1, name: 'Unknown', description: 'jobs', docs_url: 'https://example.test', verification_status: 'catalog' }], { query: 'jobs' });
  assert.equal(result.best_matches[0].metadata.pricing.value, 'unknown');
  assert.equal(result.best_matches[0].metadata.privacy.value, 'unknown');
  assert.equal(result.decision, 'local_library_or_internal_until_approved');
});

test('integration generation is offline and injectable', () => {
  const code = generateIntegrationStub({ name: 'Example', docs_url: 'https://example.test/docs' });
  assert.match(code, /inject a mock or approved fetch/);
  assert.equal(assessMcpCompatibility({ docs_url: 'https://example.test/docs' }).status, 'unknown');
  assert.throws(() => generateIntegrationStub({ docs_url: 'http://127.0.0.1/internal' }), /HTTPS|private|loopback/);
  for (const docs_url of [
    'https://169.254.169.254/latest/meta-data',
    'https://[fd00::1]/internal',
    'https://[::ffff:127.0.0.1]/internal',
    'https://user:secret@example.test/docs',
  ]) {
    assert.throws(() => generateIntegrationStub({ docs_url }), /private|link-local|loopback|credentials/);
  }
});

test('unknown commercial facts cannot become an integration approval', () => {
  const result = recommendApisFromRows([{ id: 1, name: 'Docs checked', description: 'jobs', docs_url: 'https://example.test', verification_status: 'docs-checked' }], { query: 'jobs', approve_api_integration: true }, { trustedCatalog: true });
  assert.equal(result.decision, 'local_library_or_internal_until_approved');
});

test('sync plan is incremental and preserves provenance', () => {
  const plan = buildSyncPlan({ currentSourceCommit: 'a', latestSourceCommit: 'b' });
  assert.equal(plan.mode, 'incremental');
  assert.match(plan.steps.join(' '), /preserve manually verified fields/);
});
