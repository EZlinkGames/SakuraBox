
;// ==================== chars5.js ====================
// ===== Two more secret fighters: X-Ping and BrocoDun =====
// --- X-Ping: a christmas penguin with swaying reindeer ears ---
const XP_RED = '#d62839';
function xEar(c, x, y, a) { // red reindeer antler with two golden stripes
  c.save(); c.translate(x, y); c.rotate(a); c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = XP_RED; c.lineWidth = 4;
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-1, -12, 2, -24); c.stroke();
  c.lineWidth = 3;
  c.beginPath(); c.moveTo(-0.5, -9); c.quadraticCurveTo(-6, -11, -8, -17); c.stroke();
  c.beginPath(); c.moveTo(1, -16); c.quadraticCurveTo(6, -18, 8, -25); c.stroke();
  line(c, -2.6, -5, 2.4, -5.6, '#f4c430', 1.8); line(c, -2.2, -13, 2.6, -13.6, '#f4c430', 1.8);
  c.restore();
}
function xFlip(c, x, y, a) {
  c.save(); c.translate(x, y); c.rotate(a);
  c.beginPath(); c.ellipse(0, 8, 4.5, 10.5, 0, 0, Math.PI * 2); c.fillStyle = '#1b1b1f'; c.fill(); c.clip();
  c.fillStyle = XP_RED; c.fillRect(-5, 13, 10, 7);
  c.restore();
}
function xScarf(c, x, y, w, h) { // vertical red-green-white stripes
  c.save(); c.beginPath(); c.roundRect(x, y, w, h, 3); c.clip();
  const cols = [XP_RED, '#2a9d58', '#ffffff'];
  for (let k = 0; k * 4 < w; k++) { c.fillStyle = cols[k % 3]; c.fillRect(x + k * 4, y, 4, h); }
  c.restore();
}
function drawXPing(c, p) {
  const fs = p.run ? Math.sin(p.t * 0.4) * 5 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.4)) * 3 : Math.sin(p.t * 0.06) * 0.9;
  ell(c, -6 + fs, -3, 7, 3, '#26262b'); ell(c, 8 - fs, -3, 7, 3, '#26262b');
  c.save(); c.translate(0, bob);
  // reindeer ears swaying from right to left
  const sw = Math.sin(p.t * 0.1) * 0.35;
  xEar(c, -6, -48, -0.45 + sw); xEar(c, 12, -49, 0.45 + sw);
  xFlip(c, -12, -34, p.air ? -0.9 + Math.sin(p.t * 0.45) * 0.5 : 0.35);
  ell(c, 0, -28, 18, 25, '#1b1b1f');
  ell(c, 3, -20, 12, 15, '#ffffff');
  ell(c, 6, -42, 10.5, 8.5, '#ffffff');
  // oval black eyes with a little white dot at the bottom
  if (p.hurt) { eye(c, 2, -45, 3, p); eye(c, 10, -45, 3, p); }
  else if (((p.t + 100) % 200) < 6) { line(c, 0, -45, 4.5, -45, '#111', 1.5); line(c, 8, -45, 12.5, -45, '#111', 1.5); }
  else { [2, 10].forEach(x => { ell(c, x, -45, 2.4, 3.4, '#111'); ell(c, x, -43.1, 0.9, 0.9, '#ffffff'); }); }
  // large horizontal oval beak
  ell(c, 9, -38.5, 7.5, 3.2, '#f28c28'); line(c, 2.5, -38.5, 15.5, -38.5, '#c4661a', 0.8);
  // striped scarf and its hanging end
  xScarf(c, -18, -35, 36, 6);
  c.save(); c.translate(-9, -31); c.rotate(0.15 + (p.run ? Math.sin(p.t * 0.4) * 0.2 : 0)); xScarf(c, -3.5, 0, 8, 15); c.restore();
  xFlip(c, 11, -32, p.atk ? limbAngle(p) : -0.3);
  c.restore();
}

// --- BrocoDun: a chicken in a broccoli suit that looks like a little tree ---
function drawBrocoDun(c, p) {
  const fs = p.run ? Math.sin(p.t * 0.4) * 4 : 0;
  [-6 + fs, 7 - fs].forEach(x => { line(c, x, -9, x, -3, '#f28c28', 2.5); line(c, x, -2, x - 4, 0, '#f28c28', 2); line(c, x, -2, x + 5, 0, '#f28c28', 2); });
  c.save(); c.translate(0, dunBob(p));
  // stalk body
  c.fillStyle = lg(c, -18, 0, 18, 0, [[0, '#5f9e3f'], [0.5, '#8bc34a'], [1, '#4f8a33']]);
  c.beginPath(); c.moveTo(-17, -10); c.bezierCurveTo(-20, -28, -15, -46, -11, -54); c.lineTo(11, -54); c.bezierCurveTo(15, -46, 20, -28, 17, -10); c.quadraticCurveTo(0, -4, -17, -10); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(40,90,20,.25)'; c.lineWidth = 1.2; [-8, 0, 8].forEach(x => { c.beginPath(); c.moveTo(x * 1.3, -10); c.quadraticCurveTo(x * 0.9, -32, x * 0.6, -54); c.stroke(); });
  flipper(c, -14, -32, 0.45 + (p.air ? Math.sin(p.t * 0.6) * 0.6 : 0.2), 5, 9, '#b5e48c');
  // broccoli crown on top, like a tree
  const sw = Math.sin(p.t * 0.07) * 0.6;
  [[-24, -62, 9], [24, -62, 9], [-15, -58, 11], [15, -58, 11], [-12, -72, 12], [12, -72, 12], [0, -80, 13], [0, -62, 13]].forEach(([x, y, r], i) => {
    x += sw * (y + 54) / -20;
    ell(c, x, y, r, r * 0.92, '#2e7d32');
    for (let k = 0; k < 6; k++) { const a = k * 1.05 + i; ell(c, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.5, r * 0.32, r * 0.3, k % 2 ? '#3f9a3a' : '#43a047'); }
    ell(c, x - r * 0.35, y - r * 0.4, r * 0.25, r * 0.18, 'rgba(160,220,120,.55)');
  });
  dunFace(c, 9, -38, p);
  flipper(c, 15, -32, p.atk ? limbAngle(p) : -0.4, 5, 9, '#b5e48c');
  c.restore();
}

// ----- their moves -----
Object.assign(SPECIALS, {
  candycane(f) { // a spinning candy cane that flies out and comes back
    return {
      dur: 22, update(f, t) {
        if (t !== 6 || projs.some(q => q.owner === f && q.kind === 'ccane')) return;
        sfx.throw();
        fx(f, { kind: 'ccane', dir: f.facing, x: f.x + f.facing * 24, y: f.y - 34, vx: f.facing * 10, life: 110, r: 13, pierce: true, dmg: 7, kb: 4.5, growth: 0.07, ang: 40,
          upd(p) {
            p.vx -= p.dir * 0.32;
            if (p.t > 30) { p.vy += (p.owner.y - 34 - p.y) * 0.01; p.vy *= 0.9; if (Math.abs(p.x - p.owner.x) < 24 && Math.abs(p.y - (p.owner.y - 34)) < 40) p.life = 0; }
            if (p.t === 31 && p.hitSet) p.hitSet.clear();
            if (p.t % 8 === 0) tone(1600 + (p.t % 16) * 20, 0.04, 'triangle', 0.02);
          },
          drawFn(c, p) {
            c.rotate(p.t * 0.35); c.lineCap = 'round';
            const path = () => { c.beginPath(); c.moveTo(0, 12); c.lineTo(0, -4); c.arc(-5, -4, 5, 0, Math.PI, true); };
            path(); c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.stroke();
            c.setLineDash([3, 3]); path(); c.strokeStyle = XP_RED; c.stroke(); c.setLineDash([]);
          } });
      }, box: () => null, ctrl: true, cool: 20
    };
  },
  florets(f) { // three broccoli florets in a short spread
    return {
      dur: 24, update(f, t) {
        if (t !== 7) return;
        sfx.throw();
        [-3.2, -1.6, 0].forEach((vy, i) => fx(f, { x: f.x + f.facing * 24, y: f.y - 40, vx: f.facing * (8 + i), vy, g: 0.25, life: 42, r: 8, dmg: 4, kb: 3.5, growth: 0.05, ang: 40, spin: i,
          drawFn(c, p) { c.rotate(p.t * 0.25 + p.spin); line(c, 0, 2, 0, 8, '#8bc34a', 3); ell(c, 0, -1, 7, 6, '#2e7d32'); ell(c, -3, -2, 2.6, 2.4, '#43a047'); ell(c, 3, -1, 2.6, 2.4, '#43a047'); ell(c, 0, -4, 2.6, 2.4, '#3f9a3a'); } }));
      }, box: () => null, ctrl: true, cool: 28
    };
  }
});
['candycane', 'florets'].forEach(s => RANGED.add(s));
Object.assign(UPS, {
  sleigh(f) { // a flying sleigh carries him up
    return {
      dur: 34, update(f, t) {
        if (t === 3) { tone(1300, 0.08, 'triangle', 0.04); setTimeout(() => tone(1500, 0.08, 'triangle', 0.04), 90); fx(f, { life: 24, upd: follow(f, 0, 2), drawFn(c, p) { c.scale(p.face, 1); c.fillStyle = XP_RED; c.beginPath(); c.roundRect(-24, -10, 40, 10, 4); c.fill(); c.fillStyle = '#f4c430'; c.fillRect(-24, -10, 40, 2.5); c.beginPath(); c.moveTo(-28, 4); c.lineTo(20, 4); c.quadraticCurveTo(30, 4, 28, -6); c.strokeStyle = '#c9a227'; c.lineWidth = 2.5; c.stroke(); } }); }
        if (t >= 3 && t < 26) { f.vy = -8.6; f.vx = f.facing * 4.5; if (t % 3 === 0) parts.push({ x: f.x - f.facing * 20, y: f.y, vx: -f.facing, vy: 0.5, life: 22, max: 22, col: t % 6 ? '#f4c430' : '#ffffff', size: 3, type: 'dot' }); }
      }, box: t => t >= 3 && t < 26 ? { ox: 6, oy: -24, w: 64, h: 52, dmg: 8, kb: 6, growth: 0.09, ang: 75 } : null, ctrl: true
    };
  },
  sprout(f) { // a broccoli stalk shoots up out of the floor
    return {
      dur: 32, update(f, t) {
        if (t !== 3) return;
        sfx.boing(); f.vy = -16; f.vx = f.facing * 2;
        const x = f.x, y = f.y;
        fx(f, { x, y, life: 26, drawFn(c, p) { const h = Math.min(90, p.t * 12); c.globalAlpha = Math.min(1, p.life / 8); c.fillStyle = '#8bc34a'; c.fillRect(-5, -h, 10, h); ell(c, 0, -h, 12, 9, '#2e7d32'); ell(c, -4, -h - 2, 4, 3.5, '#43a047'); ell(c, 4, -h - 1, 4, 3.5, '#43a047'); } });
      }, box: t => t >= 3 && t < 13 ? { ox: 0, oy: -50, w: 54, h: 70, dmg: 7, kb: 6, growth: 0.09, ang: 85 } : null, ctrl: true
    };
  }
});
Object.assign(SIDE_SPC, {
  xping: { name: 'Sled Dash', desc: 'Belly-slide forward on a little sled, bowling foes over', make(f) {
    return {
      dur: 36, slide: true, update(f, t) {
        if (t < 6) { f.vx *= 0.6; return; }
        if (t === 6) { noise(0.4, 0.06, 3000); fx(f, { life: 22, upd: follow(f, 0, 0), drawFn(c, p) { c.scale(p.face, 1); c.fillStyle = '#8a5a2b'; c.fillRect(-22, -6, 40, 5); c.beginPath(); c.moveTo(-24, 1); c.lineTo(18, 1); c.quadraticCurveTo(28, 1, 26, -8); c.strokeStyle = '#9aa3ad'; c.lineWidth = 2.5; c.stroke(); } }); }
        if (t < 28) { f.vx = f.facing * 10.5; if (t % 2 === 0) parts.push({ x: f.x - f.facing * 22, y: f.y - 2, vx: -f.facing * 2, vy: -1.5, life: 18, max: 18, col: '#ffffff', size: 4, type: 'dot' }); }
        else f.vx *= 0.8;
      }, box: t => t >= 6 && t < 28 ? { ox: 20, oy: -16, w: 60, h: 30, dmg: 9, kb: 6, growth: 0.1, ang: 40 } : null, ctrl: false, cool: 30
    };
  } },
  brocodun: { name: 'Healthy Headbutt', desc: 'Lean forward and ram the foe with the big broccoli crown', make(f) {
    return {
      dur: 34, update(f, t) {
        if (t === 8) { sfx.swing(); f.vx = f.facing * 8; }
        if (t > 18) f.vx *= 0.8;
      }, box: t => t >= 8 && t < 18 ? { ox: 30, oy: -56, w: 56, h: 42, dmg: 11, kb: 6.5, growth: 0.12, ang: 38 } : null, ctrl: false, cool: 30
    };
  } }
});
Object.assign(DOWN_SPC, {
  xping: { name: 'Present Surprise', desc: 'Drop a wrapped present: it explodes when a foe touches it', make(f) {
    return {
      dur: 22, update(f, t) {
        if (t !== 7) return;
        capOwned(f, 'gift', 1); sfx.throw();
        dropThing(f, 30, { kind: 'gift', life: 600,
          upd(p) {
            if (!p.landed) { settle(p, 0); return; }
            for (const o of foesOf(p.owner)) if (Math.abs(o.x - p.x) < 14 + o.w / 2 && o.y > p.y - 20 && o.y - o.h < p.y) {
              p.life = 0; sfx.boom(); shake = Math.max(shake, 7); burst(p.x, p.y - 10, XP_RED, 10, 5, 4); burst(p.x, p.y - 10, '#2a9d58', 10, 5, 4); burst(p.x, p.y - 10, '#f4c430', 8, 4, 3);
              fx(p.owner, { type: 'blast', x: p.x, y: p.y - 12, life: 6, r: 52, pierce: true, landed: true, dmg: 10, kb: 6.5, growth: 0.1, ang: 60 });
              break;
            }
          },
          drawFn(c, p) {
            if (p.life < 120 && frame % 10 < 5) c.globalAlpha = 0.45;
            c.fillStyle = '#2a9d58'; c.fillRect(-12, -22, 24, 22); c.fillStyle = XP_RED; c.fillRect(-2.5, -22, 5, 22); c.fillRect(-12, -13, 24, 4);
            ell(c, -5, -24, 5, 3, XP_RED, 0.4); ell(c, 5, -24, 5, 3, XP_RED, -0.4); ell(c, 0, -23, 2, 2, '#f4c430');
          } });
      }, box: () => null, ctrl: true, cool: 50
    };
  } },
  brocodun: { name: 'Steam Cloud', desc: 'A cloud of hot broccoli steam that keeps nibbling foes inside it', make(f) {
    return {
      dur: 26, update(f, t) {
        f.vx *= 0.7;
        if (t !== 9) return;
        capOwned(f, 'steam', 1); noise(0.5, 0.06, 2500);
        fx(f, { kind: 'steam', x: f.x + f.facing * 55, y: f.y - 30, life: 160,
          upd(p) { if (p.t % 20 === 10) for (const o of foesOf(p.owner)) if (Math.abs(o.x - p.x) < 55 && Math.abs(o.y - o.h / 2 - p.y) < 50) hitDirect(o, p.owner, { dmg: 2, kb: 1.5, growth: 0.01, ang: 80 }); },
          drawFn(c, p) { c.globalAlpha = 0.55 * Math.min(1, p.life / 30, p.t / 10); [[-30, 10, 22], [0, -8, 28], [28, 8, 22], [-14, 20, 18], [16, 22, 18]].forEach(([x, y, r], i) => ell(c, x + Math.sin(p.t * 0.05 + i) * 4, y - Math.sin(p.t * 0.04 + i) * 3, r, r * 0.8, i % 2 ? '#e8f5e0' : '#ffffff')); } });
      }, box: () => null, ctrl: false, cool: 60
    };
  } }
});

// ----- the fighters themselves -----
const XMAS_SECRET = [
  {
    id: 'xping', name: 'X-Ping', color: XP_RED, accent: '#2a9d58', draw: drawXPing,
    w: 44, h: 64, weight: 1.0, speed: 5.0, airSpeed: 4.9, jump: 13.4, airJumps: 1, fall: 0.6,
    special: 'candycane', upSpecial: 'sleigh', specialName: 'Candy Cane Boomerang', upName: 'Sleigh Ride', upDesc: 'A flying sleigh carries him upward', jabName: 'Jingle Slap', sideName: 'Snow Swipe',
    stats: { power: 3, speed: 3, weight: 3 }, lock: { key: 'xping', text: 'Finish 25 matches' },
    atk: { fwd: A(30, -32, 42, 30, 7, 5, 0.11, 38, 4, 4, 10), side: A(38, -32, 52, 32, 9, 6, 0.125, 33, 7, 5, 14), up: A(2, -72, 54, 32, 7, 6, 0.11, 87, 5, 4, 11), down: A(2, -2, 42, 28, 9, 5, 0.1, -72, 6, 5, 13, true) },
    skins: [['Classic', 'none', XP_RED], ['Elf', 'hue-rotate(110deg) saturate(1.2)', '#2a9d58'], ['Frosty', 'hue-rotate(190deg)', '#7cc6e8'], ['Golden', 'sepia(.6) saturate(2) hue-rotate(5deg)', '#e9c46a']]
  },
  {
    id: 'brocodun', name: 'BrocoDun', color: '#4c9a2a', accent: '#b5e48c', draw: drawBrocoDun,
    w: 50, h: 80, weight: 1.05, speed: 4.6, airSpeed: 4.6, jump: 13, airJumps: 1, fall: 0.62,
    special: 'florets', upSpecial: 'sprout', specialName: 'Floret Burst', upName: 'Sprout Up', upDesc: 'A broccoli stalk shoots out of the floor and launches him', jabName: 'Floret Bop', sideName: 'Stalk Smack',
    stats: { power: 4, speed: 2, weight: 3 }, lock: { key: 'brocodun', text: 'Win a match as PumpkinDun' },
    atk: { fwd: A(32, -34, 42, 34, 7, 5, 0.11, 38, 5, 4, 11), side: A(40, -36, 50, 38, 10, 6, 0.13, 32, 8, 5, 16), up: A(4, -88, 52, 36, 8, 6, 0.11, 86, 6, 4, 12), down: A(2, -2, 44, 30, 10, 5.5, 0.1, -72, 7, 5, 14, true) },
    skins: DUN_SKINS('#4c9a2a')
  }
];
XMAS_SECRET.forEach(c => { c.skins = c.skins.map(([name, f, dot]) => ({ name, f, dot })); });
CHARS.push(...XMAS_SECRET);


;// ==================== chars6.js ====================
// ===== Secret fighter: T-Rexie, a heavy, slow and very strong green T-rex =====
const TR_GREEN = '#43a047', TR_DARK = '#2e7d32', TR_BELLY = '#c5e1a5';
function trTeeth(c, x1, x2, y, dir) { // a row of little white triangles; dir -1 points down, 1 points up
  c.fillStyle = '#ffffff';
  for (let x = x1; x < x2; x += 4.5) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 4, y); c.lineTo(x + 2, y - dir * 4.5); c.closePath(); c.fill(); }
}
function drawTRexie(c, p) {
  const st = p.run ? Math.sin(p.t * 0.3) * 5 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.3)) * 3 : Math.sin(p.t * 0.05) * 1;
  // tail swaying behind
  const tw = Math.sin(p.t * 0.08) * 4;
  c.fillStyle = TR_DARK;
  c.beginPath(); c.moveTo(-12, -42); c.quadraticCurveTo(-34, -34 + tw, -46, -18 + tw); c.quadraticCurveTo(-30, -20, -10, -20); c.closePath(); c.fill();
  // thick legs and feet with claws
  [[-9 + st, TR_DARK], [9 - st, TR_GREEN]].forEach(([x, col]) => {
    ell(c, x, -12, 8, 11, col); ell(c, x + 3, -2, 9, 3.5, col);
    line(c, x + 10, -2, x + 13, -1, '#ffffff', 1.5);
  });
  c.save(); c.translate(0, bob);
  // body and belly
  ell(c, 0, -34, 20, 22, TR_GREEN);
  ell(c, 6, -30, 11, 16, TR_BELLY);
  // back spots
  ell(c, -10, -44, 3, 2, TR_DARK); ell(c, -14, -34, 2.5, 2, TR_DARK); ell(c, -6, -52, 2.5, 1.8, TR_DARK);
  // big head with an open red mouth and white teeth
  const open = p.atk ? 7 : 3.5 + Math.sin(p.t * 0.07) * 1;
  ell(c, 10, -60, 12, 9, TR_GREEN); // neck / back of head
  c.fillStyle = TR_GREEN; c.beginPath(); c.roundRect(4, -78, 30, 15, 7); c.fill(); // upper jaw
  c.fillStyle = '#c62828'; c.beginPath(); c.roundRect(10, -64, 23, open + 3, 3); c.fill(); // inside of the mouth
  ell(c, 22, -62 + open * 0.6, 6, 1.8, '#ef5350'); // tongue
  trTeeth(c, 12, 33, -63.5, -1);
  c.fillStyle = TR_GREEN; c.beginPath(); c.roundRect(6, -62 + open, 26, 7, 4); c.fill(); // lower jaw
  trTeeth(c, 13, 31, -62 + open, 1);
  ell(c, 30, -74, 1.4, 1, TR_DARK); // nostril
  // black eye
  if (p.hurt) eye(c, 16, -72, 3, p);
  else if (((p.t + 60) % 210) < 6) line(c, 13, -72, 19, -72, '#111', 1.8);
  else { ell(c, 16, -72, 3, 3.6, '#111'); ell(c, 15, -73.4, 1, 1, '#ffffff'); }
  // tiny arms
  const aa = p.atk ? limbAngle(p) : 0.3 + Math.sin(p.t * 0.1) * 0.15;
  c.save(); c.translate(14, -42); c.rotate(aa); line(c, 0, 0, 9, 3, TR_DARK, 4); line(c, 9, 3, 12, 6, '#ffffff', 1.2); c.restore();
  c.restore();
}

// ----- his moves -----
Object.assign(SPECIALS, {
  roar(f) { // a huge roar: sound rings fly forward and push foes away
    return {
      dur: 34, update(f, t) {
        f.vx *= 0.7;
        if (t !== 12) return;
        tone(95, 0.45, 'sawtooth', 0.07); noise(0.4, 0.06, 500); shake = Math.max(shake, 5);
        fx(f, { kind: 'roar', x: f.x + f.facing * 40, y: f.y - 66, vx: f.facing * 7, life: 34, r: 26, pierce: true, dmg: 9, kb: 7.5, growth: 0.12, ang: 35,
          drawFn(c, p) {
            c.globalAlpha = Math.min(1, p.life / 12); c.lineCap = 'round';
            [0, 1, 2].forEach(k => { const r = 10 + k * 9 + (p.t % 6); c.beginPath(); c.arc(-Math.sign(p.vx) * 12, 0, r, -0.8, 0.8); c.strokeStyle = k === 1 ? '#c62828' : '#ffffff'; c.lineWidth = 4 - k; c.stroke(); });
          } });
      }, box: () => null, ctrl: true, cool: 40
    };
  }
});
RANGED.add('roar');
Object.assign(UPS, {
  dinoleap(f) { // a mighty jump with a chomp on the way up
    return {
      dur: 34, update(f, t) {
        if (t === 4) { sfx.boing(); f.vy = -16; f.vx = f.facing * 3; burst(f.x, f.y, '#8a5a2b', 8, 3, 3); }
      }, box: t => t >= 4 && t < 16 ? { ox: 14, oy: -82, w: 58, h: 46, dmg: 11, kb: 7, growth: 0.12, ang: 82 } : null, ctrl: true
    };
  }
});
Object.assign(SIDE_SPC, {
  trexie: { name: 'Tail Spin', desc: 'Spin around and smack everything nearby with the big heavy tail', make(f) {
    return {
      dur: 40, update(f, t) {
        if (t < 10) { f.vx *= 0.6; return; }
        if (t === 10) { sfx.swing(); fx(f, { life: 18, upd: follow(f, 0, 0), drawFn(c, p) { c.globalAlpha = 0.5 * p.life / 18; c.beginPath(); c.ellipse(0, -26, 56, 20, 0, 0, Math.PI * 2); c.strokeStyle = TR_GREEN; c.lineWidth = 6; c.stroke(); } }); }
        if (t < 26) { f.vx = f.facing * 3.5; if (t % 4 === 0) f.facing = -f.facing; } else f.vx *= 0.8;
      }, box: t => t >= 10 && t < 26 ? { ox: 0, oy: -26, w: 112, h: 40, dmg: 13, kb: 8, growth: 0.14, ang: 40, both: true } : null, ctrl: false, cool: 36
    };
  } }
});
Object.assign(DOWN_SPC, {
  trexie: { name: 'Dino Stomp', desc: 'Stomp so hard the floor shakes and foes on both sides fly up', make(f) {
    return {
      dur: 40, update(f, t) {
        f.vx *= 0.6;
        if (!f.ground && t < 14) f.vy = Math.max(f.vy, 14); // in the air he slams down first
        if (t !== 14) return;
        sfx.boom(); shake = Math.max(shake, 12);
        burst(f.x - 30, f.y, '#8a5a2b', 10, 4, 4); burst(f.x + 30, f.y, '#8a5a2b', 10, 4, 4); ring(f.x, f.y - 8, '#ffffff', 90);
        fx(f, { type: 'blast', x: f.x, y: f.y - 14, life: 6, r: 88, pierce: true, landed: true, dmg: 13, kb: 8.5, growth: 0.14, ang: 72 });
      }, box: () => null, ctrl: false, cool: 60
    };
  } }
});
if (typeof SPC_DESC !== 'undefined') SPC_DESC.roar = 'A huge roar: sound rings fly forward and push foes away';

// ----- the fighter -----
const TREXIE = {
  id: 'trexie', name: 'T-Rexie', color: TR_GREEN, accent: '#c62828', draw: drawTRexie,
  w: 56, h: 80, weight: 1.32, speed: 3.6, airSpeed: 3.6, jump: 12.4, airJumps: 1, fall: 0.68,
  special: 'roar', upSpecial: 'dinoleap', specialName: 'Mighty Roar', upName: 'Dino Leap', upDesc: 'A mighty jump that chomps foes on the way up', jabName: 'Snap', sideName: 'Big Chomp',
  stats: { power: 5, speed: 1, weight: 5 }, lock: { key: 'trexie', text: 'Win 5 matches against the Hard bot' },
  atk: { fwd: A(34, -44, 46, 36, 9, 6, 0.12, 38, 6, 4, 14), side: A(44, -56, 60, 42, 14, 7.5, 0.15, 32, 11, 5, 21), up: A(10, -94, 56, 38, 12, 7, 0.13, 86, 8, 4, 16), down: A(4, -2, 52, 30, 13, 6.5, 0.12, -72, 9, 5, 18, true) },
  skins: [['Classic', 'none', TR_GREEN], ['Lava', 'hue-rotate(-100deg) saturate(1.3)', '#e76f51'], ['Ice Age', 'hue-rotate(80deg)', '#4fc3f7'], ['Fossil', 'grayscale(1) brightness(1.15)', '#cfcfcf']].map(([name, f, dot]) => ({ name, f, dot }))
};
CHARS.push(TREXIE);
{
  const base = recordMatch;
  recordMatch = function (g) {
    base(g);
    if ((save.hardWins || 0) >= 5 && !save.unlocked.trexie) { save.unlocked.trexie = true; g.newly.push(TREXIE); persist(); }
  };
}


;// ==================== chars7.js ====================
// ===== Seven new fighters: Platte Tys, Hey man!, Artis, Cpt. Dodo, Simo, Hope and Pongo =====
// drawings face right with the feet at y = 0; p.anim / p.actT tell a drawing which special is playing and for how long
// (side and down specials get sub = 'side' / 'down' from the engine, so their animation name lives in act.anim)
{
  const base = Fighter.prototype.pose;
  Fighter.prototype.pose = function () {
    const p = base.call(this), a = this.act;
    p.actT = a ? a.t : 0; p.anim = a ? a.anim || a.sub : null;
    return p;
  };
}
// arm/leg end point for a limb of length L at angle a (0 = down, -1.57 = forward, -3 = up)
const limbEnd = (x, y, a, L) => [x - Math.sin(a) * L, y + Math.cos(a) * L];
// big shiny plush eyes (like the little Ty stuffed animals)
function tyEye(c, x, y, r, iris, p) {
  if (p.hurt) return eye(c, x, y, r * 0.8, p);
  if (((p.t + 40) % 200) < 6) return line(c, x - r, y, x + r, y, '#111', 1.6);
  ell(c, x, y, r, r * 1.12, iris); ell(c, x + r * 0.12, y + r * 0.05, r * 0.62, r * 0.68, '#111');
  ell(c, x - r * 0.25, y - r * 0.38, r * 0.32, r * 0.32, '#fff'); ell(c, x + r * 0.35, y + r * 0.35, r * 0.14, r * 0.14, '#fff');
}
function heart(c, x, y, s, col) { ell(c, x - s * 0.5, y, s * 0.55, s * 0.55, col); ell(c, x + s * 0.5, y, s * 0.55, s * 0.55, col); poly(c, [[x - s * 1.02, y + s * 0.15], [x + s * 1.02, y + s * 0.15], [x, y + s * 1.3]], col); }

// ---------- Platte Tys: a penguin, zebra, rooster and owl stacked up ----------
function drawPlatteTys(c, p) {
  const gallop = p.anim === 'stampede' && p.actT >= 6 && p.actT < 24, buck = p.anim === 'stampede' && p.actT >= 24 && p.actT < 34;
  const run = p.run || gallop ? Math.sin(p.t * (gallop ? 0.8 : 0.3)) : 0, sway = Math.sin(p.t * 0.07) * 1.4 + run * 1.6;
  const topple = p.anim === 'topple' ? Math.min(1, p.actT / 12) * (p.actT < 30 ? 1 : Math.max(0, 1 - (p.actT - 30) / 6)) : 0;
  c.save(); if (topple) { c.rotate(topple * 1.2); }
  if (gallop) c.translate(0, -Math.abs(run) * 5);
  if (buck) c.rotate(Math.sin((p.actT - 24) * 0.9) * 0.12);
  const lx = k => sway * k; // higher animals wobble more
  // penguin at the bottom
  ell(c, -6 + run * 4, -2, 6, 3, '#f28c28'); ell(c, 7 - run * 4, -2, 6, 3, '#f28c28');
  ell(c, 0, -13, 14, 13, '#1f2a44'); ell(c, 3, -10, 9, 9, '#fffaf0');
  flipper(c, -10, -16, p.atk ? limbAngle(p) : 0.3, 3.5, 7, '#161f36');
  tyEye(c, 1, -17, 3.6, '#4aa3df', p); tyEye(c, 9, -17, 3.6, '#4aa3df', p);
  poly(c, [[12, -13], [17, -11.5], [12, -10]], '#f28c28');
  heart(c, -13, -8, 3, '#d62839'); // the little red tag
  // zebra
  c.save(); c.translate(lx(1), 0);
  ell(c, 0, -37, 13, 11.5, '#fbfbf7');
  [[-9, -44, -6, -29], [-3, -47, -1, -28], [-12, -38, -9, -30], [4, -47, 4, -42]].forEach(([a, b, d, e]) => line(c, a, b, d, e, '#1d1d24', 2.4));
  ell(c, 10, -33, 5.5, 4.5, '#3b3b44'); ell(c, 12, -34, 1, 1, '#111');
  poly(c, [[-7, -47], [-3, -53], [1, -48]], '#1d1d24'); poly(c, [[1, -48], [4, -53], [7, -47]], '#1d1d24');
  tyEye(c, 1, -40, 3.4, '#e0559a', p); tyEye(c, 8, -40, 3.4, '#e0559a', p);
  c.restore();
  // rooster: all white, with a red comb and wattle
  c.save(); c.translate(lx(2), 0);
  [['#e6e2d8', -14, -58], ['#fbfaf6', -15, -63], ['#dcd8cc', -12, -67]].forEach(([col, x, y]) => ell(c, x, y, 6, 3, col, -0.5));
  ell(c, 0, -59, 12, 11, '#fbfaf6');
  c.beginPath(); c.ellipse(0, -59, 12, 11, 0, 0, Math.PI * 2); c.strokeStyle = 'rgba(60,50,40,.18)'; c.lineWidth = 1.2; c.stroke();
  ell(c, -4, -56, 6, 4.5, '#ece8de', -0.4); // folded wing
  ell(c, -3, -71, 3, 3.5, '#d62828'); ell(c, 1, -72, 3, 4, '#d62828'); ell(c, 5, -70.5, 2.6, 3, '#d62828');
  poly(c, [[10, -60], [17, -58], [10, -56]], '#f4a300'); ell(c, 11, -54, 2, 3, '#d62828');
  tyEye(c, 1, -62, 3.2, '#2a9d58', p); tyEye(c, 7.5, -62, 3.2, '#2a9d58', p);
  c.restore();
  // owl on top: rainbow stripes like Owen
  c.save(); c.translate(lx(3), 0);
  const flap = p.anim === 'owllift' ? Math.sin(p.t * 0.9) * 1.1 : 0.2;
  [[-1, 1], [1, -1]].forEach(([s, r]) => { c.save(); c.translate(s * 10, -82); c.rotate(-s * (0.3 + flap)); ell(c, s * 4, 0, 6, 3.5, '#6a4c93'); c.restore(); });
  c.save(); c.beginPath(); c.ellipse(0, -81, 11.5, 11, 0, 0, Math.PI * 2); c.clip();
  const bh = 22 / OWEN_BANDS.length;
  OWEN_BANDS.forEach((col, i) => { c.fillStyle = col; c.fillRect(-12, -92 + i * bh, 24, bh + 0.6); });
  c.restore();
  poly(c, [[-9, -88], [-8, -97], [-3, -90]], '#6a4c93'); poly(c, [[9, -88], [8, -97], [3, -90]], '#6a4c93');
  ell(c, -1, -82, 5.5, 5.5, 'rgba(255,250,235,.85)'); ell(c, 7, -82, 5.5, 5.5, 'rgba(255,250,235,.85)');
  tyEye(c, -1, -82, 3.6, '#ffb703', p); tyEye(c, 7, -82, 3.6, '#ffb703', p);
  poly(c, [[2, -78], [5, -78], [3.5, -74]], '#f4a261');
  c.restore();
  c.restore();
}

