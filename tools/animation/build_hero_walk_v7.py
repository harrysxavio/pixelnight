#!/usr/bin/env python3
"""Build the guide-compliant 4x4 master walk atlas for the hero.

All 16 cells are consecutive right-facing poses in row-major time order.
The game mirrors this complete cycle for leftward travel without reordering it.
"""

from __future__ import annotations

import argparse
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "art-source" / "hero-walk-v7-generated-grid.png"
GUIDE_JOINTS = ROOT / "docs" / "animation" / "walk-guide" / "Pixel_Night_Marcha_4x4_Joints.json"
OUTPUT = ROOT / "web" / "assets" / "hero-walk-v7.png"
CONTACT = ROOT / "docs" / "art" / "hero-walk-v7-contact.png"
LEFT_PREVIEW = ROOT / "docs" / "art" / "hero-walk-v7-left-preview.gif"
RIGHT_PREVIEW = ROOT / "docs" / "art" / "hero-walk-v7-right-preview.gif"
REPORT = ROOT / "docs" / "art" / "hero-walk-v7-qa.json"

SOURCE_COLUMNS = 4
SOURCE_ROWS = 4
FRAME_COUNT = SOURCE_COLUMNS * SOURCE_ROWS
FRAME_DURATION_MS = 70
CELL_SIZE = 128
DRAW_SIZE = 112
CELL_OFFSET_X = (CELL_SIZE - DRAW_SIZE) // 2
GROUND_Y = round(CELL_SIZE * 0.93)
ALPHA_CUTOFF = 128
PALETTE_LIMIT = 32
WORLD_UNITS_PER_CYCLE = 16.8
TOP_SPEED_WORLD_UNITS_PER_SECOND = 15
SEAM_RATIO_LIMIT = 1.5


def _bounds(frame: Image.Image) -> dict[str, object]:
    """Return the opaque silhouette box and area for a single atlas cell."""
    alpha = np.asarray(frame.getchannel("A"))
    ys, xs = np.where(alpha > 0)
    if len(xs) == 0:
        raise ValueError("A source frame became empty after alpha cleanup")
    return {
        "bbox": [int(xs.min()), int(ys.min()), int(xs.max() + 1), int(ys.max() + 1)],
        "bottom": int(ys.max() + 1),
        "opaque_pixels": int(len(xs)),
    }


def _source_frames(source: Image.Image) -> list[Image.Image]:
    """Crop all 16 consecutive master poses in their original temporal order."""
    width, height = source.size
    master_frames: list[Image.Image] = []
    shared_vertical_offset: int | None = None
    for index in range(FRAME_COUNT):
        row, column = divmod(index, SOURCE_COLUMNS)
        # Proportional bounds also work when the generated sheet is not evenly divisible by four.
        bounds = (
            round(column * width / SOURCE_COLUMNS),
            round(row * height / SOURCE_ROWS),
            round((column + 1) * width / SOURCE_COLUMNS),
            round((row + 1) * height / SOURCE_ROWS),
        )
        cell = source.crop(bounds).convert("RGBA")

        # Convert antialiased transparency to clean binary alpha before pixel scaling.
        alpha = cell.getchannel("A").point(lambda value: 255 if value >= ALPHA_CUTOFF else 0)
        cleaned = cell.convert("RGB").convert("RGBA")
        cleaned.putalpha(alpha)

        # Scale every full cell identically; do not trim or horizontally recenter a changing silhouette.
        scaled = cleaned.resize((DRAW_SIZE, DRAW_SIZE), Image.Resampling.NEAREST)
        scaled_alpha = np.asarray(scaled.getchannel("A"))
        ys, _ = np.where(scaled_alpha > 0)
        if len(ys) == 0:
            raise ValueError(f"Source frame {index} is empty after scaling")
        # F01 establishes one local pivot. Every later pose uses the same offset;
        # never recenter a frame from its own bounding box or foot position.
        if shared_vertical_offset is None:
            shared_vertical_offset = GROUND_Y - (int(ys.max()) + 1)
        offset_y = shared_vertical_offset
        canvas = Image.new("RGBA", (CELL_SIZE, CELL_SIZE), (0, 0, 0, 0))
        canvas.alpha_composite(scaled, (CELL_OFFSET_X, offset_y))
        master_frames.append(canvas)

    return master_frames


