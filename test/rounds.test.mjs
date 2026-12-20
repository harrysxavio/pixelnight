// Test the watch rules independently from the legacy timed simulator.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRounds} from '../web/tactics.mjs';
const duel=(room='ruins')=>createRounds({room,party:['tizara','bito'],equipped:{tizara:0,bito:2},hp:5});
function settle(game){
  for(let i=0;i<110;i++)game.tick(.025);
}
test('waiting never spends a round, duplicate taps and cooling moves are inert',()=>{
 const game=duel(),initial=game.state;
 game.tick(600);
 assert.deepEqual(game.state,initial);
 game.act('skill:tizara');
 const after=game.state;
 game.act('attack');
 assert.deepEqual(game.state,after);
 settle(game);
 assert.equal(game.state.hp,4);
 assert.equal(game.state.round,2);
 game.act('skill:tizara');
 assert.equal(game.state.mode,'choose');
 game.act('skill:bito');
 settle(game);
 assert.equal(game.state.hp,4);
 assert.equal(game.state.enemy,after.enemy-2);
});
for(const room of ['ruins','grove','causeway','shrine']){
 test(room+' resolves one reply per choice and stops after victory',()=>{
  const game=duel(room);
  for(let i=0;i<16&&!game.state.outcome;i++){
   const s=game.state;
   game.act(s.enemy<=2?'attack':!(s.ready.bito>s.round)?'skill:bito':s.damage>1?'guard':'attack');
   settle(game);
  }
  assert.equal(game.state.outcome,'win');
  const end=game.state;
  game.act('attack');game.tick(120);
  assert.deepEqual(game.state,end);
 });
}
