// ===== MPC Baseball: rules engine =====
const cv = document.getElementById('game'), cx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function resize() { DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0); }
addEventListener('resize', resize); resize();

const STAR = {
  nono: ['Royal Heater', 'heat'], gale: ['Lag Spike', 'lag'], owen: ['Rainbow Drop', 'drop'], seahorse: ['Wave Pitch', 'zig'],
  travelpen: ['Snooze Ball', 'slow'], cocodun: ['Coconut Sinker', 'drop'], griella: ['Moo-ve Ball', 'zig'], holliedee: ['Checkered Flag', 'heat'],
  owa: ['Banana Curve', 'bigcurve'], sheppard: ['Ninja Vanish', 'ghost'], waddles: ['Espresso Shot', 'heat'], pato: ['Goggle Dive', 'drop'],
  verano: ['Beach Ball', 'slow'], rosa: ['Flamingo Twirl', 'zig'], platana: ['Bananarang', 'bigcurve'], mi: ['Seed Spitter', 'lag'],
  peanut: ['Peanut Pop', 'rise'], pumpkindun: ['Pumpkin Plunge', 'drop'],
};
// pitch catalogue: dT = extra flight time (slower), m = how hard it is to time (lower = harder)
const PITCH = {
  fast: { n: '4-Seam Fastball', s: '4-Seam', dT: 0, m: 1 },
  twoseam: { n: '2-Seam Fastball', s: '2-Seam', dT: .03, m: .96 },
  sinker: { n: 'Sinker', s: 'Sinker', dT: .04, m: .95 },
  cutter: { n: 'Cutter', s: 'Cutter', dT: .05, m: .9 },
  slider: { n: 'Slider', s: 'Slider', dT: .12, m: .9 },
  sweeper: { n: 'Sweeper', s: 'Sweeper', dT: .17, m: .88 },
  twelve6: { n: '12-6 Curveball', s: '12-6 CV', dT: .25, m: .88 },
  kncv: { n: 'Knuckle Curve', s: 'KN-CV', dT: .2, m: .86 },
  change: { n: 'Change-up', s: 'Change', dT: .22, m: 1.05 },
};
const BREAKING = ['slider', 'sweeper', 'twelve6', 'kncv', 'change', 'cutter'];
const ARSENAL = {
  nono: ['fast', 'slider', 'twelve6', 'change'], gale: ['fast', 'cutter', 'slider', 'change'], owen: ['sinker', 'twelve6', 'change', 'slider'],
  seahorse: ['twoseam', 'sweeper', 'change', 'kncv'], travelpen: ['twoseam', 'twelve6', 'change', 'slider'], cocodun: ['sinker', 'slider', 'change', 'cutter'],
  griella: ['sinker', 'twoseam', 'slider', 'change'], holliedee: ['fast', 'sweeper', 'kncv', 'change'], owa: ['twoseam', 'sweeper', 'twelve6', 'change'],
  sheppard: ['fast', 'cutter', 'sweeper', 'kncv'], waddles: ['fast', 'slider', 'kncv', 'change'], pato: ['sinker', 'twelve6', 'slider', 'change'],
  verano: ['twoseam', 'slider', 'change', 'twelve6'], rosa: ['fast', 'sweeper', 'change', 'twoseam'], platana: ['fast', 'twelve6', 'sweeper', 'change'],
  mi: ['fast', 'cutter', 'slider', 'change'], peanut: ['fast', 'slider', 'change', 'twoseam'], pumpkindun: ['sinker', 'kncv', 'slider', 'change'],
};
function arsenal(ch) { return (ARSENAL[ch.id] || ['fast', 'slider', 'change', 'twoseam']).concat('star'); }
function pitchName(ch, k, short) { return k === 'star' ? STAR[ch.id][0] : PITCH[k][short ? 's' : 'n']; }
const STAR_IDX = 4;
const POS = ['P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF'];
const POS_NAME = ['Pitcher', 'Catcher', 'First Baseman', 'Second Baseman', 'Third Baseman', 'Shortstop', 'Left Fielder', 'Center Fielder', 'Right Fielder'];
const LINEUP = [1, 2, 3, 4, 5, 6, 7, 8, 0]; // batting order by position slot; pitcher bats 9th
const glove = ch => (ch.spd + ch.con) / 2;

