import assert from 'node:assert/strict';
import test from 'node:test';
import { MotionGestureFilter } from '../motion-gesture-filter.ts';

const upright = Math.PI / 2;
const config = { smoothingAlpha: 1, confirmationSamples: 3, raiseThreshold: 3, uprightToleranceDegrees: 35 };

test('requires consecutive qualified samples', () => {
  const filter = new MotionGestureFilter(config);
  assert.equal(filter.push({ orientationBetaRadians: upright, verticalAcceleration: 4 }), false);
  assert.equal(filter.push({ orientationBetaRadians: upright, verticalAcceleration: 1 }), false);
  assert.equal(filter.push({ orientationBetaRadians: upright, verticalAcceleration: 4 }), false);
  assert.equal(filter.push({ orientationBetaRadians: upright, verticalAcceleration: 4 }), false);
  assert.equal(filter.push({ orientationBetaRadians: upright, verticalAcceleration: 4 }), true);
});

test('rejects non-upright motion and latches one gesture per prompt', () => {
  const filter = new MotionGestureFilter(config);
  assert.equal(filter.push({ orientationBetaRadians: 0, verticalAcceleration: 10 }), false);
  filter.push({ orientationBetaRadians: upright, verticalAcceleration: 4 });
  filter.push({ orientationBetaRadians: upright, verticalAcceleration: 4 });
  assert.equal(filter.push({ orientationBetaRadians: upright, verticalAcceleration: 4 }), true);
  assert.equal(filter.push({ orientationBetaRadians: upright, verticalAcceleration: 4 }), false);
  filter.resetForNextPrompt();
  assert.equal(filter.push({ orientationBetaRadians: upright, verticalAcceleration: 4 }), false);
});