def _apply_shared_palette(frames: list[Image.Image]) -> list[Image.Image]:
    """Quantize all 16 poses to the same no-dither palette to avoid color shimmer."""
    samples = []
    for frame in frames:
        rgba = np.asarray(frame)
        visible = rgba[:, :, 3] > 0
        samples.append(rgba[:, :, :3][visible])
    packed = np.concatenate(samples, axis=0)
    sample_image = Image.fromarray(packed.reshape((-1, 1, 3)).astype(np.uint8), "RGB")
    shared = sample_image.quantize(
        colors=PALETTE_LIMIT,
        method=Image.Quantize.MEDIANCUT,
        dither=Image.Dither.NONE,
    )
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


def _silhouette_change(first: Image.Image, second: Image.Image) -> float:
    """Compare binary silhouettes without treating transparent RGB as visible art."""
    left = np.asarray(first.getchannel("A")) > 0
    right = np.asarray(second.getchannel("A")) > 0
    union = left | right
    return float(np.count_nonzero(left ^ right) / np.count_nonzero(union))


def _cycle_metrics(frames: list[Image.Image], frame_range: range) -> dict[str, object]:
    """Measure all neighboring poses and the final-to-first loop seam."""
    indices = list(frame_range)
    changes = [
        _silhouette_change(frames[index], frames[indices[(position + 1) % len(indices)]])
        for position, index in enumerate(indices)
    ]
    typical = float(np.median(changes[:-1]))
    seam = changes[-1]
    ratio = seam / typical if typical else 0.0
    if ratio > SEAM_RATIO_LIMIT:
        raise AssertionError(
            f"Loop seam is too abrupt for frames {indices[0]}–{indices[-1]}: "
            f"{seam:.3f} vs median neighbor change {typical:.3f} (ratio {ratio:.2f})"
        )
    if max(changes) > 0.45:
        raise AssertionError(f"A walk pose changes too abruptly in frames {indices}: {max(changes):.3f}")
    return {
        "frame_indices": indices,
        "adjacent_silhouette_change": [round(value, 4) for value in changes],
        "median_neighbor_change": round(typical, 4),
        "loop_seam_change": round(seam, 4),
        "loop_seam_to_median_ratio": round(ratio, 4),
    }


def _load_guide_frames() -> list[dict[str, object]]:
    """Load and verify the user's 16-pose biomechanical contract."""
    guide = json.loads(GUIDE_JOINTS.read_text(encoding="utf-8"))
    expected = {
        "frame_count": FRAME_COUNT,
        "layout": {"columns": SOURCE_COLUMNS, "rows": SOURCE_ROWS, "order": "row-major"},
        "facing": "right",
        "left": "mirror x, same frame order",
        "frame_duration_ms": FRAME_DURATION_MS,
    }
    for key, value in expected.items():
        if guide.get(key) != value:
            raise AssertionError(f"Walk guide contract changed at {key}: expected {value!r}, got {guide.get(key)!r}")
    guide_frames = guide.get("frames")
    if not isinstance(guide_frames, list) or len(guide_frames) != FRAME_COUNT:
        raise AssertionError(f"The walk guide must describe exactly {FRAME_COUNT} consecutive poses")
    for expected_number, frame in enumerate(guide_frames, start=1):
        limbs = frame.get("limbs", {})
        if frame.get("frame") != expected_number or not frame.get("phase"):
            raise AssertionError(f"Walk guide frame {expected_number} is missing its number or phase")
        if set(limbs) != {"D", "I"} or any(not limbs[side].get("contact") for side in ("D", "I")):
            raise AssertionError(f"Walk guide frame {expected_number} must define both limb contacts")
    return guide_frames


