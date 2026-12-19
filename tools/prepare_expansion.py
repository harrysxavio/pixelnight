#!/usr/bin/env python3
"""Compose the two expansion plates and export four single-cell pixel sprites."""

import argparse
from math import cos, pi, sin, sqrt
from pathlib import Path
from random import Random

from PIL import Image, ImageDraw, ImageFilter, ImageOps

from prepare_art import as_cell, isolate

ASSETS = Path(__file__).resolve().parents[1] / 'web' / 'assets'
SIZE = (410, 502)
BASELINE = 355
NEAREST = Image.Resampling.NEAREST
SOURCES = (
    '04_sendero_raices_fondo_pixelart.png',
    '05_ruinas_cascada_fondo_pixelart.png',
    '08_bestiario_original_referencia.png',
)


def mix(a, b, fraction):
    return tuple(round(x + (y - x) * fraction) for x, y in zip(a, b))


def sky(center, tint, top, bottom):
    """Stepped aerial perspective; no smooth blur across the pixel grid."""
    image = Image.new('RGB', SIZE)
    draw = ImageDraw.Draw(image)
    for y in range(0, SIZE[1], 2):
        base = mix(top, bottom, min(1, y / 325))
        for x in range(0, SIZE[0], 2):
            distance = ((x - center[0]) / 240) ** 2 + ((y - center[1]) / 220) ** 2
            light = max(0, 1 - distance)
            draw.rectangle((x, y, x + 1, y + 1), fill=mix(base, tint, int(light * 30) / 42))
    return image


