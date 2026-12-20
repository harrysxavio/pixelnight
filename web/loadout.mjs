import {describeMove} from './tactics.mjs';
// Only game-authored names and hints enter these templates. Saved data holds IDs.
const shortNames = {
  'Latido subterráneo': 'Latido', 'Eco de piedra': 'Eco', 'Sismo de raíces': 'Sismo',
  'Estallido solar': 'Estallido', 'Reflejo de luna': 'Reflejo', 'Polvo de luna': 'Polvo lunar',
  'Golpe de llave': 'Llave', 'Placa plegable': 'Placa', 'Carga de retorno': 'Retorno',
  'Aliento de escarcha': 'Escarcha', 'Manto glacial': 'Manto', 'Agujas de hielo': 'Agujas',
};

export function createLoadout(skills, friends, sprite) {
  function prepare(s, focus) {
    const current = s.party.includes(focus) ? focus : s.party[0];
    const tabs = s.party.map(id => `
      <button data-id="pick:${id}" aria-pressed="${current === id}">
        ${sprite(id)}<span>${friends[id][0]}<small>Nv. ${s.levels[id]}</small></span>
      </button>`).join('');
    const choices = current ? skills[current].map(({name, description}, i) => {
      if (i >= s.levels[current]) return `<div class="locked"><span>${name}</span> Nivel ${i+1}</div>`;
      const equipped = s.equipped[current] === i;
      return `<button data-id="equip:${current}:${i}" aria-pressed="${equipped}">
        <b>${equipped ? '✓ ' : ''}${name}</b><small>${description} ${describeMove(s.room,current,i)}</small>
      </button>`;
    }).join('') : '<p>Volvé a Pausa y sumá una criatura al grupo.</p>';
    return `<p class="opponent">${s.encounter} · Una habilidad por criatura</p>
      <div class="roster">${tabs}</div>
      <div class="techniques">${choices}</div>
      <div class="row"><button data-id="flee">Retirarse</button>
      <button data-id="fight" class="begin" ${current ? '' : 'disabled'}>Combatir</button></div>`;
  }

  function battle(s) {
    const seconds = Math.ceil(s.cooldown);
    return s.party.map((id, i) => {
      const spell = skills[id][s.equipped[id]].name;
      const label = `${friends[id][0]}: ${spell}`;
      return `<button data-id="skill:${id}" aria-label="${label}" aria-keyshortcuts="${4+i}" ${seconds ? 'disabled' : ''}>
        ${sprite(id)}<span>${seconds ? `${seconds} s` : shortNames[spell] || spell}</span>
      </button>`;
    }).join('');
  }

  function journal(s) {
    return `<ol class="quests">${s.quests.map(({title, hint, done}, i) => `
      <li class="${done ? 'done' : ''}"><small>${i >= 2 ? 'Secundaria' : 'Principal'} · ${done ? 'Completada' : 'Pendiente'}</small>
      <strong>${title}</strong>${done ? '' : `<p>${hint}</p>`}</li>`).join('')}</ol>`;
  }
  return {prepare, battle, journal};
}
