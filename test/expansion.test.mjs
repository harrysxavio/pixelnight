import test from 'node:test';
import assert from 'node:assert/strict';
import { createAdventure, SAVE_KEY } from '../web/adventure.mjs';

const legacy = JSON.stringify({
  version: 1, room: 'ruins', x: 92, hp: 5, party: ['rumbar', 'tizara', 'velaria'],
  flower: false, door: true, lit: true, won: true, rescued: true, secret: false,
  choice: 'untie', complete: true,
});

function fixture() {
  const storage = {
    value: legacy, writes: 0,
    getItem(key) { assert.equal(key, SAVE_KEY); return this.value; },
    setItem(key, value) { assert.equal(key, SAVE_KEY); this.value = value; this.writes++; },
  };
  const game = createAdventure(storage);
  game.act('load');
  return { game, storage };
}

const right = game => game.tick(8, 1);
const left = game => game.tick(8, -1);
const inspect = game => game.act('inspect');
function enterGrove(game) {
  game.act('continue');
  inspect(game);
  assert.equal(game.state.room,'hollow');right(game);inspect(game);
  game.act('one');assert.equal(game.state.phase,'story');game.act('two');
  assert.equal(game.state.soothed,true);right(game);inspect(game);
  assert.equal(game.state.room,'grove');
}

function win(game) {
  game.act('fight');
  assert.equal(game.state.phase, 'battle');
  for(let i=0;i<600 && game.state.phase==='battle';i++){
    game.act(game.state.recommendation);game.tick(.1);
  }
  assert.equal(game.state.enemy, 0);
  assert.equal(game.state.phase, 'explore');
  assert.equal(game.state.defeated, true);
}

function finishGrove(game) {
  right(game);
  inspect(game);
  right(game);
  assert.equal(game.state.phase, 'prepare');
  win(game);
  right(game);
  inspect(game);
  assert.equal(game.state.room, 'grove');
  assert.equal(game.state.groveDone, true);
}

function crossCauseway(game){
  assert.equal(game.state.room,'causeway');right(game);win(game);
  assert.equal(game.state.wardenWon,true);right(game);inspect(game);
}
function finishShrine(game) {
  if(game.state.room==='causeway')crossCauseway(game);
  right(game);
  inspect(game);
  right(game);
  win(game);
  right(game);
  game.act('velaria');
  inspect(game);
  assert.equal(game.state.shrineDone, false);
  assert.equal(game.state.levels.velaria, 1);
  assert.match(game.state.message, /Velaria/);
  game.act('velaria');
  inspect(game);
  assert.equal(game.state.room, 'shrine');
  assert.equal(game.state.shrineDone, true);
}

test('a completed v1 save loads read-only and unlocks the grove only after Continuar', () => {
  const { game, storage } = fixture();
  assert.equal(game.state.phase, 'complete');
  assert.equal(game.state.bond, 'Confianza');
  assert.deepEqual(game.state.levels, { rumbar: 1, tizara: 1, velaria: 1 });
  assert.deepEqual(game.state.equipped, { rumbar: 0, tizara: 0, velaria: 0 });
  assert.equal(game.state.cast, '');
  inspect(game);
  assert.equal(game.state.room, 'ruins');
  assert.equal(storage.value, legacy);
  assert.equal(storage.writes, 0);
  enterGrove(game);
  assert.equal(game.state.x, 8);
  assert.equal(game.state.quests.length, 3);
  assert.ok(game.state.quests.every(q => q.title && q.hint && !q.done));
});

