// Review only. Render all four live clips on the same time axis.
const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
;(async()=>{
 const rooms=['ruins','grove','causeway','shrine']
 const labels=['Lobo de sombra','Polilla del Velo','Tenaza de Sal','Campana de Limo']
 const c=createCanvas(828,482),g=c.getContext('2d')
 g.fillStyle='#111526';g.fillRect(0,0,828,482)
 g.fillStyle='#ffe1a5';g.font='bold 17px sans-serif'
 for(let n=0;n<56;n++){
  for(let i=0;i<4;i++){
   const x=2+i%2*414,y=241*Math.floor(i/2)
   if(!n)g.fillText(labels[i],x+10,y+26)
   g.drawImage(await loadImage('audit/'+rooms[i]+(100+n)+'.png'),x,y+37)
  }
  fs.writeFileSync('audit/clip'+(100+n)+'.png',c.toBuffer('image/png'))
 }
 // Each pair shows the same landmark before and after the objective.
 const board=createCanvas(828,738),b=board.getContext('2d')
 b.fillStyle='#111526';b.fillRect(0,0,828,738)
 b.font='bold 16px sans-serif';b.fillStyle='#ffe1a5'
 const pairs=[['causeway112','causeway-clear','Calzada bloqueada','Paso libre'],['seal','broken','Sello intacto','Sello consumido'],['captive','released','Brizna espera el rescate','Brizna liberada']]
 for(const [i,row] of pairs.entries())for(let j=0;j<2;j++){
  const x=2+j*414,y=244*i
  b.fillText(row[j+2],x+10,y+27)
  b.drawImage(await loadImage('audit/'+row[j]+'.png'),x,y+38)
 }
 fs.writeFileSync('Estados.png',board.toBuffer('image/png'))
})()
