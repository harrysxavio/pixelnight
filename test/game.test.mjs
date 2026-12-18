import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, SAVE_KEY } from '../web/game.mjs';

function storage() {
  const data = new Map();
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
}
function advance(game, seconds, direction) {
  for (let i = 0; i < Math.round(seconds * 60); i++) game.tick(1 / 60, direction);
}
const up = { x: 0, y: -1 };

function approachGate(game) {
  advance(game, 0.95, up);
  game.interact();
  assert.equal(game.state.avatar.action, 'examine');
  assert.match(game.state.message, /piedra|raíces/i);
  advance(game, 0.3, up);
  assert.equal(game.state.beat, 'listen');
}
function reachVelaria(game) {
  approachGate(game);
  advance(game, 3.2);
  advance(game, 1.7, up);
  assert.equal(game.state.room, 'glade');
  advance(game, 1.1, up);
  assert.equal(game.state.canApproach, true);
  game.interact();
  assert.equal(game.state.choosing, true);
}

test('walking and stopping drive companion movement and avatar poses', () => {
  const game = createGame(storage());
  const { avatar, rumbar } = game.state;
  const start = avatar.y;
  const companionStart = rumbar.y;
  advance(game, 0.5, up);
  assert.ok(avatar.y < start && rumbar.y < companionStart);
  assert.equal(avatar.action, 'walk');
  assert.equal(rumbar.action, 'walk');
  advance(game, 0.1);
  assert.equal(avatar.action, 'look');
  advance(game, 1);
  assert.equal(avatar.action, 'idle');
});

test('inspection does not activate the beat; proximity does, in ordered stages, and then the gate is passable', () => {
  const game = createGame(storage());
  approachGate(game);
  assert.equal(game.state.room, 'trail');
  advance(game, 0.72, up);
  assert.equal(game.state.beat, 'charge');
  advance(game, 0.65, up);
  assert.equal(game.state.beat, 'wave');
  assert.equal(game.state.doorOpen, false);
  advance(game, 0.8, up);
  assert.equal(game.state.beat, 'open');
  assert.equal(game.state.doorOpen, true);
  advance(game, 2.2, up);
  assert.equal(game.state.room, 'glade');
  assert.equal(game.state.beat, null);
});

for (const choice of ['light', 'untie', 'wait']) {
  test(`${choice}: distinct reaction, rescue, local result, and replay`, () => {
    const save = storage();
    const game = createGame(save);
    assert.equal(game.choose(choice), false);
    assert.equal(save.getItem(SAVE_KEY), null);
    reachVelaria(game);
    assert.equal(game.choose(choice), true);
    assert.equal(game.state.velaria.action, choice);
    assert.equal(save.getItem(SAVE_KEY), null);
    advance(game, 2.1);
    assert.equal(game.state.rescued, true);
    assert.equal(game.state.rumbar.action, 'celebrate');
    assert.deepEqual(JSON.parse(save.getItem(SAVE_KEY)), { choice });
    game.restart();
    assert.equal(game.state.room, 'trail');
    assert.equal(game.state.rescued, false);
    assert.equal(game.state.previous, choice);
    assert.equal(createGame(save).state.previous, choice);
  });
}

test('pause freezes movement and an active ability or reaction', () => {
  const game = createGame(storage());
  approachGate(game);
  game.togglePause();
  const before = structuredClone(game.state);
  advance(game, 5, up);
  game.interact();
  assert.deepEqual(game.state, before);
  game.togglePause();
  advance(game, 1);
  assert.equal(game.state.beat, 'charge');
});

test('unavailable local storage does not block the rescue or scene replay', () => {
  const unavailable = { getItem() { throw new Error(); }, setItem() { throw new Error(); } };
  const game = createGame(unavailable);
  reachVelaria(game);
  game.choose('light');
  advance(game, 2.1);
  assert.equal(game.state.rescued, true);
  assert.equal(game.state.saved, false);
  game.restart();
  assert.equal(game.state.previous, 'light');
});
