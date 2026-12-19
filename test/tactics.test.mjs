import test from 'node:test';
import assert from 'node:assert/strict';
import {createBattle} from '../web/tactics.mjs';
const start=room=>createBattle({room,hp:5,party:['rumbar','tizara'],equipped:{rumbar:0,tizara:0}});
test('choosing a tactic freezes all clocks until a valid call',()=>{
 const b=start('ruins'); b.tick(.5);b.act('tactics');const snap={...b.state};assert.equal(snap.tactical,true);b.tick(8);b.act('skill:velaria');assert.deepEqual(b.state,snap);b.act('skill:tizara');assert.equal(b.state.tactical,false);assert.equal(b.state.cooldown,3);
});
for(const room of ['ruins','grove','causeway','shrine'])test(`${room}: spamming loses, reading patterns wins`,()=>{
 for(const spam of [true,false]){
   const b=start(room);let t=0;
   while(!b.state.outcome && t<60){b.act(spam?'attack':b.state.recommendation);b.tick(.1);t+=.1;}
   assert.equal(b.state.outcome,spam?'loss':'win');if(!spam)assert.ok(t>=12,`too fast: ${t}`);
 }
});
