
;// ==================== finalsmash.js ====================
// ===== Final Smash: turn it on at stage select. Break the Smash Ball, then press neutral special while glowing =====
const FS = { ball: null, next: 600, banner: null };
// Big emoji are slow to draw as text, so each one is drawn once per size into a little picture and that picture is reused
const FS_EMO = new Map(), FS_FONT = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
const fsEmoji = (c, e, s) => {
  if (!/\p{Extended_Pictographic}/u.test(e)) { c.font = s + 'px ' + FS_FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, 0, 0); return; } // plain symbols keep the fill colour
  const m = c.getTransform(), px = Math.min(480, Math.max(24, Math.ceil(s * (Math.hypot(m.a, m.b) || 1) / 24) * 24)), key = e + '|' + px;
  let pic = FS_EMO.get(key);
  if (!pic) {
    if (FS_EMO.size > 200) FS_EMO.clear();
    pic = document.createElement('canvas'); pic.width = pic.height = Math.ceil(px * 1.3);
    const g = pic.getContext('2d'); g.font = px + 'px ' + FS_FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, pic.width / 2, pic.height / 2);
    FS_EMO.set(key, pic);
  }
  c.drawImage(pic, -s * 0.65, -s * 0.65, s * 1.3, s * 1.3);
};
// A skin filter on every shape of a fighter is slow; this draws the fighter plainly first, then filters the finished picture once
const FS_OFF = document.createElement('canvas');
function fsFiltered(c, filter, f, draw) {
  if (!filter || filter === 'none') { draw(c); return; }
  const m = c.getTransform(), k = Math.min(4, Math.hypot(m.a, m.b) || 1), w = Math.max(120, f.w * 2 + 60), top = f.h * 1.6 + 60, bot = 30;
  const pw = Math.ceil(w * 2 * k), ph = Math.ceil((top + bot) * k);
  if (FS_OFF.width < pw || FS_OFF.height < ph) { FS_OFF.width = Math.max(FS_OFF.width, pw); FS_OFF.height = Math.max(FS_OFF.height, ph); }
  const g = FS_OFF.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, pw, ph); g.setTransform(k, 0, 0, k, w * k, top * k);
  draw(g);
  c.save(); c.filter = filter; c.drawImage(FS_OFF, 0, 0, pw, ph, -w, -top, w * 2, top + bot); c.restore();
}
const fsHold = f => { f.inv = Math.max(f.inv, 20); };
const fsHit = (o, f, h, dir) => { o.shielding = false; return hitDirect(o, f, h, dir || Math.sign(o.x - f.x) || f.facing); };
const FIN = { dmg: 14, kb: 11.5, growth: 0.17, ang: 45 };
// Normal: every Final Smash goes after one player, the nearest foe still in the fight.
// Hard: it only goes after a foe who was right next to you, on the side you face, when you started it (f.fsL.lock).
// Anyone else can't be hit by it, so if nobody was there it misses.
// 3 or more fighters: you aim it at one foe (the crosshair while you glow) and it can only hit that one foe (f.fsL.multi)
const fsHardOn = f => !!(f.fsL && f.fsL.hard);
const fsOne = f => !!(f.fsL && (f.fsL.hard || f.fsL.multi));
const fsMulti = () => !!(game && game.fighters.length >= 3);
const fsTarget = f => {
  if (fsOne(f)) { const o = f.fsL.lock; return o && !o.dead ? o : null; }
  const o = nearestFoe(f); return o && !o.dead ? o : null;
};
const fsFoes = f => fsOne(f) ? (fsTarget(f) ? [fsTarget(f)] : []) : foesOf(f);
// the foe that lies most in the direction (dx, dy), within 60 degrees of it; null if nobody is that way
function fsPick(f, dx, dy) {
  const l = Math.hypot(dx, dy) || 1; let best = null, bs = 1e9;
  for (const o of foesOf(f)) {
    const vx = o.x - f.x, vy = (o.y - o.h / 2) - (f.y - f.h / 2), d = Math.hypot(vx, vy) || 1;
    const a = Math.acos(Math.max(-1, Math.min(1, (vx * dx + vy * dy) / (d * l))));
    if (a > 1.05) continue;
    const s = a + d / 3000; if (s < bs) { bs = s; best = o; }
  }
  return best;
}
// while glowing: point the stick / direction keys at a foe to put the crosshair on them; it stays there until you point at someone else
function fsAimSel(f, inp) {
  if (!fsMulti() || !f.fsReady || f.dead) { f.fsSel = null; return; }
  const i = inp || {}, dx = (i.r ? 1 : 0) - (i.l ? 1 : 0), dy = (i.d ? 1 : 0) - (i.u ? 1 : 0);
  if ((dx || dy) && !f.brain) { const o = fsPick(f, dx, dy); if (o) f.fsSel = o; } // CPUs pick their target themselves
  if (!f.fsSel || f.fsSel.dead || !game.fighters.includes(f.fsSel)) f.fsSel = fsPick(f, f.facing, 0) || nearestFoe(f) || null;
}
const fsInReach = (f, o) => { const dx = (o.x - f.x) * f.facing; return !o.dead && dx > -15 && dx < 230 && Math.abs(o.y - f.y) < 120; };
// aiming: the stick / direction keys point it; with nothing held it points straight at the target (Hard: always straight ahead)
function fsAim(f) {
  if (fsHardOn(f)) return f.facing > 0 ? 0 : Math.PI;
  const i = f.fsInp || {}, dx = (i.r ? 1 : 0) - (i.l ? 1 : 0), dy = (i.d ? 1 : 0) - (i.u ? 1 : 0);
  if (!f.brain && (dx || dy)) return Math.atan2(dy, dx);
  const o = fsTarget(f);
  return o ? Math.atan2(o.y - o.h / 2 - (f.y - f.h * 0.55), o.x - f.x) : f.facing > 0 ? 0 : Math.PI;
}

// ----- the seven kinds of Final Smash; every fighter tunes one with their own look, size and speed -----
const FS_TYPES = {
  beam(f, d) { // charge up while aiming, then a huge beam (it can still be swept slowly) that holds foes and launches them
    const x0 = f.x, y0 = f.y, W2 = d.w || 70, by = () => f.y - f.h * 0.55;
    let ang = fsAim(f);
    const dirX = () => Math.sign(Math.cos(ang)) || f.facing;
    const inBeam = o => { const dx = o.x - f.x, dy = o.y - o.h / 2 - by(), along = dx * Math.cos(ang) + dy * Math.sin(ang); return along > 0 && Math.abs(dy * Math.cos(ang) - dx * Math.sin(ang)) < W2 / 2 + o.h / 2; };
    return { dur: 100, update(f, t) {
      fsHold(f); f.vx = 0; if (!f.ground) { f.x = x0; f.y = y0; f.vy = 0; }
      const want = fsAim(f), turn = Math.atan2(Math.sin(want - ang), Math.cos(want - ang));
      ang += t < 30 ? turn : Math.max(-0.025, Math.min(0.025, turn)); f.facing = dirX();
      if (t < 30) {
        if (t === 1) tone(200, 0.5, 'sawtooth', 0.05, 600);
        if (t % 2 === 0) { const a = Math.random() * 6.28; parts.push({ x: f.x + Math.cos(ang) * 30 + Math.cos(a) * 60, y: by() + Math.sin(ang) * 30 + Math.sin(a) * 60, vx: -Math.cos(a) * 3, vy: -Math.sin(a) * 3, life: 18, max: 18, col: d.c2, size: 4, type: 'dot' }); }
        return;
      }
      if (t === 30) {
        sfx.boom(); shake = Math.max(shake, 14);
        const len = 2600;
        fx(f, { life: 62, upd(p) { p.x = f.x + Math.cos(ang) * 26; p.y = by() + Math.sin(ang) * 26; }, drawFn(c, p) {
          c.rotate(ang); const w = W2 * (0.85 + Math.sin(p.t * 0.8) * 0.15) * Math.min(1, p.life / 10);
          const g = c.createLinearGradient(0, -w / 2, 0, w / 2); g.addColorStop(0, d.c1); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, d.c1);
          c.globalAlpha = 0.9; c.fillStyle = g; c.fillRect(0, -w / 2, len, w);
          c.globalAlpha = 0.5; c.fillStyle = d.c2; c.fillRect(0, -w * 0.7, len, w * 0.2); c.fillRect(0, w * 0.5, len, w * 0.2);
          ell(c, 0, 0, w * 0.7, w * 0.7, '#ffffff');
          if (d.icon) { c.globalAlpha = 1; c.translate(120 + (p.t * 14) % 700, 0); if (Math.cos(ang) < 0) c.scale(1, -1); fsEmoji(c, d.icon, w); }
        } });
      }
      if (t > 30 && t < 90 && t % 6 === 0) for (const o of fsFoes(f)) if (inBeam(o)) { fsHit(o, f, { dmg: 2, kb: 2, growth: 0, ang: 10 }, dirX()); o.vx = Math.cos(ang) * 1.5; }
      if (t === 90) for (const o of fsFoes(f)) if (inBeam(o)) fsHit(o, f, Object.assign({}, FIN, { ang: 30 }), dirX());
    } };
  },
  rain(f, d) { // things fall from the sky all over the stage; the last ones are big
    const n = d.n || 14, every = Math.floor(80 / n), s0 = d.s || 34;
    return { dur: 110, ctrl: true, update(f, t) {
      fsHold(f);
      if (t === 1) tone(700, 0.4, 'triangle', 0.05, 500);
      if (t < 10 || t >= 10 + n * every || (t - 10) % every) return;
      const k = (t - 10) / every, M = STAGE.main, o = fsTarget(f), big = k >= n - 2, s = s0 * (big ? 1.6 : 1);
      // everything falls around the target (homing ones right on top of them)
      const x = o ? o.x + (Math.random() - 0.5) * (big || d.aim ? 70 : 200) : M.x1 + 30 + Math.random() * (M.x2 - M.x1 - 60);
      fx(f, { x, y: M.y - 620, vy: 7 + Math.random() * 3, g: 0.22, life: 150, r: s * 0.5, pierce: true, fsKill: big, dmg: big ? 9 : 4, kb: big ? 9 : 5, growth: big ? 0.15 : 0.05, ang: 70, spin: Math.random() * 6,
        // falls straight through the floating platforms and only breaks on the main stage (or far below it)
        upd(p) { if (p.vy > 0 && p.x > M.x1 && p.x < M.x2 && p.y + s * 0.4 >= M.y && p.y < M.y + 40 || p.y > M.y + 500) { p.life = 0; burst(p.x, Math.min(p.y, M.y), d.c1, 8, 3, 3); } },
        drawFn(c, p) { c.rotate(p.t * 0.08 + p.spin); fsEmoji(c, d.icon, s); } });
      if (k % 3 === 0) tone(900 - k * 25, 0.08, 'triangle', 0.03);
    } };
  },
  summon(f, d) { // something giant crosses the stage (or a rocket shoots up from below)
    const M = STAGE.main, dir = f.facing, up = d.dir === 'up', s = d.s || 200, v = d.v || 16;
    return { dur: 120, update(f, t) {
      fsHold(f); f.vx *= 0.7;
      if (t === 1) { tone(140, 0.8, 'sawtooth', 0.05, 200); ring(f.x, f.y - f.h / 2, d.c1, 120); }
      if (t !== 16) return;
      shake = Math.max(shake, 10);
      // it comes in from the side away from the target, at the target's height, and steers after them
      const o = fsTarget(f), sd = o ? Math.sign(o.x - f.x) || dir : dir, ty = () => o && !o.dead ? o.y - o.h / 2 : M.y - s * 0.35;
      const x = up ? (o || f).x : sd > 0 ? Math.min(M.x1, (o || f).x) - 300 : Math.max(M.x2, (o || f).x) + 300, y = up ? M.y + 150 : Math.min(M.y - s * 0.35, ty());
      fx(f, { x, y, vx: up ? 0 : sd * v, vy: up ? -v : 0, life: 150, r: s * 0.42, pierce: true, fsKill: true, dmg: 22, kb: 11.5, growth: 0.17, ang: up ? 88 : 40,
        upd(p) {
          if (o && !o.dead) { if (up) p.vx = (o.x - p.x) * 0.08; else { p.vy = (p.vy + (Math.min(M.y - s * 0.3, ty()) - p.y) * 0.01) * 0.9; } }
          if (p.t % 2 === 0) parts.push({ x: p.x - (up ? 0 : sd * s * 0.4), y: p.y + (up ? s * 0.4 : 0), vx: 0, vy: 0, life: 20, max: 20, col: p.t % 4 ? d.c1 : d.c2, size: 8, type: 'dust' }); },
        drawFn(c, p) { if (up) c.rotate(-Math.PI / 4); else { if ((d.face === 'l' ? -1 : 1) !== sd) c.scale(-1, 1); c.rotate(Math.sin(p.t * 0.3) * 0.08); } fsEmoji(c, d.icon, s); } });
    } };
  },
  rush(f, d) { // chases the target, dashing back and forth through them, then a big finishing blow
    return { dur: 90, multi: 5, update(f, t) {
      fsHold(f);
      if (t < 12) { f.vx = 0; if (t === 1) tone(300, 0.4, 'square', 0.04, 500); return; }
      if (t < 70) {
        const M = STAGE.main, v = d.v || 18, o = fsTarget(f);
        if (o) { // overshoot by a little, then turn and come back through them; follow them up and down too
          const dx = o.x - f.x; if (Math.abs(dx) > 40) f.facing = Math.sign(dx);
          f.vx = f.facing * v; f.vy = Math.max(-v * 0.6, Math.min(v * 0.6, (o.y - f.y) * 0.25));
        } else {
          f.vx = f.facing * v;
          if (f.x < M.x1 + 30 && f.facing < 0 || f.x > M.x2 - 30 && f.facing > 0) f.facing = -f.facing;
          if (!f.ground) f.vy = Math.min(f.vy, 0);
        }
        if (t % 2 === 0) parts.push({ x: f.x - f.facing * 20, y: f.y - Math.random() * f.h, vx: -f.facing * 4, vy: 0, life: 14, max: 14, col: t % 4 ? d.c1 : d.c2, size: 5, type: 'streak' });
        if (t % 10 === 0) noise(0.08, 0.06, 1500);
        return;
      }
      if (t === 70) {
        f.vx = 0; sfx.boom(); shake = Math.max(shake, 14); ring(f.x, f.y - f.h / 2, d.c2, 150); burst(f.x, f.y - f.h / 2, d.c1, 24, 7, 5);
        fx(f, { type: 'blast', x: f.x, y: f.y - f.h / 2, life: 6, r: 130, pierce: true, landed: true, dmg: 14, kb: 11.5, growth: 0.17, ang: 50 });
      }
    }, box: t => t >= 12 && t < 70 ? { ox: 10, oy: -f.h / 2, w: f.w + 70, h: f.h + 40, dmg: 3, kb: 2.5, growth: 0, ang: 30 } : null };
  },
  quake(f, d) { // five shockwaves bounce everyone near the floor, and always reach the target wherever they are; the last one launches
    const waves = [26, 40, 54, 68, 84];
    return { dur: 100, update(f, t) {
      fsHold(f); f.vx *= 0.6;
      if (t === 4) { f.vy = -12; f.ground = null; sfx.jump(); }
      const k = waves.indexOf(t); if (k < 0) return;
      const fin = k === waves.length - 1, M = STAGE.main, tg = fsTarget(f);
      sfx.boom(); shake = Math.max(shake, fin ? 18 : 9);
      for (let x = M.x1 + 20; x < M.x2; x += 70) burst(x, M.y, k % 2 ? d.c1 : d.c2, 2, 4, 4);
      STAGE.plats.forEach(p => burst((p.x1 + p.x2) / 2, p.y, d.c1, 4, 3, 3));
      if (tg) { ring(tg.x, tg.y - tg.h / 2, k % 2 ? d.c1 : d.c2, 70); burst(tg.x, tg.y, d.c1, 8, 5, 4); }
      if (d.icon) for (let i = 0; i < 4; i++) fx(f, { x: M.x1 + Math.random() * (M.x2 - M.x1), y: M.y, vy: -8 - Math.random() * 5, g: 0.4, life: 40, drawFn(c) { fsEmoji(c, d.icon, 30); } });
      for (const o of fsFoes(f)) {
        if (!fin && o !== tg && !(o.ground || o.y > M.y - 140)) continue;
        fsHit(o, f, fin ? Object.assign({}, FIN, { ang: 82 }) : { dmg: 5, kb: 4, growth: 0.02, ang: 88 });
      }
    } };
  },
  nova(f, d) { // pull everyone in, then a giant explosion
    const cols = d.cols === 'OWEN' && typeof OWEN_BANDS !== 'undefined' ? OWEN_BANDS : [d.c1, d.c2, '#ffffff'];
    return { dur: 80, update(f, t) {
      fsHold(f); f.vx = 0; if (!f.ground) f.vy = Math.min(f.vy, 0.5);
      const cy = f.y - f.h / 2;
      if (t < 46) {
        if (t === 1) tone(120, 0.9, 'sine', 0.06, 700);
        if (t % 6 === 0) ring(f.x, cy, cols[(t / 6) % cols.length], 160 - t * 2);
        // the pull reaches across the whole stage and gets stronger the further away a foe is, so the target always ends up in the blast
        for (const o of fsFoes(f)) { const dx = f.x - o.x, dy = cy - (o.y - o.h / 2), dd = Math.hypot(dx, dy); if (dd > 40) { const sp = Math.min(16, Math.max(4.5, dd / 16)); o.x += dx / dd * sp; if (!o.ground) o.y += dy / dd * sp * 0.7; } }
        return;
      }
      if (t !== 46) return;
      sfx.boom(); shake = 22; cols.forEach((col, i) => ring(f.x, cy, col, 120 + i * 40)); burst(f.x, cy, cols[0], 40, 9, 6);
      parts.push({ life: 10, max: 10, col: '#ffffff', type: 'flash' });
      fsFoes(f).forEach(o => { o.shielding = false; });
      fx(f, { type: 'blast', x: f.x, y: cy, life: 8, r: 230, pierce: true, landed: true, dmg: 26, kb: 12, growth: 0.17, ang: 55 });
      fx(f, { x: f.x, y: cy, life: 30, drawFn(c, p) {
        cols.forEach((col, i) => { c.globalAlpha = p.life / 30 * 0.25; c.beginPath(); c.arc(0, 0, (230 - i * 25) * (1.25 - p.life / 40), 0, 6.283); c.fillStyle = col; c.fill(); });
        if (d.icon) { c.globalAlpha = p.life / 30; fsEmoji(c, d.icon, 90); }
      } });
    } };
  },
  trap(f, d) { // freeze every foe nearby inside something, damage them, then launch them all
    let caught = [];
    return { dur: 100, update(f, t) {
      fsHold(f); f.vx *= 0.6;
      if (t === 8) {
        tone(1400, 0.15, 'square', 0.05); noise(0.2, 0.1, 4000); parts.push({ life: 8, max: 8, col: '#ffffff', type: 'flash' });
        caught = fsFoes(f).filter(o => o.inv <= 0 && !o.dead); // reaches the foe anywhere on screen (Hard: only the one next to you)
        caught.forEach(o => {
          fsHit(o, f, { dmg: 4, kb: 0, growth: 0, ang: 90, stun: 90 });
          fx(f, { life: 85, tg: o, upd(p) { p.x = p.tg.x; p.y = p.tg.y - p.tg.h / 2; }, drawFn(c, p) { c.globalAlpha = Math.min(1, p.life / 10) * 0.9; c.rotate(Math.sin(p.t * 0.2) * 0.15); fsEmoji(c, d.icon, Math.max(60, p.tg.h * 1.3)); } });
        });
      }
      if (t > 20 && t < 80 && t % 12 === 0) caught.forEach(o => { if (o.dead) return; o.dmg = Math.min(999, o.dmg + 4); f.dealt += 4; o.shakeDmg = 10; o.stun = Math.max(o.stun, 20); o.vx = 0; burst(o.x, o.y - o.h / 2, d.c1, 8, 3, 4); sfx.hit(3); });
      if (t === 88) { sfx.boom(); shake = 16; caught.forEach(o => { if (!o.dead) { o.stun = 0; fsHit(o, f, Object.assign({}, FIN, { dmg: 12, ang: 50 })); } }); }
    } };
  }
};

