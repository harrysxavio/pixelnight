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
// Complete a fresh route and reload each victory without touching browser storage.
let save
const storage={getItem:()=>save,setItem:(_,data)=>{save=data}}
const game=createAdventure(storage),act=id=>game.act(id),step=axis=>game.tick(.05,axis)
const right=()=>game.tick(8,1), inspect=()=>act('inspect')
const canvas=createCanvas(410,502),draw=await createWorld(canvas)
fs.mkdirSync('audit',{recursive:true})
function capture(name){
 draw(game.state)
 const crop=createCanvas(410,200)
 crop.getContext('2d').drawImage(canvas,0,-190)
 fs.writeFileSync('audit/'+name+'.png',crop.toBuffer('image/png'))
}
function fight(){
 const room=game.state.room
 assert.equal(game.state.phase,'prepare')
 act('fight')
 // Observe wind-up, contact and recovery. Use the indicated defense to conserve health across rooms.
 game.tick(1.85)
 for(let n=0;n<56;n++){if(n===28)act(game.state.recommendation);step(0);capture(room+(100+n))}
 for(let n=0;n<1400&&game.state.phase==='battle';n++){act(game.state.recommendation);step(0)}
 assert.equal(game.state.defeated,true,room)
 assert.equal(game.state.enemy,0)
 game.tick(1.3)
 capture(room+'-clear')
 const replay=createAdventure(storage)
 replay.act('load')
 assert.equal(replay.state.room,room)
 assert.equal(replay.state.enemy,0)
 assert.equal(replay.state.defeated,true)
 console.log(room,'victory and reload')
}
right();inspect();right();inspect();act('offer');right();inspect()
right();act('tilt');right();fight()
right();inspect();act('light');act('continue');inspect()
right();inspect();act('two');right();inspect()
right();inspect();right();fight()
right();capture('captive');inspect();game.tick(1.3);capture('released');inspect()
right();fight();right();inspect()
right();capture('seal');inspect();game.tick(1.3);capture('broken');right();fight()
right();inspect();game.tick(1.3);capture('altar')
assert.equal(game.state.shrineDone,true)
act('duel');act('fight');assert.equal(game.state.phase,'battle');act('flee')
assert.equal(game.state.enemy,0)
assert.equal(game.state.shrineDone,true)
