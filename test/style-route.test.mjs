// Check discovery and reference paths. Visual judgment still requires viewing the art.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('visual intake is reachable from all local entry points',()=>{
 for(const p of ['AGENTS.md','docs/ARTE.md','docs/GAMEDEV_SKILLS_AND_AGENTS.md','agents/guardianes-game-director.md','.agents/skills/guardianes-pixel-art/SKILL.md']){
  const link=read(p).match(/\]\(([^)]*pixel-night-estilo\/SKILL\.md)\)/);
  assert.ok(link && existsSync(new URL(link[1],new URL('../'+p,import.meta.url))),p);
 }
 assert.match(read('docs/NIMBO.md'),/diseño original rechazado/);
 assert.match(read('.agents/skills/pixel-night-estilo/SKILL.md'),/^---\nname: pixel-night-estilo\ndescription: /);
});
