// Four full silhouettes per species. Keep all pixels inside the chosen cell.
const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
;(async()=>{
 const im=await loadImage('art-source/trio.png')
 const src=createCanvas(im.width,im.height).getContext('2d')
 src.drawImage(im,0,0)
 const rgba=src.getImageData(0,0,im.width,im.height).data
 const out=createCanvas(960,80),g=out.getContext('2d')
 // Explicit gutters preserve the breath at the snout and isolate the raised tail.
 const edges=[[0,160,329,500,670],[0,152,321,466,670],[0,150,316,507,670]]
 const scales=[.54,.54,.54,.54,.48,.48,.48,.45,.39,.39,.39,.39]
 for(let i=0;i<12;i++){
  const row=Math.floor(i/4),col=i%4,k=im.width/670
  let l=im.width,t=im.height,r=0,b=0
  for(let y=Math.round([0,155,320][row]*k);y<Math.min(im.height,[155,320,503][row]*k);y++){
   for(let x=Math.round(edges[row][col]*k);x<Math.round(edges[row][col+1]*k);x++){
    if(rgba[(y*im.width+x)*4+3]<120)continue
    l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
   }
  }
  const w=Math.round((r-l+1)*scales[i]/k),h=Math.round((b-t+1)*scales[i]/k)
  const dx=Math.round((80-w)/2)+[0,0,-2,0,0,0,-2,0,0,0,0,0][i]
  const dy=row===2?[21,34,37,36][col]:80-h
  if(dx<0||dx+w>80||dy<0||dy+h>80)throw Error([i,w,h,dx,dy].join())
  g.drawImage(im,l,t,r-l+1,b-t+1,i*80+dx,dy,w,h)
 }
 fs.writeFileSync('web/assets/trio-actions.png',out.toBuffer('image/png'))
})()

// Align on the ear/eye mass, not the leading toe or the flame tip.
// Each row contains a half stride. Mirror the complete cell for left travel.
;(async()=>{
 const im=await loadImage('art-source/pasos.png')
 const bottoms=[126,129,130,128,128,128,128,128,128,129,128,126,130,129,130,129]
 const eyeX=[119,119,117,121,123,121,119,119,124,123,122,123,122,122,123,123]
 for(let j=0;j<2;j++){
  const c=createCanvas(640,80),g=c.getContext('2d')
  const scale=j===0?.455:.496
  for(let n=0;n<8;n++){
   const index=j*8+n
   const dx=Math.round((j===0?57:60)-eyeX[index]*scale)
   const dy=Math.round(80-bottoms[index]*scale)
   g.save()
   g.beginPath();g.rect(n*80,0,80,80);g.clip()
   g.drawImage(im,n%4*256,Math.floor(index/4)*256,256,256,n*80+dx,dy,scale*160,scale*160)
   g.restore()
  }
  fs.writeFileSync('web/assets/'+(j?'tizara':'rumbar')+'-stride.png',c.toBuffer('image/png'))
 }
})()
