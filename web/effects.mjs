const STONE = ['#7f5268', '#ffbb65', '#ffe9ac'];
const EMBER = ['#ae4353', '#ff8a54', '#fff1ad'];
const MINT = ['#327d92', '#67e0b6', '#d6ffce'];
const MOON = ['#5366a9', '#80dfee', '#ecf7ff'];
const LILAC = ['#7e509e', '#c2a3fe', '#fff0ff'];
const FROST = ['#315e91', '#63c9e4', '#e4fbff'];
const COPPER = ['#35436e', '#b8784f', '#87e8d3'];
const mix = (a, b, t) => a + (b - a) * t;
const CASTS = {
  luma:[MINT,MOON,LILAC],
  rumbar: [STONE, LILAC, MINT],
  tizara: [EMBER, MINT, EMBER],
  velaria: [MOON, LILAC, MOON],
  frost: [FROST, [FROST[0], '#7ce7ed', '#ecffff'], ['#4775bd', '#9ceaff', '#ffffff']],
  bito: [COPPER, COPPER, ['#315f72', '#74dfcf', '#f6d17a']],
};

export function casterFor(cast) {
  const [id, slot, extra] = (cast ?? '').split(':');
  return extra === undefined && /^[012]$/.test(slot) && Object.hasOwn(CASTS, id) ? id : null;
}

