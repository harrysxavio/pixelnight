// Render the real adventure and world modules into isolated PNG evidence.
import {createRequire} from 'node:module';
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import fsSync from 'node:fs';
import {createAdventure, SAVE_KEY} from '../../web/adventure.mjs';
import {createWorld} from '../../web/world.mjs';
const {createCanvas,Image}=createRequire(import.meta.url)('@napi-rs/canvas');

// Canvas Image accepts file buffers; the game loader uses browser-style file URLs.
class LocalImage extends Image {
  set src(value) {
    const file=new URL(String(value));
    super.src=fsSync.existsSync(file)?fsSync.readFileSync(file):Buffer.from([]);
  }
}
globalThis.Image = LocalImage;

const output = new URL('../../docs/evidence/ice-cave/', import.meta.url);
const initial = {
  version:1, room:'ruins', x:8, hp:5, party:['rumbar','tizara','velaria'],
  flower:false, door:true, lit:true, won:true, rescued:true, secret:false,
  choice:'untie', complete:false,
  expansion:{groveChallenge:false,groveDefeated:false,groveDone:false,
    shrineChallenge:false,shrineDefeated:false,shrineDone:false,sideDone:false,
    iceTrailFound:false,iceWaited:false,iceOffered:false,iceBonded:false,
    iceGuardLearned:false,iceBreathLearned:false,workshopFound:false,bitoRepaired:false},
  equipped:{rumbar:0,tizara:0,velaria:0},
};
const memory = new Map([[SAVE_KEY,JSON.stringify(initial)]]);
const game=createAdventure({getItem:key=>memory.get(key)??null,
  setItem:(key,value)=>memory.set(key,value),removeItem:key=>memory.delete(key)});
game.act('load');
const canvas=createCanvas(410,502);
const draw=await createWorld(canvas);
await fs.mkdir(output,{recursive:true});
const frames=[];
async function capture(name, hold=1, axis=0) {
  for(let i=0;i<hold;i++){
    game.tick(axis ? .06 : .12,axis);
    draw(game.state,false,axis);
    const file=new URL(`${name}-${String(i+1).padStart(2,'0')}.png`,output);
    await fs.writeFile(fileURLToPath(file),canvas.toBuffer('image/png'));
    frames.push(fileURLToPath(file));
  }
}
function approach(target) {
  for(let i=0;i<1000&&Math.abs(game.state.x-target)>.05;i++) game.tick(.01,Math.sign(target-game.state.x));
}

// Follow the public game actions from the ruins through the optional detour.
approach(18); game.act('inspect'); await capture('01-frost-trail',2);
game.act('inspect'); approach(45); await capture('02-cave-arrival',4);
game.act('inspect'); await capture('03-hatchling-afraid',3);
game.act('iceWait'); await capture('04-wait',4);
game.act('inspect'); game.act('iceOffer'); await capture('05-lantern-offer',11);
game.act('inspect'); game.act('iceInvite'); await capture('06-bond',11);
game.act('tizara'); game.act('frost');
await capture('07-companion-joins',6);
game.act('inspect'); await capture('08-glacial-mantle',10);
game.act('inspect'); await capture('09-ice-needles',10);
await capture('10-follow',26,1);

console.log(JSON.stringify({frames:frames.length,room:game.state.room,party:game.state.party,
  level:game.state.levels.frost,learned:[game.state.iceGuardLearned,game.state.iceBreathLearned],
  dimensions:[canvas.width,canvas.height],first:frames[0],last:frames.at(-1)}));