// ---------- Hey man!: a small round purple alien ----------
function drawHeyMan(c, p) {
  const hov = Math.sin(p.t * 0.1) * 2.5 - 3, wig = Math.sin(p.t * 0.12);
  ell(c, 0, -1, 14, 3, 'rgba(110,60,180,.25)'); // hover glow on the floor
  c.save(); c.translate(0, hov);
  ell(c, -7, -4, 5, 3.5, '#5a2f9e'); ell(c, 8, -4, 5, 3.5, '#5a2f9e');
  // antennae
  [[-5, -1], [6, 1]].forEach(([x, s]) => { line(c, x, -38, x + s * 5 + wig * 2, -50, '#6a3fb5', 2); ell(c, x + s * 5 + wig * 2, -51, 3.5, 3.5, '#b8f25c'); ell(c, x + s * 5 + wig * 2 - 1, -52, 1.2, 1.2, '#fff'); });
  ell(c, 0, -22, 20, 19, '#8e5cd9'); ell(c, 3, -15, 12, 9, '#a983e6');
  ell(c, -12, -30, 4, 2.5, 'rgba(255,255,255,.35)', -0.6);
  // big black alien eyes
  if (p.hurt) { eye(c, 2, -26, 5, p); eye(c, 13, -26, 4.5, p); }
  else if (((p.t + 20) % 180) < 6) { line(c, -3, -26, 7, -26, '#111', 2); line(c, 10, -26, 16, -26, '#111', 2); }
  else {
    ell(c, 2, -26, 6, 4, '#16121f', -0.35); ell(c, 13, -26, 4.6, 3.6, '#16121f', 0.35);
    ell(c, 0, -27.5, 1.6, 1.2, '#fff'); ell(c, 11.5, -27.3, 1.3, 1, '#fff');
  }
  // grin
  c.beginPath(); c.arc(8, -17, 4.5, 0.2, Math.PI - 0.2); c.strokeStyle = '#3b1d6e'; c.lineWidth = 1.8; c.stroke();
  const a = p.atk ? limbAngle(p) : 0.5 + wig * 0.15, [ex, ey] = limbEnd(14, -18, a, 12);
  line(c, 14, -18, ex, ey, '#7a4cc7', 3.4); ell(c, ex, ey, 2.6, 2.6, '#7a4cc7');
  c.restore();
}

// ---------- Artis: a long, grey, human-like talk show host with very long limbs, a bow tie and a microphone ----------
function drawArtis(c, p) {
  const SK = '#b4b8bf', DK = '#7b8089', st = p.run ? Math.sin(p.t * 0.25) : 0, bob = p.run ? -Math.abs(st) * 3 : Math.sin(p.t * 0.05);
  c.save();
  // long legs with knees
  [[-1, DK], [1, SK]].forEach(([s, col]) => {
    const sw = st * s * 0.55, kx = 2 + Math.sin(sw) * 18 + 4, ky = -26, fx2 = Math.sin(sw) * 26, fy = -2;
    line(c, 0, -50 + bob, kx, ky + bob * 0.5, col, 5); line(c, kx, ky + bob * 0.5, fx2, fy, col, 4.5); ell(c, fx2 + 4, -1.5, 6, 2.5, col);
  });
  // thin torso, small head
  c.save(); c.translate(0, bob);
  c.fillStyle = SK; c.beginPath(); c.roundRect(-7, -88, 14, 42, 7); c.fill();
  line(c, 0, -90, 0, -95, SK, 4);
  ell(c, 2, -103, 9, 11, SK); ell(c, -4, -110, 3, 2, 'rgba(255,255,255,.35)');
  if (p.hurt) { eye(c, 4, -105, 2.6, p); eye(c, 10, -105, 2.6, p); }
  else if (((p.t + 70) % 230) < 6) { line(c, 2, -105, 6, -105, '#111', 1.4); line(c, 8, -105, 12, -105, '#111', 1.4); }
  else { ell(c, 4, -105, 1.7, 2.6, '#111'); ell(c, 10, -105, 1.7, 2.6, '#111'); }
  c.beginPath(); c.arc(8, -99, 2.4, 0.3, Math.PI - 0.3); c.strokeStyle = '#3d4048'; c.lineWidth = 1.2; c.stroke();
  // a red bow tie
  poly(c, [[0, -86], [-8, -90], [-8, -82]], '#d62828'); poly(c, [[0, -86], [8, -90], [8, -82]], '#d62828'); ell(c, 0, -86, 2.4, 2.4, '#a61b1b');
  // very long arms that bend at the elbow; the front hand holds his microphone, which can fly out on its cord
  const cord = p.anim === 'noodle' ? Math.min(1, p.actT / 10) * (p.actT < 18 ? 1 : Math.max(0, 1 - (p.actT - 18) / 8)) : 0;
  const cards = p.anim === 'cards' && p.actT < 16, applause = p.anim === 'applause' && p.actT < 30;
  const back = cards ? -2.4 + Math.min(1, p.actT / 8) * 1.3 : applause ? -2.7 : 0.15 + Math.sin(p.t * 0.06) * 0.08;
  const front = cord ? -1.57 : applause ? -2.7 : p.atk ? limbAngle(p) : -0.3 + Math.sin(p.t * 0.06 + 1) * 0.08;
  [[-1, DK, back], [1, SK, front]].forEach(([s, col, a]) => {
    const [ex, ey] = limbEnd(0, -84, a, 26), [hx, hy] = limbEnd(ex, ey, a + 0.25, 26);
    line(c, 0, -84, ex, ey, col, 4); line(c, ex, ey, hx, hy, col, 3.6); ell(c, hx, hy, 4, 4, col);
    if (s < 0) return;
    const mx = hx + cord * 80, my = hy - cord * 4;
    if (cord) { c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo((hx + mx) / 2, hy + 6 + 14 * (1 - cord), mx, my); c.strokeStyle = '#1d2340'; c.lineWidth = 1.4; c.stroke(); }
    line(c, mx - 1, my + 3, mx + 3, my - 6, '#2b2b33', 3); ell(c, mx + 4, my - 8, 3.8, 3.8, '#c0c7cf'); ell(c, mx + 3, my - 9, 1.2, 1.2, '#ffffff');
  });
  c.restore(); c.restore();
}

// ---------- Cpt. Dodo: a red superhero dodo ----------
function drawCptDodo(c, p) {
  const st = p.run ? Math.sin(p.t * 0.32) * 5 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.32)) * 3 : Math.sin(p.t * 0.06);
  const flow = (p.run || p.air ? 12 : 2) + Math.sin(p.t * 0.2) * 3;
  // cape
  c.beginPath(); c.moveTo(-4, -50 + bob); c.quadraticCurveTo(-30 - flow, -36, -30 - flow, -6); c.lineTo(-4, -12); c.closePath(); c.fillStyle = '#2a6fdb'; c.fill();
  line(c, -30 - flow, -6, -4, -12, '#1b4fa8', 3);
  line(c, -4 + st, -14, -6 + st, -2, '#e9a23b', 3.5); line(c, 6 - st, -14, 8 - st, -2, '#e9a23b', 3.5);
  ell(c, -3 + st, -1.5, 6, 2.5, '#e9a23b'); ell(c, 11 - st, -1.5, 6, 2.5, '#e9a23b');
  c.save(); c.translate(0, bob);
  // curly tail tuft: blue, red and yellow feathers mixed together
  [['#2a6fdb', -20, -27, -0.2], ['#f4b41a', -23, -31, -0.6], ['#d62828', -22, -36, -0.9], ['#2a6fdb', -25, -39, -1.2], ['#f4b41a', -19, -40, -1.5]].forEach(([col, x, y, r]) => ell(c, x, y, 6, 3, col, r));
  // red body with a yellow belly
  ell(c, 0, -32, 22, 21, '#d62828'); ell(c, 5, -26, 13, 13, '#f4d35e');
  // head and big hooked beak
  ell(c, 8, -56, 13, 12, '#d62828');
  if (p.hurt) eye(c, 13, -59, 3, p);
  else if (((p.t + 30) % 200) < 6) line(c, 10, -59, 16, -59, '#3a1010', 1.5);
  else { ell(c, 13, -59, 3, 2.9, '#fff'); ell(c, 14, -59, 1.5, 1.6, '#111'); ell(c, 14.5, -59.7, 0.5, 0.5, '#fff'); }
  c.fillStyle = '#e9c46a'; c.beginPath(); c.moveTo(18, -58); c.quadraticCurveTo(34, -60, 34, -50); c.quadraticCurveTo(30, -46, 18, -49); c.closePath(); c.fill();
  c.fillStyle = '#6d4c2f'; c.beginPath(); c.moveTo(30, -56); c.quadraticCurveTo(36, -54, 33, -47); c.quadraticCurveTo(31, -50, 29, -50); c.closePath(); c.fill();
  // tiny wing
  const a = p.atk ? limbAngle(p) : 0.35 + Math.sin(p.t * 0.1) * 0.1;
  c.save(); c.translate(-6, -38); c.rotate(a); ell(c, 0, 8, 6, 11, '#b51f1f'); c.restore();
  c.restore();
}

// ---------- Simo: a small grey rat ----------
function drawSimo(c, p) {
  const st = p.run ? Math.sin(p.t * 0.5) * 4 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.5)) * 2 : Math.sin(p.t * 0.08) * 0.6;
  // long pink tail
  const tw = Math.sin(p.t * 0.12) * 5;
  c.beginPath(); c.moveTo(-14, -9); c.quadraticCurveTo(-30, -6 + tw, -36, -18 - tw); c.strokeStyle = '#e8a3a8'; c.lineWidth = 2.4; c.lineCap = 'round'; c.stroke();
  ell(c, -6 + st, -1.5, 4.5, 2, '#e8a3a8'); ell(c, 8 - st, -1.5, 4.5, 2, '#e8a3a8');
  c.save(); c.translate(0, bob);
  ell(c, -2, -11, 16, 10, '#9a9ca3'); ell(c, 1, -8, 9, 5, '#c9cbd1');
  // head with pointy snout
  ell(c, 12, -18, 9, 8, '#9a9ca3'); poly(c, [[17, -22], [28, -16], [17, -12]], '#9a9ca3'); ell(c, 28, -16, 2.2, 2, '#f06a8a');
  ell(c, 6, -27, 6, 6, '#9a9ca3'); ell(c, 6, -27, 3.8, 3.8, '#f2b8c0');
  ell(c, 12, -27, 5, 5, '#8b8d94'); ell(c, 12, -27, 3, 3, '#f2b8c0');
  eye(c, 16, -20, 2.4, p);
  [[-2, -1], [0, 1.5], [2, 3.5]].forEach(([d, e]) => line(c, 24, -15, 33, -15 + d * 1.5 + e * 0.2, 'rgba(40,40,50,.55)', 0.8));
  ell(c, 21, -12, 1.6, 1, '#fff');
  const a = p.atk ? limbAngle(p) : 0.3, [ex, ey] = limbEnd(8, -10, a, 7);
  line(c, 8, -10, ex, ey, '#8b8d94', 2.6);
  c.restore();
}

// ---------- shared penguin body for Hope and Pongo ----------
function penguinBase(c, p, body, feetCol) {
  const fs = p.run ? Math.sin(p.t * 0.35) * 6 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.35)) * 3 : Math.sin(p.t * 0.06);
  ell(c, -8 + fs, -3, 9, 4, feetCol); ell(c, 10 - fs, -3, 9, 4, feetCol);
  c.save(); c.translate(0, bob);
  ell(c, 0, -31, 22, 28, body); ell(c, 5, -26, 14, 20, '#fffaf0');
  return bob;
}
// ---------- Hope: a Kung-Fu penguin shaped like an 8 (round head on a round belly), "Hope for Japan" on the belly ----------
const HOPE_BLUE = '#2a6fdb';
function hopeFoot(c, x, y) { // a penguin foot: a pad with three rounded toes fanning forward
  ell(c, x, y - 1.5, 5, 2.8, HOPE_BLUE);
  [-0.4, 0, 0.4].forEach(a => ell(c, x + 4 + Math.cos(a) * 3, y - 1.5 + Math.sin(a) * 3, 3.4, 1.8, HOPE_BLUE, a));
}
function hopeFlipper(c, x, y, a) { // half black, half blue (the tip)
  c.save(); c.translate(x, y); c.rotate(a);
  ell(c, 0, 12, 6, 14, '#141826');
  c.beginPath(); c.rect(-7, 12, 14, 16); c.clip(); ell(c, 0, 12, 6, 14, HOPE_BLUE);
  c.restore();
}
function hopeText(c, p) { // Hope / F●r / Japan; turned back the right way when the drawing is mirrored
  const m = c.getTransform(), mir = p.mirror !== undefined ? p.mirror : m.a * m.d - m.b * m.c < 0;
  c.save(); c.translate(3, -21); if (mir) c.scale(-1, 1);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1d2340';
  c.font = 'bold 8px "Trebuchet MS", sans-serif'; c.fillText('Hope', 0, -7.5);
  c.font = 'bold 6.5px "Trebuchet MS", sans-serif'; c.fillText('F', -3.8, 0.3);
  ell(c, 0, 0, 2.3, 2.3, '#d62828'); // the "o" is a red circle
  c.fillStyle = '#1d2340'; c.fillText('r', 3.6, 0.3); c.fillText('Japan', 0, 7.5);
  c.restore();
}
function drawHope(c, p) {
  const fs = p.run ? Math.sin(p.t * 0.35) * 6 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.35)) * 3 : Math.sin(p.t * 0.06);
  const t = p.actT, crane = p.anim === 'crane', kick = crane && t >= 10 && t < 20;
  c.save();
  if (p.anim === 'dragon' && t >= 3 && t < 22) c.scale(Math.cos(t * 0.6), 1); // spinning as the dragon rises
  if (crane && !kick) hopeFoot(c, 3, -6); // standing on one leg, the other tucked up
  else { hopeFoot(c, -7 + fs, -1); hopeFoot(c, 9 - fs, -1); }
  if (kick) { line(c, 4, -10, 24, -20, HOPE_BLUE, 5); hopeFoot(c, 25, -19); }
  c.translate(0, bob);
  // the 8: a round belly below, a round head on top, both with a white front
  ell(c, 0, -21, 19, 19, '#1b1f2e'); ell(c, 2, -49, 15, 14.5, '#1b1f2e');
  ell(c, 3, -21, 15.5, 16, '#fffaf0'); ell(c, 5, -48, 11, 10.5, '#fffaf0');
  // blue eyes with white pupils
  if (p.hurt) { eye(c, 2, -50, 3.6, p); eye(c, 11, -50, 3.6, p); }
  else if (((p.t + 100) % 190) < 6) { line(c, -1, -50, 5, -50, '#111', 1.6); line(c, 8, -50, 14, -50, '#111', 1.6); }
  else { ell(c, 2, -50, 3.3, 3.6, HOPE_BLUE); ell(c, 11, -50, 3.3, 3.6, HOPE_BLUE); ell(c, 2.8, -50.6, 1.3, 1.3, '#ffffff'); ell(c, 11.8, -50.6, 1.3, 1.3, '#ffffff'); }
  // a flat, oval beak lying sideways
  ell(c, 15, -44, 7, 2.3, '#f4a300'); line(c, 9, -44, 21, -44, 'rgba(120,60,0,.35)', 0.8);
  hopeText(c, p);
  // flippers: chain punches alternate fast, the crane raises its wings, the mantis holds them up like claws
  let a = p.atk ? limbAngle(p) : 0.35;
  if (p.anim === 'chain' && t >= 4 && t < 29) a = t % 3 < 2 ? -1.65 : -1.15;
  else if (crane) a = kick ? -0.6 : -2.5;
  else if (p.anim === 'mantis') a = -2.1;
  if (crane || p.anim === 'mantis') hopeFlipper(c, -12, -34, crane ? 2.5 : 2.1); // the other wing up behind
  hopeFlipper(c, -4, -34, a);
  c.restore();
}
// ---------- Pongo: a sport-obsessed penguin ----------
function drawPongo(c, p) {
  penguinBase(c, p, '#22305a', '#ffffff');
  // sneakers' stripe
  // orange jersey with number 10
  c.fillStyle = '#ff7f11'; c.beginPath(); c.moveTo(-17, -44); c.lineTo(-8, -46); c.quadraticCurveTo(4, -38, 14, -46); c.lineTo(20, -42); c.lineTo(19, -12); c.quadraticCurveTo(0, -6, -20, -12); c.closePath(); c.fill();
  c.fillStyle = '#fff'; c.font = 'bold 13px "Trebuchet MS", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('10', 6, -26);
  line(c, -18, -42, -6, -44, '#fff', 1.5);
  // headband and whistle
  c.fillStyle = '#fff'; c.fillRect(-16, -55, 32, 5); c.fillStyle = '#e63946'; c.fillRect(-16, -53.5, 32, 2);
  line(c, 2, -44, 12, -36, '#2a6fdb', 1.2); ell(c, 13, -35, 3, 2.2, '#c0c7cf');
  eye(c, 9, -45, 5.8, p);
  line(c, 4, -52, 15, -51, '#0f1730', 2.2);
  poly(c, [[17, -41], [30, -38], [17, -34]], '#f28c28');
  const a = p.atk ? limbAngle(p) : 0.3 + Math.sin(p.t * 0.1) * 0.1;
  flipper(c, -3, -38, a, 6.5, 15, '#18223f'); c.save(); c.translate(-3, -38); c.rotate(a); c.fillStyle = '#e63946'; c.fillRect(-6, 12, 12, 4); c.restore();
  c.restore();
  line(c, -14, -3, -2, -3, '#2a6fdb', 1.5); line(c, 4, -3, 16, -3, '#2a6fdb', 1.5);
}

// ===================== moves =====================
Object.assign(SPECIALS, {
  crow(f) { // Platte Tys: the rooster crows so loud that foes get dizzy
    return {
      dur: 30, update(f, t) {
        f.vx *= 0.8;
        if (t !== 10) return;
        tone(700, 0.12, 'square', 0.05, 300); setTimeout(() => tone(1000, 0.3, 'square', 0.05, -400), 120);
        fx(f, { x: f.x + f.facing * 30, y: f.y - 62, vx: f.facing * 6, life: 18, r: 30, pierce: true, dmg: 4, kb: 3, growth: 0.03, ang: 30, stun: 34, stunText: 'Cock-a-doodle!',
          drawFn(c, p) { c.globalAlpha = Math.min(1, p.life / 8); [0, 1, 2].forEach(k => { c.beginPath(); c.arc(-Math.sign(p.vx) * 14, 0, 10 + k * 8 + p.t % 5, -0.9, 0.9); c.strokeStyle = k === 1 ? '#d62828' : '#f2c14e'; c.lineWidth = 3.5 - k; c.stroke(); }); } });
      }, box: () => null, ctrl: true, cool: 44
    };
  },
  raygun(f) { // Hey man!: a shrink ray; whoever it hits turns tiny for a few seconds
    return {
      dur: 24, update(f, t) {
        if (t !== 7) return;
        tone(1400, 0.15, 'square', 0.04, -900); tone(600, 0.25, 'sine', 0.03, -350);
        fx(f, { x: f.x + f.facing * 26, y: f.y - 24, vx: f.facing * 12, life: 50, r: 10, dmg: 4, kb: 3, growth: 0.04, ang: 20,
          onHit: o => { o.shrink = o.shrinkMax = SHRINK_T; floatText(o.x, o.y - o.h - 20, 'Tiny!', '#b8f25c'); tone(1800, 0.3, 'sine', 0.04, -1500); },
          drawFn(c, p) {
            const s = Math.sign(p.vx) || 1; c.lineCap = 'round'; line(c, -s * 22, 0, 0, 0, 'rgba(184,242,92,.45)', 10);
            [0, 1, 2].forEach(k => { c.beginPath(); c.ellipse(-s * k * 8, 0, 2 + k * 1.5, 4 + k * 2.5, 0, 0, Math.PI * 2); c.strokeStyle = '#e9ffb8'; c.lineWidth = 2; c.stroke(); });
          } });
      }, box: () => null, ctrl: true, cool: 70
    };
  },
  noodle(f) { // Artis: swings his microphone out on its long cord; whoever it hits is invited onto the show (pulled in)
    return {
      dur: 34, sub: 'noodle', update(f, t) { f.vx *= 0.7; if (t === 9) { sfx.swing(); tone(900, 0.06, 'square', 0.03); } },
      box: t => t >= 10 && t < 17 ? { ox: 100, oy: -84, w: 64, h: 30, dmg: 8, kb: 4, growth: 0.06, ang: 30,
        onHit: o => { o.vx = Math.sign(f.x - o.x) * 9; o.vy = -3; o.hitstun = Math.max(o.hitstun, 18); floatText(o.x, o.y - o.h - 20, 'Come on down!', '#d62828'); } } : null, ctrl: false, cool: 28
    };
  },
  eggtoss(f) { // Cpt. Dodo: throws a dodo egg in an arc; where it lands a chick hatches and waddles off to peck foes
    return {
      dur: 26, update(f, t) {
        if (t !== 8) return;
        sfx.throw(); capOwned(f, 'chick', 2);
        fx(f, { kind: 'chick', x: f.x + f.facing * 20, y: f.y - 50, vx: f.facing * 7, vy: -6, g: 0.35, life: 300, r: 11, dmg: 8, kb: 5.5, growth: 0.1, ang: 45, dir: f.facing,
          onHit: () => tone(1300, 0.05, 'square', 0.04),
          upd(p) {
            if (!p.hatched) {
              if (!settle(p, 10)) return;
              Object.assign(p, { hatched: p.t || 1, dmg: 5, kb: 5, growth: 0.09, ang: 65, r: 12 });
              noise(0.08, 0.12, 3000); tone(1500, 0.08, 'triangle', 0.04); setTimeout(() => tone(1800, 0.08, 'triangle', 0.04), 90);
              burst(p.x, p.y, '#f6f0e0', 8, 2, 3);
              return;
            }
            const s = p.floor;
            if (!STAGE.all.includes(s)) { p.life = 0; return; } // its floor was a temporary platform that went away
            if (p.t - p.hatched < 14) return; // still shaking off the shell
            const o = nearestFoe(p.owner);
            if (o && Math.abs(o.x - p.x) > 6) p.dir = Math.sign(o.x - p.x);
            p.x = Math.max(s.x1 + 8, Math.min(s.x2 - 8, p.x + p.dir * 2.3));
          },
          drawFn(c, p) {
            const A = Math.min(1, p.life / 15); c.globalAlpha = A;
            if (!p.hatched) { c.rotate(p.t * 0.15 * p.dir); ell(c, 0, 0, 8, 10.5, '#f6f0e0'); ell(c, -2, -3, 2, 1.6, '#c9b99a'); ell(c, 3, 2, 1.6, 1.3, '#c9b99a'); return; }
            const age = p.t - p.hatched, w = age >= 14 ? Math.sin(p.t * 0.5) : Math.sin(age * 2) * 0.4, hop = -Math.abs(w) * 2;
            c.scale(p.dir, 1);
            if (age < 30) { c.globalAlpha = A * (1 - age / 30); ell(c, -10, 8, 6, 3, '#f6f0e0'); ell(c, 10, 8, 6, 3, '#f6f0e0'); c.globalAlpha = A; } // the shell halves
            line(c, -3, 6, -3 - w * 2, 10, '#e9a23b', 2); line(c, 3, 6, 3 + w * 2, 10, '#e9a23b', 2);
            poly(c, [[-4, -3 + hop], [-13, 6 + hop], [-3, 5 + hop]], '#2a6fdb'); // a tiny hero cape
            ell(c, 0, 1 + hop, 8, 7.5, '#d62828'); ell(c, 2, 3 + hop, 4.5, 4, '#f28482');
            ell(c, 3, -2 + hop, 1.6, 1.8, '#111'); ell(c, 3.4, -2.6 + hop, 0.6, 0.6, '#fff');
            poly(c, [[6, -2 + hop], [12, 0 + hop], [6, 2 + hop]], '#e9c46a');
          } });
      }, box: () => null, ctrl: true, cool: 34
    };
  },
  nibble(f) { // Simo: lots of tiny bites, finished with a big chomp; every bite nibbles back 1% of his own damage
    const heal = () => {
      if (f.dmg <= 0) return;
      f.dmg = Math.max(0, f.dmg - 1);
      parts.push({ x: f.x + (Math.random() - 0.5) * 16, y: f.y - f.h - 4, vx: 0, vy: -2.4, life: 22, max: 22, col: '#7ddc6f', size: 3.5, type: 'dot' });
    };
    return {
      dur: 30, multi: 4, update(f, t) { f.vx *= 0.8; if (t % 4 === 0 && t < 26) tone(900 + Math.random() * 300, 0.03, 'square', 0.03); },
      box: t => t >= 4 && t < 24 ? { ox: 26, oy: -14, w: 34, h: 26, dmg: 1, kb: 1.5, growth: 0, ang: 30, onHit: heal } : t >= 24 && t < 28 ? { ox: 28, oy: -14, w: 38, h: 30, dmg: 4, kb: 5, growth: 0.08, ang: 40, onHit: heal } : null, ctrl: false, cool: 24
    };
  },
  chainpunch(f) { // Hope (Kung-Fu): Wing Chun chain punches, a fast straight line of little punches, then a palm that pushes
    return {
      dur: 34, multi: 3, anim: 'chain', update(f, t) {
        f.vx *= 0.75; if (!f.ground) f.vy = Math.min(f.vy, 1);
        if (t >= 4 && t < 24 && t % 3 === 1) {
          sfx.swing();
          parts.push({ x: f.x + f.facing * (30 + Math.random() * 10), y: f.y - 34 + (Math.random() - 0.5) * 14, vx: f.facing * 2, vy: 0, life: 6, max: 6, col: '#ffffff', size: 3, type: 'streak' });
        }
        if (t === 25) { this.hit.clear(); tone(300, 0.15, 'square', 0.05, -100); ring(f.x + f.facing * 36, f.y - 34, '#8fd3ff', 30); }
      },
      box: t => t >= 4 && t < 24 ? { ox: 32, oy: -34, w: 40, h: 26, dmg: 1, kb: 1.2, growth: 0, ang: 20 } : t >= 25 && t < 29 ? { ox: 36, oy: -34, w: 46, h: 34, dmg: 5, kb: 6.5, growth: 0.1, ang: 30 } : null, ctrl: false, cool: 26
    };
  },
  soccer(f) { // Pongo: a football that bounces along the floor; hit it again with any attack to blast it back out, harder every time
    return {
      dur: 26, update(f, t) {
        if (t !== 8) return;
        noise(0.08, 0.12, 1500); tone(200, 0.08, 'square', 0.04);
        capOwned(f, 'ball', 1);
        fx(f, { kind: 'ball', x: f.x + f.facing * 24, y: f.y - 12, vx: f.facing * 9, vy: -3, g: 0.45, roll: true, life: 300, r: 11, dmg: 7, kb: 5, growth: 0.09, ang: 35, kicks: 0, kickCd: 0,
          upd(p) {
            const o = p.owner, a = o.act, b = a && a.box && !o.dead ? a.box(a.t) : null;
            if (p.kickCd > 0) p.kickCd--;
            else if (b && !b.grab) {
              const r = boxWorld(o, b);
              if (p.x > r.x - p.r && p.x < r.x + r.w + p.r && p.y > r.y - p.r && p.y < r.y + r.h + p.r) {
                p.kickCd = 14; p.kicks++; p.hitSet = new Set(); p.life = Math.max(p.life, 180);
                p.dmg = Math.min(15, 7 + p.kicks * 2); p.kb = Math.min(8, 5 + p.kicks * 0.6);
                p.vx = o.facing * (11 + Math.min(4, p.kicks)); p.vy = a.kind === 'up' || a.kind === 'upspc' ? -14 : -6;
                noise(0.08, 0.15, 1500); tone(260 + p.kicks * 40, 0.08, 'square', 0.05); ring(p.x, p.y, '#ff7f11', 26 + p.kicks * 4);
                if (p.kicks === 3) floatText(p.x, p.y - 24, 'GOLAZO!', '#ff7f11');
              }
            }
            if (Math.abs(p.vx) < 2.5 && Math.abs(p.vy) < 1.5) p.hitSet = new Set(game.fighters); // a ball lying still doesn't hurt
          },
          drawFn(c, p) {
            if (p.life < 30 && p.life % 6 < 3) c.globalAlpha = 0.45;
            c.rotate(p.x * 0.09); ell(c, 0, 0, 10, 10, '#ffffff'); c.strokeStyle = '#1d2340'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 10, 0, Math.PI * 2); c.stroke(); poly(c, [[0, -4], [4, -1], [2.5, 4], [-2.5, 4], [-4, -1]], '#1d2340');
            if (p.kicks) { c.globalAlpha = 0.35; c.beginPath(); c.arc(0, 0, 13, 0, Math.PI * 2); c.strokeStyle = '#ff7f11'; c.lineWidth = 2 + p.kicks; c.stroke(); }
          } });
      }, box: () => null, ctrl: true, cool: 30
    };
  }
});
['crow', 'raygun', 'eggtoss', 'soccer'].forEach(k => RANGED.add(k));
Object.assign(SPC_DESC, {
  crow: 'The rooster crows so loudly that nearby foes get dizzy',
  raygun: 'A shrink ray: foes it hits turn tiny for 5 seconds. Tiny fighters hit softer and fly further',
  noodle: 'Swings his microphone out on its long cord. If it hits: "Come on down!" and the guest is pulled in close',
  eggtoss: 'Throws a dodo egg in an arc. Where it lands a chick hatches and waddles off to peck foes',
  nibble: 'A flurry of tiny bites and a big chomp. Every bite that lands heals Simo by 1%',
  chainpunch: 'Kung-Fu chain punches: a fast line of little punches, finished with a palm strike that pushes',
  soccer: 'Kicks a football that bounces along the floor. Hit it again with any attack to blast it back out, harder every time'
});
// helpers for the moves above
const SHRINK_T = 300;

Object.assign(UPS, {
  owllift(f) { // the owl flaps and lifts the whole stack
    return {
      dur: 42, multi: 8, sub: 'owllift', update(f, t) {
        if (t === 2) tone(500, 0.2, 'sine', 0.05, 300);
        if (t >= 2 && t < 34) { f.vy = -7.6; f.vx = f.facing * 1.5; if (t % 8 === 2) sfx.jump(); }
      }, box: t => t >= 2 && t < 34 ? { ox: 0, oy: -100, w: 50, h: 30, dmg: 2, kb: 3, growth: 0.02, ang: 85 } : t >= 34 && t < 38 ? { ox: 0, oy: -96, w: 60, h: 40, dmg: 6, kb: 6, growth: 0.09, ang: 85 } : null, ctrl: true
    };
  },
  ufohop(f) { // a mini UFO appears underneath and zooms up
    return {
      dur: 36, multi: 6, update(f, t) {
        if (t === 2) { tone(600, 0.35, 'sine', 0.05, 900); fx(f, { life: 28, upd: follow(f, 0, 4), drawFn(c, p) { c.globalAlpha = Math.min(1, p.life / 6); ell(c, 0, 0, 22, 6, '#c0c7cf'); ell(c, 0, -4, 10, 6, 'rgba(184,242,92,.8)'); [-12, 0, 12].forEach(x => ell(c, x, 2, 2, 2, (p.t >> 2) % 2 ? '#ffd23f' : '#e63946')); } }); }
        if (t >= 3 && t < 27) { f.vy = -8.6; f.vx = f.facing * 2; }
      }, box: t => t >= 3 && t < 27 ? { ox: 0, oy: 6, w: 50, h: 20, dmg: 3, kb: 3.5, growth: 0.03, ang: 90 } : null, ctrl: true
    };
  },
  stilts(f) { // Artis makes his Grand Entrance: a spotlight, confetti, and those long legs launch him up
    return {
      dur: 34, update(f, t) {
        if (t === 1) fx(f, { x: f.x, y: f.y, life: 26, drawFn(c, p) { c.globalAlpha = 0.3 * Math.min(1, p.life / 8); c.fillStyle = '#fff6c4'; c.beginPath(); c.moveTo(-10, -260); c.lineTo(10, -260); c.lineTo(46, 0); c.lineTo(-46, 0); c.closePath(); c.fill(); } });
        if (t === 4) {
          sfx.up(); f.vy = -17; f.vx = f.facing * 2.5;
          ['#e63946', '#f4b41a', '#2a9d58', '#2a6fdb', '#ffffff'].forEach(col => burst(f.x, f.y - 20, col, 4, 4, 3));
          EMOTE_SND.jingle(1);
        }
      },
      box: t => t >= 4 && t < 10 ? { ox: 0, oy: 0, w: 40, h: 50, dmg: 7, kb: 5.5, growth: 0.08, ang: -70 } : t >= 10 && t < 20 ? { ox: 0, oy: -118, w: 40, h: 36, dmg: 6, kb: 6, growth: 0.08, ang: 85 } : null, ctrl: true
    };
  },
  cantfly(f) { // dodos can't fly... three desperate flaps
    return {
      dur: 42, update(f, t) {
        if (t === 3 || t === 15 || t === 27) { this.hit.clear(); f.vy = -10.6; f.vx = f.facing * 2; sfx.jump(); burst(f.x, f.y - 30, '#d62828', 5, 2, 3); }
        if (t === 3) floatText(f.x, f.y - f.h - 20, 'I CAN FLY!', '#2a6fdb');
        if (t === 30) floatText(f.x, f.y - f.h - 20, '...sort of', '#6b7280');
      }, box: t => (t >= 3 && t < 9) || (t >= 15 && t < 21) || (t >= 27 && t < 33) ? { ox: 6, oy: -40, w: 64, h: 44, dmg: 4, kb: 4.5, growth: 0.06, ang: 75 } : null, ctrl: true
    };
  },
  scramble(f) { // Simo scrambles straight up, clawing
    return {
      dur: 30, multi: 5, update(f, t) { if (t >= 3 && t < 22) { f.vy = -10.4; f.vx = f.facing * 1; if (t % 3 === 0) tone(1200, 0.03, 'square', 0.02); } },
      box: t => t >= 3 && t < 20 ? { ox: 8, oy: -30, w: 36, h: 40, dmg: 2, kb: 3, growth: 0.02, ang: 80 } : t >= 20 && t < 24 ? { ox: 8, oy: -34, w: 42, h: 42, dmg: 5, kb: 5.5, growth: 0.08, ang: 80 } : null, ctrl: true
    };
  },
  risingdragon(f) { // Hope (Kung-Fu): a spinning flying uppercut, a red-and-gold dragon of air swirls around him
    return {
      dur: 38, multi: 6, anim: 'dragon', update(f, t) {
        if (t === 3) { sfx.up(); tone(700, 0.3, 'triangle', 0.05, 500); f.vy = -15.5; f.vx = f.facing * 3; }
        if (t >= 3 && t < 24 && t % 2 === 0) { const a = t * 0.7; parts.push({ x: f.x + Math.cos(a) * 26, y: f.y - 30 + Math.sin(a) * 10, vx: 0, vy: 2, life: 14, max: 14, col: t % 4 ? '#d62828' : '#f4b41a', size: 4, type: 'dot' }); }
        if (t === 22) { this.hit.clear(); ring(f.x, f.y - 40, '#d62828', 50); }
      },
      box: t => t >= 3 && t < 20 ? { ox: 8, oy: -40, w: 64, h: 70, dmg: 2, kb: 3, growth: 0.02, ang: 82, both: true } : t >= 22 && t < 26 ? { ox: 10, oy: -50, w: 60, h: 50, dmg: 7, kb: 7, growth: 0.11, ang: 80 } : null, ctrl: true
    };
  },
  polevault(f) { // Pongo plants a pole and vaults up and forward
    return {
      dur: 38, update(f, t) {
        if (t === 1) fx(f, { x: f.x + f.facing * 30, y: f.y, face: f.facing, life: 22, drawFn(c, p) { c.globalAlpha = Math.min(1, p.life / 6); const a = Math.min(1, p.t / 8) * 1.1; c.rotate(-p.face * (0.5 - a)); line(c, 0, 0, 0, -110, '#e9c46a', 3.5); } });
        if (t < 8) { f.vx *= 0.7; f.vy = Math.min(f.vy, 1); }
        if (t === 8) { sfx.boing(); f.vy = -17.4; f.vx = f.facing * 6.5; }
      }, box: t => t >= 8 && t < 18 ? { ox: 10, oy: -30, w: 50, h: 50, dmg: 8, kb: 6, growth: 0.09, ang: 70 } : null, ctrl: true
    };
  }
});
Object.assign(UP_DESC, {
  owllift: 'The owl flaps hard and lifts the whole stack up, bopping foes above',
  ufohop: 'Rides a mini UFO upward; foes under it get bumped',
  stilts: 'Grand Entrance: a spotlight, confetti, and his long legs launch him up; spikes foes below, then bonks foes above',
  cantfly: "Three desperate flaps (dodos can't really fly), each one hits",
  scramble: 'Scrambles straight up, clawing at foes on the way',
  risingdragon: 'Kung-Fu: a spinning flying uppercut with a dragon of air swirling around him; several hits, then a strong last one',
  polevault: 'Plants a pole and vaults up and forward'
});

