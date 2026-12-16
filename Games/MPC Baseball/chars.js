// ===== MPC Baseball fighters (drawn on canvas, facing right, feet at 0,0, ~100px tall at s=1) =====
function ell(c, x, y, rx, ry, col, rot) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }
function eyes(c, x, y, r, gap, col) { ell(c, x - gap, y, r, r * 1.2, col || '#111'); ell(c, x + gap, y, r, r * 1.2, col || '#111'); ell(c, x - gap + r * .3, y - r * .4, r * .35, r * .35, '#fff'); ell(c, x + gap + r * .3, y - r * .4, r * .35, r * .35, '#fff'); }
function beakOval(c, x, y, w, h, col) { ell(c, x, y, w, h, col || '#f39a1e'); }
function diamondBeak(c, x, y, r, col) { c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * .8, y); c.lineTo(x, y + r); c.lineTo(x - r * .8, y); c.closePath(); c.fillStyle = col || '#f5a623'; c.fill(); }
function feet(c, col, w) { ell(c, -12 * (w || 1), -3, 11, 5, col); ell(c, 12 * (w || 1), -3, 11, 5, col); }
function flip(c, x, y, len, ang, col) { c.save(); c.translate(x, y); c.rotate(ang); ell(c, 0, len / 2, 8, len / 2, col); c.restore(); }

// generic penguin
function penguin(c, o, t, arm) {
  const h = o.h || 80, w = o.w || 32;
  feet(c, o.feet || '#f39a1e');
  ell(c, 0, -h / 2 - 4, w, h / 2, o.body || '#1d2230');
  ell(c, 4, -h / 2 + 2, w * .66, h * .38, o.belly || '#fff');
  if (o.head) ell(c, 2, -h * .8, w * .8, h * .26, o.head);
  flip(c, -w * .8, -h * .7, h * .42, .35, o.flip || o.body || '#1d2230');
  if (o.after) o.after(c, h, w, t);
  const ey = -h * .82; eyes(c, 6, ey, 3.2, 8);
  if (o.beak !== false) beakOval(c, 14, ey + 9, o.bw || 8, o.bh || 4, o.beakCol);
  arm(c, w * .55, -h * .6, o.flip || o.body || '#1d2230');
}
function duck(c, o, t, arm) {
  feet(c, '#f39a1e');
  ell(c, 0, -34, 32, 30, '#ffe58a'); ell(c, 2, -78, 24, 22, '#ffe58a');
  if (o.ring) { ell(c, 0, -32, 36, 10, o.ring); ell(c, 0, -32, 26, 5, '#ffe58a'); if (o.stripe) { for (let i = -2; i <= 2; i++) ell(c, i * 13, -32, 4, 9, o.stripe); } }
  eyes(c, 8, -82, 3.4, 8); beakOval(c, 22, -74, 10, 5, '#f39a1e');
  if (o.after) o.after(c, t);
  arm(c, 16, -48, '#f7d65e');
}
function dun(c, o, t, arm) { // CocoDun family: chicken in a costume
  feet(c, o.feet || '#f39a1e');
  o.suit(c, t);
  ell(c, 2, -62, 4, 4.5, '#111'); ell(c, 14, -62, 4, 4.5, '#111');
  ell(c, 3, -63.5, 1.4, 1.4, '#fff'); ell(c, 15, -63.5, 1.4, 1.4, '#fff');
  diamondBeak(c, 8, -52, 6, o.beak);
  arm(c, 18, -40, o.flip || '#f5f5f5');
}

