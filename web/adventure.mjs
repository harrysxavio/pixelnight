export const SAVE_KEY = 'guardianes-del-umbral:adventure:v1';

const PARTY = ['rumbar', 'tizara', 'velaria'];
const START = 20, FLOWER = 38, DOOR = 65, EXIT = 90;
const ENTRY = 8, RETURN = 10, BRAZIER = 35, RETREAT = 52, WOLF = 65, FRIEND = 90;
const MAX_HP = 5, MAX_ENEMY = 6, SPEED = 22;
const FLAGS = ['flower', 'door', 'lit', 'won', 'rescued', 'secret'];
const CHOICES = {
  light: { bond: 'Curiosidad', fx: 'fire', message: 'Velaria prende su propia luz y se acerca.', clue: 'La luz que le prestaste vuelve como un recuerdo.' },
  untie: { bond: 'Confianza', fx: 'win', message: 'Velaria abre las alas. «¡Una liana menos!»', clue: 'Velaria dibuja con luz la liana que soltaste.' },
  wait: { bond: 'Calma', fx: 'inspect', message: 'Velaria respira hondo y sale a su ritmo.', clue: 'En el silencio, Velaria te muestra un recuerdo.' },
};
const LATIDO = [
  ['listen', 0.8, 'Rúmbar baja las orejas. Hay un hueco.'],
  ['charge', 0.6, 'Rúmbar prepara su Latido subterráneo…'],
  ['wave', 0.78, 'Las raíces responden al pulso.'],
  ['open', 0.76, 'La puerta se abrió. Seguí hasta el arco.'],
];
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const choiceFor = id => Object.hasOwn(CHOICES, id) ? CHOICES[id] : undefined;

function fresh() {
  return {
    room: 'trail', x: START, party: PARTY.slice(0, 2), time: 0, hp: MAX_HP, enemy: MAX_ENEMY,
    phase: 'explore', fx: '', progress: 0, warning: false,
    message: 'Seguí el sendero. Inspeccioná lo que brilla.', cooldown: 0,
    ...Object.fromEntries(FLAGS.map(flag => [flag, false])), saved: false, bond: '',
  };
}

function isCheckpoint(value) {
  if (!value || value.version !== 1 || !['trail', 'ruins'].includes(value.room) ||
      !Number.isFinite(value.x) || value.x < 0 || value.x > 100 ||
      !Number.isInteger(value.hp) || value.hp < 1 || value.hp > MAX_HP ||
      !Array.isArray(value.party) || !value.party.every(id => PARTY.includes(id)) ||
      new Set(value.party).size !== value.party.length ||
      !FLAGS.every(flag => typeof value[flag] === 'boolean') || typeof value.complete !== 'boolean') return false;
  if ((value.room === 'ruins' || value.lit) && !value.door || value.won && !value.lit ||
      value.rescued !== Boolean(choiceFor(value.choice)) || value.rescued && !value.won ||
      !value.rescued && (value.choice !== null || value.party.includes('velaria')) ||
      value.secret && (!value.flower || !value.rescued) ||
      value.complete && (!value.rescued || value.room !== 'ruins' || value.x < FRIEND)) return false;
  if (value.room === 'trail') return value.door || value.x <= DOOR;
  return value.won || value.x < WOLF && (value.lit || value.x <= BRAZIER);
}

