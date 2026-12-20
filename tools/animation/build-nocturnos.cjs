// Rebuild the illustrated encounter cels with Node and @napi-rs/canvas.
const {loadImage,createCanvas}=require('@napi-rs/canvas'),fs=require('fs')
;(async()=>{
 const src=await loadImage(process.argv[2]||'art-source/nocturnos.png')
 const w=src.width,h=src.height,ctx=createCanvas(w,h).getContext('2d')
 ctx.drawImage(src,0,0)
 const rgba=ctx.getImageData(0,0,w,h),d=rgba.data,labels=new Int32Array(w*h),parts=[]
 // Islands instead of a blind grid cut: Mora extends one wing across a cell boundary.
 let id=0
 for(let j=0;j<w*h;j++){
  if(labels[j]||d[j*4+3]<110)continue
  const q=[j];labels[j]=++id
  let l=w,r=0,t=h,b=0
  for(let k=0;k<q.length;k++){
   const a=q[k],x=a%w,y=Math.floor(a/w)
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
   for(const z of [a-1,a+1,a-w,a+w])if(!labels[z]&&d[z*4+3]>=110){labels[z]=id;q.push(z)}
  }
  if(q.length>4000)parts.push({id,l,t,width:r-l+1,height:b-t+1,key:4*Math.floor((t+b)*2/h)+Math.floor((l+r)*2/w)})
 }
 parts.sort((a,b)=>a.key-b.key)
 if(parts.length!==16||parts.some((p,i)=>p.key!==i))throw Error(JSON.stringify(parts))
 const cuts=parts.map(({id,l,t,width,height})=>{
  const a=createCanvas(width,height).getContext('2d'),px=a.createImageData(width,height)
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const z=(t+y)*w+l+x
   if(labels[z]===id)px.data.set(d.subarray(4*z,4*z+4),4*(y*width+x))
  }
  a.putImageData(px,0,0);return a.canvas
 })
 function strip(name,order){
  const c=createCanvas(80*order.length,80),g=c.getContext('2d')
  order.forEach((n,i)=>{
   const a=cuts[n],scale=n<4?0.21:n<8?.208:n<12?.239:.25
   const W=Math.round(a.width*scale),H=Math.round(a.height*scale)
   if(W>80||H>80)throw Error([n,W,H].join(','))
   const x=Math.round((80-W)/2)+(n>=8&&n<12?[0,0,0,-5][n-8]:0)
   g.drawImage(a,i*80+x,80-H,W,H)
  })
  fs.writeFileSync('web/assets/'+name+'.png',c.toBuffer('image/png'))
 }
 strip('luma',[4,6,0,1,2,3,5,7])
 strip('luma-walk',Array.from({length:16},(_,i)=>Math.floor(i/4)))
 strip('mora',[11,10,9,8,9,10,8,11])
 strip('warden',[12,13,14,15,14,13,14,15])
})()