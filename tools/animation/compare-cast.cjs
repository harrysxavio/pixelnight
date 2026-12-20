// Compare every actor at the same scale. Read the actual game sheets without changing them.
const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
;(async()=>{
 const dir=process.argv[2]||'web/assets'
 const names=fs.readdirSync(dir).filter(n=>n.endsWith('.png')&&!n.includes('-')&&n!=='hero.png')
 const sprites=[['Brasa',await loadImage(dir+'/hero-ember.png'),12]]
 for(const file of names){
  const im=await loadImage(dir+'/'+file.replace(/^(luma|mora|warden)\.png$/,'$1-lit.png'))
  if(im.width===640&&im.height===80)sprites.push([file.slice(0,-4),im,0])
 }
 const c=createCanvas(900,Math.ceil(sprites.length/3)*312),g=c.getContext('2d')
 g.imageSmoothingEnabled=false
 g.fillStyle='#111327';g.fillRect(0,0,c.width,c.height)
 sprites.forEach(([name,im,index],i)=>{
  const x=i%3*300,y=Math.floor(i/3)*312
  g.fillStyle='#272841';g.fillRect(x+6,y+6,288,300)
  g.fillStyle='#62536a';g.fillRect(x+28,y+251,244,1)
  g.drawImage(im,index*80,0,80,80,x+30,y+11,240,240)
  g.fillStyle='#ffdb9c';g.font='bold 18px sans-serif';g.textAlign='center';g.fillText(name.toUpperCase(),x+150,y+284)
 })
 fs.writeFileSync('Elenco.png',c.toBuffer('image/png'))
})()