Object.assign(SIDE_SPC, {
  plattetys: { name: 'Zebra Stampede', desc: 'The zebra gallops the whole tower forward, then bucks out to both sides at once', make(f) {
    return { dur: 40, anim: 'stampede', update(f, t) {
        if (t < 6) { f.vx *= 0.6; return; }
        if (t < 24) { f.vx = f.facing * 8.5; if (t % 4 === 0) { burst(f.x - f.facing * 14, f.y, '#c8b890', 2, 1.5, 3); tone(140 + (t % 8) * 20, 0.04, 'square', 0.03); } }
        else f.vx *= 0.7;
        if (t === 26) { this.hit.clear(); sfx.swing(); noise(0.1, 0.08, 1200); }
      },
      box: t => t >= 6 && t < 24 ? { ox: 22, oy: -36, w: 44, h: 40, dmg: 5, kb: 4.5, growth: 0.05, ang: 45 } : t >= 26 && t < 32 ? { ox: 0, oy: -38, w: 100, h: 30, dmg: 10, kb: 7, growth: 0.12, ang: 40, both: true } : null, ctrl: false, cool: 34 };
  } },
  heyman: { name: 'Tractor Beam', desc: 'A green beam that pulls foes in close', make(f) {
    return { dur: 36, update(f, t) {
        f.vx *= 0.6;
        if (t === 6) { tone(300, 0.4, 'sine', 0.05, 500); fx(f, { life: 20, upd: follow(f, 0, -24), drawFn(c, p) { c.scale(p.face, 1); c.globalAlpha = 0.45 * Math.min(1, p.life / 6); c.fillStyle = '#b8f25c'; c.beginPath(); c.moveTo(16, -6); c.lineTo(130, -26); c.lineTo(130, 26); c.lineTo(16, 6); c.closePath(); c.fill(); } }); }
      },
      box: t => t >= 8 && t < 24 ? { ox: 74, oy: -24, w: 110, h: 44, dmg: 3, kb: 1, growth: 0, ang: 10, onHit: o => { o.vx = Math.sign(f.x - o.x) * 8; o.vy = -2; o.hitstun = Math.max(o.hitstun, 16); } } : null, ctrl: false, cool: 40 };
  } },
  artis: { name: 'Cue Cards', desc: 'Flings three of his cue cards in a spread: LAUGH, CLAP and WOW!', make(f) {
    return { dur: 28, anim: 'cards', update(f, t) {
        f.vx *= 0.7;
        if (t !== 8) return;
        sfx.throw(); noise(0.08, 0.05, 3000);
        ['LAUGH', 'CLAP', 'WOW!'].forEach((word, i) => fx(f, { x: f.x + f.facing * 30, y: f.y - 90, vx: f.facing * (9 - i * 0.6), vy: -2.6 + i * 2.2, g: 0.04, life: 55, r: 11, dmg: 4, kb: 3.5, growth: 0.05, ang: 35, word, spin: (i - 1) * 0.12,
          drawFn(c, p) {
            c.rotate(p.spin * p.t * 0.3); c.globalAlpha = Math.min(1, p.life / 8);
            c.fillStyle = '#fffaf1'; c.strokeStyle = '#1d2340'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(-14, -9, 28, 18, 3); c.fill(); c.stroke();
            c.fillStyle = '#d62828'; c.font = 'bold 7.5px "Trebuchet MS", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.word, 0, 0.5);
          } }));
      }, box: () => null, ctrl: false, cool: 30 };
  } },
  cptdodo: { name: 'Super Dash', desc: 'Flies forward fist first like a real superhero; while he flies, hits can\'t knock him back', make(f) {
    return { dur: 34, update(f, t) {
        if (t < 6) { f.vx *= 0.5; f.vy = Math.min(f.vy, 1); return; }
        if (t < 22) {
          f.vx = f.facing * 12; f.vy = 0; f.armor = Math.max(f.armor || 0, 2);
          if (t % 2 === 0) parts.push({ x: f.x - f.facing * 20, y: f.y - 30 + (Math.random() - 0.5) * 20, vx: -f.facing * 3, vy: 0, life: 10, max: 10, col: t % 4 ? '#2a6fdb' : '#f4b41a', size: 3, type: 'streak' });
        }
        else f.vx *= 0.8;
      },
      box: t => t >= 6 && t < 22 ? { ox: 30, oy: -34, w: 50, h: 40, dmg: 11, kb: 7, growth: 0.13, ang: 35 } : null, ctrl: false, cool: 36 };
  } },
  simo: { name: 'Scurry', desc: 'Darts forward between legs: attacks pass right through him, and foes he runs past trip up', make(f) {
    return { dur: 26, update(f, t) {
        if (t >= 3 && t < 16) {
          f.vx = f.facing * 14; f.inv = Math.max(f.inv, 2);
          if (t % 2) parts.push({ x: f.x - f.facing * 14, y: f.y - 4, vx: 0, vy: -0.5, life: 10, max: 10, col: '#c8b890', size: 3, type: 'dot' });
        } else f.vx *= 0.7;
      },
      box: t => t >= 3 && t < 16 ? { ox: 4, oy: -14, w: 44, h: 28, dmg: 6, kb: 5, growth: 0.07, ang: 80 } : null, ctrl: false, cool: 26 };
  } },
  hope: { name: 'Crane Kick', desc: 'Kung-Fu: hops up on one leg like a crane, wings raised, then snaps a strong flying kick forward', make(f) {
    return { dur: 36, anim: 'crane', update(f, t) {
        if (t < 10) { f.vx *= 0.6; if (t === 2 && f.ground) { f.vy = -6; f.ground = null; } }
        if (t === 10) { sfx.swing(); tone(500, 0.1, 'square', 0.04, 300); f.vx = f.facing * 9; f.vy = Math.min(f.vy, -2); }
        if (t > 18) f.vx *= 0.85;
      },
      box: t => t >= 10 && t < 16 ? { ox: 34, oy: -20, w: 46, h: 28, dmg: 12, kb: 7.5, growth: 0.13, ang: 38 } : null, ctrl: false, cool: 34 };
  } },
  pongo: { name: 'Tennis Smash', desc: 'Swings a racket: hits hard and sends projectiles straight back', make(f) {
    return { dur: 30, update(f, t) {
        f.vx *= 0.7;
        if (t === 6) fx(f, { life: 14, upd: follow(f, 0, -40), drawFn(c, p) { c.scale(p.face, 1); c.rotate(-1.2 + Math.min(1, p.t / 5) * 2); line(c, 0, 0, 22, 0, '#1d2340', 3); c.beginPath(); c.ellipse(34, 0, 13, 9, 0, 0, Math.PI * 2); c.strokeStyle = '#e63946'; c.lineWidth = 3; c.stroke(); } });
        if (t === 9) sfx.swing();
        if (t >= 9 && t < 14) projs.forEach(q => {
          if (q.owner === f || !q.r || q.type === 'blast' || Math.abs(q.x - (f.x + f.facing * 40)) > 50 || Math.abs(q.y - (f.y - 40)) > 50) return;
          q.owner = f; q.vx = f.facing * Math.max(8, Math.abs(q.vx) * 1.3); q.vy = Math.min(q.vy, 0); q.hitSet = new Set(); q.life = Math.max(q.life, 60);
          tone(1500, 0.08, 'square', 0.05); floatText(q.x, q.y - 20, 'RETURN!', '#e63946');
        });
      },
      box: t => t >= 9 && t < 14 ? { ox: 44, oy: -40, w: 58, h: 50, dmg: 12, kb: 7.5, growth: 0.13, ang: 30 } : null, ctrl: false, cool: 32 };
  } }
});

Object.assign(DOWN_SPC, {
  plattetys: { name: 'Stack Topple', desc: 'TIMBER! The whole tower falls forward onto foes, then springs back up and pops them into the air', make(f) {
    return { dur: 44, anim: 'topple', update(f, t) {
        f.vx *= 0.6;
        if (t === 4) floatText(f.x, f.y - f.h - 20, 'TIMBER!', '#8b5e3c');
        if (t === 13) { sfx.boom(); shake = Math.max(shake, 7); burst(f.x + f.facing * 70, f.y, '#c8b890', 10, 3, 4); }
        if (t === 30) { this.hit.clear(); sfx.boing(); }
      },
      box: t => t >= 10 && t < 17 ? { ox: 62, oy: -22, w: 104, h: 44, dmg: 13, kb: 7.5, growth: 0.14, ang: 50 } : t >= 30 && t < 35 ? { ox: 40, oy: -60, w: 76, h: 64, dmg: 5, kb: 6, growth: 0.08, ang: 82 } : null, ctrl: false, cool: 44 };
  } },
  heyman: { name: 'Warp Zap', desc: 'Beams away and pops up right behind the nearest foe with an electric zap', make(f) {
    return { dur: 40, vanish: 12, update(f, t) {
        f.vx *= 0.5;
        if (t < 12) { f.vy = Math.min(f.vy, 0.5); f.inv = Math.max(f.inv, 2); }
        if (t === 1) { tone(900, 0.25, 'sine', 0.05, 900); ring(f.x, f.y - 24, '#b8f25c', 40); burst(f.x, f.y - 24, '#b8f25c', 10, 3, 3); }
        if (t !== 12) return;
        const o = nearestFoe(f), g = o && o.ground;
        if (g && !o.ledge && Math.abs(o.x - f.x) < 420 && Math.abs(o.y - f.y) < 260) { // only onto the floor the foe stands on
          const nx = o.x - (o.facing || 1) * (o.w / 2 + f.w / 2 + 4);
          if (nx > g.x1 + 4 && nx < g.x2 - 4) { f.x = nx; f.y = o.y; f.ground = g; f.vy = 0; f.vx = 0; f.facing = Math.sign(o.x - f.x) || f.facing; }
        }
        tone(1800, 0.2, 'sawtooth', 0.04, -1200); noise(0.2, 0.08, 4000); ring(f.x, f.y - 24, '#b8f25c', 60); burst(f.x, f.y - 24, '#b8f25c', 12, 4, 3);
      },
      box: t => t >= 13 && t < 19 ? { ox: 22, oy: -24, w: 70, h: 56, dmg: 8, kb: 6, growth: 0.1, ang: 40 } : null, ctrl: false, cool: 60 };
  } },
  artis: { name: 'Applause Break', desc: 'Lights up a big APPLAUSE sign: everyone close by has to stop and clap for a moment', make(f) {
    return { dur: 40, anim: 'applause', update(f, t) {
        f.vx *= 0.6; if (!f.ground) f.vy = Math.min(f.vy, 1.5);
        if (t === 4) fx(f, { life: 40, upd: follow(f, 0, -150), drawFn(c, p) { // the studio sign, blinking
          c.globalAlpha = Math.min(1, p.life / 6, p.t / 4); const on = (p.t >> 2) % 2;
          c.fillStyle = '#1d2340'; c.beginPath(); c.roundRect(-46, -12, 92, 24, 6); c.fill();
          c.fillStyle = on ? '#ff4d4d' : '#b02a2a'; c.font = 'bold 15px "Cooper Black", Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('APPLAUSE', 0, 1);
          for (let i = 0; i < 8; i++) ell(c, -40 + i * 11.4, -15, 1.6, 1.6, (i + (p.t >> 2)) % 2 ? '#ffd23f' : '#fff6c4');
        } });
        if (t !== 12) return;
        for (let k = 0; k < 6; k++) setTimeout(() => noise(0.05, 0.06, 2500 + Math.random() * 1500), k * 60); // the audience claps
        ring(f.x, f.y - 50, '#f4b41a', 110);
        fx(f, { type: 'blast', x: f.x, y: f.y - 50, life: 6, r: 110, pierce: true, landed: true, dmg: 4, kb: 2, growth: 0, ang: 80, stun: 45, stunText: 'Clap clap!' });
      }, box: () => null, ctrl: false, cool: 60 };
  } },
  cptdodo: { name: 'Hero Landing', desc: 'Slams down in a superhero landing; the shockwave launches foes', make(f) {
    return { dur: 44, update(f, t) {
        f.vx *= 0.7;
        if (t === 2 && f.ground) f.vy = -8;
        if (t > 6 && t < 16 && !f.ground) f.vy = Math.max(f.vy, 15);
        if (t !== 16) return;
        sfx.boom(); shake = Math.max(shake, 10); burst(f.x, f.y, '#c8b890', 14, 4, 4); ring(f.x, f.y - 8, '#f4b41a', 90);
        fx(f, { type: 'blast', x: f.x, y: f.y - 14, life: 6, r: 86, pierce: true, landed: true, dmg: 12, kb: 7.5, growth: 0.13, ang: 70 });
      }, box: () => null, ctrl: false, cool: 50 };
  } },
  simo: { name: 'Mousetrap', desc: 'Sets a mousetrap on the floor; it snaps the next foe who walks on it', make(f) {
    return { dur: 24, update(f, t) {
        f.vx *= 0.6;
        if (t !== 8) return;
        const x = f.x + f.facing * 34, s = floorUnder(x, f.y - 4);
        if (!s) return;
        capOwned(f, 'trap', 1); tone(700, 0.05, 'square', 0.04);
        fx(f, { kind: 'trap', x, y: s.y - 4, trap: true, landed: true, life: 420, r: 18, dmg: 9, kb: 6, growth: 0.1, ang: 80,
          onHit: o => { noise(0.08, 0.2, 2500); floatText(o.x, o.y - o.h - 20, 'SNAP!', '#e63946'); },
          drawFn(c, p) { c.fillStyle = '#c8955c'; c.fillRect(-14, -3, 28, 6); line(c, -10, -3, 10, -8, '#c0c7cf', 2); ell(c, 4, -4, 3, 2, '#f4d35e'); } });
      }, box: () => null, ctrl: false, cool: 60 };
  } },
  hope: { name: 'Mantis Parry', desc: 'Kung-Fu: the praying mantis stance. If hit while braced, he parries and strikes right back', make(f) {
    return { dur: 40, anim: 'mantis', update(f, t) { f.vx *= 0.6; if (!f.ground) f.vy = Math.min(f.vy, 2); if (t === 3) { ring(f.x, f.y - 30, '#8fd3ff', 40); tone(900, 0.08, 'triangle', 0.04); } },
      counter(f, h, atk) {
        if (this.t < 3 || this.t >= 22) return false;
        f.facing = Math.sign(atk.x - f.x) || f.facing;
        tone(1200, 0.1, 'square', 0.05); ring(f.x, f.y - 30, '#ffffff', 60); floatText(f.x, f.y - f.h - 30, 'Parry!', '#2a6fdb');
        hitDirect(atk, f, { dmg: Math.round(h.dmg * 1.2) + 5, kb: 7.5, growth: 0.14, ang: 40 }, f.facing);
        f.inv = 14; f.act = null; f.cool = Math.round(40 * COOL_SCALE);
        return true;
      }, box: () => null, ctrl: false, cool: 40 };
  } },
  pongo: { name: 'Slam Dunk', desc: 'Jumps up and dunks downward: spikes foes in the air, bounces them on the floor', make(f) {
    return { dur: 46, update(f, t) {
        if (t === 2) { f.vy = f.ground ? -11 : -4; sfx.jump(); }
        if (t >= 14 && !this.slam) { f.vy = Math.max(f.vy, 14); f.vx *= 0.9; }
        if (t >= 14 && f.ground && !this.slam) {
          this.slam = true; sfx.boom(); shake = Math.max(shake, 6); ring(f.x, f.y - 6, '#ff7f11', 60);
          fx(f, { type: 'blast', x: f.x, y: f.y - 12, life: 6, r: 58, pierce: true, landed: true, dmg: 8, kb: 6, growth: 0.1, ang: 78 });
        }
      },
      box: t => t >= 14 && t < 40 ? { ox: 8, oy: 0, w: 48, h: 36, dmg: 11, kb: 6, growth: 0.11, ang: -75 } : null, ctrl: true, cool: 44 };
  } }
});

// ===================== the fighters =====================
// all seven are secret fighters: the unlock rules are in recordMatch (menu.js)
const sk = list => list.map(([name, f, dot]) => ({ name, f, dot }));
const NEW_FIGHTERS = [
  { id: 'plattetys', name: 'Platte Tys', tag: 'Four plushies, one tower', color: '#6a4c93', accent: '#f2c14e', draw: drawPlatteTys,
    w: 40, h: 96, weight: 0.95, speed: 4.2, airSpeed: 4.0, jump: 12.8, airJumps: 1, fall: 0.6, pscale: 0.82,
    special: 'crow', upSpecial: 'owllift', specialName: 'Rooster Crow', upName: 'Owl Lift', jabName: 'Penguin Pat', sideName: 'Zebra Kick',
    stats: { power: 3, speed: 2, weight: 3 }, lock: { key: 'plattetys', text: 'Win a match with Owen' },
    atk: { fwd: A(30, -20, 40, 30, 7, 5, 0.11, 38, 4, 4, 10), side: A(42, -40, 54, 34, 10, 6.5, 0.13, 34, 8, 5, 15), up: A(4, -104, 56, 34, 8, 6.5, 0.12, 88, 5, 4, 12), down: A(2, -2, 44, 30, 9, 5.5, 0.1, -70, 6, 5, 14, true) },
    skins: sk([['Classic', 'none', '#6a4c93'], ['Rainbow', 'hue-rotate(150deg) saturate(1.4)', '#4fc3f7'], ['Night', 'brightness(.65) contrast(1.2)', '#3b3b55'], ['Sparkle', 'saturate(1.6) brightness(1.1)', '#ff8fab']]) },
  { id: 'heyman', name: 'Hey man!', tag: 'Came in peace. Mostly.', color: '#8e5cd9', accent: '#b8f25c', draw: drawHeyMan,
    w: 42, h: 46, weight: 0.78, speed: 5.4, airSpeed: 5.0, jump: 13.6, airJumps: 2, fall: 0.5,
    special: 'raygun', upSpecial: 'ufohop', specialName: 'Shrink Ray', upName: 'UFO Hop', jabName: 'Zap Poke', sideName: 'Antenna Whip',
    stats: { power: 2, speed: 4, weight: 1 }, lock: { key: 'heyman', text: 'Finish 10 matches' },
    atk: { fwd: A(28, -24, 36, 28, 5, 4.5, 0.1, 40, 3, 3, 8), side: A(38, -26, 50, 30, 8, 6, 0.12, 34, 6, 4, 12), up: A(2, -58, 44, 30, 6, 6, 0.11, 88, 4, 4, 10), down: A(2, -2, 40, 28, 7, 5, 0.1, -70, 5, 5, 12, true) },
    skins: sk([['Classic', 'none', '#8e5cd9'], ['Martian', 'hue-rotate(-110deg)', '#e05a47'], ['Neptune', 'hue-rotate(-50deg)', '#4f7be0'], ['Glow', 'hue-rotate(130deg) saturate(1.4)', '#5cd97a']]) },
  { id: 'artis', name: 'Artis', tag: 'Late-night talk show host', color: '#7b8089', accent: '#e63946', draw: drawArtis,
    w: 34, h: 110, weight: 0.92, speed: 4.6, airSpeed: 4.0, jump: 13.0, airJumps: 1, fall: 0.6, pscale: 0.72,
    special: 'noodle', upSpecial: 'stilts', specialName: 'Come On Down!', upName: 'Grand Entrance', jabName: 'Mic Tap', sideName: 'Desk Slap',
    stats: { power: 3, speed: 3, weight: 2 }, lock: { key: 'artis', text: 'Land 25 KOs in total' },
    atk: { fwd: A(46, -70, 56, 26, 6, 4.5, 0.1, 35, 5, 4, 11), side: A(62, -60, 80, 30, 9, 6, 0.12, 30, 9, 5, 16), up: A(4, -128, 56, 34, 8, 6, 0.12, 88, 6, 4, 13), down: A(2, -2, 46, 40, 9, 5.5, 0.1, -72, 7, 5, 14, true) },
    // grey has no colour to rotate, so the skins tint it first with sepia
    skins: sk([['Classic', 'none', '#b4b8bf'], ['Twilight', 'sepia(.6) hue-rotate(210deg) saturate(1.6)', '#8f7fc0'], ['Clay', 'sepia(.7) saturate(1.3)', '#b08a6a'], ['Shadow', 'brightness(.6) contrast(1.2)', '#4a4d55']]) },
  { id: 'cptdodo', name: 'Cpt. Dodo', tag: "Hero of the skies (can't fly)", color: '#d62828', accent: '#f4b41a', draw: drawCptDodo,
    w: 50, h: 66, weight: 1.15, speed: 4.4, airSpeed: 4.0, jump: 12.6, airJumps: 1, fall: 0.66,
    special: 'eggtoss', upSpecial: 'cantfly', specialName: 'Egg Toss', upName: "Can't Fly!", jabName: 'Beak Jab', sideName: 'Hero Punch',
    stats: { power: 4, speed: 2, weight: 4 }, lock: { key: 'cptdodo', text: 'Win a match on Koefort' },
    atk: { fwd: A(34, -50, 44, 30, 8, 5, 0.12, 38, 5, 4, 12), side: A(42, -36, 56, 36, 11, 7, 0.14, 32, 9, 5, 18), up: A(6, -76, 58, 36, 9, 6.5, 0.12, 86, 6, 4, 13), down: A(2, -2, 50, 30, 11, 6, 0.11, -75, 7, 5, 15, true) },
    skins: sk([['Classic', 'none', '#d62828'], ['Night Hero', 'hue-rotate(-140deg) brightness(.8)', '#3949ab'], ['Golden', 'sepia(.8) saturate(2.2) hue-rotate(5deg)', '#e0b33a'], ['Villain', 'hue-rotate(110deg) brightness(.75)', '#2e7d32']]) },
  { id: 'simo', name: 'Simo', tag: 'Small, grey and everywhere', color: '#9a9ca3', accent: '#f06a8a', draw: drawSimo,
    w: 38, h: 34, weight: 0.7, speed: 6.2, airSpeed: 5.2, jump: 13.8, airJumps: 2, fall: 0.62, pscale: 1.15,
    special: 'nibble', upSpecial: 'scramble', specialName: 'Nibble Frenzy', upName: 'Wall Scramble', jabName: 'Whisker Flick', sideName: 'Tail Lash',
    stats: { power: 1, speed: 5, weight: 1 }, lock: { key: 'simo', text: 'Win a match with Minnie or Mickey Mouse' },
    atk: { fwd: A(26, -16, 32, 24, 4, 4, 0.1, 40, 2, 3, 6), side: A(34, -16, 46, 24, 7, 5.5, 0.12, 34, 5, 4, 10), up: A(6, -44, 36, 28, 5, 5.5, 0.1, 88, 3, 4, 8), down: A(2, -2, 36, 24, 6, 4.5, 0.09, -70, 4, 4, 10, true) },
    skins: sk([['Classic', 'none', '#9a9ca3'], ['Lab White', 'brightness(1.5) saturate(.4)', '#eeeeee'], ['Sewer', 'sepia(.6) hue-rotate(40deg) saturate(1.4)', '#7f8a4a'], ['Cocoa', 'sepia(.9) saturate(1.5) brightness(.8)', '#8d5a3b']]) },
  { id: 'hope', name: 'Hope', tag: 'Kung-Fu penguin. Hope for Japan.', color: '#1b1f2e', accent: '#2a6fdb', draw: drawHope,
    w: 40, h: 64, weight: 1.0, speed: 5.0, airSpeed: 4.6, jump: 13.4, airJumps: 1, fall: 0.62,
    special: 'chainpunch', upSpecial: 'risingdragon', specialName: 'Chain Punch', upName: 'Rising Dragon', jabName: 'Wing Chun Punch', sideName: 'Snake Fist',
    stats: { power: 4, speed: 4, weight: 3 }, lock: { key: 'hope', text: 'Win a match on Cherry Heights' },
    atk: { fwd: A(30, -34, 40, 30, 6, 4.5, 0.1, 38, 3, 3, 8), side: A(42, -30, 54, 28, 10, 6.5, 0.13, 32, 6, 4, 13), up: A(6, -74, 50, 36, 8, 6.5, 0.12, 88, 4, 4, 10), down: A(2, -2, 44, 30, 10, 5.5, 0.1, -75, 5, 5, 13, true) },
    skins: sk([['Classic', 'none', '#2a6fdb'], ['Sunrise', 'hue-rotate(150deg) saturate(1.3)', '#e07a3a'], ['Shadow', 'brightness(.6) contrast(1.3)', '#3a3a48'], ['Jade', 'hue-rotate(-70deg) saturate(1.1)', '#2a9d58']]) },
  { id: 'pongo', name: 'Pongo', tag: 'Has never skipped leg day', color: '#ff7f11', accent: '#2a6fdb', draw: drawPongo, dotColor: '#ff7f11',
    w: 46, h: 62, weight: 1.02, speed: 5.3, airSpeed: 4.8, jump: 13.6, airJumps: 1, fall: 0.64,
    special: 'soccer', upSpecial: 'polevault', specialName: 'Power Shot', upName: 'Pole Vault', jabName: 'Quick Pass', sideName: 'Shoulder Charge',
    stats: { power: 3, speed: 4, weight: 3 }, lock: { key: 'pongo', text: 'Finish 20 matches' },
    atk: { fwd: A(30, -32, 40, 30, 6, 5, 0.1, 40, 4, 3, 9), side: A(36, -30, 50, 40, 9, 6.5, 0.13, 28, 6, 6, 13), up: A(4, -72, 54, 34, 8, 6.5, 0.12, 88, 5, 4, 11), down: A(2, -2, 42, 30, 9, 5.5, 0.1, -72, 6, 5, 13, true) },
    skins: sk([['Classic', 'none', '#ff7f11'], ['Home Kit', 'hue-rotate(190deg)', '#2a6fdb'], ['Away Kit', 'hue-rotate(110deg)', '#2a9d58'], ['Champion', 'sepia(.7) saturate(2) hue-rotate(10deg)', '#e0b33a']]) }
];
CHARS.push(...NEW_FIGHTERS);

// ===================== status effects from the moves above =====================
// Hey man!'s shrink ray: tiny fighters are drawn small, are harder to hit, hit softer and fly further.
const shrinkK = f => f.shrink > 0 ? 1 - 0.4 * Math.min(1, ((f.shrinkMax || SHRINK_T) - f.shrink) / 12, f.shrink / 12) : 1;
{
  const base = Fighter.prototype.update;
  Fighter.prototype.update = function (inp) {
    if (this.dead) { this.shrink = 0; }
    if (this.shrink > 0 && --this.shrink === 0) { sfx.poof(); burst(this.x, this.y - this.h / 2, '#b8f25c', 10, 3, 3); }
    base.call(this, inp);
  };
}
{
  const base = Fighter.prototype.hurtbox;
  Fighter.prototype.hurtbox = function () {
    if (!(this.shrink > 0)) return base.call(this);
    const k = shrinkK(this), w = this.w * k, h = this.h * k;
    return { x: this.x - w / 2, y: this.y - h, w, h };
  };
}
{
  const base = applyHit;
  applyHit = function (t, h, atk, dirX) {
    const mine = !!(atk && atk.shrink > 0), tiny = t.shrink > 0;
    if (!mine && !tiny) return base(t, h, atk, dirX);
    // change the hit in place (some projectiles' onHit needs the real object) and put it back afterwards
    const dmg = h.dmg, kb = h.kb, growth = h.growth;
    if (mine && h.dmg) { h.dmg = Math.max(1, Math.round(h.dmg * 0.6)); h.kb *= 0.8; }
    if (tiny) { h.kb *= 1.15; h.growth = (h.growth || 0) * 1.25; }
    try { return base(t, h, atk, dirX); } finally { h.dmg = dmg; h.kb = kb; h.growth = growth; }
  };
}
{
  const base = drawFighter;
  drawFighter = function (f) {
    if (f.dead) return base(f);
    const k = shrinkK(f);
    if (k < 1) { cx.save(); cx.translate(f.x, f.y); cx.scale(k, k); cx.translate(-f.x, -f.y); base(f); cx.restore(); }
    else base(f);
  };
}


;// ==================== chars8.js ====================
// ===== Secret fighter: Celeste, an orange owl astronomer =====
// she reads the sky: a shooting star that homes in on a foe, a telescope with a sweet spot at the tip,
// an orbit of little planets to fly up with, and a meteor shower called down in front of her
function celStar(c, x, y, r, col, rot) { // a five-pointed star
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = (rot || 0) - Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); c.fillStyle = col; c.fill();
}
function drawCeleste(c, p) {
  const fs = p.run ? Math.sin(p.t * 0.32) * 5 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.32)) * 3 : Math.sin(p.t * 0.06) * 1.2;
  const flow = (p.run || p.air ? 8 : 0) + Math.sin(p.t * 0.15) * 2;
  ell(c, -8 + fs, -3, 7, 3.5, '#f4b41a'); ell(c, 9 - fs, -3, 7, 3.5, '#f4b41a');
  c.save(); c.translate(0, bob);
  // starry night-blue cape
  c.beginPath(); c.moveTo(-6, -48); c.quadraticCurveTo(-30 - flow, -30, -26 - flow, -6); c.lineTo(-4, -10); c.closePath(); c.fillStyle = '#23306b'; c.fill();
  [[-17 - flow * 0.6, -26], [-21 - flow * 0.8, -13], [-12, -38]].forEach(([x, y], i) => celStar(c, x, y, 2.6, i === 1 ? '#ffffff' : '#ffd23f', p.t * 0.04 + i));
  // back wing (flaps in the air)
  const flap = p.air ? Math.sin(p.t * 0.5) * 0.6 : 0;
  flipper(c, -22, -36, 0.45 + flap, 7, 15, '#c8641a');
  // one round orange ball of an owl (head and body in one), with a pale, feathery chest
  ell(c, 0, -30, 26, 26, '#f28c28'); ell(c, 3, -18, 15, 11, '#ffd8a8');
  c.strokeStyle = 'rgba(200,100,26,.5)'; c.lineWidth = 1.2;
  for (let r = 0; r < 2; r++) for (let k = -1; k <= 1; k++) { c.beginPath(); c.arc(3 + k * 6 + (r % 2) * 3, -22 + r * 6, 2.8, 0.2, Math.PI - 0.2); c.stroke(); }
  // ear tufts, face disc, big eyes behind round golden glasses, beak
  poly(c, [[-15, -48], [-20, -62], [-6, -54]], '#c8641a'); poly(c, [[17, -48], [23, -62], [10, -54]], '#c8641a');
  ell(c, 3, -38, 17, 11.5, '#ffe7c7');
  eye(c, -4, -39, 5, p, '#2b3a8c'); eye(c, 10, -39, 5, p, '#2b3a8c');
  c.strokeStyle = '#c9a227'; c.lineWidth = 1.6;
  [-4, 10].forEach(x => { c.beginPath(); c.arc(x, -39, 6.6, 0, Math.PI * 2); c.stroke(); });
  poly(c, [[0, -34], [6, -34], [3, -27]], '#f4b41a');
  // a little pointed stargazer's hat with a crescent moon and a star on top
  poly(c, [[-9, -54], [15, -54], [5, -75]], '#23306b');
  c.fillStyle = '#c9a227'; c.fillRect(-9, -56, 24, 3);
  ell(c, 3, -63, 3.2, 3.2, '#ffd23f'); ell(c, 4.6, -64, 2.8, 2.8, '#23306b');
  celStar(c, 5, -76, 3.2, '#ffd23f', p.t * 0.05);
  // front wing, or the long brass telescope
  if (p.anim === 'telescope') {
    const t = p.actT, ext = t < 6 ? 0 : t < 10 ? (t - 6) / 4 : t < 20 ? 1 : Math.max(0, 1 - (t - 20) / 8), L = 22 + ext * 84;
    [[0, 0.45, 7], [0.4, 0.75, 5.5], [0.7, 1, 4.2]].forEach(([u0, u1, w], i) => line(c, 10 + L * u0, -40, 10 + L * u1, -40, i % 2 ? '#d9b44a' : '#b8902a', w));
    [0.45, 0.75].forEach(u => line(c, 10 + L * u, -43.5, 10 + L * u, -36.5, '#7a5c14', 1.5));
    ell(c, 10 + L, -40, 2.4, 3.4, '#bfe3f2');
    if (ext >= 1 && t < 14) { c.save(); c.globalAlpha *= 0.7; celStar(c, 12 + L, -40, 9 + (t % 3) * 2, '#fff6c4', t * 0.3); c.restore(); }
    flipper(c, 14, -38, -1.5, 6, 12, '#d9701f');
  } else flipper(c, 20, -32, p.atk ? limbAngle(p) : 0.35 + Math.sin(p.t * 0.08) * 0.08, 6, 13, '#d9701f');
  c.restore();
}