def _validate(frames: list[Image.Image], guide_frames: list[dict[str, object]]) -> dict[str, object]:
    """Reject incomplete, unstable, or non-looping output and return QA evidence."""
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
        raise AssertionError(f"Alpha must be binary to prevent colored edge halos; got {alpha_values}")

    colors = set()
    bounds = []
    for frame in frames:
        rgba = np.asarray(frame)
        visible = rgba[:, :, 3] > 0
        colors.update(map(tuple, np.unique(rgba[:, :, :3][visible], axis=0).tolist()))
        bounds.append(_bounds(frame))
    if len(colors) > PALETTE_LIMIT:
        raise AssertionError(f"Palette has {len(colors)} colors; limit is {PALETTE_LIMIT}")

    bottoms = [int(item["bottom"]) for item in bounds]
    if max(bottoms) - min(bottoms) > 2:
        raise AssertionError(f"The fixed-pivot floor contact varies by more than 2 px: {bottoms}")

    if any(np.array_equal(np.asarray(a), np.asarray(b)) for a, b in zip(frames, frames[1:])):
        raise AssertionError("The master cycle contains duplicate consecutive poses")
    if np.array_equal(np.asarray(frames[-1]), np.asarray(frames[0])):
        raise AssertionError("F16 must prepare the next contact; do not duplicate F01")

    master_cycle = _cycle_metrics(frames, range(FRAME_COUNT))
    mirrored_cycle = _cycle_metrics([ImageOps.mirror(frame) for frame in frames], range(FRAME_COUNT))
    areas = [int(item["opaque_pixels"]) for item in bounds]
    phase_manifest = [
        {
            "frame": frame["frame"],
            "phase": frame["phase"],
            "D_contact": frame["limbs"]["D"]["contact"],
            "I_contact": frame["limbs"]["I"]["contact"],
        }
        for frame in guide_frames
    ]
    return {
        "source_grid": [SOURCE_COLUMNS, SOURCE_ROWS],
        "source_order": "F01–F16, all right-facing; 4x4 row-major from left to right, top to bottom",
        "left_direction": "mirror each pose horizontally in runtime; preserve F01–F16 order",
        "phase_manifest": phase_manifest,
        "frame_count": FRAME_COUNT,
        "atlas_px": [SOURCE_COLUMNS * CELL_SIZE, SOURCE_ROWS * CELL_SIZE],
        "cell_px": [CELL_SIZE, CELL_SIZE],
        "runtime_grid": [SOURCE_COLUMNS, SOURCE_ROWS],
        "anchor_px": [CELL_SIZE // 2, GROUND_Y],
        "palette_colors": len(colors),
        "alpha_values": alpha_values,
        "source_alpha_cutoff": ALPHA_CUTOFF,
        "uniform_scaled_cell_px": [DRAW_SIZE, DRAW_SIZE],
        "horizontal_registration": "shared cell center; no per-pose horizontal recentering",
        "fixed_pivot_y_px": GROUND_Y,
        "visible_boot_bottom_range_px": [min(bottoms), max(bottoms)],
        "frame_duration_ms": FRAME_DURATION_MS,
        "fps_at_top_speed": round(1000 / FRAME_DURATION_MS, 2),
        "cycle_seconds_at_top_speed": round(WORLD_UNITS_PER_CYCLE / TOP_SPEED_WORLD_UNITS_PER_SECOND, 4),
        "world_units_per_cycle": WORLD_UNITS_PER_CYCLE,
        "master_cycle": master_cycle,
        "mirrored_left_cycle": mirrored_cycle,
        "silhouette_area_range_px": [min(areas), max(areas)],
        "silhouette_area_ratio": round(max(areas) / min(areas), 4),
        "per_frame_bounds": bounds,
    }


def _contact_sheet(frames: list[Image.Image], guide_frames: list[dict[str, object]]) -> Image.Image:
    """Create an enlarged 4x4 sheet showing each direction and frame index."""
    scale = 2
    cell = CELL_SIZE * scale
    gap = 26
    title_height = 28
    image = Image.new("RGB", (SOURCE_COLUMNS * cell, title_height + SOURCE_ROWS * (cell + gap)), (12, 16, 27))
    draw = ImageDraw.Draw(image)
    draw.text((8, 7), "RIGHT-FACING MASTER · F01–F16 · chronological row-major order · 70 ms/frame", fill=(231, 220, 194))
    for index, frame in enumerate(frames):
        row, column = divmod(index, SOURCE_COLUMNS)
        left = column * cell
        top = title_height + row * (cell + gap)
        checker_color = (24, 31, 45) if row % 2 == 0 else (35, 43, 58)
        tile = Image.new("RGB", (cell, cell), checker_color)
        draw_tile = ImageDraw.Draw(tile)
        for y in range(0, cell, 24):
            for x in range(0, cell, 24):
                if (x // 24 + y // 24) % 2 == 0:
                    draw_tile.rectangle((x, y, x + 23, y + 23), fill=(32, 41, 57))
        enlarged = frame.resize((cell, cell), Image.Resampling.NEAREST)
        tile.paste(enlarged, (0, 0), enlarged)
        image.paste(tile, (left, top))
        draw.rectangle((left, top + cell, left + cell - 1, top + cell + gap - 1), fill=(12, 16, 27))
        phase = str(guide_frames[index]["phase"])
        draw.text((left + 7, top + cell + 5), f"F{index + 1:02d} · {phase}", fill=(231, 220, 194))
    return image


def _preview(frames: list[Image.Image], frame_range: range) -> list[Image.Image]:
    """Render one direction as a transparent-sprite preview on a dark test stage."""
    result = []
    for index in frame_range:
        stage = Image.new("RGBA", (480, 400), (18, 22, 36, 255))
        draw = ImageDraw.Draw(stage)
        draw.line((0, 330, 479, 330), fill=(67, 77, 97, 255), width=2)
        draw.ellipse((157, 323, 323, 337), fill=(8, 10, 18, 255))
        enlarged = frames[index].resize((288, 288), Image.Resampling.NEAREST)
        pivot_y = round(GROUND_Y * 288 / CELL_SIZE)
        stage.alpha_composite(enlarged, (96, 330 - pivot_y))
        result.append(stage.convert("P", palette=Image.Palette.ADAPTIVE, colors=256))
    return result


def _png_bytes(image: Image.Image) -> bytes:
    """Serialize a PNG deterministically in memory for normal builds and --check."""
    output = io.BytesIO()
    image.save(output, format="PNG", optimize=True)
    return output.getvalue()


def _gif_bytes(frames: list[Image.Image]) -> bytes:
    """Serialize an infinitely looping preview at the guide's 70 ms cadence."""
    output = io.BytesIO()
    frames[0].save(
        output,
        format="GIF",
        save_all=True,
        append_images=frames[1:],
        duration=FRAME_DURATION_MS,
        loop=0,
        disposal=2,
        optimize=False,
    )
    return output.getvalue()


def _build_outputs() -> dict[Path, bytes]:
    """Build atlas, contact sheet, direction previews, and a reproducible QA report."""
    if not SOURCE.exists():
        raise FileNotFoundError(f"Missing source sheet: {SOURCE}")
    if not GUIDE_JOINTS.exists():
        raise FileNotFoundError(f"Missing walk guide joint contract: {GUIDE_JOINTS}")
    guide_frames = _load_guide_frames()
    source = Image.open(SOURCE).convert("RGBA")
    frames = _apply_shared_palette(_source_frames(source))
    report = _validate(frames, guide_frames)

    atlas = Image.new("RGBA", (SOURCE_COLUMNS * CELL_SIZE, SOURCE_ROWS * CELL_SIZE), (0, 0, 0, 0))
    for index, frame in enumerate(frames):
        row, column = divmod(index, SOURCE_COLUMNS)
        atlas.alpha_composite(frame, (column * CELL_SIZE, row * CELL_SIZE))
    report_bytes = (json.dumps(report, indent=2) + "\n").encode("utf-8")
    return {
        OUTPUT: _png_bytes(atlas),
        CONTACT: _png_bytes(_contact_sheet(frames, guide_frames)),
        LEFT_PREVIEW: _gif_bytes(_preview([ImageOps.mirror(frame) for frame in frames], range(FRAME_COUNT))),
        RIGHT_PREVIEW: _gif_bytes(_preview(frames, range(FRAME_COUNT))),
        REPORT: report_bytes,
    }


def main() -> None:
    """Write reproducible deliverables or compare them with the source using --check."""
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="validate the source and compare generated files without writing")
    args = parser.parse_args()
    outputs = _build_outputs()
    if args.check:
        stale = [str(path.relative_to(ROOT)) for path, content in outputs.items() if not path.exists() or path.read_bytes() != content]
        if stale:
            raise AssertionError(f"Generated outputs are missing or stale: {stale}")
        print(json.loads(outputs[REPORT].decode("utf-8")))
        print("Hero walk v7 outputs match the 4x4 source.")
        return
    for path, content in outputs.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(content)
    print(json.loads(outputs[REPORT].decode("utf-8")))


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:  # Show a concise failure reason for CI and local use.
        print(f"Hero walk v7 build failed: {exc}", file=sys.stderr)
        raise
