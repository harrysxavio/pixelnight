import { SKILLS } from './skills.mjs';
import { createLoadout } from './loadout.mjs';
import { createWorld } from './world.mjs';
import { createAdventure } from './adventure.mjs';

const el = id => document.getElementById(id);
const canvas = document.querySelector('canvas');
const panel = el('panel');
let storage;
try { storage = localStorage; } catch { /* Memory-only play. */ }
const game = createAdventure(storage);
if (game.state.hasSave) game.act('load');
let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
try { reduced = JSON.parse(storage?.getItem('umbral:motion') ?? 'null') ?? reduced; } catch { /* Use system preference. */ }
const friends = {
  rumbar: ['Rúmbar', 'Oye raíces ocultas.', 'Su Latido abre la raíz sellada automáticamente. Caminá hacia el arco con Rúmbar en el grupo.'],
  tizara: ['Tizara', 'Enciende brasas.', 'Frente al brasero, tocá Inclinar o pulsá T para simular el giro del reloj.'],
  velaria: ['Velaria', 'Revela rastros.', 'Volvé con ella a la flor del sendero para descubrir un recuerdo.'],
};
const sprite = id => `<span class="sprite" style="background-image:url(./assets/${id}.png)"></span>`;
const icons = {inspect:'lens',journal:'book',creatures:'paw'};
const icon = id => icons[id] ? `<img src="./ui/${icons[id]}.png" alt="">` : '';
const btn = (id, label, cls = '', disabled = false) => `<button data-id="${id}" class="${cls}" ${disabled ? 'disabled' : ''}>${icon(id)}${label}</button>`;
const row = content => `<div class="row">${content}</div>`;
const loadout = createLoadout(SKILLS, friends, sprite);
const casts = el('casts');
let selected = '', lastCasts = '', journalPage = 'trail';
const titles = {trail:'Sendero de las Raíces', ruins:'Ruinas de la Cascada', grove:'Bosque de los Hongos', shrine:'Santuario Inundado'};
let savedNotice = false;
let screen = '', focusFriend = 'rumbar', lastPanel = '', lastActions = '', lastTeam = '';
const keys = new Set();
const pointers = new Map();
let tapAxis = 0, tapTime = 0;
function release() {
  keys.clear(); pointers.clear(); tapTime = 0;
}
function axis() {
  return [...pointers.values()].at(-1) || (Number(keys.has('right')) - Number(keys.has('left'))) || (tapTime > 0 ? tapAxis : 0);
}
function modal(title, content, small = false) {
  return `<article class="${small ? 'small' : ''}"><h1 id="heading">${title}</h1>${content}</article>`;
}
function menu(s, name) {
  const back = btn('back', '‹ Volver');
  const active = s.party.includes(focusFriend);
  const [title, , description] = friends[focusFriend];
  const locked = focusFriend === 'velaria' && !s.rescued;
  switch (name) {
    case 'prepare': return modal('Prepará tu equipo', loadout.prepare(s, selected));
    case 'pause': return modal('Pausa', btn('resume','Continuar','selected') + btn('creatures','Criaturas') + btn('journal','Diario') + btn('settings','Ajustes') + btn('checkpoint',savedNotice ? (s.saved ? 'Guardado ✓' : 'Sin almacenamiento') : 'Guardar punto') + btn('reset','Nueva partida'), true);
    case 'settings': return modal('Ajustes', btn('motion', `Movimiento reducido: ${reduced ? 'sí' : 'no'}`) +
      '<p>Flechas o A/D para caminar. E para actuar, T para simular la inclinación. P para pausar.</p><p>En combate: 1 esquiva, 2 defensa, 3 ataque y 4–6 llaman a tus criaturas en orden. Comparten recarga.</p>' + back);
    case 'reset': return modal('¿Empezar de cero?', '<p>Se reemplazará el progreso de esta aventura en este navegador.</p>' + btn('new','Sí, nueva partida') + back);
    case 'creatures': {
      const list = Object.entries(friends).map(([id,[label,hint]]) => btn(id, sprite(id) + `<span>${label}<small>${hint}</small></span>`, focusFriend === id ? 'selected' : '')).join('');
      return modal('Criaturas', row(`<div class="list">${list}</div><div class="portrait">${sprite(focusFriend)}${title}<small>${locked ? 'Sin rescatar' : `Nv. ${s.levels[focusFriend]} · ${active ? 'En el grupo' : 'En reserva'}`}</small></div>`) + row(back + btn('details','Detalles')));
    }
    case 'details': return modal(title, `<div class="portrait">${sprite(focusFriend)}</div><p>${description}</p>` +
      (locked ? '' : `<div class="known">Nivel ${s.levels[focusFriend]} · ${SKILLS[focusFriend].slice(0,s.levels[focusFriend]).map(spell=>spell.name).join(' · ')}</div>`) +
      (locked ? '<p>Encontrala en las ruinas.</p>' : s.phase === 'battle' ? '<p>Grupo fijo durante el combate.</p>' : active && s.party.length === 1 ? '<p>Necesitás al menos un compañero.</p>' : btn('toggle', active ? 'Dejar en reserva' : 'Sumar al grupo')) + btn('creatures','‹ Criaturas'));
    case 'journal': {
      const tabs = `<div class="book-tabs"><button data-id="page:trail" aria-pressed="${journalPage === 'trail'}">El Umbral</button><button data-id="page:quests" aria-pressed="${journalPage === 'quests'}">Nuevas misiones</button></div>`;
      if (journalPage === 'quests') return modal('Diario de misiones', tabs + loadout.journal(s) + back);
      const steps = [['flower','Examinar la flor'],['door','Abrir la raíz'],['lit','Encender el brasero'],['won','Vencer al guardián'],['rescued','Liberar a Velaria'],['secret','Volver a la flor']];
      const list = steps.map(([key,label]) => `<li class="${s[key] ? 'done' : ''}">${s[key] ? '✓' : '◇'} ${label}</li>`).join('');
      return modal('Diario de misiones', tabs + '<h2>El eco del Umbral</h2>' + row(`<div class="map" aria-hidden="true"><i style="--step:${80-steps.filter(([k])=>s[k]).length*13}%"></i></div><ul>${list}</ul>`) + `<p>${s.bond ? 'Vínculo: ' + s.bond : 'Seguí la señal hasta las ruinas.'}</p>` + back);
    }
    case 'choice': return modal('Velaria', `<p>${s.message}</p>` + btn('light','Ofrecer luz') + btn('untie','Soltar una liana') + btn('wait','Esperar en silencio'));
    case 'complete': return modal('Misión completada', `<p>${s.message}</p><p>Recuerdo · ${s.bond}</p><small>${s.saved ? 'Guardado en este navegador' : 'Sin guardado local'}</small>` + row(btn('continue','Seguir explorando') + btn('save',savedNotice ? (s.saved ? 'Guardado ✓' : 'No disponible') : 'Guardar')));
    default: return '';
  }
}
const atBrazier = s => s.room === 'ruins' && !s.lit && /brasero|inclin/i.test(s.action);
function update(s) {
  if (el('game').dataset.room !== s.room) canvas.setAttribute('aria-label',titles[s.room]);
  if (el('game').dataset.phase !== s.phase) selected = s.party[0];
  el('game').dataset.phase = s.phase;
  el('game').dataset.panel = screen || s.phase;
  el('game').dataset.room = s.room;
  const battle = s.phase === 'battle';
  el('game').dataset.fx = s.fx;
  el('game').dataset.x = Math.round(s.x);
  el('game').dataset.warning = s.warning;
  el('game').dataset.secret = s.secret;
  const hp = el('health');
  if (hp.dataset.hp !== String(s.hp)) {
    hp.dataset.hp = s.hp;
    hp.setAttribute('aria-label', `Vida: ${s.hp} de 5`);
    hp.innerHTML = Array.from({length:5}, (_,i) => `<i class="${i<s.hp?'full':''}"></i>`).join('');
  }
  el('compass').style.setProperty('--where', `${s.x}%`);
  el('compass').hidden = battle;
  const team = battle ? `<div class="enemy ${s.warning?'danger':''}">${s.encounter} · ${s.enemy}/${s.maxEnemy || 6} ${s.warning?'¡Ataca!':''}</div>` :
    s.party.map(id => `<span class="tag">${sprite(id)}${friends[id][0]}</span>`).join('');
  if (team !== lastTeam) { el('team').innerHTML = lastTeam = team; }
  const name = screen || (['choice','complete','prepare'].includes(s.phase) ? s.phase : '');
  el('duel').hidden = !!name || !s.canDuel || battle;
  const options = battle && !name ? loadout.battle(s) : '';
  if (options !== lastCasts) casts.innerHTML = lastCasts = options;
  const html = name ? menu(s, name) : '';
  if (html !== lastPanel) {
    const previous = panel.contains(document.activeElement) ? document.activeElement.dataset.id : '';
    panel.hidden = !html;
    panel.innerHTML = lastPanel = html;
    el('hud').inert = el('actions').inert = !!html;
    release();
    if (html) {
      const buttons = [...panel.querySelectorAll('button')];
      (buttons.find(b => b.dataset.id === previous) || buttons[0])?.focus({preventScroll:true});
    }
  }
  const notice = el('notice');
  const message = battle && s.warning && !['dodge','guard','shield'].includes(s.fx) ? '¡Embestida! Esquivá o defendete.' : s.message;
  if (notice.textContent !== message) notice.textContent = message;
  notice.hidden = !!name || !message;
  const actions = name || (!battle && !s.action) ? '' : battle ? btn('dodge','Esquivar') + btn('guard','Defender') + btn('attack','Atacar') + btn('flee','Huir') :
    btn('left','‹') + (atBrazier(s) ? btn('tilt','Inclinar · simular') : btn('inspect',s.action || 'Inspeccionar')) + btn('right','›');
  if (actions !== lastActions) {
    el('actions').innerHTML = lastActions = actions;
    for (const [id,label] of [['left','Izquierda'],['right','Derecha']]) document.querySelector(`[data-id=${id}]`)?.setAttribute('aria-label',label);
  }
}
function action(id) {
  savedNotice = ['save','checkpoint'].includes(id);
  if (id === 'journal') journalPage = game.state.rescued ? 'quests' : 'trail';
  if (id.startsWith('pick:')) selected = id.slice(5);
  else if (id.startsWith('page:')) journalPage = id.slice(5);
  else if (id === 'checkpoint') game.act('save');
  else if (['pause','creatures','settings','journal','details','reset'].includes(id)) screen = id;
  else if (id === 'back') screen = 'pause';
  else if (id === 'resume') screen = '';
  else if (id === 'motion') {
    reduced = !reduced;
    try { storage?.setItem('umbral:motion',JSON.stringify(reduced)); } catch { /* Session only. */ }
  } else if (Object.hasOwn(friends,id)) focusFriend = id;
  else if (id === 'toggle') game.act(focusFriend);
  else {
    if (id === 'new') screen = '';

    game.act(id);
  }
  update(game.state);
}
function pause() {
  if (!screen && ['explore','battle'].includes(game.state.phase)) action('pause');
}
document.addEventListener('click', e => {
  const id = e.target.closest('button')?.dataset.id;
  if (!id) return;
  if (['left','right'].includes(id)) {
    if (!e.detail) { tapAxis = id === 'left' ? -1 : 1; tapTime = .15; }
  } else action(id);
});
el('actions').addEventListener('pointerdown', e => {
  const id = e.target.dataset.id;
  if (!['left','right'].includes(id)) return;
  el('actions').setPointerCapture(e.pointerId);
  tapAxis = id === 'left' ? -1 : 1;
  tapTime = .12;
  pointers.set(e.pointerId,tapAxis);
});
for (const event of ['pointerup','pointercancel','lostpointercapture']) document.addEventListener(event,e=>pointers.delete(e.pointerId));
const direction = {arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowup:'right',w:'right',arrowdown:'left',s:'left'};
document.addEventListener('keydown',e=>{
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  const k=e.key.toLowerCase();
  if (['p','escape'].includes(k) && !e.repeat) return screen ? action('resume') : pause();
  if (screen || panel.hidden === false) return;
  if (direction[k]) { e.preventDefault(); keys.add(direction[k]); }
  if (e.repeat) return;
  const caller = game.state.party[Number(k)-4];
  const id = game.state.phase === 'battle' ? (caller ? `skill:${caller}` : ({1:'dodge',2:'guard',3:'attack'})[k]) : ({e:'inspect',t:'tilt'})[k];
  if (id) action(id === 'inspect' && atBrazier(game.state) ? 'tilt' : id);
});
document.addEventListener('keyup',e=>keys.delete(direction[e.key.toLowerCase()]));
window.addEventListener('blur',release);
// Only use orientations already delivered by the browser; never prompt for access.
let neutral = null;
window.addEventListener('deviceorientation', ({gamma}) => {
  if (screen || !atBrazier(game.state) || !Number.isFinite(gamma)) { neutral = null; return; }
  neutral ??= gamma;
  if (Math.abs(gamma - neutral) >= 22) action('tilt');
});
document.addEventListener('visibilitychange',()=>{ if (document.hidden) pause(); });
try {
  const draw = await createWorld(canvas);
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(.05,(now-last)/1000);
    last = now;
    const movement = screen || game.state.phase !== 'explore' ? 0 : axis();
    if (!screen) game.tick(dt,movement);
    tapTime -= dt;
    const snapshot = game.state;
    update(snapshot);
    draw(snapshot,reduced,movement);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
} catch (err) {
  el('notice').textContent = 'No se pudo iniciar el bosque. Recargá la página.';
  console.error(err);
}
