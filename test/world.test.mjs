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
  t.mock.method(context, 'scale');
  const original = globalThis.Image;
  t.after(() => {
    if (original === undefined) delete globalThis.Image;
    else globalThis.Image = original;
  });
  globalThis.Image = class {
    set src(url) {
      this.id = String(url).split('/').at(-1).replace('.png', '');
      const backdrop = ['trail', 'ruins', 'grove', 'shrine'].includes(this.id);
      const avatarWalk = this.id === 'hero-walk-v7';
      const avatarPose = this.id === 'hero-pose-v3';
      this.naturalWidth = avatarWalk ? 512 : avatarPose ? 1024 : backdrop ? 410 : ['hero', 'rumbar', 'tizara', 'velaria', 'wolf'].includes(this.id) ? 640 : 80;
      this.naturalHeight = backdrop ? 502 : avatarWalk ? 512 : avatarPose ? 128 : 80;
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

const AVATAR_SHEETS = new Set(['hero', 'hero-walk-v7', 'hero-pose-v3']);
const actorCalls = (frame, id) => frame.filter(call => id === 'hero' ? AVATAR_SHEETS.has(call[0]) : call[0] === id);
const image = (frame, id) => actorCalls(frame, id)[0];
const atlasIndex = call => call[2] / 128 * 4 + call[1] / 128;

test('trail opens at 410×502 with two followers, grounded sprites and a nearby flower', async t => {
  const { canvas, context, render } = await mount(t);
  const frame = render(scene());
  const hero = image(frame, 'hero');
  assert.deepEqual([canvas.width, canvas.height, context.imageSmoothingEnabled], [410, 502, false]);
  assert.ok(frame.indexOf(image(frame, 'trail')) < frame.indexOf(hero));
  assert.equal(hero[0], 'hero-walk-v7');
  assert.deepEqual(hero.slice(1), [0, 0, 128, 128, 112, 266, 96, 96]);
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
  const left = render(scene({ x: 0 }), false, -1);
  const anchors = context.translate.mock.calls.map(entry => entry.arguments[0]);
  const leftAvatar = image(left, 'hero');
  assert.equal(anchors.length, 2);
  assert.ok(anchors[0] >= 24 && anchors[0] < anchors[1]);
  assert.equal(leftAvatar[0], 'hero-walk-v7');
  assert.equal(atlasIndex(leftAvatar), 0, 'left uses the same chronological master frame');
  assert.ok(context.scale.mock.calls.some(call => call.arguments[0] === -1 && call.arguments[1] === 1),
    'left mirrors the complete master cycle at draw time');
});

test('gait adds planted-foot in-betweens and freezes on paused game time', async t => {
  const { render } = await mount(t);
  render(scene(), false, 1);
  const walking = scene({ x: 22, time: 0.09 });
  const frame = render(walking, false, 1);
  const pieces = id => actorCalls(frame, id);
  const avatar = image(frame, 'hero');
  assert.equal(avatar[0], 'hero-walk-v7');
  assert.deepEqual([avatar[3], avatar[4], avatar[7], avatar[8]], [128, 128, 96, 96]);
  for (const id of ['rumbar', 'tizara']) {
    assert.ok(pieces(id).length > 1, id + ' has articulated walk frames');
    assert.equal(Math.max(...pieces(id).map(call => call[6] + call[8])), 355);
  }
  assert.deepEqual(render(walking), frame);
  const reduced = render(walking, true, 1);
  assert.equal(actorCalls(reduced, 'hero').length, 1);
  assert.equal(image(reduced, 'hero')[1], 128);
  assert.deepEqual(render({ ...walking, time: 1 }, true, 1), reduced);
});

test('followers ease their gap without overtaking; room changes discard old motion', async t => {
  const { render } = await mount(t);
  const gap = (state, axis) => {
    const frame = render(state, false, axis);
    const center = id => {
      const call = image(frame, id);
      return call[5] + call[7] / 2;
    };
    const [rumbar, tizara, hero] = ['rumbar', 'tizara', 'hero'].map(center);
    assert.ok(0 > rumbar - tizara && tizara < hero);
    return hero - tizara;
  };
  gap(scene({ x: 40 }), 1);
  const walking = gap(scene({ x: 44, time: 0.18 }), 1);
  const slowing = gap(scene({ x: 44, time: 0.23 }), 0);
  const settled = gap(scene({ x: 44, time: 1 }), 0);
  assert.ok(walking > slowing && slowing > settled && settled === 50);
  const previous = scene({ x: 42, time: 1.09 });
  gap(previous, -1);
  assert.equal(gap(scene({ room: 'grove', x: 44, time: 1.09 }), 0), 50);
});

test('expansion rooms show their own obstacle, enemy and completion hints', async t => {
  const { render } = await mount(t);
  for (const [room, marker, rival] of [['grove', 'mushroom', 'moth'], ['shrine', 'altar', 'bell']]) {
    const atFight = scene({ room, x: 65, phase: 'prepare', challenge: true, defeated: false, won: true, enemy: 6 });
    const frame = render(atFight);
    assert.deepEqual(image(frame, room).slice(2), [-28, 442, 542]);
    const center = id => image(frame, id)[5] + image(frame, id)[7] / 2;
    assert.equal(center(rival) - center('hero'), 62);
    assert.equal(center('hero') - center(marker), 120);
    assert.equal(image(frame, 'wolf'), undefined);
    assert.equal(image(frame, 'fire'), undefined);
    const cleared = render({ ...atFight, challenge: false });
    assert.notDeepEqual(frame, cleared);
    const complete = render({ ...atFight, phase: 'explore', x: 90, defeated: true, enemy: 0, rescued: false });
    assert.equal(image(complete, rival), undefined);
    assert.equal(image(complete, 'friend'), undefined);
  }
});

test('each equipped cast has distinct anticipation, travel, hit and recovery, with a static reduced-motion hit', async t => {
  const { render } = await mount(t);
  const fight = scene({ room: 'grove', x: 65, phase: 'battle', party: ['rumbar', 'tizara', 'velaria'] });
  const impactStyles = new Set();
  const afterHero = frame => frame.slice(frame.findIndex(call => AVATAR_SHEETS.has(call[0])) + 1);
  assert.deepEqual(afterHero(render(fight)), []);
  for (const member of fight.party) {
    for (let skill = 0; skill < 3; skill++) {
      const cast = `${member}:${skill}`;
      const stages = [0.12, 0.46, 0.76, 0.98].map(progress => afterHero(render({ ...fight, cast, progress })));
      assert.ok(stages.every(frame => frame.length > 0), cast);
      assert.equal(new Set(stages.map(JSON.stringify)).size, 4, cast);
      assert.ok(stages[2].length > stages[3].length, cast);
      impactStyles.add(JSON.stringify(stages[2]));
      const reduced = progress => afterHero(render({ ...fight, cast, progress, time: progress }, true));
      assert.ok(reduced(0).length);
      assert.deepEqual(reduced(0), reduced(0.99), cast);
    }
  }
  assert.equal(impactStyles.size, 9);
});

test('a failed asset load keeps remaining sprites drawable', async t => {
  const { render } = await mount(t, ['trail', 'hero', 'hero-walk-v7', 'hero-pose-v3']);
  const frame = render(scene());
  assert.equal(image(frame, 'trail'), undefined);
  assert.equal(image(frame, 'hero'), undefined);
  assert.ok(image(frame, 'rumbar'));
  assert.equal(frame[0][0], 'rect');
});

test('avatar walk keeps a fixed cell and render size throughout its stride', async t => {
  const { render } = await mount(t);
  render(scene(), false, 1);
  const mid = image(render(scene({x:21.1, time:.05}), false, 1), 'hero');
  assert.equal(mid[0], 'hero-walk-v7');
  assert.deepEqual([mid[3], mid[4], mid[7], mid[8]], [128, 128, 96, 96]);
});

test('a quick basic attack does not erase a spell before impact or replay it in the next room', async t => {
  const { render } = await mount(t);
  const fight = scene({ room: 'grove', x: 65, phase: 'battle', time: 1, progress: 0, cast: 'tizara:2' });
  render(fight);
  const next = { ...fight, time: 1.65, fx:'attack', cast:'', progress:.5 };
  const impact = render(next);
  assert.ok(impact.filter(c => c[1] === '#fff1ad').length > 5);
  assert.deepEqual(render(next), impact);
  assert.ok(!render({...next,room:'shrine'}).some(c => c[1] === '#fff1ad'));
});

test('the quest giver appears at the end of the grove after the moth is defeated', async t => {
  const {render} = await mount(t);
  const sceneEnd = scene({room:'grove', x:92, defeated:true, rescued:true, enemy:0, groveDone:false});
  assert.ok(image(render(sceneEnd),'friend'));
  assert.ok(!image(render({...sceneEnd,groveDone:true}),'friend'));
});

test('avatar walk uses all 16 master poses in order for both directions and closes the loop', async t => {
  const rightWorld = await mount(t);
  const rightFrames = [];
  for (let i = 0; i <= 16; i++) {
    const calls = rightWorld.render(scene({x:20 + i * 1.05, time:i * .07}), false, 1);
    const avatar = image(calls, 'hero');
    assert.equal(avatar[0], 'hero-walk-v7');
    assert.equal(atlasIndex(avatar), i % 16);
    assert.deepEqual([avatar[3], avatar[4], avatar[7], avatar[8]], [128, 128, 96, 96]);
    rightFrames.push(atlasIndex(avatar));
  }
  assert.equal(rightFrames[0], rightFrames[16]);
  assert.deepEqual(rightFrames.slice(0, 16), Array.from({length:16}, (_, index) => index));
  assert.equal(new Set(rightFrames.slice(0, 16)).size, 16);

  const { context: leftContext, render: renderLeft } = await mount(t);
  const leftFrames = [];
  for (let i = 0; i <= 16; i++) {
    const calls = renderLeft(scene({x:20 - i * 1.05, time:i * .07}), false, -1);
    const avatar = image(calls, 'hero');
    assert.equal(avatar[0], 'hero-walk-v7');
    assert.equal(atlasIndex(avatar), i % 16);
    leftFrames.push(atlasIndex(avatar));
  }
  assert.equal(leftFrames[0], leftFrames[16]);
  assert.deepEqual(leftFrames.slice(0, 16), Array.from({length:16}, (_, index) => index));
  assert.equal(new Set(leftFrames.slice(0, 16)).size, 16);
  assert.ok(leftContext.scale.mock.calls.some(call => call.arguments[0] === -1 && call.arguments[1] === 1));
});
