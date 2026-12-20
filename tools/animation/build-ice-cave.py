"""Build original, nearest-neighbor art for the optional ice-cave encounter."""
from pathlib import Path
from PIL import Image, ImageDraw
import math

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'web' / 'assets'
INK = '#241b36'
BODY = '#536fa4'
MID = '#759aca'
LIGHT = '#a9dbe4'
PALE = '#e3f4e8'
GLOW = '#75e5ec'


def dragon(frame, walk=False):
    """Draw one 80px cell; poses keep the same lower-center anchor."""
    im = Image.new('RGBA', (80, 80), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    step = frame % 4 if walk else 0
    shy = not walk and frame in (0, 1, 2, 5)
    wing_up = frame in (4, 6) if not walk else frame % 8 in (1, 2, 3, 4)
    breath = frame == 6 and not walk
    happy = frame in (4, 7) and not walk
    bob = (0, -1, 0, 1)[step] if walk else (0, -1, 0, -1, 0, 1, 0, -1)[frame]
    crouch = 4 if shy else 0
    d.ellipse((18, 70, 64, 77), fill='#101a2c')

    # Tail, visible beyond the body as a curled, tapered silhouette.
    tail = [(43, 52+crouch+bob), (56, 55+crouch+bob), (64, 62+crouch+bob),
            (69, 62+crouch+bob), (72, 57+crouch+bob), (76, 55+crouch+bob),
            (74, 64+crouch+bob), (68, 69+crouch+bob), (59, 65+crouch+bob),
            (43, 61+crouch+bob)]
    d.polygon(tail, fill=INK)
    d.polygon([(46,55+crouch+bob),(57,58+crouch+bob),(66,64+crouch+bob),
               (69,62+crouch+bob),(67,67+crouch+bob),(59,62+crouch+bob),
               (47,60+crouch+bob)], fill=BODY)
    d.polygon([(60,62+crouch+bob),(66,64+crouch+bob),(68,66+crouch+bob),
               (61,65+crouch+bob)], fill=GLOW)

    # Folded or lifted near wing, with a thick joint and three icy ribs.
    lift = 7 if wing_up else 0
    d.polygon([(40,49+crouch+bob),(47,36+crouch+bob),(53,23+crouch+bob-lift),
               (58,33+crouch+bob-lift),(69,31+crouch+bob-lift),(63,44+crouch+bob),
               (55,53+crouch+bob)], fill=INK)
    d.polygon([(43,47+crouch+bob),(49,37+crouch+bob),(54,27+crouch+bob-lift),
               (58,35+crouch+bob-lift),(66,33+crouch+bob-lift),(61,43+crouch+bob),
               (54,50+crouch+bob)], fill='#608bc0')
    d.line((48,39+crouch+bob,54,46+crouch+bob), fill=LIGHT, width=2)
    d.line((49,39+crouch+bob,55,30+crouch+bob-lift), fill=GLOW, width=1)
    d.line((51,40+crouch+bob,63,35+crouch+bob-lift), fill=LIGHT, width=1)

    # Compact body and belly plates, shaped as a little low-slung drake.
    by = crouch + bob
    d.ellipse((26,42+by,55,64+by), fill=INK)
    d.ellipse((29,44+by,53,61+by), fill=BODY)
    d.polygon([(33,53+by),(48,53+by),(52,58+by),(47,62+by),(34,61+by),(30,58+by)], fill='#d4e9df')
    for i in range(3):
        d.line((35+i*4,56+by,37+i*4,60+by), fill='#91b9c7', width=1)
    d.polygon([(29,48+by),(36,45+by),(43,48+by),(38,51+by),(31,52+by)], fill='#87add1')

    # Four short feet; alternating placements create a grounded 16-step walk.
    front = -2 if walk and step in (0, 1) else 2 if walk else 0
    rear = 2 if walk and step in (0, 1) else -2 if walk else 0
    for x, shift in ((33,front),(46,rear),(52,-rear)):
        d.line((x,57+by,x+shift,67), fill=INK, width=5)
        d.line((x,58+by,x+shift,66), fill=MID, width=3)
        d.line((x+shift-1,67,x+shift+4,67), fill=PALE, width=2)
    if walk:
        d.line((33+front,66,30+front,68), fill=LIGHT, width=1)

    # Oversized face; the muzzle and small nostril keep the profile readable.
    hx, hy = 27, (21 if not walk and frame in (3,4,7) else 25) + by
    d.ellipse((hx,hy,hx+25,hy+24), fill=INK)
    d.ellipse((hx+2,hy+2,hx+22,hy+21), fill='#799bca')
    d.polygon([(hx+14,hy+12),(hx+27,hy+14),(hx+24,hy+19),(hx+14,hy+19)], fill=INK)
    d.polygon([(hx+15,hy+13),(hx+25,hy+15),(hx+23,hy+18),(hx+15,hy+18)], fill=PALE)
    eye_y = hy + (7 if frame == 1 and not walk else 8)
    if not (frame == 1 and not walk):
        d.ellipse((hx+15,eye_y,hx+20,eye_y+5), fill='#1c253b')
        d.point((hx+17,eye_y+1), fill='#fff1bf')
    else:
        d.line((hx+14,eye_y+2,hx+20,eye_y+2), fill=INK, width=2)
    d.point((hx+23,hy+14), fill=INK)
    d.point((hx+23,hy+16), fill='#f3aaba')

    # Two swept-back ice horns and a crown scale form the identifying silhouette.
    d.polygon([(hx+4,hy+4),(hx+3,hy-5),(hx+8,hy+1),(hx+11,hy-1),(hx+12,hy+6)], fill=INK)
    d.polygon([(hx+5,hy+2),(hx+5,hy-2),(hx+8,hy+3)], fill=PALE)
    d.polygon([(hx+13,hy+3),(hx+16,hy-4),(hx+17,hy+5),(hx+19,hy+7)], fill=INK)
    d.polygon([(hx+15,hy+2),(hx+16,hy-1),(hx+17,hy+5)], fill=GLOW)
    d.polygon([(hx+6,hy+1),(hx+10,hy-1),(hx+13,hy+3),(hx+9,hy+5)], fill='#b4c9df')

    # A few stable, clustered scales and one cold highlight; no noisy pixels.
    for x, y in ((35,49),(40,47),(45,48),(50,50),(37,53),(44,51)):
        d.point((x,y+by), fill='#b4d9df')
    if breath:
        for i in range(4):
            d.polygon([(55+i*4,39+i*2),(60+i*4,41+i*2),(56+i*4,44+i*2)], fill=(GLOW,LIGHT,PALE, '#b4c9df')[i])
    if happy:
        d.arc((hx+11,hy+11,hx+21,hy+19), start=10, end=155, fill=INK, width=1)
    if not walk and frame == 5:
        d.line((hx+14,hy+17,hx+20,hy+17), fill=INK, width=1)
        d.point((hx+25,hy+18), fill=GLOW)
    d.point((hx+5,hy+9), fill='#d6edec')
    return im


def build_dragon():
    rest = Image.new('RGBA', (8*80,80))
    for i in range(8): rest.alpha_composite(dragon(i), (i*80,0))
    rest.save(OUT/'frost-dragon.png')
    # The same atlas feeds small DOM portraits and collection buttons.
    rest.save(OUT/'frost.png')
    walk = Image.new('RGBA', (16*80,80))
    for i in range(16): walk.alpha_composite(dragon(i, True), (i*80,0))
    walk.save(OUT/'frost-walk.png')


def build_cave():
    im = Image.new('RGB',(410,502),'#10152c')
    d = ImageDraw.Draw(im)
    # Deep receding vault with cool reflected light at the cave mouth.
    d.rectangle((0,0,409,355), fill='#10152c')
    d.polygon([(0,0),(410,0),(410,240),(355,182),(310,132),(260,101),(207,87),(150,99),(95,132),(44,184),(0,243)], fill='#19223d')
    d.polygon([(0,0),(125,0),(162,74),(123,117),(88,174),(50,241),(0,267)], fill='#26304d')
    d.polygon([(410,0),(292,0),(264,70),(303,123),(337,175),(376,243),(410,262)], fill='#202844')
    # Shadowed fissure and distant ice curtain.
    d.ellipse((133,38,280,208), fill='#0b1023')
    d.ellipse((151,54,267,191), fill='#152341')
    d.polygon([(177,72),(203,54),(230,66),(248,92),(242,131),(226,160),(205,175),(183,150),(168,115)], fill='#1b3154')
    d.polygon([(192,76),(205,60),(217,88),(210,110),(218,143),(204,157),(193,128)], fill='#3b7194')
    d.line((201,69,204,147), fill='#8bdde5', width=3)
    d.line((215,83,219,135), fill='#55a9c6', width=2)
    # Ceiling teeth and side rock shelves.
    for x, tip, color in [(41,103,'#303655'),(84,126,'#36405f'),(118,82,'#28324d'),(294,93,'#34415d'),(344,122,'#2e3855'),(383,95,'#28324a')]:
        d.polygon([(x-15,0),(x+15,0),(x+8,tip-9),(x,tip),(x-7,tip-10)], fill=color)
        d.line((x,tip-14,x,tip), fill='#7089a8', width=2)
    # Uneven side walls with layered ledges.
    d.polygon([(0,195),(57,171),(93,208),(80,260),(104,310),(0,345)], fill='#2b344f')
    d.polygon([(410,194),(359,167),(325,208),(340,263),(309,307),(410,346)], fill='#293451')
    d.line((12,237,72,220,98,242), fill='#5d7496', width=4)
    d.line((400,228,353,216,329,242), fill='#526b8d', width=4)
    # Clustered crystals frame the playable space but leave actor silhouettes clear.
    for x,y,scale in ((47,273,1.0),(76,292,.75),(357,275,1.0),(327,298,.75),(117,248,.55),(290,243,.65)):
        h=int(37*scale); w=int(18*scale)
        d.polygon([(x-w,y),(x-w//2,y-h),(x+1,y-h-8),(x+w//2,y-h//2),(x+w,y),(x+2,y+8)], fill='#315c81')
        d.polygon([(x-w//2,y-3),(x+1,y-h-8),(x+2,y+5)], fill='#6fc8df')
        d.line((x+1,y-h-6,x+2,y-4), fill='#d5f8f2', width=max(1,int(scale*2)))
    # Foreground ledge and the shallow mirror pool; floor is fixed at y=355.
    d.polygon([(0,314),(42,307),(83,317),(121,306),(164,314),(209,303),(255,315),(296,305),(343,314),(410,303),(410,502),(0,502)], fill='#151a31')
    d.polygon([(0,332),(70,324),(119,333),(168,321),(223,332),(277,320),(337,329),(410,318),(410,375),(0,377)], fill='#29334b')
    d.line((0,351,65,343,111,352,174,340,229,351,285,340,337,350,410,337), fill='#8093a8', width=3)
    d.rectangle((0,355,409,372), fill='#263c52')
    d.line((0,360,80,358,147,366,230,357,307,365,410,355), fill='#74b7c4', width=2)
    d.polygon([(0,374),(90,371),(148,380),(228,372),(300,382),(410,373),(410,502),(0,502)], fill='#10172a')
    # Fractures, frosted stone grains and reflected crystal light.
    for x,y in ((22,388),(76,404),(131,390),(196,420),(274,394),(335,412),(386,390),(54,458),(164,475),(307,462),(367,484)):
        d.line((x,y,x+12,y-3,x+18,y+2), fill='#334763', width=2)
    for i in range(44):
        x=(i*97+19)%410; y=185+(i*43)%315
        color=('#5d96ae' if i%3 else '#c4e7db')
        d.rectangle((x,y,x+(i%3),y), fill=color)
    # Blue light pools on the floor, deliberately low contrast under the actors.
    for x in (73,354):
        d.ellipse((x-43,324,x+43,365), fill='#23465b')
        d.line((x-30,354,x+30,354), fill='#62b9c9', width=2)
    im.save(OUT/'icecave.png')


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    build_dragon()
    build_cave()
