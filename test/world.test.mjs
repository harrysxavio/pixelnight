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
      const backdrop = ['trail', 'ruins', 'grove', 'shrine', 'icecave', 'workshop'].includes(this.id);
      this.naturalWidth = backdrop ? 410 : ['nimbo-walk', 'bito-walk', 'frost-walk'].includes(this.id) ? 1280 : ['hero', 'rumbar', 'tizara', 'velaria', 'wolf', 'nimbo', 'bito', 'frost-dragon'].includes(this.id) ? 640 : 80;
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
  assert.ok(image(rescue, 'velaria'));
  assert.equal(image(rescue,'friend'),undefined);
  assert.ok(rescue.some(c=>c[1]==='#9882af'));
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

test('the workshop renders Bito, its persistent lamp and Velaria’s copper charge sequence', async t => {
  const { render } = await mount(t);
  const dormant = render(scene({ room: 'workshop', x: 50, party: ['rumbar', 'tizara'], bitoRepaired: false }));
  assert.ok(image(dormant, 'workshop'));
  assert.ok(image(dormant, 'bito'));
  const charging = render(scene({ room: 'workshop', x: 50, party: ['rumbar', 'tizara'], fx: 'bito-repair', progress: 0.65, cast: 'velaria' }));
  assert.ok(image(charging, 'velaria'));
  assert.ok(charging.some(call => call[0] === 'rect' && call[1] === '#ecf7ff'));
  const repaired = render(scene({ room: 'workshop', x: 50, party: ['rumbar', 'tizara'], bitoRepaired: true, fx: 'bito-greet' }));
  assert.ok(image(repaired, 'bito'));
  assert.notDeepEqual(dormant, repaired);
});

test('travel left keeps both followers on screen and turns the avatar', async t => {
  const { context, render } = await mount(t);
  render(scene({ x: 1 }));
  render(scene({ x: 0 }), false, -1);
  const anchors = context.translate.mock.calls.map(entry => entry.arguments[0]);
  assert.equal(anchors.length, 3);
  assert.ok(anchors[0] >= 24 && anchors[0] < anchors[1] && anchors[1] < anchors[2]);
});

test('gait adds planted-foot in-betweens and freezes on paused game time', async t => {
  const { render } = await mount(t);
  render(scene(), false, 1);
  const walking = scene({ x: 22, time: 0.09 });
  const frame = render(walking, false, 1);
  const pieces = id => frame.filter(call => call[0] === id);
  for (const id of ['hero', 'rumbar', 'tizara']) {
    assert.ok(pieces(id).length > 1, `${id} has articulated walk frames`);
    assert.equal(Math.max(...pieces(id).map(call => call[6] + call[8])), 355);
  }
  assert.deepEqual(render(walking), frame);
  const reduced = render(walking, true, 1);
  assert.equal(reduced.filter(call => call[0] === 'hero').length, 1);
  assert.equal(image(reduced, 'hero')[1], 0);
  assert.deepEqual(render({ ...walking, time: 1 }, true, 1), reduced);
});

