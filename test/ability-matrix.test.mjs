// Test the public combat state. No DOM, injected damage or player saves.
import test from 'node:test';
import assert from 'node:assert/strict';
import {MOVES} from '../web/skills.mjs';
import {createBattle,vitality} from '../web/tactics.mjs';

// Independent expectations for the existing matchups. New rivals need an explicit review.
const affinity = {
  ruins:{tizara:1,luma:-1},grove:{rumbar:1,tizara:-1},
  causeway:{luma:1,tizara:-1},shrine:{velaria:1,luma:-1}
};
for(const room of Object.keys(vitality)){
  for(const [id,moves] of Object.entries(MOVES))moves.forEach((move,index)=>{
    test(`${room}: ${id} slot ${index+1} against a no-action control`,()=>{
      const setup=hp=>createBattle({room,hp,party:[id],equipped:{[id]:index}});
      const cast='skill:'+id;
      const trial=setup(4),control=setup(4);
      if(move.interrupt){
        trial.act(cast);
        assert.equal(trial.state.cooldown,0);
        assert.equal(trial.state.cast,'');
        assert.equal(trial.state.remaining,control.state.remaining);
      }
      // The same warning is active in both trials.
      trial.tick(2.6);control.tick(2.6);
      assert.ok(trial.state.warning);
      trial.act(cast);
      const active=trial.state;
      assert.equal(active.cast,id+':'+index);
      assert.equal(active.cooldown,move.cooldown);
      const damage=move.damage?Math.max(0,move.damage+(affinity[room][id]??0)):0;
      assert.equal(control.state.enemy-active.enemy,damage);
      assert.equal(active.hp,Math.min(5,4+(move.heal??0)));
      if(move.interrupt)assert.equal(active.warning,false);
      else assert.ok(Math.abs(active.remaining-control.state.remaining-(move.delay??0))<1e-6);
      // No extra cast or time spent during tactical pause.
      trial.act(cast);assert.deepEqual(trial.state,active);
      trial.act('tactics');const frozen=trial.state;trial.tick(3);
      assert.deepEqual(trial.state,frozen);trial.act('resume');
      trial.tick(1.41);control.tick(1.41);
      assert.ok(control.state.hp<4);
      const prevented=move.interrupt||move.delay||move.stance;
      assert.equal(trial.state.hp,active.hp-(prevented?0:4-control.state.hp));
      const reflected=move.stance==='reflect'?2:0;
      assert.equal(trial.state.enemy,active.enemy-reflected);
      if(move.delay){
        // A delayed hit is not cancelled.
        trial.tick(move.delay);
        assert.equal(trial.state.hp,active.hp-(4-control.state.hp));
      }
      if(move.heal){
        const full=setup(5);full.tick(2.6);full.act(cast);
        assert.equal(full.state.hp,5);
      }
    });
  });
}
