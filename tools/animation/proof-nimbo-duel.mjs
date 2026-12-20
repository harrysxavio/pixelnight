// Generate an isolated clip with the watch renderer at its normal scale.
import {createRequire} from 'node:module';
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
const {createCanvas, Image} = createRequire(import.meta.url)('@napi-rs/canvas');

// Resolve the browser-style image URLs used by the real renderer from project assets.
class LocalImage extends Image {
  set src(value) {
    const file = new URL(String(value));
    super.src = fsSync.existsSync(file) ? fsSync.readFileSync(file) : Buffer.from([]);
  }
}
globalThis.Image = LocalImage;
const canvas=createCanvas(410,502);
import {trial,duelRenderer} from '../../web/nimbo-duel.mjs';
const render=await duelRenderer(canvas);
const out=process.argv[2]||'nimbo-duel';
await fs.mkdir(out,{recursive:true});
for(let slot=0;slot<3;slot++){
 const game=trial(slot);
 for(let frame=0;frame<36;frame++){
   render(slot,game.state);
   await fs.writeFile(out+'/'+slot+'-'+String(frame).padStart(2,'0')+'.png',canvas.toBuffer('image/png'));
   game.tick(1/15);
 }
}
