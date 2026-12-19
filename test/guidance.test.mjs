import test from 'node:test';
import assert from 'node:assert/strict';
import { battleReadout, tacticalChoices } from '../web/guidance.mjs';

const encounter = {encounter:'Centinela',enemy:8,maxEnemy:16,hp:2,remaining:1.2,duration:4,
  damage:2,intent:'Pinza',warning:true,party:['tizara'],equipped:{tizara:0},cooldown:0,
  recommendation:'skill:tizara',advice:'El calor abre su coraza.'};

test('readout exposes life, imminent damage, remaining time and lethal threat',()=>{
  const html=battleReadout(encounter);
  for(const part of ['Centinela','8/16','Pinza','1.2 s','2 de daño','Peligro'])assert.ok(html.includes(part),part);
  assert.doesNotMatch(battleReadout({...encounter,hp:5}),/Peligro/);
});

test('tactical pause explains a match and locks recharging calls, not the exit',()=>{
  const choices = cooldown=>tacticalChoices({...encounter,cooldown}, {tizara:['Tizara']}, {tizara:[{name:'Llamarada',description:'Fuego'}]},()=> 'Vulnerable al fuego');
  assert.match(choices(0),/El calor abre su coraza/);assert.match(choices(0),/Vulnerable al fuego/);
  assert.match(choices(0),/Llamarada/);assert.match(choices(0),/skill:tizara/);
  assert.match(choices(1.5),/disabled/);assert.match(choices(1.5),/2 s/);
  assert.match(choices(1.5),/data-id="unfreeze">/);
});
