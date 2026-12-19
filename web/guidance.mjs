const words = {guard:'Defender',dodge:'Esquivar',attack:'Atacar'};
const risk = s => s.damage >= s.hp && s.damage > 0 ? 'Peligro · ' : '';
const time = s => `${Math.max(0,s.remaining).toFixed(1)} s`;
const percent = (n,total) => Math.round(100*Math.min(1,Math.max(0,n/total)));
export function battleReadout(s) {
  return `<div class="forecast ${s.warning ? 'incoming' : ''}">
    <b>${s.encounter}<span>${s.enemy}/${s.maxEnemy}</span></b>
    <div class="track"><i style="width:${percent(s.enemy,s.maxEnemy)}%"></i></div>
    <b>${s.intent}<span>${time(s)}</span></b>
    <div class="track timing"><i style="width:${percent(s.remaining,s.duration)}%"></i></div>
    <small>${risk(s)}${s.damage} de daño · ${s.advice}</small></div>`;
}

export function tacticalChoices(s, friends, skills, describe) {
  const wait = Math.ceil(s.cooldown);
  const choices = s.party.map(id=>{
    const index = s.equipped[id], skill = skills[id][index];
    const recommended = s.recommendation === `skill:${id}`;
    return `<button data-id="skill:${id}" class="${recommended?'best':''}" ${wait?'disabled':''}>
      <strong>${recommended?'★ ':''}${friends[id][0]} · ${skill.name}</strong>
      <small>${skill.description} ${describe(s.room,id,index)}</small></button>`;
  }).join('');
  return `<p>${s.intent} en ${time(s)} · ${s.damage} de daño</p>
    <p class="tip">${s.advice}</p>
    ${wait ? `<small>Recarga compartida · ${wait} s al reanudar</small>` : ''}
    <div class="techniques">${choices}</div><div class="row">
    <button data-id="unfreeze">Reanudar</button>
    ${words[s.recommendation] ? `<button class="best" data-id="${s.recommendation}">${words[s.recommendation]}</button>` : ''}</div>`;
}

export function prologue(page,btn) {
  const first = page === 'intro';
  return `<div class="prologue"><header><small>GUARDIANES DEL UMBRAL</small>
    <h1 id="heading">${first?'El nombre del río':'La voz sin sombra'}</h1></header>
    <article><p>${first?'Nixon, el bosque lleva años soñando con vos. Esta noche, algo al otro lado del Umbral pronunció tu nombre.':'Rúmbar apoya la oreja en la tierra. «El agua se lleva las voces, Nixon. Si volvés a oír la tuya… no le contestes». '}</p>
    ${first?`<div class="row">${btn('enter','Omitir')}${btn('listen','Escuchar','begin')}</div>`:btn('enter','Seguir el rastro','begin')}</article></div>`;
}
