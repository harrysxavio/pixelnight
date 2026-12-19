#!/usr/bin/env python3
"""Build and validate the registered 32-pose avatar walk atlas.

This script keeps every source cell on one shared transform. It deliberately
avoids per-frame trim, scaling, or recentering because those operations create
visible size and anchor jitter in a pixel-art walk cycle.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "art-source" / "hero-walk-v6-generated-grid.png"
OUTPUT = ROOT / "web" / "assets" / "hero-walk-v6.png"
CONTACT = ROOT / "docs" / "art" / "hero-walk-v6-contact.png"
PREVIEW = ROOT / "docs" / "art" / "hero-walk-v6-preview.gif"
REPORT = ROOT / "docs" / "art" / "hero-walk-v6-qa.json"

# The supplied source is an 8-by-4 sheet of sequential walking poses.
SOURCE_COLUMNS = 8
SOURCE_ROWS = 4
FRAME_COUNT = SOURCE_COLUMNS * SOURCE_ROWS
CELL_SIZE = 128
DRAW_SIZE = 112
# Match the existing idle pose's visual root and floor line. Per-frame shifts
# are limited to a few transparent-border pixels; the character itself is
# never rescaled, trimmed, or distorted to force registration.
ROOT_CENTER_X = 62.0
GROUND_Y = CELL_SIZE
ALPHA_CUTOFF = 128
PALETTE_LIMIT = 24
PREVIEW_FPS = 30


def _frame_bounds(frame: Image.Image) -> dict[str, object]:
    """Return silhouette bounds and its geometric center for QA reporting."""
    alpha = np.asarray(frame.getchannel("A"))
    ys, xs = np.where(alpha > 0)
    if len(xs) == 0:
        raise ValueError("A source frame became empty after alpha cleanup")
    return {
        "bbox": [int(xs.min()), int(ys.min()), int(xs.max() + 1), int(ys.max() + 1)],
        "bottom": int(ys.max() + 1),
        "center_x": round(float((xs.min() + xs.max()) / 2), 2),
        "opaque_pixels": int(len(xs)),
    }


def _source_frames(source: Image.Image) -> tuple[list[Image.Image], list[list[int]]]:
    """Cut, clean, uniformly scale, and register all 32 poses to common anchors."""
    width, height = source.size
    frames: list[Image.Image] = []
    offsets: list[list[int]] = []
    for index in range(FRAME_COUNT):
        row, column = divmod(index, SOURCE_COLUMNS)
        # Rounded proportional boundaries handle source dimensions not divisible by 8 or 4.
        bounds = (
            round(column * width / SOURCE_COLUMNS),
            round(row * height / SOURCE_ROWS),
            round((column + 1) * width / SOURCE_COLUMNS),
            round((row + 1) * height / SOURCE_ROWS),
        )
        cell = source.crop(bounds).convert("RGBA")

        # Turn semi-transparent generated fringes into clean, fully transparent pixels.
        alpha = cell.getchannel("A").point(lambda value: 255 if value >= ALPHA_CUTOFF else 0)
        cleaned = cell.convert("RGB").convert("RGBA")
        cleaned.putalpha(alpha)

        # Downsample every pose identically with nearest-neighbor pixel sampling.
        scaled = cleaned.resize((DRAW_SIZE, DRAW_SIZE), Image.Resampling.NEAREST)
        canvas = Image.new("RGBA", (CELL_SIZE, CELL_SIZE), (0, 0, 0, 0))
        visible = np.asarray(scaled.getchannel("A")) > 0
        ys, xs = np.where(visible)
        # Align visual root and boot contact without changing the sprite scale.
        offset_x = round(ROOT_CENTER_X - (float(xs.min()) + float(xs.max())) / 2)
        offset_y = GROUND_Y - (int(ys.max()) + 1)
        crop_left = max(0, -offset_x)
        crop_top = max(0, -offset_y)
        crop_right = min(DRAW_SIZE, CELL_SIZE - offset_x)
        crop_bottom = min(DRAW_SIZE, CELL_SIZE - offset_y)
        if crop_left > xs.min() or crop_right <= xs.max() or crop_top > ys.min() or crop_bottom <= ys.max():
            raise AssertionError(f"Registration would clip visible pixels in frame {index}")
        canvas.alpha_composite(
            scaled.crop((crop_left, crop_top, crop_right, crop_bottom)),
            (max(0, offset_x), max(0, offset_y)),
        )
        offsets.append([offset_x, offset_y])
        frames.append(canvas)
    return frames, offsets


def _apply_one_palette(frames: list[Image.Image]) -> list[Image.Image]:
    """Use one no-dither palette for every pose to prevent color shimmer."""
    color_samples = []
    for frame in frames:
        rgba = np.asarray(frame)
        visible = rgba[:, :, 3] > 0
        color_samples.append(rgba[:, :, :3][visible])
    packed = np.concatenate(color_samples, axis=0)
    sample_image = Image.fromarray(packed.reshape((-1, 1, 3)).astype(np.uint8), "RGB")
    shared = sample_image.quantize(
        colors=PALETTE_LIMIT,
        method=Image.Quantize.MEDIANCUT,
        dither=Image.Dither.NONE,
    )

    # Repeat the last real color in unused palette slots; zero-filled slots would add black.
    palette_values = shared.getpalette()[: PALETTE_LIMIT * 3]
    palette_values += palette_values[-3:] * (256 - len(palette_values) // 3)
    palette_image = Image.new("P", (1, 1))
    palette_image.putpalette(palette_values)

    result: list[Image.Image] = []
    for frame in frames:
        rgba = np.asarray(frame)
        alpha = rgba[:, :, 3].copy()
        indexed = Image.fromarray(rgba[:, :, :3].astype(np.uint8), "RGB").quantize(
            palette=palette_image,
            dither=Image.Dither.NONE,
        )
        converted = np.asarray(indexed.convert("RGBA")).copy()
        converted[:, :, 3] = alpha
        result.append(Image.fromarray(converted, "RGBA"))
    return result


def _make_contact_sheet(frames: list[Image.Image]) -> Image.Image:
    """Show all poses in temporal order on alternating light and dark checkers."""
    scale = 2
    frame_width = CELL_SIZE * scale
    label_height = 26
    sheet = Image.new(
        "RGB",
        (SOURCE_COLUMNS * frame_width, SOURCE_ROWS * (frame_width + label_height)),
        (12, 16, 27),
    )
    draw = ImageDraw.Draw(sheet)
    for index, frame in enumerate(frames):
        row, column = divmod(index, SOURCE_COLUMNS)
        left = column * frame_width
        top = row * (frame_width + label_height)
        background = (25, 31, 46) if row % 2 == 0 else (225, 226, 228)
        checker = Image.new("RGB", (frame_width, frame_width), background)
        checker_draw = ImageDraw.Draw(checker)
        alternate = (42, 49, 63) if row % 2 == 0 else (201, 204, 207)
        for y in range(0, frame_width, 24):
            for x in range(0, frame_width, 24):
                if (x // 24 + y // 24) % 2 == 0:
                    checker_draw.rectangle((x, y, x + 23, y + 23), fill=alternate)
        enlarged = frame.resize((frame_width, frame_width), Image.Resampling.NEAREST)
        checker.paste(enlarged, (0, 0), enlarged)
        sheet.paste(checker, (left, top))
        draw.rectangle(
            (left, top + frame_width, left + frame_width - 1, top + frame_width + label_height - 1),
            fill=background,
        )
        label_color = (245, 221, 160) if row % 2 == 0 else (25, 30, 36)
        draw.text((left + 6, top + frame_width + 5), f"Frame {index:02d}", fill=label_color)
    return sheet


def _make_preview(frames: list[Image.Image]) -> list[Image.Image]:
    """Create a pixel-crisp preview at the intended 30 Hz top-speed cadence."""
    result = []
    for frame in frames:
        background = Image.new("RGBA", (480, 400), (18, 22, 36, 255))
        draw = ImageDraw.Draw(background)
        draw.line((0, 330, 479, 330), fill=(67, 77, 97, 255), width=2)
        draw.ellipse((157, 323, 323, 337), fill=(8, 10, 18, 255))
        enlarged = frame.resize((288, 288), Image.Resampling.NEAREST)
        # The cell's bottom edge is the ground anchor; place it on the line.
        background.alpha_composite(enlarged, (96, 42))
        result.append(background.convert("P", palette=Image.Palette.ADAPTIVE, colors=256))
    return result


def _validate(frames: list[Image.Image], offsets: list[list[int]]) -> dict[str, object]:
    """Reject missing, misregistered, haloed, or over-palette output."""
    if len(frames) != FRAME_COUNT:
        raise AssertionError(f"Expected {FRAME_COUNT} poses; got {len(frames)}")
    if any(frame.size != (CELL_SIZE, CELL_SIZE) for frame in frames):
        raise AssertionError("Every atlas cell must be exactly 128 × 128")
    alpha_values = sorted({
        int(value)
        for frame in frames
        for value in np.unique(np.asarray(frame.getchannel("A")))
    })
    if alpha_values != [0, 255]:
        raise AssertionError(f"Alpha must be binary to avoid fringe halos; got {alpha_values}")

    colors = set()
    bounds = []
    for frame in frames:
        rgba = np.asarray(frame)
        visible = rgba[:, :, 3] > 0
        colors.update(map(tuple, np.unique(rgba[:, :, :3][visible], axis=0).tolist()))
        bounds.append(_frame_bounds(frame))
    if len(colors) > PALETTE_LIMIT:
        raise AssertionError(f"Palette has {len(colors)} colors; limit is {PALETTE_LIMIT}")

    bottoms = [int(item["bottom"]) for item in bounds]
    centers = [float(item["center_x"]) for item in bounds]
    if min(bottoms) != CELL_SIZE or max(bottoms) != CELL_SIZE:
        raise AssertionError(f"All poses must meet the same ground line at y={CELL_SIZE}: {bottoms}")
    if max(centers) - min(centers) > 1:
        raise AssertionError(f"Root registration varies by more than 1 px: {centers}")

    # Compare silhouette changes at each transition. The loop boundary must
    # be no larger than an ordinary pose change; this complements visual QA.
    transitions = []
    for index, frame in enumerate(frames):
        current = np.asarray(frame.getchannel("A")) > 0
        following = np.asarray(frames[(index + 1) % FRAME_COUNT].getchannel("A")) > 0
        union = current | following
        transitions.append(float(np.count_nonzero(current ^ following) / np.count_nonzero(union)))
    typical_transition = float(np.median(transitions[:-1]))
    loop_seam = transitions[-1]
    seam_ratio = loop_seam / typical_transition if typical_transition else 0.0
    if seam_ratio > 1.35 or max(transitions) > 0.28:
        raise AssertionError(
            f"Pose transition is too abrupt: max {max(transitions):.3f}; "
            f"loop seam {loop_seam:.3f} vs median {typical_transition:.3f}"
        )

    areas = [int(item["opaque_pixels"]) for item in bounds]
    area_ratio = max(areas) / min(areas)
    if area_ratio > 1.12:
        raise AssertionError(f"Silhouette area varies excessively: {area_ratio:.3f}")

    return {
        "source_grid": [SOURCE_COLUMNS, SOURCE_ROWS],
        "frame_count": FRAME_COUNT,
        "cell_px": [CELL_SIZE, CELL_SIZE],
        "atlas_px": [FRAME_COUNT * CELL_SIZE, CELL_SIZE],
        "palette_colors": len(colors),
        "alpha_values": alpha_values,
        "source_alpha_cutoff": ALPHA_CUTOFF,
        "uniform_scaled_cell_px": [DRAW_SIZE, DRAW_SIZE],
        "fixed_scaled_character_px": [DRAW_SIZE, DRAW_SIZE],
        "target_root_center_x_px": ROOT_CENTER_X,
        "target_ground_y_px": GROUND_Y,
        "fps_at_max_game_speed": PREVIEW_FPS,
        "cycle_seconds_at_max_game_speed": round(FRAME_COUNT / PREVIEW_FPS, 4),
        "foot_baseline_range_px": [min(bottoms), max(bottoms)],
        "root_center_x_range_px": [min(centers), max(centers)],
        "registration_offset_x_range_px": [min(item[0] for item in offsets), max(item[0] for item in offsets)],
        "registration_offset_y_range_px": [min(item[1] for item in offsets), max(item[1] for item in offsets)],
        "silhouette_area_range_px": [min(areas), max(areas)],
        "silhouette_area_ratio": round(area_ratio, 4),
        "adjacent_silhouette_change_median": round(typical_transition, 4),
        "max_adjacent_silhouette_change": round(max(transitions), 4),
        "loop_seam_silhouette_change": round(loop_seam, 4),
        "loop_seam_to_median_ratio": round(seam_ratio, 4),
        "registration_offsets_px": offsets,
        "per_frame_bounds": bounds,
    }


def main() -> None:
    """Build assets, verify them, and leave a deterministic QA report."""
    if not SOURCE.exists():
        raise FileNotFoundError(f"Missing source sheet: {SOURCE}")
    source = Image.open(SOURCE).convert("RGBA")
    source_frames, offsets = _source_frames(source)
    frames = _apply_one_palette(source_frames)
    report = _validate(frames, offsets)

    atlas = Image.new("RGBA", (FRAME_COUNT * CELL_SIZE, CELL_SIZE), (0, 0, 0, 0))
    for index, frame in enumerate(frames):
        atlas.alpha_composite(frame, (index * CELL_SIZE, 0))
    atlas.save(OUTPUT, optimize=True)

    _make_contact_sheet(frames).save(CONTACT, optimize=True)
    preview = _make_preview(frames)
    preview[0].save(
        PREVIEW,
        save_all=True,
        append_images=preview[1:],
        duration=round(1000 / PREVIEW_FPS),
        loop=0,
        disposal=2,
        optimize=False,
    )
    REPORT.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

    print(json.dumps({"asset": str(OUTPUT.relative_to(ROOT)), **report}, indent=2))


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:  # Show a concise failure reason for CI and local use.
        print(f"Hero walk build failed: {exc}", file=sys.stderr)
        raise
