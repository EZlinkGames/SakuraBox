
;// ==================== stage.js ====================
// ===== Stages =====
const W = 1280, H = 720;
const BLAST = { l: -280, r: 1560, t: -420, b: 960 };

function skyGrad(c, stops) {
  const g = c.createLinearGradient(0, -200, 0, 760);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  c.fillStyle = g; c.fillRect(-560, -200, 2400, 1000);
}
function glow(c, x, y, r, col) {
  const g = c.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}
function hills(c, y, amp, col, f) {
  c.fillStyle = col; c.beginPath(); c.moveTo(-560, 800);
  for (let x = -560; x <= 1840; x += 30) c.lineTo(x, y - Math.sin(x * f) * amp - Math.sin(x * f * 2.7 + 1) * amp * 0.35);
  c.lineTo(1840, 800); c.closePath(); c.fill();
}
function houses(c, base, skipA, skipB, cols) {
  let x = -560, i = 0;
  while (x < 1840) {
    const w = 70 + ((i * 37) % 50), h = 120 + ((i * 53) % 90);
    if (x > skipA && x < skipB) { x += w; i++; continue; }
    c.fillStyle = cols[i % cols.length]; c.fillRect(x, base - h, w, h);
    if (i % 3 === 0) for (let s = 0; s < 3; s++) c.fillRect(x + s * w / 7, base - h - (s + 1) * 12, w - s * 2 * w / 7, 12);
    else poly(c, [[x, base - h], [x + w / 2, base - h - 40], [x + w, base - h]], i % 2 ? '#7a4f45' : '#5d6b73');
    c.fillStyle = '#ffd98a';
    for (let wy = base - h + 18; wy < base - 30; wy += 30) for (let wx = x + 10; wx < x + w - 16; wx += 22) c.fillRect(wx, wy, 11, 16);
    x += w; i++;
  }
}
function sintJan(c, x) {
  c.fillStyle = '#c8443a'; c.fillRect(x, 160, 70, 330); c.fillRect(x + 8, 100, 54, 70); c.fillRect(x + 16, 50, 38, 60);
  poly(c, [[x + 14, 52], [x + 35, -40], [x + 56, 52]], '#8f2f28');
  c.fillStyle = '#efe0cf'; for (let k = 0; k < 4; k++) c.fillRect(x + 16 + k * 11, 205, 5, 32);
  ell(c, x + 35, 130, 10, 10, '#efe0cf');
}

// --- Vrijthof christmas market ---
function bgVrijthof(c) {
  skyGrad(c, ['#b9dcf2', '#e7eef5', '#fde3cf']);
  glow(c, 980, 250, 260, 'rgba(255,214,170,.9)'); ell(c, 980, 250, 46, 46, '#ffe2c2');
  hills(c, 400, 50, '#cfdce6', 0.004);
  const stone = '#b7aea4';
  c.fillStyle = stone; c.fillRect(1040, 250, 170, 230); c.fillRect(1050, 180, 50, 80); c.fillRect(1150, 180, 50, 80);
  poly(c, [[1050, 180], [1075, 120], [1100, 180]], '#7c8a8f'); poly(c, [[1150, 180], [1175, 120], [1200, 180]], '#7c8a8f');
  c.fillStyle = stone; c.fillRect(1095, 140, 60, 120); poly(c, [[1095, 140], [1125, 70], [1155, 140]], '#7c8a8f');
  sintJan(c, 880);
  houses(c, 500, 860, 1230, ['#e9d8c4', '#d9b99b', '#c97c5d', '#efe6d6', '#b9857a', '#e3c9a8', '#a9b8b3']);
}
function dynVrijthof(c, t) {
  drawFerris(c, t);
  drawLights(c, t, -200, 420, 180, 30); drawLights(c, t, 1240, 1700, 200, 30);
}

// --- Sint Servaasbrug over the Maas ---
function bgBridge(c) {
  skyGrad(c, ['#a7d3f5', '#dff0fb', '#fff1d6']);
  glow(c, 300, 120, 220, 'rgba(255,240,190,.9)'); ell(c, 300, 120, 40, 40, '#fff4c9');
  hills(c, 380, 40, '#c4dccb', 0.003);
  houses(c, 470, 2000, 2000, ['#efe6d6', '#e3c9a8', '#d9b99b', '#c97c5d', '#a9b8b3']);
  sintJan(c, 1300);
  // river
  const g = c.createLinearGradient(0, 470, 0, 800); g.addColorStop(0, '#7fb6d6'); g.addColorStop(1, '#4f8fb8');
  c.fillStyle = g; c.fillRect(-560, 470, 2400, 400);
  // distant bridge arches
  c.fillStyle = '#c9b49a'; c.fillRect(-560, 420, 2400, 26);
  for (let x = -520; x < 1840; x += 180) { c.beginPath(); c.moveTo(x, 446); c.lineTo(x + 30, 446); c.lineTo(x + 30, 540); c.lineTo(x, 540); c.fill(); }
  c.fillStyle = '#7fb6d6';
  for (let x = -490; x < 1840; x += 180) { c.beginPath(); c.ellipse(x + 75, 470, 75, 28, 0, Math.PI, 0); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 40; i++) c.fillRect(-560 + (i * 137) % 2400, 560 + (i * 53) % 200, 40, 3);
}
function dynBridge(c, t) {
  const bx = ((t * 0.6) % 2600) - 700;
  c.fillStyle = '#2a6fdb'; c.beginPath(); c.moveTo(bx, 520); c.lineTo(bx + 150, 520); c.lineTo(bx + 130, 545); c.lineTo(bx + 15, 545); c.fill();
  c.fillStyle = '#fffaf1'; c.fillRect(bx + 30, 495, 80, 25); c.fillStyle = '#e63946'; c.fillRect(bx + 100, 478, 10, 20);
  for (let k = 0; k < 4; k++) ell(c, bx + 42 + k * 18, 506, 5, 5, '#7fb6d6');
  for (let k = 0; k < 3; k++) {
    const dx = ((t * 0.3 + k * 400) % 2200) - 500, dy = 600 + k * 30 + Math.sin(t * 0.05 + k) * 2;
    ell(c, dx, dy, 12, 6, '#fffaf1'); ell(c, dx + 9, dy - 6, 5, 5, '#fffaf1'); poly(c, [[dx + 13, dy - 7], [dx + 19, dy - 5], [dx + 13, dy - 4]], '#f4a261');
  }
}

// --- MPC Iceberg ---
function bgIceberg(c) {
  skyGrad(c, ['#cdeef0', '#eaf7f7', '#f9efe6']);
  for (let k = 0; k < 6; k++) { // distant bergs
    const x = -500 + k * 420, w = 160 + (k * 70) % 120, h = 80 + (k * 40) % 90;
    poly(c, [[x, 470], [x + w * 0.3, 470 - h], [x + w * 0.55, 470 - h * 0.7], [x + w * 0.75, 470 - h * 1.1], [x + w, 470]], '#f4fbff');
    poly(c, [[x + w * 0.55, 470 - h * 0.7], [x + w * 0.75, 470 - h * 1.1], [x + w, 470]], '#d3ecf5');
  }
  const g = c.createLinearGradient(0, 470, 0, 800); g.addColorStop(0, '#7cc6d6'); g.addColorStop(1, '#3f93b0');
  c.fillStyle = g; c.fillRect(-560, 470, 2400, 400);
  c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 50; i++) c.fillRect(-560 + (i * 151) % 2400, 490 + (i * 37) % 240, 30, 2);
}
function dynIceberg(c, t) {
  c.save(); c.globalAlpha = 0.35;
  ['#7cffcb', '#8ab6ff', '#ffb3e6'].forEach((col, k) => {
    c.beginPath(); c.moveTo(-560, 60 + k * 40);
    for (let x = -560; x <= 1840; x += 40) c.lineTo(x, 60 + k * 40 + Math.sin(x * 0.004 + t * 0.01 + k) * 40);
    c.lineTo(1840, 140 + k * 40); c.lineTo(-560, 140 + k * 40); c.closePath(); c.fillStyle = col; c.fill();
  });
  c.restore();
  for (let k = 0; k < 5; k++) { // penguin spectators bobbing on a floe
    const x = 1150 + k * 26, y = 462 + Math.sin(t * 0.08 + k) * 2;
    ell(c, x, y - 14, 9, 14, '#22305a'); ell(c, x + 2, y - 12, 6, 10, '#fff'); poly(c, [[x + 7, y - 21], [x + 13, y - 19], [x + 7, y - 17]], '#f28c28');
  }
  c.fillStyle = '#f4fbff'; c.beginPath(); c.ellipse(1200, 466, 90, 10, 0, 0, Math.PI * 2); c.fill();
}

// --- Seahorse Reef (underwater, floaty) ---
function bgReef(c) {
  skyGrad(c, ['#9be7e4', '#7fd3dd', '#5bb8cf']);
  hills(c, 520, 30, '#e9d7a8', 0.005);
  const cor = ['#ff7b54', '#ff8fab', '#ffd166', '#7b5cff', '#2ec4b6'];
  for (let k = 0; k < 18; k++) {
    const x = -520 + k * 140 + (k * 31) % 60, h = 60 + (k * 47) % 80, col = cor[k % 5];
    c.strokeStyle = col; c.lineWidth = 10; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, 520); c.lineTo(x, 520 - h); c.moveTo(x, 520 - h * 0.5); c.lineTo(x - 22, 520 - h * 0.8); c.moveTo(x, 520 - h * 0.6); c.lineTo(x + 20, 520 - h); c.stroke();
  }
}
function dynReef(c, t) {
  c.save(); c.globalAlpha = 0.18; c.fillStyle = '#fff';
  for (let k = 0; k < 6; k++) { const x = -300 + k * 380 + Math.sin(t * 0.005 + k) * 60; poly(c, [[x, -200], [x + 90, -200], [x + 260, 700], [x + 140, 700]], '#fff'); }
  c.restore();
  for (let k = 0; k < 14; k++) {
    const x = -500 + k * 170; c.beginPath(); c.moveTo(x, 560);
    for (let s = 1; s <= 8; s++) c.lineTo(x + Math.sin(t * 0.03 + s * 0.6 + k) * s * 3, 560 - s * 40);
    c.strokeStyle = '#3f9a6b'; c.lineWidth = 7; c.stroke();
  }
  for (let k = 0; k < 4; k++) { // fish
    const fx = ((t * (0.8 + k * 0.2) + k * 600) % 2400) - 600, fy = 180 + k * 70 + Math.sin(t * 0.04 + k) * 10;
    ell(c, fx, fy, 16, 8, ['#ffd166', '#ff7b54', '#7b5cff', '#fffaf1'][k]); poly(c, [[fx - 14, fy], [fx - 26, fy - 8], [fx - 26, fy + 8]], ['#ffd166', '#ff7b54', '#7b5cff', '#fffaf1'][k]);
    ell(c, fx + 8, fy - 2, 2, 2, '#111');
  }
}

const STAGES = [
  {
    id: 'vrijthof', name: 'Vrijthof', sub: 'Magisch Maastricht christmas market', weather: 'snow', grav: 1, bg: bgVrijthof, dyn: dynVrijthof,
    main: { x1: 260, x2: 1020, y: 500, bottom: 590 }, plats: [[340, 520, 365], [760, 940, 365], [555, 725, 235]],
    look: { top: '#ffffff', body: ['#d9c6ad', '#a88f76'], line: 'rgba(90,60,40,.25)', plat: '#9c6b4a', platTop: '#ffffff', lights: true }
  },
  {
    id: 'bridge', name: 'Sint Servaasbrug', sub: 'The old bridge over the Maas', weather: 'petals', grav: 1, bg: bgBridge, dyn: dynBridge,
    main: { x1: 220, x2: 1060, y: 510, bottom: 600 }, plats: [[300, 470, 385], [810, 980, 385]],
    look: { top: '#c9b79c', body: ['#c98a68', '#9a5f45'], line: 'rgba(60,30,20,.3)', plat: '#7a5038', platTop: '#d9c6ad', lights: false }
  },
  {
    id: 'iceberg', name: 'MPC Iceberg', sub: 'Club HQ, far, far south', weather: 'snow', grav: 1, bg: bgIceberg, dyn: dynIceberg,
    main: { x1: 320, x2: 960, y: 490, bottom: 600 }, plats: [[545, 735, 335], [150, 250, 430], [1030, 1130, 430]],
    look: { top: '#ffffff', body: ['#e8f7fd', '#8fd0e6'], line: 'rgba(80,150,190,.3)', plat: '#bfe3f2', platTop: '#ffffff', lights: false }
  },
  {
    id: 'reef', name: 'Seahorse Reef', sub: 'Underwater: everyone floats', weather: 'bubbles', grav: 0.78, bg: bgReef, dyn: dynReef,
    main: { x1: 260, x2: 1020, y: 505, bottom: 595 }, plats: [[300, 450, 400], [830, 980, 400], [520, 760, 290]],
    look: { top: '#f2dfae', body: ['#ff9f80', '#c75b4a'], line: 'rgba(120,40,40,.25)', plat: '#ff8fab', platTop: '#ffd166', lights: false }
  }
];
STAGES.forEach(s => {
  s.main.solid = true;
  s.plats = s.plats.map(p => Array.isArray(p) ? { x1: p[0], x2: p[1], y: p[2] } : p);
  s.all = [s.main, ...s.plats]; s.blast = BLAST; s.cx = (s.main.x1 + s.main.x2) / 2;
});
let STAGE = STAGES[0];

const bgCache = {};
function stageBg(s) {
  if (!bgCache[s.id]) {
    const cv = document.createElement('canvas'); cv.width = 2400; cv.height = 1000;
    const c = cv.getContext('2d'); c.translate(560, 200); s.bg(c); bgCache[s.id] = cv;
  }
  return bgCache[s.id];
}

function drawFerris(c, t) {
  const cx = 160, cy = 290, r = 150;
  c.save(); c.globalAlpha = 0.9;
  line(c, cx, cy, cx - 70, 500, '#8fa3b0', 6); line(c, cx, cy, cx + 70, 500, '#8fa3b0', 6);
  c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.strokeStyle = '#d0dde6'; c.lineWidth = 5; c.stroke();
  const a0 = t * 0.003;
  for (let k = 0; k < 12; k++) {
    const a = a0 + k * Math.PI / 6, px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
    line(c, cx, cy, px, py, '#d0dde6', 2);
    c.fillStyle = ['#e63946', '#f4b41a', '#2a9d58', '#2a6fdb'][k % 4]; c.beginPath(); c.roundRect(px - 10, py, 20, 18, 5); c.fill();
  }
  ell(c, cx, cy, 10, 10, '#8fa3b0');
  c.restore();
}

function drawLights(c, t, x1, x2, y, sag) {
  c.beginPath(); c.moveTo(x1, y); c.quadraticCurveTo((x1 + x2) / 2, y + sag * 2, x2, y);
  c.strokeStyle = 'rgba(40,40,60,.5)'; c.lineWidth = 1.5; c.stroke();
  const n = Math.floor((x2 - x1) / 22);
  for (let k = 1; k < n; k++) {
    const u = k / n, px = x1 + (x2 - x1) * u, py = y + sag * 4 * u * (1 - u);
    ell(c, px, py + 4, 3.4, 4.2, ['#ff595e', '#ffca3a', '#8ac926', '#4cc9f0'][k % 4]);
    if ((Math.floor(t / 14) + k) % 4 !== 0) { c.globalAlpha = .35; ell(c, px, py + 4, 8, 8, '#fff3b0'); c.globalAlpha = 1; }
  }
}

function drawMainStage(c, s) {
  const m = s.main, L = s.look, mid = s.cx;
  const g = c.createLinearGradient(0, m.y, 0, m.bottom + 60);
  g.addColorStop(0, L.body[0]); g.addColorStop(1, L.body[1]);
  c.fillStyle = g; c.beginPath();
  c.moveTo(m.x1, m.y); c.lineTo(m.x2, m.y); c.lineTo(m.x2 - 30, m.bottom); c.quadraticCurveTo(mid, m.bottom + 90, m.x1 + 30, m.bottom); c.closePath(); c.fill();
  c.strokeStyle = L.line; c.lineWidth = 2;
  for (let row = 0; row < 3; row++) for (let k = 0; k < 16; k++) {
    const bx = m.x1 + 30 + k * 52 + (row % 2) * 26, by = m.y + 16 + row * 24;
    if (bx < m.x2 - 76) { c.beginPath(); c.roundRect(bx, by, 46, 20, 6); c.stroke(); }
  }
  ell(c, mid, m.y + 52, 38, 30, '#22305a'); ell(c, mid, m.y + 52, 32, 24, '#fffaf0');
  c.fillStyle = '#22305a'; c.font = 'bold 22px "Cooper Black", Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('MPC', mid, m.y + 54);
  c.fillStyle = L.top; c.beginPath(); c.moveTo(m.x1 - 8, m.y + 2);
  for (let x = m.x1 - 8; x <= m.x2 + 8; x += 26) c.quadraticCurveTo(x + 13, m.y + 14 + Math.sin(x) * 4, x + 26, m.y + 4);
  c.lineTo(m.x2 + 8, m.y - 8); c.lineTo(m.x1 - 8, m.y - 8); c.closePath(); c.fill();
}

function drawPlat(c, p, t, L) {
  c.fillStyle = L.plat; c.beginPath(); c.roundRect(p.x1, p.y, p.x2 - p.x1, 12, 5); c.fill();
  c.fillStyle = 'rgba(0,0,0,.18)'; for (let x = p.x1 + 20; x < p.x2 - 10; x += 30) c.fillRect(x, p.y + 2, 2, 9);
  c.fillStyle = L.platTop; c.beginPath(); c.roundRect(p.x1 - 3, p.y - 5, p.x2 - p.x1 + 6, 8, 4); c.fill();
  if (L.lights) drawLights(c, t, p.x1 + 6, p.x2 - 6, p.y + 12, 10);
}

// full scene used for stage previews
function drawStagePreview(canvas, s, t) {
  const c = canvas.getContext('2d'), k = canvas.width / W;
  c.setTransform(k, 0, 0, k, 0, 0);
  c.drawImage(stageBg(s), -560, -200);
  s.dyn(c, t); drawMainStage(c, s); s.plats.forEach(p => drawPlat(c, p, t, s.look));
  c.setTransform(1, 0, 0, 1, 0, 0);
}

const flakes = Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.6, s: 0.3 + Math.random() * 0.9, p: Math.random() * 6 }));
function drawWeather(c, t, kind) {
  if (kind === 'none') return;
  const n = typeof WX_STEPS === 'number' ? Math.min(4, WX_STEPS) : 1; // flakes move by game ticks, not by drawn frames
  for (const f of flakes) {
    const up = kind === 'bubbles';
    f.y += (up ? -f.s * 1.2 : f.s) * n; f.x += Math.sin(t * 0.01 + f.p) * (kind === 'petals' ? 1 : 0.4) * n;
    if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
    if (f.y < -5) { f.y = H + 5; f.x = Math.random() * W; }
    if (kind === 'bubbles') { c.beginPath(); c.arc(f.x, f.y, f.r * 1.8, 0, Math.PI * 2); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.2; c.stroke(); }
    else if (kind === 'petals') ell(c, f.x, f.y, f.r * 1.6, f.r, 'rgba(255,170,200,.85)', t * 0.02 + f.p);
    else { c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(f.x, f.y, f.r, 0, Math.PI * 2); c.fill(); }
  }
}


