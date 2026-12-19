import test from 'node:test';
import assert from 'node:assert/strict';
import { mapScreenDirections, projectActor, pulsePosition } from '../web/scene-rendering.mjs';

test('side-view projection maps trail progress left-to-right and lane depth vertically', () => {
  const near = projectActor({ x: 205, y: 198 });
  const gate = projectActor({ x: 205, y: 66 });
  const farLane = projectActor({ x: 170, y: 117 });
  const nearLane = projectActor({ x: 240, y: 117 });

  assert.deepEqual(near, { x: 68, y: 136 });
  assert.deepEqual(gate, { x: 336, y: 136 });
  assert.ok(farLane.y < nearLane.y);
});

test('screen directions move horizontally toward the gate and vertically across the lane', () => {
  assert.deepEqual(mapScreenDirections(new Set(['right'])), { x: 0, y: -1 });
  assert.deepEqual(mapScreenDirections(new Set(['left'])), { x: 0, y: 1 });
  assert.deepEqual(mapScreenDirections(new Set(['up'])), { x: -1, y: 0 });
  assert.deepEqual(mapScreenDirections(new Set(['down'])), { x: 1, y: 0 });
});

test('Latido wave travels on the ground from Rúmbar to the gate during its wave phase', () => {
  const rumbar = { x: 180, y: 193 };
  const start = pulsePosition('wave', 1.4, rumbar);
  const middle = pulsePosition('wave', 1.79, rumbar);
  const end = pulsePosition('wave', 2.18, rumbar);

  assert.equal(start.y, 154);
  assert.equal(start.x, projectActor(rumbar).x);
  assert.ok(start.x < middle.x && middle.x < end.x);
  assert.deepEqual(end, { x: 328, y: 154 });
  assert.equal(pulsePosition('wave', 1.24, rumbar), null);
  assert.equal(pulsePosition('charge', 1.6, rumbar), null);
  assert.equal(pulsePosition(null, 2.2, rumbar), null);
});