const CHARS = [
  { id: 'nono', name: 'Nono', role: 'Captain', pow: 4, con: 4, spd: 3, pitch: 4, col: '#c8102e',
    draw(c, t, arm) { penguin(c, { body: '#1d2230', after(c, h, w) {
      c.fillStyle = '#c8102e'; c.beginPath(); c.moveTo(-w * .5, -h * .78); c.quadraticCurveTo(-w * 1.5, -h * .3, -w * 1.1, -8); c.lineTo(-w * .2, -h * .5); c.fill();
      c.fillStyle = '#f2c14e'; c.beginPath(); const y = -h - 2; c.moveTo(-10, y + 6); c.lineTo(-10, y - 6); c.lineTo(-5, y); c.lineTo(0, y - 9); c.lineTo(5, y); c.lineTo(10, y - 6); c.lineTo(10, y + 6); c.fill(); } }, t, arm); } },
  { id: 'gale', name: 'Gale', role: 'Gamer', pow: 3, con: 5, spd: 3, pitch: 3, col: '#2e7d32',
    draw(c, t, arm) { penguin(c, { body: '#1f2a3a', after(c, h, w) {
      c.fillStyle = '#d62828'; c.beginPath(); c.moveTo(-22, -h * .92); c.quadraticCurveTo(0, -h * 1.35, 26, -h * .92); c.fill();
      ell(c, 30, -h * .98, 6, 6, '#fff'); c.fillStyle = '#fff'; c.fillRect(-24, -h * .95, 50, 7);
      c.strokeStyle = '#333'; c.lineWidth = 4; c.beginPath(); c.arc(2, -h * .8, 26, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); ell(c, -22, -h * .78, 5, 8, '#4caf50'); } }, t, arm); } },
  { id: 'owen', name: 'Owen', role: 'Slugger', pow: 5, con: 2, spd: 1, pitch: 2, col: '#8e44ad',
    draw(c, t, arm) {
      feet(c, '#f39a1e');
      const g = c.createLinearGradient(0, -100, 0, 0); ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa'].forEach((k, i) => g.addColorStop(i / 5, k));
      ell(c, 0, -46, 42, 44, g); ell(c, 4, -38, 26, 26, 'rgba(255,255,255,.55)');
      ell(c, -6, -68, 12, 12, '#fff'); ell(c, 18, -68, 12, 12, '#fff'); ell(c, -4, -68, 5, 5, '#111'); ell(c, 20, -68, 5, 5, '#111');
      diamondBeak(c, 7, -56, 6, '#f39a1e'); flip(c, -36, -64, 34, .35, '#8e24aa'); arm(c, 26, -52, '#8e24aa'); } },
  { id: 'seahorse', name: 'Seahorse', role: 'Rhythm', pow: 2, con: 5, spd: 3, pitch: 4, col: '#26a69a',
    draw(c, t, arm) {
      c.strokeStyle = '#26a69a'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(-4, -40); c.quadraticCurveTo(-14, -8, 4, -6); c.quadraticCurveTo(12, -8, 6, -16); c.stroke();
      ell(c, 0, -50, 16, 26, '#26a69a'); ell(c, 5, -48, 8, 18, '#a7ffeb');
      ell(c, 4, -84, 14, 13, '#26a69a'); c.fillStyle = '#26a69a'; c.fillRect(12, -88, 18, 8);
      eyes(c, 6, -88, 3, 0.1); c.strokeStyle = '#222'; c.lineWidth = 4; c.beginPath(); c.arc(4, -86, 17, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); ell(c, -12, -84, 4, 7, '#ff4081');
      arm(c, 12, -58, '#26a69a'); } },
  { id: 'travelpen', name: 'TravelPen', role: 'Sleepy', pow: 2, con: 4, spd: 2, pitch: 3, col: '#81c7f5',
    draw(c, t, arm) {
      c.strokeStyle = '#90caf9'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(-20, -8); c.lineTo(-20, -52); c.arc(0, -52, 20, Math.PI, 0); c.lineTo(20, -8); c.stroke();
      eyes(c, 4, -80, 3, 7); beakOval(c, 6, -71, 6, 3); ell(c, -10, -73, 5, 3, 'rgba(255,120,150,.6)'); ell(c, 18, -73, 5, 3, 'rgba(255,120,150,.6)');
      arm(c, 22, -46, '#90caf9'); } },
  { id: 'cocodun', name: 'CocoDun', role: 'Tropical', pow: 3, con: 4, spd: 3, pitch: 3, col: '#7cb342',
    draw(c, t, arm) { dun(c, { suit(c) { ell(c, 4, -42, 30, 40, '#7cb342'); ell(c, 4, -78, 22, 7, '#f5f5f5'); c.fillStyle = '#fdd835'; c.fillRect(8, -102, 5, 26); } }, t, arm); } },
  { id: 'griella', name: 'Griella', role: 'Tank', pow: 4, con: 3, spd: 1, pitch: 3, col: '#c8a27a',
    draw(c, t, arm) {
      feet(c, '#6d4c41'); c.strokeStyle = '#6d4c41'; c.lineWidth = 4; c.beginPath(); c.moveTo(-38, -40); c.quadraticCurveTo(-52, -36, -48, -24); c.stroke();
      ell(c, 0, -44, 40, 40, '#c8a27a'); ell(c, 4, -26, 26, 18, '#fff');
      ['#e53935', '#1e88e5', '#43a047', '#fdd835', '#8e24aa'].forEach((k, i) => ell(c, -14 + i * 7, -24 + (i % 2) * 8, 3, 3, k));
      const blink = (t % 3) < .25; ell(c, -4, -66, 4, 5, '#111'); if (blink) { c.fillStyle = '#111'; c.fillRect(10, -66, 10, 2); } else ell(c, 15, -66, 4, 5, '#111');
      ell(c, 6, -52, 10, 6, '#f8bbd0'); c.strokeStyle = '#6d4c41'; c.lineWidth = 2; c.beginPath(); c.arc(6, -53, 5, .2, Math.PI - .2); c.stroke();
      arm(c, 30, -46, '#c8a27a'); } },
  { id: 'holliedee', name: 'HollieDee', role: 'Mom', pow: 5, con: 3, spd: 2, pitch: 4, col: '#78909c',
    draw(c, t, arm) { penguin(c, { h: 98, w: 40, body: '#8a96a3', belly: '#cfd8dc', head: '#fff', after(c, h) {
      for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#111' : '#fff'; c.fillRect(-26 + i * 9, -h * .95, 9, 7); c.fillStyle = i % 2 ? '#fff' : '#111'; c.fillRect(-26 + i * 9, -h * .95 + 7, 9, 5); } } }, t, arm); } },
  { id: 'owa', name: 'OWA', role: 'Trickster', pow: 3, con: 3, spd: 5, pitch: 3, col: '#8d6e63',
    draw(c, t, arm) {
      feet(c, '#5d4037'); c.strokeStyle = '#6d4c41'; c.lineWidth = 5; c.beginPath(); c.moveTo(-20, -30); c.quadraticCurveTo(-46, -40, -36, -70); c.stroke();
      ell(c, 0, -38, 24, 32, '#795548'); ell(c, 0, -32, 15, 20, '#bcaaa4'); ell(c, 2, -80, 22, 20, '#795548');
      ell(c, -20, -82, 7, 8, '#bcaaa4'); ell(c, 6, -76, 15, 12, '#d7ccc8');
      c.fillStyle = '#111'; c.fillRect(-2, -88, 6, 2); c.fillRect(10, -88, 6, 2); ell(c, 10, -72, 6, 4, '#c62828');
      arm(c, 18, -48, '#795548'); } },
  { id: 'sheppard', name: 'Sheppard', role: 'Ninja', pow: 3, con: 4, spd: 5, pitch: 4, col: '#1e88e5',
    draw(c, t, arm) {
      c.save(); c.translate(0, -48);
      c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 20 : 46, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath();
      c.lineJoin = 'round'; c.lineWidth = 14; c.strokeStyle = '#fff'; c.stroke(); c.save(); c.clip(); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#fff' : '#42a5f5'; c.fillRect(-50, -50 + i * 12, 100, 12); } c.restore();
      [1, 2, 3, 4].forEach(i => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; ell(c, Math.cos(a) * 44, Math.sin(a) * 44, 8, 8, '#8d6e63'); });
      ell(c, 0, -40, 14, 12, '#fff'); c.fillStyle = '#111'; c.fillRect(-12, -44, 26, 7); ell(c, 4, -41, 2.5, 2.5, '#fff'); ell(c, 10, -41, 2.5, 2.5, '#fff');
      c.fillStyle = '#d32f2f'; c.fillRect(-14, -51, 28, 4); c.beginPath(); c.moveTo(-14, -50); c.lineTo(-28, -44); c.lineTo(-26, -52); c.fill(); ell(c, 12, -34, 3, 2, '#f48fb1');
      c.restore(); arm(c, 30, -56, '#8d6e63'); } },
  { id: 'waddles', name: 'Waddles', role: 'Barista', pow: 3, con: 4, spd: 3, pitch: 5, col: '#1565c0',
    draw(c, t, arm) { penguin(c, { h: 96, w: 30, flip: '#1e88e5', feet: '#1e88e5', bw: 9, bh: 4, after(c, h, w) {
      c.fillStyle = '#fff'; c.fillRect(-w - 14, -h * .5, 14, 14); c.fillStyle = '#90a4ae'; c.beginPath(); c.moveTo(-w - 10, -h * .5); c.lineTo(-w - 4, -h * .5 - 10); c.lineTo(-w + 2, -h * .5); c.fill(); } }, t, arm);
      ell(c, 3, -79, 5, 6, '#1565c0'); ell(c, 19, -79, 5, 6, '#1565c0'); } },
  { id: 'pato', name: 'Pato', role: 'Diver', pow: 3, con: 4, spd: 4, pitch: 3, col: '#4fc3f7',
    draw(c, t, arm) { duck(c, { after(c) { c.strokeStyle = '#d32f2f'; c.setLineDash([5, 5]); c.lineWidth = 4; c.beginPath(); c.arc(2, -84, 24, Math.PI * .9, Math.PI * 2.1); c.stroke(); c.setLineDash([]);
      c.fillStyle = 'rgba(129,212,250,.55)'; c.strokeStyle = '#0288d1'; c.lineWidth = 2; [0, 16].forEach(x => { c.beginPath(); c.arc(x, -82, 7, 0, 7); c.fill(); c.stroke(); }); } }, t, arm); } },
  { id: 'verano', name: 'Verano', role: 'Beach', pow: 4, con: 3, spd: 3, pitch: 3, col: '#1976d2',
    draw(c, t, arm) { duck(c, { ring: '#1976d2', stripe: '#fff' }, t, arm); } },
  { id: 'rosa', name: 'Rosa', role: 'Flamingo', pow: 3, con: 4, spd: 4, pitch: 3, col: '#f06292',
    draw(c, t, arm) { duck(c, { ring: '#f48fb1', after(c) { c.strokeStyle = '#f06292'; c.lineWidth = 6; c.beginPath(); c.moveTo(-30, -36); c.quadraticCurveTo(-44, -60, -32, -66); c.stroke(); ell(c, -30, -67, 6, 5, '#f06292'); } }, t, arm); } },
  { id: 'platana', name: 'Platana', role: 'Star', pow: 3, con: 3, spd: 4, pitch: 4, col: '#fdd835',
    draw(c, t, arm) { duck(c, { after(c) { for (let i = -3; i <= 3; i++) { c.save(); c.translate(i * 9, -18); c.rotate(i * .15); ell(c, 0, 0, 4, 12, '#fbc02d'); c.restore(); }
      ell(c, 2, -104, 7, 12, '#fff8e1'); ['-.8', '0', '.8'].forEach(a => { c.save(); c.translate(2, -96); c.rotate(+a); ell(c, 0, 6, 4, 9, '#fdd835'); c.restore(); }); } }, t, arm); } },
  { id: 'mi', name: 'Mi', role: 'Cool', pow: 4, con: 4, spd: 3, pitch: 3, col: '#e53935',
    draw(c, t, arm) { duck(c, { after(c) { [0, 16].forEach(x => { c.beginPath(); c.moveTo(x - 9, -86); c.arc(x, -86, 9, 0, Math.PI); c.fillStyle = '#e53935'; c.fill(); c.strokeStyle = '#2e7d32'; c.lineWidth = 3; c.stroke(); });
      ell(c, -22, -26, 12, 9, '#e53935'); c.strokeStyle = '#2e7d32'; c.lineWidth = 3; c.beginPath(); c.ellipse(-22, -26, 12, 9, 0, 0, 7); c.stroke(); } }, t, arm); } },
  { id: 'peanut', name: 'Peanut', role: 'Rookie', pow: 2, con: 4, spd: 4, pitch: 2, col: '#1a237e',
    draw(c, t, arm) { penguin(c, { h: 62, w: 22, body: '#1a237e', head: '#fff', bw: 7, bh: 3 }, t, arm); ell(c, -26, -32, 5, 8, '#d7a86e'); } },
  { id: 'pumpkindun', name: 'PumpkinDun', role: 'Harvest', pow: 4, con: 3, spd: 2, pitch: 3, col: '#ef6c00',
    draw(c, t, arm) { dun(c, { beak: '#d84315', flip: '#d84315', suit(c) { [-24, 24, -12, 12, 0].forEach((x, i) => ell(c, x + 4, -42, i < 2 ? 18 : 14, 38, i % 2 ? '#fb8c00' : '#f57c00'));
      c.fillStyle = '#5d4037'; c.fillRect(2, -90, 5, 12); ell(c, 16, -84, 9, 4, '#43a047', -.4); } }, t, arm); } },
  { id: 'brocodun', name: 'BrocoDun', role: 'Healthy', pow: 3, con: 4, spd: 3, pitch: 4, col: '#388e3c',
    draw(c, t, arm) { dun(c, { flip: '#9ccc65', suit(c) { ell(c, 6, -34, 22, 34, '#66bb6a'); [[-18, -80], [0, -88], [20, -84], [30, -70], [-24, -66], [8, -74]].forEach(([x, y]) => ell(c, x + 4, y, 15, 14, '#2e7d32')); } }, t, arm); } },
  { id: 'xping', name: 'X-Ping', role: 'Festive', pow: 4, con: 4, spd: 3, pitch: 4, col: '#c62828',
    draw(c, t, arm) { const sw = Math.sin(t * 3) * .2; penguin(c, { body: '#111', flip: '#111', feet: '#111', bw: 10, bh: 5, after(c, h) {
      [-10, 14].forEach(x => { c.save(); c.translate(x, -h * .98); c.rotate(sw); c.strokeStyle = '#c62828'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -22); c.moveTo(0, -12); c.lineTo(8, -20); c.stroke(); c.restore(); });
      for (let i = 0; i < 9; i++) { c.fillStyle = ['#c62828', '#2e7d32', '#fff'][i % 3]; c.fillRect(-26 + i * 6, -h * .66, 6, 9); } } }, t, arm); } },
  { id: 'happyping', name: 'HappyPing', role: '& Chabwick', pow: 3, con: 5, spd: 3, pitch: 4, col: '#9ccc65',
    draw(c, t, arm) { penguin(c, { h: 74, w: 34, body: '#111', bw: 6, bh: 3, after(c, h) {
      ell(c, 2, -h - 2, 40, 7, '#aed581'); ell(c, 2, -h - 10, 16, 12, '#aed581'); c.fillStyle = '#e53935'; c.fillRect(-14, -h - 6, 32, 3); } }, t, arm);
      ell(c, -42, -14, 12, 12, '#111'); ell(c, -38, -16, 6, 6, '#fff'); ell(c, -36, -16, 1.6, 1.6, '#111'); } },
];

// draw a character with a bat. swing: 0 = ready, 1 = follow through, null = no bat (glove)
function drawBatter(c, ch, x, y, s, t, swing, dir) {
  c.save(); c.translate(x, y); c.scale(s * (dir || 1), s);
  ell(c, 0, 0, 40, 7, 'rgba(0,0,0,.18)');
  ch.draw(c, t, (c, ax, ay, col) => {
    if (swing == null) { ell(c, ax, ay + 10, 8, 14, col); ell(c, ax + 4, ay + 22, 9, 8, '#8d5a2b'); return; }
    const a = -2.3 + swing * 3.6;
    c.save(); c.translate(ax, ay); c.rotate(a);
    c.fillStyle = '#c58b4f'; c.beginPath(); c.moveTo(-3, 0); c.lineTo(3, 0); c.lineTo(6, -62); c.quadraticCurveTo(0, -70, -6, -62); c.closePath(); c.fill();
    c.fillStyle = '#7a4a22'; c.fillRect(-3, -4, 6, 10); c.restore();
    ell(c, ax, ay, 8, 8, col);
  });
  c.restore();
}
function drawPitcher(c, ch, x, y, s, t, phase) {
  c.save(); c.translate(x, y); c.scale(s, s);
  ell(c, 0, 0, 40, 7, 'rgba(0,0,0,.18)');
  ch.draw(c, t, (c, ax, ay, col) => {
    const a = phase == null ? .3 : -2.6 + phase * 3.4;
    c.save(); c.translate(ax, ay); c.rotate(a); ell(c, 0, 14, 8, 15, col);
    if (phase != null && phase < .7) ell(c, 0, 30, 6, 6, '#fff');
    c.restore();
  });
  c.restore();
}
