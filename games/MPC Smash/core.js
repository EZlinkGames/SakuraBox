
;// ==================== engine.js ====================
// ===== Sound =====
let AC = null;
function ac() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { } return AC; }
function tone(f, d = 0.1, type = 'square', v = 0.05, slide = 0) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + 0.02);
}
// noise samples are made once per length and reused (3 versions each so hits don't all sound identical)
const NOISE_BUFS = {};
function noiseBuf(a, d) {
  const list = NOISE_BUFS[d] || (NOISE_BUFS[d] = []);
  if (list.length < 3) {
    const b = a.createBuffer(1, Math.max(1, Math.floor(a.sampleRate * d)), a.sampleRate), ch = b.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
    list.push(b); return b;
  }
  return list[Math.floor(Math.random() * list.length)];
}
function noise(d = 0.2, v = 0.15, freq = 1200) {
  const a = ac(); if (!a) return;
  const b = noiseBuf(a, d);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = v;
  s.buffer = b; s.connect(f).connect(g).connect(a.destination); s.start();
}
const SCALE = [523, 587, 659, 784, 880, 1047];
const sfx = {
  jump: () => tone(380, 0.12, 'triangle', 0.05, 300),
  swing: () => noise(0.08, 0.06, 2500),
  hit: (p) => { tone(160 + p * 3, 0.12, 'square', 0.07, -80); noise(0.1, 0.12, 1800); },
  ko: () => { noise(0.7, 0.3, 700); tone(90, 0.6, 'sawtooth', 0.08, -50); },
  note: (i) => tone(SCALE[i % SCALE.length], 0.25, 'triangle', 0.06),
  throw: () => tone(600, 0.08, 'triangle', 0.04, -200),
  boom: () => { noise(0.35, 0.22, 900); tone(120, 0.25, 'square', 0.05, -60); },
  count: (hi) => tone(hi ? 880 : 440, hi ? 0.45 : 0.18, 'square', 0.05),
  charge: (t) => tone(180 + t * 9, 0.07, 'sawtooth', 0.025),
  smash: (k) => { noise(0.25, 0.12 + k * 0.1, 1400); tone(140, 0.3, 'square', 0.05 + k * 0.03, -90); },
  boing: () => tone(250, 0.3, 'sine', 0.08, 700),
  poof: () => noise(0.25, 0.1, 600),
  block: () => tone(900, 0.08, 'sine', 0.06, -300),
  shieldBreak: () => { tone(1200, 0.5, 'square', 0.05, -1000); noise(0.4, 0.15, 3000); },
  grab: () => tone(220, 0.1, 'square', 0.05, 120),
  up: () => tone(300, 0.25, 'triangle', 0.05, 600)
};

// ===== Particles & projectiles =====
let parts = [], projs = [], shake = 0, hitstop = 0, frame = 0;
function burst(x, y, col, n, spd, size) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = spd * (0.3 + Math.random());
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 30 + Math.random() * 20, max: 50, col, size: size * (0.5 + Math.random()), type: 'dot' });
  }
}
function ring(x, y, col, r) { parts.push({ x, y, life: 18, max: 18, col, r, type: 'ring' }); }
function floatText(x, y, txt, col) { parts.push({ x, y, vy: -1.2, vx: 0, life: 45, max: 45, txt, col, type: 'text' }); }

function addProj(o) { projs.push(Object.assign({ t: 0, life: 120, g: 0, r: 12, pierce: false, hitSet: new Set() }, o)); }

// ===== Specials =====
const SPECIALS = {
  slide(f) {
    sfx.swing();
    return {
      dur: 36, update(f, t) {
        if (t < 6) f.vx *= 0.7;
        else if (t < 28) { f.vx = f.facing * 11 * (1 - (t - 6) / 45); if (!f.ground) f.vy = Math.min(f.vy, 2.5); }
        else f.vx *= 0.8;
      },
      box: t => t >= 6 && t < 28 ? { ox: 16, oy: -16, w: 64, h: 30, dmg: 9, kb: 6, growth: 0.1, ang: 32 } : null, slide: true, ctrl: false
    };
  },
  cheese(f) {
    return {
      dur: 22, update(f, t) {
        if (t === 6) {
          if (projs.filter(p => p.owner === f && p.type === 'cheese').length < 2) {
            sfx.throw(); addProj({ type: 'cheese', owner: f, x: f.x + f.facing * 22, y: f.y - 30, vx: f.facing * 9.5, vy: -2, g: 0.12, r: 11, dmg: 6, kb: 4, growth: 0.07, ang: 30, life: 90 });
          }
        }
        if (!f.ground) f.vy = Math.min(f.vy, 4);
      }, box: () => null, ctrl: true
    };
  },
  present(f) {
    return {
      dur: 26, update(f, t) {
        if (t === 8) { sfx.throw(); addProj({ type: 'present', owner: f, x: f.x + f.facing * 20, y: f.y - 40, vx: f.facing * 6.5, vy: -8, g: 0.38, r: 13, dmg: 4, kb: 3, growth: 0.05, ang: 45, life: 150 }); }
      }, box: () => null, ctrl: true, cool: 50
    };
  },
  gust(f) {
    return {
      dur: 42, update(f, t) {
        f.vx *= 0.85; if (!f.ground) f.vy = Math.min(f.vy, 1.5);
        if (t === 10) { sfx.boom(); }
        if (t >= 10 && t < 28 && t % 2 === 0) parts.push({ x: f.x + f.facing * 30, y: f.y - 20 - Math.random() * 40, vx: f.facing * (9 + Math.random() * 4), vy: 0, life: 18, max: 18, col: OWEN_BANDS[(t / 2) % 6 | 0], size: 4, type: 'streak' });
      },
      box: t => t >= 10 && t < 26 ? { ox: 80, oy: -38, w: 120, h: 84, dmg: 5, kb: 9.5, growth: 0.05, ang: 18 } : null, ctrl: false, cool: 30
    };
  },
  notes(f) {
    return {
      dur: 36, update(f, t) {
        if (t === 6 || t === 14 || t === 22) {
          const i = (t - 6) / 8; sfx.note(i * 2 + (frame % 2));
          addProj({ type: 'note', owner: f, x: f.x + f.facing * 24, y: f.y - 46, baseY: f.y - 46, vx: f.facing * 7.5, vy: 0, r: 11, dmg: 4, kb: 3.5, growth: 0.06, ang: 40, life: 70, phase: i * 2, col: ['#7b5cff', '#2ec4b6', '#ff7b54'][i] });
        }
        if (!f.ground) f.vy = Math.min(f.vy, 2.5);
      }, box: () => null, ctrl: true, cool: 20
    };
  },
  cubes(f) {
    return {
      dur: 30, update(f, t) {
        if (t === 8) {
          sfx.throw();
          addProj({ type: 'plate', owner: f, x: f.x + f.facing * 22, y: f.y - 30, vx: f.facing * 8.5, vy: 0, g: 0.04, r: 14, dmg: 5, kb: 4.5, growth: 0.08, ang: 35, life: 80 });
          for (let i = 0; i < 4; i++) addProj({ type: 'cube', owner: f, x: f.x + f.facing * 20, y: f.y - 34, vx: f.facing * (3 + i * 1.6), vy: -6 - i * 0.8, g: 0.35, r: 7, dmg: 3, kb: 3, growth: 0.04, ang: 45, life: 90, spin: i });
        }
        if (!f.ground) f.vy = Math.min(f.vy, 3);
      }, box: () => null, ctrl: true, cool: 45
    };
  },
  shuriken(f) {
    return {
      dur: 16, update(f, t) {
        if (t === 4) { sfx.throw(); addProj({ type: 'shuriken', owner: f, x: f.x + f.facing * 24, y: f.y - 36, vx: f.facing * 13, vy: 0, r: 9, dmg: 4, kb: 3, growth: 0.05, ang: 25, life: 60 }); }
      }, box: () => null, ctrl: true, cool: 18
    };
  }
};
const UPS = {
  rally(f) {
    return { dur: 30, update(f, t) { if (t === 4) { sfx.up(); f.vy = -15.5; f.vx = f.facing * 2.5; } }, box: t => t >= 4 && t < 16 ? { ox: 0, oy: -44, w: 58, h: 62, dmg: 6, kb: 6, growth: 0.08, ang: 80 } : null, ctrl: true };
  },
  bow(f) {
    sfx.up();
    return { dur: 42, update(f, t) { if (t > 2 && t < 34) f.vy = -7.6; }, box: t => t > 2 && t < 34 && t % 8 < 2 ? { ox: 0, oy: -50, w: 50, h: 40, dmg: 2, kb: 3, growth: 0.02, ang: 85 } : null, ctrl: true, multi: 8 };
  },
  cane(f) {
    return { dur: 30, update(f, t) { if (t === 5) { sfx.up(); f.vy = -16; f.vx = f.facing * 5; } }, box: t => t >= 5 && t < 15 ? { ox: 10, oy: -50, w: 52, h: 56, dmg: 8, kb: 6, growth: 0.09, ang: 70 } : null, ctrl: true };
  },
  twister(f) {
    return { dur: 34, update(f, t) { if (t === 6) { sfx.up(); f.vy = -13.5; } }, box: t => t >= 6 && t < 22 ? { ox: 0, oy: -40, w: 110, h: 90, dmg: 9, kb: 6.5, growth: 0.09, ang: 75 } : null, ctrl: true };
  },
  bubble(f) {
    return {
      dur: 50, update(f, t) {
        if (t < 40) { f.vy = -6; }
        if (t === 1) sfx.up();
        if (t === 40) { sfx.note(5); burst(f.x, f.y - 40, '#bde0fe', 14, 4, 4); }
      }, box: t => t >= 40 && t < 45 ? { ox: 0, oy: -38, w: 96, h: 96, dmg: 8, kb: 7, growth: 0.1, ang: 70 } : null, ctrl: true, bubble: true
    };
  },
  spring(f) {
    return { dur: 28, update(f, t) { if (t === 3) { sfx.boing(); f.vy = -17; ring(f.x, f.y, '#ffcf33', 30); } }, box: t => t >= 3 && t < 12 ? { ox: 0, oy: -12, w: 46, h: 32, dmg: 7, kb: 6, growth: 0.09, ang: 80 } : null, ctrl: true, kick: 'up' };
  },
  smoke(f) {
    return {
      dur: 30, vanish: 10, update(f, t) {
        if (t === 1) { sfx.poof(); burst(f.x, f.y - 30, '#b8b8c8', 18, 3, 7); }
        if (t < 10) { f.vx = 0; f.vy = 0; f.inv = Math.max(f.inv, 2); }
        if (t === 10) { f.x += f.facing * 110; f.y -= 170; f.vy = -3; sfx.poof(); burst(f.x, f.y - 30, '#b8b8c8', 18, 3, 7); }
      }, box: t => t >= 10 && t < 16 ? { ox: 0, oy: -30, w: 72, h: 72, dmg: 7, kb: 6, growth: 0.09, ang: 70 } : null, ctrl: true
    };
  }
};

const THROWS = {
  fwd: { dmg: 8, kb: 6.5, growth: 0.11, ang: 40 }, back: { dmg: 10, kb: 7, growth: 0.12, ang: 42 },
  up: { dmg: 7, kb: 7, growth: 0.12, ang: 90 }, down: { dmg: 6, kb: 5.5, growth: 0.08, ang: 75 }
};
function makeSmash(f, dir, k) {
  const base = f.def.atk[dir === 'up' ? 'up' : 'side'], m = 1 + k, ds = dir === 'dsmash';
  const b = {
    ox: ds ? 0 : base.ox * 1.15, oy: ds ? -14 : base.oy, w: ds ? f.w + base.w * 1.6 : base.w * 1.3, h: ds ? 34 : base.h * 1.3,
    dmg: Math.round(base.dmg * 1.4 * m), kb: base.kb + 2 + k * 2, growth: base.growth * (1.2 + k * 0.35), ang: dir === 'up' ? 88 : ds ? 25 : 38, both: ds
  };
  sfx.smash(k);
  return { kind: dir === 'up' ? 'up' : 'side', t: 0, dur: 31, hit: new Set(), smash: true, k, ctrl: false, air: !f.ground, box: t => t >= 5 && t < 11 ? b : null };
}

