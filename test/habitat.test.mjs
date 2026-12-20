// Verify timing and environmental cues without a browser or a model.
import test from 'node:test';
import assert from 'node:assert/strict';
import {encounterPose,habitat,trailEffect} from '../web/habitat.mjs';

test('three encounter periods repeat and reduced motion preserves warnings',()=>{
  for(const [id,period] of [['luma',2.8],['mora',2],['warden',2]]){
    const read=t=>encounterPose(id,t,false,false,false,false).pose;
    for(let i=0;i<period*20;i++){
      const t=(i+.5)/20;
      for(let cycle=1;cycle<=3;cycle++)assert.equal(read(t+cycle*period),read(t));
      assert.equal(encounterPose(id,t,false,true,false,true).pose,6);
      assert.equal(encounterPose(id,t,true,false,false,false).pose,0);
    }
  }
});
test('Mora sheds pollen twice and rests, salt rises on closure only',()=>{
  function marks(id,t,reduced=false){
    const calls=[];
    habitat((...args)=>calls.push(args),id,100,355,t,false,reduced);
    return calls;
  }
  const pollen=t=>marks('mora',t).some(c=>c[0]==='#f1d38c');
  assert.deepEqual([1,5,7,11,15,19].map(pollen),[true,false,true,false,false,false]);
  assert.ok(marks('warden',7).some(c=>c[2]<355));
  assert.ok(marks('warden',4).every(c=>c[2]>=355));
  assert.ok(marks('warden',7,true).every(c=>c[2]>=355));
});
test('particles trail the facing direction and respect the surface',()=>{
  for(const id of ['rumbar','tizara','velaria','luma'])for(const dir of [-1,1]){
    const calls=[];
    trailEffect((...args)=>calls.push(args),id,120,355,.18,dir,true);
    assert.ok(calls.length&&calls.every(c=>(c[1]-120)*dir<0));
    if(id==='luma')assert.equal(calls[0][0],'#85d5da');
  }
});
test('Nimbo sheds a dim ground grain or a small cyan ripple at foot contact',()=>{
  for(const [water,color] of [[false,'#56495d'],[true,'#3d8b91']])for(const dir of [-1,1]){
    const calls=[];
    trailEffect((...args)=>calls.push(args),'nimbo',120,355,0.02,dir,water);
    assert.equal(calls[0][0],color);
    assert.ok(calls.every(c=>(c[1]-120)*dir<0));
  }
});
