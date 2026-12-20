// Require a real registered ID before running the release checks.
import {SKILLS,MOVES} from '../../web/skills.mjs';
import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const id=process.argv[2];
const root=new URL('../../',import.meta.url);
if(!id||!Object.hasOwn(SKILLS,id)||!Object.hasOwn(MOVES,id)){
  console.error('Falta el ID del compañero en SKILLS o MOVES:',id);
  process.exit(1);
}
const tests=['test/creature-release.test.mjs','test/companion-contract.test.mjs','test/ability-matrix.test.mjs'];
const record=new URL('docs/evidence/'+id+'/revision.json',root);
if(existsSync(record)){
  const {readFileSync}=await import('node:fs');
  const {prueba}=JSON.parse(readFileSync(record));
  if(!/^test\/[a-zA-Z0-9_-]+\.test\.mjs$/.test(prueba))throw Error('Ruta de prueba inválida');
  tests.push(prueba);
}
const result=spawnSync(process.execPath,['--test',...tests],{cwd:fileURLToPath(root),stdio:'inherit'});
process.exitCode=result.status??1;
