export const CHALLENGE_X = 35;
export const ENCOUNTER_X = 65;
export const LANDMARK_X = 90;

export const ZONES = {
  grove: {
    arrival: 'Bosque de los Hongos. Una red de raíces se tensa bajo el sendero.',
    ally: 'rumbar',
    challenge: 'groveChallenge',
    defeated: 'groveDefeated',
    missing: 'Las raíces tapan el sendero. Inspeccionalas con Rúmbar.',
    clear: 'Rúmbar escucha el micelio y aparta las raíces. Aprendió Eco de piedra.',
    cleared: 'Las raíces ya no tapan el paso.',
    fx: 'wave',
    objective: 'Liberar a Brizna',
  },
  shrine: {
    arrival: 'Santuario Inundado. Un sello frío traba la pasarela.',
    ally: 'tizara',
    challenge: 'shrineChallenge',
    defeated: 'shrineDefeated',
    missing: 'El sello está frío. Inspeccionalo con Tizara.',
    clear: 'Tizara entibia el sello y libera la pasarela. Aprendió Brasa viva.',
    cleared: 'El sello abierto deja pasar el agua.',
    fx: 'fire',
    objective: 'Leer el altar',
  },
  workshop: {
    arrival: 'Taller del Puente Viejo. Una bobina fría rodea a un droide averiado.',
    ally: 'velaria',
    challenge: 'workshopFound',
    defeated: 'bitoRepaired',
    missing: 'El núcleo necesita energía. Rescatá a Velaria en las ruinas.',
    clear: 'El Pulso lunar recorrió la bobina. Bito volvió a encenderse.',
    cleared: 'Bito está reparado y puede acompañarte.',
    fx: 'lunar-pulse',
    objective: 'Reparar a Bito',
  },
};

export function freshProgress() {
  return {
    groveChallenge: false, groveDefeated: false, groveDone: false,
    shrineChallenge: false, shrineDefeated: false, shrineDone: false,
    sideDone: false,
    iceTrailFound: false, iceWaited: false, iceOffered: false, iceBonded: false,
    iceGuardLearned: false, iceBreathLearned: false,
    workshopFound: false, bitoRepaired: false,
  };
}

export function levelsFor(p) {
  return {
    rumbar: 1 + Number(p.groveChallenge) + Number(p.groveDone),
    tizara: 1 + Number(p.shrineChallenge) + Number(p.shrineDone),
    velaria: 1 + Number(p.shrineDone) + Number(p.sideDone),
    ...(p.bitoRepaired ? {bito:3} : {}),
    ...(p.iceBonded ? {frost:1+Number(p.iceGuardLearned)+Number(p.iceBreathLearned)} : {}),
  };
}

export function validProgress(p, rescued) {
  const keys = Object.keys(freshProgress());
  const optional = new Set(['iceTrailFound','iceWaited','iceOffered','iceBonded','iceGuardLearned','iceBreathLearned','workshopFound','bitoRepaired']);
  if (!p || keys.some(key => p[key] === undefined ? !optional.has(key) : typeof p[key] !== 'boolean')) return false;
  const ice = key => p[key] === true;
  return (!p.groveChallenge || rescued) && (!p.groveDefeated || p.groveChallenge) &&
    (!p.groveDone || p.groveDefeated) && (!p.shrineChallenge || p.groveDone) &&
    (!p.shrineDefeated || p.shrineChallenge) && (!p.shrineDone || p.shrineDefeated) &&
    (!p.sideDone || p.shrineDone) &&
    (!ice('iceWaited') || ice('iceTrailFound')) && (!ice('iceOffered') || ice('iceWaited')) &&
    (!ice('iceBonded') || ice('iceOffered')) && (!ice('iceGuardLearned') || ice('iceBonded')) &&
    (!ice('iceBreathLearned') || ice('iceGuardLearned')) &&
    (!p.workshopFound || rescued && p.groveDone) && (!p.bitoRepaired || p.workshopFound);
}

export function questsFor(p, rescued) {
  const quests = [
    { title: 'La luz del micelio', done: p.groveDone, hint: p.groveDone ? 'Brizna está a salvo.' :
      !rescued ? 'Primero rescatá a Velaria en las ruinas.' :
      !p.groveChallenge ? 'Desde las ruinas, inspeccioná los hongos con Rúmbar.' :
      !p.groveDefeated ? 'Pasá junto a la Polilla del Velo.' : 'Buscá a Brizna al fondo con Rúmbar.' },
    { title: 'El altar bajo el agua', done: p.shrineDone, hint: p.shrineDone ? 'El altar volvió a sonar.' :
      !p.groveDone ? 'Liberá a Brizna para abrir el paso al santuario.' :
      !p.shrineChallenge ? 'Inspeccioná el sello con Tizara.' :
      !p.shrineDefeated ? 'Pasá junto a la Campana de Limo.' : 'Leé el altar con Tizara y Velaria.' },
    { title: 'Un eco para Brizna', done: p.sideDone, hint: p.sideDone ? 'Brizna ya conoce el camino de vuelta.' :
      !p.shrineDone ? 'Escuchá primero el eco del altar.' : 'Volvé a los hongos e inspeccionalos con Velaria.' },
  ];
  if (p.iceTrailFound) quests.push({title:'Un aliento entre las ruinas',done:p.iceBreathLearned,
    hint:p.iceBreathLearned ? 'El pequeño dragón conoce el camino y viaja con vos.' :
      !p.iceWaited ? 'En la cueva, quedate quieto para que pueda observarte.' :
      !p.iceOffered ? 'Bajá el farol y ofrecé calor sin acercarte de golpe.' :
      !p.iceBonded ? 'Invitalo a salir de la cueva cuando se sienta listo.' :
      !p.iceGuardLearned ? 'Volvé a la cueva y practicá cómo cubrirse con hielo.' :
      'Practicá el aliento de escarcha sobre el cristal del fondo.'});
  if (p.groveDone || p.workshopFound) quests.push({title:'Un latido de cobre',done:Boolean(p.bitoRepaired),
    hint:p.bitoRepaired ? 'Bito está reparado y disponible en Criaturas.' :
      !p.workshopFound ? 'Seguí el cable de cobre hasta la puerta, cerca del final del bosque.' :
      'Entrá al taller y aceptá que Velaria cargue el núcleo; puede hacerlo desde la reserva.'});
  return quests;
}
