// Original 80px cel drawings. Coordinates are relative to the waist and floor.
const {createCanvas,Path2D,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
// Draw close-ups directly from paths. The default export stays at native game size.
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
// Far sleeve, fingers and hanging lantern.
let L=inspect?20:16+1.9*sw,H=inspect?-28:react?-37:-32+(idle?0:.8*sin(2*p-1))
line(4,-41,L-5,H-2,7,ink);line(4,-41,L-5,H-2,5,'#925841');line(L-5,H-2,L,H,5,ink);dot(L,H,2.4,skin)
g.save();g.translate(L+1,H+1);g.rotate(idle?0:.11*sin(p-.75))
shape('M-3 4 Q0 -4 3 4 L5 6 L4 14 L-4 14 L-5 6Z','#774334',1.3)
shape('M-4 6 L4 6 L3 12 L-3 12Z','#ff921f');dot(0,9,2.6,shine);dot(.4,9,1.5,'#fffce0')
line(-3,7,-2.6,12,.85,'#83432a');line(3,7,2.6,12,.85,'#83432a')
line(-3,5,1,4,.85,'#ffd37c');dot(-1,9,.9,'#fffceb')
line(-4,6,4,6,1,ink);line(-4,13,4,13,1.5,ink);line(-2,4,2,4,1,gold)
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
// Sleeve silhouette bends at a soft elbow.
let ex=-2-4*sw,ey=-36+.6*sw,wx=-1-9*sw,wy=-27-3*sw*sw
// Inspection reaches forward, reaction raises the free hand.
if(inspect){ex=4;ey=-35;wx=10;wy=-29}
if(react){ex=-5;ey=-36;wx=5;wy=-41}
line(-2,-43,ex,ey,9,ink);line(-2,-43,ex,ey,7,'#cda68b');line(ex,ey,wx,wy,7,ink);line(ex,ey,wx,wy,5,'#433045')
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
// Night-lit hair silhouette with loose strands, ear and warm bounce light.
shape('M-9 -50 L-15 -53 L-12 -55 Q-17 -56 -17 -61 L-13 -60 L-15 -66 L-10 -65 Q-9 -70 -14 -71 Q-8 -73 -5 -70 L-3 -74 L1 -71 Q6 -74 12 -70 L10 -69 Q16 -67 16 -61 L13 -62 L12 -55 L3 -49 L-4 -47Z',ramp(-4,-72,1,-50,'#65485a','#39263c','#251929'),1.4)
shape('M-14 -65 Q-7 -62 -5 -69 L-3 -72 L0 -69 Q6 -73 11 -70 Q1 -70 -2 -64 Q-6 -60 -14 -65Z','#745065')
shape('M-14 -59 Q-9 -56 -3 -62 Q-3 -55 -10 -55Z','#613342')
shape('M-11 -71 L-6 -70 L-3 -73 L0 -71 Q5 -74 11 -70 Q4 -72 0 -70 L-3 -71 L-5 -68Z','#e6b3a0')
shape('M-3 -53 L0 -59 L8 -65 L12 -62 L12 -56 L14 -54 L12 -53 Q12 -47 5 -48 L1 -50 L0 -47 L-5 -48Z','#d88059',1.25)
shape('M2 -57 L8 -63 L12 -60 L12 -55 L14 -54 L12 -53 Q12 -47 5 -49 L3 -51Z',skin)
shape('M-5 -58 Q1 -63 0 -67 Q12 -72 15 -62 L10 -64 L6 -58 L6 -61 L2 -57 L1 -53 L-1 -57 L-5 -54Z','#312033')
shape('M1 -66 Q7 -71 13 -65 L9 -66 L6 -63 L7 -66 L1 -62Z','#69414a')
// Loose curls pick up cool sky light above the copper reflections.
shape('M-15 -63 Q-7 -64 -4 -70 Q-6 -63 -11 -62 L-8 -62 Q-12 -59 -15 -63','#50304c')
shape('M-12 -66 Q-6 -64 -3 -71 Q-3 -65 -12 -66 M-7 -63 Q-1 -65 1 -70 Q1 -65 -7 -63','#aa7480')
shape('M-13 -58 Q-7 -57 -3 -63 Q-5 -57 -13 -58 M-10 -54 Q-6 -54 -3 -58 L-5 -53Z','#814338')
shape('M-2 -64 Q3 -73 11 -68 Q4 -69 -2 -64 M7 -67 Q12 -68 14 -63 L10 -66Z','#9d5940')
line(-12,-68,-9,-67,.85,'#db9981');line(-4,-71,-2,-72,.75,'#d2adbb')
shape('M-4 -57 Q1 -58 4 -64 L3 -59 L0 -55Z','#402033')
dot(-.6,-54,2.35,'#ad5444');dot(0,-54,1.65,skin)
dot(6,-54,1.5,'#ee8d69');shape('M6 -58 Q9 -60 11 -58 L11 -54 L7 -54Z','#fff3d4')
line(9.5,-58,9.5,-55,2.65,'#382032');dot(9.6,-55,1,'#925035')
line(6.7,-58.4,10.6,-59,1.2,ink);dot(9,-58,.82,'#fffddd');dot(12,-54.2,.6,'#ffe6b5')
line(7,-60,10,-60.5,1.1,'#5b2f36');line(9,-51.9,11,-51.3,.9,'#873e36')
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
