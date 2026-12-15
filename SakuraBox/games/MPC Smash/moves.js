
;// ==================== moves5.js ====================
// ===== Side + special and down + special: shared helpers and hooks =====
const SIDE_SPC = {}, DOWN_SPC = {};
const foesOf = f => game ? game.fighters.filter(o => o !== f && !o.dead) : [];
const nearestFoe = f => foesOf(f).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0];
// the floor directly under a point (or null)
function floorUnder(x, y) { let best = null; for (const s of STAGE.all) if (x > s.x1 && x < s.x2 && s.y >= y - 2 && (!best || s.y < best.y)) best = s; return best; }
// spawn an effect/projectile with a custom look; r: 0 means it never touches anyone by itself
function fx(f, o) { const p = Object.assign({ type: 'fx', owner: f, vx: 0, vy: 0, g: 0, r: 0, dmg: 0, kb: 0, growth: 0, ang: 45, life: 60 }, o); addProj(p); return projs[projs.length - 1]; }
// hit a fighter straight away (used by zones, traps and grabs)
function hitDirect(t, f, h, dir) {
  if (t.dead || t.inv > 0 || t.grabbedBy) return false;
  applyHit(t, Object.assign({ dmg: 0, kb: 0, growth: 0, ang: 45 }, h), f, dir || Math.sign(t.x - f.x) || f.facing);
  return true;
}
// a falling object settles on the first floor it reaches
function settle(p, off) {
  if (p.landed || p.vy < 0) return false;
  const ny = p.y + p.vy + (p.g || 0);
  const s = STAGE.all.find(s => p.x > s.x1 && p.x < s.x2 && p.y + off <= s.y + 2 && ny + off >= s.y - 1);
  if (!s) return false;
  p.landed = true; p.y = s.y - off; p.vx = p.vy = 0; p.g = 0; p.floor = s;
  return true;
}
// keeps a ground-crawler glued to the floor; returns false when it runs off the edge
function hug(p, off) {
  const s = floorUnder(p.x, p.y + off - 4);
  if (!s || s.y - (p.y + off) > 6) return false;
  p.y = s.y - off; return true;
}
// remove an owner's older copies of something so only `max` exist at once
function capOwned(f, kind, max) {
  const mine = projs.filter(q => q.owner === f && q.kind === kind && q.life > 0);
  while (mine.length >= max) { const q = mine.shift(); q.life = 0; burst(q.x, q.y, '#ffffff', 6, 2, 3); }
}
const follow = (f, dx, dy) => p => { p.x = f.x + f.facing * dx; p.y = f.y + dy; p.face = f.facing; };

// projectiles: custom per-frame behaviour, then the normal rules; clear away temporary platforms
{
  const base = updateProjs;
  updateProjs = function () {
    for (const p of projs) if (p.upd && p.life > 0) p.upd(p);
    base();
    for (let i = STAGE.all.length - 1; i >= 0; i--) {
      const s = STAGE.all[i];
      if (s.temp && !projs.includes(s.src)) {
        STAGE.all.splice(i, 1);
        if (game) game.fighters.forEach(o => { if (o.ground === s) o.ground = null; });
      }
    }
  };
}
// projectiles with their own drawing
{
  const base = drawProj;
  drawProj = function (p) {
    if (!p.drawFn) return base(p);
    cx.save(); cx.translate(p.x, p.y);
    try { p.drawFn(cx, p); } catch (e) { }
    cx.restore();
  };
}
// hits: counters, shells, armour, power-ups and on-hit effects
{
  const base = applyHit;
  applyHit = function (t, h, atk, dirX) {
    const a = t.act;
    if (a && a.counter && !t.shielding && atk !== t && a.counter(t, h, atk)) return;
    if (a && a.shell && a.shell(a.t)) { // fully protected
      ring(t.x, t.y - t.h / 2, '#a6dc6e', 46); sfx.block(); atk.lag = Math.max(atk.lag, 6);
      if (atk !== t && Math.abs(atk.x - t.x) < 120) atk.vx = Math.sign(atk.x - t.x) * 5;
      return;
    }
    if (atk.powerUp > 0 && h.dmg > 0) {
      h = Object.assign({}, h, { dmg: Math.round(h.dmg * 1.6), kb: h.kb * 1.25 }); atk.powerUp = 0;
      floatText(t.x, t.y - t.h - 40, 'ESPRESSO POWER!', '#c47a1e');
    }
    if (t.armor > 0 && !t.shielding) { // takes the damage but doesn't budge
      t.dmg = Math.min(999, t.dmg + h.dmg); atk.dealt += h.dmg; t.lastHitBy = atk; t.shakeDmg = 10;
      ring(t.x, t.y - t.h / 2, '#ffd23f', 36); sfx.block();
      return;
    }
    const blocked = t.shielding;
    base(t, h, atk, dirX);
    if (!blocked) { t.usedSide = false; t.bubbled = 0; if (h.onHit) h.onHit(t, h, atk, dirX); }
  };
}
// timed effects on fighters: speed boost, slowness, burning, armour, power-up, bubble
{
  const base = Fighter.prototype.update;
  Fighter.prototype.update = function (inp) {
    if (this.dead) { this.boost = this.slow = this.burn = this.armor = this.powerUp = this.bubbled = 0; return base.call(this, inp); }
    if (this.burn > 0 && --this.burn % 30 === 0) {
      this.dmg = Math.min(999, this.dmg + 1); if (this.burnBy) this.burnBy.dealt += 1;
      this.shakeDmg = Math.max(this.shakeDmg, 6);
    }
    if (this.armor > 0) this.armor--;
    if (this.powerUp > 0) this.powerUp--;
    if (this.bubbled > 0) { this.bubbled--; this.vy = -1.4; this.vx *= 0.9; this.ground = null; this.stun = Math.max(this.stun, 2); if (!this.bubbled) { sfx.poof(); burst(this.x, this.y - this.h / 2, '#bde0fe', 12, 3, 4); this.stun = 0; } }
    const boost = this.boost > 0, slow = this.slow > 0;
    if (boost) this.boost--; if (slow) this.slow--;
    if (!boost && !slow) return base.call(this, inp);
    const d = this.def, k = (boost ? 1.45 : 1) * (slow ? 0.5 : 1);
    this.def = Object.assign(Object.create(d), { speed: d.speed * k, airSpeed: d.airSpeed * k, jump: d.jump * (boost ? 1.12 : slow ? 0.85 : 1) });
    try { base.call(this, inp); } finally { this.def = d; }
  };
}
// status looks around fighters
{
  const base = drawFighter;
  drawFighter = function (f) {
    if (!f.dead && f.armor > 0) { cx.globalAlpha = 0.25 + 0.12 * Math.sin(frame * 0.3); ell(cx, f.x, f.y - f.h / 2, f.w * 0.8, f.h * 0.65, '#ffd23f'); cx.globalAlpha = 1; }
    base(f);
    if (f.dead) return;
    const a = f.act;
    if (a && a.shell && a.shell(a.t)) { // CocoDun hiding inside the coconut
      cx.fillStyle = rg(cx, f.x - 8, f.y - 40, 4, 36, [[0, '#a6dc6e'], [0.6, '#6fb23f'], [1, '#4a8a28']]);
      cx.beginPath(); cx.ellipse(f.x, f.y - 28, 28, 29, 0, 0, Math.PI * 2); cx.fill();
      ell(cx, f.x, f.y - 54, 15, 4.5, '#f7f6ea');
      cx.strokeStyle = 'rgba(40,90,20,.3)'; cx.lineWidth = 1.5; for (let k = -2; k <= 2; k++) { cx.beginPath(); cx.ellipse(f.x, f.y - 28, Math.abs(k) * 9 + 2, 28, 0, -Math.PI / 2, Math.PI / 2); cx.stroke(); }
    }
    if (f.bubbled > 0) { cx.beginPath(); cx.arc(f.x, f.y - f.h / 2, f.h * 0.7, 0, Math.PI * 2); cx.fillStyle = 'rgba(189,224,254,.3)'; cx.fill(); cx.strokeStyle = 'rgba(120,180,230,.85)'; cx.lineWidth = 2.5; cx.stroke(); ell(cx, f.x - f.h * 0.25, f.y - f.h * 0.8, 6, 3.5, 'rgba(255,255,255,.85)', -0.6); }
    if (f.boost > 0 && frame % 3 === 0) parts.push({ x: f.x - f.facing * f.w * 0.5, y: f.y - Math.random() * f.h, vx: -f.facing * 4, vy: 0, life: 10, max: 10, col: frame % 6 ? '#111' : '#fff', size: 3, type: 'streak' });
    if (f.burn > 0 && frame % 4 === 0) parts.push({ x: f.x + (Math.random() - 0.5) * f.w, y: f.y - Math.random() * f.h, vx: 0, vy: -1.5, life: 18, max: 18, col: Math.random() < 0.5 ? '#ff8c1a' : '#ffd23f', size: 3, type: 'dot' });
    if (f.slow > 0 && frame % 6 === 0) parts.push({ x: f.x + (Math.random() - 0.5) * f.w, y: f.y - f.h * 0.3, vx: 0, vy: 0.6, life: 20, max: 20, col: '#e9b500', size: 3, type: 'dot' });
    if (f.powerUp > 0 && frame % 5 === 0) parts.push({ x: f.x + (Math.random() - 0.5) * 16, y: f.y - f.h - 4, vx: 0, vy: -1, life: 24, max: 24, col: 'rgba(255,255,255,.8)', size: 4, type: 'dot' });
  };
}


