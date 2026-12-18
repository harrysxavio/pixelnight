import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../web/world.mjs';

function scene(overrides = {}) {
  return {
    room: 'trail', x: 20, party: ['rumbar', 'tizara'], time: 0, phase: 'explore',
    fx: '', progress: 0, warning: false, enemy: 6, flower: false, door: false,
    lit: false, won: false, rescued: false, secret: false, ...overrides,
  };
}

// Exercise the public draw function with a recording context. Real pixel crops
// and contrast are verified in the browser with the production assets.
async function mount(t, missing = []) {
  const calls = [];
  const context = {
    fillStyle: '',
    fillRect(...args) { calls.push(['rect', this.fillStyle, ...args]); },
    drawImage(image, ...args) { calls.push([image.id, ...args]); },
    save() {}, restore() {}, translate() {}, scale() {},
  };
  t.mock.method(context, 'translate');
  const original = globalThis.Image;
  t.after(() => {
    if (original === undefined) delete globalThis.Image;
    else globalThis.Image = original;
  });
  globalThis.Image = class {
    set src(url) {
      this.id = String(url).split('/').at(-1).replace('.png', '');
      const backdrop = ['trail', 'ruins'].includes(this.id);
      this.naturalWidth = backdrop ? 410 : ['hero', 'rumbar', 'tizara', 'velaria', 'wolf'].includes(this.id) ? 640 : 80;
      this.naturalHeight = backdrop ? 502 : 80;
      queueMicrotask(() => (missing.includes(this.id) ? this.onerror() : this.onload()));
    }
  };
  const canvas = { getContext: () => context };
  const draw = await createWorld(canvas);
  return { canvas, context, render(state, reduced = false, axis = 0) {
    calls.length = 0;
    draw(state, reduced, axis);
    return calls.slice();
  } };
}

const image = (frame, id) => frame.find(call => call[0] === id);

test('trail opens at 410×502 with two followers, grounded sprites and a nearby flower', async t => {
  const { canvas, context, render } = await mount(t);
  const frame = render(scene());
  const hero = image(frame, 'hero');
  assert.deepEqual([canvas.width, canvas.height, context.imageSmoothingEnabled], [410, 502, false]);
  assert.ok(frame.indexOf(image(frame, 'trail')) < frame.indexOf(hero));
  assert.deepEqual(hero.slice(1), [0, 0, 80, 80, 120, 275, 80, 80]);
  assert.ok(image(frame, 'rumbar')[5] < image(frame, 'tizara')[5]);
  assert.ok(image(frame, 'tizara')[5] < hero[5]);
  assert.ok(image(frame, 'flower')[5] > hero[5]);
});

test('movement pans the scene, cycles sheets, and reduced motion freezes ambient and idle animation', async t => {
  const { render } = await mount(t);
  const first = render(scene(), false, 1);
  const later = render(scene({ x: 40, time: 0.2 }), false, 1);
  assert.notEqual(image(first, 'trail')[1], image(later, 'trail')[1]);
  assert.notEqual(image(first, 'hero')[1], image(later, 'hero')[1]);
  assert.notDeepEqual(render(scene()), render(scene({ time: 0.75 })));
  assert.deepEqual(render(scene(), true), render(scene({ time: 0.75 }), true));
});

test('Latido goes from listening to traveling pulse to a persistent open doorway', async t => {
  const { render } = await mount(t);
  const atDoor = scene({ x: 65 });
  const listening = render({ ...atDoor, fx: 'listen' });
  assert.equal(image(listening, 'rumbar')[1], 480);
  assert.equal(image(listening, 'pulse'), undefined);
  const early = render({ ...atDoor, fx: 'wave', progress: 0.1 });
  const late = render({ ...atDoor, fx: 'wave', progress: 0.8 });
  assert.equal(image(late, 'rumbar')[1], 560);
  assert.ok(image(early, 'pulse')[5] < image(late, 'pulse')[5]);
  assert.notDeepEqual(render({ ...atDoor, door: true }), render(atDoor));
});

test('ruins telegraph, brazier, skill and rescue each change the world render', async t => {
  const { render } = await mount(t);
  const atBattle = scene({ room: 'ruins', x: 65, phase: 'battle' });
  const before = render(atBattle);
  const warned = render({ ...atBattle, warning: true });
  assert.ok(image(before, 'ruins'));
  assert.equal(image(before, 'trail'), undefined);
  assert.equal(image(warned, 'wolf')[1], 480);
  assert.notDeepEqual(before, warned);
  assert.equal(image(before, 'fire'), undefined);
  assert.ok(image(render({ ...atBattle, lit: true }), 'fire'));
  assert.ok(image(render({ ...atBattle, fx: 'shield' }), 'shield'));
  const strike = render({ ...atBattle, progress: 1, fx: 'wave' });
  assert.equal(image(strike, 'pulse')[5] + 31, image(strike, 'wolf')[5] + 40);
  const rescue = render({ ...atBattle, x: 90, phase: 'choice', won: true });
  assert.ok(image(rescue, 'friend'));
  assert.equal(image(rescue, 'wolf'), undefined);
  const complete = { ...atBattle, x: 90, phase: 'complete', won: true, rescued: true, party: ['rumbar', 'tizara', 'velaria'] };
  const light = render({ ...complete, fx: 'fire' });
  const trust = render({ ...complete, fx: 'win' });
  const calm = render({ ...complete, fx: 'inspect' });
  assert.ok(image(light, 'fire'));
  assert.ok(image(light, 'velaria')[5] > image(light, 'hero')[5]);
  assert.equal(image(trust, 'velaria')[1], 560);
  assert.equal(image(calm, 'velaria')[1], 480);
  assert.notDeepEqual(light, trust);
  assert.notDeepEqual(trust, calm);
});

test('travel left keeps both followers on screen and turns the avatar', async t => {
  const { context, render } = await mount(t);
  render(scene({ x: 1 }));
  render(scene({ x: 0 }), false, -1);
  const anchors = context.translate.mock.calls.map(entry => entry.arguments[0]);
  assert.equal(anchors.length, 3);
  assert.ok(anchors[0] >= 24 && anchors[0] < anchors[1] && anchors[1] < anchors[2]);
});

test('a failed asset load keeps remaining sprites drawable', async t => {
  const { render } = await mount(t, ['trail', 'hero']);
  const frame = render(scene());
  assert.equal(image(frame, 'trail'), undefined);
  assert.equal(image(frame, 'hero'), undefined);
  assert.ok(image(frame, 'rumbar'));
  assert.equal(frame[0][0], 'rect');
});