// ---------- audio ----------
let AC = null;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } return AC; }
function noise(dur, freq, vol, q) {
  const a = ac(); if (!a) return; const b = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
  const s = a.createBufferSource(); s.buffer = b; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1;
  const g = a.createGain(); g.gain.value = vol; s.connect(f); f.connect(g); g.connect(a.destination); s.start();
}
function tone(f, t0, dur, type, vol) { const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type || 'square'; o.frequency.value = f; const t = a.currentTime + t0;
  g.gain.setValueAtTime(vol || .08, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur); }
const sfx = {
  crack() { noise(.12, 2500, 1.2, .7); tone(180, 0, .08, 'triangle', .3); },
  tap() { noise(.07, 1800, .6, 2); },
  mitt() { noise(.08, 400, .9, 2); },
  whiff() { noise(.18, 900, .25, 3); },
  cheer() { noise(1.8, 1100, .35, .4); },
  organ() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * .13, .2, 'square', .06)); },
  out() { tone(330, 0, .15, 'sawtooth', .06); tone(220, .15, .25, 'sawtooth', .06); },
  slide() { noise(.35, 500, .5, .8); },
  toss() { noise(.1, 1400, .4, 2); },
};

// ---------- state ----------
let G = null, last = 0, paused = false;
function rnd(a, b) { return a + Math.random() * (b - a); }
function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) / .5; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

// ---------- held keys ----------
const KEYS = new Set();
addEventListener('keydown', e => KEYS.add(e.code));
addEventListener('keyup', e => KEYS.delete(e.code));
addEventListener('blur', () => KEYS.clear());
function moveVec(team) { // keyboard (rebindable) plus controller stick / d-pad. returns [x right, y down]
  const b = BINDS[team], h = c => KEYS.has(c) ? 1 : 0;
  let x = h(b.right) - h(b.left), y = h(b.down) - h(b.up);
  const p = window.padMove ? window.padMove(team) : null;
  if (p) { if (Math.abs(p[0]) > Math.abs(x)) x = p[0]; if (Math.abs(p[1]) > Math.abs(y)) y = p[1]; }
  return [x, y];
}

function startGame(cfg) {
  G = { cfg, teams: cfg.teams, score: [0, 0], line: [[0], [0]], hits: [0, 0], errs: [0, 0], inning: 1, half: 0, outs: 0, balls: 0, strikes: 0, bases: [null, null, null],
    order: [0, 0], pitches: [0, 0], phase: 'ready', view: 'bat', timer: 0, aim: { x: 0, y: 0 }, ptype: 0, starUsed: false, ball: null, swing: null, flight: null, clock: 0,
    cpuPlan: null, bunt: false, steal: null, pick: null, pickTries: 0, botPick: null, pendingSwitch: false, pendingEnd: false, swingFb: null };
  paused = false; document.getElementById('hud').style.display = 'block'; document.getElementById('help').style.display = 'block';
  newBatter(); readyPitch();
}
function quitGame() { G = null; P = null; ['hud', 'help', 'pitchUI', 'batUI'].forEach(id => document.getElementById(id).style.display = 'none'); }
const bat = () => G.half; const fld = () => 1 - G.half;
const human = team => team === 0 || G.cfg.mode === '2p';
function batSlot() { return LINEUP[G.order[bat()] % 9]; }
function batter() { return G.teams[bat()][batSlot()]; }
function onDeck() { return G.teams[bat()][LINEUP[(G.order[bat()] + 1) % 9]]; }
function pitcher() { return G.teams[fld()][0]; }
function catcher() { return G.teams[fld()][1]; }
function runsText(r) { return r + (r > 1 ? ' runs score' : ' run scores'); }

function newBatter() { G.balls = 0; G.strikes = 0; G.pickTries = 0; G.batAim = { x: 0, y: 0 }; }
// which runners would go on a steal (lead runner first). No steals of home.
function stealers() { const b = G.bases, r = []; if (b[1] && !b[2]) r.push(1); if (b[0] && (!b[1] || r.includes(1))) r.push(0); return r; }

