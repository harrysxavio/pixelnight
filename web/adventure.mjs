import { createRounds } from './tactics.mjs';
import {crossings, crossingFlags, routes, storyFor} from './crossings.mjs';
import { ENCOUNTERS, MAX_ENEMY } from './encounter.mjs';
import { CHALLENGE_X, ENCOUNTER_X, LANDMARK_X, ZONES, freshProgress, levelsFor, questsFor, validProgress } from './quests.mjs';
import {createBattle,vitality} from './tactics.mjs';
import {fieldProvider} from './cooperation.mjs';

export const SAVE_KEY = 'guardianes-del-umbral:adventure:v1';

const PARTY = ['rumbar', 'tizara', 'velaria','luma','frost','bito'];
const START = 20, FLOWER = 38, DOOR = 65, EXIT = 90;
const ENTRY = 8, RETURN = 10, BRAZIER = CHALLENGE_X, RETREAT = 52, FRIEND = LANDMARK_X;
const MAX_HP = 5, SPEED = 15;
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
    room: 'trail', x: START, party: PARTY.slice(0, 2), time: 0, hp: MAX_HP, enemy: 0,
    phase: 'explore', fx: '', cast: '', progress: 0, warning: false,
    equipped: equipDefaults(), befriended:false, soothed:false, wardenWon:false,
    message: 'Seguí el sendero. Inspeccioná lo que brilla.', cooldown: 0,
    ...Object.fromEntries(FLAGS.map(flag => [flag, false])), saved: false, bond: '',
  };
}

const lumaLevel = s=>1+Number(s.soothed)+Number(s.wardenWon);
function isCheckpoint(value) {
  if (!value || value.version !== 1 || !Object.hasOwn(routes,value.room) ||
      !Number.isFinite(value.x) || value.x < 0 || value.x > 100 ||
      !Number.isInteger(value.hp) || value.hp < 1 || value.hp > MAX_HP ||
      !Array.isArray(value.party) || !value.party.every(id => PARTY.includes(id)) ||
      value.party.length>3 || value.party.includes('luma') && !value.befriended ||
      crossingFlags.some(k=>value[k]!==undefined && typeof value[k] !== 'boolean') ||
      new Set(value.party).size !== value.party.length ||
      !FLAGS.every(flag => typeof value[flag] === 'boolean') || typeof value.complete !== 'boolean') return false;
  if ((value.room === 'ruins' || value.lit) && !value.door || value.won && !value.lit ||
      value.rescued !== Boolean(choiceFor(value.choice)) || value.rescued && !value.won ||
      !value.rescued && (value.choice !== null || value.party.includes('velaria')) ||
      value.secret && (!value.flower || !value.rescued) ||
      value.complete && (!value.rescued || value.room !== 'ruins' || value.x < FRIEND)) return false;
  const progress = value.expansion === undefined ? freshProgress() : value.expansion;
  if (!validProgress(progress, value.rescued)) return false;
  if (value.party.includes('frost') && !progress.iceBonded) return false;
  if (value.party.includes('bito') && !progress.bitoRepaired) return false;
  const levels = levelsFor(progress);
  if (value.equipped !== undefined && (!value.equipped || !PARTY.slice(0,3).every(id =>
    Number.isInteger(value.equipped[id]) && value.equipped[id] >= 0 && value.equipped[id] < levels[id]))) return false;
  if (progress.iceBonded && (!Number.isInteger(value.equipped?.frost) || value.equipped.frost < 0 || value.equipped.frost >= levels.frost) ||
      !progress.iceBonded && value.equipped?.frost !== undefined) return false;
  if (progress.bitoRepaired && (!Number.isInteger(value.equipped?.bito) || value.equipped.bito < 0 || value.equipped.bito >= levels.bito)) return false;
  if (value.befriended && !(Number.isInteger(value.equipped?.luma) && value.equipped.luma>=0 && value.equipped.luma<lumaLevel(value))) return false;
  if (value.room==='ford') return value.door && (value.befriended || value.x<=45);
  if (value.room==='hollow') return value.rescued && (value.soothed || value.x<=45);
  if (value.room==='causeway') return progress.groveDone && (value.wardenWon || value.x<ENCOUNTER_X);
  if (value.room==='icecave') return progress.iceTrailFound;
  if (value.room==='workshop') return progress.workshopFound && progress.groveDone;
  if (value.room === 'trail') return value.door || value.x <= DOOR;
  if (value.room === 'ruins') return value.won || value.x < ENCOUNTER_X && (value.lit || value.x <= BRAZIER);
  if (!value.rescued || value.room === 'shrine' && !progress.groveDone) return false;
  const zone = ZONES[value.room];
  return progress[zone.defeated] || value.x < ENCOUNTER_X && (progress[zone.challenge] || value.x <= CHALLENGE_X);
}

