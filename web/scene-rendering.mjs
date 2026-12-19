const START_Y = 198;
const GATE_Y = 66;
const LANE_MIN_X = 170;
const LANE_MAX_X = 240;
const SCREEN_START_X = 68;
const SCREEN_GATE_X = 336;
const SCREEN_MIN_Y = 126;
const SCREEN_MAX_Y = 146;
const WAVE_START_TIME = 1.4;
const WAVE_END_TIME = 2.18;

export const SCENE = Object.freeze({
  groundY: 154,
  pulseEndX: 328,
});

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

// Game coordinates remain north-up for collision and triggers. Only the renderer
// projects forward progress onto the horizontal side-view ground plane.
export function projectActor(actor) {
  const forward = clamp((START_Y - actor.y) / (START_Y - GATE_Y), 0, 1);
  const lane = clamp((actor.x - LANE_MIN_X) / (LANE_MAX_X - LANE_MIN_X), 0, 1);
  return {
    x: Math.round(SCREEN_START_X + forward * (SCREEN_GATE_X - SCREEN_START_X)),
    y: Math.round(SCREEN_MIN_Y + lane * (SCREEN_MAX_Y - SCREEN_MIN_Y)),
  };
}

// Rotate screen directions into the existing world axes: right advances toward
// the gate (decreasing world y); up/down adjust the shallow side-view lane.
export function mapScreenDirections(active) {
  return {
    x: Number(active.has('down')) - Number(active.has('up')),
    y: Number(active.has('left')) - Number(active.has('right')),
  };
}

export function pulsePosition(beat, beatTime, rumbar) {
  if (beat !== 'wave' || beatTime < WAVE_START_TIME) return null;
  const progress = clamp((beatTime - WAVE_START_TIME) / (WAVE_END_TIME - WAVE_START_TIME), 0, 1);
  const start = projectActor(rumbar);
  return {
    x: Math.round(start.x + (SCENE.pulseEndX - start.x) * progress),
    y: SCENE.groundY,
  };
}
