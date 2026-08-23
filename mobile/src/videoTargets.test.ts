import assert from 'node:assert/strict';
import test from 'node:test';

import { suggestedVideoTargetKB, targetLabel, VIDEO_TARGETS } from './videoTargets';

test('video targets cover 1MB through 1GB', () => {
  assert.equal(VIDEO_TARGETS[0], 1000);
  assert.equal(VIDEO_TARGETS.at(-1), 1_000_000);
});

test('labels use MB and GB units correctly', () => {
  assert.equal(targetLabel(1000), '1MB以下');
  assert.equal(targetLabel(250_000), '250MB以下');
  assert.equal(targetLabel(1_000_000), '1GB以下');
});

test('unknown source size defaults to 100MB', () => {
  assert.equal(suggestedVideoTargetKB(0), 100_000);
});

test('source-aware suggestion chooses a practical target near half the source size', () => {
  assert.equal(suggestedVideoTargetKB(20 * 1024 * 1024), 10_000);
  assert.equal(suggestedVideoTargetKB(220 * 1024 * 1024), 100_000);
  assert.equal(suggestedVideoTargetKB(1200 * 1024 * 1024), 500_000);
});