// ===== Fighter =====
// every special's cooldown is multiplied by this (0.5 = half as long, for a faster game; 1 = the original timings)
const COOL_SCALE = 0.5;
class Fighter {
  constructor(def, idx, stocks, bot, skin) {
    Object.assign(this, { def, idx, stocks, bot, skin: skin || 0, dmg: 0, kos: 0, dealt: 0, falls: 0 });
    this.reset(true);
  }
  reset(first) {
    const m = STAGE.main;
    this.x = first ? (this.idx === 0 ? m.x1 + 210 : m.x2 - 210) : STAGE.cx; this.y = first ? m.y : m.y - 390;
    this.vx = 0; this.vy = 0; this.facing = this.idx === 0 ? 1 : -1;
    this.ground = first ? m : null; this.jumps = this.def.airJumps;
    this.act = null; this.hitstun = 0; this.lag = 0; this.usedUp = false; this.helpless = false;
    this.inv = first ? 0 : 120; this.hold = first ? 0 : 90; this.cool = 0; this.drop = 0;
    this.dead = false; this.respawn = 0; this.squash = 1; this.spin = 0; this.shakeDmg = 0;
    this.shieldHp = 100; this.shielding = false; this.stun = 0; this.grabbing = null; this.grabbedBy = null; this.grabT = 0; this.pummelT = 0;
  }
  startGrab(t) {
    if (t.shielding) floatText(t.x, t.y - t.h - 24, 'SHIELD GRAB!', '#ffd23f');
    this.act = null; this.grabbing = t; this.grabT = 100; this.vx = 0;
    t.grabbedBy = this; t.act = null; t.shielding = false; t.hitstun = 0; t.stun = 0; t.vx = t.vy = 0; t.facing = -this.facing;
    sfx.grab(); ring(t.x, t.y - t.h / 2, '#ffffff', 30);
  }
  release() { if (this.grabbing) { this.grabbing.grabbedBy = null; this.grabbing = null; } }
  updateGrab(inp) {
    const t = this.grabbing; this.vx = 0;
    t.x = this.x + this.facing * (this.w / 2 + t.w / 2 - 4); t.y = this.y; t.vx = t.vy = 0; t.ground = this.ground;
    this.grabT--; if (this.pummelT > 0) this.pummelT--;
    let dir = null;
    if (inp.jumpP) dir = 'up'; else if (inp.downP) dir = 'down';
    else if (inp.lP) dir = this.facing < 0 ? 'fwd' : 'back'; else if (inp.rP) dir = this.facing > 0 ? 'fwd' : 'back';
    if (!dir && inp.atkP && this.pummelT === 0) { // pummel
      t.dmg += 1.5; this.dealt += 1.5; t.shakeDmg = 8; this.pummelT = 10;
      burst(t.x, t.y - t.h / 2, this.def.accent, 5, 2, 3); sfx.hit(2);
    }
    if (dir) {
      this.release();
      if (dir === 'back') this.facing = -this.facing;
      applyHit(t, THROWS[dir], this, this.facing);
      this.act = { kind: dir === 'up' ? 'up' : 'side', t: 0, dur: 16, hit: new Set(), ctrl: false, box: () => null };
    } else if (this.grabT <= 0) { // they wriggled free
      this.release(); t.vx = this.facing * 5; t.hitstun = 12; this.vx = -this.facing * 3; this.lag = 8;
    }
  }
  breakShield() {
    this.shielding = false; this.shieldHp = 35; this.stun = 180; this.vy = -9; this.ground = null;
    burst(this.x, this.y - this.h / 2, '#9be7ff', 24, 6, 5); ring(this.x, this.y - this.h / 2, '#ffffff', 80);
    sfx.shieldBreak(); shake = Math.max(shake, 12); floatText(this.x, this.y - this.h - 20, 'KNOCKED OUT!', '#9be7ff');
  }
  get w() { return this.def.w; } get h() { return this.def.h; }
  update(inp) {
    const d = this.def;
    if (this.dead) { if (this.stocks > 0 && --this.respawn <= 0) { this.reset(false); this.dmg = 0; } return; }
    if (this.inv > 0) this.inv--;
    if (this.cool > 0) this.cool--;
    if (this.shakeDmg > 0) this.shakeDmg--;
    this.squash += (1 - this.squash) * 0.2;
    if (this.lag > 0) { this.lag--; return; }
    if (this.hold > 0) { // respawn platform
      this.hold--; this.vx = this.vy = 0;
      if (inp.l || inp.r || inp.jumpP || inp.downP || inp.atkP || inp.spcP || inp.smashP) this.hold = 0;
      else return;
    }
    const grav = d.fall * (STAGE.grav || 1);
    if (this.grabbedBy) { // held: mash buttons to escape sooner
      if (inp.atkP || inp.spcP || inp.jumpP || inp.lP || inp.rP || inp.downP || inp.grabP) this.grabbedBy.grabT -= 5;
      return;
    }
    if (this.hitstun > 0) {
      this.hitstun--; this.spin += this.vx * 0.02;
      this.vy += grav; this.vx *= 0.985;
      if (this.vy > 15) this.vy = 15;
      this.move(inp); return;
    }
    this.spin = 0;
    if (this.stun > 0) { // dizzy after a shield break
      this.stun--; this.vx *= 0.8; if (!this.ground) this.vy += grav;
      this.move(inp); return;
    }
    if (this.grabbing) { this.updateGrab(inp); return; }
    const dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
    // shield: hold to block; it shrinks little by little and breaks if it runs out
    if (!this.shielding) this.shieldHp = Math.min(100, this.shieldHp + 0.15);
    if (inp.shield && this.ground && !this.act && !this.helpless) {
      this.shielding = true; this.shieldHp -= 0.32; this.vx *= 0.7;
      if (this.shieldHp <= 0) { this.breakShield(); return; }
      if (inp.grabP || inp.jumpP) this.shielding = false; // shield-grab or jump out of shield
      else { this.move(inp); return; }
    } else this.shielding = false;
    // air dodge: shield in the air
    if (inp.shieldP && !this.ground && !this.act && !this.helpless && !this.usedDodge) {
      const dy = (inp.d ? 1 : 0) - (inp.u ? 1 : 0), len = Math.hypot(dir, dy);
      this.usedDodge = true; this.inv = Math.max(this.inv, 18);
      if (len) { this.vx = dir / len * 9; this.vy = dy / len * 9; } else { this.vx *= 0.3; this.vy = Math.min(this.vy, 0) * 0.3; }
      this.act = { kind: 'dodge', t: 0, dur: 28, air: true, hit: new Set(), ctrl: false, box: () => null, update(f, t) { if (t < 16) { f.vx *= 0.9; f.vy *= 0.9; } } };
      burst(this.x, this.y - this.h / 2, '#ffffff', 10, 3, 4); noise(0.12, 0.05, 3000);
    }
    if (this.act && this.act.kind === 'charge') {
      // smash attack: charge while the key is held, release to strike
      const a = this.act; a.t++;
      if (inp.u) a.dir = 'up'; else if (inp.d) a.dir = 'dsmash'; else if (dir) { a.dir = 'side'; this.facing = dir; }
      a.charge = Math.min(60, a.t);
      if (a.t % 6 === 0 && a.t <= 60) sfx.charge(a.t);
      if (a.t % 4 === 0) parts.push({ x: this.x + (Math.random() - 0.5) * this.w * 1.6, y: this.y - Math.random() * this.h, vx: 0, vy: -1.5, life: 16, max: 16, col: a.t >= 60 ? '#ffffff' : d.accent, size: 3 + a.charge / 15, type: 'dot' });
      if (!inp.smash || a.t >= 100) this.act = makeSmash(this, a.dir, a.charge / 60);
    } else if (this.act) {
      const a = this.act; a.t++;
      if (a.update) a.update(this, a.t);
      if (a.multi && a.t % a.multi === 0) a.hit.clear();
      if (a.t >= a.dur) {
        this.act = null;
        if (a.isUp && !this.ground) this.helpless = true;
        if (a.cool) this.cool = Math.round(a.cool * COOL_SCALE);
      }
    }
    const canAct = !this.act;
    // horizontal
    if (this.ground) {
      if (canAct) {
        this.vx += (dir * d.speed - this.vx) * 0.28;
        if (dir) this.facing = dir;
      } else if (!this.act.slide) this.vx *= 0.8;
    } else if (canAct || this.act.ctrl) {
      const cap = this.helpless ? d.airSpeed * 0.6 : d.airSpeed;
      if (dir) { if (Math.abs(this.vx + dir * 0.5) <= cap || Math.sign(dir) !== Math.sign(this.vx)) this.vx += dir * 0.5; }
      else this.vx *= 0.96;
      if (Math.abs(this.vx) > cap + 0.5) this.vx *= 0.97;
    }
    // jumping
    if (inp.jumpP && canAct && !this.helpless) {
      if (this.ground) { this.vy = -d.jump; this.ground = null; this.squash = 1.25; sfx.jump(); }
      else if (this.jumps > 0) { this.jumps--; this.vy = -d.jump * 0.92; this.squash = 1.2; sfx.jump(); ring(this.x, this.y, 'rgba(255,255,255,.8)', 22); if (dir) this.vx = dir * d.airSpeed; }
    }
    if (inp.downP && this.ground && !this.ground.solid) { this.ground = null; this.drop = 10; this.y += 2; }
    // attacks: neutral jab, left/right side attack, up, down (air), smash (charge)
    if (inp.grabP && canAct && !this.helpless && this.ground) {
      if (dir) this.facing = dir;
      const gw = this.w / 2 + 16, gh = this.h * 0.7;
      this.act = { kind: 'grab', t: 0, dur: 28, hit: new Set(), ctrl: false, box: t => t >= 4 && t < 9 ? { ox: gw, oy: -this.h * 0.5, w: 36, h: gh, grab: true } : null };
      sfx.swing();
    } else if (inp.smashP && canAct && !this.helpless) {
      if (dir) this.facing = dir;
      this.act = { kind: 'charge', t: 0, dur: 1e9, hit: new Set(), ctrl: false, charge: 0, dir: inp.u ? 'up' : inp.d ? 'dsmash' : 'side', box: () => null };
    } else if (inp.atkP && canAct && !this.helpless) {
      const type = inp.u ? 'up' : (inp.d && !this.ground ? 'down' : dir ? 'side' : 'fwd');
      if (dir) this.facing = dir;
      const ad = d.atk[type];
      if (type === 'side' && this.ground) this.vx = dir * 9;
      this.act = { kind: type, t: 0, dur: ad.start + ad.active + ad.end, air: !this.ground, hit: new Set(), ctrl: true, box: t => t >= ad.start && t < ad.start + ad.active ? ad : null };
      setTimeout(sfx.swing, 0);
    } else if (inp.spcP && canAct && !this.helpless && this.cool === 0) {
      if (dir) this.facing = dir;
      if (inp.u) {
        if (!this.usedUp) { this.usedUp = true; this.act = Object.assign(UPS[d.upSpecial](this), { kind: 'upspc', t: 0, hit: new Set(), isUp: true }); this.ground = null; }
      } else if (inp.d && typeof DOWN_SPC !== 'undefined' && DOWN_SPC[d.id]) this.act = Object.assign(DOWN_SPC[d.id].make(this), { kind: 'spc', sub: 'down', t: 0, hit: new Set() });
      else if (dir && typeof SIDE_SPC !== 'undefined' && SIDE_SPC[d.id]) {
        if (!this.usedSide) { if (!this.ground) this.usedSide = true; this.act = Object.assign(SIDE_SPC[d.id].make(this), { kind: 'spc', sub: 'side', t: 0, hit: new Set() }); }
      } else this.act = Object.assign(SPECIALS[d.special](this), { kind: 'spc', t: 0, hit: new Set() });
    }
    // gravity
    if (!this.ground) {
      this.vy += this.helpless ? grav * 0.8 : grav;
      const maxF = inp.d && this.vy > 0 && !this.act ? 15 : 11;
      if (inp.d && this.vy > 0 && !this.act) this.vy = Math.max(this.vy, 10);
      if (this.vy > maxF) this.vy = maxF;
    }
    this.move(inp);
  }
  move(inp) {
    const prevY = this.y, hw = this.w / 2;
    if (this.drop > 0) this.drop--;
    if (this.ground) {
      const g = this.ground;
      if (this.vy < 0 || this.x < g.x1 - hw * 0.3 || this.x > g.x2 + hw * 0.3) this.ground = null;
      else { this.y = g.y; this.vy = Math.min(0, this.vy); }
    }
    this.x += this.vx; this.y += this.vy;
    if (!this.ground && this.vy >= 0) {
      for (const p of STAGE.all) {
        if (!p.solid && (this.drop > 0 || (this.hitstun > 0 && inp.d))) continue;
        if (this.x > p.x1 - hw * 0.3 && this.x < p.x2 + hw * 0.3 && prevY <= p.y + 0.5 && this.y >= p.y) { this.land(p); break; }
      }
    }
    const m = STAGE.main;
    if (this.y > m.y + 1 && this.y - this.h < m.bottom && this.x + hw > m.x1 && this.x - hw < m.x2) {
      if (prevY - this.h >= m.bottom - 1 && this.vy < 0) { this.y = m.bottom + this.h; this.vy = 0; }
      else if (this.x < STAGE.cx) { this.x = m.x1 - hw; this.vx = Math.min(0, this.vx); }
      else { this.x = m.x2 + hw; this.vx = Math.max(0, this.vx); }
    }
    const b = STAGE.blast;
    if (this.x < b.l || this.x > b.r || this.y > b.b || this.y < b.t) this.ko();
  }
  land(p) {
    if (this.hitstun > 0 && this.vy > 9) { this.vy = -this.vy * 0.35; this.y = p.y - 1; burst(this.x, p.y, '#ffffff', 6, 3, 3); return; }
    this.ground = p; this.y = p.y; this.vy = 0; this.jumps = this.def.airJumps;
    this.squash = 0.78; this.usedDodge = false; this.usedSide = false;
    const keepUp = this.act && this.act.isUp && this.act.t <= 8;
    if (!keepUp) { this.usedUp = false; this.helpless = false; }
    if (this.act && this.act.isUp && !keepUp) this.act = null;
    if (this.act && this.act.air) { this.act = null; this.lag = 5; }
  }
  ko() {
    if (this.dead) return;
    this.release(); if (this.grabbedBy) this.grabbedBy.release();
    this.shielding = false; this.stun = 0;
    this.dead = true; this.stocks--; this.falls++; this.respawn = 80; this.act = null; this.hitstun = 0;
    const cx = Math.max(-60, Math.min(W + 60, this.x)), cy = Math.max(-40, Math.min(H + 40, this.y));
    burst(cx, cy, this.def.color, 40, 9, 6); burst(cx, cy, this.def.accent, 30, 7, 5); ring(cx, cy, this.def.accent, 140);
    shake = 22; sfx.ko();
    if (this.lastHitBy) this.lastHitBy.kos++;
    this.lastHitBy = null;
  }
  hurtbox() { return { x: this.x - this.w / 2, y: this.y - this.h, w: this.w, h: this.h }; }
  pose() {
    return { t: frame + this.idx * 37, run: !!this.ground && Math.abs(this.vx) > 1 && !this.act, air: !this.ground, atk: this.grabbing ? (this.pummelT > 4 ? 'fwd' : 'grab') : this.act ? this.act.kind : null, atkT: this.act ? this.act.t : 0, hurt: this.hitstun > 0 || !!this.grabbedBy || this.stun > 0, mat: this.mat, chabOut: this.def.special === 'material' && projs.some(q => q.owner === this && q.type === 'chab'), slide: this.act && this.act.slide };
  }
}

function boxWorld(f, b) { return { x: f.x + b.ox * f.facing - b.w / 2, y: f.y + b.oy - b.h / 2, w: b.w, h: b.h }; }
function overlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

function applyHit(t, h, atk, dirX) {
  if (t.shielding) { // blocked
    t.shieldHp -= h.dmg * 1.7; t.lag = 4; atk.lag = Math.max(atk.lag, 4);
    t.vx = (dirX || 1) * Math.min(6, 1.5 + h.dmg * 0.25);
    ring(t.x, t.y - t.h / 2, '#9be7ff', 40); sfx.block();
    if (t.shieldHp <= 0) t.breakShield();
    return;
  }
  t.release(); if (atk.grabbing === t) atk.release();
  t.dmg = Math.min(999, t.dmg + h.dmg); atk.dealt += h.dmg; t.lastHitBy = atk;
  const kb = (h.kb + t.dmg * h.growth) / Math.pow(t.def.weight, 0.6);
  const a = h.ang * Math.PI / 180;
  t.vx = Math.cos(a) * kb * (dirX || 1); t.vy = -Math.sin(a) * kb;
  if (t.vy < 0) t.ground = null;
  t.hitstun = Math.floor(kb * 1.7) + 4; t.act = null; t.usedUp = false; t.helpless = false; t.hold = 0; t.stun = 0; t.shielding = false; t.usedDodge = false;
  if (h.stun) { t.hitstun = 4; t.stun = h.stun; t.vx *= 0.3; floatText(t.x, t.y - t.h - 30, h.stunText || 'Dizzy!', '#7b5cff'); }
  const lag = Math.min(12, 3 + Math.floor(h.dmg * 0.4));
  t.lag = lag; atk.lag = Math.max(atk.lag, lag); t.shakeDmg = 14;
  const hx = t.x, hy = t.y - t.h / 2;
  burst(hx, hy, atk.def.accent, 10 + h.dmg, 4 + kb * 0.2, 4); ring(hx, hy, '#ffffff', 26 + kb * 2);
  shake = Math.max(shake, Math.min(16, kb * 0.6)); sfx.hit(kb);
}

// ===== Bot =====
class Bot {
  constructor(f, level) { this.f = f; this.lv = level; this.react = [26, 13, 5][level]; this.timer = 0; this.hold = 0; this.jcd = 0; this.queue = {}; this.flipped = false; }
  think(o) {
    const f = this.f, M = STAGE.main, inp = { l: 0, r: 0, u: 0, d: 0, jumpP: 0, atkP: 0, spcP: 0, downP: 0 };
    if (this.jcd > 0) this.jcd--;
    if (f.dead || f.hold > 0 && Math.random() > 0.02) return inp;
    if (f.grabbedBy) { if (Math.random() < [0.08, 0.25, 0.5][this.lv]) inp.atkP = 1; return inp; }
    if (f.grabbing) { // pummel a bit, then throw toward the closest edge (or up at high %)
      if (f.grabT < 100 - this.react * 2) {
        if (o.dmg > 110 && Math.random() < 0.5) inp.jumpP = 1;
        else if (f.x < STAGE.cx) inp.lP = 1; else inp.rP = 1;
      } else if (Math.random() < 0.15) inp.atkP = 1;
      return inp;
    }
    if (this.shieldT > 0) { this.shieldT--; inp.shield = 1; if (o.shielding === false && !o.act && this.shieldT < 8 && Math.random() < 0.3) { inp.grabP = 1; this.shieldT = 0; } return inp; }
    if (o.def.special === 'cubes' && f.hitstun === 0) {
      // extra wary of Mickey's cheese platter: jump over it, air dodge through it, or block it
      const skill = [0.55, 0.8, 0.95][this.lv];
      const threat = projs.find(p => p.owner === o && (p.type === 'plate' || p.type === 'cube') && Math.sign(f.x - p.x) === Math.sign(p.vx || 1) && Math.abs(f.x - p.x) < 190 && Math.abs((f.y - f.h / 2) - p.y) < 90);
      const windup = o.act && o.act.kind === 'spc' && o.act.t < 8 && Math.sign(f.x - o.x) === o.facing && Math.abs(f.x - o.x) < 480;
      if ((threat || windup) && (this.dodgeCd || 0) <= 0 && Math.random() < skill) {
        this.dodgeCd = 30;
        const away = Math.sign(f.x - o.x) || 1;
        if (!f.ground && !f.usedDodge) { inp.shieldP = 1; inp.u = 1; inp.l = away < 0; inp.r = away > 0; }
        else if (f.ground && (windup || Math.random() < 0.65)) { inp.jumpP = 1; inp.l = away < 0; inp.r = away > 0; }
        else if (f.ground) { this.shieldT = 22; inp.shield = 1; }
        else if (f.jumps > 0) inp.jumpP = 1;
        return inp;
      }
      if (this.dodgeCd > 0) this.dodgeCd--;
      if (f.ground && !threat && Math.abs(o.x - f.x) > 220 && Math.abs(o.y - f.y) < 60 && Math.random() < 0.02 * (this.lv + 1)) { inp.jumpP = 1; return inp; } // don't stand in the line of fire
    }
    {
      // react to an incoming attack by shielding
      const ddx = Math.abs(o.x - f.x), ddy = Math.abs(o.y - f.y);
      if (f.ground && o.act && o.act.box && o.act.t < 6 && ddx < 140 && ddy < 70 && f.shieldHp > 30 && Math.random() < [0.03, 0.12, 0.3][this.lv]) {
        this.shieldT = 14 + Math.floor(Math.random() * 10); inp.shield = 1; return inp;
      }
    }
    if (this.smashT > 0) { this.smashT--; inp.smash = this.smashT > 0; return inp; }
    // recover to stage
    const off = f.x < M.x1 + 5 || f.x > M.x2 - 5;
    if (!f.ground && (off && f.y > M.y - 140 || f.y > M.y)) {
      if (f.x < STAGE.cx) inp.r = 1; else inp.l = 1;
      if (f.vy > -1 && f.hitstun === 0) {
        if (f.jumps > 0 && this.jcd === 0) { inp.jumpP = 1; this.jcd = this.lv === 0 ? 24 : 14; }
        else if (!f.usedUp && f.y > M.y - 40) { inp.u = 1; inp.spcP = 1; }
      }
      return inp;
    }
    Object.assign(inp, { l: this.hold < 0, r: this.hold > 0 });
    if (--this.timer > 0) return inp;
    this.timer = this.react + Math.floor(Math.random() * this.react);
    if (o.dead) { this.hold = Math.sign(STAGE.cx - f.x) * (Math.abs(STAGE.cx - f.x) > 60); inp.l = this.hold < 0; inp.r = this.hold > 0; return inp; }
    const dx = o.x - f.x, dy = (o.y - o.h / 2) - (f.y - f.h / 2), adx = Math.abs(dx), face = Math.sign(dx) || 1;
    const range = 40 + f.w * 0.6 + (f.def.id === 'owen' ? 20 : 0);
    if (this.lv === 0 && Math.random() < 0.3) { this.hold = 0; inp.l = inp.r = 0; return inp; }
    if (o.inv > 0 && adx < 200 && Math.random() < 0.6) { this.hold = -face; inp.l = this.hold < 0; inp.r = this.hold > 0; return inp; }
    if (adx < range * 1.2 && Math.abs(dy) < 55 && f.ground && o.dmg > 70 && f.cool === 0 && Math.random() < [0.08, 0.25, 0.4][this.lv]) {
      // charged smash on a high-percent target
      this.hold = 0; inp.l = face < 0; inp.r = face > 0; inp.u = dy < -30; inp.smashP = 1; inp.smash = 1;
      this.smashT = [30, 20, 10][this.lv] + Math.floor(Math.random() * 20);
      return inp;
    }
    if (adx < range && Math.abs(dy) < 55) {
      this.hold = 0;
      if (f.ground && o.ground && (o.shielding || Math.random() < 0.12)) { inp.l = face < 0; inp.r = face > 0; inp.grabP = 1; return inp; }
      if (adx > range * 0.55 || Math.random() < 0.5) { inp.l = face < 0; inp.r = face > 0; }
      if (dy < -30) inp.u = 1;
      if (f.def.id === 'owen' && Math.random() < 0.25 && o.dmg > 60) inp.spcP = 1; else inp.atkP = 1;
      this.timer = Math.max(4, this.react - 2);
      return inp;
    }
    if (!f.ground && adx < 40 && dy > 15 && dy < 110) { inp.d = 1; inp.atkP = 1; return inp; }
    if (adx < range * 1.4 && dy < -40 && dy > -140) { inp.u = 1; inp.atkP = Math.random() < 0.5; inp.jumpP = f.ground && !inp.atkP; }
    const sp = f.def.special, roll = Math.random() < [0.15, 0.3, 0.45][this.lv];
    if (roll && Math.abs(dy) < 70 && f.cool === 0 && (RANGED.has(sp) && adx > 160 && adx < 560 || DASH.has(sp) && adx < 280 && adx > 80 && f.ground)) {
      this.hold = 0; inp.l = inp.r = false; if (f.facing !== face) { this.timer = 1; inp.l = face < 0; inp.r = face > 0; return inp; } inp.spcP = 1; return inp;
    }
    // side and down specials now and then
    if (f.cool === 0 && f.ground && adx < 420 && Math.abs(dy) < 80 && Math.random() < [0.05, 0.1, 0.15][this.lv] && typeof SIDE_SPC !== 'undefined') {
      this.hold = 0; inp.l = inp.r = false;
      if (Math.random() < 0.5 && SIDE_SPC[f.def.id] && f.x > M.x1 + 120 && f.x < M.x2 - 120) { inp.l = face < 0; inp.r = face > 0; }
      else if (DOWN_SPC[f.def.id]) { if (f.facing !== face) { this.timer = 1; inp.l = face < 0; inp.r = face > 0; return inp; } inp.d = 1; }
      inp.spcP = 1; return inp;
    }
    this.hold = adx > range * 0.7 ? face : 0;
    // edge safety
    if (f.ground === M && ((this.hold < 0 && f.x < M.x1 + 40) || (this.hold > 0 && f.x > M.x2 - 40)) && !(o.ground === null && this.lv === 2 && o.y > M.y - 50)) this.hold = 0;
    inp.l = this.hold < 0; inp.r = this.hold > 0;
    if (dy < -90 && f.ground && Math.random() < 0.6) inp.jumpP = 1;
    if (dy > 70 && f.ground && !f.ground.solid) inp.downP = 1;
    if (!f.ground && dy < -60 && f.jumps > 0 && f.vy > 0 && Math.random() < 0.4) inp.jumpP = 1;
    return inp;
  }
}


