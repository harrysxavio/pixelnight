export const MAX_ENEMY = 6;

export const ENCOUNTERS = {
  ruins: {
    name: 'Lobo de sombra',
    start: 'El Lobo de sombra corta el paso. Observá su ataque.',
    warn: '¡El lobo se agazapa! Esquivá o cubrite.',
    brace: 'Esperá a que el lobo se agazape.',
    dodge: '¡Esquivaste el zarpazo!',
    shield: 'El escudo de Velaria detuvo el zarpazo.',
    hurt: 'El zarpazo te alcanzó.',
    attack: 'Tu golpe hizo retroceder al lobo.',
    flee: 'Te alejaste del lobo. Podés volver cuando quieras.',
    win: 'El Lobo de sombra baja la cabeza y te deja pasar.',
  },
  grove: {
    name: 'Polilla del Velo',
    start: 'La Polilla del Velo corta el paso. Observá sus alas.',
    warn: '¡La polilla levanta las alas! Esquivá o cubrite.',
    win: 'La Polilla del Velo se posa. El camino de Brizna está libre.',
  },
  shrine: {
    name: 'Campana de Limo',
    start: 'La Campana de Limo vibra. Prestá atención a su eco.',
    warn: '¡La campana tiembla! Esquivá o cubrite.',
    win: 'La Campana de Limo aquieta el agua y te deja pasar.',
  },
};
