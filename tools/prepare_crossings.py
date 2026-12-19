"""Paint the three river crossings and their inhabitants at 2× pixel scale."""
from pathlib import Path
from PIL import Image, ImageDraw
import math, random, sys

ROOT = Path(__file__).resolve().parents[1] / 'web/assets'
NEAR = Image.Resampling.NEAREST

def save(name, im):
    path = ROOT / (name+'.png')
    if '--check' in sys.argv:
        ref = Image.open(path)
        assert ref.size == im.size and ref.tobytes() == im.tobytes(), name
    else:
        im.save(path)


def plate(i, name, left, right):
    rng = random.Random(15+i)
    rand = rng.randint
    first, second = [Image.open(ROOT/(n+'.png')).convert('RGB').resize((205,251),NEAR) for n in (left,right)]
    # Retain the neighbouring canopies. A meandering bank cuts across the frame.
    mask = Image.new('L',first.size)
    for y in range(251):
        edge = [54,97,80][i]+round(13*math.sin(y/27)+4*math.sin(y/5))
        for x in range(205):
            mask.putpixel((x,y),max(0,min(255,(x-edge+rand(-6,6))*4+128)))
    im=Image.composite(second,first,mask)
    im=Image.blend(im,Image.new('RGB',im.size,['#143a56','#362347','#133044'][i]),.19)
    d=ImageDraw.Draw(im)
    dark,mid,light,glow=[('#0c1b35','#174562','#4098a1','#b4f7d4'),('#191733','#443765','#8d759c','#ffc68f'),('#101f34','#284767','#6e92ad','#bde6f4')][i]
    def box(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),c)
    # Reflections from the opposite bank, including the central shaft of light.
    water=im.copy()
    for y in range(144,251):
        for x in range(0,205,3):
            c=water.getpixel((min(204,max(0,x+rand(-4,4))),288-y))
            base=tuple(bytes.fromhex(mid[1:]))
            box(x,y,3,1,tuple((a+2*b)//4 for a,b in zip(c,base)))
        for _ in range(4):box(rand(0,203),y,rand(1,10),1,rng.choice([dark,mid,mid,light]))
    for _ in range(55):box(rand(111,144),rand(147,239),rand(1,9),1,rng.choice([mid,light,glow]))
    # Uneven stepping stones, rope boardwalk and salt-cut viaduct.
    for x in range(-7,206,23):
        y=164+rand(-2,2)
        if i==0:
            d.polygon([(x,y+6),(x+6,y),(x+19,y),(x+25,y+8),(x+21,184),(x+3,186)],dark)
            d.polygon([(x,y+6),(x+6,y),(x+19,y),(x+25,y+8),(x+20,176),(x+4,176)],'#455569')
            box(x+6,y,13,1,light)
        elif i==1:
            box(x,171,24,12,'#24192a')
            for u in range(3):
                z=x+u*8;h=165+rand(-2,1)
                box(z,h,7,13,'#684348');box(z,h,7,1,'#bc7e61');box(z+3,h+2,1,8,'#865859')
        else:
            for r in range(4):
                z=x-10*(r%2);h=162+7*r
                box(z,h,23,7,dark);box(z+1,h,21,6,rng.choice(['#334358','#415164']));box(z+2,h,18,1,light)
        for _ in range(18):box(rand(x,x+20),rand(166,176),rand(1,3),1,rng.choice([mid,dark,light]))
    for x in [12,56,158,197]:
        h=rand(123,142)
        if i==1:
            for k in range(43):box(x+k,141+int(7*math.sin(k/42*math.pi)),1,2,'#85564e')
        box(x-4,h,9,166-h,dark);box(x-3,h,4,164-h,mid);box(x-3,h,1,164-h,light)
        box(x-5,h-2,11,3,mid);box(x-4,h-2,9,1,light)
        for y in range(1,7):box(x-3+y//2,h-2-y,7-y,1,light if y<4 else glow)
    # Mossy banks and lantern reeds in the foreground, at two depths.
    for side in [0,204]:
        for n in range(100):
            x=abs(side-rand(0,63));y=rand(206,259)+abs(side-x)//3
            d.ellipse((x-8,y-6,x+8,y+6),dark)
            d.ellipse((x-6,y-6,x+6,y),rng.choice([mid,'#182b43']))
            box(x-4,y-6,5,1,light)
            if n%5==0:
                t=y-rand(12,33);box(x,t,1,y-t,light);box(x-2,t-4,5,6,mid);box(x-1,t-4,3,4,glow)
    for _ in range(60):
        x=rand(3,201);y=rand(55,155);box(x,y,1,1,glow)
    save(name,im.resize((410,502),NEAR))


def animal(name,k):
    im=Image.new('RGBA',(40,40));d=ImageDraw.Draw(im)
    ink='#140f26';gold='#ffb855';shine='#fff2af';eye='#201426'
    def oval(x,y,w,h,c,outline=ink):d.ellipse((x-w,y-h,x+w,y+h),c,outline)
    def line(points,c,width=1):d.line(points,c,width)
    def poly(points,c):d.polygon(points,c,ink)
    f=[0,-1,0,-1,0,-1,2,-3][k];step=[0,0,-2,0,2,0,0,0][k]
    if name=='luma':
        fur='#985348';pale='#ffcc85';mint='#89ffdc'
        poly([(17,31),(11,34),(5,32),(2,28+f),(1,34+f),(5,38),(18,37)],fur)
        line([(3,33+f),(7,35),(12,35)],'#e88455',2)
        for x in [14+step,25-step]:oval(x,37,3,2,fur)
        oval(20,31+f,9,6,fur);oval(23,31+f,5,5,pale,fur)
        for x in [18,29]:
            oval(x,22+f,3,3,fur);oval(x,22+f,1,1,pale,fur)
            a=x-2;line([(x,20+f),(a,17+f),(a,14+f)],mint,2);line([(a,18+f),(a-3,16+f)],mint)
        oval(25,25+f,8,6,fur);oval(29,27+f,5,3,pale,fur);oval(34,25+f,1,1,ink)
        oval(26,24+f,1,2,eye);d.point((26,23+f),shine);line([(19,24+f),(21,26+f),(23,26+f)],'#ff9961')
        line([(19,30+f),(24,32+f),(28,31+f)],mint,2);oval(20,33+f,2,2,fur)
        if k in [6,7]:oval(34,16+f,3,3,mint,'#408090');oval(33,15+f,1,1,shine,shine)
    elif name=='mora':
        green='#538269';leaf='#aaca75';brown='#6e4345'
        for x in [15,23]:oval(x+step,38,3,1,gold)
        oval(20,27+f,11,11,brown);oval(18,29+f,7,7,'#d79a61')
        for x in [15,19,23]:line([(x-1,30+f),(x,31+f),(x+1,30+f)],brown)
        for j in range(3):
            y=23+f+3*j;poly([(21,y),(29,y-2),(36,y+5+step),(27,y+5),(22,y+3)],green);line([(26,y),(31,y+2)],leaf)
        for x in [10,23]:poly([(x,19+f),(x-2,9+f),(x+6,15+f)],green)
        oval(17,21+f,11,8,green)
        for x in [12,21]:
            oval(x,21+f,5,5,leaf);oval(x,22+f,3,3,gold);oval(x-1,22+f,1,2,eye);d.point((x,21+f),shine)
        poly([(14,24+f),(18,24+f),(16,27+f)],gold)
        line([(7,17+f),(16,20+f),(26,16+f)],'#e3da94',2)
    else:
        shell='#42547b';rim='#73c6c9';red='#b74f4b'
        for x,sign in [(11,-1),(28,1)]:
            for j in range(3):
                p=[(x,29+j),(x+sign*(6-j*2),30+j),(x+sign*(8-j*3)+step,38-j%2)]
                line(p,ink,4);line(p,red,2)
        oval(20,25+f,13,10,shell)
        for x,y in [(13,14),(21,8),(27,15)]:
            poly([(x-4,20+f),(x-2,y+f),(x+2,y-2+f),(x+4,20+f)],rim);line([(x-1,y+f),(x-1,17+f)],shine,2)
        oval(19,27+f,10,6,red);line([(11,26+f),(19,29+f),(27,26+f)],ink,3)
        for x in [14,22]:line([(x,26+f),(x+2,27+f)],gold,2)
        for x,y in [(6,23+f),(33,26-f)]:
            oval(x,y,6,7,red);poly([(x-6,y),(x-5,y-9),(x,y-4),(x+4,y-10),(x+6,y)],'#e57550');line([(x-4,y+1),(x-1,y+4)],gold,2)
    return im.resize((80,80),NEAR)


for i,group in enumerate([('ford','trail','ruins'),('hollow','ruins','grove'),('causeway','grove','shrine')]):plate(i,*group)
for name in ['luma','mora','warden']:
    sheet=Image.new('RGBA',(640,80))
    for i in range(8):sheet.paste(animal(name,i),(80*i,0))
    save(name,sheet)