;// ==================== moves2.js ====================
// ===== Specials for the six new starters =====
Object.assign(SPECIALS, {
  zzz(f) {
    return {
      dur: 26, update(f, t) {
        if (t === 8) { sfx.throw(); addProj({ type: 'zzz', owner: f, x: f.x + f.facing * 26, y: f.y - 52, baseY: f.y - 52, vx: f.facing * 3.2, vy: 0, r: 17, dmg: 3, kb: 1.5, growth: 0, ang: 80, life: 150, phase: 0, stun: 60, stunText: 'Zzz…' }); }
        if (!f.ground) f.vy = Math.min(f.vy, 3);
      }, box: () => null, ctrl: true, cool: 70
    };
  },
  squirt(f) {
    return {
      dur: 30, update(f, t) {
        if (t >= 6 && t <= 24 && t % 3 === 0) {
          if (t === 6) noise(0.4, 0.06, 2500);
          addProj({ type: 'water', owner: f, x: f.x + f.facing * 12, y: f.y - f.h - 14, vx: f.facing * (10 + Math.random() * 2), vy: -2 + Math.random() * 1.5, g: 0.2, r: 7, dmg: 2, kb: 2.5, growth: 0.02, ang: 20, life: 45 });
        }
        if (!f.ground) f.vy = Math.min(f.vy, 2);
      }, box: () => null, ctrl: true, cool: 25
    };
  },
  pounce(f) {
    return {
      dur: 34, slide: true, update(f, t) {
        if (t < 6) f.vx *= 0.6;
        if (t === 6) { sfx.swing(); f.vx = f.facing * 11; f.vy = -7; f.ground = null; }
        if (t === 8) this.air = true;
      }, box: t => t >= 6 && t < 24 ? { ox: 30, oy: -24, w: 58, h: 36, dmg: 10, kb: 6, growth: 0.11, ang: 35 } : null, ctrl: false
    };
  },
  roll(f) {
    return {
      dur: 42, slide: true, roll: true, update(f, t) {
        if (t < 6) f.vx *= 0.7; else if (t < 34) f.vx = f.facing * 10 * (1 - (t - 6) / 60); else f.vx *= 0.8;
        if (t === 6) sfx.boing();
      }, box: t => t >= 6 && t < 34 ? { ox: 0, oy: -30, w: 62, h: 60, dmg: 10, kb: 6.5, growth: 0.1, ang: 35 } : null, ctrl: false, cool: 20
    };
  },
  race(f) {
    return {
      dur: 46, slide: true, update(f, t) {
        if (t < 14) { f.vx *= 0.6; if (t % 2 === 0) parts.push({ x: f.x - f.facing * 30, y: f.y - 4, vx: -f.facing * (1 + Math.random() * 2), vy: -Math.random(), life: 24, max: 24, col: '#cfd6dc', size: 6, type: 'dot' }); if (t === 1) tone(110, 0.4, 'sawtooth', 0.05, 220); }
        else if (t < 38) { f.vx = f.facing * 12.5; if (t % 3 === 0) parts.push({ x: f.x - f.facing * 40, y: f.y - 20 - Math.random() * 60, vx: -f.facing * 6, vy: 0, life: 12, max: 12, col: t % 6 ? '#111' : '#fff', size: 4, type: 'streak' }); }
        else f.vx *= 0.75;
      }, box: t => t >= 14 && t < 38 ? { ox: 30, oy: -50, w: 72, h: 90, dmg: 12, kb: 7, growth: 0.11, ang: 30 } : null, ctrl: false, cool: 30
    };
  },
  peel(f) {
    return {
      dur: 20, update(f, t) {
        if (t === 6) {
          projs = projs.filter(p => !(p.owner === f && p.type === 'peel'));
          sfx.throw(); addProj({ type: 'peel', owner: f, x: f.x + f.facing * 20, y: f.y - 40, vx: f.facing * 4.5, vy: -5, g: 0.35, r: 13, dmg: 12, kb: 5, growth: 0.07, ang: 75, life: 720, trap: true });
        }
      }, box: () => null, ctrl: true, cool: 40
    };
  }
});
Object.assign(UPS, {
  pillow(f) { return { dur: 28, update(f, t) { if (t === 3) { sfx.boing(); f.vy = -16.5; ring(f.x, f.y, '#86b9e0', 32); } }, box: t => t >= 3 && t < 12 ? { ox: 0, oy: -56, w: 50, h: 36, dmg: 7, kb: 6, growth: 0.09, ang: 84 } : null, ctrl: true }; },
  straw(f) {
    return {
      dur: 32, update(f, t) {
        if (t === 4) { noise(0.5, 0.1, 2500); f.vy = -15.5; }
        if (t >= 4 && t < 16) parts.push({ x: f.x + (Math.random() - 0.5) * 10, y: f.y, vx: (Math.random() - 0.5) * 2, vy: 4 + Math.random() * 3, life: 22, max: 22, col: '#9fd8f5', size: 4, type: 'dot' });
      }, box: t => t >= 4 && t < 14 ? { ox: 0, oy: 4, w: 40, h: 34, dmg: 6, kb: 5, growth: 0.08, ang: -75 } : null, ctrl: true
    };
  },
  leap(f) { return { dur: 30, update(f, t) { if (t === 4) { sfx.swing(); f.vy = -16; f.vx = f.facing * 5; } }, box: t => t >= 4 && t < 14 ? { ox: 20, oy: -40, w: 54, h: 50, dmg: 8, kb: 6, growth: 0.09, ang: 70 } : null, ctrl: true }; },
  moon(f) {
    return {
      dur: 32, update(f, t) {
        if (t === 5) { sfx.up(); f.vy = -16.5; }
        if (t >= 5 && t < 20 && t % 3 === 0) parts.push({ x: f.x + (Math.random() - 0.5) * 50, y: f.y - 30, vx: 0, vy: 1, life: 26, max: 26, col: '#ffe066', size: 4, type: 'dot' });
      }, box: t => t >= 5 && t < 16 ? { ox: 0, oy: -66, w: 62, h: 40, dmg: 7, kb: 6, growth: 0.09, ang: 85 } : null, ctrl: true
    };
  },
  flagspin(f) { return { dur: 36, update(f, t) { if (t === 6) { sfx.up(); f.vy = -13; } }, box: t => t >= 6 && t < 22 ? { ox: 0, oy: -50, w: 124, h: 104, dmg: 10, kb: 6.5, growth: 0.09, ang: 75 } : null, ctrl: true }; },
  vine(f) {
    return {
      dur: 30, update(f, t) { if (t === 3) { sfx.swing(); f.vy = -15.5; f.vx = f.facing * 6; } },
      box: t => t >= 3 && t < 13 ? { ox: 16, oy: -50, w: 50, h: 48, dmg: 7, kb: 6, growth: 0.09, ang: 72 } : null, ctrl: true, vine: true
    };
  }
});
const RANGED = new Set(['cheese', 'notes', 'present', 'cubes', 'shuriken', 'zzz', 'squirt', 'peel']);
const DASH = new Set(['slide', 'pounce', 'roll', 'race']);


;// ==================== moves3.js ====================
// ===== Specials for the secret fighters =====
Object.assign(SPECIALS, {
  mackerel(f) {
    return {
      dur: 24, update(f, t) {
        if (t === 7) { sfx.throw(); addProj({ type: 'mackerel', owner: f, x: f.x + f.facing * 26, y: f.y - 50, vx: f.facing * 10, vy: -1.5, g: 0.08, r: 12, dmg: 7, kb: 5, growth: 0.08, ang: 35, life: 80 }); }
        if (!f.ground) f.vy = Math.min(f.vy, 3);
      }, box: () => null, ctrl: true, cool: 30
    };
  },
  dive(f) {
    return {
      dur: 38, slide: true, dive: true, update(f, t) {
        if (t < 6) f.vx *= 0.7;
        else if (t < 30) { f.vx = f.facing * 11.5 * (1 - (t - 6) / 50); if (!f.ground) f.vy = Math.min(f.vy, 2); if (t % 3 === 0) parts.push({ x: f.x - f.facing * 20, y: f.y - 20, vx: -f.facing * 2, vy: -1, life: 18, max: 18, col: '#9fd8f5', size: 4, type: 'dot' }); }
        else f.vx *= 0.8;
        if (t === 6) noise(0.3, 0.08, 1800);
      }, box: t => t >= 6 && t < 30 ? { ox: 18, oy: -24, w: 66, h: 34, dmg: 9, kb: 6, growth: 0.1, ang: 30 } : null, ctrl: false, cool: 15
    };
  },
  ringtoss(f) { return boomerang(f, 'ringb', 6, 16); },
  bananarang(f) { return boomerang(f, 'bananab', 7, 13); },
  flamingo(f) {
    return {
      dur: 36, spinY: true, multi: 5, update(f, t) {
        f.vx *= 0.85; if (!f.ground) f.vy = Math.min(f.vy, 1.5);
        if (t === 6) sfx.swing();
        if (t >= 6 && t < 30 && t % 3 === 0) parts.push({ x: f.x + (Math.random() - 0.5) * 80, y: f.y - 30 + (Math.random() - 0.5) * 40, vx: (Math.random() - 0.5) * 3, vy: -1, life: 22, max: 22, col: '#ff8fab', size: 4, type: 'dot' });
      },
      box: t => t >= 6 && t < 26 ? { ox: 0, oy: -32, w: 96, h: 62, dmg: 2, kb: 3, growth: 0.02, ang: 60 } : t >= 26 && t < 30 ? { ox: 0, oy: -32, w: 100, h: 66, dmg: 6, kb: 6.5, growth: 0.1, ang: 45 } : null, ctrl: false, cool: 25
    };
  },
  seeds(f) {
    return {
      dur: 30, update(f, t) {
        if (t >= 6 && t <= 24 && t % 4 === 2) { tone(500 + Math.random() * 200, 0.04, 'square', 0.03); addProj({ type: 'seed', owner: f, x: f.x + f.facing * 30, y: f.y - 46, vx: f.facing * 12, vy: -0.5 + Math.random() * 1, g: 0.05, r: 5, dmg: 2, kb: 2, growth: 0.02, ang: 25, life: 50 }); }
        if (!f.ground) f.vy = Math.min(f.vy, 2);
      }, box: () => null, ctrl: true, cool: 24
    };
  }
});
function boomerang(f, type, dmg, r) {
  return {
    dur: 22, update(f, t) {
      if (t === 6) {
        if (projs.some(p => p.owner === f && p.type === type)) return;
        sfx.throw();
        addProj({ type, owner: f, x: f.x + f.facing * 24, y: f.y - 34, vx: f.facing * 10, vx0: f.facing, ax: -f.facing * 0.32, vy: 0, r, dmg, kb: 4.5, growth: 0.07, ang: 40, life: 120, pierce: true, boom: true });
      }
    }, box: () => null, ctrl: true, cool: 20
  };
}
['mackerel', 'ringtoss', 'bananarang', 'seeds'].forEach(s => RANGED.add(s));
DASH.add('dive');


;// ==================== moves4.js ====================
// ===== Specials for the newest secret fighters =====
Object.assign(SPECIALS, {
  peanuts(f) {
    return {
      dur: 26, update(f, t) {
        if (t === 7) { sfx.throw(); [[5, -6.5], [7, -5.5], [9, -4.5]].forEach(([vx, vy], i) => addProj({ type: 'peanut', owner: f, x: f.x + f.facing * 18, y: f.y - 34, vx: f.facing * vx, vy, g: 0.35, r: 7, dmg: 3, kb: 3, growth: 0.04, ang: 45, life: 90, spin: i })); }
      }, box: () => null, ctrl: true, cool: 30
    };
  },
  ebi(f) { return boomerang(f, 'ebib', 8, 14); },
  veggies(f) {
    return {
      dur: 28, update(f, t) {
        if (t === 8) {
          sfx.throw();
          addProj({ type: 'veg', kind: 'tomato', owner: f, x: f.x + f.facing * 24, y: f.y - 38, vx: f.facing * 9, vy: -2, g: 0.15, r: 9, dmg: 4, kb: 4, growth: 0.06, ang: 35, life: 80 });
          addProj({ type: 'veg', kind: 'lettuce', owner: f, x: f.x + f.facing * 24, y: f.y - 44, vx: f.facing * 6.5, vy: -4, g: 0.12, r: 11, dmg: 3, kb: 3, growth: 0.04, ang: 50, life: 90 });
          addProj({ type: 'veg', kind: 'cheese', owner: f, x: f.x + f.facing * 24, y: f.y - 32, vx: f.facing * 11, vy: -1, g: 0.1, r: 8, dmg: 5, kb: 4.5, growth: 0.07, ang: 30, life: 70 });
        }
        if (!f.ground) f.vy = Math.min(f.vy, 3);
      }, box: () => null, ctrl: true, cool: 30
    };
  },
  material(f) {
    return {
      dur: 30, update(f, t) {
        if (t === 1) { f.mat = (f.mat || 0) % (CHAB_MATS.length - 1) + 1; sfx.poof(); burst(f.x - f.facing * 27, f.y - 12, '#ffffff', 10, 2, 3); floatText(f.x - f.facing * 20, f.y - 40, CHAB_MATS[f.mat].name + '!', '#e63946'); }
        if (t === 10 && !projs.some(q => q.owner === f && q.type === 'chab')) {
          const m = CHAB_MATS[f.mat]; sfx.throw();
          addProj({ type: 'chab', owner: f, mat: f.mat, x: f.x + f.facing * 16, y: f.y - 20, vx: f.facing * 8, vy: -5, g: 0.45, r: 11, roll: true, dmg: m.dmg, kb: m.kb, growth: 0.1, ang: m.ang || 38, stun: m.stun, stunText: m.stun ? 'Frozen!' : null, life: 100 });
        }
      }, box: () => null, ctrl: true, cool: 40
    };
  },
  pseeds(f) { // plant 3 seeds; only 2 batches can be in the ground, a 3rd removes the oldest
    return {
      dur: 24, update(f, t) {
        if (t === 7) {
          const mine = projs.filter(q => q.owner === f && q.type === 'pseed');
          const batches = [...new Set(mine.map(q => q.batch))].sort((a, b) => a - b);
          if (batches.length >= 2) { const old = batches[0]; projs.forEach(q => { if (q.owner === f && q.type === 'pseed' && q.batch === old) { q.life = 0; burst(q.x, q.y, '#94633a', 3, 1, 2); } }); }
          f.seedBatch = (f.seedBatch || 0) + 1; sfx.throw();
          for (let i = 0; i < 3; i++) addProj({ type: 'pseed', owner: f, batch: f.seedBatch, x: f.x + f.facing * 16, y: f.y - 28, vx: f.facing * (2 + i * 2.2), vy: -3.5, g: 0.35, r: 9, dmg: 3, kb: 3, growth: 0.03, ang: 70, life: 900, trap: true, spin: i });
        }
      }, box: () => null, ctrl: true, cool: 34
    };
  }
});
['peanuts', 'ebi', 'veggies', 'material', 'pseeds'].forEach(s => RANGED.add(s));


