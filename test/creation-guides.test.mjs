// Keep the local instructions usable even without automatic skill discovery.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const read=path=>readFileSync(new URL(path,root),'utf8');
const ability='.agents/skills/pixel-night-abilities/SKILL.md';
const registry='docs/GAMEDEV_SKILLS_AND_AGENTS.md';
const links=path=>[...read(path).matchAll(/\]\(([^)]+)\)/g)]
  .map(m=>m[1]).filter(link=>!link.startsWith('#')&&!link.includes('://'))
  .map(link=>new URL(link,new URL(path,root)));

test('the index resolves the project workflows and their descriptions',()=>{
 const entries=links(registry);
 for(const url of entries){
  assert.ok(existsSync(url),url.pathname);
  if(url.pathname.endsWith('/SKILL.md')){
   const skill=readFileSync(url,'utf8');
   assert.match(skill,/^---\r?\nname: /);
   assert.match(skill,/^description: .+/m);
  }
 }
});

test('general, gameplay and creature requests all lead to the specialized skill',()=>{
 for(const p of ['AGENTS.md',registry,'docs/START_HERE.md','agents/guardianes-game-director.md',
  '.agents/skills/guardianes-gameplay/SKILL.md','.agents/skills/pixel-night-criatura/SKILL.md']){
  assert.ok(links(p).some(url=>url.href===new URL(ability,root).href),p);
 }
 assert.ok(links('AGENTS.md').some(url=>url.href===new URL('docs/CALIDAD_DE_ELEMENTOS.md',root).href));
 for(const url of links('docs/CALIDAD_DE_ELEMENTOS.md'))assert.ok(existsSync(url),url.pathname);
});


// A named, missing destination must not silently become an isolated preview.
test('creation routes reach event and interaction guidance',()=>{
 for(const [skill,sources] of [
  ['pixel-night-eventos',['pixel-night-criatura','guardianes-gameplay','pixel-night-scene']],
  ['pixel-night-ux-ui',['pixel-night-eventos','guardianes-gameplay','pixel-night-scene']]
 ]){
  const target=new URL('.agents/skills/'+skill+'/SKILL.md',root);
  for(const src of ['AGENTS.md',registry,...sources.map(s=>'.agents/skills/'+s+'/SKILL.md')]){
   assert.ok(links(src).some(u=>u.href===target.href),src+' -> '+skill);
  }
  for(const url of links('.agents/skills/'+skill+'/SKILL.md'))assert.ok(existsSync(url),url.pathname);
 }
});

// Keep both manual routing and the concrete example reachable.
test('companion interactions lead to the workshop contract',()=>{
 const skill='.agents/skills/pixel-night-cooperacion/SKILL.md';
 for(const [from,to] of [['AGENTS.md',skill],[registry,skill],['.agents/skills/pixel-night-eventos/SKILL.md',skill],[skill,'docs/TALLER_DROIDE.md'],['AGENTS.md','docs/TALLER_DROIDE.md']]){
  const target=new URL(to,root);
  assert.ok(existsSync(target) && links(from).some(url=>url.href===target.href),from);
 }
});

// Keep short prompts routed to both the design contract and release checks.
test('creature acceptance is discoverable from the root, catalogue and creation procedure',()=>{
 const acceptance='.agents/skills/pixel-night-aceptacion/SKILL.md';
 for(const src of ['AGENTS.md',registry,'.agents/skills/pixel-night-criatura/SKILL.md']){
  for(const target of [acceptance,'docs/GDD_CRIATURAS.md']){
   assert.ok(links(src).some(link=>link.href===new URL(target,root).href),src+' -> '+target);
  }
 }
 for(const link of links(acceptance))assert.ok(existsSync(link),link.pathname);
 assert.match(read(ability),/createRounds/);
});
