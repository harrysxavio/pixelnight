const WIDTH = 410;
const HEIGHT = 502;
const GROUND = 355;
const CELL = 80;
const ACTORS = ['hero', 'rumbar', 'tizara', 'velaria', 'wolf'];
const ASSETS = ['trail', 'ruins', ...ACTORS, 'friend', 'flower', 'fire', 'shield', 'pulse'];
const LATIDO = ['listen', 'charge', 'wave', 'open'];
const PARTY_OFFSET = { rumbar: 102, tizara: 50, velaria: 74 };
const AMBER = ['#a75431', '#fbb958', '#ffe09c'];
const CYAN = ['#2f7284', '#63c5bc', '#b9f5d8'];
const DANGER = ['#742840', '#e9624e', '#ffbb73'];
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const between = (a, b, amount) => a + (b - a) * amount;

function loadAsset(name) {
  return new Promise(resolve => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = new URL(`./assets/${name}.png`, import.meta.url).href;
  });
}

export async function createWorld(canvas) {
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const assets = Object.fromEntries(await Promise.all(ASSETS.map(async name => [name, await loadAsset(name)])));
  let facing = 1;
  let lastRoom;
  let lastX;

  function rect(color, x, y, w, h) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function sprite(name, frame, x, y, size = CELL, flip = false) {
    const img = assets[name];
    if (!img) return;
    const column = Math.min(frame, Math.floor(img.naturalWidth / CELL) - 1);
    if (column < 0 || img.naturalHeight < CELL) return;
    ctx.save();
    if (flip) {
      ctx.translate(2 * Math.round(x), 0);
      ctx.scale(-1, 1);

    }
    ctx.drawImage(img, column * CELL, 0, CELL, CELL,
      Math.round(x - size / 2), Math.round(y - size), size, size);
    ctx.restore();
  }

  function shadow(x, y, width) {
    rect('#101324', x - width / 2 + 5, y - 2, width - 10, 5);
    rect('#101324', x - width / 2, y, width, 2);
  }

  function sparks(x, y, clock, palette, reach = 1) {
    for (let i = 0; i < 8; i++) {
      const k = (i / 8 + clock) % 1;
      const dx = (i % 2 ? 1 : -1) * (5 + (i * 9) % 21) * k * reach;
      const dy = -(4 + (i * 13) % 27) * k * reach;
      rect(palette[i % 3], x + dx, y + dy, i % 3 ? 2 : 3, 2);
    }
  }

  function backdrop(room, offset) {
    if (assets[room]) {
      // Enlarge the plate around its baseline, leaving enough bleed for parallax.
      ctx.drawImage(assets[room], -offset, -28, 442, 542);
    } else {
      rect('#101526', 0, 0, WIDTH, HEIGHT);
      rect('#172d3a', 0, GROUND - 5, WIDTH, 19);
      rect('#101d24', 0, GROUND + 14, WIDTH, HEIGHT - GROUND - 14);
    }
  }

  function ambience(room, offset, clock) {
    const ruins = room === 'ruins';
    for (let i = 0; i < 18; i++) {
      const angle = clock * (0.55 + i % 4 * 0.12) + i * 2.4;
      const x = 22 + (i * 71) % 391 - offset * (0.4 + i % 3 * 0.25) + Math.cos(angle) * 10;
      const y = 107 + (i * 43) % 269 + Math.sin(angle) * 6;
      const palette = ruins || i % 3 === 0 ? CYAN : AMBER;
      rect(palette[i % 3], x, y, i % 4 === 0 ? 3 : 2, 2);
    }
    // Drift leaves at two depths and ripple the pool below the path.
    for (let i = 0; i < 6; i++) {
      const k = (clock * .075 + i * .17) % 1;
      const x = 35 + i * 71 + Math.sin(16 * k) * 17 - offset;
      const y = 60 + k * 285;
      rect('#bb6038', x, y, 4, 2);
      rect('#f4b557', x + 3, y - 1, 2, 2);
      const wave = Math.sin(clock * 2 + i);
      rect('#96cfc96e', 172 + i * 13 + wave * 6, 382 + i * 7, 6 + wave * 4, 1);
      rect('#79bad217', 45 + i * 48 + wave * 14, 182 + i * 6, 64, 3);
    }
    // Pixel highlights move down the distant waterfall, not across the actors.
    if (ruins && assets.ruins) {
      for (let i = 0; i < 9; i++) {
        rect(CYAN[i % 2], 283 - offset + (i * 7) % 32, 102 + (clock * 32 + i * 19) % 120, 1, 3);
      }
    }
  }

  function doorway(x, opening, clock) {
    // The bolted door and its stone frame are painted into the trail plate.
    // Only the passage inside that frame changes when the roots give way.
    // Reveal the waterfall behind the stone arch in stepped pixel strips.
    for (let y = 0; y < 72; y += 3) {
      const radius = Math.round(Math.min(27, Math.sqrt(y * 54 + 18)) * opening);
      if (radius < 1) continue;
      const top = 195 + y;
      rect('#ffbc53', x - radius - 1, top, radius * 2 + 2, 3);
      if (assets.ruins) ctx.drawImage(assets.ruins, 251 - radius, 75 + y, radius * 2, 3,
        x - radius, top, radius * 2, 3);
    }
    if (opening < 0.25) return;
    for (let i = 0; i < 7; i++) {
      const step = (clock * 0.7 + i / 7) % 1;
      const dx = Math.sin(step * 5) * 24;
      rect(AMBER[i % 3], x + dx, 273 + step * 52, 6 + step * 4, 2);
    }
    sparks(x, 284, clock * 0.4, AMBER, 1.4);
  }

  function brazier(x, lit, wiggle) {
    // A small pixel-art stone basin marks the walkable obstruction.
    shadow(x, GROUND, 40);
    rect('#241e29', x - 13, 351, 26, 4);
    rect('#72616b', x - 9, 348, 18, 3);
    rect('#493c50', x - 6, 335, 12, 14);
    rect('#7f6872', x - 6, 340, 4, 7);
    rect('#211a28', x - 16, 326, 32, 7);
    rect('#534050', x - 12, 333, 24, 4);
    rect(lit ? '#af5934' : '#746275', x - 15, 326, 30, 2);
    rect('#8f4a32', x + 4, 329, 3, 2);
    if (lit) sprite('fire', 0, x, 337 + wiggle, 46);
  }

  function dangerZone(x) {
    // Segmented floor marks stay distinct from the amber ally effects.
    for (let i = -2; i <= 2; i++) {
      rect(DANGER[0], x + i * 20 - 9, GROUND + 2, 18, 6);
      rect(DANGER[1], x + i * 20 - 7, GROUND + 8, 14, 2);
    }
    rect(DANGER[2], x - 1, GROUND - 108, 3, 9);
    rect(DANGER[2], x - 1, GROUND - 96, 3, 3);
  }

  function draw(state, reducedMotion = false, movingAxis = 0) {
    const { room, x, party, time, phase, fx, warning, enemy, flower, door, lit, won, rescued, secret } = state;
    const progress = clamp(state.progress, 0, 1);
    const trail = room === 'trail';
    const clock = reducedMotion ? 0 : time;
    const moving = movingAxis !== 0 && phase === 'explore' && !(trail && LATIDO.includes(fx));
    if (room !== lastRoom || Math.abs(x - lastX) > 20) facing = 1;
    else if (moving) facing = Math.sign(movingAxis);
    lastRoom = room;
    lastX = x;

    const camera = clamp((x - 20) * 2.15, 0, 145);
    const pan = Math.round(camera * 0.2);
    const point = p => Math.round(80 + 4 * p - camera);
    const player = point(x);
    const formation = clamp((player - 27) / PARTY_OFFSET.rumbar, 0, 1);
    const companion = id => id === 'velaria' && phase === 'complete'
      ? clamp(player + 56, 0, 379)
      : player - PARTY_OFFSET[id] * formation;
    const idle = Math.floor(clock * 2) % 2;
    const walk = 2 + Math.floor(clock * 9) % 4;
    const beat = Math.sin(progress * Math.PI);
    const bob = Math.round(Math.sin(clock * 4) * 3);
    const portal = 324 - pan;
    const bloom = point(38);
    const basin = point(35);
    const threat = point(83);
    const hero = player + (reducedMotion ? 0 : Math.round(beat * (
      fx === 'dodge' ? -facing * 19 : fx === 'attack' ? facing * 15 : fx === 'hurt' ? -facing * 7 : 0)));

    backdrop(room, pan);
    ambience(room, pan, clock);
    if (trail) {
      if (door || fx === 'open') doorway(portal, fx === 'open' && !reducedMotion ? Math.max(0.06, progress) : 1, clock);
      sprite('flower', 0, bloom, GROUND - 1);
      if (secret || !flower || fx === 'inspect') sparks(bloom, 326, clock / 4, secret ? CYAN : AMBER, 0.8);
    } else {
      const strikingBasin = fx === 'fire' && phase === 'explore';
      brazier(basin, lit && (!strikingBasin || reducedMotion || progress > 0.7), bob);
      if (warning && !won) dangerZone(threat);
      if (!won && enemy > 0) {
        shadow(threat, GROUND, 57);
        sprite('wolf', warning ? 6 : fx === 'attack' || fx === 'hurt' ? 7 : idle, threat, GROUND);
      } else if (!rescued) {
        const friend = Math.max(point(90), player + 48);
        sprite('velaria', idle, friend, GROUND - 52 + bob, 68, true);
        shadow(friend, GROUND, 34);
        sprite('friend', 0, friend, GROUND);
        rect('#3b254c', friend - 13, GROUND - 9, 31, 3);
        rect('#78609a', friend + 10, GROUND - 11, 3, 6);
        sparks(friend, GROUND - 14, clock * 0.4, CYAN);
      }
    }

    for (const id of party) {
      const cx = companion(id);
      const floats = id === 'velaria';
      const listens = id === 'rumbar' && (fx === 'listen' || fx === 'charge')
        || floats && phase === 'complete' && fx === 'inspect';
      const reacts = id === 'rumbar' && ['wave', 'open'].includes(fx)
        || id === 'tizara' && fx === 'fire' && phase !== 'complete'
        || floats && (fx === 'shield' || phase === 'complete' && fx === 'fire') || fx === 'win';
      const lift = floats && phase === 'complete' && fx === 'win' && !reducedMotion ? Math.round(beat * 10) : 0;
      shadow(cx, GROUND, floats ? 24 : 43);
      sprite(id, listens ? 6 : reacts ? 7 : moving ? walk : idle,
        cx, GROUND - (floats ? 57 + bob + lift : 0), CELL, floats && phase === 'complete' ? true : facing < 0);
    }
    const examining = ['inspect', 'guard', 'shield'].includes(fx) || phase === 'choice';
    const reacting = ['attack', 'dodge', 'hurt', 'win', 'open'].includes(fx) || phase === 'complete';
    shadow(hero, GROUND, 45);
    sprite('hero', examining ? 6 : reacting ? 7 : moving ? walk : idle, hero, GROUND, CELL, phase !== 'complete' && facing < 0);

    if (fx === 'listen' || fx === 'charge') {
      sparks(companion('rumbar'), GROUND - (fx === 'listen' ? 16 : 32), clock, AMBER);
      if (fx === 'charge') sprite('pulse', 0, companion('rumbar'), GROUND + 5, 44);
    } else if (fx === 'wave') {
      const origin = companion('rumbar');
      const target = trail ? portal : threat;
      const travel = reducedMotion ? 1 : progress;
      sprite('pulse', 0, between(origin, target, travel), GROUND + 5, 62);
      if (!reducedMotion && travel > 0.2) sprite('pulse', 0, between(origin, target, travel - 0.18), GROUND + 3, 39);
    } else if (fx === 'fire') {
      const offering = phase === 'complete';
      const source = offering ? hero + 18 : companion('tizara');
      const target = offering ? companion('velaria') : phase === 'battle' ? threat : basin;
      const flame = between(source, target, reducedMotion ? 1 : progress);
      sprite('fire', 0, flame, GROUND - (offering ? 24 : 6), offering ? 40 : 62);
      sparks(flame, offering ? 303 : 320, clock, AMBER);
    } else if (fx === 'shield' || fx === 'guard') {
      const x = trail ? bloom : hero + 28;
      sprite('shield', 0, x, GROUND + 2, fx === 'shield' ? 65 : 49);
      sparks(x, 326, clock, CYAN);
    } else if (fx === 'attack' || fx === 'hurt' || fx === 'dodge' || fx === 'win') {
      sparks(fx === 'attack' ? threat - 14 : hero, GROUND - 23, clock, fx === 'hurt' ? DANGER : fx === 'dodge' ? CYAN : AMBER, 1.6);
    }
  }

  return draw;
}
