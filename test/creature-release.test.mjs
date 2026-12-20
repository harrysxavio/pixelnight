// Run as part of the normal suite. Existing entries are a baseline, not art approvals.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inspect,validate} from '../tools/animation/inspect-walk.mjs';
import {SKILLS,MOVES} from '../web/skills.mjs';
import {createRounds,vitality} from '../web/tactics.mjs';
const root=new URL('../',import.meta.url);
const read=path=>readFileSync(new URL(path,root));
const baseline=['rumbar','tizara','velaria','luma','frost','bito'];
const walk=id=>inspect(read('web/assets/'+id+'-walk.png'));

// Ensure new companions ship evidence that can be inspected independently.
function checkRecord(record,filesize){
  assert.ok(['suelo','vuelo','salto','otro'].includes(record.medio));
  if(record.medio==='suelo')assert.ok(Number.isInteger(record.base)&&record.base>=0&&record.base<80);
  else assert.ok(record.apoyo?.trim(),'Describir la trayectoria y contactos');
  const paths=new Set();
  for(const key of ['comparacion','movimiento','encuentro','tecnicas','prueba']){
    const path=record[key];
    assert.match(path,/^(docs\/evidence\/|test\/)[a-zA-Z0-9._/-]+$/);
    assert.ok(!path.includes('..'));
    assert.match(path,key==='prueba'?/^test\/.+\.test\.mjs$/:key==='comparacion'?/\.(png|webp)$/:/\.(gif|mp4|webm)$/);
    assert.ok(filesize(path)>0,path);
    paths.add(path);
  }
  assert.equal(paths.size,5,'Separar evidencias');
  for(const key of ['presencia','movimiento','entorno','respuesta','evento','tecnica1','tecnica2','tecnica3']){
    assert.ok(record.poses?.[key]?.trim(),'Falta pose o transición: '+key);
  }
}

// Check file signatures and ownership, not just the extension or path.
function inspectFile(id,path){
  const bytes=read(path);
  if(path.endsWith('.mjs')){
    assert.match(path,/^test\/[a-zA-Z0-9_-]+\.test\.mjs$/);
    assert.ok(bytes.toString().includes(id),'El test debe identificar al compañero');
  }else{
    assert.ok(path.startsWith('docs/evidence/'+id+'/'),'Evidencia ajena: '+path);
    const ext=path.split('.').pop();
    const header=bytes.subarray(0,12);
    const signature={png:'89504e470d0a1a0a',gif:'47494638',webm:'1a45dfa3'};
    if(ext==='mp4')assert.equal(header.toString('ascii',4,8),'ftyp');
    else if(ext==='webp')assert.equal(header.toString('ascii',8,12),'WEBP');
    else assert.ok(header.toString('hex').startsWith(signature[ext]),path);
  }
  return bytes.length;
}

for(const id of Object.keys(SKILLS)){
  test(id+' · visible movement and evidence',()=>{
    const frames=walk(id);
    if(!baseline.includes(id)){
      const record=JSON.parse(read('docs/evidence/'+id+'/revision.json'));
      checkRecord(record,p=>inspectFile(id,p));
      assert.ok(read('docs/evidence/'+id+'/revision.md').toString().trim(),'Falta revisión visual');
      assert.ok(!read('web/assets/'+id+'.png').equals(read('docs/art/nimbo-original.png')),'Nimbo descartado');
      validate(frames,{ground:record.medio==='suelo'?record.base:null});
    }else{
      // Luma holds four distinct keys. Tizara has a one-pixel lift. Velaria flies.
      validate(frames,{minimum:id==='luma'?4:5,ground:['velaria','tizara'].includes(id)?null:79});
      if(id==='tizara')assert.ok(frames.every(f=>f.bottom>=78));
    }
  });
  for(const room of Object.keys(vitality))for(let slot=0;slot<3;slot++){
    test(id+' · '+room+' · Watch '+(slot+1),()=>{
      const m=MOVES[id][slot];
      const game=createRounds({room,hp:3,party:[id],equipped:{[id]:slot}});
      const initial=game.state;
      game.tick(60);
      assert.deepEqual(game.state,initial);
      const command='skill:'+id;
      game.act(command);
      const action=game.state;
      assert.equal(action.cast,id+':'+slot);
      assert.equal(action.mode,'player');
      assert.equal(action.hp,Math.min(5,3+(m.heal||0)));
      const weak={ruins:'tizara',grove:'rumbar',causeway:'luma',shrine:'velaria'};
      const resist=room==='ruins'?'luma':room==='shrine'?'luma':'tizara';
      const dmg=m.damage?Math.max(0,m.damage+Number(weak[room]===id)-Number(resist===id)):0;
      assert.equal(initial.enemy-action.enemy,dmg);
      game.act('attack');
      assert.deepEqual(game.state,action);
      for(let i=0;i<120;i++)game.tick(.025);
      const end=game.state;
      assert.equal(end.round,2);
      assert.equal(end.mode,'choose');
      assert.equal(end.hp,action.hp-(m.stance||m.interrupt||m.delay>=1?0:initial.damage));
      assert.equal(end.enemy,action.enemy-(m.stance==='reflect'?2:0));
      game.act(command);
      assert.deepEqual(game.state,end);
    });
  }
}

test('reject short repeats, floating soles, missing poses and missing evidence',()=>{
  const good=walk('bito');
  assert.throws(()=>validate(good.map((_,i)=>good[[4,5,6,5][i%4]])),/siluetas/);
  assert.throws(()=>validate(good.map(f=>({...f,bottom:71})),{ground:79}),/Base/);
  const data={medio:'vuelo',apoyo:'planea',comparacion:'docs/evidence/a.png',movimiento:'docs/evidence/a.gif',
    encuentro:'docs/evidence/b.gif',tecnicas:'docs/evidence/c.gif',prueba:'test/a.test.mjs'};
  assert.throws(()=>checkRecord(data,()=>0));
  assert.throws(()=>checkRecord(data,()=>1),/Falta pose/);
});

test('only deliberate guard counters a heavy hit for one point',()=>{
  const game=createRounds({room:'causeway',hp:5,party:['bito'],equipped:{bito:1}});
  const before=game.state;
  game.act('guard');
  for(let i=0;i<120;i++)game.tick(.025);
  assert.equal(game.state.enemy,before.enemy-1);
  assert.equal(game.state.hp,5);
});

test('Nimbo has a grounded four-leg cycle and the rejected artwork remains archived',()=>{
  assert.equal(validate(walk('nimbo'),{ground:79}),16);
  assert.ok(!read('web/assets/nimbo.png').equals(read('docs/art/nimbo-original.png')));
});
