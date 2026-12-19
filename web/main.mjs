import { CHOICES, createGame } from './game.mjs';
import { mapScreenDirections, projectActor, pulsePosition, SCENE } from './scene-rendering.mjs';

const byId = id => document.getElementById(id);
const view = byId('game');
const roomName = byId('room-name');
const sceneState = byId('scene-state');
const mapDescription = byId('map-description');
const message = byId('message');
const save = byId('save');
const trail = byId('trail-markers');
const glade = byId('glade-markers');
const wave = byId('wave');
const waveEcho = byId('wave-echo');
const chargeRing = byId('charge-ring');
const pulseTrack = byId('pulse-track');
const avatar = byId('avatar');
const rumbar = byId('rumbar');
const velaria = byId('velaria');
const inspect = byId('inspect');
const pause = byId('pause');
const restart = byId('restart');
const choices = byId('choices');
const help = byId('help');
const moveButtons = [...view.querySelectorAll('[data-move]')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let storage;
try { storage = window.localStorage; } catch { /* Play without a save if access is denied. */ }
const game = createGame(storage);

const directions = new Map([
  ['arrowleft', 'left'], ['a', 'left'], ['arrowup', 'up'], ['w', 'up'],
  ['arrowdown', 'down'], ['s', 'down'], ['arrowright', 'right'], ['d', 'right'],
]);
const beatLabels = { listen: 'Rúmbar escucha', charge: 'Prepara el latido', wave: 'Pulso en curso', open: 'Puerta abierta' };
const heldKeys = new Set();
const heldPointers = new Map();
const choiceButtons = Object.entries(CHOICES).map(([choice, { label }]) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.dataset.choice = choice;
  button.addEventListener('click', () => {
    if (!game.choose(choice)) return;
    render();
    pause.focus({ preventScroll: true });
  });
  choices.append(button);
  return button;
});

function clearInput() {
  heldKeys.clear();
  heldPointers.clear();
}

function directionNames() {
  return new Set([...heldPointers.values(), ...Array.from(heldKeys, key => directions.get(key))]);
}

function movement(active) {
  return mapScreenDirections(active);
}

function canExplore({ paused, beat, choosing, choice }) {
  return !paused && !beat && !choosing && !choice;
}

function updateText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}

function setAttribute(element, name, value) {
  value = String(value);
  if (element.getAttribute(name) !== value) element.setAttribute(name, value);
}

function position(marker, actor) {
  const point = projectActor(actor);
  setAttribute(marker, 'transform', `translate(${point.x} ${point.y})`);
  setAttribute(marker, 'data-action', actor.action);
  setAttribute(marker, 'data-x', actor.x);
  setAttribute(marker, 'data-y', actor.y);
}

function resultStatus(state) {
  if (state.rescued) {
    return `${CHOICES[state.choice].bond} · ${state.saved ? 'Guardado en este navegador.' : 'No se pudo guardar.'}`;
  }
  if (state.choice) return 'Rescate en curso…';
  if (state.previous) return `Último vínculo: ${CHOICES[state.previous].bond}.`;
  return 'Sin resultado local todavía.';
}