// ----- her moves -----
Object.assign(SPECIALS, {
  comet(f) { // a shooting star: floats up, then dives at wherever the nearest foe is
    return {
      dur: 26, update(f, t) {
        if (!f.ground) f.vy = Math.min(f.vy, 2);
        if (t !== 8) return;
        tone(1200, 0.2, 'triangle', 0.05, 600);
        fx(f, { kind: 'comet', x: f.x + f.facing * 22, y: f.y - 46, vx: f.facing * 6, vy: -7, life: 100, r: 11, dmg: 7, kb: 5.5, growth: 0.09, ang: 40,
          upd(p) {
            if (p.t < 16) { p.vy *= 0.88; p.vx *= 0.97; }
            if (p.t === 16) {
              const o = nearestFoe(p.owner);
              if (o) { const dx = o.x - p.x, dy = (o.y - o.h / 2) - p.y, d = Math.hypot(dx, dy) || 1; p.vx = dx / d * 11; p.vy = dy / d * 11; }
              else { p.vx = (Math.sign(p.vx) || 1) * 11; p.vy = 4; }
              tone(1600, 0.1, 'triangle', 0.04, -400);
            }
            if (p.t % 2 === 0) parts.push({ x: p.x, y: p.y, vx: -p.vx * 0.2, vy: -p.vy * 0.2, life: 14, max: 14, col: p.t % 4 ? '#ffd23f' : '#ffffff', size: 3, type: 'dot' });
          },
          drawFn(c, p) { c.globalAlpha = 0.35; ell(c, 0, 0, 16, 16, '#fff6c4'); c.globalAlpha = 1; celStar(c, 0, 0, 12, '#ffd23f', p.t * 0.2); celStar(c, 0, 0, 5.5, '#fffaf0', p.t * 0.2); } });
      }, box: () => null, ctrl: true, cool: 40
    };
  }
});
RANGED.add('comet');
SPC_DESC.comet = 'A shooting star that floats up for a moment, then dives straight at the nearest foe';

Object.assign(UPS, {
  orbit(f) { // flies up in a wobbly spiral while two little planets circle her and bump foes
    return {
      dur: 40, multi: 6, update(f, t) {
        if (t === 2) {
          tone(500, 0.3, 'sine', 0.05, 600);
          fx(f, { life: 36, upd: follow(f, 0, -32), drawFn(c, p) {
            c.globalAlpha = Math.min(1, p.life / 6);
            const a = p.t * 0.35;
            [[a, 8, '#f4b41a', true], [a + Math.PI, 6, '#9fd8f5', false]].forEach(([b, r, col, rings]) => {
              const x = Math.cos(b) * 44, y = Math.sin(b) * 16, s = Math.sin(b) < 0 ? 0.8 : 1; // a bit smaller when behind her
              ell(c, x, y, r * s, r * s, col);
              if (rings) { c.beginPath(); c.ellipse(x, y, 13 * s, 4 * s, -0.3, 0, Math.PI * 2); c.strokeStyle = '#ffe7a0'; c.lineWidth = 2; c.stroke(); }
              else ell(c, x - 2, y - 2, 2, 2, '#ffffff');
            });
          } });
        }
        if (t >= 3 && t < 32) {
          f.vy = -7.8; f.vx = f.facing * 1.2 + Math.sin(t * 0.35) * 3.5;
          if (t % 4 === 0) parts.push({ x: f.x + (Math.random() - 0.5) * 30, y: f.y - Math.random() * 20, vx: 0, vy: 1, life: 18, max: 18, col: t % 8 ? '#ffd23f' : '#ffffff', size: 3, type: 'dot' });
        }
        if (t === 32) { this.hit.clear(); sfx.note(5); ring(f.x, f.y - 32, '#ffd23f', 60); burst(f.x, f.y - 32, '#ffd23f', 10, 4, 3); }
      },
      box: t => t >= 3 && t < 32 ? { ox: 0, oy: -32, w: 100, h: 50, dmg: 2, kb: 3, growth: 0.02, ang: 80, both: true } : t >= 32 && t < 36 ? { ox: 0, oy: -32, w: 90, h: 90, dmg: 6, kb: 6.5, growth: 0.09, ang: 75, both: true } : null, ctrl: true
    };
  }
});
UP_DESC.orbit = 'Flies up in a wobbly spiral while two little planets circle her and bump foes, then a starburst';

SIDE_SPC.celeste = { name: 'Telescope Bonk', desc: 'Pulls out her long brass telescope. The far tip is a sweet spot that hits very hard; up close it only taps', make(f) {
  return { dur: 30, anim: 'telescope', update(f, t) {
      f.vx *= 0.7;
      if (t === 8) sfx.swing();
      if (t < 10 || t >= 14) return;
      // two parts: the tip (strong) and the tube (weak), checked by hand
      const tip = boxWorld(f, { ox: 96, oy: -40, w: 36, h: 32 }), tube = boxWorld(f, { ox: 50, oy: -40, w: 64, h: 26 });
      for (const o of foesOf(f)) {
        if (this.hit.has(o) || o.inv > 0 || o.grabbedBy) continue;
        const hb = o.hurtbox();
        if (overlap(tip, hb)) {
          this.hit.add(o); hitDirect(o, f, { dmg: 14, kb: 8, growth: 0.15, ang: 36 }, f.facing);
          tone(1800, 0.12, 'triangle', 0.06); ring(o.x, o.y - o.h / 2, '#ffd23f', 50); floatText(o.x, o.y - o.h - 24, 'Twinkle!', '#ffd23f'); hitstop = Math.max(hitstop, 6);
        } else if (overlap(tube, hb)) { this.hit.add(o); hitDirect(o, f, { dmg: 5, kb: 4, growth: 0.05, ang: 50 }, f.facing); }
      }
    }, box: () => null, ctrl: false, cool: 34 };
} };

DOWN_SPC.celeste = { name: 'Meteor Shower', desc: 'Calls down three little meteors that crash in front of her, one after another, further out each time', make(f) {
  return { dur: 40, update(f, t) {
      f.vx *= 0.6; if (!f.ground) f.vy = Math.min(f.vy, 1.5);
      if (t === 4) { tone(300, 0.5, 'sine', 0.04, 900); ring(f.x, f.y - f.h - 14, '#ffd23f', 30); }
      if (t !== 12 && t !== 20 && t !== 28) return;
      const n = (t - 12) / 8, x = f.x + f.facing * (70 + n * 70), fl = floorUnder(x, f.y - 2);
      noise(0.3, 0.05, 2500);
      fx(f, { kind: 'meteor', x: x - f.facing * 60, y: f.y - 420, vx: f.facing * 2.1, vy: 15, life: 70, r: 13, dmg: 6, kb: 5.5, growth: 0.08, ang: 65, fl,
        upd(p) {
          if (p.t % 2 === 0) parts.push({ x: p.x, y: p.y - 8, vx: -p.vx * 0.3, vy: -3, life: 12, max: 12, col: p.t % 4 ? '#ff8c1a' : '#ffd23f', size: 4, type: 'dot' });
          if (!p.fl || p.y + p.vy < p.fl.y - 6) return; // crash one step early so it never sinks into the floor first
          // crash: a small blast on the floor (anyone the meteor already hit is left alone)
          p.life = 0; p.y = p.fl.y - 8; sfx.boom(); shake = Math.max(shake, 4);
          burst(p.x, p.fl.y, '#c8b890', 8, 3, 3); burst(p.x, p.fl.y, '#ff8c1a', 6, 3, 3); ring(p.x, p.fl.y - 6, '#ffd23f', 34);
          fx(p.owner, { type: 'blast', x: p.x, y: p.fl.y - 12, life: 5, r: 34, pierce: true, landed: true, dmg: 4, kb: 5, growth: 0.06, ang: 75, hitSet: new Set(p.hitSet) });
        },
        drawFn(c, p) {
          c.globalAlpha = 0.5; c.fillStyle = '#ff8c1a'; c.beginPath(); c.moveTo(-9, -4); c.lineTo(-p.vx * 2.5, -30); c.lineTo(9, -4); c.closePath(); c.fill(); c.globalAlpha = 1;
          ell(c, 0, 0, 11, 10, '#6d5a4a'); ell(c, -3, -3, 3, 2.5, '#8a7563'); ell(c, 4, 2, 2.2, 2, '#4f4035'); ell(c, 0, 0, 13, 12, 'rgba(255,140,26,.25)');
        } });
    }, box: () => null, ctrl: false, cool: 70 };
} };

// ----- the fighter -----
const CELESTE = {
  id: 'celeste', name: 'Celeste', tag: 'Stargazing owl astronomer', color: '#f28c28', accent: '#ffd23f', draw: drawCeleste,
  w: 50, h: 66, weight: 0.9, speed: 4.6, airSpeed: 5.0, jump: 13.2, airJumps: 2, fall: 0.5,
  special: 'comet', upSpecial: 'orbit', specialName: 'Shooting Star', upName: 'Orbit Flight', jabName: 'Wing Tap', sideName: 'Star Atlas Swat',
  stats: { power: 3, speed: 3, weight: 2 }, lock: { key: 'celeste', text: 'Win a match with Hey man!' },
  atk: { fwd: A(30, -34, 40, 30, 6, 4.5, 0.1, 40, 3, 3, 8), side: A(40, -34, 52, 32, 9, 6, 0.12, 32, 7, 4, 14), up: A(4, -78, 52, 36, 8, 6, 0.12, 88, 5, 4, 11), down: A(2, -2, 44, 30, 9, 5.5, 0.1, -72, 6, 5, 13, true) },
  skins: [['Classic', 'none', '#f28c28'], ['Nebula', 'hue-rotate(250deg) saturate(1.2)', '#9b5de5'], ['Moonlight', 'grayscale(.75) brightness(1.15)', '#d8d8e8'], ['Solar Flare', 'saturate(1.6) hue-rotate(-18deg)', '#e63946']].map(([name, f, dot]) => ({ name, f, dot }))
};
CHARS.push(CELESTE);


;// ==================== knock.js ====================
// ===== Knockback tuning: fighters fly out at lower percentages =====
// smash attacks scale hardest (an uncharged smash KOs a mid-weight fighter around 125%), everything else a bit more too
{
  const base = applyHit;
  applyHit = function (t, h, atk, dirX) {
    const k = atk && atk.act && atk.act.smash ? 1.35 : 1.15, g = h.growth;
    if (!g) return base(t, h, atk, dirX);
    h.growth = g * k;
    try { return base(t, h, atk, dirX); } finally { h.growth = g; }
  };
}


;// ==================== koefort2.js ====================
// ===== Koefort hazard: every 10 seconds fire bursts out of the floor =====
// the fire is not a fighter, so it hits with a stand-in attacker
const KOE_FIRE = { def: { id: 'koefire', accent: '#ff7a1a', weight: 1 }, dealt: 0, lag: 0, kos: 0, x: 0, y: 0, w: 0, h: 0, facing: 1, inv: 999, act: null, release() { } };
STAGE_SONG.koefort = 'brawl';
function koeVent(x, floor) {
  fx(KOE_FIRE, { x, y: floor.y, landed: true, life: 168, cd: new Map(),
    upd(p) {
      if (p.t === 1) { noise(0.6, 0.06, 300); }
      if (p.t < 96) { if (p.t % 8 === 0) parts.push({ x: p.x + (Math.random() - 0.5) * 30, y: p.y - 4, vx: 0, vy: -1.2, life: 26, max: 26, col: 'rgba(90,80,80,.7)', size: 5, type: 'dot' }); return; }
      if (p.t === 96) { sfx.boom(); shake = Math.max(shake, 8); }
      const h = Math.min(230, (p.t - 96) * 26) * Math.min(1, p.life / 12);
      if (p.t % 2 === 0) parts.push({ x: p.x + (Math.random() - 0.5) * 34, y: p.y - Math.random() * h, vx: (Math.random() - 0.5) * 2, vy: -3 - Math.random() * 3, life: 20, max: 20, col: Math.random() < 0.5 ? '#ffd23f' : '#ff6b1a', size: 4, type: 'dot' });
      if (h < 30) return;
      const r = { x: p.x - 28, y: p.y - h, w: 56, h };
      for (const o of game.fighters) {
        if (o.dead || o.inv > 0 || (p.cd.get(o) || 0) > frame || !overlap(r, o.hurtbox())) continue;
        p.cd.set(o, frame + 40); KOE_FIRE.x = p.x; KOE_FIRE.y = p.y;
        applyHit(o, { dmg: 12, kb: 9, growth: 0.07, ang: 88 }, KOE_FIRE, Math.sign(o.x - p.x) || 1);
        o.burn = 60; o.burnBy = null; floatText(o.x, o.y - o.h - 20, 'HOT!', '#ff7a1a');
      }
    },
    drawFn(c, p) {
      if (p.t < 96) { // warning: a glowing crack that pulses faster and faster
        const k = p.t / 96, pulse = 0.5 + 0.5 * Math.sin(p.t * (0.15 + k * 0.6));
        c.globalAlpha = 0.35 + pulse * 0.5;
        c.fillStyle = rg(c, 0, 0, 2, 40, [[0, 'rgba(255,200,80,.9)'], [1, 'rgba(255,80,20,0)']]); c.fillRect(-40, -30, 80, 34);
        c.strokeStyle = '#ffb347'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-22, -1); c.lineTo(-10, -3); c.lineTo(-4, 0); c.lineTo(6, -3); c.lineTo(14, -1); c.lineTo(22, -3); c.stroke();
        if (p.t > 60 && frame % 12 < 6) { c.globalAlpha = 1; c.fillStyle = '#ffd23f'; c.font = 'bold 18px "Cooper Black", Georgia, serif'; c.textAlign = 'center'; c.fillText('!', 0, -14); }
        return;
      }
      const h = Math.min(230, (p.t - 96) * 26) * Math.min(1, p.life / 12), wob = Math.sin(p.t * 0.9) * 4;
      c.globalAlpha = 0.9;
      c.fillStyle = lg(c, 0, -h, 0, 0, [[0, 'rgba(255,90,20,0)'], [0.25, '#ff5a1a'], [0.7, '#ff9a2a'], [1, '#ffe066']]);
      c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(-34 + wob, -h * 0.5, -6, -h); c.quadraticCurveTo(0, -h * 1.05, 6, -h); c.quadraticCurveTo(34 - wob, -h * 0.5, 26, 0); c.closePath(); c.fill();
      c.fillStyle = lg(c, 0, -h * 0.7, 0, 0, [[0, 'rgba(255,240,150,0)'], [1, '#fff6c4']]);
      c.beginPath(); c.moveTo(-12, 0); c.quadraticCurveTo(-16 - wob, -h * 0.35, 0, -h * 0.7); c.quadraticCurveTo(16 + wob, -h * 0.35, 12, 0); c.closePath(); c.fill();
    } });
}
{
  const base = updateProjs;
  updateProjs = function () {
    if (game && STAGE.id === 'koefort' && game.count <= 0 && !game.over) {
      game.hz = (game.hz || 0) + 1;
      if (game.hz % 600 === 0) { // every 10 seconds: 3 random vents on the main floor (plus one on a platform from time to time)
        const m = STAGE.main, spots = [0.1, 0.28, 0.5, 0.72, 0.9].sort(() => Math.random() - 0.5).slice(0, 3);
        spots.forEach(u => koeVent(m.x1 + (m.x2 - m.x1) * u, m));
        if (Math.random() < 0.5) { const pl = STAGE.plats[Math.floor(Math.random() * STAGE.plats.length)]; koeVent((pl.x1 + pl.x2) / 2, pl); }
        tone(220, 0.25, 'square', 0.05, -60); setTimeout(() => tone(220, 0.25, 'square', 0.05, -60), 350);
      }
    }
    base();
  };
}


;// ==================== music2.js ====================
// ===== Long music tracks =====
// Each song is written as sections (intro, A, B, C, breakdown, outro...) played in a set order, 2–3 minutes in total.
// The melody is composed from the chords when the game loads: a little motif per section that keeps coming back,
// but every time round it is varied a bit. After a full play-through the second version is played, then both again
// one step higher, so the music takes ages to repeat itself exactly.
(() => {
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  const hashStr = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 100003; return h; };
  let white = null, whiteCtx = null;
  function noiseBuf(a) {
    if (white && whiteCtx === a) return white;
    const b = a.createBuffer(1, a.sampleRate, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    white = b; whiteCtx = a; return b;
  }
  // ----- sound makers -----
  function osc(a, d, t, type, f, dur, vol, att = 0.005, cut, det) {
    const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (det) o.detune.value = det;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(att + 0.02, dur));
    if (cut) { const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut; o.connect(lp).connect(g); } else o.connect(g);
    g.connect(d); o.start(t); o.stop(t + dur + 0.05); return o;
  }
  function nz(a, d, t, type, f, dur, vol) {
    const s = a.createBufferSource(), n = a.createBiquadFilter(), g = a.createGain(); s.buffer = noiseBuf(a); n.type = type; n.frequency.value = f;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(n).connect(g).connect(d); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  function kick(a, d, t, vol) {
    const o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(g).connect(d); o.start(t); o.stop(t + 0.25);
  }
  function tom(a, d, t, f, vol) { const o = osc(a, d, t, 'sine', f, 0.22, vol, 0.003); o.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.2); }
  const snare = (a, d, t, vol) => { nz(a, d, t, 'bandpass', 1900, 0.15, vol); osc(a, d, t, 'triangle', 190, 0.08, vol * 0.25); };
  const hat = (a, d, t, vol, open) => nz(a, d, t, 'highpass', 7500, open ? 0.14 : 0.035, vol);
  const clap = (a, d, t, vol) => [0, 0.012, 0.024].forEach(k => nz(a, d, t + k, 'bandpass', 1300, 0.09, vol));
  const crash = (a, d, t, vol) => nz(a, d, t, 'highpass', 5200, 1.1, vol);
  // lead voices
  const LEAD = {
    square: (a, d, t, f, dur, v) => osc(a, d, t, 'square', f, Math.min(dur, 0.5), v, 0.005, 3000),
    saw: (a, d, t, f, dur, v) => { osc(a, d, t, 'sawtooth', f, Math.min(dur, 0.6), v, 0.006, 2600); osc(a, d, t, 'square', f / 2, Math.min(dur, 0.6), v * 0.3, 0.006, 1200); },
    brass: (a, d, t, f, dur, v) => {
      const o = a.createOscillator(), lp = a.createBiquadFilter(), g = a.createGain(), e = Math.min(dur, 0.7);
      o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass';
      lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(2800, t + 0.05); lp.frequency.exponentialRampToValueAtTime(1100, t + e);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + e);
      o.connect(lp).connect(g).connect(d); o.start(t); o.stop(t + e + 0.05);
    },
    flute: (a, d, t, f, dur, v) => {
      const e = Math.min(dur, 1.6), o = osc(a, d, t, 'sine', f, e, v * 1.3, 0.06);
      const l = a.createOscillator(), lg2 = a.createGain(); l.frequency.value = 5.2; lg2.gain.setValueAtTime(0, t); lg2.gain.linearRampToValueAtTime(f * 0.007, t + 0.25);
      l.connect(lg2).connect(o.frequency); l.start(t); l.stop(t + e + 0.05);
      nz(a, d, t, 'bandpass', f * 2, Math.min(0.25, e), v * 0.35);
    },
    accordion: (a, d, t, f, dur, v) => { const e = Math.min(dur, 0.9); osc(a, d, t, 'sawtooth', f, e, v * 0.55, 0.025, 1700, -7); osc(a, d, t, 'sawtooth', f, e, v * 0.55, 0.025, 1700, 7); osc(a, d, t, 'square', f * 2, e, v * 0.12, 0.025, 2200); },
    bell: (a, d, t, f, dur, v) => [[1, 1], [2.76, 0.45], [5.4, 0.2]].forEach(([m, k]) => osc(a, d, t, 'sine', f * m, Math.max(0.5, Math.min(1.4, dur * 2)) / Math.sqrt(m), v * 1.2 * k, 0.003)),
    pluck: (a, d, t, f, dur, v) => { osc(a, d, t, 'triangle', f, 0.9, v * 1.3, 0.002, 2600); osc(a, d, t, 'sine', f * 2, 0.35, v * 0.5, 0.002); }
  };
  // rhythms for one bar of melody ('1' = a new note), per bar length (16 steps = 4/4, 12 steps = 3/4)
  const RH = {
    16: { calm: ['1000001000100000', '1000100000001000', '1000000010000000', '1010001000000000'],
      sync: ['1001001000101000', '0010100100100010', '1001000100101000', '1000100101001000'],
      busy: ['1010101010001000', '1000101010101010', '1011001010110000', '1010100010101000'] },
    12: { calm: ['100000100000', '100000000000', '100010001000', '100000101000'],
      sync: ['100100100000', '001000100010', '100100001000', '100010001000'],
      busy: ['101010100010', '100010101010', '101000101000', '100010001010'] }
  };

  function makeSong(S) {
    const steps = S.steps || 16, scale = S.scale, root = S.root;
    const deg = i => root + scale[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7);
    const triad = g => [deg(g), deg(g + 2), deg(g + 4)];
    // lay out every bar of the song
    const bars = [], occ = {};
    S.form.forEach((name, fi) => {
      const sec = S.sections[name]; occ[name] = (occ[name] || 0) + 1;
      sec.chords.forEach((g, i) => bars.push({ name, i, occ: occ[name], chord: triad(g), energy: sec.energy, rhythm: sec.rhythm || 'calm', lead: sec.lead !== false, voice: sec.voice || S.lead,
        first: i === 0, last: i === sec.chords.length - 1, fill: i === sec.chords.length - 1 && fi < S.form.length - 1 && sec.energy > 0 }));
    });
    const total = bars.length * steps;
    // compose the melody (two versions)
    const lo = root + 10, hi = root + 31, inRange = [];
    for (let m = lo; m <= hi; m++) if (scale.includes(((m - root) % 12 + 12) % 12)) inRange.push(m);
    const nearest = (list, x, R) => { let best = list[0], bd = 1e9; for (const m of list) { const dd = Math.abs(m - x) + R() * 0.5; if (dd < bd) { bd = dd; best = m; } } return best; };
    const motifs = {};
    Object.keys(S.sections).forEach(n => { const R = rng(hashStr(n) * 13 + S.seed); motifs[n] = [0, 1, 2].map(() => Math.floor(R() * 4)); });
    function compose(v) {
      const mel = new Array(total).fill(0), dur = new Array(total).fill(0);
      let prev = root + 19;
      bars.forEach((b, bi) => {
        if (!b.lead) return;
        const R = rng(S.seed * 101 + bi * 17 + v * 7919 + b.occ * 131 + 1);
        const pcs = b.chord.map(m => ((m - root) % 12 + 12) % 12), chordT = inRange.filter(m => pcs.includes(((m - root) % 12 + 12) % 12));
        const base = bi * steps;
        if (b.i % 4 === 2 && !b.last && R() < 0.6 && bi >= 2) { // answer phrase: the motif from two bars ago, moved to fit this chord
          const shift = b.chord[0] - bars[bi - 2].chord[0];
          for (let k = 0; k < steps; k++) { const m = mel[base - 2 * steps + k]; if (m) { mel[base + k] = nearest(inRange, m + shift, R); prev = mel[base + k]; } }
          return;
        }
        const rh = b.last ? '1' + '0'.repeat(steps - 1) : RH[steps][b.rhythm][motifs[b.name][b.i % 4 === 3 ? 2 : b.i % 2]];
        for (let k = 0; k < steps; k++) {
          if (rh[k] !== '1') continue;
          const strong = k % 4 === 0 || b.last;
          let target = prev + (R() < 0.5 ? -1 : 1) * (1 + Math.floor(R() * 3));
          if (prev > hi - 5) target -= 3; if (prev < lo + 5) target += 3;
          prev = mel[base + k] = nearest(strong && chordT.length ? chordT : inRange, target, R);
        }
      });
      for (let i = 0; i < total; i++) if (mel[i]) { let j = i + 1; const end = (Math.floor(i / steps) + 1) * steps; while (j < end && !mel[j]) j++; dur[i] = j - i; }
      return { mel, dur };
    }
    const versions = [compose(0), compose(1)];
    return {
      name: S.name, desc: S.desc, bpm: S.bpm, long: true,
      tick(a, d, t, s) {
        const spb = 60 / S.bpm / 4, loop = Math.floor(s / total), gs = s % total, bi = Math.floor(gs / steps), k = gs % steps, b = bars[bi];
        const tr = [0, 0, 2, 2][loop % 4], V = versions[loop % 2], E = b.energy, barT = spb * steps;
        const ch = b.chord.map(m => m + tr), bass = ch[0] - 12 > root - 1 ? ch[0] - 24 : ch[0] - 12;
        // melody (with an optional echo)
        const m = V.mel[gs];
        if (m) {
          const f = mtof(m + tr), len = V.dur[gs] * spb * 0.95, lv = LEAD[b.voice] || LEAD.square, vol = S.leadVol || 0.03;
          lv(a, d, t, f, len, vol);
          if (S.echo) lv(a, d, t + spb * 3, f, len, vol * 0.3);
        }
        // bass
        switch (S.bass) {
          case 'drone': if (k === 0) osc(a, d, t, 'sine', mtof(bass), barT * 0.98, 0.1, 0.2); if (k === steps / 2 && E > 0) LEAD.pluck(a, d, t, mtof(ch[2] - 12), 0.5, 0.03); break;
          case 'root8': if (k % 2 === 0) osc(a, d, t, 'sawtooth', mtof(k % 8 === 6 ? bass + 7 : bass), 0.18, 0.055, 0.004, 800); break;
          case 'walk': if (k % 4 === 0) osc(a, d, t, 'triangle', mtof([bass, bass + (ch[1] - ch[0]), bass + 7, bass + 5][k / 4]), spb * 3.6, 0.11, 0.01); break;
          case 'oompah3': if (k === 0) osc(a, d, t, 'sawtooth', mtof(bass), 0.32, 0.075, 0.01, 520); if (k === 6 && E > 1) osc(a, d, t, 'sawtooth', mtof(bass + 7), 0.2, 0.05, 0.01, 520); break;
          case 'octave': if (k % 2 === 0) osc(a, d, t, 'square', mtof(k % 4 === 0 ? bass : bass + 12), 0.12, 0.06, 0.004, 900); break;
          case 'gallop': if ([0, 2, 3].includes(k % 4)) osc(a, d, t, 'sawtooth', mtof(bass), 0.1, 0.055, 0.003, 700); break;
        }
        // chords
        switch (S.comp) {
          case 'pad': if (k === 0) ch.forEach(n => osc(a, d, t, 'sawtooth', mtof(n), barT * 0.95, E ? 0.011 : 0.008, 0.4, 1100)); break;
          case 'strum': if (k % 8 === 4) ch.forEach((n, j) => osc(a, d, t + j * 0.012, 'triangle', mtof(n), 0.25, 0.016)); break;
          case 'stab': if (k === 0 || (E > 1 && k === 10)) ch.forEach(n => osc(a, d, t, 'sawtooth', mtof(n), k ? 0.15 : 0.5, 0.015, 0.01, 1600)); break;
          case 'arp': if (k % 2 === 0) osc(a, d, t, 'triangle', mtof([ch[0], ch[1], ch[2], ch[1] + 12][(k / 2) % 4] + 12), 0.12, E ? 0.017 : 0.012); break;
          case 'oompah3': if (k === 4 || k === 8) ch.forEach(n => osc(a, d, t, 'square', mtof(n), 0.12, 0.011, 0.004, 1800)); break;
          case 'disco':
            if (k === 0) ch.forEach(n => osc(a, d, t, 'sawtooth', mtof(n + 12), barT * 0.9, 0.007, 0.3, 2200)); // strings
            if (k % 4 === 2) ch.forEach(n => osc(a, d, t, 'square', mtof(n), 0.06, 0.012, 0.002, 2400)); // guitar chops
            break;
        }
        // drums
        if (b.first && k === 0 && E > 0 && S.drums !== 'cave') crash(a, d, t, 0.09);
        if (b.fill && k >= steps - 6) { if (k % 2 === 0) tom(a, d, t, [220, 170, 130][(k - (steps - 6)) / 2], 0.16); return; }
        const R = Math.random();
        switch (S.drums) {
          case 'cave':
            if (k === 0) tom(a, d, t, 90, 0.22); if (k === 10 && E > 0) tom(a, d, t, 120, 0.14);
            if (E > 0 && k % 4 === 2) nz(a, d, t, 'highpass', 6000, 0.05, 0.03);
            if (E > 1 && k % 8 === 4) snare(a, d, t, 0.12);
            if (R < 0.035) { const o = osc(a, d, t, 'sine', 1800, 0.1, 0.02); o.frequency.exponentialRampToValueAtTime(2700, t + 0.08); } // water drips
            break;
          case 'waltz':
            if (k === 0 && E > 0) kick(a, d, t, 0.2);
            if ((k === 4 || k === 8) && E > 0) { hat(a, d, t, 0.05); nz(a, d, t, 'bandpass', 2600, 0.08, 0.05); }
            if (E > 1 && k % 2 === 1) hat(a, d, t, 0.02);
            break;
          case 'disco':
            if (k % 4 === 0) kick(a, d, t, 0.34);
            if (E > 0 && k % 8 === 4) clap(a, d, t, 0.15);
            if (E > 0 && k % 4 === 2) hat(a, d, t, 0.09, true); else if (k % 2 === 1) hat(a, d, t, 0.035);
            break;
          case 'rock':
            if (k % 8 === 0 || k === 14 || (E > 1 && k === 10)) kick(a, d, t, 0.38);
            if (k % 8 === 4) snare(a, d, t, E ? 0.26 : 0.14);
            if (k % 2 === 0) hat(a, d, t, E > 1 ? 0.06 : 0.04);
            break;
          case 'pop':
            if (k % 8 === 0 || k === 10) kick(a, d, t, 0.32);
            if (k % 8 === 4 && E > 0) snare(a, d, t, 0.22);
            if (k % 2 === 0) hat(a, d, t, 0.045); if (E > 1 && k % 4 === 3) hat(a, d, t, 0.03);
            break;
        }
      }
    };
  }
  const MAJOR = [0, 2, 4, 5, 7, 9, 11], DORIAN = [0, 2, 3, 5, 7, 9, 10], HARM = [0, 2, 3, 5, 7, 8, 11];
  const NEW = {
    marl: makeSong({ name: 'Echoes of the Marl', desc: 'Deep in the caves: flute echoes, drips and slow drums', bpm: 92, root: 57, scale: DORIAN, seed: 11,
      lead: 'flute', echo: true, bass: 'drone', comp: 'pad', drums: 'cave', leadVol: 0.028,
      sections: { intro: { chords: [0, 0, 6, 6], energy: 0, lead: false }, A: { chords: [0, 6, 5, 6, 0, 6, 3, 4], energy: 1 }, B: { chords: [3, 4, 0, 0, 3, 4, 6, 6], energy: 1, rhythm: 'sync' },
        C: { chords: [5, 3, 0, 4, 5, 3, 6, 4], energy: 2, rhythm: 'busy', voice: 'pluck' }, D: { chords: [0, 0, 3, 3], energy: 0, voice: 'bell' }, outro: { chords: [0, 6, 0, 0], energy: 0 } },
      form: ['intro', 'A', 'B', 'A', 'C', 'D', 'B', 'C', 'A', 'outro'] }),
    autumn: makeSong({ name: 'Autumn at the Helpoort', desc: 'A Limburg waltz: accordion, oompah and falling leaves', bpm: 150, steps: 12, root: 53, scale: MAJOR, seed: 23,
      lead: 'accordion', bass: 'oompah3', comp: 'oompah3', drums: 'waltz', leadVol: 0.032,
      sections: { intro: { chords: [0, 4, 0, 4], energy: 0, lead: false }, A: { chords: [0, 0, 3, 4, 4, 4, 0, 0, 0, 0, 3, 3, 4, 4, 0, 0], energy: 1 },
        B: { chords: [5, 5, 1, 1, 4, 4, 0, 0, 5, 5, 1, 1, 4, 4, 4, 4], energy: 1, rhythm: 'busy', voice: 'pluck' },
        C: { chords: [3, 3, 0, 0, 1, 1, 4, 4, 3, 3, 0, 5, 1, 4, 0, 0], energy: 2, rhythm: 'busy' }, outro: { chords: [0, 4, 0, 0], energy: 0 } },
      form: ['intro', 'A', 'B', 'A', 'C', 'B', 'A', 'outro'] }),
    disco: makeSong({ name: 'Penguin Disco', desc: 'Four on the floor, funky bass and shiny strings', bpm: 120, root: 50, scale: DORIAN, seed: 37,
      lead: 'brass', bass: 'octave', comp: 'disco', drums: 'disco', leadVol: 0.03,
      sections: { intro: { chords: [0, 0, 3, 3], energy: 1, lead: false }, A: { chords: [0, 3, 0, 3, 0, 3, 4, 4], energy: 1, rhythm: 'sync' }, B: { chords: [5, 6, 0, 0, 5, 6, 4, 4], energy: 2, rhythm: 'busy' },
        C: { chords: [0, 0, 0, 0, 3, 3, 4, 4], energy: 0, rhythm: 'sync', voice: 'bell' }, D: { chords: [3, 4, 5, 5, 3, 4, 0, 0], energy: 2, rhythm: 'sync', voice: 'square' }, outro: { chords: [0, 3, 0, 0], energy: 1 } },
      form: ['intro', 'A', 'B', 'A', 'C', 'D', 'B', 'A', 'outro'] }),
    showdown: makeSong({ name: 'Koefort Showdown', desc: 'The battle against the enemy of the MPC', bpm: 152, root: 48, scale: HARM, seed: 41,
      lead: 'saw', bass: 'gallop', comp: 'stab', drums: 'rock', leadVol: 0.028,
      sections: { intro: { chords: [0, 0, 5, 4], energy: 1, lead: false }, A: { chords: [0, 5, 3, 4, 0, 5, 6, 4], energy: 2, rhythm: 'busy' }, B: { chords: [5, 3, 0, 4, 5, 3, 4, 4], energy: 2, rhythm: 'sync', voice: 'brass' },
        C: { chords: [0, 0, 5, 5, 3, 3, 4, 4], energy: 1, voice: 'bell' }, D: { chords: [3, 4, 0, 5, 3, 4, 4, 4], energy: 2, rhythm: 'busy' }, outro: { chords: [0, 4, 0, 0], energy: 1 } },
      form: ['intro', 'A', 'B', 'C', 'A', 'D', 'B', 'C', 'D', 'A', 'outro'] }),
    adventure: makeSong({ name: 'Road to Koefort', desc: 'An upbeat adventure through Maastricht', bpm: 138, root: 55, scale: MAJOR, seed: 53,
      lead: 'square', bass: 'root8', comp: 'arp', drums: 'pop', leadVol: 0.026,
      sections: { intro: { chords: [0, 4, 5, 3], energy: 1, lead: false }, A: { chords: [0, 4, 5, 3, 0, 4, 3, 4], energy: 1 }, B: { chords: [3, 4, 2, 5, 3, 4, 1, 4], energy: 2, rhythm: 'sync', voice: 'brass' },
        C: { chords: [5, 3, 0, 4, 5, 3, 1, 4], energy: 2, rhythm: 'busy', voice: 'pluck' }, D: { chords: [0, 0, 3, 3, 5, 5, 4, 4], energy: 0, voice: 'bell' }, outro: { chords: [0, 4, 0, 0], energy: 1 } },
      form: ['intro', 'A', 'B', 'A', 'C', 'D', 'B', 'C', 'A', 'outro'] }),
    menu: makeSong({ name: 'MPC Theme', desc: 'The main menu song: a cheerful club tune', bpm: 116, root: 55, scale: MAJOR, seed: 67,
      lead: 'bell', bass: 'walk', comp: 'strum', drums: 'pop', leadVol: 0.028,
      sections: { intro: { chords: [0, 3, 4, 0], energy: 0, lead: false }, A: { chords: [0, 5, 3, 4, 0, 5, 1, 4], energy: 1 }, B: { chords: [3, 4, 5, 5, 3, 4, 1, 4], energy: 1, rhythm: 'sync', voice: 'pluck' },
        C: { chords: [5, 3, 0, 4, 5, 3, 4, 4], energy: 2, rhythm: 'busy', voice: 'square' }, D: { chords: [0, 0, 3, 3], energy: 0, voice: 'bell' }, outro: { chords: [0, 4, 0, 0], energy: 0 } },
      form: ['intro', 'A', 'B', 'A', 'C', 'D', 'B', 'A', 'outro'] }),
    river: makeSong({ name: 'Down the Maas', desc: 'A gentle boat song that rocks like the waves', bpm: 132, steps: 12, root: 50, scale: MAJOR, seed: 71,
      lead: 'pluck', bass: 'oompah3', comp: 'strum', drums: 'waltz', leadVol: 0.03,
      sections: { intro: { chords: [0, 0, 4, 4], energy: 0, lead: false }, A: { chords: [0, 3, 4, 0, 0, 3, 4, 4], energy: 1 }, B: { chords: [5, 3, 0, 4, 5, 3, 4, 4], energy: 1, rhythm: 'busy', voice: 'flute' },
        C: { chords: [3, 4, 0, 5, 3, 4, 0, 0], energy: 2, rhythm: 'sync', voice: 'accordion' }, D: { chords: [0, 0, 5, 5], energy: 0, voice: 'bell' }, outro: { chords: [0, 4, 0, 0], energy: 0 } },
      form: ['intro', 'A', 'B', 'A', 'C', 'D', 'B', 'C', 'A', 'outro'] }),
    station: makeSong({ name: 'Midnight Platform', desc: 'Late-night jazz with a walking bass, waiting for the last train', bpm: 104, root: 48, scale: DORIAN, seed: 83,
      lead: 'brass', bass: 'walk', comp: 'stab', drums: 'pop', leadVol: 0.026,
      sections: { intro: { chords: [0, 3, 0, 3], energy: 0, lead: false }, A: { chords: [0, 3, 1, 4, 0, 3, 1, 4], energy: 1, rhythm: 'sync' }, B: { chords: [3, 3, 0, 0, 1, 4, 0, 0], energy: 1, voice: 'pluck' },
        C: { chords: [5, 1, 4, 0, 5, 1, 4, 4], energy: 2, rhythm: 'busy', voice: 'square' }, D: { chords: [0, 0, 3, 3], energy: 0, voice: 'bell' }, outro: { chords: [0, 3, 0, 0], energy: 0 } },
      form: ['intro', 'A', 'B', 'A', 'C', 'D', 'A', 'C', 'outro'] }),
    space: makeSong({ name: 'Orbit Lullaby', desc: 'Floating synths and slow beeps, high above the Earth', bpm: 84, root: 52, scale: MAJOR, seed: 97,
      lead: 'bell', echo: true, bass: 'drone', comp: 'pad', drums: 'cave', leadVol: 0.026,
      sections: { intro: { chords: [0, 0, 3, 3], energy: 0, lead: false }, A: { chords: [0, 4, 5, 3, 0, 4, 3, 3], energy: 1 }, B: { chords: [5, 3, 0, 4, 5, 3, 4, 4], energy: 1, rhythm: 'sync', voice: 'flute' },
        C: { chords: [3, 4, 5, 5, 3, 4, 0, 0], energy: 2, rhythm: 'busy', voice: 'pluck' }, D: { chords: [0, 3, 0, 3], energy: 0 }, outro: { chords: [0, 3, 0, 0], energy: 0 } },
      form: ['intro', 'A', 'B', 'D', 'A', 'C', 'B', 'D', 'A', 'outro'] }),
    rooftop: makeSong({ name: 'Sunset Skyline', desc: 'Driving rock high above the city at golden hour', bpm: 128, root: 52, scale: MAJOR, seed: 109,
      lead: 'saw', bass: 'octave', comp: 'arp', drums: 'rock', leadVol: 0.026,
      sections: { intro: { chords: [0, 5, 3, 4], energy: 1, lead: false }, A: { chords: [0, 5, 3, 4, 0, 5, 3, 4], energy: 1 }, B: { chords: [3, 4, 0, 5, 3, 4, 4, 4], energy: 2, rhythm: 'sync', voice: 'brass' },
        C: { chords: [5, 3, 0, 4, 5, 3, 1, 4], energy: 2, rhythm: 'busy' }, D: { chords: [0, 0, 5, 5, 3, 3, 4, 4], energy: 0, voice: 'pluck' }, outro: { chords: [0, 4, 0, 0], energy: 1 } },
      form: ['intro', 'A', 'B', 'A', 'C', 'D', 'B', 'C', 'A', 'outro'] })
  };
  Object.assign(Music.SONGS, NEW);
  const off = MUSIC_LIST.findIndex(m => m.id === 'off');
  MUSIC_LIST.splice(off, 0, ...Object.entries(NEW).map(([id, s]) => ({ id, name: s.name, desc: s.desc + ' (long track)' })));
  // stage themes: the new stages get their own, and stages that shared "MPC Brawl" get a long track
  Object.assign(STAGE_SONG, { caves: 'marl', helpoort: 'autumn', disco: 'disco', koefort: 'showdown', street: 'adventure', riverboat: 'river', station: 'station', space: 'space', rooftops: 'rooftop' });
})();
// the song list got long: let it scroll, and keep the highlighted song in view
{
  const st = document.createElement('style');
  st.textContent = '#musicList{max-height:calc(100vh - 190px);overflow-y:auto;padding-right:4px}';
  document.head.appendChild(st);
  const base = renderMusic;
  renderMusic = function () { base(); const on = document.querySelector('#musicList .song.on'); if (on) on.scrollIntoView({ block: 'nearest' }); };
}


