// ===== MPC Baseball: cameras, drawing, HUD and input =====
const TEAMCOL = ['#b3202a', '#17325c'];
const fr = a => fenceR(clamp(a, -Math.PI / 4, Math.PI / 4));
const polar = (a, r, h) => [Math.sin(a) * r, Math.cos(a) * r, h || 0];
function drawBallAt(x, y, r) {
  r *= 1.2; // ball drawn 20% bigger everywhere
  ell(cx, x, y, r, r, '#fff'); cx.strokeStyle = '#c62828'; cx.lineWidth = Math.max(1, r * .15);
  cx.beginPath(); cx.arc(x - r * .9, y, r * .7, -.9, .9); cx.arc(x + r * .9, y, r * .7, Math.PI - .9, Math.PI + .9); cx.stroke();
}
const CROWD = Array.from({ length: 320 }, (_, i) => ({ a: -1.02 + ((i * 0.6180339) % 1) * 2.04, off: 6 + ((i * 0.7548776) % 1) * 84, col: ['#fff', '#f2c14e', '#e57373', '#90caf9', '#1d2230', '#b3202a'][i % 6] }));
const SKY = Array.from({ length: 26 }, (_, i) => ({ w: 34 + (i * 37) % 30, h: 40 + (i * 53) % 46, col: ['#c9a77c', '#b98b66', '#d8c19a', '#a8745a'][i % 4] }));

// =============== BATTING VIEW: camera behind home plate ===============
const CAM = { y: -30, h: 9 };
let VF = 1, VHZ = 0;
function camSetup() { VF = 1.9 * Math.min(H, W * .78); VHZ = H * .87 - VF * CAM.h / -CAM.y; }
function P3(x, y, h) { const d = Math.max(1.5, y - CAM.y); return [W / 2 + VF * x / d, VHZ + VF * (CAM.h - (h || 0)) / d, VF / d]; }
function path3(pts) { cx.beginPath(); pts.forEach((p, i) => { const [x, y] = P3(p[0], p[1], p[2]); i ? cx.lineTo(x, y) : cx.moveTo(x, y); }); cx.closePath(); }
function poly3(pts, fill) { path3(pts); cx.fillStyle = fill; cx.fill(); }
function circ3(x, y, r, fill) { poly3(Array.from({ length: 24 }, (_, i) => [x + Math.cos(i / 24 * 6.283) * r, y + Math.sin(i / 24 * 6.283) * r, 0]), fill); }
function line3(a, b, w, col) { const p = P3(...a), q = P3(...b); cx.strokeStyle = col || '#fff'; cx.lineWidth = w; cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(q[0], q[1]); cx.stroke(); }
const SKIN = [[0, -14], [-88, 74]].concat(Array.from({ length: 25 }, (_, k) => { const a = -1.4 + 2.8 * k / 24; return [95 * Math.sin(a), 60.5 + 95 * Math.cos(a)]; }), [[88, 74]]);
const INGRASS = [[0, 14], [50, 63.6], [0, 113], [-50, 63.6]];

