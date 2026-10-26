import assert from 'node:assert/strict';
import test from 'node:test';
import { compressionPlan, minimumFreeDiskBytes } from './videoCompressionPlan';

const MiB = 1024 * 1024;

test('744MB input starts at 1080p or below with capped bitrate', () => {
  const plan = compressionPlan(744 * MiB, 300, 250 * MiB);
  assert.equal(plan.length, 3);
  assert.ok(plan[0]!.maxSize <= 1080);
  assert.ok(plan[0]!.bitrate <= 2_500_000);
  assert.ok(plan[1]!.maxSize < plan[0]!.maxSize);
  assert.ok(plan[2]!.bitrate < plan[1]!.bitrate);
});

test('1.2GB source caps initial resolution further', () => {
  assert.ok(compressionPlan(1200 * MiB, 480, 500 * MiB)[0]!.maxSize <= 720);
});

test('small videos preserve higher target resolution when appropriate', () => {
  assert.equal(compressionPlan(20 * MiB, 30, 25 * MiB)[0]!.maxSize, 2160);
});

test('video size budgets are finite for unknown duration and disk planning', () => {
  assert.ok(Number.isFinite(compressionPlan(744 * MiB, 0, 25 * MiB)[0]!.bitrate));
  assert.ok(minimumFreeDiskBytes(744 * MiB, 250 * MiB) >= 300 * MiB);
});
