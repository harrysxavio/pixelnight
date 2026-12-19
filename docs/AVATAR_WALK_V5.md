# Avatar walk cycle V5

The playable avatar uses 16 frames from the 32-cell generated sheet, sampled at every other cell. Every source cell is transformed with the same 0.5 scale and the same origin; no per-frame crop, resize-to-bounds, or recentering is applied. This keeps the head, body scale, and foot anchor registered while the legs, scarf, and lantern move.

The runtime selects the 16 frames by traveled distance. At the current walk speed and stride, the effective animation update is about 21 frames per second, so a 30 FPS screen does not skip animation frames. Pixel rendering remains nearest-neighbor.

Asset: `web/assets/hero-walk-v3.png` (2048 x 128 px; 16 cells of 128 x 128). This is the active atlas loaded by `web/world.mjs`; `hero-pose-v3.png` remains the idle/action sheet.

The composition follows the user's reference gait for a complete side-view cycle. The 16-frame sheet is original project art.
