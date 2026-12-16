
;// ==================== victory.js ====================
// ===== Victory screen: the winner gets a spotlight and their own celebration, the others clap behind =====
// Each fighter's celebration (VICTORY in victory2.js) mixes an entrance, a looping victory pose,
// attack poses at set moments, a shower of their own things, an extra effect and a quote.
const VIC = { on: false, t: 0, w: null, losers: [], rain: [], cv: null, last: 0, shown: false };
const V_INTRO = 100; // frames until the stats panel slides in

// ----- movements: return an offset in the fighter's own units (h = fighter height) -----
const vEase = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const VMOVE = {
  stand: () => ({}),
  dropIn: (t, h) => { const k = Math.min(1, t / 26); return t < 26 ? { y: -h * 5 * (1 - k * k), air: true } : { sy: 1 - 0.28 * Math.max(0, 1 - (t - 26) / 10), sx: 1 + 0.2 * Math.max(0, 1 - (t - 26) / 10) }; },
  slideIn: (t, h) => ({ x: -h * 4 * (1 - vEase(t / 34)), run: t < 34 }),
  rollIn: (t, h) => ({ x: -h * 5 * (1 - vEase(t / 40)), rot: t < 40 ? -(1 - vEase(t / 40)) * 14 : 0 }),
  riseUp: (t, h) => ({ y: h * 1.4 * (1 - vEase(t / 40)) }),
  flipIn: (t, h) => { const k = Math.min(1, t / 40); return { y: -Math.sin(k * Math.PI) * h * 1.6, rot: k * Math.PI * 2, air: k < 1 }; },
  spinIn: (t, h) => { const k = Math.min(1, t / 46); return { sx: Math.cos(k * Math.PI * 6), y: -Math.sin(k * Math.PI) * h * 0.5 }; },
  zipIn: (t, h) => ({ x: t < 14 ? h * 8 * (1 - t / 14) : t < 22 ? -h * 0.15 * Math.sin((t - 14) * 1.5) : 0, run: t < 14 }),
  beamIn: (t, h) => ({ y: -h * 3 * (1 - vEase(t / 50)), air: t < 50, alpha: Math.min(1, t / 30) }),
  poofIn: (t) => ({ alpha: t < 12 ? 0 : 1, sx: t < 18 ? 1.3 - (t - 12) * 0.05 : 1 }),
  stretchIn: (t, h) => ({ sy: t < 30 ? 0.3 + vEase(t / 30) * 0.7 + Math.sin(t * 0.5) * 0.08 * (1 - t / 30) : 1 }),
  wobbleIn: (t, h) => ({ y: -h * 3 * (1 - vEase(t / 30)), rot: Math.sin(t * 0.35) * 0.3 * Math.max(0, 1 - t / 70) }),
  // loops (t starts again at 0 after the entrance)
  hop: (t, h) => ({ y: -Math.abs(Math.sin(t * 0.12)) * h * 0.35, air: Math.abs(Math.sin(t * 0.12)) > 0.2 }),
  bigHop: (t, h) => { const k = (t % 70) / 70; return k < 0.45 ? { y: -Math.sin(k / 0.45 * Math.PI) * h * 1.1, air: true, rot: k / 0.45 * Math.PI * 2 } : {}; },
  bob: (t, h) => ({ y: Math.sin(t * 0.06) * h * 0.06 }),
  float: (t, h) => ({ y: -h * 0.3 + Math.sin(t * 0.05) * h * 0.12, rot: Math.sin(t * 0.04) * 0.08, air: true }),
  sway: (t) => ({ rot: Math.sin(t * 0.08) * 0.14 }),
  flex: (t) => { const k = Math.max(0, Math.sin(t * 0.1)); return { sx: 1 + k * 0.1, sy: 1 - k * 0.06 }; },
  spin: (t) => ({ sx: Math.cos(t * 0.15) }),
  shake: (t) => ({ x: Math.sin(t * 2.1) * 2 * (Math.floor(t / 40) % 2) }),
  bow: (t) => { const k = (t % 120) / 120; return { rot: k < 0.5 ? Math.sin(k * 2 * Math.PI) * 0.45 : 0 }; },
  moonwalk: (t, h) => ({ x: Math.sin(t * 0.03) * h * 0.8, run: true }),
  tilt: (t) => ({ rot: Math.sin(t * 0.05) * 0.06, sx: 1 + Math.sin(t * 0.1) * 0.03 }),
  wobble: (t) => ({ rot: Math.sin(t * 0.09) * 0.12 + Math.sin(t * 0.23) * 0.04 }),
  stretch: (t) => ({ sy: 1 + Math.max(0, Math.sin(t * 0.07)) * 0.3, sx: 1 - Math.max(0, Math.sin(t * 0.07)) * 0.1 }),
  snooze: (t, h) => ({ rot: Math.sin(t * 0.03) * 0.08 + 0.12, y: Math.sin(t * 0.03) * h * 0.03 }),
  kick: (t, h) => ({ y: -Math.abs(Math.sin(t * 0.09)) * h * 0.15 })
};

