import test from 'node:test';
import assert from 'node:assert/strict';
import { createAdventure, SAVE_KEY } from '../web/adventure.mjs';
import { SAVE_KEY as OLD_KEY } from '../web/game.mjs';

function localSave() {
  const data = new Map([[OLD_KEY, JSON.stringify({ choice: 'untie' })]]);
  const writes = [];
  return {
    getItem: key => data.get(key) ?? null,
    setItem(key, value) { writes.push(key); data.set(key, value); },
    removeItem(key) { writes.push(key); data.delete(key); },
    writes,
  };
}

function approach(game, x) {
  const direction = Math.sign(x - game.state.x);
  for (let count = 0; (x - game.state.x) * direction > 0 && count < 1500; count++) {
    game.tick(1 / 100, direction);
  }
  assert.ok(Math.abs(game.state.x - x) <= 0.25, `Could not reach ${x}; stopped at ${game.state.x}`);
}

function waitFor(game, predicate, seconds = 6) {
  for (let i = 0; !predicate(game.state) && i < seconds * 100; i++) game.tick(1 / 100);
  assert.ok(predicate(game.state), `Unexpected state: ${JSON.stringify(game.state)}`);
}

function enterRuins(game) {
  approach(game, 65);
  waitFor(game, s => s.door && !s.fx);
  approach(game, 92);
  game.act('inspect');
  assert.equal(game.state.room,'ford');
  approach(game,45);game.act('inspect');game.act('offer');
  approach(game,92);game.act('inspect');
  assert.equal(game.state.room, 'ruins');
}

function startFight(game) {
  approach(game, 65);
  assert.equal(game.state.phase, 'prepare');
  game.act('fight');
  waitFor(game, s => s.phase === 'battle');
}

function enterBattle(game) {
  enterRuins(game);
  approach(game, 35);
  game.act('tilt');
  waitFor(game, s => !s.fx);
  startFight(game);
}

function win(game) {
  for(let i=0;i<600 && game.state.phase==='battle';i++){
    game.act(game.state.recommendation);game.tick(.1);
  }
  assert.equal(game.state.phase, 'explore');
  assert.equal(game.state.enemy, 0);
  assert.equal(game.state.won, true);
}

function reachChoice(game) {
  enterBattle(game);
  win(game);
  approach(game, 92);
  game.act('inspect');
  assert.equal(game.state.phase, 'choice');
  assert.equal(game.state.message, 'Velaria: ¿Me ayudás a salir sin romper las lianas?');
}

test('trail movement, flower inspection and automatic gated Latido stages', () => {
  const game = createAdventure();
  assert.equal(game.state.x, 20);
  assert.equal(game.state.time, 0);
  assert.deepEqual(game.state.party, ['rumbar', 'tizara']);
  game.tick(NaN, 1);
  game.tick(-1, 1);
  assert.equal(game.state.time, 0);
  assert.equal(game.state.x, 20);
  game.tick(3, -1);
  assert.equal(game.state.x, 0);
  approach(game, 38);
  assert.equal(game.state.action, 'Inspeccionar flor');
  game.act('inspect');
  assert.equal(game.state.flower, true);
  assert.equal(game.state.fx, 'inspect');
  assert.equal(game.state.secret, false);
  game.act('rumbar');
  game.tick(5, 1);
  assert.equal(game.state.x, 65);
  assert.equal(game.state.door, false);
  assert.equal(game.state.fx, '');
  game.act('inspect');
  assert.equal(game.state.message, 'Las raíces vibran. Rúmbar podría escuchar.');
  game.act('rumbar');
  waitFor(game, s => s.fx === 'listen');
  game.act('rumbar');
  game.tick(3, 1);
  assert.equal(game.state.door, false);
  assert.equal(game.state.fx, '');
  game.act('rumbar');
  waitFor(game, s => s.fx === 'listen');
  game.tick(0.25, 1);
  assert.equal(game.state.x, 65);
  assert.ok(game.state.progress > 0 && game.state.progress < 1);
  for (const fx of ['charge', 'wave', 'open', '']) {
    waitFor(game, s => s.fx === fx);
    assert.equal(game.state.door, fx === 'open' || fx === '');
  }
  approach(game, 92);
  assert.equal(game.state.action, 'Cruzar el vado');
  game.act('inspect');
  assert.equal(game.state.room, 'ford');
  game.act('inspect');
  assert.equal(game.state.room, 'trail');
  assert.equal(game.state.door, true);
});