export function drawCast(rect, cast, source, hero, enemy, ground, progress, reduced) {
  const id = casterFor(cast);
  if (!id) return;
  const slot = Number(cast.at(-1));
  const palette = CASTS[id][slot];
  const [dark, mid, light] = palette;
  const p = reduced ? 0.76 : progress;
  const charge = 0.20, contact = 0.58, release = 0.83;
  const casterY = ground - (id === 'velaria' ? 74 : 30);
  const defensive = (id === 'velaria' || id === 'luma' || id === 'frost') && (id === 'frost' ? slot === 1 : slot !== 1) || id === 'bito' && slot > 0;
  const target = defensive ? hero + 5 : enemy;
  const targetY = ground - (defensive ? 32 : 30);
  const dir = Math.sign(target - source) || 1;

  const diamond = (x, y, size, color) => {
    for (let row = -size; row <= size; row += 2) {
      const width = Math.max(2, (size - Math.abs(row)) * 2);
      rect(color, x - width / 2, y + row, width, 2);
    }
  };
  const glint = (x, y, radius, color = light) => {
    rect(color, x - radius, y - 1, radius * 2 + 1, 3);
    rect(color, x - 1, y - radius, 3, radius * 2 + 1);
  };
  const arc = (x, y, rx, ry, color, start = 0, steps = 20) => {
    for (let i = start; i < start + steps; i++) {
      const angle = i * Math.PI / 10;
      rect(color, x + Math.cos(angle) * rx - 2, y + Math.sin(angle) * ry - 1, 5, 3);
    }
  };
  const particles = (x, y, size, count, spread, seed) => {
    for (let i = 0; i < count; i++) {
      const angle = i * 2.4 + seed;
      const distance = (8 + i % 5 * 4) * spread;
      rect(palette[i % 3], x + Math.cos(angle) * distance, y + Math.sin(angle) * distance * 0.8, size, size);
    }
  };
  const shield = (x, y, rx, color) => {
    arc(x, y, rx, rx * 1.17, color, 10, 11);
    arc(x, y + 4, rx, rx * 1.05, color, 0, 11);
  };

  // A local halo keeps the silhouette readable without flashing the whole display.
  const halo = (x, y, radius) => {
    for (let r = radius; r > 4; r -= 7) {
      for (let dy = -r; dy < r; dy += 4) {
        const w = Math.round(Math.sqrt(r*r - dy*dy));
        rect(mid + '24', x - w, y + dy, w*2, 4);
      }
    }
  };
  if (p < charge) {
    halo(source, casterY, 12 + Math.round(p * 100));
    const radius = 21 - 9 * p / charge + slot * 2;
    arc(source, casterY, radius, radius * 0.52, mid, slot * 3, 12);
    if (id === 'rumbar') rect(dark, source - radius, ground + 1, radius * 2, 3);
    if (id === 'velaria') glint(source, casterY - 10, slot + 3, mid);
    diamond(source, casterY, 2 + slot, light);
    return;
  }
  if (p < contact) {
    const t = (p - charge) / (contact - charge);
    const front = mix(source, target, t);
    halo(front, mix(casterY, targetY, t) - (id === 'tizara' ? Math.sin(t*Math.PI)*(12+slot*13) : 0), 19);
    if (id === 'rumbar' && slot !== 1) {
      for (let i = 0; i < 3; i++) {
        arc(mix(source, front, 1 - i * 0.19), ground - i * 2, 17 - i * 3, 5, palette[2 - i]);
      }
    } else if (id === 'rumbar') {
      for (let i = 0; i < 8; i++) {
        const band = (i + 1) / 8;
        rect(palette[i % 3], mix(source, front, band), ground - 19 - Math.sin(i * 2 + t * 9) * 8, 8, 4);
      }
      glint(front, ground - 19, 7);
    } else if (id === 'tizara') {
      const y = mix(casterY, targetY, t) - Math.sin(t * Math.PI) * (12 + slot * 13);
      for (let i = 0; i < 5; i++) {
        diamond(front - dir * i * 6, y + i * (t - .5) * 4, 3 + slot - i % 3, palette[2 - i % 3]);
      }
      particles(front, y, 2, 9, .85, t * 4);
    } else if (id === 'bito' && slot === 0) {
      for (let i=0;i<5;i++) diamond(mix(source,front,(i+1)/5),mix(casterY,targetY,t)-i*3,5, palette[i%3]);
      glint(front,targetY,7,light);
    } else if (id === 'bito' && slot === 2) {
      for (let i=0;i<7;i++) diamond(front-i*5,targetY+(i%2?5:-5),4, palette[i%3]);
    } else if (id === 'frost' && slot === 0) {
      for (let i = 0; i < 8; i++) {
        const u = Math.max(0, t - i * .055);
        const x = mix(source, front, u);
        diamond(x, mix(casterY, targetY, u) + Math.sin(i + t * 8) * 5, 4 - i % 2, palette[i % 3]);
      }
    } else if (id === 'frost' && slot === 2) {
      for (let i = 0; i < 5; i++) {
        const u = Math.max(0, t - i * .045);
        diamond(mix(source, front, u), mix(casterY, targetY, u) + (i - 2) * 5, 5 + i % 2, palette[i % 3]);
      }
    } else {
      const y = mix(casterY, targetY, t);
      for (let i = 0; i < 6; i++) {
        const x = mix(source, front, (i + 1) / 6);
        const offset = Math.sin(i + t * 7) * (8 + slot * 3);
        glint(x, y + offset, 2 + i % 3, palette[i % 3]);
      }
      if (defensive) shield(target, targetY, 18 + t * 12, dark);
    }
    return;
  }
  if (p > release) {
    const t = (p - release) / (1 - release);
    particles(target, targetY + 8 * t, 2, 6 - Math.floor(t * 3), 1.7 + t, slot);
    if (defensive) arc(target, targetY, 31, 36, dark, 11, 6);
    return;
  }

  const t = (p - contact) / (release - contact);
  halo(target, targetY, 35 + Math.round(t * 12));
  particles(target, targetY, 3, 18, 1.2 + t * 1.4, slot * 3);
  if (id === 'rumbar' && slot === 0) {
    for (let i = 0; i < 3; i++) arc(enemy, ground, 14 + t * 19 + i * 6, 4 + i * 3, palette[2 - i]);
    glint(enemy, ground - 10, 9);
  } else if (id === 'rumbar' && slot === 1) {
    // A split resonance on the enemy signals interruption, not a heavy hit.
    for (const side of [-1, 1]) {
      arc(enemy + side * (9 + t * 12), targetY - 13, 11, 19, mid, side < 0 ? 5 : 15, 10);
      rect(light, enemy + side * (12 + t * 9) - 2, targetY - 20, 4, 14);
    }
  } else if (id === 'rumbar') {
    for (let i = -3; i <= 3; i++) {
      const x = enemy + i * 12;
      const height = 9 + (3 - Math.abs(i)) * 7;
      rect(dark, x - 4, ground - height, 9, height + 2);
      rect(mid, x - 2, ground - height + 2, 4, height - 2);
      glint(x, ground - height, 3);
    }
  } else if (id === 'bito' && slot === 0) {
    for(let i=0;i<4;i++)arc(enemy-dir*i*3,targetY,15+i*5,8+i*3,palette[i%3]);
    glint(enemy,targetY,7,light);
  } else if (id === 'bito' && slot === 1) {
    shield(hero,ground-30,31,mid);arc(hero,ground-30,24,30,light,10,10);
  } else if (id === 'bito' && slot === 2) {
    shield(hero,ground-30,28,dark);arc(hero,ground-30,22,29,light,9,12);
    for(let i=0;i<5;i++)diamond(enemy-dir*i*8,targetY+(i%2?6:-6),5,mid);
  } else if (id === 'frost' && slot === 0) {
    for(let i=0;i<9;i++)diamond(enemy-dir*i*6,targetY+Math.sin(i*1.3)*7,5-i%3,palette[i%3]);
    glint(enemy,targetY,8,light);
  } else if (id === 'frost' && slot === 1) {
    shield(hero,ground-30,30,dark);arc(hero,ground-30,22,29,light,9,9);
    for(let i=-3;i<=3;i++)diamond(hero+i*8,ground-24-Math.abs(i)*5,3,mid);
  } else if (id === 'frost' && slot === 2) {
    for(let i=-2;i<=2;i++){diamond(enemy+i*10,targetY-6,8,mid);rect(light,enemy+i*10-2,targetY+2,5,13);}
    glint(enemy,targetY-2,6,light);
  } else if (id === 'tizara' && slot === 0) {
    for (let i = 0; i < 6; i++) diamond(enemy - dir * i * 7, targetY + 2 * i, 12 - i, palette[i % 3]);
    diamond(enemy, targetY, 6, light);
  } else if (id === 'tizara' && slot === 1) {
    diamond(enemy, targetY, 12, EMBER[1]);
    arc(hero, ground - 24, 24 + t * 5, 27, mid);
    glint(hero - 11, ground - 59, 6);
    glint(hero + 16, ground - 42, 4);
  } else if (id === 'tizara') {
    arc(enemy, targetY, 31 + t * 19, 25 + t * 14, dark);
    arc(enemy, targetY, 21 + t * 9, 19 + t * 7, mid);
    for (let i = -2; i <= 2; i++) glint(enemy + i * 10, targetY - (2 - Math.abs(i)) * 10, 7);
  } else if (slot === 0) {
    shield(target, targetY, 28 + t * 5, mid);
    arc(target, targetY, 23, 28, light, 13, 8);
  } else if (slot === 1) {
    shield(hero, ground - 30, 28, dark);
    for (let i = 0; i < 8; i++) glint(enemy + (i % 4 - 1.5) * 11, targetY - 24 + i * 5, 2 + i % 3, palette[i % 3]);
  } else {
    shield(target, targetY, 31, mid);
    diamond(target + 21, targetY, 10, light);
    for (let i = 0; i < 3; i++) rect(light, target + 13 + i * 6, targetY + 13 - i * 8, 9, 3);
  }
  particles(target, targetY, 3, 15, 1 + t * .8, slot);
}
