import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {routes, crossings} from '../web/crossings.mjs';
import {SKILLS} from '../web/skills.mjs';

const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('the onboarding route has working local links and identifies the live entry',()=>{
  const handoff=read('docs/START_HERE.md');
  for(const path of ['AGENTS.md','README.md','docs/START_HERE.md','docs/NIXON.md']){
    const doc=read(path);
    assert.match(doc,/START_HERE\.md|web\/watch\.mjs/);
    for(const [,link] of doc.matchAll(/\]\(([^)]+)\)/g)){
      if(/^(?:https?:|#)/.test(link))continue;
      assert.ok(existsSync(new URL(link,new URL('../'+path,import.meta.url))),`${path}: ${link}`);
    }
  }
  assert.match(handoff,/web\/watch\.mjs/);
  assert.match(handoff,/main/);
  assert.doesNotMatch(handoff,/usá la rama `feature\/first-playable`/);
  assert.match(read('AGENTS.md'),/changes stay on `main`/);
  assert.match(read('web/index.html'),/type="module" src="\.\/watch\.mjs"/);
});

test('all locations and actors ship locally with correctly sized animation strips',()=>{
  const size=(name,w,h)=>{
    const png=readFileSync(new URL(`../web/assets/${name}.png`,import.meta.url));
    assert.equal(png.toString('ascii',1,4),'PNG',name);
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[w,h],name);
  };
  for(const room of Object.keys(routes))size(room,410,502);
  for(const {beast} of Object.values(crossings))size(beast,640,80);
  for(const id of ['hero',...Object.keys(SKILLS)]){
    size(id,640,80);
    size(id+'-walk',1280,80);
  }
  // Nimbo is available to the view layer without adding a story or roster assignment.
  size('nimbo',640,80);
  size('nimbo-walk',1280,80);
});