// ----- extra effects, drawn around the winner (wx, wy = feet, S = scale, h = height in screen px) -----
const VFX = {
  none() { },
  spot(c, t, wx, wy, S, h, d) { // a second coloured spotlight
    c.save(); c.globalAlpha = 0.25 + Math.sin(t * 0.1) * 0.08; c.fillStyle = d.accent;
    c.beginPath(); c.moveTo(wx - h * 0.2, -10); c.lineTo(wx + h * 0.2, -10); c.lineTo(wx + h * 0.9, wy + 10); c.lineTo(wx - h * 0.9, wy + 10); c.fill(); c.restore();
  },
  rings(c, t, wx, wy, S, h, d) {
    for (let i = 0; i < 3; i++) { const k = ((t + i * 30) % 90) / 90; c.globalAlpha = (1 - k) * 0.6; c.strokeStyle = d.accent; c.lineWidth = 6; c.beginPath(); c.ellipse(wx, wy, h * (0.3 + k * 1.4), h * (0.08 + k * 0.35), 0, 0, Math.PI * 2); c.stroke(); }
    c.globalAlpha = 1;
  },
  aura(c, t, wx, wy, S, h, d) {
    const g = c.createRadialGradient(wx, wy - h / 2, h * 0.1, wx, wy - h / 2, h * (0.9 + Math.sin(t * 0.2) * 0.08));
    g.addColorStop(0, d.accent + 'aa'); g.addColorStop(1, d.accent + '00'); c.fillStyle = g; c.fillRect(wx - h * 1.2, wy - h * 1.7, h * 2.4, h * 2.2);
  },
  beam(c, t, wx, wy, S, h) { // flying saucer up top
    const y0 = wy - h * 3.3;
    c.save(); c.globalAlpha = 0.28; c.fillStyle = '#b8f25c'; c.beginPath(); c.moveTo(wx - h * 0.25, y0); c.lineTo(wx + h * 0.25, y0); c.lineTo(wx + h * 0.8, wy); c.lineTo(wx - h * 0.8, wy); c.fill(); c.restore();
    c.fillStyle = '#9aa3b5'; c.beginPath(); c.ellipse(wx, y0, h * 0.7, h * 0.16, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(184,242,92,.8)'; c.beginPath(); c.ellipse(wx, y0 - h * 0.1, h * 0.3, h * 0.2, 0, Math.PI, 0); c.fill();
    for (let i = 0; i < 5; i++) { c.fillStyle = (Math.floor(t / 6) + i) % 2 ? '#ffd23f' : '#ff595e'; c.beginPath(); c.arc(wx + (i - 2) * h * 0.25, y0 + h * 0.04, h * 0.04, 0, Math.PI * 2); c.fill(); }
  },
  fireworks(c, t, wx, wy, S, h, d) {
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 37) % 80) / 80, fx = wx + (i - 1) * h * 1.6, fy = wy - h * (2 + i % 2 * 0.6);
      if (k < 0.3) { c.fillStyle = '#fff'; c.beginPath(); c.arc(fx, wy - (wy - fy) * k / 0.3, 4, 0, Math.PI * 2); c.fill(); continue; }
      const r = (k - 0.3) / 0.7; c.globalAlpha = 1 - r;
      for (let j = 0; j < 12; j++) { const a = j / 12 * Math.PI * 2; c.fillStyle = j % 2 ? d.accent : d.color === '#111111' ? '#fff' : d.color; c.beginPath(); c.arc(fx + Math.cos(a) * r * h * 0.7, fy + Math.sin(a) * r * h * 0.7 + r * r * 20, 5 * (1 - r) + 1, 0, Math.PI * 2); c.fill(); }
      c.globalAlpha = 1;
    }
  },
  trophy(c, t, wx, wy, S, h) { // a trophy held up overhead
    const x = wx, y = wy - h * 1.35 + Math.sin(t * 0.1) * 4, s = h * 0.32;
    c.fillStyle = '#f4b41a'; c.strokeStyle = '#1d2340'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x - s * 0.5, y - s); c.lineTo(x + s * 0.5, y - s); c.quadraticCurveTo(x + s * 0.45, y - s * 0.2, x, y - s * 0.1); c.quadraticCurveTo(x - s * 0.45, y - s * 0.2, x - s * 0.5, y - s); c.fill(); c.stroke();
    c.fillRect(x - s * 0.08, y - s * 0.12, s * 0.16, s * 0.3); c.fillRect(x - s * 0.3, y + s * 0.16, s * 0.6, s * 0.14); c.strokeRect(x - s * 0.3, y + s * 0.16, s * 0.6, s * 0.14);
    c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(x - s * 0.3, y - s * 0.9, s * 0.08, s * 0.5);
  },
  zzz(c, t, wx, wy, S, h) {
    c.fillStyle = '#5aa9d9'; c.font = `bold ${Math.round(h * 0.18)}px ${V_FONT}`;
    for (let i = 0; i < 3; i++) { const k = ((t + i * 25) % 75) / 75; c.globalAlpha = 1 - k; c.fillText('Z', wx + h * (0.4 + k * 0.5), wy - h * (1 + k * 0.9)); }
    c.globalAlpha = 1;
  },
  lightning(c, t, wx, wy, S, h, d) {
    if (t % 50 > 6) return;
    c.strokeStyle = '#fff6a0'; c.lineWidth = 5; c.beginPath(); let x = wx + h * 0.9, y = 0; c.moveTo(x, y);
    while (y < wy - h) { y += h * 0.3; x += (Math.random() - 0.5) * h * 0.5; c.lineTo(x, y); } c.stroke();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
  },
  ball(c, t, wx, wy, S, h) { // a football kept up with little hops
    const k = (t % 40) / 40, bx = wx + h * 0.55, by = wy - h * 0.15 - Math.sin(k * Math.PI) * h * 0.9, r = h * 0.12;
    c.fillStyle = '#fff'; c.strokeStyle = '#1d2340'; c.lineWidth = 3; c.beginPath(); c.arc(bx, by, r, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#1d2340'; c.beginPath(); c.arc(bx, by, r * 0.38, 0, Math.PI * 2); c.fill();
  },
  steam(c, t, wx, wy, S, h) {
    for (let i = 0; i < 3; i++) { const k = ((t + i * 20) % 60) / 60; c.globalAlpha = (1 - k) * 0.6; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(wx + h * 0.45 + Math.sin(k * 6 + i) * 8, wy - h * (0.8 + k * 0.6), h * 0.06 * (1 + k), 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = 1;
  },
  shockwave(c, t, wx, wy, S, h) {
    const k = (t % 60) / 60; c.globalAlpha = 1 - k; c.strokeStyle = '#ffffff'; c.lineWidth = 8 * (1 - k) + 1;
    c.beginPath(); c.ellipse(wx, wy, h * 2 * k, h * 0.4 * k, 0, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1;
  },
  water(c, t, wx, wy, S, h) { // waves along the floor
    c.fillStyle = 'rgba(124,198,232,.55)'; c.beginPath(); c.moveTo(wx - h * 2, wy + 30);
    for (let x = -2; x <= 2.001; x += 0.1) c.lineTo(wx + x * h, wy - 6 + Math.sin(x * 4 + t * 0.12) * 8);
    c.lineTo(wx + h * 2, wy + 30); c.fill();
  },
  afterimage() { }, // handled by the winner drawing (ghost copies)
  smoke(c, t, wx, wy, S, h) { // Sheppard: woolly smoke puffs burst out around the feet, again and again
    for (let i = 0; i < 8; i++) {
      const k = ((t + i * 11) % 90) / 90, a = i / 8 * Math.PI * 2, r = 0.3 + k * 0.9;
      c.globalAlpha = (1 - k) * 0.7; c.fillStyle = i % 2 ? '#e8e6f0' : '#ffffff';
      c.beginPath(); c.arc(wx + Math.cos(a) * h * r, wy - h * 0.35 + Math.sin(a) * h * 0.3 * r - k * h * 0.3, h * (0.12 + k * 0.12), 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
  },
  palm(c, t, wx, wy, S, h) { // CocoDun: a palm tree swaying behind, coconuts and all
    const bx = wx - h * 1.5, sw = Math.sin(t * 0.03) * h * 0.08, tx = bx + h * 0.35 + sw, ty = wy - h * 2.4;
    c.strokeStyle = '#8a5a2b'; c.lineWidth = h * 0.12; c.lineCap = 'round';
    c.beginPath(); c.moveTo(bx, wy); c.quadraticCurveTo(bx - h * 0.1, wy - h * 1.3, tx, ty); c.stroke();
    [2.8, 3.4, 4.0, 4.7, 5.4, 6.0, 0.4].forEach((a, i) => { c.save(); c.translate(tx, ty); c.rotate(a + Math.sin(t * 0.04 + i) * 0.08); ell(c, h * 0.42, 0, h * 0.45, h * 0.09, i % 2 ? '#2e7d32' : '#43a047', 0.15); c.restore(); });
    ell(c, tx - h * 0.08, ty + h * 0.07, h * 0.07, h * 0.07, '#6d4c2f'); ell(c, tx + h * 0.07, ty + h * 0.08, h * 0.07, h * 0.07, '#5a3d24');
  },
  vines(c, t, wx, wy, S, h) { // Owa: jungle vines swinging down from the top, one with a banana
    [[-1.4, 1.6], [1.3, 1.3], [2.1, 1.9]].forEach(([o, l], i) => {
      const x0 = wx + o * h, len = h * l, sw = Math.sin(t * 0.04 + i * 2) * h * 0.25;
      c.strokeStyle = '#3f7a3a'; c.lineWidth = h * 0.04; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x0, -10); c.quadraticCurveTo(x0, len * 0.5, x0 + sw, len); c.stroke();
      for (let k = 1; k <= 5; k++) { const u = k / 6; ell(c, x0 + u * u * sw + (k % 2 ? h * 0.05 : -h * 0.05), u * len, h * 0.06, h * 0.03, '#5aa64a', k % 2 ? 0.5 : -0.5); }
      if (i === 1) { c.beginPath(); c.arc(x0 + sw, len + h * 0.08, h * 0.09, Math.PI * 1.1, Math.PI * 1.9, true); c.strokeStyle = '#ffd23f'; c.lineWidth = h * 0.05; c.stroke(); }
    });
  },
  sparkle(c, t, wx, wy, S, h, d) { // Peanut: little twinkling stars all around
    for (let i = 0; i < 10; i++) {
      const a = i * 2.39, r = h * (0.6 + (i % 3) * 0.25), x = wx + Math.cos(a) * r, y = wy - h * 0.5 + Math.sin(a) * r * 0.8;
      const k = (Math.sin(t * 0.12 + i * 1.7) + 1) / 2, s = h * 0.07 * k;
      c.globalAlpha = k; c.fillStyle = i % 2 ? '#fff6a0' : d.accent;
      c.beginPath(); c.moveTo(x, y - s * 2); c.quadraticCurveTo(x, y, x + s * 2, y); c.quadraticCurveTo(x, y, x, y + s * 2); c.quadraticCurveTo(x, y, x - s * 2, y); c.quadraticCurveTo(x, y, x, y - s * 2); c.fill();
    }
    c.globalAlpha = 1;
  },
  sandwich(c, t, wx, wy, S, h) { // SamBammerHam: a giant sandwich stacks itself up, layer by layer
    const L = [['#e9b872', 0.13], ['#7cc24a', 0.06], ['#e63946', 0.07], ['#ffd23f', 0.05], ['#f4a6a6', 0.06], ['#e9b872', 0.14]];
    const cyc = t % 240, x = wx + h * 0.95, w = h * 0.55;
    c.globalAlpha = cyc > 220 ? (240 - cyc) / 20 : 1; c.strokeStyle = '#1d2340'; c.lineWidth = 2;
    let y = wy;
    for (let i = 0; i < L.length; i++) {
      const start = i * 28; if (cyc < start) break;
      const k = Math.min(1, (cyc - start) / 20), th = h * L[i][1], bread = i === 0 || i === L.length - 1;
      c.fillStyle = L[i][0]; c.beginPath(); c.roundRect(x - w / 2, y - th - (1 - k * k) * h * 2, w, th, bread ? th * 0.45 : 3); c.fill(); c.stroke();
      y -= th;
    }
    if (cyc > 190) { line(c, x, y + h * 0.05, x, y - h * 0.12, '#c9a227', 2.5); ell(c, x, y - h * 0.12, h * 0.03, h * 0.03, '#2a9d58'); } // the toothpick on top
    c.globalAlpha = 1;
  },
  hearts(c, t, wx, wy, S, h) { // Platte Tys: little hearts like the red Ty tag float up
    for (let i = 0; i < 8; i++) {
      const k = ((t + i * 19) % 110) / 110;
      c.globalAlpha = Math.min(1, k * 5) * (1 - k);
      heart(c, wx + (i - 3.5) * h * 0.28 + Math.sin(t * 0.05 + i) * h * 0.06, wy - h * 0.2 - k * h * 1.8, h * 0.05 * (1 + k * 0.5), i % 2 ? '#d62839' : '#ff8fab');
    }
    c.globalAlpha = 1;
  },
  risingSun(c, t, wx, wy, S, h) { // Hope: a big red sun rises behind, like the flag of Japan
    const k = vEase(t / 70), x = wx, y = wy - h * 0.75 + (1 - k) * h * 1.2, r = h * 0.85;
    c.save(); c.translate(x, y); c.rotate(t * 0.002); c.globalAlpha = 0.16 * k; c.fillStyle = '#d62828';
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, h * 3, a, a + Math.PI / 32); c.fill(); }
    c.restore();
    c.globalAlpha = 0.9 * k; c.fillStyle = '#fffaf1'; c.beginPath(); c.arc(x, y, r * 1.18, 0, Math.PI * 2); c.fill();
    c.globalAlpha = k; c.fillStyle = '#d62828'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1;
  },
  moon(c, t, wx, wy, S, h) { // Griella: a crescent moon, and now and then a cow jumps over it
    const x = wx + h * 1.1, y = wy - h * 2 + Math.sin(t * 0.03) * h * 0.04, r = h * 0.5;
    const g = c.createRadialGradient(x, y, r * 0.5, x, y, r * 1.8); g.addColorStop(0, 'rgba(255,243,176,.35)'); g.addColorStop(1, 'rgba(255,243,176,0)');
    c.fillStyle = g; c.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
    c.save(); c.beginPath(); c.rect(x - r * 3, y - r * 3, r * 6, r * 6); c.arc(x + r * 0.45, y - r * 0.2, r * 0.85, 0, Math.PI * 2, true); c.clip();
    c.fillStyle = '#fff3b0'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.restore();
    const k = (t % 150) / 150;
    if (k < 0.6) {
      const u = k / 0.6;
      c.font = `${Math.round(h * 0.22)}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('🐄', x - r * 1.6 + u * r * 3.2, y - Math.sin(u * Math.PI) * r * 1.4 + r * 0.2);
    }
  },
  flashes(c, t, wx, wy, S, h) { // Platana: camera flashes pop from the crowd, like the end of a runway
    for (let i = 0; i < 6; i++) {
      const local = (t + i * 17) % 23; if (local >= 5) continue;
      const seed = Math.floor((t + i * 17) / 23), x = wx + (((seed * 73 + i * 31) % 200) / 100 - 1) * h * 2.2, y = wy - h * 0.1 - ((seed * 41 + i * 13) % 100) / 100 * h * 1.6;
      const a = 1 - local / 5, g = c.createRadialGradient(x, y, 0, x, y, h * 0.25);
      g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(x - h * 0.25, y - h * 0.25, h * 0.5, h * 0.5);
      c.globalAlpha = a; line(c, x - h * 0.18, y, x + h * 0.18, y, '#ffffff', 2); line(c, x, y - h * 0.18, x, y + h * 0.18, '#ffffff', 2); c.globalAlpha = 1;
    }
  },
  constellation(c, t, wx, wy, S, h) { // Celeste: stars light up one by one and join into an owl-shaped constellation
    const P = [[-1.6, -2.2], [-0.9, -2.7], [-0.2, -2.45], [0.5, -2.75], [1.2, -2.3], [0.9, -1.6], [-0.6, -1.55], [-1.3, -1.7]];
    const lit = Math.min(P.length, Math.floor(t / 10)), pt = i => [wx + P[i][0] * h, wy + P[i][1] * h];
    c.strokeStyle = 'rgba(255,246,196,.55)'; c.lineWidth = 2; c.beginPath();
    for (let i = 0; i < lit; i++) { const [x, y] = pt(i); i ? c.lineTo(x, y) : c.moveTo(x, y); }
    if (lit === P.length) c.closePath();
    c.stroke();
    for (let i = 0; i < lit; i++) {
      const [x, y] = pt(i), k = 0.6 + 0.4 * Math.sin(t * 0.15 + i * 1.3);
      c.globalAlpha = k; celStar(c, x, y, h * 0.06, i % 3 ? '#ffd23f' : '#ffffff', t * 0.02 + i);
    }
    c.globalAlpha = 1;
  }
};
const V_FONT = '"Cooper Black","Rockwell Extra Bold","Arial Rounded MT Bold",Georgia,serif';


;// ==================== victory2.js ====================
// ===== Every fighter's own victory celebration =====
// in: entrance · loop: victory pose · hit: [frame, attack pose] during the entrance · beat: [every n frames, attack pose] after it
// rain: what falls from the sky · fx: extra effect · snd: sound when the banner lands · quote: their victory line
const VICTORY = {
  nono: { in: 'slideIn', loop: 'flex', hit: [[40, 'spc']], beat: [90, 'up'], rain: ['👑', '❄️'], fx: 'trophy', snd: 'honk', quote: 'The MPC has a leader for a reason.' },
  minnie: { in: 'spinIn', loop: 'sway', hit: [[50, 'fwd']], beat: [80, 'spc'], rain: ['🎀', '🧀', '💖'], fx: 'spot', snd: 'giggle', quote: 'Say cheese, darling. For the winner photo!' },
  gale: { in: 'dropIn', loop: 'hop', hit: [[30, 'side'], [55, 'up']], beat: [70, 'fwd'], rain: ['🎁', '🎄', '❄️'], fx: 'fireworks', snd: 'jingle', quote: 'GG! Respawning your dignity in 3… 2… 1…' },
  owen: { in: 'rollIn', loop: 'bob', hit: [[45, 'spc']], beat: [100, 'up'], rain: ['🌈', '🔴', '🟡', '🔵'], fx: 'rings', snd: 'whistle', quote: 'Round is the strongest shape. Science.' },
  seahorse: { in: 'riseUp', loop: 'float', hit: [[50, 'spc']], beat: [60, 'fwd'], rain: ['🫧', '🎵', '🎶'], fx: 'water', snd: 'bass', quote: 'That was the drop. You felt it.' },
  mickey: { in: 'slideIn', loop: 'kick', hit: [[38, 'side'], [60, 'side']], beat: [50, 'side'], rain: ['🧀', '🎩'], fx: 'spot', snd: 'squeak', quote: 'Ha-ha! Kicked first. Cheese is on me, pal!' },
  sheppard: { in: 'poofIn', loop: 'stand', hit: [[30, 'spc'], [70, 'side']], beat: [110, 'spc'], rain: ['🍃', '☁️'], fx: 'smoke', snd: 'poof', quote: '…'  },
  travelpen: { in: 'dropIn', loop: 'snooze', hit: [], beat: [0], rain: ['✈️', '🧳', '💤'], fx: 'zzz', snd: 'snore', quote: 'Wake me up at the next stop. Zzz…' },
  cocodun: { in: 'wobbleIn', loop: 'hop', hit: [[45, 'spc']], beat: [55, 'fwd'], rain: ['🥥', '🌴', '🪶'], fx: 'palm', snd: 'cluck', quote: 'Bawk! Nobody cracks this coconut!' },
  bagheera: { in: 'zipIn', loop: 'tilt', hit: [[24, 'side']], beat: [130, 'fwd'], rain: ['🍃', '🌿'], fx: 'aura', snd: 'growl', quote: 'Small paws, big win. Now... nap time.' },
  griella: { in: 'dropIn', loop: 'sway', hit: [[50, 'up']], beat: [100, 'fwd'], rain: ['🌙', '⭐', '🥛'], fx: 'moon', snd: 'moo', quote: '*wink* Over the moon about that one.' },
  holliedee: { in: 'rollIn', loop: 'flex', hit: [[48, 'spc']], beat: [90, 'side'], rain: ['🏁', '🏆'], fx: 'shockwave', snd: 'engine', quote: 'Mom wins. Now everyone tidy up the stage.' },
  owa: { in: 'flipIn', loop: 'bigHop', hit: [[50, 'spc']], beat: [70, 'up'], rain: ['🍌', '🍌', '🌴'], fx: 'vines', snd: 'ooh', quote: 'Ooh ooh! The banana plan worked!' },
  waddles: { in: 'slideIn', loop: 'bob', hit: [[45, 'fwd']], beat: [120, 'spc'], rain: ['☕', '🐟'], fx: 'steam', snd: 'slurp', quote: 'Victory, and the coffee is still hot. Good day.' },
  pato: { in: 'dropIn', loop: 'hop', hit: [[30, 'down'], [50, 'spc']], beat: [80, 'down'], rain: ['💦', '🤿', '🐠'], fx: 'water', snd: 'splash', quote: 'Goggles off. Mission complete.' },
  verano: { in: 'riseUp', loop: 'float', hit: [[50, 'spc']], beat: [0], rain: ['☀️', '🏖️', '🍹'], fx: 'aura', snd: 'boing', quote: 'Winning is better on holiday. Sunscreen, anyone?' },
  rosa: { in: 'spinIn', loop: 'spin', hit: [[50, 'spc']], beat: [0], rain: ['💖', '🌸', '💅'], fx: 'spot', snd: 'giggle', quote: 'Pink wins. Pink always wins.' },
  platana: { in: 'slideIn', loop: 'moonwalk', hit: [[40, 'up']], beat: [90, 'fwd'], rain: ['💃', '✨', '🍌'], fx: 'flashes', snd: 'sparkle', quote: 'The runway was the battlefield. I served.' },
  mi: { in: 'dropIn', loop: 'tilt', hit: [[40, 'spc']], beat: [80, 'spc'], rain: ['🍉', '🕶️'], fx: 'aura', snd: 'cool', quote: 'Too cool. Extra juicy. Seed you later.' },
  peanut: { in: 'rollIn', loop: 'hop', hit: [[50, 'fwd']], beat: [45, 'fwd'], rain: ['🥜', '⭐'], fx: 'sparkle', snd: 'giggle', quote: 'Hee hee! Not bad for a nut, right?' },
  ebidun: { in: 'flipIn', loop: 'spin', hit: [[50, 'spc']], beat: [0], rain: ['🍤', '🦐'], fx: 'rings', snd: 'cluck', quote: 'Shrimply the best. Crispy and undefeated!' },
  sambammerham: { in: 'dropIn', loop: 'bob', hit: [[35, 'spc'], [60, 'fwd']], beat: [75, 'spc'], rain: ['🍅', '🥬', '🍞', '🧀'], fx: 'sandwich', snd: 'chomp', quote: 'Stacked, toasted and served. Order up!' },
  pumpkindun: { in: 'riseUp', loop: 'wobble', hit: [[50, 'spc']], beat: [90, 'up'], rain: ['🎃', '🍂', '🦇'], fx: 'lightning', snd: 'honk', quote: 'BOO! Did I scare you? I scared you.' },
  pisangdun: { in: 'wobbleIn', loop: 'sway', hit: [[45, 'side']], beat: [85, 'spc'], rain: ['🍌', '🌞'], fx: 'aura', snd: 'ooh', quote: 'Slip up? Not today. Selamat!' },
  happyping: { in: 'slideIn', loop: 'hop', hit: [[40, 'spc'], [70, 'fwd']], beat: [60, 'spc'], rain: ['🪅', '🌮', '🎉', '🎶'], fx: 'fireworks', snd: 'jingle', quote: '¡Fiesta! Chabwick, bring the tacos!' },
  xping: { in: 'dropIn', loop: 'bob', hit: [[40, 'spc']], beat: [80, 'up'], rain: ['🎅', '🍬', '❄️', '🎁'], fx: 'fireworks', snd: 'jingle', quote: 'Ho ho ho! You are on the naughty list now.' },
  brocodun: { in: 'riseUp', loop: 'flex', hit: [[48, 'up']], beat: [70, 'up'], rain: ['🥦', '🌱', '💪'], fx: 'shockwave', snd: 'chomp', quote: 'Eat your greens. This is what happens if you don\'t.' },
  trexie: { in: 'dropIn', loop: 'shake', hit: [[34, 'spc']], beat: [80, 'spc'], rain: ['🦴', '🌋', '🦖'], fx: 'shockwave', snd: 'roar', quote: 'RAWR! Extinct? Not even close.', heavy: true },
  plattetys: { in: 'wobbleIn', loop: 'wobble', hit: [[50, 'spc']], beat: [100, 'up'], rain: ['🧸', '🦉', '🐓', '🦓'], fx: 'hearts', snd: 'cluck', quote: 'Four plushies, one tower, zero losses. Collect us all!' },
  heyman: { in: 'beamIn', loop: 'float', hit: [[60, 'spc']], beat: [90, 'spc'], rain: ['🛸', '⭐', '👽'], fx: 'beam', snd: 'boing', quote: 'Hey man! Came in peace. Left with the win.' },
  artis: { in: 'stretchIn', loop: 'stretch', hit: [[40, 'up']], beat: [80, 'side'], rain: ['🎤', '👏', '✨'], fx: 'spot', snd: 'jingle', quote: 'Thank you, thank you! We will be right back after this victory.' },
  cptdodo: { in: 'flipIn', loop: 'tilt', hit: [[45, 'up']], beat: [110, 'spc'], rain: ['🦸', '🥚', '⭐'], fx: 'aura', snd: 'jingle', quote: 'Never fear! Cpt. Dodo is here. On foot. As always.' },
  simo: { in: 'zipIn', loop: 'hop', hit: [[20, 'side'], [36, 'side']], beat: [40, 'fwd'], rain: ['🧀', '🧀', '🧀'], fx: 'afterimage', snd: 'squeak', quote: 'Squeak! Too quick. The cheese is mine.' },
  hope: { in: 'flipIn', loop: 'bow', hit: [[42, 'side'], [56, 'up']], beat: [0], rain: ['🌸', '🌸'], fx: 'risingSun', snd: 'drum', quote: 'Hope for Japan! Kung-Fu is about balance... and winning.' },
  pongo: { in: 'slideIn', loop: 'kick', hit: [[40, 'spc']], beat: [40, 'side'], rain: ['⚽', '🏆', '🏅'], fx: 'ball', snd: 'whistle', quote: 'GOAL! And that is why I never skip leg day.' },
  celeste: { in: 'riseUp', loop: 'float', hit: [[50, 'spc']], beat: [90, 'up'], rain: ['⭐', '🌙', '🪐', '☄️'], fx: 'constellation', snd: 'sparkle', quote: 'The stars said I would win tonight. The stars are never wrong.' },
  fonjum: { in: 'slideIn', loop: 'hop', hit: [[40, 'spc']], beat: [60, 'side'], rain: ['🎸', '🎤', '🎶', '🎵'], fx: 'spot', snd: 'jingle', quote: 'Thank you, MPC! You have been a wonderful crowd. One more song?' },
  leon: { in: 'poofIn', loop: 'sway', hit: [[30, 'spc']], beat: [90, 'side'], rain: ['🦎', '🌈', '🍃'], fx: 'aura', snd: 'slurp', quote: 'You never saw me coming. That was the whole plan.' },
  slalie: { in: 'dropIn', loop: 'bob', hit: [[40, 'side']], beat: [80, 'up'], rain: ['💡', '🧠', '⭐'], fx: 'sparkle', snd: 'boing', quote: 'Big head, big brain, big win. Simple maths.' },
  ben: { in: 'dropIn', loop: 'flex', hit: [[40, 'side']], beat: [80, 'spc'], rain: ['🥧', '🥖', '🍮', '🍝'], fx: 'sandwich', snd: 'chomp', quote: 'Dinner is served. And so are you.' },
  koeguy: { in: 'dropIn', loop: 'flex', hit: [[40, 'spc']], beat: [90, 'side'], rain: ['🐄', '🔦', '🥛'], fx: 'flashes', snd: 'moo', heavy: true, quote: 'The MPC is finished! Koefort rules Maastricht now. MOOOO!' },
  eierwarmio: { in: 'beamIn', loop: 'float', hit: [[50, 'spc']], beat: [90, 'up'], rain: ['🚀', '🥚', '🧶', '⭐'], fx: 'sparkle', snd: 'whistle', quote: 'One small waddle for a penguin, one giant leap for the MPC!' },
  mac: { in: 'slideIn', loop: 'hop', hit: [[40, 'spc']], beat: [80, 'side'], rain: ['🍔', '🍟', '🥤'], fx: 'sandwich', snd: 'squeak', quote: 'Would you like a victory with that? Thank you, come again!' },
  eerweer: { in: 'dropIn', loop: 'tilt', hit: [[40, 'side']], beat: [100, 'fwd'], rain: ['🧱', '🏢', '🔨'], fx: 'smoke', snd: 'roar', heavy: true, quote: 'Deeee eerweerbeer is van eerweerleer en de eerweerbeer eet een eerweerpeer en die eerweerbeer heet ook eerweer!' }
};
// a fallback for any fighter added later
const VICTORY_DEFAULT = { in: 'dropIn', loop: 'hop', hit: [[40, 'up']], beat: [80, 'fwd'], rain: ['⭐', '🎉'], fx: 'fireworks', snd: 'sparkle', quote: 'Too easy!' };
const victoryOf = d => VICTORY[d.id] || VICTORY_DEFAULT;


;// ==================== victory3.js ====================
// ===== Victory screen: drawing and hooks =====
const V_IN_END = 60; // the entrance runs this long, then the victory pose loops
{
  const st = document.createElement('style');
  // "#results #winStage" so the small-portrait rule "#results canvas" in index.html can't shrink the full-screen canvas
  st.textContent = `#results #winStage{position:absolute;inset:0;width:100%;height:100%;z-index:0;cursor:pointer}
#results.victory{background:none;justify-content:flex-end;padding-right:4vw}
#results.victory .box{position:relative;z-index:1;width:min(440px,36vw);max-width:min(440px,36vw);max-height:calc(100vh - 6vh);overflow-y:auto;overflow-x:hidden;box-sizing:border-box;padding:20px 24px;animation:vPanel .45s cubic-bezier(.2,1.4,.4,1) both}
#results.victory .box *{overflow-wrap:anywhere;min-width:0}
#results.victory .confetti{white-space:normal;line-height:1.2}
#results.victory .stats{width:100%;font-size:14px;gap:8px 16px}
#results.victory .stats b{font-size:16px}
#results.victory .row{width:100%}
#results.victory .row button{flex:1 1 auto}
#results.victory #newChallenger canvas{width:72px;height:72px}
#results.victory #winCanvas,#results.victory #winText{display:none}
#results.vIntro .box{display:none}
@keyframes vPanel{from{transform:translateX(70px);opacity:0}to{transform:none;opacity:1}}
@media (max-aspect-ratio:6/5){#results.victory{justify-content:center;align-items:flex-end;padding:0 3vw 3vh}#results.victory .box{width:94vw;max-width:94vw;max-height:46vh;overflow-y:auto}}`;
  document.head.appendChild(st);
}

function vicStart(g) {
  const r = $('results');
  if (!VIC.cv) { VIC.cv = document.createElement('canvas'); VIC.cv.id = 'winStage'; r.prepend(VIC.cv); VIC.cv.onclick = vicReveal; }
  VIC.run = (VIC.run || 0) + 1; const run = VIC.run;
  Object.assign(VIC, { on: true, t: 0, w: g.winner, losers: g.fighters.filter(f => f !== g.winner), L: null, rain: [], shown: false, last: performance.now() });
  r.classList.add('victory', 'vIntro');
  vicDraw();
  requestAnimationFrame(now => vicLoop(now, run));
}
function vicReveal() { if (VIC.shown) return; VIC.shown = true; $('results').classList.remove('vIntro'); }
function vicStop() { VIC.on = false; $('results').classList.remove('victory', 'vIntro'); }

function vicTick() {
  const t = ++VIC.t, V = victoryOf(VIC.w.def), d = VIC.w.def, W = innerWidth;
  if (t === V_IN_END + 2) { (EMOTE_SND[V.snd] || EMOTE_SND.wave)(emotePitch(d)); noise(1.4, 0.04, 1800); } // crowd cheer
  if (V.heavy && t === 26) shakeV = 18;
  if (t === V_INTRO) vicReveal();
  if (t > 20 && t % 4 === 0 && VIC.rain.length < 70) {
    const emo = Math.random() < 0.55;
    VIC.rain.push({ x: Math.random() * W, y: -30, vx: Math.random() - 0.5, vy: 2 + Math.random() * 3, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.15,
      e: emo ? V.rain[Math.floor(Math.random() * V.rain.length)] : null, s: emo ? 22 + Math.random() * 22 : 8 + Math.random() * 6, col: Math.random() < 0.5 ? d.accent : '#fff6e6' });
  }
  const H = innerHeight;
  VIC.rain = VIC.rain.filter(p => { p.x += p.vx + Math.sin((t + p.s * 9) * 0.05) * 0.6; p.y += p.vy; p.r += p.vr; return p.y < H + 40; });
  if (shakeV > 0) shakeV *= 0.85;
}
let shakeV = 0;

function vicLoop(now, run) {
  if (!VIC.on || run !== VIC.run) return;
  if (scr !== 'results') { vicStop(); return; }
  const n = Math.min(4, Math.floor((now - VIC.last) / (1000 / 60)));
  if (n > 0) { VIC.last += n * 1000 / 60; for (let i = 0; i < n; i++) vicTick(); }
  if (now - VIC.last > 200) VIC.last = now;
  if (n > 0 || VIC.dirty) { VIC.dirty = false; vicDraw(); } // nothing moved since the last picture: don't draw it again (fast screens)
  requestAnimationFrame(now2 => vicLoop(now2, run));
}
addEventListener('resize', () => { VIC.dirty = true; });

// the winner's pose at time t: movement plus an attack pose now and then
function vicPose(V, t, h) {
  const m = t < V_IN_END ? VMOVE[V.in](t, h) : VMOVE[V.loop](t - V_IN_END, h);
  let atk = null, atkT = 0;
  const hit = (V.hit || []).find(([f]) => t >= f && t < f + 22);
  if (hit) { atk = hit[1]; atkT = t - hit[0]; }
  else if (t >= V_IN_END && V.beat && V.beat[0] && V.beat[1]) { const lt = (t - V_IN_END) % V.beat[0]; if (lt < 22) { atk = V.beat[1]; atkT = lt; } }
  return [m || {}, { t, run: !!(m && m.run), air: !!(m && m.air), atk, atkT, actT: atkT, hurt: false }];
}
// Skins use a canvas filter, which gets slow on a big picture. The fighter is drawn into its own picture at the size it
// shows on screen (never bigger than V_MAX pixels) and the filter goes on in one go; the clapping fighters behind are
// dimmed with a dark wash over that picture instead of a second filter.
const V_SPR = document.createElement('canvas'), V_SX = V_SPR.getContext('2d'), V_MAX = 1600;
function vicSprite(c, d, p, flt, dim) {
  const m = c.getTransform(), bx = d.h * 1.2 + 30, top = d.h * 1.6 + 30, bot = d.h * 0.4 + 12;
  const s = Math.min(Math.max(0.5, Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)), V_MAX / (bx * 2), V_MAX / (top + bot));
  const w = Math.ceil(bx * 2 * s), hh = Math.ceil((top + bot) * s);
  if (V_SPR.width < w) V_SPR.width = w; if (V_SPR.height < hh) V_SPR.height = hh;
  V_SX.setTransform(1, 0, 0, 1, 0, 0); V_SX.clearRect(0, 0, w, hh); V_SX.filter = 'none'; V_SX.globalAlpha = 1;
  V_SX.setTransform(s, 0, 0, s, bx * s, top * s);
  p.mirror = m.a * m.d - m.b * m.c < 0; // drawings with writing on them (Hope) need to know the picture gets flipped
  d.draw(V_SX, p);
  if (dim) { V_SX.setTransform(1, 0, 0, 1, 0, 0); V_SX.globalCompositeOperation = 'source-atop'; V_SX.fillStyle = 'rgba(16,20,44,.42)'; V_SX.fillRect(0, 0, w, hh); V_SX.globalCompositeOperation = 'source-over'; }
  c.filter = flt || 'none'; c.drawImage(V_SPR, 0, 0, w, hh, -bx, -top, bx * 2, top + bot); c.filter = 'none';
}
function vicFighter(c, f, x, y, S, m, p, dim) {
  const d = f.def;
  c.save(); c.translate(x + (m.x || 0) * S, y + (m.y || 0) * S);
  if (m.rot) { c.translate(0, -d.h * S / 2); c.rotate(m.rot); c.translate(0, d.h * S / 2); }
  const sx = m.sx === undefined ? 1 : m.sx;
  c.scale(S * (Math.abs(sx) < 0.05 ? 0.05 : sx), S * (m.sy === undefined ? 1 : m.sy));
  c.globalAlpha *= m.alpha === undefined ? 1 : m.alpha;
  const sk = d.skins[f.skin] ? d.skins[f.skin].f : 'none', flt = sk && sk !== 'none' ? sk : '';
  try { if (flt || dim) vicSprite(c, d, p, flt, dim); else d.draw(c, p); } catch (e) { }
  c.restore();
}
// falling emoji are drawn once per size into a little picture and reused (drawing emoji text every frame is slow)
const V_EMO = {};
function vicEmoji(e, size) {
  const s = Math.max(12, Math.round(size / 6) * 6), key = e + '|' + s;
  if (V_EMO[key]) return V_EMO[key];
  const cv2 = document.createElement('canvas'), px = Math.ceil(s * 1.5) * 2;
  cv2.width = cv2.height = px;
  const g = cv2.getContext('2d'); g.scale(2, 2);
  g.font = `${s}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(e, px / 4, px / 4);
  return (V_EMO[key] = cv2);
}
function vicWrap(c, text, maxW) {
  const out = []; let line = '';
  for (const w of text.split(' ')) { const tryL = line ? line + ' ' + w : w; if (c.measureText(tryL).width > maxW && line) { out.push(line); line = w; } else line = tryL; }
  if (line) out.push(line); return out;
}

// how big each fighter's drawing really is (hitboxes are often smaller than the picture): measured once, then reused
const V_BOUNDS = {};
function vicBounds(d) {
  if (V_BOUNDS[d.id]) return V_BOUNDS[d.id];
  let b = { x0: -d.w * 0.7, x1: d.w * 0.7, y0: -d.h * 1.15, y1: 0 };
  try {
    const N = 520, OX = 260, OY = 400, cv2 = document.createElement('canvas'); cv2.width = cv2.height = N;
    const g = cv2.getContext('2d', { willReadFrequently: true }); g.translate(OX, OY);
    d.draw(g, { t: 0, run: false, air: false, atk: null, atkT: 0, actT: 0, hurt: false, mirror: false });
    const px = g.getImageData(0, 0, N, N).data;
    let x0 = N, x1 = -1, y0 = N, y1 = -1;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (px[(y * N + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 > x0 && y1 > y0) b = { x0: x0 - OX, x1: x1 - OX, y0: y0 - OY, y1: Math.max(0, y1 - OY) };
  } catch (e) { }
  return (V_BOUNDS[d.id] = b);
}
// where everything goes: the scene stays in the part of the screen the results box doesn't cover
function vicLayout(W, H, c, d, V) {
  const wide = W > H * 1.2, L = { wide };
  L.x0 = W * 0.02; L.x1 = wide ? W - (Math.min(440, W * 0.36) + W * 0.04) - 24 : W * 0.98;
  L.y1 = wide ? H : H * 0.52;
  const fw = L.x1 - L.x0;
  // banner at the top
  const name = d.name.toUpperCase();
  L.size = Math.min(H * 0.11, fw * 0.92 / Math.max(4, name.length * 0.64));
  L.by = H * 0.035 + L.size * 0.95; L.bannerBottom = L.by + L.size * 0.55;
  // quote bubble: to the right of the fighters on wide screens, under the banner on tall ones
  L.fs = Math.max(13, Math.min(Math.round(H * 0.026), 22));
  c.save(); c.font = `italic bold ${L.fs}px Bahnschrift, "Trebuchet MS", sans-serif`;
  L.lines = vicWrap(c, V.quote, wide ? Math.min(fw * 0.3, 320) : Math.min(fw * 0.8, 520));
  L.bw = Math.max(...L.lines.map(l => c.measureText(l).width)) + L.fs * 1.6; L.bh = L.lines.length * L.fs * 1.3 + L.fs;
  c.restore();
  // the area the fighters stand in
  let ax0 = L.x0, ax1 = L.x1, ay0 = L.bannerBottom + H * 0.03;
  if (wide) ax1 = L.x1 - L.bw - 30; else ay0 += L.bh + 30;
  L.wy = L.y1 - H * (wide ? 0.09 : 0.04);
  const b = vicBounds(d), bwid = (b.x1 - b.x0) * 1.1, bht = (b.y1 - b.y0) * 1.18; // a bit extra for hops and swings
  const losers = VIC.losers.length, share = losers ? (wide ? 0.5 : 0.45) : 0.9;
  L.S = Math.max(0.3, Math.min((L.wy - ay0) / bht, (ax1 - ax0) * share / bwid, 7));
  L.hp = (b.y1 - b.y0) * L.S;
  // the losers, half the winner's height, on the left on wide screens and on both sides on tall ones
  const ls = VIC.losers.map(l => { const lb = vicBounds(l.def), s = L.hp * 0.5 / (lb.y1 - lb.y0); return { s, w: (lb.x1 - lb.x0) * s, cx: (lb.x0 + lb.x1) / 2 * s }; });
  const gap = H * 0.025, ww = bwid * L.S;
  if (wide) {
    let tot = ls.reduce((a, q) => a + q.w + gap, 0); const room = (ax1 - ax0) - ww - gap;
    if (tot > room && tot > 0) { const k = room / tot; ls.forEach(q => { q.s *= k; q.w *= k; q.cx *= k; }); tot = room; }
    const left = ax0 + Math.max(0, ((ax1 - ax0) - ww - tot) / 2);
    L.wx = left + tot + ww / 2 - (b.x0 + b.x1) / 2 * L.S;
    let x = left; ls.forEach(q => { q.x = x + q.w / 2 - q.cx; x += q.w + gap; });
  } else {
    const sides = [[], []]; ls.forEach((q, i) => sides[i % 2].push(q));
    const need = Math.max(...sides.map(sd => sd.reduce((a, q) => a + q.w + gap, 0)), 0), room = ((ax1 - ax0) - ww) / 2 - gap;
    if (need > room && need > 0) { const k = room / need; ls.forEach(q => { q.s *= k; q.w *= k; q.cx *= k; }); }
    L.wx = (ax0 + ax1) / 2 - (b.x0 + b.x1) / 2 * L.S;
    const wl = L.wx + b.x0 * 1.05 * L.S, wr = L.wx + b.x1 * 1.05 * L.S;
    let xr = wr + gap, xl = wl - gap;
    sides[0].forEach(q => { q.x = xr + q.w / 2 - q.cx; xr += q.w + gap; });
    sides[1].forEach(q => { q.x = xl - q.w / 2 - q.cx; xl -= q.w + gap; });
  }
  L.ls = ls;
  // the bubble's spot
  const top = L.wy - L.hp;
  if (wide) { L.qx = ax1 + 30; L.qy = Math.max(L.bannerBottom + 12, top - L.bh * 0.2); if (L.qy + L.bh > L.wy - 30) L.qy = L.wy - 30 - L.bh; }
  else { L.qx = (L.x0 + L.x1) / 2 - L.bw / 2; L.qy = L.bannerBottom + H * 0.02; }
  L.bannerX = (L.x0 + L.x1) / 2;
  return L;
}

function vicDraw() {
  const cv = VIC.cv, dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const c = cv.getContext('2d'), f = VIC.w, d = f.def, V = victoryOf(d), t = VIC.t;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const key = W + 'x' + H + d.id + VIC.losers.length;
  if (!VIC.L || VIC.Lkey !== key) { VIC.L = vicLayout(W, H, c, d, V); VIC.Lkey = key; }
  const L = VIC.L, wx = L.wx, wy = L.wy, S = L.S, hp = L.hp;
  if (shakeV > 0.5) c.translate((Math.random() - 0.5) * shakeV, (Math.random() - 0.5) * shakeV);
  // backdrop: fighter colour into night, turning light rays
  const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, d.color); bg.addColorStop(1, '#1d2340');
  c.fillStyle = bg; c.fillRect(-20, -20, W + 40, H + 40);
  c.save(); c.translate(wx, wy - hp * 0.6); c.rotate(t * 0.004); c.fillStyle = d.accent; c.globalAlpha = 0.14;
  const R = Math.hypot(W, H);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, a, a + Math.PI / 16); c.fill(); }
  c.restore();
  // giant faded name behind everything (sized to fit the free part of the screen)
  const nm = d.name.toUpperCase(), gs = Math.min(H * 0.34, (L.x1 - L.x0) * 1.05 / Math.max(3, nm.length * 0.62));
  c.save(); c.globalAlpha = 0.09; c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `${Math.round(gs)}px ${V_FONT}`; c.fillText(nm, L.bannerX + Math.sin(t * 0.01) * 12, L.wide ? H * 0.5 : H * 0.3); c.restore();
  // stage floor and spotlight
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(wx, wy + 6, hp * 1.1, hp * 0.16, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,246,230,.16)'; c.beginPath(); c.ellipse(wx, wy + 2, hp * 0.8, hp * 0.1, 0, 0, Math.PI * 2); c.fill();
  c.save(); c.globalAlpha = 0.16; c.fillStyle = '#fff6e6';
  c.beginPath(); c.moveTo(wx - hp * 0.15, -10); c.lineTo(wx + hp * 0.15, -10); c.lineTo(wx + hp * 0.8, wy); c.lineTo(wx - hp * 0.8, wy); c.fill(); c.restore();
  // the others clap in the background, a little dimmed
  VIC.losers.forEach((l, i) => {
    const q = L.ls[i], lx = q.x, ly = wy - H * 0.015, clap = Math.floor((t + i * 7) / 9) % 2;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(lx + q.cx, ly + 3, q.w * 0.5, 7, 0, 0, Math.PI * 2); c.fill();
    vicFighter(c, l, lx, ly, q.s, { y: clap ? -2 : 0, sx: lx > wx ? -1 : 1 }, { t, atk: clap ? 'fwd' : null, atkT: 3, actT: 3, hurt: false }, true);
  });
  // the winner, with any effect
  const fx = VFX[V.fx] || VFX.none;
  c.save(); fx(c, t, wx, wy, S, hp, d); c.restore();
  if (V.fx === 'afterimage') for (let k = 3; k >= 1; k--) { const [m, p] = vicPose(V, Math.max(0, t - k * 4), d.h); c.save(); c.globalAlpha = 0.18 * (4 - k) / 3; vicFighter(c, f, wx, wy, S, m, p); c.restore(); }
  const [m, p] = vicPose(V, t, d.h);
  vicFighter(c, f, wx, wy, S, m, p);
  // falling confetti and the fighter's own things
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const q of VIC.rain) {
    c.save(); c.translate(q.x, q.y); c.rotate(q.r);
    if (q.e) { const im = vicEmoji(q.e, q.s), d2 = im.width / 2; c.drawImage(im, -d2 / 2, -d2 / 2, d2, d2); }
    else { c.fillStyle = q.col; c.fillRect(-q.s / 2, -q.s / 4, q.s, q.s / 2); }
    c.restore();
  }
  c.restore();
  // banner: THE WINNER IS … NAME
  if (t >= 50) {
    const k = vEase((t - 50) / 12), size = L.size;
    c.save(); c.translate(L.bannerX, L.by); c.scale(1 + (1 - k) * 2.2, 1 + (1 - k) * 2.2); c.globalAlpha = k;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const who = f.brain ? 'CPU' : f.tag ? f.tag.toUpperCase() : 'PLAYER ' + (f.idx + 1), line1 = `THE WINNER IS ${who}`;
    let s1 = Math.round(size * 0.3); c.font = `bold ${s1}px Bahnschrift, "Trebuchet MS", sans-serif`;
    const mw = (L.x1 - L.x0) * 0.95, w1 = c.measureText(line1).width;
    if (w1 > mw) { s1 = Math.floor(s1 * mw / w1); c.font = `bold ${s1}px Bahnschrift, "Trebuchet MS", sans-serif`; }
    c.fillStyle = '#f4b41a'; c.fillText(line1, 0, -size * 0.78);
    c.font = `${Math.round(size)}px ${V_FONT}`;
    const w2 = c.measureText(nm).width; if (w2 > mw) c.scale(mw / w2, mw / w2);
    c.lineWidth = size * 0.14; c.strokeStyle = '#1d2340'; c.strokeText(nm, 0, 0);
    c.fillStyle = '#fff6e6'; c.fillText(nm, 0, 0);
    c.restore();
  }
  // their victory line in a speech bubble, pointing at the winner
  if (t >= 92) {
    const a = Math.min(1, (t - 92) / 12), fs = L.fs, bw = L.bw, bh = L.bh, qx = L.qx, qy = L.qy + (1 - a) * 10;
    c.save(); c.globalAlpha = a; c.font = `italic bold ${fs}px Bahnschrift, "Trebuchet MS", sans-serif`;
    c.fillStyle = '#fff6e6'; c.strokeStyle = '#1d2340'; c.lineWidth = 3;
    c.beginPath(); c.roundRect(qx, qy, bw, bh, 16); c.fill(); c.stroke();
    const tail = L.wide ? [[qx + 1, qy + bh * 0.55], [qx - 18, qy + bh * 0.8], [qx + 1, qy + bh * 0.8]] : [[wx - 12, qy + bh - 1], [wx, qy + bh + 16], [wx + 12, qy + bh - 1]];
    c.beginPath(); tail.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill();
    c.beginPath(); c.moveTo(...tail[0]); c.lineTo(...tail[1]); c.lineTo(...tail[2]); c.stroke();
    c.fillStyle = '#1d2340'; c.textAlign = 'left'; c.textBaseline = 'top';
    L.lines.forEach((l, i) => c.fillText(l, qx + fs * 0.8, qy + fs * 0.5 + i * fs * 1.3));
    c.restore();
  }
  if (t < 12) { c.fillStyle = `rgba(255,255,255,${1 - t / 12})`; c.fillRect(-20, -20, W + 40, H + 40); }
}

// ----- hooks -----
{
  const base = showResults;
  showResults = function () { base(); vicStart(game); };
}
{ // any key during the celebration just brings in the results panel
  const base = onMenuKey;
  onMenuKey = function (code) { if (scr === 'results' && VIC.on && !VIC.shown) { vicReveal(); return; } base(code); };
}
{
  const base = pollPad;
  pollPad = function () {
    base();
    if (scr === 'results' && VIC.on && !VIC.shown && [0, 1].some(p => PAD.use[p] && ['atk', 'spc', 'jump', 'plus'].some(k => padEdge(k, p)))) vicReveal();
  };
}


;// ==================== polish.js ====================
// ===== Polish: more animation and quality-of-life touches =====
// animation: dust when landing, jumping, running and turning · sparks on every hit · a light beam when someone is KO'd
//            smoke behind fighters flying from a big hit · a squash right before attacks · a soft idle breath
// quality of life: controller rumble · Restart in the pause menu (or R) · auto-pause when the window loses focus
//            or a controller disconnects · keys pressed while paused no longer leak into the fight
//            · the game remembers your last fighters, skins, stage, stocks, bot level, stage size and music

// ----- new particle looks: dust puffs, hit sparks, KO beams and quick screen flashes -----
const DUST_COL = '#ebe4d6';
function dust(x, y, n, spread, dir) {
  for (let i = 0; i < n; i++) parts.push({
    x: x + (Math.random() - 0.5) * spread, y: y - 2, vx: dir === undefined ? (Math.random() - 0.5) * 2.4 : dir * (0.6 + Math.random() * 1.6), vy: -0.3 - Math.random() * 0.6,
    life: 20 + Math.random() * 10, max: 30, col: DUST_COL, size: 4 + Math.random() * 4, type: 'dust'
  });
}
{
  const base = drawParts;
  drawParts = function () {
    base();
    for (const p of parts) {
      const a = Math.max(0, p.life / p.max);
      if (p.type === 'dust') { cx.globalAlpha = a * 0.55; const r = p.size * (1.7 - a * 0.7); ell(cx, p.x, p.y, r, r * 0.75, p.col); }
      else if (p.type === 'spark') { // a star-shaped flash where the hit landed
        cx.globalAlpha = a; const r = p.r * (1.25 - a * 0.6);
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot);
        for (let i = 0; i < 8; i++) { const g = i * Math.PI / 4, l = i % 2 ? r * 0.55 : r; line(cx, Math.cos(g) * r * 0.25, Math.sin(g) * r * 0.25, Math.cos(g) * l, Math.sin(g) * l, i % 2 ? p.col : '#ffffff', 3 * a + 1); }
        cx.restore();
      } else if (p.type === 'kobeam') { // a wide beam of light shooting in from where the fighter flew out
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.ang); cx.globalAlpha = a * 0.85;
        const L = 900, w = 70 * a + 10, g = cx.createLinearGradient(0, 0, L, 0);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.15, p.col); g.addColorStop(1, 'rgba(255,255,255,0)');
        cx.fillStyle = g; cx.beginPath(); cx.moveTo(0, -w * 0.15); cx.lineTo(L, -w); cx.lineTo(L, w); cx.lineTo(0, w * 0.15); cx.closePath(); cx.fill();
        cx.restore();
      } else if (p.type === 'flash') { cx.globalAlpha = a * 0.35; cx.fillStyle = p.col; cx.fillRect(cam.x - 3000, cam.y - 3000, 6000, 6000); }
    }
    cx.globalAlpha = 1;
  };
}

// ----- controller rumble (only on controllers that support it; everything else ignores it) -----
function rumble(f, strength, ms) {
  if (!f || f.brain || !(f.idx === 0 || f.idx === 1) || typeof PAD === 'undefined' || !PAD.use[f.idx]) return;
  try {
    const gp = padFor(f.idx, padList()), act = gp && gp.vibrationActuator;
    if (!act || !act.playEffect) return;
    const pr = act.playEffect('dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: Math.min(1, strength), weakMagnitude: Math.min(1, strength * 0.7) });
    if (pr && pr.catch) pr.catch(() => { });
  } catch (e) { }
}

// ----- fighter animation -----
{
  const base = Fighter.prototype.update;
  Fighter.prototype.update = function (inp) {
    const wasGround = this.ground, wasAct = this.act, jumps0 = this.jumps, face0 = this.facing;
    base.call(this, inp);
    if (this.dead || !game) return;
    if (wasGround && !this.ground && this.vy < -6 && !this.hitstun) dust(this.x, wasGround.y, 5, this.w * 0.6); // jumped off the floor
    else if (!this.ground && this.jumps < jumps0) dust(this.x, this.y, 4, this.w * 0.5); // double jump: a puff under the feet
    if (this.ground && !this.act && !this.hitstun) {
      const sp = Math.abs(this.vx);
      if (sp > this.def.speed * 0.75 && (frame + this.idx * 5) % 9 === 0) dust(this.x - Math.sign(this.vx) * this.w * 0.3, this.y, 1, 6, -Math.sign(this.vx));
      if (this.facing !== face0 && sp > 2.5) dust(this.x, this.y, 3, 10, -this.facing); // skid when turning around at speed
    }
    // a quick squash as an attack starts, and a soft breath while standing still
    const a = this.act;
    if (a && a !== wasAct) {
      const s = { side: 0.86, fwd: 0.93, spc: 0.92, up: 1.14, upspc: 1.16, down: 1.08, charge: 0.9, grab: 0.94 }[a.kind];
      if (s) this.squash = s;
    } else if (!a && this.ground && !this.hitstun && !this.stun && !this.shielding && Math.abs(this.vx) < 0.5 && Math.abs(this.squash - 1) < 0.03) {
      this.squash = 1 + Math.sin((frame + this.idx * 40) * 0.07) * 0.018;
    }
    // flying away after a big hit leaves a trail of smoke
    if (this.hitstun > 0 && Math.hypot(this.vx, this.vy) > 9 && frame % 2 === 0) parts.push({ x: this.x, y: this.y - this.h / 2, vx: 0, vy: -0.2, life: 26, max: 26, col: '#d9d4cc', size: 6 + Math.random() * 3, type: 'dust' });
  };
}
{ // landing dust, more for harder landings
  const base = Fighter.prototype.land;
  Fighter.prototype.land = function (p) {
    const vy = this.vy, hurt = this.hitstun > 0;
    base.call(this, p);
    if (this.ground !== p || hurt || vy <= 3) return;
    dust(this.x, p.y, Math.min(8, 2 + Math.round(vy / 2)), this.w * 0.9);
    if (vy > 9) shake = Math.max(shake, 1.5);
  };
}
{ // hit sparks and rumble
  const base = applyHit;
  applyHit = function (t, h, atk, dirX) {
    const blocked = t.shielding, before = t.dmg;
    const r = base(t, h, atk, dirX);
    const dealt = t.dmg - before;
    if (!blocked && dealt > 0) {
      parts.push({ x: t.x - (dirX || 1) * t.w * 0.25, y: t.y - t.h / 2, life: 10, max: 10, r: 18 + dealt * 1.6, rot: Math.random(), col: atk && atk.def ? atk.def.accent : '#ffd23f', type: 'spark' });
      if (dealt >= 12) parts.push({ life: 6, max: 6, col: '#ffffff', type: 'flash' });
      rumble(t, 0.25 + dealt / 18, 90 + dealt * 8); rumble(atk, 0.2, 60);
    } else if (blocked) rumble(t, 0.15, 50);
    return r;
  };
}
{ // KO: a beam of light, a flash and a big rumble
  const base = Fighter.prototype.ko;
  Fighter.prototype.ko = function () {
    if (this.dead) return base.call(this);
    const killer = this.lastHitBy, x = Math.max(-60, Math.min(W + 60, this.x)), y = Math.max(-40, Math.min(H + 40, this.y - this.h / 2));
    base.call(this);
    parts.push({ x, y, ang: Math.atan2((STAGE.main.y - 160) - y, STAGE.cx - x), life: 40, max: 40, col: this.def.accent, type: 'kobeam' });
    parts.push({ life: 8, max: 8, col: '#ffffff', type: 'flash' });
    rumble(this, 1, 320); rumble(killer, 0.5, 160);
  };
}

// ----- pause menu: Restart, a controller hint, and no leftover key presses after moving on -----
function restartMatch() {
  if (!game) return;
  togglePausePanel(false);
  for (const k in pressed) pressed[k] = false;
  startMatch();
}
$('btnRestart').onclick = restartMatch;
{
  const base = resumeFight;
  resumeFight = function () { for (const k in pressed) pressed[k] = false; base(); };
  $('btnResume').onclick = () => resumeFight();
  $('btnResume2').onclick = () => resumeFight();
}
{
  const base = openPause;
  openPause = function () {
    base();
    const pads = PAD.use[0] || PAD.use[1];
    $('pausePadTip').style.display = pads ? '' : 'none';
    $('pauseKeysTip').style.display = PAD.use[0] && PAD.use[1] ? 'none' : '';
  };
}
{
  const base = onMenuKey;
  onMenuKey = function (code) {
    if (scr === 'paused' && code === 'KeyR' && !allMovesOpen() && $('movesBox').style.display === 'none') { restartMatch(); return; }
    base(code);
  };
}

// ----- auto-pause when the window loses focus or a controller drops out mid-fight -----
function autoPause() { if (scr === 'fight' && game && !game.over) openPause(); }
addEventListener('blur', autoPause);
document.addEventListener('visibilitychange', () => { if (document.hidden) autoPause(); });
addEventListener('gamepaddisconnected', () => {
  if (!(PAD.use[0] || PAD.use[1]) || scr !== 'fight') return;
  autoPause(); toast('Controller disconnected: the game is paused');
});

// ----- remember the last setup -----
const LAST_KEY = 'mpc_last';
{
  try {
    const L = JSON.parse(localStorage.getItem(LAST_KEY) || 'null');
    if (L) {
      if ([1, 2, 3, 5].includes(L.stocks)) cfg.stocks = L.stocks;
      if ([0, 1, 2].includes(L.botLevel)) cfg.botLevel = L.botLevel;
      if (STAGE_SIZES[L.stageSize]) cfg.stageSize = L.stageSize;
      if (MUSIC_LIST.some(m => m.id === L.music)) sel.music = L.music;
      const si = STAGES.findIndex(s => s.id === L.stage);
      if (si >= 0) sel.stage = sel.stageCur = si;
      (L.fighters || []).slice(0, 2).forEach((id, s) => {
        const i = CHARS.findIndex(c => c.id === id); if (i < 0) return;
        sel.cur[s] = sel.pick[s] = i;
        sel.skin[s] = Math.max(0, Math.min(CHARS[i].skins.length - 1, (L.skins || [])[s] || 0));
      });
      chips('stockChips', [1, 2, 3, 5], 'stocks'); chips('botChips', [0, 1, 2], 'botLevel', ['Easy', 'Normal', 'Hard']);
      renderSizeChips(); renderMusic();
    }
  } catch (e) { }
  const base = startMatch;
  startMatch = function () {
    base();
    try {
      localStorage.setItem(LAST_KEY, JSON.stringify({
        stocks: cfg.stocks, botLevel: cfg.botLevel, stageSize: cfg.stageSize, music: sel.music,
        stage: STAGES[sel.stage] && STAGES[sel.stage].id, fighters: sel.pick.map(i => CHARS[i] && CHARS[i].id), skins: sel.skin
      }));
    } catch (e) { }
  };
}


;// ==================== devcode.js ====================
// ===== Dev code: unlocks every fighter for whoever is playing =====
// type MPCDEV on the title screen, or enter it in the "I have a save code" box
const DEV_CODE = 'MPCDEV';
function devUnlockAll() {
  const before = CHARS.filter(isLocked).length;
  CHARS.forEach(c => { if (c.lock) save.unlocked[c.lock.key] = true; });
  persist();
  EMOTE_SND.jingle(1);
  toast(before ? `Dev code: all ${before} locked fighters are unlocked!` : 'Dev code: everything was already unlocked.');
}
// the save code box on the login screen
{
  const base = $('codeForm').onsubmit;
  $('codeForm').onsubmit = e => {
    if ($('codeIn').value.replace(/\s+/g, '').toUpperCase() !== DEV_CODE) return base(e);
    e.preventDefault();
    $('codeForm').style.display = 'none'; accForm(null);
    enterAs(null); devUnlockAll();
  };
}
// typed on the title screen (letters do nothing else there)
{
  let typed = '';
  addEventListener('keydown', e => {
    if (e.key.length !== 1 || /^(INPUT|TEXTAREA)$/.test(document.activeElement && document.activeElement.tagName)) return;
    if (scr !== 'title') return;
    typed = (typed + e.key.toUpperCase()).slice(-DEV_CODE.length);
    if (typed === DEV_CODE) { typed = ''; devUnlockAll(); }
  });
}


;// ==================== arcade.js ====================
// ===== Arcade: climb a ladder of 8 fights alone. 7 CPUs that get harder, then Koeguy at Koefort =====
// Win a round to go on, lose and you may try again (a continue costs points). Clearing it unlocks Koeguy.
const ARC = { on: false, picking: false, me: 0, skin: 0, round: 1, total: 8, ladder: [], score: 0, continues: 0, state: 'new', lastGain: 0 };
{
  const st = document.createElement('style');
  st.textContent = '.ticket.blue{background:#2a6fdb;color:#fff}' +
    '.stageGrid{grid-auto-flow:row!important;grid-template-columns:repeat(5,minmax(0,1fr))}' +
    '#arcBanner{position:fixed;left:50%;top:18%;transform:translate(-50%,0);z-index:60;pointer-events:none;text-align:center;font-family:var(--display);color:#fff;' +
    'text-shadow:3px 3px 0 #1d2340,-1px -1px 0 #1d2340;opacity:0;transition:opacity .35s}' +
    '#arcBanner.on{opacity:1}#arcBanner b{display:block;font-size:clamp(34px,7vh,64px);font-weight:normal}#arcBanner span{font-size:clamp(16px,2.8vh,26px)}' +
    '#arcInfo{margin:8px auto 4px;padding:8px 14px;border:3px dashed var(--ink);border-radius:12px;background:#fff6e6;font-weight:700;max-width:520px}' +
    '#arcInfo .big{font-family:var(--display);font-size:22px;font-weight:normal;color:#2a6fdb}';
  document.head.appendChild(st);
  // the ticket on the title screen
  const b = document.createElement('button'); b.className = 'ticket blue'; b.id = 'btnArcade';
  b.innerHTML = '<span class="tNum">3</span><span class="tTxt"><b>Arcade</b><small>8 fights in a row, one player</small></span>';
  document.querySelector('#title .modes').appendChild(b);
  b.onclick = () => { ac(); arcOpen(); };
  const ban = document.createElement('div'); ban.id = 'arcBanner'; document.body.appendChild(ban);
  const info = document.createElement('div'); info.id = 'arcInfo'; info.style.display = 'none'; $('winStats').after(info);
}
function arcSave() { save.arcade = save.arcade || { best: {}, clears: {} }; return save.arcade; }
function arcOpen() { openSelect('bot'); ARC.picking = true; refreshSelect(); }
function arcBegin(me, skin) {
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const koe = CHARS.findIndex(c => c.id === 'koeguy'), fort = STAGES.findIndex(s => s.id === 'koefort');
  const foes = shuffle(CHARS.map((c, i) => i).filter(i => i !== me && i !== koe)).slice(0, ARC.total - 1);
  const stages = shuffle(STAGES.map((s, i) => i).filter(i => i !== fort));
  ARC.ladder = foes.map((f, i) => ({ foe: f, skin: Math.floor(Math.random() * CHARS[f].skins.length), stage: stages[i % stages.length], level: i < 2 ? 0 : i < 5 ? 1 : 2 }));
  ARC.ladder.push({ foe: koe, skin: 0, stage: fort, level: 2, boss: true });
  Object.assign(ARC, { on: true, picking: false, me, skin, round: 1, score: 0, continues: 0, state: 'new' });
  startMatch();
}
function arcBanner(big, small) {
  const b = $('arcBanner'); b.innerHTML = `<b>${big}</b><span>${small}</span>`; b.classList.add('on');
  clearTimeout(arcBanner._t); arcBanner._t = setTimeout(() => b.classList.remove('on'), 2600);
}
function arcEnd() { ARC.on = false; ARC.picking = false; $('arcBanner').classList.remove('on'); }

// ----- the select screen: only Player 1 picks, then the ladder begins -----
{
  const base = openSelect;
  openSelect = function (mode) { arcEnd(); base(mode); };
}
{
  const base = show;
  show = function (id) { if (id === 'title') arcEnd(); return base(id); };
}
{
  const base = lock;
  lock = function (s) { base(s); if (ARC.picking && s === 0 && sel.ready[0]) arcBegin(sel.pick[0], sel.skin[0]); };
}
{
  const base = refreshSelect;
  refreshSelect = function () {
    base();
    if (!ARC.picking) return;
    $('botGrp').style.display = 'none';
    const slot = $('slot2'), c = CHARS[sel.cur[0]], best = arcSave().best[c.id];
    slot.querySelector('.nm').textContent = 'Arcade'; slot.querySelector('.nm').style.color = '#2a6fdb';
    slot.querySelector('.who').textContent = 'Arcade · 8 rounds'; slot.querySelector('.who').style.color = '#2a6fdb';
    slot.querySelector('.skins').innerHTML = '';
    slot.querySelector('.st').innerHTML = `7 CPUs, then the final boss${best ? ` · best with ${c.name}: <b>${best.toLocaleString()}</b>` : ''}${arcSave().clears[c.id] ? ' ★' : ''}`;
    slot.style.borderColor = '#2a6fdb';
  };
}
{ // R / Enter, or the Rematch button: next round, try again, or play the ladder again
  const base = startMatch;
  startMatch = function () {
    if (!ARC.on) return base();
    if (ARC.state === 'won') { if (ARC.round >= ARC.total) return arcBegin(ARC.me, ARC.skin); ARC.round++; }
    else if (ARC.state === 'lost') { ARC.continues++; ARC.score = Math.max(0, ARC.score - 2000); }
    ARC.state = 'playing';
    const R = ARC.ladder[ARC.round - 1];
    const keep = { mode: cfg.mode, stocks: cfg.stocks, botLevel: cfg.botLevel, stageSize: cfg.stageSize, pick: sel.pick.slice(), skin: sel.skin.slice(), stage: sel.stage, music: sel.music };
    let last = null; try { last = localStorage.getItem(LAST_KEY); } catch (e) { }
    Object.assign(cfg, { mode: 'bot', stocks: R.boss ? 3 : 2, botLevel: R.level, stageSize: 'small' });
    sel.pick = [ARC.me, R.foe]; sel.skin = [ARC.skin, R.skin]; sel.stage = R.stage; sel.music = R.boss ? 'showdown' : 'auto';
    base();
    Object.assign(cfg, { mode: keep.mode, stocks: keep.stocks, botLevel: keep.botLevel, stageSize: keep.stageSize });
    Object.assign(sel, { pick: keep.pick, skin: keep.skin, stage: keep.stage, music: keep.music });
    try { if (last) localStorage.setItem(LAST_KEY, last); } catch (e) { } // an arcade round doesn't change your remembered setup
    game.arcade = true;
    if (R.boss) { game.fighters[1].arcBoss = true; arcBanner('FINAL ROUND', 'Koeguy, the enemy of the MPC, waits at Koefort!'); }
    else arcBanner(`ROUND ${ARC.round} / ${ARC.total}`, `vs ${CHARS[R.foe].name} · ${STAGES[R.stage].name} · ${['Easy', 'Normal', 'Hard'][R.level]}`);
  };
}
// the boss hits harder and is harder to launch
{
  const base = applyHit;
  applyHit = function (t, h, atk, dirX) {
    const mine = atk && atk.arcBoss && h.dmg > 0, tough = t.arcBoss;
    if (!mine && !tough) return base(t, h, atk, dirX);
    const dmg = h.dmg, kb = h.kb;
    if (mine) h.dmg = Math.round(h.dmg * 1.25);
    if (tough) h.kb *= 0.85;
    try { return base(t, h, atk, dirX); } finally { h.dmg = dmg; h.kb = kb; }
  };
}
// scoring, best scores, and unlocking Koeguy
{
  const base = recordMatch;
  recordMatch = function (g) {
    base(g);
    if (!g.arcade || !ARC.on) return;
    const me = g.fighters[0], R = ARC.ladder[ARC.round - 1];
    ARC.state = g.winner === me ? 'won' : 'lost'; ARC.lastGain = 0;
    if (ARC.state !== 'won') return;
    ARC.lastGain = Math.round((1000 + me.stocks * 500 + Math.max(0, 150 - me.dmg) * 4) * (1 + R.level * 0.5) * (R.boss ? 2 : 1));
    ARC.score += ARC.lastGain;
    if (ARC.round < ARC.total) return;
    const A = arcSave(), id = CHARS[ARC.me].id;
    A.clears[id] = true; A.best[id] = Math.max(A.best[id] || 0, ARC.score);
    if (!save.unlocked.koeguy) { save.unlocked.koeguy = true; g.newly.push(CHARS.find(c => c.id === 'koeguy')); }
    persist();
  };
}
// the results screen tells you how the ladder is going
{
  const base = showResults;
  const btn = $('btnRematch'), normal = btn.innerHTML;
  showResults = function () {
    base();
    const info = $('arcInfo');
    if (!game || !game.arcade || !ARC.on) { info.style.display = 'none'; btn.innerHTML = normal; return; }
    info.style.display = '';
    const next = ARC.ladder[ARC.round];
    if (ARC.state === 'won' && ARC.round >= ARC.total) {
      const best = arcSave().best[CHARS[ARC.me].id];
      info.innerHTML = `<div class="big">ARCADE CLEAR!</div>You beat Koeguy and saved the MPC!<br>Final score: <b>${ARC.score.toLocaleString()}</b> (best: ${best.toLocaleString()}) · continues used: ${ARC.continues}`;
      btn.innerHTML = 'Play Arcade again <kbd>R</kbd>';
      document.querySelector('#results .confetti').textContent = '★ ARCADE CLEAR ★';
    } else if (ARC.state === 'won') {
      info.innerHTML = `<div class="big">Round ${ARC.round} of ${ARC.total} cleared!</div>+${ARC.lastGain.toLocaleString()} points · score: <b>${ARC.score.toLocaleString()}</b><br>Next: ${next.boss ? '<b>FINAL ROUND</b>: Koeguy at Koefort' : `<b>${CHARS[next.foe].name}</b> on ${STAGES[next.stage].name}`}`;
      btn.innerHTML = 'Next fight <kbd>R</kbd>';
    } else {
      info.innerHTML = `<div class="big">Not this time...</div>Round ${ARC.round} of ${ARC.total} · score: <b>${ARC.score.toLocaleString()}</b><br>Try again for a continue (costs 2,000 points), or give up with Main menu`;
      btn.innerHTML = 'Try again <kbd>R</kbd>';
    }
  };
}
// press 3 on the title screen
{
  const base = onMenuKey;
  onMenuKey = function (code) { if (scr === 'title' && code === 'Digit3') { arcOpen(); return; } base(code); };
}
// the Rematch button was linked to the very first version of startMatch, so point it at the current one
$('btnRematch').onclick = () => startMatch();


;// ==================== polish2.js ====================
// ===== Simple aerials, no more attack pop-up words, and a song for the menus =====

// ----- aerials: press attack (F) in the air -----
// neutral = a flip that hits all around, forward / back = a swipe that side, up = a hit above, down = a hit below that sends foes down
function airSwoosh(f, a0, a1, r, dy) { // a quick white arc so you can see the hit
  fx(f, { life: 9, a0, a1, r, upd: follow(f, 0, dy), drawFn(c, p) {
    c.scale(p.face, 1); c.globalAlpha = p.life / 9 * 0.7; c.strokeStyle = '#ffffff'; c.lineCap = 'round';
    c.lineWidth = 5; c.beginPath(); c.arc(0, 0, p.r, p.a0, p.a0 + (p.a1 - p.a0) * Math.min(1, (9 - p.life) / 4 + 0.25)); c.stroke();
  } });
}
function makeAerial(f, type) {
  const w = f.w, h = f.h, B = {
    nair: { kind: 'fwd', start: 4, active: 9, end: 9, roll: true, box: { ox: 0, oy: -h / 2, w: w + 34, h: h + 18, dmg: 7, kb: 5, growth: 0.09, ang: 50, both: true } },
    fair: { kind: 'side', start: 5, active: 5, end: 10, box: { ox: w / 2 + 16, oy: -h * 0.55, w: 46, h: 40, dmg: 9, kb: 6, growth: 0.1, ang: 40 } },
    bair: { kind: 'side', start: 6, active: 5, end: 11, box: { ox: -(w / 2 + 16), oy: -h * 0.5, w: 46, h: 40, dmg: 10, kb: 6.5, growth: 0.11, ang: 38, both: true } },
    uair: { kind: 'up', start: 4, active: 6, end: 9, box: { ox: 0, oy: -h - 14, w: w + 22, h: 36, dmg: 8, kb: 6, growth: 0.1, ang: 85 } },
    dair: { kind: 'down', start: 7, active: 6, end: 12, box: { ox: 0, oy: 10, w: Math.max(36, w), h: 32, dmg: 10, kb: 5.5, growth: 0.09, ang: -70, both: true } }
  }[type];
  const S = B.start, E = S + B.active;
  return { kind: B.kind, aerial: type, roll: B.roll, t: 0, dur: E + B.end, air: true, hit: new Set(), ctrl: true,
    update(f, t) {
      if (t !== S) return;
      sfx.swing();
      if (type === 'nair') airSwoosh(f, -Math.PI, Math.PI, Math.max(w, h) * 0.6, -h / 2);
      else if (type === 'fair') airSwoosh(f, -1.3, 0.9, w / 2 + 22, -h * 0.55);
      else if (type === 'bair') airSwoosh(f, Math.PI + 1.3, Math.PI - 0.9, w / 2 + 22, -h * 0.5);
      else if (type === 'uair') airSwoosh(f, -Math.PI + 0.3, -0.3, w / 2 + 14, -h * 0.75);
      else airSwoosh(f, 0.3, Math.PI - 0.3, w / 2 + 10, -h * 0.25);
    },
    box: t => t >= S && t < E ? B.box : null };
}
{
  const base = Fighter.prototype.update;
  Fighter.prototype.update = function (inp) {
    const free = inp && inp.atkP && !this.ground && !this.act && !this.helpless && !this.dead && !this.grabbedBy && !this.grabbing && !this.ledge &&
      !(this.hitstun > 0) && !(this.stun > 0) && !(this.lag > 0) && !(this.hold > 0);
    if (free) inp = Object.assign({}, inp, { atkP: 0 }); // the normal attack code would do a ground move in the air
    base.call(this, inp);
    if (free && !this.act && !this.ground && !this.dead) {
      const dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
      this.act = makeAerial(this, inp.u ? 'uair' : inp.d ? 'dair' : !dir ? 'nair' : dir === this.facing ? 'fair' : 'bair');
    }
    // landing during an aerial cancels it, with a tiny landing lag
    if (this.act && this.act.aerial && this.ground) { this.act = null; this.lag = Math.max(this.lag || 0, 4); }
  };
}

// ----- no words popping up from attacks ("Snap!", "TWANG!", "Dizzy!" and so on) -----
floatText = function () { };

// ----- a song on the menus -----
{
  const MENU_SCREENS = ['account', 'title', 'select', 'stages'];
  const menuSong = () => { if (MENU_SCREENS.includes(scr) && !game) Music.play('menu'); };
  const base = show;
  show = function (id) { const r = base(id); if (MENU_SCREENS.includes(id)) menuSong(); return r; };
  // browsers only allow sound after the first click or key press
  const first = () => { removeEventListener('pointerdown', first); removeEventListener('keydown', first); ac(); menuSong(); };
  addEventListener('pointerdown', first); addEventListener('keydown', first);
  // leaving the music menu on the stage screen goes back to the menu song
  const close = closeMusic;
  closeMusic = function () { const was = musicOpen; close(); if (was && scr === 'stages' && !game) Music.play('menu'); };
}


;// ==================== qol4.js ====================
// ===== Settings, a match timer and other quality-of-life touches =====

// ---------------- settings (saved in this browser) ----------------
const SET_KEY = 'mpc_settings';
const SET = Object.assign({ music: 1, sfx: 1, shake: 1, flash: true, rumble: true, timer: true }, (() => { try { return JSON.parse(localStorage.getItem(SET_KEY)) || {}; } catch (e) { return {}; } })());
function saveSettings() { try { localStorage.setItem(SET_KEY, JSON.stringify(SET)); } catch (e) { } }

// music volume: every change of the music level goes through here
{
  let lastDuck = 1;
  const duck = Music.duck, play = Music.play;
  Music.duck = v => { lastDuck = v; duck(v * SET.music); };
  Music.play = id => { play(id); Music.duck(1); }; // starting a song always plays it at the full (chosen) level
  Music.refreshVolume = () => duck(lastDuck * SET.music);
}
// sound effects volume
{
  const t0 = tone, n0 = noise;
  tone = function (f, d, type, v = 0.05, slide) { if (SET.sfx <= 0.01) return; return t0(f, d, type, v * SET.sfx, slide); };
  noise = function (d, v = 0.15, freq) { if (SET.sfx <= 0.01) return; return n0(d, v * SET.sfx, freq); };
}
// screen shake and flashes
{
  const base = render;
  render = function () {
    if (!SET.flash && parts.some(p => p.type === 'flash')) parts = parts.filter(p => p.type !== 'flash');
    const s = shake; shake *= SET.shake;
    try { base(); } finally { shake = s; }
  };
  const vd = vicDraw;
  vicDraw = function () { const s = shakeV; shakeV *= SET.shake; try { vd(); } finally { shakeV = s; } };
}
// controller rumble
{
  const base = rumble;
  rumble = function (f, strength, ms) { if (SET.rumble) base(f, strength, ms); };
}

// ---------------- the settings panel ----------------
{
  const st = document.createElement('style');
  st.textContent = '#setModal{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(29,35,64,.5);z-index:90}' +
    '#setModal.on{display:flex}#setModal .box{width:min(540px,92vw);max-height:90vh;overflow-y:auto;padding:20px 26px;display:flex;flex-direction:column;gap:12px}' +
    '#setModal h3{font-family:var(--display);font-weight:normal;font-size:30px;margin:0}' +
    '.setRow{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;font-weight:700}' +
    '.setRow .ctl{display:flex;align-items:center;gap:6px}.setRow .val{min-width:52px;text-align:center;font-family:var(--display);font-size:20px}' +
    '.setRow .chip.sel{background:var(--ink);color:var(--cream)}' +
    '#titleStats{margin-top:10px;font-size:13px;font-weight:700;opacity:.85}#titleStats b{font-family:var(--display);font-weight:normal;font-size:16px}' +
    '#rosterCount{font-size:15px;font-weight:700;margin-left:12px;opacity:.75;white-space:nowrap}' +
    '#pauseInfo{font-weight:700;font-size:14px;opacity:.85}' +
    '.hideCursor,.hideCursor *{cursor:none!important}';
  document.head.appendChild(st);
  const m = document.createElement('div'); m.id = 'setModal';
  m.innerHTML = `<div class="box sticker"><h3>Settings</h3>
    <div class="setRow"><span>Music volume</span><span class="ctl"><button class="chip" data-k="music" data-d="-1">−</button><span class="val" id="setMusic"></span><button class="chip" data-k="music" data-d="1">+</button></span></div>
    <div class="setRow"><span>Sound effects</span><span class="ctl"><button class="chip" data-k="sfx" data-d="-1">−</button><span class="val" id="setSfx"></span><button class="chip" data-k="sfx" data-d="1">+</button></span></div>
    <div class="setRow"><span>Screen shake</span><span class="ctl" id="setShake"></span></div>
    <div class="setRow"><span>Bright flashes</span><span class="ctl" id="setFlash"></span></div>
    <div class="setRow"><span>Controller rumble</span><span class="ctl" id="setRumble"></span></div>
    <div class="setRow"><span>Match timer</span><span class="ctl" id="setTimer"></span></div>
    <div class="setRow"><span>Full screen</span><span class="ctl"><button class="chip" id="setFull"></button></span></div>
    <div class="pauseBtns"><button class="red" id="setClose">Done <kbd>Esc</kbd></button></div></div>`;
  document.body.appendChild(m);
  const pick = (id, key, opts) => {
    const box = $(id); box.innerHTML = '';
    opts.forEach(([label, v]) => {
      const b = document.createElement('button'); b.className = 'chip' + (SET[key] === v ? ' sel' : ''); b.textContent = label;
      b.onclick = () => { SET[key] = v; saveSettings(); renderSettings(); tone(620, 0.07, 'triangle', 0.04); };
      box.appendChild(b);
    });
  };
  window.renderSettings = function () {
    $('setMusic').textContent = Math.round(SET.music * 100) + '%'; $('setSfx').textContent = Math.round(SET.sfx * 100) + '%';
    pick('setShake', 'shake', [['Full', 1], ['Low', 0.4], ['Off', 0]]);
    pick('setFlash', 'flash', [['On', true], ['Off', false]]);
    pick('setRumble', 'rumble', [['On', true], ['Off', false]]);
    pick('setTimer', 'timer', [['On', true], ['Off', false]]);
    $('setFull').textContent = document.fullscreenElement ? 'Leave full screen' : 'Go full screen';
  };
  m.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
    const k = b.dataset.k; SET[k] = Math.max(0, Math.min(1, Math.round((SET[k] + b.dataset.d * 0.1) * 10) / 10));
    saveSettings(); renderSettings(); if (k === 'music') Music.refreshVolume(); else tone(700, 0.08, 'triangle', 0.05);
  });
  $('setFull').onclick = () => {
    try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) { }
  };
  document.addEventListener('fullscreenchange', () => renderSettings());
  $('setClose').onclick = () => closeSettings();
  m.onclick = e => { if (e.target === m) closeSettings(); };
  window.openSettings = () => { renderSettings(); m.classList.add('on'); };
  window.closeSettings = () => { m.classList.remove('on'); };
  window.settingsOpen = () => m.classList.contains('on');
  // the buttons that open it: on the title screen and in the pause menu
  const b1 = document.createElement('button'); b1.className = 'chip'; b1.type = 'button'; b1.id = 'btnSettings'; b1.textContent = '⚙ Settings';
  document.querySelector('#title .tLinks').appendChild(b1); b1.onclick = () => { ac(); openSettings(); };
  const b2 = document.createElement('button'); b2.id = 'btnPauseSettings'; b2.textContent = 'Settings';
  document.querySelectorAll('#pauseMain .pauseBtns')[1].appendChild(b2); b2.onclick = () => openSettings();
  Music.refreshVolume();
}
// keys while the panel is open: Esc closes it, nothing else happens behind it
{
  const base = onMenuKey;
  onMenuKey = function (code) {
    if (settingsOpen()) { if (code === 'Escape' || code === 'KeyG') closeSettings(); return; }
    base(code);
  };
  if (typeof navLayer === 'function') {
    const nl = navLayer;
    navLayer = function () { return settingsOpen() ? [$('setModal'), 'button'] : nl(); };
  }
}

// ---------------- match timer ----------------
const fmtTime = f => { const s = Math.floor(f / 60); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
{
  const base = step;
  let idle = 0;
  addEventListener('mousemove', () => { idle = 0; });
  step = function () {
    base();
    if (game && scr === 'fight' && game.count <= 0 && !game.over) game.timeF = (game.timeF || 0) + 1;
    // hide the mouse pointer during a fight once it hasn't moved for 2 seconds
    idle++; document.body.classList.toggle('hideCursor', scr === 'fight' && idle > 120);
  };
}
{
  const base = drawCountdown;
  drawCountdown = function () {
    base();
    if (SET.timer && game.count <= 50) { // a small clock at the top
      const txt = fmtTime(game.timeF || 0);
      cx.save(); cx.font = 'bold 18px Bahnschrift, "Trebuchet MS", sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      const w = cx.measureText(txt).width + 26;
      cx.fillStyle = 'rgba(29,35,64,.78)'; cx.beginPath(); cx.roundRect(W / 2 - w / 2, 18, w, 28, 14); cx.fill();
      cx.fillStyle = '#fff6e6'; cx.fillText(txt, W / 2, 33); cx.restore();
    }
    if (game.count > 0) { // reminder how to pause, during the countdown
      cx.save(); cx.font = 'bold 15px Bahnschrift, "Trebuchet MS", sans-serif'; cx.textAlign = 'center'; cx.globalAlpha = Math.min(1, game.count / 40);
      cx.fillStyle = 'rgba(29,35,64,.7)'; cx.fillText('Esc or + on a controller to pause', W / 2, H - 22); cx.restore();
    }
  };
}

// ---------------- results: match time and shortcuts ----------------
{
  $('btnReselect').innerHTML = 'Character select <kbd>C</kbd>';
  $('btnMenu').innerHTML = 'Main menu <kbd>M</kbd>';
  const base = showResults;
  showResults = function () {
    base();
    const cf = document.querySelector('#results .confetti');
    if (game && game.timeF) cf.textContent += ` · ${fmtTime(game.timeF)}`;
  };
  const mk = onMenuKey;
  onMenuKey = function (code) {
    if (scr === 'results' && !settingsOpen() && !(VIC.on && !VIC.shown)) {
      if (code === 'KeyC') { $('btnReselect').click(); return; }
      if (code === 'KeyM') { $('btnMenu').click(); return; }
    }
    mk(code);
  };
}

// ---------------- pause menu: what's going on ----------------
{
  const info = document.createElement('div'); info.id = 'pauseInfo';
  $('pauseMain').querySelector('h2').after(info);
  const base = openPause;
  openPause = function () {
    base();
    if (!game) return;
    const [a, b] = game.fighters, nm = f => (f.brain ? 'CPU' : f.tag || 'P' + (f.idx + 1)) + ' ' + f.def.name;
    info.textContent = `${STAGE.name} · ${fmtTime(game.timeF || 0)} · ${nm(a)} ${Math.floor(a.dmg)}% (${a.stocks}) vs ${nm(b)} ${Math.floor(b.dmg)}% (${b.stocks})`;
  };
}

// ---------------- title: your progress at a glance ----------------
{
  const box = document.createElement('div'); box.id = 'titleStats';
  document.querySelector('#title .tLinks').after(box);
  const fill = () => {
    const total = CHARS.filter(c => c.lock).length, open = CHARS.filter(c => c.lock && !isLocked(c)).length;
    const clears = save.arcade ? Object.keys(save.arcade.clears || {}).length : 0;
    box.innerHTML = `<b>${save.matches || 0}</b> matches · <b>${save.kos || 0}</b> KOs · <b>${open}/${total}</b> secret fighters found${clears ? ` · <b>${clears}</b> arcade clears` : ''}`;
  };
  const base = show;
  show = function (id) { const r = base(id); if (id === 'title') fill(); return r; };
  fill();
}
// ---------------- fighter select: how many you have ----------------
{
  const span = document.createElement('span'); span.id = 'rosterCount';
  document.querySelector('#select .sHead h2').appendChild(span);
  const base = openSelect;
  openSelect = function (mode) {
    base(mode);
    span.textContent = `${CHARS.filter(c => !isLocked(c)).length} / ${CHARS.length} unlocked`;
  };
}

// ---------------- don't lose a fight by closing the tab by accident ----------------
addEventListener('beforeunload', e => {
  if (scr === 'fight' || scr === 'paused' || (typeof ARC !== 'undefined' && ARC.on)) { e.preventDefault(); e.returnValue = ''; }
});


;// ==================== stagesel.js ====================
// ===== Stage select, redone =====
// A scrolling strip of stage cards that keeps the chosen one in the middle, and a bigger info card with
// a little map of the platforms, the stage's song, and what is special about it.
{
  const st = document.createElement('style');
  st.textContent = `
#stages .stInfo{max-width:min(620px,56vw);display:grid;grid-template-columns:1fr auto;gap:2px 18px;align-items:start}
#stages .stInfo .kicker,#stages .stInfo h2,#stages .stInfo p{grid-column:1}
#stageMap{grid-column:2;grid-row:1 / span 4;width:200px;height:96px;border:2px solid var(--ink);border-radius:10px;background:rgba(29,35,64,.08);align-self:center}
.stFacts{grid-column:1;display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.stFacts span{font-size:12px;font-weight:700;padding:3px 9px;border:2px solid var(--ink);border-radius:999px;background:#fff6e6;white-space:nowrap}
.stFacts span.song{background:var(--ink);color:var(--cream)}
.stFacts span.warn{background:#ffe1d6;border-color:#c0392b;color:#8e2a20}
.stStrip{position:relative;display:flex;align-items:center;gap:8px}
.stStrip .arw{flex:none;width:40px;height:40px;border-radius:50%;padding:0;font-size:18px;line-height:1}
#stageGrid.stageGrid{display:flex!important;gap:12px;overflow-x:auto;overflow-y:visible;scroll-behavior:smooth;padding:16px 8px 12px;flex:1;scrollbar-width:thin;mask-image:linear-gradient(90deg,transparent 0,#000 40px,#000 calc(100% - 40px),transparent 100%)}
#stageGrid .scard{flex:0 0 clamp(150px,15vw,230px);position:relative;padding:3px;border-radius:13px;box-shadow:3px 3px 0 var(--ink)}
#stageGrid .scard canvas{border:none;border-radius:10px}
#stageGrid .scard h3{position:absolute;left:8px;right:8px;bottom:7px;margin:0;color:#fff;font-size:clamp(12px,1.7vh,15px);text-shadow:0 2px 0 #1d2340,0 0 6px rgba(0,0,0,.7)}
#stageGrid .scard .badges{position:absolute;top:6px;right:6px;display:flex;gap:3px}
#stageGrid .scard .badges i{font-style:normal;font-size:12px;background:rgba(255,246,230,.92);border:1.5px solid var(--ink);border-radius:8px;padding:0 4px;line-height:18px}
#stageGrid .scard .last{position:absolute;top:6px;left:6px;font-size:10px;font-weight:700;background:var(--red);color:#fff;border-radius:6px;padding:1px 6px}
#stageGrid .scard.on{transform:translateY(-8px) scale(1.06);outline:4px solid var(--red);outline-offset:2px;background:#fff1c9;z-index:1}
#stageGrid .scard:hover{transform:translateY(-4px)}
#stageGrid .scard.on:hover{transform:translateY(-8px) scale(1.06)}`;
  document.head.appendChild(st);
}
const STAGE_FACT = {
  koefort: ['🔥 Fire bursts from the floor', true], reef: ['🫧 Underwater', false], disco: ['🪩 Light-up dance floor', false],
  station: ['🚆 Trains rush past', false], riverboat: ['⛵ On a moving boat', false], space: ['🚀 In orbit', false], iceberg: ['🧊 Club HQ', false]
};
const WEATHER_NAME = { snow: '❄ Snow', petals: '🌸 Petals', bubbles: '🫧 Bubbles', leaves: '🍂 Falling leaves', dust: '✨ Dust in the air' };
{
  const grid = $('stageGrid'), info = document.querySelector('#stages .stInfo');
  // arrows on both sides of the strip
  const strip = document.createElement('div'); strip.className = 'stStrip';
  grid.parentNode.insertBefore(strip, grid);
  const prev = document.createElement('button'); prev.className = 'arw'; prev.textContent = '◀'; prev.setAttribute('aria-label', 'Previous stage');
  const next = document.createElement('button'); next.className = 'arw'; next.textContent = '▶'; next.setAttribute('aria-label', 'Next stage');
  strip.append(prev, grid, next);
  const step = d => { sel.stageCur = (sel.stageCur + d + STAGES.length) % STAGES.length; refreshStages(); tone(880, 0.03, 'triangle', 0.025); };
  prev.onclick = () => step(-1); next.onclick = () => step(1);
  // badges and a "last played" tag on the cards
  let lastId = null; try { lastId = (JSON.parse(localStorage.getItem(LAST_KEY) || 'null') || {}).stage; } catch (e) { }
  document.querySelectorAll('#stageGrid .scard').forEach((el, i) => {
    const s = STAGES[i], b = document.createElement('div'); b.className = 'badges';
    if (s.grav < 1) b.innerHTML += '<i title="Low gravity">🪶</i>';
    if (STAGE_FACT[s.id] && STAGE_FACT[s.id][1]) b.innerHTML += '<i title="Hazard">⚠</i>';
    if (s.weather && s.weather !== 'none') b.innerHTML += `<i title="${WEATHER_NAME[s.weather] || ''}">${(WEATHER_NAME[s.weather] || '').split(' ')[0]}</i>`;
    el.appendChild(b);
    if (s.id === lastId) { const l = document.createElement('div'); l.className = 'last'; l.textContent = 'Last played'; el.appendChild(l); }
  });
  // the info card: facts and a little map of the platforms
  const facts = document.createElement('div'); facts.className = 'stFacts'; info.appendChild(facts);
  const map = document.createElement('canvas'); map.id = 'stageMap'; map.width = 400; map.height = 192; info.appendChild(map);
  function drawMap(s) {
    const c = map.getContext('2d'), m = s.main, x0 = m.x1 - 140, x1 = m.x2 + 140, y0 = 200, y1 = 620;
    const k = Math.min(map.width / (x1 - x0), map.height / (y1 - y0)), ox = (map.width - (x1 - x0) * k) / 2;
    const X = x => ox + (x - x0) * k, Y = y => (y - y0) * k;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, map.width, map.height);
    c.fillStyle = '#1d2340'; c.beginPath(); c.moveTo(X(m.x1), Y(m.y)); c.lineTo(X(m.x2), Y(m.y)); c.lineTo(X(m.x2 - 30), Y(m.bottom)); c.quadraticCurveTo(X(s.cx), Y(m.bottom + 80), X(m.x1 + 30), Y(m.bottom)); c.closePath(); c.fill();
    c.fillStyle = '#e63946'; c.fillRect(X(m.x1), Y(m.y) - 3, (m.x2 - m.x1) * k, 6);
    s.plats.forEach(p => { c.fillStyle = '#2a6fdb'; c.beginPath(); c.roundRect(X(p.x1), Y(p.y) - 4, (p.x2 - p.x1) * k, 8, 4); c.fill(); });
    c.fillStyle = 'rgba(29,35,64,.55)'; c.font = 'bold 18px Bahnschrift, "Trebuchet MS", sans-serif'; c.textAlign = 'left';
    c.fillText(`${s.plats.length} platform${s.plats.length === 1 ? '' : 's'}`, 10, 24);
  }
  function updateFacts() {
    const s = STAGES[sel.stageCur]; if (!s) return;
    const songId = sel.music === 'auto' ? STAGE_SONG[s.id] : sel.music, song = Music.SONGS[songId];
    const out = [];
    out.push(`<span class="song">♪ ${song ? song.name : 'No music'}</span>`);
    out.push(`<span>${s.grav < 1 ? '🪶 Low gravity' : '⬇ Normal gravity'}</span>`);
    if (WEATHER_NAME[s.weather]) out.push(`<span>${WEATHER_NAME[s.weather]}</span>`);
    if (STAGE_FACT[s.id]) out.push(`<span class="${STAGE_FACT[s.id][1] ? 'warn' : ''}">${STAGE_FACT[s.id][0]}</span>`);
    facts.innerHTML = out.join('');
    drawMap(s);
    // keep the chosen card in the middle of the strip
    const el = grid.querySelectorAll('.scard')[sel.stageCur];
    if (el) grid.scrollTo({ left: el.offsetLeft - grid.clientWidth / 2 + el.offsetWidth / 2, behavior: scr === 'stages' ? 'smooth' : 'auto' });
  }
  const base = refreshStages;
  refreshStages = function () { base(); updateFacts(); };
  // choosing a song updates the music fact too
  const cm = chooseMusic;
  chooseMusic = function () { cm(); updateFacts(); };
  // a big "fight here" button next to Back and Random
  const go = document.createElement('button'); go.className = 'red'; go.id = 'btnStageGo'; go.innerHTML = 'Fight here! <kbd>F</kbd>';
  document.querySelector('#stages .stOpts .actions').appendChild(go); go.onclick = () => pickStage();
  // the key tip
  const tip = document.querySelector('#stages .stBottom .tip');
  if (tip) tip.innerHTML = '<kbd>A</kbd><kbd>D</kbd> or <kbd>←</kbd><kbd>→</kbd> browse · <kbd>F</kbd> / <kbd>Enter</kbd> fight · <kbd>G</kbd> back · <kbd>1</kbd> music · <kbd>2</kbd> stage size · <kbd>R</kbd> random';
  // R picks a random stage
  const mk = onMenuKey;
  onMenuKey = function (code) {
    if (scr === 'stages' && !musicOpen && code === 'KeyR' && !(typeof settingsOpen === 'function' && settingsOpen())) { $('btnStageRandom').click(); return; }
    mk(code);
  };
}


;// ==================== fit.js ====================
// ===== The "Maastrichtse Penguin Club presents" line sits next to the language picker, so the title has room to fit =====
{
  const top = $('topLeft'), pick = $('langPick');
  if (top && pick) top.insertBefore(pick, top.firstChild);
}

