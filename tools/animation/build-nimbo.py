#!/usr/bin/env python3
"""Build Nimbo's pixel-art poses and distance-driven walk cycle.

The drawing is authored here from integer pixel clusters. Pillow is used only
by this development tool; the game loads the exported PNG files directly.
"""

from __future__ import annotations

import argparse
import math
from pathlib import Path

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[2]
CELL = 80
COLS = 16
PALETTE = {
    "ink": "#262237",
    "shade": "#3c344e",
    "shade2": "#51485f",
    "steel0": "#51586c",
    "steel1": "#747d91",
    "steel2": "#a6acb8",
    "steel3": "#d9d9d5",
    "moon": "#f1eddf",
    "visor": "#20263e",
    "visor2": "#303b52",
    "teal0": "#2b7d83",
    "teal1": "#61c8bf",
    "teal2": "#b0f0dc",
    "amber0": "#925336",
    "amber1": "#d6814b",
    "amber2": "#f3b75f",
    "amber3": "#ffe09c",
}


def rect(draw: ImageDraw.ImageDraw, box: tuple[int, int, int, int], color: str) -> None:
    """Draw an inclusive, integer-aligned pixel cluster."""
    x0, y0, x1, y1 = box
    draw.rectangle((x0, y0, x1 - 1, y1 - 1), fill=color)


def outline_round(
    draw: ImageDraw.ImageDraw,
    box: tuple[int, int, int, int],
    fill: str,
    radius: int = 4,
    edge: str | None = None,
) -> None:
    """Keep rounded metal silhouettes crisp by using integer radii."""
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=edge or PALETTE["ink"], width=1)


def draw_leg(
    draw: ImageDraw.ImageDraw,
    foot_x: int,
    lift: int,
    hip_x: int,
    near: bool,
    body_y: int,
) -> None:
    """Draw a short jointed leg; the broad boot keeps the support readable."""
    ankle_y = 72 + lift
    knee_x = (hip_x + foot_x) // 2 + (1 if near else -1)
    knee_y = 65 + lift // 2 + body_y
    shade = PALETTE["steel0"] if near else PALETTE["shade2"]
    highlight = PALETTE["steel2"] if near else PALETTE["steel1"]
    draw.line((hip_x, 57 + body_y, knee_x, knee_y, foot_x, ankle_y), fill=PALETTE["ink"], width=7)
    draw.line((hip_x, 57 + body_y, knee_x, knee_y, foot_x, ankle_y), fill=shade, width=5)
    draw.line((hip_x, 58 + body_y, knee_x, knee_y - 1, foot_x, ankle_y - 1), fill=highlight, width=2)
    outline_round(draw, (knee_x - 3, knee_y - 3, knee_x + 4, knee_y + 4), PALETTE["steel1"], 2)
    outline_round(draw, (foot_x - 6, 72 + lift, foot_x + 7, 79 + lift), PALETTE["steel0"], 2)
    rect(draw, (foot_x - 4, 73 + lift, foot_x + 4, 75 + lift), PALETTE["steel2"])
    rect(draw, (foot_x + 3, 76 + lift, foot_x + 6, 78 + lift), PALETTE["teal1"])


def draw_arm(
    draw: ImageDraw.ImageDraw,
    shoulder_x: int,
    hand_x: int,
    hand_y: int,
    near: bool,
    guard: bool,
    body_y: int,
) -> None:
    """Draw a soft shield gauntlet rather than a gun or sharp weapon."""
    shoulder_y = 43 + body_y
    elbow_x = (shoulder_x + hand_x) // 2
    elbow_y = (shoulder_y + hand_y) // 2 + (2 if hand_y > shoulder_y else -2)
    shade = PALETTE["steel0"] if near else PALETTE["shade2"]
    plate = PALETTE["steel2"] if near else PALETTE["steel1"]
    draw.line((shoulder_x, shoulder_y, elbow_x, elbow_y, hand_x, hand_y), fill=PALETTE["ink"], width=7)
    draw.line((shoulder_x, shoulder_y, elbow_x, elbow_y, hand_x, hand_y), fill=shade, width=5)
    draw.line((shoulder_x, shoulder_y, elbow_x, elbow_y), fill=plate, width=2)
    outline_round(draw, (hand_x - 5, hand_y - 4, hand_x + 6, hand_y + 5), PALETTE["steel1"], 3)
    if guard:
        draw.polygon(
            [(hand_x - 4, hand_y - 3), (hand_x + 3, hand_y - 4), (hand_x + 6, hand_y),
             (hand_x + 4, hand_y + 4), (hand_x, hand_y + 6), (hand_x - 4, hand_y + 3)],
            fill=PALETTE["teal1"], outline=PALETTE["teal2"],
        )
        rect(draw, (hand_x - 1, hand_y - 2, hand_x + 2, hand_y + 2), PALETTE["moon"])
    elif near:
        # A blunt, palm-sized guard plate gives the silhouette a battle role.
        draw.polygon(
            [(hand_x - 4, hand_y - 3), (hand_x + 3, hand_y - 4), (hand_x + 6, hand_y),
             (hand_x + 4, hand_y + 4), (hand_x, hand_y + 6), (hand_x - 4, hand_y + 3)],
            fill=PALETTE["steel2"], outline=PALETTE["ink"],
        )
        rect(draw, (hand_x - 1, hand_y - 2, hand_x + 2, hand_y + 1), PALETTE["teal0"])
        rect(draw, (hand_x, hand_y - 2, hand_x + 2, hand_y), PALETTE["teal2"])
    else:
        rect(draw, (hand_x - 2, hand_y - 2, hand_x + 2, hand_y), PALETTE["amber1"])