function drawBatScene(t) {
  const c = cx, u = H / 720;
  const standTop = P3(0, 495, 70)[1];
  const sky = c.createLinearGradient(0, 0, 0, standTop); sky.addColorStop(0, '#8ec9ee'); sky.addColorStop(1, '#fbe9cf'); c.fillStyle = sky; c.fillRect(0, 0, W, standTop + 4);
  ell(c, W * .82, standTop * .3, 26 * u, 26 * u, '#fff6c8');
  for (let i = 0; i < 4; i++) { const x = ((i * 290 + t * 8) % (W + 300)) - 150; ell(c, x, standTop * (.15 + i * .12), 60 * u, 13 * u, 'rgba(255,255,255,.8)'); }
  // Vrijthof skyline behind the stands
  let x = 0; SKY.forEach((b, i) => { if (x > W) return; const w = b.w * u, h = b.h * u; c.fillStyle = b.col; c.fillRect(x, standTop - h, w, h + 4); c.beginPath(); c.moveTo(x, standTop - h); c.lineTo(x + w / 2, standTop - h - 14 * u); c.lineTo(x + w, standTop - h); c.fill(); x += w; });
  const jx = W * .3; c.fillStyle = '#c0392b'; c.fillRect(jx - 15 * u, standTop - 150 * u, 30 * u, 150 * u); c.beginPath(); c.moveTo(jx - 15 * u, standTop - 150 * u); c.lineTo(jx, standTop - 200 * u); c.lineTo(jx + 15 * u, standTop - 150 * u); c.fill();
  c.fillStyle = '#9e9a8f'; const sx = W * .62; c.fillRect(sx, standTop - 110 * u, 60 * u, 110 * u); [sx + 6 * u, sx + 42 * u].forEach(px => { c.fillRect(px, standTop - 140 * u, 12 * u, 32 * u); c.beginPath(); c.moveTo(px, standTop - 140 * u); c.lineTo(px + 6 * u, standTop - 162 * u); c.lineTo(px + 12 * u, standTop - 140 * u); c.fill(); });
  // ground
  c.fillStyle = '#3f8a3a'; c.fillRect(0, standTop, W, H);
  // stands + crowd
  const N = 44, A = 1.05, front = [], back = [];
  for (let i = 0; i <= N; i++) { const a = -A + 2 * A * i / N; front.push(polar(a, fr(a), 8)); back.push(polar(a, fr(a) + 95, 70)); }
  poly3(front.concat(back.slice().reverse()), '#22406e');
  const loud = G && G.phase === 'play';
  CROWD.forEach((p, i) => { const [px, py, k] = P3(...polar(p.a, fr(p.a) + p.off, 8 + p.off * .66)); ell(c, px, py - (loud ? Math.abs(Math.sin(t * 7 + i)) * 2 : 0), Math.max(1.2, k * 1.3), Math.max(1.4, k * 1.5), p.col); });
  // outfield wall with ads
  const wt = [], wb = []; for (let i = 0; i <= N; i++) { const a = -A + 2 * A * i / N; wt.push(polar(a, fr(a), 8)); wb.push(polar(a, fr(a), 0)); }
  poly3(wt.concat(wb.slice().reverse()), '#2f6b33');
  ['MPC', 'VRIJTHOF', '★ PENGUIN CLUB ★', 'MAASTRICHT', 'MPC'].forEach((s, i) => { const a = -.6 + i * .3, [px, py, k] = P3(...polar(a, fr(a), 4)); c.fillStyle = '#fffaf0'; c.font = `bold ${Math.max(7, k * 4.2)}px "Cooper Black",Georgia`; c.textAlign = 'center'; c.fillText(s, px, py + k * 1.4); });
  // mow stripes, warning track
  for (let i = 0; i < 12; i++) { const a0 = -Math.PI / 4 + i * Math.PI / 24, pts = [[0, 0, 0]]; for (let k = 0; k <= 4; k++) pts.push(polar(a0 + Math.PI / 24 * k / 4, fr(a0 + Math.PI / 24 * k / 4) - 15)); poly3(pts, i % 2 ? '#4f9e45' : '#469440'); }
  const tr = []; for (let i = 0; i <= N; i++) tr.push(polar(-Math.PI / 4 + Math.PI / 2 * i / N, fr(-Math.PI / 4 + Math.PI / 2 * i / N)));
  for (let i = N; i >= 0; i--) tr.push(polar(-Math.PI / 4 + Math.PI / 2 * i / N, fr(-Math.PI / 4 + Math.PI / 2 * i / N) - 15));
  poly3(tr, '#b98a5a');
  // infield
  poly3(SKIN, '#c98e57'); poly3(INGRASS, '#4f9e45'); circ3(0, 60.5, 9, '#d29a63'); circ3(0, 0, 13, '#c98e57');
  line3([0, 0, 0], polar(-Math.PI / 4, 330), Math.max(1.5, P3(0, 60, 0)[2] * .25)); line3([0, 0, 0], polar(Math.PI / 4, 330), Math.max(1.5, P3(0, 60, 0)[2] * .25));
  poly3([[-1, 60.3], [1, 60.3], [1, 60.8], [-1, 60.8]], '#fff');
  [1, 2, 3].forEach(b => { const [bx, by] = BASE_XY[b]; poly3([[bx, by - .9], [bx + .9, by], [bx, by + .9], [bx - .9, by]], '#fff'); });
  poly3([[-.71, .7], [.71, .7], [.71, 0], [0, -.71], [-.71, 0]], '#fff');
  c.globalAlpha = .7; [[-4.7, -1.2], [1.2, 4.7]].forEach(([a, b]) => { path3([[a, -3], [b, -3], [b, 3], [a, 3]]); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }); c.globalAlpha = 1;
}
function fig(ch, x, y, t, swing, dir, k2) { const [sx, sy, k] = P3(x, y, 0); drawBatter(cx, ch, sx, sy, k * .045 * (k2 || 1), t, swing, dir); }
function drawBatPeople(t) {
  const list = [], ft = G.teams[fld()];
  for (let i = 2; i < 9; i++) { const [x, y] = FIELD_HOME[i]; list.push({ d: y, fn: () => fig(ft[i], x, y, t + i, null, x > 5 ? -1 : 1) }); }
  G.bases.forEach((r, i) => {
    if (!r) return; let lead = 9; const going = G.steal && G.steal.runners.includes(i);
    if (going) lead = G.phase === 'pitch' && G.ball ? 14 + clamp((G.ball.t + .45) / (G.ball.T + .6), 0, 1) * 55 : 16;
    if (G.pick && G.pick.base === i) lead *= 1 - clamp(G.pick.t / G.pick.dur, 0, 1);
    const [x, y] = sPos((i + 1) * 90 + lead); list.push({ d: y, fn: () => fig(r, x, y, t * (going ? 3 : 1) + i, null, i === 2 ? 1 : -1) });
  });
  let ph = null; if (G.phase === 'pitch' && G.ball && G.ball.t < .1) ph = clamp((G.ball.t + .45) / .55, 0, 1); if (G.phase === 'pickoff') ph = clamp(G.pick.t / .25, 0, 1);
  list.push({ d: 60.5, fn: () => { const [x, y, k] = P3(0, 60.5, .8); drawPitcher(cx, pitcher(), x, y, k * .045, t, ph); } });
  list.sort((a, b) => b.d - a.d).forEach(o => o.fn());
  if (G.pick) { const u = clamp((G.pick.t - .15) / (G.pick.dur - .25), 0, 1); if (u > 0 && u < 1) { const b = BASE_XY[G.pick.base + 1], p = P3(b[0] * u, 60.5 + (b[1] - 60.5) * u, 6 - u * 2 + Math.sin(u * Math.PI) * 4); drawBallAt(p[0], p[1], Math.max(2.5, p[2] * .13)); } }
}
function pitchPos(b) {
  const u = clamp(b.t / b.T, 0, 1.4), ty = b.type; let p = u;
  if (ty === 'change') p = u < .5 ? u * 1.15 : .575 + (u - .5) * .85;
  if (ty === 'lag') p = u < .4 ? u : u < .62 ? .4 : .4 + (u - .62) * (.6 / .38);
  const tx = b.x * .55, th = 2.5 - b.y * .7, rx = -1.7, ry = 54, rh = 5.8, q = Math.min(p, 1);
  let x = rx + (tx - rx) * q, y = ry + (.7 - ry) * q, h = rh + (th - rh) * q + Math.sin(q * Math.PI) * .9;
  if (p > 1) { y = Math.max(-2.6, .7 - (p - 1) * 53); x = tx; h = th; }
  const bump = k => { const pk = Math.pow(1 / k, 1 / (k - 1)); return (q - Math.pow(q, k)) / (pk - Math.pow(pk, k)); };
  if (ty === 'slider') { x -= bump(4) * 1; h += bump(4) * .3; }
  if (ty === 'sweeper') x -= bump(3) * 2.2;
  if (ty === 'cutter') x -= bump(8) * .5;
  if (ty === 'twelve6') h += bump(4) * 1.9;
  if (ty === 'kncv') { h += bump(7) * 1.6; x -= bump(7) * .25; }
  if (ty === 'sinker') { h += bump(4) * .8; x += bump(4) * .6; }
  if (ty === 'twoseam') { x += bump(4) * .55; h += bump(4) * .3; }
  if (ty === 'change') { x += bump(4) * .33; h += bump(4) * .3; }
  if (ty === 'bigcurve') x += b.cd * Math.sin(q * Math.PI) * 2.2;
  if (ty === 'zig') x += Math.sin(u * Math.PI * 4) * .75 * (1 - u * .7);
  if (ty === 'drop') h += Math.sin(q * Math.PI * .5 + .2) * (1 - q) * 2.2;
  if (ty === 'rise') h -= (1 - q) * q * 2.9;
  return { x, y, h, alpha: ty === 'ghost' && u > .3 && u < .78 ? .06 : 1 };
}
function zoneInfo() { const [zx, zy, k] = P3(0, .7, 2.5); return { zx, zy, sx: .55 * k, sy: .7 * k, k }; }
function drawZoneAndBall() {
  const c = cx, Z = zoneInfo(), b = G.ball;
  const near = G.phase === 'pitch' && b && Math.abs(b.t - b.T) < .06;
  c.strokeStyle = near ? 'rgba(255,240,150,.95)' : 'rgba(255,255,255,.75)'; c.lineWidth = near ? 4 : 2; c.setLineDash(near ? [] : [6, 5]);
  c.strokeRect(Z.zx - 1.5 * Z.sx, Z.zy - 1.5 * Z.sy, 3 * Z.sx, 3 * Z.sy); c.setLineDash([]);
  if (G.phase === 'ready' && human(fld())) {
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1;
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) c.strokeRect(Z.zx + (i - .5) * Z.sx, Z.zy + (j - .5) * Z.sy, Z.sx, Z.sy);
    const ax = Z.zx + G.aim.x * Z.sx, ay = Z.zy + G.aim.y * Z.sy, pul = 1 + Math.sin(G.clock * 8) * .1;
    c.strokeStyle = '#b3202a'; c.lineWidth = 3; c.beginPath(); c.ellipse(ax, ay, Z.sx * .42 * pul, Z.sy * .42 * pul, 0, 0, 7); c.moveTo(ax - Z.sx * .6, ay); c.lineTo(ax + Z.sx * .6, ay); c.moveTo(ax, ay - Z.sy * .6); c.lineTo(ax, ay + Z.sy * .6); c.stroke();
  }
  if (human(bat()) && (G.phase === 'ready' || G.phase === 'pitch')) {
    const a = G.batAim, con = batter().con, col = G.bunt ? '#e0a526' : '#17325c', bx = Z.zx + a.x * Z.sx, by = Z.zy + a.y * Z.sy, m = 1 + con * .07;
    c.fillStyle = G.bunt ? 'rgba(224,165,38,.28)' : 'rgba(23,50,92,.2)'; c.strokeStyle = col; c.lineWidth = 3;
    c.beginPath(); c.ellipse(bx, by, .45 * m * Z.sx, .45 * m * Z.sy, 0, 0, 7); c.fill(); c.stroke();
    c.lineWidth = 1.5; c.setLineDash([3, 4]); c.beginPath(); c.ellipse(bx, by, .8 * m * Z.sx, .8 * m * Z.sy, 0, 0, 7); c.stroke(); c.setLineDash([]);
    ell(c, bx, by, 3, 3, col); c.font = `bold ${Math.max(11, Z.sx * .5)}px "Trebuchet MS"`; c.textAlign = 'center'; c.fillStyle = col; c.fillText(G.bunt ? 'BUNT' : 'BAT', bx, by - .85 * m * Z.sy - 4);
  }
  if (b && G.phase !== 'flight' && b.t >= 0 && !(G.phase === 'play')) {
    const q = pitchPos(b), s = P3(q.x, q.y, 0), p = P3(q.x, q.y, q.h), r = Math.max(2.5, p[2] * .125);
    c.globalAlpha = q.alpha * .5; ell(c, s[0], s[1], r * 1.1, r * .35, 'rgba(0,0,0,.6)'); c.globalAlpha = q.alpha;
    drawBallAt(p[0], p[1], r); c.globalAlpha = 1;
  }
  if (G.phase === 'flight' && G.flight) {
    const f = G.flight, t = f.t, y = 1 + f.vy * t;
    if (y - CAM.y > 2) { const p = P3(f.vx * t, y, Math.max(0, 3 + f.vh * t - 16 * t * t)); drawBallAt(p[0], p[1], Math.max(2, p[2] * .14)); }
  }
  const fb = G.swingFb;
  if (fb && G.clock - fb.at < 1.1) { c.font = `bold ${Math.max(16, Z.sx * .9)}px "Cooper Black",Georgia`; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#fffaf0'; c.strokeText(fb.txt, Z.zx, Z.zy - 1.5 * Z.sy - 14); c.fillStyle = fb.col; c.fillText(fb.txt, Z.zx, Z.zy - 1.5 * Z.sy - 14); }
}
function drawBatView(t) {
  camSetup(); drawBatScene(t); drawBatPeople(t);
  let sw = G.swing ? G.swing.a : 0; if (G.bunt && !G.swing) sw = 1.07;
  fig(batter(), -3.2, .3, t, sw, 1);
  cx.globalAlpha = .5; fig(catcher(), .3, -3.6, t, null, 1, .55); cx.globalAlpha = 1;
  drawZoneAndBall();
}

