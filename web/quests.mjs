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
};

export function freshProgress() {
  return {
    groveChallenge: false, groveDefeated: false, groveDone: false,
    shrineChallenge: false, shrineDefeated: false, shrineDone: false,
    sideDone: false,
  };
}

export function levelsFor(p) {
  return {
    rumbar: 1 + Number(p.groveChallenge) + Number(p.groveDone),
    tizara: 1 + Number(p.shrineChallenge) + Number(p.shrineDone),
    velaria: 1 + Number(p.shrineDone) + Number(p.sideDone),
  };
}

export function validProgress(p, rescued) {
  if (!p || !Object.keys(freshProgress()).every(key => typeof p[key] === 'boolean')) return false;
  return (!p.groveChallenge || rescued) && (!p.groveDefeated || p.groveChallenge) &&
    (!p.groveDone || p.groveDefeated) && (!p.shrineChallenge || p.groveDone) &&
    (!p.shrineDefeated || p.shrineChallenge) && (!p.shrineDone || p.shrineDefeated) &&
    (!p.sideDone || p.shrineDone);
}

export function questsFor(p, rescued) {
  return [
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
}