;// ==================== scenery.js ====================
// ===== Realistic scenery, part 1: helpers, Vrijthof, Sint Servaasbrug =====
function rng(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; }
function lg(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
function rg(c, x, y, r0, r1, stops) { const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
// Blurring every little shape on its own is very slow (a big background has thousands of them).
// Instead the shapes are drawn sharp onto a spare layer (passed to fn), and that whole layer is blurred once.
const BLUR_LAYER = { cv: null, busy: false };
function blurred(c, px, fn) {
  if (BLUR_LAYER.busy) { c.save(); c.filter = `blur(${px}px)`; fn(c); c.restore(); return; }
  const w = c.canvas.width, h = c.canvas.height;
  let L = BLUR_LAYER.cv;
  if (!L) L = BLUR_LAYER.cv = document.createElement('canvas');
  if (L.width !== w || L.height !== h) { L.width = w; L.height = h; }
  const l = L.getContext('2d');
  l.setTransform(1, 0, 0, 1, 0, 0); l.clearRect(0, 0, w, h);
  l.setTransform(c.getTransform());
  for (const k of ['fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'font', 'textAlign', 'textBaseline', 'globalAlpha']) l[k] = c[k];
  l.filter = 'none'; l.globalCompositeOperation = 'source-over';
  BLUR_LAYER.busy = true;
  try { l.save(); fn(l); l.restore(); } finally { BLUR_LAYER.busy = false; }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = `blur(${px}px)`; c.drawImage(L, 0, 0); c.restore();
}
function haze(c, y0, y1, col) { c.fillStyle = lg(c, 0, y0, 0, y1, [[0, 'rgba(0,0,0,0)'], [1, col]]); c.fillRect(-560, y0, 2400, y1 - y0); }

function clouds(c, R, n, y0, y1, lit, shade) {
  blurred(c, 10, c => {
    for (let i = 0; i < n; i++) {
      const x = -560 + R() * 2400, y = y0 + R() * (y1 - y0), w = 120 + R() * 220;
      for (let k = 0; k < 7; k++) {
        const ox = (R() - 0.5) * w, oy = (R() - 0.5) * w * 0.18, r = w * (0.18 + R() * 0.16);
        c.fillStyle = shade; c.beginPath(); c.ellipse(x + ox, y + oy + r * 0.25, r, r * 0.55, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = lit; c.beginPath(); c.ellipse(x + ox, y + oy - r * 0.1, r * 0.9, r * 0.5, 0, 0, Math.PI * 2); c.fill();
      }
    }
  });
}

// wall with subtle brick / marl texture
function texWall(c, x, y, w, h, col, R, brick) {
  c.fillStyle = col; c.fillRect(x, y, w, h);
  c.fillStyle = lg(c, 0, y, 0, y + h, [[0, 'rgba(255,255,255,.12)'], [1, 'rgba(0,0,0,.12)']]); c.fillRect(x, y, w, h);
  const bh = brick ? 5 : 9, bw = brick ? 12 : 22;
  for (let yy = y; yy < y + h; yy += bh) for (let xx = x - ((yy / bh) % 2) * bw / 2; xx < x + w; xx += bw) {
    const v = R(); if (v < 0.5) continue;
    c.fillStyle = v > 0.8 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.07)';
    c.fillRect(Math.max(x, xx), yy, Math.min(bw - 1, x + w - Math.max(x, xx)), bh - 1);
  }
}
function windowPane(c, x, y, w, h, lit, R) {
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + 1.5, y + 1.5, w, h);
  c.fillStyle = '#f4efe6'; c.fillRect(x - 2, y - 2, w + 4, h + 4);
  c.fillStyle = lit ? lg(c, 0, y, 0, y + h, [[0, '#ffe7a8'], [1, '#f2a65a']]) : lg(c, 0, y, 0, y + h, [[0, '#cfe2ee'], [0.5, '#6f8ea3'], [1, '#3d5466']]);
  c.fillRect(x, y, w, h);
  if (!lit) { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(x, y + h * 0.6); c.lineTo(x + w * 0.6, y); c.lineTo(x + w, y); c.lineTo(x, y + h); c.closePath(); c.globalAlpha = 0.4; c.fill(); c.globalAlpha = 1; }
  c.fillStyle = '#f4efe6'; c.fillRect(x + w / 2 - 1, y, 2, h); c.fillRect(x, y + h * 0.4, w, 2);
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x - 3, y + h + 2, w + 6, 2);
}
function roof(c, x, top, w, type, R) {
  const slate = lg(c, 0, top - 50, 0, top, [[0, '#4d5a63'], [1, '#2f3a42']]);
  if (type === 0) { // stepped gable
    c.fillStyle = c._wall; const st = 4;
    for (let s = 0; s < st; s++) c.fillRect(x + s * w / (st * 2), top - (s + 1) * 13, w - s * w / st, 13);
    c.fillStyle = 'rgba(255,255,255,.25)'; for (let s = 0; s < st; s++) c.fillRect(x + s * w / (st * 2), top - (s + 1) * 13, w - s * w / st, 2);
  } else if (type === 1) { // gable with slate
    c.fillStyle = slate; c.beginPath(); c.moveTo(x - 4, top); c.lineTo(x + w / 2, top - w * 0.45); c.lineTo(x + w + 4, top); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; for (let k = 4; k < w * 0.45; k += 5) { c.beginPath(); c.moveTo(x + k / 0.9, top - k); c.lineTo(x + w - k / 0.9, top - k); c.stroke(); }
  } else { // mansard with dormers
    c.fillStyle = slate; c.beginPath(); c.moveTo(x - 3, top); c.lineTo(x + 8, top - 34); c.lineTo(x + w - 8, top - 34); c.lineTo(x + w + 3, top); c.fill();
    for (let dx = x + 14; dx < x + w - 20; dx += 26) { c.fillStyle = '#e8e2d6'; c.fillRect(dx, top - 28, 13, 18); poly(c, [[dx - 2, top - 28], [dx + 6.5, top - 36], [dx + 15, top - 28]], '#3a464e'); c.fillStyle = '#6f8ea3'; c.fillRect(dx + 2, top - 25, 9, 13); }
  }
  c.fillStyle = '#7d6b5d'; c.fillRect(x + w * 0.7, top - (type === 1 ? w * 0.4 : 44), 8, 18); // chimney
}
function facade(c, x, base, w, h, R, opt = {}) {
  const walls = opt.walls || ['#e9dcc6', '#d8b48f', '#b9775a', '#efe8db', '#c99f86', '#e2c8a4', '#a8b7b2', '#d6c1a3'];
  const col = walls[Math.floor(R() * walls.length)]; c._wall = col;
  roof(c, x, base - h, w, Math.floor(R() * 3), R);
  texWall(c, x, base - h, w, h, col, R, col === '#b9775a' || col === '#c99f86');
  c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(x, base - h, w, 3);
  c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x, base - h + 3, w, 2);
  const cols = Math.max(2, Math.floor(w / 26)), ww = 13, gap = (w - cols * ww) / (cols + 1);
  for (let wy = base - h + 16; wy < base - 52; wy += 34) for (let k = 0; k < cols; k++) windowPane(c, x + gap + k * (ww + gap), wy, ww, 20, R() < (opt.lit || 0.22), R);
  // shop front
  c.fillStyle = '#3b2f2a'; c.fillRect(x + 4, base - 40, w - 8, 40);
  c.fillStyle = lg(c, 0, base - 36, 0, base, [[0, '#ffe2a0'], [1, '#e48d4c']]); c.fillRect(x + 8, base - 34, w - 16, 30);
  const aw = ['#2a6b4f', '#8c2f39', '#2f4b7c', '#b5651d'][Math.floor(R() * 4)];
  for (let k = 0; k < w - 4; k += 10) { c.fillStyle = (k / 10) % 2 ? aw : '#f4efe6'; poly(c, [[x + 2 + k, base - 44], [x + 12 + k, base - 44], [x + 14 + k, base - 34], [x + 4 + k, base - 34]], c.fillStyle); }
  c.fillStyle = lg(c, x, 0, x + 10, 0, [[0, 'rgba(0,0,0,.25)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(x, base - h, 10, h);
}
function gothicWindow(c, x, y, w, h, col) {
  c.fillStyle = col; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.quadraticCurveTo(x + w / 2, y - w * 0.4, x + w, y + w / 2); c.lineTo(x + w, y + h); c.fill();
}
function sintJanReal(c, x, R) { // Sint-Janskerk, red Gothic tower
  const red = lg(c, x, 0, x + 80, 0, [[0, '#d65a4a'], [0.55, '#c2453a'], [1, '#8f2f28']]);
  c.fillStyle = red; c.fillRect(x, 150, 80, 350); c.fillRect(x + 8, 80, 64, 80); c.fillRect(x + 16, 30, 48, 60);
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x + 56, 150, 24, 350); c.fillRect(x + 54, 80, 18, 80); c.fillRect(x + 50, 30, 14, 60);
  for (const [yy, ww] of [[150, 80], [80, 64], [30, 48]]) { c.fillStyle = '#e9ddc9'; c.fillRect(x + (80 - ww) / 2 - 3, yy - 4, ww + 6, 5); }
  for (let k = 0; k < 2; k++) gothicWindow(c, x + 14 + k * 30, 190, 18, 70, '#3a2522');
  for (let k = 0; k < 2; k++) gothicWindow(c, x + 18 + k * 26, 95, 14, 46, '#3a2522');
  ell(c, x + 40, 300, 15, 15, '#f2ead8'); line(c, x + 40, 300, x + 40, 290, '#2a1a18', 2); line(c, x + 40, 300, x + 47, 303, '#2a1a18', 2);
  c.fillStyle = lg(c, x + 16, 0, x + 64, 0, [[0, '#7a3b35'], [0.5, '#9b4a42'], [1, '#5e2a25']]);
  c.beginPath(); c.moveTo(x + 14, 32); c.lineTo(x + 40, -70); c.lineTo(x + 66, 32); c.fill();
  [x + 14, x + 66].forEach(px => poly(c, [[px - 5, 32], [px, 6], [px + 5, 32]], '#5e2a25'));
  line(c, x + 40, -70, x + 40, -88, '#c9a24a', 2);
}
function servaasReal(c, x) { // Sint Servaas westwork
  const st = lg(c, x, 0, x + 220, 0, [[0, '#cfc4b4'], [0.6, '#b9ad9b'], [1, '#948a7b']]);
  c.fillStyle = st; c.fillRect(x, 230, 220, 270); c.fillRect(x + 10, 150, 60, 90); c.fillRect(x + 150, 150, 60, 90); c.fillRect(x + 70, 110, 80, 130);
  c.fillStyle = 'rgba(0,0,0,.12)'; for (let yy = 240; yy < 500; yy += 10) c.fillRect(x, yy, 220, 1);
  [[x + 10, 150, 60], [x + 150, 150, 60], [x + 70, 110, 80]].forEach(([tx, ty, tw]) => {
    c.fillStyle = lg(c, tx, 0, tx + tw, 0, [[0, '#6f7f86'], [1, '#46545b']]);
    c.beginPath(); c.moveTo(tx - 2, ty); c.lineTo(tx + tw / 2, ty - tw * 1.1); c.lineTo(tx + tw + 2, ty); c.fill();
  });
  for (let k = 0; k < 5; k++) { c.fillStyle = '#4a4640'; c.beginPath(); c.arc(x + 26 + k * 42, 300, 11, Math.PI, 0); c.fillRect(x + 15 + k * 42, 300, 22, 34); c.fill(); }
  c.fillStyle = '#3f3a34'; c.beginPath(); c.arc(x + 110, 440, 30, Math.PI, 0); c.fillRect(x + 80, 440, 60, 60); c.fill();
}

function bgVrijthofReal(c) {
  const R = rng(42);
  c.fillStyle = lg(c, 0, -200, 0, 520, [[0, '#86afd0'], [0.45, '#c8dbe6'], [0.8, '#f4dcc4'], [1, '#f6c9a2']]); c.fillRect(-560, -200, 2400, 1000);
  c.fillStyle = rg(c, 1000, 330, 10, 520, [[0, 'rgba(255,226,180,.95)'], [0.3, 'rgba(255,210,160,.45)'], [1, 'rgba(255,200,150,0)']]); c.fillRect(-560, -200, 2400, 1000);
  clouds(c, R, 9, -150, 180, 'rgba(255,250,245,.75)', 'rgba(214,190,190,.45)');
  blurred(c, 2.5, c => { servaasReal(c, 1040); sintJanReal(c, 860, R); });
  haze(c, 200, 500, 'rgba(246,214,186,.55)');
  // facades around the square
  let x = -560; const R2 = rng(7);
  blurred(c, 0.8, c => {
    while (x < 1840) { const w = 64 + Math.floor(R2() * 50), h = 130 + Math.floor(R2() * 90); if (x + w > 850 && x < 1270) { x = 1270; continue; } facade(c, x, 500, w, h, R2, { lit: 0.3 }); x += w; }
  });
  // christmas market chalets
  for (let k = 0; k < 11; k++) {
    const cx0 = -520 + k * 230 + R2() * 40, w = 120, y = 500;
    c.fillStyle = lg(c, 0, y - 60, 0, y, [[0, '#8a5a3c'], [1, '#5d3b27']]); c.fillRect(cx0, y - 56, w, 56);
    c.fillStyle = 'rgba(0,0,0,.15)'; for (let p = cx0; p < cx0 + w; p += 8) c.fillRect(p, y - 56, 1, 56);
    c.fillStyle = lg(c, 0, y - 46, 0, y - 18, [[0, '#ffe8a8'], [1, '#f0a050']]); c.fillRect(cx0 + 10, y - 46, w - 20, 26);
    c.fillStyle = rg(c, cx0 + w / 2, y - 30, 4, 90, [[0, 'rgba(255,200,120,.35)'], [1, 'rgba(255,200,120,0)']]); c.fillRect(cx0 - 40, y - 120, w + 80, 120);
    c.fillStyle = '#4b2f20'; c.beginPath(); c.moveTo(cx0 - 10, y - 54); c.lineTo(cx0 + w / 2, y - 92); c.lineTo(cx0 + w + 10, y - 54); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(cx0 - 12, y - 56); c.lineTo(cx0 + w / 2, y - 95); c.lineTo(cx0 + w + 12, y - 56); c.lineTo(cx0 + w + 8, y - 50); c.quadraticCurveTo(cx0 + w / 2, y - 80, cx0 - 8, y - 50); c.fill();
  }
  // snowy square below the stage
  c.fillStyle = lg(c, 0, 500, 0, 800, [[0, '#eef3f6'], [1, '#c9d6de']]); c.fillRect(-560, 500, 2400, 300);
  c.strokeStyle = 'rgba(120,140,160,.15)'; c.lineWidth = 1;
  for (let k = -20; k < 40; k++) { c.beginPath(); c.moveTo(640 + k * 30, 500); c.lineTo(640 + k * 120, 800); c.stroke(); }
  // christmas tree
  const tx = 1560;
  for (let k = 0; k < 6; k++) { const yy = 230 + k * 45, ww = 30 + k * 22; c.fillStyle = lg(c, tx - ww, 0, tx + ww, 0, [[0, '#1f5a3a'], [0.5, '#2f7a4d'], [1, '#16422a']]); c.beginPath(); c.moveTo(tx, yy - 40); c.lineTo(tx + ww, yy + 30); c.lineTo(tx - ww, yy + 30); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(tx - ww * 0.7, yy + 26, ww * 1.4, 3); }
  c.fillStyle = '#5d3b27'; c.fillRect(tx - 10, 480, 20, 20);
}
function dynVrijthofReal(c, t) {
  // ferris wheel with trusses
  const cx0 = 140, cy0 = 270, r = 170, a0 = t * 0.0025;
  c.save();
  c.strokeStyle = '#9aa7b2'; c.lineWidth = 7; c.beginPath(); c.moveTo(cx0 - 90, 500); c.lineTo(cx0, cy0); c.lineTo(cx0 + 90, 500); c.stroke();
  c.strokeStyle = '#c7d0d8'; c.lineWidth = 4; c.beginPath(); c.arc(cx0, cy0, r, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(cx0, cy0, r - 12, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 1.5;
  for (let k = 0; k < 16; k++) {
    const a = a0 + k * Math.PI / 8, px = cx0 + Math.cos(a) * r, py = cy0 + Math.sin(a) * r;
    c.strokeStyle = 'rgba(199,208,216,.8)'; c.beginPath(); c.moveTo(cx0, cy0); c.lineTo(px, py); c.stroke();
    const on = (Math.floor(t / 10) + k) % 3;
    ell(c, cx0 + Math.cos(a) * (r - 6), cy0 + Math.sin(a) * (r - 6), 3, 3, on ? '#fff2b8' : '#ffc46b');
    if (k % 2 === 0) {
      c.fillStyle = ['#b23a48', '#2f6690', '#3a7d44', '#d9a441'][k / 2 % 4]; c.beginPath(); c.roundRect(px - 11, py + 4, 22, 20, 6); c.fill();
      c.fillStyle = 'rgba(255,240,200,.7)'; c.fillRect(px - 7, py + 8, 14, 7); line(c, px, py, px, py + 4, '#9aa7b2', 2);
    }
  }
  ell(c, cx0, cy0, 12, 12, '#9aa7b2');
  c.restore();
  // twinkling tree lights
  for (let k = 0; k < 40; k++) { const R = rng(k + 3), yy = 200 + R() * 290, sp = (yy - 190) * 0.48, xx = 1560 + (R() - 0.5) * 2 * sp; const on = (Math.floor(t / 12) + k) % 3; c.globalAlpha = on ? 1 : 0.4; ell(c, xx, yy, 2.6, 2.6, ['#ffd166', '#ff6b6b', '#8be9fd', '#ffffff'][k % 4]); }
  c.globalAlpha = 1;
  drawLights(c, t, -300, 520, 170, 26); drawLights(c, t, 1240, 1760, 180, 26);
}

function bgBridgeReal(c) {
  const R = rng(99);
  c.fillStyle = lg(c, 0, -200, 0, 470, [[0, '#6fa4d4'], [0.5, '#a9cbe6'], [1, '#e6eef2']]); c.fillRect(-560, -200, 2400, 1000);
  c.fillStyle = rg(c, 260, 60, 10, 420, [[0, 'rgba(255,248,220,.95)'], [0.25, 'rgba(255,245,210,.4)'], [1, 'rgba(255,245,210,0)']]); c.fillRect(-560, -200, 2400, 1000);
  clouds(c, R, 12, -170, 220, 'rgba(255,255,255,.85)', 'rgba(170,190,210,.45)');
  // far bank: hills + skyline (blurred, hazy)
  blurred(c, 3, c => {
    c.fillStyle = '#9fb7a8'; c.beginPath(); c.moveTo(-560, 470); for (let x = -560; x <= 1840; x += 30) c.lineTo(x, 330 - Math.sin(x * 0.003) * 30 - R() * 6); c.lineTo(1840, 470); c.fill();
    sintJanReal(c, 1180, R); servaasReal(c, 1320);
  });
  haze(c, 200, 470, 'rgba(225,236,240,.6)');
  let x = -560; const R2 = rng(11);
  blurred(c, 1, c => { while (x < 1840) { const w = 56 + Math.floor(R2() * 44), h = 90 + Math.floor(R2() * 70); if (x + w > 1170 && x < 1560) { x = 1560; continue; } facade(c, x, 470, w, h, R2, { lit: 0.1 }); x += w; } });
  // quay wall
  c.fillStyle = lg(c, 0, 455, 0, 475, [[0, '#a89880'], [1, '#7d6d58']]); c.fillRect(-560, 455, 2400, 20);
  // trees along the quay (all crowns blurred together in one go)
  const crowns = [];
  for (let k = 0; k < 14; k++) { const tx = -540 + k * 180 + R2() * 40; line(c, tx, 456, tx, 400, '#5a4a3c', 5); crowns.push(tx); }
  blurred(c, 1.5, c => crowns.forEach(tx => { ell(c, tx, 385, 34, 30, 'rgba(110,140,90,.9)'); ell(c, tx - 14, 395, 22, 18, 'rgba(90,120,75,.9)'); }));
  // river with reflections
  const top = 475;
  const snap = document.createElement('canvas'); snap.width = 2400; snap.height = 300;
  snap.getContext('2d').drawImage(c.canvas, 0, top + 200 - 300, 2400, 300, 0, 0, 2400, 300);
  c.fillStyle = lg(c, 0, top, 0, 800, [[0, '#7fa9bf'], [1, '#3f6c86']]); c.fillRect(-560, top, 2400, 330);
  c.save(); c.globalAlpha = 0.38;
  for (let y = 0; y < 300; y += 3) { const off = Math.sin(y * 0.25) * (2 + y * 0.03); c.drawImage(snap, 0, 299 - y, 2400, 3, -560 + off, top + y, 2400, 3); }
  c.restore();
  c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 160; i++) { const yy = top + 6 + R() * 320, w = 10 + R() * 40 * (1 + (yy - top) / 200); c.fillRect(-560 + R() * 2400, yy, w, 1.5); }
  // glints from the sun
  c.fillStyle = 'rgba(255,250,220,.6)'; for (let i = 0; i < 60; i++) c.fillRect(160 + (R() - 0.5) * 260, top + 10 + R() * 200, 6 + R() * 18, 2);
  // the old bridge in mid-distance, arches + reflections
  c.save(); c.translate(0, 0);
  const deckY = 420;
  c.fillStyle = lg(c, 0, deckY, 0, 480, [[0, '#b8a184'], [1, '#8f7a60']]); c.fillRect(-560, deckY, 2400, 22);
  c.fillStyle = '#cdb898'; c.fillRect(-560, deckY - 10, 2400, 10);
  for (let px = -560; px < 1840; px += 14) { c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(px, deckY - 10, 2, 10); }
  for (let ax = -520; ax < 1840; ax += 190) {
    c.fillStyle = lg(c, ax, 0, ax + 40, 0, [[0, '#a8916f'], [1, '#7f6b52']]); c.fillRect(ax, deckY + 22, 40, 80);
    poly(c, [[ax - 6, deckY + 102], [ax + 20, deckY + 86], [ax + 46, deckY + 102]], '#7f6b52');
  }
  c.restore();
}
function dynBridgeReal(c, t) {
  const bx = ((t * 0.5) % 2800) - 800, by = 540;
  c.save();
  c.fillStyle = 'rgba(30,50,70,.25)'; c.beginPath(); c.ellipse(bx + 100, by + 26, 120, 8, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = lg(c, 0, by, 0, by + 26, [[0, '#f4f1ea'], [1, '#c9c3b6']]); c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + 210, by); c.lineTo(bx + 190, by + 24); c.lineTo(bx + 18, by + 24); c.fill();
  c.fillStyle = '#1f4e79'; c.fillRect(bx + 4, by + 14, 196, 5);
  c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(bx + 30, by - 26, 140, 26, 4); c.fill();
  for (let k = 0; k < 8; k++) { c.fillStyle = lg(c, 0, by - 20, 0, by - 8, [[0, '#cfe2ee'], [1, '#4d6b80']]); c.fillRect(bx + 38 + k * 16, by - 20, 11, 11); }
  c.fillStyle = '#c0392b'; c.fillRect(bx + 150, by - 46, 12, 22);
  c.fillStyle = 'rgba(255,255,255,.5)'; for (let k = 0; k < 6; k++) c.fillRect(bx - 10 - k * 14 - (t % 14), by + 22 + (k % 2) * 3, 10, 2);
  c.restore();
  for (let k = 0; k < 3; k++) {
    const dx = ((t * 0.25 + k * 500) % 2400) - 500, dy = 640 + k * 30 + Math.sin(t * 0.05 + k) * 1.5;
    ell(c, dx, dy, 12, 5.5, '#6b4f36'); ell(c, dx + 10, dy - 6, 4.5, 4.5, '#2f6b3f'); poly(c, [[dx + 13, dy - 7], [dx + 19, dy - 5], [dx + 13, dy - 4]], '#e0a040');
    c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(dx - 18, dy + 5, 30, 1.5);
  }
}


;// ==================== scenery2.js ====================
// ===== Realistic scenery, part 2: Iceberg, Reef, stage bodies =====
function iceberg(c, x, base, w, h, R, sink) {
  const pts = [[x, base]]; const n = 6;
  for (let i = 1; i < n; i++) pts.push([x + w * i / n + (R() - 0.5) * w * 0.08, base - h * (0.45 + R() * 0.55) * Math.sin(Math.PI * i / n) ** 0.6]);
  pts.push([x + w, base]);
  c.fillStyle = lg(c, x, base - h, x + w, base, [[0, '#ffffff'], [0.55, '#e6f4fa'], [1, '#a9d6e8']]);
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill();
  for (let i = 1; i < pts.length - 1; i++) { // shadowed facets
    if (R() < 0.5) continue;
    c.fillStyle = `rgba(120,180,210,${0.15 + R() * 0.25})`;
    c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[i + 1][0], pts[i + 1][1]); c.lineTo(pts[i][0] + w * 0.05, base); c.fill();
  }
  if (sink) { // underwater mass
    c.fillStyle = lg(c, 0, base, 0, base + h * 0.9, [[0, 'rgba(120,210,220,.55)'], [1, 'rgba(60,150,180,0)']]);
    c.beginPath(); c.moveTo(x - w * 0.1, base); c.quadraticCurveTo(x + w / 2, base + h * 1.2, x + w * 1.1, base); c.fill();
  }
}
function bgIcebergReal(c) {
  const R = rng(5);
  c.fillStyle = lg(c, 0, -200, 0, 470, [[0, '#7fb2d9'], [0.55, '#c6e2ef'], [1, '#f1f4f2']]); c.fillRect(-560, -200, 2400, 1000);
  c.fillStyle = rg(c, 1250, 380, 10, 600, [[0, 'rgba(255,240,215,.9)'], [0.3, 'rgba(255,235,210,.35)'], [1, 'rgba(255,235,210,0)']]); c.fillRect(-560, -200, 2400, 1000);
  clouds(c, R, 10, -160, 140, 'rgba(255,255,255,.8)', 'rgba(170,195,220,.4)');
  // Antarctic mountains
  blurred(c, 2.5, c => {
    c.fillStyle = '#b8cfdf'; c.beginPath(); c.moveTo(-560, 470);
    const peaks = []; for (let x = -560; x <= 1840; x += 70) { const y = 300 + R() * 110 - Math.sin(x * 0.002) * 60; peaks.push([x, y]); c.lineTo(x, y); }
    c.lineTo(1840, 470); c.fill();
    peaks.forEach(([px, py], i) => { if (i % 2) { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 34, py + 40); c.lineTo(px + 10, py + 32); c.lineTo(px - 20, py + 44); c.closePath(); c.fill(); } else { c.fillStyle = 'rgba(110,140,170,.35)'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 70, 470); c.lineTo(px + 20, 470); c.fill(); } });
  });
  haze(c, 250, 470, 'rgba(235,244,248,.7)');
  // ocean
  const top = 470;
  c.fillStyle = lg(c, 0, top, 0, 800, [[0, '#8fc3d4'], [0.3, '#5d9fb8'], [1, '#2f6f8f']]); c.fillRect(-560, top, 2400, 330);
  for (let i = 0; i < 260; i++) { const yy = top + 3 + R() * 330, k = (yy - top) / 330; c.fillStyle = `rgba(255,255,255,${0.15 + (1 - k) * 0.3})`; c.fillRect(-560 + R() * 2400, yy, 8 + k * 50 * R(), 1 + k * 1.5); }
  c.fillStyle = 'rgba(255,248,225,.55)'; for (let i = 0; i < 90; i++) c.fillRect(1250 + (R() - 0.5) * 360, top + 4 + R() * 220, 6 + R() * 22, 2);
  [[-460, 220, 120], [-120, 160, 70], [1380, 260, 140], [1700, 150, 80]].forEach(([x, w, h]) => iceberg(c, x, top + 2, w, h, R, true));
}
function dynIcebergReal(c, t) {
  c.save(); c.globalCompositeOperation = 'screen';
  [['rgba(120,255,200,.22)', 0], ['rgba(140,180,255,.18)', 1.4], ['rgba(255,170,230,.12)', 2.6]].forEach(([col, ph], k) => {
    c.beginPath(); c.moveTo(-560, -40 + k * 30);
    for (let x = -560; x <= 1840; x += 40) c.lineTo(x, -40 + k * 30 + Math.sin(x * 0.0035 + t * 0.008 + ph) * 50);
    for (let x = 1840; x >= -560; x -= 40) c.lineTo(x, 60 + k * 30 + Math.sin(x * 0.0035 + t * 0.008 + ph + 0.6) * 60);
    c.closePath(); c.fillStyle = col; c.fill();
  });
  c.restore();
  // emperor penguins on a floe
  const fx = 1180, fy = 476 + Math.sin(t * 0.02) * 1.5;
  iceberg(c, fx - 110, fy, 230, 20, rng(3), false);
  for (let k = 0; k < 6; k++) {
    const x = fx - 70 + k * 26, y = fy - 4 + Math.sin(t * 0.07 + k) * 1.2;
    ell(c, x, y - 17, 9, 17, '#1e2530'); ell(c, x + 2.5, y - 14, 6, 12.5, '#fbf7ee'); ell(c, x + 3, y - 27, 3, 2, '#f2b632');
    poly(c, [[x + 6, y - 30], [x + 13, y - 28], [x + 6, y - 26]], '#3a3a3a');
  }
}

function bgReefReal(c) {
  const R = rng(77);
  c.fillStyle = lg(c, 0, -200, 0, 800, [[0, '#bff0ef'], [0.25, '#6fcfd8'], [0.7, '#2f8fb5'], [1, '#1e6a95']]); c.fillRect(-560, -200, 2400, 1000);
  // surface ripples
  c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 120; i++) { const y = -190 + R() * 60; c.beginPath(); c.ellipse(-560 + R() * 2400, y, 20 + R() * 40, 3, 0, 0, Math.PI * 2); c.fill(); }
  // distant rocks
  blurred(c, 5, c => {
    c.fillStyle = 'rgba(40,110,140,.7)'; c.beginPath(); c.moveTo(-560, 560);
    for (let x = -560; x <= 1840; x += 50) c.lineTo(x, 380 - R() * 90 - Math.sin(x * 0.004) * 50); c.lineTo(1840, 560); c.fill();
  });
  blurred(c, 2.5, c => {
    c.fillStyle = 'rgba(70,130,150,.85)'; c.beginPath(); c.moveTo(-560, 560);
    for (let x = -560; x <= 1840; x += 40) c.lineTo(x, 450 - R() * 50); c.lineTo(1840, 560); c.fill();
  });
  // sand floor
  c.fillStyle = lg(c, 0, 470, 0, 800, [[0, '#e6d3a3'], [1, '#b89e6e']]); c.beginPath(); c.moveTo(-560, 500);
  for (let x = -560; x <= 1840; x += 40) c.lineTo(x, 490 - Math.sin(x * 0.006) * 14); c.lineTo(1840, 800); c.lineTo(-560, 800); c.fill();
  c.strokeStyle = 'rgba(140,110,70,.25)'; c.lineWidth = 1.5;
  for (let k = 0; k < 60; k++) { const y = 520 + R() * 260, x = -560 + R() * 2400; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 30, y - 5, x + 60, y); c.stroke(); }
  // corals
  for (let k = 0; k < 22; k++) {
    const x = -540 + k * 112 + R() * 40, y = 500 + R() * 10, type = Math.floor(R() * 4);
    if (type === 0) { // brain coral
      c.fillStyle = rg(c, x - 8, y - 30, 4, 46, [[0, '#f3b37a'], [1, '#b9683f']]); c.beginPath(); c.ellipse(x, y - 20, 40, 28, 0, Math.PI, 0); c.fill();
      c.strokeStyle = 'rgba(120,60,30,.45)'; c.lineWidth = 1.5; for (let m = 0; m < 6; m++) { c.beginPath(); c.arc(x, y - 4, 10 + m * 5, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    } else if (type === 1) { // sea fan
      c.strokeStyle = ['#d94f70', '#9b5de5', '#f15bb5'][k % 3]; c.lineCap = 'round';
      const br = (bx, by, a, len, d) => { if (d > 5) return; const ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len; c.lineWidth = 5 - d * 0.8; c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey); c.stroke(); br(ex, ey, a - 0.35 - R() * 0.2, len * 0.78, d + 1); br(ex, ey, a + 0.35 + R() * 0.2, len * 0.78, d + 1); };
      br(x, y, -Math.PI / 2, 34, 0);
    } else if (type === 2) { // tube sponges
      for (let m = 0; m < 4; m++) { const tx = x + m * 13 - 20, th = 30 + R() * 50; c.fillStyle = lg(c, tx - 6, 0, tx + 6, 0, [[0, '#ffb347'], [1, '#e07b24']]); c.beginPath(); c.roundRect(tx - 6, y - th, 12, th, 5); c.fill(); ell(c, tx, y - th + 2, 5, 2.4, '#8a3d10'); }
    } else { // anemone
      for (let m = 0; m < 16; m++) { const a = -Math.PI + m * Math.PI / 15; line(c, x, y - 10, x + Math.cos(a) * 26, y - 10 + Math.sin(a) * 30, '#ff8fab', 3.5); ell(c, x + Math.cos(a) * 26, y - 10 + Math.sin(a) * 30, 2.5, 2.5, '#ffd6e0'); }
      ell(c, x, y - 6, 14, 8, '#c94b6d');
    }
  }
  haze(c, 300, 560, 'rgba(60,150,190,.25)');
}
function dynReefReal(c, t) {
  c.save(); c.globalCompositeOperation = 'screen';
  for (let k = 0; k < 7; k++) {
    const x = -300 + k * 330 + Math.sin(t * 0.004 + k) * 70, a = 0.08 + 0.05 * Math.sin(t * 0.01 + k * 2);
    c.fillStyle = lg(c, 0, -200, 0, 600, [[0, `rgba(255,255,240,${a * 2})`], [1, 'rgba(255,255,240,0)']]);
    c.beginPath(); c.moveTo(x, -200); c.lineTo(x + 90, -200); c.lineTo(x + 280, 620); c.lineTo(x + 120, 620); c.fill();
  }
  // caustic shimmer on the sand
  c.strokeStyle = 'rgba(255,255,230,.18)'; c.lineWidth = 2;
  for (let k = 0; k < 40; k++) { const R = rng(k + 9), x = -560 + R() * 2400, y = 500 + R() * 280, r = 12 + R() * 22; c.beginPath(); c.ellipse(x + Math.sin(t * 0.03 + k) * 6, y, r, r * 0.35, 0, 0, Math.PI * 2); c.stroke(); }
  c.restore();
  for (let k = 0; k < 16; k++) { // kelp
    const x = -520 + k * 160; c.beginPath(); c.moveTo(x, 520);
    for (let s = 1; s <= 10; s++) c.lineTo(x + Math.sin(t * 0.02 + s * 0.5 + k) * s * 2.6, 520 - s * 34);
    c.strokeStyle = 'rgba(46,110,70,.85)'; c.lineWidth = 6; c.stroke();
    for (let s = 2; s <= 10; s += 2) ell(c, x + Math.sin(t * 0.02 + s * 0.5 + k) * s * 2.6 + 6, 520 - s * 34, 8, 3.5, 'rgba(70,140,80,.85)', -0.5);
  }
  for (let k = 0; k < 9; k++) { // school of fish
    const sp = 0.7 + (k % 3) * 0.15, fx = ((t * sp + k * 40) % 2600) - 700, fy = 160 + (k % 3) * 24 + Math.floor(k / 3) * 14 + Math.sin(t * 0.05 + k) * 6;
    c.fillStyle = lg(c, 0, fy - 6, 0, fy + 6, [[0, '#d7e7ef'], [1, '#7f9fb0']]); c.beginPath(); c.ellipse(fx, fy, 14, 5.5, 0, 0, Math.PI * 2); c.fill();
    poly(c, [[fx - 12, fy], [fx - 22, fy - 6], [fx - 22, fy + 6]], '#8fb0c2'); c.fillStyle = '#f4d35e'; c.fillRect(fx - 4, fy - 1, 12, 2); ell(c, fx + 8, fy - 1.5, 1.6, 1.6, '#111');
  }
}

