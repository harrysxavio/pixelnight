import {createAdventure} from '../web/adventure.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

test('Luma waits for trust and can travel on both sides of a checkpoint',()=>{
  let slot;
  const a=createAdventure({getItem:()=>slot,setItem:(_,v)=>slot=v});
  a.tick(10,1);a.act('inspect');assert.equal(a.state.room,'ford');
  a.tick(5,1);a.act('inspect');assert.equal(a.state.phase,'story');
  a.act('call');assert.equal(a.state.befriended,false);
  a.act('offer');assert.equal(a.state.befriended,true);a.act('luma');a.act('save');a.act('load');
  assert.ok(a.state.party.includes('luma'));a.tick(5,-1);a.act('inspect');assert.equal(a.state.room,'trail');
});