;// ==================== moves14.js ====================
// ===== Swaps and replacements: Nono's specials, X-Ping's Christmas cake =====
// Nono: Cape Twirl becomes his neutral special, Belly Slide moves to side special
{
  const twirl = SIDE_SPC.nono;
  SPECIALS.capetwirl = f => twirl.make(f);
  SPC_DESC.capetwirl = twirl.desc;
  SIDE_SPC.nono = { name: 'Belly Slide', desc: SPC_DESC.slide, make: f => SPECIALS.slide(f) };
  Object.assign(CHARS.find(c => c.id === 'nono'), { special: 'capetwirl', specialName: twirl.name });
}
// Bagheera: Shadow Step becomes his neutral special, Shadow Pounce moves to side special
{
  const step = SIDE_SPC.bagheera;
  SPECIALS.shadowstep = f => step.make(f);
  SPC_DESC.shadowstep = step.desc;
  SIDE_SPC.bagheera = { name: 'Shadow Pounce', desc: SPC_DESC.pounce, make: f => SPECIALS.pounce(f) };
  Object.assign(CHARS.find(c => c.id === 'bagheera'), { special: 'shadowstep', specialName: step.name });
}
// HappyPing & Chabwick: Piñata Swing becomes the neutral special, Chabwick Change moves to side special
{
  const swing = SIDE_SPC.happyping;
  SPECIALS.pinata = f => swing.make(f);
  SPC_DESC.pinata = swing.desc;
  SIDE_SPC.happyping = { name: 'Chabwick Change', desc: SPC_DESC.material, make: f => SPECIALS.material(f) };
  Object.assign(CHARS.find(c => c.id === 'happyping'), { special: 'pinata', specialName: swing.name });
}
// Verano: build a water slide in front and ride down it
SPECIALS.waterslide = function (f) {
  return {
    dur: 56, slide: true, update(f, t) {
      if (t === 1) {
        noise(0.5, 0.06, 2500);
        const s = f.ground, dir = f.facing, x0 = f.x - dir * 20, y0 = f.y;
        fx(f, { x: x0, y: y0, dir, life: 70, len: 0,
          drawFn(c, p) {
            const L = Math.min(300, p.t * 40), a = Math.min(1, p.life / 12); c.globalAlpha = a; c.scale(p.dir, 1);
            // supports
            for (let k = 0; k < L - 20; k += 70) line(c, k + 10, -34 + k * 0.1, k + 10, 0, '#e9c46a', 3);
            // the slide tube: starts high, ends at the floor
            c.lineCap = 'round';
            c.beginPath(); c.moveTo(0, -46); c.quadraticCurveTo(L * 0.4, -40, L, -4); c.strokeStyle = '#2a6fdb'; c.lineWidth = 14; c.stroke();
            c.beginPath(); c.moveTo(0, -48); c.quadraticCurveTo(L * 0.4, -42, L, -6); c.strokeStyle = '#9fd8f5'; c.lineWidth = 6; c.stroke();
            c.setLineDash([6, 10]); c.lineDashOffset = -p.t * 4; c.beginPath(); c.moveTo(0, -49); c.quadraticCurveTo(L * 0.4, -43, L, -7); c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke(); c.setLineDash([]);
          } });
        this.dir = dir; this.floor = s;
      }
      if (t < 10) { f.vx *= 0.5; return; }
      if (t === 10) { tone(300, 0.5, 'sine', 0.05, 500); sfx.jump(); }
      if (t < 44) {
        const v = 6 + (t - 10) * 0.25;
        f.vx = this.dir * Math.min(12, v); f.facing = this.dir;
        const g = f.ground; // stop at the edge instead of sliding off
        if (g && (this.dir > 0 ? f.x + 14 > g.x2 : f.x - 14 < g.x1)) { f.vx = 0; this.dur = t + 8; }
        if (t % 2 === 0) parts.push({ x: f.x - this.dir * 18, y: f.y - 6, vx: -this.dir * 2 + (Math.random() - 0.5), vy: -2 - Math.random() * 2, life: 18, max: 18, col: Math.random() < 0.5 ? '#9fd8f5' : '#ffffff', size: 4, type: 'dot' });
      } else f.vx *= 0.8;
    }, box: t => t >= 10 && t < 44 ? { ox: 16, oy: -24, w: 56, h: 40, dmg: 10, kb: 7, growth: 0.11, ang: 38 } : null, ctrl: false, cool: 40
  };
};
SPC_DESC.waterslide = 'Build a water slide in front and ride it: hitting a foe does 10% and big knockback';
DASH.add('waterslide');
// Verano: Beach Ball is the neutral special, Water Slide the side special
{
  const ball = SIDE_SPC.verano;
  SPECIALS.beachball = f => ball.make(f);
  SPC_DESC.beachball = ball.desc;
  RANGED.add('beachball');
  SIDE_SPC.verano = { name: 'Water Slide', desc: SPC_DESC.waterslide, make: f => SPECIALS.waterslide(f) };
  Object.assign(CHARS.find(c => c.id === 'verano'), { special: 'beachball', specialName: ball.name });
}

// X-Ping: throws a Christmas cake that explodes
SPECIALS.xcake = function (f) {
  const boom = p => {
    if (p.done) return; p.done = true; p.life = 0;
    sfx.boom(); shake = Math.max(shake, 8);
    burst(p.x, p.y, '#ffffff', 14, 5, 4); burst(p.x, p.y, XP_RED, 10, 5, 4); burst(p.x, p.y, '#2a9d58', 8, 4, 3); burst(p.x, p.y, '#8a5a2b', 8, 4, 4);
    ring(p.x, p.y, '#ffd23f', 70);
    fx(p.owner, { type: 'blast', x: p.x, y: p.y, life: 6, r: 58, pierce: true, landed: true, dmg: 10, kb: 6.5, growth: 0.1, ang: 55 });
  };
  return {
    dur: 26, update(f, t) {
      if (t !== 8 || projs.some(q => q.owner === f && q.kind === 'xcake')) return;
      sfx.throw();
      fx(f, { kind: 'xcake', x: f.x + f.facing * 24, y: f.y - 40, vx: f.facing * 6.5, vy: -6.5, g: 0.33, life: 130, r: 13, dmg: 4, kb: 2, growth: 0, ang: 45,
        upd(p) { if (settle(p, 10)) boom(p); },
        onHit(t, p) { boom(p); },
        drawFn(c, p) {
          c.rotate(Math.sin(p.t * 0.25) * 0.35);
          c.fillStyle = '#7a4a22'; c.beginPath(); c.roundRect(-13, -6, 26, 16, 4); c.fill();          // chocolate sponge
          c.fillStyle = '#5a3418'; c.fillRect(-13, 1, 26, 2.5);
          c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-14, -3);                                 // white icing with drips
          for (let k = 0; k <= 7; k++) c.quadraticCurveTo(-14 + k * 4 + 2, k % 2 ? 4 : -2, -14 + (k + 1) * 4, -3);
          c.lineTo(14, -8); c.quadraticCurveTo(0, -12, -14, -8); c.closePath(); c.fill();
          ell(c, -3, -11, 4.5, 2.4, '#2a9d58', -0.5); ell(c, 3, -11, 4.5, 2.4, '#2a9d58', 0.5);         // holly leaves and berries
          ell(c, -1, -12.5, 1.8, 1.8, XP_RED); ell(c, 1.8, -13, 1.8, 1.8, XP_RED); ell(c, 0.4, -10.8, 1.8, 1.8, XP_RED);
        } });
    }, box: () => null, ctrl: true, cool: 40
  };
};
SPC_DESC.xcake = 'Throw a Christmas cake that explodes when it hits a foe or the floor';
RANGED.add('xcake');
Object.assign(CHARS.find(c => c.id === 'xping'), { special: 'xcake', specialName: 'Christmas Cake' });


;// ==================== moves15.js ====================
// ===== Every fighter gets their own moves =====
// Up specials that several fighters shared (Spring, Leap, Vine, Twister, Bubble, Bow) stay with the fighter they fit best;
// everyone else gets a brand new one. The ducklings and a few look-alike pairs also get their own normal attacks.

Object.assign(UPS, {
  // Waddles: one sip too many, a jittery zigzag rocket with lots of little hits
  caffeine(f) {
    return {
      dur: 36, multi: 6, update(f, t) {
        if (t === 2) { tone(300, 0.3, 'sine', 0.05, 700); noise(0.3, 0.05, 2000); }
        if (t >= 3 && t < 26) {
          f.vy = -9.2; f.vx = f.facing * 2 + Math.sin(t * 1.3) * 5;
          if (t % 2 === 0) parts.push({ x: f.x + (Math.random() - 0.5) * 14, y: f.y, vx: (Math.random() - 0.5), vy: 2.5, life: 20, max: 20, col: t % 4 ? '#8b5a2b' : '#f5e6c8', size: 4, type: 'dot' });
        }
      },
      box: t => t >= 3 && t < 26 ? { ox: 0, oy: -40, w: 58, h: 66, dmg: 2, kb: 3, growth: 0.02, ang: 80 } : t >= 26 && t < 30 ? { ox: 0, oy: -50, w: 64, h: 48, dmg: 5, kb: 6.5, growth: 0.1, ang: 85 } : null, ctrl: true
    };
  },
  // Verano: two bouncy belly flops in a row, each one splashes
  bellyflop(f) {
    return {
      dur: 34, update(f, t) {
        if (t === 3) { sfx.boing(); f.vy = -12.5; f.vx = f.facing * 3; ring(f.x, f.y, '#9fd8f5', 28); }
        if (t === 17) { this.hit.clear(); sfx.boing(); noise(0.25, 0.1, 3000); f.vy = -12; burst(f.x, f.y, '#9fd8f5', 12, 4, 4); ring(f.x, f.y - 10, '#ffffff', 50); }
      },
      box: t => t >= 3 && t < 9 ? { ox: 0, oy: -20, w: 60, h: 40, dmg: 5, kb: 5, growth: 0.07, ang: 80 } : t >= 17 && t < 23 ? { ox: 0, oy: -10, w: 90, h: 44, dmg: 7, kb: 6.5, growth: 0.09, ang: 70 } : null, ctrl: true
    };
  },
  // Sam: a toaster appears, DING!, and he pops out very high
  toaster(f) {
    return {
      dur: 36, update(f, t) {
        if (t === 1) {
          tone(500, 0.05, 'square', 0.04);
          fx(f, { x: f.x, y: f.y + 2, life: 40, drawFn(c, p) {
            c.globalAlpha = Math.min(1, p.life / 8);
            c.fillStyle = '#c0c7cf'; c.beginPath(); c.roundRect(-26, -30, 52, 30, 8); c.fill();
            c.fillStyle = '#8c959e'; c.fillRect(-20, -30, 16, 4); c.fillRect(4, -30, 16, 4);
            c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-22, -24, 3, 18);
            c.fillStyle = '#e63946'; c.fillRect(20, -16, 6, 6);
          } });
        }
        if (t < 9) { f.vy = Math.min(f.vy, 0.5); f.vx *= 0.8; }
        if (t === 9) { tone(1800, 0.15, 'sine', 0.06); f.vy = -18.5; f.vx = f.facing * 1.5; burst(f.x, f.y, '#d9a066', 10, 3, 3); floatText(f.x, f.y - f.h - 10, 'DING!', '#e63946'); }
      },
      box: t => t >= 9 && t < 13 ? { ox: 0, oy: -6, w: 76, h: 30, dmg: 8, kb: 7, growth: 0.1, ang: 80 } : t >= 13 && t < 20 ? { ox: 0, oy: -60, w: 46, h: 40, dmg: 5, kb: 5, growth: 0.07, ang: 88 } : null, ctrl: true
    };
  },
  // Pato: a water geyser shoots him up and launches anyone underneath
  geyser(f) {
    return {
      dur: 32, update(f, t) {
        if (t === 2) {
          noise(0.5, 0.1, 2200);
          fx(f, { x: f.x, y: f.y + 4, life: 26, drawFn(c, p) {
            const h = Math.min(120, p.t * 16), w = Math.sin(p.t * 0.9) * 3;
            c.globalAlpha = Math.min(1, p.life / 8) * 0.85; c.fillStyle = '#7cc6e8';
            c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-8, -h * 0.5, -10 + w, -h); c.lineTo(10 + w, -h); c.quadraticCurveTo(8, -h * 0.5, 14, 0); c.closePath(); c.fill();
            ell(c, w, -h, 16, 8, '#e6f6ff');
          } });
        }
        if (t === 4) { f.vy = -16.5; f.vx = f.facing * 1.5; }
        if (t >= 4 && t < 14 && t % 2 === 0) parts.push({ x: f.x + (Math.random() - 0.5) * 20, y: f.y + 4, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 2, life: 18, max: 18, col: '#9fd8f5', size: 4, type: 'dot' });
      },
      box: t => t >= 4 && t < 14 ? { ox: 0, oy: 10, w: 40, h: 70, dmg: 7, kb: 6.5, growth: 0.09, ang: 90 } : null, ctrl: true
    };
  },
  // Rosa: ride an inflatable flamingo up slowly, then it pecks forward
  floaty(f) {
    return {
      dur: 44, multi: 10, update(f, t) {
        if (t === 2) {
          tone(400, 0.4, 'sine', 0.05, 300);
          fx(f, { life: 42, upd: follow(f, 0, 0), drawFn(c, p) {
            c.scale(p.face || 1, 1); c.globalAlpha = Math.min(1, p.life / 6);
            const peck = p.t >= 30 ? Math.min(1, (p.t - 30) / 3) : 0, hx = 22 + peck * 22, hy = -40 + peck * 10;
            ell(c, 0, 6, 28, 10, '#ff8fab'); ell(c, -4, 3, 18, 5, '#ffc2d1');
            c.beginPath(); c.moveTo(18, 2); c.quadraticCurveTo(32, -18, hx, hy); c.strokeStyle = '#ff8fab'; c.lineWidth = 7; c.lineCap = 'round'; c.stroke();
            ell(c, hx, hy - 2, 7, 6, '#ff8fab'); poly(c, [[hx + 5, hy - 4], [hx + 15, hy + 1], [hx + 5, hy + 2]], '#1d2340');
            ell(c, hx + 1, hy - 4, 1.4, 1.4, '#1d2340');
          } });
        }
        if (t >= 2 && t < 36) f.vy = -7;
        if (t === 31) { sfx.swing(); this.hit.clear(); }
      },
      box: t => t >= 31 && t < 37 ? { ox: 36, oy: -38, w: 46, h: 36, dmg: 9, kb: 6.5, growth: 0.1, ang: 55 } : t >= 2 && t < 30 && t % 10 < 2 ? { ox: 0, oy: 0, w: 60, h: 24, dmg: 2, kb: 3, growth: 0.02, ang: 80 } : null, ctrl: true
    };
  },
  // EbiDun: hop up in a splash of hot frying oil that burns
  tempura(f) {
    return {
      dur: 30, update(f, t) {
        if (t === 3) { noise(0.4, 0.08, 4500); f.vy = -16; f.vx = f.facing * 3; }
        if (t >= 3 && t < 16 && t % 2 === 0) parts.push({ x: f.x + (Math.random() - 0.5) * 30, y: f.y - Math.random() * 20, vx: (Math.random() - 0.5) * 4, vy: 1 + Math.random() * 2, life: 16, max: 16, col: Math.random() < 0.5 ? '#ffd166' : '#f4a261', size: 3, type: 'dot' });
      },
      box: t => t >= 3 && t < 14 ? { ox: 0, oy: -20, w: 70, h: 50, dmg: 6, kb: 5.5, growth: 0.08, ang: 78, onHit: o => { o.burn = 60; o.burnBy = f; } } : null, ctrl: true
    };
  },
  // Platana: a model's leap with a camera flash at the top that dazzles
  runway(f) {
    return {
      dur: 34, update(f, t) {
        if (t === 3) { sfx.up(); f.vy = -15.5; f.vx = f.facing * 6; }
        if (t === 14) { this.hit.clear(); tone(2000, 0.05, 'square', 0.04); noise(0.1, 0.1, 5000); ring(f.x, f.y - f.h / 2, '#ffffff', 70); burst(f.x, f.y - f.h / 2, '#fff6c4', 14, 5, 4); }
      },
      box: t => t >= 3 && t < 12 ? { ox: 16, oy: -40, w: 50, h: 50, dmg: 6, kb: 5.5, growth: 0.08, ang: 70 } : t >= 14 && t < 18 ? { ox: 0, oy: -32, w: 120, h: 100, dmg: 3, kb: 2, growth: 0, ang: 60, stun: 22, stunText: 'Dazzled!' } : null, ctrl: true
    };
  },
  // PisangDun: a monkey friend throws him up and forward
  monkeylift(f) {
    return {
      dur: 32, update(f, t) {
        if (t === 1) {
          tone(500, 0.08, 'sine', 0.05); setTimeout(() => tone(800, 0.12, 'sine', 0.05), 100);
          fx(f, { x: f.x - f.facing * 16, y: f.y, face: f.facing, life: 24, drawFn(c, p) {
            c.scale(p.face, 1); c.globalAlpha = Math.min(1, p.life / 6);
            const up = p.t > 4 ? 1 : p.t / 4;
            line(c, -8, -18, -14 + up * 6, -18 - up * 22, '#7a4a2a', 5); line(c, 8, -18, 14 - up * 6, -18 - up * 22, '#7a4a2a', 5);
            ell(c, 0, -10, 13, 12, '#7a4a2a'); ell(c, 0, -26, 10, 9, '#7a4a2a'); ell(c, 0, -24, 6.5, 5.5, '#e9c9a0');
            ell(c, -10, -27, 3.5, 3.5, '#e9c9a0'); ell(c, 10, -27, 3.5, 3.5, '#e9c9a0');
            ell(c, -2.5, -26, 1.2, 1.5, '#1d2340'); ell(c, 2.5, -26, 1.2, 1.5, '#1d2340');
          } });
        }
        if (t < 5) { f.vx *= 0.6; f.vy = Math.min(f.vy, 1); }
        if (t === 5) { f.vy = -16.5; f.vx = f.facing * 6.5; }
      },
      box: t => t >= 5 && t < 10 ? { ox: -10, oy: -6, w: 70, h: 40, dmg: 8, kb: 6, growth: 0.09, ang: 60 } : t >= 10 && t < 18 ? { ox: 14, oy: -50, w: 44, h: 40, dmg: 5, kb: 5, growth: 0.07, ang: 75 } : null, ctrl: true
    };
  },
  // Mi: spits seeds straight down to blast himself up
  seedrocket(f) {
    return {
      dur: 30, update(f, t) {
        if (t === 3) { f.vy = -15.5; f.vx = f.facing * 2; }
        if (t >= 3 && t <= 12 && t % 3 === 0) {
          tone(450 + Math.random() * 150, 0.04, 'square', 0.03);
          addProj({ type: 'seed', owner: f, x: f.x + (Math.random() - 0.5) * 10, y: f.y, vx: (Math.random() - 0.5) * 3, vy: 9, g: 0.1, r: 6, dmg: 2, kb: 3, growth: 0.02, ang: -80, life: 30 });
        }
      },
      box: t => t >= 3 && t < 12 ? { ox: 0, oy: -56, w: 48, h: 40, dmg: 6, kb: 5.5, growth: 0.08, ang: 85 } : null, ctrl: true
    };
  },
  // Peanut: three little bouncy hops, each one bonks whoever is below
  triplehop(f) {
    return {
      dur: 36, update(f, t) {
        if (t === 2 || t === 13 || t === 24) { this.hit.clear(); f.vy = -10.5; f.vx = f.facing * 2.5; tone(600 + t * 12, 0.08, 'triangle', 0.05); ring(f.x, f.y, '#d8a860', 20); }
      },
      box: t => (t >= 2 && t < 7) || (t >= 13 && t < 18) || (t >= 24 && t < 29) ? { ox: 0, oy: -4, w: 50, h: 26, dmg: 4, kb: 4.5, growth: 0.06, ang: 75 } : null, ctrl: true
    };
  },
  // PumpkinDun: shoots a vine up and forward and pulls himself to it
  grapple(f) {
    return {
      dur: 34, update(f, t) {
        if (t === 1) {
          sfx.swing();
          this.tx = f.x + f.facing * 120; this.ty = f.y - f.h - 140;
          const a = this;
          fx(f, { life: 26, upd(p) { p.x = f.x; p.y = f.y - f.h * 0.7; }, drawFn(c, p) {
            const k = Math.min(1, p.t / 7), ex = (a.tx - p.x) * k, ey = (a.ty - p.y) * k;
            c.globalAlpha = Math.min(1, p.life / 6);
            c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(ex * 0.5 + 10, ey * 0.5, ex, ey); c.strokeStyle = '#3f7a3a'; c.lineWidth = 4; c.lineCap = 'round'; c.stroke();
            ell(c, ex, ey, 7, 4, '#4caf50', 0.6); ell(c, ex * 0.5, ey * 0.5, 5, 3, '#6db04a', -0.6);
          } });
        }
        if (t < 8) { f.vy = Math.min(f.vy, 1); f.vx *= 0.8; }
        if (t >= 8 && t < 24) {
          const dx = this.tx - f.x, dy = this.ty - (f.y - f.h), d = Math.hypot(dx, dy) || 1;
          if (d > 24) { f.vx = dx / d * 13; f.vy = dy / d * 13; } else { f.vx *= 0.6; f.vy = Math.min(f.vy, -2); }
        }
      },
      box: t => t >= 6 && t < 10 ? { ox: 120, oy: -f.h - 130, w: 44, h: 44, dmg: 5, kb: 5, growth: 0.07, ang: 70 } : t >= 10 && t < 24 ? { ox: 10, oy: -30, w: 52, h: 52, dmg: 7, kb: 6, growth: 0.09, ang: 70 } : null, ctrl: true
    };
  },
  // HappyPing: rockets up on a firework that bursts at the top
  firework(f) {
    const COLS = ['#ffd23f', '#e63946', '#2a9d58', '#7b5cff'];
    return {
      dur: 34, update(f, t) {
        if (t === 3) { noise(0.4, 0.07, 3000); f.vy = -15; f.vx = f.facing * 1.5; }
        if (t >= 3 && t < 18) parts.push({ x: f.x + (Math.random() - 0.5) * 8, y: f.y, vx: (Math.random() - 0.5) * 2, vy: 3 + Math.random() * 2, life: 16, max: 16, col: COLS[t % 4], size: 3, type: 'dot' });
        if (t === 18) {
          this.hit.clear(); sfx.boom(); shake = Math.max(shake, 5);
          COLS.forEach(col => burst(f.x, f.y - f.h / 2, col, 8, 6, 3)); ring(f.x, f.y - f.h / 2, '#ffd23f', 80);
          f.vy = Math.min(f.vy, -4);
        }
      },
      box: t => t >= 3 && t < 12 ? { ox: 0, oy: -60, w: 44, h: 36, dmg: 4, kb: 4, growth: 0.05, ang: 85 } : t >= 18 && t < 22 ? { ox: 0, oy: -32, w: 110, h: 110, dmg: 9, kb: 7, growth: 0.1, ang: 60 } : null, ctrl: true
    };
  }
});

// ----- hand out the new up specials -----
const NEW_UPS = {
  waddles: ['caffeine', 'Caffeine Rocket', 'Jittery coffee rocket: zigzags up with lots of small hits, then a final jolt'],
  verano: ['bellyflop', 'Belly Flop Bounce', 'Two bouncy belly flops in a row; each one splashes foes'],
  sambammerham: ['toaster', 'Toaster Pop', 'A toaster appears, DING!, and pops him very high; the pop hits foes beside him'],
  pato: ['geyser', 'Snorkel Geyser', 'A water geyser shoots him up and launches anyone standing underneath'],
  rosa: ['floaty', 'Flamingo Float', 'Ride an inflatable flamingo slowly upward, then it pecks forward'],
  ebidun: ['tempura', 'Tempura Pop', 'Hop up in a splash of hot frying oil that sets foes burning'],
  platana: ['runway', 'Runway Leap', 'A model leap forward with a camera flash at the top that dazzles foes'],
  pisangdun: ['monkeylift', 'Monkey Lift', 'A monkey friend throws him up and forward'],
  mi: ['seedrocket', 'Seed Rocket', 'Spits seeds straight down to blast himself upward'],
  peanut: ['triplehop', 'Triple Hop', 'Three little bouncy hops; each one bonks foes below'],
  pumpkindun: ['grapple', 'Vine Grapple', 'Shoots a vine up and forward and pulls himself to it'],
  happyping: ['firework', 'Fiesta Firework', 'Rockets up on a firework that bursts at the top']
};
Object.entries(NEW_UPS).forEach(([id, [key, name, desc]]) => {
  const c = CHARS.find(c => c.id === id); if (!c) return;
  Object.assign(c, { upSpecial: key, upName: name, upDesc: desc });
  UP_DESC[key] = desc;
});

// ----- normal attacks: own names (and own feel) for the fighters that shared them -----
// A(x offset, y offset, width, height, damage, knockback, growth, angle, startup, active, recovery, in-air)
const NEW_ATTACKS = {
  // the five starters were all called "Quick jab"
  nono: { jab: 'Flipper Jab' }, minnie: { jab: 'Bow Bop' }, gale: { jab: 'Button Mash' }, owen: { jab: 'Feather Poke' }, seahorse: { jab: 'Snout Tap' },
  // the five ducklings had exactly the same attacks
  pato: { jab: 'Goggle Snap', side: 'Flipper Torpedo', atk: { // quick and low
    fwd: A(30, -26, 40, 28, 6, 4.5, 0.1, 36, 3, 3, 8), side: A(44, -22, 58, 26, 8, 6, 0.12, 24, 6, 5, 12) } },
  verano: { jab: 'Sunscreen Slap', side: 'Towel Whip', atk: { // long reach, a bit slower
    fwd: A(34, -32, 46, 30, 7, 5, 0.11, 40, 5, 4, 11), side: A(52, -30, 76, 26, 9, 6, 0.12, 30, 9, 5, 16) } },
  rosa: { jab: 'Wing Flutter', side: 'Pink Kick', atk: { // high-angle kicks that pop foes up
    fwd: A(30, -34, 40, 34, 6, 5, 0.11, 55, 4, 5, 9), side: A(40, -38, 50, 36, 9, 6, 0.12, 52, 7, 5, 13), up: A(4, -80, 56, 36, 8, 6.5, 0.12, 90, 5, 4, 12) } },
  platana: { jab: 'Purse Swing', side: 'Heel Strike', atk: { // hits hard, recovers slowly
    fwd: A(34, -32, 44, 32, 8, 5.5, 0.12, 36, 5, 4, 12), side: A(40, -20, 48, 30, 11, 6.5, 0.14, 30, 8, 4, 18) } },
  mi: { jab: 'Rind Slap', side: 'Melon Slam', atk: { // heavy, with a strong spike
    fwd: A(32, -30, 42, 32, 8, 5, 0.12, 38, 5, 4, 12), side: A(42, -34, 54, 40, 11, 6.5, 0.135, 34, 9, 5, 17), down: A(2, -2, 50, 32, 11, 6, 0.11, -78, 7, 5, 15, true) } },
  // look-alike pairs: give one of each pair its own feel
  pumpkindun: { jab: 'Stem Bonk', atk: { // slower and heavier than CocoDun
    fwd: A(34, -34, 44, 34, 8, 5.5, 0.12, 36, 6, 4, 13), side: A(42, -30, 54, 40, 11, 6.5, 0.14, 30, 9, 5, 18) } },
  peanut: { atk: { // smaller and quicker than OWA
    fwd: A(28, -28, 36, 28, 5, 4.5, 0.1, 42, 2, 3, 7), side: A(34, -28, 46, 30, 7, 5, 0.115, 36, 5, 4, 10), up: A(2, -64, 42, 30, 5, 5.5, 0.1, 88, 3, 4, 8) } },
  xping: { atk: { // icy long-reach swipes, unlike HappyPing
    fwd: A(32, -34, 46, 30, 7, 5, 0.11, 40, 4, 4, 10), side: A(46, -32, 64, 28, 9, 6, 0.125, 26, 8, 5, 15), down: A(2, -2, 48, 30, 9, 5, 0.1, -66, 6, 5, 13, true) } }
};
Object.entries(NEW_ATTACKS).forEach(([id, m]) => {
  const c = CHARS.find(c => c.id === id); if (!c) return;
  if (m.jab) c.jabName = m.jab;
  if (m.side) c.sideName = m.side;
  if (m.atk) c.atk = Object.assign({}, c.atk, m.atk);
});