// =============== BIRD'S-EYE VIEW: live plays ===============
function BK() { return Math.min((H - 150) / 445, (W - 20) / 690); }
function B2(x, y) { const K = BK(); return [W / 2 + x * K, H - 70 - y * K, K]; }
function poly2(pts, fill) { cx.beginPath(); pts.forEach((p, i) => { const [x, y] = B2(p[0], p[1]); i ? cx.lineTo(x, y) : cx.moveTo(x, y); }); cx.closePath(); cx.fillStyle = fill; cx.fill(); }
function circ2(x, y, r, fill) { const [px, py, K] = B2(x, y); ell(cx, px, py, r * K, r * K, fill); }
function badge(x, y, txt, bg) { const c = cx; c.font = 'bold 14px "Trebuchet MS"'; const w = c.measureText(txt).width + 14; c.fillStyle = bg || '#e0a526'; c.strokeStyle = '#1d1a16'; c.lineWidth = 2; c.beginPath(); c.roundRect ? c.roundRect(x - w / 2, y - 12, w, 24, 7) : c.rect(x - w / 2, y - 12, w, 24); c.fill(); c.stroke(); c.fillStyle = '#1d1a16'; c.textAlign = 'center'; c.fillText(txt, x, y + 5); }
function drawBirdView(t) {
  const c = cx, K = BK();
  c.fillStyle = '#22406e'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 420; i++) ell(c, (i * 97.3) % W, (i * 57.7) % H, 2.2, 2.6, CROWD[i % CROWD.length].col);
  const arc = r0 => Array.from({ length: 41 }, (_, i) => { const a = -Math.PI / 4 + i * Math.PI / 80; return polar(a, fr(a) - r0); });
  poly2(arc(0).concat([[262, 205], [95, -25], [0, -58], [-95, -25], [-262, 205]]), '#3f8a3a');
  for (let i = 0; i < 12; i++) { const a0 = -Math.PI / 4 + i * Math.PI / 24, pts = [[0, 0]]; for (let k = 0; k <= 4; k++) pts.push(polar(a0 + Math.PI / 24 * k / 4, fr(a0 + Math.PI / 24 * k / 4) - 15)); poly2(pts, i % 2 ? '#4f9e45' : '#469440'); }
  poly2(arc(0).concat(arc(15).reverse()), '#b98a5a');
  c.strokeStyle = '#2f6b33'; c.lineWidth = 6; c.beginPath(); arc(0).forEach((p, i) => { const [x, y] = B2(p[0], p[1]); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
  poly2(SKIN, '#c98e57'); poly2(INGRASS, '#4f9e45'); circ2(0, 60.5, 9, '#d29a63'); circ2(0, 0, 13, '#c98e57');
  c.strokeStyle = '#fff'; c.lineWidth = 2; [-1, 1].forEach(s => { const a = B2(0, 0), b = B2(s * 233, 233); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); });
  [1, 2, 3].forEach(b => { const [bx, by] = BASE_XY[b]; poly2([[bx, by - 1.6], [bx + 1.6, by], [bx, by + 1.6], [bx - 1.6, by]], '#fff'); });
  poly2([[-1.2, 1.2], [1.2, 1.2], [1.2, 0], [0, -1.2], [-1.2, 0]], '#fff');
  if (!P) return;
  let land = null;
  if (airball() && !P.hr) { const pts = predict(P.B); for (const p of pts) if (p.t > .05 && p.h <= .4) { land = p; break; } }
  if (land) { // landing marker: a ghost baseball on the grass where the ball will come down
    const [lx, ly] = B2(land.x, land.y), pul = Math.sin(t * 8);
    // line from your fielder: green = you can make it, red = hurry / too far
    if (P.hf && P.active >= 0) {
      const f = P.F[P.active], [fx, fy] = B2(f.x, f.y), need = Math.max(0, Math.hypot(f.x - land.x, f.y - land.y) - reach(f.ch)) / fieldSpd(f.ch), ok = need <= land.t;
      c.strokeStyle = ok ? 'rgba(90,220,110,.9)' : 'rgba(240,80,70,.9)'; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(fx, fy); c.lineTo(lx, ly); c.stroke(); c.setLineDash([]);
    }
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3; c.beginPath(); c.arc(lx, ly, 16 + pul * 2, 0, 7); c.stroke();
    c.strokeStyle = 'rgba(224,165,38,.9)'; c.lineWidth = 2; c.setLineDash([4, 4]); c.beginPath(); c.arc(lx, ly, 24 + pul * 3, 0, 7); c.stroke(); c.setLineDash([]);
    c.globalAlpha = .9; drawBallAt(lx, ly, 9); c.globalAlpha = 1;
    const ay = ly - 34 - Math.abs(pul) * 6; c.fillStyle = '#e0a526'; c.strokeStyle = '#1d1a16'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(lx - 8, ay - 10); c.lineTo(lx + 8, ay - 10); c.lineTo(lx, ay); c.closePath(); c.fill(); c.stroke();
    c.font = 'bold 12px "Trebuchet MS"'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#1d1a16'; c.strokeText(land.t.toFixed(1) + 's', lx, ay - 14); c.fillStyle = '#fffaf0'; c.fillText(land.t.toFixed(1) + 's', lx, ay - 14);
  }
  const s = clamp(K * .2, .2, .32), list = [], B = P.B;
  P.F.forEach(f => { const [x, y] = B2(f.x, f.y); list.push({ y, fn: () => {
    ell(c, x, y, 10 * s / .25, 4.5 * s / .25, TEAMCOL[fld()]);
    if (P.hf && f.i === P.active && !P.ended) { c.strokeStyle = '#e0a526'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 16 * s / .25, 7 * s / .25, 0, 0, 7); c.stroke(); }
    drawBatter(c, f.ch, x, y, s, t * (Math.hypot(f.tx - f.x, f.ty - f.y) > 2 || f.i === P.active ? 3 : 1) + f.i, null, B.x < f.x ? -1 : 1);
    if (P.hf && f.i === P.active && !P.ended) { const ty = y - 110 * s; c.fillStyle = '#e0a526'; c.strokeStyle = '#1d1a16'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 9, ty - 13); c.lineTo(x + 9, ty - 13); c.lineTo(x, ty); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = '#fffaf0'; c.font = 'bold 10px "Trebuchet MS"'; c.textAlign = 'center'; c.fillText(POS[f.i], x, y + 16 * s / .25);
  } }); });
  P.R.forEach(r => { if (!alive(r)) return; const [wx, wy] = sPos(r.s), [x, y] = B2(wx, wy), nx = sPos(r.s + (r.tb != null && r.tb * 90 < r.s ? -2 : 2)); list.push({ y, fn: () => {
    ell(c, x, y, 9 * s / .25, 4 * s / .25, TEAMCOL[bat()]); drawBatter(c, r.ch, x, y, s * .95, t * (r.tb != null ? 3.5 : 1), null, nx[0] >= wx ? 1 : -1);
  } }); });
  list.sort((a, b) => a.y - b.y).forEach(o => o.fn());
  // ball: shadow on the grass, ball lifted by its height
  if (B.state !== 'gone' || B.h > 0) {
    const [bx, by] = B2(B.x, B.y);
    if (P.holder < 0) { ell(c, bx, by, 4 + B.h * .03, 2 + B.h * .015, 'rgba(0,0,0,.35)'); drawBallAt(bx, by - B.h * K * .9, Math.min(10, 3 + B.h * .045)); }
    else { const f = P.F[P.holder], [fx, fy] = B2(f.x, f.y); drawBallAt(fx + 10 * s / .25, fy - 45 * s, 3.5); }
  }
  // throw targets for the human fielder holding the ball
  if (P.hf && P.holder >= 0 && !P.ended) {
    const t2 = fld(), lab = { 1: key(t2, 1, 'right'), 2: key(t2, 3, 'up'), 3: key(t2, 2, 'left'), 4: key(t2, 0, 'down') };
    [1, 2, 3, 4].forEach(b => { const [x, y] = B2(BASE_XY[b][0], BASE_XY[b][1]); badge(x, y - (b === 4 ? -26 : 24), lab[b]); });
  }
  // tag-up prompt for the human batting team
  if (P.hb && !P.ended && !P.hr && G.outs < 3) {
    const tagAir = airball() && P.kind !== 'ground' && P.kind !== 'bunt', tagNow = P.caught && P.t - P.caughtAt < 2.2;
    const tg = P.R.filter(r => alive(r) && !r.batter && r.tb == null && (r.base === 2 || r.base === 3) || (tagAir && alive(r) && (r.orig === 2 || r.orig === 3) && !r.batter));
    if ((tagAir || tagNow) && tg.length) {
      const tk = key(bat(), 3, 'tag'), pad = '';
      tg.forEach(r => { const [x, y] = B2(...sPos(r.s)); badge(x, y - 40, 'TAG ' + tk, P.tagReq ? '#3f8f3a' : '#fffaf0'); });
      const msg = P.tagReq ? 'Runners will tag up!' : tagNow ? 'TAG UP NOW! Press ' + tk : 'Fly ball! Press ' + tk + ' to tag up after the catch';
      c.font = 'bold 22px "Cooper Black",Georgia'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#1d1a16'; c.strokeText(msg, W / 2, 140); c.fillStyle = '#e0a526'; c.fillText(msg, W / 2, 140);
    }
  }
  if (P.hf && !P.ended && P.holder < 0 && !P.thrown && P.active >= 0 && !P.hr) { const f = P.F[P.active], [x, y] = B2(f.x, f.y); c.font = 'bold 13px "Trebuchet MS"'; c.textAlign = 'center'; c.fillStyle = '#fffaf0'; c.strokeStyle = '#1d1a16'; c.lineWidth = 3; c.strokeText('FIELD IT!', x, y - 120 * s); c.fillText('FIELD IT!', x, y - 120 * s); }
  if (P.flash && P.t - P.flash.at < 1.1) { const [x, y] = B2(P.flash.x, P.flash.y), k = P.t - P.flash.at; c.globalAlpha = 1 - k / 1.1; c.font = 'bold 20px "Cooper Black",Georgia'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#1d1a16'; c.strokeText(P.flash.txt, x, y - 30 - k * 30); c.fillStyle = '#e0a526'; c.fillText(P.flash.txt, x, y - 30 - k * 30); c.globalAlpha = 1; }
}