;// ==================== moves6.js ====================
// ===== Side + special (part 1) =====
Object.assign(SIDE_SPC, {
  nono: { name: 'Cape Twirl', desc: 'Swirl the royal cape: turns the foe around and bounces projectiles back', make(f) {
    return {
      dur: 28, update(f, t) {
        f.vx *= 0.8; if (!f.ground) f.vy = Math.min(f.vy, 2);
        if (t === 4) { sfx.swing(); fx(f, { life: 14, upd: follow(f, 22, -34), drawFn(c, p) { c.scale(p.face, 1); c.globalAlpha = Math.min(1, p.life / 6); c.beginPath(); c.arc(0, 0, 34, -1.3 + p.t * 0.2, 1.3 + p.t * 0.2); c.strokeStyle = '#d62839'; c.lineWidth = 12; c.lineCap = 'round'; c.stroke(); c.strokeStyle = '#f4b41a'; c.lineWidth = 2.5; c.stroke(); } }); }
        if (t >= 4 && t < 16) for (const q of projs) {
          if (q.owner === f || q.r <= 0 || q.landed || q.type === 'blast') continue;
          if (Math.abs(q.x - (f.x + f.facing * 30)) < 46 && Math.abs(q.y - (f.y - 34)) < 50) { q.owner = f; q.vx = (Math.abs(q.vx) || 6) * f.facing * 1.15; q.boom = false; q.hitSet = new Set(); floatText(q.x, q.y - 20, 'Reflect!', '#f4b41a'); }
        }
      }, box: t => t >= 5 && t < 14 ? { ox: 28, oy: -34, w: 60, h: 58, dmg: 9, kb: 6, growth: 0.08, ang: 40, onHit(t) { t.facing = -t.facing; } } : null, ctrl: false, cool: 30
    };
  } },
  minnie: { name: 'Mouse Trap', desc: 'Set a cheesy mouse trap on the floor: it snaps shut on whoever walks in (8%, stuck for a moment)', make(f) {
    return {
      dur: 22, update(f, t) {
        if (t !== 7) return;
        capOwned(f, 'mousetrap', 1); sfx.throw();
        fx(f, { kind: 'mousetrap', x: f.x + f.facing * 34, y: f.y - 20, vx: f.facing * 2, vy: -2, g: 0.4, life: 900, trap: true, dmg: 8, kb: 3, growth: 0.04, ang: 80, stun: 50, stunText: 'SNAP!',
          upd(p) { if (settle(p, 4)) p.r = 15; },
          onHit() { tone(1400, 0.06, 'square', 0.06); noise(0.1, 0.12, 4000); },
          drawFn(c, p) {
            if (p.landed && p.life < 120 && frame % 10 < 5) c.globalAlpha = 0.4;
            c.fillStyle = '#c8955c'; c.beginPath(); c.roundRect(-16, -2, 32, 7, 2); c.fill();
            c.strokeStyle = '#8a8f98'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-12, -1); c.lineTo(-12, -9); c.lineTo(12, -9); c.lineTo(12, -1); c.stroke();
            poly(c, [[2, -2], [12, -2], [10, -9]], '#ffd23f'); ell(c, 7, -4, 1.2, 1, '#e9b500');
          } });
      }, box: () => null, ctrl: true, cool: 30
    };
  } },
  gale: { name: 'Controller Lasso', desc: 'Fling the controller on its cable and yank the foe over to you', make(f) {
    return {
      dur: 30, update(f, t) {
        f.vx *= 0.8; if (!f.ground) f.vy = Math.min(f.vy, 2.5);
        if (t !== 6) return;
        sfx.throw();
        fx(f, { x: f.x + f.facing * 20, y: f.y - 30, vx: f.facing * 13, life: 18, r: 12, dmg: 8, kb: 1, growth: 0, ang: 30,
          onHit(t, p) { const d = Math.sign(p.vx) || 1; t.vx = -d * 9; t.vy = -3.5; t.hitstun = 18; sfx.grab(); },
          drawFn(c, p) {
            c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo((p.owner.x - p.x) / 2, 14, p.owner.x - p.x, p.owner.y - 30 - p.y); c.strokeStyle = '#3a3d52'; c.lineWidth = 2; c.stroke();
            c.fillStyle = '#5c6178'; c.beginPath(); c.roundRect(-10, -5, 20, 10, 5); c.fill(); ell(c, 5, -1, 1.6, 1.6, '#ff4d6d'); ell(c, 2, 2, 1.6, 1.6, '#4cc9f0');
          } });
      }, box: () => null, ctrl: true, cool: 35
    };
  } },
  owen: { name: 'Hoot Wave', desc: 'A rainbow HOOT: sound rings that grow as they travel and push foes away', make(f) {
    return {
      dur: 32, update(f, t) {
        f.vx *= 0.8; if (!f.ground) f.vy = Math.min(f.vy, 2);
        if (t !== 9) return;
        tone(330, 0.35, 'sine', 0.08, -120); tone(250, 0.4, 'triangle', 0.05, -80);
        fx(f, { x: f.x + f.facing * 36, y: f.y - 44, vx: f.facing * 6, life: 45, r: 12, pierce: true, dmg: 6, kb: 7, growth: 0.06, ang: 30,
          upd(p) { p.r = Math.min(46, p.r + 0.9); },
          drawFn(c, p) { c.scale(Math.sign(p.vx), 1); c.globalAlpha = Math.min(1, p.life / 15); OWEN_BANDS.forEach((col, i) => { c.beginPath(); c.arc(-p.r * 0.5, 0, p.r - i * 4, -1, 1); c.strokeStyle = col; c.lineWidth = 3; c.stroke(); }); } });
      }, box: () => null, ctrl: true, cool: 40
    };
  } },
  seahorse: { name: 'Bubble Trap', desc: 'A slow, big bubble: whoever it catches floats helplessly upward', make(f) {
    return {
      dur: 26, update(f, t) {
        if (t !== 8) return;
        sfx.note(4);
        fx(f, { x: f.x + f.facing * 30, y: f.y - 44, vx: f.facing * 3.2, vy: -0.3, life: 120, r: 18, dmg: 3, kb: 0.5, growth: 0, ang: 90,
          onHit(t) { t.bubbled = 60; t.hitstun = 0; t.vx = 0; floatText(t.x, t.y - t.h - 24, 'Bubbled!', '#7cc6e8'); },
          drawFn(c, p) { const w = 1 + Math.sin(p.t * 0.2) * 0.06; c.scale(w, 1 / w); c.beginPath(); c.arc(0, 0, 18, 0, Math.PI * 2); c.fillStyle = 'rgba(189,224,254,.35)'; c.fill(); c.strokeStyle = 'rgba(120,180,230,.9)'; c.lineWidth = 2; c.stroke(); ell(c, -6, -7, 5, 3, 'rgba(255,255,255,.85)', -0.6); } });
      }, box: () => null, ctrl: true, cool: 50
    };
  } },
  travelpen: { name: 'Boarding Dash', desc: 'Zoom forward like a jet plane, hitting several times', make(f) {
    return {
      dur: 36, slide: true, multi: 6, update(f, t) {
        if (t < 6) { f.vx *= 0.6; return; }
        if (t === 6) tone(200, 0.5, 'sawtooth', 0.04, 400);
        if (t < 28) { f.vx = f.facing * 12; f.vy = 0; if (t % 2 === 0) parts.push({ x: f.x - f.facing * 26, y: f.y - 28, vx: -f.facing * 3, vy: 0, life: 22, max: 22, col: '#ffffff', size: 5, type: 'streak' }); }
        else f.vx *= 0.8;
      }, box: t => t >= 6 && t < 24 ? { ox: 14, oy: -28, w: 58, h: 40, dmg: 2, kb: 2.5, growth: 0.01, ang: 40 } : t >= 24 && t < 28 ? { ox: 18, oy: -28, w: 62, h: 44, dmg: 5, kb: 6, growth: 0.09, ang: 38 } : null, ctrl: false, cool: 30
    };
  } },
  cocodun: { name: 'Palm Shake', desc: 'Shake a palm tree: three coconuts drop down in front', make(f) {
    return {
      dur: 30, update(f, t) {
        f.vx *= 0.8;
        if (t !== 8) return;
        const tx = f.x + f.facing * 120, base = f.y;
        noise(0.3, 0.08, 1500);
        fx(f, { x: tx, y: base, life: 34, drawFn(c, p) { const s = Math.sin(p.t * 0.9) * 0.08 * (p.life / 34); c.globalAlpha = Math.min(1, p.life / 8); c.rotate(s); line(c, 0, 0, 6, -150, '#8a5a2b', 9); [-2.4, -1.6, -0.9, -0.2, 0.5].forEach(a => { c.save(); c.translate(6, -150); c.rotate(a - 1.57); ell(c, 24, 0, 26, 6, '#3f9a3a'); c.restore(); }); } });
        [-45, 0, 45].forEach((dx, i) => fx(f, { x: tx + dx, y: base - 170 - i * 30, vy: 1, g: 0.45, life: 120, r: 12, dmg: 7, kb: 5, growth: 0.07, ang: 70, spin: i,
          drawFn(c, p) { c.rotate(p.t * 0.1 + p.spin); ell(c, 0, 0, 12, 11, '#7a4a22'); ell(c, -3, -3, 3, 2, '#9c6a3a'); [[-3, 4], [2, 5], [5, 1]].forEach(([x, y]) => ell(c, x, y, 1.2, 1.2, '#3a2212')); } }));
      }, box: () => null, ctrl: true, cool: 45
    };
  } },
  bagheera: { name: 'Shadow Step', desc: 'Vanish and reappear behind the foe, then claw them', make(f) {
    return {
      dur: 34, vanish: 9, update(f, t) {
        if (t === 1) { sfx.poof(); burst(f.x, f.y - 24, '#1c2430', 14, 3, 6); }
        if (t < 9) { f.vx = 0; f.vy = Math.min(f.vy, 0); }
        if (t === 9) {
          const o = foesOf(f).find(o => Math.abs(o.x - f.x) < 320 && Math.abs(o.y - f.y) < 140);
          if (o) { const s = Math.sign(o.x - f.x) || f.facing; f.x = o.x + s * (o.w / 2 + 34); f.y = o.y; f.ground = o.ground; f.facing = -s; }
          else f.x += f.facing * 120;
          f.vy = 0; sfx.poof(); burst(f.x, f.y - 24, '#1c2430', 14, 3, 6);
        }
      }, box: t => t >= 12 && t < 18 ? { ox: 34, oy: -26, w: 56, h: 38, dmg: 9, kb: 6, growth: 0.11, ang: 38 } : null, ctrl: false, cool: 45
    };
  } }
});