// ----- stage bodies (pre-rendered) -----
const BODY = {
  vrijthof: { blocks: ['#e6d6b4', '#d9c49c', '#cdb68c'], mortar: '#b19d7c', top: 'snow' },
  bridge: { blocks: ['#b48a6e', '#a2795f', '#c09a7c'], mortar: '#7c5d48', top: 'cobble' },
  iceberg: { ice: true, top: 'snow' },
  reef: { blocks: ['#c98c74', '#b97a66', '#d79e85'], mortar: '#8f5446', top: 'sand' }
};
const bodyCache = {};
function bodyPath(c, m, mid) { c.beginPath(); c.moveTo(m.x1, m.y); c.lineTo(m.x2, m.y); c.lineTo(m.x2 - 30, m.bottom); c.quadraticCurveTo(mid, m.bottom + 90, m.x1 + 30, m.bottom); c.closePath(); }
function renderBody(s) {
  const m = s.main, B = BODY[s.id], R = rng(m.x1 + m.y), pad = 30;
  const cv = document.createElement('canvas'); cv.width = m.x2 - m.x1 + pad * 2; cv.height = m.bottom - m.y + 150;
  const c = cv.getContext('2d'); c.translate(pad - m.x1, 40 - m.y);
  c.save(); bodyPath(c, m, s.cx); c.clip();
  if (B.ice) {
    c.fillStyle = lg(c, 0, m.y, 0, m.bottom + 80, [[0, '#f4fbff'], [0.4, '#bfe6f3'], [1, '#4fa3c4']]); c.fillRect(m.x1, m.y, m.x2 - m.x1, 300);
    for (let k = 0; k < 40; k++) { const x = m.x1 + R() * (m.x2 - m.x1), y = m.y + R() * 120; c.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '90,160,200'},${0.15 + R() * 0.25})`; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40 + R() * 60, y + 10 + R() * 40); c.lineTo(x + R() * 30, y + 50 + R() * 40); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.2; for (let k = 0; k < 14; k++) { const x = m.x1 + R() * (m.x2 - m.x1); c.beginPath(); c.moveTo(x, m.y + 10); c.lineTo(x + (R() - 0.5) * 30, m.y + 50 + R() * 50); c.stroke(); }
  } else {
    for (let y = m.y, row = 0; y < m.bottom + 90; y += 22, row++) for (let x = m.x1 - (row % 2) * 24; x < m.x2; x += 48) {
      const w = 46 + (R() - 0.5) * 6;
      c.fillStyle = B.mortar; c.fillRect(x, y, 48, 22);
      c.fillStyle = lg(c, x, y, x + w, y + 20, [[0, B.blocks[Math.floor(R() * 3)]], [1, B.blocks[Math.floor(R() * 3)]]]);
      c.beginPath(); c.roundRect(x + 1, y + 1, w - 2, 20, 3); c.fill();
      c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x + 2, y + 2, w - 4, 2);
      for (let p = 0; p < 5; p++) { c.fillStyle = `rgba(0,0,0,${0.05 + R() * 0.08})`; c.beginPath(); c.arc(x + R() * w, y + R() * 20, 1 + R() * 2, 0, Math.PI * 2); c.fill(); }
    }
    if (s.id === 'reef') for (let k = 0; k < 30; k++) { const x = m.x1 + R() * (m.x2 - m.x1), y = m.y + 20 + R() * 80; ell(c, x, y, 4 + R() * 6, 3 + R() * 4, ['#f15bb5', '#fee440', '#9b5de5', '#00bbf9'][k % 4]); }
    if (s.id === 'bridge') { c.fillStyle = 'rgba(40,70,40,.25)'; for (let k = 0; k < 18; k++) { c.beginPath(); c.ellipse(m.x1 + R() * (m.x2 - m.x1), m.bottom + R() * 40, 20 + R() * 30, 5 + R() * 6, 0, 0, Math.PI * 2); c.fill(); } }
  }
  c.fillStyle = lg(c, 0, m.y, 0, m.bottom + 90, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]); c.fillRect(m.x1, m.y, m.x2 - m.x1, 300);
  c.fillStyle = lg(c, m.x1, 0, m.x2, 0, [[0, 'rgba(0,0,0,.18)'], [0.15, 'rgba(0,0,0,0)'], [0.85, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.25)']]); c.fillRect(m.x1, m.y, m.x2 - m.x1, 300);
  c.restore();
  // carved MPC plaque
  const mid = s.cx, py = m.y + 52;
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(mid + 2, py + 3, 40, 30, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = lg(c, 0, py - 30, 0, py + 30, [[0, '#2f3f72'], [1, '#18234a']]); c.beginPath(); c.ellipse(mid, py, 40, 30, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#d9a93a'; c.lineWidth = 3; c.stroke();
  c.fillStyle = lg(c, 0, py - 12, 0, py + 12, [[0, '#ffe08a'], [1, '#c8902a']]); c.font = 'bold 22px "Cooper Black", Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MPC', mid, py + 2);
  // top surface
  if (B.top === 'snow') {
    c.fillStyle = lg(c, 0, m.y - 10, 0, m.y + 16, [[0, '#ffffff'], [0.7, '#eef6fb'], [1, '#c9dcea']]);
    c.beginPath(); c.moveTo(m.x1 - 8, m.y - 8); c.lineTo(m.x2 + 8, m.y - 8); c.lineTo(m.x2 + 8, m.y + 2);
    for (let x = m.x2 + 8; x >= m.x1 - 8; x -= 18) c.quadraticCurveTo(x - 9, m.y + 8 + R() * 10, x - 18, m.y + 2 + R() * 3);
    c.closePath(); c.fill();
    for (let k = 0; k < 8; k++) { const x = m.x1 + R() * (m.x2 - m.x1); c.fillStyle = lg(c, 0, m.y, 0, m.y + 26, [[0, '#ffffff'], [1, '#d7e8f2']]); c.beginPath(); c.moveTo(x - 4, m.y + 4); c.quadraticCurveTo(x, m.y + 30 + R() * 10, x + 4, m.y + 4); c.fill(); }
  } else if (B.top === 'cobble') {
    c.fillStyle = '#8a7a66'; c.fillRect(m.x1 - 6, m.y - 8, m.x2 - m.x1 + 12, 12);
    for (let x = m.x1 - 6; x < m.x2 + 6; x += 11) { c.fillStyle = lg(c, 0, m.y - 8, 0, m.y + 2, [[0, '#cdbfa8'], [1, '#9d8c74']]); c.beginPath(); c.roundRect(x + 0.5, m.y - 7.5 + R() * 1.5, 10, 9, 3); c.fill(); }
  } else if (B.top === 'wood') {
    c.fillStyle = '#4a3222'; c.fillRect(m.x1 - 10, m.y - 9, m.x2 - m.x1 + 20, 14);
    for (let x = m.x1 - 10; x < m.x2 + 10; x += 40) {
      c.fillStyle = lg(c, 0, m.y - 9, 0, m.y + 4, [[0, ['#a77a52', '#9a6e48', '#b3875d'][Math.floor(R() * 3)]], [1, '#6e4a30']]);
      c.fillRect(x + 1, m.y - 8, 38, 11); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x + 1, m.y - 8, 38, 2);
    }
    c.fillStyle = '#c0392b'; c.fillRect(m.x1 - 10, m.y + 5, m.x2 - m.x1 + 20, 5);
  } else {
    c.fillStyle = lg(c, 0, m.y - 8, 0, m.y + 10, [[0, '#f6e7bf'], [1, '#d8bf86']]);
    c.beginPath(); c.moveTo(m.x1 - 8, m.y - 7); c.lineTo(m.x2 + 8, m.y - 7); c.lineTo(m.x2 + 4, m.y + 4); for (let x = m.x2; x > m.x1; x -= 30) c.quadraticCurveTo(x - 15, m.y + 9, x - 30, m.y + 4); c.closePath(); c.fill();
  }
  return { cv, ox: m.x1 - pad, oy: m.y - 40 };
}
// override the flat stage drawing with the textured, cached version
drawMainStage = function (c, s) {
  const key = s.key || s.id;
  if (!bodyCache[key]) bodyCache[key] = renderBody(s);
  const b = bodyCache[key]; c.drawImage(b.cv, b.ox, b.oy);
};
drawPlat = function (c, p, t, L) {
  const w = p.x2 - p.x1;
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.roundRect(p.x1 + 4, p.y + 6, w, 12, 5); c.fill();
  c.fillStyle = lg(c, 0, p.y, 0, p.y + 12, [[0, L.plat], [1, 'rgba(0,0,0,.35)']]); c.fillStyle = L.plat; c.beginPath(); c.roundRect(p.x1, p.y, w, 12, 4); c.fill();
  c.fillStyle = lg(c, 0, p.y, 0, p.y + 12, [[0, 'rgba(255,255,255,.18)'], [1, 'rgba(0,0,0,.3)']]); c.fillRect(p.x1, p.y, w, 12);
  c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1; for (let x = p.x1 + 6; x < p.x2 - 6; x += 9) { c.beginPath(); c.moveTo(x, p.y + 3); c.lineTo(x + 7, p.y + 3 + Math.sin(x) * 1.5); c.stroke(); }
  c.fillStyle = lg(c, 0, p.y - 6, 0, p.y + 2, [[0, L.platTop], [1, 'rgba(200,215,225,.9)']]); c.beginPath(); c.roundRect(p.x1 - 3, p.y - 6, w + 6, 8, 4); c.fill();
  if (L.lights) drawLights(c, t, p.x1 + 6, p.x2 - 6, p.y + 12, 10);
};
const REAL = { vrijthof: [bgVrijthofReal, dynVrijthofReal], bridge: [bgBridgeReal, dynBridgeReal], iceberg: [bgIcebergReal, dynIcebergReal], reef: [bgReefReal, dynReefReal] };
STAGES.forEach(s => { [s.bg, s.dyn] = REAL[s.id]; });
STAGES[1].look.plat = '#6b4a35'; STAGES[1].look.platTop = '#b6a58c';
STAGES[2].look.plat = '#9fd3e6'; STAGES[3].look.plat = '#d9667f'; STAGES[3].look.platTop = '#f6e7bf';


;// ==================== cherry.js ====================
// ===== Cherry Heights =====
const PINKS = ['#f7c6d9', '#f2a7c3', '#fbe1ea', '#e98fb0', '#ffd9e6'];
function cherryTree(c, x, base, s, R) {
  const ends = [];
  const br = (x0, y0, a, len, w, d) => {
    const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len;
    c.strokeStyle = '#4a2f2a'; c.lineWidth = w; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + (R() - 0.5) * len * 0.35, (y0 + y1) / 2, x1, y1); c.stroke();
    if (d >= 4 || len < 9) { ends.push([x1, y1]); return; }
    const n = 2 + (R() < 0.4 ? 1 : 0);
    for (let i = 0; i < n; i++) br(x1, y1, a + (R() - 0.5) * 1.4, len * (0.62 + R() * 0.15), w * 0.65, d + 1);
  };
  br(x, base, -Math.PI / 2 + (R() - 0.5) * 0.25, 75 * s, 13 * s, 0);
  ends.forEach(([ex, ey]) => {
    for (let k = 0; k < 10; k++) {
      c.globalAlpha = 0.7 + R() * 0.3; c.fillStyle = PINKS[Math.floor(R() * PINKS.length)];
      c.beginPath(); c.arc(ex + (R() - 0.5) * 44 * s, ey + (R() - 0.5) * 32 * s, (6 + R() * 10) * s, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
  });
}
function torii(c, x, base, h, w) {
  const red = lg(c, x, 0, x + w, 0, [[0, '#d9473a'], [1, '#a8322a']]);
  c.fillStyle = red; c.fillRect(x + w * 0.12, base - h, 10, h); c.fillRect(x + w * 0.88 - 10, base - h, 10, h);
  c.fillRect(x + w * 0.05, base - h * 0.78, w * 0.9, 8);
  c.fillStyle = '#2a2523'; c.beginPath(); c.moveTo(x - 10, base - h - 4); c.quadraticCurveTo(x + w / 2, base - h + 8, x + w + 10, base - h - 4);
  c.lineTo(x + w + 6, base - h + 6); c.quadraticCurveTo(x + w / 2, base - h + 16, x - 6, base - h + 6); c.fill();
  c.fillStyle = red; c.fillRect(x - 2, base - h + 6, w + 4, 7);
}
function bgCherry(c) {
  const R = rng(808);
  c.fillStyle = lg(c, 0, -200, 0, 520, [[0, '#9fc3e6'], [0.5, '#e6d7e6'], [0.85, '#fbe3e2'], [1, '#fde8dc']]); c.fillRect(-560, -200, 2400, 1000);
  c.fillStyle = rg(c, 300, 180, 10, 420, [[0, 'rgba(255,240,230,.95)'], [0.3, 'rgba(255,225,225,.4)'], [1, 'rgba(255,225,225,0)']]); c.fillRect(-560, -200, 2400, 1000);
  clouds(c, R, 9, -170, 160, 'rgba(255,250,252,.8)', 'rgba(220,190,210,.4)');
  // snow-capped mountain
  blurred(c, 3, c => {
    c.fillStyle = lg(c, 0, 110, 0, 470, [[0, '#8297b8'], [1, '#a9b8cf']]);
    c.beginPath(); c.moveTo(380, 470); c.quadraticCurveTo(760, 260, 880, 110); c.lineTo(960, 110); c.quadraticCurveTo(1080, 260, 1480, 470); c.fill();
    c.fillStyle = '#f7f8fc'; c.beginPath(); c.moveTo(822, 172); c.quadraticCurveTo(855, 135, 880, 110); c.lineTo(960, 110); c.quadraticCurveTo(985, 135, 1018, 172);
    for (let k = 0; k <= 8; k++) c.lineTo(1018 - k * 24.5, 172 + (k % 2 ? 22 : 4) + R() * 8); c.fill();
  });
  haze(c, 150, 470, 'rgba(250,228,232,.6)');
  blurred(c, 2.2, c => { // misty hills + distant pagoda
    hills(c, 430, 26, '#b9c7c6', 0.005);
    const px = -260; for (let k = 0; k < 5; k++) { const ww = 70 - k * 10, yy = 420 - k * 34; c.fillStyle = '#6f7a80'; c.fillRect(px - ww * 0.35, yy - 22, ww * 0.7, 22); c.beginPath(); c.moveTo(px - ww / 2 - 8, yy - 18); c.lineTo(px + ww / 2 + 8, yy - 18); c.lineTo(px + ww * 0.3, yy - 34); c.lineTo(px - ww * 0.3, yy - 34); c.fill(); }
    line(c, px, 250, px, 210, '#6f7a80', 3);
  });
  blurred(c, 2.4, c => { for (let k = 0; k < 16; k++) cherryTree(c, -540 + k * 160 + R() * 60, 470, 0.55 + R() * 0.2, R); });
  haze(c, 300, 480, 'rgba(250,230,236,.45)');
  blurred(c, 1, c => torii(c, 1330, 498, 170, 150));
  // ground: moss, stone path, fallen petals
  c.fillStyle = lg(c, 0, 480, 0, 800, [[0, '#c9d7b8'], [1, '#93ab86']]); c.fillRect(-560, 480, 2400, 320);
  c.fillStyle = lg(c, 0, 490, 0, 800, [[0, '#d8d2c6'], [1, '#b7afa1']]); c.beginPath(); c.moveTo(1380, 495); c.lineTo(1430, 495); c.lineTo(1700, 800); c.lineTo(1260, 800); c.fill();
  for (let i = 0; i < 400; i++) { c.globalAlpha = 0.6 + R() * 0.4; ell(c, -560 + R() * 2400, 490 + R() * 300, 2 + R() * 2.5, 1.2 + R(), PINKS[Math.floor(R() * 5)], R() * 3); }
  c.globalAlpha = 1;
  for (let k = 0; k < 7; k++) cherryTree(c, -520 + k * 390 + R() * 80, 500, 0.95 + R() * 0.35, R);
}
function dynCherry(c, t) {
  // hanging blossom branches swaying at the top corners
  [[-420, 1], [1700, -1]].forEach(([bx, dir], k) => {
    const sway = Math.sin(t * 0.012 + k) * 0.06, R = rng(55 + k);
    c.save(); c.translate(bx, -210); c.rotate(sway * dir);
    c.strokeStyle = '#3e2723'; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(dir * 160, 120, dir * 360, 150); c.stroke();
    for (let i = 0; i < 70; i++) { const u = R(), px = dir * 360 * u + (R() - 0.5) * 40, py = 150 * u * u + 30 + (R() - 0.5) * 50; c.globalAlpha = 0.75 + R() * 0.25; ell(c, px, py, 8 + R() * 8, 7 + R() * 7, PINKS[Math.floor(R() * 5)]); }
    c.restore(); c.globalAlpha = 1;
  });
}
// foreground pagoda: its two roofs are the floating platforms
function foreCherryStatic(c) {
  const m = STAGE.main, [low, up] = STAGE.plats;
  const wall = (x1, x2, top, bot) => {
    c.fillStyle = lg(c, 0, top, 0, bot, [[0, '#fbf6ec'], [1, '#e4dccb']]); c.fillRect(x1, top, x2 - x1, bot - top);
    const n = Math.round((x2 - x1) / 56);
    for (let k = 0; k <= n; k++) { const px = x1 + (x2 - x1) * k / n - 6; c.fillStyle = lg(c, px, 0, px + 12, 0, [[0, '#d24a3a'], [1, '#9c2f25']]); c.fillRect(px, top, 12, bot - top); }
    for (let k = 0; k < n; k++) { // lattice windows
      const wx = x1 + (x2 - x1) * (k + 0.5) / n - 14, wy = top + 14;
      c.fillStyle = '#5a3b2a'; c.fillRect(wx, wy, 28, 30); c.fillStyle = '#f7ead0'; c.fillRect(wx + 2, wy + 2, 24, 26);
      c.strokeStyle = '#5a3b2a'; c.lineWidth = 1.2; for (let g = 1; g < 4; g++) { c.beginPath(); c.moveTo(wx + g * 7, wy); c.lineTo(wx + g * 7, wy + 30); c.moveTo(wx, wy + g * 7.5); c.lineTo(wx + 28, wy + g * 7.5); c.stroke(); }
    }
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x1, top, x2 - x1, 6);
  };
  wall(low.x1 + 30, low.x2 - 30, low.y + 24, m.y);
  c.fillStyle = '#3a2a22'; c.beginPath(); c.roundRect(STAGE.cx - 26, m.y - 70, 52, 70, [8, 8, 0, 0]); c.fill(); // doorway
  c.fillStyle = 'rgba(255,200,120,.35)'; c.fillRect(STAGE.cx - 20, m.y - 62, 40, 62);
  wall(up.x1 + 28, up.x2 - 28, up.y + 24, low.y - 6);
  c.fillStyle = '#7a5a3a'; c.fillRect(low.x1 + 10, low.y - 26, low.x2 - low.x1 - 20, 4); // balcony rail
  for (let x = low.x1 + 14; x < low.x2 - 10; x += 12) c.fillRect(x, low.y - 24, 2, 18);
  // spire (sorin)
  line(c, STAGE.cx, up.y - 6, STAGE.cx, up.y - 120, '#8a6d2a', 5);
  for (let k = 0; k < 6; k++) ell(c, STAGE.cx, up.y - 24 - k * 13, 11 - k, 3.2, '#d4af37');
  ell(c, STAGE.cx, up.y - 126, 6, 7, '#e8c14e');
  // stone lanterns on the terrace
  [m.x1 + 40, m.x2 - 70].forEach(sx => {
    c.fillStyle = lg(c, sx, 0, sx + 30, 0, [[0, '#b9b3a8'], [1, '#86807a']]);
    c.fillRect(sx + 10, m.y - 22, 10, 22); c.fillRect(sx + 2, m.y - 40, 26, 18);
    c.fillStyle = 'rgba(255,214,140,.8)'; c.fillRect(sx + 9, m.y - 36, 12, 10);
    c.fillStyle = '#8f897f'; c.beginPath(); c.moveTo(sx - 6, m.y - 40); c.lineTo(sx + 36, m.y - 40); c.lineTo(sx + 15, m.y - 56); c.fill();
  });
}
// the paper lanterns sway, so they are drawn fresh every frame (the rest of the pagoda never changes)
function foreCherryLanterns(c, t) {
  const low = STAGE.plats[0];
  // paper lanterns hanging from the eaves
  [low.x1 - 6, low.x2 + 6].forEach((lx, k) => {
    const sw = Math.sin(t * 0.04 + k * 2) * 3;
    line(c, lx, low.y + 18, lx + sw, low.y + 34, '#3a2a22', 1.5);
    c.fillStyle = rg(c, lx + sw, low.y + 48, 2, 16, [[0, '#fff1c4'], [1, '#e5533d']]); c.beginPath(); c.ellipse(lx + sw, low.y + 48, 10, 14, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#2a2523'; c.fillRect(lx + sw - 6, low.y + 33, 12, 3); c.fillRect(lx + sw - 6, low.y + 61, 12, 3);
  });
}
function foreCherry(c, t) { foreCherryStatic(c); foreCherryLanterns(c, t); }
STAGES.push({
  id: 'cherry', name: 'Cherry Heights', sub: 'A temple among the blossoms', weather: 'petals', grav: 1, bg: bgCherry, dyn: dynCherry, fore: foreCherry,
  main: { x1: 270, x2: 1010, y: 505, bottom: 595, solid: true }, plats: [{ x1: 470, x2: 810, y: 395 }, { x1: 545, x2: 735, y: 265 }],
  look: { top: '#8a6a4a', body: ['#a7a39b', '#7d786f'], line: 'rgba(0,0,0,.2)', plat: '#3e4a4a', platTop: '#2c3535', lights: false, roof: true }
});
{ const s = STAGES[STAGES.length - 1]; s.all = [s.main, ...s.plats]; s.blast = BLAST; s.cx = (s.main.x1 + s.main.x2) / 2; }
BODY.cherry = { blocks: ['#aaa69e', '#99958c', '#b7b3a9'], mortar: '#6f6a62', top: 'wood' };

// curved temple-roof platforms
const _drawPlat = drawPlat;
drawPlat = function (c, p, t, L) {
  if (!L.roof) return _drawPlat(c, p, t, L);
  const { x1, x2, y } = p;
  c.fillStyle = lg(c, 0, y - 6, 0, y + 20, [[0, '#56635f'], [1, '#2b3432']]);
  c.beginPath(); c.moveTo(x1 + 6, y - 5); c.lineTo(x2 - 6, y - 5);
  c.quadraticCurveTo(x2 + 6, y + 10, x2 + 30, y + 2); c.lineTo(x2 + 22, y + 20); c.lineTo(x1 - 22, y + 20); c.lineTo(x1 - 30, y + 2);
  c.quadraticCurveTo(x1 - 6, y + 10, x1 + 6, y - 5); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1.5;
  for (let x = x1 - 14; x < x2 + 14; x += 8) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + (x - (x1 + x2) / 2) * 0.06, y + 19); c.stroke(); }
  c.fillStyle = lg(c, 0, y + 20, 0, y + 27, [[0, '#c0392b'], [1, '#8e2a20']]); c.fillRect(x1 - 18, y + 20, x2 - x1 + 36, 7);
  c.fillStyle = '#20282a'; c.beginPath(); c.roundRect(x1, y - 8, x2 - x1, 6, 3); c.fill();
  [x1 - 30, x2 + 30].forEach(ex => ell(c, ex, y + 2, 4, 4, '#d4af37'));
};
const _drawStagePreview = drawStagePreview;
drawStagePreview = function (canvas, s, t) {
  if (!s.fore) return _drawStagePreview(canvas, s, t);
  const c = canvas.getContext('2d'), k = canvas.width / W, prev = STAGE; STAGE = s;
  c.setTransform(k, 0, 0, k, 0, 0); c.drawImage(stageBg(s), -560, -200);
  s.dyn(c, t); drawMainStage(c, s); s.fore(c, t); s.plats.forEach(p => drawPlat(c, p, t, s.look));
  c.setTransform(1, 0, 0, 1, 0, 0); STAGE = prev;
};


;// ==================== streetfood.js ====================
// ===== Street Food Market =====
const STALLS = [
  { sign: 'FRITES', aw: ['#e63946', '#fff'], food: 'cones' }, { sign: 'TACOS', aw: ['#2a9d58', '#fff3d6'], food: 'tacos' },
  { sign: 'RAMEN', aw: ['#1d3557', '#f1faee'], food: 'bowls' }, { sign: 'KEBAB', aw: ['#f4a261', '#fff'], food: 'skewer' },
  { sign: 'DIM SUM', aw: ['#c1121f', '#ffd23f'], food: 'baskets' }, { sign: 'WAFFLES', aw: ['#8d5524', '#ffe8c2'], food: 'waffles' },
  { sign: 'PIZZA', aw: ['#2a9d58', '#e63946'], food: 'pizza' }, { sign: 'CHURROS', aw: ['#7b2cbf', '#ffd6ff'], food: 'churros' }
];
function stallFood(c, x, y, kind, R) {
  for (let k = 0; k < 4; k++) {
    const fx = x + 12 + k * 22;
    if (kind === 'cones') { poly(c, [[fx - 6, y - 10], [fx + 6, y - 10], [fx, y + 4]], '#f4f1de'); for (let m = 0; m < 4; m++) c.fillStyle = '#f6bd60', c.fillRect(fx - 5 + m * 3, y - 16 - (m % 2) * 2, 2, 8); }
    else if (kind === 'tacos') { c.beginPath(); c.arc(fx, y, 8, Math.PI, 0); c.fillStyle = '#f6bd60'; c.fill(); ell(c, fx, y - 3, 6, 2, '#2a9d58'); ell(c, fx - 2, y - 4, 2, 1.5, '#e63946'); }
    else if (kind === 'bowls') { c.beginPath(); c.arc(fx, y - 4, 8, 0, Math.PI); c.fillStyle = '#f1faee'; c.fill(); ell(c, fx, y - 4, 8, 2.4, '#e9c46a'); line(c, fx + 2, y - 6, fx + 8, y - 16, '#8d5524', 1.4); }
    else if (kind === 'skewer') { line(c, fx, y + 2, fx, y - 18, '#8d5524', 1.5); for (let m = 0; m < 3; m++) ell(c, fx, y - 4 - m * 5, 3.6, 2.4, ['#9c4221', '#e76f51', '#2a9d58'][m]); }
    else if (kind === 'baskets') { c.fillStyle = '#d4a373'; c.fillRect(fx - 8, y - 6, 16, 8); for (let m = 0; m < 3; m++) ell(c, fx - 5 + m * 5, y - 7, 2.6, 2.4, '#fefae0'); }
    else if (kind === 'waffles') { c.fillStyle = '#e9b872'; c.fillRect(fx - 7, y - 10, 14, 10); c.strokeStyle = '#b5833f'; c.lineWidth = 1; for (let m = 1; m < 3; m++) { c.beginPath(); c.moveTo(fx - 7 + m * 4.6, y - 10); c.lineTo(fx - 7 + m * 4.6, y); c.moveTo(fx - 7, y - 10 + m * 3.3); c.lineTo(fx + 7, y - 10 + m * 3.3); c.stroke(); } }
    else if (kind === 'pizza') { poly(c, [[fx - 7, y - 10], [fx + 7, y - 10], [fx, y + 3]], '#f6bd60'); ell(c, fx - 2, y - 6, 1.6, 1.6, '#c1121f'); ell(c, fx + 2, y - 4, 1.6, 1.6, '#c1121f'); c.fillStyle = '#d4a373'; c.fillRect(fx - 7, y - 11, 14, 2); }
    else { for (let m = 0; m < 3; m++) { c.save(); c.translate(fx - 4 + m * 4, y); c.rotate(-0.2 + m * 0.2); c.fillStyle = '#c68b59'; c.fillRect(-1.6, -16, 3.2, 16); c.restore(); } }
  }
}
function foodStall(c, x, base, s, R) {
  const w = 120, top = base - 120;
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x + w / 2, base + 2, w * 0.6, 6, 0, 0, Math.PI * 2); c.fill();
  line(c, x + 6, top + 8, x + 6, base, '#5a4636', 4); line(c, x + w - 6, top + 8, x + w - 6, base, '#5a4636', 4);
  // back wall + warm light
  c.fillStyle = lg(c, 0, top + 34, 0, base - 34, [[0, '#ffe3a3'], [1, '#f2a65a']]); c.fillRect(x + 8, top + 34, w - 16, 52);
  c.fillStyle = rg(c, x + w / 2, top + 60, 4, 110, [[0, 'rgba(255,214,140,.45)'], [1, 'rgba(255,214,140,0)']]); c.fillRect(x - 60, top - 20, w + 120, 160);
  ell(c, x + w / 2, top + 40, 5, 5, '#fff7d6');
  // menu board
  c.fillStyle = '#2f3e46'; c.fillRect(x + 16, top + 42, 34, 26); c.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 4; k++) c.fillRect(x + 20, top + 47 + k * 5, 12 + R() * 14, 1.5);
  // counter
  c.fillStyle = lg(c, 0, base - 34, 0, base, [[0, '#a47148'], [1, '#6f4518']]); c.fillRect(x + 2, base - 34, w - 4, 34);
  c.fillStyle = 'rgba(0,0,0,.15)'; for (let p = x + 12; p < x + w - 4; p += 14) c.fillRect(p, base - 30, 1.5, 28);
  c.fillStyle = '#d9c4a0'; c.fillRect(x - 2, base - 37, w + 4, 5);
  stallFood(c, x, base - 38, s.food, R);
  // striped awning with scalloped edge
  for (let k = 0; k < 8; k++) { c.fillStyle = s.aw[k % 2]; c.beginPath(); c.moveTo(x - 8 + k * 17, top + 10); c.lineTo(x + 9 + k * 17, top + 10); c.lineTo(x + 7 + k * 17, top + 34); c.lineTo(x - 6 + k * 17, top + 34); c.fill(); c.beginPath(); c.arc(x + 0.5 + k * 17, top + 34, 6.5, 0, Math.PI); c.fill(); }
  c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x - 8, top + 30, w + 16, 4);
  // sign
  c.fillStyle = '#fffaf1'; c.beginPath(); c.roundRect(x + 14, top - 16, w - 28, 24, 6); c.fill();
  c.strokeStyle = s.aw[0]; c.lineWidth = 2.5; c.stroke();
  c.fillStyle = s.aw[0] === '#fff' ? '#e63946' : s.aw[0]; c.font = 'bold 15px "Cooper Black", Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s.sign, x + w / 2, top - 3);
}
function bgStreet(c) {
  const R = rng(321);
  c.fillStyle = lg(c, 0, -200, 0, 500, [[0, '#9cc6e8'], [0.5, '#f3d9c4'], [1, '#ffc896']]); c.fillRect(-560, -200, 2400, 1000);
  c.fillStyle = rg(c, 640, 260, 10, 600, [[0, 'rgba(255,220,170,.9)'], [0.35, 'rgba(255,205,160,.35)'], [1, 'rgba(255,205,160,0)']]); c.fillRect(-560, -200, 2400, 1000);
  clouds(c, R, 8, -170, 120, 'rgba(255,248,240,.8)', 'rgba(220,180,170,.4)');
  // city behind: tall blurred blocks, then shop houses
  blurred(c, 3, c => {
    for (let x = -560; x < 1840; x += 70 + R() * 60) { const h = 200 + R() * 200, w = 60 + R() * 50; c.fillStyle = ['#c9b8b0', '#b7a8a6', '#d6c4b4', '#a9a3a8'][Math.floor(R() * 4)]; c.fillRect(x, 470 - h, w, h);
      c.fillStyle = 'rgba(255,240,200,.55)'; for (let yy = 470 - h + 10; yy < 450; yy += 18) for (let xx = x + 6; xx < x + w - 8; xx += 14) if (R() < 0.5) c.fillRect(xx, yy, 7, 9); }
  });
  haze(c, 150, 470, 'rgba(255,220,190,.55)');
  let x = -560; const R2 = rng(77);
  blurred(c, 1, c => { while (x < 1840) { const w = 60 + Math.floor(R2() * 46), h = 120 + Math.floor(R2() * 70); facade(c, x, 470, w, h, R2, { lit: 0.45 }); x += w; } });
  // pavement + street
  c.fillStyle = lg(c, 0, 468, 0, 500, [[0, '#cfc6b8'], [1, '#b3a999']]); c.fillRect(-560, 468, 2400, 32);
  c.fillStyle = lg(c, 0, 500, 0, 800, [[0, '#8a8d91'], [1, '#5f6266']]); c.fillRect(-560, 500, 2400, 300);
  c.fillStyle = 'rgba(255,255,255,.55)'; for (let k = -560; k < 1840; k += 120) c.fillRect(k, 640, 60, 6);
  // two rows of stalls along the street
  for (let k = 0; k < 15; k++) foodStall(c, -540 + k * 165, 498, STALLS[k % STALLS.length], R2);
  // a food truck
  const tx = 1500;
  c.fillStyle = lg(c, 0, 380, 0, 490, [[0, '#ffd23f'], [1, '#f4a300']]); c.beginPath(); c.roundRect(tx, 390, 200, 96, 12); c.fill();
  c.fillStyle = '#3d405b'; c.fillRect(tx + 30, 405, 110, 40); c.fillStyle = '#ffe8a8'; c.fillRect(tx + 34, 409, 102, 32);
  c.fillStyle = '#e63946'; c.font = 'bold 16px "Cooper Black", Georgia, serif'; c.textAlign = 'center'; c.fillText('POFFERTJES', tx + 100, 468);
  ell(c, tx + 40, 488, 15, 15, '#222'); ell(c, tx + 160, 488, 15, 15, '#222'); ell(c, tx + 40, 488, 6, 6, '#aaa'); ell(c, tx + 160, 488, 6, 6, '#aaa');
}
function dynStreet(c, t) {
  // steam rising from the stalls
  for (let k = 0; k < 15; k++) {
    const bx = -540 + k * 165 + 60;
    for (let m = 0; m < 3; m++) {
      const ph = ((t * 0.6 + m * 40 + k * 17) % 120) / 120;
      c.globalAlpha = 0.35 * (1 - ph); ell(c, bx + Math.sin(t * 0.03 + m + k) * 8, 455 - ph * 90, 8 + ph * 14, 6 + ph * 10, '#ffffff');
    }
  }
  c.globalAlpha = 1;
  // passers-by
  for (let k = 0; k < 6; k++) {
    const dir = k % 2 ? 1 : -1, px = ((t * (0.5 + k * 0.08) * dir + k * 420) % 2400 + 2400) % 2400 - 560, py = 520 + (k % 3) * 18;
    const col = ['#e07a5f', '#3d405b', '#81b29a', '#f2cc8f', '#9a8c98', '#457b9d'][k], step = Math.sin(t * 0.2 + k) * 3;
    c.globalAlpha = 0.85;
    line(c, px - 3, py - 14, px - 3 + step, py, '#3a3a3a', 4); line(c, px + 3, py - 14, px + 3 - step, py, '#3a3a3a', 4);
    c.fillStyle = col; c.beginPath(); c.roundRect(px - 9, py - 40, 18, 28, 7); c.fill();
    ell(c, px, py - 47, 7, 7, '#e8b796');
    c.globalAlpha = 1;
  }
  drawLights(c, t, -560, 300, 330, 34); drawLights(c, t, 300, 1100, 320, 40); drawLights(c, t, 1100, 1840, 330, 34);
}
STAGES.push({
  id: 'street', name: 'Street Food Market', sub: 'A street full of food stands', weather: 'none', grav: 1, bg: bgStreet, dyn: dynStreet,
  main: { x1: 250, x2: 1030, y: 505, bottom: 595, solid: true }, plats: [{ x1: 320, x2: 520, y: 390 }, { x1: 760, x2: 960, y: 390 }, { x1: 560, x2: 720, y: 270 }],
  look: { plat: '#e63946', platTop: '#fff', lights: true, awning: true }
});
{ const s = STAGES[STAGES.length - 1]; s.all = [s.main, ...s.plats]; s.blast = BLAST; s.cx = (s.main.x1 + s.main.x2) / 2; }
BODY.street = { blocks: ['#9a9a9a', '#8b8b8b', '#a7a39b'], mortar: '#5f5f5f', top: 'cobble' };

// awning-style platforms for this stage
const _drawPlat2 = drawPlat;
drawPlat = function (c, p, t, L) {
  if (!L.awning) return _drawPlat2(c, p, t, L);
  const w = p.x2 - p.x1, n = Math.max(4, Math.round(w / 22)), sw = w / n;
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(p.x1 + 4, p.y + 22, w, 6);
  for (let k = 0; k < n; k++) {
    c.fillStyle = k % 2 ? '#fffaf1' : L.plat;
    c.beginPath(); c.moveTo(p.x1 + k * sw, p.y - 4); c.lineTo(p.x1 + (k + 1) * sw, p.y - 4); c.lineTo(p.x1 + (k + 1) * sw + 2, p.y + 16); c.lineTo(p.x1 + k * sw + 2, p.y + 16); c.fill();
    c.beginPath(); c.arc(p.x1 + k * sw + sw / 2 + 2, p.y + 16, sw / 2, 0, Math.PI); c.fill();
  }
  c.fillStyle = lg(c, 0, p.y - 4, 0, p.y + 16, [[0, 'rgba(255,255,255,.25)'], [1, 'rgba(0,0,0,.15)']]); c.fillRect(p.x1, p.y - 4, w + 2, 20);
  c.fillStyle = '#5a4636'; c.beginPath(); c.roundRect(p.x1 - 4, p.y - 8, w + 8, 6, 3); c.fill();
  if (L.lights) drawLights(c, t, p.x1 + 6, p.x2 - 6, p.y + 26, 8);
};


;// ==================== koefort.js ====================
// ===== Koefort: the fortress of the MPC's foes =====
function koeBanner(c, x, y, h) { // black banner with a red bull-horn emblem
  c.fillStyle = '#1c1416'; c.beginPath(); c.moveTo(x - 18, y); c.lineTo(x + 18, y); c.lineTo(x + 18, y + h); c.lineTo(x, y + h - 14); c.lineTo(x - 18, y + h); c.closePath(); c.fill();
  c.fillStyle = '#8f1d1d'; c.fillRect(x - 18, y, 36, 5);
  const ey = y + h * 0.42;
  c.beginPath(); c.moveTo(x - 4, ey); c.quadraticCurveTo(x - 16, ey - 2, x - 14, ey - 14); c.quadraticCurveTo(x - 10, ey - 6, x - 3, ey - 5); c.closePath(); c.fillStyle = '#d62828'; c.fill();
  c.beginPath(); c.moveTo(x + 4, ey); c.quadraticCurveTo(x + 16, ey - 2, x + 14, ey - 14); c.quadraticCurveTo(x + 10, ey - 6, x + 3, ey - 5); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(x - 6, ey - 5); c.lineTo(x + 6, ey - 5); c.lineTo(x + 4, ey + 8); c.lineTo(x - 4, ey + 8); c.closePath(); c.fill();
  ell(c, x - 2.5, ey + 1, 1.2, 1.2, '#1c1416'); ell(c, x + 2.5, ey + 1, 1.2, 1.2, '#1c1416');
}
function koeTower(c, x, base, w, h, R) {
  c.fillStyle = lg(c, x, 0, x + w, 0, [[0, '#3a3034'], [0.5, '#4a3e42'], [1, '#2a2226']]); c.fillRect(x, base - h, w, h);
  c.fillStyle = 'rgba(0,0,0,.18)'; for (let yy = base - h + 12; yy < base; yy += 14) c.fillRect(x, yy, w, 1.5);
  for (let k = 0; k < w; k += 14) { c.fillStyle = (k / 14) % 2 ? 'rgba(0,0,0,0)' : '#3a3034'; c.fillRect(x + k, base - h - 12, 10, 12); }
  for (let wy = base - h + 30; wy < base - 40; wy += 46) { c.fillStyle = '#ff8a2a'; c.beginPath(); c.roundRect(x + w / 2 - 5, wy, 10, 18, [5, 5, 0, 0]); c.fill(); c.fillStyle = rg(c, x + w / 2, wy + 9, 2, 30, [[0, 'rgba(255,140,40,.45)'], [1, 'rgba(255,140,40,0)']]); c.fillRect(x + w / 2 - 30, wy - 20, 60, 60); }
  koeBanner(c, x + w / 2, base - h + 10, 64);
}
function bgKoefort(c) {
  const R = rng(666);
  c.fillStyle = lg(c, 0, -200, 0, 520, [[0, '#1d0f18'], [0.45, '#4a1a1f'], [0.8, '#9a3a1f'], [1, '#d8641f']]); c.fillRect(-560, -200, 2400, 1000);
  c.fillStyle = rg(c, 640, 480, 20, 700, [[0, 'rgba(255,120,40,.55)'], [0.4, 'rgba(200,60,30,.2)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(-560, -200, 2400, 1000);
  clouds(c, R, 9, -170, 120, 'rgba(90,40,45,.75)', 'rgba(30,12,18,.6)');
  // volcanoes far away
  blurred(c, 3, c => {
    [[-380, 300, 260], [260, 360, 200], [980, 330, 230], [1560, 300, 260]].forEach(([x, w, h]) => {
      c.fillStyle = '#2a171b'; c.beginPath(); c.moveTo(x - w / 2, 470); c.lineTo(x - 26, 470 - h); c.lineTo(x + 26, 470 - h); c.lineTo(x + w / 2, 470); c.fill();
      c.fillStyle = 'rgba(255,110,30,.7)'; c.beginPath(); c.moveTo(x - 24, 470 - h); c.lineTo(x + 24, 470 - h); c.lineTo(x + 8, 470 - h + 40); c.lineTo(x - 10, 470 - h + 60); c.fill();
    });
  });
  haze(c, 200, 470, 'rgba(150,50,30,.45)');
  // fortress wall with towers
  c.fillStyle = lg(c, 0, 300, 0, 480, [[0, '#3d3236'], [1, '#231c1f']]); c.fillRect(-560, 330, 2400, 150);
  for (let k = -560; k < 1840; k += 28) { c.fillStyle = '#3d3236'; c.fillRect(k, 316, 18, 16); }
  c.fillStyle = 'rgba(0,0,0,.18)'; for (let yy = 344; yy < 480; yy += 16) for (let xx = -560 + ((yy / 16) % 2) * 20; xx < 1840; xx += 40) c.fillRect(xx, yy, 38, 1.5);
  [[-420, 90, 260], [-40, 80, 220], [520, 240, 300], [1180, 80, 230], [1560, 90, 260]].forEach(([x, w, h]) => koeTower(c, x, 480, w, h, R));
  // the big gate in the middle tower
  c.fillStyle = '#140d10'; c.beginPath(); c.moveTo(580, 480); c.lineTo(580, 400); c.quadraticCurveTo(640, 340, 700, 400); c.lineTo(700, 480); c.fill();
  c.strokeStyle = '#5a4a40'; c.lineWidth = 3; for (let x = 592; x < 700; x += 16) { c.beginPath(); c.moveTo(x, 480); c.lineTo(x, 392 - Math.sin((x - 580) / 120 * Math.PI) * 30); c.stroke(); }
  // lava moat below the stage
  c.fillStyle = lg(c, 0, 480, 0, 800, [[0, '#2a1a1a'], [0.12, '#ff7a1a'], [0.5, '#d9361a'], [1, '#6e1010']]); c.fillRect(-560, 480, 2400, 320);
  for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(255,${200 + R() * 55},${80 + R() * 80},${0.25 + R() * 0.4})`; c.beginPath(); c.ellipse(-560 + R() * 2400, 500 + R() * 280, 10 + R() * 40, 2 + R() * 3, 0, 0, Math.PI * 2); c.fill(); }
}
function dynKoefort(c, t) {
  // flickering torches along the wall
  for (let k = 0; k < 12; k++) {
    const x = -500 + k * 210, y = 370, fl = Math.sin(t * 0.3 + k * 1.7) * 2 + Math.sin(t * 0.53 + k) * 1.5;
    line(c, x, y, x, y + 26, '#3a2a22', 4);
    c.fillStyle = rg(c, x, y - 6, 2, 40, [[0, 'rgba(255,170,60,.55)'], [1, 'rgba(255,120,40,0)']]); c.fillRect(x - 40, y - 46, 80, 80);
    ell(c, x, y - 6 - fl * 0.5, 6, 11 + fl, '#ff7a1a'); ell(c, x, y - 4 - fl * 0.3, 3.5, 7 + fl * 0.6, '#ffd23f');
  }
  // lava bubbles popping in the moat
  for (let k = 0; k < 10; k++) {
    const ph = ((t * 0.8 + k * 53) % 90) / 90, x = -500 + ((k * 263) % 2300);
    c.globalAlpha = 1 - ph; ell(c, x, 560 + (k % 4) * 50 - ph * 10, 4 + ph * 10, 3 + ph * 6, '#ffb347'); c.globalAlpha = 1;
  }
  // embers drifting up
  for (let k = 0; k < 40; k++) {
    const x = ((k * 97 + t * 0.4 * (1 + (k % 3) * 0.3)) % 2400) - 560 + Math.sin(t * 0.02 + k) * 20, y = 760 - ((t * (0.6 + (k % 5) * 0.15) + k * 71) % 900);
    c.globalAlpha = 0.7; ell(c, x, y, 1.6, 1.6, k % 2 ? '#ffb347' : '#ff6b1a'); c.globalAlpha = 1;
  }
}
STAGES.push({
  id: 'koefort', name: 'Koefort', sub: 'Base of the MPC\'s foes: fire bursts from the floor!', weather: 'none', grav: 1, bg: bgKoefort, dyn: dynKoefort,
  main: { x1: 250, x2: 1030, y: 500, bottom: 592, solid: true }, plats: [{ x1: 330, x2: 510, y: 380 }, { x1: 770, x2: 950, y: 380 }, { x1: 560, x2: 720, y: 262 }],
  look: { plat: '#3a3034', platTop: '#7a6a66', lights: false }
});
{ const s = STAGES[STAGES.length - 1]; s.all = [s.main, ...s.plats]; s.blast = BLAST; s.cx = (s.main.x1 + s.main.x2) / 2; }
BODY.koefort = { blocks: ['#3a3034', '#2f272a', '#463a3c'], mortar: '#7a2a1a', top: 'cobble' };


