// Walk into the cave from a rescued-party checkpoint using the web controls.
const {chromium}=require('playwright'),assert=require('assert/strict');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME_PATH});
try{
const errors=[];
const p=await b.newPage({viewport:{width:410,height:502}});
p.setDefaultTimeout(3000);
p.on('pageerror',e=>errors.push(e.message));
const key='guardianes-del-umbral:adventure:v1';
const seed={version:1, room:"ruins", hp:5,party:["rumbar","tizara","velaria"],flower:false,door:true,lit:true,won:true,rescued:true,secret:false,choice:"untie",complete:false};
seed.x=18;
await p.addInitScript(([k,v])=>{if(!localStorage[k])localStorage[k]=JSON.stringify(v)},[key,seed]);
await p.goto(process.env.PIXEL_URL || 'http://127.0.0.1:8156');
const click=async id=>p.locator('[data-id="'+id+'"]').first().click(),shot=async name=>p.screenshot({path:(process.env.QA_DIR || '.')+'/'+name+'.png'});
await p.waitForTimeout(350);await shot('home');
await click('inspect');await click('inspect');
await p.keyboard.down('ArrowRight');
await p.getByText('Acercarte al dragón').first().waitFor();
await p.keyboard.up('ArrowRight');await p.waitForTimeout(100);
for(let id of ['iceWait','iceOffer','iceInvite']){
 await click('inspect');await shot(id);await click(id);await p.waitForTimeout(550);
}
await p.keyboard.press('Escape');await click('creatures');await click('frost');await click('details');await shot('full');
assert.match(await p.locator('#panel').innerText(),/sumá a Nival/);
for(let id of ['creatures','tizara','details','toggle','creatures','frost','details','toggle'])await click(id);
await p.reload();await p.waitForTimeout(500);await shot('joined');
const save=()=>p.evaluate(k=>JSON.parse(localStorage[k]),key);
assert((await save()).party.includes('frost'));
await click('inspect');await p.waitForTimeout(550);await shot('guard');await click('inspect');await p.waitForTimeout(500);await shot('breath');assert((await save()).expansion.iceBreathLearned);
assert.deepEqual(errors,[]); console.log('PASS');
}finally{await b.close()}
})();
