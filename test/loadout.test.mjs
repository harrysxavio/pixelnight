import test from 'node:test';
import assert from 'node:assert/strict';
import { createLoadout } from '../web/loadout.mjs';

const skills = Object.fromEntries(['rumbar','tizara','velaria'].map(id => [id,
  [1,2,3].map(n => ({name:`${id} ${n}`,description:`Efecto ${n}`}))]));
const views = createLoadout(skills, {rumbar:['Rúmbar'],tizara:['Tizara'],velaria:['Velaria']}, id => `<i>${id}</i>`);
const state = {
  party:['rumbar','tizara'],levels:{rumbar:2,tizara:1,velaria:1},equipped:{rumbar:1,tizara:0,velaria:0},
  encounter:'Lobo de sombra', cooldown:0, quests:[{title:'Luz',hint:'Seguí el río',done:true},{title:'Agua',hint:'Encendé la llama',done:false},{title:'Regreso',hint:'Volvé al bosque',done:false}],
};

test('preparation shows each active ally, its loadout, unlocked choices and one focused creature',()=>{
  const html=views.prepare(state,'rumbar');
  assert.match(html,/Lobo de sombra/);
  assert.match(html,/data-id="pick:tizara"/);
  assert.doesNotMatch(html,/velaria/);
  assert.match(html,/data-id="equip:rumbar:1" aria-pressed="true"/);
  assert.match(html,/Efecto 2/);
  assert.doesNotMatch(html,/data-id="equip:rumbar:2"/);
  assert.match(html,/Nivel 3/);
  assert.match(html,/data-id="fight"/);
  assert.match(html,/data-id="flee"/);
});

test('battle offers just one equipped spell per active ally and enforces the shared cooldown',()=>{
  const buttons=views.battle(state);
  assert.equal(buttons.match(/data-id="skill:/g).length,2);
  assert.match(buttons,/rumbar 2/);assert.match(buttons,/tizara 1/);
  assert.doesNotMatch(buttons,/rumbar 1|velaria|disabled/);
  const cooling=views.battle({...state,cooldown:1.2});
  assert.equal(cooling.match(/disabled/g).length,2);
  assert.match(cooling,/2 s/);
});

test('journal shows both main objectives and the optional return trip, with status and hints',()=>{
  const html=views.journal(state);
  for(const q of state.quests) assert.ok(html.includes(q.title));
  assert.match(html,/Encendé la llama/);assert.match(html,/Volvé al bosque/);
  assert.match(html,/Completada/);assert.match(html,/Secundaria/);
});
