import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const text=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('project skill registry points at the director and all local skills',()=>{
 const registry=text('docs/GAMEDEV_SKILLS_AND_AGENTS.md');
 for(const path of [
   'agents/guardianes-game-director.md',
   '.agents/skills/guardianes-gameplay/SKILL.md',
   '.agents/skills/guardianes-pixel-art/SKILL.md',
   '.agents/skills/guardianes-browser-acceptance/SKILL.md',
 ]){
   assert.ok(existsSync(new URL('../'+path,import.meta.url)),path);
   assert.ok(registry.includes(path),`registry missing ${path}`);
 }
});

test('local skill instructions align with the current playable game and report evidence honestly',()=>{
 const gameplay=text('.agents/skills/guardianes-gameplay/SKILL.md');
 const art=text('.agents/skills/guardianes-pixel-art/SKILL.md');
 const verify=text('.agents/skills/guardianes-browser-acceptance/SKILL.md');
 const profile=text('agents/guardianes-game-director.md');
 for(const [label,body] of Object.entries({gameplay,art,verify,profile})){
   assert.match(body,/---\nname: guardianes-/i,label);
   assert.match(body,/offline/i,label);
   assert.match(body,/Waveshare|410 × 502/,label);
 }
 assert.match(gameplay,/web\/adventure\.mjs/);
 assert.match(art,/web\/world\.mjs/);
 assert.match(verify,/web\/watch\.mjs/);
 for(const body of [gameplay,art,verify])assert.match(body,/^description: .+Trigger:/m);
 assert.match(verify,/node --test test\/\*\.test\.mjs/);
 assert.match(verify,/physical|hardware|firmware/i);
 assert.doesNotMatch(art,/SpriteCook is required/);
});
