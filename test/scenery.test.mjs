// Check logical lifetime independently of the renderer.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createAdventure} from '../web/adventure.mjs';
import {createBattle} from '../web/tactics.mjs';
import {scenery,attackBeat} from '../web/scenery.mjs';

test('crossing into another scene cancels transient inspection and combat targets',()=>{
 const game=createAdventure();
 game.tick(10,1);game.act('inspect');
 assert.equal(game.state.room,'ford');
 assert.equal(game.state.fx,'');
 assert.equal(game.state.enemy,0);
 game.tick(5,1);game.act('inspect');game.act('offer');
 assert.equal(game.state.fx,'win');
 game.tick(4,1);game.act('inspect');
 assert.equal(game.state.room,'ruins');
 assert.equal(game.state.fx,'');
 assert.equal(game.state.enemy,28);
});

test('each attack uses the announced intent, even after the turn has advanced',()=>{
 for(const room of ['ruins','causeway','grove','shrine']){
  const b=createBattle({room,hp:100,party:['rumbar'],equipped:{rumbar:0}});
  for(let n=0;n<3;n++){
   const before=b.state;
   b.tick(before.remaining-.15);
   const cue=attackBeat({...b.state,phase:'battle'},false);
   assert.ok(cue.wind && cue.force>0);
   b.act('tactics');const frozen=b.state;b.tick(2);assert.deepEqual(b.state,frozen);
   b.act('resume');b.tick(.15);
   const contact=attackBeat({...b.state,phase:'battle'},false);
   assert.equal(contact.intent,before.intent);
   assert.equal(contact.hit,true);
   assert.equal(attackBeat({...b.state,phase:'battle'},true).force,0);
   b.tick(.4);
   assert.equal(attackBeat({...b.state,phase:'battle'},false).force,0);
  }
 }
});

test('no wandering targets or hazards during exploration, even with stale warning',()=>{
 for(const room of ['ruins','causeway','grove','shrine']){
  const s={room,phase:'explore',warning:true,enemy:10};
  assert.equal(scenery(s,0).warning,false);
  assert.equal(scenery(s,0).threat,scenery({...s,x:92},17).threat+17);
 }
});