export function createAdventure(storage) {
  function readCheckpoint() {
    try {
      const value = JSON.parse(storage?.getItem(SAVE_KEY));
      return isCheckpoint(value) ? value : null;
    } catch { return null; }
  }

  let s = fresh();
  let hasSave = Boolean(readCheckpoint());
  let choice = null, latido = -1, fxTime = 0, fxDuration = 0;
  let strikeIn = 0, attackIn = 0, stance = '';
  const has = id => s.party.includes(id);
  const nearFlower = () => Math.abs(s.x - FLOWER) <= 5;
  const nearBrazier = () => s.x >= BRAZIER - 4 && s.x <= BRAZIER;

  function checkpoint() {
    return {
      version: 1, room: s.room, x: s.phase === 'battle' ? RETREAT : s.phase === 'choice' ? FRIEND : s.x,
      hp: s.hp, party: s.party, ...Object.fromEntries(FLAGS.map(flag => [flag, s[flag]])),
      choice, complete: s.phase === 'complete',
    };
  }

  function save() {
    try {
      storage.setItem(SAVE_KEY, JSON.stringify(checkpoint()));
      hasSave = s.saved = true;
    } catch { s.saved = false; }
    return s.saved;
  }

  function effect(fx, seconds = 0.6) {
    s.fx = fx;
    s.progress = fxTime = 0;
    fxDuration = seconds;
  }

  function resetTimers() {
    latido = -1;
    fxTime = fxDuration = strikeIn = attackIn = 0;
    stance = '';
  }

  function newGame() {
    s = fresh();
    resetTimers();
    choice = null;
    if (!storage) return;
    try {
      if (typeof storage.removeItem === 'function') storage.removeItem(SAVE_KEY);
      else storage.setItem(SAVE_KEY, '');
      hasSave = false;
    } catch {
      if (hasSave) s.message = 'Partida nueva; no se pudo borrar el guardado anterior.';
    }
  }

  function load() {
    const data = readCheckpoint();
    hasSave = Boolean(data);
    if (!data) {
      s.saved = false;
      s.message = 'No hay una partida guardada válida.';
      return;
    }
    resetTimers();
    choice = data.choice;
    const result = choiceFor(choice);
    s = fresh();
    for (const flag of FLAGS) s[flag] = data[flag];
    Object.assign(s, {
      room: data.room, x: data.x, hp: data.hp, party: PARTY.filter(id => data.party.includes(id)),
      saved: true, enemy: data.won ? 0 : MAX_ENEMY,
      phase: data.complete ? 'complete' : 'explore', bond: result?.bond ?? '',
      message: data.complete ? result.message : 'Volviste al último punto guardado.',
    });
  }

  function nextLatido() {
    const stage = LATIDO[++latido];
    if (!stage) {
      latido = -1;
      effect('', 0);
      return;
    }
    const [fx, seconds, message] = stage;
    s.message = message;
    effect(fx, seconds);
    if (fx === 'open') {
      s.door = true;
      save();
    }
  }

  function beginBattle() {
    s.phase = 'battle';
    s.enemy = MAX_ENEMY;
    s.warning = false;
    s.cooldown = attackIn = 0;
    strikeIn = 1.15;
    stance = '';
    effect('', 0);
    s.message = 'El Lobo de sombra corta el paso. Observá su ataque.';
  }

  function retreat(message) {
    s.phase = 'explore';
    s.x = RETREAT;
    s.hp = MAX_HP;
    s.enemy = MAX_ENEMY;
    s.warning = false;
    s.cooldown = 0;
    stance = '';
    s.message = message;
  }

  function hit(damage, fx, message) {
    s.enemy = Math.max(0, s.enemy - damage);
    if (s.enemy > 0) {
      s.message = message;
      effect(fx);
      return;
    }
    s.phase = 'explore';
    s.won = true;
    s.warning = false;
    s.cooldown = 0;
    s.message = 'El Lobo de sombra baja la cabeza y te deja pasar.';
    effect('win', 1.1);
    save();
  }

  function enemyTurn(dt) {
    strikeIn -= dt;
    if (strikeIn > 1e-9) return;
    if (!s.warning) {
      s.warning = true;
      strikeIn = 1;
      s.message = '¡El lobo se agazapa! Esquivá o cubrite.';
      return;
    }
    s.warning = false;
    strikeIn = 1.4;
    if (stance === 'dodge') {
      s.message = '¡Esquivaste el zarpazo!';
      effect('dodge', 0.45);
    } else if (stance === 'shield') {
      s.message = 'El escudo de Velaria detuvo el zarpazo.';
      effect('shield');
    } else if (s.hp <= (stance === 'guard' ? 1 : 2)) {
      retreat('Te retirás a salvo. Podés volver a intentarlo.');
      effect('hurt');
    } else {
      s.hp -= stance === 'guard' ? 1 : 2;
      s.message = stance === 'guard' ? 'Tu guardia amortiguó el golpe.' : 'El zarpazo te alcanzó.';
      effect(stance === 'guard' ? 'guard' : 'hurt');
    }
    stance = '';
  }

  function step(dt, axis) {
    s.time += dt;
    s.cooldown = Math.max(0, s.cooldown - dt);
    attackIn = Math.max(0, attackIn - dt);
    if (s.fx) {
      fxTime += dt;
      if (fxTime + 1e-9 < fxDuration) s.progress = fxTime / fxDuration;
      else if (latido >= 0) nextLatido();
      else effect('', 0);
    }
    if (s.phase === 'battle') enemyTurn(dt);
    if (s.phase !== 'explore' || latido >= 0) return;
    const limit = s.room === 'trail' ? (s.door ? 100 : DOOR) : s.won ? 100 : s.lit ? WOLF : BRAZIER;
    s.x = clamp(s.x + SPEED * axis * dt, 0, limit);
    if (s.room === 'trail' && !s.door && s.x >= DOOR && has('rumbar')) nextLatido();
    if (s.room === 'ruins' && !s.won && s.x >= WOLF) beginBattle();
  }

  function tick(dt, axis = 0) {
    if (!Number.isFinite(dt) || dt <= 0) return;
    axis = axis === 1 || axis === -1 ? axis : 0;
    // Bound catch-up after a suspended browser tab and substep landmark crossings.
    const elapsed = Math.min(dt, 10);
    const steps = Math.ceil(elapsed / 0.025);
    for (let i = 0; i < steps; i++) step(elapsed / steps, axis);
  }

  function inspect() {
    effect('inspect');
    if (s.room === 'trail') {
      if (s.x >= EXIT && s.door) {
        s.room = 'ruins';
        s.x = ENTRY;
        s.message = 'Ruinas de la Cascada. Un brasero corta el camino.';
        save();
      } else if (nearFlower()) {
        const changed = !s.flower;
        s.flower = true;
        if (s.rescued && has('velaria') && !s.secret) {
          s.secret = true;
          s.hp = MAX_HP;
          s.message = `Velaria: ${choiceFor(choice).clue}`;
          effect('shield', 1);
          save();
          return;
        }
        s.message = s.secret ? 'La flor guarda el recuerdo de Velaria.' : s.rescued
          ? 'Hay un reflejo oculto. Volvé con Velaria.' : 'La flor late. No sos la primera persona en pasar por acá.';
        if (changed) save();
      } else if (!s.door && s.x >= DOOR - 6) {
        s.message = 'Las raíces vibran. Rúmbar podría escuchar.';
      } else {
        s.message = s.door ? 'El arco abierto está más adelante.' : 'Las huellas siguen hacia las raíces.';
      }
    } else if (s.x <= RETURN) {
      s.room = 'trail';
      s.x = EXIT + 2;
      s.message = 'De vuelta al Sendero de las Raíces.';
      save();
    } else if (s.x >= FRIEND && s.won) {
      if (s.rescued) {
        s.message = s.secret ? 'Velaria: La flor ya tiene una historia para la próxima noche.' :
          'Velaria: Volvamos a la flor. Creo que guarda algo.';
      } else {
        s.phase = 'choice';
        s.message = 'Velaria: ¿Me ayudás a salir sin romper las lianas?';
      }
    } else {
      s.message = !s.lit && nearBrazier() ? 'El relieve pide inclinar el reloj junto al brasero.' : 'La cascada esconde un aleteo más adelante.';
    }
  }

  function battleAct(id) {
    if (id === 'flee') {
      retreat('Te alejaste del lobo. Podés volver cuando quieras.');
      effect('dodge');
    } else if (id === 'attack' && attackIn <= 1e-9) {
      attackIn = 0.45;
      hit(1, 'attack', 'Tu golpe hizo retroceder al lobo.');
    } else if ((id === 'guard' || id === 'dodge') && s.warning) {
      stance = id;
      effect(id);
      s.message = id === 'guard' ? 'Te cubrís para amortiguar el golpe.' : 'Te apartás justo a tiempo.';
    } else if ((id === 'guard' || id === 'dodge') && !s.warning) {
      s.message = 'Esperá a que el lobo se agazape.';
    } else if (id === 'skill' && s.cooldown <= 1e-9) {
      if (has('velaria') && (s.warning || !has('tizara') && !has('rumbar'))) {
        stance = 'shield';
        effect('shield');
        s.message = 'Velaria te cubre para el próximo golpe.';
      } else if (has('tizara')) {
        hit(2, 'fire', 'Tizara distrae al lobo con una llamarada.');
      } else if (has('rumbar')) {
        strikeIn += 0.45;
        hit(1, 'wave', 'El Latido de Rúmbar descoloca al lobo.');
      } else {
        s.message = 'Activá un compañero para usar su habilidad.';
        return;
      }
      if (s.phase === 'battle') s.cooldown = 3;
    }
  }

  function toggle(id) {
    if (id === 'velaria' && !s.rescued) return;
    s.party = PARTY.filter(member => member === id ? !has(member) : has(member));
    if (id !== 'rumbar' || s.room !== 'trail' || s.door || s.x < DOOR) return;
    if (has(id) && latido < 0) nextLatido();
    else if (!has(id) && latido >= 0) {
      latido = -1;
      effect('', 0);
      s.message = 'El pulso se apagó. Rúmbar puede volver a escuchar.';
    }
  }

  function act(id) {
    if (typeof id !== 'string') return;
    if (id === 'new') return newGame();
    if (id === 'load') return load();
    if (id === 'save') {
      const saved = save();
      if (s.phase === 'explore') s.message = saved ? 'Punto guardado.' : 'No se pudo guardar en este navegador.';
      return;
    }
    if (PARTY.includes(id)) return toggle(id);
    if (s.phase === 'battle') return battleAct(id);
    if (s.phase === 'choice') {
      const result = choiceFor(id);
      if (!result) return;
      choice = id;
      s.bond = result.bond;
      s.message = result.message;
      s.rescued = true;
      s.party = PARTY.filter(member => member === 'velaria' || has(member));
      s.phase = 'complete';
      effect(result.fx, 1.5);
      save();
      return;
    }
    if (s.phase === 'complete') {
      if (id !== 'continue') return;
      s.phase = 'explore';
      s.message = 'Velaria está a salvo. Volvé a la flor para ver su secreto.';
      save();
      return;
    }
    if (latido >= 0) return;
    if (id === 'inspect') inspect();
    if (id === 'tilt' && s.room === 'ruins' && !s.lit && nearBrazier()) {
      if (!has('tizara')) {
        s.message = 'El brasero está frío. Tizara puede encenderlo.';
        return;
      }
      s.lit = true;
      s.message = 'Tizara prendió el brasero con tu inclinación.';
      effect('fire', 1);
      save();
    }
  }

  function action() {
    if (s.phase === 'battle') return 'Atacar';
    if (s.phase === 'complete') return 'Continuar';
    if (s.phase === 'choice' || latido >= 0) return '';
    if (s.room === 'trail') {
      if (s.door && s.x >= EXIT) return 'Entrar en las ruinas';
      if (nearFlower()) return 'Inspeccionar flor';
    } else {
      if (s.x <= RETURN) return 'Volver al sendero';
      if (!s.lit && nearBrazier()) return 'Activar brasero';
      if (s.won && s.x >= FRIEND) return s.rescued ? 'Hablar con Velaria' : 'Ayudar a Velaria';
    }
    return 'Inspeccionar';
  }

  return { get state() { return { ...s, party: [...s.party], hasSave, action: action() }; }, tick, act };
}