;// ==================== music.js ====================
// ===== Procedural music (Web Audio) =====
const Music = (() => {
  let cur = null, curId = 'off', master = null, nodes = [], timer = null, step = 0, nextT = 0, white = null, brown = null;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function out() {
    const a = ac(); if (!a) return null;
    if (!master) { master = a.createGain(); master.gain.value = 0.55; master.connect(a.destination); }
    return master;
  }
  function buf(a, kind) {
    const b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return b;
  }
  function loopNoise(a, kind) {
    if (!white) { white = buf(a, 'white'); brown = buf(a, 'brown'); }
    const s = a.createBufferSource(); s.buffer = kind === 'brown' ? brown : white; s.loop = true; s.start(); nodes.push(s); return s;
  }
  function lfo(a, rate, depth, target) {
    const o = a.createOscillator(), g = a.createGain(); o.frequency.value = rate; g.gain.value = depth;
    o.connect(g).connect(target); o.start(); nodes.push(o); return o;
  }
  function filt(a, type, f, q) { const n = a.createBiquadFilter(); n.type = type; n.frequency.value = f; if (q) n.Q.value = q; return n; }
  function gainN(a, v) { const g = a.createGain(); g.gain.value = v; return g; }
  // one enveloped oscillator note
  function note(a, dest, t, type, f, dur, vol, att = 0.005, cutoff) {
    const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (cutoff) { const lp = filt(a, 'lowpass', cutoff); o.connect(lp).connect(g); } else o.connect(g);
    g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
    return o;
  }
  function hit(a, dest, t, type, f, dur, vol) {
    if (!white) { white = buf(a, 'white'); brown = buf(a, 'brown'); }
    const s = a.createBufferSource(), n = filt(a, type, f), g = a.createGain(); s.buffer = white;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(n).connect(g).connect(dest); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  function kick(a, dest, t, vol) {
    const o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g).connect(dest); o.start(t); o.stop(t + 0.25);
  }
  function bell(a, dest, t, f, dur, vol) { [[1, 1], [2.76, 0.45], [5.4, 0.22], [8.93, 0.1]].forEach(([m, v]) => note(a, dest, t, 'sine', f * m, dur / Math.sqrt(m), vol * v, 0.003)); }
  function bowl(a, dest, t, f, vol) { // singing bowl: inharmonic partials with slow beating
    [[1, 1], [1.004, 0.8], [2.71, 0.45], [2.716, 0.35], [5.15, 0.18], [8.2, 0.07]].forEach(([m, v]) => note(a, dest, t, 'sine', f * m, 9 / Math.sqrt(m), vol * v, 0.03));
  }
  function pluck(a, dest, t, f, vol) { note(a, dest, t, 'triangle', f, 1.6, vol, 0.002, 2600); note(a, dest, t, 'sine', f * 2, 0.6, vol * 0.4, 0.002); }

  const SONGS = {
    brawl: {
      name: 'MPC Brawl', desc: 'Upbeat chiptune club anthem', bpm: 150,
      tick(a, d, t, s) {
        const ch = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]][Math.floor(s / 16) % 4];
        const lead = [72, 0, 74, 76, 0, 79, 0, 76, 74, 0, 72, 0, 74, 76, 74, 0, 71, 0, 72, 74, 0, 79, 0, 74, 71, 0, 67, 0, 71, 74, 76, 0,
          72, 0, 76, 79, 0, 81, 0, 79, 76, 0, 72, 0, 76, 79, 81, 0, 77, 0, 76, 74, 0, 72, 0, 74, 76, 0, 77, 0, 79, 0, 0, 0][s % 64];
        if (lead) note(a, d, t, 'square', mtof(lead), 0.14, 0.035, 0.004, 3200);
        if (s % 2 === 0) note(a, d, t, 'square', mtof(ch[(s / 2) % 4 === 2 ? 2 : 0] - 24), 0.16, 0.05, 0.004, 900);
        if (s % 4 === 0) kick(a, d, t, 0.35);
        if (s % 8 === 4) hit(a, d, t, 'bandpass', 1800, 0.12, 0.25);
        if (s % 2 === 1) hit(a, d, t, 'highpass', 7000, 0.04, 0.08);
        if (s % 4 === 2) note(a, d, t, 'triangle', mtof(ch[1] + 12), 0.1, 0.02);
      }
    },
    cold: {
      name: 'COLD!', desc: 'A howling blizzard over a frozen, driving beat', bpm: 168,
      start(a, d) { // blizzard wind: filtered noise with sweeping gusts
        const n = loopNoise(a), bp = filt(a, 'bandpass', 700, 1.2), g = gainN(a, 0.32);
        n.connect(bp).connect(g).connect(d); lfo(a, 0.13, 450, bp.frequency); lfo(a, 0.07, 0.18, g.gain);
        const n2 = loopNoise(a), whistle = filt(a, 'bandpass', 1900, 14), g2 = gainN(a, 0.12);
        n2.connect(whistle).connect(g2).connect(d); lfo(a, 0.21, 700, whistle.frequency); lfo(a, 0.11, 0.08, g2.gain);
        nodes.push({ disconnect() { g.disconnect(); g2.disconnect(); } });
      },
      tick(a, d, t, s) {
        const ch = [[62, 65, 69], [58, 62, 65], [55, 58, 62], [57, 61, 64]][Math.floor(s / 16) % 4];
        const arp = [ch[0], ch[1], ch[2], ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[0] + 12, ch[2]];
        note(a, d, t, 'triangle', mtof(arp[s % 8] + 12), 0.09, 0.022);
        if (s % 4 === 0) bell(a, d, t, mtof([ch[2] + 12, ch[1] + 12, ch[0] + 24, ch[2] + 12][(s / 4) % 4]), 1.2, 0.03);
        if (s % 2 === 0) note(a, d, t, 'sawtooth', mtof(ch[0] - 24), 0.13, 0.045, 0.004, 700);
        if (s % 4 === 0) kick(a, d, t, 0.32);
        if (s % 8 === 4) hit(a, d, t, 'bandpass', 2400, 0.16, 0.22);
        hit(a, d, t, 'highpass', 8000, 0.03, s % 2 ? 0.04 : 0.07);
        if (Math.random() < 0.06) bell(a, d, t + 0.02, mtof([86, 88, 91, 93, 96][Math.floor(Math.random() * 5)]), 1.5, 0.012);
      }
    },
    zen: {
      name: 'Zen Japan', desc: 'Singing bowl, soft koto and shakuhachi flute', bpm: 60,
      tick(a, d, t, s) {
        if (s % 32 === 0) bowl(a, d, t + 0.05, s % 64 === 0 ? 174.6 : 196, 0.09);
        const insen = [62, 63, 67, 69, 72, 74, 75, 79];
        if (Math.random() < 0.13) pluck(a, d, t, mtof(insen[Math.floor(Math.random() * insen.length)]), 0.05);
        if (s % 48 === 20) { // breathy shakuhachi phrase
          const f = mtof([69, 67, 74][Math.floor(s / 48) % 3]);
          const o = note(a, d, t, 'sine', f, 3.2, 0.035, 0.7);
          const v = a.createOscillator(), vg = a.createGain(); v.frequency.value = 5; vg.gain.value = 4; v.connect(vg).connect(o.frequency); v.start(t); v.stop(t + 3.3);
          hit(a, d, t, 'bandpass', f * 2, 1.5, 0.03);
        }
        if (Math.random() < 0.012) { const o = note(a, d, t, 'sine', 3200, 0.12, 0.012); o.frequency.exponentialRampToValueAtTime(4200, t + 0.1); }
      }
    },
    carnaval: {
      name: 'Vastelaovend', desc: 'Maastricht carnival: oompah brass, tuba and big drum', bpm: 128,
      tick(a, d, t, s) {
        const ch = [[60, 64, 67], [67, 71, 74], [60, 64, 67], [65, 69, 72], [60, 64, 67], [67, 71, 74], [65, 69, 72], [67, 71, 74]][Math.floor(s / 16) % 8];
        // tuba: root and fifth on the beat
        if (s % 4 === 0) note(a, d, t, 'sawtooth', mtof(ch[(s / 4) % 2 ? 2 : 0] - 24), 0.22, 0.07, 0.01, 520);
        // "pah": short brass chord on the off-beat
        if (s % 4 === 2) ch.forEach(m => note(a, d, t, 'square', mtof(m), 0.1, 0.014, 0.005, 1800));
        const lead = [72, 0, 72, 74, 76, 0, 76, 0, 77, 76, 74, 0, 72, 0, 0, 0, 74, 0, 74, 76, 77, 0, 79, 0, 77, 76, 74, 0, 71, 0, 0, 0,
          76, 0, 76, 77, 79, 0, 81, 0, 79, 77, 76, 0, 77, 0, 0, 0, 74, 0, 76, 77, 79, 0, 74, 0, 71, 72, 74, 0, 72, 0, 0, 0][s % 64];
        if (lead) { note(a, d, t, 'sawtooth', mtof(lead), 0.2, 0.03, 0.02, 2200); note(a, d, t, 'square', mtof(lead - 12), 0.18, 0.012, 0.02, 1200); }
        if (s % 8 === 0) kick(a, d, t, 0.45); // big carnival drum
        if (s % 8 === 4) hit(a, d, t, 'bandpass', 1500, 0.14, 0.26);
        if (s % 32 === 0) hit(a, d, t, 'highpass', 5000, 0.9, 0.12); // cymbal crash
        if (s % 2 === 1 && s % 8 > 4) hit(a, d, t, 'bandpass', 1500, 0.06, 0.08);
      }
    },
    boss: {
      name: 'Final Smash', desc: 'Dark and dramatic, for the last stock', bpm: 144,
      tick(a, d, t, s) {
        const ch = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]][Math.floor(s / 16) % 4];
        note(a, d, t, 'sawtooth', mtof(ch[0] - 24 + (s % 4 === 3 ? 12 : 0)), 0.11, 0.045, 0.003, 650); // pulsing bass
        if (s % 16 === 0) ch.forEach(m => note(a, d, t, 'sawtooth', mtof(m), 0.9, 0.018, 0.04, 1500)); // big stab
        const lead = [69, 0, 0, 72, 0, 0, 76, 0, 75, 0, 76, 0, 79, 0, 76, 0, 77, 0, 0, 76, 0, 0, 72, 0, 74, 0, 72, 0, 71, 0, 0, 0][s % 32];
        if (lead && s % 128 >= 64) note(a, d, t, 'square', mtof(lead), 0.16, 0.028, 0.006, 2600);
        if (s % 128 < 64 && s % 8 === 6) note(a, d, t, 'triangle', mtof(ch[2] + 12), 0.3, 0.025);
        if (s % 4 === 0 || s % 16 === 14) kick(a, d, t, 0.4);
        if (s % 8 === 4) hit(a, d, t, 'bandpass', 2000, 0.15, 0.27);
        if (s % 16 >= 12) { const o = note(a, d, t, 'sine', [180, 150, 120, 100][s % 4], 0.14, 0.12); o.frequency.exponentialRampToValueAtTime(70, t + 0.12); } // toms
        hit(a, d, t, 'highpass', 9000, 0.03, s % 2 ? 0.03 : 0.06);
      }
    },
    beach: {
      name: 'Tropical Splash', desc: 'Steel drums, shakers and a sunny beat', bpm: 112,
      tick(a, d, t, s) {
        const ch = [[60, 64, 67], [65, 69, 72], [67, 71, 74], [65, 69, 72]][Math.floor(s / 16) % 4];
        const steel = (m, v) => { note(a, d, t, 'sine', mtof(m), 0.5, v, 0.002); note(a, d, t, 'sine', mtof(m) * 2.01, 0.25, v * 0.35, 0.002); note(a, d, t, 'triangle', mtof(m) * 3, 0.08, v * 0.15, 0.002); };
        const lead = [76, 0, 79, 0, 0, 76, 0, 74, 72, 0, 74, 0, 76, 0, 0, 0, 77, 0, 76, 0, 0, 74, 0, 72, 74, 0, 0, 79, 0, 0, 0, 0][s % 32];
        if (lead) steel(lead, 0.05);
        if (s % 4 === 2) ch.forEach(m => note(a, d, t, 'triangle', mtof(m), 0.12, 0.016, 0.003)); // off-beat strum
        if (s % 8 === 0 || s % 8 === 3) note(a, d, t, 'sine', mtof(ch[s % 8 ? 2 : 0] - 24), 0.3, 0.12, 0.01); // round bass
        if (s % 8 === 0) kick(a, d, t, 0.28);
        if (s % 8 === 4) hit(a, d, t, 'bandpass', 3000, 0.06, 0.15); // rim click
        hit(a, d, t, 'highpass', 6000, 0.05, s % 2 ? 0.05 : 0.025); // shaker
      }
    },
    xmas: {
      name: 'Snowy Sleigh', desc: 'Jingling sleigh bells and a cosy winter tune', bpm: 136,
      tick(a, d, t, s) {
        const ch = [[67, 71, 74], [60, 64, 67], [62, 66, 69], [67, 71, 74]][Math.floor(s / 16) % 4];
        const lead = [79, 0, 79, 0, 79, 0, 0, 0, 79, 0, 79, 0, 79, 0, 0, 0, 79, 0, 83, 0, 76, 0, 0, 78, 79, 0, 0, 0, 0, 0, 0, 0,
          81, 0, 81, 0, 81, 0, 0, 81, 81, 0, 79, 0, 79, 0, 79, 79, 79, 0, 78, 0, 78, 0, 79, 0, 78, 0, 0, 0, 74, 0, 0, 0][s % 64];
        if (lead) bell(a, d, t, mtof(lead), 0.7, 0.035);
        if (s % 4 === 0) note(a, d, t, 'triangle', mtof(ch[(s / 4) % 2 ? 2 : 0] - 24), 0.25, 0.09, 0.005); // bouncy bass
        if (s % 4 === 2) ch.forEach(m => note(a, d, t, 'triangle', mtof(m), 0.12, 0.012));
        if (s % 2 === 0) { hit(a, d, t, 'highpass', 7500, 0.09, 0.07); hit(a, d, t + 0.025, 'highpass', 8500, 0.06, 0.04); } // sleigh bells
        if (s % 8 === 0) kick(a, d, t, 0.25);
        if (s % 8 === 4) hit(a, d, t, 'bandpass', 2200, 0.1, 0.18);
      }
    }
  };
  function sched() {
    const a = ac(); if (!a || !cur) return;
    const spb = 60 / cur.bpm / 4;
    while (nextT < a.currentTime + 0.15) { cur.tick(a, out(), nextT, step); nextT += spb; step++; }
  }
  function stop() {
    clearInterval(timer); timer = null;
    nodes.forEach(n => { try { if (n.stop) n.stop(); n.disconnect(); } catch (e) { } });
    nodes = []; cur = null; curId = 'off';
  }
  function play(id) {
    if (id === curId && cur) { duck(1); return; }
    stop(); if (!SONGS[id]) return;
    const a = ac(); if (!a) return;
    cur = SONGS[id]; curId = id; duck(1);
    if (cur.start) cur.start(a, out());
    step = 0; nextT = a.currentTime + 0.08; timer = setInterval(sched, 25); sched();
  }
  function duck(v) { const a = ac(), m = out(); if (a && m) m.gain.setTargetAtTime(0.55 * v, a.currentTime, 0.15); }
  return { play, stop, duck, SONGS };
})();
const STAGE_SONG = { vrijthof: 'carnaval', bridge: 'brawl', iceberg: 'cold', reef: 'beach', cherry: 'zen', street: 'brawl' };
const MUSIC_LIST = [
  { id: 'auto', name: 'Stage theme', desc: 'Each arena picks its own song' },
  { id: 'brawl', name: 'MPC Brawl', desc: Music.SONGS.brawl.desc },
  { id: 'cold', name: 'COLD!', desc: Music.SONGS.cold.desc },
  { id: 'zen', name: 'Zen Japan', desc: Music.SONGS.zen.desc },
  { id: 'carnaval', name: 'Vastelaovend', desc: Music.SONGS.carnaval.desc },
  { id: 'boss', name: 'Final Smash', desc: Music.SONGS.boss.desc },
  { id: 'beach', name: 'Tropical Splash', desc: Music.SONGS.beach.desc },
  { id: 'xmas', name: 'Snowy Sleigh', desc: Music.SONGS.xmas.desc },
  { id: 'off', name: 'No music', desc: 'Just the sound of the fight' }
];


;// ==================== game.js ====================
// ===== Canvas & input =====
const cv = document.getElementById('game'), cx = cv.getContext('2d', { alpha: false });
let DPR = 1, SC = 1, OX = 0, OY = 0;
// Sharpness steps: canvas pixels per screen pixel. A Retina screen used to get 2 (four times the pixels of 1).
// During a fight the game drops a step when frames come in late and climbs back once it runs smoothly again.
const QUALITY = [1.5, 1.25, 1, 0.85, 0.7];
const QKEY = 'mpc_quality';
let qLevel = Math.max(0, Math.min(QUALITY.length - 1, +localStorage.getItem(QKEY) || 0));
const qScale = l => Math.min(window.devicePixelRatio || 1, QUALITY[l]);
let needDraw = true; // resizing wipes the canvas, so the next frame must always draw
function resize() {
  DPR = qScale(qLevel);
  cv.width = Math.round(innerWidth * DPR); cv.height = Math.round(innerHeight * DPR);
  SC = Math.min(cv.width / W, cv.height / H); OX = (cv.width - W * SC) / 2; OY = (cv.height - H * SC) / 2;
  needDraw = true;
}
addEventListener('resize', resize); resize();
function setQuality(l) {
  l = Math.max(0, Math.min(QUALITY.length - 1, l));
  if (l === qLevel) return;
  qLevel = l; resize();
  try { localStorage.setItem(QKEY, String(l)); } catch (e) { }
}

const keys = {}, pressed = {};
const MAPS = [
  { l: ['KeyA'], r: ['KeyD'], u: ['KeyW'], d: ['KeyS'], atk: ['KeyF'], spc: ['KeyG'], smash: ['KeyC'], shield: ['KeyE'], grab: ['Space'] },
  { l: ['ArrowLeft'], r: ['ArrowRight'], u: ['ArrowUp'], d: ['ArrowDown'], atk: ['KeyK', 'Numpad1', 'Period'], spc: ['KeyL', 'Numpad2', 'Slash'], smash: ['Semicolon', 'Numpad3', 'Comma'], shield: ['ShiftRight'], grab: ['Enter', 'NumpadEnter'] }
];
const GAMEKEYS = new Set(Object.values(MAPS[0]).concat(Object.values(MAPS[1])).flat().concat(['Space']));
addEventListener('keydown', e => {
  if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; // let people type in forms
  if (GAMEKEYS.has(e.code)) e.preventDefault();
  if (!keys[e.code]) pressed[e.code] = true;
  keys[e.code] = true; ac(); onMenuKey(e.code);
});
addEventListener('keyup', e => { keys[e.code] = false; });
const any = (arr, set) => arr.some(k => set[k]);
function readHuman(i) {
  const m = MAPS[i];
  return { l: any(m.l, keys), r: any(m.r, keys), u: any(m.u, keys), d: any(m.d, keys), jumpP: any(m.u, pressed), downP: any(m.d, pressed), atkP: any(m.atk, pressed), spcP: any(m.spc, pressed), smash: any(m.smash, keys), smashP: any(m.smash, pressed),
    shield: any(m.shield, keys), shieldP: any(m.shield, pressed), grabP: any(m.grab, pressed), lP: any(m.l, pressed), rP: any(m.r, pressed) };
}

// ===== Match state =====
let scr ='title', game = null;
const cfg = { mode: '2p', stocks: 3, botLevel: 1 };
const cam = { x: 640, y: 380, z: 1 };

function startMatch() {
  const [a, b] = sel.pick.map(i => CHARS[i]);
  STAGE = sizedStage(STAGES[sel.stage] || STAGES[0], cfg.stageSize);
  const f1 = new Fighter(a, 0, cfg.stocks, false, sel.skin[0]), f2 = new Fighter(b, 1, cfg.stocks, cfg.mode === 'bot', sel.skin[1]);
  if (f2.bot) f2.brain = new Bot(f2, cfg.botLevel);
  f1.tag = sel.names[0] || null; f2.tag = f2.bot ? null : sel.names[1] || null;
  game = { fighters: [f1, f2], count: 200, over: 0, winner: null, slowmo: 0, botLevel: cfg.botLevel, mode: cfg.mode };
  parts = []; projs = [];
  Object.assign(cam, { x: STAGE.cx, y: 380, z: 1 });
  Music.play(sel.music === 'auto' ? STAGE_SONG[STAGE.id] : sel.music);
  show(null); scr ='fight';
}

function step() {
  frame++;
  if (scr !== 'fight' || !game) { for (const k in pressed) pressed[k] = false; parts = parts.filter(p => --p.life > 0); return; }
  const [f1, f2] = game.fighters;
  if (game.count > 0) {
    game.count--;
    if (game.count > 50 && (game.count - 50) % 50 === 0) sfx.count(false);
    if (game.count === 50) sfx.count(true);
  }
  if (game.slowmo > 0 && game.slowmo-- % 3 !== 0) return;
  const frozen = game.count > 50;
  const inputs = game.fighters.map((f, i) => frozen || game.over ? {} : (f.brain ? f.brain.think(game.fighters[1 - i]) : readHuman(i)));
  for (const k in pressed) pressed[k] = false;
  if (hitstop > 0) { hitstop--; return; }
  game.fighters.forEach((f, i) => f.update(inputs[i]));
  // melee hits
  for (const a of game.fighters) {
    if (!a.act || !a.act.box || a.dead || a.lag > 0) continue;
    const b = a.act.box(a.act.t); if (!b) continue;
    const r = boxWorld(a, b);
    for (const t of game.fighters) {
      if (t === a || t.dead || t.inv > 0 || a.act.hit.has(t) || t.grabbedBy) continue;
      if (overlap(r, t.hurtbox())) {
        a.act.hit.add(t);
        if (b.grab) { if (t.ground && !t.grabbing) a.startGrab(t); break; }
        applyHit(t, b, a, b.both ? Math.sign(t.x - a.x) || a.facing : a.facing);
        if (!a.act) break; // a counter (like Sheppard's Substitution) knocked the attacker out of their move
        if (a.act.smash) { shake = Math.max(shake, 10 + a.act.k * 14); hitstop = Math.round(4 + a.act.k * 8); ring(t.x, t.y - t.h / 2, a.def.accent, 90); }
      }
    }
  }
  updateProjs();
  parts = parts.filter(p => { p.life--; if (p.vx !== undefined) { p.x += p.vx; p.y += p.vy; if (p.type === 'dot') { p.vy += 0.15; p.vx *= 0.96; } } return p.life > 0; });
  if (shake > 0) shake *= 0.86;
  // game over
  if (!game.over) {
    const out = game.fighters.find(f => f.stocks <= 0);
    if (out) { game.over = 1; game.winner = game.fighters.find(f => f !== out); game.slowmo = 60; recordMatch(game); }
  } else if (++game.over > 150) showResults();
}

function updateProjs() {
  const m = STAGE.main;
  for (const p of projs) {
    p.t++; p.life--;
    if (p.boom) { // boomerangs fly out, slow down, then come back to their thrower
      p.vx += p.ax;
      if (!p.turned && Math.sign(p.vx) !== p.vx0) { p.turned = true; p.hitSet.clear(); }
      if (p.turned) { p.y += ((p.owner.y - 34) - p.y) * 0.04; if (Math.abs(p.x - p.owner.x) < 28 && Math.abs(p.y - (p.owner.y - 34)) < 50) p.life = 0; }
    }
    const plants = p.type === 'peel' || p.type === 'pseed';
    if (plants && p.landed) { p.vx = p.vy = 0; }
    else { p.vy += p.g; p.x += p.vx; }
    if (p.type === 'note' || p.type === 'zzz') p.y = p.baseY + Math.sin(p.t * (p.type === 'zzz' ? 0.08 : 0.28) + p.phase) * (p.type === 'zzz' ? 10 : 16);
    else if (!p.landed) p.y += p.vy;
    if (plants && !p.landed && p.vy > 0) {
      const s = STAGE.all.find(s => p.x > s.x1 && p.x < s.x2 && p.y >= s.y - 6 && p.y - p.vy <= s.y + 2);
      if (s) { p.landed = true; p.y = s.y - (p.type === 'pseed' ? 3 : 5); p.vx = p.vy = 0; if (p.type === 'pseed') burst(p.x, s.y, '#8a5a2b', 3, 1, 2); }
    }
    if (p.roll && p.vy > 0) { // Chabwick bounces and rolls along floors
      const s = STAGE.all.find(s => p.x > s.x1 && p.x < s.x2 && p.y + p.r >= s.y && p.y + p.r - p.vy <= s.y + 2);
      if (s) { p.y = s.y - p.r; p.vy = p.vy > 3 ? -p.vy * 0.35 : 0; p.vx *= 0.985; }
    }
    let explode = false;
    if (p.type !== 'blast' && !p.landed) {
      const inMain = p.x > m.x1 && p.x < m.x2 && p.y > m.y && p.y < m.bottom;
      const onPlat = p.type === 'present' && p.vy > 0 && STAGE.all.some(s => p.x > s.x1 && p.x < s.x2 && Math.abs(p.y - s.y) < p.vy + 2);
      if (inMain || onPlat) { if (p.type === 'present') explode = true; else { burst(p.x, p.y, '#ffd23f', 5, 2, 3); p.life = 0; } }
    }
    for (const f of game.fighters) {
      if (f === p.owner || f.dead || f.inv > 0 || p.hitSet.has(f) || p.life <= 0 || f.grabbedBy || (p.trap && p.landed && !f.ground)) continue;
      const hb = f.hurtbox();
      const nx = Math.max(hb.x, Math.min(p.x, hb.x + hb.w)), ny = Math.max(hb.y, Math.min(p.y, hb.y + hb.h));
      if ((nx - p.x) ** 2 + (ny - p.y) ** 2 < p.r * p.r) {
        p.hitSet.add(f);
        applyHit(f, p, p.owner, p.type === 'blast' ? Math.sign(f.x - p.x) || 1 : Math.sign(p.vx) || p.owner.facing);
        if (p.type === 'present') explode = true; else if (!p.pierce) p.life = 0;
        if (p.type === 'pseed') { sfx.poof(); burst(p.x, p.y, '#ff8c1a', 10, 3, 3); burst(p.x, p.y, '#fff3c4', 6, 2.5, 2); ring(p.x, p.y, '#ffb347', 34); shake = Math.max(shake, 3); }
      }
    }
    if (explode) {
      p.life = 0; sfx.boom(); burst(p.x, p.y, '#e63946', 16, 5, 4); burst(p.x, p.y, '#2a9d58', 12, 5, 4); ring(p.x, p.y, '#ffd23f', 70);
      addProj({ type: 'blast', owner: p.owner, x: p.x, y: p.y, vx: 0, vy: 0, r: 62, dmg: 9, kb: 6, growth: 0.11, ang: 60, life: 6, pierce: true, hitSet: new Set(p.hitSet) });
      shake = Math.max(shake, 8);
    }
    if (p.x < -400 || p.x > 1700 || p.y > 1000) p.life = 0;
  }
  projs = projs.filter(p => p.life > 0);
}