def inlay(image, source, bounds, target, size, edge, tint, grade, mirror=False, feather=5):
    """Recompose a local concept fragment behind hand-placed scenery."""
    assert 0 <= bounds[0] < bounds[2] <= source.width and 0 <= bounds[1] < bounds[3] <= source.height
    patch = source.crop(bounds)
    if mirror:
        patch = ImageOps.mirror(patch)
    fragment = patch.resize(size, NEAREST).convert('RGB')
    fragment = Image.blend(fragment, Image.new('RGB', size, tint), grade)
    mask = Image.new('L', size)
    ImageDraw.Draw(mask).polygon(edge, fill=255)
    # Quantize the edge dissolve: it softens a cut line without blurring source pixels.
    mask = mask.filter(ImageFilter.BoxBlur(feather)).point(lambda p: (p * 9 // 256) * 255 // 8)
    image.paste(fragment, target, mask)


def bloom(image, lights):
    """Restrained additive halos on two-pixel steps; the cores remain hand-drawn."""
    w, h = image.size
    for cx, cy, rx, ry, color in lights:
        for y in range(max(0, cy - ry) // 2 * 2, min(h, cy + ry), 2):
            fy = ((y - cy) / ry) ** 2
            for x in range(max(0, cx - rx) // 2 * 2, min(w, cx + rx), 2):
                radius = ((x - cx) / rx) ** 2 + fy
                step = max(0, int((1 - radius) ** 2 * 15)) if radius < 1 else 0
                if not step:
                    continue
                for yy in range(y, min(y + 2, h)):
                    for xx in range(x, min(x + 2, w)):
                        pixel = image.getpixel((xx, yy))
                        image.putpixel((xx, yy), tuple(min(255, v + c * step // 15) for v, c in zip(pixel, color)))


def spot(draw, rng, x, y, colors, size):
    n = rng.randrange(len(colors))
    draw.line((x, y, x + rng.randrange(size + 1), y), fill=colors[n])
    if n == len(colors) - 1 and size > 1:
        draw.point((x, y + 1), fill=colors[n - 1])


def root(draw, rng, points, palette, count):
    draw.polygon(points, fill=palette[0])
    for i in range(1, 4):
        if rng.random() < .65:
            x0, y0 = points[i]
            x1, y1 = points[i + 1]
            x2, y2 = (x0 + (x1 - x0) // 2, y0 + (y1 - y0) // 2)
            draw.line((x0, y0, x2, y2), fill=palette[1])
    x0, y0 = map(min, zip(*points))
    x1, y1 = map(max, zip(*points))
    mask = Image.new('1', (x1 - x0 + 1, y1 - y0 + 1))
    ImageDraw.Draw(mask).polygon([(x - x0, y - y0) for x, y in points], fill=1)
    for _ in range(count):
        x, y = rng.randint(x0, x1), rng.randint(y0, y1)
        if mask.getpixel((x - x0, y - y0)):
            draw.point((x, y), fill=rng.choice(palette))
            if x < x1 and mask.getpixel((x + 1 - x0, y - y0)):
                draw.point((x + 1, y), fill=palette[1])


# Cap colors: rim, lit underside, reflected underside, cap shadow, cap mid,
# lit cap, spots, stalk shadow, stalk light.
TEAL = ('#142a37', '#b4efba', '#52ae99', '#205869', '#307d85', '#589f92', '#ade8bf', '#213848', '#527e75')
LILAC = ('#292336', '#ffde9a', '#c08c6f', '#473051', '#6f4765', '#a76c83', '#f4ba9b', '#352b42', '#947074')
BLUE = ('#16273b', '#a4e9f3', '#4b92b2', '#253e63', '#376693', '#558bb7', '#94ccd4', '#1b314b', '#52849b')


def fungus(draw, rng, x, y, w, h, palette, lean=0):
    rim, gill, shade, dark, middle, light, freckle, stem, stemlight = palette
    sx, sy = x + lean, y - h
    w2 = w // 2
    cap = max(4, round(w * .35))
    flare = max(2, w // 11)
    draw.polygon([(x - flare, y), (x - flare // 2, y - h // 4), (sx - flare, sy + 2),
                  (sx + flare, sy + 2), (x + flare // 2, y - h // 3), (x + flare * 2, y)], fill=stem)
    draw.line([(x - flare + 1, y - 1), (x - flare // 2, y - h // 4), (sx - flare + 2, sy + 4)],
              fill=stemlight, width=max(1, w // 24))
    for _ in range(w * h // 220):
        row = rng.randrange(max(1, h - 2))
        fx = x + round(lean * row / h) + rng.randrange(max(1, flare // 2))
        draw.point((fx, y - row), fill=rng.choice((stemlight, dark)))

    outline = [(-1, .08), (-.94, -.21), (-.75, -.53), (-.49, -.87), (-.13, -1),
               (.25, -.94), (.55, -.71), (.81, -.40), (.98, -.12), (1, .08),
               (.58, .26), (.06, .33), (-.52, .30)]
    p = [(sx + round(w2 * dx), sy + round(cap * dy)) for dx, dy in outline]
    draw.polygon(p, fill=dark, outline=rim)
    draw.polygon(p[:10] + [(sx + w2 // 3, sy - cap // 4), (sx - w2 // 3, sy - cap // 4)], fill=middle)
    draw.line(p[1:7], fill=light, width=max(1, w // 45))
    if w > 26:
        draw.line((p[2], (sx - w2 // 5, sy - cap + 3), p[5]), fill=light)
        for i in range(w // 5):
            fx = rng.randrange(-w2 // 2, w2 // 2)
            fy = sy - cap + rng.randrange(max(2, cap // 4))
            draw.point((sx + fx, fy + 3), fill=light)
    gills = [p[0], (sx - w2 // 2, sy + cap // 8), (sx + w2 // 4, sy + cap // 9)] + p[9:]
    draw.polygon(gills, fill=shade)
    for dx in range(-w2 + 2, w2 - 1, max(2, w // 18)):
        depth = cap * (1 - abs(dx) / max(1, w2))
        draw.line((sx + dx, sy + round(cap * .10 + depth * .20), sx + dx // 4, sy + cap // 7), fill=gill)
    draw.line(gills[:4], fill=gill, width=max(1, w // 60))
    for _ in range(w * cap // 30):
        dx = rng.randrange(-w2, w2 + 1)
        dy = rng.randrange(-cap, 0)
        if (dx / max(1, w2 * .94)) ** 2 + (dy / cap) ** 2 < .80:
            spot(draw, rng, sx + dx, sy + dy, (dark, light, middle, freckle), max(1, w // 30))


def frond(draw, rng, x, y, s, palette):
    for v in (-1, 1):
        dx = v * rng.randint(s // 3, s)
        dy = rng.randint(s // 2, s)
        draw.line((x, y, x + dx // 3, y - dy * 2 // 3, x + dx, y - dy), fill=palette[0])
        for i in (2, 3, 4, 5):
            xx, yy = x + dx * i * i // 36, y - dy * i // 6
            q = max(2, (7 - i) * s // 22)
            draw.polygon([(xx, yy), (xx - q, yy - q // 2), (xx - q, yy - q - 1),
                          (xx - q // 3, yy - q), (xx + 1, yy - 2)], fill=rng.choice(palette[:3]))
            draw.polygon([(xx, yy), (xx + q, yy - 1), (xx + q + 1, yy - q),
                          (xx + q // 3, yy - q), (xx, yy - 2)], fill=rng.choice(palette[:3]))
            if i % 2 == 0:
                draw.point((xx - q, yy - q), fill=palette[-1])


def grove(source):
    rng = Random(701)
    image = sky((219, 154), (42, 114, 122), (17, 28, 54), (26, 52, 69))
    # A cropped crown is the far plane; nearer trees and the entire ground are new.
    inlay(image, source, (430, 232, 735, 532), (71, 43), (273, 227),
          [(17, 29), (70, 20), (145, 0), (188, 16), (242, 18), (268, 58),
           (252, 143), (271, 195), (241, 220), (104, 224), (12, 193), (2, 112)],
          (34, 64, 76), .70, mirror=True, feather=13)
    draw = ImageDraw.Draw(image)
    # Receding vertical silhouettes cut through long bands of ground mist.
    for layer, color in enumerate(('#39636e', '#2a4e60', '#283f53')):
        for x in range(44 + layer * 13, 363, 26 + layer * 10):
            base = 254 + layer * 21 + rng.randint(0, 14)
            start = rng.randint(57 - layer * 17, 155 - layer * 17)
            x += rng.randint(-11, 12)
            flex = rng.randint(-21, 20)
            w = rng.randint(3, 6) + layer
            draw.polygon([(x - w * 2, base), (x - w // 2, base - 30), (x + flex - w // 2, start + 33),
                          (x + flex, start), (x + flex + w, start + 36), (x + w, base - 23),
                          (x + w * 2, base)], fill=color)
            yy = start + rng.randint(21, 62)
            bow = (x % 23 - 11) * 2
            draw.line((x + flex, yy + 44, x + flex + bow // 2, yy + 17,
                       x + flex + bow, yy), fill=color, width=max(2, w // 2))
            for j in range(8):
                px = x + flex + bow + rng.randrange(-19, 20)
                py = yy + rng.randrange(-15, 12)
                draw.polygon([(px - 9, py), (px - 4, py - 4), (px + 6, py - 6),
                              (px + 8, py - 1), (px + 5, py + 2)], fill=color)
            for j in range(9):
                dy = rng.randrange(32, base - start)
                dx = x + round(flex * (1 - dy / (base - start)))
                draw.line((dx, start + dy, dx - 1, start + dy + rng.randrange(2, 13)),
                          fill=('#3a5c62', '#33525d', '#2d4655')[layer])
        for _ in range(80):
            x, y = rng.randrange(25, 381), rng.randrange(222 + layer * 18, 267 + layer * 18)
            spot(draw, rng, x, y, ('#355361', '#35515b', '#3c5d65'), 22 - layer * 2)

    # Frame the clearing with fragments of the official trunks, reversed and cropped.
    inlay(image, source, (700, 0, 1130, 498), (-15, -3), (212, 236),
          [(0, 0), (211, 0), (198, 26), (139, 31), (106, 66), (90, 79), (61, 127),
           (66, 171), (53, 213), (0, 235)], (23, 32, 49), .25, mirror=True, feather=12)
    inlay(image, source, (0, 0, 315, 574), (280, -3), (131, 249),
          [(0, 0), (130, 0), (130, 248), (91, 242), (78, 209), (90, 166),
           (78, 111), (51, 74), (49, 41), (3, 28)], (22, 37, 48), .45, mirror=True, feather=8)
    # Small silhouettes break up the upper opening; each cluster is paint, not blur.
    for _ in range(85):
        x, y = rng.randrange(35, 380), rng.randrange(0, 60)
        if y > 48 - (118 - abs(x - 205)) // 6:
            continue
        s = rng.randint(3, 12)
        if rng.random() < .64 and abs(x - 206) < 71:
            continue
        draw.polygon([(x - s, y), (x - s // 2, y - 4), (x + s // 2, y - 7),
                      (x + s, y - 5), (x + s // 2, y), (x, y + 4)],
                     fill=rng.choice(('#16374f', '#1e465a', '#275569', '#28606e')))
        draw.line((x - s // 2, y - 1, x + s // 2, y - 4), fill='#2a5667')
    for _ in range(48):
        x, y = rng.randrange(410), rng.randrange(261, 327)
        fungus(draw, rng, x, y, rng.randrange(7, 29), rng.randrange(5, 24),
               ('#27394c', '#6c9993', '#526a7c', '#2c4659', '#385769', '#476979', '#608d8d', '#284352', '#4c6672'))
    bank = [(0, 255), (19, 277), (49, 283), (88, 315), (128, 324), (189, 329),
            (237, 317), (287, 325), (327, 294), (374, 278), (410, 256), (410, 349), (0, 349)]
    draw.polygon(bank, fill='#263540')
    draw.polygon([(0, 323), (60, 332), (136, 334), (199, 340), (262, 332), (317, 331),
                  (410, 323), (410, 502), (0, 502)], fill='#433743')
    draw.polygon([(0, 341), (60, 345), (147, 348), (204, 350), (312, 343), (410, 338),
                  (410, 366), (344, 375), (255, 373), (142, 379), (69, 370), (0, 375)], fill='#5a4951')
    inlay(image, source, (76, 985, 1066, 1037), (0, 339), (410, 34),
          [(0, 1), (80, 7), (183, 10), (282, 5), (409, 0), (409, 27), (324, 28),
           (231, 21), (128, 31), (0, 28)], (54, 46, 62), .72, feather=6)
    for _ in range(1650):
        x, y = rng.randrange(410), rng.randrange(299, 395)
        r, g, b = image.getpixel((x, y))
        if (r, g, b) in ((38, 53, 64), (67, 55, 67), (90, 73, 81)):
            spot(draw, rng, x, y, ((r - 7, g - 6, b - 6), (r + 8, g + 8, b + 6),
                                   (r + 15, g + 13, b + 9)), 6)
    for _ in range(36):
        x, y = rng.randrange(410), rng.randrange(297, 340)
        if x < 132 or x > 293:
            frond(draw, rng, x, y, rng.randrange(6, 21), ('#293946', '#31535a', '#416b64', '#66917b'))
    giant = [(323, 314, 104, 119, BLUE, 17), (35, 330, 104, 97, TEAL, -12),
             (82, 323, 96, 137, TEAL, -18), (372, 326, 107, 150, LILAC, 14),
             (26, 323, 54, 64, LILAC, 7), (113, 332, 52, 43, BLUE, 3),
             (298, 330, 54, 52, TEAL, -11), (381, 330, 66, 69, BLUE, -18)]
    bloom(image, [(x + lean, y - h + w // 12, w * 3 // 4, w // 2, color)
                  for (x, y, w, h, _, lean), color in zip(giant, (
                      (8, 29, 53), (7, 41, 38), (12, 52, 42), (61, 29, 25),
                      (37, 21, 12), (12, 28, 48), (13, 35, 25), (13, 26, 37)))])
    for spec in giant:
        fungus(draw, rng, *spec)
    for x, y, w, h, palette, lean in giant:
        for _ in range(w // 3):
            dx = rng.randint(-w // 3, w // 3)
            dy = rng.randint(w // 9, w // 2)
            if rng.random() < 1 - dy / w:
                draw.point((x + lean + dx, y - h + dy), fill=rng.choice((palette[2], palette[6], '#547184')))
    for _ in range(31):
        x, y = rng.randrange(410), rng.randrange(328, 341)
        if x < 118 or x > 294 or rng.random() < .24:
            fungus(draw, rng, x, y, rng.randrange(5, 23), rng.randrange(3, 12), rng.choice((TEAL, BLUE, LILAC)))
    near = [(0, 382), (22, 383), (36, 382), (52, 385), (69, 391), (81, 390), (98, 387),
            (115, 385), (132, 389), (151, 400), (174, 404), (207, 401), (234, 402), (253, 398),
            (279, 395), (301, 386), (319, 380), (337, 382), (362, 390), (381, 389),
            (398, 383), (409, 380), (410, 502), (0, 502)]
    root(draw, rng, near, ('#1a2737', '#273b43', '#31464a', '#303040'), 3100)
    for x, y in near[:-2]:
        for _ in range(21):
            dx, dy = rng.randrange(-11, 12), rng.randrange(-3, 7)
            spot(draw, rng, x + dx, y + dy, ('#344149', '#3b4647', '#364b49', '#455750'), 4)
    for points in (
        [(0, 458), (6, 424), (34, 408), (59, 399), (129, 400), (98, 411), (71, 416), (41, 443), (29, 485), (9, 502)],
        [(409, 456), (400, 425), (366, 414), (341, 405), (312, 409), (345, 429), (375, 451), (389, 502), (409, 502)],
        [(55, 502), (94, 467), (145, 461), (172, 442), (220, 419), (255, 419), (234, 438), (195, 465), (177, 497), (171, 502)],
    ):
        root(draw, rng, points, ('#252633', '#413c47', '#554652', '#38514f'), 650)
    inlay(image, source, (0, 1102, 332, 1385), (0, 392), (140, 110),
          [(0, 0), (37, 4), (51, 23), (71, 33), (90, 73), (136, 109), (0, 110)],
          (20, 35, 47), .45, feather=8)
    inlay(image, source, (857, 1136, 1133, 1387), (298, 396), (112, 106),
          [(0, 105), (28, 83), (43, 56), (68, 34), (74, 15), (112, 1), (112, 105)],
          (26, 35, 53), .44, feather=9)
    # Irregular moss banks and leaf clusters, not isolated diagonal strokes.
    for x, y, w, h in ((86, 423, 35, 14), (137, 432, 31, 17), (187, 470, 51, 18),
                       (230, 421, 42, 18), (248, 475, 48, 25), (293, 449, 39, 18), (317, 480, 51, 23)):
        points = [(x - w, y), (x - w * 7 // 8, y - h // 2), (x - w // 3, y - h),
                  (x + w // 4, y - h - 2), (x + w * 3 // 4, y - h // 2), (x + w, y - 2),
                  (x + w // 2, y + h // 3), (x - w // 3, y + h // 2)]
        root(draw, rng, points, ('#273147', '#34435a', '#3e5761', '#355258'), w * h // 2)
        for i in range(w * 2):
            dx = rng.randrange(-w + 1, w)
            dy = round(-h * sqrt(1 - (dx / w) ** 2)) + rng.randrange(0, 7)
            spot(draw, rng, x + dx, y + dy, ('#2d4852', '#3b5e5b', '#516e60', '#658164'), 5)
        for i in range(11):
            frond(draw, rng, x + rng.randrange(-w, w), y + rng.randrange(-h // 3, h),
                  rng.randrange(7, 18), ('#233f4e', '#30565c', '#406c68', '#658779'))
    inlay(image, source, (725, 1075, 940, 1249), (155, 403), (104, 73),
          [(0, 66), (19, 54), (24, 24), (40, 8), (65, 0), (85, 13), (99, 46),
           (103, 54), (80, 59), (58, 65), (33, 72)], (29, 47, 56), .45, mirror=True, feather=10)
    inlay(image, source, (221, 1094, 465, 1271), (74, 400), (92, 69),
          [(0, 58), (20, 42), (28, 18), (57, 9), (73, 23), (79, 45), (91, 64), (48, 68)],
          (25, 45, 51), .50, feather=9)
    for _ in range(30):
        x, y = rng.randrange(410), rng.randrange(395, 508)
        fungus(draw, rng, x, y, rng.randrange(6, 26), rng.randrange(3, 18), rng.choice((BLUE, LILAC, TEAL)))
    bloom(image, [(36, 434, 61, 38, (6, 23, 23)), (361, 424, 57, 39, (23, 14, 11))])
    for x0, y0, w, h, pal, lean in ((19, 465, 43, 35, BLUE, -2), (59, 478, 51, 48, TEAL, -11),
                                     (375, 476, 48, 42, LILAC, 7), (345, 463, 31, 25, BLUE, -4)):
        fungus(draw, rng, x0, y0, w, h, pal, lean)
    for _ in range(125):
        x, y = rng.randrange(7, 403), rng.randrange(91, 490)
        if 340 < y < 384:
            continue
        color = rng.choice(('#779687', '#b5bf88', '#669b9a', '#516e85', '#657987'))
        if rng.random() < .13:
            draw.line((x - 1, y, x + 1, y), fill='#586871')
            draw.point((x, y - 1), fill='#6c7178')
        draw.point((x, y), fill=color)
    return image


def arch(draw, rng, cx, spring, radius, bottom, thickness, colors):
    """Segmented voussoirs and worn pilasters, leaving the opening transparent."""
    dark, face, lip, joint = colors
    for sign in (-1, 1):
        x0, x1 = sorted((cx + sign * radius, cx + sign * (radius + thickness)))
        draw.rectangle((x0, spring, x1, bottom), fill=face)
        draw.rectangle((x0, spring, x0 + max(1, thickness // 4), bottom), fill=lip)
        draw.rectangle((x1 - max(2, thickness // 3), spring, x1, bottom), fill=dark)
        for y in range(spring + 6, bottom - 3, max(6, thickness // 2)):
            draw.line((x0, y, x1, y), fill=joint)
            draw.line((x0 + 1, y + 1, x1 - thickness // 3, y + 1), fill=lip)
            for _ in range(thickness // 2):
                spot(draw, rng, rng.randint(x0, x1 - 2), min(bottom, y + rng.randint(-4, 3)), (dark, lip, face), 2)
        for y in (spring + 1, bottom - 6):
            draw.rectangle((x0 - 2, y - 2, x1 + 2, y + 1), fill=face)
            draw.line((x0 - 2, y - 2, x1 + 2, y - 2), fill=lip)

    def point(r, i):
        return cx + round(cos(i) * r), spring - round(sin(i) * r)

    for j in range(13):
        a, b = j * pi / 13, (j + 1) * pi / 13
        outer, inner = radius + thickness, radius
        draw.polygon([point(outer, a), point(outer, b), point(inner, b), point(inner, a)], fill=dark, outline=joint)
        draw.polygon([point(outer - 2, a + .02), point(outer - 2, b - .02),
                      point(inner + 3, b - .02), point(inner + 3, a + .02)], fill=face)
        draw.line((point(outer, a), point(outer, b)), fill=lip)
        for _ in range(thickness):
            draw.point(point(rng.randint(inner + 2, outer - 1), rng.uniform(a + .03, b - .03)), fill=rng.choice(colors))
    draw.polygon([(cx - 6, spring - outer - 2), (cx + 6, spring - outer - 2),
                  (cx + 3, spring - radius + 2), (cx - 4, spring - radius + 2)], fill=face, outline=lip)


def water(draw, rng, top, bottom, count, centers):
    draw.rectangle((0, top, 409, bottom), fill='#132e48')
    colors = ('#132a44', '#20334f', '#214660', '#2b5871', '#386e85')
    for _ in range(count):
        y = rng.randrange(top, bottom + 1)
        x = rng.randrange(410)
        d = min(abs(x - center) for center in centers)
        length = rng.randint(1, 21 + (y - top) // 4)
        color = rng.choice(colors[:3] if d > 39 else colors)
        draw.line((x, y, x + length, y), fill=color)
        if d < 24 and rng.random() < .15:
            draw.line((x + 1, y, x + 1 + length // 3, y), fill=rng.choice(('#458da0', '#4fa5b4', '#68b2bb')))


def shrine(source):
    rng = Random(351)
    image = sky((220, 164), (34, 105, 132), (11, 24, 53), (27, 57, 83))
    draw = ImageDraw.Draw(image)
    # Receding galleries behind the chapel. No opaque wedges against the sky.
    inlay(image, source, (291, 176, 680, 340), (52, 20), (307, 143),
          [(1, 38), (55, 25), (113, 21), (157, 24), (202, 16), (239, 7), (301, 18),
           (305, 117), (276, 138), (160, 142), (36, 131), (7, 103)],
          (21, 43, 71), .63, feather=16)
    for i in range(4):
        scale = 1 - i * .18
        for x in (round(213 - 171 * scale), round(213 + 172 * scale)):
            arch(draw, rng, x, round(172 - 26 * scale), round(30 * scale), round(245 + 31 * scale),
                 round(15 * scale), ('#243853', '#2c495d', '#36596a', '#20344f'))
    # Source stonework patches flank this newly built façade; no original horizon or path.
    inlay(image, source, (0, 10, 476, 922), (0, 0), (129, 266),
          [(0, 0), (128, 0), (125, 39), (111, 67), (77, 78), (71, 100), (58, 118),
           (54, 142), (69, 156), (63, 179), (52, 202), (87, 256), (69, 265), (0, 265)],
          (26, 37, 64), .36, feather=14)
    inlay(image, source, (915, 238, 1133, 927), (326, 35), (84, 231),
          [(0, 11), (27, 9), (51, 0), (83, 0), (83, 230), (2, 230), (13, 179),
           (11, 130), (19, 96), (9, 63)], (27, 43, 67), .45, feather=7)
    inlay(image, source, (0, 0, 574, 205), (132, 0), (278, 93),
          [(0, 0), (277, 0), (277, 92), (251, 61), (202, 42), (177, 32),
           (154, 25), (89, 14), (42, 12)], (22, 34, 50), .51, mirror=True, feather=7)
    draw = ImageDraw.Draw(image)
    # Hollow rose window, flooded apse and three broad arches.
    draw.polygon([(100, 94), (140, 77), (183, 72), (207, 58), (239, 69), (275, 72),
                  (312, 86), (326, 109), (318, 258), (91, 255)], fill='#29364e')
    inlay(image, source, (924, 1140, 1095, 1315), (89, 64), (240, 194),
          [(10, 37), (56, 19), (118, 4), (193, 17), (226, 36), (223, 187), (9, 188)],
          (32, 47, 74), .81, feather=12)
    draw.line([(101, 95), (142, 79), (182, 74), (207, 60), (239, 71), (274, 74), (313, 88)], fill='#4a6776', width=2)
    for y in range(84, 260, 9):
        x0, x1 = (149, 275) if y < 98 else (104, 314)
        draw.line((x0, y, x1, y), fill='#23324a')
        for x in range(x0 + ((y * 11) % 19), x1, 19):
            end = min(x + 13 + rng.randrange(5), x1)
            color = rng.choice(('#30425b', '#343e59', '#39455b', '#3d5067', '#33435c'))
            draw.polygon([(x, y + 2), (x + 4, y + 1), (end, y + 1), (end, y + 6),
                          (end - 3, y + 8), (x + 1, y + 7)], fill=color)
            draw.line((x + 1, y + 1, x + 1, y + 6), fill='#24344d')
            spot(draw, rng, x + 4, y + 2, ('#37445e', '#394c61', '#415469'), 5)
    draw.ellipse((185, 84, 231, 130), fill='#183346', outline='#416979', width=3)
    draw.ellipse((190, 89, 226, 125), fill='#316079', outline='#6e929b', width=1)
    for i in range(8):
        a = i * pi / 4
        dx, dy = round(17 * cos(a)), round(17 * sin(a))
        draw.line((208, 107, 208 + dx, 107 + dy), fill='#18364d', width=2)
    draw.polygon([(208, 100), (215, 107), (208, 113), (201, 107)], fill='#7db4b9', outline='#203a58')
    for x, y in ((132, 102), (154, 90), (265, 100), (273, 119), (307, 127), (120, 139)):
        draw.line((x, y, x + 8, y + 2, x + 6, y + 8, x + 11, y + 15), fill='#1d354a')
        draw.line((x + 2, y - 1, x + 7, y, x + 8, y + 5), fill='#465b6e')
    for cx, r in ((123, 21), (289, 22), (207, 40)):
        y = 196 if r < 30 else 184
        draw.ellipse((cx - r, y - r, cx + r, y + r), fill='#1c3c54')
        draw.rectangle((cx - r, y, cx + r, 269), fill='#204a63')
        # Deep shadow at the spring, refracted color near the bottom, plus far pillars.
        for yy in range(y - r, 269):
            span = round(sqrt(r * r - min(0, yy - y) ** 2))
            tint = mix((17, 35, 61), (35, 106, 127), (yy - y + r) / (269 - y + r))
            draw.line((cx - span, yy, cx + span, yy), fill=tint)
        for dx in (-r // 2, r // 2):
            draw.polygon([(cx + dx - 3, y + 6), (cx + dx + 2, y + 1), (cx + dx + 3, 244),
                          (cx + dx - 5, 251)], fill='#203d55')
            draw.line((cx + dx + 4, y + 18, cx + dx + 3, 244), fill='#3c6477')
        for yy in (244, 251, 258):
            draw.line((cx - r + 2, yy + 2, cx + r - 2, yy + 1), fill='#428196', width=2)
            draw.line((cx - r + 2, yy + 4, cx + r - 2, yy + 3), fill='#24546c')
        for _ in range(88 if r > 30 else 35):
            x = rng.randrange(cx - r + 2, cx + r - 2)
            lo = y - round(sqrt(r * r - (x - cx) ** 2))
            q = rng.randrange(lo + 1, 268)
            spot(draw, rng, x, q, ('#24475d', '#2c5269', '#35738a', '#448397'), 2)
        arch(draw, rng, cx, y, r, 263, 12 if r < 30 else 17, ('#283a53', '#3f5068', '#597180', '#26354d'))
    # Vertical damp streaks, clinging moss and chipped wall corners.
    for x, y in ((101, 114), (116, 93), (143, 86), (172, 80), (244, 76), (272, 81), (305, 91), (312, 118), (299, 145)):
        for _ in range(24):
            xx, yy = x + rng.randint(-9, 9), y + rng.randrange(21)
            draw.line((xx, yy, xx + rng.randrange(2), yy + rng.randrange(1, 5)),
                      fill=rng.choice(('#26394c', '#2e4859', '#3b5461', '#426472')))
    for x in (75, 345):
        draw.rectangle((x - 4, 213, x + 4, 238), fill='#2f475b')
        draw.line((x - 4, 213, x + 4, 213), fill='#607785')
        draw.polygon([(x, 212), (x + 2, 207), (x + 5, 212), (x + 2, 218), (x - 2, 217)], fill='#d3b588')
        draw.point((x + 2, 212), fill='#ead39a')
    pool_top = 262
    water(draw, rng, pool_top, 501, 1950, (77, 123, 203, 229, 292, 344))
    # Broken reflections follow the apse supports, interrupted by the causeway.
    for x in (114, 153, 180, 238, 270, 303):
        for i in range(30):
            y = pool_top + i * 2 + rng.randrange(2)
            w = rng.randint(1, 11)
            xx = x + rng.randint(-4 - i // 5, 3 + i // 3)
            draw.line((xx - w, y, xx + w, y), fill=rng.choice(('#243b5a', '#2d4a65', '#375d71', '#406b7d')))
    for cx in (111, 308):
        for y in range(272, 325, 2):
            spread = (y - 268) // 4
            x = cx + rng.randrange(-spread, spread + 1)
            w = min(23, 7 + spread)
            draw.line((x - w, y, x + w, y), fill=rng.choice(('#142c45', '#1a344e', '#27445e')))
    for i in range(4):
        x, y = 171 - i * 8, 265 + i * 5
        draw.polygon([(x, y), (415 - x, y), (421 - x, y + 4), (x - 6, y + 4)], fill='#24455e')
        draw.line((x + 1, y + 3, 420 - x, y + 3), fill='#386b7e')
        for _ in range(64):
            spot(draw, rng, rng.randrange(x, 420 - x), y + rng.randrange(4),
                 ('#365e73', '#426e81', '#294d65', '#5392a0'), 5)
    for x in (75, 345):
        for i in range(14):
            y = 267 + i * 3
            d = rng.randint(1, 4 + i)
            draw.line((x + d // 4 - d, y, x + d, y), fill=rng.choice(('#4d5e69', '#697477', '#9a8f73')))
    bloom(image, [(206, 266, 82, 60, (12, 44, 55)), (123, 263, 45, 44, (9, 26, 37)),
                  (289, 262, 47, 42, (7, 29, 45)), (76, 217, 35, 42, (36, 22, 6)),
                  (345, 219, 35, 42, (32, 21, 7)), (208, 107, 47, 38, (10, 22, 34)),
                  (151, 438, 78, 48, (6, 26, 36)), (312, 418, 49, 42, (7, 23, 29))])
    # Broad horizontal paving: dark enough to keep sprites readable around y=355.
    draw.polygon([(0, 324), (63, 329), (140, 331), (207, 333), (271, 331), (351, 327),
                  (410, 323), (410, 391), (371, 394), (294, 388), (210, 397), (130, 392),
                  (71, 395), (0, 388)], fill='#192a41')
    for row, (y, start) in enumerate(((326, -7), (337, -25), (351, -10), (365, -33), (379, -12))):
        x = start
        while x < 409:
            w = rng.randint(29, 62)
            a, b, c, d = (rng.randrange(4) for _ in range(4))
            height = 11 + row // 2
            draw.polygon([(x + 2, y + a), (x + w - b, y + b), (x + w - 1, y + height - c),
                          (x + 4, y + height - d), (x - 1, y + height // 2)],
                         fill=rng.choice(('#34415b', '#374661', '#3c4660', '#3d4b66')))
            draw.line((x + 4, y + a + 1, x + w - b - 1, y + b + 1), fill='#4f6379')
            draw.line((x + 7, y + height - d, x + w - 3, y + height - c), fill='#171f38')
            for _ in range(w // 2):
                spot(draw, rng, x + rng.randrange(4, w - 2), rng.randrange(y + 4, y + height - 2),
                     ('#31425d', '#465872', '#485671', '#566881'), 4)
            x += w + 2
    for x, y in ((28, 341), (108, 374), (167, 336), (245, 378), (296, 349), (366, 362), (392, 332)):
        draw.polygon([(x - 16, y + 4), (x - 9, y + 1), (x + 13, y), (x + 19, y + 4),
                      (x + 12, y + 8), (x - 11, y + 8)], fill='#243e58')
        draw.line((x - 10, y + 5, x + 9, y + 5), fill='#3c647f')
        draw.line((x - 4, y + 6, x + 6, y + 6), fill='#3d7187')
    # Near-plane pieces of the sunken balustrade, with pooled cyan light between them.
    inlay(image, source, (0, 1109, 286, 1387), (0, 418), (118, 84),
          [(0, 8), (38, 3), (61, 21), (66, 46), (113, 80), (118, 84), (0, 84)],
          (22, 42, 63), .42, feather=8)
    inlay(image, source, (883, 1120, 1133, 1387), (300, 421), (110, 81),
          [(0, 81), (32, 64), (52, 39), (70, 14), (109, 0), (109, 81)],
          (22, 42, 63), .42, feather=8)
    for x, y, w, h in ((-12, 449, 57, 23), (32, 471, 54, 30), (92, 492, 63, 33),
                       (274, 502, 63, 35), (324, 479, 48, 22), (374, 451, 53, 26), (388, 432, 36, 22)):
        draw.polygon([(x, y), (x + 7, y - h), (x + w - 8, y - h - 6), (x + w, y - h),
                      (x + w - 1, y + 13), (x + 7, y + 17)], fill='#222c44')
        draw.polygon([(x + 7, y - h), (x + w - 8, y - h - 6), (x + w, y - h),
                      (x + w - 9, y - h + 8), (x + 4, y - h + 7)], fill='#425770')
        draw.line((x + 7, y - h, x + w - 8, y - h - 6), fill='#577484')
        draw.line((x + 6, y - h + 8, x + 7, y + 15), fill='#34566d')
        draw.line((x + 14, y - 1, x + 28, y - 3, x + 31, y + 3, x + 19, y + 8), fill='#47667c')
        for _ in range(w * h // 12):
            spot(draw, rng, x + rng.randrange(7, w - 3), y + rng.randrange(-h + 10, 10),
                 ('#31455b', '#2c3d56', '#395568'), 3)
        for _ in range(4):
            frond(draw, rng, x + rng.randrange(7, w), y + rng.randrange(8, 22), rng.randrange(10, 27),
                  ('#1a3d4c', '#235366', '#367083', '#518b9a'))
    return image


def mushroom():
    cell = Image.new('RGBA', (80, 80))
    draw = ImageDraw.Draw(cell)
    rng = Random(77)
    draw.polygon([(20, 74), (25, 68), (36, 67), (43, 65), (54, 69), (61, 75),
                  (58, 77), (48, 79), (32, 79), (24, 77)], fill='#172638')
    draw.line((26, 73, 35, 70, 46, 70, 57, 74), fill='#406860', width=2)
    for spec in ((32, 73, 52, 41, TEAL, 4), (49, 75, 29, 31, BLUE, 9),
                 (30, 77, 23, 14, LILAC, -8), (50, 77, 17, 12, TEAL, 5)):
        fungus(draw, rng, *spec)
    for x, y in ((9, 43), (16, 16), (54, 13), (70, 32), (68, 62), (22, 23), (50, 18)):
        draw.point((x, y), fill='#b4d7b4')
    return cell


def altar():
    cell = Image.new('RGBA', (80, 80))
    draw = ImageDraw.Draw(cell)
    # A tilted stone lectern and crenellated posts, crowned with a tideglass beacon.
    draw.polygon([(10, 76), (10, 70), (20, 65), (24, 42), (17, 39), (17, 30),
                  (29, 26), (51, 26), (63, 30), (63, 39), (56, 42), (61, 65),
                  (70, 70), (70, 76), (61, 79), (19, 79)], fill='#19243b')
    draw.polygon([(12, 70), (21, 66), (59, 66), (68, 70), (61, 74), (19, 74)], fill='#516981')
    draw.polygon([(19, 74), (61, 74), (68, 71), (68, 75), (60, 78), (20, 78), (12, 75), (12, 71)], fill='#30445e')
    draw.polygon([(26, 42), (54, 42), (58, 65), (50, 70), (29, 70), (22, 65)], fill='#3d526d')
    draw.polygon([(43, 43), (54, 42), (58, 65), (50, 70), (46, 66)], fill='#2a3c58')
    draw.polygon([(30, 48), (47, 48), (48, 64), (32, 66), (28, 63)], fill='#243953', outline='#4e6e82')
    draw.line((38, 51, 43, 56, 39, 62, 34, 57, 38, 51, 38, 61), fill='#81c2c3')
    draw.line((24, 61, 24, 54, 27, 51), fill='#577587')
    draw.polygon([(19, 31), (30, 27), (50, 27), (61, 31), (54, 37), (27, 37)], fill='#566f89')
    draw.polygon([(19, 32), (27, 37), (54, 37), (61, 32), (61, 38), (54, 42), (26, 42), (19, 38)], fill='#3b506b')
    draw.line((20, 31, 30, 28, 49, 28, 59, 31), fill='#8ea6ac')
    draw.ellipse((28, 29, 51, 36), fill='#253e59', outline='#75a3a9')
    draw.polygon([(40, 7), (48, 17), (52, 27), (46, 32), (33, 32), (28, 27), (32, 17)], fill='#233f58')
    draw.polygon([(40, 10), (46, 18), (49, 26), (42, 30), (36, 28), (31, 26), (34, 17)], fill='#438997')
    draw.polygon([(40, 10), (40, 21), (36, 28), (32, 26), (35, 18)], fill='#8dd3cc')
    draw.polygon([(40, 21), (46, 18), (49, 26), (42, 30), (36, 28)], fill='#64b0b6')
    draw.line((39, 14, 36, 19, 36, 22), fill='#c4ece0')
    draw.line((30, 34, 40, 35, 49, 34), fill='#71acb3')
    for x, y in ((27, 17), (52, 15), (54, 24), (36, 5), (45, 4), (23, 23)):
        draw.point((x, y), fill='#83bbb9')
    for x, y in ((16, 72), (20, 76), (23, 38), (55, 39), (34, 68), (47, 76), (56, 70), (63, 72)):
        draw.line((x, y, x + 2, y), fill='#5c7b8c')
    return cell


def enemy(plate, bounds, height, grounded):
    crop = plate.crop(bounds).convert('RGBA')
    # Exclude only fluorescent sheet artifacts, not the moth's green wings or bell's amber tips.
    pixels = iter(crop.tobytes())
    alpha = bytes(0 if max(r, g, b) >= 208 and (min(r, g, b) < 40 or abs(g - r) > 145) else a
                  for r, g, b, a in zip(pixels, pixels, pixels, pixels))
    crop.putalpha(Image.frombytes('L', crop.size, alpha))
    return as_cell(isolate(crop, 36), height, grounded=grounded)


def bell_from_plate(bestiary):
    base = enemy(bestiary, (1740, 29, 2150, 635), 62, False)
    # The concept is nearly frontal. Bias the face and collar toward the opponent
    # while retaining the hanging lights on the unchanged cell anchor.
    cell = Image.new('RGBA', base.size)
    for y in range(base.height):
        step = max(0, 4 - abs(y - 49) // 3)
        cell.paste(base.crop((0, y, base.width, y + 1)), (-step, y))
    return cell


def load(source, filename):
    with Image.open(source / filename) as image:
        return image.copy()


def build(source):
    forest, ruins, bestiary = [load(source, filename) for filename in SOURCES]
    return {
        'grove': grove(forest), 'shrine': shrine(ruins),
        'mushroom': mushroom(), 'altar': altar(),
        'moth': enemy(bestiary, (502, 27, 1019, 692), 72, True),
        'bell': bell_from_plate(bestiary),
    }


def validate(images):
    for name, image in images.items():
        if name in ('grove', 'shrine'):
            assert image.mode == 'RGB' and image.size == SIZE, name
            # The ground plane must carry pavement/soil, not bright water/light.
            band = image.crop((0, BASELINE - 3, SIZE[0], BASELINE + 4)).convert('L')
            assert band.getextrema()[1] < 112, (name, 'walkway contrast')
        else:
            assert image.mode == 'RGBA' and image.size == (80, 80), name
            x0, y0, x1, y1 = image.getchannel('A').getbbox()
            assert 0 < x0 < 40 < x1 < 80 and 0 < y0 < 60 and y1 == 80, (name, 'anchor')
            contact = image.getchannel('A').crop((0, 76, 80, 80)).getbbox()
            assert contact[0] <= 45 and contact[2] >= 35, (name, 'contact', contact)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('source', type=Path, help='extracted official art directory')
    cli.add_argument('--check', action='store_true', help='compare local exports with the recipe without writing')
    args = cli.parse_args()
    images = build(args.source)
    validate(images)
    for name, image in images.items():
        path = ASSETS / f'{name}.png'
        if args.check:
            with Image.open(path) as exported:
                if (exported.mode, exported.size, exported.tobytes()) != (image.mode, image.size, image.tobytes()):
                    cli.exit(1, f'{path}: exported pixels differ from the recipe\n')
        else:
            image.save(path, optimize=True)
    print(f'{len(images)} PNGs {"verified" if args.check else "prepared"}')


if __name__ == '__main__':
    main()