function readyPitch() {
  G.phase = 'ready'; G.view = 'bat'; P = null; G.timer = 0; G.ball = null; G.batAim = { x: 0, y: 0 }; G.swing = null; G.flight = null; G.cpuPlan = null; G.bunt = false; G.steal = null; G.pick = null; G.botPick = null;
  if (!human(bat())) botBatPlan();
  if (!human(fld())) botPitchPlan();
  refreshUI();
}
function refreshUI() { updateHUD(); pitchUI(); batUI(); }

// ---------- bot brains ----------
function botPitchPlan() {
  const d = G.cfg.diff, ars = arsenal(pitcher());
  if (Math.random() < .12 + d * .05 && !G.starUsed) G.ptype = STAR_IDX;
  else { // count-aware: fastballs when behind, breaking balls when ahead
    const w = ars.slice(0, 4).map(k => (BREAKING.includes(k) ? 1 + (G.strikes === 2 ? 1 : 0) - (G.balls === 3 ? .6 : 0) : 1 + (G.balls >= 2 ? .8 : 0)) * (k === ars[0] ? 1.4 : 1));
    let r = Math.random() * w.reduce((a, b) => a + b, 0); G.ptype = 0; while (r > w[G.ptype] && G.ptype < 3) r -= w[G.ptype++];
  }
  const edge = () => { const r = Math.random(); return r < .2 + d * .1 ? (Math.random() < .5 ? -2 : 2) : Math.floor(rnd(-1, 2)); };
  G.aim = { x: edge(), y: edge() }; G.timer = rnd(.9, 1.6);
  planBotPickoff(false);
}
function planBotPickoff(react) {
  if (human(fld()) || G.pickTries >= 2 || G.phase !== 'ready') return;
  const base = G.steal ? G.steal.runners[0] : G.bases[0] ? 0 : G.bases[1] && !G.bases[2] ? 1 : -1;
  if (base < 0) return; const r = G.bases[base], d = G.cfg.diff;
  const p = G.steal ? .3 + d * .15 : (r.spd >= 4 ? .1 + d * .03 : .03);
  if (Math.random() < p) { G.botPick = { base, t: react ? rnd(.25, .5) : rnd(.3, Math.max(.35, G.timer - .2)) }; G.timer = Math.max(G.timer, G.botPick.t + .4); }
}
function botBatPlan() {
  const h = batter(), d = G.cfg.diff, s = stealers();
  if (s.length) { const r = G.bases[s[0]]; if (r.spd >= 3 && Math.random() < (r.spd - 2) * .08 + d * .03) G.steal = { runners: s }; }
  const sac = G.outs < 2 && (G.bases[0] || G.bases[1]) && G.strikes < 2;
  if (sac && (h.pow <= 2 || batSlot() === 0) && Math.random() < .45) G.bunt = true;
  else if (!G.bases.some(Boolean) && h.spd >= 5 && G.strikes < 2 && Math.random() < .07) G.bunt = true;
}
function planCpuSwing() {
  const b = G.ball, d = G.cfg.diff, h = batter();
  const sdA = .55 - d * .13 - h.con * .04; // bot aims its bat near where the pitch will cross
  G.batAim = { x: clamp(b.x + gauss() * sdA, -2.2, 2.2), y: clamp(b.y + gauss() * sdA, -2.2, 2.2) };
  const tricky = ['ghost', 'lag', 'zig', 'drop', 'bigcurve'].concat(BREAKING).includes(b.type);
  let p = b.inZone ? .7 + d * .09 : .38 - d * .1 - h.con * .03 + (tricky ? .15 : 0);
  if (G.balls === 3 && G.strikes < 2 && !b.inZone) p *= .5;
  if (G.strikes === 2 && b.inZone) p += .1;
  if (Math.random() > p) return;
  G.cpuType = G.strikes === 2 ? (Math.random() < .6 ? 'contact' : 'normal') : h.pow >= 4 && G.balls > G.strikes && Math.random() < .55 ? 'power' : Math.random() < .12 ? 'contact' : 'normal';
  const sd = (.085 - d * .018 - h.con * .007) * (tricky ? 1.4 : 1);
  G.cpuPlan = b.T + gauss() * sd;
}