export function createAdventure(storage, {turns=false,speed=SPEED}={}) {
  function readCheckpoint() {
    try {
      const value = JSON.parse(storage?.getItem(SAVE_KEY));
      return isCheckpoint(value) ? value : null;
    } catch { return null; }
  }

  let s = fresh(), expansion = freshProgress();
  let hasSave = Boolean(readCheckpoint());
  let choice = null, latido = -1, fxTime = 0, fxDuration = 0;
  let battle, sparring = false;
  const levels = ()=>({...levelsFor(expansion),...(s.befriended?{luma:lumaLevel(s)}:{})});
  const has = id => s.party.includes(id);
  const nearFlower = () => Math.abs(s.x - FLOWER) <= 5;
  const nearIceGate = () => Math.abs(s.x - 18) <= 4;
  const nearIceDragon = () => Math.abs(s.x - 45) <= 5;
  const nearWorkshopGate = () => Math.abs(s.x - 78) <= 5;
  const nearBrazier = () => s.x >= BRAZIER - 4 && s.x <= BRAZIER;
  const nearChallenge = () => Math.abs(s.x - CHALLENGE_X) <= 4;
  const challenged = () => s.room==='causeway' || (s.room === 'ruins' ? s.lit : Boolean(expansion[ZONES[s.room]?.challenge]));
  const defeated = () => !sparring && (crossings[s.room]?s[crossings[s.room].flag]:s.room === 'ruins' ? s.won : Boolean(expansion[ZONES[s.room]?.defeated]));
  const encounter = () => s.room==='causeway' ? {name:'Tenaza de Sal',win:crossings.causeway.result,start:crossings.causeway.clue} : ENCOUNTERS[s.room];
  const canDuel = () => s.phase === 'explore' && s.room === 'shrine' && expansion.shrineDone && s.x >= LANDMARK_X;

  function checkpoint() {
    const inEncounter = s.phase === 'prepare' || s.phase === 'battle';
    const x = inEncounter ? (sparring ? LANDMARK_X : RETREAT) : s.phase === 'choice' ? FRIEND : s.x;
    return {
      version: 1, room: s.room, x,
      hp: sparring ? MAX_HP : s.hp, party: s.party, ...Object.fromEntries([...FLAGS,...crossingFlags].map(flag => [flag, s[flag]])),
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
    fxTime = fxDuration = 0;
    battle = null;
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
    for (const flag of [...FLAGS,...crossingFlags]) s[flag] = data[flag] ?? false;
    expansion = freshProgress();
    if (data.expansion) for (const flag of Object.keys(expansion)) {
      // New optional flags default to false when an older v1 checkpoint omits them.
      if (typeof data.expansion[flag] === 'boolean') expansion[flag] = data.expansion[flag];
    }
    if (data.equipped) for (const id of Object.keys(levels())) s.equipped[id] = data.equipped[id];
    Object.assign(s, {
      room: data.room, x: data.x, hp: data.hp, party: PARTY.filter(id => data.party.includes(id)),
      saved: true,
      phase: data.complete ? 'complete' : 'explore', bond: result?.bond ?? '',
      message: data.complete ? result.message : 'Volviste al último punto guardado.',
    });
    s.enemy = encounter() && !defeated() ? vitality[s.room] : 0;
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
    s.enemy = vitality[s.room];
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
    const selection = /^equip:(rumbar|tizara|velaria|luma|frost|bito):([0-2])$/.exec(id);
    if (!selection) return;
    const [, ally, slot] = selection;
    const index = Number(slot);
    if (!has(ally) || index >= levels()[ally] || s.equipped[ally] === index) return;
    s.equipped[ally] = index;
    save();
  }

  function beginBattle() {
    s.phase = 'battle';
    battle=(turns?createRounds:createBattle)({...s,encounter:encounter().name});
    syncBattle();
  }

  function syncBattle(){
    const view=battle.state;
    s.hp=view.hp;
    if(!view.outcome) return;
    battle=null;
    if(view.outcome==='win') win(view.fx,view.cast);
    else {
      retreat('Te retirás a salvo. Podés volver a intentarlo.');
      effect('hurt');
    }
  }

  function retreat(message) {
    s.phase = 'explore';
    s.x = sparring ? LANDMARK_X : RETREAT;
    s.hp = MAX_HP;
    s.enemy = sparring ? 0 : vitality[s.room] ?? MAX_ENEMY;
    sparring = false;
    s.warning = false;
    s.cooldown = 0;
    battle=null;
    s.message = message;
  }

  function flee() {
    retreat(encounter().flee ?? 'Te alejaste a salvo. Podés volver cuando quieras.');
    effect('dodge');
  }

  function win(fx,cast) {
    s.enemy=0;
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
    else if(s.room==='causeway') s.wardenWon=true;
    else expansion[ZONES[s.room].defeated] = true;
    s.message = encounter().win;
    save();
  }

  function step(dt, axis) {
    if(s.phase==='story'||battle?.state.tactical) return;
    s.time += dt;
    if(battle){battle.tick(dt);syncBattle();return;}
    if (s.fx) {
      fxTime += dt;
      if (fxTime + 1e-9 < fxDuration) s.progress = fxTime / fxDuration;
      else if (latido >= 0) nextLatido();
      else effect('', 0);
    }
    if (s.phase !== 'explore' || latido >= 0 || s.fx==='bito-repair') return;
    const limit = s.room === 'trail' ? (s.door ? 100 : DOOR) : s.room==='icecave' && !expansion.iceBonded ? 50 : ['icecave','workshop'].includes(s.room) ? 95 : defeated() ? 100 : crossings[s.room]?.options ? 45 : challenged() ? ENCOUNTER_X : CHALLENGE_X;
    s.x = clamp(s.x + speed * axis * dt, 0, limit);
    // Discover the copper side path through play, including older saves returning to the grove.
    if (s.room === 'grove' && expansion.groveDone && s.x >= 74 && !expansion.workshopFound) {
      expansion.workshopFound = true;
      s.message = 'Un cable de cobre late bajo los hongos. Seguilo hasta la puerta, cerca del final del bosque.';
      save();
    }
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
    // Leaving a room expires its inspection, spell, warning and target.
    effect('',0);
    s.warning=false;
    s.enemy=encounter() && !defeated()?vitality[room]:0;
    s.message = message;
    save();
  }

  function enterCrossing(room, reverse=false) {
    const c=crossings[room], clear=s[c.flag];
    const x=reverse ? clear ? 92 : c.options ? 45 : RETREAT : ENTRY;
    enterZone(room,x,clear?c.result:c.clue);
  }

  function answer(id) {
    if (s.room === 'workshop' && s.phase === 'story' && s.story?.kind === 'bito-repair') {
      if (id === 'later') {
        s.story = null;
        s.phase = 'explore';
        s.message = 'Dejás el núcleo quieto. Podés volver al banco cuando quieras.';
        return;
      }
      if (id !== 'repair' || expansion.bitoRepaired || Math.abs(s.x - 50) > 14) return;
      // Recheck the field provider at the moment of consent, not only when the offer appeared.
      const provider = fieldProvider('energia', s);
      if (!provider) {
        s.story = null;
        s.phase = 'explore';
        s.message = 'No hay una criatura disponible con Pulso lunar. Rescatá a Velaria en las ruinas y volvé.';
        return;
      }
      const previousParty = [...s.party];
      expansion.bitoRepaired = true;
      if (s.party.length < 3) s.party.push('bito');
      s.equipped.bito = 0;
      s.story = null;
      s.phase = 'explore';
      s.message = s.party.includes('bito')
        ? `${provider.name} activa su Pulso lunar. Brasa ajusta el núcleo y Bito se suma al grupo.`
        : `${provider.name} activa su Pulso lunar. Brasa ajusta el núcleo; el grupo está lleno y Bito queda en reserva. Sumalo desde Pausa → Criaturas.`;
      effect('bito-repair', 1.9, provider.creature);
      if (!save()) {
        expansion.bitoRepaired = false;
        s.party = previousParty;
        s.phase = 'explore';
        s.equipped.bito = 0;
        effect('', 0);
        s.message = 'No se pudo guardar la reparación. El núcleo sigue en reposo; podés volver a intentar.';
      }
      return;
    }
    if (s.room === 'icecave' && s.phase === 'story') {
      // Only accept choices that the current encounter actually offered.
      if (!s.story.options.some(option => option.id === id)) return;
      if (id === 'iceRush') {
        s.story.text = 'El dragón se esconde de nuevo y deja cristales vibrando. Dales tiempo; no hay que forzarlo.';
        s.story.options = [{id:expansion.iceWaited ? 'iceOffer' : 'iceWait',label:expansion.iceWaited ? 'Esperar con el farol bajo' : 'Esperar en silencio'}];
        return;
      }
      if (id === 'iceLeave') {
        s.story = null; s.phase = 'explore';
        s.message = 'Lo dejás descansar. Las huellas siguen abiertas para volver.';
        return;
      }
      if (id === 'iceWait' && !expansion.iceWaited) {
        expansion.iceWaited = true;
        effect('ice-wait', .85);
        s.message = 'Esperás sin bloquear la salida. El dragón deja de temblar y te mira.';
      } else if (id === 'iceOffer' && expansion.iceWaited && !expansion.iceOffered) {
        expansion.iceOffered = true;
        effect('ice-warm', 1.2);
        s.message = 'Bajás el farol. El dragón se acerca a la luz y olfatea el aire.';
      } else if (id === 'iceInvite' && expansion.iceOffered && !expansion.iceBonded) {
        expansion.iceBonded = true;
        s.equipped.frost = 0;
        if (s.party.length < 3) { s.party.push('frost'); }
        s.message = s.party.includes('frost') ? 'Nival se une al grupo. Podés practicar con él en la cueva.' :
          'El pequeño dragón acepta acompañarte. Tu grupo está lleno; podés sumarlo desde Pausa → Criaturas.';
        effect('ice', 1.2);
      } else return;
      s.story = null;
      s.phase = 'explore';
      save();
      return;
    }
    const c=crossings[s.room];
    if(!s.story.options.some(o=>o.id===id)) return;
    if(id!=='offer' && id!=='two') {s.story=storyFor(c,true);return;}
    s[c.flag]=true;
    if(s.room==='ford') s.equipped.luma=0;
    s.story=null;
    s.phase='explore';
    s.message=c.result;
    effect('win',1);
    save();
  }

  function inspectCrossing(c) {
    if(s.x<=RETURN) return enterZone(c.left,92,routes[c.left]);
    if(s.x>=EXIT && s[c.flag]) return enterZone(c.right,ENTRY,ZONES[c.right]?.arrival ?? 'Una brasa apagada guarda el paso a la cascada.');
    if(c.options && !s[c.flag] && s.x>=39){s.phase='story';s.story=storyFor(c);return;}
    s.message=s[c.flag]?c.result:c.clue;
  }

  function inspectZone(zone) {
    const grove = s.room === 'grove';
    if (s.x <= RETURN) {
      enterCrossing(grove?'hollow':'causeway',true);
    } else if (grove && nearWorkshopGate() && expansion.groveDone) {
      enterZone('workshop', 12, expansion.bitoRepaired
        ? 'Bajo el puente, Bito está de vuelta junto al banco.'
        : 'Entrás al taller siguiendo el cable de cobre. Un ojo verde parpadea en el banco.');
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
        enterCrossing('causeway');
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
        s.message = 'Brizna susurra: «Fui yo, Nixon. Llamé con tu voz para que el río me soltara». El altar canta.';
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
    if(s.fx==='bito-repair') return;
    effect('inspect');
    if(crossings[s.room]) return inspectCrossing(crossings[s.room]);
    if (s.room === 'icecave') {
      if (s.x <= RETURN) return enterZone('ruins', 18, 'Las huellas vuelven hacia las ruinas.');
      if (!nearIceDragon()) {
        s.message = s.x < 45 ? 'El pequeño dragón se refugia detrás de una columna de hielo.' : 'El cristal del fondo devuelve una luz azul.';
        return;
      }
      if (!expansion.iceBonded) {
        const first = !expansion.iceWaited, second = expansion.iceWaited && !expansion.iceOffered;
        s.phase = 'story';
        s.story = first ? {title:'Un guardián diminuto',text:'Un dragón de hielo se encoge tras una estalagmita. Sus alas tiemblan; el aliento empaña el suelo. No parece querer luchar.',
          options:[{id:'iceWait',label:'Esperar en silencio'},{id:'iceRush',label:'Acercarte de golpe'}]} : second ?
          {title:'A una distancia segura',text:'El dragón asoma un ojo. Tu farol lo asusta; si lo bajás, podrá acercarse por voluntad propia.',
            options:[{id:'iceOffer',label:'Bajar el farol y ofrecer calor'},{id:'iceRush',label:'Extender la mano'}]} :
          {title:'Una decisión pequeña',text:'Ya no tiembla. Mira el sendero y después a vos. Puede quedarse en la cueva o acompañarte cuando esté listo.',
            options:[{id:'iceInvite',label:'Invitarlo a viajar juntos'},{id:'iceLeave',label:'Dejarlo descansar'}]};
        return;
      }
      if (!expansion.iceGuardLearned) {
        expansion.iceGuardLearned = true;
        s.message = 'El dragón despliega las alas y forma una cúpula de escarcha. Aprendió Manto glacial.';
        effect('ice', 1.1);
        save();
      } else if (!expansion.iceBreathLearned) {
        expansion.iceBreathLearned = true;
        s.message = 'El dragón concentra el aliento y astilla el cristal sin romper la cueva. Aprendió Agujas de hielo.';
        effect('ice', 1.1);
        save();
      } else s.message = 'El dragón practica su aliento sobre el cristal. Ya puede viajar y combatir con vos.';
      return;
    }
    if (s.room === 'workshop') {
      if (s.x <= RETURN || s.x >= EXIT) {
        enterZone('grove', 78, 'Volviste al mismo lado del bosque. La entrada queda visible y no se activa sola.');
        return;
      }
      if (Math.abs(s.x - 50) > 14) {
        s.message = 'El banco está al fondo del taller. Una bobina de cobre rodea el núcleo apagado.';
        return;
      }
      if (expansion.bitoRepaired) {
        s.message = 'Bito responde con un giro tímido de antena. El banco quedó vacío y la lámpara sigue encendida.';
        effect('bito-greet', .75);
        return;
      }
      const provider = fieldProvider('energia', s);
      s.phase = 'story';
      s.story = {kind:'bito-repair',title:'Un latido de cobre',
        text:provider ? '¿Dejás que Velaria cargue el núcleo de Bito con su Pulso lunar? Brasa puede terminar el ajuste cuando despierte.' :
          'El núcleo necesita Pulso lunar. Rescatá a Velaria en las ruinas; después podés volver a este banco.',
        options:provider ? [{id:'repair',label:'Reparar con Velaria'},{id:'later',label:'Ahora no'}] : [{id:'later',label:'Volver al bosque'}]};
      return;
    }
    if (s.room === 'trail') {
      if (s.x >= EXIT && s.door) {
        enterCrossing('ford');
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
      enterCrossing('ford',true);
    } else if (s.room === 'ruins' && nearIceGate()) {
      if (!expansion.iceTrailFound) {
        expansion.iceTrailFound = true;
        s.message = 'Bajo la cascada, unas huellas pequeñas cruzan una capa de escarcha. Una grieta azul respira aire frío.';
        effect('ice', 0.8);
        save();
      } else enterZone('icecave', 8, 'La cueva respira escarcha. Algo pequeño se esconde en la penumbra.');
    } else if (s.x >= FRIEND && s.won) {
      if (s.rescued) {
        enterCrossing('hollow');
      } else {
        s.phase = 'choice';
        s.message = 'Velaria: ¿Me ayudás a salir sin romper las lianas?';
      }
    } else {
      s.message = !s.lit && nearBrazier() ? 'El relieve pide inclinar el reloj junto al brasero.' : 'La cascada esconde un aleteo más adelante.';
    }
  }

  function toggle(id) {
    if (id==='frost' && !expansion.iceBonded || id==='bito' && !expansion.bitoRepaired) return;
    if (id==='luma' && !s.befriended || !has(id) && s.party.length>=3) return;
    if (id === 'velaria' && !s.rescued) return;
    s.party.splice(0,s.party.length,...PARTY.filter(member => member === id ? !has(member) : has(member)));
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
    if (s.phase==='story') return answer(id);
    if (PARTY.includes(id)) {
      const before = s.party.join();
      toggle(id);
      if (s.phase==='explore' && s.party.join()!==before) save();
      return;
    }
    if (s.phase === 'prepare') return prepareAct(id);
    if (battle) {
      if(id==='flee' && (!turns || battle.state.mode==='choose')) return flee();
      battle.act(id);syncBattle();return;
    }
    if (s.phase === 'choice') {
      const result = choiceFor(id);
      if (!result) return;
      choice = id;
      s.bond = result.bond;
      s.message = result.message;
      s.rescued = true;
      s.party = PARTY.filter(member => member === 'velaria' || has(member)).slice(0,3);
      s.phase = 'complete';
      effect(result.fx, 1.5);
      save();
      return;
    }
    if (s.phase === 'complete') {
      if (id !== 'continue') return;
      s.phase = 'explore';
      effect('',0);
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
    const c=crossings[s.room];
    if(c && s.phase==='explore'){
      if(s.x<=RETURN) return '‹ '+routes[c.left];
      if(s.x>=EXIT) return routes[c.right]+' ›';
      if(s.x>=39 && !s[c.flag] && c.options) return c.beast==='luma'?'Acercarse a Luma':'Escuchar a Mora';
      return 'Seguir el eco';
    }
    if (s.phase === 'battle') return 'Atacar';
    if (s.phase === 'prepare') return 'Pelear';
    if (s.phase === 'complete') return 'Continuar';
    if (s.phase === 'choice' || latido >= 0) return '';
    if (s.room === 'trail') {
      if (s.door && s.x >= EXIT) return 'Cruzar el vado';
      if (nearFlower()) return 'Inspeccionar flor';
    } else if (s.room === 'ruins') {
      if (s.x <= RETURN) return 'Volver al vado';
      if (nearIceGate()) return expansion.iceTrailFound ? 'Entrar en la cueva' : 'Examinar huellas de escarcha';
      if (!s.lit && nearBrazier()) return 'Activar brasero';
      if (s.won && s.x >= FRIEND) return s.rescued ? 'Ir a la hondonada' : 'Ayudar a Velaria';
    } else if (s.room === 'icecave') {
      if (s.x <= RETURN) return 'Volver a las ruinas';
      if (nearIceDragon()) return !expansion.iceBonded ? 'Acercarte al dragón' : !expansion.iceGuardLearned ? 'Practicar Manto glacial' : !expansion.iceBreathLearned ? 'Practicar Agujas de hielo' : 'Hablar con el dragón';
      return 'Inspeccionar la cueva';
    } else if (s.room === 'workshop') {
      if (s.x <= RETURN || s.x >= EXIT) return 'Volver al bosque';
      if (Math.abs(s.x - 50) <= 14) return expansion.bitoRepaired ? 'Saludar a Bito' : 'Inspeccionar el banco';
      return 'Inspeccionar el taller';
    } else {
      const grove = s.room === 'grove';
      if (s.x <= RETURN) return grove ? 'Ir a la hondonada' : 'Ir a la calzada';
      if (grove && expansion.groveDone && nearWorkshopGate()) return 'Entrar al taller';
      if (nearChallenge()) return grove ? 'Inspeccionar hongos' : 'Inspeccionar sello';
      if (s.x >= LANDMARK_X && defeated()) {
        return grove && expansion.groveDone ? 'Cruzar la calzada' : ZONES[s.room].objective;
      }
    }
    return 'Inspeccionar';
  }

  return {
    get state() {
      const { groveDone, shrineDone, sideDone } = expansion;
      return {
        ...s, maxEnemy:vitality[s.room] ?? MAX_ENEMY, ...battle?.state, party: [...s.party], equipped: { ...s.equipped }, levels: levels(),
        ...expansion, groveDone, shrineDone, sideDone, quests: questsFor(expansion, s.rescued),
        encounter: encounter()?.name ?? '', challenge: challenged(), defeated: defeated(), canDuel: canDuel(),
        hasSave, action: action(),
      };
    },
    tick, act,
  };
}