test('grove challenge, frozen preparation, one unlocked move per active creature, and safe checkpoints', () => {
  const { game, storage } = fixture();
  enterGrove(game);
  const start = game.state;
  game.act('fight');
  game.act('equip:rumbar:0');
  game.act('duel');
  assert.deepEqual(game.state, start);
  game.act('rumbar');
  right(game);
  assert.equal(game.state.x, 35);
  const beforeGate = storage.writes;
  inspect(game);
  assert.equal(game.state.challenge, false);
  assert.match(game.state.message, /Rúmbar/);
  assert.equal(storage.writes, beforeGate);
  game.act('rumbar');
  inspect(game);
  assert.equal(game.state.challenge, true);
  assert.equal(game.state.levels.rumbar, 2);
  right(game);
  assert.equal(game.state.x, 65);
  assert.equal(game.state.phase, 'prepare');
  assert.ok(game.state.encounter);
  game.tick(9, 1);
  assert.equal(game.state.phase, 'prepare');
  assert.equal(game.state.warning, false);
  assert.equal(game.state.hp, 5);
  assert.equal(game.state.x, 65);
  game.act('tizara');
  const before = game.state;
  const writes = storage.writes;
  for (const id of ['attack', 'skill:rumbar', 'equip:rumbar:2', 'equip:rumbar:01', 'equip:rumbar:1\n',
    'equip:tizara:0', 'equip:toString:0']) game.act(id);
  assert.deepEqual(game.state, before);
  assert.equal(storage.writes, writes);
  game.act('equip:rumbar:1');
  assert.equal(game.state.equipped.rumbar, 1);
  assert.ok(game.state.saved);
  assert.equal(storage.writes, writes + 1);
  game.act('flee');
  assert.equal(game.state.phase, 'explore');
  assert.equal(game.state.x, 52);
  game.act('load');
  assert.equal(game.state.phase, 'explore');
  assert.equal(game.state.x, 52);
  assert.equal(game.state.challenge, true);
  assert.deepEqual(game.state.party, ['rumbar', 'velaria']);
  assert.equal(game.state.equipped.rumbar, 1);

  right(game);
  game.act('fight');
  assert.equal(game.state.phase, 'battle');
  const beforeCast = game.state;
  game.act('equip:rumbar:0');
  game.act('skill:tizara');
  assert.deepEqual(game.state, beforeCast);
  game.tick(2.35);
  assert.equal(game.state.warning, true);
  game.act('skill:rumbar');
  assert.equal(game.state.cast, 'rumbar:1');
  assert.equal(game.state.enemy, 30);
  assert.equal(game.state.warning, false);
  const cast = game.state;
  game.act('skill:velaria');
  assert.deepEqual(game.state, cast);
  game.tick(0.95);
  assert.equal(game.state.cast, '');
  game.act('save');
  game.act('load');
  assert.equal(game.state.phase, 'explore');
  assert.equal(game.state.enemy, 30);
  assert.equal(game.state.x, 52);
});

