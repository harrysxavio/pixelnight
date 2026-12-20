// Extract complete poses. Keep the wolf's paws on the ground and moth head steady.
const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
;(async()=>{
 const im=await loadImage('art-source/rivals.png'),s=im.width/720
 const c=createCanvas(960,80),g=c.getContext('2d')
 for(let i=0;i<12;i++){
  const row=Math.floor(i/4),col=i%4
  const size=[.46,.46,.45,.46,.47,.47,.47,.47,.44,.44,.44,.44][i]
  const y=[151,148,136,148,307,307,310,313,502,502,502,502][i]
  const x=[99,90,90,91,93,90,86,86,90,90,90,90][i]
  const top=[0,167,327][row],bottom=[165,325,528][row]
  g.save();g.beginPath();g.rect(i*80,0,80,80);g.clip()
  g.drawImage(im,col*180*s,top*s,180*s,(bottom-top)*s,i*80+40-x*size,80-(y-top)*size,180*size,(bottom-top)*size)
  g.restore()
 }
 fs.writeFileSync('web/assets/rivals.png',c.toBuffer('image/png'))
})()