// ---------- player actions ----------
function callSteal() {
  if (!G || G.phase !== 'ready' || G.steal) return; const s = stealers(); if (!s.length) return;
  G.steal = { runners: s }; planBotPickoff(true); refreshUI();
}
function toggleBunt() {
  if (!G || G.swing) return;
  if (!(G.phase === 'ready' || (G.phase === 'pitch' && G.ball && G.ball.t < G.ball.T - .15))) return;
  G.bunt = !G.bunt; batUI(); updateHUD();
}
function pickoff(base) {
  if (!G || G.phase !== 'ready' || !G.bases[base] || G.pickTries >= 3) return;
  G.pickTries++; G.phase = 'pickoff'; G.pick = { base, t: 0, dur: .6 }; G.botPick = null; sfx.toss(); refreshUI();
}
function throwPitch() {
  if (!G || G.phase !== 'ready') return;
  if (G.ptype === STAR_IDX && G.starUsed) G.ptype = 0;
  const p = pitcher(), k = arsenal(p)[G.ptype]; let type = k === 'star' ? STAR[p.id][1] : k;
  if (k === 'star') { G.starUsed = true; showBanner(STAR[p.id][0], p.name + "'s Star Pitch", 1.1); }
  const n = ++G.pitches[fld()], tired = clamp((n - 35) * .006, 0, .35);
  const scat = (.62 - p.pitch * .09 + tired) * (['sweeper', 'twelve6', 'kncv'].includes(type) ? 1.15 : 1);
  const ax = G.aim.x + gauss() * scat, ay = G.aim.y + gauss() * scat;
  let T = 0.98 - p.pitch * .05 + tired * .3 + (PITCH[type] ? PITCH[type].dT : 0);
  if (type === 'bigcurve') T += .12; if (type === 'slow') T += .55; if (type === 'heat') T -= .16;
  const mph = Math.round(99 - (T - .73) * 60 + rnd(-1.5, 1.5));
  G.ball = { x: ax, y: ay, type, T, t: -0.45, inZone: Math.abs(ax) <= 1.5 && Math.abs(ay) <= 1.5, cd: Math.random() < .5 ? -1 : 1, done: false, mph, label: pitchName(p, k) };
  G.phase = 'pitch'; G.swing = null; G.botPick = null; refreshUI();
  if (!human(bat()) && !G.bunt) planCpuSwing();
}
// swing types: w = timing window, r = bat circle size, ev = extra exit speed (mph), la = extra launch angle
const SWING = { contact: { w: 1.35, r: 1.3, ev: -11, la: -4, n: 'CONTACT' }, normal: { w: 1, r: 1, ev: 0, la: 0, n: '' }, power: { w: .7, r: .78, ev: 9, la: 5, n: 'POWER' } };
function doSwing(type) {
  type = SWING[type] ? type : 'normal'; const ST = SWING[type];
  if (!G || G.swing || !(G.phase === 'pitch' || G.phase === 'ready')) return;
  G.bunt = false;
  G.swing = { t: G.ball ? G.ball.t : -1, a: 0, type }; sfx.whiff(); batUI();
  if (!G.ball || G.ball.t < 0) { if (human(bat())) G.swingFb = { txt: 'WAY EARLY', col: '#b3202a', at: G.clock }; return; }
  // perfect timing = swing exactly when the ball reaches the front of the plate
  const e = G.ball.t - G.ball.T, h = batter(), b = G.ball;
  const m = (b.type === 'heat' ? .8 : 1) * (['ghost', 'lag', 'zig'].includes(b.type) ? .85 : 1) * (PITCH[b.type] ? PITCH[b.type].m : 1) * ST.w;
  const perf = (.022 + h.con * .006) * m, good = (.055 + h.con * .009) * m, foul = (.1 + h.con * .01) * m;
  let q = Math.abs(e) <= perf ? 3 : Math.abs(e) <= good ? 2 : Math.abs(e) <= foul ? 1 : 0;
  if (human(bat())) G.swingFb = { txt: (ST.n ? ST.n + ' · ' : '') + (q === 3 ? 'PERFECT!' : (e < 0 ? 'EARLY ' : 'LATE ') + Math.round(Math.abs(e) * 1000) + ' ms'), col: q === 3 ? '#3f8f3a' : q === 2 ? '#e0a526' : '#b3202a', at: G.clock };
  // bat aim: how far the bat's sweet spot is from where the ball crosses the plate
  const ddx = b.x - G.batAim.x, ddy = b.y - G.batAim.y, dA = Math.hypot(ddx, ddy) / ((1 + h.con * .07) * ST.r);
  if (dA > 1.25) q = 0; else if (dA > .8) q -= 2; else if (dA > .45) q -= 1;
  if (!b.inZone && q > 0 && (Math.abs(b.x) > 2.2 || Math.abs(b.y) > 2.2)) q -= 1;
  b.lift = clamp(-ddy / .5, -1, 1); // bat under the ball = fly ball, over the top = grounder
  b.stype = type;
  b.contact = Math.max(0, q); b.dir = clamp(e / foul, -1, 1); b.hitAt = Math.max(b.t, b.T - .01);
}

