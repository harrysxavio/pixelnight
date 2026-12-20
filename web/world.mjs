import { scenery, attackBeat } from './scenery.mjs';
import { trioPose, pollination, impact } from './trio.mjs';
import {crossings} from './crossings.mjs';
import { casterFor, drawCast } from './effects.mjs';
import { createMotion, walkPose } from './motion.mjs';

const WIDTH = 410;
const HEIGHT = 502;
const GROUND = 355;
const CELL = 80;
const ACTORS = ['hero', 'rumbar', 'tizara', 'velaria', 'wolf', 'frost-dragon', 'bito'];
const REGIONS = {
  grove: { marker: 'mushroom', enemy: 'moth', color: ['#56569b', '#9b8ae7', '#e9c4fb'] },
  shrine: { marker: 'altar', enemy: 'bell', color: ['#245f81', '#64d2dd', '#c6f5df'] },
};
const ASSETS = ['rivals','trio-actions','rumbar-stride','tizara-stride','ember-actions','hero-ember', ...Object.keys(crossings), 'luma','mora','warden', ...['hero','tizara','rumbar','velaria','luma','frost'].map(id=>id+'-walk'), 'nimbo','nimbo-walk','bito-walk', 'trail', 'ruins', 'grove', 'shrine', 'icecave', 'workshop', ...ACTORS, 'friend', 'flower', 'fire', 'shield', 'pulse',
  ...Object.values(REGIONS).flatMap(({ marker, enemy }) => [marker, enemy])];
const LATIDO = ['listen', 'charge', 'wave', 'open'];
const AMBER = ['#a75431', '#fbb958', '#ffe09c'];
const CYAN = ['#2f7284', '#63c5bc', '#b9f5d8'];
const DANGER = ['#742840', '#e9624e', '#ffbb73'];
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const between = (a, b, amount) => a + (b - a) * amount;

import { encounterPose, habitat, trailEffect } from './habitat.mjs';
function loadAsset(name) {
  return new Promise(resolve => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = new URL(`./assets/${name}.png`, import.meta.url).href;
  });
}

