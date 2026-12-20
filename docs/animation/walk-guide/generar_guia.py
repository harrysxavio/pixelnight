"""Genera diagramas originales de marcha lateral mediante cinemática 2D."""
import math, json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
P=Path('.')
R='#147EBD'; L='#B85B22'; BODY='#253B4D'; MUTED='#657682'; GRID='#DCE5E9'; BG='#F5F8FA'; WHITE='#FFFFFF'
def font(n,b=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',n)
def rot(v,deg):
    a=math.radians(deg); x,y=v
    return (x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a))
def add(a,b): return tuple(x+y for x,y in zip(a,b))
def sub(a,b): return tuple(x-y for x,y in zip(a,b))
def knee(h,a):
    # Intersección de dos círculos de radio 35: rodilla flexiona hacia delante.
    dx,dy=sub(a,h); d=math.hypot(dx,dy)
    assert 0<d<=70,(h,a,d)
    m=((h[0]+a[0])/2,(h[1]+a[1])/2)
    z=math.sqrt(35**2-(d/2)**2)
    return (m[0]+dy/d*z,m[1]-dx/d*z)
def foot(t):
    # Coordenadas en el sistema del actor. El suelo es y=0.
    heel=(-6,6); toe=(14,6)
    if t<=4:
        ang=[-18,0,0,0,0][t]
        a=sub((20-6.5*t,0),rot(heel,ang)); contact='talón' if t==0 else 'planta'
    elif t<=9:
        ang=[15,25,35,45,55][t-5]
        a=sub((40-6.5*t,0),rot(toe,ang)); contact='punta'
    else:
        x,y,ang=[(-23,-24,35),(-14,-28,15),(0,-26,0),(13,-22,-8),(23,-16,-15),(27,-12,-18)][t-10]
        a=(x,y); contact='aire'
    hp=add(a,rot(heel,ang)); tp=add(a,rot(toe,ang))
    assert max(hp[1],tp[1])<0.001
    return a,hp,tp,contact,ang
def arm(s,phase):
    # Braceo contralateral: brazo atrás cuando su pierna inicia apoyo.
    a=-29*math.cos(phase)
    b=a+22+5*math.sin(phase)
    e=add(s,(20*math.sin(math.radians(a)),20*math.cos(math.radians(a))))
    w=add(e,(19*math.sin(math.radians(b)),19*math.cos(math.radians(b))))
    return s,e,w
labels=['Contacto D','Carga D','Apoyo D / despegue I','Cruce temprano','Cruce D','Elevación D','Impulso D','Preparar contacto I','Contacto I','Carga I','Apoyo I / despegue D','Cruce temprano','Cruce I','Elevación I','Impulso I','Preparar contacto D']
frames=[]
for i in range(16):
    phase=2*math.pi*i/16
    hy=[-72,-69,-70,-72,-74,-75,-76,-75][i%8]
    h=(0,hy); s=(4,hy-37)
    f={'frame':i+1,'phase':labels[i],'hip':h,'shoulder':s,'head_center':(8,hy-56),'limbs':{}}
    for side,t,ph in [('D',i,phase),('I',(i+8)%16,phase+math.pi)]:
        a,heel,toe,contact,angle=foot(t)
        k=knee(h,a); sh,e,w=arm(s,ph)
        f['limbs'][side]={'hip':h,'knee':k,'ankle':a,'heel':heel,'toe':toe,'shoulder':sh,'elbow':e,'wrist':w,'contact':contact,'foot_angle_deg':angle}
    frames.append(f)
# Verificación: longitudes, contacto y dos mitades alternadas.
for i,f in enumerate(frames):
    for side in ['D','I']:
        q=f['limbs'][side]
        for a,b,d in [('hip','knee',35),('knee','ankle',35),('shoulder','elbow',20),('elbow','wrist',19)]:
            assert abs(math.dist(q[a],q[b])-d)<1e-8
    assert any(q['contact']!='aire' for q in f['limbs'].values())
    assert f['limbs']['D']['ankle']==frames[(i+8)%16]['limbs']['I']['ankle']
# Comprueba el punto de contacto en el mundo durante todo el apoyo.
for t in range(10):
    a,he,to,c,_=foot(t)
    assert abs((he[0]+6.5*t if t<=4 else to[0]+6.5*t)-(20 if t<=4 else 40))<1e-8

