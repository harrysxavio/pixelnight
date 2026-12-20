export const SKILLS = {
  luma: [
    {name:'Rocío', description:'Te cura 1 y retrasa el golpe.'},
    {name:'Marea', description:'Hace 2 de daño y retrasa el golpe.'},
    {name:'Río espejo', description:'Devuelve 2 de daño y te cura 1.'},
  ],
  rumbar: [
    { name: 'Latido subterráneo', description: 'Hace 1 de daño y demora el golpe.' },
    { name: 'Eco de piedra', description: 'Corta el ataque anunciado, sin daño.' },
    { name: 'Sismo de raíces', description: 'Hace 3 de daño, sin demorar al rival.' },
  ],
  tizara: [
    { name: 'Llamarada', description: 'Hace 2 de daño.' },
    { name: 'Brasa viva', description: 'Hace 1 de daño y te cura 2.' },
    { name: 'Estallido solar', description: 'Hace 4 de daño; tarda más en recargar.' },
  ],
  velaria: [
    { name: 'Manto lunar', description: 'Bloquea el próximo golpe.' },
    { name: 'Polvo de luna', description: 'Hace 1 de daño y bloquea un golpe.' },
    { name: 'Reflejo de luna', description: 'Bloquea el golpe y devuelve 2 de daño.' },
  ],
  frost: [
    { name: 'Aliento de escarcha', description: 'Hace 1 de daño y demora el golpe.' },
    { name: 'Manto glacial', description: 'Cubre al grupo y frena el próximo golpe.' },
    { name: 'Agujas de hielo', description: 'Hace 3 de daño con cristales dirigidos.' },
  ],
  bito: [
    { name: 'Golpe de llave', description: 'Bito golpea con su llave y hace 3 de daño.' },
    { name: 'Placa plegable', description: 'Bito cubre al grupo y anula el próximo golpe.' },
    { name: 'Carga de retorno', description: 'Bito refleja el próximo golpe y devuelve 2 de daño.' },
  ],
};

function move(fx, effect, cooldown = 3) {
  return { fx, cooldown, ...effect };
}

export const MOVES = {
  luma: [move('wave',{heal:1,delay:1},5),move('wave',{damage:2,delay:1},4),move('shield',{stance:'reflect',heal:1},6)],
  rumbar: [move('wave', { damage: 1, delay: 0.45 }), move('wave', { interrupt: true }), move('wave', { damage: 3 })],
  tizara: [move('fire', { damage: 2 }), move('fire', { damage: 1, heal: 2 }), move('fire', { damage: 4 }, 5)],
  velaria: [move('shield', { stance: 'shield' }), move('shield', { stance: 'shield', damage: 1 }), move('shield', { stance: 'reflect' })],
  frost: [move('ice', { damage: 1, delay: 0.75 }, 4), move('ice', { stance: 'shield' }, 5), move('ice', { damage: 3 }, 4)],
  bito: [move('bito', { damage: 3 }, 4), move('bito', { stance: 'shield' }, 5), move('bito', { stance: 'reflect' }, 6)],
};