export async function createWorld(canvas, assetNames = ASSETS, actorScale=1) {
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const assets = Object.fromEntries(await Promise.all([...new Set(assetNames)].map(async name => [name, await loadAsset(name)])));
  const sampleMotion = createMotion();
  // Track each animal against the foreground independently of the hero.
  const strides = new Map();
  let afterglow;
  // Hero stride is measured against the painted ground, including its parallax.
  let lastHero, footPhase = 0;
  function trackFootfall(room, x, time, groundX, active) {
    if (!lastHero || lastHero.room !== room || time < lastHero.time || Math.abs(x-lastHero.x)>20) footPhase=0;
    else if (active) footPhase=(footPhase+Math.abs(groundX-lastHero.groundX))%48;
    lastHero={room,x,time,groundX};
  }

  function rect(color, x, y, w, h) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function sprite(name, frame, x, y, size = CELL, flip = false, bands) {
    // Scale around the ground pivot, preserving scenery and collision coordinates.
    if (['hero-ember','ember-actions','trio-actions','rivals','luma','mora','warden','nimbo',...ACTORS].includes(name)||name.endsWith('-walk')||name.endsWith('-stride')) size=Math.round(size*actorScale);
    if(name==='bito') y+=Math.round(([14,10,9,9,9,9,9,15][frame]||0)*actorScale);
    const img = assets[name];
    if (!img) return;
    const column = Math.min(frame, Math.floor(img.naturalWidth / CELL) - 1);
    if (column < 0 || img.naturalHeight < CELL) return;
    ctx.save();
    if (flip) {
      ctx.translate(2 * Math.round(x), 0);
      ctx.scale(-1, 1);
    }
    const left = Math.round(x - size / 2), top = Math.round(y - size);
    if (bands) {
      for (const [start, end, upper, lower, width] of bands) {
        ctx.drawImage(img, column * CELL, start, CELL, end - start,
          Math.round(x-width*size/160), top+Math.round(upper*size/80), Math.round(width*size/80), Math.round(lower*size/80)-Math.round(upper*size/80));
      }
    } else {
      ctx.drawImage(img, column * CELL, 0, CELL, CELL, left, top, size, size);
    }
    ctx.restore();
  }

  function actor(id, pose, x, y, flip, motion) {
    const sheetId=id==='frost'?'frost-dragon':id;
    // Match the explorer's outfit during inspection and reaction.
    if(id==='hero' && (pose===6 || pose===7) && assets['ember-actions']?.naturalWidth===2*CELL){
      return sprite('ember-actions',pose-6,x,y,CELL,flip);
    }
    // Nimbo uses its distance-tracked walk sheet and this sheet for rest/actions.
    if(id==='nimbo' && pose===null)return sprite(id,0,x,y,CELL,flip);
    // Full painted cels. Preserve the legacy sheet as a loading fallback.
    if (id==='hero' && assets['hero-ember']?.naturalWidth===50*CELL && (pose===null || pose===0 || pose===1)) {
      const frame=pose===null ? footPhase : 48+pose;
      sprite('hero-ember',frame,x,y,CELL,flip);
      const angle=frame<48 ? frame*Math.PI/24 : Math.PI/2;
      const lampX=x+(flip?-1:1)*(17+2*Math.cos(angle)), lampY=y-22;
      ctx.save();
      if (ctx.createRadialGradient) {
        const glow=ctx.createRadialGradient(lampX,lampY,0,lampX,lampY,20);
        glow.addColorStop(0,'#ffc14d55');
        glow.addColorStop(1,'#ff961500');
        rect(glow,lampX-20,lampY-20,40,40);
      }
      ctx.restore();
      return;
    }
    if (pose === null && motion.walking) {
      const sheet=id+'-walk';
      if(assets[sheet]?.naturalWidth===16*CELL){
        const offset={hero:0,rumbar:4,tizara:9,velaria:13,luma:6,nimbo:0}[id];
        return sprite(sheet,(Math.floor(motion.cycle*16)+offset)%16,x,y,CELL,flip);
      }
      if(id==='luma')return sprite(id,2+Math.floor(motion.cycle*4),x,y,CELL,flip);
      const walk = walkPose(id, motion.cycle);
      sprite(sheetId, walk.frame, x, y, CELL, flip, walk.bands);
    } else {
      sprite(sheetId, pose ?? 0, x, y, CELL, flip);
    }
  }

  function shadow(x, y, width) {
    rect('#101324', x - width / 2 + 5, y - 2, width - 10, 5);
    rect('#101324', x - width / 2, y, width, 2);
  }

  function sparks(x, y, clock, palette, reach = 1) {
    for (let i = 0; i < 8; i++) {
      const k = (i / 8 + clock) % 1;
      const dx = (i % 2 ? 1 : -1) * (5 + (i * 9) % 21) * k * reach;
      const dy = -(4 + (i * 13) % 27) * k * reach;
      rect(palette[i % 3], x + dx, y + dy, i % 3 ? 2 : 3, 2);
    }
  }

  function backdrop(room, offset) {
    if (assets[room]) {
      // Enlarge the plate around its baseline, leaving enough bleed for parallax.
      ctx.drawImage(assets[room], -offset, -28, 442, 542);
    } else {
      rect('#101526', 0, 0, WIDTH, HEIGHT);
      rect('#172d3a', 0, GROUND - 5, WIDTH, 19);
      rect('#101d24', 0, GROUND + 14, WIDTH, HEIGHT - GROUND - 14);
    }
  }

  function ambience(room, offset, clock, scene) {
    const ruins = room === 'ruins';
    const ice = room === 'icecave';
    const region = REGIONS[room];
    for (let i = 0; i < 18; i++) {
      const angle = clock * (0.55 + i % 4 * 0.12) + i * 2.4;
      const x = 22 + (i * 71) % 391 - offset * (0.4 + i % 3 * 0.25) + Math.cos(angle) * 10;
      const y = 107 + (i * 43) % 269 + Math.sin(angle) * 6;
      const palette = region?.color ?? (ruins || ice || i % 3 === 0 ? CYAN : AMBER);
      rect(palette[i % 3], x, y, i % 4 === 0 ? 3 : 2, 2);
    }
    // Drift leaves at two depths and ripple the pool below the path.
    for (let i = 0; i < 6; i++) {
      const k = (clock * .075 + i * .17) % 1;
      const x = 35 + i * 71 + Math.sin(16 * k) * 17 - offset;
      const y = 60 + k * 285;
      if (scene.leaves) {
        rect(region?.color[0] ?? '#bb6038', x, y, 4, 2);
        rect(region?.color[1] ?? '#f4b557', x + 3, y - 1, 2, 2);
      }
      if(!scene.water) continue;
      const wave = Math.sin(clock * 2 + i);
      rect('#96cfc96e', 172 - offset + i * 13 + wave * 6, 382 + i * 7, 6 + wave * 4, 1);
      rect('#79bad217', 45 - offset + i * 48 + wave * 14, 182 + i * 6, 64, 3);
    }
    // Pixel highlights move down the distant waterfall, not across the actors.
    if (ruins && assets.ruins) {
      for (let i = 0; i < 9; i++) {
        rect(CYAN[i % 2], 283 - offset + (i * 7) % 32, 102 + (clock * 32 + i * 19) % 120, 1, 3);
      }
    }
  }

  function doorway(x, opening, clock) {
    // The bolted door and its stone frame are painted into the trail plate.
    // Only the passage inside that frame changes when the roots give way.
    // Reveal the waterfall behind the stone arch in stepped pixel strips.
    for (let y = 0; y < 72; y += 3) {
      const radius = Math.round(Math.min(27, Math.sqrt(y * 54 + 18)) * opening);
      if (radius < 1) continue;
      const top = 195 + y;
      rect('#ffbc53', x - radius - 1, top, radius * 2 + 2, 3);
      if (assets.ruins) ctx.drawImage(assets.ruins, 251 - radius, 75 + y, radius * 2, 3,
        x - radius, top, radius * 2, 3);
    }
    if (opening < 0.25) return;
    for (let i = 0; i < 7; i++) {
      const step = (clock * 0.7 + i / 7) % 1;
      const dx = Math.sin(step * 5) * 24;
      rect(AMBER[i % 3], x + dx, 273 + step * 52, 6 + step * 4, 2);
    }
    sparks(x, 284, clock * 0.4, AMBER, 1.4);
  }

  function brazier(x, lit, wiggle) {
    // A small pixel-art stone basin marks the walkable obstruction.
    shadow(x, GROUND, 40);
    rect('#241e29', x - 13, 351, 26, 4);
    rect('#72616b', x - 9, 348, 18, 3);
    rect('#493c50', x - 6, 335, 12, 14);
    rect('#7f6872', x - 6, 340, 4, 7);
    rect('#211a28', x - 16, 326, 32, 7);
    rect('#534050', x - 12, 333, 24, 4);
    rect(lit ? '#af5934' : '#746275', x - 15, 326, 30, 2);
    rect('#8f4a32', x + 4, 329, 3, 2);
    if (lit) sprite('fire', 0, x, 337 + wiggle, 46);
  }

  function dangerZone(x) {
    // Segmented floor marks stay distinct from the amber ally effects.
    for (let i = -2; i <= 2; i++) {
      rect(DANGER[0], x + i * 20 - 9, GROUND + 2, 18, 6);
      rect(DANGER[1], x + i * 20 - 7, GROUND + 8, 14, 2);
    }
    rect(DANGER[2], x - 1, GROUND - 108, 3, 9);
    rect(DANGER[2], x - 1, GROUND - 96, 3, 3);
  }

  function draw(state, reducedMotion = false, movingAxis = 0) {
    const { room, x, party, time, phase, fx, flower, door, lit, rescued, secret } = state;
    const progress = clamp(state.progress, 0, 1);
    const trail = room === 'trail';
    const region = REGIONS[room];
    const clock = reducedMotion ? 0 : time;
    const caster = casterFor(state.cast);
    // Resolve the skill even when a quick strike or guard replaces the actor pose.
    // Game time, not wall time, keeps this layer frozen during pause.
    if (caster && phase === 'battle') {
      afterglow = { room, cast:state.cast, start:time - progress * .9 };
    } else if (phase !== 'battle' || afterglow?.room !== room || time < afterglow.start || time >= afterglow.start + .9) {
      afterglow = null;
    }
    const canWalk = phase === 'explore' && !caster && !(trail && LATIDO.includes(fx));
    const camera = clamp((x - 20) * 2.15, 0, 145);
    const pan = Math.round(camera * 0.2);
    const point = p => Math.round(80 + 4 * p - camera);
    // Approach the last interaction without walking through its occupant.
    const player = x<=65 ? point(x) : Math.round(243+(x-65)*1.52);
    const motion = sampleMotion(state, player, movingAxis, canWalk, reducedMotion);
    const { facing, walking } = motion;
    trackFootfall(room,x,time,player+pan,canWalk && !reducedMotion);
    // Separate grounded companions when Nival joins an already crowded formation.
    const feet=party.filter(id=>id!=='velaria');
    const companion = id => (party.includes('frost')||party.includes('bito')||actorScale>1) && feet.includes(id)
      ? player-Math.min(61*actorScale,(player-33)/feet.length)*(feet.length-feet.indexOf(id))
      : id === 'velaria' && phase === 'complete'
      ? clamp(player + 56, 0, 379)
      : party.includes('luma')&&party.includes('rumbar')&&party.includes('tizara')
        ? player-Math.min((player-19)/3,49)*({tizara:1,rumbar:2,luma:3}[id])
      : id==='luma' ? motion.follow(party.includes('rumbar')?'tizara':'rumbar')
      : id==='tizara' && !party.includes('rumbar') && !party.includes('luma') ? motion.follow('velaria') : motion.follow(id);
    const practice = room==='icecave' && state.iceBonded && fx==='ice';
    const idle = Math.floor(clock * 2) % 2;
    const beat = Math.sin(progress * Math.PI);
    const bob = Math.round(Math.sin(clock * 4) * 3);
    const portal = 324 - pan;
    const scene=scenery(state,pan);
    const {bloom,basin,warning}=scene;
    const threat=scene.threat+(actorScale>1?26:0);
    const strike=attackBeat(state,reducedMotion);
    const hero = player + (fx === 'bito-repair' ? -18 : reducedMotion ? 0 : Math.round(beat * (
      fx === 'dodge' ? -facing * 19 : fx === 'attack' ? facing * 15 : fx === 'hurt' ? -facing * 7 : 0)));

    backdrop(room, pan);
    // Let the next bank emerge behind the actors before a crossing.
    const bridge=crossings[room];
    if(bridge && (x<22 || x>76)){
      ctx.save();
      ctx.globalAlpha=.48*(x<22?(22-x)/22:(x-76)/24);
      backdrop(x<22?bridge.left:bridge.right,pan);
      ctx.restore();
    }
    ambience(room, pan, clock,scene);
    // One source for the warning, footprint and attack. Never resize an enemy to signal danger.
    function foe(id){
      if(!scene.rival)return;
      const x=threat-strike.shift;
      const wing=[8,9,10,11,10,9][Math.floor(clock*14)%6];
      const lift=id==='moth'?16+bob-Math.round(14*strike.force):id==='bell'?6+bob:0;
      const hit=fx==='attack'&&progress<.36;
      const cel=id==='wolf'?(strike.force>.2?2:warning?strike.intent==='Aullido'?3:1:hit?3:0)
        :id==='moth'?(warning&&strike.force<.1?8:wing)
        :strike.force>.15?6:warning?5:hit?7:4;
      if(warning)dangerZone(threat);
      shadow(x,GROUND,54);
      if(assets.rivals?.naturalWidth===12*CELL)sprite('rivals',cel,x,GROUND-lift);
      else sprite(id,id==='wolf'?(warning?6:hit?7:idle):0,x,GROUND-lift);
    }
    if(scene.rival && strike.ranged && !strike.hit && strike.travel>0){
      // Projectiles travel only in the last part of the announced turn.
      const front=between(threat,player,strike.travel);
      for(let i=-3;i<=3;i++)rect(DANGER[Math.abs(i)%3],front+Math.abs(i)*2,GROUND-28+i*5,3,3);
    }
    if (trail) {
      if (door || fx === 'open') doorway(portal, fx === 'open' && !reducedMotion ? Math.max(0.06, progress) : 1, clock);
      sprite('flower', 0, bloom, GROUND - 1);
      if (secret && (fx!=='shield'||progress>=.44||reducedMotion)){
        // Open the petals only after the visitor reaches the flower.
        for(let i=0;i<6;i++){
          const a=i*Math.PI/3;
          rect(CYAN[1],bloom+8*Math.cos(a)-2,323+7*Math.sin(a),5,4);
        }
        rect(AMBER[2],bloom-2,323,5,5);
      }
      if (!flower || (rescued && !secret && party.includes('velaria'))) sparks(bloom, 326, clock / 4, secret ? CYAN : AMBER, 0.8);
    } else if(crossings[room]) {
      const {beast,flag}=crossings[room];
      const calm=state[flag];
      const bx=beast==='warden'?threat-strike.shift:scene.crossing;
      const visible=beast==='warden'?scene.rival:beast!=='luma'||!calm;
      if(warning)dangerZone(bx);
      const lift=beast==='mora'?34:0;
      if(visible){
        shadow(bx,GROUND,40);
        const {pose,phase:step}=encounterPose(beast,clock,calm,warning,fx==='hurt',reducedMotion);
        habitat(rect,beast,bx,GROUND-lift,beast==='warden'?(strike.hit?7:0):step,calm,reducedMotion||warning||fx==='hurt');
        // The crab snaps only on an actual strike. The owl stays on its perch.
        const frame=beast==='warden'?(strike.force>.35?3:warning?6:fx==='attack'?7:0):pose;
        sprite(beast,frame,bx,GROUND-lift,CELL,beast!=='warden');
      }
      if(visible&&!calm&&beast!=='warden') sparks(bx,GROUND-26-lift,clock*.45,calm?CYAN:warning?DANGER:AMBER);
    } else if (region) {
      const strikingMarker = !caster && phase === 'explore' && ['wave', 'fire'].includes(fx);
      const awake = state.challenge && (!strikingMarker || reducedMotion || progress >= .7);
      if(room==='grove'){
        // The mushroom remains for the later echo quest, roots clear once.
        shadow(basin,GROUND,42);
        sprite('mushroom',0,basin,GROUND);
        if(!awake)for(let i=0;i<9;i++)rect('#734944',basin-20+i*5,GROUND-6-Math.sin(i)*4,6,5);
        if(state.shrineDone&&!state.sideDone)sparks(basin,312,clock*.45,CYAN);
        if(scene.workshopGate){
          const entry=point(78);
          // A copper cable pulses between the freed mushroom path and the side door.
          rect('#5b443e',basin+8,GROUND-8,Math.max(0,entry-basin-18),3);
          rect('#bf8055',basin+8,GROUND-8,Math.max(0,entry-basin-18),1);
          rect('#282238',entry-14,GROUND-44,28,43);
          rect('#57404d',entry-11,GROUND-42,22,40);
          rect('#b47751',entry-9,GROUND-38,2,33);
          rect('#b47751',entry+7,GROUND-38,2,33);
          rect('#172334',entry-7,GROUND-35,14,29);
          rect('#65e3d4',entry-2,GROUND-24,4,5);
          for(let i=0;i<3;i++)rect(i===1?'#ecf7ff':'#80dfee',basin+12+((clock*30+i*17)%Math.max(1,entry-basin-24)),GROUND-12,3,2);
        }
      }else if(!awake){
        // The disposable seal is distinct from the permanent altar at the exit.
        for(let i=-4;i<=4;i++){
          const d=(4-Math.abs(i))*4;
          rect('#284262',basin-d-2,GROUND-23+i*5,d*2+4,5);
          rect(CYAN[1],basin-d,GROUND-23+i*5,3,4);
          rect(CYAN[1],basin+d,GROUND-23+i*5,3,4);
        }
      }
      if(scene.rival)foe(region.enemy);
      else if(state.defeated){
        const passage=scene.rescue;
        if(scene.brizna)sprite('friend',idle,passage,GROUND);
        if(scene.altar)sprite('altar',0,passage,GROUND);
        if(scene.brizna||scene.altar&&!state.shrineDone)sparks(passage,GROUND-14,clock*.3,CYAN);
      }
    } else if(room==='workshop') {
      const bench = point(70);
      const repaired = state.bitoRepaired;
      const repairing = fx === 'bito-repair';
      // The coil is a separate world object; the droid sprite remains transparent and movable.
      shadow(bench,GROUND,34);
      rect('#201a2c',bench-19,GROUND-6,38,5);
      rect('#67506a',bench-16,GROUND-11,32,5);
      rect('#3b2d48',bench-12,GROUND-27,24,17);
      rect('#a46557',bench-10,GROUND-27,20,3);
      rect('#5a8191',bench-6,GROUND-24,12,12);
      const charge = repairing ? progress : 0;
      if (repaired || repairing) {
        for(let i=0;i<5;i++){
          const t=(clock*.45+i/5)%1;
          rect(i%2?'#69dec9':'#f4c66e',bench-30+t*58,GROUND-38-Math.sin(t*Math.PI)*19,3,3);
        }
      }
      if (repairing) {
        const luna = bench-34;
        sprite('velaria', progress < .55 ? 6 : 7, luna, GROUND-65, 55, false);
        // One travelling wave visibly connects Velaria's reserve slot to the bobbin.
        for(let i=0;i<5;i++){
          const t=Math.max(0,Math.min(1,progress*1.45-i*.075));
          rect(i%2?'#80dfee':'#ecf7ff',luna+(bench-luna)*t,GROUND-82+t*58-Math.sin(t*Math.PI)*10+i%2*4,3,3);
        }
      }
      if (!repaired || repairing || fx==='bito-greet' && !party.includes('bito')) {
        const pose = repairing ? progress < .22 ? 0 : progress < .48 ? 1 : progress < .78 ? 7 : 3 : repaired ? 3 : 0;
        sprite('bito',pose,bench,GROUND,CELL,false);
      }
      // A warm work lamp is lit by the repaired core and persists on re-entry.
      const lamp='#d5a265';
      rect('#31263a',72,265,28,25);
      rect(lamp,80,271,12,13);
      rect(repaired||repairing?'#f7c66e':'#5c4b60',83,274,6,8);
      if(repaired||repairing)sparks(86,283,clock*.4,AMBER,.55);
    } else if(room==='icecave') {
      // Anchor the nest to world coordinates. Nival approaches only after consent.
      const warm = state.iceOffered && !state.iceBonded;
      const approach = fx==='ice-warm' && !reducedMotion ? progress : 1;
      const dragon = point(67) - (warm ? Math.round(10*approach) : 0);
      const training = practice && state.iceGuardLearned;
      if (!state.iceBonded || practice) {
        const pose = training ? state.iceBreathLearned ? 6 : 7 : state.iceBonded ? 3 :
          warm ? approach<.85 ? 2 : 3 : state.iceWaited ? 2 : clock%3<2.2 ? 0 : 1;
        shadow(dragon,GROUND,48);
        sprite('frost-dragon',pose,dragon,GROUND,CELL,!training && dragon>player);
        if (warm || practice) sparks(dragon-29,GROUND-24,clock*.32,AMBER,.65);
        if (training) {
          const t=reducedMotion ? .55 : progress;
          for(let i=0;i<13;i++){
            const a=Math.PI*i/12;
            if(state.iceBreathLearned) rect(CYAN[i%3],dragon+28+43*t-i*2,GROUND-38+i%3*3,6,2);
            else rect(CYAN[i%3],dragon+40*Math.cos(a),GROUND-68*Math.sin(a)*Math.sin(t*Math.PI),4,4);
          }
        }
      }
      if(state.iceBonded && !state.iceBreathLearned){
        for(let i=0;i<5;i++)rect(i%2?'#4f95b4':'#a7eaf0',point(85)-7+i*3,GROUND-44+i*5,4,8);
      }
    } else {
      if(room==='ruins' && state.door && !state.iceBonded){
        const seam=136-pan;
        for(let i=0;i<6;i++){
          const y=286+i*8,w=9+(i%3)*3;
          rect('#18263a',seam-w,y,w*2,7);
          rect('#4c91a8',seam-w+4,y+3,w*2-8,2);
        }
        for(let i=0;i<5;i++)rect(i%2?'#7bcbdc':'#d9f8ee',seam-13+i*7,308+(i%3)*4,3,3);
      }
      const strikingBasin = fx === 'fire' && phase === 'explore';
      brazier(basin, lit && (!strikingBasin || reducedMotion || progress > 0.7), bob);
      if(scene.rival)foe('wolf');
      else if(scene.captive){
        const friend=scene.rescue;
        // Only Velaria is trapped here. Brizna belongs to the grove.
        shadow(friend, GROUND, 34);
        sprite('velaria', idle, friend, GROUND - 17, 68, true);
        for(let i=0;i<15;i++){
          const dx=10+Math.sin(i*.66)*6;
          for(const side of [-1,1]){
            rect('#3b254c',friend+side*dx-2,GROUND-4-i*2,6,4);
            rect('#9882af',friend+side*dx,GROUND-4-i*2,2,2);
          }
        }
        sparks(friend, GROUND - 14, clock * 0.4, CYAN);
      }
    }

    for (const id of party) {
      if (id==='frost' && practice || id==='bito' && room==='workshop' && fx==='bito-repair') continue;
      if (id === 'velaria' && room === 'workshop' && fx === 'bito-repair') continue;
      const cx = companion(id);
      const floats = id === 'velaria';
      const strip=id==='frost'?'frost-walk':id+'-stride';
      const grounded=(id==='rumbar'||id==='tizara')&&assets[strip]?.naturalWidth===640;
      const nimboGrounded=id==='nimbo'&&assets['nimbo-walk']?.naturalWidth===16*CELL;
      const frostGrounded=id==='frost'&&assets['frost-walk']?.naturalWidth===16*CELL;
      const bitoGrounded=id==='bito'&&assets['bito-walk']?.naturalWidth===16*CELL;
      let foot=0;
      if(grounded||nimboGrounded||frostGrounded||bitoGrounded){
        const last=strides.get(id),here=cx+pan;
        if(last && last.room===room && time>=last.time && Math.abs(here-last.here)<16){
          foot=last.foot;
          if(walking)foot=(foot+Math.abs(here-last.here)/(id==='tizara'?64:id==='bito'?32*actorScale:id==='nimbo'?24*actorScale:48))%1;
        }
        strides.set(id,{room,time,here,foot});
      }
      const listens = caster ? id === caster && !reducedMotion && progress < .2
        : id === 'rumbar' && (fx === 'listen' || fx === 'charge')
          || floats && phase === 'complete' && fx === 'inspect'
          || id === 'nimbo' && fx === 'nimbo-look';
      const reacts = caster ? id === caster
        : id === 'rumbar' && ['wave', 'open'].includes(fx)
          || id === 'tizara' && fx === 'fire' && phase !== 'complete'
          || floats && (fx === 'shield' || phase === 'complete' && fx === 'fire') || fx === 'win'
          || id === 'nimbo' && ['guard', 'nimbo-greet'].includes(fx);
      const lift = floats && phase === 'complete' && fx === 'win' && !reducedMotion ? Math.round(beat * 10) : 0;
      const visiting=floats && trail && fx==='shield' && secret && !caster && !reducedMotion && assets['trio-actions']?.naturalWidth===960;
      const flight=visiting?pollination(cx,bloom,progress):null;
      shadow(flight?.x??cx, GROUND, floats ? 24 : 43);
      if(walking&&!reacts&&!listens){
        const offset={rumbar:4,tizara:9,velaria:13,luma:6,nimbo:0}[id];
        trailEffect(rect,id,cx,GROUND-(floats?57+bob:0),(grounded||nimboGrounded||frostGrounded||bitoGrounded)?foot:motion.cycle+offset/16,facing,room==='ford');
      }
      // Preserve original sheets if the optional action atlas is unavailable.
      if(!reducedMotion && assets['trio-actions']?.naturalWidth===960 && ['rumbar','tizara','velaria'].includes(id)){
        const visit=visiting;
        const v=flight;
        const action=trioPose(id,caster||phase==='complete'?'':fx,progress,clock,id===caster,walking);
        if(action && !(floats && phase==='complete')){
          const facingLeft=visit||listens||reacts?false:facing<0;
          sprite('trio-actions',action.cel,v?.x??cx,GROUND-(v?.lift??(floats?57:0))+(action.dy??0),CELL,facingLeft);
          if(id==='rumbar'&&fx==='wave'&&!caster)impact(rect,cx+15,GROUND,progress*1.9,AMBER);
          if(visit)impact(rect,bloom,326,(progress-.44)*2,CYAN);
          continue;
        }
      }
      if(grounded && walking && !reacts && !listens){
        sprite(strip,Math.floor(foot*8),cx,GROUND,CELL,facing<0);
        continue;
      }
      if(nimboGrounded && walking && !reacts && !listens){
        sprite('nimbo-walk',Math.floor(foot*16),cx,GROUND,CELL,facing<0);
        continue;
      }
      if(frostGrounded && walking && !reacts && !listens){
        sprite('frost-walk',Math.floor(foot*16),cx,GROUND,CELL,facing<0);
        continue;
      }
      if(bitoGrounded && walking && !reacts && !listens){
        sprite('bito-walk',Math.floor(foot*16),cx,GROUND,CELL,facing<0);
        continue;
      }
      // A hovering insect must keep beating its wings even at rest.
      if(floats&&!walking&&!reacts&&!listens&&!reducedMotion&&assets['velaria-walk']?.naturalWidth===16*CELL){
        sprite('velaria-walk',Math.floor(clock*32)%16,cx,GROUND-57-bob,CELL,phase==='complete'||facing<0);
        continue;
      }
      // A closed shield hides the lens. Open it in stages to scan or greet.
      const sequences={'guard':[0,5,3,3,3,5,0], 'nimbo-look':[0,1,2,6,4,1,0], 'nimbo-greet':[0,1,7,7,7,1,0]};
      const gesture=sequences[fx];
      const nimboPose=id!=='nimbo'?null:gesture
        ? gesture[reducedMotion?3:Math.min(6,Math.floor(progress*7))]
        : clock%5>4.35?1:0;
      const bitoPose = id === 'bito' && fx === 'bito-repair' ? (progress < .22 ? 0 : progress < .48 ? 1 : progress < .78 ? 7 : 3)
        : id === 'bito' && fx === 'bito-greet' ? 3
        : id === 'bito' && caster === 'bito' ? Number(state.cast.at(-1)) === 0 ? 3 : Number(state.cast.at(-1)) === 1 ? 6 : 7
        : id === 'bito' && fx === 'guard' ? 6 : null;
      const frostPose=id==='frost'?(caster&&caster==='frost'?[6,7,6][Number(state.cast.at(-1))]:reacts?7:clock%4>3.82?5:4):null;
      actor(id, bitoPose ?? frostPose ?? nimboPose ?? (id==='bito' ? 2 : listens ? 6 : reacts ? 7 : walking ? null : idle),
        cx, GROUND - (floats ? 57 + bob + lift : 0), floats && phase === 'complete' ? true : facing < 0, motion);
    }
    const examining = fx==='ice-warm' || ['inspect', 'guard', 'shield','bito-repair'].includes(fx) || phase === 'choice';
    const reacting = ['attack', 'dodge', 'hurt', 'win', 'open'].includes(fx) || phase === 'complete';
    shadow(hero, GROUND, 45);
    actor('hero', examining ? 6 : reacting ? 7 : walking ? null : idle,
      hero, GROUND, phase !== 'complete' && facing < 0, motion);

    if(scene.rival && strike.hit && !reducedMotion)impact(rect,hero+13,GROUND-15,1-strike.force,DANGER);
    if (caster || afterglow) {
      const cast = caster ? state.cast : afterglow.cast;
      const stage = caster ? progress : (time - afterglow.start) / .9;
      drawCast(rect, cast, companion(casterFor(cast)), hero, threat, GROUND, stage, reducedMotion);
    }
    if (caster) return;
    if (fx === 'bito-repair' && room === 'workshop') {
      const bench=point(70), luna=bench-34;
      if(!reducedMotion)impact(rect,bench,GROUND-31,progress, ['#5366a9','#80dfee','#ecf7ff']);
      // Brasa's position shifts toward the bobbin above while the pulse resolves.
    } else if (fx === 'listen' || fx === 'charge') {
      sparks(companion('rumbar'), GROUND - (fx === 'listen' ? 16 : 32), clock, AMBER);
      if (fx === 'charge') sprite('pulse', 0, companion('rumbar'), GROUND + 5, 44);
    } else if (fx === 'wave') {
      const origin = companion('rumbar');
      const target = trail ? portal : region && phase === 'explore' ? basin : threat;
      const travel = reducedMotion ? 1 : region&&phase==='explore'?Math.min(1,progress/.7):progress;
      sprite('pulse', 0, between(origin, target, travel), GROUND + 5, 62);
      if (!reducedMotion && travel > 0.2) sprite('pulse', 0, between(origin, target, travel - 0.18), GROUND + 3, 39);
    } else if (fx === 'fire') {
      if((room==='ruins'||room==='shrine')&&phase==='explore' && !reducedMotion && assets['trio-actions']?.naturalWidth===960){
        // Breath travels from the muzzle to the bowl, above the hero.
        const t=(progress-.4)/.30;
        if(t>=0 && t<=1)for(let i=0;i<6;i++){
          const u=t-i*.035;
          if(u<0)continue;
          const x=between(companion('tizara')+33,basin,u);
          const y=between(GROUND-19,321,u)-Math.sin(Math.PI*u)*90;
          if(i===0)sprite('fire',0,x,y+13,34);
          else rect(AMBER[i%3],x-2,y+i%2,7-i,5-i*.5);
        }
        impact(rect,basin,324,(progress-.7)/.3,AMBER);
        return;
      }
      const offering = phase === 'complete';
      const source = offering ? hero + 18 : companion('tizara');
      const target = offering ? companion('velaria') : phase === 'battle' ? threat : basin;
      const flame = between(source, target, reducedMotion ? 1 : progress);
      sprite('fire', 0, flame, GROUND - (offering ? 24 : 6), offering ? 40 : 62);
      sparks(flame, offering ? 303 : 320, clock, AMBER);
    } else if (fx === 'shield' || fx === 'guard') {
      if(trail && secret && fx==='shield' && party.includes('velaria') && !reducedMotion && assets['trio-actions']?.naturalWidth===960)return;
      const x = party.includes('nimbo') && fx === 'guard' ? companion('nimbo') : trail ? bloom : region && phase === 'explore' ? basin : hero + 28;
      if(!party.includes('nimbo'))sprite('shield', 0, x, GROUND + 2, fx === 'shield' ? 65 : 49);
      sparks(x, party.includes('nimbo') && fx === 'guard' ? GROUND - 36 : 326, clock, CYAN);
    } else if (fx==='ice' && room==='ruins') {
      const seam=136-pan;
      for(let i=0;i<8;i++){
        const y=302+(i%4)*8, x=seam+(i-4)*6;
        rect(i%2?CYAN[1]:CYAN[2],x,y-Math.round(progress*7),3,3);
      }
    } else if (fx === 'attack' || fx === 'hurt' || fx === 'dodge' || fx === 'win') {
      sparks(fx === 'attack' ? threat - 14 : hero, GROUND - 23, clock, fx === 'hurt' ? DANGER : fx === 'dodge' ? CYAN : AMBER, 1.6);
    }
  }

  return draw;
}
