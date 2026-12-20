// Generate an isolated clip with the watch renderer at its normal scale.
import {createRequire} from 'node:module';
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import fsSync from 'node:fs';
import {createWorld} from '../../web/world.mjs';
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
const draw=await createWorld(canvas, ['hero-ember','hero','ember-actions','trail','flower','shield','nimbo','nimbo-walk'],1.16);
const out=process.argv[2]||'nimbo-frames';
await fs.mkdir(out,{recursive:true});
const s={room:'trail',x:24,party:['nimbo'],time:0,phase:'explore',flower:true,door:false,enemy:0,cast:''};
let index=0;
// Each action plays once. Round trip returns to the original position.
for(const [fx,dir,n] of [['',0,8],['',1,40],['nimbo-look',0,17],['guard',0,17],['nimbo-greet',0,17],['',-1,40],['',0,10]]){
  for(let i=0;i<n;i++){
    s.time+=1/16;
    s.fx=fx;s.progress=fx?i/(n-1):0;s.x+=dir*20/16;
    draw(s,false,dir);
    await fs.writeFile(out+'/'+String(index++).padStart(3,'0')+'.png',canvas.toBuffer('image/png'));
  }
}