test('followers ease their gap without overtaking; room changes discard old motion', async t => {
  const { render } = await mount(t);
  const gap = (state, axis) => {
    const frame = render(state, false, axis);
    const [rumbar, tizara, hero] = ['rumbar', 'tizara', 'hero'].map(id => image(frame, id)[5]);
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
    assert.equal(image(frame, rival)[5] - image(frame, 'hero')[5], 62);
    if(room==='grove')assert.equal(image(frame,'hero')[5]-image(frame,marker)[5],17);
    else {
      // A consumed seal cannot remain as a duplicate of the exit altar.
      assert.equal(image(frame,'altar'),undefined);
      assert.equal(frame.some(c=>c[1]==='#284262'),false);
      const closed=render({...atFight,challenge:false});
      const seal=closed.find(c=>c[1]==='#284262');
      assert.equal(image(frame,'hero')[5]+40-(seal[2]+seal[4]/2),17);
    }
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
  const afterHero = frame => frame.slice(frame.findIndex(call => call[0] === 'hero') + 1);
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
  const { render } = await mount(t, ['trail', 'hero']);
  const frame = render(scene());
  assert.equal(image(frame, 'trail'), undefined);
  assert.equal(image(frame, 'hero'), undefined);
  assert.ok(image(frame, 'rumbar'));
  assert.equal(frame[0][0], 'rect');
});

test('between the two extremes of a stride, the planted legs narrow without stretching the head', async t => {
  const { render } = await mount(t);
  render(scene(), false, 1);
  const mid = render(scene({ x:21.1, time:.05 }), false, 1).filter(call=>call[0]==='hero');
  assert.equal(mid[0][7],80);
  assert.ok(mid.at(-1)[7] < mid[0][7]);
  assert.equal(mid.at(-1)[6] + mid.at(-1)[8],355);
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

test('walk sampling never stretches the boots wider than 115 percent of their source', async t => {
  const { render } = await mount(t);
  for (let i = 0; i < 16; i++) {
    const calls = render(scene({x:20 + i * 8.5 / 16, time:i / 40}), false, 1);
    const boots = calls.filter(call => call[0] === 'hero').at(-1);
    assert.ok(boots[7] <= 92, `phase ${i} stretches the foot layer to ${boots[7]} px`);
  }
});

test('Nimbo walks through a 24-pixel ground cycle, mirrors facing, and keeps the foot anchor', async t => {
  const { render } = await mount(t);
  const member = { party: ['nimbo'] };
  render(scene({ ...member, x: 20, time: 0 }), false, 1);
  const forward = render(scene({ ...member, x: 25, time: 0.2 }), false, 1);
  const firstStep = image(forward, 'nimbo-walk');
  assert.ok(firstStep, 'the dedicated Nimbo walk sheet is used');
  assert.ok(firstStep[1] > 0 && firstStep[1] < 1280, 'ground distance advances the source cel');
  assert.equal(firstStep[6] + firstStep[8], 355, 'boots remain on the painted ground');

  const turning = render(scene({ ...member, x: 23, time: 0.3 }), false, -1);
  const nextStep = image(turning, 'nimbo-walk');
  assert.ok(nextStep[1] > firstStep[1], 'turning mirrors Nimbo without reversing the gait');
  assert.equal(nextStep[6] + nextStep[8], 355);
  assert.equal(nextStep[7], 80, 'the sprite is not stretched during the stride');
});

test('Nimbo guard, scan and greeting select explicit action poses', async t => {
  const { render } = await mount(t);
  const member = { party: ['nimbo'] };
  for (const [fx, frame] of [['guard', 3], ['nimbo-look', 6], ['nimbo-greet', 7]]) {
    assert.equal(image(render(scene({ ...member, fx, progress:.5 })), 'nimbo')[1], frame * 80);
  }
  // The illustrated shell is the shield. A second overlay hides the hinge.
  assert.equal(image(render(scene({ ...member, fx: 'guard',progress:.5 })), 'shield'),undefined);
  for(const p of [0,1]) assert.equal(image(render(scene({...member,fx:'guard',progress:p})), 'nimbo')[1],0);
});

// Check the actual render commands, including particles and room changes.
test('used objects disappear and the one permanent altar stays',async t=>{
 const {render}=await mount(t);
 for(const [room,id,flags] of [['ford','luma',{befriended:true}],['causeway','warden',{wardenWon:true}],['ruins','wolf',{won:true}],['grove','moth',{defeated:true}],['shrine','bell',{defeated:true}]]){
   assert.ok(image(render(scene({room})),id));
   const cleared=render(scene({room,...flags,warning:true,enemy:0}));
   assert.equal(image(cleared,id),undefined);
   assert.equal(cleared.some(c=>c[1]==='#742840'),false);
 }
 const altar=render(scene({room:'shrine',defeated:true,challenge:true,shrineDone:true,enemy:0}));
 assert.equal(altar.filter(c=>c[0]==='altar').length,1);
 const free=render(scene({room:'ruins',won:true,rescued:true}));
 assert.equal(image(free,'friend'),undefined);
 assert.equal(image(free,'velaria'),undefined);
 assert.equal(free.some(c=>c[1]==='#9882af'),false);
});
test('fixed objects stay registered to their scenery through movement',async t=>{
 const {render}=await mount(t);
 for(const [room,id,extra] of [['trail','flower',{}],['ruins','velaria',{won:true}],['causeway','warden',{}],['hollow','mora',{}],['grove','friend',{defeated:true,rescued:true,enemy:0}]]){
   const anchors=[15,45,75,97].map(x=>{
     const frame=render(scene({room,x,...extra}));
     return image(frame,id)[5]-image(frame,room)[1];
   });
   assert.equal(new Set(anchors).size,1,id);
 }
 for(const room of ['trail','causeway','hollow','grove']){
   assert.equal(render(scene({room})).some(c=>c[1]==='#96cfc96e'),false);
 }
});

test('Nival remains readable across the interaction zone and never doubles during practice',async t=>{
  const {render}=await mount(t);
  for(const x of [40,45,50]){
    const base={room:'icecave',x,party:['rumbar','tizara','velaria']};
    const poses=[{}, {iceWaited:true}, {iceWaited:true,iceOffered:true}].map(flags=>{
      const frame=render(scene({...base,...flags}));
      const dragon=image(frame,'frost-dragon');
      assert.ok(dragon[5]-image(frame,'hero')[5]>=58);
      assert.equal(dragon[6]+dragon[8],355);
      return dragon[1];
    });
    assert.equal(new Set(poses).size,3);
    for(const fx of ['','ice']){
      const frame=render(scene({...base,party:['rumbar','frost'],iceBonded:true,fx}));
      assert.equal(frame.filter(c=>['frost-dragon','frost-walk'].includes(c[0])).length,1);
    }
  }
});

test('Bito has one body during repair and leaves the bench once recruited',async t=>{
  const {render}=await mount(t);
  const base={room:'workshop',x:50,bitoRepaired:true,party:['rumbar','bito']};
  for(const fx of ['bito-repair','']){
    const frame=render(scene({...base,fx,progress:.65}));
    assert.equal(frame.filter(c=>c[0]==='bito').length,1);
    assert.equal(image(frame,'bito')[5]>image(frame,'hero')[5],fx==='bito-repair');
  }
  assert.equal(image(render(scene({...base,party:['rumbar']})),'bito'),undefined);
});