// ---------- balls in play ----------
function startFlight(f) { // foul balls only: short animation, then the count
  G.flight = Object.assign({ t: 0 }, f); G.steal = null; G.phase = 'flight';
  if (f.bunt) sfx.tap(); else sfx.crack();
  refreshUI();
}
function foulFlight(bunt, side) {
  const s = side || (Math.random() < .5 ? -1 : 1);
  startFlight({ res: 'foul', bunt, dur: bunt ? .8 : 1.1, vx: s * (bunt ? rnd(12, 20) : rnd(40, 75)), vy: bunt ? rnd(4, 12) : rnd(-45, 40), vh: bunt ? 6 : rnd(25, 60) });
}
function resolveBunt() {
  const h = batter(), b = G.ball, hb = human(bat()), err = Math.hypot(G.batAim.x - b.x, G.batAim.y - b.y) / (1 + h.con * .07);
  const near = hb ? err < 1.4 : Math.abs(b.x) <= 2.1 && Math.abs(b.y) <= 2.1;
  if (!near) return false; // pulls the bat back on a wild one
  const hard = ['heat', 'ghost', 'zig', 'rise', 'lag', 'cutter', 'sweeper', 'kncv'].includes(b.type) ? .12 : 0;
  const pc = hb ? .95 - err * .45 + h.con * .03 - hard : (b.inZone ? .62 : .32) + h.con * .06 - hard;
  if (Math.random() > pc) { G.swing = { t: b.t, a: 1, bunt: true }; sfx.whiff(); return false; }
  const r = Math.random();
  if (r < .12) { startPlay(rnd(35, 48), rnd(45, 65), rnd(-30, 30), { bunt: true }); return true; } // popped bunt
  if (r < .38) { foulFlight(true); return true; }
  const aimX = hb ? clamp(G.batAim.x * 9, -22, 22) : 0;
  startPlay(rnd(24, 38), rnd(-14, -3), clamp(aimX + rnd(-16, 16), -38, 38), { bunt: true }); return true;
}
function resolveContact() {
  const b = G.ball, h = batter(), q = b.contact, L = b.lift || 0;
  if (q === 1 && (Math.abs(b.dir) > .6 || Math.random() < .6)) return foulFlight(false, b.dir < 0 ? -1 : 1);
  const sink = ['sinker', 'twoseam'].includes(b.type), jam = b.type === 'cutter';
  const ST = SWING[b.stype] || SWING.normal;
  const ev = (q === 3 ? 98 : q === 2 ? 88 : 70) + h.pow * 3.2 + rnd(-6, 6) - (jam ? 6 : 0) + ST.ev;
  const la = 10 + L * 26 + gauss() * (q === 3 ? 6 : q === 2 ? 10 : 18) - (sink ? 7 : 0) + ST.la;
  const spray = clamp(b.dir * 36 + gauss() * 7, -43, 43);
  startPlay(ev, la, spray, {});
}
function scoreRuns(n) {
  if (!n) return; G.score[bat()] += n; G.line[bat()][G.inning - 1] = (G.line[bat()][G.inning - 1] || 0) + n; checkWalkoff();
}
function walkAdvance(runner) {
  let runs = 0; const b = G.bases;
  if (b[0]) { if (b[1]) { if (b[2]) runs++; b[2] = b[1]; } b[1] = b[0]; } b[0] = runner;
  scoreRuns(runs); return runs;
}
function finishFoul() {
  const f = G.flight, h = batter();
  if (f.bunt && G.strikes >= 2) { G.strikes = 3; showBanner('Foul bunt', 'Strike three, ' + h.name + ' is out', 1.3); sfx.out(); return recordOut(); }
  if (G.strikes < 2) G.strikes++; showBanner('Foul ball', '', .9); nextPitch();
}
function resolveSteal() {
  const s = G.steal; G.steal = null; const lead = s.runners[0], r = G.bases[lead], c = catcher(), ty = G.ball.type;
  const p = .6 + r.spd * .065 - c.pitch * .055 + (['change', 'slow', 'drop', 'bigcurve', 'slider', 'sweeper', 'twelve6', 'kncv'].includes(ty) ? .08 : 0) - (ty === 'heat' ? .08 : 0) - (lead === 1 ? .05 : 0);
  const safe = Math.random() < clamp(p, .12, .95), nb = G.bases.slice();
  s.runners.forEach(i => { nb[i + 1] = nb[i]; nb[i] = null; });
  if (!safe) { nb[lead + 1] = null; G.outs++; }
  G.bases = nb; sfx.slide();
  return safe ? r.name + ' steals ' + ['second', 'third'][lead] + '!' : 'Caught stealing! ' + c.name + ' guns down ' + r.name;
}
function judgeNoContact() {
  const b = G.ball; let msg, sub = '', out = false;
  if (G.swing || b.inZone) {
    G.strikes++;
    if (G.strikes >= 3) { msg = 'Strike three!'; sub = batter().name + ' is out'; out = true; }
    else msg = G.swing ? (G.swing.bunt ? 'Missed the bunt' : 'Swing and a miss') : 'Strike!';
  } else {
    G.balls++;
    if (G.balls >= 4) { G.steal = null; const r = walkAdvance(batter()); showBanner('Ball four', r ? 'Run walks in!' : 'Take your base', 1); return nextBatter(); }
    msg = 'Ball';
  }
  if (out) { G.outs++; sfx.out(); }
  if (G.steal && G.outs < 3) sub = resolveSteal();
  G.steal = null;
  if (!sub) sub = b.mph + ' mph ' + b.label;
  showBanner(msg, sub, out || G.outs >= 3 ? 1.4 : 1);
  if (G.outs >= 3) G.pendingSwitch = true;
  if (out) return nextBatter();
  if (G.outs >= 3) { G.phase = 'result'; G.timer = 1.5; return; } // caught stealing ends it; batter leads off next inning
  nextPitch();
}
function finishPickoff() {
  const base = G.pick.base, r = G.bases[base], p = pitcher(), F = G.teams[fld()][[2, 5, 4][base]], leaning = G.steal && G.steal.runners.includes(base);
  const pOut = leaning ? .48 + p.pitch * .04 - r.spd * .05 : .05 + p.pitch * .015 - r.spd * .01;
  G.steal = null; G.pick = null;
  if (Math.random() < .05 - glove(F) * .006) {
    const b = G.bases, nb = [null, null, null]; let runs = 0;
    for (let i = 2; i >= 0; i--) if (b[i]) { if (i + 1 >= 3) runs++; else nb[i + 1] = b[i]; }
    G.bases = nb; G.errs[fld()]++; scoreRuns(runs); showBanner('Wild throw!', 'Runners move up' + (runs ? ' · ' + runsText(runs) : ''), 1.3);
  } else if (Math.random() < pOut) {
    G.bases[base] = null; G.outs++; sfx.out(); showBanner('Picked off!', POS[[2, 5, 4][base]] + ' ' + F.name + ' tags ' + r.name, 1.4);
    if (G.outs >= 3) { G.pendingSwitch = true; G.phase = 'result'; G.timer = 1.5; return refreshUI(); }
  } else showBanner('Safe!', r.name + ' dives back', .9);
  backToReady();
}
function backToReady() {
  if (G.pendingEnd) { G.phase = 'result'; G.timer = 1.2; return refreshUI(); }
  G.phase = 'ready'; G.botPick = null; if (!human(fld())) G.timer = rnd(.7, 1.3); refreshUI();
}
function checkWalkoff() { if (G.half === 1 && G.inning >= G.cfg.innings && G.score[1] > G.score[0]) { G.pendingEnd = true; return true; } return false; }
function recordOut() { G.outs++; if (G.outs >= 3) G.pendingSwitch = true; nextBatter(); }
function nextBatter() { G.order[bat()]++; newBatter(); G.phase = 'result'; G.timer = 1.6; refreshUI(); }
function nextPitch() { G.phase = 'result'; G.timer = 1.0; refreshUI(); }
function switchSides() {
  G.pendingSwitch = false; G.outs = 0; G.bases = [null, null, null]; G.starUsed = false;
  if (G.half === 0) { G.half = 1; if (G.inning >= G.cfg.innings && G.score[1] > G.score[0]) return endGame(); }
  else { G.half = 0; if (G.inning >= G.cfg.innings && G.score[0] !== G.score[1]) return endGame(); G.inning++; }
  G.line[G.half][G.inning - 1] = G.line[G.half][G.inning - 1] || 0;
  showBanner((G.half ? 'Bottom ' : 'Top ') + G.inning, batter().name + ' leads off', 1.4);
  newBatter(); readyPitch();
}
function endGame() { const fn = window.onGameOver; const snap = G; quitGame(); fn && fn(snap); }

