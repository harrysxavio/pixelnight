"""Render original, indexed HUD pixel art with Pillow. Run from repository root."""
from PIL import Image, ImageDraw
from random import Random


def icon(name, rows):
    art = Image.new('RGBA', (16, 16))
    paint = ImageDraw.Draw(art)
    for y, line in enumerate(rows):
        for x, key in enumerate(line):
            if key != '.':
                paint.point((x, y), {'o': '#321628', 'g': '#e49638', 'x': '#ffd874', 'w': '#fff5bf'}[key])
    art.save(f'web/ui/{name}.png')


icon('lens', [
    '....ggggg', '...gxxxxxg', '..gxwwgggxg', '.gxww....gxg', '.gxw......xg',
    '.gx.......xg', '.gx.......xg', '.gxg.....wxg', '..gxg...wxg', '...gxxxxxgxg',
    '....ggggggwxg', '..........gwxg', '...........gwxg', '............gxg', '.............g'])
icon('book', [
    '.', '...ggg....ggg', '.gxwwwxggxwwwxg', '.gxgggxxxxgggxg', '.gxwwwxggxwwwxg',
    '.gxgggxggxgggxg', '.gxwwwxggxwwwxg', '.gxgggxggxgggxg', '.gxwwwxggxwwwxg',
    '.gxgggxggxgggxg', '.gxwwwxggxwwwxg', '.gxgggxggxgggxg', '.ggggggxxgggggg', '.......gg'])
icon('paw', [
    '.', '.....xx..xx', '....xwwxxwwx', '....xwxggxwx', '....gxg..gxg', '.xx..g....g..xx',
    'xwwx...xx...xwwx', 'gxwx..xwwx..xwxg', '.gg..xwwwwx..gg', '....xwwwwwwx',
    '...xwwxxxxwwx', '..gxxxxxxxxxxg', '..gxxxxggxxxxg', '...gggg..gggg'])
# A pocket map drawn in its own pixel grid rather than extracted from a watch photo.
r = Random(29)
art = Image.new('RGB', (64, 96), '#b57543')
d = ImageDraw.Draw(art)
for y in range(96):
    for x in range(64):
        edge = min(x,y,63-x,95-y)
        palette = ['#d49955','#e3ac63','#e9b76e'] if edge > r.randrange(5) else ['#9c583e','#a7653f']
        d.point((x,y),r.choice(palette))
for x in range(4,64,12):
    y = r.randrange(10,27)
    d.polygon([(x-11,y),(x,y-12),(x+11,y)],'#5d4b40')
    d.polygon([(x-8,y-2),(x,y-10),(x+2,y-5)],'#c69261')
for x in range(0,64,2):
    y = 50+int(6*__import__('math').sin(x/8))
    d.line((x,y,x,y+5),'#39616a',3);d.point((x,y+2),'#73a6a1')
for _ in range(125):
    x,y = r.randint(3,60),r.randint(20,90)
    if abs(x-33)<14 or 43<y<62: continue
    d.rectangle((x-1,y,x,y+2),'#643f31')
    d.polygon([(x-4,y),(x,y-7),(x+4,y)],'#344231')
    d.polygon([(x-2,y-2),(x,y-6),(x+1,y-2)],'#78823b')
d.rectangle((34,15,50,27),'#61463c');d.rectangle((36,16,48,26),'#b88762');d.rectangle((39,19,45,27),'#3f3441')
for y in range(15,28,4): d.line((34,y,49,y),'#604238')
for y in range(28,83,5):
    x=42-int((y-28)*.35);d.rectangle((x-1,y,x+1,y+2),'#613623');d.point((x,y),'#ffd469')
art.save('web/ui/map.png')