;// ==================== moves7.js ====================
// ===== Side + special (part 2) =====
Object.assign(SIDE_SPC, {
  griella: { name: 'Milk Bucket', desc: 'Toss a bucket of milk: the puddle makes foes slip and fall over', make(f) {
    return {
      dur: 24, update(f, t) {
        if (t !== 7) return;
        capOwned(f, 'milk', 1); sfx.throw();
        fx(f, { kind: 'milk', x: f.x + f.facing * 26, y: f.y - 40, vx: f.facing * 5.5, vy: -5, g: 0.35, life: 420, r: 12, dmg: 4, kb: 3, growth: 0.04, ang: 50, cd: new Map(),
          upd(p) {
            if (!p.landed) { if (settle(p, 2)) { p.r = 0; p.dmg = 0; noise(0.25, 0.1, 900); } return; }
            for (const o of foesOf(p.owner)) {
              if (!o.ground || o.hitstun > 0 || Math.abs(o.x - p.x) > 48 || Math.abs(o.y - (p.y + 2)) > 4 || (p.cd.get(o) || 0) > frame) continue;
              p.cd.set(o, frame + 70); hitDirect(o, p.owner, { dmg: 3, kb: 4, growth: 0.02, ang: 80, stun: 30, stunText: 'Slipped!' });
            }
          },
          drawFn(c, p) {
            if (!p.landed) { c.rotate(p.t * 0.25); c.fillStyle = '#9aa3ad'; c.beginPath(); c.moveTo(-9, -9); c.lineTo(9, -9); c.lineTo(7, 9); c.lineTo(-7, 9); c.closePath(); c.fill(); ell(c, 0, -9, 9, 3, '#ffffff'); return; }
            if (p.life < 120 && frame % 10 < 5) c.globalAlpha = 0.5;
            ell(c, 0, 1, 48, 5, '#fbfbf7'); ell(c, -12, 0, 20, 3, '#ffffff'); ell(c, 18, 0.5, 9, 2, 'rgba(200,215,230,.8)');
          } });
      }, box: () => null, ctrl: true, cool: 40
    };
  } },
  holliedee: { name: 'Mom Hug', desc: 'A big mom hug that goes straight through shields: squeeze, squeeze, then toss', make(f) {
    return {
      dur: 56, update(f, t) {
        if (!this.hug) {
          if (t >= 4 && t < 16) f.vx = f.facing * 6; else f.vx *= 0.8;
          if (t >= 6 && t < 16) {
            const r = { x: f.x + f.facing * (f.w / 2 + 14) - 25, y: f.y - f.h * 0.8, w: 50, h: f.h * 0.8 };
            const o = foesOf(f).find(o => o.inv <= 0 && !o.grabbedBy && overlap(r, o.hurtbox()));
            if (o) { this.hug = o; this.ht = t; o.shielding = false; o.act = null; sfx.grab(); floatText(o.x, o.y - o.h - 20, 'MOM HUG!', '#ff8fab'); }
          }
          if (t === 30 && !this.hug) this.dur = 31;
          return;
        }
        const o = this.hug; f.vx = 0;
        o.x = f.x + f.facing * (f.w / 2 + o.w / 2 - 12); o.y = f.y; o.vx = o.vy = 0; o.ground = f.ground; o.hitstun = Math.max(o.hitstun, 2); o.act = null;
        if ((t - this.ht) % 9 === 0) { o.dmg = Math.min(999, o.dmg + 2); f.dealt += 2; o.shakeDmg = 8; sfx.hit(2); burst(o.x, o.y - o.h / 2, '#ff8fab', 5, 2, 3); }
        if (t - this.ht >= 36 || o.dead) { this.hug = null; this.dur = t + 10; if (!o.dead) hitDirect(o, f, { dmg: 6, kb: 8, growth: 0.11, ang: 40 }, f.facing); }
      }, box: () => null, ctrl: false, cool: 40
    };
  } },
  owa: { name: 'Monkey See, Monkey Do', desc: "Copies the opponent's own special move and uses it against them", make(f) {
    const o = nearestFoe(f), sp = o && o.def.special !== 'peel' ? o.def.special : 'peel';
    floatText(f.x, f.y - f.h - 24, 'Copycat!', '#ffd23f'); burst(f.x, f.y - f.h / 2, '#ffd23f', 8, 2, 3);
    const a = SPECIALS[sp](f); a.cool = Math.max(a.cool || 0, 35); return a;
  } },
  mickey: { name: 'Sorcerer Spark', desc: 'A magic star that curves toward the foe', make(f) {
    return {
      dur: 26, update(f, t) {
        if (t !== 8) return;
        tone(1200, 0.25, 'triangle', 0.05, 600);
        fx(f, { x: f.x + f.facing * 26, y: f.y - 44, vx: f.facing * 7, life: 110, r: 10, dmg: 6, kb: 5, growth: 0.07, ang: 40,
          upd(p) {
            const o = nearestFoe(p.owner); if (!o) return;
            const a = Math.atan2(o.y - o.h / 2 - p.y, o.x - p.x), sp = 7;
            p.vx += (Math.cos(a) * sp - p.vx) * 0.06; p.vy += (Math.sin(a) * sp - p.vy) * 0.06;
            if (p.t % 2 === 0) parts.push({ x: p.x, y: p.y, vx: 0, vy: 0.3, life: 16, max: 16, col: p.t % 4 ? '#ffe066' : '#7b5cff', size: 2.5, type: 'dot' });
          },
          drawFn(c, p) { c.rotate(p.t * 0.2); poly(c, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const r = i % 2 ? 4.5 : 11, a = i * Math.PI / 5; return [Math.cos(a) * r, Math.sin(a) * r]; }), '#ffd23f'); ell(c, 0, 0, 3, 3, '#ffffff'); } });
      }, box: () => null, ctrl: true, cool: 40
    };
  } },
  sheppard: { name: 'Shadow Clone', desc: 'A see-through clone dashes forward and slices through foes', make(f) {
    return {
      dur: 24, update(f, t) {
        if (t !== 6) return;
        sfx.poof(); burst(f.x + f.facing * 20, f.y - 28, '#b8b8c8', 10, 2, 5);
        fx(f, { x: f.x + f.facing * 20, y: f.y - 28, vx: f.facing * 11, life: 32, r: 24, pierce: true, dmg: 7, kb: 5.5, growth: 0.08, ang: 35,
          drawFn(c, p) { c.globalAlpha = 0.45 * Math.min(1, p.life / 8); c.translate(0, 28); c.scale(Math.sign(p.vx), 1); drawSheppard(c, { t: frame, run: true, air: false, atk: 'side', atkT: 6, hurt: false }); } });
      }, box: () => null, ctrl: true, cool: 35
    };
  } },
  waddles: { name: 'Hot Coffee Splash', desc: 'Splash hot coffee: foes keep burning a little for a while', make(f) {
    return {
      dur: 24, update(f, t) {
        if (t !== 8) return;
        noise(0.25, 0.08, 1200);
        for (let i = 0; i < 6; i++) fx(f, { x: f.x + f.facing * 28, y: f.y - 46, vx: f.facing * (5 + i * 0.9), vy: -3 + i * 0.6, g: 0.25, life: 32, r: 7, dmg: 2, kb: 2, growth: 0.02, ang: 30,
          onHit(t, p) { t.burn = 92; t.burnBy = p.owner; },
          drawFn(c, p) { ell(c, 0, 0, 4.5, 3.5, '#6b3e1f'); ell(c, -1, -1, 1.5, 1, 'rgba(255,255,255,.5)'); } });
      }, box: () => null, ctrl: true, cool: 35
    };
  } },
  pato: { name: 'Cannonball', desc: 'Cannonball jump forward and land with a big splash', make(f) {
    return {
      dur: 70, roll: true, update(f, t) {
        if (t === 4) { sfx.jump(); f.vx = f.facing * 7; f.vy = -10; f.ground = null; }
        if (t > 8 && f.ground && !this.splash) {
          this.splash = true; this.dur = t + 12; sfx.boom(); shake = Math.max(shake, 6);
          burst(f.x, f.y, '#9fd8f5', 22, 6, 5); ring(f.x, f.y - 10, '#7cc6e8', 70);
          fx(f, { type: 'blast', x: f.x, y: f.y - 20, life: 6, r: 64, pierce: true, landed: true, dmg: 9, kb: 6.5, growth: 0.1, ang: 65 });
        }
      }, box: t => t > 4 && t < 60 ? { ox: 0, oy: -22, w: 50, h: 44, dmg: 6, kb: 4, growth: 0.05, ang: 50 } : null, ctrl: true, cool: 40
    };
  } },
  verano: { name: 'Beach Ball', desc: 'A bouncy beach ball that sends foes flying (8%)', make(f) {
    return {
      dur: 22, update(f, t) {
        if (t !== 7) return;
        capOwned(f, 'beachball', 1); sfx.throw();
        fx(f, { kind: 'beachball', x: f.x + f.facing * 26, y: f.y - 40, vx: f.facing * 6, vy: -6, g: 0.3, life: 220, r: 14, dmg: 8, kb: 9, growth: 0.05, ang: 50, bounces: 0,
          upd(p) {
            if (p.vy <= 0) return;
            const s = STAGE.all.find(s => p.x > s.x1 && p.x < s.x2 && p.y + p.r <= s.y + 2 && p.y + p.r + p.vy + p.g >= s.y);
            if (s) { p.y = s.y - p.r - 0.5; p.vy = -Math.max(6, p.vy * 0.85); sfx.boing(); if (++p.bounces > 4) p.life = 0; }
          },
          drawFn(c, p) { c.rotate(p.x * 0.05); ['#e63946', '#ffffff', '#2a6fdb', '#ffffff', '#ffd23f', '#ffffff'].forEach((col, i) => { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 14, i * Math.PI / 3, (i + 1) * Math.PI / 3); c.closePath(); c.fillStyle = col; c.fill(); }); ell(c, 0, 0, 3, 3, '#ffffff'); } });
      }, box: () => null, ctrl: true, cool: 30
    };
  } }
});


