// Original 80px cel drawings. Coordinates are relative to the waist and floor.
const {createCanvas,Path2D,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
const N=48, sheet=createCanvas(80*(N+2),80),frames=[],{sin,cos,PI}=Math
for(let i=0;i<N+2;i++){
const idle=i>=N,p=idle?PI/2:i*2*PI/N,c=createCanvas(80,80),g=c.getContext('2d')
g.translate(40,80)
const ink='#211929',gold='#edab57',shine='#ffe69e',skin='#ffbe8a'
function shape(s,color,w=0,edge=ink){let a=new Path2D(s);g.fillStyle=color;g.fill(a);if(w){g.lineWidth=w;g.strokeStyle=edge;g.stroke(a)}}
function dot(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function line(x,y,u,v,r,color){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=color;g.lineCap='round';g.lineWidth=r;g.stroke()}
const hip=idle?-26:-26+1.15*cos(2*p-.82),sw=idle?0:cos(p-.18)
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
let u=x*.5+2+1.4*sin(t*PI/24)+Math.max(0,(-y-5)*.66),v=hip*.5+y*.5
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
const lift=idle?i-48:1.12*cos(2*p-.82),sway=idle?0:.77*sin(p)
g.save();g.translate(sway,lift)
// Folds fan from the clasp. Only the trailing edge lags the walk.
let f=idle?0:2.3*sin(2*p-1.5)+1.1*sin(p),e=idle?0:2*cos(2*p-1)
shape('M2 -47 Q-13 -47 -19 -35 Q-23 -29 '+(-30+e)+' '+(-27+f)+' Q-28 -19 -21 '+(-16+f)+' Q-14 -24 1 -22Z','#43334e',1.5)
shape('M-6 -43 Q-16 -29 -27 '+(-25+f)+' L-23 '+(-20+f)+' Q-22 -26 -6 -31Z','#806083')
shape('M-19 -21 Q-15 -32 -6 -35 L-7 -27Z','#302538')
// Far sleeve, fingers and hanging lantern.
let L=16+1.9*sw,H=-32+(idle?0:.8*sin(2*p-1))
line(4,-41,L-5,H-2,7,ink);line(4,-41,L-5,H-2,5,'#925841');line(L-5,H-2,L,H,5,ink);dot(L,H,2.4,skin)
g.save();g.translate(L+1,H+1);g.rotate(idle?0:.11*sin(p-.75))
shape('M-3 4 Q0 -4 3 4 L5 6 L4 14 L-4 14 L-5 6Z','#774334',1.3)
shape('M-4 6 L4 6 L3 12 L-3 12Z','#ff921f');dot(0,9,2.6,shine);dot(.4,9,1.5,'#fffce0')
line(-4,6,4,6,1,ink);line(-4,13,4,13,1.5,ink);line(-2,4,2,4,1,gold)
g.restore();g.restore()
leg(true)
g.translate(sway,lift)
// Tunic, travel pouch, brass clasp and pack.
shape('M-6 -45 L5 -46 Q9 -39 7 -34 L10 -26 Q2 -22 -9 -25Z','#784537',1.5)
shape('M1 -42 L6 -42 L7 -27 L3 -27Z','#aa6846')
line(-7,-31,7,-32,3,ink);line(4,-32,6,-32,2,gold)
shape('M-11 -34 L-4 -34 L-4 -26 L-11 -26Z','#935338',1);dot(-8,-31,1,gold)
g.save();g.translate(-12,-44+(idle?0:sin(2*p-1.7)*.9))
shape('M-6 -3 Q-10 12 -3 13 L4 11 L5 -3Z','#733c35',1.5)
for(let [r,col] of [[7,ink],[5.8,'#ab6947'],[4.5,'#683c36'],[3.4,'#d18b52'],[2.1,'#844832'],[1,'#f3b46b']])dot(-1,0,r,col)
g.restore()
// Sleeve silhouette bends at a soft elbow.
let ex=-2-4*sw,ey=-36+.6*sw,wx=-1-9*sw,wy=-27-3*sw*sw
line(-2,-43,ex,ey,9,ink);line(-2,-43,ex,ey,7,'#e8b982');line(ex,ey,wx,wy,7,ink);line(ex,ey,wx,wy,5,'#825047')
line(ex-2,ey,ex+2,ey-1,2,'#ffdfa1');dot(wx,wy,3.4,ink);dot(wx,wy,2.5,skin);dot(wx+.7,wy-.6,1.5,'#ffdfac')
shape('M-12 -47 Q-8 -51 7 -47 L9 -42 Q-3 -45 -12 -34 L-17 -31Z','#654d78',1.3)
shape('M-13 -39 Q-6 -48 6 -45 Q-2 -45 -13 -39','#b18bb0')
// Hood crown stays level, warm cheek, catchlight and small smile.
g.translate(1-sway*.5,idle?0:-.53*cos(2*p-.5))
shape('M-10 -49 Q-19 -51 -14 -57 Q-11 -73 2 -73 Q10 -72 16 -65 L13 -58 L10 -48 L4 -45Z','#594361',1.6)
shape('M-14 -57 Q-8 -75 4 -71 L11 -67 Q-1 -70 -8 -54 L-12 -52Z','#856988')
shape('M-10 -64 Q-5 -74 5 -71 L7 -70 Q-3 -71 -10 -64','#c5a1af')
shape('M-11 -50 L-4 -59 L-5 -53 L0 -48Z','#3c2d4a')
shape('M-3 -54 Q4 -66 14 -65 Q17 -62 13 -57 L15 -54 L12 -53 Q11 -46 5 -48Z',ink,1)
shape('M1 -55 L6 -60 L12 -61 L12 -56 L14 -54 L12 -53 Q11 -47 6 -49 L2 -51Z',skin)
shape('M0 -54 L1 -60 L12 -64 L14 -61 L9 -61 L5 -56 L5 -59Z','#442932')
dot(6,-54,1.7,'#f08d70');line(10,-58,10,-55,2,ink);dot(10.3,-58,.65,'#ffffff')
line(9,-51.9,11,-51.3,.8,'#883e35')
shape('M-5 -52 Q3 -67 15 -65 Q6 -64 -3 -50Z','#a38199')
dot(5,-46,3.1,ink);dot(5,-46,2.3,gold);dot(5,-46,1.2,shine)
sheet.getContext('2d').drawImage(c,i*80,0);frames.push(c)
}
fs.writeFileSync('hero-ember.png',sheet.toBuffer('image/png'))