// ===== Rendering =====
function updCam() {
  if (!game) return;
  const al = game.fighters.filter(f => !f.dead);
  let tx = STAGE.cx, ty = 380, tz = 1;
  const F = STAGE.sizeF || 1;
  if (al.length) {
    const xs = al.map(f => f.x), ys = al.map(f => f.y - f.h / 2);
    const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
    tx = Math.max(STAGE.cx - 140 * F * F, Math.min(STAGE.cx + 140 * F * F, (minx + maxx) / 2)); ty = Math.max(260, Math.min(420, (miny + maxy) / 2));
    tz = Math.max(0.78 / Math.pow(F, 0.9), Math.min(1.12, 1 / Math.max((maxx - minx + 480) / W, (maxy - miny + 360) / H)));
  }
  cam.x += (tx - cam.x) * 0.06; cam.y += (ty - cam.y) * 0.06; cam.z += (tz - cam.z) * 0.05;
}

function render() {
  cx.setTransform(1, 0, 0, 1, 0, 0);
  cx.fillStyle = '#e7eef5'; cx.fillRect(0, 0, cv.width, cv.height);
  updCam();
  const sx = (Math.random() - 0.5) * shake, sy = (Math.random() - 0.5) * shake;
  const base = Math.max(cv.width / W, cv.height / H); // background covers the whole window
  // parallax background
  cx.setTransform(base, 0, 0, base, (cv.width - W * base) / 2, (cv.height - H * base) / 2);
  cx.translate(W / 2, H / 2); const bz = 1 + (cam.z - 1) * 0.3; cx.scale(bz, bz);
  cx.translate(-(640 + (cam.x - 640) * 0.3), -(360 + (cam.y - 380) * 0.3));
  cx.drawImage(stageBg(STAGE), -560, -200);
  STAGE.dyn(cx, frame);
  // world
  cx.setTransform(SC, 0, 0, SC, OX, OY);
  cx.translate(W / 2 + sx, H / 2 + sy); cx.scale(cam.z, cam.z); cx.translate(-cam.x, -cam.y);
  drawMainStage(cx, STAGE);
  if (STAGE.fore) STAGE.fore(cx, frame);
  STAGE.plats.forEach(p => drawPlat(cx, p, frame, STAGE.look));
  if (game) {
    game.fighters.forEach(drawShadow);
    projs.forEach(drawProj);
    game.fighters.forEach(drawFighter);
  }
  drawParts();
  // screen-space
  cx.setTransform(SC, 0, 0, SC, OX, OY);
  drawWeather(cx, frame, STAGE.weather);
  if (game && scr !== 'title' && scr !== 'select' && scr !== 'stages') { drawHUD(); drawOffscreen(); drawCountdown(); }
}

function drawShadow(f) {
  if (f.dead) return;
  const m = STAGE.main;
  let gy = null;
  for (const p of STAGE.all) if (f.x > p.x1 && f.x < p.x2 && p.y >= f.y - 1 && (gy === null || p.y < gy)) gy = p.y;
  if (gy === null) return;
  const d = Math.min(1, (gy - f.y) / 300);
  cx.globalAlpha = 0.25 * (1 - d); ell(cx, f.x, gy, f.w * 0.55 * (1 - d * 0.5), 5, '#1d2340'); cx.globalAlpha = 1;
}

function drawFighter(f) {
  if (f.dead) return;
  if (f.act && f.act.vanish && f.act.t < f.act.vanish) return;
  const p = f.pose(), d = f.def;
  const ch = f.act && f.act.kind === 'charge' ? f.act.charge / 60 : 0;
  if (ch > 0) { // charge glow
    const pulse = 0.5 + 0.5 * Math.sin(frame * (0.3 + ch * 0.5));
    cx.globalAlpha = 0.25 + ch * 0.4 * pulse; ell(cx, f.x, f.y - f.h / 2, f.w * (0.8 + ch * 0.5), f.h * (0.65 + ch * 0.3), ch >= 1 ? '#ffffff' : d.accent); cx.globalAlpha = 1;
  }
  cx.save();
  if (f.hold > 0) { // respawn halo platform
    ell(cx, f.x, f.y + 4, 40, 7, 'rgba(255,255,255,.9)'); ell(cx, f.x, f.y + 4, 30, 4, d.accent);
  }
  const jit = (f.shakeDmg > 0 && f.lag > 0) || ch > 0 ? (Math.random() - 0.5) * (2 + ch * 4) : 0;
  cx.translate(f.x + jit, f.y);
  if (f.inv > 0 && Math.floor(f.inv / 4) % 2) cx.globalAlpha = 0.45;
  const sk = d.skins[f.skin].f;
  cx.filter = (sk === 'none' ? '' : sk + ' ') + (f.helpless ? 'saturate(0.4) brightness(0.9)' : '') + (ch >= 1 && frame % 8 < 4 ? ' brightness(1.6)' : '') || 'none';
  if (f.hitstun > 0) { cx.translate(0, -f.h / 2); cx.rotate(f.spin); cx.translate(0, f.h / 2); }
  if (f.act && (f.act.spinY && f.act.t >= 6 && f.act.t < 30 || f.act.kind === 'upspc' && (d.upSpecial === 'twister' || d.upSpecial === 'bow' || d.upSpecial === 'flagspin'))) { cx.scale(Math.cos(f.act.t * 0.6), 1); }
  if (f.act && f.act.dive && f.act.t >= 6 && f.act.t < 30) { cx.translate(0, -f.h / 2); cx.rotate(1.25 * f.facing); cx.translate(0, f.h / 2); }
  if (f.act && f.act.roll && f.act.t >= 6 && f.act.t < 34) { cx.translate(0, -f.h / 2); cx.rotate(f.act.t * 0.45 * f.facing); cx.translate(0, f.h / 2); }
  if (f.act && f.act.vine && f.act.t < 22) { line(cx, 0, -f.h, f.facing * -30, -f.h - 160, '#3f7a3a', 4); }
  const sq = f.squash; cx.scale(f.facing / Math.sqrt(sq) , sq);
  d.draw(cx, p);
  cx.restore(); cx.filter = 'none';
  // bubble shell
  if (f.shielding) {
    const k = Math.max(0, f.shieldHp) / 100, r = f.h * 0.62 * (0.45 + 0.55 * k), sy = f.y - f.h / 2;
    const col = f.brain ? '107,114,128' : f.idx ? '42,111,219' : '230,57,70';
    cx.fillStyle = rg(cx, f.x - r * 0.3, sy - r * 0.3, 2, r, [[0, `rgba(255,255,255,.55)`], [0.6, `rgba(${col},.22)`], [1, `rgba(${col},.5)`]]);
    cx.beginPath(); cx.arc(f.x, sy, r, 0, Math.PI * 2); cx.fill();
    cx.strokeStyle = `rgba(${col},${0.5 + (1 - k) * 0.5 * (frame % 10 < 5 && k < 0.3 ? 1 : 0.4)})`; cx.lineWidth = 3; cx.stroke();
  }
  if (f.stun > 0) { // dizzy stars
    for (let k = 0; k < 3; k++) {
      const a = frame * 0.12 + k * 2.1, sx2 = f.x + Math.cos(a) * 22, sy2 = f.y - f.h - 8 + Math.sin(a) * 6;
      cx.save(); cx.translate(sx2, sy2); cx.rotate(frame * 0.1);
      poly(cx, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const rr = i % 2 ? 3 : 7, aa = i * Math.PI / 5; return [Math.cos(aa) * rr, Math.sin(aa) * rr]; }), '#ffd23f');
      cx.restore();
    }
  }
  if (f.act && f.act.bubble && f.act.t < 40) {
    cx.beginPath(); cx.arc(f.x, f.y - f.h / 2 - 4, 44, 0, Math.PI * 2);
    cx.fillStyle = 'rgba(189,224,254,.25)'; cx.fill(); cx.strokeStyle = 'rgba(120,180,230,.8)'; cx.lineWidth = 2; cx.stroke();
    ell(cx, f.x - 16, f.y - f.h / 2 - 22, 7, 4, 'rgba(255,255,255,.8)', -0.6);
  }
  // attack swoosh
  if (f.act && f.act.box) {
    const b = f.act.box(f.act.t);
    if (b && !f.act.bubble && !b.grab) {
      const r = boxWorld(f, b);
      const sm = f.act.smash;
      cx.save(); cx.globalAlpha = sm ? 0.8 : 0.55; cx.strokeStyle = sm && f.act.k > 0.9 ? '#ffffff' : d.accent; cx.lineWidth = sm ? 10 : 6; cx.lineCap = 'round';
      cx.beginPath();
      const ccx = r.x + r.w / 2, ccy = r.y + r.h / 2, rr = Math.max(r.w, r.h) / 2;
      if (b.both) cx.ellipse(ccx, ccy, r.w / 2, r.h / 2, 0, 0, Math.PI * 2);
      else if (f.act.kind === 'up') cx.arc(ccx, ccy + rr * 0.5, rr, Math.PI * 1.1, Math.PI * 1.9);
      else if (f.act.kind === 'down') cx.arc(ccx, ccy - rr * 0.5, rr, Math.PI * 0.15, Math.PI * 0.85);
      else if (f.act.kind === 'upspc' || d.special === 'gust' && f.act.kind === 'spc') cx.ellipse(ccx, ccy, r.w / 2, r.h / 2, 0, 0, Math.PI * 2);
      else cx.arc(ccx - f.facing * rr * 0.5, ccy, rr, f.facing > 0 ? -1.1 : Math.PI - 1.1 + 0.2, f.facing > 0 ? 1.1 : Math.PI + 1.1);
      cx.stroke(); cx.globalAlpha = 0.25; cx.lineWidth = sm ? 30 : 16; cx.stroke(); cx.restore();
    }
  }
  // player tag
  const col = f.brain ? '#6b7280' : (f.idx === 0 ? '#e63946' : '#2a6fdb');
  const ty = f.y - f.h - 24 + Math.sin(frame * 0.1) * 2;
  poly(cx, [[f.x - 7, ty], [f.x + 7, ty], [f.x, ty + 9]], col);
  cx.fillStyle = col; cx.font = 'bold 15px Bahnschrift, "Trebuchet MS", sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'alphabetic';
  cx.fillText(f.brain ? 'CPU' : 'P' + (f.idx + 1), f.x, ty - 3);
  if (f.tag) { // tiny name tag
    cx.font = '600 9px Bahnschrift, "Trebuchet MS", sans-serif'; cx.globalAlpha = 0.85;
    cx.lineWidth = 2.5; cx.strokeStyle = 'rgba(255,250,241,.9)'; cx.lineJoin = 'round';
    cx.strokeText(f.tag, f.x, ty - 19); cx.fillStyle = '#1d2340'; cx.fillText(f.tag, f.x, ty - 19); cx.globalAlpha = 1;
  }
}

function drawProj(p) {
  cx.save(); cx.translate(p.x, p.y);
  if (p.type === 'peanut') {
    drawPeanutShell(cx, 0, 0, 0.8, p.t * 0.3 + p.spin);
  } else if (p.type === 'ebib') {
    cx.rotate(p.t * 0.4);
    for (let i = 0; i < 7; i++) { const a = -1.6 + i * 0.42; ell(cx, Math.cos(a) * 9, Math.sin(a) * 9, 4.4 - i * 0.35, 3.2, i % 2 ? '#ffffff' : '#ffb38a'); }
    poly(cx, [[Math.cos(1.3) * 9, Math.sin(1.3) * 9], [Math.cos(1.3) * 9 - 6, Math.sin(1.3) * 9 + 5], [Math.cos(1.3) * 9 + 3, Math.sin(1.3) * 9 + 6]], '#ffb38a');
  } else if (p.type === 'veg') {
    cx.rotate(p.t * 0.25 * Math.sign(p.vx || 1));
    if (p.kind === 'tomato') { ell(cx, 0, 0, 9, 9, '#e63946'); ell(cx, 0, 0, 6.5, 6.5, '#ff6b6b'); [[-2, -2], [2, 1], [-1, 3], [3, -3]].forEach(([x, y]) => ell(cx, x, y, 0.9, 1.4, '#ffd6a5')); }
    else if (p.kind === 'lettuce') { cx.beginPath(); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, r = k % 2 ? 8 : 11; cx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } cx.closePath(); cx.fillStyle = '#7cc24a'; cx.fill(); line(cx, -7, 0, 7, 0, '#b9e28c', 1.2); }
    else { poly(cx, [[-8, 6], [8, 6], [6, -6], [-8, -2]], '#ffd23f'); ell(cx, -2, 1, 1.6, 1.4, '#e9b500'); ell(cx, 3, -2, 1.3, 1.1, '#e9b500'); }
  } else if (p.type === 'chab') {
    cx.rotate(p.x * 0.05 * Math.sign(p.vx || 1)); drawChabwick(cx, 0, 0, 11, p.mat, p.t);
  } else if (p.type === 'mackerel') {
    cx.rotate(p.t * 0.2 * Math.sign(p.vx || 1));
    ell(cx, 0, 0, 13, 5, '#7fa6c4'); ell(cx, 1, 1.5, 11, 2.5, '#e6eef4');
    cx.strokeStyle = '#1f3b57'; cx.lineWidth = 1; for (let k = -2; k <= 2; k++) { cx.beginPath(); cx.moveTo(k * 4 - 2, -4); cx.quadraticCurveTo(k * 4, -2, k * 4 + 2, -4); cx.stroke(); }
    poly(cx, [[-12, 0], [-19, -6], [-19, 6]], '#5b84a6'); ell(cx, 8, -1, 1.3, 1.3, '#111');
  } else if (p.type === 'ringb') {
    cx.rotate(p.t * 0.35);
    for (let i = 0; i < 8; i++) { cx.beginPath(); cx.arc(0, 0, 11, i * Math.PI / 4, (i + 1) * Math.PI / 4); cx.strokeStyle = i % 2 ? '#ffffff' : '#2a6fdb'; cx.lineWidth = 7; cx.stroke(); }
  } else if (p.type === 'bananab') {
    cx.rotate(p.t * 0.4);
    cx.beginPath(); cx.arc(0, 4, 11, Math.PI * 1.1, Math.PI * 1.9); cx.strokeStyle = '#ffd23f'; cx.lineWidth = 6; cx.lineCap = 'round'; cx.stroke();
    ell(cx, -9, -1.5, 1.6, 1.6, '#6a4a12');
  } else if (p.type === 'seed') {
    cx.rotate(Math.atan2(p.vy, p.vx)); ell(cx, 0, 0, 4.5, 2.6, '#1b1b1b'); ell(cx, 1, -0.8, 1.4, 0.8, 'rgba(255,255,255,.5)');
  } else if (p.type === 'zzz') {
    const a = Math.min(1, p.life / 30);
    cx.globalAlpha = 0.55 * a; ell(cx, 0, 0, 22, 15, '#e3ecff'); ell(cx, -12, 3, 12, 10, '#e3ecff'); ell(cx, 12, 2, 13, 10, '#e3ecff');
    cx.globalAlpha = a; cx.fillStyle = '#3d78a8'; cx.font = 'bold 16px "Cooper Black", Georgia, serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillText('Z', -7, 3); cx.font = 'bold 12px "Cooper Black", Georgia, serif'; cx.fillText('z', 5, -2); cx.font = 'bold 9px "Cooper Black", Georgia, serif'; cx.fillText('z', 13, -7);
  } else if (p.type === 'water') {
    cx.rotate(Math.atan2(p.vy, p.vx)); ell(cx, 0, 0, 7, 4, 'rgba(140,210,245,.9)'); ell(cx, 2, -1, 2.5, 1.4, '#ffffff');
  } else if (p.type === 'pseed') {
    if (p.landed) { // planted: a little soil mound with the seed tip and a sprout poking out
      if (p.life < 120 && frame % 10 < 5) cx.globalAlpha = 0.4;
      ell(cx, 0, 2, 9, 3.5, '#7a4e26'); ell(cx, -1, 1, 6, 2, '#94633a');
      cx.save(); cx.rotate(-0.25); ell(cx, 0, -1.5, 2.6, 4, '#f6ecc8'); ell(cx, 0.6, -2, 1, 2.2, '#fffaf0'); cx.restore();
      const sw = Math.sin(frame * 0.08 + p.x * 0.1) * 0.15;
      cx.save(); cx.rotate(sw); line(cx, 1, -3, 1, -9, '#4f8a3a', 1.4); ell(cx, -2, -9, 3, 1.6, '#6db04a', 0.4); ell(cx, 4, -10, 3, 1.6, '#6db04a', -0.4); cx.restore();
    } else {
      cx.rotate(p.t * 0.35 + p.spin);
      ell(cx, 0, 0, 3.4, 5.2, '#f6ecc8'); ell(cx, 0.8, -0.8, 1.3, 3, '#fffaf0'); ell(cx, 0, 4.6, 1.3, 0.9, '#d9c79a');
    }
  } else if (p.type === 'peel') {
    if (!p.landed) cx.rotate(p.t * 0.3);
    ell(cx, 0, 2, 7, 4, '#f4d03f');
    [-1, 1].forEach(s => { cx.save(); cx.rotate(s * 0.9); ell(cx, 0, -6, 3.5, 8, '#ffd23f'); cx.restore(); });
    ell(cx, 0, -1, 2, 2, '#7a5a12');
    if (p.landed && p.life < 120 && frame % 10 < 5) cx.globalAlpha = 0.4;
  } else if (p.type === 'plate') {
    cx.scale(1, 0.45); cx.rotate(p.t * 0.4);
    ell(cx, 0, 0, 16, 16, '#e8eef5'); ell(cx, 0, 0, 11, 11, '#ffffff');
    [[-5, -3], [4, -5], [0, 5], [6, 3]].forEach(([x, y]) => { cx.fillStyle = '#ffd23f'; cx.fillRect(x - 2.5, y - 2.5, 5, 5); });
  } else if (p.type === 'cube') {
    cx.rotate(p.t * 0.3 + p.spin);
    cx.fillStyle = '#ffd23f'; cx.fillRect(-6, -6, 12, 12); ell(cx, 2, -1, 1.8, 1.6, '#e9b500'); ell(cx, -2, 3, 1.4, 1.3, '#e9b500');
  } else if (p.type === 'shuriken') {
    cx.rotate(p.t * 0.6);
    for (let k = 0; k < 4; k++) { cx.rotate(Math.PI / 2); poly(cx, [[0, -3], [13, 0], [0, 3]], '#8a94a6'); }
    ell(cx, 0, 0, 4.5, 4.5, '#f7f4ee'); ell(cx, 0, 0, 1.8, 1.8, '#3a3a48');
  } else if (p.type === 'cheese') {
    cx.rotate(p.t * 0.25 * Math.sign(p.vx));
    poly(cx, [[-12, 8], [12, 8], [10, -9]], '#ffd23f');
    ell(cx, 2, 3, 2.4, 2, '#e9b500'); ell(cx, 7, -2, 1.8, 1.6, '#e9b500'); ell(cx, -4, 5, 1.6, 1.4, '#e9b500');
  } else if (p.type === 'present') {
    cx.rotate(p.t * 0.15);
    cx.fillStyle = '#e63946'; cx.fillRect(-12, -12, 24, 24);
    cx.fillStyle = '#2a9d58'; cx.fillRect(-3, -12, 6, 24); cx.fillRect(-12, -3, 24, 6);
    ell(cx, -5, -14, 5, 3, '#ffd23f', -0.5); ell(cx, 5, -14, 5, 3, '#ffd23f', 0.5);
  } else if (p.type === 'note') {
    drawNote(cx, 0, 6, 1.2, p.col);
    cx.globalAlpha = 0.25; ell(cx, 0, 0, 16, 16, p.col);
  }
  cx.restore();
}