test('the brazier cannot be bypassed and Tizara can rejoin to light it', () => {
  const game = createAdventure();
  enterRuins(game);
  const before = game.state;
  game.act('tilt');
  game.act('velaria');
  assert.deepEqual(game.state, before);
  game.act('tizara');
  game.tick(5, 1);
  assert.equal(game.state.x, 35);
  assert.equal(game.state.action, 'Activar brasero');
  game.act('tilt');
  assert.equal(game.state.message, 'El brasero está frío. Tizara puede encenderlo.');
  assert.equal(game.state.lit, false);
  game.act('tizara');
  game.act('tilt');
  assert.equal(game.state.fx, 'fire');
  assert.equal(game.state.lit, true);
  waitFor(game, s => !s.fx);
  assert.match(game.state.message, /Tizara/);
  startFight(game);
});

test('battle action, telegraph, guard, dodge, cooldown, fleeing and defeat allow retries', () => {
  const game = createAdventure();
  enterBattle(game);
  assert.equal(game.state.enemy, 28);
  assert.equal(game.state.warning, false);
  assert.match(game.state.message, /Lobo de sombra/);
  game.act('attack');
  assert.equal(game.state.enemy, 27);
  assert.equal(game.state.fx, 'attack');
  game.act('attack');
  assert.equal(game.state.enemy, 27);
  game.act('skill');
  assert.equal(game.state.enemy, 24);
  assert.equal(game.state.fx, 'fire');
  assert.ok(game.state.cooldown > 0);
  game.act('skill');
  assert.equal(game.state.enemy, 24);
  waitFor(game, s => s.warning);
  game.act('guard');
  assert.equal(game.state.fx, 'guard');
  waitFor(game, s => !s.warning);
  assert.equal(game.state.hp, 4);
  assert.match(game.state.message, /guardia/);
  waitFor(game, s => s.warning);
  assert.equal(game.state.cooldown, 0);
  game.act('dodge');
  assert.equal(game.state.fx, 'dodge');
  waitFor(game, s => !s.warning);
  assert.equal(game.state.hp, 4);
  assert.equal(game.state.fx, 'dodge');
  game.act('flee');
  assert.equal(game.state.phase, 'explore');
  assert.ok(game.state.x < 65 && game.state.x > 35);
  assert.equal(game.state.lit, true);
  assert.equal(game.state.hp, 5);
  startFight(game);
  assert.equal(game.state.enemy, 28);
  waitFor(game, s => s.hp === 3);
  assert.equal(game.state.fx, 'hurt');
  waitFor(game, s => s.phase === 'explore', 10);
  assert.equal(game.state.hp, 5);
  assert.equal(game.state.won, false);
  assert.match(game.state.message, /retirás/);
  startFight(game);
  game.act('tizara');
  game.act('skill');
  assert.equal(game.state.fx, 'wave');
  assert.ok(game.state.enemy < 28);
  win(game);
});

