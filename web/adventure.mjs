import { ENCOUNTERS, MAX_ENEMY } from './encounter.mjs';
import { CHALLENGE_X, ENCOUNTER_X, LANDMARK_X, ZONES, freshProgress, levelsFor, questsFor, validProgress } from './quests.mjs';
import { MOVES, SKILLS } from './skills.mjs';

export const SAVE_KEY = 'guardianes-del-umbral:adventure:v1';

const PARTY = ['rumbar', 'tizara', 'velaria'];
const START = 20, FLOWER = 38, DOOR = 65, EXIT = 90;
const ENTRY = 8, RETURN = 10, BRAZIER = CHALLENGE_X, RETREAT = 52, FRIEND = LANDMARK_X;
const MAX_HP = 5, SPEED = 22;
const equipDefaults = () => ({ rumbar: 0, tizara: 0, velaria: 0 });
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
    phase: 'explore', fx: '', cast: '', progress: 0, warning: false,
    equipped: equipDefaults(),
    message: 'Seguí el sendero. Inspeccioná lo que brilla.', cooldown: 0,
    ...Object.fromEntries(FLAGS.map(flag => [flag, false])), saved: false, bond: '',
  };
}

function isCheckpoint(value) {
  if (!value || value.version !== 1 || !['trail', 'ruins', 'grove', 'shrine'].includes(value.room) ||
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
  const progress = value.expansion === undefined ? freshProgress() : value.expansion;
  if (!validProgress(progress, value.rescued)) return false;
  const levels = levelsFor(progress);
  if (value.equipped !== undefined && (!value.equipped || !PARTY.every(id =>
    Number.isInteger(value.equipped[id]) && value.equipped[id] >= 0 && value.equipped[id] < levels[id]))) return false;
  if (value.room === 'trail') return value.door || value.x <= DOOR;
  if (value.room === 'ruins') return value.won || value.x < ENCOUNTER_X && (value.lit || value.x <= BRAZIER);
  if (!value.rescued || value.room === 'shrine' && !progress.groveDone) return false;
  const zone = ZONES[value.room];
  return progress[zone.defeated] || value.x < ENCOUNTER_X && (progress[zone.challenge] || value.x <= CHALLENGE_X);
}

export function createAdventure(storage) {
  function readCheckpoint() {
    try {
      const value = JSON.parse(storage?.getItem(SAVE_KEY));
      return isCheckpoint(value) ? value : null;
    } catch { return null; }
  }

  let s = fresh(), expansion = freshProgress();
  let hasSave = Boolean(readCheckpoint());
  let choice = null, latido = -1, fxTime = 0, fxDuration = 0;
  let strikeIn = 0, attackIn = 0, stance = '', sparring = false;
  const has = id => s.party.includes(id);
  const nearFlower = () => Math.abs(s.x - FLOWER) <= 5;
  const nearBrazier = () => s.x >= BRAZIER - 4 && s.x <= BRAZIER;
  const nearChallenge = () => Math.abs(s.x - CHALLENGE_X) <= 4;
  const challenged = () => s.room === 'ruins' ? s.lit : Boolean(expansion[ZONES[s.room]?.challenge]);
  const defeated = () => !sparring && (s.room === 'ruins' ? s.won : Boolean(expansion[ZONES[s.room]?.defeated]));
  const encounter = () => ENCOUNTERS[s.room];
  const canDuel = () => s.phase === 'explore' && s.room === 'shrine' && expansion.shrineDone && s.x >= LANDMARK_X;

  function checkpoint() {
    const inEncounter = s.phase === 'prepare' || s.phase === 'battle';
    const x = inEncounter ? (sparring ? LANDMARK_X : RETREAT) : s.phase === 'choice' ? FRIEND : s.x;
    return {
      version: 1, room: s.room, x,
      hp: sparring ? MAX_HP : s.hp, party: s.party, ...Object.fromEntries(FLAGS.map(flag => [flag, s[flag]])),
      choice, complete: s.phase === 'complete', expansion, equipped: s.equipped,
    };
  }

  function save() {
    try {
      storage.setItem(SAVE_KEY, JSON.stringify(checkpoint()));
      hasSave = s.saved = true;
    } catch { s.saved = false; }
    return s.saved;
  }

  function effect(fx, seconds = 0.6, cast = '') {
    s.fx = fx;
    s.cast = cast;
    s.progress = fxTime = 0;
    fxDuration = seconds;
  }

  function resetTimers() {
    latido = -1;
    fxTime = fxDuration = strikeIn = attackIn = 0;
    stance = '';
    sparring = false;
  }

  function newGame() {
    s = fresh();
    expansion = freshProgress();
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
    expansion = freshProgress();
    if (data.expansion) for (const flag of Object.keys(expansion)) expansion[flag] = data.expansion[flag];
    if (data.equipped) for (const id of PARTY) s.equipped[id] = data.equipped[id];
    Object.assign(s, {
      room: data.room, x: data.x, hp: data.hp, party: PARTY.filter(id => data.party.includes(id)),
      saved: true,
      phase: data.complete ? 'complete' : 'explore', bond: result?.bond ?? '',
      message: data.complete ? result.message : 'Volviste al último punto guardado.',
    });
    s.enemy = defeated() || s.room === 'trail' && s.won ? 0 : MAX_ENEMY;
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

  function prepareBattle(duel = false) {
    sparring = duel;
    s.phase = 'prepare';
    s.enemy = MAX_ENEMY;
    if (duel) {
      s.x = ENCOUNTER_X;
      s.hp = MAX_HP;
    }
    effect('', 0);
    s.message = `${encounter().name}: equipá una habilidad por compañera activa.`;
  }

  function prepareAct(id) {
    if (id === 'fight') return beginBattle();
    if (id === 'flee') return flee();
    const selection = /^equip:(rumbar|tizara|velaria):([0-2])$/.exec(id);
    if (!selection) return;
    const [, ally, slot] = selection;
    const index = Number(slot);
    if (!has(ally) || index >= levelsFor(expansion)[ally] || s.equipped[ally] === index) return;
    s.equipped[ally] = index;
    save();
  }

  function beginBattle() {
    s.phase = 'battle';
    s.enemy = MAX_ENEMY;
    s.warning = false;
    s.cooldown = attackIn = 0;
    strikeIn = 1.15;
    stance = '';
    effect('', 0);
    s.message = encounter().start;
  }

  function retreat(message) {
    s.phase = 'explore';
    s.x = sparring ? LANDMARK_X : RETREAT;
    s.hp = MAX_HP;
    s.enemy = sparring ? 0 : MAX_ENEMY;
    sparring = false;
    s.warning = false;
    s.cooldown = 0;
    stance = '';
    s.message = message;
  }

  function flee() {
    retreat(encounter().flee ?? 'Te alejaste a salvo. Podés volver cuando quieras.');
    effect('dodge');
  }

  function hit(damage, fx, message, cast = '') {
    s.enemy = Math.max(0, s.enemy - damage);
    if (s.enemy > 0) {
      s.message = message;
      effect(fx, cast ? 0.9 : 0.6, cast);
      return;
    }
    s.phase = 'explore';
    s.warning = false;
    s.cooldown = 0;
    effect(cast ? fx : 'win', 1.1, cast);
    if (sparring) {
      sparring = false;
      s.hp = MAX_HP;
      s.x = LANDMARK_X;
      s.message = 'Terminó la práctica. Podés probar otra habilidad.';
      return;
    }
    if (s.room === 'ruins') s.won = true;
    else expansion[ZONES[s.room].defeated] = true;
    s.message = encounter().win;
    save();
  }

  function enemyTurn(dt) {
    strikeIn -= dt;
    if (strikeIn > 1e-9) return;
    if (!s.warning) {
      s.warning = true;
      strikeIn = 1;
      s.message = encounter().warn;
      return;
    }
    s.warning = false;
    strikeIn = 1.4;
    if (stance === 'dodge') {
      s.message = encounter().dodge ?? '¡Esquivaste el golpe!';
      effect('dodge', 0.45);
    } else if (stance === 'reflect') {
      hit(2, 'shield', 'Velaria devolvió el golpe.', 'velaria:2');
    } else if (stance === 'shield') {
      s.message = encounter().shield ?? 'El escudo de Velaria detuvo el golpe.';
      effect('shield');
    } else if (s.hp <= (stance === 'guard' ? 1 : 2)) {
      retreat('Te retirás a salvo. Podés volver a intentarlo.');
      effect('hurt');
    } else {
      s.hp -= stance === 'guard' ? 1 : 2;
      s.message = stance === 'guard' ? 'Tu guardia amortiguó el golpe.' : encounter().hurt ?? 'El golpe te alcanzó.';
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
    const limit = s.room === 'trail' ? (s.door ? 100 : DOOR) : defeated() ? 100 : challenged() ? ENCOUNTER_X : CHALLENGE_X;
    s.x = clamp(s.x + SPEED * axis * dt, 0, limit);
    if (s.room === 'trail' && !s.door && s.x >= DOOR && has('rumbar')) nextLatido();
    if (encounter() && !defeated() && s.x >= ENCOUNTER_X) prepareBattle();
  }

  function tick(dt, axis = 0) {
    if (!Number.isFinite(dt) || dt <= 0) return;
    axis = axis === 1 || axis === -1 ? axis : 0;
    // Bound catch-up after a suspended browser tab and substep landmark crossings.
    const elapsed = Math.min(dt, 10);
    const steps = Math.ceil(elapsed / 0.025);
    for (let i = 0; i < steps; i++) step(elapsed / steps, axis);
  }

  function enterZone(room, x, message) {
    s.room = room;
    s.x = x;
    if (encounter()) s.enemy = defeated() ? 0 : MAX_ENEMY;
    s.message = message;
    save();
  }

  function inspectZone(zone) {
    const grove = s.room === 'grove';
    if (s.x <= RETURN) {
      enterZone(grove ? 'ruins' : 'grove', EXIT + 2,
        grove ? 'De vuelta a las Ruinas de la Cascada.' : 'De vuelta al Bosque de los Hongos.');
    } else if (nearChallenge()) {
      if (!challenged()) {
        if (!has(zone.ally)) { s.message = zone.missing; return; }
        expansion[zone.challenge] = true;
        s.message = zone.clear;
        effect(zone.fx, 0.9);
        save();
      } else if (grove && expansion.shrineDone && !expansion.sideDone) {
        if (!has('velaria')) { s.message = 'Volvé a los hongos con Velaria para copiar el eco.'; return; }
        expansion.sideDone = true;
        s.message = 'Velaria le enseña a Brizna el eco del altar. Aprendió Reflejo de luna.';
        effect('shield', 1.1);
        save();
      } else {
        s.message = grove && expansion.sideDone ? 'Brizna tararea el eco que le enseñó Velaria.' : zone.cleared;
      }
    } else if (s.x >= LANDMARK_X && defeated()) {
      if (grove && expansion.groveDone) {
        enterZone('shrine', ENTRY, ZONES.shrine.arrival);
      } else if (grove) {
        if (!has('rumbar')) { s.message = 'Brizna está enredada. Rúmbar puede aflojar las raíces.'; return; }
        expansion.groveDone = true;
        s.message = 'Rúmbar liberó a Brizna y aprendió Sismo de raíces. Inspeccioná de nuevo para cruzar.';
        effect('win', 1.1);
        save();
      } else if (!expansion.shrineDone) {
        if (!has('tizara') || !has('velaria')) {
          s.message = 'Traé a Tizara y Velaria: una da luz y la otra puede leer el reflejo.';
          return;
        }
        expansion.shrineDone = true;
        s.hp = MAX_HP;
        s.message = 'Tizara y Velaria despertaron el altar. Aprendieron Estallido solar y Polvo de luna.';
        effect('win', 1.1);
        save();
      } else {
        s.message = expansion.sideDone ? 'El altar canta. Si querés, practicá otro duelo.' :
          'El altar canta. Volvé a los hongos con Velaria o practicá un duelo.';
      }
    } else {
      s.message = grove ? 'Las luces del micelio marcan el sendero.' : 'El agua lleva un eco desde el fondo.';
    }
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
    } else if (ZONES[s.room]) {
      inspectZone(ZONES[s.room]);
    } else if (s.x <= RETURN) {
      s.room = 'trail';
      s.x = EXIT + 2;
      s.message = 'De vuelta al Sendero de las Raíces.';
      save();
    } else if (s.x >= FRIEND && s.won) {
      if (s.rescued) {
        enterZone('grove', ENTRY, ZONES.grove.arrival);
      } else {
        s.phase = 'choice';
        s.message = 'Velaria: ¿Me ayudás a salir sin romper las lianas?';
      }
    } else {
      s.message = !s.lit && nearBrazier() ? 'El relieve pide inclinar el reloj junto al brasero.' : 'La cascada esconde un aleteo más adelante.';
    }
  }

  function useSkill(ally) {
    const index = s.equipped[ally];
    const { damage = 0, heal = 0, delay = 0, interrupt, stance: defense, fx, cooldown } = MOVES[ally][index];
    strikeIn += delay;
    if (interrupt && s.warning) {
      s.warning = false;
      strikeIn = 1.4;
    }
    if (defense) stance = defense;
    s.hp = Math.min(MAX_HP, s.hp + heal);
    const cast = `${ally}:${index}`;
    const original = s.room === 'ruins' && {
      'rumbar:0': 'El Latido de Rúmbar descoloca al lobo.',
      'tizara:0': 'Tizara distrae al lobo con una llamarada.',
      'velaria:0': 'Velaria te cubre para el próximo golpe.',
    }[cast];
    hit(damage, fx, original || `¡${SKILLS[ally][index].name}!`, cast);
    if (s.phase === 'battle') s.cooldown = cooldown;
  }

  function battleAct(id) {
    if (id === 'flee') {
      flee();
    } else if (id === 'attack' && attackIn <= 1e-9) {
      attackIn = 0.45;
      hit(1, 'attack', encounter().attack ?? 'Tu golpe hizo retroceder al rival.');
    } else if ((id === 'guard' || id === 'dodge') && s.warning) {
      stance = id;
      effect(id);
      s.message = id === 'guard' ? 'Te cubrís para amortiguar el golpe.' : 'Te apartás justo a tiempo.';
    } else if ((id === 'guard' || id === 'dodge') && !s.warning) {
      s.message = encounter().brace ?? 'Esperá a que el rival anuncie su ataque.';
    } else if (s.cooldown <= 1e-9 && id === 'skill') {
      const ally = has('velaria') && (s.warning || !has('tizara') && !has('rumbar')) ? 'velaria' :
        has('tizara') ? 'tizara' : has('rumbar') ? 'rumbar' : '';
      if (ally) useSkill(ally);
      else s.message = 'Activá un compañero para usar su habilidad.';
    } else if (s.cooldown <= 1e-9 && id.startsWith('skill:')) {
      const ally = id.slice(6);
      if (has(ally)) useSkill(ally);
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
    if (s.phase === 'prepare') return prepareAct(id);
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
      s.message = 'Velaria está a salvo. Seguí hacia el bosque o volvé a la flor.';
      save();
      return;
    }
    if (latido >= 0) return;
    if (id === 'duel' && canDuel()) return prepareBattle(true);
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
    if (s.phase === 'prepare') return 'Pelear';
    if (s.phase === 'complete') return 'Continuar';
    if (s.phase === 'choice' || latido >= 0) return '';
    if (s.room === 'trail') {
      if (s.door && s.x >= EXIT) return 'Entrar en las ruinas';
      if (nearFlower()) return 'Inspeccionar flor';
    } else if (s.room === 'ruins') {
      if (s.x <= RETURN) return 'Volver al sendero';
      if (!s.lit && nearBrazier()) return 'Activar brasero';
      if (s.won && s.x >= FRIEND) return s.rescued ? 'Entrar al bosque' : 'Ayudar a Velaria';
    } else {
      const grove = s.room === 'grove';
      if (s.x <= RETURN) return grove ? 'Volver a las ruinas' : 'Volver al bosque';
      if (nearChallenge()) return grove ? 'Inspeccionar hongos' : 'Inspeccionar sello';
      if (s.x >= LANDMARK_X && defeated()) {
        return grove && expansion.groveDone ? 'Entrar al santuario' : ZONES[s.room].objective;
      }
    }
    return 'Inspeccionar';
  }

  return {
    get state() {
      const { groveDone, shrineDone, sideDone } = expansion;
      return {
        ...s, party: [...s.party], equipped: { ...s.equipped }, levels: levelsFor(expansion),
        groveDone, shrineDone, sideDone, quests: questsFor(expansion, s.rescued),
        encounter: encounter()?.name ?? '', challenge: challenged(), defeated: defeated(), canDuel: canDuel(),
        hasSave, action: action(),
      };
    },
    tick, act,
  };
}