;// ==================== stages2.js ====================
// ===== Three new stages: Mergelgrotten, Helpoort and Club Iglo Disco =====

// ---------------- Mergelgrotten: the marl caves under the Sint-Pietersberg ----------------
function caveCarving(c, x, y, k) { // charcoal drawings and carvings on the pillars, like the real ones
  c.save(); c.strokeStyle = 'rgba(50,36,20,.7)'; c.fillStyle = 'rgba(50,36,20,.7)'; c.lineWidth = 2.2; c.textAlign = 'center';
  if (k % 4 === 0) { // a penguin
    c.beginPath(); c.ellipse(x, y, 12, 18, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(x + 1, y - 25, 9, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(x + 9, y - 25); c.lineTo(x + 16, y - 23); c.lineTo(x + 9, y - 21); c.stroke();
    c.beginPath(); c.moveTo(x - 12, y - 4); c.lineTo(x - 20, y + 8); c.moveTo(x - 5, y + 18); c.lineTo(x - 9, y + 23); c.moveTo(x + 5, y + 18); c.lineTo(x + 9, y + 23); c.stroke();
  } else if (k % 4 === 1) { c.font = 'bold 26px Georgia, serif'; c.fillText('MPC', x, y); c.font = 'italic 12px Georgia, serif'; c.fillText('anno 1923', x, y + 18); }
  else if (k % 4 === 2) { for (let g = 0; g < 3; g++) { const gx = x - 26 + g * 20; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(gx + i * 3.5, y - 10); c.lineTo(gx + i * 3.5, y + 10); c.stroke(); } c.beginPath(); c.moveTo(gx - 3, y + 6); c.lineTo(gx + 14, y - 6); c.stroke(); } }
  else { // a cow face, crossed out: the MPC's old enemy
    c.beginPath(); c.ellipse(x, y, 14, 12, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(x - 12, y - 8); c.quadraticCurveTo(x - 22, y - 16, x - 18, y - 24); c.moveTo(x + 12, y - 8); c.quadraticCurveTo(x + 22, y - 16, x + 18, y - 24); c.stroke();
    c.beginPath(); c.ellipse(x, y + 5, 7, 4, 0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(140,30,20,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 22, y - 22); c.lineTo(x + 22, y + 20); c.moveTo(x + 22, y - 22); c.lineTo(x - 22, y + 20); c.stroke();
  }
  c.restore();
}
function bgCaves(c) {
  const R = rng(4242);
  c.fillStyle = lg(c, 0, -200, 0, 800, [[0, '#1a140e'], [0.5, '#3a2d1e'], [1, '#2a2016']]); c.fillRect(-560, -200, 2400, 1000);
  c.fillStyle = lg(c, 0, -100, 0, 520, [[0, '#6e5f42'], [0.5, '#a8966a'], [1, '#8a7a55']]); c.fillRect(-560, -120, 2400, 640);
  for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(${R() < 0.5 ? '60,45,25' : '240,225,180'},${0.05 + R() * 0.08})`; c.fillRect(-560 + R() * 2400, -120 + R() * 640, 2 + R() * 6, 1 + R() * 2); }
  for (let k = 0; k < 9; k++) {
    const x = -520 + k * 290, w = 170, top = 150 + R() * 40;
    c.fillStyle = rg(c, x + w / 2, 420, 10, 260, [[0, '#0d0a07'], [1, '#2a2115']]);
    c.beginPath(); c.moveTo(x, 520); c.lineTo(x, top + w / 2); c.arc(x + w / 2, top + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, 520); c.fill();
    c.strokeStyle = 'rgba(70,55,35,.35)'; c.lineWidth = 1.5;
    for (let yy = -100; yy < 520; yy += 34) { c.beginPath(); c.moveTo(x + w, yy); c.lineTo(x + w + 120, yy); c.stroke(); }
    caveCarving(c, x + w + 60, 250 + R() * 90, k);
  }
  c.fillStyle = '#2a2116'; c.beginPath(); c.moveTo(-560, -200); c.lineTo(1840, -200); c.lineTo(1840, -60);
  for (let x = 1840; x > -560; x -= 60) c.quadraticCurveTo(x - 30, -30 + R() * 40, x - 60, -60 + R() * 20);
  c.closePath(); c.fill();
  [-300, 180, 640, 1100, 1560].forEach(x => { c.fillStyle = rg(c, x, 200, 5, 220, [[0, 'rgba(255,190,100,.4)'], [1, 'rgba(255,160,60,0)']]); c.fillRect(x - 230, -20, 460, 460); });
  c.fillStyle = lg(c, 0, 480, 0, 800, [[0, '#7a6844'], [1, '#3a2e1e']]); c.fillRect(-560, 480, 2400, 320);
  for (let i = 0; i < 200; i++) ell(c, -560 + R() * 2400, 500 + R() * 290, 3 + R() * 10, 1 + R() * 3, `rgba(40,30,18,${0.15 + R() * 0.2})`);
  c.fillStyle = rg(c, 640, 330, 250, 1100, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.65)']]); c.fillRect(-560, -200, 2400, 1000);
}
function dynCaves(c, t) {
  // hanging lanterns with flickering flames
  [-300, 180, 640, 1100, 1560].forEach((x, k) => {
    const sw = Math.sin(t * 0.02 + k) * 3, fl = Math.sin(t * 0.31 + k * 1.7) * 1.5 + Math.sin(t * 0.57 + k) * 1;
    line(c, x, -50, x + sw, 100, '#3a2c1c', 2);
    c.fillStyle = rg(c, x + sw, 118, 3, 70, [[0, 'rgba(255,200,110,.5)'], [1, 'rgba(255,170,70,0)']]); c.fillRect(x + sw - 70, 48, 140, 140);
    c.fillStyle = '#2a2016'; c.fillRect(x + sw - 9, 100, 18, 4); c.fillRect(x + sw - 9, 132, 18, 4);
    c.fillStyle = 'rgba(255,214,140,.55)'; c.fillRect(x + sw - 7, 104, 14, 28);
    ell(c, x + sw, 120 - fl * 0.4, 3.5, 7 + fl, '#ffb347'); ell(c, x + sw, 122, 2, 4, '#fff2c4');
  });
  // water drips from the ceiling
  for (let k = 0; k < 8; k++) {
    const ph = (t * 3 + k * 211) % 700, x = -400 + ((k * 337) % 2200);
    if (ph < 560) ell(c, x, -40 + ph, 1.6, 3, 'rgba(200,225,240,.7)');
    else { c.globalAlpha = 1 - (ph - 560) / 140; c.strokeStyle = 'rgba(200,225,240,.7)'; c.lineWidth = 1; c.beginPath(); c.ellipse(x, 520, (ph - 560) * 0.15, (ph - 560) * 0.04, 0, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1; }
  }
  // a few bats flutter past now and then
  for (let k = 0; k < 3; k++) {
    const x = ((t * 2.4 + k * 70) % 4200) - 700, y = 40 + k * 26 + Math.sin(t * 0.08 + k) * 18, fl = Math.sin(t * 0.6 + k * 2) * 6;
    if (x < -600 || x > 1900) continue;
    c.fillStyle = '#120d08'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 8, y - 6 - fl, x - 16, y - fl); c.quadraticCurveTo(x - 8, y - 1, x, y + 3);
    c.quadraticCurveTo(x + 8, y - 1, x + 16, y - fl); c.quadraticCurveTo(x + 8, y - 6 - fl, x, y); c.fill();
  }
}
STAGES.push({
  id: 'caves', name: 'Mergelgrotten', sub: 'The marl caves under the Sint-Pietersberg', weather: 'dust', grav: 1, bg: bgCaves, dyn: dynCaves,
  main: { x1: 260, x2: 1020, y: 500, bottom: 595, solid: true }, plats: [{ x1: 330, x2: 500, y: 385 }, { x1: 780, x2: 950, y: 385 }, { x1: 560, x2: 720, y: 272 }],
  look: { plat: '#a8966a', platTop: '#e3d6b0', lights: false }
});
{ const s = STAGES[STAGES.length - 1]; s.all = [s.main, ...s.plats]; s.blast = BLAST; s.cx = (s.main.x1 + s.main.x2) / 2; }
BODY.caves = { blocks: ['#d8c79a', '#cbb98a', '#e2d3a8'], mortar: '#9c8a62', top: 'sand' };

// ---------------- Helpoort: the oldest city gate of the Netherlands, in autumn ----------------
const AUTUMN = ['#d9582b', '#e8913a', '#f2c14e', '#b8432a', '#9c6b2f'];
function autumnTree(c, x, base, s, R) {
  line(c, x, base, x + (R() - 0.5) * 10, base - 90 * s, '#4a3222', 12 * s);
  for (let i = 0; i < 34; i++) {
    const a = R() * Math.PI * 2, d = R() * 58 * s;
    c.globalAlpha = 0.75 + R() * 0.25; ell(c, x + Math.cos(a) * d * 1.2, base - 110 * s + Math.sin(a) * d * 0.8, (12 + R() * 14) * s, (10 + R() * 12) * s, AUTUMN[Math.floor(R() * 5)]);
  }
  c.globalAlpha = 1;
}
function gateTower(c, x, top, base, w) {
  c.fillStyle = lg(c, x, 0, x + w, 0, [[0, '#9f9172'], [0.35, '#dccca4'], [1, '#8f8266']]); c.fillRect(x, top, w, base - top);
  c.fillStyle = 'rgba(70,80,90,.55)'; c.fillRect(x, top + 70, w, 12); c.fillRect(x, top + 190, w, 12); // bands of blue-grey Namur stone
  c.strokeStyle = 'rgba(80,70,55,.25)'; c.lineWidth = 1; for (let yy = top + 16; yy < base; yy += 16) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); }
  c.fillStyle = '#2d2620'; c.beginPath(); c.roundRect(x + w / 2 - 5, top + 110, 10, 22, [5, 5, 0, 0]); c.fill();
  c.fillStyle = lg(c, x - 6, 0, x + w + 6, 0, [[0, '#3c4650'], [0.4, '#66727e'], [1, '#2f3740']]);
  c.beginPath(); c.moveTo(x - 6, top + 2); c.lineTo(x + w / 2, top - 92); c.lineTo(x + w + 6, top + 2); c.closePath(); c.fill();
}
function bgHelpoort(c) {
  const R = rng(1229);
  c.fillStyle = lg(c, 0, -200, 0, 520, [[0, '#7fa7cf'], [0.55, '#f3c9a0'], [1, '#f6dcb8']]); c.fillRect(-560, -200, 2400, 1000);
  c.fillStyle = rg(c, 1100, 170, 10, 380, [[0, 'rgba(255,236,200,.9)'], [1, 'rgba(255,220,180,0)']]); c.fillRect(-560, -200, 2400, 1000);
  clouds(c, R, 8, -170, 140, 'rgba(255,245,235,.85)', 'rgba(210,170,150,.45)');
  blurred(c, 2.5, c => { // the old town behind the wall
    for (let x = -560; x < 1840; x += 64) {
      const h = 50 + R() * 60; c.fillStyle = R() < 0.5 ? '#b9a59a' : '#a8958c'; c.fillRect(x, 420 - h, 60, h);
      c.fillStyle = '#7d6a66'; c.beginPath(); c.moveTo(x - 2, 420 - h); c.lineTo(x + 30, 420 - h - 30); c.lineTo(x + 62, 420 - h); c.fill();
    }
    c.fillStyle = '#8f7f78'; c.fillRect(180, 200, 46, 220); c.beginPath(); c.moveTo(176, 200); c.lineTo(203, 110); c.lineTo(230, 200); c.fill();
  });
  haze(c, 250, 470, 'rgba(246,210,180,.5)');
  blurred(c, 1.8, c => { for (let k = 0; k < 12; k++) autumnTree(c, -540 + k * 210 + R() * 60, 420, 0.7 + R() * 0.2, R); });
  // the city wall with battlements
  c.fillStyle = lg(c, 0, 380, 0, 480, [[0, '#d4c49c'], [1, '#a89874']]); c.fillRect(-560, 380, 2400, 100);
  for (let x = -560; x < 1840; x += 30) { c.fillStyle = '#c9b990'; c.fillRect(x, 366, 18, 16); }
  c.fillStyle = 'rgba(90,80,60,.18)'; for (let yy = 392; yy < 480; yy += 15) for (let xx = -560 + ((yy / 15) % 2) * 18; xx < 1840; xx += 36) c.fillRect(xx, yy, 34, 1.4);
  // the Helpoort: a gatehouse between two round towers with pointed slate roofs
  c.fillStyle = lg(c, 0, 230, 0, 480, [[0, '#dccca4'], [1, '#b5a581']]); c.fillRect(560, 230, 160, 250);
  c.fillStyle = 'rgba(70,80,90,.55)'; c.fillRect(560, 300, 160, 12);
  c.fillStyle = lg(c, 0, 170, 0, 232, [[0, '#66727e'], [1, '#3c4650']]); c.beginPath(); c.moveTo(552, 232); c.lineTo(728, 232); c.lineTo(696, 176); c.lineTo(584, 176); c.fill();
  c.fillStyle = '#2a221c'; c.beginPath(); c.moveTo(605, 480); c.lineTo(605, 410); c.arc(640, 410, 35, Math.PI, 0); c.lineTo(675, 480); c.fill();
  [[596, 330], [668, 330]].forEach(([wx, wy]) => { c.fillStyle = '#2d2620'; c.beginPath(); c.roundRect(wx, wy, 16, 26, [8, 8, 0, 0]); c.fill(); });
  gateTower(c, 486, 200, 480, 78); gateTower(c, 716, 200, 480, 78);
  // trees in front, grass with fallen leaves, and the little river Jeker
  for (let k = 0; k < 5; k++) autumnTree(c, [-420, -120, 1400, 1640, 1080][k], 490, 1 + R() * 0.3, R);
  c.fillStyle = lg(c, 0, 480, 0, 800, [[0, '#9aa656'], [1, '#6f7a3c']]); c.fillRect(-560, 480, 2400, 320);
  for (let i = 0; i < 450; i++) { c.globalAlpha = 0.6 + R() * 0.4; ell(c, -560 + R() * 2400, 490 + R() * 300, 3 + R() * 3, 1.6 + R() * 1.4, AUTUMN[Math.floor(R() * 5)], R() * 3); }
  c.globalAlpha = 1;
  c.fillStyle = lg(c, 0, 600, 0, 660, [[0, '#7fb0c8'], [1, '#4f7f98']]); c.fillRect(-560, 604, 2400, 52);
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; for (let i = 0; i < 60; i++) { const x = -560 + R() * 2400, y = 612 + R() * 36; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 18 + R() * 20, y); c.stroke(); }
}
function dynHelpoort(c, t) {
  // the Maastricht flag (red with a white star) waving on top of a tower
  const fx0 = 525, fy0 = 108;
  line(c, fx0, fy0, fx0, fy0 - 50, '#3a3a3a', 2.5);
  c.fillStyle = '#d62828'; c.beginPath(); c.moveTo(fx0, fy0 - 50);
  for (let i = 0; i <= 8; i++) c.lineTo(fx0 + i * 5, fy0 - 50 + Math.sin(t * 0.12 - i * 0.6) * 2.5);
  for (let i = 8; i >= 0; i--) c.lineTo(fx0 + i * 5, fy0 - 28 + Math.sin(t * 0.12 - i * 0.6) * 2.5);
  c.fill(); celStarIfAny(c, fx0 + 14, fy0 - 39 + Math.sin(t * 0.12 - 1.7) * 2.5);
  // ducks paddling down the Jeker
  for (let k = 0; k < 3; k++) {
    const x = ((t * 0.45 + k * 820) % 2700) - 650, y = 622 + (k % 2) * 16 + Math.sin(t * 0.05 + k) * 1.5;
    ell(c, x, y, 12, 6, k === 1 ? '#8a6a4a' : '#7a6248'); ell(c, x + 10, y - 7, 5, 5, k === 1 ? '#8a6a4a' : '#2e6b3a'); poly(c, [[x + 14, y - 8], [x + 20, y - 6.5], [x + 14, y - 5]], '#f4a300');
    ell(c, x + 11, y - 8, 1, 1, '#111'); c.globalAlpha = 0.35; ell(c, x - 16, y + 4, 6, 1.2, '#ffffff'); c.globalAlpha = 1;
  }
  // birds
  for (let k = 0; k < 4; k++) {
    const x = ((t * 1.1 + k * 300) % 2800) - 700, y = 20 + k * 22 + Math.sin(t * 0.03 + k) * 10, w = Math.sin(t * 0.25 + k) * 4;
    c.strokeStyle = '#4a3a3a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 7, y - w); c.quadraticCurveTo(x - 3, y - 3, x, y); c.quadraticCurveTo(x + 3, y - 3, x + 7, y - w); c.stroke();
  }
}
function celStarIfAny(c, x, y) { // the white star on the flag (uses Celeste's star shape)
  if (typeof celStar === 'function') celStar(c, x, y, 5, '#ffffff', 0); else ell(c, x, y, 4, 4, '#ffffff');
}
STAGES.push({
  id: 'helpoort', name: 'Helpoort', sub: 'The oldest city gate of the Netherlands, in autumn', weather: 'leaves', grav: 1, bg: bgHelpoort, dyn: dynHelpoort,
  main: { x1: 250, x2: 1030, y: 505, bottom: 595, solid: true }, plats: [{ x1: 330, x2: 510, y: 390 }, { x1: 770, x2: 950, y: 390 }, { x1: 560, x2: 720, y: 272 }],
  look: { plat: '#7a6a58', platTop: '#d9c9a2', lights: false }
});
{ const s = STAGES[STAGES.length - 1]; s.all = [s.main, ...s.plats]; s.blast = BLAST; s.cx = (s.main.x1 + s.main.x2) / 2; }
BODY.helpoort = { blocks: ['#cdbb94', '#b9a983', '#d8c9a2'], mortar: '#7f735f', top: 'cobble' };

// ---------------- Club Iglo Disco: party night at the MPC clubhouse ----------------
const DISCO = ['#ff4fd8', '#4cc9f0', '#ffd23f', '#9b5de5', '#72efdd'];
function neon(c, txt, x, y, size, col) {
  c.save(); c.font = `bold ${size}px "Cooper Black", Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.shadowColor = col; c.shadowBlur = 28; c.strokeStyle = col; c.lineWidth = size * 0.06; c.strokeText(txt, x, y);
  c.shadowBlur = 0; c.strokeStyle = '#ffffff'; c.lineWidth = size * 0.02; c.strokeText(txt, x, y); c.restore();
}
function bgDisco(c) {
  const R = rng(777);
  c.fillStyle = lg(c, 0, -200, 0, 800, [[0, '#120a24'], [0.6, '#2a1450'], [1, '#120a24']]); c.fillRect(-560, -200, 2400, 1000);
  for (let x = -560; x < 1840; x += 120) { c.fillStyle = 'rgba(255,255,255,.035)'; c.fillRect(x, -200, 60, 680); }
  neon(c, 'MPC', 640, 60, 110, '#ff4fd8'); neon(c, 'CLUB IGLO', 640, 140, 34, '#4cc9f0');
  // neon penguins on the walls
  [[60, 200], [1220, 200]].forEach(([x, y]) => {
    c.save(); c.shadowColor = '#4cc9f0'; c.shadowBlur = 20; c.strokeStyle = '#8fe3ff'; c.lineWidth = 4;
    c.beginPath(); c.ellipse(x, y + 40, 32, 46, 0, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(x, y - 20, 24, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#ffd23f'; c.beginPath(); c.moveTo(x + 20, y - 20); c.lineTo(x + 34, y - 16); c.lineTo(x + 20, y - 12); c.stroke(); c.restore();
  });
  // big speaker stacks at the sides
  [[-420, 200], [-260, 280], [1440, 200], [1600, 280]].forEach(([x, y]) => {
    c.fillStyle = '#0d0818'; c.beginPath(); c.roundRect(x, y, 140, 480 - y, 8); c.fill();
    for (let yy = y + 20; yy < 440; yy += 90) { ell(c, x + 70, yy + 36, 40, 40, '#241a3a'); ell(c, x + 70, yy + 36, 16, 16, '#3a2d5a'); }
  });
  // DJ booth in the middle
  c.fillStyle = lg(c, 0, 290, 0, 480, [[0, '#2f2350'], [1, '#160f2a']]); c.fillRect(540, 300, 200, 180);
  for (let k = 0; k < 6; k++) { c.fillStyle = DISCO[k % 5]; c.globalAlpha = 0.6; c.fillRect(552 + k * 31, 330, 22, 6); } c.globalAlpha = 1;
  c.fillStyle = lg(c, 0, 480, 0, 800, [[0, '#1c1236'], [1, '#07040e']]); c.fillRect(-560, 480, 2400, 320);
  for (let i = 0; i < 80; i++) { c.fillStyle = DISCO[Math.floor(R() * 5)]; c.globalAlpha = 0.08 + R() * 0.1; c.fillRect(-560 + R() * 2400, 520 + R() * 260, 40 + R() * 80, 2); }
  c.globalAlpha = 1;
}
function dynDisco(c, t) {
  // sweeping spotlights
  [[100, 0], [420, 1], [860, 2], [1180, 3]].forEach(([x, k]) => {
    const a = Math.sin(t * 0.012 + k * 1.3) * 0.6, L = 900;
    c.globalAlpha = 0.11; c.fillStyle = DISCO[k];
    c.beginPath(); c.moveTo(x, -160); c.lineTo(x + Math.sin(a - 0.12) * L, -160 + Math.cos(a - 0.12) * L); c.lineTo(x + Math.sin(a + 0.12) * L, -160 + Math.cos(a + 0.12) * L); c.closePath(); c.fill();
  });
  c.globalAlpha = 1;
  // light specks from the disco ball moving over the walls
  for (let k = 0; k < 34; k++) {
    const x = ((k * 137 + t * 1.4) % 2400) - 560, y = ((k * 89) % 560) - 120;
    c.globalAlpha = 0.55; ell(c, x, y, 3, 2, DISCO[(k + (t >> 4)) % 5]);
  }
  c.globalAlpha = 1;
  // the disco ball
  const bx = 640, by = -70;
  line(c, bx, -200, bx, by - 40, '#888', 2);
  ell(c, bx, by, 40, 40, '#9aa3b5');
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
    const x = bx + j * 10.5, y = by + i * 10.5; if ((x - bx) ** 2 + (y - by) ** 2 > 34 * 34) continue;
    c.fillStyle = (i * 7 + j * 3 + (t >> 3)) % 5 === 0 ? '#ffffff' : (i + j) % 2 ? '#c8cfdc' : '#7b8496'; c.fillRect(x - 4.5, y - 4.5, 9, 9);
  }
  // the crowd of penguins bobbing to the beat (120 beats per minute = every 30 frames)
  for (let k = 0; k < 26; k++) {
    const x = -540 + k * 92 + (k % 2) * 30; if (x > 470 && x < 810) continue;
    const bob = Math.abs(Math.sin((t + k * 7) * Math.PI / 30)) * 6, y = 486 - bob;
    ell(c, x, y - 20, 17, 24, '#0a0614'); ell(c, x, y - 52, 13, 12, '#0a0614');
    c.globalAlpha = 0.5; c.strokeStyle = DISCO[k % 5]; c.lineWidth = 2; c.beginPath(); c.arc(x, y - 52, 13, Math.PI * 1.1, Math.PI * 1.7); c.stroke(); c.globalAlpha = 1;
    if (k % 3 === 0) line(c, x + 12, y - 30, x + 22, y - 60 - bob, '#0a0614', 5); // a flipper in the air
  }
}
// the dance floor on top of the stage lights up to the beat
function foreDisco(c, t) {
  const m = STAGE.main, beat = Math.floor(t / 30), n = Math.floor((m.x2 - m.x1) / 40);
  for (let i = 0; i < n; i++) {
    const on = (i + beat) % 3 !== 0;
    c.globalAlpha = on ? 0.55 : 0.18; c.fillStyle = DISCO[(i * 2 + beat) % 5];
    c.fillRect(m.x1 + i * 40 + 2, m.y - 8, 36, 9);
  }
  c.globalAlpha = 1;
}
STAGES.push({
  id: 'disco', name: 'Club Iglo Disco', sub: 'Party night at the MPC clubhouse: the floor lights up!', weather: 'none', grav: 1, bg: bgDisco, dyn: dynDisco, fore: foreDisco,
  main: { x1: 250, x2: 1030, y: 505, bottom: 595, solid: true }, plats: [{ x1: 300, x2: 460, y: 395 }, { x1: 820, x2: 980, y: 395 }, { x1: 540, x2: 740, y: 290 }],
  look: { plat: '#2a2340', platTop: '#ff4fd8', lights: true }
});
{ const s = STAGES[STAGES.length - 1]; s.all = [s.main, ...s.plats]; s.blast = BLAST; s.cx = (s.main.x1 + s.main.x2) / 2; }
BODY.disco = { blocks: ['#3a2f5a', '#2f2650', '#463a6a'], mortar: '#1a1530', top: 'wood' };

// ---------------- new weather: falling autumn leaves and cave dust ----------------
{
  const base = drawWeather;
  drawWeather = function (c, t, kind) {
    if (kind !== 'leaves' && kind !== 'dust') return base(c, t, kind);
    const n = typeof WX_STEPS === 'number' ? Math.min(4, WX_STEPS) : 1;
    for (const f of flakes) {
      if (kind === 'leaves') { f.y += f.s * 0.9 * n; f.x += Math.sin(t * 0.015 + f.p) * 1.2 * n; }
      else { f.y += f.s * 0.12 * n; f.x += Math.sin(t * 0.008 + f.p) * 0.25 * n; }
      if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
      if (kind === 'leaves') ell(c, f.x, f.y, f.r * 2.2, f.r * 1.1, AUTUMN[Math.floor(f.p * 10) % 5], t * 0.03 + f.p);
      else { c.globalAlpha = 0.35; ell(c, f.x, f.y, f.r * 0.7, f.r * 0.7, '#ffe6b0'); c.globalAlpha = 1; }
    }
  };
}


;// ==================== stages3.js ====================
// ===== Four more stages: Maas Riverboat, Station Maastricht, MPC Space Station and Eerweer's Rooftops =====

// ---------------- Maas Riverboat: on the deck of a tour boat on the Maas ----------------
function bgRiver(c) {
  const R = rng(3131);
  c.fillStyle = lg(c, 0, -200, 0, 430, [[0, '#6fa8dc'], [0.7, '#cfe3f2'], [1, '#f4e6cf']]); c.fillRect(-560, -200, 2400, 1000);
  clouds(c, R, 9, -170, 150, 'rgba(255,255,255,.9)', 'rgba(170,190,215,.45)');
  // the far bank: the old town with the towers of Sint Servaas and Sint Jan
  blurred(c, 2, c => {
    c.fillStyle = '#9a9ea8';
    for (let x = -560; x < 1840; x += 52) { const h = 40 + R() * 50; c.fillRect(x, 400 - h, 50, h); c.beginPath(); c.moveTo(x - 2, 400 - h); c.lineTo(x + 25, 400 - h - 24); c.lineTo(x + 52, 400 - h); c.fill(); }
    c.fillStyle = '#8c909a'; c.fillRect(300, 230, 60, 170); c.beginPath(); c.moveTo(296, 230); c.lineTo(330, 150); c.lineTo(364, 230); c.fill(); // Sint Servaas
    c.fillStyle = '#b5675a'; c.fillRect(420, 210, 40, 190); c.beginPath(); c.moveTo(416, 210); c.lineTo(440, 120); c.lineTo(464, 210); c.fill(); // Sint Jan, red
    c.fillStyle = '#8f8a80'; for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(1000 + k * 90, 400, 40, Math.PI, 0); c.lineTo(1040 + k * 90, 412); c.lineTo(960 + k * 90, 412); c.fill(); } // a bridge
    c.fillRect(950, 352, 820, 14);
  });
  c.fillStyle = '#6a8f5a'; c.fillRect(-560, 396, 2400, 12);
  // the river
  c.fillStyle = lg(c, 0, 405, 0, 800, [[0, '#5d8fae'], [0.5, '#3f6f8f'], [1, '#2a4f6a']]); c.fillRect(-560, 405, 2400, 400);
  for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,255,255,${0.08 + R() * 0.12})`; c.fillRect(-560 + R() * 2400, 410 + R() * 380, 20 + R() * 50, 1.5); }
}
function dynRiver(c, t) {
  // ripples drifting past (the boat is moving)
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2;
  for (let k = 0; k < 26; k++) { const x = 1840 - ((t * 1.6 + k * 97) % 2400), y = 430 + (k * 53) % 330; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 15, y - 4, x + 30, y); c.stroke(); }
  // seagulls
  for (let k = 0; k < 3; k++) {
    const x = ((t * 0.9 + k * 600) % 2600) - 600, y = 60 + k * 40 + Math.sin(t * 0.03 + k) * 14, w = Math.sin(t * 0.2 + k) * 5;
    c.strokeStyle = '#fafafa'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 9, y - w); c.quadraticCurveTo(x - 4, y - 4, x, y); c.quadraticCurveTo(x + 4, y - 4, x + 9, y - w); c.stroke();
  }
}
// the boat hull over the stage, and the cabin under the roof platform
function foreRiver(c, t) {
  const m = STAGE.main, [cab, top] = STAGE.plats, x1 = m.x1 - 40, x2 = m.x2 + 70, bob = Math.sin(t * 0.03) * 1.5;
  c.save(); c.translate(0, bob);
  c.fillStyle = lg(c, 0, m.y, 0, m.bottom + 40, [[0, '#f6f3ea'], [0.55, '#e4ddcc'], [0.56, '#1f4e79'], [1, '#163a5c']]);
  c.beginPath(); c.moveTo(x1, m.y - 2); c.lineTo(x2, m.y - 2); c.quadraticCurveTo(x2 + 10, m.y + 40, x2 - 60, m.bottom + 30); c.lineTo(x1 + 30, m.bottom + 30); c.quadraticCurveTo(x1 - 6, m.y + 50, x1, m.y - 2); c.fill();
  c.fillStyle = '#c0392b'; c.fillRect(x1 + 4, m.y + 4, x2 - x1 - 10, 5);
  for (let x = x1 + 60; x < x2 - 60; x += 70) { ell(c, x, m.y + 30, 7, 7, '#1d2340'); ell(c, x, m.y + 30, 5, 5, '#9fd3ee'); }
  c.strokeStyle = '#f4f4f4'; c.lineWidth = 6; c.beginPath(); c.arc(x2 - 90, m.y + 32, 11, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = '#e63946'; c.lineWidth = 6; c.setLineDash([8, 9]); c.beginPath(); c.arc(x2 - 90, m.y + 32, 11, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#ffffff'; c.font = 'bold 14px Georgia, serif'; c.textAlign = 'left'; c.fillText('MPC  MAASPRINSES', x1 + 40, m.y + 58);
  // railing
  c.strokeStyle = '#8a8f98'; c.lineWidth = 2; c.beginPath(); c.moveTo(x1 + 4, m.y - 18); c.lineTo(cab.x1 - 20, m.y - 18); c.moveTo(cab.x2 + 20, m.y - 18); c.lineTo(x2 - 6, m.y - 18); c.stroke();
  for (let x = x1 + 10; x < x2; x += 26) if (x < cab.x1 - 20 || x > cab.x2 + 20) line(c, x, m.y - 18, x, m.y - 2, '#8a8f98', 1.5);
  // cabin with windows, and the little wheelhouse on top
  c.fillStyle = '#f6f3ea'; c.fillRect(cab.x1 + 14, cab.y + 8, cab.x2 - cab.x1 - 28, m.y - cab.y - 8);
  for (let x = cab.x1 + 30; x < cab.x2 - 40; x += 46) { c.fillStyle = '#2a4f6a'; c.beginPath(); c.roundRect(x, cab.y + 26, 30, 30, 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + 4, cab.y + 30, 6, 22); }
  c.fillStyle = '#f6f3ea'; c.fillRect(top.x1 + 12, top.y + 8, top.x2 - top.x1 - 24, cab.y - top.y - 8);
  c.fillStyle = '#2a4f6a'; c.fillRect(top.x1 + 22, top.y + 22, top.x2 - top.x1 - 44, 26);
  // flag on the stern
  line(c, x2 - 30, m.y - 2, x2 - 30, m.y - 70, '#5a5f68', 2.5);
  c.fillStyle = '#d62828'; c.beginPath(); c.moveTo(x2 - 30, m.y - 70); for (let i = 0; i <= 6; i++) c.lineTo(x2 - 30 + i * 6, m.y - 70 + Math.sin(t * 0.15 - i * 0.7) * 2); for (let i = 6; i >= 0; i--) c.lineTo(x2 - 30 + i * 6, m.y - 52 + Math.sin(t * 0.15 - i * 0.7) * 2); c.fill();
  c.restore();
}
STAGES.push({
  id: 'riverboat', name: 'Maas Riverboat', sub: 'A boat trip down the Maas, past the old town', weather: 'none', grav: 1, bg: bgRiver, dyn: dynRiver, fore: foreRiver,
  main: { x1: 260, x2: 1020, y: 500, bottom: 590, solid: true }, plats: [{ x1: 470, x2: 810, y: 392 }, { x1: 575, x2: 705, y: 285 }],
  look: { plat: '#1f4e79', platTop: '#f6f3ea', lights: false }
});
{ const s = STAGES[STAGES.length - 1]; s.all = [s.main, ...s.plats]; s.blast = BLAST; s.cx = (s.main.x1 + s.main.x2) / 2; }
BODY.riverboat = { blocks: ['#e4ddcc', '#d8d0bd', '#efe9da'], mortar: '#b9b09a', top: 'wood' };

// ---------------- Station Maastricht: a night platform with trains rushing past ----------------
function bgStation(c) {
  const R = rng(1913);
  c.fillStyle = lg(c, 0, -200, 0, 500, [[0, '#0b1230'], [0.7, '#24305e'], [1, '#3d3a5e']]); c.fillRect(-560, -200, 2400, 1000);
  for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + R() * 0.6})`; c.fillRect(-560 + R() * 2400, -200 + R() * 400, 1.5, 1.5); }
  // the old brick station building with big arched windows and a clock tower
  c.fillStyle = lg(c, 0, 160, 0, 420, [[0, '#8a4a3a'], [1, '#5e3026']]); c.fillRect(-200, 200, 1680, 220);
  c.fillRect(560, 60, 160, 160); c.beginPath(); c.moveTo(550, 62); c.lineTo(640, 0); c.lineTo(730, 62); c.fillStyle = '#3a4048'; c.fill();
  for (let x = -170; x < 1460; x += 110) { if (x > 520 && x < 740) continue; c.fillStyle = '#ffd98a'; c.beginPath(); c.moveTo(x, 400); c.lineTo(x, 280); c.arc(x + 35, 280, 35, Math.PI, 0); c.lineTo(x + 70, 400); c.fill(); c.strokeStyle = '#5e3026'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 35, 245); c.lineTo(x + 35, 400); c.moveTo(x, 330); c.lineTo(x + 70, 330); c.stroke(); }
  c.fillStyle = 'rgba(255,217,138,.25)'; c.fillRect(-200, 200, 1680, 220);
  c.fillStyle = '#d9c9a2'; c.fillRect(-200, 196, 1680, 8); c.fillRect(556, 216, 168, 6);
  c.fillStyle = '#f4f0e6'; c.beginPath(); c.arc(640, 130, 38, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#2a2e36'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#2a2e36'; c.font = 'bold 22px Georgia, serif'; c.textAlign = 'center'; c.fillText('MAASTRICHT', 640, 245);
  // the track bed and rails in front of the building
  c.fillStyle = '#2d2a30'; c.fillRect(-560, 420, 2400, 80); c.fillStyle = '#5a5560'; for (let x = -560; x < 1840; x += 22) c.fillRect(x, 452, 12, 26);
  c.fillStyle = '#b9bfc8'; c.fillRect(-560, 450, 2400, 3); c.fillRect(-560, 470, 2400, 3);
  c.fillStyle = lg(c, 0, 500, 0, 800, [[0, '#4a4650'], [1, '#1c1a22']]); c.fillRect(-560, 500, 2400, 300);
}
function dynStation(c, t) {
  // the clock
  const mins = (t / 60) % 60, hrs = (t / 3600 + 10) % 12;
  line(c, 640, 130, 640 + Math.sin(mins / 60 * Math.PI * 2) * 30, 130 - Math.cos(mins / 60 * Math.PI * 2) * 30, '#2a2e36', 2.5);
  line(c, 640, 130, 640 + Math.sin(hrs / 12 * Math.PI * 2) * 20, 130 - Math.cos(hrs / 12 * Math.PI * 2) * 20, '#2a2e36', 4);
  // a train rushes past every 12 seconds
  const ph = t % 720;
  if (ph < 200) {
    const x = 2000 - ph * 22;
    for (let k = 0; k < 6; k++) {
      const cx2 = x + k * 330; if (cx2 > 1900 || cx2 < -900) continue;
      c.fillStyle = k === 0 ? '#ffd200' : '#f4f4f4'; c.beginPath(); c.roundRect(cx2, 360, 320, 94, k === 0 ? [40, 6, 6, 6] : 6); c.fill();
      c.fillStyle = '#1d4fa0'; c.fillRect(cx2, 420, 320, 12);
      for (let w = 0; w < 6; w++) { c.fillStyle = '#ffeaa0'; c.fillRect(cx2 + 24 + w * 48, 376, 34, 26); }
    }
  } else if (ph > 640 && frame % 40 < 20) { c.fillStyle = '#ff3b3b'; ell(c, 140, 300, 7, 7, '#ff3b3b'); ell(c, 1140, 300, 7, 7, '#ff3b3b'); }
  // platform lamps
  for (let k = 0; k < 7; k++) { const x = -360 + k * 340; line(c, x, 520, x, 400, '#2a2e36', 4); c.fillStyle = rg(c, x, 400, 2, 70, [[0, 'rgba(255,230,160,.6)'], [1, 'rgba(255,230,160,0)']]); c.fillRect(x - 70, 330, 140, 140); ell(c, x, 400, 7, 5, '#fff2c4'); }
}
STAGES.push({
  id: 'station', name: 'Station Maastricht', sub: 'A night platform: trains rush past every few seconds', weather: 'none', grav: 1, bg: bgStation, dyn: dynStation,
  main: { x1: 250, x2: 1030, y: 505, bottom: 595, solid: true }, plats: [{ x1: 300, x2: 480, y: 392 }, { x1: 800, x2: 980, y: 392 }, { x1: 540, x2: 740, y: 278 }],
  look: { plat: '#2f5d3a', platTop: '#c9cfd8', lights: true }
});
{ const s = STAGES[STAGES.length - 1]; s.all = [s.main, ...s.plats]; s.blast = BLAST; s.cx = (s.main.x1 + s.main.x2) / 2; }
BODY.station = { blocks: ['#9a9aa0', '#8b8b92', '#a8a8ae'], mortar: '#5f5f66', top: 'cobble' };

// ---------------- MPC Space Station: in orbit, with low gravity ----------------
function bgSpace(c) {
  const R = rng(4004);
  c.fillStyle = lg(c, 0, -200, 0, 800, [[0, '#04030c'], [1, '#0f1330']]); c.fillRect(-560, -200, 2400, 1000);
  for (let i = 0; i < 500; i++) { const s = R(); c.fillStyle = `rgba(255,255,255,${0.3 + s * 0.7})`; c.fillRect(-560 + R() * 2400, -200 + R() * 1000, s * 2.4, s * 2.4); }
  c.fillStyle = rg(c, 1300, 60, 10, 500, [[0, 'rgba(155,93,229,.35)'], [1, 'rgba(155,93,229,0)']]); c.fillRect(-560, -200, 2400, 1000);
  c.fillStyle = rg(c, 0, 0, 10, 450, [[0, 'rgba(76,201,240,.25)'], [1, 'rgba(76,201,240,0)']]); c.fillRect(-560, -200, 2400, 1000);
  // the Earth far below, with Europe and a little dot for Maastricht
  c.fillStyle = rg(c, 640, 1500, 900, 1080, [[0, '#2a6fdb'], [0.97, '#4cc9f0'], [1, 'rgba(76,201,240,0)']]); c.beginPath(); c.arc(640, 1500, 1080, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#3f8f4a'; c.beginPath(); c.ellipse(560, 470, 160, 40, -0.1, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(820, 500, 120, 30, 0.15, 0, Math.PI * 2); c.fill();
  ell(c, 600, 462, 3, 3, '#ffd23f');
  c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.ellipse(200 + R() * 900, 480 + R() * 120, 60 + R() * 80, 8, R() * 0.4 - 0.2, 0, Math.PI * 2); c.fill(); }
  // the moon
  ell(c, 1450, -60, 70, 70, '#d9d9e0'); ell(c, 1425, -80, 14, 12, '#bcbcc6'); ell(c, 1470, -40, 10, 9, '#bcbcc6'); ell(c, 1480, -90, 7, 6, '#bcbcc6');
  // big station modules in the background
  c.fillStyle = '#4a5160'; c.fillRect(-460, 280, 600, 90); c.fillRect(1140, 280, 600, 90);
  c.fillStyle = '#2a4f8f'; for (let k = 0; k < 6; k++) { c.fillRect(-440 + k * 96, 180, 80, 90); c.fillRect(1160 + k * 96, 380, 80, 90); }
}
function dynSpace(c, t) {
  // twinkling stars
  for (let k = 0; k < 30; k++) { const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.03 + k * 1.7)); c.globalAlpha = a; ell(c, ((k * 211) % 2400) - 560, ((k * 137) % 600) - 180, 1.6, 1.6, '#ffffff'); }
  c.globalAlpha = 1;
  // a satellite drifting by
  const sx = ((t * 0.5) % 2800) - 700, sy = 40 + Math.sin(t * 0.01) * 20;
  c.save(); c.translate(sx, sy); c.rotate(t * 0.01); c.fillStyle = '#c9ced6'; c.fillRect(-8, -6, 16, 12); c.fillStyle = '#2a4f8f'; c.fillRect(-34, -4, 22, 8); c.fillRect(12, -4, 22, 8); c.restore();
  // a shooting star now and then
  const ph = t % 400;
  if (ph < 30) { const x = 1500 - ph * 30, y = -150 + ph * 12; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 60, y - 24); c.stroke(); }
  // blinking lights on the station
  [[300, 470], [980, 470], [640, 190]].forEach(([x, y], k) => { if ((t + k * 20) % 60 < 30) ell(c, x, y, 4, 4, k % 2 ? '#ff3b3b' : '#72efdd'); });
}
// solar-panel platforms
{
  const base = drawPlat;
  drawPlat = function (c, p, t, L) {
    if (!L.solar) return base(c, p, t, L);
    const w = p.x2 - p.x1;
    c.fillStyle = '#c9ced6'; c.fillRect(p.x1 - 4, p.y - 4, w + 8, 6);
    c.fillStyle = lg(c, 0, p.y, 0, p.y + 14, [[0, '#2a4f8f'], [1, '#16305a']]); c.fillRect(p.x1, p.y + 2, w, 12);
    c.strokeStyle = 'rgba(160,200,255,.45)'; c.lineWidth = 1; for (let x = p.x1 + 14; x < p.x2; x += 14) { c.beginPath(); c.moveTo(x, p.y + 2); c.lineTo(x, p.y + 14); c.stroke(); }
    c.beginPath(); c.moveTo(p.x1, p.y + 8); c.lineTo(p.x2, p.y + 8); c.stroke();
  };
}
STAGES.push({
  id: 'space', name: 'MPC Space Station', sub: 'In orbit above Maastricht: low gravity, huge jumps', weather: 'none', grav: 0.62, bg: bgSpace, dyn: dynSpace,
  main: { x1: 290, x2: 990, y: 495, bottom: 590, solid: true }, plats: [{ x1: 330, x2: 500, y: 370 }, { x1: 780, x2: 950, y: 370 }, { x1: 555, x2: 725, y: 245 }],
  look: { plat: '#2a4f8f', platTop: '#c9ced6', lights: false, solar: true }
});
{ const s = STAGES[STAGES.length - 1]; s.all = [s.main, ...s.plats]; s.blast = BLAST; s.cx = (s.main.x1 + s.main.x2) / 2; }
BODY.space = { blocks: ['#8a909c', '#7d8390', '#9aa0ac'], mortar: '#4a5160', top: 'cobble' };

