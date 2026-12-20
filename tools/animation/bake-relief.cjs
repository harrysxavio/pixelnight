// Bake a directional relief pass into a second atlas. Original silhouettes remain authoritative.
const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
;(async()=>{
for(const name of ['luma','luma-walk','mora','warden']){
 const src=await loadImage('web/assets/'+name+'.png'),w=src.width
 const g=createCanvas(w,80).getContext('2d')
 g.drawImage(src,0,0)
 const frame=g.getImageData(0,0,w,80),data=frame.data,raw=data.slice()
 // Estimate surface slopes from nearby boundaries of the same material inside a single cell.
 for(let y=0;y<80;y++)for(let x=0;x<w;x++){
  const j=4*(y*w+x),[r,b,c,a]=raw.subarray(j,j+4)
  if(!a||Math.max(r,b,c)<56)continue
  function depth(dx,dy){
   for(let d=1;d<=9;d++){
    let u=x+dx*d,v=y+dy*d,k=4*(v*w+u)
    if(u<0||v<0||v>=80||Math.floor(u/80)!==Math.floor(x/80)||!raw[k+3]||Math.abs(r-raw[k])+Math.abs(b-raw[k+1])+Math.abs(c-raw[k+2])>58)return d
   }
   return 10
  }
  const up=depth(0,-1),down=depth(0,1),left=depth(-1,0),right=depth(1,0)
  const slope=(down-up)/(down+up)+.56*(right-left)/(right+left)
  const edge=(up===1&&down>2?1:0)+(left===1&&right>2?.45:0)
  const spec=name==='warden'?1.25:.85
  const m=1+Math.round(slope*5)*.065-(down===1?.16:0)
  const rim=edge*spec
  data[j]=r*m+rim*43
  data[j+1]=b*m+rim*39
  data[j+2]=c*m+rim*54+Math.max(0,1-m)*39
 }
 g.putImageData(frame,0,0)
 fs.writeFileSync('web/assets/'+name+'-lit.png',g.canvas.toBuffer('image/png'))
}
})()