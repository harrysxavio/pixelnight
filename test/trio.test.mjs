// Exercise the illustrated poses independently of the legacy asset fallback.
import assert from 'node:assert/strict';
import test from 'node:test';
import {trioPose,pollination,impact} from '../web/trio.mjs';
test('Rúmbar listens, lifts paws, strikes and recovers',()=>{
  const steps=[['listen',.6],['charge',.8],['wave',0],['open',.8]];
  assert.deepEqual(steps.map(([fx,p])=>trioPose('rumbar',fx,p,0).cel),[1,2,3,0]);
});
test('Tizara bows, loads, rears, exhales and lands',()=>{
  assert.deepEqual([.05,.2,.32,.5,.9].map(p=>trioPose('tizara','fire',p,0).cel),[4,5,6,7,5]);
});
test('Velaria visits the bloom, pauses and returns with three complete wingbeats',()=>{
  assert.deepEqual(pollination(100,250,0),pollination(100,250,1));
  assert.deepEqual(pollination(100,250,.5),{x:232,lift:18});
  for(let n=0;n<18;n++)assert.equal(trioPose('velaria','shield',0,(n+.1)/18).cel,[8,9,10,11,10,9][n%6]);
});
test('impacts have a finite lifetime',()=>{
  let count=0;
  for(const p of [-1,1,2])impact(()=>count++,0,0,p,[]);
  assert.equal(count,0);
  impact(()=>count++,0,0,.5,[]);
  assert.equal(count,14);
});