// ---------------- Eerweer's Rooftops: high above the city at sunset ----------------
function bgRoof(c) {
  const R = rng(5150);
  c.fillStyle = lg(c, 0, -200, 0, 520, [[0, '#2b1e4f'], [0.45, '#b8437a'], [0.75, '#f28c28'], [1, '#ffd166']]); c.fillRect(-560, -200, 2400, 1000);
  ell(c, 900, 380, 90, 90, 'rgba(255,230,160,.9)');
  // three layers of skyline, further ones paler
  [[0.55, '#7a3e6a', 300, 1.4], [0.75, '#5a2d55', 360, 1.9], [1, '#38203f', 420, 2.4]].forEach(([k, col, base, blur]) => blurred(c, blur, c => {
    c.fillStyle = col;
    for (let x = -560; x < 1840; ) {
      const w = 40 + R() * 70, h = (80 + R() * 220) * k; c.fillRect(x, base - h, w, h + 400);
      if (R() < 0.3) { c.fillRect(x + w / 2 - 2, base - h - 30, 4, 30); }
      if (k === 1) for (let wy = base - h + 10; wy < base + 60; wy += 16) for (let wx = x + 6; wx < x + w - 8; wx += 12) if (R() < 0.35) { c.fillStyle = '#ffd166'; c.fillRect(wx, wy, 5, 7); c.fillStyle = col; }
      x += w + 4;
    }
  }));
  c.fillStyle = lg(c, 0, 470, 0, 800, [[0, '#2a1830'], [1, '#120a16']]); c.fillRect(-560, 470, 2400, 330);
}
function dynRoof(c, t) {
  // pigeons and a plane
  for (let k = 0; k < 4; k++) {
    const x = ((t * 0.8 + k * 500) % 2600) - 600, y = 80 + k * 30 + Math.sin(t * 0.04 + k) * 10, w = Math.sin(t * 0.3 + k) * 4;
    c.strokeStyle = '#2b1e4f'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 7, y - w); c.quadraticCurveTo(x - 3, y - 3, x, y); c.quadraticCurveTo(x + 3, y - 3, x + 7, y - w); c.stroke();
  }
  const px = 1900 - ((t * 0.7) % 2800); ell(c, px, -80, 14, 3, '#2b1e4f'); if ((t >> 4) % 2) ell(c, px - 12, -80, 2, 2, '#ff3b3b');
  // blinking antenna lights on the near towers
  [[-300, 120], [140, 90], [1180, 110], [1520, 80]].forEach(([x, y], k) => { line(c, x, y + 120, x, y, '#1a1020', 3); if ((t + k * 25) % 70 < 35) ell(c, x, y, 4, 4, '#ff3b3b'); });
}
// the rooftop in front: an old water tower and air-con units under the platforms
function foreRoof(c, t) {
  const m = STAGE.main, [a, b, top] = STAGE.plats;
  [a, b].forEach(p => {
    c.fillStyle = '#9aa0a8'; c.fillRect(p.x1 + 20, p.y + 10, p.x2 - p.x1 - 40, m.y - p.y - 10);
    for (let k = 0; k < 2; k++) { const fx2 = p.x1 + 50 + k * 70; ell(c, fx2, p.y + 50, 22, 22, '#6a6f78'); c.save(); c.translate(fx2, p.y + 50); c.rotate(t * 0.2 + k); for (let j = 0; j < 3; j++) { c.rotate(Math.PI * 2 / 3); ell(c, 0, -10, 4, 10, '#3a3f48'); } c.restore(); }
  });
  // the water tower holding up the top platform
  [top.x1 + 30, top.x2 - 30].forEach(x => line(c, x, top.y + 60, x, m.y, '#3a2a22', 6));
  line(c, top.x1 + 30, top.y + 130, top.x2 - 30, top.y + 180, '#3a2a22', 3); line(c, top.x2 - 30, top.y + 130, top.x1 + 30, top.y + 180, '#3a2a22', 3);
  c.fillStyle = lg(c, top.x1, 0, top.x2, 0, [[0, '#6b4a35'], [0.5, '#9a6b4a'], [1, '#5a3e2c']]); c.fillRect(top.x1 + 14, top.y + 8, top.x2 - top.x1 - 28, 60);
  c.strokeStyle = '#3a2a22'; c.lineWidth = 2; [24, 44].forEach(dy => { c.beginPath(); c.moveTo(top.x1 + 14, top.y + dy); c.lineTo(top.x2 - 14, top.y + dy); c.stroke(); });
}
STAGES.push({
  id: 'rooftops', name: "Eerweer's Rooftops", sub: 'High above the city at sunset', weather: 'none', grav: 1, bg: bgRoof, dyn: dynRoof, fore: foreRoof,
  main: { x1: 250, x2: 1030, y: 505, bottom: 595, solid: true }, plats: [{ x1: 290, x2: 470, y: 392 }, { x1: 810, x2: 990, y: 392 }, { x1: 560, x2: 720, y: 262 }],
  look: { plat: '#4a4f58', platTop: '#b9bfc8', lights: false }
});
{ const s = STAGES[STAGES.length - 1]; s.all = [s.main, ...s.plats]; s.blast = BLAST; s.cx = (s.main.x1 + s.main.x2) / 2; }
BODY.rooftops = { blocks: ['#8a8f98', '#7d828b', '#9aa0a8'], mortar: '#4a4f58', top: 'cobble' };

