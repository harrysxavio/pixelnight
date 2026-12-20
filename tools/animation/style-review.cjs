// Review actual pixels at native scale and 3x. This diagnostic never approves art.
// Run from the repository root. Output goes to a new file to protect sources.
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const fs=require('node:fs')
const [mode,path,out,frame='0']=process.argv.slice(2)
async function run(){
 if(!['actor','object','scene'].includes(mode)||!path||!out||!out.endsWith('.png'))throw Error('actor|object|scene input.png new-output.png [frame]')
 const [candidate,canon,hero,trail,ruins]=await Promise.all([path,'docs/Canon.png','web/assets/hero-ember.png','web/assets/trail.png','web/assets/ruins.png'].map(p=>loadImage(p)))
 const scene=mode==='scene',i=Number(frame)
 if(scene?(candidate.width!==410||candidate.height!==502||i!==0):
   (candidate.height!==80||candidate.width%80||!Number.isInteger(i)||i<0||i*80>=candidate.width))throw Error('Expected 410x502 scene or valid zero-based 80x80 cell in horizontal strip')
 const c=createCanvas(852,scene?574:620),g=c.getContext('2d')
 g.imageSmoothingEnabled=false
 function box(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function label(s,x,y){g.font='bold 15px sans-serif';g.fillStyle='#ffdc9d';g.fillText(s,x,y)}
 function cel(img,n,x,y,k=1){g.drawImage(img,n*80,0,80,80,x,y,k*80,k*80)}
 box(0,0,c.width,c.height,'#101426')
 if(!scene){
  // Standardize the cell, not the visible size of the subject.
  const a=createCanvas(80,80).getContext('2d')
  a.drawImage(candidate,i*80,0,80,80,0,0,80,80)
  const rgba=a.getImageData(0,0,80,80).data
  let opaque=0,clear=0
  for(let j=3;j<rgba.length;j+=4){opaque+=rgba[j]>127;clear+=rgba[j]===0}
  if(!opaque||!clear)throw Error('Empty cell or missing transparent background')
  label('01   /   Referencias a escala real',16,25)
  for(let j=0;j<3;j++)cel(canon,j,18+j*96,41)
  cel(hero,48,316,41);cel(candidate,i,447,41)
  label('Propuesta',449,25)
  box(581,39,94,86,'#28253a');box(696,39,94,86,'#eed5b6')
  cel(candidate,i,588,42);cel(candidate,i,703,42)
  label('02   /   Detalle 3×     ·     Rúmbar, Tizara, Velaria y propuesta',16,157)
  for(let j=0;j<4;j++)cel(j===3?candidate:canon,j===3?i:j,j*211-13,163,3)
  label('03   /   Prueba de contraste en dos fondos   ·   montaje, sin lógica de juego',16,444)
 }else{
  label('Sendero de referencia',10,27);label('Escenario propuesto',432,27)
 }
 for(let j=0;j<2;j++){
  const x=10+422*j,y=scene?43:458
  const bg=j?(scene?candidate:ruins):trail
  if(scene)g.drawImage(bg,x,y)
  else g.drawImage(bg,0,214,410,148,x,y,410,148)
  const base=scene?355:132
  cel(hero,48,x+130,y+base-80)
  cel(canon,1,x+45,y+base-80)
  cel(scene?canon:candidate,scene?0:i,x+225,y+base-80)
 }
 fs.writeFileSync(out,c.toBuffer('image/png'),{flag:'wx'})
}
run().catch(err=>{console.error(err.message);process.exitCode=1})