// ----- every fighter's own Final Smash: [id, kind, name, description, colour 1, colour 2, emoji, tuning] -----
const FS_LIST = {};
[
  ['nono', 'rain', 'Royal Avalanche', 'The king calls down a storm of ice blocks on the whole stage', '#9be7ff', '#ffffff', '🧊', { aim: 1 }],
  ['minnie', 'summon', 'The Big Cheese', 'A giant wheel of cheese rolls across the stage and flattens everyone', '#ffd23f', '#e9b500', '🧀', { s: 190, v: 15 }],
  ['gale', 'beam', 'Game Over Laser', 'Plugs in the console and fires a giant pixel laser', '#4cc9f0', '#ff4d6d', '👾', { w: 80 }],
  ['owen', 'nova', 'Rainbow Supernova', 'Pulls everyone in, then bursts into a huge rainbow explosion', '#ff595e', '#ffca3a', '🌈', { cols: 'OWEN' }],
  ['seahorse', 'summon', 'Tidal Wave', 'A huge wave washes over the whole stage', '#4cc9f0', '#bde0fe', '🌊', { s: 230, v: 13 }],
  ['mickey', 'rain', "Sorcerer's Starfall", 'Magic stars rain down and home in on foes', '#ffd23f', '#7b5cff', '⭐', { aim: 1, n: 16, s: 30 }],
  ['sheppard', 'rush', 'Thousand Clones', 'Dashes back and forth like a hundred fluffy ninjas, then a final strike', '#b8b8c8', '#3a6fc4', '', { v: 19 }],
  ['travelpen', 'summon', 'Jumbo Jet', 'A full-size jet plane flies low over the stage', '#e3e7ec', '#86b9e0', '✈️', { s: 210, v: 20 }],
  ['cocodun', 'trap', 'Coconut Prison', 'Traps every foe inside a coconut, shakes them, then cracks them open', '#7a4a22', '#a6dc6e', '🥥'],
  ['bagheera', 'rush', 'Jungle Frenzy', 'A blur of panther pounces from one side of the stage to the other', '#1c2430', '#d6e05a', '', { v: 20 }],
  ['griella', 'quake', 'Moo-nquake', 'Stomps so hard the whole stage bounces, five times', '#9c6a3a', '#fbfbf7', '🥛'],
  ['holliedee', 'rush', 'Final Lap', 'Races around the stage like a car on the last lap', '#2a9d58', '#ffffff', '', { v: 22 }],
  ['owa', 'rain', 'Banana Monsoon', 'It rains bananas, and the last ones are huge', '#ffd23f', '#6a4a12', '🍌', { n: 16 }],
  ['waddles', 'beam', 'Espresso Geyser', 'A scalding beam of fresh coffee', '#6b3e1f', '#c47a1e', '☕', { w: 64 }],
  ['pato', 'quake', 'Mega Cannonball', 'Bellyflops onto the stage over and over, splashing everyone', '#7cc6e8', '#9fd8f5', '💦'],
  ['verano', 'nova', 'Summer Heatwave', 'Soaks up the sun, then lets out a scorching blast of heat', '#fb8500', '#ffb703', '🌞'],
  ['rosa', 'summon', 'Flamingo Flight', 'A giant flamingo swoops through the stage', '#ff8fab', '#ff6f91', '🦩', { s: 200, v: 17, face: 'l' }],
  ['platana', 'trap', 'Red Carpet', 'Paparazzi flashes freeze everyone in place for her photo shoot', '#ffd23f', '#ffffff', '📸'],
  ['mi', 'rain', 'Melon Meteor Shower', 'Watermelons fall from the sky and burst on impact', '#2f9e44', '#ef4b5c', '🍉', { s: 38 }],
  ['peanut', 'quake', 'Mega Tantrum', 'A tantrum so big the floor shakes again and again', '#7cc6f0', '#6b7783', '🥜'],
  ['ebidun', 'summon', 'Sushi Express', 'A giant piece of sushi slides across the whole stage', '#ff8c69', '#ffffff', '🍣', { s: 180, v: 15 }],
  ['sambammerham', 'rain', 'Sandwich Storm', 'Tomatoes, cheese and bread rain down on everyone', '#e63946', '#ffcc1a', '🍅', { n: 18, s: 28 }],
  ['pumpkindun', 'trap', "Jack-o'-Lantern Lockdown", 'Locks every foe inside a glowing pumpkin', '#f28a24', '#7a4a22', '🎃'],
  ['pisangdun', 'beam', 'Banana Blaster', 'A huge banana-yellow laser', '#ffe066', '#ff9f1c', '🍌', { w: 76 }],
  ['happyping', 'rain', 'Piñata Party', 'The biggest piñata ever bursts and candy falls everywhere', '#e63946', '#2a9d58', '🍬', { n: 20, s: 26 }],
  ['xping', 'summon', "Santa's Sleigh Run", "Santa's sleigh races right through the stage", '#d62839', '#f4c430', '🛷', { s: 170, v: 19 }],
  ['brocodun', 'quake', 'Broccoli Forest', 'A forest of broccoli bursts out of the floor', '#2e7d32', '#8bc34a', '🥦'],
  ['trexie', 'rush', 'Dino Rampage', 'Stomps back and forth across the stage, chomping everything', '#43a047', '#c62828', '', { v: 15 }],
  ['plattetys', 'summon', 'Plush Parade', 'A giant plush zebra gallops through', '#6a4c93', '#f2c14e', '🦓', { s: 190, v: 17, face: 'l' }],
  ['heyman', 'trap', 'Alien Abduction', 'The mothership beams up every foe for some "tests"', '#b8f25c', '#8e5cd9', '🛸'],
  ['artis', 'trap', 'Prime Time Special', 'Spotlights freeze every foe for a live show, then the big finale', '#f4b41a', '#e63946', '🎤'],
  ['cptdodo', 'rush', 'Supersonic Hero', 'Flies back and forth at supersonic speed', '#d62828', '#2a6fdb', '', { v: 23 }],
  ['simo', 'rush', 'Rat Race', "Scurries in and out between everyone's legs", '#9a9ca3', '#f06a8a', '', { v: 24 }],
  ['hope', 'beam', 'Dragon Fist', 'A golden dragon of air roars out of his fist', '#d62828', '#f4b41a', '🐉', { w: 90 }],
  ['pongo', 'rain', 'Golden Goal Barrage', 'A barrage of footballs aimed right at his foes', '#ff7f11', '#ffffff', '⚽', { aim: 1, n: 16 }],
  ['celeste', 'beam', 'Starlight Telescope', 'Focuses starlight through her telescope into a beam', '#23306b', '#f4b41a', '🌠', { w: 84 }],
  ['fonjum', 'nova', 'Encore!', 'The duo plays their loudest song ever: a blast of pure sound', '#9b5de5', '#f15bb5', '🎸'],
  ['leon', 'trap', 'Now You See Me', 'Vanishes into the background, then grabs every foe with his tongue', '#6ab04c', '#f0932b', '🦎'],
  ['slalie', 'nova', 'Big Brain Blast', 'Has the biggest idea ever, so big it explodes', '#ffd23f', '#fff3b0', '💡'],
  ['ben', 'rain', 'Pie Avalanche', 'Fresh pies fall from the sky', '#c8955c', '#ff8fab', '🥧', { n: 15, s: 36 }],
  ['koeguy', 'summon', 'Cow Stampede', 'A giant cow stampedes over the stage', '#1d2340', '#ffffff', '🐄', { s: 220, v: 16, face: 'l' }],
  ['eierwarmio', 'summon', 'Rocket Launch', 'A rocket blasts up from right under the nearest foe', '#e63946', '#ffd23f', '🚀', { s: 180, v: 18, dir: 'up' }],
  ['mac', 'rain', 'Burger Rain', 'Burgers pour down from the sky', '#e63946', '#ffd23f', '🍔', { n: 17 }],
  ['eerweer', 'quake', 'Tower Collapse', 'The whole tower comes crashing down, brick by brick', '#8a8f98', '#c8955c', '🧱']
].forEach(([id, type, name, desc, c1, c2, icon, o]) => { FS_LIST[id] = Object.assign({ type, name, desc, c1, c2, icon }, o); });
const fsOf = def => FS_LIST[def.id] || { type: 'nova', name: 'Final Burst', desc: 'Pulls everyone in, then explodes', c1: def.color, c2: def.accent };
const fsKey = f => f.brain ? 'CPU' : PAD.use[f.idx] ? 'B' : KEYS[f.idx].spc;
const fsHue = (k = 0) => `hsl(${(frame * 5 + k) % 360},95%,65%)`;

// ----- neutral special while glowing starts the Final Smash -----
function makeFinal(f) {
  const d = fsOf(f.def);
  const multi = fsMulti(), sel = f.fsSel && !f.fsSel.dead ? f.fsSel : null;
  f.fsL = { hard: !!cfg.fsHard, multi, lock: cfg.fsHard ? foesOf(f).find(o => fsInReach(f, o) && (!multi || !sel || o === sel)) || null : multi ? sel : null }; // who it can hit
  f.fsSel = null;
  if (multi && !f.fsL.lock) floatText(f.x, f.y - f.h - 40, 'NO TARGET!', '#ffffff');
  FS.banner = { name: d.name, who: f.def.name, col: f.def.color, t: 120 };
  parts.push({ life: 12, max: 12, col: '#ffffff', type: 'flash' }); EMOTE_SND.jingle(1); rumble(f, 0.6, 250);
  return Object.assign({ ctrl: false }, FS_TYPES[d.type](f, d), { kind: 'spc', final: true, t: 0, hit: new Set() });
}
{
  const base = Fighter.prototype.update;
  Fighter.prototype.update = function (inp) {
    this.fsInp = inp; // the held direction aims the Final Smash
    try { fsAimSel(this, inp); } catch (e) { }
    if (this.fsReady && inp && inp.spcP && !inp.u && !inp.d && scr === 'fight' && !this.dead && !this.act && !this.helpless && !this.grabbing && !this.grabbedBy &&
      !(this.hitstun > 0) && !(this.stun > 0) && !(this.lag > 0) && !(this.hold > 0)) {
      const dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0); if (dir) this.facing = dir;
      this.fsReady = false; this.shielding = false; this.act = makeFinal(this);
      inp = Object.assign({}, inp, { spcP: 0 });
    }
    return base.call(this, inp);
  };
}
{ // CPUs go for the Smash Ball and use their Final Smash when a foe is close
  const base = Bot.prototype.think;
  Bot.prototype.think = function (o) {
    const inp = base.call(this, o), f = this.f, b = FS.ball;
    if (f.fsReady && o && !o.dead && (cfg.fsHard ? Math.abs(o.x - f.x) < 200 && Math.abs(o.y - f.y) < 110 : Math.abs(o.x - f.x) < 420 && Math.abs(o.y - f.y) < 220) && Math.random() < (cfg.fsHard ? 0.2 : 0.06)) {
      f.fsSel = o; // with 3 or more fighters it aims at the foe it is fighting
      Object.assign(inp, { spcP: 1, u: 0, d: 0, l: o.x < f.x ? 1 : 0, r: o.x > f.x ? 1 : 0 }); // Hard: turns to face them first
    }
    else if (b && !f.fsReady && f.ground && !f.act && Math.abs(b.x - f.x) < 140 && b.y > f.y - f.h - 120 && Math.random() < 0.08)
      Object.assign(inp, { atkP: 1, u: b.y < f.y - f.h ? 1 : 0, l: b.x < f.x ? 1 : 0, r: b.x > f.x ? 1 : 0 });
    return inp;
  };
}

// ----- the Smash Ball: floats around; hit it 3 times (attacks or projectiles) to get your Final Smash -----
function fsUpdate() {
  if (FS.banner && --FS.banner.t <= 0) FS.banner = null;
  if (!game || scr !== 'fight' || game.count > 0 || game.over || !cfg.finalSmash) return;
  for (const f of game.fighters) if (f.fsReady && !f.dead && frame % 3 === 0)
    parts.push({ x: f.x + (Math.random() - 0.5) * f.w * 1.4, y: f.y - Math.random() * f.h, vx: 0, vy: -1.6, life: 18, max: 18, col: fsHue(), size: 3, type: 'dot' });
  const M = STAGE.main;
  if (FS.ball && !cfg.fsBall) FS.ball = null;
  if (!FS.ball) {
    if (!cfg.fsBall || game.fighters.some(f => f.fsReady || f.act && f.act.final) || --FS.next > 0) return;
    FS.ball = { x: STAGE.cx + (Math.random() - 0.5) * (M.x2 - M.x1) * 0.6, y: M.y - 300, vx: (Math.random() - 0.5) * 2, vy: 0, hp: 3, cd: 0, t: 0 };
    tone(1200, 0.2, 'triangle', 0.04, 400); return;
  }
  const b = FS.ball, R = 27;
  b.t++; if (b.cd > 0) b.cd--;
  b.vx += (Math.random() - 0.5) * 0.2; b.vy += (Math.random() - 0.5) * 0.2 + (M.y - 260 - b.y) * 0.0006;
  if (Math.hypot(b.vx, b.vy) > 2.2) { b.vx *= 0.95; b.vy *= 0.95; }
  b.x += b.vx; b.y += b.vy;
  if (b.x < M.x1 + 30) b.vx = Math.abs(b.vx); if (b.x > M.x2 - 30) b.vx = -Math.abs(b.vx);
  if (b.y < M.y - 460) b.vy = Math.abs(b.vy); if (b.y > M.y - 70) b.vy = -Math.abs(b.vy);
  if (b.t > 1500) { burst(b.x, b.y, '#ffffff', 12, 3, 4); FS.ball = null; FS.next = 900; return; } // it floats away
  if (b.cd > 0) return;
  const hitBy = f => {
    b.hp--; b.cd = 14; b.vx = (Math.sign(b.x - f.x) || f.facing) * 6; b.vy = -4;
    burst(b.x, b.y, '#ffd23f', 10, 4, 4); sfx.hit(6); rumble(f, 0.3, 80);
    fsGain(f, 10); // each hit adds a tenth; breaking the ball (3 hits) fills the whole meter
    if (b.hp > 0 && !f.fsReady) return;
    FS.ball = null; FS.next = 1500; fsGain(f, 100);
    ring(b.x, b.y, '#ffffff', 120); parts.push({ life: 8, max: 8, col: '#ffffff', type: 'flash' });
  };
  for (const f of game.fighters) {
    const a = f.act, bx = !f.dead && !f.fsReady && a && a.box ? a.box(a.t) : null;
    if (!bx || bx.grab) continue;
    const r = boxWorld(f, bx), nx = Math.max(r.x, Math.min(b.x, r.x + r.w)), ny = Math.max(r.y, Math.min(b.y, r.y + r.h));
    if (Math.hypot(b.x - nx, b.y - ny) < R) return hitBy(f);
  }
  for (const p of projs) {
    const f = p.owner;
    if (!f || !game.fighters.includes(f) || f.fsReady || !(p.r > 0) || !(p.dmg > 0) || p.life <= 0) continue;
    if (Math.hypot(p.x - b.x, p.y - b.y) < p.r + R) { if (!p.pierce) p.life = 0; return hitBy(f); }
  }
}
{ const base = step; step = function () { base(); try { fsUpdate(); } catch (e) { console.error(e); } }; }
{
  const base = startMatch;
  startMatch = function () { FS.ball = null; FS.banner = null; FS.cut = null; FS.next = 900 + Math.random() * 600; return base.apply(this, arguments); };
}

