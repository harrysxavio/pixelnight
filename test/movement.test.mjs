import test from 'node:test';
import assert from 'node:assert/strict';
import { createMovementSmoother } from '../web/movement.mjs';

function travelAtRate(hz) {
  const motion = createMovementSmoother();
  const dt = 1 / hz;
  let distance = 0;
  for (let i = 0; i < hz / 2; i++) distance += motion.step(1, dt) * 15 * dt;
  let releaseDistance = 0;
  for (let i = 0; i < hz / 2; i++) releaseDistance += motion.step(0, dt) * 15 * dt;
  return { distance, releaseDistance, stopped: motion.value };
}

test('movement ramps at the same rate across 30, 60, and 120 Hz updates', () => {
  const samples = [30, 60, 120].map(travelAtRate);
  for (const sample of samples) {
    assert.ok(sample.distance > 0 && sample.distance < 15 * 0.5);
    assert.ok(sample.releaseDistance > 0);
    assert.equal(sample.stopped, 0);
  }
  for (const sample of samples.slice(1)) {
    assert.ok(Math.abs(sample.distance - samples[0].distance) < 0.01);
    assert.ok(Math.abs(sample.releaseDistance - samples[0].releaseDistance) < 0.01);
  }
});

test('reversing direction slows through zero instead of changing velocity instantly', () => {
  const motion = createMovementSmoother();
  for (let i = 0; i < 10; i++) motion.step(1, 1 / 60);
  const before = motion.value;
  const reversing = motion.step(-1, 1 / 60);
  assert.ok(reversing < before && reversing > 0);
  let crossedZero = false;
  for (let i = 0; i < 30; i++) {
    const value = motion.step(-1, 1 / 60);
    if (value <= 0) crossedZero = true;
  }
  assert.ok(crossedZero);
  assert.equal(motion.value, -1);
});

test('movement input is clamped and invalid values settle safely', () => {
  const motion = createMovementSmoother();
  assert.ok(Math.abs(motion.step(5, 0.1) - 0.3) < 1e-9);
  assert.ok(Math.abs(motion.value - 0.6) < 1e-9);
  assert.ok(Math.abs(motion.step(Number.NaN, 0.1) - 0.3) < 1e-9);
  assert.equal(motion.value, 0);
  assert.ok(Math.abs(motion.step(-5, 0.1) + 0.3) < 1e-9);
  assert.ok(Math.abs(motion.value + 0.6) < 1e-9);
  motion.reset();
  assert.equal(motion.value, 0);
});
