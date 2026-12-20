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
