// Run at repository root with @napi-rs/canvas. The game renderer receives deterministic snapshots.
import {createRequire} from 'node:module'
const {createCanvas,Image}=createRequire(import.meta.url)('@napi-rs/canvas')
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
const {createWorld}=await import(pathToFileURL(process.cwd()+'/web/world.mjs'))
globalThis.Image=class extends Image {
  set src(url){
    const file=new URL(url)
    if(!fs.existsSync(file)){queueMicrotask(()=>this.onerror());return}
    super.src=fs.readFileSync(file)
  }
}
// Reproduce the three interactions through the adventure controller, without saves.
import assert from 'node:assert/strict'
const {createAdventure}=await import(pathToFileURL(process.cwd()+'/web/adventure.mjs'))
const game=createAdventure()
const tick=axis=>game.tick(.05,axis)
function until(done,axis=0){
 for(let n=0;n<400&&!done(game.state);n++)tick(axis)
 assert.ok(done(game.state),game.state.room)
}
const right=x=>until(s=>s.x>=x,1)
const left=x=>until(s=>s.x<=x,-1)
const act=id=>game.act(id)
fs.mkdirSync('trio',{recursive:true})
const canvas=createCanvas(410,502),draw=await createWorld(canvas)
const crop=createCanvas(410,224),ctx=crop.getContext('2d')
async function clip(name,duration,input){
 for(let n=0;n<duration;n++){
  const axis=input(n)
  tick(axis)
  draw(game.state,false,axis)
  ctx.drawImage(canvas,0,-168)
  fs.writeFileSync('trio/'+name+(100+n)+'.png',crop.toBuffer('image/png'))
 }
}
// Solo companions keep each performance readable.
act('tizara');right(47)
await clip('Latido',104,n=>n<25?1:0)
assert.ok(game.state.door)
right(91);act('inspect');right(44);act('inspect');act('offer');right(91);act('inspect')
act('tizara');act('rumbar');right(14)
await clip('Brasero',72,n=>{if(n===38)act('tilt');return n<28?1:0})
assert.ok(game.state.lit)
act('rumbar');right(65);act('fight');until(s=>s.phase==='battle')
for(let n=0;n<1200&&game.state.phase==='battle';n++){act(game.state.recommendation);tick(0)}
assert.ok(game.state.won)
right(92);act('inspect');act('light');act('continue');act('tizara');act('rumbar')
left(9);act('inspect');left(9);act('inspect');left(24)
await clip('Flor',80,n=>{if(n===34)act('inspect');return n<18?1:0})
assert.ok(game.state.secret)
