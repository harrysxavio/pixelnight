// Bake a grounded mechanical gait from Bito's illustrated standing cel.
// Legs are telescoping pistons. The runtime selects whole drawings by distance.
const sharp=require('sharp');
const path=require('node:path');
const dir=path.resolve(__dirname,'../../web/assets');
async function build(){
 const src=await sharp(dir+'/bito.png').extract({left:160,top:0,width:80,height:80}).ensureAlpha().raw().toBuffer();
 const pixels=Buffer.alloc(1280*80*4);
 for(let f=0;f<16;f++){
  const put=(x,y,color)=>{if(x>=0&&x<80&&y>=0&&y<80)color.copy(pixels,4*(1280*y+80*f+x),0,4)};
  const sample=(x,y)=>src.subarray(4*(80*y+x),4*(80*y+x+1));
  const bob=[0,1,1,0,-1,-2,-1,0][f%8];
  // At two source pixels per sample, stance travels exactly 16 px in eight samples.
  for(const far of [true,false]){
   const t=(f+(far?8:0))%16;
   const dx=t<=8?8-2*t:[-9,-7,-4,0,4,7,9][t-9];
   const lift=t<=8?0:[2,4,6,7,6,4,2][t-9];
   const hip=far?41:35,ankle=hip+dx;
   for(let y=60+bob;y<71-lift;y++){
    const x=Math.round(hip+dx*(y-60-bob)/(11-lift-bob));
    for(let k=-3;k<=3;k++)put(x+k,y,Buffer.from(['20152dff','503354ff','bd7750ff','ffd586ff','895060ff','482442ff','21162fff'][k+3],'hex'));
   }
   for(let y=60;y<=68;y++)for(let x=19;x<=35;x++){
    const color=Buffer.from(sample(x,y));if(!color[3])continue;
    if(far)for(let j=0;j<3;j++)color[j]*=.72;
    put(ankle+x-26,y+11-lift,color);
   }
  }
  // Keep the lens and tool intact, with a small delayed antenna response.
  for(let y=0;y<59;y++)for(let x=0;x<80;x++){
   const color=sample(x,y);
   if(color[3])put(x+(y<19?Math.round(Math.sin((f-1)*Math.PI/4)*(19-y)/9):0),y+8+bob,color);
  }
 }
 await sharp(pixels,{raw:{width:1280,height:80,channels:4}}).png().toFile(dir+'/bito-walk.png');
}
build().catch(e=>{console.error(e);process.exitCode=1});
