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
const names=['Rumbar','Tizara','Velaria','Luma','Mora','Guardian','LumaViaje']
fs.mkdirSync('proof',{recursive:true})
for(const [j,name] of names.entries()){
 const world=createCanvas(410,502),draw=await createWorld(world)
 const room=['trail','ruins','grove','ford','hollow','causeway','ford'][j],id=j===6?'luma':name.toLowerCase()
 const out=createCanvas(370,174),g=out.getContext('2d')
 for(let n=0;n<80;n++){
  const time=n/20, traveling=(j<3||j===6)&&n<47,cast=j<3&&n>=50&&n<68
  const x=j<3||j===6?25+Math.min(n,46)*.75:j===5?53:38
  draw({room,x,befriended:j===6,party:j<3||j===6?[id]:[],time,phase:cast?'battle':'explore',cast:cast?id+':0':'',progress:cast?(n-50)/18:0,
   warning:false,enemy:4,flower:true,lit:true,rescued:true,fx:''},false,traveling?1:0)
  g.drawImage(world,[12,26,26,25,25,40,12][j],205,370,174,0,0,370,174)
  fs.writeFileSync('proof/'+name+(100+n)+'.png',out.toBuffer('image/png'))
 }
}