function drawParts() {
  for (const p of parts) {
    const a = p.life / p.max; cx.globalAlpha = Math.max(0, a);
    if (p.type === 'dot') ell(cx, p.x, p.y, p.size * a + 0.5, p.size * a + 0.5, p.col);
    else if (p.type === 'ring') { cx.beginPath(); cx.arc(p.x, p.y, p.r * (1.2 - a), 0, Math.PI * 2); cx.strokeStyle = p.col; cx.lineWidth = 5 * a; cx.stroke(); }
    else if (p.type === 'streak') line(cx, p.x, p.y, p.x - p.vx * 3, p.y, p.col, p.size);
    else if (p.type === 'text') {
      cx.font = 'bold 22px "Cooper Black", Georgia, serif'; cx.textAlign = 'center';
      cx.lineWidth = 4; cx.strokeStyle = '#1d2340'; cx.strokeText(p.txt, p.x, p.y); cx.fillStyle = p.col; cx.fillText(p.txt, p.x, p.y);
    }
  }
  cx.globalAlpha = 1;
}

const hudCanvas = {};
function dmgColor(d) { const k = Math.min(1, d / 150); return `rgb(${Math.round(255 - k * 80)},${Math.round(250 - k * 210)},${Math.round(240 - k * 200)})`; }
// Each player's card is drawn into its own little picture and only redrawn when something on it changes
// (damage, stocks, charge, getting hit); the portrait's idle animation updates 15 times a second.
const hudCache = [{}, {}], HUD_PAD = 14;
function drawHUD() {
  game.fighters.forEach((f, i) => {
    const x = i === 0 ? 24 : W - 324, y = 20;
    const ch = f.act && f.act.kind === 'charge' ? f.act.charge / 60 : -1;
    const key = [SC, Math.floor(f.dmg), f.stocks, cfg.stocks, f.hitstun > 0, f.shakeDmg > 0 ? frame : 0,
      ch < 0 ? -1 : ch >= 1 ? 'max' + (frame % 8 < 4) : Math.round(ch * 40), frame >> 2, f.skin, f.def.id, f.tag, !!f.brain].join('|');
    const hc = hudCache[i];
    if (!hc.cv) hc.cv = document.createElement('canvas');
    if (hc.key !== key) {
      hc.key = key;
      const cw = Math.ceil((305 + HUD_PAD * 2) * SC), chh = Math.ceil((97 + HUD_PAD * 2) * SC);
      if (hc.cv.width !== cw || hc.cv.height !== chh) { hc.cv.width = cw; hc.cv.height = chh; }
      const c = hc.cv.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cw, chh);
      c.setTransform(SC, 0, 0, SC, HUD_PAD * SC, HUD_PAD * SC);
      drawHUDCard(c, f, i);
    }
    cx.drawImage(hc.cv, x - HUD_PAD, y - HUD_PAD, hc.cv.width / SC, hc.cv.height / SC);
  });
}
function drawHUDCard(c, f, i) {
  const w = 300, h = 92;
  const pc = f.brain ? '#6b7280' : (i === 0 ? '#e63946' : '#2a6fdb');
  c.save(); c.rotate(i === 0 ? -0.015 : 0.015);
  c.fillStyle = '#1d2340'; c.beginPath(); c.roundRect(5, 5, w, h, 18); c.fill();
  c.fillStyle = '#fffaf1'; c.beginPath(); c.roundRect(0, 0, w, h, 18); c.fill();
  c.strokeStyle = '#1d2340'; c.lineWidth = 3; c.stroke();
  c.fillStyle = pc; c.beginPath(); c.roundRect(0, 0, 92, h, [18, 0, 0, 18]); c.fill();
  c.save(); c.beginPath(); c.roundRect(0, 0, 92, h, [18, 0, 0, 18]); c.clip();
  c.translate(46, h - 6); const s = portraitScale(f.def); c.scale(s, s);
  c.filter = f.def.skins[f.skin].f;
  f.def.draw(c, { t: frame, atk: null, hurt: f.hitstun > 0 }); c.restore(); c.filter = 'none';
  if (f.act && f.act.kind === 'charge') { // smash charge meter
    const k = f.act.charge / 60;
    c.fillStyle = '#eadfcb'; c.beginPath(); c.roundRect(104, 80, 120, 7, 3.5); c.fill();
    c.fillStyle = k >= 1 ? (frame % 8 < 4 ? '#e63946' : '#f4b41a') : '#f4b41a'; c.beginPath(); c.roundRect(104, 80, Math.max(7, 120 * k), 7, 3.5); c.fill();
  }
  c.fillStyle = '#1d2340'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.font = 'bold 13px Bahnschrift, "Trebuchet MS", sans-serif';
  const who = f.brain ? 'CPU' : f.tag ? f.tag.toUpperCase() : 'PLAYER ' + (i + 1);
  if (f.def.cardName) { // long double names are stacked on the right: HappyPing / & / Chabwick
    c.fillText(who, 104, 22);
    c.textAlign = 'right'; c.font = 'bold 12px Bahnschrift, "Trebuchet MS", sans-serif';
    f.def.cardName.replace(/&amp;/g, '&').split('<br>').forEach((ln, k) => c.fillText(ln.toUpperCase(), 292, 22 + k * 14));
    c.textAlign = 'left';
  } else c.fillText(who + '  ·  ' + f.def.name.toUpperCase(), 104, 22);
  const js = f.shakeDmg > 0 ? (Math.random() - 0.5) * 5 : 0;
  c.font = '48px "Cooper Black", "Rockwell Extra Bold", Georgia, serif';
  c.lineWidth = 6; c.strokeStyle = '#1d2340'; c.lineJoin = 'round';
  const txt = Math.floor(f.dmg) + '%';
  c.strokeText(txt, 104 + js, 70 + js); c.fillStyle = dmgColor(f.dmg); c.fillText(txt, 104 + js, 70 + js);
  for (let k = 0; k < cfg.stocks; k++) {
    const alive = k < f.stocks;
    ell(c, 280 - k * 22, 76, 8, 8, alive ? f.def.color : '#e2d7c3');
    if (alive) ell(c, 280 - k * 22, 76, 3, 3, f.def.accent);
  }
  c.restore();
}

function drawOffscreen() {
  game.fighters.forEach(f => {
    if (f.dead) return;
    const sx = (f.x - cam.x) * cam.z + W / 2, sy = (f.y - f.h / 2 - cam.y) * cam.z + H / 2;
    if (sx > 0 && sx < W && sy > 0 && sy < H) return;
    const px = Math.max(40, Math.min(W - 40, sx)), py = Math.max(140, Math.min(H - 70, sy));
    ell(cx, px, py, 28, 28, '#fffaf1'); cx.beginPath(); cx.arc(px, py, 28, 0, Math.PI * 2); cx.strokeStyle = f.brain ? '#6b7280' : (f.idx ? '#2a6fdb' : '#e63946'); cx.lineWidth = 4; cx.stroke();
    cx.save(); cx.beginPath(); cx.arc(px, py, 26, 0, Math.PI * 2); cx.clip(); cx.translate(px, py + 22); cx.scale(0.55 * f.facing, 0.55); cx.filter = f.def.skins[f.skin].f; f.def.draw(cx, f.pose()); cx.restore(); cx.filter = 'none';
  });
}

function drawCountdown() {
  let txt = null, s = 1;
  if (game.count > 50) { const n = Math.ceil((game.count - 50) / 50); txt = String(n); s = 1 + ((game.count - 50) % 50) / 50; }
  else if (game.count > 0) { txt = 'GO!'; s = 1 + game.count / 80; }
  if (game.over) { txt = 'GAME!'; s = 1 + Math.max(0, 30 - game.over) / 30; }
  if (!txt) return;
  cx.save(); cx.translate(W / 2, H / 2 - 40); cx.scale(s, s); cx.rotate(-0.05);
  cx.font = '120px "Cooper Black", "Rockwell Extra Bold", Georgia, serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.lineWidth = 14; cx.strokeStyle = '#1d2340'; cx.lineJoin = 'round'; cx.strokeText(txt, 0, 0);
  cx.fillStyle = txt === 'GO!' || txt === 'GAME!' ? '#e63946' : '#f4b41a'; cx.fillText(txt, 0, 0);
  cx.restore();
}

// ===== Loop =====
// The game runs 60 ticks a second. A picture is only drawn when a tick has happened, so 120 Hz screens
// no longer draw every scene twice; behind the menus the backdrop is drawn every other tick.
let last = performance.now(), acc = 0, ticks = 0, WX_STEPS = 0;
const speed = { avg: 1000 / 60, slow: 0, fast: 0, wait: 120, failed: [] };
function watchSpeed(dt) {
  if (scr !== 'fight' || document.hidden || dt > 90) { speed.slow = speed.fast = 0; speed.avg = 1000 / 60; return; }
  speed.avg += (dt - speed.avg) * 0.05;
  if (speed.wait > 0) { speed.wait--; return; }
  if (speed.avg > 21) { // frames are coming in late: draw fewer pixels
    if (++speed.slow > 45) {
      let l = qLevel; while (l < QUALITY.length - 1 && qScale(l) >= qScale(qLevel)) l++;
      if (qScale(l) < qScale(qLevel)) { speed.failed[qLevel] = (speed.failed[qLevel] || 0) + 1; setQuality(l); }
      speed.slow = 0; speed.fast = 0; speed.avg = 1000 / 60; speed.wait = 120;
    }
  } else speed.slow = 0;
  if (speed.avg < 17.6) { // smooth for a while: try one step sharper (not a step that already failed twice)
    if (++speed.fast > 900 && qLevel > 0) {
      let l = qLevel; while (l > 0 && qScale(l) <= qScale(qLevel)) l--;
      if (qScale(l) > qScale(qLevel) && (speed.failed[l] || 0) < 2) setQuality(l);
      speed.fast = 0; speed.wait = 120;
    }
  } else speed.fast = 0;
}
function loop(now) {
  const dt = now - last;
  acc += Math.min(100, dt); last = now;
  let steps = 0; // never try to catch up more than 2 steps at once (avoids a slow-down spiral)
  // while paused the fight stands still, but controllers still have to be read so they can drive the pause menu
  // an error inside one tick is logged instead of stopping the loop, so the game can never freeze on it
  while (acc >= 1000 / 60 && steps < 2) { try { if (scr !== 'paused') step(); else if (typeof pollPad === 'function') pollPad(); } catch (e) { console.error(e); } acc -= 1000 / 60; steps++; }
  if (acc > 1000 / 60) acc = 0;
  watchSpeed(dt);
  if (steps) { ticks++; WX_STEPS += steps; }
  // the victory celebration covers the whole window with its own picture, so the stage behind it isn't drawn
  const hidden = scr === 'results' && typeof VIC !== 'undefined' && VIC.on;
  if (!hidden && (needDraw || steps && (scr === 'fight' || ticks % 2 === 0))) { needDraw = false; try { render(); } catch (e) { console.error(e); } WX_STEPS = 0; }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);


;// ==================== menu.js ====================
// ===== Menus =====
const $ = id => document.getElementById(id);
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  if (id) scr = id;
  if (id !== 'select') hideHoverStats();
}
const sel = { pick: [0, 1], cur: [0, 1], ready: [false, false], skin: [0, 0], stage: 0, stageCur: 0, hidden: [false, false] };
const isHidden = s => sel.ready[s] && sel.hidden[s]; // random picks stay secret until the fight starts

// ----- unlock progress (kept in this browser) -----
const SAVE_KEY = 'mpcSmash.v1';
let save = { matches: 0, unlocked: {} };
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) save = Object.assign(save, s); } catch (e) { }
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { } }
const isLocked = c => !!(c.lock && !save.unlocked[c.lock.key]);
function recordMatch(g) {
  save.matches++;
  g.newly = [];
  const unlock = k => { if (!save.unlocked[k]) { save.unlocked[k] = true; g.newly.push(CHARS.find(c => c.lock && c.lock.key === k)); } };
  if (save.matches >= 2) unlock('mickey');
  if (g.mode === 'bot' && g.botLevel >= 1 && g.winner && !g.winner.brain) unlock('sheppard');
  // secret fighters
  save.kos = (save.kos || 0) + g.fighters.filter(f => !f.brain).reduce((n, f) => n + f.kos, 0);
  const champ = g.winner && !g.winner.brain ? g.winner.def.id : null;
  if (['nono', 'gale', 'holliedee', 'waddles'].includes(champ)) unlock('waddles');
  if (save.matches >= 5) unlock('pato');
  if (champ && STAGE.id === 'reef') unlock('verano');
  if (save.kos >= 10) unlock('rosa');
  if (champ === 'owa') unlock('platana');
  if (['pato', 'verano', 'rosa', 'platana'].every(k => save.unlocked[k])) unlock('mi');
  if (g.mode === 'bot' && g.botLevel === 2 && champ) save.hardWins = (save.hardWins || 0) + 1;
  if (champ === 'holliedee') unlock('peanut');
  if (champ === 'cocodun') unlock('ebidun');
  if (save.matches >= 15) unlock('sambammerham');
  if (champ && STAGE.id === 'street') unlock('pumpkindun');
  if (save.unlocked.ebidun && save.unlocked.pumpkindun) unlock('pisangdun');
  if ((save.hardWins || 0) >= 3) unlock('happyping');
  if (save.matches >= 25) unlock('xping');
  if (champ === 'pumpkindun') unlock('brocodun');
  // the newest secret fighters (Platte Tys to Celeste)
  if (champ === 'owen') unlock('plattetys');
  if (save.matches >= 10) unlock('heyman');
  if (save.kos >= 25) unlock('artis');
  if (champ && STAGE.id === 'koefort') unlock('cptdodo');
  if (champ === 'minnie' || champ === 'mickey') unlock('simo');
  if (champ && STAGE.id === 'cherry') unlock('hope');
  if (save.matches >= 20) unlock('pongo');
  if (champ === 'heyman') unlock('celeste');
  // Fonjum & Adelie, Leon, Slalie and Ben
  if (save.matches >= 30) unlock('fonjum');
  if (champ === 'bagheera') unlock('leon');
  if (champ === 'hope') unlock('slalie');
  if (champ && STAGE.id === 'street') unlock('ben');
  // Eierwarmio, Mac and Eerweer
  if (champ && STAGE.id === 'iceberg') unlock('eierwarmio');
  if (champ === 'mickey') unlock('mac');
  if (save.matches >= 40) unlock('eerweer');
  // stats for each in-game name
  save.nameStats = save.nameStats || {};
  g.fighters.forEach(f => {
    if (f.brain || !f.tag) return;
    const s = save.nameStats[f.tag] = save.nameStats[f.tag] || { matches: 0, wins: 0, kos: 0, falls: 0, dmg: 0, fav: {} };
    s.matches++; if (g.winner === f) s.wins++;
    s.kos += f.kos; s.falls += f.falls; s.dmg += Math.round(f.dealt);
    s.fav[f.def.id] = (s.fav[f.def.id] || 0) + 1;
  });
  persist();
}

// ----- roster cards -----
const roster = $('roster');
function buildRoster() {
  roster.innerHTML = '';
  CHARS.forEach((c, i) => {
    const el = document.createElement('div'), lk = isLocked(c);
    el.className = 'card' + (lk ? ' locked' : ''); el.dataset.i = i;
    const bar = (k, v) => `<div class="stat">${k}<i><b style="width:${v * 20}%;background:${c.color}"></b></i></div>`;
    el.innerHTML = `<span class="cur c1">P1</span><span class="cur c2">P2</span>
      <canvas width="200" height="150" style="background:${c.id === 'cocodun' ? 'transparent' : c.accent + '22'}"></canvas>` + (lk
        ? `<h3>???</h3><div class="tag">🔒 ${c.lock.text}</div>`
        : `<h3 style="color:${c.color}">${c.cardName || c.name}</h3>`);
    el.onclick = () => { ac(); const s = activeSlot(); if (s < 0) return; sel.cur[s] = i; lock(s); };
    el.onmouseenter = () => { showHoverStats(c, lk); const s = activeSlot(); if (s >= 0) { sel.cur[s] = i; refreshSelect(); } };
    el.onmouseleave = hideHoverStats;
    roster.appendChild(el);
  });
}
const activeSlot = () => !sel.ready[0] ? 0 : !sel.ready[1] ? 1 : -1;
// stats panel at the bottom left, shown while the mouse is over a fighter
function showHoverStats(c, lk) {
  const box = $('hoverStats');
  const bar = (k, v) => `<div class="hrow"><span>${k}</span><i><b style="width:${v * 20}%;background:${c.color}"></b></i><em>${v}/5</em></div>`;
  box.innerHTML = lk
    ? `<h4>???</h4><div class="hlock">🔒 ${c.lock.text}</div>`
    : `<h4 style="color:${c.color};text-align:center;line-height:1.05">${c.cardName || c.name}</h4><div class="hbars">${bar('Power', c.stats.power)}${bar('Speed', c.stats.speed)}${bar('Weight', c.stats.weight)}</div>
       <div class="hmoves"><b>Neutral special:</b> ${c.specialName}<br><b>Up special:</b> ${c.upName}</div>`;
  box.classList.add('on');
}
function hideHoverStats() { $('hoverStats').classList.remove('on'); }

function chips(id, vals, key, labels) {
  const box = $(id); box.innerHTML = '';
  vals.forEach((v, k) => {
    const b = document.createElement('button'); b.className = 'chip' + (cfg[key] === v ? ' sel' : '');
    b.textContent = labels ? labels[k] : v;
    b.onclick = () => { cfg[key] = v; chips(id, vals, key, labels); if (scr === 'select') refreshSelect(); };
    box.appendChild(b);
  });
}
chips('stockChips', [1, 2, 3, 5], 'stocks');
chips('botChips', [0, 1, 2], 'botLevel', ['Easy', 'Normal', 'Hard']);