for (const [action, bond, fx, reaction, clue] of [
  ['light', 'Curiosidad', 'fire', 'Velaria prende su propia luz y se acerca.', 'luz'],
  ['untie', 'Confianza', 'win', 'Velaria abre las alas. «¡Una liana menos!»', 'liana'],
  ['wait', 'Calma', 'inspect', 'Velaria respira hondo y sale a su ritmo.', 'silencio'],
]) {
  test(`${action}: distinct rescue, saved bond and gated flower revisit`, () => {
    const store = localSave();
    const game = createAdventure(store);
    const before = game.state;
    game.act(action);
    game.act('toString');
    assert.deepEqual(game.state, before);
    assert.deepEqual(store.writes, []);
    reachChoice(game);
    game.act(action);
    assert.equal(game.state.phase, 'complete');
    assert.equal(game.state.bond, bond);
    assert.equal(game.state.fx, fx);
    assert.equal(game.state.message, reaction);
    game.act('save');
    assert.equal(game.state.message, reaction);
    assert.ok(game.state.party.includes('velaria'));
    assert.ok(game.state.rescued && game.state.saved && game.state.hasSave);
    const reload = createAdventure(store);
    assert.equal(reload.state.hasSave, true);
    reload.act('load');
    assert.equal(reload.state.phase, 'complete');
    assert.equal(reload.state.room, 'ruins');
    assert.equal(reload.state.bond, bond);
    reload.act('continue');
    assert.equal(reload.state.phase, 'explore');
    reload.act('velaria');
    approach(reload, 8);
    reload.act('inspect');
    assert.equal(reload.state.room,'ford');approach(reload,8);reload.act('inspect');
    assert.equal(reload.state.room, 'trail');
    approach(reload, 38);
    reload.act('inspect');
    assert.equal(reload.state.secret, false);
    assert.match(reload.state.message, /Velaria/);
    reload.act('velaria');
    reload.act('inspect');
    assert.ok(reload.state.flower && reload.state.secret);
    assert.equal(reload.state.fx, 'shield');
    assert.match(reload.state.message, new RegExp(clue));
    const reopened = createAdventure(store);
    reopened.act('load');
    assert.equal(reopened.state.secret, true);
    assert.deepEqual(reopened.state.party, ['rumbar', 'tizara', 'velaria']);
    assert.equal(reopened.state.bond, bond);
    reopened.act('inspect');
    assert.equal(reopened.state.message, 'La flor guarda el recuerdo de Velaria.');
    approach(reopened, 92);
    reopened.act('inspect');
    assert.equal(reopened.state.room,'ford');approach(reopened,92);reopened.act('inspect');
    assert.equal(reopened.state.room, 'ruins');
    approach(reopened, 92);
    reopened.act('inspect');
    assert.equal(reopened.state.room,'hollow');approach(reopened,45);reopened.act('inspect');reopened.act('two');
    approach(reopened,92);reopened.act('inspect');
    assert.equal(reopened.state.room, 'grove');
    assert.equal(reopened.state.bond, bond);
    assert.equal(reopened.state.secret, true);
    assert.equal(reopened.state.phase, 'explore');
    assert.ok(store.writes.length > 0 && store.writes.every(key => key === SAVE_KEY));
    assert.equal(store.getItem(OLD_KEY), '{"choice":"untie"}');
  });
}

test('load validates data, and new clears only the new checkpoint', () => {
  const store = localSave();
  store.setItem(SAVE_KEY, '{bad JSON');
  const game = createAdventure(store);
  assert.equal(game.state.hasSave, false);
  store.setItem(SAVE_KEY, '{"version":1,"room":"ruins","x":99,"party":["velaria"]}');
  game.act('load');
  assert.equal(game.state.room, 'trail');
  assert.equal(game.state.hasSave, false);
  assert.match(game.state.message, /No hay/);
  game.act('rumbar');
  approach(game, 45);
  game.act('save');
  const x = game.state.x;
  const reload = createAdventure(store);
  reload.act('load');
  assert.equal(reload.state.x, x);
  assert.deepEqual(reload.state.party, ['tizara']);
  assert.ok(reload.state.saved && reload.state.hasSave);
  reload.act('new');
  assert.equal(reload.state.x, 20);
  assert.equal(reload.state.hasSave, false);
  assert.equal(reload.state.saved, false);
  assert.equal(createAdventure(store).state.hasSave, false);
  assert.equal(store.getItem(OLD_KEY), '{"choice":"untie"}');
});

test('saving in a battle or a rescue choice resumes at a safe, replayable checkpoint', () => {
  const store = localSave();
  const game = createAdventure(store);
  enterBattle(game);
  game.act('attack');
  game.act('save');
  game.act('load');
  assert.equal(game.state.phase, 'explore');
  assert.equal(game.state.enemy, 28);
  assert.ok(game.state.x > 35 && game.state.x < 65);
  startFight(game);
  win(game);
  approach(game, 92);
  game.act('inspect');
  game.act('save');
  game.act('load');
  assert.equal(game.state.phase, 'explore');
  assert.equal(game.state.x, 90);
  game.act('inspect');
  assert.equal(game.state.phase, 'choice');
});

test('blocked storage and rejected inputs are non-fatal', () => {
  const deny = () => { throw new Error('blocked'); };
  const game = createAdventure({ getItem: deny, setItem: deny, removeItem: deny });
  game.act('save');
  assert.equal(game.state.saved, false);
  assert.equal(game.state.hasSave, false);
  assert.equal(game.state.message, 'No se pudo guardar en este navegador.');
  reachChoice(game);
  game.act('wait');
  assert.equal(game.state.phase, 'complete');
  assert.equal(game.state.saved, false);
  assert.equal(game.state.hasSave, false);
  game.act('new');
  assert.equal(game.state.phase, 'explore');
  assert.equal(game.state.x, 20);
});
