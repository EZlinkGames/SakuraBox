// ===== MPC Baseball: live plays on a top-down field (units: feet) =====
// x: + toward first base / right field · y: + toward center field · h: height above the grass
let P = null;
const BASE_XY = [[0, 0], [63.6, 63.6], [0, 127.3], [-63.6, 63.6], [0, 0]]; // home, 1B, 2B, 3B, home
const FIELD_HOME = [[0, 60.5], [0, -4], [68, 92], [30, 148], [-68, 92], [-30, 148], [-150, 255], [0, 305], [150, 255]];
const fenceR = ang => 330 + 70 * Math.cos(2 * ang); // 330 ft down the lines, 400 ft to center
const DRAG = .17, GRAV = 32, CATCH_H = 8.5;
const runSpeed = ch => 19.5 + ch.spd * 1.5;
const fieldSpd = ch => 22.5 + ch.spd * 1.5;
const throwSpd = ch => 85 + ch.pitch * 9;
const reach = ch => 3.2 + glove(ch) * .3;
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function sPos(s) { s = clamp(s, 0, 360); const i = Math.min(3, Math.floor(s / 90)), f = (s - i * 90) / 90, a = BASE_XY[i], b = BASE_XY[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
const airball = () => P && P.B.state === 'air' && !P.B.touched && P.holder < 0 && !P.thrown;
const alive = r => !r.out && !r.scored;

// ---------- ball physics ----------
function stepBall(B, dt) {
  let ev = null;
  if (B.state === 'air') {
    B.vx -= DRAG * B.vx * dt; B.vy -= DRAG * B.vy * dt; B.vh -= (GRAV + DRAG * B.vh) * dt;
    B.x += B.vx * dt; B.y += B.vy * dt; B.h += B.vh * dt;
    if (B.h <= 0) { B.h = 0; B.touched = true; if (B.vh < -5) { B.vh = -B.vh * .38; B.vx *= .72; B.vy *= .72; } else { B.vh = 0; B.state = 'ground'; } }
  } else if (B.state === 'ground') {
    const sp = Math.hypot(B.vx, B.vy); if (sp > 0) { const ns = Math.max(0, sp - 16 * dt); B.vx *= ns / sp; B.vy *= ns / sp; }
    B.x += B.vx * dt; B.y += B.vy * dt;
  } else return null;
  const r = Math.hypot(B.x, B.y), ang = Math.atan2(B.x, B.y);
  if (!B.over && B.y > 0 && Math.abs(ang) <= Math.PI / 4 && r > fenceR(ang)) {
    if (B.h > 8) { B.over = true; return 'over'; }
    const nx = B.x / r, ny = B.y / r, vr = B.vx * nx + B.vy * ny;
    if (vr > 0) { B.vx -= 1.35 * vr * nx; B.vy -= 1.35 * vr * ny; }
    const k = (fenceR(ang) - .5) / r; B.x *= k; B.y *= k; B.touched = true; ev = 'wall';
  }
  if (r > 430 || B.y < -60) { B.vx = B.vy = B.vh = 0; B.h = 0; B.state = 'ground'; }
  return ev;
}
function predict(B0) {
  const B = Object.assign({}, B0), pts = [], dt = 1 / 30;
  for (let t = 0; t < 9; t += dt) {
    pts.push({ t, x: B.x, y: B.y, h: B.h, air: B.state === 'air' && !B.touched });
    let r = null; for (let k = 0; k < 2; k++) r = stepBall(B, dt / 2) || r;
    if (r === 'over' || B.over) break;
    if (B.state === 'ground' && Math.hypot(B.vx, B.vy) < .5) { pts.push({ t: t + dt, x: B.x, y: B.y, h: 0 }); break; }
  }
  return pts;
}
function intercept(f, pts, react) {
  const sp = fieldSpd(f.ch), rc = reach(f.ch);
  for (const p of pts) { if (p.h > CATCH_H) continue; const need = Math.max(0, Math.hypot(f.x - p.x, f.y - p.y) - rc) / sp + react; if (need <= p.t) return { t: p.t, x: p.x, y: p.y }; }
  const l = pts[pts.length - 1] || { x: P.B.x, y: P.B.y, t: 0 };
  return { t: l.t + Math.hypot(f.x - l.x, f.y - l.y) / sp + react, x: l.x, y: l.y };
}
function landingSpot() { if (!airball()) return null; for (const p of P.pts) if (p.t > .05 && p.h <= .4) return p; return null; }

// ---------- start ----------
function startPlay(ev, la, spray, opt) {
  opt = opt || {};
  const v = ev * 1.4667, a = la * Math.PI / 180, s = spray * Math.PI / 180, vg = v * Math.cos(a);
  const B = { x: 0, y: 2, h: 3, vx: vg * Math.sin(s), vy: vg * Math.cos(s), vh: v * Math.sin(a), state: 'air', touched: false, over: false };
  const kind = opt.bunt ? 'bunt' : la < 10 ? 'ground' : la < 20 ? 'line' : la < 48 ? 'fly' : 'pop';
  const steal = G.steal ? G.steal.runners : [];
  const R = [{ ch: batter(), s: 0, base: 0, orig: 0, tb: 1, forced: true, batter: true, wait: opt.bunt ? .2 : .4 }];
  for (let b = 0; b < 3; b++) if (G.bases[b]) {
    const forced = b === 0 || (b === 1 && !!G.bases[0]) || (b === 2 && !!G.bases[0] && !!G.bases[1]);
    const r = { ch: G.bases[b], s: 90 * (b + 1), base: b + 1, orig: b + 1, tb: null, forced, wait: 0 };
    if (steal.includes(b)) { r.s += 24; r.tb = b + 2; r.left = true; }
    R.push(r);
  }
  P = { t: 0, B, kind, bunt: !!opt.bunt, R, F: G.teams[fld()].map((ch, i) => ({ i, ch, x: FIELD_HOME[i][0], y: FIELD_HOME[i][1], job: 'idle', tx: FIELD_HOME[i][0], ty: FIELD_HOME[i][1], noCatch: 0, moved: 0, runTo: null })),
    holder: -1, thrown: null, runs: 0, outList: [], error: false, caught: false, caughtAt: 0, thirdForce: false, hr: false, grd: false, endAt: null, quiet: 0,
    hf: human(fld()), hb: human(bat()), active: -1, firstTouch: -1, predT: .25, decT: 0, pts: [], tagReq: false, aiAt: 0, flash: null, ended: false };
  G.steal = null; G.phase = 'play'; G.view = 'bird';
  if (opt.bunt) sfx.tap(); else sfx.crack();
  P.pts = predict(B); assignJobs(true);
  R.forEach(r => { if (!r.batter) onContact(r); });
  refreshUI();
}
function onContact(r) {
  if (G.outs === 2) { if (r.tb == null) r.tb = r.base + 1; return; } // two outs: run on anything
  if (r.left) return; // stealing runners are already going
  if (P.kind === 'fly' || P.kind === 'pop' || P.kind === 'line') {
    r.tb = r.base + 1; // will run if the ball drops
    const tagger = r.base === 3 || (r.base === 2 && P.kind === 'fly');
    r.holdAt = tagger ? r.base * 90 : r.base * 90 + (P.kind === 'line' ? 5 : 28);
    return;
  }
  if (r.forced) { r.tb = r.base + 1; return; }
  if (r.base === 2 && (P.B.vx > 0 || P.bunt)) r.tb = 3; // grounder to the right side: move up
}
function assignJobs(initial) {
  const ints = P.F.map(f => intercept(f, P.pts, initial ? .2 : .1));
  let chaser = 0; ints.forEach((ic, i) => { if (ic.t < ints[chaser].t) chaser = i; });
  const busy = new Set([chaser]);
  const pick = list => { for (const i of list) if (!busy.has(i)) { busy.add(i); return i; } return -1; };
  P.F.forEach(f => { f.job = 'idle'; f.tx = f.x; f.ty = f.y; f.cover = null; });
  const cov = [null, pick([2, 0, 3]), pick(P.B.x + P.B.vx * .3 >= 0 ? [5, 3] : [3, 5]), pick([4, 5, 0]), pick([1, 0])];
  cov.forEach((fi, b) => { if (fi != null && fi >= 0) { const f = P.F[fi]; f.job = 'cover'; f.cover = b; f.tx = BASE_XY[b][0]; f.ty = BASE_XY[b][1]; } });
  const c = P.F[chaser]; c.job = 'chase'; c.tx = ints[chaser].x; c.ty = ints[chaser].y;
  if (!P.hf) { // the bot sends a backup too
    let b2 = -1; ints.forEach((ic, i) => { if (!busy.has(i) && (b2 < 0 || ic.t < ints[b2].t)) b2 = i; });
    if (b2 >= 0) { const f = P.F[b2]; f.job = 'chase'; f.tx = ints[b2].x; f.ty = ints[b2].y; }
  }
  if (P.hf) P.active = chaser;
}

// ---------- fielders ----------
function runFielders(dt) {
  const loose = P.holder < 0 && !P.thrown;
  if (P.t >= P.predT) {
    P.predT = P.t + .25;
    if (loose) { P.pts = predict(P.B); P.F.forEach(f => { if (f.job === 'chase') { const ic = intercept(f, P.pts, 0); f.tx = ic.x; f.ty = ic.y; } }); }
  }
  P.F.forEach(f => {
    if (f.noCatch > 0) f.noCatch -= dt;
    const sp = fieldSpd(f.ch); let vx = 0, vy = 0;
    if (P.holder === f.i || (f.runTo != null && P.holder === f.i)) {
      if (f.runTo != null) { const t = BASE_XY[f.runTo], dx = t[0] - f.x, dy = t[1] - f.y, d = Math.hypot(dx, dy); if (d < .8) f.runTo = null; else { const v = Math.min(sp * .95, d / dt); vx = dx / d * v; vy = dy / d * v; } }
    } else if (P.hf && f.i === P.active) {
      const [mx, my] = moveVec(fld()), n = Math.hypot(mx, my);
      if (n > .05) { const k = Math.min(1, n) / n; vx = mx * k * sp; vy = -my * k * sp; }
    } else if (P.t > .15) {
      if (f.job === 'chase' && !loose) { f.tx = f.x; f.ty = f.y; }
      if (f.job === 'cover' && f.cover != null) { f.tx = BASE_XY[f.cover][0]; f.ty = BASE_XY[f.cover][1]; }
      const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy);
      if (d > .6) { const v = Math.min(sp, d / dt); vx = dx / d * v; vy = dy / d * v; }
    }
    f.x += vx * dt; f.y += vy * dt; f.moved += Math.hypot(vx, vy) * dt;
    const r = Math.hypot(f.x, f.y), lim = fenceR(clamp(Math.atan2(f.x, f.y), -.785, .785)) - 2;
    if (f.y > 0 && r > lim) { f.x *= lim / r; f.y *= lim / r; }
    f.y = Math.max(f.y, -28); f.x = clamp(f.x, -300, 300);
  });
}

// ---------- ball ----------
function runBall(dt) {
  const B = P.B;
  if (P.hr || P.grd) { stepBall(B, dt); return; }
  if (P.holder >= 0) { const f = P.F[P.holder]; B.x = f.x; B.y = f.y; B.h = 4; return; }
  if (P.thrown) {
    const T = P.thrown; T.t += dt;
    if (T.t < 0) { const f = P.F[T.fi]; B.x = f.x; B.y = f.y; B.h = 5; return; }
    const u = Math.min(1, T.t / T.dur); B.x = T.from[0] + (T.to[0] - T.from[0]) * u; B.y = T.from[1] + (T.to[1] - T.from[1]) * u; B.h = 5 + Math.sin(u * Math.PI) * T.arc;
    if (u >= 1) throwArrives(); return;
  }
  for (let k = 0; k < 4; k++) {
    const res = stepBall(B, dt / 4);
    if (res === 'over') { B.touched ? groundRule() : homeRun(); return; }
    if (tryPickup()) return;
  }
}
function tryPickup() {
  const B = P.B; if (B.h > CATCH_H) return false;
  let best = null, bd = 1e9;
  P.F.forEach(f => { if (f.noCatch > 0) return; const d = Math.hypot(f.x - B.x, f.y - B.y); if (d <= reach(f.ch) && d < bd) { bd = d; best = f; } });
  if (!best) return false;
  const f = best, inAir = B.state === 'air' && !B.touched, sp = Math.hypot(B.vx, B.vy, B.vh);
  if (P.firstTouch < 0) P.firstTouch = f.i;
  const errP = (inAir ? .008 : .02) + (5 - glove(f.ch)) * .006 + Math.max(0, sp - 110) * .0008;
  if (Math.random() < errP) { // bobbled!
    B.state = 'ground'; B.touched = true; B.h = 0; B.vh = 0; const a = Math.random() * 6.283; B.vx = Math.cos(a) * 9; B.vy = Math.sin(a) * 9;
    f.noCatch = .6; if (!P.error) { P.error = true; G.errs[fld()]++; } flash('BOBBLED!', [B.x, B.y]); return false;
  }
  P.holder = f.i; B.state = 'held'; B.vx = B.vy = B.vh = 0; sfx.mitt();
  if (P.hf) P.active = f.i;
  if (inAir) catchFly(f);
  P.aiAt = P.t + (P.hf ? 0 : .3 + (2 - G.cfg.diff) * .12);
  return true;
}
function catchFly(f) {
  P.caught = true; P.caughtAt = P.t; P.great = P.hf && f.moved > 45;
  outRunner(P.R[0], 'fly', [f.x, f.y]);
  P.R.forEach(r => {
    if (r.batter || !alive(r)) return;
    r.holdAt = null; r.forced = false;
    if (Math.abs(r.s - r.orig * 90) > .5) { r.tb = r.orig; r.mustReturn = true; } // left early: must get back
    else { r.tb = null; r.s = r.orig * 90; r.base = r.orig; }
  });
  if (P.tagReq) tagUp(bat());
}
function throwTo(base) {
  if (!P || P.holder < 0 || P.ended) return;
  const f = P.F[P.holder], tgt = BASE_XY[base], d = d2([f.x, f.y], tgt);
  if (d < 28) { f.runTo = base; return; } // close enough: run it there
  const wild = Math.random() < .012 + (5 - f.ch.pitch) * .005;
  const to = wild ? [tgt[0] + rnd(-1, 1) * 20, tgt[1] + rnd(-1, 1) * 20] : tgt.slice();
  P.thrown = { fi: f.i, from: [f.x, f.y], to, base, t: -.18, dur: d / throwSpd(f.ch), arc: Math.min(30, d * .06), wild };
  P.holder = -1; f.runTo = null; f.noCatch = .5; P.B.state = 'thrown'; sfx.toss();
}
function throwArrives() {
  const T = P.thrown; P.thrown = null; const B = P.B;
  let best = null, bd = 1e9;
  P.F.forEach(f => { if (f.i === T.fi) return; const d = d2([f.x, f.y], T.to); if (d < bd) { bd = d; best = f; } });
  if (best && bd <= 12) {
    P.holder = best.i; B.state = 'held'; sfx.mitt(); if (P.hf) P.active = best.i;
    if (d2([best.x, best.y], BASE_XY[T.base]) < 15) best.runTo = T.base; // step on the bag
    P.aiAt = P.t + .3; return;
  }
  const dx = T.to[0] - T.from[0], dy = T.to[1] - T.from[1], L = Math.hypot(dx, dy) || 1;
  B.state = 'ground'; B.touched = true; B.h = 0; B.vx = dx / L * 35; B.vy = dy / L * 35; B.x = T.to[0]; B.y = T.to[1];
  if (T.wild && !P.error) { P.error = true; G.errs[fld()]++; }
  flash(T.wild ? 'WILD THROW!' : 'NOBODY COVERING!', T.to);
  P.pts = predict(B); assignJobs(false);
}
function homeRun() { P.hr = true; P.holder = -1; P.R.forEach(r => { if (alive(r)) { r.tb = 4; r.holdAt = null; r.wait = 0; r.mustReturn = false; } }); sfx.organ(); flash("IT'S GONE!", [P.B.x, Math.min(P.B.y, 380)]); }
function groundRule() { P.grd = true; P.R.forEach(r => { if (alive(r)) { r.tb = Math.min(4, r.orig + 2); r.holdAt = null; r.wait = 0; } }); flash('GROUND-RULE DOUBLE', [P.B.x, 360]); }
function flash(txt, pos) { P.flash = { txt, x: pos[0], y: pos[1], at: P.t }; }

// ---------- runners ----------
function runRunners(dt) {
  const air = airball();
  P.R.forEach(r => {
    if (!alive(r)) return;
    if (r.wait > 0) { r.wait -= dt; return; }
    const sp = runSpeed(r.ch) * (P.hr ? 3 : P.grd ? 2 : 1);
    if (air && r.holdAt != null) { r.s += clamp(r.holdAt - r.s, -sp * dt, sp * dt); return; }
    if (!air && r.holdAt != null) r.holdAt = null;
    if (r.tb == null) return;
    const target = r.tb * 90, dir = Math.sign(target - r.s) || 1;
    r.s += dir * sp * dt;
    if ((target - r.s) * dir <= 0) { r.s = target; arrive(r); }
  });
}
function arrive(r) {
  r.base = r.tb; r.tb = null; r.forced = false;
  if (r.base === 4) { r.scored = true; if (G.outs < 3) P.runs++; flash('RUN SCORES!', [0, 4]); return; }
  if (r.mustReturn) r.mustReturn = false;
}
function ballTimeTo(b) {
  const bp = BASE_XY[b];
  if (P.holder >= 0) { const f = P.F[P.holder]; return .45 + (f.y > 200 ? .45 : 0) + d2([f.x, f.y], bp) / throwSpd(f.ch); }
  if (P.thrown) { const T = P.thrown; return Math.max(0, T.dur - T.t) + (T.base === b ? 0 : .45 + d2(T.to, bp) / 110); }
  let best = 1e9; const p = [P.B.x, P.B.y];
  P.F.forEach(f => { const t = d2([f.x, f.y], p) / fieldSpd(f.ch) + .3 + d2(p, bp) / throwSpd(f.ch) + .35; if (t < best) best = t; });
  return best;
}
const baseTaken = (b, me) => P.R.some(o => o !== me && alive(o) && ((o.tb == null && o.base === b) || o.tb === b));
function decideRunners() {
  if (P.hr || P.grd || airball()) return;
  P.R.forEach(r => { // standing runners: take the next base?
    if (!alive(r) || r.tb != null || r.wait > 0 || r.base === 0 || r.base >= 4) return;
    if (P.caught && P.hb) return; // after a catch, the human team tags up with the Tag key
    if (r.noGo && P.t < r.noGo) return;
    const nb = r.base + 1; if (baseTaken(nb, r)) return;
    if (90 / runSpeed(r.ch) + (nb === 4 ? .05 : .4) < ballTimeTo(nb)) r.tb = nb;
  });
  P.R.forEach(r => { // advancing runners who will be out: go back if they can
    if (!alive(r) || r.forced || r.mustReturn || r.tb == null || r.tb !== r.base + 1 || r.base < 1) return;
    const sp = runSpeed(r.ch), tRun = Math.abs(r.tb * 90 - r.s) / sp, prog = r.s - r.base * 90;
    if (ballTimeTo(r.tb) + .15 < tRun && prog < 45 && !baseTaken(r.base, r)) { r.tb = r.base; r.noGo = P.t + 1.2; }
  });
}
function tagUp(team) {
  if (!P || P.ended || !P.hb || bat() !== team) return;
  if (!P.caught) { if (airball()) P.tagReq = true; return; }
  P.R.forEach(r => { if (alive(r) && !r.batter && r.tb == null && (r.base === 2 || r.base === 3)) { r.tb = r.base + 1; r.forced = false; } });
}

// ---------- outs ----------
function outRunner(r, how, pos) {
  if (!alive(r)) return;
  const force = how === 'force' || (how !== 'fly' && r.batter && r.base === 0);
  r.out = true; r.tb = null; r.how = how; G.outs++; P.outList.push({ r, how, force }); sfx.out();
  if (r.batter && r.base === 0 && how !== 'fly') P.R.forEach(o => o.forced = false);
  flash(how === 'fly' ? 'CAUGHT!' : 'OUT!', pos || sPos(r.s));
  if (G.outs >= 3) { if (force) P.thirdForce = true; if (P.endAt == null) P.endAt = P.t + .9; }
}
function checkOuts() {
  if (P.holder < 0 || P.hr || P.grd) return;
  const f = P.F[P.holder], fp = [f.x, f.y];
  P.R.forEach(r => {
    if (!alive(r) || r.tb == null) return; // standing on a base = safe
    if (r.holdAt != null && airball()) return;
    const tgt = BASE_XY[r.tb];
    if (d2(fp, tgt) <= 4.5) return outRunner(r, r.forced ? 'force' : 'tag', tgt);
    if (!(r.batter && r.s < 12) && d2(fp, sPos(r.s)) <= 3.5) outRunner(r, 'tag', sPos(r.s));
  });
}

// ---------- bot fielding decisions ----------
function aiHolder() {
  if (P.hf || P.holder < 0 || P.t < P.aiAt || P.hr || P.grd) return;
  const f = P.F[P.holder]; if (f.runTo != null) return;
  P.aiAt = P.t + .25;
  let best = null, lead = 0;
  P.R.forEach(r => {
    if (!alive(r) || r.tb == null || (r.holdAt != null && airball())) return;
    const b = r.tb; lead = Math.max(lead, b);
    const tr = Math.abs(b * 90 - r.s) / runSpeed(r.ch) + Math.max(0, r.wait || 0);
    const dh = d2([f.x, f.y], BASE_XY[b]), tt = dh < 28 ? dh / fieldSpd(f.ch) : .18 + dh / throwSpd(f.ch);
    const m = tr - tt, score = m > .08 ? 10 + b * 2 + Math.min(m, 1) : m;
    if (!best || score > best.score) best = { b, m, score };
  });
  if (best && best.m > .08) return throwTo(best.b);
  if (lead && f.i >= 6) throwTo(Math.min(lead, 4)); // outfielder: get it back in ahead of the lead runner
}

// ---------- human fielding input ----------
function playThrow(team, base) { if (P && !P.ended && P.hf && fld() === team && P.holder >= 0) throwTo(base); }
function playSwitch(team) {
  if (!P || P.ended || !P.hf || fld() !== team || P.holder >= 0 || P.thrown) return;
  const ints = P.F.map(f => intercept(f, P.pts, 0)); let best = -1;
  ints.forEach((ic, i) => { if (i !== P.active && (best < 0 || ic.t < ints[best].t)) best = i; });
  if (best >= 0) { const old = P.F[P.active]; if (old) { old.job = 'idle'; old.tx = old.x; old.ty = old.y; } P.active = best; P.F[best].moved = 0; }
}

// ---------- play loop ----------
function updatePlay(dt) {
  if (!P || P.ended) return;
  P.t += dt;
  runFielders(dt);
  runBall(dt);
  if (!P || P.ended) return;
  runRunners(dt);
  checkOuts();
  if (P.t >= P.decT) { P.decT = P.t + .2; decideRunners(); }
  aiHolder();
  checkEnd(dt);
}
function checkEnd(dt) {
  if (P.endAt != null) { if (P.t >= P.endAt) endPlay(); return; }
  if (P.t > 30) return endPlay();
  const moving = P.R.some(r => alive(r) && (r.tb != null || r.wait > 0));
  if (P.hr || P.grd) { if (!moving) P.endAt = P.t + .8; return; }
  const tagWindow = P.hb && P.caught && G.outs < 3 && P.t - P.caughtAt < 2.2 && P.R.some(r => alive(r) && !r.batter && r.tb == null && r.base >= 2);
  if (P.holder >= 0 && !moving && !tagWindow) { P.quiet += dt; if (P.quiet > .8) endPlay(); }
  else P.quiet = 0;
}
function endPlay() {
  if (!P || P.ended) return; P.ended = true;
  const R = P.R;
  G.bases = [null, null, null];
  R.filter(alive).sort((a, b) => b.s - a.s).forEach(r => { let b = Math.min(3, r.base); while (b >= 1 && G.bases[b - 1]) b--; if (b >= 1) G.bases[b - 1] = r.ch; });
  const runs = P.thirdForce ? 0 : P.runs; scoreRuns(runs);
  const br = R[0], nOut = P.outList.length, who = P.firstTouch >= 0 ? POS[P.firstTouch] + ' ' + P.F[P.firstTouch].ch.name : '';
  let title, sub = '';
  if (P.hr) { title = runs >= 4 ? 'GRAND SLAM!' : 'HOME RUN!'; G.hits[bat()]++; sub = br.ch.name + ' goes deep'; }
  else if (P.grd) { title = 'Ground-rule double!'; G.hits[bat()]++; }
  else if (br.out) {
    title = nOut >= 3 ? 'Triple play!' : nOut === 2 ? 'Double play!' : br.how === 'fly' && runs ? 'Sac fly!'
      : P.bunt && R.some(r => !r.batter && alive(r) && r.base > r.orig) ? 'Sacrifice!' : P.great ? 'What a catch!' : 'Out!';
    sub = br.how === 'fly' ? ({ line: 'Lined out to ', pop: 'Popped out to ', fly: 'Flied out to ', bunt: 'Bunt popped up to ', ground: 'Caught by ' }[P.kind] || 'Caught by ') + who
      : (P.bunt ? 'Bunt fielded by ' : 'Grounded out, fielded by ') + who;
  } else {
    const k = br.scored ? 4 : br.base;
    if (P.error) { title = 'Error!'; sub = who + ' boots it'; }
    else if (P.outList.some(o => o.force)) { title = "Fielder's choice"; sub = 'Lead runner is out'; }
    else {
      title = P.bunt && k === 1 ? 'Bunt single!' : P.kind === 'ground' && k === 1 && P.firstTouch >= 0 && P.firstTouch <= 5 && P.F[P.firstTouch].y < 170 ? 'Infield single!' : ['', 'Single!', 'Double!', 'Triple!', 'Inside-the-park home run!'][k];
      G.hits[bat()]++;
    }
    if (nOut >= 2) title = 'Double play!';
  }
  if (runs) sub = (sub ? sub + ' · ' : '') + runsText(runs);
  else if (P.thirdForce && P.runs) sub += ' · the run does not count';
  if (G.outs >= 3) G.pendingSwitch = true;
  showBanner(title, sub, 2);
  nextBatter(); G.timer = 2.1;
}