function openSelect(mode) {
  if (mode) cfg.mode = mode;
  sel.ready = [false, false]; sel.hidden = [false, false];
  CHARS.forEach((c, i) => { if (isLocked(c)) sel.cur = sel.cur.map(v => v === i ? 0 : v); });
  $('botGrp').style.display = cfg.mode === 'bot' ? '' : 'none';
  buildRoster(); show('select'); refreshSelect(); renderNameRow(0); renderNameRow(1); fitNames();
}
// ----- in-game names, saved on the player's account -----
sel.names = [null, null];
const escHTML = s => s.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
function savedNames() { if (!Array.isArray(save.names)) save.names = []; return save.names; }
function renderNameRow(s) {
  const row = document.querySelector('#slot' + (s + 1) + ' .nameRow');
  if (row._stats) { row._stats.remove(); row._stats = null; }
  if (s === 1 && cfg.mode === 'bot') { row.innerHTML = ''; sel.names[1] = null; return; }
  const names = savedNames();
  if (sel.names[s] && !names.includes(sel.names[s])) sel.names[s] = null;
  row.innerHTML = `<span class="lbl">Name</span><select><option value="">no name</option>${names.map(n => `<option value="${escHTML(n)}"${n === sel.names[s] ? ' selected' : ''}>${escHTML(n)}</option>`).join('')}<option value="__new">+ New name…</option></select>
    <span class="newName" style="display:none"><input maxlength="12" placeholder="Type a name"> <button class="chip" type="button">OK</button></span>`;
  const ns = sel.names[s] && (save.nameStats || {})[sel.names[s]];
  if (sel.names[s]) {
    const st = document.createElement('div'); st.className = 'nstats';
    if (ns && ns.matches) {
      const favId = Object.entries(ns.fav || {}).sort((a, b) => b[1] - a[1])[0], fav = favId && CHARS.find(c => c.id === favId[0]);
      st.innerHTML = `<b>${ns.matches}</b> matches · <b>${ns.wins}</b> wins (${Math.round(ns.wins / ns.matches * 100)}%) · <b>${ns.kos}</b> KOs · <b>${ns.falls}</b> falls · <b>${ns.dmg}%</b> dealt${fav ? ` · fav: <b>${fav.name}</b>` : ''}`;
    } else st.textContent = 'No matches yet with this name';
    row.after(st); row._stats = st;
  }
  const pick = row.querySelector('select'), box = row.querySelector('.newName'), inp = box.querySelector('input');
  pick.onchange = () => {
    if (pick.value === '__new') { pick.style.display = 'none'; box.style.display = ''; inp.focus(); }
    else { sel.names[s] = pick.value || null; if (sel.names[s] && sel.names[1 - s] === sel.names[s]) sel.names[1 - s] = null; renderNameRow(0); renderNameRow(1); }
  };
  const done = () => {
    const v = inp.value.trim().slice(0, 12);
    if (v) {
      const ex = names.find(n => n.toLowerCase() === v.toLowerCase());
      if (!ex) { names.push(v); persist(); }
      sel.names[s] = ex || v;
      if (sel.names[1 - s] === sel.names[s]) sel.names[1 - s] = null;
      sfx.count(true);
    }
    renderNameRow(0); renderNameRow(1);
  };
  box.querySelector('button').onclick = done;
  inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); done(); } else if (e.key === 'Escape') renderNameRow(s); };
}
// shrink names that don't fit their box
function fitText(el, max, min) {
  let s = max; el.style.fontSize = s + 'px';
  while (el.scrollWidth > el.clientWidth + 0.5 && s > min) { s -= 0.5; el.style.fontSize = s + 'px'; }
}
function fitNames() {
  if (scr !== 'select') return;
  document.querySelectorAll('.card h3').forEach(h => fitText(h, 20, 9));
  document.querySelectorAll('.slot .nm').forEach(n => fitText(n, 26, 12));
}
addEventListener('resize', fitNames);
function lock(s) {
  const c = CHARS[sel.cur[s]];
  if (isLocked(c)) { tone(110, 0.2, 'square', 0.05); return; }
  sel.hidden[s] = false;
  if (sel.pick[s] !== sel.cur[s] && !sel.ready[s]) sel.skin[s] = sel.skin[s] % c.skins.length;
  sel.ready[s] = true; sel.pick[s] = sel.cur[s];
  // mirror match: give the second player a different skin
  if (sel.ready[0] && sel.ready[1] && sel.pick[0] === sel.pick[1] && sel.skin[0] === sel.skin[1]) sel.skin[1] = (sel.skin[1] + 1) % c.skins.length;
  sfx.count(s === 1);
  refreshSelect();
}
function unlock() {
  if (sel.ready[1]) { sel.ready[1] = false; sel.hidden[1] = false; } else { sel.ready[0] = false; sel.hidden[0] = false; }
  refreshSelect();
}
function cycleSkin(s, d) {
  const c = CHARS[sel.cur[s]]; if (isLocked(c)) return;
  sel.skin[s] = (sel.skin[s] + d + c.skins.length) % c.skins.length; tone(660 + sel.skin[s] * 80, 0.06, 'triangle', 0.04);
  refreshSelect();
}
function moveCur(s, d) {
  sel.cur[s] = (sel.cur[s] + d + CHARS.length) % CHARS.length; sel.skin[s] = 0; refreshSelect();
}
function refreshSelect() {
  document.querySelectorAll('.card').forEach((el, i) => {
    el.classList.toggle('h1', sel.cur[0] === i && !isHidden(0)); el.classList.toggle('h2', sel.cur[1] === i && !isHidden(1) && (cfg.mode === '2p' || sel.ready[0]));
    el.querySelector('.c2').textContent = cfg.mode === 'bot' ? 'CPU' : 'P2';
    el.querySelector('.c2').style.background = cfg.mode === 'bot' ? 'var(--cpu)' : '';
  });
  [0, 1].forEach(s => {
    const slot = $('slot' + (s + 1)), c = CHARS[sel.ready[s] ? sel.pick[s] : sel.cur[s]], hidden = s === 1 && cfg.mode === 'bot' && !sel.ready[0] || isHidden(s);
    const lk = isLocked(c);
    slot.classList.toggle('ready', sel.ready[s]);
    slot.querySelector('.nm').textContent = isHidden(s) ? 'Random' : hidden ? '?' : lk ? '???' : c.name;
    slot.querySelector('.nm').style.color = isHidden(s) ? 'var(--ink)' : c.color;
    slot.querySelector('.info').innerHTML = ''; // move names are shown in the hover panel instead
    const sk = slot.querySelector('.skins');
    sk.innerHTML = hidden || lk ? '' : c.skins.map((k, j) => `<span class="dot${j === sel.skin[s] ? ' on' : ''}" data-j="${j}" title="${k.name}" style="${k.dot ? `background:${k.dot}` : `background:${c.dotColor || c.color};filter:${k.f}`}"></span>`).join('') + `<em>${c.skins[sel.skin[s]].name}</em>`;
    sk.querySelectorAll('.dot').forEach(dn => dn.onclick = e => { e.stopPropagation(); sel.skin[s] = +dn.dataset.j; refreshSelect(); });
    const st = slot.querySelector('.st');
    if (s === 1) {
      slot.querySelector('.who').textContent = cfg.mode === 'bot' ? 'CPU · ' + ['Easy', 'Normal', 'Hard'][cfg.botLevel] : 'Player 2';
      slot.querySelector('.who').style.color = cfg.mode === 'bot' ? 'var(--cpu)' : '';
      slot.style.borderColor = cfg.mode === 'bot' ? 'var(--cpu)' : 'var(--p2)';
    }
    if (sel.ready[s]) st.textContent = isHidden(s) ? '✓ Ready! (secret random pick)' : '✓ Ready!';
    else if (lk) st.textContent = '🔒 ' + c.lock.text;
    else if (s === 0) st.innerHTML = '<kbd>A</kbd><kbd>D</kbd> fighter · <kbd>W</kbd><kbd>S</kbd> skin · <kbd>F</kbd> lock';
    else st.innerHTML = cfg.mode === 'bot' ? (sel.ready[0] ? 'P1 picks the CPU: <kbd>A</kbd><kbd>D</kbd> <kbd>W</kbd><kbd>S</kbd> <kbd>F</kbd>' : 'Waiting for P1…') : '<kbd>←</kbd><kbd>→</kbd> fighter · <kbd>↑</kbd><kbd>↓</kbd> skin · <kbd>K</kbd> lock';
  });
  $('btnFight').disabled = !(sel.ready[0] && sel.ready[1]);
  document.querySelectorAll('.slot .nm').forEach(n => { if (scr === 'select') fitText(n, 26, 12); });
}

// ----- stage select -----
const stageGrid = $('stageGrid');
STAGES.forEach((s, i) => {
  const el = document.createElement('div'); el.className = 'scard';
  el.innerHTML = `<canvas width="384" height="216"></canvas><h3>${s.name}</h3><div class="tag">${s.sub}</div>`;
  el.onclick = () => { sel.stageCur = i; pickStage(); };
  el.onmouseenter = () => { sel.stageCur = i; refreshStages(); };
  stageGrid.appendChild(el);
});
let previewT = 0;
function openStages() { show('stages'); thumbsDone = 0; refreshStages(); }
function refreshStages() {
  document.querySelectorAll('.scard').forEach((el, i) => el.classList.toggle('on', i === sel.stageCur));
  if (!game) STAGE = STAGES[sel.stageCur]; // live backdrop behind the menu
}
function pickStage() { closeMusic(); sel.stage = sel.stageCur; sfx.count(true); startMatch(); }

// ----- music menu (press 1 on the stage screen) -----
sel.music = 'auto'; let musicOpen = false, musicCur = 0;
function renderMusic() {
  $('musicList').innerHTML = MUSIC_LIST.map((m, i) => `<div class="song${i === musicCur ? ' on' : ''}${m.id === sel.music ? ' picked' : ''}" data-i="${i}"><div class="ic">${m.id === 'off' ? '✕' : '♪'}</div><div><b>${m.name}</b><span>${m.desc}</span></div></div>`).join('');
  $('musicList').querySelectorAll('.song').forEach(el => {
    el.onclick = () => { musicCur = +el.dataset.i; chooseMusic(); };
    el.onmouseenter = () => { if (musicCur !== +el.dataset.i) { musicCur = +el.dataset.i; renderMusic(); preview(); } };
  });
  $('musicName').textContent = MUSIC_LIST.find(m => m.id === sel.music).name;
}
function preview() { const m = MUSIC_LIST[musicCur].id; Music.play(m === 'auto' ? STAGE_SONG[STAGES[sel.stageCur].id] : m); }
function openMusic() { musicOpen = true; musicCur = MUSIC_LIST.findIndex(m => m.id === sel.music); $('musicMenu').style.display = ''; renderMusic(); preview(); }
function closeMusic() { if (!musicOpen) return; musicOpen = false; $('musicMenu').style.display = 'none'; Music.stop(); }
function chooseMusic() { sel.music = MUSIC_LIST[musicCur].id; sfx.count(true); renderMusic(); closeMusic(); }
$('btnMusic').onclick = () => musicOpen ? closeMusic() : openMusic();
renderMusic();

// fighter pictures on the select screen stand still; each one is only redrawn when it changes
setInterval(() => {
  if (scr === 'select') {
    document.querySelectorAll('.card canvas').forEach((cv2, i) => { if (!cv2.dataset.drawn) { drawPortrait(cv2, CHARS[i], 0, false, 0); cv2.dataset.drawn = '1'; } });
    [0, 1].forEach(s => {
      const c = CHARS[sel.ready[s] ? sel.pick[s] : sel.cur[s]], cvs = document.querySelector('#slot' + (s + 1) + ' canvas');
      const empty = s === 1 && cfg.mode === 'bot' && !sel.ready[0];
      const key = isHidden(s) ? 'hidden' : empty ? 'empty' : c.id + ':' + sel.skin[s] + ':' + isLocked(c);
      if (cvs.dataset.key === key) return;
      cvs.dataset.key = key;
      cvs.style.filter = isLocked(c) && !isHidden(s) ? 'brightness(0) opacity(.45)' : '';
      if (isHidden(s)) { // secret random pick: just a big question mark
        const g = cvs.getContext('2d'); g.clearRect(0, 0, 192, 192);
        g.font = '120px "Cooper Black", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.lineWidth = 8; g.strokeStyle = '#1d2340'; g.strokeText('?', 96, 100); g.fillStyle = '#f4b41a'; g.fillText('?', 96, 100);
      } else if (empty) cvs.getContext('2d').clearRect(0, 0, 192, 192);
      else drawPortrait(cvs, c, 0, s === 1, sel.skin[s]);
    });
  } else if (scr === 'stages') {
    drawThumbs();
  }
}, 60);

// stage thumbnails: rendered once per stage; each layer is drawn on its own so one problem can't blank the picture
const thumbCache = {};
function makeThumb(s) {
  const cv2 = document.createElement('canvas'); cv2.width = 384; cv2.height = 216;
  const c = cv2.getContext('2d'), k = cv2.width / W, prev = STAGE;
  c.fillStyle = lg(c, 0, 0, 0, 216, [[0, '#b9dcf2'], [1, '#fde3cf']]); c.fillRect(0, 0, 384, 216);
  STAGE = s;
  const layer = fn => { c.save(); c.setTransform(k, 0, 0, k, 0, 0); try { fn(); } catch (e) { console.warn('thumbnail layer failed for', s.id, e); } c.restore(); };
  layer(() => c.drawImage(stageBg(s), -560, -200));
  layer(() => s.dyn(c, 400));
  layer(() => drawMainStage(c, s));
  if (s.fore) layer(() => s.fore(c, 400));
  layer(() => s.plats.forEach(p => drawPlat(c, p, 400, s.look)));
  STAGE = prev;
  return cv2;
}
let thumbsDone = 0;
function drawThumbs() {
  const cards = document.querySelectorAll('.scard canvas');
  if (thumbsDone >= cards.length) return;
  // build one per tick so the menu stays responsive
  const i = thumbsDone++, s = STAGES[i];
  if (!thumbCache[s.id]) thumbCache[s.id] = makeThumb(s);
  const c = cards[i].getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 384, 216); c.drawImage(thumbCache[s.id], 0, 0);
}

function showResults() {
  const g = game, w = g.winner;
  scr = 'results'; show('results'); Music.duck(0.35);
  const who = w.brain ? 'CPU' : w.tag || 'P' + (w.idx + 1);
  $('winText').textContent = `${w.def.name} wins!`;
  $('winText').style.color = w.def.color;
  $('winStats').innerHTML = g.fighters.map(f => `<div><b style="color:${f.def.color}">${f.brain ? 'CPU' : 'P' + (f.idx + 1)} · ${f.def.name}</b><br>KOs: ${f.kos} · Falls: ${f.falls}<br>Damage dealt: ${Math.round(f.dealt)}%</div>`).join('');
  document.querySelector('#results .confetti').textContent = `★ ${who} takes ${STAGE.name} ★`;
  drawPortrait($('winCanvas'), w.def, frame, false, w.skin);
  const nc = $('newChallenger');
  if (g.newly && g.newly.length) {
    nc.style.display = '';
    nc.innerHTML = g.newly.map(c => `<div class="nc"><canvas width="120" height="120" data-id="${c.id}"></canvas><div><div class="flash">A new challenger approaches!</div><b style="color:${c.color}">${c.name}</b> is now unlocked</div></div>`).join('');
    nc.querySelectorAll('canvas').forEach(cv2 => drawPortrait(cv2, CHARS.find(c => c.id === cv2.dataset.id), 0));
    setTimeout(() => [0, 1, 2, 3].forEach(k => setTimeout(() => tone(440 + k * 220, 0.18, 'square', 0.05), k * 120)), 600);
  } else nc.style.display = 'none';
  tone(523, 0.15, 'triangle', 0.06); setTimeout(() => tone(659, 0.15, 'triangle', 0.06), 150); setTimeout(() => tone(784, 0.4, 'triangle', 0.06), 300);
}

$('btn2p').onclick = () => { ac(); openSelect('2p'); };
$('btnBot').onclick = () => { ac(); openSelect('bot'); };
$('btnBack').onclick = () => { if (sel.ready[0] || sel.ready[1]) unlock(); else { show('title'); game = null; } };
$('btnRandom').onclick = () => {
  const open = CHARS.map((c, i) => i).filter(i => !isLocked(CHARS[i]));
  [0, 1].forEach(s => { if (!sel.ready[s]) { sel.cur[s] = open[Math.floor(Math.random() * open.length)]; sel.skin[s] = Math.floor(Math.random() * 4); lock(s); sel.hidden[s] = true; } });
  refreshSelect();
};
$('btnFight').onclick = openStages;
$('btnStageBack').onclick = () => { closeMusic(); show('select'); refreshSelect(); };
$('btnStageRandom').onclick = () => { sel.stageCur = Math.floor(Math.random() * STAGES.length); refreshStages(); setTimeout(pickStage, 250); };
$('btnResume').onclick = resumeFight;
$('btnResume2').onclick = resumeFight;
$('btnMoves').onclick = showMoves;
$('btnMovesBack').onclick = () => togglePausePanel(false);

// ----- pause menu: move on / moves -----
function openPause() { togglePausePanel(false); show('pause'); scr = 'paused'; Music.duck(0.3); }
function resumeFight() { show(null); scr = 'fight'; Music.duck(1); }
function togglePausePanel(moves) { $('pauseMain').style.display = moves ? 'none' : ''; $('movesBox').style.display = moves ? '' : 'none'; }
const SPC_DESC = {
  slide: 'Belly-slide across the floor', cheese: 'Lob a cheese wedge (two at a time)', present: 'Arcing present that explodes',
  gust: 'Rainbow wind blast that pushes far', notes: 'Three wavy music notes', cubes: 'Frisbee plate plus a spray of cheese cubes', shuriken: 'Fast wool shuriken',
  zzz: 'Slow sleepy cloud that puts foes to sleep for a moment', squirt: 'Spray coconut water from the straw', pounce: 'Leaping panther pounce',
  roll: 'Curl up and roll like a cannonball', race: 'Rev the engine, then race forward', peel: 'Toss a banana peel trap: whoever steps on it takes 12%',
  mackerel: 'Fling the mackerel from the coffee mug', dive: 'Goggles down, dive forward', ringtoss: 'Throw the swim ring; it comes back like a boomerang',
  flamingo: 'Twirl the flamingo float, many small hits then a launch', bananarang: 'A banana boomerang that flies back', seeds: 'Rapid-fire watermelon seeds',
  peanuts: 'Toss a handful of three peanuts', ebi: 'Throw a shrimp that boomerangs back', veggies: 'Fling a tomato, a lettuce leaf and a slice of cheese',
  material: 'Chabwick changes material (gold, stone, ice, jelly or wood) and rolls into the foe; ice freezes them',
  pseeds: 'Plant 3 pumpkin seeds in the ground; each one explodes for 3% when a foe walks on it. Max 2 batches: a 3rd removes the oldest',
  candycane: 'Throw a spinning candy cane that flies out and comes back to X-Ping',
  florets: 'Fire three broccoli florets in a short spread',
  smoothie: 'Pour a mouldy banana smoothie out of the blender and throw it: hit foes feel sick for a moment',
  chopsticks: 'Place two chopsticks on the floor: a foe who walks between them gets pinched and flung far. One pair at a time'
};
const UP_DESC = {
  pillow: 'Bouncy pillow spring', straw: 'Water-jet rocket from the straw (spikes below)', leap: 'Tree-climber leap', moon: 'Jump over the moon',
  flagspin: 'Spinning checkered-flag lift', vine: 'Swing up on a jungle vine',
  rally: 'Big flap upward', bow: 'Spinning bow lift, hits several times', cane: 'Diagonal rocket boost', twister: 'Spinning feather tornado',
  bubble: 'Float up in a bubble that pops', spring: 'Boing! High jump kick', smoke: 'Vanish, then reappear higher up'
};
const KEYS = [
  { atk: 'F', spc: 'G', smash: 'C', shield: 'E', grab: 'Space', l: 'A', r: 'D', u: 'W', d: 'S' },
  { atk: 'K', spc: 'L', smash: ';', shield: 'Right Shift', grab: 'Enter', l: '←', r: '→', u: '↑', d: '↓' }
];
function movesHTML(f) {
  const d = f.def, K = KEYS[f.idx], k = s => `<kbd>${s}</kbd>`;
  const row = (keys, name, desc) => `<tr><td>${keys}</td><td><b>${name}</b>${desc ? '<br>' + desc : ''}</td></tr>`;
  const grp = t => `<tr class="grp"><td colspan="2">${t}</td></tr>`;
  return `<div class="mcol"><div class="mhead"><canvas width="128" height="128" data-i="${f.idx}"></canvas><div><span style="color:${f.brain ? 'var(--cpu)' : f.idx ? 'var(--p2)' : 'var(--p1)'}">${f.brain ? 'CPU' : 'Player ' + (f.idx + 1)}</span><b style="color:${d.color}">${d.name}</b></div></div><table>
    ${grp('Attacks')}
    ${row(k(K.atk), d.jabName, 'Quick neutral attack')}
    ${row(k(K.l) + '/' + k(K.r) + ' + ' + k(K.atk), d.sideName, 'Lunging side attack, hits harder')}
    ${row(k(K.u) + ' + ' + k(K.atk), 'Uppercut', 'Launches upward')}
    ${row(k(K.d) + ' + ' + k(K.atk) + ' in air', 'Spike', 'Slams opponents downward')}
    ${row('hold ' + k(K.smash), 'Smash attack', 'Longer hold = more damage (up to about 2×). Add ' + k(K.u) + ' or ' + k(K.d) + ' to aim')}
    ${grp('Specials')}
    ${row(k(K.spc), d.specialName, SPC_DESC[d.special])}
    ${row(k(K.u) + ' + ' + k(K.spc), d.upName, (d.upDesc || UP_DESC[d.upSpecial]) + ' (recovery)')}
    ${grp('Defence & grabs')}
    ${row('hold ' + k(K.shield), 'Shield', 'Blocks hits and projectiles. Shrinks little by little while held; if it breaks you are knocked out for 3 seconds')}
    ${row(k(K.shield) + ' in air', 'Air dodge', 'Dash in any direction and pass through attacks. Once per jump')}
    ${row(k(K.grab), 'Grab', 'Counters shields. Then ' + k(K.atk) + ' to pummel, ' + k(K.l) + k(K.r) + k(K.u) + k(K.d) + ' to throw')}
  </table></div>`;
}
function showMoves() {
  $('movesCols').innerHTML = game.fighters.map(movesHTML).join('');
  $('movesCols').querySelectorAll('canvas').forEach(cv2 => { const f = game.fighters[+cv2.dataset.i]; drawPortrait(cv2, f.def, frame, false, f.skin); });
  togglePausePanel(true);
}
$('btnQuit').onclick = () => { Music.stop(); game = null; openSelect(); };
$('btnRematch').onclick = startMatch;
$('btnReselect').onclick = () => { Music.stop(); game = null; openSelect(); };
$('btnMenu').onclick = () => { Music.stop(); game = null; show('title'); };

