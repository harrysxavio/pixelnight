// Export authored cells, stripping the chroma background before downsampling.
const sharp=require('sharp'), path=require('node:path');
process.chdir(path.resolve(__dirname,'../..'));
(async()=>{
 const frames=[];
 for(let i=0;i<16;i++){
  const raw={width:200,height:200,channels:4};
  const data=await sharp('art-source/characters/nival.png').extract({left:i%4*200,top:Math.floor(i/4)*200,width:200,height:200}).ensureAlpha().raw().toBuffer();
  for(let p=0;p<data.length;p+=4){
   const peak=Math.max(data[p],data[p+2]);
   if(data[p+1]>peak+16)data[p+3]=0;
   data[p+1]=Math.min(data[p+1],peak);
  }
  const cut=await sharp(data,{raw}).trim({threshold:1}).png().toBuffer();
  const {width,height}=await sharp(cut).metadata();
  // Use one scale for crouching, rising and walking. Anchor soles to the baseline.
  const w=Math.round(width*.416),h=Math.round(height*.416);
  const rgba=await sharp(cut).resize(w,h,{fit:'fill'}).sharpen().raw().toBuffer();
  for(let p=3;p<rgba.length;p+=4)rgba[p]=rgba[p]<125?0:255;
  frames.push({input:rgba,raw:{width:w,height:h,channels:4},left:Math.round((80-w)/2),top:80-h});
 }
 const row=ids=>sharp({create:{width:80*ids.length,height:80,channels:4,background:'#00000000'}}).composite(ids.map((id,i)=>({...frames[id],left:frames[id].left+80*i}))).png();
 for(const file of ['frost','frost-dragon'])await row(file==='frost'?[4,5,6,7,0,1,2,3]:[0,1,2,3,4,5,6,7]).toFile('web/assets/'+file+'.png');
 // Eight key drawings held for two distance samples each.
 await row(Array.from({length:16},(_,i)=>8+(i>>1))).toFile('web/assets/frost-walk.png');
 // Backdrop renders at y=-28 with height 542. Align the ledge with y=355.
 await sharp('art-source/scenes/icecave.png').extract({left:0,top:0,width:480,height:542}).resize(410,502,{fit:'fill'}).removeAlpha().png({palette:true,colours:256}).toFile('web/assets/icecave.png');
})();