;// ==================== ledge.js ====================
// ===== Ledge grab: falling fighters catch the corner of the main stage =====
DASH.add('shadowstep');
const LEDGE_HANG = 300; // frames before they lose grip and drop
function ledgeTaken(side, me) { return game && game.fighters.some(o => o !== me && o.ledge && o.ledge.side === side); }
function ledgeSpot(f, side) { const m = STAGE.main; return { x: side < 0 ? m.x1 - f.w / 2 - 1 : m.x2 + f.w / 2 + 1, y: m.y + f.h * 0.62 }; }
{
  const base = Fighter.prototype.update;
  Fighter.prototype.update = function (inp) {
    if (this.dead || !this.ledge) {
      if (this.dead) this.ledge = null;
      base.call(this, inp);
      if (this.ledgeCd > 0) this.ledgeCd--;
      if (!this.dead && !this.ledge) this.tryLedge(inp);
      return;
    }
    // hanging on the ledge
    const L = this.ledge, m = STAGE.main, s = L.side, sp = ledgeSpot(this, s);
    L.t++; if (this.inv > 0) this.inv--; if (this.cool > 0) this.cool--;
    this.x = sp.x; this.y = sp.y; this.vx = this.vy = 0; this.ground = null; this.facing = -s; this.act = null;
    const toward = s < 0 ? inp.r : inp.l, away = s < 0 ? inp.lP : inp.rP;
    if (inp.jumpP || inp.atkP || inp.spcP || (toward && L.t > 8)) { // climb up onto the stage
      this.ledge = null; this.x = s < 0 ? m.x1 + this.w / 2 + 6 : m.x2 - this.w / 2 - 6; this.y = m.y; this.ground = m;
      this.inv = Math.max(this.inv, 10); this.squash = 1.15; sfx.jump(); this.ledgeCd = 20;
      if (inp.jumpP) { this.vy = -this.def.jump * 0.85; this.ground = null; }
    } else if (inp.downP || away || L.t > LEDGE_HANG) { // let go
      this.ledge = null; this.ledgeCd = 40; this.vy = 1; this.x += s * 6;
    }
  };
  Fighter.prototype.tryLedge = function (inp) {
    if (this.ledgeCd > 0 || this.ground || this.vy <= 0 || this.hitstun > 0 || this.grabbedBy || this.grabbing || this.stun > 0 || this.bubbled > 0 || inp.d) return;
    if (this.act && !this.act.isUp && this.act.kind !== 'dodge') return; // only while falling freely (or after a recovery move)
    const m = STAGE.main, top = this.y - this.h;
    if (top > m.y + 8 || this.y < m.y + 4) return; // the corner has to be at hand height
    for (const s of [-1, 1]) {
      const edge = s < 0 ? m.x1 : m.x2, dx = (this.x - edge) * s; // positive = outside the stage
      if (dx < -6 || dx > this.w / 2 + 34 || ledgeTaken(s, this)) continue;
      this.ledge = { side: s, t: 0 }; this.act = null;
      this.jumps = this.def.airJumps; this.usedUp = false; this.helpless = false; this.usedSide = false; this.usedDodge = false;
      this.inv = Math.max(this.inv, 40);
      const sp = ledgeSpot(this, s); this.x = sp.x; this.y = sp.y; this.vx = this.vy = 0;
      tone(500, 0.06, 'triangle', 0.05); ring(edge, m.y, '#ffffff', 22);
      return;
    }
  };
}
// getting hit or grabbed knocks you off the ledge
{
  const base = applyHit;
  applyHit = function (t, h, atk, dirX) { t.ledge = null; t.ledgeCd = 30; return base(t, h, atk, dirX); };
}
// hanging pose: flippers/arms reaching up to the corner
{
  const basePose = Fighter.prototype.pose;
  Fighter.prototype.pose = function () { const p = basePose.call(this); if (this.ledge) { p.atk = 'up'; p.air = true; p.run = false; } return p; };
}


;// ==================== bagheera.js ====================
// ===== Bagheera, remade: a small, cute panther cub with big yellow eyes and a brand-new moveset =====
// Hiss! (neutral), Pounce & Scratch (side), Treetop Flip (up), Catnap (down)
function bagEye(c, x, y, p, slit) { // big yellow cat eyes with black pupils and a shine
  if (p.hurt) { line(c, x - 3, y - 3, x + 3, y + 3, '#ffd60a', 1.8); line(c, x + 3, y - 3, x - 3, y + 3, '#ffd60a', 1.8); return; }
  if (((p.t + 15) % 170) < 6) return line(c, x - 4, y, x + 4, y, '#ffd60a', 1.8);
  ell(c, x, y, 4.4, 5.2, '#ffd60a');
  ell(c, x + 0.7, y + 0.5, slit ? 1 : 2.6, slit ? 3.8 : 3.4, '#0a0a0a');
  ell(c, x - 1.3, y - 2.2, 1.4, 1.4, '#ffffff'); ell(c, x + 1.6, y + 2, 0.6, 0.6, '#ffffff');
}
function drawBagheeraCub(c, p) {
  const t = p.actT, an = p.anim, g = p.t * 0.45, run = p.run;
  const nap = an === 'catnap' && t < 50, stretch = an === 'catnap' && t >= 50 && t < 66;
  const hiss = an === 'hiss' && t < 22, pounce = an === 'wallpounce', flip = an === 'treeflip' && t >= 3 && t < 24;
  const bob = run ? -Math.abs(Math.sin(g)) * 2 : nap ? Math.sin(p.t * 0.05) * 0.8 : Math.sin(p.t * 0.07) * 0.8;
  const G = lg(c, 0, -46, 0, 0, [[0, '#7fb3d9'], [0.32, '#33425a'], [0.66, '#15171f'], [1, '#08080c']]);
  c.save();
  if (flip) { c.translate(0, -18); c.rotate((t - 3) / 21 * Math.PI * 2); c.translate(0, 18); }
  c.translate(0, bob);
  if (nap) { // curled up in a ball, tail wrapped around, fast asleep
    ell(c, 0, -10, 20, 10.5, G);
    c.beginPath(); c.moveTo(-18, -6); c.quadraticCurveTo(-4, 4, 20, -3); c.strokeStyle = G; c.lineWidth = 4.5; c.lineCap = 'round'; c.stroke();
    poly(c, [[4, -18], [6, -28], [11, -21]], G); poly(c, [[12, -21], [17, -28], [19, -17]], G);
    ell(c, 12, -14, 11, 9, G);
    c.globalAlpha *= 0.3; ell(c, 9, -20, 6, 2, '#dff3ff'); ell(c, -4, -18, 10, 2, '#dff3ff'); c.globalAlpha /= 0.3;
    c.strokeStyle = '#d4b400'; c.lineWidth = 1.5;
    [9, 16].forEach(x => { c.beginPath(); c.arc(x, -15, 2.4, 0.2, Math.PI - 0.2); c.stroke(); });
    poly(c, [[18, -12], [21, -12], [19.5, -10]], '#e88fa6');
    c.restore(); return;
  }
  // tail: swishes, puffs straight up when hissing
  const sw = Math.sin(p.t * 0.1) * 4;
  c.beginPath(); c.moveTo(-15, -13);
  if (hiss) c.bezierCurveTo(-24, -16, -26, -30, -22, -42);
  else c.bezierCurveTo(-27, -13, -30 + sw, -26, -24 + sw, -34);
  c.strokeStyle = G; c.lineWidth = hiss ? 6 : 4.5; c.lineCap = 'round'; c.stroke();
  // little legs
  const leg = (x, ph, dk) => {
    const s = run ? Math.sin(ph) * 5 : p.air ? 3 : 0, lift = run ? Math.max(0, Math.cos(ph)) * 3 : 0;
    line(c, x, -10, x + s, -3 - lift, dk ? '#0f1016' : G, 6); ell(c, x + s + 1.5, -2.5 - lift, 4, 2.4, '#0d0d12');
  };
  leg(-11, g + Math.PI, true); leg(7, g + 0.6 + Math.PI, true);
  leg(-6, g); if (!stretch) leg(11, g + 0.6);
  // body, arched up when hissing, stretched long when pouncing
  const arch = hiss ? 5 : 0, len = pounce ? 22 : 18;
  ell(c, -1, -14 - arch * 0.6, len, 10 + arch * 0.4, G);
  if (hiss) for (let i = -3; i <= 2; i++) poly(c, [[-3 + i * 5, -22 - arch], [-1 + i * 5, -29 - arch], [1 + i * 5, -22 - arch]], '#15171f');
  c.globalAlpha *= 0.3; ell(c, -3, -21 - arch, 12, 2.2, '#dff3ff'); c.globalAlpha /= 0.3;
  // front paw: swipes on attacks, reaches out with claws when pouncing, stretches forward on the floor after a nap
  const swipe = p.atk && p.atk !== 'charge' && !hiss && an !== 'catnap' && !flip;
  if (stretch) { line(c, 10, -8, 27, -3, G, 6); ell(c, 29, -2.5, 4.5, 2.6, '#0d0d12'); }
  else if (swipe || pounce) {
    const a = pounce ? -1.6 + Math.sin(p.t * 0.9) * 0.5 : limbAngle(p), [ex, ey] = limbEnd(11, -14, a, 13);
    line(c, 11, -14, ex, ey, G, 6); ell(c, ex, ey, 4.2, 3.6, '#0d0d12');
    const nx = -Math.sin(a), ny = Math.cos(a);
    [-2.2, 0, 2.2].forEach(k => line(c, ex + nx * 3 - ny * k, ey + ny * 3 + nx * k, ex + nx * 6 - ny * k * 1.3, ey + ny * 6 + nx * k * 1.3, '#f2f2f8', 1.2));
  }
  // big round head
  const hx = 14 + (pounce ? 6 : 0), hy = -27 + (stretch ? 9 : 0) - (hiss ? 3 : 0);
  poly(c, [[hx - 11, hy - 5], [hx - 8, hy - 18], [hx - 1, hy - 10]], G); poly(c, [[hx - 8.5, hy - 7], [hx - 7.5, hy - 14], [hx - 3, hy - 9]], '#e88fa6');
  poly(c, [[hx + 2, hy - 10], [hx + 8, hy - 18], [hx + 11, hy - 5]], G); poly(c, [[hx + 4, hy - 9], [hx + 7.5, hy - 14], [hx + 8.5, hy - 7]], '#e88fa6');
  ell(c, hx, hy, 13, 12, G);
  c.globalAlpha *= 0.3; ell(c, hx - 3, hy - 8, 6, 2, '#dff3ff'); c.globalAlpha /= 0.3;
  ell(c, hx + 6, hy + 5, 5.5, 3.8, '#262b3a');
  poly(c, [[hx + 7, hy + 2], [hx + 11, hy + 2], [hx + 9, hy + 4.5]], '#e88fa6');
  if (hiss) { ell(c, hx + 8, hy + 8, 3.4, 3, '#c2415d'); poly(c, [[hx + 6, hy + 5.5], [hx + 7, hy + 8], [hx + 7.6, hy + 5.5]], '#fff'); poly(c, [[hx + 9, hy + 5.5], [hx + 9.8, hy + 8], [hx + 10.6, hy + 5.5]], '#fff'); }
  else { c.strokeStyle = '#8a90a0'; c.lineWidth = 1; c.beginPath(); c.arc(hx + 7.5, hy + 5.5, 1.5, 0.2, Math.PI - 0.2); c.arc(hx + 10.5, hy + 5.5, 1.5, 0.2, Math.PI - 0.2); c.stroke(); }
  bagEye(c, hx - 3, hy - 2, p, hiss); bagEye(c, hx + 6, hy - 2, p, hiss);
  c.strokeStyle = 'rgba(220,225,235,.45)'; c.lineWidth = 0.8;
  [-2, 0.5, 3].forEach(dy => { c.beginPath(); c.moveTo(hx + 10, hy + 5); c.lineTo(hx + 20, hy + 4 + dy * 1.4); c.stroke(); });
  c.restore();
}

// ----- his moves -----
Object.assign(SPECIALS, {
  hiss(f) { // puffs up and hisses: a short cone that shoves foes away hard; a get-off-me move
    return {
      dur: 30, anim: 'hiss', update(f, t) {
        f.vx *= 0.7; if (!f.ground) f.vy = Math.min(f.vy, 1.2);
        if (t === 6) { noise(0.35, 0.09, 4200); tone(220, 0.2, 'sawtooth', 0.03, -80); ring(f.x + f.facing * 30, f.y - 24, '#ffd60a', 34); floatText(f.x + f.facing * 20, f.y - f.h - 26, 'HSSSS!', '#ffd60a'); }
        if (t >= 6 && t < 16 && t % 2 === 0) parts.push({ x: f.x + f.facing * 26, y: f.y - 24 + (Math.random() - 0.5) * 20, vx: f.facing * 5, vy: (Math.random() - 0.5) * 2, life: 10, max: 10, col: '#e9f4ff', size: 3, type: 'streak' });
      },
      box: t => t >= 6 && t < 16 ? { ox: 38, oy: -22, w: 64, h: 44, dmg: 3, kb: 7.5, growth: 0.04, ang: 25 } : null, ctrl: false, cool: 40
    };
  }
});
SPC_DESC.hiss = 'Puffs up and hisses: a short blast in front that shoves foes away hard';

Object.assign(UPS, {
  treeflip(f) { // a spinning front flip straight up, as if jumping into a tree; leaves fly off
    return {
      dur: 32, multi: 5, anim: 'treeflip', update(f, t) {
        if (t === 3) { sfx.jump(); tone(520, 0.18, 'triangle', 0.04, 400); f.vy = -15.2; f.vx = f.facing * 3; }
        if (t >= 3 && t < 20 && t % 3 === 0) parts.push({ x: f.x + (Math.random() - 0.5) * 30, y: f.y - 18, vx: (Math.random() - 0.5) * 2, vy: 1.2, life: 26, max: 26, col: t % 2 ? '#3a7d44' : '#6fbf4a', size: 4, type: 'dot' });
        if (t === 18) this.hit.clear();
      },
      box: t => t >= 3 && t < 18 ? { ox: 0, oy: -20, w: 50, h: 50, dmg: 2, kb: 3, growth: 0.02, ang: 85, both: true } : t >= 18 && t < 23 ? { ox: 16, oy: -24, w: 46, h: 38, dmg: 6, kb: 6, growth: 0.09, ang: 60 } : null, ctrl: true
    };
  }
});
UP_DESC.treeflip = 'A spinning flip up into the treetops; several little hits, then a kick at the end';

SIDE_SPC.bagheera = { name: 'Pounce & Scratch', desc: 'Pounces forward. If he lands on a foe he clings on, scratches four times, then kicks off', make(f) {
  let foe = null;
  const a = {
    dur: 60, slide: true, anim: 'wallpounce', lt: 0, update(f, t) {
      if (!foe) {
        if (t < 6) f.vx *= 0.6;
        if (t === 6) { sfx.swing(); f.vx = f.facing * 10; f.vy = f.ground ? -5 : -2; f.ground = null; }
        if (t === 26) this.dur = 36; // missed: a short landing
        return;
      }
      const k = t - this.lt;
      if (foe.dead || foe.shielding || !game.fighters.includes(foe)) { foe = null; this.dur = t + 8; return; }
      f.x = foe.x - f.facing * (foe.w / 2 + 8); f.y = foe.y - foe.h * 0.25; f.vx = 0; f.vy = 0;
      foe.vx = 0; foe.vy = 0; foe.hitstun = Math.max(foe.hitstun, 6);
      if (k > 0 && k % 6 === 0 && k <= 24) {
        hitDirect(foe, f, { dmg: 2, kb: 0.3, growth: 0, ang: 80 }, f.facing);
        noise(0.05, 0.08, 3500);
        for (let i = 0; i < 3; i++) parts.push({ x: foe.x + (Math.random() - 0.5) * 14, y: foe.y - foe.h / 2 + (i - 1) * 6, vx: f.facing * 3, vy: 1.5, life: 8, max: 8, col: '#ffffff', size: 3, type: 'streak' });
      }
      if (k === 30) {
        hitDirect(foe, f, { dmg: 5, kb: 7, growth: 0.1, ang: 40 }, f.facing);
        sfx.boing(); ring(foe.x, foe.y - foe.h / 2, '#ffd60a', 30);
        f.vy = -8; f.vx = -f.facing * 4.5; foe = null; this.dur = t + 12;
      }
    },
    box: t => !foe && t >= 6 && t < 26 ? { ox: 20, oy: -16, w: 40, h: 30, dmg: 3, kb: 0.5, growth: 0, ang: 80,
      onHit: o => { if (o.shielding) return; foe = o; a.lt = a.t; floatText(o.x, o.y - o.h - 30, 'Got you!', '#ffd60a'); } } : null,
    ctrl: false, cool: 34
  };
  return a;
} };

DOWN_SPC.bagheera = { name: 'Catnap', desc: 'Curls up for a quick nap and heals 4%, then wakes with a big stretch that knocks foes away. In the air he only stretches', make(f) {
  return {
    dur: 72, anim: 'catnap', update(f, t) {
      f.vx *= 0.5;
      if (t === 1 && !f.ground) this.t = 50; // no time to nap in the air
      if (t < 50) {
        if (t % 12 === 0) { f.dmg = Math.max(0, f.dmg - 1); floatText(f.x + 10, f.y - f.h - 6, 'z', '#86b9e0'); ring(f.x, f.y - 12, '#b9e2f8', 22); }
        if (t === 2) tone(300, 0.4, 'sine', 0.03, -120);
      }
      if (t === 56) {
        noise(0.2, 0.1, 1200); tone(180, 0.25, 'triangle', 0.05, 200); floatText(f.x, f.y - f.h - 24, 'Mrrrow!', '#ffd60a');
        ring(f.x + f.facing * 14, f.y - 10, '#ffd60a', 70);
        fx(f, { type: 'blast', x: f.x + f.facing * 14, y: f.y - 10, life: 6, r: 66, pierce: true, landed: true, dmg: 7, kb: 6.5, growth: 0.1, ang: 55 });
      }
    }, box: () => null, ctrl: false, cool: 90
  };
} };

Object.assign(CHARS.find(c => c.id === 'bagheera'), {
  draw: drawBagheeraCub, pscale: 1, tag: 'A little panther cub from the jungle', w: 44, h: 34, weight: 0.8, speed: 6.4, airSpeed: 5.4, jump: 14, airJumps: 1, fall: 0.66,
  special: 'hiss', upSpecial: 'treeflip', specialName: 'Hiss!', upName: 'Treetop Flip', jabName: 'Kitten Swat', sideName: 'Paw Flurry',
  stats: { power: 2, speed: 5, weight: 2 },
  atk: { fwd: A(26, -18, 32, 22, 5, 4.5, 0.1, 38, 3, 3, 7), side: A(32, -16, 44, 24, 8, 6, 0.12, 32, 6, 4, 12), up: A(10, -40, 40, 30, 7, 6, 0.11, 85, 4, 4, 10), down: A(4, -2, 44, 24, 8, 5, 0.1, -70, 5, 5, 11, true) }
});


;// ==================== chars9.js ====================
// ===== Four new fighters: Fonjum & Adelie, Leon, Slalie and Ben =====
// all of them are secret (unlocked in menu.js); drawings face right with the feet at y = 0