;// ==================== moves8.js ====================
// ===== Side + special (part 3) =====
Object.assign(SIDE_SPC, {
  rosa: { name: 'One-Leg Lunge', desc: 'Hop forward on one leg and stretch out a long flamingo kick', make(f) {
    return {
      dur: 34, update(f, t) {
        if (t === 8) { sfx.swing(); f.vx = f.facing * 8; if (f.ground) { f.vy = -3; f.ground = null; } }
        if (t > 16) f.vx *= 0.85;
        if (t >= 10 && t < 16 && t % 2 === 0) parts.push({ x: f.x + f.facing * (40 + Math.random() * 30), y: f.y - 16, vx: f.facing, vy: -1, life: 18, max: 18, col: '#ff8fab', size: 4, type: 'dot' });
      }, box: t => t >= 10 && t < 16 ? { ox: 50, oy: -16, w: 74, h: 22, dmg: 11, kb: 7, growth: 0.12, ang: 30 } : null, ctrl: false, cool: 30
    };
  } },
  platana: { name: 'Paparazzi Flash', desc: 'Strike a pose: the camera flash blinds every foe in front of her', make(f) {
    return {
      dur: 32, update(f, t) {
        f.vx *= 0.7;
        if (t !== 10) return;
        tone(2000, 0.08, 'square', 0.05); noise(0.15, 0.1, 5000);
        fx(f, { x: f.x + f.facing * 20, y: f.y - 44, life: 14, face: f.facing, drawFn(c, p) { c.scale(p.face, 1); c.globalAlpha = p.life / 14; c.fillStyle = lg(c, 0, 0, 220, 0, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,220,0)']]); c.beginPath(); c.moveTo(0, -6); c.lineTo(220, -90); c.lineTo(220, 90); c.lineTo(0, 6); c.fill(); ell(c, 0, 0, 12, 12, '#ffffff'); } });
        for (const o of foesOf(f)) { const dx = (o.x - f.x) * f.facing, dy = Math.abs((o.y - o.h / 2) - (f.y - 44)); if (dx > 0 && dx < 230 && dy < 30 + dx * 0.4) hitDirect(o, f, { dmg: 3, kb: 2, ang: 30, stun: 45, stunText: 'Blinded!' }, f.facing); }
      }, box: () => null, ctrl: false, cool: 60
    };
  } },
  mi: { name: 'Melon Smash', desc: 'Lob a whole watermelon: it bursts into juicy slices that fly everywhere', make(f) {
    const shatter = p => {
      if (p.done) return; p.done = true; p.life = 0; noise(0.25, 0.12, 1200); burst(p.x, p.y, '#ef4b5c', 12, 4, 4);
      for (let i = 0; i < 5; i++) fx(p.owner, { x: p.x, y: p.y - 6, vx: (i - 2) * 2.2, vy: -5 - Math.random() * 3, g: 0.35, life: 50, r: 7, dmg: 3, kb: 3, growth: 0.04, ang: 55, spin: i,
        drawFn(c, q) { c.rotate(q.t * 0.3 + q.spin); c.beginPath(); c.arc(0, -3, 8, 0, Math.PI); c.closePath(); c.fillStyle = '#2f9e44'; c.fill(); c.beginPath(); c.arc(0, -3, 6, 0, Math.PI); c.closePath(); c.fillStyle = '#ef4b5c'; c.fill(); } });
    };
    return {
      dur: 26, update(f, t) {
        if (t !== 8) return;
        sfx.throw();
        fx(f, { x: f.x + f.facing * 24, y: f.y - 46, vx: f.facing * 6, vy: -7, g: 0.35, life: 120, r: 14, dmg: 8, kb: 5, growth: 0.07, ang: 45,
          upd(p) { if (settle(p, 12)) shatter(p); },
          onHit(t, p) { shatter(p); },
          drawFn(c, p) { c.rotate(p.t * 0.12); ell(c, 0, 0, 15, 12, '#2f9e44'); c.strokeStyle = '#1f6e2f'; c.lineWidth = 2; for (let k = -1; k <= 1; k++) { c.beginPath(); c.ellipse(k * 5, 0, 3, 11, 0, 0, Math.PI * 2); c.stroke(); } } });
      }, box: () => null, ctrl: true, cool: 45
    };
  } },
  peanut: { name: 'Tantrum', desc: 'Flail both flippers forward in a little tantrum, lots of tiny hits', make(f) {
    return {
      dur: 42, multi: 5, update(f, t) {
        f.vx = f.ground ? f.facing * 3.5 : f.vx * 0.9;
        if (t % 6 === 0) { tone(700 + Math.random() * 300, 0.05, 'square', 0.03); parts.push({ x: f.x + f.facing * 6, y: f.y - 40, vx: -f.facing * 2, vy: -2, life: 20, max: 20, col: '#7cc6f0', size: 3, type: 'dot' }); }
      }, box: t => t >= 6 && t < 34 ? { ox: 28, oy: -22, w: 44, h: 36, dmg: 2, kb: 2.5, growth: 0.01, ang: 50 } : t >= 34 && t < 38 ? { ox: 30, oy: -22, w: 48, h: 40, dmg: 4, kb: 5.5, growth: 0.09, ang: 40 } : null, ctrl: false, cool: 30
    };
  } },
  ebidun: { name: 'Wasabi Bomb', desc: 'A sticky blob of wasabi: it sticks to the foe and goes off a moment later', make(f) {
    return {
      dur: 24, update(f, t) {
        if (t !== 7) return;
        sfx.throw();
        fx(f, { x: f.x + f.facing * 26, y: f.y - 30, vx: f.facing * 8, vy: -2.5, g: 0.18, life: 70, r: 9, dmg: 2, kb: 0.5, growth: 0, ang: 30,
          onHit(t, p) {
            floatText(t.x, t.y - t.h - 20, 'Spicy!', '#7cc24a');
            fx(p.owner, { life: 80, stuck: t, upd(q) { if (q.stuck.dead) { q.life = 0; return; } q.x = q.stuck.x; q.y = q.stuck.y - q.stuck.h * 0.6;
              if (q.life === 1) { sfx.boom(); burst(q.x, q.y, '#7cc24a', 16, 5, 4); ring(q.x, q.y, '#b9e28c', 60); fx(q.owner, { type: 'blast', x: q.x, y: q.y, life: 6, r: 50, pierce: true, landed: true, dmg: 8, kb: 6, growth: 0.1, ang: 60 }); } },
              drawFn(c, q) { const s = 1 + (q.life < 30 && frame % 6 < 3 ? 0.25 : 0); c.scale(s, s); ell(c, 0, 0, 7, 6, '#7cc24a'); ell(c, -2, -2, 2, 1.4, '#c8ec9c'); } });
          },
          drawFn(c, p) { ell(c, 0, 0, 8, 6.5, '#7cc24a'); ell(c, -2, -2, 2.4, 1.6, '#c8ec9c'); } });
      }, box: () => null, ctrl: true, cool: 50
    };
  } },
  sambammerham: { name: 'Mustard Squirt', desc: 'Squirt sticky mustard: hit foes move slowly for a few seconds', make(f) {
    return {
      dur: 26, update(f, t) {
        if (!f.ground) f.vy = Math.min(f.vy, 2.5);
        if (t < 6 || t > 18 || t % 3) return;
        if (t === 6) noise(0.3, 0.06, 2200);
        fx(f, { x: f.x + f.facing * 26, y: f.y - 34, vx: f.facing * 10, vy: -1.5 + Math.random(), g: 0.15, life: 36, r: 7, dmg: 1, kb: 1.5, growth: 0.01, ang: 20,
          onHit(t) { if (!(t.slow > 0)) floatText(t.x, t.y - t.h - 20, 'Sticky!', '#e9b500'); t.slow = 160; },
          drawFn(c, p) { c.rotate(Math.atan2(p.vy, p.vx)); ell(c, 0, 0, 7, 3.5, '#ffcc1a'); ell(c, 2, -1, 2, 1, '#fff3b0'); } });
      }, box: () => null, ctrl: true, cool: 35
    };
  } },
  pumpkindun: { name: 'Vine Snare', desc: 'A vine creeps along the floor and roots the first foe it reaches', make(f) {
    return {
      dur: 24, update(f, t) {
        if (t !== 7) return;
        tone(260, 0.3, 'triangle', 0.05, 200);
        fx(f, { x: f.x + f.facing * 20, y: f.y - 2, sx: f.x + f.facing * 20, dir: f.facing, vy: 0, g: 0.5, life: 60, r: 0, trap: true, dmg: 4, kb: 1, growth: 0, ang: 80, stun: 55, stunText: 'Rooted!',
          upd(p) {
            if (!p.landed) { if (settle(p, 2)) { p.vx = p.dir * 8; p.r = 14; p.sx = p.x; } return; }
            p.vx = p.dir * 8; if (!hug(p, 2)) p.life = 0;
          },
          drawFn(c, p) {
            if (!p.landed) { ell(c, 0, 0, 4, 4, '#4caf50'); return; }
            const len = p.sx - p.x; c.beginPath(); c.moveTo(0, 0); for (let k = 0; k <= 10; k++) c.lineTo(len * k / 10, -Math.sin(k * 1.4 + p.t * 0.3) * 3); c.strokeStyle = '#3f7a3a'; c.lineWidth = 3; c.stroke();
            for (let k = 1; k < 6; k++) ell(c, len * k / 6, -5, 4, 2, '#6db04a', k % 2 ? 0.5 : -0.5);
            ell(c, 0, -3, 5, 5, '#4caf50');
          } });
      }, box: () => null, ctrl: true, cool: 45
    };
  } },
  pisangdun: { name: 'Banana Rocket', desc: 'The banana launches out of its peel like a rocket and pops on impact', make(f) {
    const pop = p => { if (p.done) return; p.done = true; p.life = 0; sfx.boom(); burst(p.x, p.y, '#ffe066', 14, 5, 4); fx(p.owner, { type: 'blast', x: p.x, y: p.y, life: 6, r: 44, pierce: true, landed: true, dmg: 7, kb: 6, growth: 0.09, ang: 45 }); };
    return {
      dur: 26, update(f, t) {
        if (t !== 9) return;
        tone(180, 0.4, 'sawtooth', 0.04, 500);
        fx(f, { x: f.x + f.facing * 24, y: f.y - 46, vx: f.facing * 5, life: 60, r: 10, dmg: 5, kb: 3, growth: 0.04, ang: 40,
          upd(p) { p.vx *= 1.06; if (Math.abs(p.vx) > 16) p.vx = Math.sign(p.vx) * 16; parts.push({ x: p.x - Math.sign(p.vx) * 14, y: p.y, vx: -Math.sign(p.vx) * 1.5, vy: (Math.random() - 0.5), life: 16, max: 16, col: p.t % 2 ? '#d9d9d9' : '#ff9f1c', size: 4, type: 'dot' }); if (p.life === 1) pop(p); },
          onHit(t, p) { pop(p); },
          drawFn(c, p) { c.scale(Math.sign(p.vx), 1); c.beginPath(); c.moveTo(14, 0); c.quadraticCurveTo(0, -9, -14, -2); c.quadraticCurveTo(0, 4, 14, 0); c.fillStyle = '#fff4d0'; c.fill(); ell(c, 14, 0, 2, 2, '#b8954a'); } });
      }, box: () => null, ctrl: true, cool: 40
    };
  } },
  happyping: { name: 'Piñata Swing', desc: 'Whack with a piñata: candy spills out and pelts the foe', make(f) {
    return {
      dur: 30, update(f, t) {
        f.vx *= 0.8;
        if (t === 5) { sfx.swing(); fx(f, { life: 12, upd: follow(f, 34, -40), drawFn(c, p) { c.scale(p.face, 1); c.rotate(-0.8 + p.t * 0.15); line(c, -20, 10, 0, 0, '#8a5a2b', 3); ['#e63946', '#ffd23f', '#2a9d58', '#2a6fdb'].forEach((col, i) => { c.fillStyle = col; c.fillRect(i * 5, -9, 5, 16); }); c.fillStyle = '#ff8fab'; c.fillRect(16, -14, 8, 9); } }); }
      }, box: t => t >= 8 && t < 13 ? { ox: 40, oy: -32, w: 56, h: 46, dmg: 8, kb: 6, growth: 0.1, ang: 40,
        onHit(t, h, atk) { for (let i = 0; i < 4; i++) fx(atk, { x: t.x, y: t.y - t.h, vx: (i - 1.5) * 2.4, vy: -6 - i, g: 0.35, life: 60, r: 6, dmg: 1, kb: 1.5, growth: 0.01, ang: 60, col: ['#e63946', '#ffd23f', '#2a9d58', '#ff8fab'][i], drawFn(c, p) { c.rotate(p.t * 0.3); ell(c, 0, 0, 5, 3.5, p.col); poly(c, [[-5, 0], [-9, -3], [-9, 3]], p.col); poly(c, [[5, 0], [9, -3], [9, 3]], p.col); } }); } } : null, ctrl: false, cool: 30
    };
  } }
});


;// ==================== moves9.js ====================
// ===== Down + special (part 1) =====
// something dropped in front that falls and stays on the floor
const dropThing = (f, dx, o) => fx(f, Object.assign({ x: f.x + f.facing * dx, y: f.y - 4, vy: 0, g: 0.5 }, o));
Object.assign(DOWN_SPC, {
  nono: { name: 'Penguin Parade', desc: 'Three little MPC penguins waddle forward in a line and bump into foes', make(f) {
    return {
      dur: 20, update(f, t) {
        if (t !== 4 && t !== 8 && t !== 12) return;
        if (t === 4) capOwned(f, 'parade', 1), projs.forEach(q => { if (q.owner === f && q.kind === 'marcher') q.life = 0; });
        sfx.note((t - 4) / 4);
        dropThing(f, 22, { kind: t === 4 ? 'parade' : 'marcher', dir: f.facing, life: 200, r: 13, dmg: 8, kb: 5, growth: 0.07, ang: 50,
          upd(p) { if (!p.landed) { settle(p, 0); return; } p.vx = p.dir * 4.4; if (!hug(p, 0)) { p.landed = false; p.g = 0.5; p.vx = p.dir * 4.4; } },
          drawFn(c, p) {
            c.scale(p.dir, 1); c.rotate(Math.sin(p.t * 0.55) * 0.15);
            ell(c, -3, -1, 4, 1.8, '#f28c28'); ell(c, 4, -1, 4, 1.8, '#f28c28');
            ell(c, 0, -12, 9, 11, '#22305a'); ell(c, 2, -10, 6, 8, '#fffaf0'); ell(c, 4, -17, 1.6, 1.8, '#111');
            poly(c, [[7, -15], [12, -13.5], [7, -12]], '#f28c28'); ell(c, 2, -9, 1.8, 1.8, '#f4b41a');
          } });
      }, box: () => null, ctrl: true, cool: 60
    };
  } },
  minnie: { name: 'Cheese Wheel', desc: 'Roll a heavy wheel of cheese along the floor', make(f) {
    return {
      dur: 24, update(f, t) {
        if (t !== 8) return;
        capOwned(f, 'wheel', 1); sfx.throw();
        fx(f, { kind: 'wheel', x: f.x + f.facing * 26, y: f.y - 18, vx: f.facing * 7.5, vy: -3, g: 0.45, roll: true, life: 150, r: 16, dmg: 9, kb: 6, growth: 0.1, ang: 40,
          drawFn(c, p) { c.rotate(p.x * 0.06); ell(c, 0, 0, 16, 16, '#e9b500'); ell(c, 0, 0, 13, 13, '#ffd23f'); [[-5, -4], [4, -6], [6, 4], [-4, 6], [0, 0]].forEach(([x, y]) => ell(c, x, y, 2.2, 2, '#e9b500')); } });
      }, box: () => null, ctrl: true, cool: 40
    };
  } },
  gale: { name: 'Snowman Buddy', desc: 'Build a snowman that throws snowballs at the foe for a while', make(f) {
    return {
      dur: 30, update(f, t) {
        f.vx *= 0.7;
        if (t !== 12) return;
        capOwned(f, 'snowman', 1); noise(0.3, 0.06, 3000);
        dropThing(f, 40, { kind: 'snowman', life: 380,
          upd(p) {
            if (!p.landed) { settle(p, 0); return; }
            if (p.t % 70 !== 35) return;
            const o = nearestFoe(p.owner); if (!o || Math.abs(o.x - p.x) > 650) return;
            const d = Math.sign(o.x - p.x) || 1; p.face = d; sfx.throw();
            fx(p.owner, { x: p.x + d * 12, y: p.y - 34, vx: d * 7, vy: -3 + Math.max(-2, Math.min(2, (o.y - p.y) / 120)), g: 0.15, life: 90, r: 8, dmg: 4, kb: 3.5, growth: 0.05, ang: 40,
              drawFn(c) { ell(c, 0, 0, 7, 7, '#ffffff'); ell(c, -2, -2, 2.5, 2, '#e3ecff'); } });
          },
          drawFn(c, p) {
            if (p.life < 90 && frame % 10 < 5) c.globalAlpha = 0.5;
            c.scale(p.face || 1, 1);
            ell(c, 0, -12, 14, 12, '#ffffff'); ell(c, 0, -32, 10, 9.5, '#f7fbff'); ell(c, 0, -46, 7.5, 7, '#ffffff');
            ell(c, 2, -48, 1.2, 1.2, '#111'); ell(c, 6, -48, 1.2, 1.2, '#111'); poly(c, [[5, -45], [13, -44], [5, -43]], '#f28c28');
            c.fillStyle = '#e63946'; c.fillRect(-8, -41, 16, 3); [-28, -34].forEach(y => ell(c, 3, y, 1.3, 1.3, '#2b2d42'));
            line(c, -9, -32, -18, -40, '#7a4a22', 1.6); line(c, 9, -32, 17, -38, '#7a4a22', 1.6);
          } });
      }, box: () => null, ctrl: true, cool: 70
    };
  } },
  owen: { name: 'Owl Drop', desc: 'Rise up a little, then plummet talons-first; the landing shakes the floor', make(f) {
    return {
      dur: 90, update(f, t) {
        if (t === 1) { f.vy = f.ground ? -9 : -3; f.ground = null; sfx.up(); }
        if (t < 14) { f.vx *= 0.85; return; }
        if (t === 14) { f.vx = 0; f.vy = 25; noise(0.3, 0.06, 2000); }
        if (!this.boom && !f.ground) { f.vy = 25; if (t % 2 === 0) parts.push({ x: f.x + (Math.random() - 0.5) * 20, y: f.y - f.h, vx: 0, vy: -3, life: 12, max: 12, col: '#ffffff', size: 4, type: 'streak' }); }
        if (!this.boom && f.ground) {
          this.boom = true; this.dur = t + 16; sfx.boom(); shake = Math.max(shake, 10);
          burst(f.x, f.y, '#ffca3a', 14, 5, 4); ring(f.x, f.y - 10, '#ff924c', 90);
          fx(f, { type: 'blast', x: f.x, y: f.y - 20, life: 6, r: 80, pierce: true, landed: true, dmg: 10, kb: 10, growth: 0.14, ang: 70 });
        }
      }, box(t) { return t >= 14 && !this.boom ? { ox: 0, oy: -10, w: 62, h: 30, dmg: 9, kb: 7.5, growth: 0.11, ang: -70 } : null; }, ctrl: false, cool: 40
    };
  } },
  seahorse: { name: 'Coral Spring', desc: 'Grow a coral spring pad: Seahorse bounces high on it, foes get bounced away', make(f) {
    return {
      dur: 26, update(f, t) {
        if (t !== 8) return;
        capOwned(f, 'coral', 1); sfx.boing();
        dropThing(f, 0, { kind: 'coral', life: 420, cd: new Map(),
          upd(p) {
            if (!p.landed) { settle(p, 0); return; }
            for (const o of game.fighters) {
              if (o.dead || o.vy < 0 || Math.abs(o.x - p.x) > 26 || Math.abs(o.y - p.y) > 5 || (p.cd.get(o) || 0) > frame) continue;
              p.cd.set(o, frame + 30); p.sq = 8; sfx.boing(); ring(p.x, p.y, '#ff7b54', 36);
              if (o === p.owner) { o.vy = -17; o.ground = null; o.usedUp = false; o.helpless = false; o.jumps = o.def.airJumps; }
              else hitDirect(o, p.owner, { dmg: 4, kb: 11, growth: 0.03, ang: 88 });
            }
            if (p.sq > 0) p.sq--;
          },
          drawFn(c, p) {
            if (p.life < 90 && frame % 10 < 5) c.globalAlpha = 0.5;
            const s = 1 - (p.sq || 0) * 0.04; c.scale(1 / s, s);
            [[-14, -1.2], [-6, -0.4], [4, 0.3], [13, 1.1]].forEach(([x, a]) => { c.save(); c.translate(x * 0.6, 0); c.rotate(a * 0.5); c.fillStyle = '#ff7b54'; c.beginPath(); c.roundRect(-3, -18, 6, 18, 3); c.fill(); ell(c, 0, -18, 4, 4, '#ff9f70'); c.restore(); });
            c.fillStyle = '#ff7b54'; c.beginPath(); c.roundRect(-24, -8, 48, 8, 4); c.fill(); ell(c, 0, -8, 22, 3, '#ffb38a');
          } });
      }, box: () => null, ctrl: true, cool: 60
    };
  } },
  travelpen: { name: 'Power Nap', desc: 'A quick nap that heals up to 9%. Getting hit wakes him up', make(f) {
    return {
      dur: 90, update(f, t) {
        f.vx *= 0.7;
        if (t % 15 === 0 && f.dmg > 0) { f.dmg = Math.max(0, f.dmg - 1.5); floatText(f.x, f.y - f.h - 10, 'z', '#86b9e0'); ring(f.x, f.y - f.h / 2, '#b9e2f8', 30); }
        if (t === 1) tone(300, 0.6, 'sine', 0.04, -150);
      }, box: () => null, ctrl: false, cool: 300
    };
  } },
  cocodun: { name: 'Shell Hide', desc: 'Hide inside the coconut: nothing can hurt him, then he pops out hitting all around', make(f) {
    return {
      dur: 50, shell: t => t >= 3 && t < 36, update(f, t) {
        f.vx *= 0.6; if (!f.ground) f.vy = Math.min(f.vy, 3);
        if (t === 3) sfx.block();
        if (t === 36) { sfx.boing(); burst(f.x, f.y - 30, '#a6dc6e', 14, 4, 4); }
      }, box: t => t >= 36 && t < 41 ? { ox: 0, oy: -30, w: 96, h: 72, dmg: 8, kb: 6.5, growth: 0.09, ang: 70, both: true } : null, ctrl: false, cool: 50
    };
  } },
  bagheera: { name: 'Jungle Roar', desc: 'A mighty roar: nearby foes freeze in fear for a moment', make(f) {
    return {
      dur: 40, update(f, t) {
        f.vx *= 0.7;
        if (t !== 10) return;
        noise(0.6, 0.2, 500); tone(90, 0.6, 'sawtooth', 0.08, -30); shake = Math.max(shake, 6);
        [50, 100, 150].forEach((r, i) => setTimeout(() => ring(f.x + f.facing * 30, f.y - 34, '#d6e05a', r * 1.4), i * 80));
        for (const o of foesOf(f)) if (Math.hypot(o.x - f.x, (o.y - o.h / 2) - (f.y - 30)) < 175) hitDirect(o, f, { dmg: 2, kb: 3, ang: 45, stun: 50, stunText: 'Scared!' });
      }, box: () => null, ctrl: false, cool: 90
    };
  } }
});


;// ==================== moves10.js ====================
// ===== Down + special (part 2) =====
Object.assign(DOWN_SPC, {
  griella: { name: 'Moo-quake', desc: 'Stomp the floor: two shockwaves race along the ground in both directions', make(f) {
    return {
      dur: 38, update(f, t) {
        f.vx *= 0.7;
        if (t !== 12 || !f.ground) return;
        sfx.boom(); shake = Math.max(shake, 9); floatText(f.x, f.y - f.h - 20, 'MOOO!', '#b98f68');
        [-1, 1].forEach(d => fx(f, { x: f.x + d * 20, y: f.y - 2, vx: d * 7, landed: true, life: 42, r: 18, trap: true, pierce: true, dmg: 7, kb: 6, growth: 0.09, ang: 80,
          upd(p) { if (!hug(p, 2)) p.life = 0; else if (p.t % 2 === 0) parts.push({ x: p.x, y: p.y, vx: 0, vy: -2, life: 14, max: 14, col: '#8a5a2b', size: 4, type: 'dot' }); },
          drawFn(c, p) { c.globalAlpha = Math.min(1, p.life / 10); ell(c, 0, 0, 16, 7, '#9c6a3a'); ell(c, -4, -3, 6, 3, '#b98f68'); } }));
      }, box: () => null, ctrl: false, cool: 40
    };
  } },
  holliedee: { name: 'Green Flag', desc: 'Wave the green flag: 5 seconds of extra speed and higher jumps', make(f) {
    return {
      dur: 26, update(f, t) {
        f.vx *= 0.7;
        if (t !== 10) return;
        f.boost = 300; tone(660, 0.12, 'square', 0.05); setTimeout(() => tone(990, 0.25, 'square', 0.05), 120);
        floatText(f.x, f.y - f.h - 24, 'GO GO GO!', '#2a9d58'); ring(f.x, f.y - f.h / 2, '#2a9d58', 80);
        fx(f, { life: 24, upd: follow(f, 10, -f.h - 10), drawFn(c, p) { c.scale(p.face, 1); line(c, 0, 20, 0, -20, '#8a8f98', 2.5); c.fillStyle = '#2a9d58'; c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(12, -24 + Math.sin(p.t * 0.6) * 4, 26, -18); c.lineTo(26, -4); c.quadraticCurveTo(12, -10 + Math.sin(p.t * 0.6) * 4, 0, -6); c.fill(); } });
      }, box: () => null, ctrl: false, cool: 600
    };
  } },
  owa: { name: 'Banana Bomb', desc: 'Drop a ticking bunch of bananas: it explodes after a moment', make(f) {
    return {
      dur: 22, update(f, t) {
        if (t !== 7) return;
        capOwned(f, 'bbomb', 1); sfx.throw();
        dropThing(f, 20, { kind: 'bbomb', life: 110,
          upd(p) {
            if (!p.landed) settle(p, 0);
            if (p.life % (p.life < 40 ? 8 : 20) === 0) tone(1000, 0.04, 'square', 0.04);
            if (p.life === 1) { sfx.boom(); shake = Math.max(shake, 10); burst(p.x, p.y - 10, '#ffd23f', 20, 6, 5); ring(p.x, p.y - 10, '#ff9f1c', 90); fx(p.owner, { type: 'blast', x: p.x, y: p.y - 14, life: 6, r: 72, pierce: true, landed: true, dmg: 11, kb: 7, growth: 0.1, ang: 55 }); }
          },
          drawFn(c, p) {
            const s = p.life < 40 && frame % 8 < 4 ? 1.12 : 1; c.scale(s, s);
            [-0.6, -0.2, 0.2, 0.6].forEach(a => { c.save(); c.rotate(a); c.beginPath(); c.arc(-2, -6, 10, -Math.PI * 0.6, Math.PI * 0.35); c.strokeStyle = p.life < 40 && frame % 8 < 4 ? '#ff6b35' : '#ffd23f'; c.lineWidth = 5; c.stroke(); c.restore(); });
            ell(c, 0, -15, 3, 3, '#6a4a12'); line(c, 0, -17, 3, -24, '#6a4a12', 1.5); if (frame % 6 < 3) ell(c, 3, -25, 2, 2, '#ff9f1c');
          } });
      }, box: () => null, ctrl: true, cool: 60
    };
  } },
  mickey: { name: 'Pogo Bounce', desc: 'Bounce three times on a pogo stick, hitting whoever is underneath', make(f) {
    return {
      dur: 100, update(f, t) {
        if (t === 1) { this.b = 0; this.lastB = -99; if (!f.ground) f.vy = 9; }
        if (t === 1 && f.ground || f.ground && t - this.lastB > 6 && t > 2) {
          this.b++; this.lastB = t; f.vy = -10.5; f.ground = null; this.hit.clear(); sfx.boing(); ring(f.x, f.y, '#ffcf33', 30);
          if (this.b > 3) { f.vy = -6; this.dur = t + 12; }
        }
      }, box(t) { return t - this.lastB < 6 && this.b <= 3 ? { ox: 0, oy: -6, w: 72, h: 26, dmg: 5, kb: 5.5, growth: 0.07, ang: 75, both: true } : null; }, ctrl: true, cool: 40
    };
  } },
  sheppard: { name: 'Substitution', desc: 'Counter: if hit, he leaves a plush log behind and strikes from behind the attacker', make(f) {
    return {
      dur: 40, update(f, t) { f.vx *= 0.7; if (!f.ground) f.vy = Math.min(f.vy, 2); if (t === 3) tone(880, 0.08, 'triangle', 0.04); if (t >= 4 && t < 24 && t % 4 === 0) parts.push({ x: f.x + (Math.random() - 0.5) * 40, y: f.y - Math.random() * 50, vx: 0, vy: -0.5, life: 14, max: 14, col: '#b8b8c8', size: 3, type: 'dot' }); },
      counter(f, h, atk) {
        if (this.t < 4 || this.t >= 24) return false;
        sfx.poof(); burst(f.x, f.y - 28, '#b8b8c8', 18, 3, 7);
        fx(f, { x: f.x, y: f.y - 16, vy: -3, g: 0.4, life: 50, drawFn(c, p) { c.rotate(p.t * 0.2); c.fillStyle = '#8a5a2b'; c.beginPath(); c.roundRect(-16, -6, 32, 12, 5); c.fill(); ell(c, 16, 0, 4, 6, '#c8955c'); ell(c, 16, 0, 2, 3.5, '#8a5a2b'); } });
        floatText(f.x, f.y - f.h - 30, 'Substitution!', '#3a6fc4');
        const s = atk.facing || 1;
        f.x = atk.x - s * (atk.w / 2 + 30); f.y = atk.y; f.ground = atk.ground; f.vx = f.vy = 0; f.facing = s; f.inv = 20; f.act = null; f.cool = Math.round(50 * COOL_SCALE);
        burst(f.x, f.y - 28, '#b8b8c8', 14, 3, 6);
        hitDirect(atk, f, { dmg: 10, kb: 7, growth: 0.1, ang: 40 }, s);
        return true;
      }, box: () => null, ctrl: false, cool: 50
    };
  } },
  waddles: { name: 'Coffee Break', desc: 'Take a sip: his next hit within 5 seconds is much stronger', make(f) {
    return {
      dur: 48, update(f, t) {
        f.vx *= 0.7;
        if (t % 6 === 0) parts.push({ x: f.x + f.facing * 26, y: f.y - 60, vx: 0, vy: -1, life: 24, max: 24, col: 'rgba(255,255,255,.85)', size: 4, type: 'dot' });
        if (t === 20) tone(500, 0.2, 'sine', 0.05, -200);
        if (t === 38) { f.powerUp = 300; floatText(f.x, f.y - f.h - 24, 'Caffeinated!', '#c47a1e'); ring(f.x, f.y - f.h / 2, '#c47a1e', 60); }
      }, box: () => null, ctrl: false, cool: 360
    };
  } },
  pato: { name: 'Submarine', desc: 'Dive into the floor and swim toward the foe unseen, then pop up with an uppercut', make(f) {
    return {
      dur: 64, vanish: 44, update(f, t) {
        if (t === 1) { noise(0.3, 0.1, 1800); burst(f.x, f.y, '#9fd8f5', 14, 4, 4); fx(f, { life: 43, upd: follow(f, 0, 0), drawFn(c, p) { if (!p.owner.ground) return; line(c, 0, 0, 0, -16, '#4b5563', 3); line(c, 0, -16, 6, -16, '#4b5563', 3); ell(c, 7, -16, 2.2, 2.2, '#9fd8f5'); if (frame % 4 === 0) parts.push({ x: p.x, y: p.y, vx: -p.face, vy: -1, life: 14, max: 14, col: '#9fd8f5', size: 3, type: 'dot' }); } }); }
        if (t < 44) {
          f.inv = Math.max(f.inv, 2);
          const o = nearestFoe(f);
          f.vx = o ? Math.max(-5, Math.min(5, (o.x - f.x) * 0.08)) : 0; if (f.vx) f.facing = Math.sign(f.vx);
          if (f.ground) f.x = Math.max(f.ground.x1 + 12, Math.min(f.ground.x2 - 12, f.x));
        }
        if (t === 44) { f.vx = 0; f.vy = -11; f.ground = null; sfx.up(); burst(f.x, f.y, '#9fd8f5', 18, 5, 4); }
      }, box: t => t >= 44 && t < 52 ? { ox: 0, oy: -40, w: 56, h: 70, dmg: 10, kb: 7, growth: 0.1, ang: 85 } : null, ctrl: false, cool: 60
    };
  } }
});


;// ==================== moves11.js ====================
// ===== Down + special (part 3) =====
Object.assign(DOWN_SPC, {
  verano: { name: 'Seagull Call', desc: 'Whistle for a seagull: it swoops in from behind and flies straight through foes', make(f) {
    return {
      dur: 26, update(f, t) {
        f.vx *= 0.7;
        if (t !== 8) return;
        tone(1500, 0.12, 'sine', 0.05, 500); setTimeout(() => tone(1700, 0.15, 'sine', 0.05, 400), 150);
        fx(f, { x: f.x - f.facing * 420, y: f.y - 50, vx: f.facing * 10, life: 100, r: 16, pierce: true, dmg: 7, kb: 6, growth: 0.08, ang: 45,
          upd(p) { p.y += Math.sin(p.t * 0.15) * 1.2; },
          drawFn(c, p) { c.scale(Math.sign(p.vx), 1); const w = Math.sin(p.t * 0.5) * 9; ell(c, 0, 0, 13, 6, '#fffaf1'); poly(c, [[-4, -2], [-14, -10 - w], [6, -2]], '#e3e7ec'); poly(c, [[-4, 1], [-16, 4], [-12, -1]], '#9aa3ad'); ell(c, 11, -3, 5, 4.5, '#fffaf1'); ell(c, 13, -4, 1, 1, '#111'); poly(c, [[15, -3], [22, -2], [15, -0.5]], '#f4a261'); } });
      }, box: () => null, ctrl: true, cool: 50
    };
  } },
  rosa: { name: 'Float Party', desc: 'Pop out a flamingo float you can stand on; in the air it appears right under her', make(f) {
    return {
      dur: 20, update(f, t) {
        if (t !== 6) return;
        capOwned(f, 'pfloat', 1); sfx.boing();
        const y = f.ground ? f.y - 110 : f.y + 6;
        const p = fx(f, { kind: 'pfloat', x: f.x, y, landed: true, life: 300, drawFn(c, p) { if (p.life < 80 && frame % 10 < 5) c.globalAlpha = 0.5; c.beginPath(); c.ellipse(0, 6, 46, 10, 0, 0, Math.PI * 2); c.strokeStyle = '#ff8fab'; c.lineWidth = 10; c.stroke(); c.beginPath(); c.ellipse(0, 4, 46, 8, 0, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(38, 2); c.bezierCurveTo(50, -6, 40, -20, 47, -28); c.strokeStyle = '#ff6f91'; c.lineWidth = 5; c.stroke(); ell(c, 48, -29, 4.5, 4, '#ff6f91'); poly(c, [[51, -30], [57, -27], [51, -27]], '#2a1a0a'); } });
        p.plat = { x1: f.x - 50, x2: f.x + 50, y, temp: true, src: p };
        STAGE.all.push(p.plat);
        if (!f.ground) { f.vy = 0; f.y = y; f.ground = p.plat; f.jumps = f.def.airJumps; f.usedUp = false; f.helpless = false; }
      }, box: () => null, ctrl: true, cool: 360
    };
  } },
  platana: { name: 'Banana Split', desc: 'Drop into the splits and kick out low on both sides', make(f) {
    return {
      dur: 30, update(f, t) { f.vx *= 0.7; if (t >= 6 && t < 16) f.squash = 0.6; if (t === 7) { sfx.swing(); burst(f.x, f.y - 4, '#ffd23f', 10, 4, 3); } },
      box: t => t >= 7 && t < 14 ? { ox: 0, oy: -8, w: 132, h: 22, dmg: 9, kb: 6, growth: 0.1, ang: 35, both: true } : null, ctrl: false, cool: 30
    };
  } },
  mi: { name: 'Too Cool', desc: 'Shades on: for 3 seconds hits still do damage but cannot knock Mi back', make(f) {
    return {
      dur: 26, update(f, t) {
        f.vx *= 0.7;
        if (t !== 10) return;
        f.armor = 180; floatText(f.x, f.y - f.h - 24, 'Too cool.', '#2f9e44'); tone(220, 0.3, 'square', 0.04, -60); ring(f.x, f.y - f.h / 2, '#ef4b5c', 60);
      }, box: () => null, ctrl: false, cool: 480
    };
  } },
  peanut: { name: 'Call Mum', desc: 'Shout for mum: HollieDee belly-flops down from the sky in front of him', make(f) {
    return {
      dur: 34, update(f, t) {
        f.vx *= 0.7;
        if (t === 4) floatText(f.x, f.y - f.h - 20, 'MUUUM!', '#6b7783');
        if (t !== 14) return;
        const land = p => { if (p.done) return; p.done = true; p.life = 0; sfx.boom(); shake = Math.max(shake, 14); burst(p.x, p.y + 20, '#c9d1d9', 22, 6, 5); ring(p.x, p.y + 20, '#ffffff', 110); fx(p.owner, { type: 'blast', x: p.x, y: p.y, life: 6, r: 70, pierce: true, landed: true, dmg: 8, kb: 7, growth: 0.1, ang: 60 }); };
        fx(f, { x: f.x + f.facing * 100, y: f.y - 460, vy: 12, g: 0.5, face: f.facing, life: 70, r: 44, pierce: true, dmg: 14, kb: 7.5, growth: 0.12, ang: 70,
          upd(p) { if (settle(p, 36)) land(p); },
          drawFn(c, p) { c.scale(p.face, 1); c.rotate(1.35); c.translate(0, 46); c.scale(0.75, 0.75); drawHollieDee(c, { t: frame, run: false, air: true, atk: null, atkT: 0, hurt: false }); } });
      }, box: () => null, ctrl: false, cool: 300
    };
  } },
  ebidun: { name: 'Sushi Conveyor', desc: 'Lay down a sushi conveyor belt that carries foes away toward the edge', make(f) {
    return {
      dur: 24, update(f, t) {
        if (t !== 8) return;
        capOwned(f, 'belt', 1); noise(0.3, 0.05, 1500);
        dropThing(f, 90, { kind: 'belt', dir: f.facing, life: 330,
          upd(p) {
            if (!p.landed) { settle(p, 0); return; }
            for (const o of foesOf(p.owner)) if (o.ground && Math.abs(o.x - p.x) < 80 && Math.abs(o.y - p.y) < 3) o.x += p.dir * 2.8;
          },
          drawFn(c, p) {
            if (p.life < 80 && frame % 10 < 5) c.globalAlpha = 0.5;
            c.fillStyle = '#4b5563'; c.beginPath(); c.roundRect(-80, -8, 160, 8, 4); c.fill();
            for (let k = 0; k < 8; k++) ell(c, -70 + k * 20, -4, 3, 3, '#9aa3ad');
            for (let k = 0; k < 4; k++) { const x = ((p.t * 2.8 * p.dir + k * 40) % 160 + 160) % 160 - 80; ell(c, x, -11, 7, 4, '#ffffff'); ell(c, x, -14, 6, 2.5, k % 2 ? '#ff8c69' : '#ff6b6b'); }
          } });
      }, box: () => null, ctrl: true, cool: 60
    };
  } },
  sambammerham: { name: 'Panic Attack', desc: 'He panics! Sweat drops fly out in every direction', make(f) {
    return {
      dur: 38, update(f, t) {
        f.vx *= 0.6; if (t < 10) f.x += (Math.random() - 0.5) * 3;
        if (t !== 10) return;
        tone(900, 0.3, 'square', 0.04, -500); floatText(f.x, f.y - f.h - 20, 'AAAH!', '#7cc6f0');
        for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; fx(f, { x: f.x, y: f.y - f.h / 2, vx: Math.cos(a) * 7, vy: Math.sin(a) * 7 - 1, g: 0.15, life: 40, r: 7, dmg: 3, kb: 3.5, growth: 0.04, ang: 45, drawFn(c, p) { c.rotate(Math.atan2(p.vy, p.vx) + Math.PI / 2); c.beginPath(); c.moveTo(0, -7); c.quadraticCurveTo(5, 1, 0, 5); c.quadraticCurveTo(-5, 1, 0, -7); c.fillStyle = '#7cc6f0'; c.fill(); } }); }
      }, box: () => null, ctrl: false, cool: 45
    };
  } },
  pumpkindun: { name: 'Pumpkin Patch', desc: 'A giant pumpkin bursts out of the floor in front and launches foes upward', make(f) {
    return {
      dur: 36, update(f, t) {
        f.vx *= 0.7;
        if (t !== 10) return;
        const x = f.x + f.facing * 64, s = floorUnder(x, f.y - 4);
        if (!s || s.y - f.y > 40) return;
        sfx.boom(); shake = Math.max(shake, 7); burst(x, s.y, '#8a5a2b', 14, 4, 4);
        fx(f, { type: 'blast', x, y: s.y - 30, life: 34, r: 34, pierce: true, landed: true, dmg: 11, kb: 7.5, growth: 0.11, ang: 85,
          upd(p) { if (p.t > 8) p.r = 0; },
          drawFn(c, p) {
            const k = Math.min(1, p.t / 6); c.globalAlpha = Math.min(1, p.life / 10); c.translate(0, 30); c.scale(k, k);
            [[-20, 15], [20, 15], [-10, 17], [10, 17], [0, 18]].forEach(([lx, rx]) => { c.beginPath(); c.ellipse(lx, -30, rx, 30, 0, 0, Math.PI * 2); c.fillStyle = '#f28a24'; c.fill(); c.strokeStyle = 'rgba(150,70,10,.4)'; c.lineWidth = 1.5; c.stroke(); });
            c.fillStyle = '#7a4a22'; c.fillRect(-3, -68, 6, 10);
          } });
      }, box: () => null, ctrl: false, cool: 40
    };
  } },
  pisangdun: { name: 'Monkey Bait', desc: 'Drop a shiny banana: nearby foes are pulled toward it for 4 seconds', make(f) {
    return {
      dur: 22, update(f, t) {
        if (t !== 7) return;
        capOwned(f, 'bait', 1); sfx.throw();
        dropThing(f, 30, { kind: 'bait', life: 240,
          upd(p) {
            if (!p.landed) { settle(p, 0); return; }
            for (const o of foesOf(p.owner)) { const dx = p.x - o.x; if (Math.abs(dx) < 230 && Math.abs(dx) > 6 && Math.abs(o.y - p.y) < 120 && o.hitstun <= 0) o.x += Math.sign(dx) * 1.9; }
            if (p.t % 20 === 0) ring(p.x, p.y - 8, 'rgba(255,224,102,.9)', 120);
          },
          drawFn(c, p) { c.globalAlpha = 0.35 + 0.2 * Math.sin(p.t * 0.15); ell(c, 0, -8, 18, 14, '#fff1a6'); c.globalAlpha = 1; c.beginPath(); c.arc(0, -2, 11, Math.PI * 1.1, Math.PI * 1.95); c.strokeStyle = '#ffd23f'; c.lineWidth = 6; c.lineCap = 'round'; c.stroke(); ell(c, -10, -6, 1.6, 1.6, '#6a4a12'); ell(c, 2, -12, 2, 1, 'rgba(255,255,255,.9)'); } });
      }, box: () => null, ctrl: true, cool: 60
    };
  } },
  happyping: { name: 'Chabwick Guard', desc: 'Chabwick plants himself in front as a wall that stops projectiles and foes', make(f) {
    return {
      dur: 22, update(f, t) {
        if (t !== 6) return;
        projs.forEach(q => { if (q.owner === f && q.type === 'chab') q.life = 0; });
        sfx.poof();
        dropThing(f, 40, { type: 'chab', kind: 'guard', mat: f.mat || 0, life: 200,
          upd(p) {
            if (!p.landed) { settle(p, 0); return; }
            for (const q of projs) if (q.owner !== p.owner && q.r > 0 && !q.landed && q.type !== 'blast' && Math.abs(q.x - p.x) < 22 && q.y > p.y - 46 && q.y < p.y + 4) { q.life = 0; burst(q.x, q.y, '#ffffff', 6, 2, 3); sfx.block(); }
            for (const o of foesOf(p.owner)) if (Math.abs(o.x - p.x) < 16 + o.w / 2 && o.y > p.y - 44 && o.y - o.h < p.y) { o.x = p.x + (o.x < p.x ? -1 : 1) * (16 + o.w / 2); o.vx = 0; }
          },
          drawFn(c, p) { if (p.life < 60 && frame % 10 < 5) c.globalAlpha = 0.5; drawChabwick(c, 0, -18, 18, p.mat, p.t); } });
      }, box: () => null, ctrl: true, cool: 60
    };
  } }
});


;// ==================== moves12.js ====================
// ===== Show the side and down specials in the menus =====
{
  const base = movesHTML;
  movesHTML = function (f) {
    const html = base(f), d = f.def, K = KEYS[f.idx], k = s => `<kbd>${s}</kbd>`;
    const s = SIDE_SPC[d.id], dn = DOWN_SPC[d.id];
    const rows = (s ? `<tr><td>${k(K.l)}/${k(K.r)} + ${k(K.spc)}</td><td><b>${s.name}</b><br>${s.desc}</td></tr>` : '') +
      (dn ? `<tr><td>${k(K.d)} + ${k(K.spc)}</td><td><b>${dn.name}</b><br>${dn.desc}</td></tr>` : '');
    return html.replace('<tr class="grp"><td colspan="2">Defence & grabs</td></tr>', rows + '<tr class="grp"><td colspan="2">Defence & grabs</td></tr>');
  };
}
{
  const base = showHoverStats;
  showHoverStats = function (c, lk) {
    base(c, lk);
    const m = !lk && document.querySelector('#hoverStats .hmoves'), s = SIDE_SPC[c.id], dn = DOWN_SPC[c.id];
    if (m && (s || dn)) m.innerHTML += `<br><b>Side special:</b> ${s ? s.name : '–'}<br><b>Down special:</b> ${dn ? dn.name : '–'}`;
  };
}


;// ==================== moves13.js ====================
// ===== New neutral specials: EbiDun's chopsticks and PisangDun's mouldy smoothie =====
{ // let fighter drawings know which kind of special is happening
  const base = Fighter.prototype.pose;
  Fighter.prototype.pose = function () { const p = base.call(this); p.sub = this.act ? this.act.sub : null; return p; };
}
Object.assign(SPECIALS, {
  chopsticks(f) {
    return {
      dur: 24, update(f, t) {
        if (t !== 8) return;
        capOwned(f, 'chop', 1); tone(900, 0.06, 'triangle', 0.05); setTimeout(() => tone(700, 0.06, 'triangle', 0.05), 70);
        dropThing(f, 70, { kind: 'chop', dir: f.facing, life: 900,
          upd(p) {
            if (!p.landed) { settle(p, 0); return; }
            if (p.snap) { if (++p.snap > 14) p.life = 0; return; }
            for (const o of foesOf(p.owner)) {
              if (!o.ground || o.inv > 0 || Math.abs(o.x - p.x) > 28 || Math.abs(o.y - p.y) > 4) continue;
              p.snap = 1; tone(1300, 0.05, 'square', 0.06); noise(0.08, 0.12, 4000);
              floatText(o.x, o.y - o.h - 24, 'PINCH!', '#c8955c');
              hitDirect(o, p.owner, { dmg: 6, kb: 11, growth: 0.15, ang: 60 }, Math.sign(o.x - p.owner.x) || p.dir);
              break;
            }
          },
          drawFn(c, p) {
            if (p.life < 120 && frame % 10 < 5) c.globalAlpha = 0.45;
            const close = p.snap ? Math.min(1, p.snap / 4) : 0;
            [-1, 1].forEach(s => {
              c.save(); c.translate(s * 35 * (1 - close * 0.8), 0); c.rotate(s * (0.12 - close * 0.5));
              c.fillStyle = '#c8955c'; c.beginPath(); c.moveTo(-2.6, 0); c.lineTo(2.6, 0); c.lineTo(1.6, -52); c.lineTo(-1.6, -52); c.closePath(); c.fill();
              c.fillStyle = '#8a5a2b'; c.fillRect(-1.8, -52, 3.6, 14);
              c.restore();
            });
            ell(c, -35, 1, 6, 1.6, 'rgba(0,0,0,.15)'); ell(c, 35, 1, 6, 1.6, 'rgba(0,0,0,.15)');
          } });
      }, box: () => null, ctrl: true, cool: 40
    };
  },
  smoothie(f) {
    return {
      dur: 30, update(f, t) {
        if (!f.ground) f.vy = Math.min(f.vy, 3);
        if (t === 3) noise(0.35, 0.05, 3000);
        if (t !== 14) return;
        sfx.throw();
        fx(f, { x: f.x + f.facing * 26, y: f.y - 42, vx: f.facing * 7.5, vy: -4.5, g: 0.3, life: 100, r: 12, dmg: 6, kb: 4, growth: 0.06, ang: 40, stun: 25, stunText: 'Yuck!',
          upd(p) {
            if (p.t % 3 === 0) parts.push({ x: p.x, y: p.y + 6, vx: 0, vy: 1, life: 14, max: 14, col: '#a9b45a', size: 3, type: 'dot' });
            if (settle(p, 8)) { p.life = 0; noise(0.2, 0.1, 900); burst(p.x, p.y + 6, '#c9c46a', 12, 3, 4); burst(p.x, p.y + 6, '#6b8e23', 6, 2, 3); }
          },
          onHit(t) { burst(t.x, t.y - t.h * 0.7, '#9acd32', 10, 2, 4); },
          drawFn(c, p) {
            c.rotate(p.t * 0.1);
            c.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, r = 11 + Math.sin(k * 2.3 + p.t * 0.3) * 2.2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = '#d9cf7a'; c.fill();
            [[-4, -3, 3], [4, 2, 2.4], [-1, 5, 2], [5, -5, 1.6]].forEach(([x, y, r]) => ell(c, x, y, r, r * 0.8, '#6b8e23'));
            ell(c, -3, -6, 2.5, 1.5, 'rgba(255,255,255,.5)');
          } });
      }, box: () => null, ctrl: true, cool: 30
    };
  }
});
RANGED.add('smoothie');
{
  const eb = CHARS.find(c => c.id === 'ebidun'), pd = CHARS.find(c => c.id === 'pisangdun');
  Object.assign(eb, { special: 'chopsticks', specialName: 'Chopstick Pinch' });
  Object.assign(pd, { special: 'smoothie', specialName: 'Mouldy Smoothie' });
}

