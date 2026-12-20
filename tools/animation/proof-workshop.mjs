// Capture a reproducible visual proof by running the production adventure and renderer.
import {createRequire} from 'node:module';
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import fsSync from 'node:fs';
import {createAdventure, SAVE_KEY} from '../../web/adventure.mjs';
import {createWorld} from '../../web/world.mjs';
const {createCanvas, Image} = createRequire(import.meta.url)('@napi-rs/canvas');

// Resolve the browser-style image URLs used by the real renderer from project assets.
class LocalImage extends Image {
  set src(value) {
    const file = new URL(String(value));
    super.src = fsSync.existsSync(file) ? fsSync.readFileSync(file) : Buffer.from([]);
  }
}
globalThis.Image = LocalImage;

const output = new URL('../../docs/evidence/workshop/', import.meta.url);
const initial = {
  version: 1, room: 'grove', x: 72, hp: 5, party: ['rumbar', 'tizara'],
  flower: false, door: true, lit: true, won: true, rescued: true, secret: false,
  choice: 'untie', complete: false,
  expansion: {
    groveChallenge: true, groveDefeated: true, groveDone: true,
    shrineChallenge: false, shrineDefeated: false, shrineDone: false, sideDone: false,
    iceTrailFound: false, iceWaited: false, iceOffered: false, iceBonded: false,
    iceGuardLearned: false, iceBreathLearned: false,
    workshopFound: false, bitoRepaired: false,
  },
  equipped: {rumbar: 0, tizara: 0, velaria: 0},
};
const memory = new Map([[SAVE_KEY, JSON.stringify(initial)]]);
const game = createAdventure({getItem: key => memory.get(key) ?? null,
  setItem: (key, value) => memory.set(key, value), removeItem: key => memory.delete(key)},{turns:true,speed:20});
game.act('load');
const canvas = createCanvas(410, 502);
const draw = await createWorld(canvas,undefined,1.16);
await fs.mkdir(output, {recursive: true});
const frames = [];

async function capture(name, count = 1) {
  for (let i = 0; i < count; i++) {
    game.tick(.1);
    draw(game.state, false, 0);
    const file = new URL(`${name}-${String(frames.length + 1).padStart(2, '0')}.png`, output);
    await fs.writeFile(fileURLToPath(file), canvas.toBuffer('image/png'));
    frames.push(fileURLToPath(file));
  }
}
function walkTo(target) {
  for (let i = 0; i < 1000 && Math.abs(game.state.x - target) > .05; i++) {
    game.tick(.01, Math.sign(target - game.state.x));
  }
}

walkTo(78);
await capture('01-copper-door', 2);
game.act('inspect');
walkTo(50);
await capture('02-dormant-droid', 3);
game.act('inspect');
game.act('repair');
for (let i = 0; i < 20; i++) await capture('03-lunar-repair', 1);
await capture('04-companion-greeting', 4);
// Capture immediately after recruiting, before reaching the edge.
for (let i = 0; i < 32; i++) {
  game.tick(.0625, 1);
  draw(game.state, false, 1);
  const file = new URL(`05-following-${String(i + 1).padStart(2, '0')}.png`, output);
  await fs.writeFile(fileURLToPath(file), canvas.toBuffer('image/png'));
  frames.push(fileURLToPath(file));
}

console.log(JSON.stringify({
  frames: frames.length, room: game.state.room, repaired: game.state.bitoRepaired,
  party: game.state.party, reserveVelariaUsed: !game.state.party.includes('velaria'),
  quest: game.state.quests.find(quest => quest.title === 'Un latido de cobre'),
  dimensions: [canvas.width, canvas.height], first: frames[0], last: frames.at(-1),
}));
