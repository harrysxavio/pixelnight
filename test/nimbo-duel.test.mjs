// The sparring partner should only be stopped by the mirror.
import test from 'node:test';
import assert from 'node:assert/strict';
import {trial,powers} from '../web/nimbo-duel.mjs';
import {SKILLS} from '../web/skills.mjs';
for(const [slot,hp,enemy,ready] of [[0,2,7,3],[1,3,8,4],[2,4,10,4]]){
 test('Nimbo · '+powers[slot].name,()=>{
  const game=trial(slot);
  assert.equal(SKILLS.nimbo,undefined);
  assert.equal(game.state.cast,'nimbo:'+slot);
  if(slot===2)assert.equal(game.state.hp,5);
  for(let i=0;i<36;i++)game.tick(1/15);
  const s=game.state;
  assert.deepEqual([s.mode,s.round,s.hp,s.enemy,s.ready.nimbo],['choose',2,hp,enemy,ready]);
  game.act('skill:nimbo');
  assert.deepEqual(game.state,s);
 });
}