// ----------------------------------------------------------------------------------------------
// Fonjum & Adelie: a musical duo. Fonjum is a puffin with a guitar, Adelie a fluffy-haired penguin with a microphone.
function duoNote(c, glyph, col, size) {
  c.font = `bold ${size}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = 3; c.strokeStyle = '#ffffff'; c.strokeText(glyph, 0, 0); c.fillStyle = col; c.fillText(glyph, 0, 0);
}
function drawDuo(c, p) {
  const t = p.actT, an = p.anim, fs = p.run ? Math.sin(p.t * 0.35) * 5 : 0;
  const groove = p.run || p.air ? 0 : Math.sin(p.t * 0.2) * 1.2; // they bob to the beat
  const fly = an === 'fly' && t >= 3 && t < 32, sing = an === 'sing' && t < 22, beat = an === 'beat' && t < 20;
  const flap = fly ? Math.sin(p.t * 1.3) * 0.9 : 0;
  // --- Adelie, behind ---
  c.save(); c.translate(0, groove + (fly ? 8 : 0));
  ell(c, -17 - fs * 0.6, -2, 5, 2.5, '#f4a261'); ell(c, -8 + fs * 0.6, -2, 5, 2.5, '#f4a261');
  flipper(c, -24, -30, 0.5 + flap, 3.5, 9, '#1c2030');
  ell(c, -13, -24, 13, 20, '#1c2030'); ell(c, -10, -20, 9, 15, '#ffffff');
  ell(c, -6, -36, 7, 6, '#ffffff');
  eye(c, -6, -37, 3, p); poly(c, [[-1, -35], [5, -34], [-1, -32]], '#f28c28');
  // the fluffy hair-do
  [[-20, -43, 6, 5], [-14, -48, 7, 6], [-6, -45, 6, 5], [-18, -51, 5, 4.5], [-9, -52, 5.5, 4.5], [-24, -38, 4, 4]].forEach(([x, y, rx, ry], i) => {
    ell(c, x + Math.sin(p.t * 0.1 + i) * 0.6, y, rx, ry, i % 2 ? '#efe2ff' : '#fbf6ff');
  });
  // microphone arm: up to the beak when singing, bops forward on attacks
  const ma = sing ? -2.3 : p.atk && !an ? limbAngle(p) : beat ? -2.8 : -0.9 + Math.sin(p.t * 0.08) * 0.1;
  const [mx, my] = limbEnd(-3, -27, ma, 11);
  line(c, -3, -27, mx, my, '#1c2030', 5);
  line(c, mx, my, mx - Math.sin(ma) * 6, my + Math.cos(ma) * 6, '#3a3f4a', 2.5); ell(c, mx - Math.sin(ma) * 8, my + Math.cos(ma) * 8, 3.2, 3.2, '#9aa3b5');
  c.restore();
  // --- Fonjum the puffin, in front ---
  c.save(); c.translate(0, -groove);
  ell(c, 7 + fs, -2, 5.5, 2.6, '#ff7a1a'); ell(c, 17 - fs, -2, 5.5, 2.6, '#ff7a1a');
  ell(c, 12, -22, 14, 19, '#15161c'); ell(c, 15, -17, 9, 13, '#ffffff');
  ell(c, 12, -40, 12, 10, '#15161c'); ell(c, 17, -37, 8.5, 7.5, '#f2f2f2');
  eye(c, 18, -39, 2.6, p); poly(c, [[16, -42], [21, -41], [18, -40]], '#3a3f4a');
  // the big colourful puffin beak
  poly(c, [[22, -41], [35, -35.5], [22, -29]], '#f26b1d');
  poly(c, [[22, -41], [27, -39], [27, -31], [22, -29]], '#f4c430');
  line(c, 22, -41, 22, -29, '#8a8f98', 1.6);
  // wings: flap hard when flying, otherwise one holds the guitar
  if (fly) { flipper(c, 4, -30, -2.4 + flap, 4, 11, '#15161c'); flipper(c, 20, -30, 2.4 - flap, 4, 11, '#15161c'); }
  const swing = an === 'guitar';
  const ga = swing ? (t < 10 ? -2.7 : t < 16 ? -2.7 + (t - 10) / 6 * 3.3 : 0.6) : p.atk === 'side' || p.atk === 'fwd' ? limbAngle(p) : null;
  if (ga !== null) { // guitar used as a bat
    c.save(); c.translate(14, -28); c.rotate(ga);
    line(c, 0, 0, 0, 14, '#7a4e24', 3); ell(c, 0, 24, 8, 10, '#b5651d'); ell(c, 0, 26, 3, 3, '#3a2210');
    line(c, -2, 14, -2, 32, '#e9e9e9', 0.6); line(c, 2, 14, 2, 32, '#e9e9e9', 0.6);
    c.restore();
  } else if (!fly) { // guitar held across the body, strumming
    c.save(); c.translate(15, -18); c.rotate(-0.55);
    line(c, 4, 0, 26, 0, '#7a4e24', 3); poly(c, [[25, -2.5], [31, -3], [31, 3], [25, 2.5]], '#3a2210');
    ell(c, 0, 0, 9, 7.5, '#b5651d'); ell(c, 1, 0, 2.8, 2.8, '#3a2210');
    line(c, 4, -0.8, 28, -0.8, '#e9e9e9', 0.5); line(c, 4, 0.8, 28, 0.8, '#e9e9e9', 0.5);
    c.restore();
    flipper(c, 8, -28, -0.9 + (sing ? Math.sin(p.t * 0.9) * 0.4 : Math.sin(p.t * 0.2) * 0.15), 4, 10, '#15161c');
  }
  if (sing) { c.save(); c.translate(-8, -62 - (t % 11)); c.globalAlpha *= 0.8; duoNote(c, '♪', '#9b5de5', 13); c.restore(); }
  c.restore();
}

Object.assign(SPECIALS, {
  duet(f) { // both sing: Adelie a high note that sways up and down, Fonjum a low note that flies straight
    return {
      dur: 30, anim: 'sing', update(f, t) {
        if (!f.ground) f.vy = Math.min(f.vy, 1.5);
        if (t !== 10) return;
        sfx.note(4); setTimeout(() => sfx.note(0), 90);
        const mk = (dx, dy, vx, glyph, col, high) => fx(f, { kind: 'duonote', x: f.x + f.facing * dx, y: f.y + dy, baseY: f.y + dy, vx: f.facing * vx, life: 70, r: 11, dmg: 5, kb: high ? 4 : 5, growth: 0.06, ang: high ? 55 : 30, glyph, col, high,
          upd(p) { if (p.high) p.y = p.baseY - Math.sin(p.t * 0.18) * 22; },
          drawFn(c, p) { c.globalAlpha = Math.min(1, p.life / 8); c.rotate(Math.sin(p.t * 0.3) * 0.25); duoNote(c, p.glyph, p.col, 24); } });
        mk(6, -50, 6, '♪', '#9b5de5', true);
        mk(24, -24, 7.2, '♫', '#ff7a1a', false);
      }, box: () => null, ctrl: true, cool: 30
    };
  }
});
RANGED.add('duet');
SPC_DESC.duet = 'They sing together: Adelie sends a high note that sways up and down, Fonjum a low note that flies straight';

Object.assign(UPS, {
  puffinlift(f) { // puffins can fly (penguins can't): Fonjum flaps hard and carries Adelie up
    return {
      dur: 40, multi: 6, anim: 'fly', update(f, t) {
        if (t === 2) tone(520, 0.25, 'triangle', 0.05, 400);
        if (t >= 3 && t < 30) { f.vy = -8.2; f.vx = f.facing * 1.6; if (t % 6 === 3) sfx.jump(); }
        if (t === 30) { this.hit.clear(); sfx.note(6); }
      }, box: t => t >= 3 && t < 30 ? { ox: 4, oy: -50, w: 60, h: 30, dmg: 2, kb: 3, growth: 0.02, ang: 85 } : t >= 30 && t < 34 ? { ox: 4, oy: -50, w: 66, h: 40, dmg: 6, kb: 6.5, growth: 0.09, ang: 82 } : null, ctrl: true
    };
  }
});
UP_DESC.puffinlift = 'Puffins can fly! Fonjum flaps hard and carries Adelie up, bopping foes above';

SIDE_SPC.fonjum = { name: 'Guitar Smash', desc: 'Fonjum swings his guitar like a bat. Rock and roll', make(f) {
  return { dur: 34, anim: 'guitar', update(f, t) { f.vx *= 0.7; if (t === 11) sfx.swing(); },
    box: t => t >= 12 && t < 17 ? { ox: 42, oy: -30, w: 62, h: 54, dmg: 12, kb: 7.5, growth: 0.13, ang: 38,
      onHit: o => { tone(196, 0.35, 'sawtooth', 0.05, -20); tone(294, 0.35, 'sawtooth', 0.03, -20); floatText(o.x, o.y - o.h - 26, 'TWANG!', '#ff7a1a'); } } : null, ctrl: false, cool: 30 };
} };

DOWN_SPC.fonjum = { name: 'Drop the Beat', desc: 'They stomp to the beat: a bass wave rolls along the floor both ways (only a small boom in the air)', make(f) {
  return { dur: 34, anim: 'beat', update(f, t) {
      f.vx *= 0.6; if (!f.ground) f.vy = Math.min(f.vy, 1.5);
      if (t !== 10) return;
      tone(70, 0.4, 'sine', 0.12, -20); noise(0.15, 0.12, 400); shake = Math.max(shake, 4);
      ring(f.x, f.y - 20, '#9b5de5', 50);
      fx(f, { type: 'blast', x: f.x, y: f.y - 20, life: 5, r: 48, pierce: true, landed: true, dmg: 5, kb: 5, growth: 0.06, ang: 70 });
      if (!f.ground) return;
      [-1, 1].forEach(dir => fx(f, { kind: 'beat', x: f.x + dir * 24, y: f.y - 10, vx: dir * 7, life: 42, r: 14, pierce: true, landed: true, dmg: 7, kb: 6, growth: 0.09, ang: 75,
        upd(p) { if (!hug(p, 10)) p.life = 0; },
        drawFn(c, p) {
          c.globalAlpha = Math.min(1, p.life / 8); c.strokeStyle = '#9b5de5'; c.lineCap = 'round';
          for (let i = 0; i < 3; i++) { c.lineWidth = 3 - i * 0.7; c.beginPath(); c.arc(-Math.sign(p.vx) * i * 7, 4, 8 + i * 4, -Math.PI / 2 - 0.9, -Math.PI / 2 + 0.9); c.stroke(); }
        } }));
    }, box: () => null, ctrl: false, cool: 50 };
} };

// ----------------------------------------------------------------------------------------------
// Leon: a chameleon. A long sticky tongue, a curly tail, eyes that roll around, and he can turn (almost) invisible.
const LEON_RAINBOW = ['#e63946', '#f4b41a', '#2a9d58', '#2a6fdb', '#9b5de5'];
function drawLeon(c, p) {
  const t = p.actT, an = p.anim, g = p.t * 0.4, run = p.run;
  const flash = an === 'flash' && t < 30;
  const body = flash ? LEON_RAINBOW[(p.t >> 2) % 5] : '#57b846', dark = flash ? '#1d2340' : '#2f7d32';
  // curly tail
  c.beginPath(); c.moveTo(-14, -18); c.quadraticCurveTo(-32, -20, -31, -9); c.arc(-25, -9, 6, Math.PI, Math.PI * 2.7);
  c.strokeStyle = body; c.lineWidth = 5; c.lineCap = 'round'; c.stroke();
  ell(c, -25, -9, 1.8, 1.8, dark);
  const leg = (x, ph) => { const s = run ? Math.sin(ph) * 5 : p.air ? 2 : 0; line(c, x, -13, x + s, -3, dark, 4.5); ell(c, x + s + 1, -2, 3.6, 2, dark); };
  leg(-10, g + Math.PI); leg(12, g + 0.6 + Math.PI);
  // body with a spiky crest
  ell(c, 0, -18, 19, 10, body); ell(c, 2, -13, 14, 4.5, '#c9e86a');
  for (let i = -3; i <= 2; i++) poly(c, [[i * 5 - 2, -26], [i * 5 + 0.5, -31], [i * 5 + 3, -26]], dark);
  c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1;
  [-10, -4, 2, 8].forEach(x => { c.beginPath(); c.moveTo(x, -26); c.lineTo(x + 2, -11); c.stroke(); });
  leg(-4, g);
  // front leg: pokes on attacks
  if (p.atk && !an) { const a = limbAngle(p), [ex, ey] = limbEnd(12, -14, a, 12); line(c, 12, -14, ex, ey, dark, 4.5); ell(c, ex, ey, 3.4, 3, dark); }
  else leg(16, g + 0.6);
  // head with its helmet-like casque
  poly(c, [[10, -28], [15, -39], [25, -30]], body);
  ell(c, 19, -24, 11, 9, body);
  line(c, 22, -20, 30, -21, dark, 1.3);
  // the turret eye that rolls around
  ell(c, 19, -26, 6, 6, '#7fd36a'); c.strokeStyle = dark; c.lineWidth = 1.2; c.beginPath(); c.arc(19, -26, 6, 0, Math.PI * 2); c.stroke();
  if (p.hurt) { line(c, 16, -29, 22, -23, '#111', 1.8); line(c, 22, -29, 16, -23, '#111', 1.8); }
  else { const ea = p.t * 0.05; ell(c, 19 + Math.cos(ea) * 2.2, -26 + Math.sin(ea * 1.3) * 2.2, 2.2, 2.2, '#111'); }
  // the tongue
  let tx = null, ty = null;
  if (an === 'tongue') { const e = t < 6 ? t / 6 : t < 11 ? 1 : Math.max(0, 1 - (t - 11) / 7); if (e > 0) { tx = 29 + e * 96; ty = -21; } }
  if (an === 'grapple') { const e = t < 5 ? t / 5 : t < 10 ? 1 : Math.max(0, 1 - (t - 10) / 4); if (e > 0) { tx = 29 + e * 56; ty = -21 - e * 88; } }
  if (tx !== null) { line(c, 29, -21, tx, ty, '#ff6f91', 3); ell(c, tx, ty, 4.8, 4.8, '#ff4f7b'); }
}

Object.assign(SPECIALS, {
  tonguesnap(f) { // the tongue shoots out far; only the sticky tip hits
    return {
      dur: 26, anim: 'tongue', update(f, t) {
        f.vx *= 0.7; if (!f.ground) f.vy = Math.min(f.vy, 1.5);
        if (t === 5) tone(500, 0.12, 'sine', 0.05, 900);
      },
      box: t => t >= 6 && t < 11 ? { ox: 112, oy: -21, w: 36, h: 26, dmg: 9, kb: 6.5, growth: 0.11, ang: 38,
        onHit: o => { floatText(o.x, o.y - o.h - 26, 'Snap!', '#ff6f91'); tone(300, 0.1, 'sine', 0.05, -200); } } : null, ctrl: false, cool: 22
    };
  }
});
SPC_DESC.tonguesnap = 'His sticky tongue shoots out very far. Only the tip hits, but it hits hard';

Object.assign(UPS, {
  tonguegrapple(f) { // the tongue sticks to the air above and yanks him up
    return {
      dur: 34, anim: 'grapple', update(f, t) {
        if (t < 7) { f.vx *= 0.8; f.vy = Math.min(f.vy, 1); }
        if (t === 3) tone(600, 0.12, 'sine', 0.05, 900);
        if (t === 7) { sfx.up(); f.vy = -16.5; f.vx = f.facing * 5.5; }
      },
      box: t => t >= 4 && t < 9 ? { ox: 72, oy: -108, w: 40, h: 40, dmg: 6, kb: 6, growth: 0.08, ang: 80 } : t >= 9 && t < 18 ? { ox: 6, oy: -24, w: 44, h: 36, dmg: 5, kb: 5, growth: 0.07, ang: 70 } : null, ctrl: true
    };
  }
});
UP_DESC.tonguegrapple = 'Shoots his tongue up and forward and yanks himself after it; the tip bonks foes';

SIDE_SPC.leon = { name: 'Camouflage', desc: 'Blends in and turns almost invisible for 4 seconds. His first hit out of hiding does 50% more. Getting hit ends it', make(f) {
  return { dur: 20, anim: 'camo', update(f, t) {
      f.vx *= 0.7;
      if (t !== 6) return;
      f.camo = 240; noise(0.2, 0.06, 2500); tone(900, 0.25, 'sine', 0.03, -600);
      LEON_RAINBOW.forEach(col => burst(f.x, f.y - 18, col, 2, 2, 3));
    }, box: () => null, ctrl: true, cool: 60 };
} };

DOWN_SPC.leon = { name: 'Colour Flash', desc: 'Flashes through every colour at once. Foes close by are dazzled for a moment', make(f) {
  return { dur: 34, anim: 'flash', update(f, t) {
      f.vx *= 0.6; if (!f.ground) f.vy = Math.min(f.vy, 1.5);
      if (t !== 12) return;
      EMOTE_SND.sparkle(1);
      LEON_RAINBOW.forEach((col, i) => ring(f.x, f.y - 20, col, 30 + i * 12));
      fx(f, { type: 'blast', x: f.x, y: f.y - 20, life: 5, r: 78, pierce: true, landed: true, dmg: 3, kb: 2, growth: 0, ang: 70, stun: 40, stunText: 'Dazzled!' });
    }, box: () => null, ctrl: false, cool: 70 };
} };

// camouflage: nearly invisible, a bonus on the first hit out of hiding, ends when hit
{
  const base = Fighter.prototype.update;
  Fighter.prototype.update = function (inp) {
    if (this.camo > 0) {
      if (this.dead || this.hitstun > 0 || this.grabbedBy) this.camo = 0;
      else if (--this.camo === 0) { burst(this.x, this.y - this.h / 2, '#57b846', 6, 2, 3); sfx.poof(); }
    }
    base.call(this, inp);
  };
}
{
  const base = applyHit;
  applyHit = function (t, h, atk, dirX) {
    if (!(atk && atk !== t && atk.camo > 0 && h.dmg > 0 && !t.shielding)) return base(t, h, atk, dirX);
    atk.camo = 0;
    const dmg = h.dmg, kb = h.kb;
    h.dmg = Math.round(h.dmg * 1.5); h.kb *= 1.2;
    floatText(t.x, t.y - t.h - 30, 'Surprise!', '#57b846'); LEON_RAINBOW.forEach(col => burst(t.x, t.y - t.h / 2, col, 2, 4, 3));
    try { return base(t, h, atk, dirX); } finally { h.dmg = dmg; h.kb = kb; }
  };
}
{
  const base = drawFighter;
  drawFighter = function (f) {
    if (!(f.camo > 0) || f.dead) return base(f);
    cx.save(); cx.globalAlpha *= f.camo < 30 && f.camo % 6 < 3 ? 0.5 : 0.14; base(f); cx.restore();
  };
}

// ----------------------------------------------------------------------------------------------
// Slalie: a penguin with a very big head (and big ideas)
function drawSlalie(c, p) {
  const t = p.actT, an = p.anim, fs = p.run ? Math.sin(p.t * 0.35) * 5 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.35)) * 2 : Math.sin(p.t * 0.06);
  c.save();
  if (an === 'roll' && t >= 4 && t < 34) { c.translate(0, -26); c.rotate((t - 4) * 0.55); c.translate(0, 26); }
  if (an === 'copter' && t >= 3 && t < 32) { c.translate(0, -32); c.rotate(Math.PI); c.scale(Math.cos(t * 0.9), 1); c.translate(0, 32); }
  c.translate(0, bob);
  ell(c, -6 + fs, -2, 6, 2.8, '#f28c28'); ell(c, 7 - fs, -2, 6, 2.8, '#f28c28');
  flipper(c, -11, -22, 0.4 + Math.sin(p.t * 0.08) * 0.1, 3.5, 8, '#1c2030');
  ell(c, 0, -15, 13, 14, '#1c2030'); ell(c, 2, -13, 9, 10, '#ffffff');
  const fa = p.atk && !an ? limbAngle(p) : 0.35 + Math.sin(p.t * 0.08) * 0.1;
  flipper(c, 9, -22, fa, 3.5, 8, '#1c2030');
  // the big head (leans back to wind up a headbutt, then snaps forward)
  const lean = an === 'headbutt' ? (t < 14 ? -0.3 * Math.min(1, t / 8) : t < 24 ? 0.45 : 0) : 0;
  c.save(); c.translate(2, -28); c.rotate(lean); c.translate(-2, 28);
  ell(c, 2, -46, 21, 19, '#1c2030'); ell(c, 7, -43, 15, 14, '#ffffff');
  poly(c, [[-1, -64], [2, -71], [5, -64]], '#1c2030');
  eye(c, 2, -46, 4.6, p, '#5b3a29'); eye(c, 13, -46, 4.6, p, '#5b3a29');
  ell(c, 0, -38, 3, 1.8, 'rgba(255,120,150,.5)'); ell(c, 16, -38, 3, 1.8, 'rgba(255,120,150,.5)');
  ell(c, 19, -40, 4, 2.2, '#f4a300');
  if (an === 'brain' && t < 16) { // a big idea!
    const k = Math.min(1, t / 5);
    c.save(); c.globalAlpha *= k; ell(c, 4, -78, 5.5, 5.5, '#ffe066'); c.fillStyle = '#9aa3b5'; c.fillRect(1.5, -73, 5, 3);
    [[-8, -80], [16, -80], [4, -90]].forEach(([x, y]) => line(c, 4 + (x - 4) * 0.6, -78 + (y + 78) * 0.6, x, y, '#ffe066', 1.5)); c.restore();
  }
  c.restore();
  c.restore();
}

Object.assign(SPECIALS, {
  brainwave(f) { // a slow wave of brain power that grows as it travels and goes through foes
    return {
      dur: 28, anim: 'brain', update(f, t) {
        if (!f.ground) f.vy = Math.min(f.vy, 1.5);
        if (t !== 12) return;
        tone(440, 0.4, 'sine', 0.05, 300);
        fx(f, { kind: 'brainwave', x: f.x + f.facing * 30, y: f.y - 46, vx: f.facing * 4.2, life: 70, r: 10, pierce: true, dmg: 6, kb: 5, growth: 0.08, ang: 40,
          upd(p) { p.r = 10 + p.t * 0.28; },
          drawFn(c, p) {
            c.globalAlpha = Math.min(1, p.life / 10) * 0.8; c.strokeStyle = '#ff8fab';
            for (let i = 0; i < 3; i++) { const r = p.r * (1 - i * 0.28); c.lineWidth = 3 - i * 0.7; c.beginPath(); c.ellipse(0, 0, r * 0.45, r, 0, -Math.PI / 2, Math.PI / 2, Math.sign(p.vx) < 0); c.stroke(); }
          } });
      }, box: () => null, ctrl: true, cool: 34
    };
  }
});
RANGED.add('brainwave');
SPC_DESC.brainwave = 'Has a big idea: a slow wave of brain power that grows bigger as it travels and goes through foes';

Object.assign(UPS, {
  headcopter(f) { // spins on that big head like a breakdancer and helicopters upward
    return {
      dur: 40, multi: 5, anim: 'copter', update(f, t) {
        if (t >= 3 && t < 30) { f.vy = -8; f.vx = f.facing * 1.5; if (t % 4 === 0) tone(300 + t * 8, 0.05, 'square', 0.02); }
        if (t === 30) { this.hit.clear(); sfx.boing(); }
      },
      box: t => t >= 3 && t < 30 ? { ox: 0, oy: -20, w: 70, h: 32, dmg: 2, kb: 3, growth: 0.02, ang: 85, both: true } : t >= 30 && t < 34 ? { ox: 0, oy: -24, w: 70, h: 44, dmg: 6, kb: 6.5, growth: 0.09, ang: 80, both: true } : null, ctrl: true
    };
  }
});
UP_DESC.headcopter = 'Spins upside down on his big head like a breakdancer and helicopters up, hitting all around';

SIDE_SPC.slalie = { name: 'Head Roll', desc: 'Tucks in and rolls forward head first like a bowling ball', make(f) {
  return { dur: 40, slide: true, anim: 'roll', update(f, t) {
      if (t < 4) f.vx *= 0.6;
      if (t === 4) sfx.swing();
      if (t >= 4 && t < 32) { f.vx = f.facing * 8.5; if (t % 6 === 0 && f.ground) burst(f.x, f.y, '#d8dee6', 2, 1.5, 2); }
    }, box: t => t >= 4 && t < 32 ? { ox: 6, oy: -26, w: 48, h: 48, dmg: 9, kb: 6.5, growth: 0.11, ang: 38 } : null, ctrl: false, cool: 30 };
} };

DOWN_SPC.slalie = { name: 'Mega Headbutt', desc: 'Winds up and slams that big head forward. Very strong. In the air he dives head first and spikes foes down', make(f) {
  const air = !f.ground;
  return { dur: 40, anim: 'headbutt', update(f, t) {
      if (t < 14) { f.vx *= 0.5; if (air) f.vy = Math.min(f.vy, 0.8); }
      if (t === 6) sfx.charge(10);
      if (t === 14) { sfx.swing(); f.vx = f.facing * 7; if (air) f.vy = 12; }
    },
    box: t => t >= 14 && t < 22 ? { ox: 30, oy: air ? -30 : -44, w: 46, h: 42, dmg: 15, kb: 8.5, growth: 0.15, ang: air ? -60 : 38,
      onHit: o => { floatText(o.x, o.y - o.h - 26, 'BONK!', '#ff8fab'); shake = Math.max(shake, 6); sfx.smash(1); } } : null, ctrl: false, cool: 40 };
} };

// ----------------------------------------------------------------------------------------------
// Ben: a beaver in a purple cape who fights with food
function benPie(c) { ell(c, 0, 2, 12, 4, '#c8862a'); ell(c, 0, -1, 11, 4, '#fffaf0'); ell(c, -5, -2.5, 3, 2, '#ffffff'); ell(c, 0, -5, 2.5, 2.5, '#e63946'); }
function drawBen(c, p) {
  const t = p.actT, an = p.anim, fs = p.run ? Math.sin(p.t * 0.33) * 5 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.33)) * 2.5 : Math.sin(p.t * 0.06);
  const flow = (p.run || p.air ? 8 : 0) + Math.sin(p.t * 0.15) * 2;
  // flat paddle tail
  ell(c, -22, -6, 12, 4.5, '#5a3b22', -0.25);
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 0.8;
  for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(-22 + i * 4, -10); c.lineTo(-20 + i * 4, -2); c.stroke(); }
  ell(c, -8 + fs, -2, 6, 2.6, '#3e2a18'); ell(c, 8 - fs, -2, 6, 2.6, '#3e2a18');
  c.save(); c.translate(0, bob);
  // purple cape
  c.beginPath(); c.moveTo(-4, -44); c.quadraticCurveTo(-27 - flow, -28, -23 - flow, -5); c.lineTo(4, -10); c.closePath(); c.fillStyle = '#6a2c91'; c.fill();
  c.beginPath(); c.moveTo(-23 - flow, -5); c.lineTo(4, -10); c.strokeStyle = '#b07ad0'; c.lineWidth = 2; c.stroke();
  // body and head
  ell(c, 0, -22, 17, 20, '#8b5a2b'); ell(c, 4, -18, 11, 14, '#d9b48a');
  ell(c, -2, -53, 3.5, 3.5, '#6b4423'); ell(c, 10, -54, 3.5, 3.5, '#6b4423');
  ell(c, 6, -44, 13, 11, '#8b5a2b');
  ell(c, 15, -41, 7, 5, '#d9b48a'); ell(c, 20, -44, 2.6, 2, '#2b1a10');
  poly(c, [[13, -37], [19, -37], [19, -32], [13, -32]], '#fffaf0'); line(c, 16, -37, 16, -32, '#c9b9a0', 0.8);
  eye(c, 10, -47, 3, p);
  ell(c, 2, -35, 2.6, 2.6, '#f4c430');
  // arm with today's food weapon
  const sx = 6, sy = -28;
  let a, weapon = null;
  if (an === 'hammer') { a = t < 10 ? -2.8 : t < 16 ? -2.8 + (t - 10) / 6 * 2 : -0.8; weapon = 'jelly'; }
  else if (an === 'pie') { a = t < 9 ? -2.6 : -1.4; weapon = t < 9 ? 'pie' : null; }
  else if (an === 'soda') { a = t < 8 ? -1.6 + Math.sin(t * 2) * 0.4 : 0; weapon = t < 30 ? 'soda' : null; }
  else if (an === 'spaghetti') { a = t < 7 ? -1.5 : -0.6; weapon = t < 7 ? 'plate' : null; }
  else if (p.atk && !an) { a = limbAngle(p); weapon = p.atk === 'side' ? 'baguette' : 'spoon'; }
  else a = 0.3 + Math.sin(p.t * 0.08) * 0.08;
  const [hx, hy] = limbEnd(sx, sy, a, 12);
  line(c, sx, sy, hx, hy, '#7a4e24', 5.5); ell(c, hx, hy, 3.5, 3.5, '#6b4423');
  if (weapon) {
    c.save(); c.translate(hx, hy); c.rotate(a);
    if (weapon === 'jelly') { // a wobbly jelly hammer
      line(c, 0, 0, 0, 20, '#c9a26b', 3);
      const w = 1 + Math.sin(p.t * 0.8) * 0.12;
      c.fillStyle = 'rgba(230,57,70,.85)'; c.beginPath(); c.roundRect(-12 * w, 20, 24 * w, 16 / w, 5); c.fill();
      ell(c, -6 * w, 24, 3, 2, 'rgba(255,255,255,.6)');
    } else if (weapon === 'spoon') { line(c, 0, 0, 0, 16, '#c9a26b', 2.5); ell(c, 0, 19, 3.6, 4.6, '#c9a26b'); }
    else if (weapon === 'baguette') { c.fillStyle = '#d99a4e'; c.beginPath(); c.roundRect(-3.5, -2, 7, 34, 3.5); c.fill(); [8, 16, 24].forEach(y => line(c, -2.5, y, 2.5, y - 3, '#f3d29a', 1.2)); }
    else if (weapon === 'pie') { c.translate(0, 6); benPie(c); }
    else if (weapon === 'soda') { c.fillStyle = '#2a9d58'; c.beginPath(); c.roundRect(-3.5, 0, 7, 16, 2); c.fill(); c.fillStyle = '#e63946'; c.fillRect(-3.5, 6, 7, 4); line(c, 0, 16, 0, 20, '#2a9d58', 3); }
    else if (weapon === 'plate') { ell(c, 0, 6, 10, 3, '#f2f2f2'); ell(c, 0, 3.5, 6, 3, '#f4c96b'); ell(c, 1, 2, 2, 2, '#7a3b1e'); }
    c.restore();
  }
  c.restore();
}

Object.assign(SPECIALS, {
  pietoss(f) { // a cream pie thrown in an arc; a pie in the face stops foes for a moment
    return {
      dur: 26, anim: 'pie', update(f, t) {
        if (t !== 9) return;
        sfx.throw();
        fx(f, { kind: 'pie', x: f.x + f.facing * 24, y: f.y - 46, vx: f.facing * 7.5, vy: -5, g: 0.32, life: 90, r: 12, dmg: 6, kb: 4, growth: 0.06, ang: 45, stun: 22, stunText: 'Splat!',
          onHit(o) { noise(0.12, 0.12, 900); burst(o.x, o.y - o.h * 0.7, '#fffaf0', 10, 3, 4); },
          drawFn(c, p) { c.rotate(p.t * 0.12 * Math.sign(p.vx)); benPie(c); } });
      }, box: () => null, ctrl: true, cool: 26
    };
  }
});
RANGED.add('pietoss');
SPC_DESC.pietoss = 'Throws a cream pie in an arc. A pie in the face stops the foe for a moment';

Object.assign(UPS, {
  sodarocket(f) { // shakes up a soda bottle and rockets up on the fizz
    return {
      dur: 36, multi: 5, anim: 'soda', update(f, t) {
        if (t < 8) { f.vx *= 0.7; f.vy = Math.min(f.vy, 1); if (t % 2 === 0) noise(0.04, 0.04, 2500); }
        if (t === 8) { noise(0.2, 0.14, 3500); tone(800, 0.2, 'sine', 0.04, 600); floatText(f.x, f.y + 10, 'FSSSHH!', '#2a9d58'); }
        if (t >= 8 && t < 28) {
          f.vy = -10; f.vx = f.facing * 1.5;
          for (let i = 0; i < 2; i++) parts.push({ x: f.x + (Math.random() - 0.5) * 10, y: f.y + 4, vx: (Math.random() - 0.5) * 2, vy: 4 + Math.random() * 2, life: 16, max: 16, col: i ? '#ffffff' : '#bfe9ff', size: 3, type: 'dot' });
        }
      },
      box: t => t >= 8 && t < 28 ? { ox: 0, oy: 12, w: 34, h: 36, dmg: 2, kb: 2.5, growth: 0.02, ang: -60, both: true } : null, ctrl: true
    };
  }
});
UP_DESC.sodarocket = 'Shakes up a soda bottle and rockets up on the fizz; the spray hits foes below';

SIDE_SPC.ben = { name: 'Jelly Hammer', desc: 'A big swing of his wobbly jelly hammer. Slow, but foes go BOING', make(f) {
  return { dur: 38, anim: 'hammer', update(f, t) { f.vx *= 0.7; if (t === 11) sfx.swing(); },
    box: t => t >= 12 && t < 18 ? { ox: 44, oy: -30, w: 64, h: 56, dmg: 13, kb: 8, growth: 0.14, ang: 42,
      onHit: o => { sfx.boing(); floatText(o.x, o.y - o.h - 26, 'BOING!', '#e63946'); burst(o.x, o.y - o.h / 2, '#e63946', 6, 3, 3); } } : null, ctrl: false, cool: 30 };
} };

DOWN_SPC.ben = { name: 'Spaghetti Trap', desc: 'Puts a plate of spaghetti on the floor. Whoever walks into it gets tangled up (5%, stuck for a moment)', make(f) {
  return { dur: 22, anim: 'spaghetti', update(f, t) {
      if (t !== 7) return;
      capOwned(f, 'spag', 1); sfx.throw();
      fx(f, { kind: 'spag', x: f.x + f.facing * 30, y: f.y - 20, vx: f.facing * 2, vy: -2, g: 0.4, life: 720, trap: true, dmg: 5, kb: 2, growth: 0.02, ang: 80, stun: 55, stunText: 'Tangled!',
        upd(p) { if (settle(p, 4)) p.r = 16; },
        onHit() { EMOTE_SND.slurp(1); },
        drawFn(c, p) {
          if (p.landed && p.life < 120 && frame % 10 < 5) c.globalAlpha = 0.4;
          ell(c, 0, 2, 16, 4, '#f2f2f2'); ell(c, 0, 0, 11, 4, '#f4c96b');
          c.strokeStyle = '#e0b04a'; c.lineWidth = 1;
          for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-6 + i * 4, -1, 3, 0.3 + i, Math.PI + i); c.stroke(); }
          ell(c, -2, -3, 3.4, 2, '#c0392b'); ell(c, 3, -3.5, 2.4, 2.4, '#7a3b1e');
        } });
    }, box: () => null, ctrl: true, cool: 30 };
} };

// ----------------------------------------------------------------------------------------------
const NEW_FIGHTERS_2 = [
  { id: 'fonjum', name: 'Fonjum & Adelie', tag: 'A puffin and a penguin. One band.', color: '#1c2030', accent: '#ff7a1a', draw: drawDuo,
    w: 60, h: 56, weight: 1.05, speed: 4.8, airSpeed: 4.4, jump: 13.0, airJumps: 1, fall: 0.62,
    special: 'duet', upSpecial: 'puffinlift', specialName: 'Duet', upName: 'Puffin Lift', jabName: 'Mic Bop', sideName: 'Power Chord',
    stats: { power: 3, speed: 3, weight: 4 }, lock: { key: 'fonjum', text: 'Finish 30 matches' },
    atk: { fwd: A(34, -30, 40, 30, 6, 4.5, 0.1, 40, 3, 3, 9), side: A(44, -30, 56, 34, 10, 6.5, 0.13, 32, 7, 4, 14), up: A(6, -64, 56, 36, 8, 6.5, 0.12, 88, 5, 4, 11), down: A(2, -2, 56, 30, 9, 5.5, 0.1, -72, 6, 5, 13, true) },
    skins: [['Classic', 'none', '#ff7a1a'], ['Neon', 'hue-rotate(180deg) saturate(1.4)', '#1ad6ff'], ['Gold Record', 'sepia(.7) saturate(2)', '#e0b33a'], ['Unplugged', 'grayscale(.8)', '#9aa0a8']] },
  { id: 'leon', name: 'Leon', tag: 'Now you see him...', color: '#57b846', accent: '#ff6f91', draw: drawLeon,
    w: 46, h: 40, weight: 0.85, speed: 5.6, airSpeed: 5.0, jump: 13.8, airJumps: 1, fall: 0.6,
    special: 'tonguesnap', upSpecial: 'tonguegrapple', specialName: 'Tongue Snap', upName: 'Tongue Grapple', jabName: 'Claw Poke', sideName: 'Tail Whip',
    stats: { power: 3, speed: 4, weight: 2 }, lock: { key: 'leon', text: 'Win a match with Bagheera' },
    atk: { fwd: A(28, -20, 36, 24, 5, 4.5, 0.1, 40, 3, 3, 8), side: A(38, -20, 52, 26, 9, 6, 0.12, 32, 6, 4, 13), up: A(8, -46, 44, 30, 7, 6, 0.11, 86, 4, 4, 10), down: A(2, -2, 48, 24, 8, 5, 0.1, -70, 5, 5, 12, true) },
    skins: [['Classic', 'none', '#57b846'], ['Sunset', 'hue-rotate(-90deg)', '#e07a3a'], ['Ocean', 'hue-rotate(80deg)', '#3a8fe0'], ['Ghost', 'grayscale(.6) brightness(1.3)', '#cfd6dd']] },
  { id: 'slalie', name: 'Slalie', tag: 'Big head, bigger ideas', color: '#1c2030', accent: '#ff8fab', draw: drawSlalie,
    w: 42, h: 66, weight: 0.95, speed: 4.9, airSpeed: 4.5, jump: 13.2, airJumps: 1, fall: 0.64,
    special: 'brainwave', upSpecial: 'headcopter', specialName: 'Brain Wave', upName: 'Head Copter', jabName: 'Flipper Pat', sideName: 'Big Head Bonk',
    stats: { power: 4, speed: 3, weight: 3 }, lock: { key: 'slalie', text: 'Win a match with Hope' },
    atk: { fwd: A(28, -26, 36, 28, 6, 4.5, 0.1, 40, 3, 3, 8), side: A(36, -44, 50, 40, 11, 6.5, 0.14, 34, 8, 5, 16), up: A(4, -74, 56, 36, 9, 6.5, 0.12, 88, 5, 4, 12), down: A(2, -2, 44, 30, 9, 5.5, 0.1, -72, 6, 5, 13, true) },
    skins: [['Classic', 'none', '#ff8fab'], ['Mint', 'sepia(.6) hue-rotate(100deg) saturate(1.5)', '#6fcf97'], ['Berry', 'sepia(.6) hue-rotate(260deg) saturate(1.8)', '#9b5de5'], ['Snow', 'invert(.85) hue-rotate(180deg)', '#e8eef5']] },
  { id: 'ben', name: 'Ben', tag: 'Caped chef of the river', color: '#8b5a2b', accent: '#8e44ad', draw: drawBen,
    w: 46, h: 58, weight: 1.1, speed: 4.6, airSpeed: 4.2, jump: 12.8, airJumps: 1, fall: 0.66,
    special: 'pietoss', upSpecial: 'sodarocket', specialName: 'Pie Toss', upName: 'Soda Rocket', jabName: 'Spoon Bonk', sideName: 'Baguette Bash',
    stats: { power: 4, speed: 2, weight: 4 }, lock: { key: 'ben', text: 'Win a match on the Street Food Market' },
    atk: { fwd: A(32, -30, 40, 30, 7, 5, 0.11, 40, 4, 3, 10), side: A(44, -30, 60, 32, 11, 7, 0.14, 32, 8, 5, 16), up: A(6, -66, 54, 36, 9, 6.5, 0.12, 88, 6, 4, 12), down: A(2, -2, 50, 30, 10, 6, 0.11, -72, 7, 5, 14, true) },
    skins: [['Classic', 'none', '#8e44ad'], ['Royal Red', 'hue-rotate(70deg)', '#c0392b'], ['Mint', 'hue-rotate(-140deg)', '#2a9d8f'], ['Golden', 'sepia(.6) saturate(1.8)', '#e0b33a']] }
];
NEW_FIGHTERS_2.forEach(d => { d.skins = d.skins.map(([name, f, dot]) => ({ name, f, dot })); CHARS.push(d); });


;// ==================== koeguy.js ====================
// ===== Koeguy: the enemy of the MPC =====
// A white cow-shaped squeeze flashlight: a round-topped cylinder on four little nub feet, big cartoon eyes
// (one with a black patch), a light-brown snout, little brown ears, one black spot and a button on the side,
// and a big oval lamp on his front that lights up when he is squeezed.
function drawKoeguy(c, p) {
  const t = p.actT, an = p.anim;
  // how squeezed he is (0 = normal, 1 = fully squashed) and how bright the lamp shines
  let sq = 0, glow = 0.15 + Math.sin(p.t * 0.05) * 0.05;
  if (an === 'squeeze') { sq = t < 10 ? Math.abs(Math.sin(t * 0.9)) * 0.5 : 0; glow = t < 10 ? 0.4 + (t % 3) * 0.15 : t < 26 ? 1 : Math.max(0.15, 1 - (t - 26) / 10); }
  else if (an === 'dash') { sq = t < 8 ? t / 8 : t < 12 ? 1 - (t - 8) / 4 : 0; glow = t < 20 ? 0.7 : 0.2; }
  else if (an === 'spring') { sq = t < 6 ? t / 6 : 0; glow = 0.5; }
  else if (an === 'quake') { sq = t < 10 ? t / 12 : t < 18 ? 0.8 - (t - 10) / 10 : 0; glow = t >= 14 && t < 22 ? 1 : 0.3; }
  else if (p.atk === 'down') sq = 0.4;
  const stretch = an === 'spring' && t >= 6 && t < 16 ? 0.2 : p.atk === 'up' ? 0.12 : 0;
  const lean = p.atk === 'fwd' || p.atk === 'side' || p.atk === 'grab' ? 0.22 : 0;
  const bob = p.run ? -Math.abs(Math.sin(p.t * 0.3)) * 2 : 0, fs = p.run ? Math.sin(p.t * 0.3) * 2.5 : 0;
  // four little nub feet
  [[-14, -fs], [-5, fs], [5, -fs], [14, fs]].forEach(([x, dy]) => { ell(c, x, -2 + Math.min(0, dy), 4.2, 3, '#e9e9e4'); });
  c.save(); c.translate(0, bob - 3); c.rotate(lean); c.scale(1 + sq * 0.18, 1 - sq * 0.22 + stretch);
  // body: a cylinder with a rounded top (shaded so it looks round)
  c.beginPath(); c.moveTo(-20, -4); c.lineTo(-20, -40); c.bezierCurveTo(-20, -63, 20, -63, 20, -40); c.lineTo(20, -4); c.quadraticCurveTo(20, 1, 15, 1); c.lineTo(-15, 1); c.quadraticCurveTo(-20, 1, -20, -4); c.closePath();
  c.fillStyle = lg(c, -20, 0, 20, 0, [[0, '#d6d6d0'], [0.45, '#ffffff'], [0.8, '#f4f4ef'], [1, '#cfcfc8']]); c.fill();
  c.strokeStyle = '#b9b9b2'; c.lineWidth = 1.2; c.stroke();
  // the seam between head and body
  c.beginPath(); c.moveTo(-20, -35); c.quadraticCurveTo(0, -32, 20, -35); c.strokeStyle = '#c4c4bd'; c.lineWidth = 1.2; c.stroke();
  // ears
  poly(c, [[-19, -50], [-28, -48], [-19, -43]], '#c9a27a'); poly(c, [[19, -50], [28, -48], [19, -43]], '#c9a27a');
  // eyes: the one on the right has a big black patch around it
  ell(c, 9, -47, 8, 7, '#1a1a1a');
  eye(c, -3, -47, 5, p); eye(c, 9, -47, 5, p);
  // light-brown snout with two nostrils
  ell(c, 4, -38, 10, 5, '#d9b48a'); ell(c, 0, -38, 1.3, 1.7, '#2b1a10'); ell(c, 8, -38, 1.3, 1.7, '#2b1a10');
  // one black spot and the button on his right side
  c.save(); c.beginPath(); c.rect(-20, -34, 40, 34); c.clip(); ell(c, 17, -22, 5, 7, '#1a1a1a'); c.restore();
  c.fillStyle = '#ececea'; c.fillRect(18, -30, 3.5, 7); c.strokeStyle = '#b9b9b2'; c.lineWidth = 0.8; c.strokeRect(18, -30, 3.5, 7);
  // the big oval lamp on the front
  ell(c, 2, -18, 13, 11, '#e9e9e4');
  c.fillStyle = rg(c, 2, -18, 1, 13, [[0, '#ffffff'], [0.6, `rgba(255,250,215,${0.6 + glow * 0.4})`], [1, `rgba(255,236,150,${0.3 + glow * 0.5})`]]);
  c.beginPath(); c.ellipse(2, -18, 12, 10, 0, 0, Math.PI * 2); c.fill();
  if (glow > 0.3) { c.save(); c.globalAlpha *= Math.min(1, glow) * 0.5; ell(c, 2, -18, 22, 19, 'rgba(255,248,200,.7)'); c.restore(); }
  c.restore();
}

// ----- his moves -----
const koeSqueak = () => { tone(130, 0.06, 'sawtooth', 0.035, 40); noise(0.05, 0.03, 2500); };
Object.assign(SPECIALS, {
  squeezebeam(f) { // squeezes himself a few times, then a long beam of light shines out of the lamp
    return {
      dur: 40, multi: 4, anim: 'squeeze', update(f, t) {
        f.vx *= 0.7; if (!f.ground) f.vy = Math.min(f.vy, 1.2);
        if (t < 10 && t % 3 === 0) koeSqueak();
        if (t === 10) {
          tone(900, 0.4, 'sine', 0.04, 400);
          fx(f, { life: 17, upd: follow(f, 0, -21), drawFn(c, p) {
            c.scale(p.face, 1); c.globalAlpha = Math.min(1, p.life / 5) * 0.75;
            c.fillStyle = lg(c, 14, 0, 300, 0, [[0, 'rgba(255,255,240,.95)'], [0.5, 'rgba(255,245,190,.6)'], [1, 'rgba(255,240,170,0)']]);
            c.beginPath(); c.moveTo(14, -8); c.lineTo(300, -26); c.lineTo(300, 26); c.lineTo(14, 8); c.closePath(); c.fill();
          } });
        }
      },
      box: t => t >= 11 && t < 24 ? { ox: 150, oy: -21, w: 270, h: 36, dmg: 2, kb: 2, growth: 0.01, ang: 20 } : t >= 24 && t < 27 ? { ox: 150, oy: -21, w: 270, h: 44, dmg: 4, kb: 6, growth: 0.08, ang: 35 } : null, ctrl: false, cool: 40
    };
  }
});
RANGED.add('squeezebeam');
SPC_DESC.squeezebeam = 'Squeezes himself (squeak squeak!) and a long beam of light shines out of his lamp: several hits, then a push';

Object.assign(UPS, {
  springsqueeze(f) { // squashes down and springs up high
    return {
      dur: 36, anim: 'spring', update(f, t) {
        if (t < 6) { f.vx *= 0.7; f.vy = Math.min(f.vy, 1); if (t === 2) koeSqueak(); }
        if (t === 6) { sfx.boing(); f.vy = -17; f.vx = f.facing * 3; burst(f.x, f.y, '#ffffff', 6, 2, 3); }
      },
      box: t => t >= 6 && t < 16 ? { ox: 0, oy: -52, w: 50, h: 42, dmg: 9, kb: 7, growth: 0.1, ang: 85 } : null, ctrl: true
    };
  }
});
UP_DESC.springsqueeze = 'Squashes himself flat and springs up high, headbutting foes above';

SIDE_SPC.koeguy = { name: 'Squeeze Dash', desc: 'Squashes himself, then shoots forward like a squeezed toy', make(f) {
  return { dur: 34, slide: true, anim: 'dash', update(f, t) {
      if (t < 8) { f.vx *= 0.6; if (!f.ground) f.vy = Math.min(f.vy, 1); }
      if (t === 4) koeSqueak();
      if (t === 8) { noise(0.15, 0.08, 1500); tone(300, 0.12, 'sawtooth', 0.04, 300); f.vx = f.facing * 13; }
      if (t > 20) f.vx *= 0.85;
    }, box: t => t >= 8 && t < 20 ? { ox: 16, oy: -26, w: 46, h: 50, dmg: 10, kb: 7, growth: 0.12, ang: 40 } : null, ctrl: false, cool: 30 };
} };

DOWN_SPC.koeguy = { name: 'Koe Quake', desc: 'MOO! Stomps all four feet: the floor shakes and launches every foe standing on it nearby. In the air he drops down first', make(f) {
  let done = false;
  return { dur: 46, anim: 'quake', update(f, t) {
      f.vx *= 0.6;
      if (!f.ground && t >= 8 && !done) { f.vy = 14; this.t = Math.min(this.t, 12); } // in the air: drop straight down until he lands
      if (done || t < 14 || !f.ground) return;
      done = true;
      sfx.boom(); shake = Math.max(shake, 10); floatText(f.x, f.y - f.h - 26, 'MOOO!', '#1a1a1a');
      tone(160, 0.6, 'sawtooth', 0.06, -60);
      [-1, 1].forEach(d => { burst(f.x + d * 40, f.y, '#c8b890', 8, 3, 4); burst(f.x + d * 120, f.y, '#c8b890', 5, 3, 3); });
      ring(f.x, f.y - 10, '#ffffff', 80);
      for (const o of foesOf(f)) {
        const dx = Math.abs(o.x - f.x);
        if (o.ground && o.ground === f.ground && dx < 230) hitDirect(o, f, { dmg: 9, kb: 8, growth: 0.1, ang: 88 }, Math.sign(o.x - f.x) || f.facing);
        else if (dx < 60 && Math.abs(o.y - f.y) < 60) hitDirect(o, f, { dmg: 6, kb: 6, growth: 0.08, ang: 70 }, Math.sign(o.x - f.x) || f.facing);
      }
    }, box: () => null, ctrl: false, cool: 60 };
} };

const KOEGUY = {
  id: 'koeguy', name: 'Koeguy', tag: 'The enemy of the MPC', color: '#4a4a4a', accent: '#ffe9a0', draw: drawKoeguy, dotColor: '#f4f4ef',
  w: 46, h: 62, weight: 1.25, speed: 4.3, airSpeed: 4.0, jump: 12.4, airJumps: 1, fall: 0.7,
  special: 'squeezebeam', upSpecial: 'springsqueeze', specialName: 'Squeeze Beam', upName: 'Spring Squeeze', jabName: 'Head Bump', sideName: 'Body Slam',
  stats: { power: 4, speed: 2, weight: 5 }, lock: { key: 'koeguy', text: 'Clear Arcade mode' },
  atk: { fwd: A(28, -30, 36, 30, 7, 5, 0.11, 40, 4, 3, 9), side: A(36, -30, 48, 40, 11, 7, 0.14, 32, 8, 5, 15), up: A(4, -66, 52, 34, 9, 6.5, 0.12, 88, 5, 4, 12), down: A(2, -2, 52, 26, 10, 6, 0.11, -72, 7, 5, 14, true) },
  skins: [['Classic', 'none', '#f4f4ef'], ['Night Light', 'brightness(.7) sepia(.4) hue-rotate(200deg) saturate(1.5)', '#5a6fa8'], ['Chocolate Milk', 'sepia(.8) saturate(1.4) brightness(.8)', '#8d5a3b'], ['Strawberry', 'sepia(.5) hue-rotate(300deg) saturate(2)', '#ff8fab']].map(([name, f, dot]) => ({ name, f, dot }))
};
CHARS.push(KOEGUY);


;// ==================== chars10.js ====================
// ===== Three new fighters: Eierwarmio, Mac and Eerweer =====
// all secret (unlocked in menu.js); drawings face right with the feet at y = 0

// ----------------------------------------------------------------------------------------------
// Eierwarmio: a grey astronaut penguin whose space suit is a knitted egg warmer (with a pompom on top)
function drawEierwarmio(c, p) {
  const t = p.actT, an = p.anim, fs = p.run ? Math.sin(p.t * 0.35) * 5 : 0;
  const bob = p.run ? -Math.abs(Math.sin(p.t * 0.35)) * 2 : Math.sin(p.t * 0.06) * 1.2;
  const jet = (an === 'jet' && t >= 4 && t < 20) || (an === 'float' && t < 14);
  const cozy = an === 'cozy' && t < 46;
  // jetpack (with a flame when it fires)
  if (jet) { const fl = 8 + Math.random() * 8; poly(c, [[-22, -22], [-14, -22], [-18 - (an === 'jet' ? fl : 0), -18 + (an === 'jet' ? 0 : fl)]], '#ff8c1a'); ell(c, -18, -20, 2.5, 3, '#ffe066'); }
  c.fillStyle = '#b8bec8'; c.beginPath(); c.roundRect(-22, -44, 10, 24, 3); c.fill(); c.fillStyle = '#e63946'; c.fillRect(-21, -40, 8, 3);
  ell(c, -7 + fs, -2, 6, 2.8, '#f28c28'); ell(c, 7 - fs, -2, 6, 2.8, '#f28c28');
  c.save(); c.translate(0, bob);
  if (cozy) { c.translate(0, -2); c.scale(1.08, 0.94); }
  flipper(c, -13, -28, 0.45 + Math.sin(p.t * 0.08) * 0.1, 4, 9, '#8d939c');
  // the knitted suit
  ell(c, 0, -20, 15, 19, '#9aa0a8'); ell(c, 4, -18, 8.5, 11, '#c9ced6');
  c.strokeStyle = 'rgba(60,66,76,.28)'; c.lineWidth = 1;
  for (let y = -34; y < -4; y += 5) { c.beginPath(); c.moveTo(-13, y); c.quadraticCurveTo(0, y + 2.5, 13, y); c.stroke(); }
  c.fillStyle = '#1d2340'; c.beginPath(); c.roundRect(-3, -28, 10, 6, 2); c.fill(); c.fillStyle = '#ffd23f'; c.font = 'bold 4.5px sans-serif'; c.textAlign = 'center'; c.fillText('MPC', 2, -23.6);
  // the egg-warmer helmet: a knitted dome with ribs, a rolled brim and a pompom
  c.beginPath(); c.moveTo(-17, -34); c.bezierCurveTo(-18, -68, 18, -68, 17, -34); c.closePath(); c.fillStyle = '#8d939c'; c.fill();
  c.strokeStyle = 'rgba(60,66,76,.3)'; c.lineWidth = 1.2;
  for (let k = -12; k <= 12; k += 4) { c.beginPath(); c.moveTo(k, -35); c.quadraticCurveTo(k * 0.9, -52, k * 0.4, -60); c.stroke(); }
  ell(c, 0, -34, 17.5, 4, '#7a8089');
  [[0, -66], [-4, -69], [4, -69], [0, -72], [-3, -64], [3, -64]].forEach(([x, y]) => ell(c, x, y, 4, 4, '#b4bac3'));
  // the visor with the penguin face inside
  ell(c, 6, -46, 10.5, 9, '#1b2238');
  c.save(); c.beginPath(); c.ellipse(6, -46, 10, 8.5, 0, 0, Math.PI * 2); c.clip();
  ell(c, 7, -44, 8, 7, '#ffffff'); eye(c, 9, -47, 2.6, p); poly(c, [[13, -44], [18, -43], [13, -41.5]], '#f28c28');
  c.globalAlpha = 0.35; ell(c, 2, -50, 4, 2, '#ffffff'); c.restore();
  // front flipper
  const fa = p.atk && !an ? limbAngle(p) : an === 'yarn' && t < 12 ? -1.6 : 0.35 + Math.sin(p.t * 0.08) * 0.08;
  flipper(c, 11, -28, fa, 4, 9, '#8d939c');
  if (cozy) { c.globalAlpha = 0.25 + Math.sin(p.t * 0.3) * 0.1; ell(c, 0, -34, 26, 38, '#ffb36b'); c.globalAlpha = 1; }
  c.restore();
}
function yarnBall(c, r) {
  ell(c, 0, 0, r, r, '#c9a0dc'); c.strokeStyle = '#9b6fb8'; c.lineWidth = 1.2;
  for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(0, 0, r * (0.35 + k * 0.17), k, k + 2.4); c.stroke(); }
}
Object.assign(SPECIALS, {
  yarnball(f) { // throws a ball of yarn that bounces and rolls along, unravelling a thread behind it
    return {
      dur: 24, anim: 'yarn', update(f, t) {
        if (t !== 9) return;
        sfx.throw(); capOwned(f, 'yarn', 2);
        fx(f, { kind: 'yarn', x: f.x + f.facing * 22, y: f.y - 28, vx: f.facing * 7.5, vy: -4, g: 0.42, roll: true, life: 150, r: 10, dmg: 6, kb: 4.5, growth: 0.07, ang: 45, trail: [],
          upd(p) { p.trail.push([p.x, p.y]); if (p.trail.length > 16) p.trail.shift(); if (Math.abs(p.vx) < 2 && Math.abs(p.vy) < 1.5) p.hitSet = new Set(game.fighters); },
          drawFn(c, p) {
            if (p.life < 30 && p.life % 6 < 3) c.globalAlpha = 0.45;
            c.strokeStyle = '#c9a0dc'; c.lineWidth = 1.5; c.beginPath(); p.trail.forEach(([x, y], i) => i ? c.lineTo(x - p.x, y - p.y + 6) : c.moveTo(x - p.x, y - p.y + 6)); c.stroke();
            c.rotate(p.x * 0.08); yarnBall(c, 10);
          } });
      }, box: () => null, ctrl: true, cool: 26
    };
  },
});
RANGED.add('yarnball');
SPC_DESC.yarnball = 'Throws a ball of yarn that bounces and rolls along the floor (two at a time)';

Object.assign(UPS, {
  moonjump(f) { // a rocket hop, then he floats down slowly like on the moon
    return {
      dur: 30, anim: 'float', update(f, t) {
        if (t === 3) { tone(400, 0.4, 'sine', 0.05, 500); f.vy = -14; f.vx = f.facing * 2.5; f.lowGrav = 150; burst(f.x, f.y, '#ff8c1a', 8, 3, 3); }
      }, box: t => t >= 3 && t < 12 ? { ox: 0, oy: -66, w: 46, h: 34, dmg: 7, kb: 6.5, growth: 0.09, ang: 85 } : null, ctrl: true
    };
  }
});
UP_DESC.moonjump = 'A rocket hop up, then he floats down slowly like on the moon (you can steer)';

SIDE_SPC.eierwarmio = { name: 'Jetpack Dash', desc: 'The jetpack fires and he rockets straight ahead', make(f) {
  return { dur: 32, slide: true, anim: 'jet', update(f, t) {
      if (t < 4) { f.vx *= 0.6; f.vy = Math.min(f.vy, 1); }
      if (t === 4) { noise(0.4, 0.08, 900); tone(200, 0.3, 'sawtooth', 0.04, 200); }
      if (t >= 4 && t < 20) { f.vx = f.facing * 12; f.vy = 0; if (t % 2 === 0) parts.push({ x: f.x - f.facing * 22, y: f.y - 20, vx: -f.facing * 3, vy: (Math.random() - 0.5), life: 14, max: 14, col: t % 4 ? '#ff8c1a' : '#ffe066', size: 4, type: 'dot' }); }
      if (t >= 20) f.vx *= 0.8;
    }, box: t => t >= 4 && t < 20 ? { ox: 14, oy: -30, w: 48, h: 44, dmg: 9, kb: 6.5, growth: 0.11, ang: 38 } : null, ctrl: false, cool: 30 };
} };

DOWN_SPC.eierwarmio = { name: 'Cozy Shell', desc: 'Snuggles into his egg warmer: for a moment hits do damage but cannot move him, then a warm burst pushes everyone away', make(f) {
  return { dur: 52, anim: 'cozy', update(f, t) {
      f.vx *= 0.6; if (!f.ground) f.vy = Math.min(f.vy, 1.5);
      if (t === 2) { f.armor = 44; tone(300, 0.3, 'sine', 0.04, 100); }
      if (t !== 46) return;
      f.armor = 0; sfx.boom(); ring(f.x, f.y - 30, '#ffb36b', 70); burst(f.x, f.y - 30, '#ffb36b', 10, 4, 4);
      fx(f, { type: 'blast', x: f.x, y: f.y - 30, life: 5, r: 70, pierce: true, landed: true, dmg: 8, kb: 7, growth: 0.1, ang: 60 });
    }, box: () => null, ctrl: false, cool: 70 };
} };
// low gravity after the Moon Jump
{
  const base = Fighter.prototype.update;
  Fighter.prototype.update = function (inp) {
    base.call(this, inp);
    if (this.lowGrav > 0) {
      this.lowGrav--;
      if (this.dead || this.ground || this.hitstun > 0) this.lowGrav = 0;
      else if (this.vy > 2.2) { this.vy = 2.2; if (frame % 6 === 0) parts.push({ x: this.x + (Math.random() - 0.5) * 30, y: this.y - Math.random() * 40, vx: 0, vy: -0.5, life: 20, max: 20, col: '#fff6c4', size: 2.5, type: 'dot' }); }
    }
  };
}

// ----------------------------------------------------------------------------------------------
// Mac: a big round Mickey pillow who works at a fast food place (cap, apron and name tag)
function burger(c, s) {
  ell(c, 0, 6 * s, 16 * s, 5 * s, '#d99a4e'); ell(c, 0, 2 * s, 17 * s, 4 * s, '#6b3b1e'); poly(c, [[-15 * s, 0], [15 * s, 0], [10 * s, 4 * s], [-10 * s, 4 * s]], '#f4c430');
  ell(c, 0, -1 * s, 17 * s, 2.5 * s, '#5aa83a'); c.beginPath(); c.ellipse(0, -3 * s, 16 * s, 9 * s, 0, Math.PI, 0); c.fillStyle = '#e0a050'; c.fill();
  [[-6, -7], [0, -9], [6, -7], [-2, -5], [4, -5]].forEach(([x, y]) => ell(c, x * s, y * s, 1.2 * s, 0.7 * s, '#fff6dc'));
}
function drawMac(c, p) {
  const t = p.actT, an = p.anim, fs = p.run ? Math.sin(p.t * 0.32) * 5 : 0;
  let sq = 0;
  if (an === 'bounce') sq = t < 4 ? t / 4 : t >= 16 && t < 20 ? (t - 16) / 4 : 0;
  const bob = p.run ? -Math.abs(Math.sin(p.t * 0.32)) * 3 : Math.sin(p.t * 0.06) * 1.2;
  ell(c, -12 + fs, -4, 9, 4.5, '#f4c430'); ell(c, 12 - fs, -4, 9, 4.5, '#f4c430');
  c.save(); c.translate(0, bob); c.translate(0, -2); c.scale(1 + sq * 0.15, 1 - sq * 0.2); c.translate(0, 2);
  // ears
  ell(c, -19, -55, 11, 11, '#1a1a1a'); ell(c, 18, -57, 11, 11, '#1a1a1a');
  // the round pillow body: black on top, red shorts below, with stitching around it
  ell(c, 0, -28, 26, 26, '#1a1a1a');
  c.save(); c.beginPath(); c.ellipse(0, -28, 26, 26, 0, 0, Math.PI * 2); c.clip();
  c.fillStyle = '#d62828'; c.fillRect(-27, -20, 54, 30); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(-27, -20, 54, 3);
  c.restore();
  c.setLineDash([3, 3]); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, -28, 23.5, 23.5, 0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
  ell(c, -7, -11, 2.6, 3.2, '#ffffff'); ell(c, 7, -11, 2.6, 3.2, '#ffffff');
  // name tag
  c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(-18, -19, 15, 7, 2); c.fill();
  c.fillStyle = '#1d2340'; c.font = 'bold 5px sans-serif'; c.textAlign = 'center'; c.save(); const mt = c.getTransform(); if (p.mirror !== undefined ? p.mirror : mt.a * mt.d - mt.b * mt.c < 0) { c.translate(-10.5, 0); c.scale(-1, 1); c.translate(10.5, 0); } c.fillText('MAC', -10.5, -13.8); c.restore();
  // face
  ell(c, 5, -35, 15, 11, '#f2c7a0'); ell(c, 10, -30, 9, 6, '#f2c7a0');
  eye(c, 1, -40, 3.2, p); eye(c, 9, -40, 3.2, p);
  ell(c, 16, -32, 3.6, 2.8, '#111111');
  c.strokeStyle = '#5a2a1a'; c.lineWidth = 1.4; c.beginPath(); c.arc(9, -30, 5, 0.3, Math.PI - 0.6); c.stroke();
  // the work cap (red with a white stripe and a little burger badge)
  c.beginPath(); c.ellipse(0, -48, 20, 9, 0, Math.PI, 0); c.fillStyle = '#d62828'; c.fill();
  c.fillStyle = '#ffffff'; c.fillRect(-20, -49, 40, 2.5);
  poly(c, [[14, -49], [30, -46], [28, -43], [12, -46]], '#b51f1f');
  c.save(); c.translate(-2, -53); burger(c, 0.28); c.restore();
  // white-gloved hand holding today's order
  const ha = an === 'fries' ? (t < 8 ? -2.4 : -1.4) : an === 'tray' ? (t < 8 ? -2.2 : -1.3) : an === 'order' ? -2.9 : p.atk && !an ? limbAngle(p) : 0.4 + Math.sin(p.t * 0.08) * 0.1;
  const [hx, hy] = limbEnd(20, -26, ha, 12);
  line(c, 20, -26, hx, hy, '#1a1a1a', 5); ell(c, hx, hy, 5, 4.5, '#ffffff');
  if (an === 'fries' && t < 8) { c.save(); c.translate(hx, hy - 4); c.fillStyle = '#d62828'; c.fillRect(-4, -2, 8, 8); [-3, -1, 1, 3].forEach(x => line(c, x, -2, x, -7, '#f4c430', 1.4)); c.restore(); }
  if (an === 'tray' && t < 9) { c.save(); c.translate(hx, hy); ell(c, 0, 0, 12, 3, '#c0392b'); c.restore(); }
  if (an === 'order' && t < 14) { c.save(); c.translate(hx, hy - 6); c.beginPath(); c.arc(0, 0, 5, Math.PI, 0); c.fillStyle = '#d4af37'; c.fill(); c.fillRect(-6, 0, 12, 2); c.restore(); }
  ell(c, -24, -22, 5, 4.5, '#ffffff');
  c.restore();
}
Object.assign(SPECIALS, {
  fryspread(f) { // three hot fries thrown in a little fan
    return {
      dur: 24, anim: 'fries', update(f, t) {
        if (t !== 8) return;
        sfx.throw();
        [-3, -1.5, 0].forEach((vy, i) => fx(f, { x: f.x + f.facing * 24, y: f.y - 34, vx: f.facing * (8.5 - i * 0.6), vy, g: 0.15, life: 34, r: 7, dmg: 3, kb: 3, growth: 0.04, ang: 40, spin: i,
          drawFn(c, p) { c.rotate(Math.atan2(p.vy, p.vx) + p.spin * 0.2); c.fillStyle = '#f4c430'; c.fillRect(-7, -1.6, 14, 3.2); c.fillStyle = '#e0a020'; c.fillRect(4, -1.6, 3, 3.2); } }));
      }, box: () => null, ctrl: true, cool: 22
    };
  }
});
RANGED.add('fryspread');
SPC_DESC.fryspread = 'Throws three hot fries in a little fan';

Object.assign(UPS, {
  pillowbounce(f) { // squashes and bounces up twice, like a pillow thrown on a bed
    return {
      dur: 40, anim: 'bounce', update(f, t) {
        if (t === 4) { sfx.boing(); f.vy = -12.5; f.vx = f.facing * 2.5; }
        if (t === 20) { this.hit.clear(); sfx.boing(); f.vy = -10.5; f.vx = f.facing * 2; burst(f.x, f.y, '#ffffff', 6, 2, 3); }
      }, box: t => (t >= 4 && t < 12) || (t >= 20 && t < 28) ? { ox: 0, oy: -30, w: 64, h: 60, dmg: 5, kb: 5.5, growth: 0.08, ang: 80, both: true } : null, ctrl: true
    };
  }
});
UP_DESC.pillowbounce = 'Squashes and bounces up twice, bopping everyone around him';

SIDE_SPC.mac = { name: 'Tray Frisbee', desc: 'Flings a food tray that flies out and comes back to him, hitting on the way out and back', make(f) {
  return { dur: 26, anim: 'tray', update(f, t) {
      if (t !== 9) return;
      sfx.throw(); capOwned(f, 'tray', 1);
      fx(f, { kind: 'tray', x: f.x + f.facing * 24, y: f.y - 30, vx: f.facing * 10.5, vx0: f.facing, ax: -f.facing * 0.32, boom: true, pierce: true, life: 120, r: 15, dmg: 6, kb: 4.5, growth: 0.07, ang: 40,
        drawFn(c, p) { c.scale(1, 0.45); c.rotate(p.t * 0.5); ell(c, 0, 0, 16, 16, '#c0392b'); ell(c, 0, 0, 12, 12, '#e74c3c'); ell(c, 4, -2, 3, 3, '#f4c430'); } });
    }, box: () => null, ctrl: true, cool: 34 };
} };

DOWN_SPC.mac = { name: 'Order Up!', desc: 'Rings the bell: a giant burger drops from the sky a little in front of him', make(f) {
  return { dur: 30, anim: 'order', update(f, t) {
      f.vx *= 0.6;
      if (t === 6) { tone(1800, 0.4, 'sine', 0.06, 0); tone(2700, 0.3, 'sine', 0.03, 0); }
      if (t !== 10) return;
      const x = f.x + f.facing * 100, fl = floorUnder(x, f.y - 2);
      fx(f, { kind: 'burger', x, y: f.y - 400, vy: 2, g: 0.6, life: 120, r: 20, dmg: 12, kb: 7.5, growth: 0.1, ang: 70, fl,
        upd(p) {
          if (!p.fl || p.y + p.vy < p.fl.y - 18) return;
          p.life = 0; sfx.boom(); shake = Math.max(shake, 5);
          burst(p.x, p.fl.y, '#e0a050', 8, 3, 4); burst(p.x, p.fl.y, '#5aa83a', 5, 3, 3); burst(p.x, p.fl.y, '#d62828', 4, 3, 3);
          fx(p.owner, { type: 'blast', x: p.x, y: p.fl.y - 14, life: 5, r: 40, pierce: true, landed: true, dmg: 5, kb: 5.5, growth: 0.07, ang: 75, hitSet: new Set(p.hitSet) });
        },
        drawFn(c, p) { burger(c, 1.25); } });
    }, box: () => null, ctrl: false, cool: 60 };
} };

// ----------------------------------------------------------------------------------------------
// Eerweer: a mean, big building. Angry windows for eyes, a frowning door, and a wrecking ball on the roof crane
const EER_LIT = [1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1, 0];
function drawEerweer(c, p) {
  const t = p.actT, an = p.anim, fs = p.run ? Math.sin(p.t * 0.25) * 4 : 0;
  let sq = 0, st = 0;
  if (an === 'elevator') { sq = t < 8 ? t / 8 * 0.5 : 0; st = t >= 8 && t < 20 ? 0.18 : 0; }
  if (an === 'evict') sq = t >= 8 && t < 14 ? 0.15 : 0;
  const lean = p.atk === 'fwd' || p.atk === 'side' || p.atk === 'grab' ? 0.12 : p.atk === 'down' ? 0 : 0;
  // stubby concrete feet
  c.fillStyle = '#5a5f68'; c.fillRect(-26 + fs, -8, 14, 8); c.fillRect(10 - fs, -8, 14, 8);
  c.save(); c.translate(0, -6); c.rotate(lean); c.scale(1 + sq * 0.15, 1 - sq * 0.25 + st); c.translate(0, 6);
  // the building
  c.fillStyle = lg(c, -34, 0, 34, 0, [[0, '#7d828b'], [0.5, '#9aa0a8'], [1, '#6a6f78']]); c.fillRect(-34, -108, 68, 102);
  c.fillStyle = '#5a5f68'; c.fillRect(-38, -114, 76, 8);
  line(c, 18, -114, 18, -136, '#3a3f48', 2.5); ell(c, 18, -137, 2.6, 2.6, (p.t >> 4) % 2 ? '#ff3b3b' : '#7a1d1d');
  // rows of windows (some lit)
  let k = 0;
  for (let y = -72; y <= -50; y += 14) for (let x = -26; x <= 18; x += 14) { c.fillStyle = EER_LIT[k++ % 20] ? '#ffd166' : '#3a3f4a'; c.fillRect(x, y, 9, 10); }
  // angry window-eyes
  [-14, 14].forEach(x => { c.fillStyle = '#fff6dc'; c.fillRect(x - 9, -96, 18, 15); });
  if (p.hurt) { [-14, 14].forEach(x => { line(c, x - 5, -93, x + 5, -84, '#1a1a1a', 2.5); line(c, x + 5, -93, x - 5, -84, '#1a1a1a', 2.5); }); }
  else [-14, 14].forEach(x => ell(c, x + 3, -87, 3.5, 4, '#1a1a1a'));
  line(c, -24, -101, -5, -95, '#2a2e36', 4); line(c, 24, -101, 5, -95, '#2a2e36', 4); // mean eyebrows (awnings)
  // a frown over the door, with window teeth
  const open = an === 'evict' && t >= 6 && t < 44;
  c.fillStyle = '#2a2e36'; c.beginPath(); c.moveTo(-18, -32); c.quadraticCurveTo(0, -46, 18, -32); c.lineTo(14, -30); c.quadraticCurveTo(0, -40, -14, -30); c.closePath(); c.fill();
  c.fillStyle = open ? '#120f0c' : '#4a3426'; c.fillRect(-9, -30, 18, 24);
  if (!open) { ell(c, 5, -18, 1.4, 1.4, '#d4af37'); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 1; c.strokeRect(-9, -30, 18, 24); }
  // the roof crane with the wrecking ball
  if (an === 'ball') {
    const a = t < 12 ? -1.2 * Math.min(1, t / 8) : t < 22 ? -1.2 + (t - 12) / 10 * 2.4 : 1.2 - Math.min(1, (t - 22) / 14) * 1.2;
    line(c, 0, -114, 46, -128, '#f4b41a', 4); line(c, 46, -128, 46, -122, '#f4b41a', 3);
    const bx = 46 + Math.sin(a) * 50, by = -122 + Math.cos(a) * 50;
    line(c, 46, -122, bx, by, '#3a3f48', 1.8); ell(c, bx, by, 13, 13, '#2a2e36'); ell(c, bx - 4, by - 4, 3.5, 3, 'rgba(255,255,255,.25)');
  } else { line(c, 0, -114, 34, -124, 'rgba(244,180,26,.6)', 3); }
  c.restore();
}
function brick(c) { c.fillStyle = '#a0522d'; c.fillRect(-9, -4.5, 18, 9); c.strokeStyle = '#d9b48a'; c.lineWidth = 1; c.strokeRect(-9, -4.5, 18, 9); line(c, 0, -4.5, 0, 0, '#d9b48a', 1); }
Object.assign(SPECIALS, {
  bricktoss(f) { // throws two heavy bricks in an arc
    return {
      dur: 30, anim: 'bricks', update(f, t) {
        f.vx *= 0.7;
        if (t !== 10 && t !== 16) return;
        sfx.throw(); const n = t === 10 ? 0 : 1;
        fx(f, { x: f.x + f.facing * 30, y: f.y - 96, vx: f.facing * (6 + n * 1.5), vy: -5 + n, g: 0.38, life: 90, r: 10, dmg: 8, kb: 6, growth: 0.09, ang: 45,
          drawFn(c, p) { c.rotate(p.t * 0.2 * Math.sign(p.vx)); brick(c); } });
      }, box: () => null, ctrl: false, cool: 34
    };
  }
});
RANGED.add('bricktoss');
SPC_DESC.bricktoss = 'Throws two heavy bricks off the roof in an arc';

Object.assign(UPS, {
  elevatorup(f) { // the lifts go up so fast the whole building jumps; hits hard above
    return {
      dur: 40, anim: 'elevator', update(f, t) {
        if (t < 8) { f.vx *= 0.6; f.vy = Math.min(f.vy, 1); if (t === 2) tone(180, 0.35, 'square', 0.04, 300); }
        if (t === 8) { sfx.up(); f.vy = -19; f.vx = f.facing * 3; tone(1400, 0.2, 'sine', 0.05); }
      }, box: t => t >= 8 && t < 20 ? { ox: 0, oy: -126, w: 84, h: 48, dmg: 10, kb: 7, growth: 0.1, ang: 85 } : null, ctrl: true
    };
  }
});
UP_DESC.elevatorup = 'The lifts shoot up so fast the whole building jumps, slamming foes above with the roof';

SIDE_SPC.eerweer = { name: 'Wrecking Ball', desc: 'The roof crane swings its wrecking ball forward. Slow, but very strong', make(f) {
  return { dur: 44, anim: 'ball', update(f, t) { f.vx *= 0.6; if (t === 12) { sfx.swing(); noise(0.3, 0.08, 600); } },
    box: t => t >= 14 && t < 22 ? { ox: 82, oy: -70, w: 72, h: 72, dmg: 16, kb: 9, growth: 0.16, ang: 40, onHit: () => { shake = Math.max(shake, 8); sfx.boom(); } } : null, ctrl: false, cool: 40 };
} };

DOWN_SPC.eerweer = { name: 'Eviction', desc: 'Opens the front door and swallows a foe in front, chews a bit, then throws them out hard', make(f) {
  let held = null;
  const a = { dur: 56, anim: 'evict', update(f, t) {
      f.vx *= 0.5;
      if (t === 6) tone(120, 0.3, 'sawtooth', 0.04, -30);
      if (!held) { if (t === 16) this.dur = 30; return; }
      if (held.dead || !game.fighters.includes(held)) { held = null; return; }
      held.x = f.x + f.facing * 4; held.y = f.y - 6; held.vx = held.vy = 0; held.hitstun = Math.max(held.hitstun, 6);
      if (t % 8 === 0 && t < 40) { hitDirect(held, f, { dmg: 2, kb: 0.2, growth: 0, ang: 80 }, f.facing); noise(0.06, 0.1, 500); }
      if (t === 42) { hitDirect(held, f, { dmg: 8, kb: 9, growth: 0.12, ang: 35 }, f.facing); sfx.boom(); shake = Math.max(shake, 6); held = null; }
    },
    box: t => !held && t >= 8 && t < 14 ? { ox: 44, oy: -30, w: 44, h: 54, dmg: 2, kb: 0.3, growth: 0, ang: 80, onHit: o => { if (!o.shielding) held = o; } } : null,
    ctrl: false, cool: 50 };
  return a;
} };

// ----------------------------------------------------------------------------------------------
const NEW_FIGHTERS_3 = [
  { id: 'eierwarmio', name: 'Eierwarmio', tag: 'Astronaut in a knitted egg warmer', color: '#8d939c', accent: '#ff8c1a', draw: drawEierwarmio,
    w: 40, h: 64, weight: 0.95, speed: 4.9, airSpeed: 5.0, jump: 13.4, airJumps: 1, fall: 0.55,
    special: 'yarnball', upSpecial: 'moonjump', specialName: 'Yarn Ball', upName: 'Moon Jump', jabName: 'Flipper Bop', sideName: 'Helmet Butt',
    stats: { power: 3, speed: 3, weight: 3 }, lock: { key: 'eierwarmio', text: 'Win a match on MPC Iceberg' },
    atk: { fwd: A(28, -30, 36, 28, 6, 4.5, 0.1, 40, 3, 3, 8), side: A(36, -44, 48, 34, 10, 6.5, 0.13, 34, 7, 4, 14), up: A(4, -76, 50, 34, 8, 6.5, 0.12, 88, 5, 4, 11), down: A(2, -2, 44, 30, 9, 5.5, 0.1, -72, 6, 5, 13, true) },
    skins: [['Classic', 'none', '#8d939c'], ['Mars Mission', 'sepia(.7) hue-rotate(-20deg) saturate(2)', '#d9582b'], ['Nebula Knit', 'sepia(.6) hue-rotate(220deg) saturate(2)', '#6a5acd'], ['Mint Wool', 'sepia(.6) hue-rotate(110deg) saturate(1.6)', '#4fbf8f']] },
  { id: 'mac', name: 'Mac', tag: 'Big round pillow, flips burgers', color: '#d62828', accent: '#f4c430', draw: drawMac,
    w: 54, h: 60, weight: 1.05, speed: 4.8, airSpeed: 4.6, jump: 13.0, airJumps: 1, fall: 0.6,
    special: 'fryspread', upSpecial: 'pillowbounce', specialName: 'Fry Spread', upName: 'Pillow Bounce', jabName: 'Pillow Punch', sideName: 'Spatula Swing',
    stats: { power: 3, speed: 3, weight: 3 }, lock: { key: 'mac', text: 'Win a match with Mickey Mouse' },
    atk: { fwd: A(32, -30, 40, 30, 6, 4.5, 0.1, 40, 3, 3, 8), side: A(42, -30, 54, 34, 10, 6.5, 0.13, 34, 7, 4, 14), up: A(4, -70, 56, 34, 8, 6.5, 0.12, 88, 5, 4, 11), down: A(2, -2, 54, 30, 9, 5.5, 0.1, -72, 6, 5, 13, true) },
    skins: [['Classic', 'none', '#d62828'], ['Night Shift', 'hue-rotate(220deg) saturate(1.2)', '#3a5fcd'], ['Milkshake', 'hue-rotate(300deg) brightness(1.15)', '#ff8fab'], ['Pickle', 'hue-rotate(100deg)', '#2a9d58']] },
  { id: 'eerweer', name: 'Eerweer', tag: 'A big, mean building', color: '#6a6f78', accent: '#ffd166', draw: drawEerweer,
    w: 70, h: 112, weight: 1.6, speed: 3.6, airSpeed: 3.4, jump: 11.6, airJumps: 1, fall: 0.78,
    special: 'bricktoss', upSpecial: 'elevatorup', specialName: 'Brick Toss', upName: 'Elevator Up', jabName: 'Door Slam', sideName: 'Wall Shove',
    stats: { power: 5, speed: 1, weight: 5 }, lock: { key: 'eerweer', text: 'Finish 40 matches' },
    atk: { fwd: A(40, -40, 44, 40, 8, 5.5, 0.12, 40, 5, 4, 12), side: A(50, -50, 56, 60, 13, 7.5, 0.15, 34, 10, 5, 18), up: A(4, -124, 70, 40, 11, 7, 0.13, 88, 7, 4, 15), down: A(2, -2, 70, 30, 12, 6.5, 0.12, -72, 8, 5, 16, true) },
    skins: [['Classic', 'none', '#6a6f78'], ['Red Brick', 'sepia(.8) saturate(2.2) hue-rotate(-25deg)', '#a0522d'], ['Glass Tower', 'sepia(.5) hue-rotate(160deg) saturate(2)', '#4fb3d9'], ['Haunted', 'brightness(.55) contrast(1.3)', '#2a2e36']] }
];
NEW_FIGHTERS_3.forEach(d => { d.skins = d.skins.map(([name, f, dot]) => ({ name, f, dot })); CHARS.push(d); });

