export const SAVE_KEY = 'guardianes-del-umbral:root-trail:v1';
export const CHOICES = Object.freeze({
  light: { label: 'Ofrecer luz', message: 'Velaria se acerca y enciende su propia luz.', bond: 'Curiosidad' },
  untie: { label: 'Soltar una liana', message: 'Velaria gira, abre las alas y te saluda.', bond: 'Confianza' },
  wait: { label: 'Esperar en silencio', message: 'Velaria respira hondo y sale a su ritmo.', bond: 'Calma' },
});

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const distance = (a, x, y) => Math.hypot(a.x - x, a.y - y);
const actor = (x, y) => ({ x, y, action: 'idle', since: 0, facing: 1 });
const intro = 'Seguí el sendero. Inspeccioná lo que brilla.';
const reactionLength = 1.85;
const hasChoice = value => Object.hasOwn(CHOICES, value);

export function createGame(storage) {
  let previous = null;
  try {
    const value = JSON.parse(storage?.getItem(SAVE_KEY))?.choice;
    if (hasChoice(value)) previous = value;
  } catch { /* A denied or unusable save must not block play. */ }

  let state, beatAt, poseUntil, reactionAt, moving;
  function restart() {
    state = { room: 'trail', time: 0, paused: false, message: intro, avatar: actor(205, 180),
      rumbar: actor(180, 193), velaria: actor(205, 90), beat: null, beatTime: 0,
      doorOpen: false, canApproach: false, choosing: false, choice: null, rescued: false,
      saved: false, previous };
    state.velaria.action = 'float';
    moving = false;
    poseUntil = 0;
    beatAt = reactionAt = null;
  }
  restart();

  function pose(who, action) {
    if (who.action !== action) { who.action = action; who.since = state.time; }
  }

  function enterGlade() {
    Object.assign(state.avatar, { x: 205, y: 174 });
    Object.assign(state.rumbar, { x: 180, y: 189 });
    state.room = 'glade';
    state.message = 'Algo aletea entre las lianas. Acercate despacio.';
  }

  function updateBeat() {
    const t = state.time - beatAt;
    const next = t < 0.8 ? 'listen' : t < 1.4 ? 'charge' : t < 2.18 ? 'wave' : t < 2.94 ? 'open' : null;
    state.beatTime = t;
    if (next === state.beat) return;
    state.beat = next;
    if (next === 'listen') state.message = 'Rúmbar baja las orejas. Hay un hueco.';
    if (next === 'charge') state.message = 'Latido subterráneo…';
    if (next === 'wave') { state.message = 'Las raíces responden al pulso.'; pose(state.avatar, 'react'); }
    if (next === 'open') state.doorOpen = true;
    if (next === null) state.message = '¡Se abrió! Caminá hacia el arco para cruzar.';
  }

  function tick(dt, direction = {}) {
    if (state.paused) return;
    dt = clamp(dt, 0, 0.05);
    state.time += dt;
    const { avatar, rumbar, velaria } = state;
    if (state.room === 'trail' && beatAt === null && distance(avatar, 205, 117) < 10) beatAt = state.time;
    if (beatAt !== null && (state.beat !== null || state.beatTime === 0)) updateBeat();
    if (state.beat) {
      pose(rumbar, state.beat === 'listen' ? 'listen' : state.beat === 'open' ? 'idle' : 'pulse');
      return;
    }
    if (state.choice && !state.rescued && state.time - reactionAt >= reactionLength) {
      state.rescued = true;
      previous = state.previous = state.choice;
      try {
        storage?.setItem(SAVE_KEY, JSON.stringify({ choice: previous }));
        state.saved = Boolean(storage);
      } catch { /* Rescue still completes if local storage is unavailable. */ }
      pose(velaria, 'float');
      pose(rumbar, 'celebrate');
      return;
    }
    if (state.rescued) {
      if (state.time - rumbar.since > 1.15) pose(rumbar, 'idle');
      pose(avatar, 'idle');
      return;
    }
    if (state.choosing || state.choice) return;

    const x = direction.x || 0, y = direction.y || 0;
    const magnitude = Math.hypot(x, y);
    if (magnitude) {
      const stride = 48 * dt / Math.max(magnitude, 1);
      avatar.x = clamp(avatar.x + x * stride, 170, 240);
      const isTrail = state.room === 'trail';
      const minY = isTrail ? (state.doorOpen && Math.abs(avatar.x - 205) <= 18 ? 54 : 89) : 109;
      avatar.y = clamp(avatar.y + y * stride, minY, 198);
      if (x) avatar.facing = Math.sign(x);
      if (isTrail && avatar.y <= 66 && avatar.x >= 187 && avatar.x <= 223) enterGlade();
    }
    if (moving && !magnitude && avatar.action !== 'examine') {
      pose(avatar, 'look');
      poseUntil = state.time + 0.65;
    }
    if (magnitude) pose(avatar, 'walk');
    else if (state.time >= poseUntil) pose(avatar, 'idle');
    moving = Boolean(magnitude);

    const dx = clamp(avatar.x - 25, 155, 225) - rumbar.x;
    const dy = avatar.y + 12 - rumbar.y;
    const d = Math.hypot(dx, dy);
    if (d > 2) {
      const step = Math.min(d, dt * 58) / d;
      rumbar.x += dx * step; rumbar.y += dy * step;
      if (Math.abs(dx) > 4) rumbar.facing = Math.sign(dx);
    }
    pose(rumbar, d > 3 || magnitude ? 'walk' : 'idle');
    if (state.room === 'glade') {
      const near = distance(avatar, 205, 99) <= 24;
      if (near && !state.canApproach) {
        pose(velaria, 'startled');
        state.message = 'Es Velaria. Acercate con cuidado.';
      }
      state.canApproach = near;
      if (velaria.action === 'startled' && state.time - velaria.since >= 0.68) pose(velaria, 'observe');
    }
  }

  function interact() {
    if (state.paused || state.beat || state.choice || state.choosing) return;
    if (state.canApproach) {
      state.choosing = true;
      state.message = '¿Cómo te acercás a Velaria?';
      pose(state.velaria, 'observe');
    } else {
      state.message = state.room === 'glade' ? 'Una liana se tensa con cada aleteo.' :
        state.doorOpen ? 'Las raíces se apartaron. Hay un camino al otro lado.' :
          state.avatar.y < 145 ? 'Detrás de las raíces, la piedra suena hueca.' :
            'El musgo tibio dibuja un camino hacia el norte.';
    }
    pose(state.avatar, 'examine');
    poseUntil = state.time + 0.82;
  }

  function choose(choice) {
    if (state.paused || !state.choosing || !hasChoice(choice)) return false;
    state.choosing = false;
    state.choice = choice;
    reactionAt = state.time;
    state.message = CHOICES[choice].message;
    pose(state.avatar, 'react');
    pose(state.velaria, choice);
    return true;
  }

  return { get state() { return state; }, tick, interact, choose, restart,
    togglePause() { state.paused = !state.paused; } };
}