function onMenuKey(code) {
  if (scr === 'title') {
    if (code === 'Digit1' || code === 'Enter') openSelect('2p');
    else if (code === 'Digit2') openSelect('bot');
  } else if (scr === 'select') {
    // P1 controls their own slot, or the CPU slot once locked in
    const s1 = cfg.mode === 'bot' && sel.ready[0] ? 1 : 0;
    if (!sel.ready[s1]) {
      if (code === 'KeyA') moveCur(s1, -1);
      if (code === 'KeyD') moveCur(s1, 1);
      if (code === 'KeyW') cycleSkin(s1, -1);
      if (code === 'KeyS') cycleSkin(s1, 1);
      if (code === 'KeyF') lock(s1);
    }
    if (code === 'KeyG') unlock();
    if (cfg.mode === '2p') {
      if (!sel.ready[1]) {
        if (code === 'ArrowLeft') moveCur(1, -1);
        if (code === 'ArrowRight') moveCur(1, 1);
        if (code === 'ArrowUp') cycleSkin(1, -1);
        if (code === 'ArrowDown') cycleSkin(1, 1);
        if (MAPS[1].atk.includes(code)) lock(1);
      } else if (MAPS[1].spc.includes(code)) { sel.ready[1] = false; refreshSelect(); }
    }
    if ((code === 'Enter' || code === 'Space') && sel.ready[0] && sel.ready[1]) openStages();
    if (code === 'Escape') show('title');
  } else if (scr === 'stages' && musicOpen) {
    const n = MUSIC_LIST.length;
    if (code === 'KeyW' || code === 'ArrowUp') { musicCur = (musicCur + n - 1) % n; renderMusic(); preview(); }
    if (code === 'KeyS' || code === 'ArrowDown') { musicCur = (musicCur + 1) % n; renderMusic(); preview(); }
    if (code === 'KeyF' || code === 'Enter' || code === 'Space' || MAPS[1].atk.includes(code)) chooseMusic();
    if (code === 'Digit1' || code === 'Escape' || code === 'KeyG' || MAPS[1].spc.includes(code)) closeMusic();
  } else if (scr === 'stages') {
    const n = STAGES.length;
    if (code === 'Digit1') { openMusic(); return; }
    if (code === 'KeyA' || code === 'ArrowLeft') { sel.stageCur = (sel.stageCur + n - 1) % n; refreshStages(); }
    if (code === 'KeyD' || code === 'ArrowRight') { sel.stageCur = (sel.stageCur + 1) % n; refreshStages(); }
    if (code === 'KeyF' || code === 'Enter' || code === 'Space' || MAPS[1].atk.includes(code)) pickStage();
    if (code === 'KeyG' || code === 'Escape' || MAPS[1].spc.includes(code)) { show('select'); refreshSelect(); }
  } else if (scr === 'fight') {
    if (code === 'Escape') openPause();
  } else if (scr === 'paused') {
    if (code === 'Escape') resumeFight();
    else if (code === 'KeyM') { if ($('movesBox').style.display === 'none') showMoves(); else togglePausePanel(false); }
  } else if (scr === 'results') {
    if (code === 'KeyR' || code === 'Enter') startMatch();
  }
}


;// ==================== perf.js ====================
// ===== Stage sizes: small (2 players), medium (3-4), big (5-6) =====
const STAGE_SIZES = {
  small: { f: 1, label: 'Small', who: '2 players' },
  medium: { f: 1.4, label: 'Medium', who: '3–4 players' },
  big: { f: 1.8, label: 'Big', who: '5–6 players' }
};
cfg.stageSize = 'small';
function sizedStage(s, size) {
  const f = (STAGE_SIZES[size] || STAGE_SIZES.small).f;
  if (f === 1) return s;
  const cx = s.cx, sc = x => cx + (x - cx) * f;
  const main = Object.assign({}, s.main, { x1: sc(s.main.x1), x2: sc(s.main.x2) });
  const plats = s.plats.map(p => Object.assign({}, p, { x1: sc(p.x1), x2: sc(p.x2) }));
  if (size === 'big') { // extra high ledges near both ends
    const w = 150, y = Math.min(...s.plats.map(p => p.y)) + 10;
    plats.push({ x1: main.x1 + 50, x2: main.x1 + 50 + w, y }, { x1: main.x2 - 50 - w, x2: main.x2 - 50, y });
  }
  const blast = { l: cx - (cx - BLAST.l) * f, r: cx + (BLAST.r - cx) * f, t: BLAST.t - (f - 1) * 220, b: BLAST.b + (f - 1) * 160 };
  return Object.assign(Object.create(s), { main, plats, all: [main, ...plats], blast, key: s.id + '-' + size, sizeF: f });
}
function renderSizeChips() {
  const box = $('sizeChips'); box.innerHTML = '';
  Object.entries(STAGE_SIZES).forEach(([k, v]) => {
    const b = document.createElement('button'); b.className = 'chip' + (cfg.stageSize === k ? ' sel' : '');
    b.innerHTML = `${v.label}<small>${v.who}</small>`;
    b.onclick = () => { cfg.stageSize = k; renderSizeChips(); tone(520 + v.f * 200, 0.07, 'triangle', 0.04); };
    box.appendChild(b);
  });
}
renderSizeChips();
function cycleSize() { const ks = Object.keys(STAGE_SIZES); cfg.stageSize = ks[(ks.indexOf(cfg.stageSize) + 1) % ks.length]; renderSizeChips(); tone(620, 0.07, 'triangle', 0.04); }
{ // press 2 on the stage screen to change size
  const prevKey = onMenuKey;
  onMenuKey = function (code) { if (scr === 'stages' && !musicOpen && code === 'Digit2') { cycleSize(); return; } prevKey(code); };
}

// ===== Smooth stage select: build backgrounds in the background, cache thumbnails =====
const THUMB_KEY = 'mpcSmash.thumbs.v3';
let thumbStore = {};
try { thumbStore = JSON.parse(localStorage.getItem(THUMB_KEY)) || {}; } catch (e) { }
// thumbnails saved from an earlier visit load instantly as pictures
STAGES.forEach(s => {
  if (!thumbStore[s.id]) return;
  const img = new Image(); img.onload = () => { if (!thumbCache[s.id]) thumbCache[s.id] = img; }; img.src = thumbStore[s.id];
});
const whenIdle = window.requestIdleCallback ? fn => requestIdleCallback(fn, { timeout: 1200 }) : fn => setTimeout(fn, 40);
const warmQueue = []; let warming = false;
function warm(s, urgent) {
  if (bgCache[s.id] && thumbCache[s.id]) return;
  const i = warmQueue.indexOf(s); if (i >= 0) warmQueue.splice(i, 1);
  urgent ? warmQueue.unshift(s) : warmQueue.push(s);
  pump();
}
function pump() {
  if (warming || !warmQueue.length) return;
  warming = true;
  whenIdle(() => {
    const s = warmQueue.shift();
    try {
      stageBg(s);
      if (!bodyCache[s.id]) bodyCache[s.id] = renderBody(s);
      if (!thumbCache[s.id]) {
        const cv2 = makeThumb(s); thumbCache[s.id] = cv2;
        try { thumbStore[s.id] = cv2.toDataURL('image/jpeg', 0.82); localStorage.setItem(THUMB_KEY, JSON.stringify(thumbStore)); } catch (e) { }
      }
    } catch (e) { console.warn('stage warm-up failed', s.id, e); }
    warming = false;
    if (scr === 'stages') { thumbsDone = 0; refreshStages(); }
    setTimeout(pump, 30);
  });
}
// start preparing every stage while players are still on the menus
setTimeout(() => STAGES.forEach(s => warm(s)), 800);

drawThumbs = function () {
  document.querySelectorAll('.scard canvas').forEach((cv2, i) => {
    const s = STAGES[i], c = cv2.getContext('2d'), img = thumbCache[s.id];
    if (cv2.dataset.done === s.id) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (img) { c.clearRect(0, 0, 384, 216); c.drawImage(img, 0, 0, 384, 216); cv2.dataset.done = s.id; return; }
    // placeholder while it's being prepared
    c.fillStyle = lg(c, 0, 0, 0, 216, [[0, '#cfe6f5'], [1, '#fde3cf']]); c.fillRect(0, 0, 384, 216);
    c.fillStyle = 'rgba(29,35,64,.55)'; c.font = 'bold 18px Bahnschrift, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('Preparing' + '.'.repeat(1 + Math.floor(frame / 20) % 3), 192, 108);
    warm(s);
  });
};
// only switch the big backdrop once that stage is ready, so hovering never freezes the menu
refreshStages = function () {
  document.querySelectorAll('.scard').forEach((el, i) => el.classList.toggle('on', i === sel.stageCur));
  const s = STAGES[sel.stageCur];
  if (game) return;
  if (bgCache[s.id]) STAGE = s; else warm(s, true);
};


;// ==================== account.js ====================
// ===== Accounts (stored only in this browser) =====
const ACC_KEY = 'mpcSmash.accounts';
let accounts = {}, user = null, accMode = null;
try { accounts = JSON.parse(localStorage.getItem(ACC_KEY)) || {}; } catch (e) { }
const guestSave = save;
function hashPw(name, pw) { // simple scramble so passwords aren't stored as plain text
  let h = 2166136261; const s = name.toLowerCase() + ':' + pw + ':mpc';
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}
function storeAccounts() { try { localStorage.setItem(ACC_KEY, JSON.stringify(accounts)); } catch (e) { } }
// unlock progress follows whoever is logged in
persist = function () {
  if (user) { accounts[user.toLowerCase()].save = save; storeAccounts(); }
  else { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { } }
};
function enterAs(name) {
  user = name;
  save = name ? Object.assign({ matches: 0, unlocked: {} }, accounts[name.toLowerCase()].save) : guestSave;
  $('whoName').textContent = name || 'Guest';
  $('whoBadge').classList.toggle('guest', !name);
  rememberSession();
  show('title');
}
// remember who is playing, so a reload of an already-open game skips the login screen
const SESSION_KEY = 'mpcSmash.session', STILL_OPEN_MS = 5 * 60 * 1000;
function rememberSession() {
  const s = JSON.stringify({ user, at: Date.now() });
  try { sessionStorage.setItem(SESSION_KEY, s); } catch (e) { }
  try { localStorage.setItem(SESSION_KEY, s); } catch (e) { }
}
function lastSession() {
  let s = null;
  try { s = JSON.parse(sessionStorage.getItem(SESSION_KEY)); } catch (e) { }
  if (!s) { try { const l = JSON.parse(localStorage.getItem(SESSION_KEY)); if (l && Date.now() - l.at < STILL_OPEN_MS) s = l; } catch (e) { } }
  return s;
}
setInterval(() => { if (scr !== 'account') rememberSession(); }, 15000);
function accForm(mode) {
  accMode = mode;
  $('accChoice').style.display = mode ? 'none' : '';
  $('accForm').style.display = mode ? '' : 'none';
  $('accErr').textContent = '';
  if (!mode) return;
  $('accTitle').textContent = mode === 'login' ? 'Log in' : 'Create an account';
  $('accSubmit').textContent = mode === 'login' ? 'Log in' : 'Create account';
  $('accConfirmRow').style.display = mode === 'create' ? '' : 'none';
  $('accName').value = ''; $('accPw').value = ''; $('accPw2').value = '';
  setTimeout(() => $('accName').focus(), 30);
}
function submitAcc(e) {
  e.preventDefault();
  const name = $('accName').value.trim(), pw = $('accPw').value, key = name.toLowerCase(), err = $('accErr');
  if (!name || !pw) { err.textContent = 'Fill in a name and a password.'; return; }
  if (accMode === 'login') {
    const a = accounts[key];
    if (!a) { err.textContent = 'No account with that name on this device.'; return; }
    if (a.pw !== hashPw(name, pw)) { err.textContent = 'Wrong password, try again.'; return; }
    sfx.count(true); enterAs(a.name);
  } else {
    if (name.length < 2 || name.length > 16) { err.textContent = 'Pick a name of 2 to 16 characters.'; return; }
    if (accounts[key]) { err.textContent = 'That name is taken. Try logging in instead.'; return; }
    if (pw.length < 3) { err.textContent = 'Use a password of at least 3 characters.'; return; }
    if (pw !== $('accPw2').value) { err.textContent = "The passwords don't match."; return; }
    accounts[key] = { name, pw: hashPw(name, pw), save: { matches: 0, unlocked: {} } }; storeAccounts();
    sfx.count(true); enterAs(name);
  }
}
$('btnLogin').onclick = () => { ac(); accForm('login'); };
$('btnCreate').onclick = () => { ac(); accForm('create'); };
$('btnIgnore').onclick = () => { ac(); enterAs(null); };
$('accBack').onclick = () => accForm(null);
$('accForm').onsubmit = submitAcc;
$('btnSwitch').onclick = () => { accForm(null); show('account'); };
// the Nicedropje account has every fighter unlocked (also fighters added later)
const ALL_UNLOCKED = ['nicedropje'];
function unlockAllFor(name) {
  if (!name || !ALL_UNLOCKED.includes(name.toLowerCase())) return;
  CHARS.forEach(c => { if (c.lock) save.unlocked[c.lock.key] = true; });
  persist();
}
{
  const base = enterAs;
  enterAs = function (name) { base(name); unlockAllFor(name); };
}
// fighters from files that load later are included once everything has loaded
addEventListener('load', () => unlockAllFor(user));
{
  const prev = lastSession();
  if (prev && (prev.user === null || accounts[String(prev.user).toLowerCase()])) enterAs(prev.user);
  else show('account');
}


;// ==================== transfer.js ====================
// ===== Save codes: move an account (or the guest profile) to another computer =====
function checksum(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1296; return h.toString(36).toUpperCase().padStart(2, '0'); }
function makeSaveCode() {
  const d = {
    v: 1, n: user || '', p: user ? accounts[user.toLowerCase()].pw : '',
    m: save.matches || 0, k: save.kos || 0,
    u: Object.keys(save.unlocked || {}).filter(k => save.unlocked[k]), t: save.names || [], s: save.nameStats || {}
  };
  const b = btoa(unescape(encodeURIComponent(JSON.stringify(d)))).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  return ('MPC' + checksum(b) + b).match(/.{1,5}/g).join(' ');
}
function readSaveCode(code) {
  const raw = code.replace(/\s+/g, '');
  if (!/^MPC/i.test(raw) || raw.length < 8) throw new Error("That doesn't look like an MPC Smash save code.");
  const sum = raw.slice(3, 5).toUpperCase(), b = raw.slice(5);
  if (checksum(b) !== sum) throw new Error('The code has a typo somewhere. Check it and try again.');
  let d;
  try { d = JSON.parse(decodeURIComponent(escape(atob(b.replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { throw new Error('The code could not be read. Check it and try again.'); }
  if (!d || d.v !== 1) throw new Error('This save code is from a different version.');
  return d;
}
function mergeInto(target, d) {
  target.matches = Math.max(target.matches || 0, d.m || 0);
  target.kos = Math.max(target.kos || 0, d.k || 0);
  target.unlocked = target.unlocked || {}; (d.u || []).forEach(k => target.unlocked[k] = true);
  target.names = Array.from(new Set([...(target.names || []), ...(d.t || [])])).slice(0, 40);
  target.nameStats = target.nameStats || {};
  Object.entries(d.s || {}).forEach(([n, st]) => { // keep the bigger record for each name
    const cur = target.nameStats[n];
    if (!cur || (st.matches || 0) > (cur.matches || 0)) target.nameStats[n] = st;
  });
  return target;
}
function loadSaveCode(code) {
  const d = readSaveCode(code);
  if (!d.n) { // guest profile
    mergeInto(guestSave, d); try { localStorage.setItem(SAVE_KEY, JSON.stringify(guestSave)); } catch (e) { }
    enterAs(null); return 'Guest progress loaded.';
  }
  const key = d.n.toLowerCase(), a = accounts[key];
  if (a && a.pw !== d.p) throw new Error(`There is already a different account called "${a.name}" on this computer.`);
  accounts[key] = a || { name: d.n, pw: d.p, save: { matches: 0, unlocked: {} } };
  mergeInto(accounts[key].save, d); storeAccounts();
  enterAs(accounts[key].name);
  return `Welcome back, ${d.n}! Your progress is loaded.`;
}

// --- UI ---
$('btnHaveCode').onclick = () => { ac(); accForm(null); $('accChoice').style.display = 'none'; $('codeForm').style.display = ''; $('codeIn').value = ''; $('codeErr').textContent = ''; setTimeout(() => $('codeIn').focus(), 30); };
$('codeBack').onclick = () => { $('codeForm').style.display = 'none'; accForm(null); };
$('codeForm').onsubmit = e => {
  e.preventDefault();
  try { const msg = loadSaveCode($('codeIn').value); sfx.count(true); $('codeForm').style.display = 'none'; accForm(null); toast(msg); }
  catch (err) { $('codeErr').textContent = err.message; tone(110, 0.2, 'square', 0.05); }
};
$('btnSaveCode').onclick = () => {
  $('codeOut').value = makeSaveCode();
  $('codeWho').textContent = user ? `the account "${user}"` : 'the guest profile';
  $('codeModal').style.display = 'flex'; $('copyMsg').textContent = '';
  setTimeout(() => $('codeOut').select(), 30);
};
$('btnCopyCode').onclick = async () => {
  try { await navigator.clipboard.writeText($('codeOut').value); $('copyMsg').textContent = 'Copied!'; }
  catch (e) { $('codeOut').select(); document.execCommand && document.execCommand('copy'); $('copyMsg').textContent = 'Selected: press Ctrl+C to copy.'; }
};
$('btnCloseCode').onclick = () => { $('codeModal').style.display = 'none'; };
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), 3200);
}

