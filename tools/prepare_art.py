#!/usr/bin/env python3
"""Prepare Guardianes del Umbral PNGs from the extracted production art ZIP."""

import argparse
from collections import deque
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageOps

ASSETS = Path(__file__).resolve().parents[1] / 'web' / 'assets'
NEAREST = Image.Resampling.NEAREST
CELL = 80
ACTOR_HEIGHTS = {'hero': 76, 'rumbar': 48, 'tizara': 61, 'velaria': 42,
                 'wolf': 76, 'friend': 50}
SOURCES = {
    0: '00_hoja_maestra_personajes.png',
    1: '01_spritesheet_avatar_referencia.png',
    2: '02_spritesheet_rumbar_referencia.png',
    3: '03_spritesheet_velaria_referencia.png',
    4: '04_sendero_raices_fondo_pixelart.png',
    5: '05_ruinas_cascada_fondo_pixelart.png',
    6: '06_atlas_efectos_particulas_referencia.png',
    8: '08_bestiario_original_referencia.png',
    11: '11_mockup_reloj_exploracion_en_juego.png',
}


def sheet_crop(source, index):
    x, y = index % 4 * 443, index // 4 * 443
    return source.crop((x, y, x + 443, y + 443))


def isolate(source, minimum_component=None):
    """Cut faint plate residue and, on actors, keep the dominant silhouette."""
    # Work on a pixel grid finer than the export. Keep the source alpha (not a color key).
    scaled = source.resize((source.width // 3, source.height // 3), NEAREST).convert('RGBA')
    alpha = scaled.getchannel('A').point(lambda a: a if a >= 96 else 0)
    if minimum_component is not None:
        w, h = alpha.size
        unseen = {i for i, a in enumerate(alpha.tobytes()) if a}
        components = []
        while unseen:
            seed = unseen.pop()
            pixels = [seed]
            pending = deque(pixels)
            while pending:
                i = pending.popleft()
                y, x = divmod(i, w)
                for yy in range(max(0, y - 1), min(h, y + 2)):
                    for xx in range(max(0, x - 1), min(w, x + 2)):
                        other = yy * w + xx
                        if other in unseen:
                            unseen.remove(other)
                            pending.append(other)
                            pixels.append(other)
            components.append(pixels)
        largest = max(components, key=len)
        mask = bytearray(w * h)
        for pixels in components:
            if pixels is largest or len(pixels) >= minimum_component:
                for i in pixels:
                    mask[i] = 255
        alpha = ImageChops.multiply(alpha, Image.frombytes('L', (w, h), bytes(mask)))
    # Zero hidden RGB too; no colored matte in a PNG viewer or texture sampler.
    scaled.putalpha(alpha)
    clean = Image.new('RGBA', scaled.size)
    clean.paste(scaled, mask=alpha.point(lambda a: 255 if a else 0))
    return clean.crop(alpha.getbbox())


def as_cell(figure, height, grounded=False):
    width = min(78, round(figure.width * height / figure.height))
    figure = figure.resize((width, height), NEAREST)
    _, top, _, bottom = figure.getchannel('A').getbbox()
    # Nearest sampling can miss a one-pixel extremum. Extend its nearest
    # visible row so that the normalized height and baseline stay exact.
    for y in range(top):
        figure.paste(figure.crop((0, top, width, top + 1)), (0, y))
    for y in range(bottom, height):
        figure.paste(figure.crop((0, bottom - 1, width, bottom)), (0, y))
    center = width / 2
    if grounded:
        # Use the stance, not the silhouette midpoint (lantern, cape, tail, etc.).
        feet = figure.getchannel('A').crop((0, height - 12, width, height)).getbbox()
        center = (feet[0] + feet[2]) / 2 if feet else center
    x = max(1, min(CELL - width - 1, round(CELL / 2 - center)))
    cell = Image.new('RGBA', (CELL, CELL))
    cell.paste(figure, (x, CELL - height))
    return cell


def strip(cells):
    atlas = Image.new('RGBA', (CELL * len(cells), CELL))
    for slot, cell in enumerate(cells):
        atlas.paste(cell, (slot * CELL, 0))
    return atlas


def pose(cell, height, stride, lean, lift):
    """Re-pose a solo reference: shoulder weight shift and counter-stepping legs."""
    pad = 4
    frame = Image.new('RGBA', (CELL + 2 * pad, CELL + pad))
    feet = cell.getchannel('A').crop((0, 68, CELL, CELL)).getbbox()
    pivot = (feet[0] + feet[2]) / 2
    for y in range(CELL + pad):
        dy = y - pad
        lower = max(0, (dy - (CELL - height * .36)) / (height * .36))
        upper = 1 - lower
        for x in range(frame.width):
            dx = x - pad
            side = max(-1, min(1, (dx - pivot) / 14))
            src_x = dx - round(lean * upper + stride * lower * side)
            # Lift one side of the stance while the other side stays planted.
            src_y = dy + round(abs(stride) * lower * max(0, side * (1 if stride > 0 else -1)))
            src_y += round(lift * max(0, 1 - (dy - (CELL - height)) / (height * .76)))
            if 0 <= src_x < CELL and 0 <= src_y < CELL:
                frame.putpixel((x, y), cell.getpixel((src_x, src_y)))
    return as_cell(frame.crop(frame.getbbox()), height, grounded=True)


def solo_strip(figure, name, facing):
    height = ACTOR_HEIGHTS[name]
    base = as_cell(isolate(figure, 100), height, grounded=True)
    # Alternate lead foot; guards recoil, skills extend toward the subject's facing.
    keys = ((0, 0, 0), (0, 1, 1), (3, 1, 0), (1, 2, -1),
            (-3, 0, 0), (-1, -1, -1), (0, -2, 2), (2, 4, 0))
    return strip([pose(base, height, step, facing * lean, lift) for step, lean, lift in keys])


def landscape(source, ground):
    result = Image.new('RGB', (410, 502))
    result.paste(source.crop((0, 0, source.width, ground)).resize((410, 355), NEAREST), (0, 0))
    bank = source.crop((0, ground, source.width, source.height))
    result.paste(bank.resize((410, 147), NEAREST), (0, 355))
    return result


def flower_from_mockup(source):
    # Hand-traced matte around the golden flower at right. The watch bezel,
    # Inspect label, floating diamond, lighting halo and other plants are excluded.
    detail = source.crop((742, 625, 918, 790)).convert('RGBA')
    matte = Image.new('L', detail.size)
    ImageDraw.Draw(matte).polygon([
        (79, 66), (85, 50), (94, 57), (100, 71), (115, 60), (127, 63),
        (118, 78), (131, 84), (122, 93), (108, 95), (109, 108), (101, 118),
        (90, 114), (86, 130), (88, 144), (100, 131), (114, 124), (129, 126),
        (117, 132), (105, 142), (98, 151), (91, 157), (82, 160), (76, 147),
        (67, 141), (56, 138), (66, 134), (75, 138), (78, 145), (81, 130),
        (80, 116), (75, 111), (60, 119), (52, 116), (55, 102), (53, 94),
        (37, 89), (47, 81), (59, 79), (52, 69), (56, 64), (67, 65),
    ], fill=255)
    detail.putalpha(matte)
    return as_cell(isolate(detail), 40, grounded=True)


def effect(source, bounds, cyan=False):
    plate = source.crop(bounds).convert('RGBA')
    if cyan:
        # Reject the atlas's fluorescent green extraction fringe around the shield.
        pixels = iter(plate.tobytes())
        alpha = bytes(0 if g > 180 and g - r > 90 and g - b > 50 else a
                      for r, g, b, a in zip(pixels, pixels, pixels, pixels))
        plate.putalpha(Image.frombytes('L', plate.size, alpha))
    return as_cell(isolate(plate, 12), 70)


def build(directory):
    plates = {}
    for index, filename in SOURCES.items():
        with Image.open(directory / filename) as source:
            plates[index] = source.copy()
    output = {
        'trail': landscape(plates[4], 1018),
        'ruins': landscape(plates[5], 1018),
        'tizara': solo_strip(plates[0].crop((1072, 117, 1630, 688)), 'tizara', 1),
        'wolf': solo_strip(ImageOps.mirror(plates[8].crop((1016, 35, 1710, 704))), 'wolf', -1),
        'friend': solo_strip(plates[8].crop((14, 297, 500, 701)), 'friend', 1),
        'flower': flower_from_mockup(plates[11]),
        'fire': effect(plates[6], (1116, 50, 1424, 350)),
        'shield': effect(plates[6], (1100, 403, 1423, 705), cyan=True),
        'pulse': effect(plates[6], (373, 405, 719, 696)),
    }
    # The reference poses were ordered visually; nominal atlas slots alone are not animations.
    for name, number, order in (
        ('hero', 1, (0, 1, 2, 3, 4, 5, 6, 7)),
        ('rumbar', 2, (0, 2, 4, 1, 5, 3, 6, 7)),
        ('velaria', 3, (0, 1, 2, 0, 3, 1, 4, 5)),
    ):
        height = ACTOR_HEIGHTS[name]
        output[name] = strip([
            as_cell(isolate(sheet_crop(plates[number], i), 100), height, name != 'velaria')
            for i in order
        ])
    return output


def validate(assets):
    for name, image in assets.items():
        actor = name in ACTOR_HEIGHTS
        if name in ('trail', 'ruins'):
            assert image.mode == 'RGB' and image.size == (410, 502), name
            continue
        slots = 8 if actor else 1
        assert image.mode == 'RGBA' and image.size == (CELL * slots, CELL), name
        frames = []
        for slot in range(slots):
            frame = image.crop((slot * CELL, 0, (slot + 1) * CELL, CELL))
            lo, top, hi, baseline = frame.getchannel('A').getbbox()
            assert lo > 0 and hi < CELL and baseline == CELL, (name, slot, 'anchor', (lo, hi, baseline))
            assert top == CELL - ACTOR_HEIGHTS.get(name, 40 if name == 'flower' else 70), (name, slot, 'height', top)
            frames.append(frame.tobytes())
        if actor:
            assert frames[0] != frames[1] and len(set(frames[2:6])) == 4, (name, 'cycle')


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('source', type=Path, help='folder containing the original numbered PNGs')
    cli.add_argument('--check', action='store_true', help='verify exported dimensions, frames and deterministic pixels without writing')
    args = cli.parse_args()
    assets = build(args.source)
    validate(assets)
    if not args.check:
        ASSETS.mkdir(parents=True, exist_ok=True)
    for name, image in sorted(assets.items()):
        path = ASSETS / f'{name}.png'
        if args.check:
            with Image.open(path) as exported:
                if (exported.mode != image.mode or exported.size != image.size
                        or exported.tobytes() != image.tobytes()):
                    cli.exit(1, f'{path}: exported pixels do not match the source recipe\n')
        else:
            image.save(path, optimize=True)
    print(f'{len(assets)} PNGs {"verified" if args.check else "prepared"}')


if __name__ == '__main__':
    main()
