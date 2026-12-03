import test from 'node:test';
import assert from 'node:assert/strict';
import { YOUTUBE_CAPABILITIES, createCreatorProfile, learnWithJeevanProfile, publishingDecision, runLocalUtility } from '../src/youtube/index.mjs';

test('upstream YouTube capability inventory is eleven skills and never publishes', () => {
  assert.equal(YOUTUBE_CAPABILITIES.length, 11);
  assert.equal(YOUTUBE_CAPABILITIES.every((item) => item.publishes === false), true);
});

test('Learn With Jeevan profile is a template without invented analytics', () => {
  const profile = learnWithJeevanProfile();
  assert.equal(profile.analytics.status, 'not_provided');
  assert.equal(profile.transcripts.status, 'not_provided');
  assert.equal(profile.invented_personal_data, false);
});

test('creator profiles retain user-provided topics only', () => {
  const profile = createCreatorProfile({ name: 'Test', topics: ['AI', 'AI'] });
  assert.deepEqual(profile.topics, ['AI']);
});

test('publishing remains approval-gated', () => {
  assert.equal(publishingDecision().allowed, false);
  assert.equal(publishingDecision({ approved: true }).allowed, true);
});

test('local utilities reject interpreter paths instead of trusting their basename', async () => {
  await assert.rejects(
    () => runLocalUtility('title', [], { python: './python' }),
    /bare allowlisted Python command/,
  );
  await assert.rejects(
    () => runLocalUtility('title', [], { python: 'C:\\workspace\\python.exe' }),
    /bare allowlisted Python command/,
  );
});
