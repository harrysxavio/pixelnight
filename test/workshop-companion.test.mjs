import test from 'node:test';
import assert from 'node:assert/strict';
import { createAdventure, SAVE_KEY } from '../web/adventure.mjs';
import { fieldProvider, FIELD_ABILITIES } from '../web/cooperation.mjs';

function saveAtGrove({ party = ['rumbar', 'tizara'], x = 72 } = {}) {
  const value = {
    version: 1, room: 'grove', x, hp: 5, party,
    flower: false, door: true, lit: true, won: true, rescued: true, secret: false,
    choice: 'untie', complete: false,
    equipped: { rumbar: 0, tizara: 0, velaria: 0, ...(party.includes('luma') ? { luma: 0 } : {}) },
    expansion: {
      groveChallenge: true, groveDefeated: true, groveDone: true,
      shrineChallenge: false, shrineDefeated: false, shrineDone: false, sideDone: false,
      iceTrailFound: false, iceWaited: false, iceOffered: false, iceBonded: false,
      iceGuardLearned: false, iceBreathLearned: false,
      workshopFound: false, bitoRepaired: false,
    },
  };
  const storage = {
    value: JSON.stringify(value), writes: 0, failWrites: false,
    getItem(key) { assert.equal(key, SAVE_KEY); return this.value; },
    setItem(key, next) {
      assert.equal(key, SAVE_KEY);
      if (this.failWrites) throw new Error('simulated storage failure');
      this.value = next;
      this.writes++;
    },
  };
  const game = createAdventure(storage);
  game.act('load');
  return { game, storage };
}

function walkTo(game, target) {
  while (game.state.x < target - .05) game.tick(.025, 1);
  while (game.state.x > target + .05) game.tick(.025, -1);
}

test('the copper lead appears after Brizna and opens an explicit side door near the causeway', () => {
  const { game } = saveAtGrove();
  assert.equal(game.state.action, 'Inspeccionar');
  walkTo(game, 78);
  assert.equal(game.state.workshopFound, true);
  assert.equal(game.state.action, 'Entrar al taller');
  assert.equal(game.state.room, 'grove');
  game.act('inspect');
  assert.equal(game.state.room, 'workshop');
  assert.equal(game.state.action, 'Inspeccionar el taller');
  assert.equal(game.state.x, 12);
  walkTo(game, 90);
  assert.equal(game.state.action, 'Volver al bosque');
  game.act('inspect');
  assert.equal(game.state.room, 'grove');
  assert.equal(game.state.x, 78);
  walkTo(game, 90);
  assert.equal(game.state.action, 'Cruzar la calzada');
  game.act('inspect');
  assert.equal(game.state.room, 'causeway');
});

test('repair is consented, can be deferred, and uses Velaria from reserve exactly once', () => {
  const { game, storage } = saveAtGrove();
  walkTo(game, 78);
  game.act('inspect');
  walkTo(game, 50);
  game.act('inspect');
  assert.equal(game.state.phase, 'story');
  assert.equal(game.state.bitoRepaired, false);
  assert.match(game.state.story.text, /Velaria.*Pulso lunar/);
  const writesAtOffer = storage.writes;
  game.act('later');
  assert.equal(game.state.phase, 'explore');
  assert.equal(game.state.bitoRepaired, false);
  assert.equal(storage.writes, writesAtOffer);

  game.act('inspect');
  game.act('repair');
  assert.equal(game.state.bitoRepaired, true);
  assert.equal(game.state.party.includes('velaria'), false);
  assert.equal(game.state.party.includes('bito'), true);
  assert.equal(game.state.levels.bito, 3);
  assert.match(game.state.message, /Pulso lunar/);
  const writesAfterRepair = storage.writes;
  game.act('repair');
  assert.equal(storage.writes, writesAfterRepair);
  assert.equal(game.state.party.filter(id => id === 'bito').length, 1);
});

test('a full team never loses a companion and the workshop return does not auto-enter', () => {
  const { game, storage } = saveAtGrove({ party: ['rumbar', 'tizara', 'velaria'] });
  walkTo(game, 78);
  game.act('inspect');
  assert.equal(game.state.room, 'workshop');
  walkTo(game, 50);
  game.act('inspect');
  game.act('repair');
  assert.deepEqual(game.state.party, ['rumbar', 'tizara', 'velaria']);
  assert.equal(game.state.bitoRepaired, true);
  assert.match(game.state.message, /grupo está lleno.*reserva/i);
  assert.equal(game.state.levels.bito, 3);

  // The collection can make room and add Bito without disturbing the rescue state.
  game.act('rumbar');
  game.act('bito');
  assert.deepEqual(game.state.party, ['tizara', 'velaria', 'bito']);

  walkTo(game, 90);
  game.act('inspect');
  assert.equal(game.state.room, 'grove');
  assert.equal(game.state.x, 78);
  const checkpoint = JSON.parse(storage.value);
  assert.equal(checkpoint.room, 'grove');
  game.act('load');
  assert.equal(game.state.room, 'grove');
  assert.equal(game.state.action, 'Entrar al taller');
  game.act('inspect');
  assert.equal(game.state.room, 'workshop');
  walkTo(game, 50);
  game.act('inspect');
  assert.match(game.state.message, /Bito responde/);
  assert.equal(game.state.bitoRepaired, true);
});

test('provider lookup rejects missing energy and prefers an active provider over a reserve provider', () => {
  assert.equal(fieldProvider('energia', { rescued: false, party: [] }), null);
  assert.equal(fieldProvider('energia', { rescued: true, party: [] }), FIELD_ABILITIES[0]);
  const testAbilities = [
    { id: 'reserve', creature: 'velaria', capability: 'energia', unlocks: () => true },
    { id: 'active', creature: 'tizara', capability: 'energia', unlocks: () => true },
  ];
  assert.equal(fieldProvider('energia', { party: ['tizara'] }, ['tizara'], testAbilities), testAbilities[1]);
  assert.equal(fieldProvider('energia', { party: [] }, [], testAbilities), testAbilities[0]);
});

test('failed save rolls the repair back and leaves the player able to retry', () => {
  const { game, storage } = saveAtGrove();
  walkTo(game, 78);
  game.act('inspect');
  walkTo(game, 50);
  game.act('inspect');
  storage.failWrites = true;
  game.act('repair');
  assert.equal(game.state.bitoRepaired, false);
  assert.equal(game.state.party.includes('bito'), false);
  assert.match(game.state.message, /no se pudo guardar la reparación/i);

  storage.failWrites = false;
  game.act('inspect');
  game.act('repair');
  assert.equal(game.state.bitoRepaired, true);
  assert.equal(game.state.party.includes('bito'), true);
});

test('legacy progress saves without copper flags remain valid and load with the quest available', () => {
  const { game, storage } = saveAtGrove();
  const value = JSON.parse(storage.value);
  delete value.expansion.workshopFound;
  delete value.expansion.bitoRepaired;
  storage.value = JSON.stringify(value);
  game.act('load');
  assert.equal(game.state.workshopFound, false);
  assert.equal(game.state.bitoRepaired, false);
  assert.ok(game.state.quests.some(quest => quest.title === 'Un latido de cobre'));
});
