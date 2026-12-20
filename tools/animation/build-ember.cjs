// Original 80px cel drawings. Coordinates are relative to the waist and floor.
const {createCanvas,Path2D,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
const N=48, sheet=createCanvas(80*(N+2),80),frames=[],{sin,cos,PI}=Math
for(let i=0;i<N+4;i++){
const idle=i>=N,p=idle?PI/2:i*2*PI/N,c=createCanvas(80,80),g=c.getContext('2d')
g.translate(40,80)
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
shape('M2 -47 Q-13 -47 -19 -35 Q-23 -29 '+(-30+e)+' '+(-27+f)+' Q-28 -19 -21 '+(-16+f)+' Q-14 -24 1 -22Z','#852f32',1.5)
shape('M-6 -43 Q-16 -29 -27 '+(-25+f)+' L-23 '+(-20+f)+' Q-22 -26 -6 -31Z','#d55735')
shape('M-19 -21 Q-15 -32 -6 -35 L-7 -27Z','#552334')
// Stitched border and two trailing scarf points follow the existing cloth phase.
shape(`M-29 ${-26+f} Q-19 -31 -12 -39 L-18 -29 L-26 ${-22+f}`,'#f07b42')
shape(`M-29 ${-26+f} l5 4 1 -5 4 1 1 -5 4 1`,'#bf4731',1.15,'#ffbf68')
shape(`M-4 -46 Q-20 ${-49+f} -31 ${-39+f} l6 0 -2 4 Q-14 -43 -3 -40Z`,'#bc432c',1.2)
shape(`M-9 -45 Q-21 ${-47+f} -29 ${-40+f} Q-21 ${-49+f} -9 -45`,'#ff9451')
// Far sleeve, fingers and hanging lantern.
let L=inspect?20:16+1.9*sw,H=inspect?-28:react?-37:-32+(idle?0:.8*sin(2*p-1))
line(4,-41,L-5,H-2,7,ink);line(4,-41,L-5,H-2,5,'#925841');line(L-5,H-2,L,H,5,ink);dot(L,H,2.4,skin)
g.save();g.translate(L+1,H+1);g.rotate(idle?0:.11*sin(p-.75))
shape('M-3 4 Q0 -4 3 4 L5 6 L4 14 L-4 14 L-5 6Z','#774334',1.3)
shape('M-4 6 L4 6 L3 12 L-3 12Z','#ff921f');dot(0,9,2.6,shine);dot(.4,9,1.5,'#fffce0')
line(-4,6,4,6,1,ink);line(-4,13,4,13,1.5,ink);line(-2,4,2,4,1,gold)
g.restore();g.restore()
leg(true)
g.translate(sway,lift)
// Tunic, travel pouch, brass clasp and pack.
shape('M-6 -45 L5 -46 Q9 -39 7 -34 L10 -26 Q2 -22 -9 -25Z','#c5986b',1.5)
shape('M1 -42 L6 -42 L7 -27 L3 -27Z','#ffe1a0')
line(-7,-31,7,-32,3,ink);line(4,-32,6,-32,2,gold)
shape('M-11 -34 L-4 -34 L-4 -26 L-11 -26Z','#935338',1);dot(-8,-31,1,gold)
g.save();g.translate(-12,-44+(idle?0:sin(2*p-1.7)*.9))
shape('M-6 -3 Q-10 12 -3 13 L4 11 L5 -3Z','#733c35',1.5)
for(let [r,col] of [[7,ink],[5.8,'#ab6947'],[4.5,'#683c36'],[3.4,'#d18b52'],[2.1,'#844832'],[1,'#f3b46b']])dot(-1,0,r,col)
g.restore()
// Sleeve silhouette bends at a soft elbow.
let ex=-2-4*sw,ey=-36+.6*sw,wx=-1-9*sw,wy=-27-3*sw*sw
// Inspection reaches forward, reaction raises the free hand.
if(inspect){ex=4;ey=-35;wx=10;wy=-29}
if(react){ex=-5;ey=-36;wx=5;wy=-41}
line(-2,-43,ex,ey,9,ink);line(-2,-43,ex,ey,7,'#f0d19c');line(ex,ey,wx,wy,7,ink);line(ex,ey,wx,wy,5,'#433045')
line(ex-2,ey,ex+2,ey-1,2,'#ffdfa1');dot(wx,wy,3.4,ink);dot(wx,wy,2.5,skin);dot(wx+.7,wy-.6,1.5,'#ffdfac')
shape('M-12 -47 Q-8 -51 7 -47 L9 -42 Q-3 -45 -12 -34 L-17 -31Z','#ad3e28',1.3)
shape('M-13 -39 Q-6 -48 6 -45 Q-2 -45 -13 -39','#ff9052')
// Scarf wraps below the ear. Keep the same head stabilization as Brasa.
shape('M-10 -49 Q-5 -47 8 -48 L10 -44 L6 -41 L-9 -45Z','#ba402b',1.3)
shape('M-7 -47 Q2 -45 8 -47 L7 -45 L2 -44Z','#ff8546')
line(-10,-39,0,-44,1.2,'#ffc678')
dot(-6,-41,1.45,'#f9b55d')
g.translate(1-sway*.5,idle?0:-.53*cos(2*p-.5))
// Night-lit hair silhouette with loose strands, ear and warm bounce light.
shape('M-9 -50 L-15 -53 L-12 -55 Q-17 -56 -17 -61 L-13 -60 L-15 -66 L-10 -65 Q-9 -70 -14 -71 Q-8 -73 -5 -70 L-3 -74 L1 -71 Q6 -74 12 -70 L10 -69 Q16 -67 16 -61 L13 -62 L12 -55 L3 -49 L-4 -47Z','#2d2238',1.6)
shape('M-14 -65 Q-7 -62 -5 -69 L-3 -72 L0 -69 Q6 -73 11 -70 Q1 -70 -2 -64 Q-6 -60 -14 -65Z','#54405a')
shape('M-14 -59 Q-9 -56 -3 -62 Q-3 -55 -10 -55Z','#46304b')
shape('M-11 -71 L-6 -70 L-3 -73 L0 -71 Q5 -74 11 -70 Q4 -72 0 -70 L-3 -71 L-5 -68Z','#9982a5')
shape('M-3 -53 L0 -59 L8 -65 L12 -62 L12 -56 L14 -54 L12 -53 Q12 -47 5 -48 L1 -50 L0 -47 L-5 -48Z','#d88059',1.25)
shape('M2 -57 L8 -63 L12 -60 L12 -55 L14 -54 L12 -53 Q12 -47 5 -49 L3 -51Z',skin)
shape('M-5 -58 Q1 -63 0 -67 Q12 -72 15 -62 L10 -64 L6 -58 L6 -61 L2 -57 L1 -53 L-1 -57 L-5 -54Z','#312033')
shape('M1 -66 Q7 -71 13 -65 L9 -66 L6 -63 L7 -66 L1 -62Z','#69414a')
dot(-.6,-54,2.35,'#ad5444');dot(0,-54,1.65,skin)
dot(6,-54,1.5,'#ee8d69');line(9,-58,9,-55,2.3,ink);dot(9.35,-58,.66,'#fffddd')
line(7,-60,10,-60.5,1.1,'#5b2f36');line(9,-51.9,11,-51.3,.9,'#873e36')
dot(5,-46,2.3,ink);dot(5,-46,1.65,gold);dot(5,-46,.85,shine)
frames.push(c)
if(i<50)sheet.getContext('2d').drawImage(c,i*80,0)
}
// Action poses stay separate to preserve the approved 50-cell walk/idle contract.
const actions=createCanvas(160,80)
actions.getContext('2d').drawImage(frames[50],0,0)
actions.getContext('2d').drawImage(frames[51],80,0)
fs.writeFileSync('ember-actions.png',actions.toBuffer('image/png'))
fs.writeFileSync('hero-ember.png',sheet.toBuffer('image/png'))
