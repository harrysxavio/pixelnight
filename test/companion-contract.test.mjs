// Exercise the public combat API for every registered companion, including future IDs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {SKILLS,MOVES} from '../web/skills.mjs';
import {createBattle} from '../web/tactics.mjs';
import {casterFor,drawCast} from '../web/effects.mjs';

test('the skill catalogue and the combat registry have the same actors',()=>{
  assert.deepEqual(Object.keys(SKILLS).sort(),Object.keys(MOVES).sort());
  assert.ok(Object.keys(SKILLS).length>0);
});

for(const [id,skills] of Object.entries(SKILLS)){
  test(id+' has three named, executable abilities with separate visual cues',()=>{
    assert.equal(skills.length,3);
    assert.equal(MOVES[id].length,3);
    assert.equal(new Set(skills.map(s=>s.name.trim().toLowerCase())).size,3);
    const signatures=new Set();
    for(let i=0;i<3;i++){
      assert.ok(skills[i].name.trim() && skills[i].description.trim());
      // Stand inside the first warning so an interrupt has a valid target.
      const b=createBattle({room:'ruins',party:[id],equipped:{[id]:i},hp:3});
      b.tick(2.6);
      const before=b.state;
      b.act('skill:'+id);
      const s=b.state;
      assert.equal(s.cast,id+':'+i);
      assert.equal(casterFor(s.cast),id);
      assert.ok(s.cooldown>0 && Number.isFinite(s.cooldown));
      b.act('skill:'+id);
      assert.deepEqual(b.state,s,'cannot repeat during cooldown');
      // Compare a full turn against an identical battle with no intervention.
      const control=createBattle({room:'ruins',party:[id],equipped:{[id]:i},hp:3});
      control.tick(2.6);
      const result=state=>[state.hp,state.enemy,state.remaining,state.intent];
      const immediate=JSON.stringify(result(s))!==JSON.stringify(result(before));
      b.tick(1.45);control.tick(1.45);
      assert.ok(immediate || JSON.stringify(result(b.state))!==JSON.stringify(result(control.state)),
        'a cast must change health, enemy vitality or turn timing');
      const calls=[];
      for(const phase of [.12,.44,.76,.94]){
        drawCast((...args)=>calls.push(args),s.cast,85,180,285,355,phase,false);
      }
      assert.ok(calls.length>0);
      signatures.add(JSON.stringify(calls));
    }
    assert.equal(signatures.size,3);
  });
}