// ---------- banner ----------
let bannerT = 0;
function showBanner(a, b, dur) { const el = document.getElementById('banner'); el.innerHTML = a + (b ? '<small>' + b + '</small>' : ''); el.classList.add('on'); bannerT = dur; }

// ---------- update ----------
function update(dt) {
  if (!G || paused) return;
  G.clock += dt;
  if (bannerT > 0 && (bannerT -= dt) <= 0) document.getElementById('banner').classList.remove('on');
  if (G.swing) G.swing.a = Math.min(1, G.swing.a + dt / .2);
  // smooth, fast aiming: hold a direction and it speeds up (6 → 12 boxes per second)
  const aimMove = (team, o, hk) => {
    const [mx, my] = moveVec(team), n = Math.hypot(mx, my);
    if (n < .05) { G[hk] = 0; return; }
    G[hk] = (G[hk] || 0) + dt; const sp = (6 + Math.min(1, G[hk] / .3) * 6) * dt / Math.max(1, n);
    o.x = clamp(o.x + mx * sp, -2.3, 2.3); o.y = clamp(o.y + my * sp, -2.3, 2.3);
  };
  if (human(bat()) && (G.phase === 'ready' || G.phase === 'pitch') && !G.swing) aimMove(bat(), G.batAim, 'batHold');
  if (human(fld()) && G.phase === 'ready') aimMove(fld(), G.aim, 'pitchHold');
  if (G.phase === 'ready' && !human(fld())) {
    if (G.botPick) { G.botPick.t -= dt; if (G.botPick.t <= 0) { const bp = G.botPick.base; G.botPick = null; if (G.bases[bp]) return pickoff(bp); } }
    G.timer -= dt; if (G.timer <= 0) throwPitch();
  }
  if (G.phase === 'pickoff') { G.pick.t += dt; if (G.pick.t >= G.pick.dur) finishPickoff(); return; }
  if (G.phase === 'pitch') {
    const b = G.ball; b.t += dt;
    if (G.cpuPlan != null && !G.swing && b.t >= G.cpuPlan) doSwing(G.cpuType);
    if (b.contact > 0 && b.t >= b.hitAt) return resolveContact();
    if (G.bunt && !G.swing && !b.buntDone && b.t >= b.T - .03) { b.buntDone = true; if (resolveBunt()) return; }
    if (b.t >= b.T + .16 && !b.done) { b.done = true; sfx.mitt(); judgeNoContact(); }
  }
  if (G.phase === 'play') updatePlay(dt);
  if (G.phase === 'flight') { const f = G.flight; f.t += dt; if (f.t >= f.dur) finishFoul(); }
  if (G.phase === 'result') { G.timer -= dt; if (G.timer <= 0) { if (G.pendingEnd) return endGame(); if (G.pendingSwitch) return switchSides(); readyPitch(); } }
}