function drawBasesMini() {
  const c = cx, x = W / 2, y = 60, s = 18;
  c.fillStyle = 'rgba(255,250,240,.94)'; c.strokeStyle = '#1d1a16'; c.lineWidth = 3; c.beginPath(); c.roundRect ? c.roundRect(x - 58, 10, 116, 92, 12) : c.rect(x - 58, 10, 116, 92); c.fill(); c.stroke();
  [[x + s, y], [x, y - s], [x - s, y]].forEach((p, i) => { c.save(); c.translate(p[0], p[1]); c.rotate(Math.PI / 4); c.fillStyle = G.bases[i] ? G.bases[i].col : '#fff'; c.fillRect(-7, -7, 14, 14); c.strokeRect(-7, -7, 14, 14); c.restore(); });
  c.fillStyle = '#1d1a16'; c.font = 'bold 11px "Trebuchet MS"'; c.textAlign = 'center'; c.fillText('OUTS', x, y + 27);
  for (let i = 0; i < 3; i++) ell(c, x - 16 + i * 16, y + 35, 5, 5, i < Math.min(3, G.outs) ? '#b3202a' : '#e7dcc4');
}
function render(t) {
  cx.clearRect(0, 0, W, H);
  if (!G) return;
  if (G.view === 'bird' && P) drawBirdView(t); else drawBatView(t);
  if (!(G.view === 'bird' && P)) drawBasesMini();
}

