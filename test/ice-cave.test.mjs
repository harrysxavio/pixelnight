import test from 'node:test';
import assert from 'node:assert/strict';
import {createAdventure, SAVE_KEY} from '../web/adventure.mjs';

function fixture() {
  const data = new Map([[SAVE_KEY, JSON.stringify({
    version:1, room:'ruins', x:8, hp:5, party:['rumbar','tizara','velaria'],
    flower:false, door:true, lit:true, won:true, rescued:true, secret:false,
    choice:'untie', complete:false,
  })]]);
  return {data, game:createAdventure({getItem:key=>data.get(key)??null,
    setItem:(key,value)=>data.set(key,value), removeItem:key=>data.delete(key)})};
}

function approach(game, target) {
  for(let i=0;i<1000 && Math.abs(game.state.x-target)>.05;i++)
    game.tick(.01,Math.sign(target-game.state.x));
  assert.ok(Math.abs(game.state.x-target)<=.25,`Could not reach ${target}; at ${game.state.x}`);
}

test('ice trail opens an optional cave; patient choices recruit once and persist through reload',()=>{
  const {game,data}=fixture();
  game.act('load');
  assert.equal(game.state.room,'ruins');
  approach(game,18);
  assert.equal(game.state.action,'Examinar huellas de escarcha');
  game.act('inspect');
  assert.equal(game.state.iceTrailFound,true);
  assert.match(game.state.message,/huellas pequeñas/);
  game.act('inspect');
  assert.equal(game.state.room,'icecave');
  approach(game,45);
  game.act('inspect');
  assert.equal(game.state.phase,'story');
  const writes=JSON.parse(data.get(SAVE_KEY)).expansion.iceWaited;
  game.act('iceRush');
  assert.equal(game.state.phase,'story');
  assert.equal(JSON.parse(data.get(SAVE_KEY)).expansion.iceWaited,writes);
  game.act('iceWait');
  assert.equal(game.state.iceWaited,true);
  game.act('inspect');
  game.act('iceRush');
  assert.equal(game.state.phase,'story');
  game.act('iceOffer');
  assert.equal(game.state.iceOffered,true);
  game.act('inspect');
  game.act('iceInvite');
  assert.equal(game.state.iceBonded,true);
  assert.equal(game.state.levels.frost,1);
  assert.equal(game.state.party.includes('frost'),false,'a full group is not silently displaced');
  game.act('tizara');
  game.act('frost');
  assert.ok(game.state.party.includes('frost'));
  assert.equal(game.state.equipped.frost,0);
  game.act('inspect');
  assert.equal(game.state.levels.frost,2);
  game.act('inspect');
  assert.equal(game.state.levels.frost,3);
  const loaded=createAdventure({getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)});
  assert.equal(loaded.state.hasSave,true);
  loaded.act('load');
  assert.equal(loaded.state.room,'icecave');
  assert.equal(loaded.state.iceBreathLearned,true);
  assert.ok(loaded.state.party.includes('frost'));
  loaded.tick(2.5,-1);
  loaded.act('inspect');
  assert.equal(loaded.state.room,'ruins');
  loaded.act('inspect');
  assert.equal(loaded.state.room,'icecave','the discovered entrance remains reusable');
});

test('a locked companion cannot be injected, a rushed encounter can be resumed and a reserve swap survives reload',()=>{
  const {game,data}=fixture();
  game.act('load');
  game.act('tizara');
  game.act('frost');
  assert.ok(!game.state.party.includes('frost'));
  game.act('tizara');
  approach(game,18);
  game.act('inspect'); game.act('inspect');
  game.tick(5,1);
  assert.equal(game.state.x,50);
  game.act('inspect'); game.act('iceInvite');
  assert.equal(game.state.iceBonded,false);
  game.act('iceWait'); game.act('inspect'); game.act('iceOffer');
  game.act('inspect'); game.act('iceLeave');
  game.act('load');
  assert.equal(game.state.iceOffered,true);
  assert.equal(game.state.iceBonded,false);
  game.act('inspect'); game.act('iceInvite');
  game.act('tizara'); game.act('frost');
  assert.equal(JSON.parse(data.get(SAVE_KEY)).party.filter(id=>id==='frost').length,1);
  game.act('load');
  assert.ok(game.state.party.includes('frost'));
});
