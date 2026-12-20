// Original 80px cel drawings. Coordinates are relative to the waist and floor.
const {createCanvas,Path2D,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
// Draw close-ups directly from paths. The default export stays at native game size.
;(async()=>{
// One painted profile follows the original stabilized neck, including action cels.
const portrait=await loadImage('art-source/brasa.png')
const scale=process.argv.includes('--portrait')?3:1, cell=80*scale
const N=48, sheet=createCanvas(cell*(N+2),cell),frames=[],{sin,cos,PI}=Math
for(let i=0;i<N+4;i++){
const idle=i>=N,p=idle?PI/2:i*2*PI/N,c=createCanvas(cell,cell),g=c.getContext('2d')
g.scale(scale,scale);g.translate(40,80)
// Material ramps follow each drawing, never the screen.
function ramp(x,y,u,v,...colors){
 const a=g.createLinearGradient(x,y,u,v)
 colors.forEach((color,n)=>a.addColorStop(n/(colors.length-1),color))
 return a
}
const ink='#211929',gold='#edab57',shine='#ffe69e',skin='#ffbe8a'
function shape(s,color,w=0,edge=ink){let a=new Path2D(s);g.fillStyle=color;g.fill(a);if(w){g.lineWidth=w;g.strokeStyle=edge;g.stroke(a)}}
function dot(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function line(x,y,u,v,r,color){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=color;g.lineCap='round';g.lineWidth=r;g.stroke()}
const inspect=i===50, react=i===51
const hip=inspect?-18:idle?-26:-26+1.15*cos(2*p-.82),sw=idle?0:cos(p-.18)
// Heel rolls to sole and then toe. The contact advances exactly one pixel per cel in local space.
function leg(near){
let t=(i+(near?0:24))%48,a=0,x=12-t,y=-4
if(t<3){a=-.22*(1-t/3);x=9-t+3*cos(a)+4*sin(a);y=3*sin(a)-4*cos(a)}
if(t>14){a=.92*((t-14)/14)**1.6;x=20-t-8*cos(a)+4*sin(a);y=-8*sin(a)-4*cos(a)}
if(t>28){
// Hermite-like swing through the three key heights, keeping the trailing toe clear.
let k=(t-28)/20
x=-9.66+(11.05+9.66)*k*k*(3-2*k)-8*k*(1-k)**2+25*k*k*(1-k)
a=.92-1.14*(1-cos(PI*k))/2
y=-8.8+4.24*k-3.4*sin(PI*k)
}
if(idle){x=near?4:-6;y=-4;a=0}
let u=inspect?(near?10:-5):x*.5+2+1.4*sin(t*PI/24)+Math.max(0,(-y-5)*.66),v=hip*.5+y*.5
const dark=near?'#654040':'#382537',mid=near?'#986045':'#563743'
line(0,hip,u,v,10,ink);line(u,v,x,y,8,ink);line(0,hip,u,v,8,dark);line(u,v,x,y,6,mid)
line(1,hip,u+1,v,4,mid)
g.save();g.translate(x,y);g.rotate(a)
shape('M-3 -3 Q0 -5 3 -2 L4 0 Q9 -1 8 3 L-3 3Z',dark,1.4)
shape('M-2 -2 L2 -2 L4 1 L7 1 L7 2 L-2 2Z',mid)
line(-3,3.4,7.6,3.4,1,ink);g.restore()
line(u-3.6,v+1,u+3.6,v-1,3.4,dark);line(u-3,v,u+3,v-1,1,near?gold:'#94604c')
}
leg(false)
const lift=inspect?8:react?0:idle?i-48:1.12*cos(2*p-.82),sway=inspect?3:react?-3:idle?0:.77*sin(p)
g.save();g.translate(sway,lift)
// Folds fan from the clasp. Only the trailing edge lags the walk.
let f=idle?0:2.3*sin(2*p-1.5)+1.1*sin(p),e=idle?0:2*cos(2*p-1)
shape('M2 -47 Q-13 -47 -19 -35 Q-23 -29 '+(-30+e)+' '+(-27+f)+' Q-28 -19 -21 '+(-16+f)+' Q-14 -24 1 -22Z',ramp(-22,-35,-15,-22,'#995674','#613952','#29213e'),1.4)
shape('M-6 -43 Q-16 -29 -27 '+(-25+f)+' L-23 '+(-20+f)+' Q-22 -26 -6 -31Z','#854560')
shape('M-19 -21 Q-15 -32 -6 -35 L-7 -27Z','#552334')
// Stitched border and two trailing scarf points follow the existing cloth phase.
shape(`M-29 ${-26+f} Q-19 -31 -12 -39 L-18 -29 L-26 ${-22+f}`,'#f07b42')
shape(`M-29 ${-26+f} l5 4 1 -5 4 1 1 -5 4 1`,'#bf4731',1.15,'#ffbf68')
shape(`M-4 -46 Q-20 ${-49+f} -31 ${-39+f} l6 0 -2 4 Q-14 -43 -3 -40Z`,'#bc432c',1.2)
shape(`M-9 -45 Q-21 ${-47+f} -29 ${-40+f} Q-21 ${-49+f} -9 -45`,'#ff9451')
shape(`M-23 ${-22+f} Q-16 -28 -10 -36 Q-12 -28 -23 ${-22+f}`,'#f48246')
shape(`M-22 ${-17+f} Q-16 -23 -8 -29 L-12 -23Z`,'#431c30')
// Feathered mantle echoes Velaria. Firelight on the stitchwork.
shape(`M-10 -38 Q-17 -26 -29 ${-23+f} L-26 ${-19+f} L-22 ${-22+f} L-22 ${-17+f} Q-13 -24 -10 -38`,ramp(-26,-30,-18,-18,'#aa6471','#673955','#39273e'),.85)
shape(`M-11 -36 Q-18 -26 -29 ${-24+f} Q-19 -25 -11 -36`,'#ffba6d')
line(-23,-23+f,-19,-26+f*.55,1,'#cc815d')
dot(-24,-23+f,.86,'#ffdc90')
// Narrow seam follows the hem, with cooler recessed folds.
shape(`M-28 ${-26+f} Q-21 -28 -14 -35 Q-18 -29 -28 ${-26+f}`,'#e78454')
for(let j=0;j<4;j++)dot(-25+j*2,-24-j*1.1+f*(1-j*.15),.53,'#ffdb92')
// Far sleeve, fingers and hanging lantern.
let L=inspect?20:16+1.9*sw,H=inspect?-28:react?-37:-32+(idle?0:.8*sin(2*p-1))
line(4,-41,L-5,H-2,7,ink);line(4,-41,L-5,H-2,5,'#925841');line(L-5,H-2,L,H,5,ink);dot(L,H,2.4,skin)
g.save();g.translate(L+1,H+1);g.rotate(idle?0:.11*sin(p-.75))
shape('M-3 4 Q0 -4 3 4 L5 6 L4 14 L-4 14 L-5 6Z','#774334',1.3)
shape('M-4 6 L4 6 L3 12 L-3 12Z','#ff921f');dot(0,9,2.6,shine);dot(.4,9,1.5,'#fffce0')
line(-3,7,-2.6,12,.85,'#83432a');line(3,7,2.6,12,.85,'#83432a')
line(-3,5,1,4,.85,'#ffd37c');dot(-1,9,.9,'#fffceb')
line(-4,6,4,6,1,ink);line(-4,13,4,13,1.5,ink);line(-2,4,2,4,1,gold)
shape('M-4 5 L0 2 L4 5Z',ramp(-4,4,4,5,'#914135','#fbb05e','#633244'),.6)
line(0,7,2,10,.65,'#fff3bd');dot(-3,5,.7,shine)
line(-3,14,3,14,.85,'#d78e46');g.restore();g.restore()
leg(true)
g.translate(sway,lift)
// Tunic, travel pouch, brass clasp and pack.
shape('M-6 -45 L5 -46 Q9 -39 7 -34 L10 -26 Q2 -22 -9 -25Z',ramp(-6,-40,8,-28,'#332234','#604041','#9e6648'),1.5)
shape('M1 -42 L6 -42 L7 -27 L3 -27Z','#b7774c')
line(-7,-31,7,-32,3,ink);line(4,-32,6,-32,2,gold)
// Messenger bag, stitched flap and inset brass fastening.
line(5,-42,-10,-30,3,ink);line(5,-42,-10,-30,1.6,'#ab6742')
shape('M-14 -33 L-5 -33 L-3 -25 Q-7 -21 -16 -25Z',ramp(-12,-31,-8,-24,'#472534','#a66139','#663143'),1.2)
shape('M-14 -33 Q-12 -35 -5 -34 L-4 -30 Q-9 -27 -15 -30Z','#af6341',1)
line(-13,-32,-7,-33,.8,'#ecab65');dot(-9,-29,1.5,ink);dot(-9,-29,.9,gold)
g.save();g.translate(-12,-44+(idle?0:sin(2*p-1.7)*.9))
shape('M-6 -3 Q-10 12 -3 13 L4 11 L5 -3Z','#733c35',1.5)
for(let [r,col] of [[7,ink],[5.8,'#ab6947'],[4.5,'#683c36'],[3.4,'#d18b52'],[2.1,'#844832'],[1,'#f3b46b']])dot(-1,0,r,col)
g.restore()
// Leather straps, cloth folds and buckle highlights.
line(-16,-43,-17,-35,2,'#3e2534');line(-15,-43,-16,-35,.8,'#d99154')
for(let j=0;j<3;j++)dot(-13+j*2,-26+.4*j,.5,'#df985c')
shape('M3 -41 L7 -39 L7 -34 L5 -37 L3 -35Z','#d39158')
// Sleeve silhouette bends at a soft elbow.
let ex=-2-4*sw,ey=-36+.6*sw,wx=-1-9*sw,wy=-27-3*sw*sw
// Inspection reaches forward, reaction raises the free hand.
if(inspect){ex=4;ey=-35;wx=10;wy=-29}
if(react){ex=-5;ey=-36;wx=5;wy=-41}
line(-2,-43,ex,ey,9,ink);line(-2,-43,ex,ey,7,ramp(ex-4,ey,ex+4,ey,'#78404a','#ddb184','#ffe4aa'));line(ex,ey,wx,wy,7,ink);line(ex,ey,wx,wy,5,'#433045')
line(ex+.8,ey,wx+.8,wy,3,'#814137')
line(ex+1.6,ey,wx+1.6,wy,1,'#c97643')
line(ex-2,ey,ex+2,ey-1,2,'#ffdfa1');dot(wx,wy,3.4,ink);dot(wx,wy,2.5,skin);dot(wx+.7,wy-.6,1.5,'#ffdfac')
shape('M-12 -47 Q-8 -51 7 -47 L9 -42 Q-3 -45 -12 -34 L-17 -31Z','#ad3e28',1.3)
shape('M-13 -39 Q-6 -48 6 -45 Q-2 -45 -13 -39','#ff9052')
// Scarf wraps below the ear. Keep the same head stabilization as Brasa.
shape('M-10 -49 Q-5 -47 8 -48 L10 -44 L6 -41 L-9 -45Z',ramp(0,-49,0,-41,'#fb9855','#92334c','#632337'),1.3)
shape('M-7 -47 Q2 -45 8 -47 L7 -45 L2 -44Z','#ff8546')
shape('M-11 -47 Q-7 -43 5 -44 Q-3 -40 -11 -43Z','#8c3027')
line(-9,-45,-4,-44,.9,'#f27b42')
line(-10,-39,0,-44,1.2,'#ffc678')
dot(-6,-41,1.45,'#f9b55d')
g.translate(1-sway*.5,idle?0:-.53*cos(2*p-.5))
g.imageSmoothingQuality='high'
shape('M-5 -54 L4 -53 L4 -47 L-5 -46Z','#b96244',1.3)
g.drawImage(portrait,-21,-76,37,32)
shape('M-11 -48 Q-5 -46 4 -48 L7 -46 Q-5 -43 -11 -48Z','#c85439',.75)
dot(5,-46,2.3,ink);dot(5,-46,1.8,gold);dot(5,-46,1.15,'#68cfcf');dot(4.7,-46.4,.55,shine)
frames.push(c)
if(i<50)sheet.getContext('2d').drawImage(c,i*cell,0)
}
// Action poses stay separate to preserve the approved 50-cell walk/idle contract.
if(scale>1){
 // A compact grid avoids the width limit of mobile textures.
 const grid=createCanvas(8*cell,6*cell)
 for(let j=0;j<N;j++)grid.getContext('2d').drawImage(frames[j],j%8*cell,Math.floor(j/8)*cell)
 fs.writeFileSync('Brasa-240.png',grid.toBuffer('image/png'))
} else {
const actions=createCanvas(160,80)
actions.getContext('2d').drawImage(frames[50],0,0)
actions.getContext('2d').drawImage(frames[51],80,0)
fs.writeFileSync('ember-actions.png',actions.toBuffer('image/png'))
fs.writeFileSync('hero-ember.png',sheet.toBuffer('image/png'))

}

})()
