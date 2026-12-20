// Motion proof from runtime textures, one shared camera scale.
const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
;(async()=>{
const names=['rumbar','tizara','velaria','luma','mora','warden','luma-walk']
const imgs=await Promise.all(names.map((n,i)=>loadImage('web/assets/'+n+(i<3?'-walk':'')+'.png')))
const c=createCanvas(600,400),g=c.getContext('2d');g.imageSmoothingEnabled=false
for(let t=0;t<80;t++){
g.fillStyle='#111327';g.fillRect(0,0,600,400)
for(let i=0;i<6;i++){
let x=i%3*200,y=Math.floor(i/3)*200
g.fillStyle='#252641';g.fillRect(x+3,y+3,194,194)
g.fillStyle='#14152b';g.beginPath();g.ellipse(x+100,y+147,48,5,0,0,7);g.fill()
let f=Math.floor(t*.8)%16,j=i
if(i===3){if(t<24){j=6;f=Math.floor(t*16/24)}else f=[0,0,0,1,6,6,1,0,0,1,7,7,1,0][Math.floor((t-24)/4)]}
if(i===4)f=[0,1,2,3,4,5][Math.floor(t*.45)%6]
if(i===5)f=[0,0,0,1,2,2,3,1,0,0][Math.floor(t/4)%10]
g.drawImage(imgs[j],80*f,0,80,80,x+20,y-5-(i===2||i===4?12+Math.round(4*Math.sin(t*Math.PI/10)):0),160,160)
g.fillStyle='#ffdb9c';g.textAlign='center';g.font='bold 15px sans-serif';g.fillText(['RÚMBAR','TIZARA','VELARIA','LUMA','MORA','GUARDIÁN'][i],x+100,y+181)
}
fs.writeFileSync('guild'+(100+t)+'.png',c.toBuffer('image/png'))
}
})()