// ---------- HUD ----------
function teamLabel(i) { return i ? (G.cfg.mode === '2p' ? 'P2' : 'BOT') : 'P1'; }
function updateHUD() {
  if (!G) return; const T = G.teams;
  document.getElementById('scoreBox').innerHTML = `<span>${G.half ? '▼' : '▲'} ${G.inning} / ${G.cfg.innings}</span><span style="font-size:12px;opacity:.8">R · H · E</span>` +
    [0, 1].map(i => `<span style="color:${i ? '#9ecbff' : '#ff9a9a'}">${teamLabel(i)} · ${T[i][0].name}'s Nine${G.half === i ? ' ⚾' : ''}</span><span class="r">${G.score[i]} <small style="color:#dfe6ee;font-size:13px">· ${G.hits[i]} · ${G.errs[i]}</small></span>`).join('');
  const dots = (n, m, col) => Array.from({ length: m }, (_, i) => `<span style="background:${i < n ? col : '#fff'}"></span>`).join('');
  const b = batter(), p = pitcher(), pc = G.pitches[fld()];
  document.getElementById('count').innerHTML =
    `<div>At bat: <b style="color:${b.col}">${b.name}</b> <small>${POS[batSlot()]} · batting ${G.order[bat()] % 9 + 1}</small></div>` +
    `<div>Pitching: <b>${p.name}</b> <small>${pc} pitches${pc > 35 ? ' · tiring' : ''} · C ${catcher().name}</small></div>` +
    `<div><small>On deck: ${onDeck().name}</small></div>` +
    `<div class="dots">B ${dots(G.balls, 3, '#3f8f3a')} &nbsp; S ${dots(G.strikes, 2, '#e0a526')} &nbsp; O ${dots(Math.min(2, G.outs), 2, '#b3202a')}</div>` +
    (G.bunt ? '<div style="color:#b3202a">Squared to bunt</div>' : '') + (G.steal ? '<div style="color:#b3202a">Runner leaning to steal!</div>' : '');
  const hb = human(bat()), hp = human(fld()), tb = bat(), tf = fld(), pb = !!padOf(tb), pf = !!padOf(tf), PL = t => t ? 'P2' : 'P1'; let s = '';
  const mv = t => padOf(t) ? '🎮 stick' : kDirs(t);
  if (G.phase === 'play' && P) {
    if (hp) s += `<div><b>${PL(tf)} fielding:</b> ${mv(tf)} run · ${pf ? bn(tf, 4) : kn(tf, 'switchF')} switch fielder<br>With the ball: ${key(tf, 3, 'up')} 2nd · ${key(tf, 1, 'right')} 1st · ${key(tf, 0, 'down')} home · ${key(tf, 2, 'left')} 3rd</div>`;
    if (hb) s += `<div><b>${PL(tb)} batting:</b> runners run on their own · <b>Tag up: ${pb ? bn(tb, 3) + ' / ' + bn(tb, 5) : kn(tb, 'tag')}</b> (after a catch, sends runners on 2nd and 3rd)</div>`;
  } else {
    if (hb) s += `<div><b>${PL(tb)} batting:</b> ${mv(tb)}${!pb && tb === 0 ? ' or mouse' : ''} aim bat<br>Swing: ${key(tb, 0, 'normal')} normal · ${key(tb, 1, 'contact')} contact · ${key(tb, 2, 'power')} power<br>${key(tb, 3, 'bunt')} bunt · ${key(tb, 5, 'steal')} steal<br><small>Swing when the ball reaches the box</small></div>`;
    if (hp) s += `<div><b>${PL(tf)} pitching:</b> ${pf ? bn(tf, 4) + ' / ' + bn(tf, 5) : kn(tf, 'p1') + '–' + kn(tf, 'p5')} pitch · ${mv(tf)} aim · ${pf ? bn(tf, 0) : kn(tf, 'pitch')} throw<br>Pickoff: ${pf ? bn(tf, 1) + ' ' + bn(tf, 3) + ' ' + bn(tf, 2) : kn(tf, 'pk1') + ' ' + kn(tf, 'pk2') + ' ' + kn(tf, 'pk3')} (1st / 2nd / 3rd)</div>`;
  }
  document.getElementById('help').innerHTML = s;
}
function pitchUI() {
  const el = document.getElementById('pitchUI');
  if (!G || G.phase !== 'ready' || !human(fld())) { el.style.display = 'none'; return; }
  const p = pitcher(), t = fld(), pf = !!padOf(t), p1 = t === 0, pkA = ['pk1', 'pk2', 'pk3'], pkB = [1, 3, 2];
  el.style.display = 'flex';
  el.innerHTML = `<div class="uiLabel">${p1 ? 'P1' : 'P2'} pitching · ${p.name}${pf ? ' · ' + bn(t, 4) + ' / ' + bn(t, 5) + ' to choose' : ''}</div>` +
    arsenal(p).map((k, i) => `<button class="btn ${G.ptype === i ? 'sel' : ''}" data-p="${i}" title="${pitchName(p, k)}" ${i === STAR_IDX && G.starUsed ? 'disabled' : ''}>${pf ? '' : kn(t, 'p' + (i + 1)) + ' · '}${pitchName(p, k, true)}</button>`).join('') +
    `<button class="btn red" data-throw>Throw (${key(t, 0, 'pitch')})</button>` +
    [0, 1, 2].filter(i => G.bases[i]).map(i => `<button class="btn navy" data-pk="${i}">Pickoff ${['1st', '2nd', '3rd'][i]} (${key(t, pkB[i], pkA[i])})</button>`).join('');
}
function batUI() {
  const el = document.getElementById('batUI');
  if (!G || !human(bat()) || !(G.phase === 'ready' || G.phase === 'pitch')) { el.style.display = 'none'; return; }
  const t = bat(), p1 = t === 0, s = stealers();
  el.style.display = 'flex';
  el.innerHTML = `<div class="uiLabel">${p1 ? 'P1' : 'P2'} batting · ${batter().name}</div>` +
    `<button class="btn" data-act="contact" ${G.swing ? 'disabled' : ''}>Contact (${key(t, 1, 'contact')})</button>` +
    `<button class="btn red" data-act="normal" ${G.swing ? 'disabled' : ''}>Swing (${key(t, 0, 'normal')})</button>` +
    `<button class="btn" data-act="power" ${G.swing ? 'disabled' : ''} style="background:#f0c9a0">Power (${key(t, 2, 'power')})</button>` +
    `<button class="btn ${G.bunt ? 'sel' : ''}" data-act="bunt" ${G.swing ? 'disabled' : ''}>${G.bunt ? 'Bunting ✓' : 'Bunt'} (${key(t, 3, 'bunt')})</button>` +
    (s.length ? `<button class="btn navy" data-act="steal" ${G.steal || G.phase !== 'ready' ? 'disabled' : ''}>${G.steal ? 'Runners going!' : s.length > 1 ? 'Double steal' : 'Steal ' + ['2nd', '3rd'][s[0]]} (${key(t, 5, 'steal')})</button>` : '');
}
document.getElementById('pitchUI').addEventListener('pointerdown', e => { const b = e.target.closest('button'); e.preventDefault(); if (!b || b.disabled || !G) return;
  if (b.dataset.throw != null) throwPitch(); else if (b.dataset.pk != null) pickoff(+b.dataset.pk); else { G.ptype = +b.dataset.p; pitchUI(); } });
