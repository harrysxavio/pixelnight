const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const OFFSETS = { rumbar: 102, tizara: 50, velaria: 74 };
export const HERO_FRAME_COUNT = 16;
export const HERO_GRID_COLUMNS = 4;
const HERO_STRIDE = 16.8; // 16 poses × 70 ms at 15 world units/s; phase follows world distance.
const STRIDE = 8.5; // World units per four source poses; ~2.6 cycles/s at normal speed.
const PHASE = { hero: 0, rumbar: 0.24, tizara: 0.58, velaria: 0.81 };

// Runtime walk-sheet manifest: companions use 80×80 RGBA cells, anchor (40, 80).
// The avatar cycle advances by traveled world distance, so its feet keep pace
// with movement even when the camera follows or the input eases in and out.
// Each rig marks its shoulder/wing root, hip/body and striking zone by source row.
const RIG = { hero: [31, 57, 69], rumbar: [46, 62, 71], tizara: [39, 59, 69], velaria: [46, 56, 66] };
// Width at the feet of each drawing. Interpolate the stance *between*
// drawings, rather than shifting an entire body left and right at each joint.
const STANCE = { hero:[44,23,45,21], rumbar:[58,50,52,60], tizara:[52,48,40,47] };

export function walkPose(id, cycle) {
  const phase = (cycle + PHASE[id]) % 1;
  const sample = Math.floor(phase * 16);
  const key = Math.floor(sample / 4);
  const t = (sample % 4) / 4;
  const [shoulder, hip, shin] = RIG[id];
  const rise = Math.round(Math.cos(phase * 4 * Math.PI));
  const stride = STANCE[id];
  // A passing pose has overlapping boots. Don't widen that drawing to fake
  // a full stride: switch to the next open stance for the final half-step.
  const next = (key + 1) % 4;
  const source = id === 'hero' && key % 2 && t >= .5 ? next : key;
  const span = stride ? stride[key] * (1-t) + stride[next] * t : 0;
  const width = stride ? Math.round(80 * clamp(span / stride[source], .67, 1.15)) : 80;
  const bands = [[0, shoulder, rise, shoulder + rise, 80],
    [shoulder, hip, shoulder + rise, hip, 80]];
  // Taper down the length of the leg so the hip seam stays connected.
  for (let y = hip; y < 80; y += 2) {
    const end = Math.min(80, y + 2);
    const amount = Math.min(1, (y - hip) / (shin - hip));
    bands.push([y, end, y, end, Math.round(80 + amount * (width - 80))]);
  }
  return { frame: 2 + source, bands };
}

export function createMotion() {
  let previous, facing = 1, cycle = 0, heroCycle = 0, lag = 0, momentum = 0;
  return function sample({ room, x, time }, player, axis, canWalk, reduced) {
    // x is the game's world coordinate; player is its camera-adjusted screen coordinate.
    const reset = !previous || previous.room !== room || time < previous.time || Math.abs(x - previous.x) > 20;
    if (reset) {
      cycle = heroCycle = lag = 0;
      facing = previous ? 1 : (canWalk && Math.sign(axis) || 1);
      momentum = Number(!previous && canWalk && Boolean(axis));
    } else {
      const dt = time - previous.time;
      const worldDelta = x - previous.x;
      const screenDelta = player - previous.player;
      if (canWalk && worldDelta) {
        facing = Math.sign(worldDelta);
        // Companions keep their screen-space cadence; the hero follows actual game travel.
        cycle = (cycle + Math.abs(screenDelta) / STRIDE) % 1;
        heroCycle = (heroCycle + Math.abs(worldDelta) / HERO_STRIDE) % 1;
        momentum = 1;
      } else if (dt) {
        momentum *= Math.exp(-dt * 18);
      }
      // Freeze the last rendered formation when game time stops, even if the
      // input controller clears the key on pause. Ease back when time resumes.
      const target = canWalk && worldDelta ? facing * 9 : 0;
      lag += (target - lag) * (1 - Math.exp(-dt * 10));
    }
    previous = { room, x, player, time };
    const stretch = reduced ? 0 : lag;
    const formation = clamp((player - 27) / (OFFSETS.rumbar + stretch), 0, 1);
    return {
      facing,
      cycle,
      heroCycle,
      walking: !reduced && canWalk && momentum > 0.32,
      follow: id => player - (OFFSETS[id] + stretch) * formation,
    };
  };
}