function render(active = directionNames()) {
  const state = game.state;
  const onTrail = state.room === 'trail';
  for (const key of ['room', 'paused', 'beat', 'doorOpen', 'canApproach', 'choosing', 'choice', 'rescued', 'saved', 'previous']) {
    if (view.dataset[key] !== String(state[key] ?? '')) view.dataset[key] = String(state[key] ?? '');
  }

  updateText(roomName, onTrail ? 'Sendero de las Raíces' : 'Claro de las lianas');
  updateText(sceneState, onTrail
    ? (state.beat ? beatLabels[state.beat] : state.doorOpen ? 'Puerta abierta' : 'Puerta oculta')
    : (state.rescued ? 'Velaria a salvo' : state.choice ? CHOICES[state.choice].bond : 'Velaria atrapada'));
  updateText(mapDescription, onTrail
    ? 'Vista lateral esquemática. Avanzá hacia la derecha para llegar a la puerta; las flechas verticales ajustan la profundidad.'
    : 'Vista lateral esquemática. Velaria espera más adelante, a la derecha del avatar y Rúmbar.');
  trail.classList.toggle('map-hidden', !onTrail);
  glade.classList.toggle('map-hidden', onTrail);
  position(avatar, state.avatar);
  position(rumbar, state.rumbar);
  position(velaria, state.velaria);

  const rumbarPoint = projectActor(state.rumbar);
  const showCharge = state.beat === 'charge';
  chargeRing.classList.toggle('map-hidden', !showCharge);
  if (showCharge) {
    setAttribute(chargeRing, 'cx', rumbarPoint.x);
    setAttribute(chargeRing, 'cy', rumbarPoint.y);
  }

  const pulse = pulsePosition(state.beat, state.beatTime, state.rumbar);
  const visiblePulse = pulse && (reducedMotion.matches
    ? { x: SCENE.pulseEndX, y: SCENE.groundY }
    : pulse);
  const echo = state.beat === 'wave' && !reducedMotion.matches
    ? pulsePosition(state.beat, state.beatTime - 0.16, state.rumbar)
    : null;
  pulseTrack.classList.toggle('map-hidden', state.beat !== 'wave');
  if (state.beat === 'wave') {
    setAttribute(pulseTrack, 'd', `M${rumbarPoint.x} ${SCENE.groundY} H${SCENE.pulseEndX}`);
  }
  wave.classList.toggle('map-hidden', !visiblePulse);
  if (visiblePulse) {
    setAttribute(wave, 'cx', visiblePulse.x);
    setAttribute(wave, 'cy', visiblePulse.y);
    setAttribute(wave, 'r', 7);
  }
  waveEcho.classList.toggle('map-hidden', !echo);
  if (echo) {
    setAttribute(waveEcho, 'cx', echo.x);
    setAttribute(waveEcho, 'cy', echo.y);
    setAttribute(waveEcho, 'r', 5);
  }

  updateText(message, state.paused ? 'Partida en pausa. Reanudá para seguir.' : state.message);
  updateText(save, resultStatus(state));
  updateText(pause, state.paused ? 'Reanudar' : 'Pausar');
  updateText(help, state.rescued ? 'Reiniciá para volver al sendero y probar otro acercamiento.'
    : state.canApproach && !state.choice ? 'Inspeccioná para elegir cómo ayudar a Velaria.'
      : 'Mantené una flecha para moverte. Teclado: flechas o WASD, E para inspeccionar.');
  choices.hidden = !state.choosing;
  help.hidden = state.choosing;
  const exploring = canExplore(state);
  setAttribute(inspect, 'aria-disabled', !exploring);
  for (const button of choiceButtons) setAttribute(button, 'aria-disabled', state.paused);
  for (const button of moveButtons) {
    setAttribute(button, 'aria-disabled', !exploring);
    setAttribute(button, 'data-held', exploring && active.has(button.dataset.move));
  }
}

function inspectScene() {
  if (!canExplore(game.state)) return;
  game.interact();
  if (game.state.choosing) clearInput();
  render();
  if (game.state.choosing) choiceButtons[0].focus({ preventScroll: true });
}

function togglePause() {
  clearInput();
  game.togglePause();
  render();
}

inspect.addEventListener('click', inspectScene);
pause.addEventListener('click', togglePause);
restart.addEventListener('click', () => {
  clearInput();
  game.restart();
  render();
});

function nudge(active) {
  // A quick tap (including a keyboard or assistive activation) still moves.
  game.tick(1 / 60, movement(active));
  render(active);
}

for (const button of moveButtons) {
  button.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !canExplore(game.state)) return;
    button.setPointerCapture(event.pointerId);
    heldPointers.set(event.pointerId, button.dataset.move);
    nudge(directionNames());
  });
  for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(eventName, event => {
      heldPointers.delete(event.pointerId);
      render();
    });
  }
  button.addEventListener('click', event => {
    if (event.detail === 0 && canExplore(game.state)) nudge(new Set([button.dataset.move]));
  });
}

window.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
  const key = event.key.toLowerCase();
  if (directions.has(key)) {
    event.preventDefault();
    if (event.repeat || !canExplore(game.state)) return;
    heldKeys.add(key);
    nudge(directionNames());
  } else if (key === 'e' || key === 'p') {
    event.preventDefault();
    if (event.repeat) return;
    if (key === 'e') inspectScene();
    else togglePause();
  }
});
window.addEventListener('keyup', event => { heldKeys.delete(event.key.toLowerCase()); });
window.addEventListener('blur', clearInput);

let previousFrame;
document.addEventListener('visibilitychange', () => {
  clearInput();
  previousFrame = undefined;
});

function frame(now) {
  const elapsed = previousFrame === undefined ? 0 : (now - previousFrame) / 1000;
  previousFrame = now;
  const active = directionNames();
  game.tick(elapsed, movement(active));
  render(active);
  requestAnimationFrame(frame);
}

render();
requestAnimationFrame(frame);