document.getElementById('batUI').addEventListener('pointerdown', e => { const b = e.target.closest('button'); e.preventDefault(); if (!b || b.disabled || !G) return; ac();
  const a = b.dataset.act; if (SWING[a]) doSwing(a); else ({ bunt: toggleBunt, steal: callSteal })[a](); });

// ---------- input (keyboard keys come from the Controls screen) ----------
addEventListener('keydown', e => {
  if (!G || window.rebinding) return; ac();
  if (e.code === 'Escape') { window.togglePause && window.togglePause(); return; }
  if (paused) return;
  const code = e.code, is = (t, a) => keyIs(t, a, code);
  if (ALL_BOUND().has(code) || ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Slash', 'Quote'].includes(code)) e.preventDefault();
  if (e.repeat) return;
  if (G.phase === 'play' && P) {
    if (human(fld())) { const t = fld(), m = { up: 2, right: 1, down: 4, left: 3 }; for (const a in m) if (is(t, a)) playThrow(t, m[a]); if (is(t, 'switchF')) playSwitch(t); }
    if (human(bat()) && is(bat(), 'tag')) tagUp(bat());
    return;
  }
  if (human(bat())) {
    const t = bat();
    if (is(t, 'normal')) doSwing('normal'); else if (is(t, 'contact')) doSwing('contact'); else if (is(t, 'power')) doSwing('power');
    if (is(t, 'bunt')) toggleBunt();
    if (is(t, 'steal')) callSteal();
  }
  if (human(fld()) && G.phase === 'ready') {
    const t = fld();
    ['p1', 'p2', 'p3', 'p4', 'p5'].forEach((a, i) => { if (is(t, a) && !(i === STAR_IDX && G.starUsed)) { G.ptype = i; pitchUI(); } });
    ['pk1', 'pk2', 'pk3'].forEach((a, i) => { if (is(t, a)) pickoff(i); });
    if (is(t, 'pitch')) throwPitch();
  }
});
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('mousedown', e => { ac(); if (G && !paused && human(bat()) && G.phase !== 'play') { e.preventDefault(); doSwing(e.button === 2 ? 'power' : e.button === 1 ? 'contact' : 'normal'); } });
cv.addEventListener('mousemove', e => { // P1 can also aim the bat with the mouse
  if (!G || paused || bat() !== 0 || G.swing || !(G.phase === 'ready' || G.phase === 'pitch')) return;
  camSetup(); const Z = zoneInfo(); G.batAim.x = clamp((e.clientX - Z.zx) / Z.sx, -2.3, 2.3); G.batAim.y = clamp((e.clientY - Z.zy) / Z.sy, -2.3, 2.3);
});

let hudSig = '';
function updateHUDLite() { const s = [G.score, G.balls, G.strikes, G.outs, G.inning, G.half, G.order, G.bases.map(Boolean), !!G.steal, G.bunt, G.phase, P ? P.holder + ':' + P.caught : '', window.padsConnected ? window.padsConnected() : 0].join(); if (s !== hudSig) { hudSig = s; updateHUD(); batUI(); } }
function loop(ts) { const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; update(dt); if (G) updateHUDLite(); render(ts / 1000); requestAnimationFrame(loop); }
requestAnimationFrame(loop);
