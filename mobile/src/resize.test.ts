import assert from 'node:assert/strict';
import test from 'node:test';

import {
  dimensionsForCustom,
  dimensionsForPreset,
  fitLongestEdge,
  fitWithin,
  isValidCustomSize,
  shrinkSize
} from './resize';

test('fitWithin preserves ratio and does not upscale', () => {
  assert.deepEqual(fitWithin({ width: 1800, height: 1200 }, { width: 1200, height: 1200 }), {
    width: 1200,
    height: 800
  });
  assert.deepEqual(fitWithin({ width: 400, height: 300 }, { width: 1200, height: 1200 }), {
    width: 400,
    height: 300
  });
});

test('fitLongestEdge handles portrait and landscape', () => {
  assert.deepEqual(fitLongestEdge({ width: 3000, height: 2000 }, 1500), {
    width: 1500,
    height: 1000
  });
  assert.deepEqual(fitLongestEdge({ width: 1000, height: 2000 }, 1000), {
    width: 500,
    height: 1000
  });
});

test('preset and custom dimensions preserve aspect ratio', () => {
  assert.deepEqual(
    dimensionsForPreset(
      { width: 1800, height: 1200 },
      { id: 'market', label: 'market', detail: '', width: 1200, height: 1200 }
    ),
    { width: 1200, height: 800 }
  );
  assert.deepEqual(dimensionsForCustom({ width: 1800, height: 1200 }, 900, 900, true), {
    width: 900,
    height: 600
  });
  assert.deepEqual(dimensionsForCustom({ width: 1800, height: 1200 }, 900, 900, false), {
    width: 900,
    height: 900
  });
});

test('custom size validation enforces documented limits', () => {
  assert.equal(isValidCustomSize(32, 8000), true);
  assert.equal(isValidCustomSize(31, 100), false);
  assert.equal(isValidCustomSize(100, 8001), false);
  assert.equal(isValidCustomSize(100.5, 100), false);
});

test('shrinkSize never drops below 32 pixels', () => {
  assert.deepEqual(shrinkSize({ width: 40, height: 35 }, 0.5), { width: 32, height: 32 });
});
