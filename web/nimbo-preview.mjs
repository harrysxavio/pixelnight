import {duelRenderer,trial,powers} from './nimbo-duel.mjs';
import { createWorld } from './world.mjs';

const canvas = document.querySelector('#scene');
const status = document.querySelector('#status');
const world = await createWorld(canvas, [
  'hero-ember', 'hero', 'ember-actions', 'trail', 'flower', 'shield', 'nimbo', 'nimbo-walk',
],1.16);

// This isolated renderer snapshot never calls the campaign engine or storage.
const state = {
  room: 'trail', x: 34, party: ['nimbo'], time: 0, phase: 'explore', fx: '',
  warning: false, enemy: 0, flower: true, door: false, lit: false, won: false,
  rescued: false, secret: false, progress: 0, cast: '', challenge: false, defeated: false,
};

const showRound=await duelRenderer(canvas);
let duel=null;
for(const button of document.querySelectorAll("[data-power]")){
  button.addEventListener("click",()=>{
    const slot=Number(button.dataset.power);
    duel={slot,game:trial(slot),hold:0};
    state.fx="";
    status.textContent=powers[slot].detail+" · turno de prueba";
  });
}
const held = new Set();
let actionUntil = 0;
let reduced = false;
let previous = performance.now();
const labels = {
  '': 'Reposo', 'nimbo-look': 'Explora con gesto atento', guard: 'Caparazón cerrado', 'nimbo-greet': 'Saludo amistoso',
};

function axis() {
  return Number(held.has('right')) - Number(held.has('left'));
}

function trigger(fx) {
  duel=null;
  state.fx = fx;
  actionUntil = state.time + 1.05;
  status.textContent = `${labels[fx]} · prueba visual aislada`;
}

for (const [id, direction] of [['left', 'left'], ['right', 'right']]) {
  const button = document.getElementById(id);
  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    held.add(direction);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture', 'pointerleave']) {
    button.addEventListener(type, () => held.delete(direction));
  }
}

document.getElementById('look').addEventListener('click', () => trigger('nimbo-look'));
document.getElementById('guard').addEventListener('click', () => trigger('guard'));
document.getElementById('greet').addEventListener('click', () => trigger('nimbo-greet'));
document.getElementById('reduced').addEventListener('click', event => {
  reduced = !reduced;
  event.currentTarget.setAttribute('aria-pressed', String(reduced));
  event.currentTarget.textContent = `Reducir movimiento: ${reduced ? 'sí' : 'no'}`;
});

document.addEventListener('keydown', event => {
  const key = event.key.toLowerCase();
  if (key === 'arrowleft' || key === 'a') { event.preventDefault(); held.add('left'); }
  if (key === 'arrowright' || key === 'd') { event.preventDefault(); held.add('right'); }
  if (event.repeat) return;
  if (key === 'e') trigger('nimbo-look');
  if (key === 'q') trigger('guard');
  if (key === ' ') { event.preventDefault(); trigger('nimbo-greet'); }
  if (key === 'm') document.getElementById('reduced').click();
});
document.addEventListener('keyup', event => {
  const key = event.key.toLowerCase();
  if (key === 'arrowleft' || key === 'a') held.delete('left');
  if (key === 'arrowright' || key === 'd') held.delete('right');
});
window.addEventListener('blur', () => held.clear());

function frame(now) {
  const dt = Math.min(.08, Math.max(0, (now - previous) / 1000));
  previous = now;
  if(duel){
    const {slot,game}=duel;
    game.tick(dt);
    showRound(slot,game.state,reduced);
    if(game.state.mode==="choose" && (duel.hold+=dt)>.85){
      duel=null;
      status.textContent=labels[""];
    }
    return;
  }
  const movement = state.fx ? 0 : axis();
  state.time += dt;
  state.x = Math.max(20, Math.min(75, state.x + movement * 20 * dt));
  if (state.time >= actionUntil && state.fx) {
    state.fx = '';
    status.textContent = `${labels['']} · 410 × 502 · escala del juego`;
  }
  state.progress = state.fx ? 1 - (actionUntil-state.time) / 1.05 : 0;
  world(state, reduced, movement);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
