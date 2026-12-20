// Bake a mechanical four-foot gait. Each foot owns its own contact track.
const sharp=require('sharp'),path=require('node:path');
process.chdir(path.resolve(__dirname,'../..'));
const source='art-source/characters/nimbo.png';
const raw={width:240,height:240,channels:4};
async function cell(i){
  const data=await sharp(source).extract({left:i%4*240,top:Math.floor(i/4)*240,width:240,height:240}).ensureAlpha().raw().toBuffer();
  for(let p=0;p<data.length;p+=4){
    const peak=Math.max(data[p],data[p+2]);
    if(data[p+1]>peak+14)data[p+3]=0;
    data[p+1]=Math.min(data[p+1],peak);
  }
  return data;
}
async function exportRow(frames,name){
  const tiles=[];
  for(const [i,data] of frames.entries()){
    const {data:cut,info}=await sharp(data,{raw}).trim({threshold:1}).png().toBuffer({resolveWithObject:true});
    const {width,height}=await sharp(cut).metadata();
    const w=Math.round(width*.34),h=Math.round(height*.34);
    const rgba=await sharp(cut).resize(w,h,{fit:'fill'}).sharpen().raw().toBuffer();
    for(let p=3;p<rgba.length;p+=4)rgba[p]=rgba[p]<125?0:255;
    // The shell, not a moving toe, determines the horizontal pivot.
    tiles.push({input:rgba,raw:{width:w,height:h,channels:4},left:i*80+(name.endsWith("-walk")?Math.round(40-(121+info.trimOffsetLeft)*.34):Math.round((80-w)/2)),top:80-h});
  }
  await sharp({create:{width:80*frames.length,height:80,channels:4,background:'#00000000'}}).composite(tiles).png().toFile('web/assets/'+name+'.png');
}
async function build(){
  const poses=await Promise.all([0,1,2,7,4,5,3,6].map(cell));
  await exportRow(poses,'nimbo');
  const gait=[],base=poses[0];
  for(let i=0;i<16;i++){
    const out=Buffer.alloc(base.length);
    const bob=[0,2,3,1,-1,-3,-3,-2][i%8];
    const put=(x,y,c)=>c.copy(out,4*(240*y+x),0,4);
    const pixel=(x,y)=>base.subarray(4*(240*y+x),4*(240*y+x+1));
    // Alternate diagonal pairs. 1.5 px of travel per contact sample at native scale.
    for(const [hip,phase,near] of [[81,8,false],[171,0,false],[46,0,true],[121,8,true]]){
      const t=(phase+i)%16;
      const step=t<=8?6-1.5*t:[-6,-5,-3,0,3,5,6][t-9];
      const x=hip+Math.round(step/.34),y=210-(t<=8?0:[4,9,13,15,13,9,4][t-9]);
      for(let j=0;j<=20;j++){
        const cx=hip+Math.round((x-hip)*j/20),cy=Math.round((177+bob)*(1-j/20)+(y-17)*j/20);
        for(let k=-9;k<=9;k++)put(cx+k,cy,Buffer.from(Math.abs(k)>6?'21112aff':near?'693758ff':'462445ff','hex'));
      }
      for(let v=0;v<17;v++)for(let u=0;u<37;u++){
        const c=Buffer.from(pixel(23+u,194+v));
        if(!c[3])continue;
        if(!near)for(let k=0;k<3;k++)c[k]*=.60;
        put(x-18+u,y-16+v,c);
      }
    }
    // A rigid shell rides the suspension, without stretching the engraved plates.
    for(let y=0;y<188;y++)for(let x=0;x<240;x++){
      const c=pixel(x,y);
      if(c[3])put(x,y+bob,c);
    }
    gait.push(out);
  }
  await exportRow(gait,'nimbo-walk');
}
build().catch(error=>{console.error(error);process.exitCode=1});