def figure(draw,f,ox,oy,sc,show_axis=True):
    def p(q): return (round(ox+q[0]*sc),round(oy+q[1]*sc))
    def ln(qs,c,w=3): draw.line([p(q) for q in qs],fill=c,width=max(1,round(w*sc)),joint='curve')
    def dot(q,c,r=2.4):
        x,y=p(q); rr=r*sc
        draw.ellipse((x-rr,y-rr,x+rr,y+rr),fill=WHITE,outline=c,width=max(1,round(sc*1.4)))
    def limb(q,c):
        ln([q['hip'],q['knee'],q['ankle']],c,3.4)
        ln([q['heel'],q['ankle'],q['toe'],q['heel']],c,2.2)
        for pt in ['knee','ankle']: dot(q[pt],c)
        if q['contact']!='aire':
            for pt in (['heel','toe'] if q['contact']=='planta' else ['heel'] if q['contact']=='talón' else ['toe']):
                x,y=p(q[pt]); rr=2.8*sc; draw.ellipse((x-rr,y-rr,x+rr,y+rr),fill=c)
    def upper(q,c):
        ln([q['shoulder'],q['elbow'],q['wrist']],c,3.1)
        dot(q['elbow'],c); dot(q['wrist'],c,2)
    if show_axis:
        ln([(-46,0),(46,0)],'#9BABB5',0.8)
        # Pivote fijo al suelo, no al centro variable de la silueta.
        ln([(0,0),(0,-137)],'#DCE5E9',0.6)
        ln([(-3,2),(3,2)],BODY,1)
    q=f['limbs']['I']; limb(q,L); upper(q,L)
    h,s,head=f['hip'],f['shoulder'],f['head_center']
    ln([h,s,add(head,(0,8))],BODY,4.6)
    # Cabeza de perfil, con nariz hacia la derecha; sin cambio de orientación.
    x,y=p(head); r=10*sc
    draw.ellipse((x-r,y-r,x+r,y+r),fill='#DFE7EC',outline=BODY,width=round(sc*1.6))
    ln([add(head,(8,-2)),add(head,(13,1)),add(head,(9,3))],BODY,1.8)
    dot(add(head,(5,-2)),BODY,1.15)
    q=f['limbs']['D']; limb(q,R); upper(q,R)
    dot(h,BODY,2.8); dot(s,BODY,2.6)
W,H=1440,1440
im=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(im)
d.text((36,22),'MARCHA LATERAL · PLANTILLA 4 × 4',font=font(40,True),fill=BODY)
d.text((38,72),'16 poses consecutivas · perfil derecho · leer de izquierda a derecha, de arriba abajo',font=font(22),fill=MUTED)
d.line((40,115,83,115),fill=R,width=7); d.text((95,102),'Derecha anatómica (cerca)',font=font(20),fill=BODY)
d.line((450,115,493,115),fill=L,width=7); d.text((505,102),'Izquierda anatómica (lejos)',font=font(20),fill=BODY)
d.ellipse((900,108,913,121),fill=BODY); d.text((926,102),'Contacto con suelo',font=font(20),fill=BODY)
d.text((38,132),'Los puntos abiertos son articulaciones. La línea vertical marca el pivote fijo.',font=font(18),fill=MUTED)
cw,ch=336,298
for i,f in enumerate(frames):
    x=36+(i%4)*344; y=165+(i//4)*308
    d.rounded_rectangle((x,y,x+cw,y+ch),radius=12,fill=WHITE,outline=GRID,width=2)
    d.text((x+14,y+11),f'{i+1:02d}  {f["phase"]}',font=font(20,True),fill=BODY)
    figure(d,f,x+cw//2,y+250,1.55)
    a=f['limbs']['D']['contact']; b=f['limbs']['I']['contact']
    d.text((x+14,y+269),f'D: {a}',font=font(17,True),fill=R)
    d.text((x+169,y+269),f'I: {b}',font=font(17,True),fill=L)
d.text((38,1403),'16 → 01 sin duplicar · izquierda = espejo horizontal del ciclo completo · no invertir el tiempo',font=font(21,True),fill=BODY)
im.save(P/'Pixel_Night_Plantilla_Marcha_4x4.png')
# Atlas limpio de proporciones y huesos, sin texto ni suelo dibujado.
atlas=Image.new('RGBA',(1024,1024),(0,0,0,0)); ad=ImageDraw.Draw(atlas)
for i,f in enumerate(frames):
    figure(ad,f,(i%4)*256+128,(i//4)*256+238,1.5,False)
atlas.save(P/'Pixel_Night_Esqueleto_4x4_Transparente.png')
# Vista temporal de control; dos direcciones reproducidas en bucle.
gif=[]
for i,f in enumerate(frames):
    a=Image.new('RGB',(800,330),BG); g=ImageDraw.Draw(a)
    g.text((20,12),f'Loop lateral | {i+1:02d}/16 | {f["phase"]}',font=font(21,True),fill=BODY)
    g.text((65,48),'DERECHA →',font=font(20,True),fill=BODY)
    g.text((480,48),'← IZQUIERDA',font=font(20,True),fill=BODY)
    tile=Image.new('RGB',(350,250),WHITE); t=ImageDraw.Draw(tile)
    figure(t,f,175,233,1.65)
    a.paste(tile,(20,80)); a.paste(tile.transpose(Image.Transpose.FLIP_LEFT_RIGHT),(430,80))
    gif.append(a)
gif[0].save(P/'Pixel_Night_Preview_Marcha_4x4.gif',save_all=True,append_images=gif[1:],duration=70,loop=0,disposal=2)
payload={'schema':'pixel-night.walk-lateral.v1','coordinate_system':'x right; y down; origin fixed ground pivot (0,0)','frame_count':16,'layout':{'columns':4,'rows':4,'order':'row-major'},'facing':'right','left':'mirror x, same frame order','near_limb':'D','units':'normalized drawing units','leg_lengths':[35,35],'arm_lengths':[20,19],'frame_duration_ms':70,'travel_units_per_frame':6.5,'cycle_travel_units':104,'frames':frames}
(P/'Pixel_Night_Marcha_4x4_Joints.json').write_text(json.dumps(payload,ensure_ascii=False,indent=2)+'\n')
print('OK: 16 posturas, longitudes constantes, apoyo continuo, anclas de suela, alternancia y GIF.')