// ----- drawing: the ball (the MPC badge from the game's logo, in a glowing ball), the rainbow glow, and the name banner -----
function drawMpcBall(c, R) {
  const k = R / 30, P = (x, y) => [(x - 32) * k, (y - 32) * k]; // the logo is drawn on a 64 × 64 grid
  c.fillStyle = '#e63946'; c.beginPath(); c.arc(0, 0, R, 0, 6.283); c.fill();
  c.lineCap = 'round'; c.strokeStyle = '#f4b41a'; c.lineWidth = 4 * k;
  [[10, 44, 18, 38], [54, 44, 46, 38]].forEach(([a, b, x, y]) => { c.beginPath(); c.moveTo(...P(a, b)); c.lineTo(...P(x, y)); c.stroke(); });
  ell(c, ...P(32, 36), 19 * k, 20 * k, '#1d2340'); // the penguin
  ell(c, ...P(32, 38.6), 15 * k, 14.6 * k, '#fffaf1');
  [25.5, 38.5].forEach(x => { ell(c, ...P(x, 36), 4 * k, 4 * k, '#1d2340'); ell(c, ...P(x + 1.3, 34.6), 1.4 * k, 1.4 * k, '#ffffff'); });
  c.beginPath(); c.moveTo(...P(27, 42)); c.lineTo(...P(37, 42)); c.lineTo(...P(32, 48)); c.closePath();
  c.fillStyle = '#f4a300'; c.fill(); c.strokeStyle = '#1d2340'; c.lineWidth = 1.5 * k; c.lineJoin = 'round'; c.stroke();
  c.font = `${Math.round(R * 0.4)}px "Cooper Black", "Rockwell Extra Bold", Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = R * 0.11; c.strokeStyle = '#1d2340'; c.strokeText('MPC', 0, -R * 0.66); c.fillStyle = '#f4b41a'; c.fillText('MPC', 0, -R * 0.66);
  const g = c.createRadialGradient(-R * 0.4, -R * 0.45, 1, -R * 0.2, -R * 0.2, R * 1.1); // the glassy ball over the badge
  g.addColorStop(0, 'rgba(255,255,255,.6)'); g.addColorStop(0.35, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, 6.283); c.fill();
  c.strokeStyle = '#1d2340'; c.lineWidth = 2.8; c.beginPath(); c.arc(0, 0, R, 0, 6.283); c.stroke();
}
{
  const base = drawParts;
  drawParts = function () {
    base();
    const b = FS.ball; if (!b || !game) return;
    cx.save(); cx.translate(b.x, b.y + Math.sin(frame * 0.1) * 3);
    cx.globalAlpha = 0.4; ell(cx, 0, 0, 40, 40, fsHue()); cx.globalAlpha = 1; cx.rotate(Math.sin(frame * 0.05) * 0.3);
    drawMpcBall(cx, 27);
    if (b.cd > 0) { cx.globalAlpha = b.cd / 14; ell(cx, 0, 0, 29, 29, '#ffffff'); }
    cx.restore();
  };
}
{
  const base = drawFighter;
  drawFighter = function (f) {
    const on = f.fsReady && !f.dead;
    if (on) { cx.save(); cx.globalAlpha = 0.35 + 0.15 * Math.sin(frame * 0.25); ell(cx, f.x, f.y - f.h / 2, f.w * 0.9 + 6, f.h * 0.7 + 6, fsHue()); cx.restore(); }
    base(f);
  };
}
{ // losing a stock empties the Final Smash bar
  const base = Fighter.prototype.ko;
  Fighter.prototype.ko = function () { const r = base.apply(this, arguments); this.fsMeter = 0; this.fsReady = false; return r; };
}
{
  const base = drawCountdown;
  drawCountdown = function () {
    base();
    const B = FS.banner; if (!B) return;
    const y = H * 0.2;
    cx.save(); cx.globalAlpha = Math.max(0, Math.min(1, B.t / 20, (120 - B.t) / 8)); cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillStyle = 'rgba(29,35,64,.75)'; cx.fillRect(0, y - 50, W, 100);
    cx.font = 'bold 18px Bahnschrift, sans-serif'; cx.fillStyle = '#f4b41a'; cx.fillText(B.who.toUpperCase() + ' · FINAL SMASH', W / 2, y - 22);
    cx.font = '44px "Cooper Black", Georgia, serif'; cx.lineWidth = 7; cx.strokeStyle = B.col; cx.strokeText(B.name, W / 2, y + 14);
    cx.fillStyle = '#ffffff'; cx.fillText(B.name, W / 2, y + 14);
    cx.restore();
  };
}

// ----- stage select: Final Smash Normal / Hard / Off (buttons, or press 3 to go through them) -----
// Normal: aim it, and it goes after your foe. Hard: only hits a foe right next to you on the side you face, otherwise it misses.
{ const v = localStorage.getItem('mpc_fs'); cfg.finalSmash = v === '1' || v === '2'; cfg.fsHard = v === '2'; }
const fsMode = () => !cfg.finalSmash ? 0 : cfg.fsHard ? 2 : 1;
function renderFsChips() {
  const box = $('fsChips'); box.innerHTML = '';
  [['Normal', 1], ['Hard', 2], ['Off', 0]].forEach(([l, v]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (fsMode() === v ? ' sel' : ''); b.textContent = l;
    b.title = v === 2 ? 'Only hits a foe right next to you, on the side you face. If you miss, you miss.' : v === 1 ? 'Aim it; it goes after your foe' : 'No Final Smash';
    b.onclick = () => setFs(v); box.appendChild(b);
  });
}
function setFs(v) {
  v = v === true ? 1 : v === false ? 0 : v;
  cfg.finalSmash = v > 0; cfg.fsHard = v === 2;
  try { localStorage.setItem('mpc_fs', String(v)); } catch (e) { }
  renderFsChips(); tone([440, 880, 1100][v], 0.08, 'triangle', 0.04);
}
{
  const bar = document.createElement('div'); bar.className = 'musicBar sticker';
  bar.innerHTML = '<span>Final Smash:</span> <span id="fsChips" style="display:flex;gap:6px"></span> <kbd>3</kbd>';
  $('btnMusic').closest('.musicBar').after(bar); renderFsChips();
  const tip = document.querySelector('#stages .stBottom .tip'); if (tip) tip.innerHTML += ' · <kbd>3</kbd> Final Smash';
  const how = document.querySelector('#howTo .tip'); if (how) how.innerHTML += ' With <b>Final Smash</b> on (stage select), break the Smash Ball and press neutral special while you glow. On <b>Hard</b> you have to be right next to your foe and facing them, or it misses. With 3 or more fighters, point the stick at a foe to put the crosshair on them: the Final Smash only hits that one foe.';
  const base = onMenuKey;
  onMenuKey = function (code) {
    if (scr === 'stages' && !musicOpen && code === 'Digit3' && !settingsOpen()) return setFs((fsMode() + 1) % 3);
    base(code);
  };
}
// ----- stage select: Smash Balls On / Off (press 4). Off: no ball floats in, the bar only fills from damage -----
cfg.fsBall = localStorage.getItem('mpc_fsball') !== '0';
function renderBallChips() {
  const box = $('ballChips'); box.innerHTML = '';
  [['On', true], ['Off', false]].forEach(([l, v]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (cfg.fsBall === v ? ' sel' : ''); b.textContent = l;
    b.title = v ? 'A Smash Ball floats in now and then: break it to fill your bar at once' : 'No Smash Balls: the bar only fills by dealing and taking damage';
    b.onclick = () => setBall(v); box.appendChild(b);
  });
  box.closest('.musicBar').style.display = cfg.finalSmash ? '' : 'none'; // only matters with Final Smash on
}
function setBall(v) {
  cfg.fsBall = v; try { localStorage.setItem('mpc_fsball', v ? '1' : '0'); } catch (e) { }
  renderBallChips(); tone(v ? 880 : 440, 0.08, 'triangle', 0.04);
}
{
  const bar = document.createElement('div'); bar.className = 'musicBar sticker';
  bar.innerHTML = '<span>Smash Balls:</span> <span id="ballChips" style="display:flex;gap:6px"></span> <kbd>4</kbd>';
  $('fsChips').closest('.musicBar').after(bar); renderBallChips();
  const sf = setFs; setFs = function (v) { sf(v); renderBallChips(); };
  const tip = document.querySelector('#stages .stBottom .tip'); if (tip) tip.innerHTML += ' · <kbd>4</kbd> Smash Balls';
  const base = onMenuKey;
  onMenuKey = function (code) {
    if (scr === 'stages' && !musicOpen && code === 'Digit4' && cfg.finalSmash && !settingsOpen()) return setBall(!cfg.fsBall);
    base(code);
  };
}

// ----- moves lists: a Final Smash tile in the pause Moves / All moves screens, and a line in the fighter stats -----
{
  const st = document.createElement('style');
  st.textContent = '.stile.final{grid-column:1/-1;background:linear-gradient(90deg,#ffe0ef,#fff1c9,#dff3ff)}.stile.final b{color:#c2185b}.stile.final p{-webkit-line-clamp:2}';
  document.head.appendChild(st);
  const base = specialMoves;
  specialMoves = function (f) {
    const list = base(f); if (f.def.id === 'random') return list;
    const d = fsOf(f.def), p = f.idx ? 1 : 0;
    return list.concat([['final', 'Final Smash · when glowing', `<kbd>${PAD.use[p] ? 'B' : KEYS[p].spc}</kbd>`, d.name, d.desc]]);
  };
  const sb = slotStatsHTML;
  slotStatsHTML = c => { const h = sb(c); return c.id === 'random' || isLocked(c) ? h : h + `<div class="smv"><b>Final</b>${fsOf(c).name}</div>`; };
}

// ----- the Final Smash meter: fills by dealing damage, taking damage, and hitting the Smash Ball -----
function fsGain(f, n) {
  if (!cfg.finalSmash || !f || f.dead || f.fsReady || (f.act && f.act.final) || !game || !game.fighters.includes(f)) return;
  f.fsMeter = Math.min(100, (f.fsMeter || 0) + n);
  if (f.fsMeter < 100) return;
  f.fsReady = true; EMOTE_SND.sparkle(1); ring(f.x, f.y - f.h / 2, '#ffffff', 90); rumble(f, 0.5, 200);
}
{
  const base = applyHit;
  applyHit = function (t, h, atk, dirX) {
    // a Final Smash can't be countered, absorbed or tanked: the target's move (counter, shell) and armour are cancelled first
    if (atk && atk.act && atk.act.final && t !== atk) { t.act = null; t.armor = 0; t.shielding = false; }
    const blocked = t.shielding, before = t.dmg, r = base(t, h, atk, dirX), dealt = t.dmg - before;
    if (!blocked && dealt > 0 && atk !== t) { const x = cfg.fsBall === false ? 2 : 1; fsGain(atk, dealt * 0.25 * x); fsGain(t, dealt * 0.15 * x); } // half as fast again; twice as fast with Smash Balls off
    return r;
  };
}
{ // not punishable: invincible the whole time, and for a second afterwards, with no landing lag or helpless fall
  const base = Fighter.prototype.update;
  Fighter.prototype.update = function (inp) {
    const fin = this.act && this.act.final ? this.act : null;
    if (fin) { this.inv = Math.max(this.inv, 20); this.lag = 0; this.hitstun = 0; this.stun = 0; }
    const r = base.call(this, inp);
    if (fin && this.act !== fin && !this.dead) {
      this.inv = Math.max(this.inv, 60); this.lag = 0; this.helpless = false; this.usedUp = false; this.usedSide = false;
      this.jumps = this.def.airJumps; this.cool = 0; this.fsMeter = 0;
      if (!this.ground) this.vy = Math.min(this.vy, 0);
    }
    return r;
  };
}
{ // used Final Smash: the meter starts again from zero (losing a stock empties it too, see above)
  const mk = makeFinal;
  makeFinal = function (f) { f.fsMeter = 0; return mk(f); };
}
// ----- 3 or more fighters: a Final Smash only ever hits the one foe it was aimed at -----
{ // everything a Final Smash throws out remembers who it is aimed at, even after the move itself is over
  const base = fx;
  fx = function (f, o) { if (f && f.act && f.act.final && f.fsL && f.fsL.multi) o = Object.assign({ fsL: f.fsL }, o); return base(f, o); };
}
{
  const base = applyHit;
  applyHit = function (t, h, atk, dirX) {
    const L = h && h.fsL || (atk && atk.act && atk.act.final ? atk.fsL : null);
    if (L && L.multi && t !== atk && t !== L.lock) return; // anyone else is left alone
    return base(t, h, atk, dirX);
  };
}
// the crosshair: on the foe you are aiming at while you glow, and on your target while the Final Smash is going
{
  const PCOL = ['#e63946', '#2a6fdb', '#f4b41a', '#2a9d58'];
  const base = drawParts;
  drawParts = function () {
    base();
    if (!game || !cfg.finalSmash || !fsMulti()) return;
    for (const f of game.fighters) {
      if (f.dead) continue;
      const going = f.act && f.act.final, o = going ? (f.fsL && f.fsL.lock) : f.fsReady ? f.fsSel : null;
      if (!o || o.dead) continue;
      const col = PCOL[f.idx % 4] || '#ffffff', x = o.x, y = o.y - o.h / 2, r = Math.max(34, o.h * 0.6) + Math.sin(frame * 0.2) * 3;
      cx.save(); cx.strokeStyle = col; cx.lineWidth = 4; cx.globalAlpha = 0.9;
      if (!going && !f.brain) { // a dashed line from you to them while you are still aiming
        cx.setLineDash([10, 10]); cx.lineDashOffset = -frame; cx.lineWidth = 2.5; cx.globalAlpha = 0.5;
        cx.beginPath(); cx.moveTo(f.x, f.y - f.h / 2); cx.lineTo(x, y); cx.stroke(); cx.setLineDash([]); cx.lineWidth = 4; cx.globalAlpha = 0.9;
      }
      cx.translate(x, y); cx.rotate(going ? 0 : frame * 0.03);
      cx.beginPath(); cx.arc(0, 0, r, 0, 6.283); cx.stroke();
      for (let k = 0; k < 4; k++) { cx.rotate(Math.PI / 2); cx.beginPath(); cx.moveTo(r - 10, 0); cx.lineTo(r + 12, 0); cx.stroke(); }
      cx.restore();
    }
  };
}
// ----- a bigger player card at the top, with the Final Smash bar along its bottom edge -----
// The cards go on their own layer over the game at the screen's full sharpness, so they stay crisp even when the
// game draws the fight at a lower resolution to keep up; each card lands on whole pixels and is no longer tilted.
const HUD_W = 340, HUD_H = () => cfg.finalSmash ? 124 : 104;
const HUDL = { el: document.createElement('canvas'), used: false };
HUDL.el.id = 'hudLayer'; HUDL.el.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none';
cv.after(HUDL.el); HUDL.c = HUDL.el.getContext('2d');
const hudWipe = () => { if (!HUDL.used) return; HUDL.c.setTransform(1, 0, 0, 1, 0, 0); HUDL.c.clearRect(0, 0, HUDL.el.width, HUDL.el.height); HUDL.used = false; };
(function hudWatch() { if (!game || (scr !== 'fight' && scr !== 'paused')) hudWipe(); requestAnimationFrame(hudWatch); })();
drawHUD = function () {
  const r = Math.min(3, window.devicePixelRatio || 1), pw = Math.round(innerWidth * r), ph = Math.round(innerHeight * r);
  if (HUDL.el.width !== pw || HUDL.el.height !== ph) { HUDL.el.width = pw; HUDL.el.height = ph; }
  HUDL.used = true; HUDL.c.setTransform(1, 0, 0, 1, 0, 0); HUDL.c.clearRect(0, 0, pw, ph);
  if (FS.cut) return; // the Final Smash cutscene has the whole screen
  const k = pw / cv.width, hs = SC * k; // layer pixels per game unit
  game.fighters.forEach((f, i) => {
    const x = i === 0 ? 24 : W - HUD_W - 24, y = 20;
    const ch = f.act && f.act.kind === 'charge' ? f.act.charge / 60 : -1;
    const key = [hs, Math.floor(f.dmg), f.stocks, cfg.stocks, f.hitstun > 0, f.shakeDmg > 0 ? frame : 0,
      ch < 0 ? -1 : ch >= 1 ? 'max' + (frame % 8 < 4) : Math.round(ch * 40), frame >> 2, f.skin, f.def.id, f.tag, !!f.brain,
      cfg.finalSmash, Math.floor(f.fsMeter || 0), !!f.fsReady, !!(f.act && f.act.final)].join('|');
    const hc = hudCache[i];
    if (!hc.cv) hc.cv = document.createElement('canvas');
    if (hc.key !== key) {
      hc.key = key;
      const cw = Math.ceil((HUD_W + 5 + HUD_PAD * 2) * hs), chh = Math.ceil((HUD_H() + 5 + HUD_PAD * 2) * hs);
      if (hc.cv.width !== cw || hc.cv.height !== chh) { hc.cv.width = cw; hc.cv.height = chh; }
      const c = hc.cv.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cw, chh);
      c.setTransform(hs, 0, 0, hs, Math.round(HUD_PAD * hs), Math.round(HUD_PAD * hs));
      drawHUDCard(c, f, i);
    }
    HUDL.c.drawImage(hc.cv, Math.round(OX * k + (x - HUD_PAD) * hs), Math.round(OY * k + (y - HUD_PAD) * hs)); // pixel for pixel
  });
};
drawHUDCard = function (c, f, i) {
  const w = HUD_W, h = HUD_H(), pw = 104, tx = pw + 14;
  const pc = f.brain ? '#6b7280' : (i === 0 ? '#e63946' : '#2a6fdb');
  c.save();
  c.fillStyle = '#1d2340'; c.beginPath(); c.roundRect(5, 5, w, h, 20); c.fill();
  c.fillStyle = '#fffaf1'; c.beginPath(); c.roundRect(0, 0, w, h, 20); c.fill();
  c.strokeStyle = '#1d2340'; c.lineWidth = 3; c.stroke();
  // portrait on the left
  c.fillStyle = pc; c.beginPath(); c.roundRect(0, 0, pw, h, [20, 0, 0, 20]); c.fill();
  c.save(); c.beginPath(); c.roundRect(0, 0, pw, h, [20, 0, 0, 20]); c.clip();
  c.translate(pw / 2, (cfg.finalSmash ? h - 26 : h) - 6); const s = portraitScale(f.def) * 1.1; c.scale(s, s);
  c.filter = f.def.skins[f.skin].f;
  f.def.draw(c, { t: frame, atk: null, hurt: f.hitstun > 0 }); c.restore(); c.filter = 'none';
  // name
  c.fillStyle = '#1d2340'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.font = 'bold 14px Bahnschrift, "Trebuchet MS", sans-serif';
  const who = f.brain ? 'CPU' : f.tag ? f.tag.toUpperCase() : 'PLAYER ' + (i + 1);
  if (f.def.cardName) {
    c.fillText(who, tx, 24);
    c.textAlign = 'right'; c.font = 'bold 12px Bahnschrift, "Trebuchet MS", sans-serif';
    f.def.cardName.replace(/&amp;/g, '&').split('<br>').forEach((ln, k) => c.fillText(ln.toUpperCase(), w - 10, 22 + k * 14));
    c.textAlign = 'left';
  } else {
    c.fillText(who, tx, 24);
    c.font = 'bold 13px Bahnschrift, "Trebuchet MS", sans-serif'; c.fillStyle = f.def.color === '#111111' ? '#1d2340' : f.def.color;
    let nm = f.def.name.toUpperCase(); c.fillText(nm, tx, 41, w - tx - 10);
  }
  // damage and stocks
  const js = f.shakeDmg > 0 ? (Math.random() - 0.5) * 5 : 0;
  c.font = '52px "Cooper Black", "Rockwell Extra Bold", Georgia, serif';
  c.lineWidth = 6; c.strokeStyle = '#1d2340'; c.lineJoin = 'round';
  const txt = Math.floor(f.dmg) + '%';
  c.strokeText(txt, tx + js, 88 + js); c.fillStyle = dmgColor(f.dmg); c.fillText(txt, tx + js, 88 + js);
  for (let k = 0; k < cfg.stocks; k++) {
    const alive = k < f.stocks;
    ell(c, w - 20 - k * 24, 62, 9, 9, alive ? f.def.color : '#e2d7c3');
    if (alive) ell(c, w - 20 - k * 24, 62, 3.4, 3.4, f.def.accent);
  }
  if (f.act && f.act.kind === 'charge') { // smash charge meter
    const k = f.act.charge / 60;
    c.fillStyle = '#eadfcb'; c.beginPath(); c.roundRect(tx, 94, 130, 6, 3); c.fill();
    c.fillStyle = k >= 1 ? (frame % 8 < 4 ? '#e63946' : '#f4b41a') : '#f4b41a'; c.beginPath(); c.roundRect(tx, 94, Math.max(6, 130 * k), 6, 3); c.fill();
  }
  // the Final Smash bar along the bottom of the card
  if (cfg.finalSmash) {
    const bx = 10, by = h - 20, bw = w - 20, bh = 13, using = f.act && f.act.final, v = f.fsReady || using ? 1 : (f.fsMeter || 0) / 100;
    c.fillStyle = '#e9e0cd'; c.beginPath(); c.roundRect(bx, by, bw, bh, 6.5); c.fill();
    if (v > 0) {
      if (f.fsReady || using) { const g = c.createLinearGradient(bx, 0, bx + bw, 0); for (let k = 0; k <= 4; k++) g.addColorStop(k / 4, fsHue(k * 70)); c.fillStyle = g; }
      else c.fillStyle = f.def.color === '#111111' || f.def.color === '#1b1f2e' ? f.def.accent : f.def.color;
      c.beginPath(); c.roundRect(bx, by, Math.max(13, bw * v), bh, 6.5); c.fill();
    }
    c.strokeStyle = f.fsReady ? fsHue() : '#1d2340'; c.lineWidth = f.fsReady ? 2.5 : 1.6; c.beginPath(); c.roundRect(bx, by, bw, bh, 6.5); c.stroke();
    const lab = using ? 'FINAL SMASH!' : f.fsReady ? 'FINAL SMASH READY!' : `FINAL SMASH ${Math.floor(v * 100)}%`;
    c.font = 'bold 9.5px Bahnschrift, "Trebuchet MS", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 3; c.strokeStyle = '#fffaf1'; c.strokeText(lab, bx + bw / 2, by + bh / 2 + 0.5);
    c.fillStyle = '#1d2340'; c.fillText(lab, bx + bw / 2, by + bh / 2 + 0.5);
  }
  c.restore();
};
{
  const how = document.querySelector('#howTo .tip');
  if (how) how.innerHTML = how.innerHTML.replace('break the Smash Ball and press neutral special while you glow.', 'fill your Final Smash bar (at the bottom of your player card) by dealing and taking damage, or break the Smash Ball to fill it at once, then press neutral special while you glow.');
}

// ----- the cutscene: the fight freezes and every fighter gets their own cut-in before the Final Smash plays out -----
{
  const mk = makeFinal;
  makeFinal = function (f) {
    const a = mk(f);
    FS.banner = null; // the cut-in shows the name
    FS.cut = { f, d: fsOf(f.def), t: 0, dur: 96 };
    foesOf(f).forEach(o => { o.fsDmg0 = o.dmg; }); // their damage when it started decides if it KOs
    noise(0.5, 0.1, 2200); tone(220, 0.9, 'sawtooth', 0.04, 440); setTimeout(() => tone(880, 0.5, 'triangle', 0.05, 220), 450);
    return a;
  };
}
{ // nothing moves during the cut-in
  const base = step;
  step = function () {
    if (FS.cut) { if (++FS.cut.t >= FS.cut.dur) FS.cut = null; needDraw = true; return; }
    base();
  };
}
function fsCutFx(c, d, t, X, Y, Wd, Hd) { // the moving background of the cut-in band, different for each kind of Final Smash
  const r = (n => () => (n = (n * 9301 + 49297) % 233280) / 233280)(7);
  c.globalAlpha = 0.55; c.fillStyle = '#ffffff'; c.strokeStyle = '#ffffff';
  if (d.type === 'beam') for (let i = 0; i < 14; i++) { const y = Y + r() * Hd, x = ((r() * Wd + t * 40) % (Wd + 300)) - 150; c.fillRect(X + x, y, 160 + r() * 200, 2 + r() * 5); }
  else if (d.type === 'rush') { c.lineWidth = 4; for (let i = 0; i < 18; i++) { const x = ((r() * Wd - t * 55) % Wd + Wd) % Wd; c.beginPath(); c.moveTo(X + x, Y); c.lineTo(X + x - 120, Y + Hd); c.stroke(); } }
  else if (d.type === 'rain') { c.globalAlpha = 0.8; for (let i = 0; i < 16; i++) { c.save(); c.translate(X + r() * Wd, Y + ((r() * Hd + t * 9) % (Hd + 60)) - 30); c.rotate(t * 0.05 + i); fsEmoji(c, d.icon || '★', 34); c.restore(); } }
  else if (d.type === 'summon') { c.globalAlpha = 0.9; c.save(); c.translate(X + Wd * (1.2 - t / 60), Y + Hd / 2); fsEmoji(c, d.icon || '★', Hd * 0.95); c.restore(); }
  else if (d.type === 'quake') { c.lineWidth = 5; for (let i = 0; i < 6; i++) { let x = X + r() * Wd, y = Y; c.beginPath(); c.moveTo(x, y); while (y < Y + Hd) { y += 20; x += (r() - 0.5) * 40; c.lineTo(x, y); } c.stroke(); } }
  else if (d.type === 'nova') { c.lineWidth = 6; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(X + Wd * 0.3, Y + Hd / 2, ((t * 8 + i * 70) % 380), 0, 6.283); c.stroke(); } }
  else { c.lineWidth = 10; const k = Math.min(1, t / 40); for (let i = 0; i < 9; i++) { const x = X + Wd * (0.5 + (i - 4) * 0.08 * (2 - k)); c.beginPath(); c.moveTo(x, Y); c.lineTo(x, Y + Hd); c.stroke(); } } // trap: bars closing in
  c.globalAlpha = 1;
}
{
  const base = drawCountdown;
  drawCountdown = function () {
    base();
    const C = FS.cut; if (!C || !game) return;
    const { f, d, t, dur } = C, a = Math.max(0, Math.min(1, t / 8, (dur - t) / 8)), side = f.idx === 1 ? -1 : 1;
    const slide = 1 - Math.pow(1 - Math.min(1, t / 14), 3), out = t > dur - 12 ? (t - (dur - 12)) / 12 : 0;
    const shakeX = d.type === 'quake' ? Math.sin(t * 2.3) * 6 : 0;
    cx.save(); cx.globalAlpha = a;
    cx.fillStyle = 'rgba(10,12,28,.72)'; cx.fillRect(0, 0, W, H);
    // the diagonal band in the fighter's Final Smash colours, sliding in from their side
    const by = H * 0.26, bh = H * 0.48, off = (1 - slide) * W * side - out * W * side + shakeX;
    cx.save(); cx.translate(off, 0);
    cx.beginPath(); cx.moveTo(-40, by + 40); cx.lineTo(W + 40, by - 20); cx.lineTo(W + 40, by + bh - 40); cx.lineTo(-40, by + bh + 20); cx.closePath();
    const g = cx.createLinearGradient(0, by, W, by + bh); g.addColorStop(0, d.c1); g.addColorStop(1, d.c2);
    cx.fillStyle = g; cx.fill(); cx.save(); cx.clip(); fsCutFx(cx, d, t, 0, by - 20, W, bh + 40); cx.restore();
    cx.lineWidth = 6; cx.strokeStyle = '#1d2340'; cx.stroke();
    // the fighter, big, zooming in a little
    const px = side > 0 ? W * 0.27 : W * 0.73, s = 3.1 + t / dur * 0.5;
    cx.save(); cx.translate(px, by + bh * 0.95); cx.scale(s * side, s);
    fsFiltered(cx, f.def.skins[f.skin].f, f, g => f.def.draw(g, { t: frame + t, run: false, air: false, atk: 'spc', atkT: 8, actT: t, anim: null, hurt: false }));
    cx.restore();
    // the name, on the other side
    const tx = side > 0 ? W * 0.5 : W * 0.08, tw = W * 0.42;
    cx.textAlign = 'left'; cx.textBaseline = 'middle';
    cx.font = 'bold 22px Bahnschrift, "Trebuchet MS", sans-serif'; cx.fillStyle = '#f4b41a'; cx.lineWidth = 5; cx.strokeStyle = '#1d2340';
    cx.strokeText(f.def.name.toUpperCase() + ' · FINAL SMASH', tx, by + bh * 0.3); cx.fillText(f.def.name.toUpperCase() + ' · FINAL SMASH', tx, by + bh * 0.3);
    const pop = t < 20 ? 0.6 + t / 20 * 0.4 : 1;
    cx.save(); cx.translate(tx, by + bh * 0.52); cx.scale(pop, pop);
    cx.font = '60px "Cooper Black", "Rockwell Extra Bold", Georgia, serif'; cx.lineWidth = 9; cx.strokeStyle = '#1d2340';
    cx.strokeText(d.name, 0, 0, tw); cx.fillStyle = '#ffffff'; cx.fillText(d.name, 0, 0, tw);
    cx.restore();
    if (d.icon) { cx.save(); cx.translate(tx + 40, by + bh * 0.78); cx.rotate(Math.sin(t * 0.15) * 0.2); fsEmoji(cx, d.icon, 56); cx.restore(); }
    cx.restore();
    cx.restore();
  };
}

// ----- a Final Smash KOs on the spot: any of its hits on someone already at 50% or more takes their stock right away -----
{
  const base = applyHit;
  applyHit = function (t, h, atk, dirX) {
    const fsHitNow = !!(h.fsKill || (atk && atk.act && atk.act.final)) && t !== atk;
    const before = t.dmg;
    const r = base(t, h, atk, dirX);
    if (fsHitNow && !t.dead && !t.shielding && before >= 50) {
      shake = Math.max(shake, 22); parts.push({ life: 12, max: 12, col: '#ffffff', type: 'flash' }); ring(t.x, t.y - t.h / 2, '#ffffff', 180);
      burst(t.x, t.y - t.h / 2, fsHue(), 30, 9, 6);
      t.lastHitBy = atk; t.ko();
    }
    return r;
  };
}
{ // clear the remembered damage once the Final Smash is over
  const base = Fighter.prototype.update;
  Fighter.prototype.update = function (inp) {
    const fin = this.act && this.act.final;
    const r = base.call(this, inp);
    if (fin && !(this.act && this.act.final) && game) setTimeout(() => game && game.fighters.forEach(o => { if (o !== this) o.fsDmg0 = undefined; }), 2500);
    return r;
  };
}

// ----- no running away from a Final Smash: while one is going, its targets can't move, jump, dodge or shield,
// whatever they were doing stops, and nothing (respawn, air dodge) makes them untouchable -----
const fsCaught = o => !!game && !o.dead && game.fighters.some(f => f !== o && !f.dead && f.act && f.act.final && (!fsHardOn(f) || f.fsL.lock === o));
{
  const base = Fighter.prototype.update;
  Fighter.prototype.update = function (inp) {
    if (fsCaught(this)) {
      inp = {}; this.shielding = false; this.inv = 0; this.hold = 0;
      if (this.act) this.act = null;
      if (this.ground && !(this.hitstun > 0)) this.vx *= 0.5;
    }
    return base.call(this, inp);
  };
}
{ // a rainbow ring shows who is caught
  const base = drawFighter;
  drawFighter = function (f) {
    base(f);
    if (!fsCaught(f)) return;
    cx.save(); cx.globalAlpha = 0.55 + 0.2 * Math.sin(frame * 0.3); cx.strokeStyle = fsHue(180); cx.lineWidth = 4;
    cx.beginPath(); cx.ellipse(f.x, f.y - f.h / 2, f.w * 0.8 + 8, f.h * 0.65 + 8, 0, 0, 6.283); cx.stroke(); cx.restore();
  };
}

// ----- shields: 100% in total. Held, it loses 5% every 0.3 seconds; let go, it fills 5% every 0.3 seconds.
// A blocked hit takes more the harder it is: a jab takes about 10%, a side attack about 25%, a full smash about 80%. -----
const SHIELD_RATE = 5 / 18; // 5% per 18 frames (0.3 seconds at 60 frames a second)
const shieldCost = h => (h.dmg || 0) * 1.6 + (h.kb || 0) * 0.9 + (h.dmg || 0) * (h.dmg || 0) * 0.05;
{
  const base = Fighter.prototype.update;
  Fighter.prototype.update = function (inp) {
    const hp0 = this.shieldHp, stun0 = this.stun, dead0 = this.dead;
    const r = base.call(this, inp);
    if (dead0 || this.dead || this.shieldHp === 100 && hp0 === 100 && !this.shielding) return r; // respawning starts with a full shield
    const broke = this.stun > stun0 && this.shieldHp === 35 && !this.shielding; // the shield just broke inside the normal update
    if (!broke) {
      this.shieldHp = Math.max(0, Math.min(100, hp0 + (this.shielding ? -SHIELD_RATE : SHIELD_RATE)));
      if (this.shielding && this.shieldHp <= 0) this.breakShield();
    }
    return r;
  };
}
{
  const base = applyHit;
  applyHit = function (t, h, atk, dirX) {
    if (!t.shielding) return base(t, h, atk, dirX);
    const hp0 = t.shieldHp;
    t.shieldHp = 1e6; // the normal block code can't break it; the cost is worked out here instead
    const r = base(t, h, atk, dirX);
    const blocked = t.shielding; // still shielding = the hit was blocked (a Final Smash goes straight through)
    t.shieldHp = blocked ? hp0 - shieldCost(h) : hp0;
    if (blocked && t.shieldHp <= 0) t.breakShield();
    return r;
  };
}

// ----- Final Smash projectiles fly straight through platforms and the stage, and remember who they may hit (Hard) -----
{
  const base = fx;
  fx = function (f, o) {
    const p = base(f, o);
    if (p && f && f.act && f.act.final) { p.fsProj = true; if (fsHardOn(f)) { p.fsHard = true; p.fsLock = f.fsL.lock; } }
    return p;
  };
}
{ // the normal rules remove a projectile once it touches the stage; Final Smash ones skip that check
  const base = updateProjs;
  updateProjs = function () {
    const fl = projs.filter(p => p.fsProj && p.type === 'fx');
    fl.forEach(p => { p.type = 'blast'; });
    try { base(); } finally { fl.forEach(p => { p.type = 'fx'; }); }
  };
}
// ----- Hard Final Smash: if you kiss, you miss. Only the foe who was right next to you, on the side you faced, can be hit -----
{
  const base = applyHit;
  applyHit = function (t, h, atk, dirX) {
    const live = atk && atk.act && atk.act.final && fsHardOn(atk);
    if ((h && h.fsHard || live) && t !== atk && t !== (h && h.fsHard ? h.fsLock : atk.fsL.lock)) return; // not the one it was aimed at
    if (h && h.fsProj && h.vx) dirX = Math.sign(h.vx); // a passing giant pushes you along with it
    return base(t, h, atk, dirX);
  };
}
{ // a big MISS! when a Hard Final Smash starts with nobody in reach
  const base = makeFinal;
  makeFinal = function (f) {
    const a = base(f);
    if (fsHardOn(f) && !f.fsL.lock) {
      parts.push({ type: 'text', txt: 'MISS!', x: f.x, y: f.y - f.h - 40, vx: 0, vy: -0.6, life: 70, max: 70, col: '#9aa3b2' });
      tone(300, 0.35, 'sawtooth', 0.04, 120);
    }
    return a;
  };
}

// ----- every fighter gets a Final Smash that plays differently: new kinds added to the seven above -----
const fsOn = f => { const o = fsTarget(f); return o ? { x: o.x, y: o.y - o.h / 2, o } : { x: STAGE.cx, y: STAGE.main.y - 200, o: null }; };
const fsFloorHit = (p, M, off) => p.vy > 0 && p.x > M.x1 && p.x < M.x2 && p.y + (off || 0) >= M.y && p.y < M.y + 60 || p.y > M.y + 450;
Object.assign(FS_TYPES, {
  crush(f, d) { // one giant block falls on the target and shatters into shards that skid along the floor
    const s = d.s || 150;
    return { dur: 110, ctrl: true, update(f, t) {
      fsHold(f);
      if (t === 1) tone(500, 0.5, 'triangle', 0.05, -300);
      if (t !== 12) return;
      const M = STAGE.main, o = fsTarget(f);
      fx(f, { x: o ? o.x : STAGE.cx, y: M.y - 760, vy: 2, g: 0.5, life: 160, r: s * 0.45, pierce: true, fsKill: true, dmg: 20, kb: 11, growth: 0.17, ang: -80,
        upd(p) {
          if (o && !o.dead && p.vy < 14) p.x += (o.x - p.x) * 0.06;
          if (!fsFloorHit(p, M, s * 0.35)) return;
          p.life = 0; sfx.boom(); shake = Math.max(shake, 16); burst(p.x, M.y, d.c1, 20, 6, 5);
          for (let k = 0; k < 8; k++) fx(f, { x: p.x, y: M.y - 14, vx: (k % 2 ? 1 : -1) * (5 + k), vy: -3 - k % 3, g: 0.3, life: 70, r: 16, pierce: true, dmg: 6, kb: 8, growth: 0.12, ang: 40,
            upd(q) { if (q.y > M.y - 14 && q.x > M.x1 && q.x < M.x2) { q.y = M.y - 14; q.vy = 0; } }, drawFn(c, q) { c.rotate(q.t * 0.3); fsEmoji(c, d.icon, 30); } });
        },
        drawFn(c) { fsEmoji(c, d.icon, s); } });
    } };
  },
  orbit(f, d) { // a ring of stars circles the target, closing in, then a burst right on them
    const n = d.n || 8;
    return { dur: 100, ctrl: true, update(f, t) {
      fsHold(f);
      if (t === 1) tone(900, 0.6, 'sine', 0.05, 600);
      if (t === 10) for (let k = 0; k < n; k++) fx(f, { k, life: 64, r: 0, pierce: true,
        upd(p) {
          const c0 = fsOn(f), R = Math.max(0, 210 * (1 - p.t / 55)), a = p.k / n * 6.283 + p.t * 0.12;
          p.x = c0.x + Math.cos(a) * R; p.y = c0.y + Math.sin(a) * R * 0.8;
          if (R < 50 && !p.armed) Object.assign(p, { armed: true, r: 26, dmg: 3, kb: 2, ang: 80 });
        },
        drawFn(c, p) { c.rotate(p.t * 0.2); fsEmoji(c, d.icon, 30); } });
      if (t === 72) {
        const c0 = fsOn(f); sfx.boom(); shake = 16; ring(c0.x, c0.y, d.c2, 160); burst(c0.x, c0.y, d.c1, 30, 8, 5);
        fx(f, { type: 'blast', x: c0.x, y: c0.y, life: 6, r: 110, pierce: true, landed: true, fsKill: true, dmg: 12, kb: 11.5, growth: 0.17, ang: 85 });
      }
    } };
  },
  split(f, d) { // fruit falls on the target and bursts into a spray of seeds when it hits the floor
    return { dur: 110, ctrl: true, update(f, t) {
      fsHold(f);
      if (t < 10 || t > 70 || t % 12) return;
      const M = STAGE.main, o = fsTarget(f), last = t === 70;
      tone(400, 0.2, 'triangle', 0.04, -200);
      fx(f, { x: o ? o.x + (Math.random() - 0.5) * 120 : STAGE.cx, y: M.y - 650, vy: 9, g: 0.3, life: 160, r: last ? 34 : 24, pierce: true, fsKill: last, dmg: last ? 10 : 5, kb: last ? 10 : 5, growth: last ? 0.16 : 0.05, ang: 75, spin: Math.random() * 6,
        upd(p) {
          if (!fsFloorHit(p, M, 10)) return;
          p.life = 0; sfx.poof(); burst(p.x, M.y, d.c2, 12, 4, 4);
          for (let k = 0; k < 6; k++) { const a = -Math.PI * (0.1 + k * 0.16); fx(f, { x: p.x, y: M.y - 12, vx: Math.cos(a) * 9, vy: Math.sin(a) * 9, g: 0.25, life: 50, r: 9, dmg: 3, kb: 4, growth: 0.04, ang: 60, drawFn(c, q) { c.rotate(Math.atan2(q.vy, q.vx)); ell(c, 0, 0, 5, 3, '#1b1b1b'); } }); }
        },
        drawFn(c, p) { c.rotate(p.t * 0.1 + p.spin); fsEmoji(c, d.icon, last ? 70 : 46); } });
    } };
  },
  stack(f, d) { // a sandwich is built on the target's head, layer by layer, and the top slice slams it shut
    const items = d.items || ['🍞', '🥬', '🍅', '🧀', '🍞'], held = [];
    return { dur: 124, ctrl: true, update(f, t) {
      fsHold(f);
      const k = (t - 10) / 16; if (t < 10 || k !== Math.floor(k) || k >= items.length) return;
      const M = STAGE.main, o = fsTarget(f), last = k === items.length - 1, ic = items[k];
      tone(600 + k * 80, 0.12, 'triangle', 0.04);
      fx(f, { x: o ? o.x : STAGE.cx, y: M.y - 600, vy: 14, life: 90, r: 30, pierce: true, fsKill: last, dmg: last ? 12 : 4, kb: last ? 11.5 : 0, growth: last ? 0.17 : 0, ang: 80, stun: last ? 0 : 30, stunText: 'Sandwiched!',
        upd(p) {
          const tg = fsTarget(f); if (tg && !tg.dead) p.x += (tg.x - p.x) * 0.3;
          if (p.hitSet.size) {
            p.life = 0; burst(p.x, p.y, d.c1, 8, 3, 4);
            if (last) held.forEach(q => { q.life = 0; });
            else if (tg) held.push(fx(f, { life: 110, n: held.length, upd(q) { if (tg.dead) q.life = 0; else { q.x = tg.x; q.y = tg.y - tg.h - 10 - q.n * 14; } }, drawFn(c) { fsEmoji(c, ic, 34); } }));
          } else if (p.y > M.y) p.life = 0;
        },
        drawFn(c) { fsEmoji(c, ic, 52); } });
    } };
  },
  pinata(f, d) { // a giant piñata over the target takes three whacks, then bursts and candy pours down
    return { dur: 120, ctrl: true, update(f, t) {
      fsHold(f);
      const M = STAGE.main, o = fsTarget(f);
      if (t === 4) this.pin = fx(f, { life: 64, x: o ? o.x : STAGE.cx, y: M.y - 400, upd(p) { const tg = fsTarget(f); if (tg) p.x += (tg.x - p.x) * 0.1; },
        drawFn(c, p) { line(c, 0, -500, 0, -40, '#6b4a2a', 3); c.rotate(Math.sin(p.t * 0.25) * (0.2 + (p.hits || 0) * 0.15)); fsEmoji(c, '🪅', 90); } });
      const P = this.pin; if (!P) return;
      if (t === 24 || t === 40 || t === 56) { P.hits = (P.hits || 0) + 1; sfx.hit(6); burst(P.x, P.y, d.c1, 10, 4, 4); floatText(P.x, P.y - 60, 'WHACK!', d.c2); }
      if (t !== 66) return;
      sfx.boom(); shake = 14; ring(P.x, P.y, d.c1, 140); parts.push({ life: 8, max: 8, col: '#ffffff', type: 'flash' });
      for (let k = 0; k < 16; k++) { const big = k === 15; fx(f, { x: P.x + (Math.random() - 0.5) * 40, y: P.y, vx: (Math.random() - 0.5) * 6, vy: -4 - Math.random() * 5, g: 0.3, life: 120, r: big ? 30 : 16, pierce: true, fsKill: big, dmg: big ? 12 : 3, kb: big ? 11.5 : 4, growth: big ? 0.17 : 0.03, ang: 70, spin: k,
        upd(p) { const tg = fsTarget(f); if (tg && big) p.vx = (tg.x - p.x) * 0.05; if (fsFloorHit(p, M)) p.life = 0; },
        drawFn(c, p) { c.rotate(p.t * 0.2 + p.spin); fsEmoji(c, big ? d.icon : ['🍬', '🍭', '🍫'][p.spin % 3], big ? 60 : 30); } }); }
    } };
  },
  volley(f, d) { // kicks a barrage of curving balls straight at the target; the last one is a rocket shot
    return { dur: 100, update(f, t) {
      fsHold(f); f.vx = 0; if (!f.ground) f.vy = Math.min(f.vy, 0.5);
      if (t < 14 || t > 74 || (t - 14) % 12) return;
      const last = t === 74, a = fsAim(f), sp = last ? 20 : 16;
      f.facing = Math.cos(a) < 0 ? -1 : 1; sfx.throw(); noise(0.1, 0.08, 2000);
      fx(f, { x: f.x + Math.cos(a) * 30, y: f.y - f.h * 0.55, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 90, r: last ? 34 : 20, pierce: last, fsKill: last, dmg: last ? 14 : 5, kb: last ? 11.5 : 5, growth: last ? 0.17 : 0.05, ang: 35,
        upd(p) {
          const o = fsTarget(f);
          if (o && !last) { const want = Math.atan2(o.y - o.h / 2 - p.y, o.x - p.x), cur = Math.atan2(p.vy, p.vx), na = cur + Math.max(-0.08, Math.min(0.08, Math.atan2(Math.sin(want - cur), Math.cos(want - cur)))); p.vx = Math.cos(na) * sp; p.vy = Math.sin(na) * sp; }
          if (p.t % 2 === 0) parts.push({ x: p.x, y: p.y, vx: 0, vy: 0, life: 10, max: 10, col: d.c1, size: 4, type: 'dot' });
        },
        drawFn(c, p) { c.rotate(p.t * 0.4); fsEmoji(c, d.icon, last ? 66 : 36); } });
    } };
  },
  lob(f, d) { // throws pies in high arcs that land right on the target's face; the last one is enormous
    return { dur: 104, ctrl: true, update(f, t) {
      fsHold(f);
      if (t < 10 || t > 70 || (t - 10) % 15) return;
      const c0 = fsOn(f), last = t === 70, T = 34, g = 0.5, x0 = f.x, y0 = f.y - f.h;
      sfx.throw();
      fx(f, { x: x0, y: y0, vx: (c0.x - x0) / T, vy: (c0.y - y0) / T - g * (T + 1) / 2, g, life: 90, r: last ? 34 : 22, pierce: true, fsKill: last, dmg: last ? 13 : 4, kb: last ? 11.5 : 1, growth: last ? 0.17 : 0, ang: 60, stun: last ? 0 : 22, stunText: 'Pie-faced!',
        upd(p) { if (p.hitSet.size) { p.life = 0; burst(p.x, p.y, '#fff3e0', 14, 4, 5); sfx.poof(); } },
        drawFn(c, p) { c.rotate(p.t * 0.15); fsEmoji(c, d.icon, last ? 70 : 40); } });
    } };
  }
});
Object.assign(FS_TYPES, {
  bounce(f, d) { // a giant plush gallops in with big leaps, landing on the target again and again
    const s = d.s || 170;
    return { dur: 140, update(f, t) {
      fsHold(f); f.vx *= 0.7;
      if (t === 1) tone(250, 0.4, 'sine', 0.06, 500);
      if (t !== 14) return;
      const M = STAGE.main, o = fsTarget(f), sd = o ? (Math.sign(o.x - f.x) || f.facing) : f.facing;
      fx(f, { x: sd > 0 ? M.x1 - 200 : M.x2 + 200, y: M.y - 300, g: 0.7, life: 200, r: s * 0.4, pierce: true, hops: 0, dmg: 8, kb: 7, growth: 0.08, ang: 80, sd,
        upd(p) {
          if (!(p.vy > 0 && p.y + s * 0.35 >= M.y && p.x > M.x1 - 260 && p.x < M.x2 + 260)) return;
          p.y = M.y - s * 0.35; p.hops++; p.hitSet.clear(); sfx.boing(); shake = Math.max(shake, 8); dust(p.x, M.y, 8, s * 0.6);
          const tg = fsTarget(f), tx = tg && !tg.dead ? tg.x : p.x + p.sd * 300, T = 36;
          if (p.hops >= 4) Object.assign(p, { fsKill: true, dmg: 16, kb: 11.5, growth: 0.17, ang: 70 });
          if (p.hops > 4) { p.vx = p.sd * 14; p.vy = -14; } else { p.vx = (tx - p.x) / T; p.vy = -0.7 * T / 2; }
        },
        drawFn(c, p) { if ((d.face === 'l' ? -1 : 1) !== (Math.sign(p.vx) || p.sd)) c.scale(-1, 1); c.rotate(p.vy * 0.02); fsEmoji(c, d.icon, s); } });
    } };
  },
  wave(f, d) { // a towering wave rises at one end and rolls across the stage, carrying foes along, then crashes
    const Hh = 320;
    return { dur: 170, update(f, t) {
      fsHold(f); f.vx *= 0.7;
      if (t === 1) noise(1.2, 0.12, 900);
      if (t !== 16) return;
      const M = STAGE.main, o = fsTarget(f), sd = o ? (Math.sign(o.x - f.x) || f.facing) : f.facing;
      fx(f, { x: sd > 0 ? M.x1 - 120 : M.x2 + 120, y: M.y - Hh / 2, vx: sd * 7, life: 170, sd,
        upd(p) {
          const h = Math.min(1, p.t / 25);
          for (const q of fsFoes(f)) { const dx = (q.x - p.x) * p.sd; if (dx > -90 && dx < 60 && q.y > M.y - Hh * h - 20) { q.x = p.x + p.sd * 40; if (p.t % 10 === 0) fsHit(q, f, { dmg: 2, kb: 1, growth: 0, ang: 80 }, p.sd); } }
          if (p.t % 2 === 0) parts.push({ x: p.x + (Math.random() - 0.5) * 60, y: M.y - Hh * h * Math.random(), vx: p.sd * 3, vy: -2, life: 20, max: 20, col: p.t % 4 ? d.c1 : d.c2, size: 6, type: 'dot' });
          if (p.crash || !((p.sd > 0 ? p.x > M.x2 - 40 : p.x < M.x1 + 40) || p.t > 150)) return;
          p.crash = true; p.life = 1; sfx.boom(); shake = 16; burst(p.x, M.y - 100, d.c1, 30, 8, 5);
          fx(f, { type: 'blast', x: p.x + p.sd * 40, y: M.y - 80, life: 6, r: 150, pierce: true, landed: true, fsKill: true, dmg: 14, kb: 11.5, growth: 0.17, ang: 50 });
        },
        drawFn(c, p) {
          const h = Math.min(1, p.t / 25); c.scale(p.sd, 1); c.globalAlpha = 0.85; c.fillStyle = d.c1;
          c.beginPath(); c.moveTo(-260, Hh / 2); c.quadraticCurveTo(-40, Hh / 2 - Hh * h, 40, Hh / 2 - Hh * h * 0.9); c.quadraticCurveTo(70, Hh / 2 - Hh * h * 0.6, 50, Hh / 2); c.closePath(); c.fill();
          c.globalAlpha = 1; c.translate(30, Hh / 2 - Hh * h * 0.85); fsEmoji(c, d.icon, 70);
        } });
    } };
  },
  bomber(f, d) { // a jumbo jet flies over high and drops a trail of suitcases right onto the target
    return { dur: 150, update(f, t) {
      fsHold(f); f.vx *= 0.7;
      if (t === 1) tone(160, 1.2, 'sawtooth', 0.04, 120);
      if (t !== 12) return;
      const M = STAGE.main, o = fsTarget(f), sd = o ? (Math.sign(o.x - f.x) || f.facing) : f.facing;
      fx(f, { x: sd > 0 ? M.x1 - 350 : M.x2 + 350, y: M.y - 470, vx: sd * 11, life: 170, sd, drops: 0,
        upd(p) {
          if (p.t % 3 === 0) parts.push({ x: p.x - p.sd * 90, y: p.y + 10, vx: -p.sd, vy: 0, life: 30, max: 30, col: '#ffffff', size: 8, type: 'dust' });
          const tg = fsTarget(f), lead = tg ? (tg.x - p.x) * p.sd : -1;
          if (p.drops >= 6 || lead > 260 || lead < -140 || p.t % 6) return;
          const big = ++p.drops === 6; tone(500, 0.1, 'square', 0.03, -200);
          fx(f, { x: p.x, y: p.y + 30, vx: p.sd * 4, vy: 2, g: 0.45, life: 90, r: big ? 32 : 20, pierce: true, fsKill: big, dmg: big ? 14 : 5, kb: big ? 11.5 : 5, growth: big ? 0.17 : 0.05, ang: 65,
            upd(q) { if (fsFloorHit(q, M, 10)) { q.life = 0; burst(q.x, M.y, d.c2, 8, 3, 3); sfx.poof(); } },
            drawFn(c, q) { c.rotate(q.t * 0.12); fsEmoji(c, big ? '💼' : '🧳', big ? 60 : 38); } });
        },
        drawFn(c, p) { if (p.sd < 0) c.scale(-1, 1); c.rotate(Math.PI / 4); fsEmoji(c, d.icon, 200); } });
    } };
  },
  swoop(f, d) { // a giant bird dives out of the sky, snatches the target, and carries them up and away
    const s = d.s || 190;
    return { dur: 150, update(f, t) {
      fsHold(f); f.vx *= 0.7;
      if (t === 1) tone(700, 0.5, 'triangle', 0.05, -300);
      if (t !== 14) return;
      fx(f, { x: STAGE.cx - f.facing * 700, y: STAGE.main.y - 700, life: 160, sd: f.facing,
        upd(p) {
          const tg = p.carry || fsTarget(f);
          if (!tg || tg.dead) { p.x += p.sd * 10; p.y -= 6; return; }
          if (!p.carry) {
            const dx = tg.x - p.x, dy = tg.y - tg.h / 2 - p.y, dd = Math.hypot(dx, dy) || 1, v = Math.min(dd, 18);
            p.sd = Math.sign(dx) || p.sd; p.x += dx / dd * v; p.y += dy / dd * v;
            if (dd < 40) { p.carry = tg; p.ct = 0; sfx.grab(); fsHit(tg, f, { dmg: 8, kb: 0, growth: 0, ang: 90 }); }
            return;
          }
          p.ct++; p.x += p.sd * 7; p.y -= 7; tg.x = p.x; tg.y = p.y + 60; tg.vx = tg.vy = 0; tg.ground = null;
          if (p.ct % 12 === 0) { tg.dmg = Math.min(999, tg.dmg + 3); f.dealt += 3; tg.shakeDmg = 8; sfx.hit(2); }
          if (p.ct === 50) { p.life = 0; sfx.boom(); fsHit(tg, f, Object.assign({}, FIN, { dmg: 10, ang: 80, fsKill: true }), p.sd); }
        },
        drawFn(c, p) { if ((d.face === 'l' ? -1 : 1) !== p.sd) c.scale(-1, 1); fsEmoji(c, d.icon, s); } });
    } };
  },
  chopsticks(f, d) { // giant chopsticks pick the target up and dunk them on the floor three times, then flick them away
    return { dur: 150, update(f, t) {
      fsHold(f); f.vx *= 0.7;
      if (t !== 10) return;
      tone(900, 0.15, 'triangle', 0.04, -400);
      fx(f, { life: 140, x: fsOn(f).x, y: STAGE.main.y - 600,
        upd(p) {
          const tg = fsTarget(f), M = STAGE.main; if (!tg || tg.dead) { p.y -= 12; return; }
          if (!p.got) { p.x += (tg.x - p.x) * 0.3; const dy = tg.y - tg.h / 2 - p.y; p.y += Math.min(24, dy); if (Math.abs(dy) < 6) { p.got = true; p.gt = 0; sfx.grab(); } return; }
          const cyc = ++p.gt % 30, n = Math.floor(p.gt / 30), lift = n >= 3 ? 1 : cyc < 18 ? cyc / 18 : 1 - (cyc - 18) / 11;
          p.y = M.y - tg.h / 2 - 220 * lift; tg.x = p.x; tg.y = p.y + tg.h / 2; tg.vx = tg.vy = 0; tg.ground = null; tg.hitstun = Math.max(tg.hitstun, 2);
          if (n < 3 && cyc === 29) { sfx.boom(); shake = 10; burst(p.x, M.y, d.c1, 12, 5, 4); tg.dmg = Math.min(999, tg.dmg + 5); f.dealt += 5; tg.shakeDmg = 10; }
          if (p.gt === 100) { p.life = 0; fsHit(tg, f, Object.assign({}, FIN, { dmg: 10, ang: 40, fsKill: true }), Math.sign(tg.x - f.x) || f.facing); }
        },
        drawFn(c, p) { c.rotate(0.12); c.fillStyle = '#c8955c'; c.fillRect(-28, -430, 9, 410); c.fillRect(19, -430, 9, 410); fsEmoji(c, d.icon, 40); } });
    } };
  },
  loop(f, d) { // the sleigh loops around and around the target, ringing its bells, then rams straight through them
    return { dur: 140, update(f, t) {
      fsHold(f); f.vx *= 0.7;
      if (t !== 12) return;
      tone(1300, 0.1, 'triangle', 0.04);
      fx(f, { life: 120, r: 55, pierce: true, dmg: 3, kb: 1, growth: 0, ang: 90, dir: 1,
        upd(p) {
          const c0 = fsOn(f);
          if (p.t < 80) {
            const a = p.t * 0.16 - 1.57, px = p.x; p.x = c0.x + Math.cos(a) * 70; p.y = c0.y + Math.sin(a) * 50; p.dir = Math.sign(p.x - px) || p.dir;
            if (p.t % 13 === 0) { p.hitSet.clear(); tone(1500, 0.06, 'triangle', 0.03); }
          } else if (p.t === 80) {
            p.hitSet.clear(); Object.assign(p, { fsKill: true, dmg: 14, kb: 11.5, growth: 0.17, ang: 50 });
            const dx = c0.x - p.x, dy = c0.y - p.y, dd = Math.hypot(dx, dy) || 1; p.vx = dx / dd * 22; p.vy = dy / dd * 22; p.dir = Math.sign(p.vx) || 1; sfx.boom();
          }
          if (p.t % 2 === 0) parts.push({ x: p.x, y: p.y + 20, vx: 0, vy: 0.5, life: 22, max: 22, col: p.t % 4 ? d.c2 : '#ffffff', size: 3, type: 'dot' });
        },
        drawFn(c, p) { if (p.dir < 0) c.scale(-1, 1); fsEmoji(c, d.icon, 110); } });
    } };
  },
  stampede(f, d) { // a herd thunders across from both sides in turn, and a giant one brings up the rear
    return { dur: 140, update(f, t) {
      fsHold(f); f.vx *= 0.7;
      if (t % 10 === 0 && t <= 40) noise(0.3, 0.1, 400);
      if (t < 12 || t > 82 || (t - 12) % 10) return;
      const M = STAGE.main, k = (t - 12) / 10, last = k === 7, sd = k % 2 ? -1 : 1, o = fsTarget(f), gy = o && !o.dead ? o.y : M.y, s = last ? 170 : 70;
      shake = Math.max(shake, 5);
      fx(f, { x: sd > 0 ? M.x1 - 200 : M.x2 + 200, y: gy - s * 0.4, vx: sd * (last ? 15 : 17), life: 160, r: s * 0.42, pierce: true, fsKill: last, dmg: last ? 16 : 4, kb: last ? 11.5 : 4, growth: last ? 0.17 : 0.03, ang: last ? 45 : 75, sd,
        upd(p) { if (p.t % 3 === 0) parts.push({ x: p.x - p.sd * s * 0.4, y: gy, vx: -p.sd, vy: -1, life: 20, max: 20, col: '#d8d2c4', size: 7, type: 'dust' }); },
        drawFn(c, p) { if ((d.face === 'l' ? -1 : 1) !== p.sd) c.scale(-1, 1); c.translate(0, -Math.abs(Math.sin(p.t * 0.5)) * 6); fsEmoji(c, d.icon, s); } });
    } };
  },
  flip(f, d) { // a giant spatula flips the target up into the air three times, then a huge bun slams them down
    return { dur: 130, update(f, t) {
      fsHold(f); f.vx *= 0.7;
      const tg = fsTarget(f); if (!tg) return;
      if (t === 14 || t === 36 || t === 58) {
        sfx.boing(); burst(tg.x, tg.y, d.c1, 10, 4, 4); floatText(tg.x, tg.y - tg.h - 30, 'FLIP!', d.c2);
        fx(f, { x: tg.x, y: tg.y + 6, life: 16, drawFn(c, p) { c.rotate(-0.5 + p.t * 0.06); c.fillStyle = '#9aa3b2'; c.fillRect(-50, -6, 100, 10); c.fillStyle = '#6b4a2a'; c.fillRect(50, -4, 70, 7); } });
        fsHit(tg, f, { dmg: 5, kb: 9, growth: 0, ang: 90 }, 1);
      }
      if (t === 80) fx(f, { x: tg.x, y: tg.y - 500, vy: 18, life: 60, r: 50, pierce: true, fsKill: true, dmg: 14, kb: 11, growth: 0.17, ang: -80,
        upd(p) { const o = fsTarget(f); if (o) p.x += (o.x - p.x) * 0.3; if (fsFloorHit(p, STAGE.main, 30)) { p.life = 0; sfx.boom(); shake = 14; burst(p.x, STAGE.main.y, d.c1, 20, 6, 5); } },
        drawFn(c) { fsEmoji(c, d.icon, 110); } });
    } };
  }
});
Object.assign(FS_TYPES, {
  geyser(f, d) { // geysers burst out of the floor right under the target, one after another; the last one is huge
    return { dur: 110, ctrl: true, update(f, t) {
      fsHold(f);
      const k = [16, 34, 52, 72].indexOf(t); if (k < 0) return;
      const M = STAGE.main, o = fsTarget(f), last = k === 3, x = o ? o.x : STAGE.cx, w = last ? 120 : 70;
      const fl = floorUnder(x, (o ? o.y : M.y) - 4), gy = fl ? fl.y : o ? o.y : M.y;
      burst(x, gy, d.c2, 8, 3, 3); sfx.boom(); shake = Math.max(shake, last ? 14 : 7);
      fx(f, { x, y: gy - 200, life: 22, drawFn(c, p) {
        const h = Math.min(1, p.t / 5) * 420; c.globalAlpha = Math.min(1, p.life / 8) * 0.9;
        c.fillStyle = d.c1; c.fillRect(-w / 2, 200 - h, w, h); c.fillStyle = d.c2; c.fillRect(-w / 4, 200 - h, w / 2, h);
        c.globalAlpha = 1; c.translate(0, 200 - h); fsEmoji(c, d.icon, last ? 70 : 44);
      } });
      for (const q of fsFoes(f)) if (Math.abs(q.x - x) < w / 2 + q.w / 2 && q.y > gy - 440 && q.y <= gy + 10) fsHit(q, f, last ? Object.assign({}, FIN, { ang: 88 }) : { dmg: 6, kb: 6, growth: 0.02, ang: 90 });
    } };
  },
  spread(f, d) { // three beams fan out wide, then sweep together into one giant beam on the target
    const x0 = f.x, y0 = f.y, by = () => f.y - f.h * 0.55, W2 = d.w || 40;
    let ang = fsAim(f);
    const inB = (o, a, w) => { const dx = o.x - f.x, dy = o.y - o.h / 2 - by(), along = dx * Math.cos(a) + dy * Math.sin(a); return along > 0 && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < w / 2 + o.h / 2; };
    const sprAt = t => Math.max(0, 0.7 * (1 - (t - 16) / 50)), dirX = () => Math.sign(Math.cos(ang)) || f.facing;
    return { dur: 100, update(f, t) {
      fsHold(f); f.vx = 0; if (!f.ground) { f.x = x0; f.y = y0; f.vy = 0; }
      const want = fsAim(f); ang += Math.atan2(Math.sin(want - ang), Math.cos(want - ang)) * 0.15; f.facing = dirX();
      if (t === 1) tone(300, 0.6, 'sawtooth', 0.05, 500);
      if (t === 16) { sfx.boom(); fx(f, { life: 74, upd(p) { p.x = f.x; p.y = by(); }, drawFn(c, p) {
        const fin = p.t >= 56, s = sprAt(p.t + 16), w = fin ? W2 * 2.6 : W2;
        (fin ? [0] : [-s, 0, s]).forEach(o => { c.save(); c.rotate(ang + o); c.globalAlpha = 0.85; c.fillStyle = d.c1; c.fillRect(0, -w / 2, 2600, w); c.fillStyle = '#ffffff'; c.fillRect(0, -w / 5, 2600, w * 0.4); if (d.icon) { c.globalAlpha = 1; c.translate(100 + (p.t * 16) % 600, 0); fsEmoji(c, d.icon, w * 0.9); } c.restore(); });
      } }); }
      if (t < 16) return;
      const s = sprAt(t);
      if (t < 72 && t % 6 === 0) for (const o of fsFoes(f)) if ([-s, 0, s].some(a => inB(o, ang + a, W2))) { fsHit(o, f, { dmg: 2, kb: 2, growth: 0, ang: 10 }, dirX()); o.vx = Math.cos(ang) * 1.2; }
      if (t === 72) { sfx.boom(); shake = 16; }
      if (t === 86) for (const o of fsFoes(f)) if (inB(o, ang, W2 * 2.6)) fsHit(o, f, Object.assign({}, FIN, { ang: 30 }), dirX());
    } };
  },
  dragon(f, d) { // a dragon flies out of his fist, snakes after the target, coils around them and roars
    return { dur: 130, update(f, t) {
      fsHold(f); f.vx = 0; if (!f.ground) f.vy = Math.min(f.vy, 0.5);
      if (t === 1) tone(150, 0.8, 'sawtooth', 0.05, 300);
      if (t !== 14) return;
      const a0 = fsAim(f);
      fx(f, { x: f.x + Math.cos(a0) * 30, y: f.y - f.h * 0.55, vx: Math.cos(a0) * 14, vy: Math.sin(a0) * 14, life: 110, r: 40, pierce: true, dmg: 4, kb: 2, growth: 0, ang: 60, trail: [],
        upd(p) {
          p.trail.unshift([p.x, p.y]); if (p.trail.length > 40) p.trail.pop();
          const c0 = fsOn(f);
          if (p.coil === undefined) {
            const want = Math.atan2(c0.y - p.y, c0.x - p.x), cur = Math.atan2(p.vy, p.vx), na = cur + Math.max(-0.12, Math.min(0.12, Math.atan2(Math.sin(want - cur), Math.cos(want - cur))));
            p.vx = Math.cos(na) * 14; p.vy = Math.sin(na) * 14;
            if (Math.hypot(c0.x - p.x, c0.y - p.y) < 60 || p.t > 60) p.coil = 0;
            return;
          }
          p.coil++; p.vx = p.vy = 0; const a = p.coil * 0.3; p.x = c0.x + Math.cos(a) * 60; p.y = c0.y + Math.sin(a) * 45;
          if (p.coil % 8 === 0) p.hitSet.clear();
          if (p.coil !== 40) return;
          p.life = 0; sfx.boom(); shake = 18; ring(c0.x, c0.y, d.c2, 170); burst(c0.x, c0.y, d.c2, 30, 8, 5);
          fx(f, { type: 'blast', x: c0.x, y: c0.y, life: 6, r: 120, pierce: true, landed: true, fsKill: true, dmg: 14, kb: 11.5, growth: 0.17, ang: 60 });
        },
        drawFn(c, p) {
          for (let i = p.trail.length - 1; i > 0; i -= 3) { const [x, y] = p.trail[i]; ell(c, x - p.x, y - p.y, 18 - i * 0.25, 18 - i * 0.25, i % 6 < 3 ? d.c1 : d.c2); }
          fsEmoji(c, d.icon, 80);
        } });
    } };
  },
  strike(f, d) { // a crosshair locks onto the target, then starlight beams down from the sky on that spot
    const W2 = 110;
    return { dur: 120, ctrl: true, update(f, t) {
      fsHold(f);
      if (t === 1) {
        tone(1200, 0.08, 'square', 0.03); const c0 = fsOn(f);
        this.cross = fx(f, { life: 60, x: c0.x, y: c0.y, upd(p) { const c1 = fsOn(f); p.x += (c1.x - p.x) * 0.2; p.y += (c1.y - p.y) * 0.2; if (p.t % 10 === 0) tone(1200, 0.05, 'square', 0.03); },
          drawFn(c, p) { c.rotate(p.t * 0.05); c.strokeStyle = d.c2; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 60 - p.t * 0.5, 0, 6.283); c.stroke(); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); line(c, 0, 20, 0, 80, d.c2, 3); } } });
      }
      if (t < 60 || !this.cross) return;
      const x = this.cross.x, inCol = o => Math.abs(o.x - x) < W2 / 2 + o.w / 2;
      if (t === 60) {
        sfx.boom(); shake = 14; parts.push({ life: 10, max: 10, col: '#ffffff', type: 'flash' });
        fx(f, { x, y: STAGE.main.y - 600, life: 46, drawFn(c, p) {
          const w = W2 * (0.8 + Math.sin(p.t * 0.9) * 0.2) * Math.min(1, p.life / 8), g = c.createLinearGradient(-w / 2, 0, w / 2, 0);
          g.addColorStop(0, d.c1); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, d.c1);
          c.globalAlpha = 0.85; c.fillStyle = g; c.fillRect(-w / 2, -600, w, 1400); c.globalAlpha = 1; c.translate(0, (p.t * 30) % 800); fsEmoji(c, d.icon, 60);
        } });
      }
      if (t > 60 && t < 100 && t % 6 === 0) for (const o of fsFoes(f)) if (inCol(o)) { fsHit(o, f, { dmg: 2, kb: 1, growth: 0, ang: -90 }); o.vx = (x - o.x) * 0.2; }
      if (t === 102) for (const o of fsFoes(f)) if (inCol(o)) fsHit(o, f, Object.assign({}, FIN, { ang: 88 }));
    } };
  },
  aura(f, d) { // glows like the sun and walks after the target, scorching anything close, then a solar flare
    const R = 130;
    return { dur: 120, slide: true, update(f, t) {
      fsHold(f);
      const o = fsTarget(f);
      if (t === 1) tone(200, 1, 'sine', 0.05, 300);
      if (t < 90 && o) { const dx = o.x - f.x; f.facing = Math.sign(dx) || f.facing; f.vx = Math.abs(dx) > 30 ? f.facing * 8 : 0; if (!f.ground) f.vy = Math.max(-6, Math.min(6, (o.y - f.y) * 0.1)); }
      else f.vx *= 0.8;
      if (t === 4) fx(f, { life: 112, upd: follow(f, 0, -f.h / 2), drawFn(c, p) {
        const k = 1 + Math.sin(p.t * 0.4) * 0.06; c.globalAlpha = 0.25; ell(c, 0, 0, R * k, R * k, d.c1); c.globalAlpha = 0.35; ell(c, 0, 0, R * 0.7 * k, R * 0.7 * k, d.c2); c.globalAlpha = 1;
        for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + p.t * 0.05; line(c, Math.cos(a) * R * 0.75, Math.sin(a) * R * 0.75, Math.cos(a) * R * 1.05, Math.sin(a) * R * 1.05, d.c2, 4); }
      } });
      if (t > 6 && t < 90 && t % 8 === 0) for (const q of fsFoes(f)) if (Math.hypot(q.x - f.x, q.y - q.h / 2 - (f.y - f.h / 2)) < R + 20) { fsHit(q, f, { dmg: 3, kb: 1.5, growth: 0, ang: 70 }); q.vx = 0; }
      if (t === 96) {
        sfx.boom(); shake = 18; ring(f.x, f.y - f.h / 2, d.c2, 200); parts.push({ life: 10, max: 10, col: '#fff3b0', type: 'flash' });
        for (const q of fsFoes(f)) if (Math.hypot(q.x - f.x, q.y - f.y) < R * 1.8) fsHit(q, f, Object.assign({}, FIN, { ang: 60 }));
      }
    } };
  },
  pulse(f, d) { // plays louder and louder: huge rings of sound sweep across the whole stage, the last chord launches
    const cols = [d.c1, d.c2, '#ffffff'];
    return { dur: 140, update(f, t) {
      fsHold(f); f.vx = 0; if (!f.ground) f.vy = Math.min(f.vy, 0.5);
      const k = [12, 30, 48, 66].indexOf(t); if (k < 0) return;
      const fin = k === 3; tone([262, 330, 392, 523][k], 0.5, 'square', 0.05); if (fin) sfx.boom();
      fx(f, { x: f.x, y: f.y - f.h / 2, life: 70, hitd: new Set(),
        upd(p) { const R = p.t * 18; for (const o of fsFoes(f)) if (!p.hitd.has(o) && Math.hypot(o.x - p.x, o.y - o.h / 2 - p.y) < R + 20) { p.hitd.add(o); fsHit(o, f, fin ? Object.assign({}, FIN, { ang: 50, fsKill: true }) : { dmg: 5, kb: 5, growth: 0.02, ang: 40 }, Math.sign(o.x - p.x) || f.facing); } },
        drawFn(c, p) {
          const R = p.t * 18; c.globalAlpha = Math.max(0, 1 - p.t / 70); c.strokeStyle = cols[k % 3]; c.lineWidth = fin ? 22 : 12; c.beginPath(); c.arc(0, 0, R, 0, 6.283); c.stroke();
          for (let i = 0; i < 6; i++) { c.save(); const a = i / 6 * 6.283; c.translate(Math.cos(a) * R, Math.sin(a) * R); fsEmoji(c, i % 2 ? '🎵' : d.icon, 30); c.restore(); }
        } });
    } };
  },
  zap(f, d) { // a lightbulb flashes over her head and bolts of genius strike the target again and again
    return { dur: 110, ctrl: true, update(f, t) {
      fsHold(f);
      if (t === 2) fx(f, { life: 100, upd: follow(f, 0, -f.h - 60), drawFn(c, p) { c.globalAlpha = 0.4 + 0.3 * Math.sin(p.t * 0.6); ell(c, 0, 0, 50, 50, d.c2); c.globalAlpha = 1; fsEmoji(c, d.icon, 60); } });
      const k = [20, 32, 44, 56, 68, 84].indexOf(t); if (k < 0) return;
      const c0 = fsOn(f), fin = k === 5, top = c0.y - 600;
      tone(fin ? 200 : 1400 - k * 100, 0.12, 'sawtooth', 0.05, -600); parts.push({ life: 5, max: 5, col: '#fff3b0', type: 'flash' }); shake = Math.max(shake, fin ? 16 : 6);
      const pts = [[0, 0]]; for (let i = 1; i <= 8; i++) pts.push([i < 8 ? (Math.random() - 0.5) * 60 : 0, i / 8 * (c0.y - top)]);
      fx(f, { x: c0.x, y: top, life: 10, drawFn(c, p) { c.globalAlpha = p.life / 10; c.lineJoin = 'round'; [[fin ? 18 : 10, d.c1], [fin ? 7 : 4, '#ffffff']].forEach(([w, col]) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }); } });
      burst(c0.x, c0.y, d.c1, 10, 5, 4);
      if (c0.o) fsHit(c0.o, f, fin ? Object.assign({}, FIN, { ang: 75 }) : { dmg: 4, kb: 0, growth: 0, ang: 90, stun: 14, stunText: 'Zap!' });
    } };
  }
});
Object.assign(FS_TYPES, {
  clones(f, d) { // vanishes in a puff of smoke; clones dash through the target from every side, then six at once
    return { dur: 110, vanish: 96, update(f, t) {
      fsHold(f); f.vx = 0; if (!f.ground) f.vy = Math.min(f.vy, 0);
      if (t === 2) { sfx.poof(); burst(f.x, f.y - f.h / 2, '#b8b8c8', 18, 3, 7); }
      if (t < 12 || t > 84 || (t - 12) % 8) return;
      const c0 = fsOn(f), fin = t === 84; noise(0.08, 0.06, 1800);
      for (let i = 0; i < (fin ? 6 : 1); i++) {
        const a = fin ? i / 6 * 6.283 : Math.random() * 6.283;
        fx(f, { x: c0.x - Math.cos(a) * 320, y: c0.y - Math.sin(a) * 320, vx: Math.cos(a) * 24, vy: Math.sin(a) * 24, life: 28, r: 34, pierce: true, fsKill: fin, dmg: 3, kb: fin ? 11.5 : 2, growth: fin ? 0.17 : 0, ang: fin ? 70 : 30,
          drawFn(c, p) { c.globalAlpha = 0.75; c.scale(Math.sign(p.vx) || 1, 1); c.translate(0, f.h / 2); fsFiltered(c, f.def.skins[f.skin].f, f, g => f.def.draw(g, Object.assign(f.pose(), { atk: 'side', atkT: 6, run: true, air: true }))); } });
      }
    } };
  },
  ricochet(f, d) { // revs up, then ricochets around the stage like a pinball, bouncing straight back through the target
    let vx = 0, vy = 0;
    const aim = () => { const c0 = fsOn(f), v = d.v || 22, dx = c0.x - f.x, dy = c0.y - (f.y - f.h / 2), dd = Math.hypot(dx, dy) || 1; vx = dx / dd * v; vy = dy / dd * v; };
    return { dur: 96, multi: 10, update(f, t) {
      fsHold(f);
      const M = STAGE.main;
      if (t < 14) { f.vx = 0; if (t % 3 === 0) dust(f.x - f.facing * 20, f.y, 2, 10, -f.facing); if (t === 1) tone(120, 0.5, 'sawtooth', 0.05, 400); return; }
      if (t === 14 || t === 80) aim();
      if (t >= 90) { f.vx *= 0.5; return; }
      f.ground = null; f.x += vx; f.y += vy; f.vx = 0; f.vy = 0; f.facing = Math.sign(vx) || f.facing;
      const L = M.x1 - 160, R = M.x2 + 160, T = M.y - 460, B = M.y;
      if (f.x < L || f.x > R || f.y < T || f.y > B) { f.x = Math.max(L, Math.min(R, f.x)); f.y = Math.max(T, Math.min(B, f.y)); aim(); sfx.boing(); ring(f.x, f.y - f.h / 2, d.c2, 50); }
      if (t % 2 === 0) parts.push({ x: f.x - vx, y: f.y - f.h / 2 - vy, vx: -vx * 0.2, vy: 0, life: 14, max: 14, col: t % 4 ? d.c1 : d.c2, size: 6, type: 'streak' });
    }, box: t => t >= 80 && t < 90 ? { ox: 0, oy: -f.h / 2, w: f.w + 60, h: f.h + 40, dmg: 12, kb: 11.5, growth: 0.17, ang: 45 } : t >= 14 && t < 80 ? { ox: 0, oy: -f.h / 2, w: f.w + 50, h: f.h + 30, dmg: 3, kb: 2.5, growth: 0, ang: 30 } : null };
  },
  chomp(f, d) { // a giant dinosaur head bursts in next to the target and chomps them again and again, then tosses them
    return { dur: 120, update(f, t) {
      fsHold(f); f.vx *= 0.7;
      if (t === 1) { tone(90, 0.8, 'sawtooth', 0.07, -40); noise(0.6, 0.15, 500); shake = 10; }
      if (t !== 10) return;
      fx(f, { life: 100, sd: -f.facing, open: 0,
        upd(p) {
          const c0 = fsOn(f), ch = p.t % 18; p.x = c0.x + p.sd * 80; p.y = c0.y - 10; p.open = ch < 12 ? ch / 12 : 1 - (ch - 12) / 6;
          if (ch !== 17 || !c0.o) return;
          const fin = p.t >= 80; sfx.hit(fin ? 12 : 5); shake = Math.max(shake, fin ? 16 : 6); burst(c0.x, c0.y, '#ffffff', 8, 4, 3);
          fsHit(c0.o, f, fin ? Object.assign({}, FIN, { ang: 55 }) : { dmg: 5, kb: 0, growth: 0, ang: 90, stun: 12, stunText: 'CHOMP!' }, -p.sd);
          if (fin) p.life = 0;
        },
        drawFn(c, p) { if (p.sd < 0) c.scale(-1, 1); c.rotate(-0.3 * p.open); fsEmoji(c, d.icon, 170); } });
    } };
  },
  meteor(f, d) { // blasts straight up out of sight, then dives down on the target like a meteor
    return { dur: 130, update(f, t) {
      fsHold(f);
      const M = STAGE.main, top = Math.max(STAGE.blast.t + 140, M.y - 620);
      if (t < 8) { f.vx = 0; f.vy = 0; return; }
      if (t < 46) {
        f.ground = null; f.vx = 0;
        if (f.y > top) { f.vy = -24; if (t === 8) { sfx.up(); ring(f.x, f.y, d.c2, 80); } }
        else { f.vy = 0; f.y = top; this.vanish = t + 2; const c0 = fsOn(f); f.x += (c0.x - f.x) * 0.3; }
        if (t % 2 === 0) parts.push({ x: f.x, y: f.y, vx: 0, vy: 2, life: 16, max: 16, col: d.c2, size: 6, type: 'dot' });
        return;
      }
      if (!this.dive) { this.dive = true; this.gp = true; this.fall = true; tone(1600, 0.5, 'sawtooth', 0.05, -1400); }
      if (this.done) return;
      const c0 = fsOn(f); f.vx = Math.max(-10, Math.min(10, (c0.x - f.x) * 0.3));
      parts.push({ x: f.x + (Math.random() - 0.5) * 20, y: f.y - f.h, vx: 0, vy: -3, life: 16, max: 16, col: t % 2 ? d.c1 : '#ffb703', size: 8, type: 'dot' });
      if (!f.ground && t < 110) return;
      this.done = true; this.fall = false; this.dur = t + 12; f.vx = 0;
      sfx.boom(); shake = 20; burst(f.x, f.y, d.c1, 30, 8, 6); ring(f.x, f.y, '#ffffff', 160);
      fx(f, { type: 'blast', x: f.x, y: f.y - 30, life: 6, r: 140, pierce: true, landed: true, fsKill: true, dmg: 14, kb: 11.5, growth: 0.17, ang: 75 });
    }, box(t) { return this.dive && !this.done ? { ox: 0, oy: -f.h / 2, w: f.w + 30, h: f.h + 40, dmg: 10, kb: 9, growth: 0.15, ang: -80 } : null; } };
  },
  swarm(f, d) { // a swarm of rats scurries in from both sides and nibbles the target, then they all pile on at once
    return { dur: 120, ctrl: true, update(f, t) {
      fsHold(f);
      if (t < 10 || t > 46 || (t - 10) % 4) return;
      const M = STAGE.main, k = (t - 10) / 4, sd = k % 2 ? 1 : -1, A = this;
      if (k === 0) noise(0.6, 0.06, 3000);
      fx(f, { x: sd < 0 ? M.x1 - 60 - k * 10 : M.x2 + 60 + k * 10, y: M.y - 12, life: 130, r: 18, pierce: true, dmg: 1, kb: 0.5, growth: 0, ang: 80, k, dir: -sd,
        upd(p) {
          const c0 = fsOn(f);
          if (!p.leap) {
            const dx = c0.x + (p.k % 5 - 2) * 8 - p.x; p.dir = Math.sign(dx) || p.dir; p.x += Math.max(-9, Math.min(9, dx * 0.2)); p.y += ((c0.o ? c0.o.y : M.y) - 12 - p.y) * 0.3;
            if (p.t % 20 === 0) p.hitSet.clear();
            if (p.t % 6 === 0) tone(2000 + Math.random() * 800, 0.03, 'square', 0.015);
          }
          if (A.t >= 90 && !p.leap) { p.leap = true; p.vy = -10; p.g = 0.6; p.hitSet.clear(); if (p.k === 0) Object.assign(p, FIN, { fsKill: true, ang: 80 }); }
          if (p.leap && fsFloorHit(p, M, 12)) p.life = 0;
        },
        drawFn(c, p) { if (p.dir > 0) c.scale(-1, 1); c.translate(0, -Math.abs(Math.sin(p.t * 0.8)) * 3); fsEmoji(c, d.icon, 30); } });
    } };
  },
  carpet(f, d) { // a red carpet rolls out under the target, trips them, drags them over for a photo shoot, then yanks them flying
    return { dur: 130, update(f, t) {
      fsHold(f); f.vx = 0;
      const o = fsTarget(f);
      if (t === 1) {
        this.dir = o ? Math.sign(o.x - f.x) || f.facing : f.facing; this.len = 0; f.facing = this.dir;
        fx(f, { life: 125, A: this, x: f.x, y: f.y, drawFn(c, p) { const L = p.A.len; c.scale(p.A.dir, 1); c.fillStyle = '#c1121f'; c.fillRect(0, -6, L, 8); c.fillStyle = '#f4c430'; c.fillRect(0, -7, L, 2); ell(c, L, -8, 9, 9, '#9b0d18'); } });
      }
      if (t < 70 && !this.got) {
        this.len = Math.min(this.len + 22, o ? Math.abs(o.x - f.x) + 30 : 900);
        if (o && this.len >= Math.abs(o.x - f.x)) { this.got = true; sfx.swing(); fsHit(o, f, { dmg: 6, kb: 0, growth: 0, ang: 90, stun: 70, stunText: 'Tripped!' }); }
      }
      if (!this.got || !o || o.dead) return;
      if (t > 40 && t < 92) {
        o.x += (f.x + this.dir * (f.w / 2 + o.w / 2 + 10) - o.x) * 0.12; this.len = Math.abs(o.x - f.x) + 10;
        if (t % 8 === 0) {
          parts.push({ life: 5, max: 5, col: '#ffffff', type: 'flash' }); tone(1500, 0.06, 'square', 0.04);
          fx(f, { x: o.x + (Math.random() - 0.5) * 200, y: o.y - 120 - Math.random() * 80, life: 12, drawFn(c, p) { c.globalAlpha = p.life / 12; fsEmoji(c, d.icon, 40); } });
          o.dmg = Math.min(999, o.dmg + 2); f.dealt += 2; o.shakeDmg = 6;
        }
      }
      if (t === 96) { sfx.boom(); shake = 14; parts.push({ life: 14, max: 14, col: '#ffffff', type: 'flash' }); o.stun = 0; this.len = 0; fsHit(o, f, Object.assign({}, FIN, { ang: 75 }), this.dir); }
    } };
  },
  pumpkin(f, d) { // a giant pumpkin drops over the target, bounces around the stage with them stuck inside, and bursts
    return { dur: 190, update(f, t) {
      fsHold(f); f.vx *= 0.7;
      if (t !== 10) return;
      const c0 = fsOn(f), M = STAGE.main;
      fx(f, { x: c0.x, y: c0.y - 500, vy: 16, life: 180, bounces: 0,
        upd(p) {
          const o = p.tg || fsTarget(f); if (!o || o.dead) { p.life = 0; return; }
          if (!p.tg) {
            p.x += (o.x - p.x) * 0.3;
            if (p.y >= o.y - o.h / 2) { p.tg = o; p.vy = -10; p.vx = STAGE.cx > p.x ? 6 : -6; p.g = 0.6; sfx.boom(); fsHit(o, f, { dmg: 6, kb: 0, growth: 0, ang: 90 }); }
            return;
          }
          o.x = p.x; o.y = p.y + o.h / 2; o.vx = o.vy = 0; o.ground = null; o.hitstun = Math.max(o.hitstun, 2);
          if (p.vy > 0 && p.y + 50 >= M.y && p.x > M.x1 && p.x < M.x2) { p.y = M.y - 50; p.vy = -10; p.bounces++; sfx.boing(); shake = 8; o.dmg = Math.min(999, o.dmg + 4); f.dealt += 4; o.shakeDmg = 8; burst(p.x, M.y, d.c1, 8, 4, 3); }
          if (p.x < M.x1 + 60) p.vx = Math.abs(p.vx); if (p.x > M.x2 - 60) p.vx = -Math.abs(p.vx);
          if (p.bounces >= 3 && Math.abs(p.vy) < 2) { p.life = 0; sfx.boom(); shake = 18; burst(p.x, p.y, d.c1, 30, 8, 6); ring(p.x, p.y, d.c2, 150); fsHit(o, f, Object.assign({}, FIN, { ang: 70 })); }
        },
        drawFn(c, p) { c.rotate(p.t * 0.1 * Math.sign(p.vx || 1)); fsEmoji(c, d.icon, 120); } });
    } };
  },
  abduct(f, d) { // a flying saucer hovers over the target, beams them up for some "tests", then drops them hard
    return { dur: 150, update(f, t) {
      fsHold(f); f.vx *= 0.7;
      if (t !== 8) return;
      const M = STAGE.main, c0 = fsOn(f);
      tone(600, 1.5, 'sine', 0.04, 400);
      fx(f, { x: c0.x - 600, y: M.y - 480, life: 140,
        upd(p) {
          const o = fsTarget(f); if (!o || o.dead) { p.y -= 8; p.beam = false; return; }
          if (p.t < 30) { p.x += (o.x - p.x) * 0.15; return; }
          if (p.t > 100) { p.y -= 10; return; }
          p.x += (o.x - p.x) * 0.1; p.beam = true;
          if (p.t < 100) {
            o.y += (p.y + 120 + o.h / 2 - o.y) * 0.04; o.x += (p.x - o.x) * 0.2; o.vx = o.vy = 0; o.ground = null; o.hitstun = Math.max(o.hitstun, 2); o.spin = (o.spin || 0) + 0.2;
            if (p.t % 12 === 0) { o.dmg = Math.min(999, o.dmg + 3); f.dealt += 3; o.shakeDmg = 8; tone(1800, 0.05, 'square', 0.03); burst(o.x, o.y - o.h / 2, d.c1, 5, 2, 3); }
            return;
          }
          p.beam = false; sfx.boom(); fsHit(o, f, Object.assign({}, FIN, { ang: -85, kb: 13 }));
        },
        drawFn(c, p) {
          if (p.beam) { c.globalAlpha = 0.35 + Math.sin(p.t * 0.5) * 0.1; c.fillStyle = d.c1; c.beginPath(); c.moveTo(-30, 20); c.lineTo(30, 20); c.lineTo(90, 520); c.lineTo(-90, 520); c.closePath(); c.fill(); c.globalAlpha = 1; }
          c.rotate(Math.sin(p.t * 0.1) * 0.1); fsEmoji(c, d.icon, 130);
        } });
    } };
  },
  spotlight(f, d) { // spotlights sweep the stage until one finds the target; the show starts, then the lighting rig crashes down
    return { dur: 160, ctrl: true, update(f, t) {
      fsHold(f);
      const M = STAGE.main, A = this;
      if (t === 2) { tone(400, 0.3, 'square', 0.04); [0, 1, 2].forEach(i => fx(f, { i, x: STAGE.cx, y: M.y, life: 150,
        upd(p) {
          const c0 = fsOn(f);
          if (A.lockT) p.x += (c0.x - p.x) * 0.15; else p.x = STAGE.cx + Math.sin(p.t * 0.08 + p.i * 2.1) * (M.x2 - M.x1) * 0.45;
          if (!A.lockT && c0.o && p.t > 10 && Math.abs(c0.x - p.x) < 40) { A.lockT = A.t; tone(1200, 0.3, 'triangle', 0.05); floatText(c0.x, c0.y - 80, 'ON AIR!', d.c2); }
        },
        drawFn(c) { c.globalAlpha = 0.28; c.fillStyle = '#fff6c9'; c.beginPath(); c.moveTo(-14, -700); c.lineTo(14, -700); c.lineTo(60, 0); c.lineTo(-60, 0); c.closePath(); c.fill(); c.globalAlpha = 0.4; ell(c, 0, -4, 60, 10, '#fff6c9'); } })); }
      if (!this.lockT && t > 70) this.lockT = t;
      if (!this.lockT) return;
      const k = t - this.lockT, c0 = fsOn(f);
      if (k > 0 && k <= 40 && k % 10 === 0 && c0.o) { fsHit(c0.o, f, { dmg: 4, kb: 0, growth: 0, ang: 90, stun: 12, stunText: '👏' }); tone(800 + k * 10, 0.08, 'triangle', 0.04); }
      if (k === 46) fx(f, { x: c0.x, y: c0.y - 600, vy: 20, life: 60, r: 60, pierce: true, fsKill: true, dmg: 14, kb: 11.5, growth: 0.17, ang: 60,
        upd(p) { const o = fsTarget(f); if (o) p.x += (o.x - p.x) * 0.3; if (fsFloorHit(p, M, 20)) { p.life = 0; sfx.boom(); shake = 16; burst(p.x, M.y, d.c1, 24, 6, 5); } },
        drawFn(c) { c.fillStyle = '#2b2b33'; c.fillRect(-90, -10, 180, 14); for (let i = -2; i <= 2; i++) { ell(c, i * 36, 10, 13, 13, '#3a3a48'); ell(c, i * 36, 14, 8, 6, '#fff6c9'); } } });
    } };
  },
  tongue(f, d) { // fades out of sight, then his tongue shoots across the stage, grabs the target, gulps them and spits them out
    return { dur: 140, vanish: 30, update(f, t) {
      fsHold(f); f.vx = 0; if (!f.ground) f.vy = Math.min(f.vy, 0.5);
      if (t === 2) { sfx.poof(); burst(f.x, f.y - f.h / 2, d.c1, 14, 3, 5); }
      const o = fsTarget(f), mx = f.x + f.facing * 14, my = f.y - f.h * 0.7;
      if (t === 30) { this.tip = { x: mx, y: my }; tone(300, 0.2, 'sawtooth', 0.05, 900);
        fx(f, { life: 104, A: this, upd(p) { p.x = f.x + f.facing * 14; p.y = f.y - f.h * 0.7; }, drawFn(c, p) { const T = p.A.tip; if (!T) return; line(c, 0, 0, T.x - p.x, T.y - p.y, '#ff7aa2', 9); ell(c, T.x - p.x, T.y - p.y, 12, 12, '#ff4d80'); } }); }
      if (t < 30) return;
      const T = this.tip;
      if (!this.got) {
        if (!T) return;
        const tx = o ? o.x : mx + f.facing * 600, ty = o ? o.y - o.h / 2 : my, dx = tx - T.x, dy = ty - T.y, dd = Math.hypot(dx, dy) || 1;
        T.x += dx / dd * Math.min(dd, 34); T.y += dy / dd * Math.min(dd, 34); if (o) f.facing = Math.sign(o.x - f.x) || f.facing;
        if (o && dd < 30) { this.got = t; sfx.grab(); fsHit(o, f, { dmg: 6, kb: 0, growth: 0, ang: 90 }); }
        else if (t > 80) this.tip = null;
        return;
      }
      if (!o || o.dead) return;
      const k = t - this.got;
      if (k < 30 && T) { T.x += (mx + f.facing * 30 - T.x) * 0.2; T.y += (my - T.y) * 0.2; o.x = T.x; o.y = T.y + o.h / 2; }
      else if (k < 50) { if (k === 30) { this.tip = null; sfx.hit(6); o.dmg = Math.min(999, o.dmg + 8); f.dealt += 8; o.shakeDmg = 20; } o.x = mx + f.facing * 26; o.y = f.y; }
      if (k < 50) { o.vx = o.vy = 0; o.ground = null; o.hitstun = Math.max(o.hitstun, 2); }
      if (k === 50) { sfx.boom(); shake = 14; fsHit(o, f, Object.assign({}, FIN, { ang: 35 }), f.facing); }
    } };
  }
});
Object.assign(FS_TYPES, {
  pool(f, d) { // floods the stage like a swimming pool; foes bob helplessly in it, then a mega cannonball splashes them out
    const M0 = STAGE.main, half = (M0.x2 - M0.x1) / 2;
    return { dur: 140, update(f, t) {
      fsHold(f);
      const M = STAGE.main, lvl = Math.min(1, t / 40) * 140 * (t > 120 ? Math.max(0, (140 - t) / 20) : 1), wy = M.y - lvl;
      this.lvl = lvl;
      if (t === 1) { noise(1.5, 0.08, 700); fx(f, { life: 138, A: this, x: STAGE.cx, y: M.y, drawFn(c, p) {
        const L = p.A.lvl || 0; c.globalAlpha = 0.55; c.fillStyle = d.c1; c.fillRect(-half - 20, -L, half * 2 + 40, L);
        c.globalAlpha = 0.8; for (let x = -half; x < half; x += 40) ell(c, x + (p.t * 2) % 40, -L, 14, 3, '#ffffff'); c.globalAlpha = 1;
      } }); }
      if (t < 100) for (const o of fsFoes(f)) if (o.x > M.x1 - 20 && o.x < M.x2 + 20 && o.y > wy - 10) {
        o.y += (wy + o.h * 0.3 - o.y) * 0.2; o.vx *= 0.5; o.vy = 0; o.ground = null; o.hitstun = Math.max(o.hitstun, 2);
        if (t % 15 === 0) { fsHit(o, f, { dmg: 3, kb: 0, growth: 0, ang: 90 }); burst(o.x, wy, '#ffffff', 5, 2, 3); }
      }
      if (t === 60) { f.vy = -18; f.ground = null; sfx.jump(); }
      if (t > 60 && t < 100) { const c0 = fsOn(f); f.vx = Math.max(-8, Math.min(8, (c0.x - f.x) * 0.1)); }
      if (t === 100) {
        f.vx = 0; sfx.boom(); shake = 20; burst(f.x, wy, '#ffffff', 30, 9, 6); ring(f.x, wy, d.c2, 200);
        for (const o of fsFoes(f)) if (o.x > M.x1 - 40 && o.x < M.x2 + 40 && o.y > wy - 60) fsHit(o, f, Object.assign({}, FIN, { ang: 75 }));
      }
    } };
  },
  spray(f, d) { // the biggest tantrum: toys fly out in every direction in a spinning spiral, then one giant bottle homes in
    const toys = ['🧸', '🪀', '🧩', '🚂', d.icon];
    return { dur: 120, update(f, t) {
      fsHold(f); f.vx = 0; if (!f.ground) f.vy = Math.min(f.vy, 0.5);
      if (t >= 10 && t < 66 && t % 3 === 0) {
        for (let k = 0; k < 2; k++) { const a = t * 0.35 + k * Math.PI; fx(f, { x: f.x, y: f.y - f.h / 2, vx: Math.cos(a) * 9, vy: Math.sin(a) * 9 - 2, g: 0.15, life: 70, r: 14, dmg: 2, kb: 3, growth: 0.02, ang: 60, spin: t + k, drawFn(c, p) { c.rotate(p.t * 0.3); fsEmoji(c, toys[p.spin % 5], 28); } }); }
        if (t % 9 === 0) tone(300 + Math.random() * 400, 0.06, 'square', 0.03);
      }
      if (t !== 74) return;
      const a = fsAim(f); sfx.throw();
      fx(f, { x: f.x, y: f.y - f.h / 2, vx: Math.cos(a) * 18, vy: Math.sin(a) * 18, life: 80, r: 34, pierce: true, fsKill: true, dmg: 14, kb: 11.5, growth: 0.17, ang: 45,
        upd(p) { const c0 = fsOn(f), want = Math.atan2(c0.y - p.y, c0.x - p.x), cur = Math.atan2(p.vy, p.vx), na = cur + Math.max(-0.1, Math.min(0.1, Math.atan2(Math.sin(want - cur), Math.cos(want - cur)))); p.vx = Math.cos(na) * 18; p.vy = Math.sin(na) * 18; },
        drawFn(c, p) { c.rotate(p.t * 0.4); fsEmoji(c, '🍼', 70); } });
    } };
  },
  forest(f, d) { // a line of trees bursts out of the floor, racing toward the target, and a giant one launches them
    return { dur: 110, ctrl: true, update(f, t) {
      fsHold(f);
      if (t < 12 || (t - 12) % 4 || this.done) return;
      const c0 = fsOn(f);
      if (t === 12) { this.x = f.x; this.dir = Math.sign(c0.x - f.x) || f.facing; }
      this.x += this.dir * 60;
      const near = (c0.x - this.x) * this.dir < 40, big = near || t > 92, x = near ? c0.x : this.x;
      const fl = floorUnder(x, (c0.o ? c0.o.y : STAGE.main.y) - 4) || floorUnder(x, f.y - 4), gy = fl ? fl.y : STAGE.main.y, s = big ? 150 : 60;
      if (big) { this.done = true; shake = 14; sfx.boom(); } else sfx.poof();
      dust(x, gy, 3, 30);
      fx(f, { x, y: gy - s * 0.4, life: big ? 40 : 24, r: s * 0.5, pierce: true, fsKill: big, dmg: big ? 14 : 5, kb: big ? 11.5 : 6, growth: big ? 0.17 : 0.03, ang: 88,
        drawFn(c, p) { const g = Math.min(1, p.t / 5); c.translate(0, s * 0.4 * (1 - g)); c.scale(g, g); fsEmoji(c, d.icon, s); } });
    } };
  },
  collapse(f, d) { // a huge tower rises up, wobbles, and topples over onto the target, bursting into bricks
    const Ht = 520;
    return { dur: 130, update(f, t) {
      fsHold(f); f.vx *= 0.7;
      const M = STAGE.main;
      if (t === 1) {
        const c0 = fsOn(f); this.dir = Math.sign(c0.x - f.x) || f.facing;
        this.bx = c0.x - this.dir * Math.max(160, Math.min(Ht - 60, Math.abs(c0.x - f.x) + 40)); this.ang = 0; this.v = 0; this.hitT = new Set();
        tone(100, 1, 'sawtooth', 0.05, 60);
        fx(f, { life: 126, A: this, x: this.bx, y: M.y, drawFn(c, p) {
          const A = p.A, rise = Math.min(1, p.t / 20); if (A.fellAt) c.globalAlpha = Math.max(0, 1 - (A.t - A.fellAt) / 10);
          c.rotate(A.ang * A.dir);
          for (let i = 0; i < 13; i++) { const y = -i * 40 * rise; c.fillStyle = i % 2 ? d.c1 : d.c2; c.fillRect(-36, y - 40, 72, 40); c.strokeStyle = '#555'; c.lineWidth = 2; c.strokeRect(-36, y - 40, 72, 40); }
        } });
      }
      if (t > 24 && t < 60) this.ang = Math.sin((t - 24) * 0.5) * 0.04;
      if (t < 60 || this.fellAt) return;
      this.v += 0.004; this.ang = Math.min(Math.PI / 2, Math.max(0, this.ang) + this.v);
      for (const o of fsFoes(f)) {
        const dx = (o.x - this.bx) * this.dir, dy = M.y - (o.y - o.h / 2);
        if (!this.hitT.has(o) && dx > 0 && Math.hypot(dx, dy) < Ht + 30 && this.ang >= Math.atan2(dx, dy) - 0.08) { this.hitT.add(o); fsHit(o, f, Object.assign({}, FIN, { ang: 40 }), this.dir); }
      }
      if (this.ang < Math.PI / 2) return;
      this.fellAt = t; sfx.boom(); shake = 20;
      for (let i = 0; i < 13; i++) { const x = this.bx + this.dir * (i * 40 + 20); burst(x, M.y - 20, i % 2 ? d.c1 : d.c2, 4, 4, 4); if (i % 3 === 0) fx(f, { x, y: M.y - 30, vx: (Math.random() - 0.5) * 6, vy: -6 - Math.random() * 4, g: 0.4, life: 40, drawFn(c, p) { c.rotate(p.t * 0.2); fsEmoji(c, d.icon, 30); } }); }
    } };
  }
});
// the cut-in background for each new kind borrows the closest of the original seven
const FS_CUT = { crush: 'rain', orbit: 'rain', split: 'rain', stack: 'rain', pinata: 'rain', lob: 'rain', flip: 'rain', volley: 'beam',
  bounce: 'summon', wave: 'summon', bomber: 'summon', swoop: 'summon', chopsticks: 'summon', loop: 'summon', stampede: 'summon',
  geyser: 'beam', spread: 'beam', dragon: 'beam', strike: 'beam', aura: 'nova', pulse: 'nova', zap: 'nova',
  clones: 'rush', ricochet: 'rush', chomp: 'rush', meteor: 'rush', swarm: 'rush',
  carpet: 'trap', pumpkin: 'trap', abduct: 'trap', spotlight: 'trap', tongue: 'trap', pool: 'quake', spray: 'quake', forest: 'quake', collapse: 'quake' };
{
  const base = fsCutFx;
  fsCutFx = function (c, d, ...rest) { return base(c, FS_CUT[d.type] ? Object.assign({}, d, { type: FS_CUT[d.type] }) : d, ...rest); };
}
// who gets which: [id, kind, name, description, extra tuning]. Anyone not listed keeps their original one.
[
  ['nono', 'crush', 'Royal Avalanche', 'One gigantic ice block crashes down on the foe and shatters into shards that skid across the floor', { s: 150 }],
  ['seahorse', 'wave', 'Tidal Wave', 'A towering wave rolls across the stage, sweeps the foe along and crashes down on them'],
  ['mickey', 'orbit', "Sorcerer's Starfall", 'Magic stars circle the foe, closing in tighter and tighter, then burst right on them'],
  ['sheppard', 'clones', 'Thousand Clones', 'Vanishes in smoke while clones dash through the foe from every side, then six at once'],
  ['travelpen', 'bomber', 'Jumbo Jet', 'A jumbo jet flies over and drops a trail of suitcases right on the foe'],
  ['holliedee', 'ricochet', 'Final Lap', 'Revs up, then ricochets around the stage like a pinball, straight back through the foe', { v: 22 }],
  ['waddles', 'geyser', 'Espresso Geyser', 'Scalding coffee geysers burst out of the floor right under the foe, the last one huge'],
  ['pato', 'pool', 'Mega Cannonball', 'Floods the stage like a swimming pool, then cannonballs in and splashes everyone out'],
  ['verano', 'aura', 'Summer Heatwave', 'Glows like the sun and walks after the foe, scorching them, then lets out a solar flare'],
  ['rosa', 'swoop', 'Flamingo Flight', 'A giant flamingo swoops down, snatches the foe and carries them up and away', { s: 200, face: 'l' }],
  ['platana', 'carpet', 'Red Carpet', 'A red carpet trips the foe and drags them over for a paparazzi photo shoot, then yanks them flying'],
  ['mi', 'split', 'Melon Meteor Shower', 'Watermelons fall on the foe and burst into a spray of seeds'],
  ['peanut', 'spray', 'Mega Tantrum', 'Toys fly out in every direction in a spinning spiral, then one giant baby bottle homes in'],
  ['ebidun', 'chopsticks', 'Sushi Express', 'Giant chopsticks pick the foe up, dunk them on the floor three times and flick them away'],
  ['sambammerham', 'stack', 'Sandwich Storm', "Builds a sandwich on the foe's head, layer by layer, and the top slice slams it shut"],
  ['pumpkindun', 'pumpkin', "Jack-o'-Lantern Lockdown", 'A giant pumpkin drops over the foe and bounces around the stage with them stuck inside, then bursts'],
  ['pisangdun', 'spread', 'Banana Blaster', 'Three banana-yellow lasers fan out wide, then sweep together into one giant beam', { w: 40 }],
  ['happyping', 'pinata', 'Piñata Party', 'A giant piñata over the foe takes three whacks, then bursts and candy pours down'],
  ['xping', 'loop', "Santa's Sleigh Run", "Santa's sleigh loops around and around the foe, then rams straight through them"],
  ['brocodun', 'forest', 'Broccoli Forest', 'A line of broccoli trees bursts out of the floor racing toward the foe, and a giant one launches them'],
  ['trexie', 'chomp', 'Dino Rampage', 'A giant dinosaur head bursts in and chomps the foe again and again, then tosses them', { icon: '🦖' }],
  ['plattetys', 'bounce', 'Plush Parade', 'A giant plush zebra gallops in with huge leaps, landing on the foe again and again', { s: 170, face: 'l' }],
  ['heyman', 'abduct', 'Alien Abduction', 'A flying saucer beams the foe up for some "tests", then drops them hard'],
  ['artis', 'spotlight', 'Prime Time Special', 'Spotlights hunt for the foe; once one finds them the live show starts, and then the lighting rig crashes down'],
  ['cptdodo', 'meteor', 'Supersonic Hero', 'Blasts up out of sight, then dives down on the foe like a meteor', { icon: '☄️' }],
  ['simo', 'swarm', 'Rat Race', 'A swarm of rats scurries in from both sides and nibbles the foe, then they all pile on at once', { icon: '🐀' }],
  ['hope', 'dragon', 'Dragon Fist', 'A golden dragon flies out of his fist, snakes after the foe, coils around them and roars'],
  ['pongo', 'volley', 'Golden Goal Barrage', 'Kicks a barrage of curving footballs at the foe, and finishes with a rocket shot'],
  ['celeste', 'strike', 'Starlight Telescope', 'Her telescope locks a crosshair onto the foe, then starlight beams down on them from the sky'],
  ['fonjum', 'pulse', 'Encore!', 'The duo plays louder and louder: huge rings of sound sweep the whole stage, and the last chord launches'],
  ['leon', 'tongue', 'Now You See Me', 'Fades out of sight, then his tongue shoots out, grabs the foe, gulps them and spits them out'],
  ['slalie', 'zap', 'Big Brain Blast', 'Has the biggest idea ever: bolts of genius strike the foe again and again'],
  ['ben', 'lob', 'Pie Avalanche', "Throws fresh pies in high arcs right into the foe's face; the last one is enormous"],
  ['koeguy', 'stampede', 'Cow Stampede', 'A herd of cows thunders across from both sides, and a giant one brings up the rear', { face: 'l' }],
  ['mac', 'flip', 'Burger Flip', 'A giant spatula flips the foe into the air three times, then a huge burger slams them down'],
  ['eerweer', 'collapse', 'Tower Collapse', 'A huge tower rises, wobbles, and topples over onto the foe, bursting into bricks']
].forEach(([id, type, name, desc, o]) => { FS_LIST[id] = Object.assign({}, FS_LIST[id], { type, name, desc }, o); });
