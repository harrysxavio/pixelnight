// Eight full gait cells and six wing phases, three wingbeats per second.
const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
;(async()=>{
 const sheets=await Promise.all(['rumbar-stride','tizara-stride','trio-actions'].map(n=>loadImage('web/assets/'+n+'.png')))
 const canvas=createCanvas(576,180),g=canvas.getContext('2d')
 g.imageSmoothingEnabled=false
 fs.mkdirSync('trio',{recursive:true})
 for(let n=0;n<40;n++){
  g.fillStyle='#19182e';g.fillRect(0,0,576,180)
  for(let i=0;i<3;i++){
   const x=i*192
   g.fillStyle='#302e49';g.fillRect(x+2,3,188,174)
   g.fillStyle='#171529';g.beginPath();g.ellipse(x+96,155,i===2?22:50,5,0,0,7);g.fill()
   const f=i===2?[8,9,10,11,10,9][Math.floor(n*.9)%6]:Math.floor(n*.4)%8
   g.drawImage(sheets[i],f*80,0,80,80,x+16,i===2?-10+Math.round(6*Math.sin(n*Math.PI/10)):-5,160,160)
  }
  fs.writeFileSync('trio/Paso'+(100+n)+'.png',canvas.toBuffer('image/png'))
 }
})()