test('two main quests and a Velaria return quest unlock three moves without farming', () => {
  const { game, storage } = fixture();
  enterGrove(game);
  left(game);
  inspect(game);
  assert.equal(game.state.room,'hollow');left(game);inspect(game);
  assert.equal(game.state.room, 'ruins');
  assert.ok(game.state.x >= 90);
  inspect(game);
  right(game);inspect(game);finishGrove(game);
  assert.deepEqual(game.state.levels, { rumbar: 3, tizara: 1, velaria: 1 });
  assert.deepEqual(game.state.quests.map(q => q.done), [true, false, false, false]);
  inspect(game);crossCauseway(game);
  assert.equal(game.state.room, 'shrine');
  game.act('tizara');
  right(game);
  const beforeGate = storage.writes;
  inspect(game);
  assert.equal(game.state.x, 35);
  assert.equal(game.state.challenge, false);
  assert.match(game.state.message, /Tizara/);
  assert.equal(storage.writes, beforeGate);
  game.act('tizara');
  finishShrine(game);
  assert.deepEqual(game.state.levels, { rumbar: 3, tizara: 3, velaria: 2 });
  assert.deepEqual(game.state.quests.map(q => q.done), [true, true, false, false]);
  assert.equal(game.state.canDuel, true);
  left(game);
  inspect(game);
  left(game);inspect(game);assert.equal(game.state.room, 'grove');
  game.tick(3.8, -1);
  assert.ok(Math.abs(game.state.x - 35) <= 4);
  game.act('velaria');
  const beforeSide = storage.writes;
  inspect(game);
  assert.equal(game.state.sideDone, false);
  assert.match(game.state.message, /Velaria/);
  assert.equal(storage.writes, beforeSide);
  game.act('velaria');
  inspect(game);
  assert.equal(game.state.sideDone, true);
  assert.deepEqual(game.state.levels, { rumbar: 3, tizara: 3, velaria: 3 });
  const done = storage.writes;
  inspect(game);
  assert.equal(storage.writes, done);
  right(game);
  inspect(game);
  right(game);inspect(game);right(game);
  game.act('duel');
  assert.equal(game.state.phase, 'prepare');
  for (const id of ['rumbar', 'tizara', 'velaria']) game.act(`equip:${id}:2`);
  assert.deepEqual(game.state.equipped, { rumbar: 2, tizara: 2, velaria: 2 });
  const reloaded = createAdventure(storage);
  reloaded.act('load');
  assert.equal(reloaded.state.room, 'shrine');
  assert.equal(reloaded.state.phase, 'explore');
  assert.equal(reloaded.state.cast, '');
  assert.equal(reloaded.state.canDuel, true);
  assert.deepEqual(reloaded.state.quests.map(q => q.done), [true, true, true, false]);
  assert.deepEqual(reloaded.state.equipped, game.state.equipped);
  reloaded.act('duel');
  win(reloaded);
  assert.equal(reloaded.state.canDuel, true);
  assert.deepEqual(reloaded.state.levels, { rumbar: 3, tizara: 3, velaria: 3 });
  reloaded.act('duel');
  reloaded.act('fight');
  reloaded.act('skill:tizara');
  assert.equal(reloaded.state.cast, 'tizara:2');
  assert.equal(reloaded.state.enemy, 32);
  assert.equal(reloaded.state.cooldown, 5);
});

for (const [ally, index, damage, heal, defense] of [
  ['rumbar', 0, 1, 0, 'delay'], ['rumbar', 2, 3, 0, 'none'],
  ['tizara', 0, 2, 0, 'none'], ['tizara', 1, 1, 2, 'none'],
  ['velaria', 0, 0, 0, 'block'], ['velaria', 1, 2, 0, 'block'],
  ['velaria', 2, 0, 0, 'reflect'],
]) {
  test(`${ally}:${index} uses its equipped mechanical effect in a practice duel`, () => {
    const { game, storage } = fixture();
    enterGrove(game);
    finishGrove(game);
    inspect(game);
    finishShrine(game);
    left(game);
    inspect(game);
    left(game);inspect(game);game.tick(3.8, -1);
    inspect(game);
    right(game);
    inspect(game);
    right(game);inspect(game);right(game);
    game.act('duel');
    game.act(`equip:${ally}:${index}`);
    game.act('fight');
    game.tick(4);
    assert.equal(game.state.hp, 3);
    game.tick(3.25);
    assert.equal(game.state.warning, true);
    const writes = storage.writes;
    game.act(`skill:${ally}`);
    assert.equal(game.state.cast, `${ally}:${index}`);
    assert.equal(game.state.enemy, 36 - damage);
    assert.equal(game.state.hp, 3 + heal);
    assert.equal(game.state.cooldown, 3);
    assert.equal(storage.writes, writes);
    game.tick(1);
    if (defense === 'delay') {
      assert.equal(game.state.warning, true);
      assert.equal(game.state.hp, 3);
      game.tick(0.45);
    }
    assert.equal(game.state.warning, false);
    assert.equal(game.state.hp, defense === 'block' || defense === 'reflect' ? 3 : 1 + heal);
    assert.equal(game.state.enemy, 36 - damage - (defense === 'reflect' ? 2 : 0));
  });
}
