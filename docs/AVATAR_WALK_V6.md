# Avatar walk V6 — review candidate

This is the proposed walk and movement standard for the main avatar. The playable branch uses it; visual approval is still pending until the owner reviews it in the live simulator.

## What changed

- The old runtime sampled only 16 of the 32 source poses. It now plays all 32 in order and wraps directly from frame 31 to frame 0.
- The source had semi-transparent colored pixels around the silhouette. The build now clears alpha below 128, uses only alpha 0 or 255, and applies one shared 24-color palette without dithering.
- The walk art's feet floated above the floor and its visible center shifted against the idle pose. Every frame now keeps the same 112 × 112 scale, aligns its boot contact to y=128, and calibrates its root to x=62. Per-frame registration varies by at most two source pixels on either axis; no pose is scaled, trimmed, or distorted.
- Pressing, releasing, or reversing direction no longer changes speed immediately. Input ramps at a fixed rate, and the animation phase advances by actual distance travelled.

## Movement and timing

The game speed is 15 world units per second. One complete 32-pose cycle spans 16 world units, so it takes about 1.07 seconds at full speed and advances at 30 poses per second. At slower speeds, the cycle slows with the character; feet do not keep cycling while the character stands still.

The input ramp is 6 normalized units per second. At top speed that gives 0.17 seconds to accelerate or brake and about 1.25 world units of easing distance. Reversing direction crosses through zero speed. At the game's current scale of 4 screen pixels per world unit, the maximum stopping distance is about 5 screen pixels.

## Automated art checks

Install the builder's image libraries with `python -m pip install -r tools/animation/requirements.txt`, then run `python tools/animation/build_hero_walk_v6.py` to rebuild the atlas, contact sheet, infinitely looping 30 fps GIF, and QA report from `art-source/hero-walk-v6-generated-grid.png`.

- Atlas: 4096 × 128 px; 32 cells of 128 × 128 px.
- Shared scale: 112 × 112 source pixels per pose; runtime draw size: 96 × 96 screen pixels.
- Palette: 24 colors; alpha values: only 0 and 255.
- Ground contact: y=128 in all frames; root center: x=61.5–62.5 px.
- Source silhouette area varies by at most 8.95% across poses.
- The largest adjacent silhouette change is 25.55%; the 31→0 loop seam is 8.99%, below the median adjacent change of 13.22%. This is a numerical seam check, not a substitute for watching the GIF or simulator.
- The contact sheet shows all 32 sequential frames against both dark and light checkerboards so fringe pixels and clipped limbs are visible.

## Acceptance criteria for this and future walk cycles

1. The character faces the direction of travel; left and right steps alternate in a complete repeating gait.
2. There is no blank or duplicate endpoint. The final-to-first silhouette change must not exceed 1.35 times the median adjacent change.
3. Cell size and character scale stay fixed. Root registration varies by no more than 1 source pixel; boot contact stays on one baseline.
4. Alpha is binary, palette is shared across the cycle, and no fringe halo appears on dark or light backgrounds.
5. Every authored pose is used. Animation cadence follows travelled distance and slows with movement.
6. Acceleration, braking, and reversal are gradual and independent of whether the browser updates at 30, 60, or 120 Hz.
7. A live browser check confirms the avatar faces right while moving right, stays grounded, stops without foot sliding, and does not jump in size or position when walking begins or ends.

## Reference

Godot's official [2D animation tutorial](https://docs.godotengine.org/en/stable/tutorials/2d/2d_sprite_animation.html) recommends an explicit loop and shows that playback rate must be tuned to the sprite art. Its sample uses a different frame count and rate, so its numbers are not copied as a universal rule. This project uses all 32 authored poses and ties cadence to actual movement distance. The official [SpriteFrames reference](https://docs.godotengine.org/en/stable/classes/class_spriteframes.html) documents continuous loop behavior.