def paint_pose(
    frame: int,
    *,
    walking: bool = False,
    face: str = "open",
    gesture: str = "rest",
    x_offset: int = 0,
) -> Image.Image:
    """Paint one complete, anchored 80×80 pose with stable robot identity."""
    image = Image.new("RGBA", (CELL, CELL), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    body_y = 0
    head_y = 0
    left_hand = (22, 53)
    right_hand = (58, 53)
    guard = gesture == "guard"
    if gesture in {"wave", "happy"}:
        left_hand = (20, 37)
        right_hand = (58, 53)
    elif gesture == "curious":
        left_hand = (24, 52)
        right_hand = (56, 43)
        head_y = 1
    elif gesture == "scan":
        left_hand = (22, 60)
        right_hand = (57, 52)
        head_y = 1
    elif gesture == "startle":
        left_hand = (17, 44)
        right_hand = (63, 44)
        body_y = -1
    elif guard:
        left_hand = (22, 43)
        right_hand = (58, 43)

    if walking:
        index = frame % 16
        body_y = (1, 1, 0, 0, -1, -1, 0, 0)[index % 8]
        # Right foot contacts at F01 and F16; left at F08.
        if index < 8:
            progress = index / 8
            right_x, right_lift = round(52 - 24 * progress), 0
            swing = index / 7
            left_x = round(28 + 24 * swing)
            left_lift = round(6 * math.sin(math.pi * swing))
        else:
            progress = (index - 8) / 8
            left_x, left_lift = round(52 - 24 * progress), 0
            swing = (index - 8) / 7
            right_x = round(28 + 24 * swing)
            right_lift = round(6 * math.sin(math.pi * swing))
        # Arm swing opposes the legs: right foot forward, left gauntlet forward.
        left_hand = (20 + round(5 * (right_x - 40) / 8), 52 + body_y)
        right_hand = (60 - round(5 * (right_x - 40) / 8), 52 + body_y)
    else:
        # Paired feet remain planted in every non-walking pose.
        right_x, left_x = 46, 34
        right_lift = left_lift = 0
        if gesture == "wave":
            left_hand = (20, 38)
        elif gesture == "happy":
            left_hand, right_hand = (19, 45), (61, 45)
        elif gesture == "scan":
            left_hand, right_hand = (25, 59), (56, 54)
        elif gesture == "startle":
            left_hand, right_hand = (17, 43), (63, 43)

    # Legs and farther arm are behind the torso, with fixed ground anchor y=79.
    draw_leg(draw, left_x + x_offset, left_lift, 34 + x_offset, False, body_y)
    draw_leg(draw, right_x + x_offset, right_lift, 46 + x_offset, True, body_y)
    outline_round(draw, (15 + x_offset, 39 + body_y, 31 + x_offset, 52 + body_y), PALETTE["steel0"], 6)
    outline_round(draw, (49 + x_offset, 39 + body_y, 65 + x_offset, 52 + body_y), PALETTE["steel0"], 6)
    rect(draw, (18 + x_offset, 40 + body_y, 25 + x_offset, 42 + body_y), PALETTE["steel2"])
    rect(draw, (55 + x_offset, 40 + body_y, 62 + x_offset, 42 + body_y), PALETTE["steel2"])
    rect(draw, (18 + x_offset, 47 + body_y, 21 + x_offset, 49 + body_y), PALETTE["amber2"])
    rect(draw, (59 + x_offset, 47 + body_y, 62 + x_offset, 49 + body_y), PALETTE["amber2"])
    draw_arm(draw, 25 + x_offset, left_hand[0] + x_offset, left_hand[1] + body_y, False, guard, body_y)

    # Short neck and rounded torso use stacked metal planes, not a bevel filter.
    outline_round(draw, (34 + x_offset, 34 + body_y, 46 + x_offset, 44 + body_y), PALETTE["steel0"], 3)
    outline_round(draw, (21 + x_offset, 39 + body_y, 59 + x_offset, 62 + body_y), PALETTE["steel1"], 8)
    rect(draw, (27 + x_offset, 41 + body_y, 53 + x_offset, 44 + body_y), PALETTE["steel3"])
    rect(draw, (24 + x_offset, 45 + body_y, 27 + x_offset, 56 + body_y), PALETTE["steel2"])
    rect(draw, (54 + x_offset, 45 + body_y, 57 + x_offset, 56 + body_y), PALETTE["shade2"])
    outline_round(draw, (27 + x_offset, 46 + body_y, 53 + x_offset, 59 + body_y), PALETTE["steel0"], 5)
    # The chest light is visible even at native scale and stays away from the face.
    outline_round(draw, (34 + x_offset, 47 + body_y, 46 + x_offset, 59 + body_y), PALETTE["ink"], 6, PALETTE["amber0"])
    outline_round(draw, (36 + x_offset, 49 + body_y, 44 + x_offset, 57 + body_y), PALETTE["teal0"], 4, PALETTE["amber2"])
    rect(draw, (38 + x_offset, 50 + body_y, 43 + x_offset, 54 + body_y), PALETTE["teal2"])
    # Small rivets and seams group pixels into armor plates without surface noise.
    rect(draw, (27 + x_offset, 48 + body_y, 30 + x_offset, 50 + body_y), PALETTE["amber2"])
    rect(draw, (50 + x_offset, 55 + body_y, 53 + x_offset, 57 + body_y), PALETTE["steel3"])
    rect(draw, (31 + x_offset, 59 + body_y, 49 + x_offset, 61 + body_y), PALETTE["shade"])

    # Near arm and mitten sit above the chest plate; no weapon or pointed blade.
    draw_arm(draw, 55 + x_offset, right_hand[0] + x_offset, right_hand[1] + body_y, True, guard, body_y)

    # Round helmet, cheek plates, antenna and dark face window form the silhouette.
    cheek_color = PALETTE["steel0"]
    outline_round(draw, (16 + x_offset, 24 + head_y + body_y, 28 + x_offset, 37 + head_y + body_y), cheek_color, 5)
    outline_round(draw, (52 + x_offset, 24 + head_y + body_y, 64 + x_offset, 37 + head_y + body_y), cheek_color, 5)
    rect(draw, (19 + x_offset, 28 + head_y + body_y, 23 + x_offset, 32 + head_y + body_y), PALETTE["amber1"])
    rect(draw, (57 + x_offset, 28 + head_y + body_y, 61 + x_offset, 32 + head_y + body_y), PALETTE["amber1"])
    outline_round(draw, (21 + x_offset, 13 + head_y + body_y, 59 + x_offset, 42 + head_y + body_y), PALETTE["steel1"], 13)
    rect(draw, (27 + x_offset, 16 + head_y + body_y, 53 + x_offset, 19 + head_y + body_y), PALETTE["steel3"])
    rect(draw, (25 + x_offset, 20 + head_y + body_y, 29 + x_offset, 24 + head_y + body_y), PALETTE["steel2"])
    rect(draw, (51 + x_offset, 20 + head_y + body_y, 55 + x_offset, 24 + head_y + body_y), PALETTE["shade2"])
    # Antenna is an aerial with a tiny warm status pixel, not a halo.
    draw.line((40 + x_offset, 15 + head_y + body_y, 40 + x_offset, 9 + head_y + body_y), fill=PALETTE["ink"], width=3)
    rect(draw, (39 + x_offset, 7 + head_y + body_y, 42 + x_offset, 11 + head_y + body_y), PALETTE["amber1"])
    rect(draw, (40 + x_offset, 8 + head_y + body_y, 42 + x_offset, 9 + head_y + body_y), PALETTE["amber3"])
    outline_round(draw, (26 + x_offset, 22 + head_y + body_y, 54 + x_offset, 37 + head_y + body_y), PALETTE["visor"], 6)
    rect(draw, (29 + x_offset, 23 + head_y + body_y, 51 + x_offset, 25 + head_y + body_y), PALETTE["visor2"])
    if face == "blink":
        rect(draw, (32 + x_offset, 29 + head_y + body_y, 38 + x_offset, 30 + head_y + body_y), PALETTE["teal2"])
        rect(draw, (42 + x_offset, 29 + head_y + body_y, 48 + x_offset, 30 + head_y + body_y), PALETTE["teal2"])
    elif face == "surprised":
        outline_round(draw, (31 + x_offset, 26 + head_y + body_y, 39 + x_offset, 34 + head_y + body_y), PALETTE["teal1"], 4, PALETTE["teal2"])
        outline_round(draw, (41 + x_offset, 26 + head_y + body_y, 49 + x_offset, 34 + head_y + body_y), PALETTE["teal1"], 4, PALETTE["teal2"])
    else:
        outline_round(draw, (31 + x_offset, 26 + head_y + body_y, 39 + x_offset, 34 + head_y + body_y), PALETTE["teal1"], 4)
        outline_round(draw, (41 + x_offset, 26 + head_y + body_y, 49 + x_offset, 34 + head_y + body_y), PALETTE["teal1"], 4)
        pupil_y = 29 if face == "curious" else 27 if face == "lookUp" else 28
        rect(draw, (34 + x_offset, pupil_y + head_y + body_y, 37 + x_offset, pupil_y + 3 + head_y + body_y), PALETTE["teal0"])
        rect(draw, (44 + x_offset, pupil_y + head_y + body_y, 47 + x_offset, pupil_y + 3 + head_y + body_y), PALETTE["teal0"])
        rect(draw, (32 + x_offset, 26 + head_y + body_y, 34 + x_offset, 28 + head_y + body_y), PALETTE["teal2"])
        rect(draw, (42 + x_offset, 26 + head_y + body_y, 44 + x_offset, 28 + head_y + body_y), PALETTE["teal2"])
    # Warm cheek pixels soften the metal face without turning it into a human mask.
    rect(draw, (29 + x_offset, 33 + head_y + body_y, 31 + x_offset, 35 + head_y + body_y), PALETTE["amber1"])
    rect(draw, (49 + x_offset, 33 + head_y + body_y, 51 + x_offset, 35 + head_y + body_y), PALETTE["amber1"])
    # Three tiny grille pixels read as a friendly smile at 80 px.
    rect(draw, (35 + x_offset, 39 + head_y + body_y, 45 + x_offset, 41 + head_y + body_y), PALETTE["shade"])
    rect(draw, (36 + x_offset, 40 + head_y + body_y, 38 + x_offset, 41 + head_y + body_y), PALETTE["amber2"])
    rect(draw, (42 + x_offset, 40 + head_y + body_y, 44 + x_offset, 41 + head_y + body_y), PALETTE["amber2"])
    return image


def build() -> tuple[Image.Image, Image.Image]:
    """Build the still/action atlas and 16-cell walk sheet deterministically."""
    stills = Image.new("RGBA", (8 * CELL, CELL), (0, 0, 0, 0))
    poses = [
        ("open", "rest", 0),
        ("blink", "rest", 0),
        ("curious", "curious", 0),
        ("open", "guard", 0),
        ("open", "wave", 1),
        ("surprised", "startle", 0),
        ("open", "scan", 0),
        ("open", "happy", 0),
    ]
    for index, (face, gesture, offset) in enumerate(poses):
        stills.paste(paint_pose(index, face=face, gesture=gesture, x_offset=offset), (index * CELL, 0))

    walk = Image.new("RGBA", (16 * CELL, CELL), (0, 0, 0, 0))
    for index in range(16):
        # Start three ground pixels after right contact. This aligns the
        # sampled 4×4 contacts with the project's F08/F16 convention: left
        # support at F08 and right support on the closing F16.
        source_pose = (index + 1) % 16
        face = "blink" if source_pose in (3, 11) else "open"
        walk.paste(paint_pose(source_pose, walking=True, face=face), (index * CELL, 0))
    return stills, walk


def write_outputs(check: bool = False) -> None:
    """Write production sheets, a 4×4 review atlas and a numbered QA board."""
    stills, walk = build()
    assets = ROOT / "web" / "assets"
    art = ROOT / "docs" / "art"
    assets.mkdir(parents=True, exist_ok=True)
    art.mkdir(parents=True, exist_ok=True)
    outputs = {
        assets / "nimbo.png": stills,
        assets / "nimbo-walk.png": walk,
    }
    canon_path = ROOT / "docs" / "Canon.png"
    with Image.open(canon_path) as source:
        canon = source.convert("RGBA")
    if canon.width < 3 * CELL or canon.height < CELL:
        raise SystemExit("docs/Canon.png must contain the three approved 80×80 models")
    comparison = Image.new("RGBA", (4 * CELL, 112), (22, 25, 45, 255))
    for index in range(3):
        comparison.alpha_composite(canon.crop((index * CELL, 0, (index + 1) * CELL, CELL)), (index * CELL, 8))
    comparison.alpha_composite(stills.crop((0, 0, CELL, CELL)), (3 * CELL, 8))
    outputs[art / "nimbo-canon-comparison.png"] = comparison.resize((960, 336), Image.Resampling.NEAREST)
    contact = Image.new("RGBA", (4 * CELL, 4 * CELL), (22, 26, 46, 255))
    for index in range(16):
        frame = walk.crop((index * CELL, 0, (index + 1) * CELL, CELL))
        contact.paste(frame, ((index % 4) * CELL, (index // 4) * CELL), frame)
    outputs[art / "nimbo-walk-4x4.png"] = contact
    board = Image.new("RGBA", (4 * 104, 4 * 104), (20, 23, 41, 255))
    draw = ImageDraw.Draw(board)
    for index in range(16):
        frame = walk.crop((index * CELL, 0, (index + 1) * CELL, CELL))
        frame = frame.resize((96, 96), Image.Resampling.NEAREST)
        x, y = (index % 4) * 104 + 4, (index // 4) * 104 + 4
        board.alpha_composite(frame, (x, y))
        contact = " L" if index == 7 else " R" if index == 15 else ""
        label_color = PALETTE["teal2"] if index == 7 else PALETTE["amber3"]
        draw.text((x + 3, y + 2), f"F{index + 1:02d}{contact}", fill=label_color, stroke_width=1, stroke_fill=PALETTE["ink"])
    outputs[art / "nimbo-walk-review.png"] = board
    gif_frames = []
    for index in range(16):
        frame = walk.crop((index * CELL, 0, (index + 1) * CELL, CELL))
        frame = frame.resize((4 * CELL, 4 * CELL), Image.Resampling.NEAREST)
        backdrop = Image.new("RGBA", (4 * CELL, 4 * CELL), (18, 22, 39, 255))
        backdrop.alpha_composite(frame)
        gif_frames.append(backdrop.convert("RGB").quantize(colors=64, method=Image.Quantize.FASTOCTREE))
    gif_path = art / "nimbo-walk.gif"
    if not check:
        gif_frames[0].save(
            gif_path,
            save_all=True,
            append_images=gif_frames[1:],
            duration=70,
            loop=0,
            disposal=2,
            optimize=False,
        )
    elif not gif_path.exists():
        raise SystemExit(f"Missing generated preview: {gif_path.relative_to(ROOT)}")
    else:
        with Image.open(gif_path) as preview:
            if preview.n_frames != 16 or preview.info.get("loop") != 0 or preview.info.get("duration") != 70:
                raise SystemExit("GIF preview must loop 16 poses at 70 ms each")
            for index, expected in enumerate(gif_frames):
                preview.seek(index)
                if preview.convert("RGB").tobytes() != expected.convert("RGB").tobytes():
                    raise SystemExit(f"GIF preview differs from walk cel {index + 1}")

    for path, image in outputs.items():
        if check:
            if not path.exists():
                raise SystemExit(f"Missing generated asset: {path.relative_to(ROOT)}")
            if Image.open(path).convert("RGBA").tobytes() != image.tobytes():
                raise SystemExit(f"Generated pixels differ: {path.relative_to(ROOT)}")
        else:
            image.save(path, optimize=True)

    if stills.size != (8 * CELL, CELL) or walk.size != (16 * CELL, CELL):
        raise SystemExit("Sprite dimensions violate the 80×80 cel contract")
    if len({walk.crop((i * CELL, 0, (i + 1) * CELL, CELL)).tobytes() for i in range(16)}) != 16:
        raise SystemExit("Walk contains duplicate cels")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="rebuild in memory and compare the committed PNGs")
    write_outputs(parser.parse_args().check)
    print("Nimbo atlas: 8 poses (640×80); walk: 16 poses (1280×80); 4×4 review atlas generated.")
