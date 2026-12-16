
;// ==================== chars.js ====================
// ===== Drawing helpers =====
function ell(c, x, y, rx, ry, fill, rot) {
  c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, Math.PI * 2);
  c.fillStyle = fill; c.fill();
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, col, w) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
// limb angle: 0 = hanging down, -1.57 = pointing forward, -3 = raised up
function limbAngle(p, idle) {
  if (p.atk === 'charge') return 0.9 + Math.sin(p.t * 1.3) * 0.12;
  if (p.atk === 'side') return -1.5 - Math.min(1, p.atkT / 6) * 0.3;
  if (p.atk === 'fwd') return -1.75 + Math.min(1, p.atkT / 8) * 0.5;
  if (p.atk === 'up') return -2.9;
  if (p.atk === 'down') return 0.1;
  if (p.atk === 'spc' || p.atk === 'grab') return -1.5;
  if (p.atk === 'upspc') return -2.6 + Math.sin(p.t * 0.9) * 0.5;
  if (p.hurt) return -2.4 + Math.sin(p.t * 0.6) * 0.4;
  if (p.air) return -0.9 + Math.sin(p.t * 0.45) * 0.6;
  return (idle || 0.35) + Math.sin(p.t * 0.08) * 0.08 + (p.run ? Math.sin(p.t * 0.35) * 0.4 : 0);
}
function flipper(c, x, y, a, rx, ry, col) {
  c.save(); c.translate(x, y); c.rotate(a); ell(c, 0, ry * 0.8, rx, ry, col); c.restore();
}
function eye(c, x, y, r, p, iris) {
  if (p.hurt) {
    line(c, x - r * 0.7, y - r * 0.7, x + r * 0.7, y + r * 0.7, '#111', 2.2);
    line(c, x + r * 0.7, y - r * 0.7, x - r * 0.7, y + r * 0.7, '#111', 2.2);
    return;
  }
  const blink = ((p.t + 100) % 190) < 6;
  ell(c, x, y, r, blink ? 0.8 : r * 1.08, '#fff');
  if (blink) return;
  if (iris) ell(c, x + r * 0.2, y, r * 0.66, r * 0.7, iris);
  ell(c, x + r * 0.3, y, r * 0.42, r * 0.48, '#111');
  ell(c, x + r * 0.45, y - r * 0.3, r * 0.18, r * 0.18, '#fff');
}

// ===== Nono: leader penguin =====
// Shaped like a traffic cone with a round head. Creme belly and face, black back and back of the head,
// a black stripe from between his eyes down to his round beak, oval eyes next to that stripe,
// flippers black on top and white below, and creme-to-yellow beak and penguin feet.
const NONO_K = '#15161c', NONO_CR = '#fff4dc';
function nonoYel(c, y1, y2) { const g = c.createLinearGradient(0, y1, 0, y2); g.addColorStop(0, '#fff1c4'); g.addColorStop(1, '#ffd23f'); return g; }
function nonoFlipper(c, x, y, a) { // split lengthwise: black back half, white front half
  c.save(); c.translate(x, y); c.rotate(a);
  c.beginPath(); c.ellipse(0, 12, 6, 14, 0, 0, Math.PI * 2); c.fillStyle = NONO_K; c.fill();
  c.clip(); c.fillStyle = '#ffffff'; c.fillRect(0, -3, 7, 30);
  c.restore();
}
function nonoFoot(c, x, y) { // a penguin foot with three toes
  c.save(); c.translate(x, y);
  c.beginPath();
  c.moveTo(-9, 1); c.quadraticCurveTo(-8, -5, 0, -4); c.quadraticCurveTo(8, -5, 10, 1);
  c.quadraticCurveTo(7, 3, 4, 1); c.quadraticCurveTo(1, 3, -2, 1); c.quadraticCurveTo(-5, 3, -9, 1); c.closePath();
  c.fillStyle = nonoYel(c, -5, 3); c.fill();
  c.restore();
}
function drawNono(c, p) {
  const fs = p.run ? Math.sin(p.t * 0.35) * 5 : 0;
  const bob = p.run ? -Math.abs(Math.sin(p.t * 0.35)) * 3 : Math.sin(p.t * 0.06);
  c.save(); c.translate(0, bob);
  if (p.slide) { c.translate(0, 18); c.rotate(1.35); }
  // a small round butt at the back: black on top, white underneath
  c.save(); c.beginPath(); c.ellipse(-17.5, -7, 4.5, 4, 0, 0, Math.PI * 2); c.fillStyle = NONO_K; c.fill();
  c.clip(); c.fillStyle = '#ffffff'; c.fillRect(-23, -7, 10, 5); c.restore();
  // traffic-cone body (a bit slimmer): black back, creme belly at the front
  c.fillStyle = NONO_K; c.beginPath();
  c.moveTo(-6, -40); c.lineTo(9, -40); c.quadraticCurveTo(16, -20, 18, -7); c.quadraticCurveTo(18, -3, 14, -3);
  c.lineTo(-13, -3); c.quadraticCurveTo(-17, -3, -16.5, -7); c.quadraticCurveTo(-14, -20, -6, -40); c.fill();
  c.fillStyle = NONO_CR; c.beginPath();
  c.moveTo(1.5, -40); c.lineTo(9, -40); c.quadraticCurveTo(15, -20, 16, -8); c.quadraticCurveTo(16, -5, 13, -5);
  c.lineTo(-3, -5); c.quadraticCurveTo(-5, -20, 1.5, -40); c.fill();
  // penguin feet on the front of his body
  nonoFoot(c, -1 + fs, -2 - bob); nonoFoot(c, 12 - fs, -2 - bob);
  // round head: black back of the head, round creme face, shaded like a ball
  c.save();
  c.beginPath(); c.arc(3, -51, 15.5, 0, Math.PI * 2); c.fillStyle = NONO_K; c.fill(); c.clip();
  c.beginPath(); c.arc(9, -50, 12.5, 0, Math.PI * 2); c.fillStyle = NONO_CR; c.fill();
  const sh = c.createRadialGradient(-1, -59, 2, 3, -51, 16);
  sh.addColorStop(0, 'rgba(255,255,255,.28)'); sh.addColorStop(0.55, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,.28)');
  c.fillStyle = sh; c.fillRect(-14, -68, 34, 34);
  c.restore();
  // black stripe from between the eyes down to the beak
  c.fillStyle = NONO_K; c.beginPath();
  c.moveTo(5.5, -63); c.lineTo(9.5, -63); c.quadraticCurveTo(9, -52, 8.6, -45); c.lineTo(6.4, -45); c.quadraticCurveTo(6, -52, 5.5, -63); c.fill();
  // oval eyes right next to the stripe
  if (p.hurt) { eye(c, 3, -52, 2.6, p); eye(c, 12.5, -52, 2.6, p); }
  else if (((p.t + 100) % 190) < 6) { line(c, 1, -52, 5, -52, '#111', 1.6); line(c, 10.5, -52, 14.5, -52, '#111', 1.6); }
  else [[3, -52], [12.5, -52]].forEach(([x, y]) => { ell(c, x, y, 2.2, 3.4, '#111'); ell(c, x - 0.6, y - 1.3, 0.8, 0.9, '#ffffff'); });
  // round beak just below the black stripe
  c.beginPath(); c.arc(7.5, -42, 3.6, 0, Math.PI * 2); c.fillStyle = nonoYel(c, -46, -38); c.fill();
  nonoFlipper(c, 2, -36, limbAngle(p));
  c.restore();
}

// ===== Minnie Mouse: cheese lover =====
function drawMinnie(c, p) {
  const fs = p.run ? Math.sin(p.t * 0.45) * 6 : 0;
  const bob = p.run ? -Math.abs(Math.sin(p.t * 0.45)) * 3 : Math.sin(p.t * 0.07);
  c.beginPath(); c.moveTo(-9, -16);
  c.quadraticCurveTo(-30, -14 + Math.sin(p.t * 0.15) * 4, -28, -34 + Math.sin(p.t * 0.12) * 3);
  c.strokeStyle = '#111'; c.lineWidth = 2.2; c.stroke();
  line(c, -4, -14, -5 + fs, -5, '#111', 4); line(c, 4, -14, 6 - fs, -5, '#111', 4);
  ell(c, -4 + fs, -3, 7.5, 4, '#ffcf33'); ell(c, 8 - fs, -3, 7.5, 4, '#ffcf33');
  c.save(); c.translate(0, bob);
  poly(c, [[-15, -9], [15, -9], [9, -27], [-9, -27]], '#e63946');
  [[-8, -13], [0, -16], [8, -13], [-3, -22], [5, -22]].forEach(d => ell(c, d[0], d[1], 1.8, 1.8, '#fff'));
  ell(c, 0, -29, 8, 6, '#111');
  // arm + cheese
  const a = limbAngle(p, 0.6);
  c.save(); c.translate(3, -29); c.rotate(a);
  line(c, 0, 0, 0, 13, '#111', 3.2); ell(c, 0, 15, 4, 4, '#fff');
  if (!p.atk || p.atk === 'spc') poly(c, [[-2, 14], [9, 22], [-2, 25]], '#ffd23f');
  c.restore();
  ell(c, -6, -56, 8.5, 8.5, '#111'); ell(c, 11, -57, 8.5, 8.5, '#111');
  ell(c, 2, -41, 12, 12, '#111');
  ell(c, 8, -38, 8, 8, '#f6d3b3'); ell(c, 12, -35, 6.5, 4.5, '#f6d3b3');
  ell(c, 18, -37, 2.6, 2.1, '#111');
  if (p.hurt) { eye(c, 7, -42, 2.5, p); eye(c, 12, -42, 2.5, p); }
  else { ell(c, 6, -42, 1.8, 3.4, '#111'); ell(c, 11.5, -42, 1.8, 3.4, '#111'); }
  c.beginPath(); c.arc(12, -35, 3.5, 0.2, 1.6); c.strokeStyle = '#111'; c.lineWidth = 1.3; c.stroke();
  // bow
  poly(c, [[2, -52], [-9, -59], [-8, -46]], '#e63946'); poly(c, [[2, -52], [13, -60], [13, -46]], '#e63946');
  ell(c, 2, -52, 3.4, 3.4, '#c1121f');
  [[-5, -53], [9, -54], [9, -49]].forEach(d => ell(c, d[0], d[1], 1.4, 1.4, '#fff'));
  c.restore();
}

// ===== Gale: christmas gamer penguin =====
function drawGale(c, p) {
  const fs = p.run ? Math.sin(p.t * 0.35) * 6 : 0;
  const bob = p.run ? -Math.abs(Math.sin(p.t * 0.35)) * 3 : Math.sin(p.t * 0.06 + 1);
  ell(c, -8 + fs, -3, 9, 4, '#f28c28'); ell(c, 10 - fs, -3, 9, 4, '#f28c28');
  c.save(); c.translate(0, bob);
  ell(c, 0, -31, 23, 29, '#2b2d42');
  ell(c, 5, -26, 15, 21, '#fff8ec');
  eye(c, 9, -44, 6, p);
  poly(c, [[17, -40], [30, -36], [17, -32]], '#f28c28');
  // scarf
  c.fillStyle = '#2a9d58'; c.beginPath(); c.roundRect(-19, -39, 38, 7, 3); c.fill();
  const sw = Math.sin(p.t * 0.2) * 3 - (p.run ? 6 : 0);
  poly(c, [[-14, -36], [-24 + sw, -20], [-17 + sw, -18], [-8, -34]], '#2a9d58');
  [-12, -2, 8].forEach(x => { c.fillStyle = '#e63946'; c.fillRect(x, -39, 3, 7); });
  // controller
  if (!p.atk && !p.hurt) {
    c.fillStyle = '#5c6178'; c.beginPath(); c.roundRect(8, -27, 20, 10, 5); c.fill();
    ell(c, 23, -23, 1.6, 1.6, '#ff4d6d'); ell(c, 20, -20, 1.6, 1.6, '#4cc9f0'); line(c, 11, -22, 15, -22, '#d9dbe8', 1.6); line(c, 13, -24, 13, -20, '#d9dbe8', 1.6);
  }
  flipper(c, -3, -36, p.atk || p.hurt || p.air ? limbAngle(p) : -1.2, 6.5, 14, '#1f2033');
  // santa hat
  const flop = Math.sin(p.t * 0.1) * 3 + (p.run ? -5 : 0);
  poly(c, [[-15, -55], [15, -55], [6, -68], [-20 + flop, -70]], '#e63946');
  ell(c, -21 + flop, -70, 5, 5, '#fff');
  c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-17, -58, 34, 7, 3.5); c.fill();
  // gaming headset
  c.beginPath(); c.arc(-1, -48, 14, Math.PI * 1.05, Math.PI * 1.95); c.strokeStyle = '#3a3d52'; c.lineWidth = 3; c.stroke();
  ell(c, -3, -46, 5.5, 6.5, '#3a3d52'); ell(c, -3, -46, 2.8, 3.5, '#7cff6b');
  c.beginPath(); c.moveTo(-1, -42); c.quadraticCurveTo(6, -32, 15, -33); c.strokeStyle = '#3a3d52'; c.lineWidth = 2; c.stroke();
  ell(c, 15, -33, 2.2, 2.2, '#7cff6b');
  c.restore();
}

// ===== Owen: big round colorful owl =====
const OWEN_BANDS = ['#ff595e', '#ff924c', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'];
function drawOwen(c, p) {
  const fs = p.run ? Math.sin(p.t * 0.28) * 5 : 0;
  const bob = p.run ? -Math.abs(Math.sin(p.t * 0.28)) * 4 : Math.sin(p.t * 0.05) * 1.5;
  ell(c, -12 + fs, -3, 10, 4.5, '#f4a261'); ell(c, 12 - fs, -3, 10, 4.5, '#f4a261');
  c.save(); c.translate(0, bob);
  const flap = p.air ? Math.sin(p.t * 0.5) * 0.7 : 0;
  flipper(c, -30, -46, 0.5 + flap, 9, 19, '#6a4c93'); // out from behind the body, so it shows as big as the front wing
  // rainbow body
  c.save(); c.beginPath(); c.arc(0, -38, 35, 0, Math.PI * 2); c.clip();
  const bh = 70 / OWEN_BANDS.length;
  OWEN_BANDS.forEach((col, i) => {
    c.fillStyle = col; c.beginPath();
    const y0 = -73 + i * bh;
    c.moveTo(-40, y0 + 4);
    for (let x = -40; x <= 40; x += 10) c.lineTo(x, y0 + Math.sin(x * 0.12 + p.t * 0.03) * 2.5);
    c.lineTo(40, y0 + bh + 6); c.lineTo(-40, y0 + bh + 6); c.closePath(); c.fill();
  });
  ell(c, 7, -26, 20, 19, 'rgba(255,250,235,0.75)');
  c.strokeStyle = 'rgba(200,150,90,0.5)'; c.lineWidth = 1.4;
  for (let r = 0; r < 3; r++) for (let k = -2; k <= 2; k++) {
    c.beginPath(); c.arc(7 + k * 7 + (r % 2) * 3.5, -34 + r * 8, 3.4, 0.2, Math.PI - 0.2); c.stroke();
  }
  c.restore();
  // face disc + eyes
  ell(c, 4, -50, 24, 15, 'rgba(255,255,255,0.35)');
  eye(c, -6, -50, 10, p, '#ffb703'); eye(c, 15, -50, 10, p, '#ffb703');
  poly(c, [[2, -44], [10, -44], [6, -34]], '#f4a261');
  flipper(c, 18, -46, limbAngle(p, 0.25), 9, 19, '#7b4fa8');
  c.restore();
}

// ===== Seahorse: musical seahorse =====
function drawSeahorse(c, p) {
  const bob = -5 + Math.sin(p.t * 0.1) * 3;
  c.save(); c.translate(0, bob);
  // tail curl
  c.beginPath(); c.moveTo(-1, -22);
  c.bezierCurveTo(-4, -6, 12, -2, 12, -11);
  c.arc(7, -11, 5, 0, Math.PI * 1.5, true);
  c.strokeStyle = '#ff7b54'; c.lineWidth = 8; c.lineCap = 'round'; c.stroke();
  // dorsal fin
  const fl = 1 + Math.sin(p.t * 0.6) * 0.25;
  ell(c, -12, -34, 6 * fl, 11, '#7b5cff');
  c.strokeStyle = '#b8a6ff'; c.lineWidth = 1;
  for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(-9, -34 + i * 4); c.lineTo(-12 - 5 * fl, -34 + i * 4.5); c.stroke(); }
  ell(c, 0, -34, 12, 17, '#ff7b54');
  for (let i = 0; i < 5; i++) ell(c, 7, -45 + i * 5, 4.5, 2, '#ffd166');
  ell(c, 3, -54, 10, 9, '#ff7b54');
  c.fillStyle = '#ff7b54'; c.beginPath(); c.roundRect(8, -58, 15, 6.5, 3); c.fill();
  ell(c, 23, -55, 2.6, 3.8, '#e85d3a');
  poly(c, [[-5, -61], [-3, -69], [1, -62], [4, -70], [7, -61]], '#7b5cff');
  eye(c, 5, -56, 3.2, p);
  // headphones
  c.beginPath(); c.arc(1, -54, 11, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = '#222'; c.lineWidth = 2.6; c.stroke();
  ell(c, -1, -52, 4.2, 5.2, '#2ec4b6');
  // little fin arm
  flipper(c, 6, -36, limbAngle(p, 0.5), 3.5, 7, '#7b5cff');
  // floating note
  if (!p.hurt) {
    const ny = -78 + Math.sin(p.t * 0.08) * 4, na = 0.5 + Math.sin(p.t * 0.05) * 0.5;
    c.save(); c.globalAlpha *= na; drawNote(c, 14, ny, 0.7, '#7b5cff'); c.restore();
  }
  c.restore();
}
function drawNote(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.scale(s, s);
  ell(c, 0, 0, 6, 4.5, col, -0.4);
  line(c, 5, -1, 5, -20, col, 2.4);
  c.beginPath(); c.moveTo(5, -20); c.quadraticCurveTo(13, -16, 11, -8); c.strokeStyle = col; c.stroke();
  c.restore();
}

// ===== Roster =====
const A = (ox, oy, w, h, dmg, kb, growth, ang, start, active, end, air) => ({ ox, oy, w, h, dmg, kb, growth, ang, start, active, end, air: !!air });
const CHARS = [
  {
    id: 'nono', name: 'Nono', tag: 'Leader of the MPC', color: '#22305a', accent: '#f4b41a', draw: drawNono,
    w: 46, h: 62, weight: 1.05, speed: 5.0, airSpeed: 4.6, jump: 13.4, airJumps: 1, fall: 0.62,
    special: 'slide', upSpecial: 'rally', specialName: 'Belly Slide', upName: 'Rally Flap',
    stats: { power: 4, speed: 3, weight: 3 },
    atk: { fwd: A(32, -32, 44, 34, 8, 5, 0.12, 38, 5, 4, 12), up: A(4, -70, 56, 36, 7, 6, 0.11, 85, 5, 5, 12), down: A(2, -4, 42, 30, 9, 5, 0.1, -72, 7, 5, 14, true) }
  },
  {
    id: 'minnie', name: 'Minnie Mouse', tag: 'Says cheese. Means it.', color: '#e63946', accent: '#ffd23f', draw: drawMinnie,
    w: 38, h: 56, weight: 0.8, speed: 6.2, airSpeed: 5.4, jump: 13.8, airJumps: 1, fall: 0.6,
    special: 'cheese', upSpecial: 'bow', specialName: 'Cheese Toss', upName: 'Bow Copter',
    stats: { power: 2, speed: 5, weight: 1 },
    atk: { fwd: A(28, -28, 38, 30, 6, 4.5, 0.11, 40, 3, 4, 8), up: A(2, -64, 46, 32, 6, 5.5, 0.11, 88, 4, 4, 9), down: A(2, -4, 34, 28, 7, 4, 0.1, -70, 5, 4, 11, true) }
  },
  {
    id: 'gale', name: 'Gale', tag: 'Christmas penguin, pro gamer', color: '#2a9d58', accent: '#e63946', draw: drawGale,
    w: 46, h: 62, weight: 1.0, speed: 5.3, airSpeed: 4.9, jump: 13.4, airJumps: 1, fall: 0.62,
    special: 'present', upSpecial: 'cane', specialName: 'Combo Present', upName: 'Candy Cane Rocket',
    stats: { power: 3, speed: 4, weight: 3 },
    atk: { fwd: A(32, -32, 42, 32, 7, 5, 0.115, 36, 4, 4, 10), up: A(4, -72, 52, 36, 7, 5.5, 0.115, 86, 5, 4, 11), down: A(2, -4, 40, 30, 8, 5, 0.1, -72, 6, 5, 13, true) }
  },
  {
    id: 'owen', name: 'Owen', tag: 'Big, round, every colour', color: '#ff924c', accent: '#1982c4', draw: drawOwen,
    w: 66, h: 74, weight: 1.12, speed: 3.9, airSpeed: 4.0, jump: 12.6, airJumps: 3, fall: 0.46,
    special: 'gust', upSpecial: 'twister', specialName: 'Rainbow Gust', upName: 'Feather Twister',
    stats: { power: 5, speed: 2, weight: 5 },
    atk: { fwd: A(46, -38, 54, 46, 10, 6, 0.13, 36, 8, 5, 16), up: A(4, -88, 70, 40, 10, 6.5, 0.12, 86, 7, 5, 15), down: A(2, -4, 56, 34, 11, 5.5, 0.11, -74, 9, 5, 17, true) }
  },
  {
    id: 'seahorse', name: 'Seahorse', tag: 'Plays the bubble bass', color: '#ff7b54', accent: '#7b5cff', draw: drawSeahorse,
    w: 38, h: 66, weight: 0.85, speed: 4.7, airSpeed: 5.2, jump: 12.8, airJumps: 2, fall: 0.5,
    special: 'notes', upSpecial: 'bubble', specialName: 'Melody Wave', upName: 'Bubble Float',
    stats: { power: 3, speed: 3, weight: 2 },
    atk: { fwd: A(30, -30, 42, 30, 7, 5, 0.11, 30, 5, 4, 11), up: A(2, -76, 46, 34, 6, 6, 0.11, 88, 4, 5, 10), down: A(2, -4, 36, 30, 8, 4.5, 0.1, -70, 6, 5, 12, true) }
  }
];

// ===== Mickey Mouse: kicks and cheese platters =====
function drawMickey(c, p) {
  const fs = p.run ? Math.sin(p.t * 0.42) * 6 : 0;
  const bob = p.run ? -Math.abs(Math.sin(p.t * 0.42)) * 3 : Math.sin(p.t * 0.07 + 2);
  c.beginPath(); c.moveTo(-9, -16);
  c.quadraticCurveTo(-30, -12 + Math.sin(p.t * 0.15) * 4, -27, -32);
  c.strokeStyle = '#111'; c.lineWidth = 2.2; c.stroke();
  line(c, -4, -14, -5 + fs, -5, '#111', 4.5); ell(c, -4 + fs, -3, 8, 4.5, '#ffcf33');
  const kick = { fwd: -1.35, side: -1.6, up: -2.7, upspc: -2.9, down: -0.05 }[p.atk];
  if (kick !== undefined) {
    c.save(); c.translate(4, -15); c.rotate(kick);
    line(c, 0, 0, 0, 17, '#111', 4.5); ell(c, 3, 19, 8.5, 5, '#ffcf33', -0.3);
    c.restore();
  } else { line(c, 4, -14, 6 - fs, -5, '#111', 4.5); ell(c, 9 - fs, -3, 8, 4.5, '#ffcf33'); }
  c.save(); c.translate(0, bob);
  c.fillStyle = '#e63946'; c.beginPath(); c.roundRect(-12, -27, 24, 15, 6); c.fill();
  ell(c, 4, -21, 2.2, 3, '#fff'); ell(c, 9, -21, 2.2, 3, '#fff');
  ell(c, 0, -30, 9, 7, '#111');
  c.save(); c.translate(3, -30); c.rotate(p.atk === 'spc' ? -1.6 : limbAngle(p, 0.6));
  line(c, 0, 0, 0, 13, '#111', 3.4); ell(c, 0, 16, 4.8, 4.8, '#fff');
  if (p.atk === 'spc' || (!p.atk && !p.hurt && !p.run)) { ell(c, 0, 21, 11, 3, '#e8eef5'); [-5, 0, 5].forEach(x => { c.fillStyle = '#ffd23f'; c.fillRect(x - 2, 15, 4, 4); }); }
  c.restore();
  ell(c, -7, -57, 9.5, 9.5, '#111'); ell(c, 11, -58, 9.5, 9.5, '#111');
  ell(c, 2, -42, 12.5, 12.5, '#111');
  ell(c, 8, -39, 8.5, 8, '#f6d3b3'); ell(c, 12, -36, 7, 4.8, '#f6d3b3');
  ell(c, 19, -38, 3, 2.4, '#111');
  if (p.hurt) { eye(c, 7, -43, 2.6, p); eye(c, 12, -43, 2.6, p); }
  else { ell(c, 6, -43, 2, 3.8, '#fff'); ell(c, 11.5, -43, 2, 3.8, '#fff'); ell(c, 6.6, -42, 1.3, 2.3, '#111'); ell(c, 12.1, -42, 1.3, 2.3, '#111'); }
  c.beginPath(); c.arc(12, -36, 4, 0.2, 1.7); c.strokeStyle = '#111'; c.lineWidth = 1.4; c.stroke();
  c.restore();
}

// ===== Sheppard: the ninja sheep, a flat star-shaped plush with blue & white stripes =====
function starPts(cy, ro, ri) { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? ri : ro; pts.push([Math.cos(a) * r, cy + Math.sin(a) * r]); } return pts; }
function drawSheppard(c, p) {
  const run = p.run, cy = -27;
  const pts = starPts(cy, 31, 15.5);
  // rounded star: soft, round point ends and gently rounded inner corners
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const path = () => {
    c.beginPath(); const s = mid(pts[9], pts[0]); c.moveTo(s[0], s[1]);
    for (let i = 0; i < 10; i++) { const p = pts[i], m = mid(p, pts[(i + 1) % 10]); c.arcTo(p[0], p[1], m[0], m[1], i % 2 ? 5 : 9); }
    c.closePath();
  };
  const tip = i => { const a = pts[(i + 9) % 10], b = pts[i], d = pts[(i + 1) % 10]; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.closePath(); };
  c.save();
  // waddle: rock on the two bottom points
  const rock = run ? Math.sin(p.t * 0.45) * 0.16 : p.air ? -0.08 : Math.sin(p.t * 0.05) * 0.02;
  c.translate(0, -2); c.rotate(rock); c.translate(0, 2);
  if (!p.atk) { line(c, -26, -52, 8, -10, '#d9e2ec', 2.6); line(c, -30, -56, -24, -50, '#6b3f2a', 4); line(c, -27, -49, -23, -53, '#f4b41a', 2); }
  // soft shadow edge
  c.save(); c.translate(1.5, 2); path(); c.fillStyle = 'rgba(40,60,110,.18)'; c.fill(); c.restore();
  // stripes inside the star
  c.save(); path(); c.clip();
  for (let y = -60, k = 0; y < 0; y += 5, k++) { c.fillStyle = k % 2 ? '#5b8fd9' : '#f7f4ee'; c.fillRect(-34, y, 68, 5); }
  // white head (top point) and legs (two bottom points)
  [0, 4, 6].forEach(i => { tip(i); c.fillStyle = '#fbf9f4'; c.fill(); });
  // brown ends on both arms and both legs
  [2, 4, 6, 8].forEach(i => { const [x, y] = pts[i]; ell(c, x + (0 - x) * 0.1, y + (cy - y) * 0.1, 9, 9, '#7a4a2a'); });
  c.fillStyle = rg(c, -8, cy - 10, 4, 36, [[0, 'rgba(255,255,255,.25)'], [1, 'rgba(0,0,0,.12)']]); c.fillRect(-34, -60, 68, 62);
  c.restore();
  path(); c.strokeStyle = 'rgba(40,60,110,.4)'; c.lineWidth = 1.4; c.lineJoin = 'round'; c.stroke();
  // face on the head point
  const hx = 2;
  ell(c, hx - 9, -48, 4, 2.2, '#fbf9f4', -0.5); ell(c, hx - 9, -48, 2.2, 1.1, '#f4b6c2', -0.5);
  const wv = Math.sin(p.t * 0.3) * 4 - (run ? 5 : 0);
  poly(c, [[hx - 6, -50], [hx - 20 + wv, -55], [hx - 18 + wv, -50]], '#e63946'); poly(c, [[hx - 6, -49], [hx - 18 + wv, -45], [hx - 15 + wv, -42]], '#c1121f');
  c.fillStyle = '#e63946'; c.fillRect(hx - 7, -51, 14, 3);
  c.fillStyle = '#111'; c.beginPath(); c.roundRect(hx - 8, -47, 16, 5.5, 2.5); c.fill();
  if (p.hurt) { line(c, hx + 1, -46.5, hx + 4, -43, '#fff', 1.4); line(c, hx + 4, -46.5, hx + 1, -43, '#fff', 1.4); }
  else { ell(c, hx + 3, -44.3, 2.8, 1.4, '#fff'); ell(c, hx + 3.8, -44.3, 1.1, 1.1, '#111'); }
  ell(c, hx + 4, -39, 1.4, 1, '#f4b6c2');
  // katana held in the front arm point
  if (p.atk) {
    const [ax, ay] = pts[2];
    c.save(); c.translate(ax, ay); c.rotate(limbAngle(p, 0.5) + 1.57);
    line(c, 0, 0, 34, 0, '#d9e2ec', 3); line(c, 3, -5, 3, 5, '#f4b41a', 3); line(c, -5, 0, 2, 0, '#6b3f2a', 4);
    c.restore();
  }
  c.restore();
}

// ===== Extra data: side attacks, unlockables, skins =====
const SIDE = {
  nono: [A(36, -34, 46, 36, 10, 6, 0.13, 32, 8, 5, 16), 'Crown Charge'],
  minnie: [A(32, -28, 42, 30, 8, 5, 0.12, 34, 6, 4, 12), 'Cheese Swing'],
  gale: [A(36, -32, 46, 32, 9, 5.5, 0.125, 34, 7, 4, 14), 'Controller Smack'],
  owen: [A(52, -38, 60, 50, 12, 6.5, 0.14, 32, 10, 5, 18), 'Wing Wallop'],
  seahorse: [A(34, -28, 46, 30, 9, 5.5, 0.12, 28, 7, 5, 14), 'Tail Strum']
};
CHARS.forEach(c => { c.atk.side = SIDE[c.id][0]; c.sideName = SIDE[c.id][1]; c.jabName = 'Quick jab'; });
CHARS.push(
  {
    id: 'mickey', name: 'Mickey Mouse', tag: 'Kicks first, serves cheese after', color: '#111111', accent: '#e63946', draw: drawMickey,
    w: 38, h: 58, weight: 0.92, speed: 5.7, airSpeed: 5.1, jump: 13.7, airJumps: 1, fall: 0.6,
    special: 'cubes', upSpecial: 'spring', specialName: 'Cheese Cube Platter', upName: 'Spring Shoes', jabName: 'Foot Kick', sideName: 'Flying Kick',
    stats: { power: 3, speed: 4, weight: 2 }, lock: { key: 'mickey', text: 'Finish 2 matches' },
    atk: { fwd: A(30, -12, 42, 26, 7, 5, 0.11, 38, 4, 4, 10), side: A(36, -24, 48, 30, 10, 6, 0.13, 32, 8, 5, 15), up: A(4, -70, 48, 36, 7, 6, 0.11, 86, 5, 5, 11), down: A(2, -2, 40, 30, 9, 5, 0.1, -72, 6, 5, 13, true) }
  },
  {
    id: 'sheppard', name: 'Sheppard', tag: 'Ninja sheep. Silent. Fluffy.', color: '#3a6fc4', accent: '#e63946', draw: drawSheppard, pscale: 1,
    w: 54, h: 58, weight: 0.86, speed: 6.6, airSpeed: 5.6, jump: 14, airJumps: 2, fall: 0.64,
    special: 'shuriken', upSpecial: 'smoke', specialName: 'Wool Shuriken', upName: 'Smoke Step', jabName: 'Katana Flick', sideName: 'Blade Dash',
    stats: { power: 3, speed: 5, weight: 2 }, lock: { key: 'sheppard', text: 'Beat the CPU on Normal or Hard' },
    atk: { fwd: A(30, -30, 44, 30, 6, 4.5, 0.11, 40, 3, 3, 8), side: A(42, -30, 60, 28, 9, 5.5, 0.125, 30, 6, 4, 12), up: A(2, -66, 52, 36, 6, 6, 0.11, 88, 4, 4, 9), down: A(2, -4, 38, 28, 7, 4.5, 0.1, -70, 5, 4, 10, true) }
  }
);
const SKINS = {
  nono: [['Classic', 'none'], ['Emperor Gold', 'sepia(.8) saturate(2.2) hue-rotate(-15deg)'], ['Glacier', 'hue-rotate(170deg) saturate(1.3) brightness(1.15)'], ['Midnight', 'grayscale(.6) brightness(.8) contrast(1.2)']],
  minnie: [['Classic', 'none'], ['Bubblegum', 'hue-rotate(310deg) saturate(1.2) brightness(1.1)'], ['Ocean', 'hue-rotate(200deg)'], ['Mint', 'hue-rotate(130deg) brightness(1.05)']],
  gale: [['Classic', 'none'], ['Elf', 'hue-rotate(100deg)'], ['Frost', 'hue-rotate(190deg) brightness(1.1)'], ['Candy', 'hue-rotate(290deg) saturate(1.4)']],
  owen: [['Classic', 'none'], ['Sunset', 'sepia(.5) saturate(2) hue-rotate(-20deg)'], ['Galaxy', 'hue-rotate(220deg) saturate(1.3) brightness(.9)'], ['Pastel', 'saturate(.55) brightness(1.15)']],
  seahorse: [['Classic', 'hue-rotate(150deg)'], ['Cinnamon', 'none'], ['Gold Record', 'sepia(.7) saturate(2.5)'], ['Synthwave', 'hue-rotate(260deg) saturate(1.6)']],
  mickey: [['Classic', 'none'], ['Steamboat', 'grayscale(1) contrast(1.1)'], ['Sorcerer', 'hue-rotate(230deg) saturate(1.3)'], ['Holiday', 'hue-rotate(120deg)']],
  sheppard: [['Classic', 'none'], ['Shadow', 'brightness(.6) contrast(1.3)'], ['Crimson', 'sepia(.6) saturate(3) hue-rotate(-40deg)'], ['Jade', 'sepia(.6) hue-rotate(80deg) saturate(2)']]
};
CHARS.forEach(c => { c.skins = SKINS[c.id].map(([name, f]) => ({ name, f })); });

function drawPortrait(canvas, def, t, flip, skin) {
  const c = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  c.clearRect(0, 0, w, h);
  c.save();
  const s = (h / 100) * (def.id === 'owen' ? 0.95 : 1.15);
  c.translate(w / 2 - (flip ? -6 : 6) * s, h * 0.9);
  c.scale(s * (flip ? -1 : 1), s);
  c.filter = def.skins[skin || 0].f;
  def.draw(c, { t: t || 0, run: false, air: false, atk: null, atkT: 0, hurt: false });
  c.restore();
}


;// ==================== chars2.js ====================
// ===== Six new starters =====
const TILT = { fwd: 0.35, side: 0.5, up: -0.25, down: 0.45, spc: 0.15, grab: 0.25, charge: -0.3 };

// --- Travel Pen: a U-shaped neck pillow that hops around ---
function drawTravelPen(c, p) {
  const hop = p.run ? Math.abs(Math.sin(p.t * 0.3)) * 7 : 0;
  ell(c, -9, -1, 7, 2.2, 'rgba(0,0,0,.12)'); ell(c, 9, -1, 7, 2.2, 'rgba(0,0,0,.12)');
  c.save();
  c.translate(0, -hop);
  if (p.run) { const sq = 1 - Math.cos(p.t * 0.6) * 0.04; c.scale(1 / sq, sq); }
  const tilt = TILT[p.atk] || 0; c.translate(0, -20); c.rotate(tilt); c.translate(0, 20);
  c.lineCap = 'round';
  const u = () => { c.beginPath(); c.moveTo(-13, -5); c.lineTo(-13, -30); c.arc(0, -30, 13, Math.PI, 0); c.lineTo(13, -5); };
  u(); c.strokeStyle = '#8cc8ec'; c.lineWidth = 19; c.stroke();
  u(); c.strokeStyle = '#b9e2f8'; c.lineWidth = 15; c.stroke();
  c.save(); c.translate(-2, -2); u(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4; c.stroke(); c.restore();
  // face on top of the U
  if (p.hurt) { line(c, 0, -46, 4, -42, '#1d2340', 1.8); line(c, 4, -46, 0, -42, '#1d2340', 1.8); line(c, 8, -46, 12, -42, '#1d2340', 1.8); line(c, 12, -46, 8, -42, '#1d2340', 1.8); }
  else if (((p.t + 100) % 200) < 7) { line(c, 0, -44, 4, -44, '#1d2340', 1.8); line(c, 8, -44, 12, -44, '#1d2340', 1.8); }
  else { ell(c, 2, -44, 2, 2.6, '#1d2340'); ell(c, 10, -44, 2, 2.6, '#1d2340'); ell(c, 2.6, -45, 0.7, 0.7, '#fff'); ell(c, 10.6, -45, 0.7, 0.7, '#fff'); }
  ell(c, -2, -39.5, 3.2, 1.9, 'rgba(255,120,150,.75)'); ell(c, 14.5, -39.5, 3.2, 1.9, 'rgba(255,120,150,.75)');
  poly(c, [[3.5, -41.5], [17, -38.5], [3.5, -35.5]], '#f5a623'); line(c, 4.5, -38.5, 15, -38.5, '#c47a1e', 0.9);
  c.restore();
}

// --- CocoDun: a chicken in a young-coconut costume ---
function drawCocoDun(c, p) {
  const fs = p.run ? Math.sin(p.t * 0.4) * 5 : 0;
  const bob = p.run ? -Math.abs(Math.sin(p.t * 0.4)) * 3 : Math.sin(p.t * 0.07) * 0.8;
  [[-7 + fs, 1], [8 - fs, 1]].forEach(([x]) => { line(c, x, -10, x, -3, '#f2a541', 3); line(c, x, -2, x - 5, 0, '#f2a541', 2.4); line(c, x, -2, x + 6, 0, '#f2a541', 2.4); line(c, x, -2, x + 1, 1, '#f2a541', 2.4); });
  c.save(); c.translate(0, bob);
  const flap = p.air ? Math.sin(p.t * 0.6) * 0.6 : 0.2;
  c.fillStyle = rg(c, -8, -44, 4, 34, [[0, '#a6dc6e'], [0.6, '#6fb23f'], [1, '#4a8a28']]);
  c.beginPath(); c.ellipse(0, -32, 24, 26, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(40,90,20,.25)'; c.lineWidth = 1.5;
  for (let k = -2; k <= 2; k++) { c.beginPath(); c.ellipse(0, -32, Math.abs(k) * 8 + 2, 25, 0, -Math.PI / 2 - 0.5, Math.PI / 2 + 0.5); c.stroke(); }
  // flipper in front of the coconut
  flipper(c, -11, -34, 0.45 + flap, 6, 10, '#2f6b1f');
  c.save(); c.translate(-11, -34); c.rotate(0.45 + flap); c.beginPath(); c.ellipse(0, 8, 6, 10, 0, 0, Math.PI * 2); c.strokeStyle = 'rgba(20,50,10,.6)'; c.lineWidth = 1.2; c.stroke(); c.restore();
  // white cut-open top + straw
  ell(c, 0, -56, 17, 5.5, '#f7f6ea'); ell(c, 0, -56, 12, 3.6, '#e7efd4');
  c.beginPath(); c.moveTo(1, -56); c.lineTo(3, -72); c.lineTo(11, -80); c.strokeStyle = '#ffd23f'; c.lineWidth = 4; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  c.beginPath(); c.moveTo(1, -56); c.lineTo(3, -72); c.lineTo(11, -80); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.2; c.stroke();
  // face: eyes side by side, diamond beak
  if (p.hurt) { eye(c, 7, -40, 3, p); eye(c, 15, -40, 3, p); }
  else { ell(c, 7, -40, 3, 3.3, '#111'); ell(c, 15, -40, 3, 3.3, '#111'); ell(c, 8, -41.2, 1, 1, '#fff'); ell(c, 16, -41.2, 1, 1, '#fff'); }
  poly(c, [[11, -37], [15.5, -32.5], [11, -28], [6.5, -32.5]], '#f2a541'); line(c, 6.5, -32.5, 15.5, -32.5, '#c47a1e', 1);
  flipper(c, 18, -34, p.atk ? limbAngle(p) : -0.4 - flap, 6, 9, '#2f6b1f');
  c.restore();
}

// --- Bagheera: the black panther ---
function drawBagheera(c, p) {
  const g = p.t * 0.38, run = p.run, crouch = p.atk === 'spc' ? 4 : 0;
  c.beginPath(); c.moveTo(-28, -32 + crouch);
  c.bezierCurveTo(-46, -30, -54, -40 + Math.sin(p.t * 0.08) * 4, -50, -56 + Math.sin(p.t * 0.08) * 5);
  c.strokeStyle = lg(c, -28, -32, -50, -58, [[0, '#16161c'], [1, '#a8dcf5']]); c.lineWidth = 5; c.lineCap = 'round'; c.stroke();
  const legP = (x, ph, col) => {
    const s = run ? Math.sin(ph) * 7 : p.air ? 4 : 0, lift = run ? Math.max(0, Math.cos(ph)) * 4 : 0;
    line(c, x, -24 + crouch, x + s * 0.4, -12 - lift * 0.4, col, 7); line(c, x + s * 0.4, -12 - lift * 0.4, x + s, -3 - lift, col, 6);
    ell(c, x + s + 2, -2.5 - lift, 5, 2.6, col);
  };
  const G = lg(c, 0, -56, 0, -2, [[0, '#a8dcf5'], [0.3, '#5f97bd'], [0.62, '#1c2430'], [1, '#08080c']]);
  legP(-18, g + Math.PI, G); legP(18, g, G);
  c.save(); c.translate(0, crouch);
  c.fillStyle = G;
  c.beginPath(); c.ellipse(0, -29, 31, 12.5, 0, 0, Math.PI * 2); c.fill();
  ell(c, 22, -30, 12, 12, G);
  c.globalAlpha = 0.35; ell(c, -2, -38, 22, 3, '#e4f5ff'); c.globalAlpha = 1;
  ell(c, 34, -37, 12, 10.5, G);
  ell(c, 43, -33, 6.5, 5, '#3b5a72'); ell(c, 48.5, -35, 2, 1.6, '#0d0d12');
  poly(c, [[26, -44], [28, -53], [33, -46]], '#9fd3ee'); poly(c, [[34, -46], [37, -54], [40, -45]], '#9fd3ee');
  if (p.hurt) { line(c, 37, -41, 42, -37, '#d6e05a', 2); line(c, 42, -41, 37, -37, '#d6e05a', 2); }
  else { ell(c, 39.5, -39, 3.6, 2.2, '#d6e05a', -0.2); ell(c, 40, -39, 0.8, 2, '#111'); }
  c.strokeStyle = 'rgba(200,200,210,.35)'; c.lineWidth = 0.8;
  [[-1, -31], [1, -33.5], [0, -36]].forEach(([dx, yy]) => { c.beginPath(); c.moveTo(45, -33); c.lineTo(56, yy + dx); c.stroke(); });
  // front paw swipe
  const a = p.atk === 'fwd' || p.atk === 'side' || p.atk === 'grab' ? -1.4 : p.atk === 'up' ? -2.6 : null;
  if (a !== null) { c.save(); c.translate(24, -26); c.rotate(a); line(c, 0, 0, 0, 20, '#1c2430', 7); ell(c, 0, 22, 5, 4, '#0d0d12'); [-3, 0, 3].forEach(k => line(c, k, 25, k * 1.3, 29, '#e8e8f0', 1.3)); c.restore(); }
  else legP(26, g + 0.6, G);
  c.restore();
  legP(-10, g + 0.6 + Math.PI, G);
}

// --- Griella: round light-brown cow, one eye winking ---
function drawGriella(c, p) {
  const fs = p.run ? Math.sin(p.t * 0.35) * 4 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.35)) * 3 : Math.sin(p.t * 0.06) * 1;
  [[-14 + fs], [12 - fs]].forEach(([x]) => { c.fillStyle = '#b98f68'; c.fillRect(x - 4, -12, 9, 10); c.fillStyle = '#4a3527'; c.fillRect(x - 4.5, -4, 10, 4); });
  c.save(); c.translate(0, bob);
  c.beginPath(); c.moveTo(-27, -30); c.quadraticCurveTo(-36, -28 + Math.sin(p.t * 0.12) * 3, -36, -18); c.strokeStyle = '#7a5434'; c.lineWidth = 2.5; c.stroke();
  ell(c, -36, -17, 3, 4, '#5a3a22');
  c.fillStyle = rg(c, -8, -44, 4, 34, [[0, '#ead1b2'], [0.65, '#d6b18a'], [1, '#b98f68']]);
  c.beginPath(); c.arc(0, -31, 28, 0, Math.PI * 2); c.fill();
  ell(c, -12, -38, 6, 4.5, 'rgba(150,100,60,.35)'); ell(c, -16, -22, 4, 3, 'rgba(150,100,60,.3)');
  // white patch with coloured dots
  ell(c, 6, -18, 16, 10.5, '#fffaf0');
  [['#ff595e', 0, -20], ['#1982c4', 8, -15], ['#8ac926', -6, -14], ['#ffca3a', 13, -21], ['#6a4c93', 2, -12], ['#ff924c', -3, -22]].forEach(([col, x, y]) => ell(c, 6 + x * 0.9, y, 1.9, 1.9, col));
  // horns + ears
  poly(c, [[-4, -56], [-8, -66], [1, -58]], '#f4ead2'); poly(c, [[12, -57], [16, -67], [18, -57]], '#f4ead2');
  ell(c, -10, -52, 6, 3, '#b98f68', -0.5); ell(c, 24, -52, 6, 3, '#b98f68', 0.5);
  // eyes: left open, right winking
  if (p.hurt) { eye(c, 2, -46, 3.5, p); eye(c, 16, -46, 3.5, p); }
  else {
    ell(c, 2, -46, 3.6, 4, '#111'); ell(c, 3, -47.3, 1.2, 1.2, '#fff');
    const wink = (p.t % 90) < 45;
    if (wink) { c.beginPath(); c.arc(16, -46, 3.6, Math.PI * 0.15, Math.PI * 0.85); c.strokeStyle = '#111'; c.lineWidth = 2; c.stroke(); }
    else { ell(c, 16, -46, 3.6, 4, '#111'); ell(c, 17, -47.3, 1.2, 1.2, '#fff'); }
  }
  // smiley nose
  ell(c, 9, -36, 10, 6, '#f2a8a8');
  ell(c, 5.5, -37, 1.6, 1.8, '#8a4a4a'); ell(c, 12.5, -37, 1.6, 1.8, '#8a4a4a');
  c.beginPath(); c.arc(9, -36.5, 4, 0.25, Math.PI - 0.25); c.strokeStyle = '#8a4a4a'; c.lineWidth = 1.4; c.stroke();
  c.restore();
}

// --- HollieDee: an extra-big grey penguin with a checkered-flag bandana ---
function drawHollieDee(c, p, opt) {
  const fs = p.run ? Math.sin(p.t * 0.26) * 7 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.26)) * 4 : Math.sin(p.t * 0.05) * 1.2;
  ell(c, -14 + fs, -4, 15, 6, '#f2a93b'); ell(c, 16 - fs, -4, 15, 6, '#f2a93b');
  c.save(); c.translate(0, bob);
  c.fillStyle = rg(c, -14, -64, 8, 60, [[0, '#a9b3bd'], [0.7, '#86929e'], [1, '#6b7783']]);
  c.beginPath(); c.ellipse(0, -46, 40, 46, 0, 0, Math.PI * 2); c.fill();
  ell(c, 9, -38, 25, 33, '#c9d1d9');
  flipper(c, -18, -62, limbAngle(p, 0.3), 10, 26, '#6b7783');
  // white head
  c.fillStyle = rg(c, 0, -90, 4, 26, [[0, '#ffffff'], [1, '#e6e9ec']]); c.beginPath(); c.arc(7, -80, 23, 0, Math.PI * 2); c.fill();
  // bandana with checkered pattern
  if (!(opt && opt.noBandana)) {
  c.save(); c.beginPath(); c.moveTo(-15, -86); c.quadraticCurveTo(7, -112, 30, -87); c.lineTo(30, -92); c.quadraticCurveTo(7, -118, -15, -92); c.closePath(); c.clip();
  c.fillStyle = '#fff'; c.fillRect(-16, -118, 48, 34);
  c.fillStyle = '#111'; for (let y = -118; y < -84; y += 5) for (let x = -16 + (((y + 118) / 5) % 2) * 5; x < 32; x += 10) c.fillRect(x, y, 5, 5);
  c.restore();
  c.beginPath(); c.moveTo(-15, -86); c.quadraticCurveTo(7, -112, 30, -87); c.strokeStyle = '#111'; c.lineWidth = 1.5; c.stroke();
  const fl = Math.sin(p.t * 0.25) * 3 - (p.run ? 5 : 0);
  [[-14, -90, -28 + fl, -96], [-14, -88, -26 + fl, -80]].forEach(([x1, y1, x2, y2]) => {
    c.save(); c.beginPath(); c.moveTo(x1, y1 - 3); c.lineTo(x2, y2 - 3); c.lineTo(x2, y2 + 3); c.lineTo(x1, y1 + 3); c.closePath(); c.clip();
    c.fillStyle = '#fff'; c.fillRect(Math.min(x1, x2) - 2, Math.min(y1, y2) - 6, 20, 22);
    c.fillStyle = '#111'; for (let y = Math.min(y1, y2) - 6; y < Math.max(y1, y2) + 6; y += 3) for (let x = Math.min(x1, x2) - 2 + ((y % 6 + 6) % 6 < 3 ? 0 : 3); x < Math.max(x1, x2) + 2; x += 6) c.fillRect(x, y, 3, 3);
    c.restore();
  });
  }
  if (p.hurt) { eye(c, 10, -82, 3.6, p); eye(c, 21, -82, 3.6, p); }
  else { ell(c, 10, -82, 3.4, 4.2, '#111'); ell(c, 21, -82, 3.4, 4.2, '#111'); ell(c, 11, -83.5, 1.1, 1.1, '#fff'); ell(c, 22, -83.5, 1.1, 1.1, '#fff'); }
  poly(c, [[24, -76], [39, -72], [24, -67]], '#f2a93b'); line(c, 25, -72, 37, -72, '#c47a1e', 1);
  flipper(c, 26, -58, p.atk ? limbAngle(p) : 0.5 + Math.sin(p.t * 0.08) * 0.1, 9, 24, '#7a8692');
  c.restore();
}

// --- OWA: monkey with a banana in his right hand ---
function drawOwa(c, p) {
  const fs = p.run ? Math.sin(p.t * 0.45) * 6 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.45)) * 3 : Math.sin(p.t * 0.07) * 1;
  c.beginPath(); c.moveTo(-12, -22); c.bezierCurveTo(-34, -20, -36, -50, -24, -52);
  c.arc(-24, -46, 6, -Math.PI / 2, Math.PI * 0.9); c.strokeStyle = '#6a3f22'; c.lineWidth = 3.5; c.lineCap = 'round'; c.stroke();
  line(c, -5, -16, -8 + fs, -5, '#6a3f22', 6); line(c, 5, -16, 7 - fs, -5, '#7a4a2a', 6);
  ell(c, -6 + fs, -3, 6, 3, '#d9a877'); ell(c, 9 - fs, -3, 6, 3, '#d9a877');
  c.save(); c.translate(0, bob);
  flipper(c, -6, -36, p.air ? -2.2 : 0.4, 3.5, 11, '#5e371d');
  ell(c, 0, -28, 14, 16, '#7a4a2a'); ell(c, 4, -26, 9, 11, '#d9a877');
  ell(c, -10, -50, 6, 6, '#7a4a2a'); ell(c, -10, -50, 3.4, 3.4, '#d9a877');
  ell(c, 3, -48, 14, 13.5, '#7a4a2a');
  ell(c, 9, -45, 10, 10, '#e0b384');
  // barely visible eyes
  if (p.hurt) { line(c, 4, -53, 8, -50, '#3a2212', 1.5); line(c, 8, -53, 4, -50, '#3a2212', 1.5); }
  else { line(c, 4, -51, 8, -51.5, '#2a160a', 1.6); line(c, 11, -51.5, 15, -51, '#2a160a', 1.6); }
  line(c, 3, -54.5, 8, -55.5, '#5e371d', 2); line(c, 11, -55.5, 16, -54.5, '#5e371d', 2);
  ell(c, 12, -46, 1.2, 1, '#5e371d'); ell(c, 15, -46, 1.2, 1, '#5e371d');
  // open mouth with a bit of red
  ell(c, 12, -40, 5, 4.2, '#4a1414'); ell(c, 12, -38.5, 3.4, 2.2, '#d63a3a');
  // right arm holding the banana
  c.save(); c.translate(5, -34); c.rotate(limbAngle(p, 0.7));
  line(c, 0, 0, 0, 14, '#7a4a2a', 4.5); ell(c, 0, 15.5, 3.6, 3.2, '#d9a877');
  c.beginPath(); c.arc(-2, 22, 9, -Math.PI * 0.55, Math.PI * 0.35); c.strokeStyle = '#ffd23f'; c.lineWidth = 4.5; c.stroke();
  c.beginPath(); c.arc(-2, 22, 9, -Math.PI * 0.55, Math.PI * 0.35); c.strokeStyle = 'rgba(200,150,0,.5)'; c.lineWidth = 1.2; c.stroke();
  ell(c, -2 + Math.cos(-Math.PI * 0.55) * 9, 22 + Math.sin(-Math.PI * 0.55) * 9, 1.6, 1.6, '#6a4a12');
  c.restore();
  c.restore();
}

const NEW_CHARS = [
  {
    id: 'travelpen', name: 'TravelPen', tag: 'A neck pillow on the move', color: '#5aa9d9', accent: '#b9e2f8', draw: drawTravelPen,
    w: 40, h: 54, weight: 0.95, speed: 5.1, airSpeed: 4.8, jump: 13.5, airJumps: 1, fall: 0.58,
    special: 'zzz', upSpecial: 'pillow', specialName: 'Snooze Cloud', upName: 'Pillow Spring', jabName: 'Pillow Bonk', sideName: 'Neck Wrap', stats: { power: 3, speed: 3, weight: 2 },
    atk: { fwd: A(30, -34, 40, 32, 6, 5, 0.11, 40, 4, 4, 10), side: A(38, -34, 52, 34, 9, 6, 0.125, 34, 7, 5, 14), up: A(2, -70, 50, 34, 7, 6, 0.11, 88, 5, 4, 11), down: A(2, -4, 40, 28, 8, 5, 0.1, -72, 6, 5, 12, true) }
  },
  {
    id: 'cocodun', name: 'CocoDun', tag: 'Chicken in a coconut suit', color: '#4a8a28', accent: '#ffd23f', draw: drawCocoDun,
    w: 48, h: 60, weight: 1.15, speed: 4.4, airSpeed: 4.4, jump: 13, airJumps: 1, fall: 0.62,
    special: 'squirt', upSpecial: 'straw', specialName: 'Coconut Squirt', upName: 'Straw Rocket', jabName: 'Shell Bump', sideName: 'Husk Smash', stats: { power: 3, speed: 2, weight: 4 },
    atk: { fwd: A(32, -32, 42, 32, 7, 5, 0.11, 38, 5, 4, 11), side: A(40, -32, 50, 36, 10, 6, 0.13, 32, 8, 5, 16), up: A(4, -74, 48, 34, 8, 6, 0.11, 86, 6, 4, 12), down: A(2, -2, 44, 30, 10, 5.5, 0.1, -72, 7, 5, 14, true) }
  },
  {
    id: 'bagheera', name: 'Bagheera', tag: 'The panther from the jungle', color: '#3b6f95', accent: '#d6e05a', draw: drawBagheera, pscale: 0.82,
    w: 70, h: 46, weight: 1.0, speed: 6.8, airSpeed: 5.4, jump: 14, airJumps: 1, fall: 0.7,
    special: 'pounce', upSpecial: 'leap', specialName: 'Shadow Pounce', upName: 'Tree Leap', jabName: 'Paw Swipe', sideName: 'Claw Rake', stats: { power: 3, speed: 5, weight: 3 },
    atk: { fwd: A(42, -28, 42, 28, 6, 4.5, 0.11, 35, 3, 3, 8), side: A(52, -26, 60, 28, 9, 6, 0.125, 30, 6, 4, 12), up: A(24, -58, 50, 36, 7, 6, 0.11, 82, 4, 4, 10), down: A(6, -2, 52, 28, 9, 5, 0.1, -70, 5, 5, 11, true) }
  },
  {
    id: 'griella', name: 'Griella', tag: 'Round cow, permanent wink', color: '#b98f68', accent: '#ff595e', draw: drawGriella,
    w: 56, h: 60, weight: 1.35, speed: 3.9, airSpeed: 4.2, jump: 12.8, airJumps: 2, fall: 0.55,
    special: 'roll', upSpecial: 'moon', specialName: 'Cannonball Roll', upName: 'Over the Moon', jabName: 'Headbutt', sideName: 'Horn Charge', stats: { power: 4, speed: 2, weight: 4 },
    atk: { fwd: A(36, -30, 44, 36, 8, 5.5, 0.12, 38, 6, 4, 13), side: A(44, -30, 54, 40, 11, 6.5, 0.135, 32, 9, 5, 17), up: A(2, -76, 58, 36, 9, 6.5, 0.12, 88, 6, 5, 14), down: A(2, -2, 54, 32, 11, 5.5, 0.11, -74, 8, 5, 16, true) }
  },
  {
    id: 'holliedee', name: 'HollieDee', tag: 'Extra-big mom penguin', color: '#6b7783', accent: '#111111', draw: drawHollieDee,
    w: 80, h: 100, weight: 1.7, speed: 3.5, airSpeed: 3.8, jump: 12.6, airJumps: 1, fall: 0.68,
    special: 'race', upSpecial: 'flagspin', specialName: 'Race Start', upName: 'Flag Spin', jabName: 'Flipper Slap', sideName: 'Checkered Charge', stats: { power: 5, speed: 1, weight: 5 },
    atk: { fwd: A(50, -50, 56, 50, 10, 6, 0.13, 38, 8, 5, 16), side: A(60, -48, 66, 54, 13, 7, 0.14, 32, 11, 6, 19), up: A(4, -118, 74, 42, 11, 6.5, 0.12, 86, 8, 5, 16), down: A(2, -4, 64, 36, 13, 6, 0.11, -74, 10, 5, 18, true) }
  },
  {
    id: 'owa', name: 'OWA', tag: 'Monkey with a banana plan', color: '#7a4a2a', accent: '#ffd23f', draw: drawOwa,
    w: 40, h: 62, weight: 0.88, speed: 6.2, airSpeed: 5.6, jump: 14.2, airJumps: 2, fall: 0.62,
    special: 'peel', upSpecial: 'vine', specialName: 'Banana Peel', upName: 'Vine Swing', jabName: 'Banana Bop', sideName: 'Monkey Punch', stats: { power: 2, speed: 5, weight: 2 },
    atk: { fwd: A(30, -32, 40, 30, 6, 4.5, 0.11, 40, 3, 4, 9), side: A(38, -30, 52, 30, 8, 5.5, 0.12, 34, 6, 4, 12), up: A(2, -68, 46, 34, 6, 6, 0.11, 88, 4, 4, 9), down: A(2, -2, 38, 28, 8, 4.5, 0.1, -70, 5, 4, 11, true) }
  }
];
const NEW_SKINS = {
  travelpen: [['Classic', 'none'], ['Mint', 'hue-rotate(-60deg)'], ['Sunset', 'hue-rotate(150deg) saturate(1.3)'], ['Lavender', 'hue-rotate(50deg)']],
  cocodun: [['Classic', 'none'], ['Ripe', 'sepia(.8) saturate(1.5) hue-rotate(-20deg)'], ['Lime', 'hue-rotate(-30deg) saturate(1.4) brightness(1.1)'], ['Tropical', 'hue-rotate(160deg)']],
  bagheera: [['Classic', 'none'], ['Golden', 'sepia(1) saturate(2.2) brightness(1.7)'], ['Snow', 'invert(.85) hue-rotate(180deg)'], ['Midnight Blue', 'sepia(.5) hue-rotate(190deg) saturate(3) brightness(1.3)']],
  griella: [['Classic', 'none'], ['Chocolate', 'brightness(.72) saturate(1.3)'], ['Strawberry', 'hue-rotate(-40deg) saturate(1.6)'], ['Moonlight', 'grayscale(.7) brightness(1.15)']],
  holliedee: [['Classic', 'none'], ['Pole Position', 'sepia(.6) saturate(2.5) hue-rotate(-30deg)'], ['Pit Crew', 'sepia(.4) hue-rotate(170deg) saturate(2.2)'], ['Night Race', 'brightness(.7) contrast(1.3)']],
  owa: [['Classic', 'none'], ['Golden', 'sepia(.6) saturate(2) brightness(1.15)'], ['Silverback', 'grayscale(.9) brightness(.85)'], ['Jungle', 'hue-rotate(80deg) saturate(1.2)']]
};
NEW_CHARS.forEach(c => { c.skins = NEW_SKINS[c.id].map(([name, f]) => ({ name, f })); });
CHARS.splice(5, 0, ...NEW_CHARS); // starters go before the unlockables

function portraitScale(def) { return def.pscale || Math.min(1.15, 80 / def.h); }
drawPortrait = function (canvas, def, t, flip, skin) {
  const c = canvas.getContext('2d'), w = canvas.width, h = canvas.height, s = (h / 100) * portraitScale(def);
  c.clearRect(0, 0, w, h); c.save();
  c.translate(w / 2 - (flip ? -6 : 6) * s, h * 0.9); c.scale(s * (flip ? -1 : 1), s);
  c.filter = def.skins[skin || 0].f;
  def.draw(c, { t: t || 0, run: false, air: false, atk: null, atkT: 0, hurt: false });
  c.restore();
};


;// ==================== chars3.js ====================
// ===== Six secret fighters: Waddles and the Spanish ducklings =====

// --- Waddles: tall black penguin, blue eyes and flippers, coffee mug with a mackerel ---
function drawWaddles(c, p) {
  const fs = p.run ? Math.sin(p.t * 0.32) * 6 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.32)) * 3 : Math.sin(p.t * 0.05) * 1;
  ell(c, -8 + fs, -3, 9, 4, '#2563eb'); ell(c, 10 - fs, -3, 9, 4, '#3b82f6');
  c.save(); c.translate(0, bob);
  // left flipper (far side) reaching forward with the mug
  c.save(); c.translate(-2, -50); c.rotate(-1.15 + (p.atk ? -0.3 : Math.sin(p.t * 0.06) * 0.05)); ell(c, 0, 14, 5.5, 17, '#2563eb'); c.restore();
  c.fillStyle = lg(c, -20, 0, 22, 0, [[0, '#0b0c10'], [0.6, '#1c1f26'], [1, '#2a2e37']]);
  c.beginPath(); c.ellipse(0, -38, 21, 37, 0, 0, Math.PI * 2); c.fill();
  ell(c, 5, -32, 13, 27, '#fbfbf7');
  // big blue eyes
  if (p.hurt) { eye(c, 7, -62, 5, p); eye(c, 17, -62, 4.5, p); }
  else {
    const blink = ((p.t + 100) % 210) < 6;
    [[7, -62, 5.8], [17.5, -62, 5]].forEach(([x, y, r]) => {
      if (blink) { line(c, x - r, y, x + r, y, '#111', 1.8); return; }
      ell(c, x, y, r, r * 1.12, '#fff'); ell(c, x + r * 0.15, y + 0.5, r * 0.72, r * 0.78, '#3b82f6'); ell(c, x + r * 0.25, y + 0.5, r * 0.36, r * 0.4, '#0b1d3a'); ell(c, x + r * 0.4, y - r * 0.35, r * 0.2, r * 0.2, '#fff');
    });
  }
  // horizontal oval beak
  ell(c, 21, -53.5, 8.5, 3.6, '#f59e0b'); line(c, 14, -53.5, 28, -53.5, '#c2410c', 0.9);
  // mug with a mackerel
  const mx = 27, my = p.atk ? -48 : -40;
  ell(c, mx - 4, my + 6, 4, 4, '#2563eb');
  c.fillStyle = '#7fa6c4'; c.beginPath(); c.ellipse(mx + 1, my - 10, 3.6, 9, 0.15, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#1f3b57'; c.lineWidth = 0.9; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(mx - 2, my - 15 + k * 3); c.quadraticCurveTo(mx + 1, my - 13 + k * 3, mx + 4, my - 15 + k * 3); c.stroke(); }
  poly(c, [[mx + 2, my - 18], [mx - 3, my - 25], [mx + 7, my - 24]], '#5b84a6');
  c.fillStyle = '#f8f5ee'; c.beginPath(); c.roundRect(mx - 6, my - 4, 14, 15, 3); c.fill();
  c.beginPath(); c.arc(mx + 9, my + 3, 4, -Math.PI / 2, Math.PI / 2); c.strokeStyle = '#f8f5ee'; c.lineWidth = 2.4; c.stroke();
  ell(c, mx + 1, my - 3.5, 6.5, 1.8, '#6b3e1f');
  c.fillStyle = '#e63946'; c.fillRect(mx - 6, my + 3, 14, 2.5);
  // right flipper (near side)
  flipper(c, -3, -46, limbAngle(p, 0.3), 6, 18, '#3b82f6');
  c.restore();
}

// --- shared duckling body ---
const DUCK = '#fde68a';
function swimRing(c, cols, front) {
  const seg = 12;
  for (let i = 0; i < seg; i++) {
    const a0 = (front ? 0 : Math.PI) + i * Math.PI / seg, a1 = a0 + Math.PI / seg + 0.02;
    c.beginPath(); c.ellipse(0, -19, 27, 8, 0, a0, a1); c.strokeStyle = cols[i % cols.length]; c.lineWidth = 9; c.lineCap = 'butt'; c.stroke();
  }
  if (front) { c.beginPath(); c.ellipse(0, -21.5, 24, 5, 0, 0.3, Math.PI - 0.3); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; c.lineCap = 'round'; c.stroke(); }
}
function drawDuck(c, p, acc) {
  const fs = p.run ? Math.sin(p.t * 0.4) * 5 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.4)) * 3 : Math.sin(p.t * 0.07) * 0.9;
  ell(c, -9 + fs, -3, 9, 3.5, '#f59e42'); ell(c, 10 - fs, -3, 9, 3.5, '#f59e42');
  c.save(); c.translate(0, bob);
  if (acc.back) acc.back(c, p);
  poly(c, [[-22, -30], [-31, -36], [-26, -24]], '#f6d55c');
  c.fillStyle = rg(c, -6, -34, 3, 28, [[0, '#fff6c4'], [0.7, DUCK], [1, '#f2d25a']]);
  c.beginPath(); c.ellipse(0, -24, 24, 20, 0, 0, Math.PI * 2); c.fill();
  if (acc.waist) acc.waist(c, p);
  const flap = p.air ? Math.sin(p.t * 0.6) * 0.5 : 0;
  c.save(); c.translate(-6, -28); c.rotate(p.atk ? limbAngle(p) + 1.6 : -0.25 - flap); ell(c, 0, 0, 12, 7, '#f7d774'); c.restore();
  // head
  c.fillStyle = rg(c, 4, -54, 3, 17, [[0, '#fff6c4'], [0.7, DUCK], [1, '#f2d25a']]);
  c.beginPath(); c.arc(8, -48, 15, 0, Math.PI * 2); c.fill();
  [[3, 0], [7, 0.3], [11, 0.6]].forEach(([x, a]) => { c.beginPath(); c.moveTo(x, -61); c.quadraticCurveTo(x - 3, -68, x + 2, -69 + a * 2); c.strokeStyle = '#f2d25a'; c.lineWidth = 2.2; c.lineCap = 'round'; c.stroke(); });
  // eye
  if (p.hurt) eye(c, 14, -51, 2.8, p);
  else if (acc.joy) { c.beginPath(); c.arc(14, -50, 3.2, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = '#2a1a0a'; c.lineWidth = 2; c.stroke(); }
  else { ell(c, 14, -51, 2.6, 3, '#2a1a0a'); ell(c, 14.8, -52, 0.9, 0.9, '#fff'); }
  ell(c, 11, -44, 3, 1.8, 'rgba(255,140,140,.55)');
  // duck bill
  c.fillStyle = '#f59e42'; c.beginPath(); c.ellipse(26, -46, 8, 3.8, 0.05, 0, Math.PI * 2); c.fill();
  line(c, 19, -45.5, 32, -45.5, '#c76a1c', 0.9); ell(c, 24, -48, 0.9, 0.7, '#c76a1c');
  if (acc.head) acc.head(c, p);
  c.restore();
}

function drawPato(c, p) {
  drawDuck(c, p, {
    head(c) {
      // candy-cane strap around the head
      for (let i = 0; i < 10; i++) { const a0 = Math.PI * 0.95 + i * 0.13; c.beginPath(); c.arc(8, -48, 15.5, a0, a0 + 0.14); c.strokeStyle = i % 2 ? '#ffffff' : '#e63946'; c.lineWidth = 3.4; c.stroke(); }
      c.beginPath(); c.moveTo(-6, -51); c.lineTo(-11, -53); c.strokeStyle = '#e63946'; c.lineWidth = 3; c.stroke();
      // see-through light blue lens
      c.beginPath(); c.arc(15, -51, 6.2, 0, Math.PI * 2); c.fillStyle = 'rgba(150,215,245,.45)'; c.fill();
      c.strokeStyle = '#7cc6e8'; c.lineWidth = 2.2; c.stroke();
      c.beginPath(); c.arc(13.5, -53, 2.2, Math.PI, Math.PI * 1.6); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.2; c.stroke();
    }
  });
}
function drawVerano(c, p) {
  drawDuck(c, p, {
    joy: true,
    back(c) { swimRing(c, ['#2a6fdb', '#ffffff'], false); },
    waist(c) { swimRing(c, ['#2a6fdb', '#ffffff'], true); }
  });
}
function drawRosa(c, p) {
  const pinks = ['#ff8fab', '#ffb3c6'];
  drawDuck(c, p, {
    back(c) { swimRing(c, pinks, false); },
    waist(c, p) {
      swimRing(c, pinks, true);
      // flamingo head and neck rising from the ring
      c.beginPath(); c.moveTo(24, -19); c.bezierCurveTo(34, -24, 26, -36, 32, -42); c.strokeStyle = '#ff6f91'; c.lineWidth = 4.5; c.lineCap = 'round'; c.stroke();
      ell(c, 33, -43, 4, 3.4, '#ff6f91'); ell(c, 34, -44, 0.9, 0.9, '#2a1a0a');
      poly(c, [[36, -43.5], [41, -41], [36, -41]], '#fff'); poly(c, [[39.5, -42], [41, -41], [39.5, -40]], '#2a1a0a');
    },
    head(c) { ell(c, 3, -60, 3.4, 2.2, '#ff8fab', -0.4); ell(c, 7, -60, 3.4, 2.2, '#ff8fab', 0.4); ell(c, 5, -60, 1.5, 1.5, '#e05a7a'); }
  });
}
function drawPlatana(c, p) {
  drawDuck(c, p, {
    waist(c, p) { // banana skirt
      for (let k = 0; k < 7; k++) {
        const x = -20 + k * 7, sw = Math.sin(p.t * 0.15 + k) * 0.08;
        c.save(); c.translate(x, -22); c.rotate(-0.15 + k * 0.05 + sw);
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(5, 7, 1, 14); c.quadraticCurveTo(-2, 7, 0, 0); c.fillStyle = k % 2 ? '#ffd23f' : '#f7c62f'; c.fill();
        ell(c, 1, 14, 1, 1, '#6a4a12'); c.restore();
      }
      c.fillStyle = '#7bbf3a'; c.fillRect(-21, -24, 42, 3);
    },
    head(c, p) { // peeled banana on the head
      const sw = Math.sin(p.t * 0.1) * 0.06;
      c.save(); c.translate(7, -61); c.rotate(sw);
      [[-1, -0.9], [1, 0.9], [0, 0.15]].forEach(([s, a]) => { c.save(); c.rotate(a); c.beginPath(); c.moveTo(-3, 0); c.quadraticCurveTo(-4, 6, 0, 9); c.quadraticCurveTo(4, 6, 3, 0); c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); c.restore(); });
      c.fillStyle = '#fff4d0'; c.beginPath(); c.moveTo(-3.5, 1); c.quadraticCurveTo(-4, -12, 0, -15); c.quadraticCurveTo(4, -12, 3.5, 1); c.closePath(); c.fill();
      ell(c, 0, -14, 1.6, 1.4, '#e8d7a0');
      c.restore();
    }
  });
}
function drawMi(c, p) {
  drawDuck(c, p, {
    waist(c) { // watermelon pouch on a strap
      c.beginPath(); c.moveTo(-23, -26); c.quadraticCurveTo(0, -18, 22, -24); c.strokeStyle = '#2f7d32'; c.lineWidth = 2.2; c.stroke();
      c.save(); c.translate(13, -18);
      c.beginPath(); c.arc(0, 0, 9, 0, Math.PI); c.closePath(); c.fillStyle = '#2f9e44'; c.fill();
      c.beginPath(); c.arc(0, 0, 7, 0, Math.PI); c.closePath(); c.fillStyle = '#f9fbe7'; c.fill();
      c.beginPath(); c.arc(0, 0, 6, 0, Math.PI); c.closePath(); c.fillStyle = '#ef4b5c'; c.fill();
      [[-3, 2], [0, 3.5], [3, 2]].forEach(([x, y]) => ell(c, x, y, 0.8, 1.2, '#1b1b1b'));
      c.restore();
    },
    head(c) { // watermelon sunglasses
      line(c, -6, -52, 9, -53, '#2f9e44', 2.2);
      c.save(); c.translate(15, -52);
      c.beginPath(); c.arc(0, -2, 7, 0, Math.PI); c.closePath(); c.fillStyle = '#2f9e44'; c.fill();
      c.beginPath(); c.arc(0, -2, 5.4, 0, Math.PI); c.closePath(); c.fillStyle = '#ef4b5c'; c.fill();
      [[-2.5, 0], [0.5, 1.6], [2.8, -0.2]].forEach(([x, y]) => ell(c, x, y, 0.7, 1.1, '#1b1b1b'));
      line(c, -2, -1.5, 2, -1.5, 'rgba(255,255,255,.5)', 1);
      c.restore();
    }
  });
}

const duckAtk = () => ({ fwd: A(32, -30, 42, 32, 7, 5, 0.11, 38, 4, 4, 10), side: A(40, -30, 52, 34, 9, 6, 0.125, 33, 7, 5, 14), up: A(4, -76, 50, 34, 7, 6, 0.11, 87, 5, 4, 11), down: A(2, -2, 44, 30, 9, 5, 0.1, -72, 6, 5, 13, true) });
const duckBase = (o) => Object.assign({ w: 54, h: 64, weight: 1.05, speed: 4.9, airSpeed: 4.8, jump: 13.2, airJumps: 2, fall: 0.58, jabName: 'Wing Slap', sideName: 'Duckling Dash', stats: { power: 3, speed: 3, weight: 3 }, atk: duckAtk() }, o);
const SECRET_CHARS = [
  {
    id: 'waddles', name: 'Waddles', tag: 'Tall penguin with coffee and a mackerel', color: '#1c1f26', accent: '#3b82f6', draw: drawWaddles,
    w: 44, h: 78, weight: 1.1, speed: 4.8, airSpeed: 4.6, jump: 13.2, airJumps: 1, fall: 0.64,
    special: 'mackerel', upSpecial: 'spring', specialName: 'Mackerel Toss', upName: 'Caffeine Rocket', upDesc: 'One sip and he blasts upward', jabName: 'Mug Bash', sideName: 'Coffee Swing',
    stats: { power: 3, speed: 3, weight: 3 }, lock: { key: 'waddles', text: 'Win a match as a penguin' },
    atk: { fwd: A(32, -42, 44, 36, 8, 5, 0.12, 38, 5, 4, 12), side: A(40, -42, 52, 38, 10, 6, 0.13, 32, 8, 5, 15), up: A(4, -92, 54, 36, 8, 6, 0.11, 86, 5, 5, 12), down: A(2, -4, 44, 30, 9, 5, 0.1, -72, 7, 5, 14, true) }
  },
  duckBase({
    id: 'pato', name: 'Pato', tag: 'Goggles on, ready to dive', color: '#e0b93a', accent: '#7cc6e8', draw: drawPato,
    special: 'dive', upSpecial: 'bubble', specialName: 'Goggle Dive', upName: 'Snorkel Bubble', lock: { key: 'pato', text: 'Finish 5 matches' }
  }),
  duckBase({
    id: 'verano', name: 'Verano', tag: 'Forever on summer holiday', color: '#2a6fdb', accent: '#ffd23f', draw: drawVerano,
    special: 'ringtoss', upSpecial: 'spring', specialName: 'Swim Ring Boomerang', upName: 'Belly Flop Bounce', upDesc: 'Big bouncy jump', lock: { key: 'verano', text: 'Win a match on Seahorse Reef' }
  }),
  duckBase({
    id: 'rosa', name: 'Rosa', tag: 'Flamingo float fan', color: '#ff6f91', accent: '#ff8fab', draw: drawRosa,
    special: 'flamingo', upSpecial: 'twister', specialName: 'Flamingo Twirl', upName: 'Flamingo Spin', upDesc: 'Spinning lift that hits all around', lock: { key: 'rosa', text: 'Get 10 KOs in total' }
  }),
  duckBase({
    id: 'platana', name: 'Platana', tag: 'Banana fashion icon', color: '#d4a017', accent: '#7bbf3a', draw: drawPlatana,
    special: 'bananarang', upSpecial: 'vine', specialName: 'Bananarang', upName: 'Banana Swing', upDesc: 'Swing up on a banana vine', lock: { key: 'platana', text: 'Win a match as OWA' }
  }),
  duckBase({
    id: 'mi', name: 'Mi', tag: 'Too cool, extra juicy', color: '#2f9e44', accent: '#ef4b5c', draw: drawMi,
    special: 'seeds', upSpecial: 'leap', specialName: 'Seed Spitter', upName: 'Melon Hop', upDesc: 'A juicy high hop', lock: { key: 'mi', text: 'Unlock the other four ducklings' }
  })
];
const DUCK_SKINS = [['Classic', 'none', '#fde68a'], ['Mint', 'hue-rotate(80deg)', '#b7ecc4'], ['Peach', 'hue-rotate(-22deg) saturate(.85) brightness(1.06)', '#ffc4a3'], ['Lilac', 'hue-rotate(220deg) saturate(.8)', '#d8c8f0']];
const SECRET_SKINS = { waddles: [['Classic', 'none'], ['Emperor', 'sepia(.5) saturate(2) hue-rotate(-10deg)'], ['Arctic', 'invert(.9) hue-rotate(180deg)'], ['Barista', 'hue-rotate(160deg)']] };
SECRET_CHARS.forEach(c => { c.skins = (SECRET_SKINS[c.id] || DUCK_SKINS).map(([name, f, dot]) => ({ name, f, dot })); });
CHARS.push(...SECRET_CHARS);
// Mickey is mostly black, which hides colour shifts; show his skins on his red shorts colour
CHARS.find(c => c.id === 'mickey').dotColor = '#e63946';


;// ==================== chars4.js ====================
// ===== Six more secret fighters =====
// CocoDun's face: eyes side by side and a diamond beak
function dunFace(c, x, y, p, beak) {
  if (p.hurt) { eye(c, x - 4, y, 3, p); eye(c, x + 4, y, 3, p); }
  else if (((p.t + 100) % 200) < 6) { line(c, x - 7, y, x - 1, y, '#111', 1.6); line(c, x + 1, y, x + 7, y, '#111', 1.6); }
  else { ell(c, x - 4, y, 3, 3.3, '#111'); ell(c, x + 4, y, 3, 3.3, '#111'); ell(c, x - 3, y - 1.2, 1, 1, '#fff'); ell(c, x + 5, y - 1.2, 1, 1, '#fff'); }
  poly(c, [[x, y + 3], [x + 4.5, y + 7.5], [x, y + 12], [x - 4.5, y + 7.5]], beak || '#f2a541'); line(c, x - 4.5, y + 7.5, x + 4.5, y + 7.5, 'rgba(120,50,10,.6)', 1);
}
function chickLegs(c, p, col) {
  const fs = p.run ? Math.sin(p.t * 0.4) * 5 : 0;
  [-7 + fs, 8 - fs].forEach(x => { line(c, x, -10, x, -3, col, 3); line(c, x, -2, x - 5, 0, col, 2.4); line(c, x, -2, x + 6, 0, col, 2.4); line(c, x, -2, x + 1, 1, col, 2.4); });
}
const dunBob = p => p.run ? -Math.abs(Math.sin(p.t * 0.4)) * 3 : Math.sin(p.t * 0.07) * 0.8;

// --- Peanut: HollieDee's son, a smaller HollieDee who loves peanuts ---
function drawPeanutShell(c, x, y, s, rot) {
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s);
  ell(c, 0, -5, 5, 6, '#d8a860'); ell(c, 0, 5, 5.5, 6.5, '#d8a860'); ell(c, 0, 0, 3.6, 2.5, '#d8a860');
  c.strokeStyle = 'rgba(120,80,30,.45)'; c.lineWidth = 0.8; [-6, -2, 2, 6].forEach(yy => { c.beginPath(); c.moveTo(-3.5, yy); c.lineTo(3.5, yy + 1); c.stroke(); });
  c.restore();
}
function drawPeanut(c, p) {
  const fs = p.run ? Math.sin(p.t * 0.4) * 5 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.4)) * 3 : Math.sin(p.t * 0.07) * 0.8;
  const blue = '#1f2a5a', orange = '#f28c28';
  ell(c, -6 + fs, -2.5, 7, 3, orange); ell(c, 8 - fs, -2.5, 7, 3, orange);
  c.save(); c.translate(0, bob);
  flipper(c, -9, -30, p.air ? -0.9 + Math.sin(p.t * 0.45) * 0.5 : 0.35, 4, 10, '#18224a');
  // midnight-blue body with a white belly
  ell(c, 0, -24, 15, 20, blue);
  ell(c, 3, -20, 10, 14, '#ffffff');
  // white head
  ell(c, 3, -46, 12.5, 12, blue); ell(c, 4, -45.5, 10.5, 10, '#ffffff');
  // small black eyes and a horizontal oval beak
  if (p.hurt) { eye(c, 4, -48, 2.4, p); eye(c, 10, -48, 2.4, p); }
  else if (((p.t + 100) % 200) < 6) { line(c, 2.5, -48, 5.5, -48, '#111', 1.4); line(c, 8.5, -48, 11.5, -48, '#111', 1.4); }
  else { ell(c, 4, -48, 1.6, 1.8, '#111'); ell(c, 10, -48, 1.6, 1.8, '#111'); }
  ell(c, 12, -42.5, 6, 2.6, orange); line(c, 7, -42.5, 17, -42.5, '#c4661a', 0.8);
  flipper(c, 9, -30, p.atk ? limbAngle(p) : -0.3, 4, 10, blue);
  c.restore();
  if (!p.atk || p.atk === 'spc') drawPeanutShell(c, 17, -24, 0.7, 0.4);
}

// --- EbiDun: flat yellow duck with two striped shrimps on top ---
function drawShrimp(c, x, base, len, lean, t) {
  const segs = 8;
  for (let i = segs - 1; i >= 0; i--) {
    const u = i / (segs - 1), yy = base - u * len, xx = x + Math.sin(u * 2.2) * 6 * lean, r = 5.6 - u * 2.4;
    ell(c, xx, yy, r + 0.6, 3.6, i % 2 ? '#ffffff' : '#ffb38a');
    c.strokeStyle = 'rgba(200,110,70,.35)'; c.lineWidth = 0.7; c.beginPath(); c.ellipse(xx, yy, r + 0.6, 3.6, 0, 0, Math.PI * 2); c.stroke();
  }
  const tx = x + Math.sin(2.2) * 6 * lean, ty = base - len - 3;
  poly(c, [[tx, ty + 2], [tx - 6, ty - 6], [tx - 1, ty - 3]], '#ffb38a'); poly(c, [[tx, ty + 2], [tx + 6, ty - 6], [tx + 1, ty - 3]], '#ffb38a'); poly(c, [[tx - 1, ty], [tx, ty - 8], [tx + 1, ty]], '#fff');
  // head end with antennae and an eye
  ell(c, x + 1, base + 2, 5, 4, '#ffb38a'); ell(c, x + 3, base + 1, 1, 1, '#2a1a0a');
  c.beginPath(); c.moveTo(x + 4, base + 3); c.quadraticCurveTo(x + 14, base + 4 + Math.sin(t * 0.1) * 2, x + 18, base - 4); c.strokeStyle = '#e88a5a'; c.lineWidth = 0.9; c.stroke();
}
// a realistic shrimp lying on its side: curved segmented body, carapace, rostrum, long feelers, legs and a tail fan
function drawShrimpReal(c, x, y, len, t) {
  const N = 26, sp = [], top = [], bot = [], U = [];
  for (let i = 0; i <= N; i++) { const u = i / N; U.push(u); sp.push([x - u * len, y - Math.sin(u * Math.PI * 0.85) * len * 0.15 + u * u * len * 0.13]); }
  const thick = u => u < 0.34 ? 6.4 - u * 1.5 : 5.9 * (1 - (u - 0.34) * 0.95);
  sp.forEach((p, i) => {
    const a = sp[Math.max(0, i - 1)], b = sp[Math.min(N, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, nx = ty / l, ny = -tx / l, th = thick(U[i]);
    top.push([p[0] - nx * th, p[1] - ny * th]); bot.push([p[0] + nx * th, p[1] + ny * th]);
  });
  // antennae sweep back over the body
  const wv = Math.sin(t * 0.08) * 2;
  c.strokeStyle = 'rgba(232,120,80,.85)'; c.lineWidth = 0.8;
  c.beginPath(); c.moveTo(x + 3, y - 3); c.bezierCurveTo(x + 16, y - 10, x + 6, y - 18 + wv, x - len * 0.6, y - 16 + wv); c.stroke();
  c.beginPath(); c.moveTo(x + 3, y - 2); c.bezierCurveTo(x + 18, y - 6, x + 10, y - 14 - wv, x - len * 0.35, y - 14 - wv); c.stroke();
  // walking legs and swimmerets underneath
  c.strokeStyle = 'rgba(230,120,85,.9)'; c.lineWidth = 0.9;
  for (let k = 0; k < 5; k++) { const p = bot[2 + k]; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + 2, p[1] + 4); c.lineTo(p[0] + 4, p[1] + 5); c.stroke(); }
  for (let k = 0; k < 4; k++) { const p = bot[11 + k * 3]; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] - 1, p[1] + 3, p[0] - 3, p[1] + 4); c.stroke(); }
  // tail fan
  const e = sp[N], pe = sp[N - 2], ang = Math.atan2(e[1] - pe[1], e[0] - pe[0]);
  c.save(); c.translate(e[0], e[1]); c.rotate(ang);
  [-0.55, -0.2, 0.2, 0.55].forEach(a => { c.save(); c.rotate(a); ell(c, 5, 0, 5.5, 2, '#ff9f70'); c.strokeStyle = 'rgba(200,90,60,.5)'; c.lineWidth = 0.6; c.beginPath(); c.ellipse(5, 0, 5.5, 2, 0, 0, Math.PI * 2); c.stroke(); c.restore(); });
  ell(c, 5.5, 0, 6, 1.6, '#fff4ee');
  c.restore();
  // body
  const body = () => { c.beginPath(); top.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); for (let i = N; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]); c.closePath(); };
  body(); c.fillStyle = lg(c, 0, y - 8, 0, y + 6, [[0, '#ffc2a0'], [0.5, '#ffab7a'], [1, '#f08a5d']]); c.fill();
  c.save(); body(); c.clip();
  // white stripes on alternating abdominal segments
  const segAt = [0.34, 0.43, 0.52, 0.61, 0.7, 0.79, 0.88, 1].map(u => Math.round(u * N));
  for (let k = 0; k < segAt.length - 1; k++) {
    if (k % 2) continue;
    const a = segAt[k], b = segAt[k + 1];
    c.beginPath(); for (let i = a; i <= b; i++) c.lineTo(top[i][0], top[i][1]); for (let i = b; i >= a; i--) c.lineTo(bot[i][0], bot[i][1]); c.closePath();
    c.fillStyle = 'rgba(255,248,242,.92)'; c.fill();
  }
  c.strokeStyle = 'rgba(190,90,55,.45)'; c.lineWidth = 0.8;
  segAt.slice(0, -1).forEach(i => { c.beginPath(); c.moveTo(top[i][0], top[i][1]); c.quadraticCurveTo(sp[i][0] + 1.5, sp[i][1], bot[i][0], bot[i][1]); c.stroke(); });
  // glossy highlight along the back
  c.beginPath(); for (let i = 1; i < N - 3; i++) c.lineTo(top[i][0] + (sp[i][0] - top[i][0]) * 0.3, top[i][1] + (sp[i][1] - top[i][1]) * 0.3);
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2; c.stroke();
  c.restore();
  body(); c.strokeStyle = 'rgba(190,90,55,.55)'; c.lineWidth = 0.8; c.stroke();
  // rostrum spike and stalked eye
  c.beginPath(); c.moveTo(top[1][0], top[1][1] + 1); c.lineTo(x + 13, y - 7); c.lineTo(top[3][0], top[3][1] + 1.5); c.closePath(); c.fillStyle = '#ff9f70'; c.fill();
  line(c, x - 1, y - 3, x + 1.5, y - 5, '#e88a5a', 1.2); ell(c, x + 2, y - 5.5, 1.7, 1.7, '#1b1b1b'); ell(c, x + 2.4, y - 6, 0.5, 0.5, '#fff');
}
// a simple cartoon shrimp: just a curled, striped body (no face, legs or tail)
function drawShrimpToon(c, x, y, r) {
  const segs = 6, a0 = Math.PI * 1.08, a1 = Math.PI * 1.92;
  c.lineCap = 'round';
  c.beginPath(); c.arc(x, y + r, r, a0, a1); c.strokeStyle = 'rgba(205,110,70,.55)'; c.lineWidth = 11; c.stroke();
  for (let i = 0; i < segs; i++) {
    const s = a0 + (a1 - a0) * i / segs, e = a0 + (a1 - a0) * (i + 1) / segs + 0.02;
    c.beginPath(); c.arc(x, y + r, r, s, e); c.strokeStyle = i % 2 ? '#ffffff' : '#ffb38a'; c.lineWidth = 9 - i * 0.5; c.lineCap = i === 0 || i === segs - 1 ? 'round' : 'butt'; c.stroke();
  }
  c.beginPath(); c.arc(x, y + r - 2, r, a0 + 0.2, a1 - 0.25); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; c.lineCap = 'round'; c.stroke();
}
// a shrimp lying down: tail fan at the back, head and feelers at the front
function drawShrimpFlat(c, x, y, len, t) {
  const segs = 8;
  for (let i = 0; i < segs; i++) {
    const u = i / (segs - 1), xx = x + u * len, yy = y - Math.sin(u * Math.PI) * 3, r = 2.8 + u * 2.6;
    ell(c, xx, yy, 3.8, r + 0.4, i % 2 ? '#ffffff' : '#ffb38a');
    c.strokeStyle = 'rgba(200,110,70,.35)'; c.lineWidth = 0.7; c.beginPath(); c.ellipse(xx, yy, 3.8, r + 0.4, 0, 0, Math.PI * 2); c.stroke();
  }
  poly(c, [[x - 1, y], [x - 9, y - 6], [x - 5, y]], '#ffb38a'); poly(c, [[x - 1, y], [x - 9, y + 5], [x - 5, y]], '#ffb38a'); poly(c, [[x - 1, y - 1], [x - 10, y], [x - 1, y + 1]], '#fff');
  const hx = x + len + 4;
  ell(c, hx, y, 5, 4.6, '#ffb38a'); ell(c, hx + 1.5, y - 1.5, 1, 1, '#2a1a0a');
  c.beginPath(); c.moveTo(hx + 4, y - 1); c.quadraticCurveTo(hx + 12, y - 8 + Math.sin(t * 0.1) * 2, hx + 18, y - 4); c.strokeStyle = '#e88a5a'; c.lineWidth = 0.9; c.stroke();
  c.beginPath(); c.moveTo(hx + 4, y + 1); c.quadraticCurveTo(hx + 12, y - 3 + Math.sin(t * 0.1 + 1) * 2, hx + 17, y + 2); c.stroke();
  for (let k = 0; k < 4; k++) line(c, x + 8 + k * 5, y + 4, x + 7 + k * 5, y + 7, '#e88a5a', 0.9);
}
// a cartoon shrimp lying flat: a low, gently arched striped body (no face, legs or tail)
function drawShrimpLie(c, x, y, len, dir) {
  const segs = 6, pts = [];
  for (let i = 0; i <= segs; i++) { const u = i / segs; pts.push([x + (u - 0.5) * len * dir, y - Math.sin(u * Math.PI) * 3.5]); }
  c.lineCap = 'round';
  c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.strokeStyle = 'rgba(205,110,70,.55)'; c.lineWidth = 9.5; c.stroke();
  for (let i = 0; i < segs; i++) {
    c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[i + 1][0], pts[i + 1][1]);
    c.strokeStyle = i % 2 ? '#ffffff' : '#ffb38a'; c.lineWidth = 8 - i * 0.6; c.lineCap = i === 0 || i === segs - 1 ? 'round' : 'butt'; c.stroke();
  }
  c.beginPath(); for (let i = 1; i < segs; i++) c.lineTo(pts[i][0], pts[i][1] - 2.2); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.3; c.lineCap = 'round'; c.stroke();
}
// EbiDun: a flat yellow block with round corners, no legs, two shrimps lying flat on top
function drawEbiDun(c, p) {
  const hop = p.run ? Math.abs(Math.sin(p.t * 0.35)) * 6 : 0;
  ell(c, 0, -1, 28 - hop, 3, 'rgba(0,0,0,.12)');
  c.save(); c.translate(0, -hop + Math.sin(p.t * 0.07) * 0.6);
  if (p.run) { const sq = 1 + Math.cos(p.t * 0.7) * 0.04; c.translate(0, -16); c.scale(1 / sq, sq); c.translate(0, 16); }
  c.fillStyle = lg(c, 0, -34, 0, 0, [[0, '#fff1a6'], [0.5, '#ffd84d'], [1, '#e9b824']]);
  c.beginPath(); c.roundRect(-30, -32, 60, 32, 11); c.fill();
  c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.roundRect(-26, -30, 40, 5, 3); c.fill();
  c.save(); c.translate(-10, -16); c.rotate(p.atk ? limbAngle(p) + 1.6 : -0.15 + (p.air ? Math.sin(p.t * 0.6) * 0.4 : 0)); ell(c, 0, 0, 11, 5.5, '#f4c430'); c.restore();
  // the two ebis lying flat on top
  drawShrimpLie(c, -10, -35, 28, 1);
  drawShrimpLie(c, 12, -35.5, 24, -1);
  dunFace(c, 17, -22, p);
  c.restore();
}

// --- SamBammerHam: a worried sandwich with a bite out of his right corner ---
function drawSamBammerHam(c, p) {
  const fs = p.run ? Math.sin(p.t * 0.42) * 5 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.42)) * 3 : Math.sin(p.t * 0.06) * 0.8;
  line(c, -8, -14, -9 + fs, -3, '#7a5230', 3.5); line(c, 8, -14, 9 - fs, -3, '#7a5230', 3.5);
  ell(c, -8 + fs, -2.5, 5, 2.6, '#5a3a22'); ell(c, 10 - fs, -2.5, 5, 2.6, '#5a3a22');
  c.save(); c.translate(0, bob);
  const L = -22, T = -60, S = 44;
  // back slice + fillings peeking out
  c.fillStyle = '#c8955c'; c.beginPath(); c.roundRect(L + 3, T + 3, S, S, 9); c.fill();
  c.fillStyle = '#7cc24a'; c.beginPath(); c.moveTo(L - 3, T + 6);
  for (let k = 0; k <= 10; k++) c.lineTo(L - 3 - (k % 2) * 3, T + 6 + k * 4.2);
  for (let k = 0; k <= 12; k++) c.lineTo(L + k * 4.2, T + S + 3 + (k % 2) * 3);
  c.lineTo(L + S + 4, T + S); c.lineTo(L + S + 4, T + 4); c.closePath(); c.fill();
  c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(L + S - 6, T - 2); c.lineTo(L + S + 5, T + 6); c.lineTo(L + S + 2, T + 18); c.lineTo(L + S - 16, T + 8); c.fill();
  ell(c, L + S - 4, T + 10, 9, 8, '#e63946'); ell(c, L + S - 4, T + 10, 6, 5, '#ff6b6b'); [[-2, -2], [2, 1], [-1, 3]].forEach(([x, y]) => ell(c, L + S - 4 + x, T + 10 + y, 0.9, 1.3, '#ffd6a5'));
  // front slice with a bite out of the top-right corner
  const front = new Path2D(); front.roundRect(L, T, S, S, 9);
  const bite = new Path2D(); bite.arc(L + S, T, 15, 0, Math.PI * 2);
  c.save(); c.beginPath(); c.rect(L - 10, T - 10, S + 20, S + 20); c.arc(L + S, T, 15, 0, Math.PI * 2, true); c.clip();
  c.fillStyle = '#b5773e'; c.fill(front);
  c.fillStyle = lg(c, 0, T, 0, T + S, [[0, '#fbe7c2'], [1, '#f1d29b']]); c.beginPath(); c.roundRect(L + 3.5, T + 3.5, S - 7, S - 7, 7); c.fill();
  c.fillStyle = 'rgba(180,130,70,.25)'; [[-8, 12], [6, 26], [-12, 30], [10, 14], [0, 34]].forEach(([x, y]) => ell(c, x, T + y, 0.9, 0.6, c.fillStyle));
  c.restore();
  // bite marks
  c.strokeStyle = '#b5773e'; c.lineWidth = 1.5; c.beginPath(); c.arc(L + S, T, 15, Math.PI * 0.52, Math.PI * 0.98); c.stroke();
  // worried face
  const fx = 2, fy = -36;
  line(c, fx - 10, fy - 9, fx - 4, fy - 11, '#5a3a22', 1.6); line(c, fx + 4, fy - 11, fx + 10, fy - 9, '#5a3a22', 1.6);
  if (p.hurt) { eye(c, fx - 6, fy - 4, 2.6, p); eye(c, fx + 6, fy - 4, 2.6, p); }
  else { ell(c, fx - 6, fy - 4, 2.6, 3, '#2a1a0a'); ell(c, fx + 6, fy - 4, 2.6, 3, '#2a1a0a'); ell(c, fx - 5.2, fy - 5, 0.9, 0.9, '#fff'); ell(c, fx + 6.8, fy - 5, 0.9, 0.9, '#fff'); }
  c.beginPath(); c.moveTo(fx - 6, fy + 6); c.quadraticCurveTo(fx - 3, fy + 3, fx, fy + 6); c.quadraticCurveTo(fx + 3, fy + 9, fx + 6, fy + 5); c.strokeStyle = '#5a3a22'; c.lineWidth = 1.6; c.stroke();
  const sw = (p.t % 120) / 120; c.globalAlpha = 1 - sw * 0.5;
  c.beginPath(); c.moveTo(fx - 15, fy - 10 + sw * 6); c.quadraticCurveTo(fx - 18, fy - 4 + sw * 6, fx - 15, fy - 2 + sw * 6); c.quadraticCurveTo(fx - 12, fy - 4 + sw * 6, fx - 15, fy - 10 + sw * 6); c.fillStyle = '#7cc6f0'; c.fill();
  c.globalAlpha = 1;
  // little arm
  c.save(); c.translate(L + S - 4, T + 28); c.rotate(limbAngle(p, 0.5)); line(c, 0, 0, 0, 12, '#7a5230', 3); ell(c, 0, 13, 2.8, 2.8, '#fbe7c2'); c.restore();
  c.restore();
}

// --- PumpkinDun: a chicken in a pumpkin suit ---
function drawPumpkinDun(c, p) {
  chickLegs(c, p, '#f2a541');
  c.save(); c.translate(0, dunBob(p));
  // pumpkin made of lobes; the outer segments bulge out the most
  const lobes = [[-17, 12.5, 23], [17, 12.5, 23], [-8.5, 10.5, 24.5], [8.5, 10.5, 24.5], [0, 9, 25]];
  lobes.forEach(([lx, rx, ry]) => {
    c.fillStyle = rg(c, lx - rx * 0.35, -40, 2, ry * 1.3, [[0, '#ffb35c'], [0.6, '#f28a24'], [1, '#c8641a']]);
    c.beginPath(); c.ellipse(lx, -31, rx, ry, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(150,70,10,.35)'; c.lineWidth = 1.4; c.stroke();
  });
  flipper(c, -12, -32, 0.45 + (p.air ? Math.sin(p.t * 0.6) * 0.6 : 0.2), 6, 10, '#b84a12');
  // stem and leaf on top
  c.fillStyle = '#7a4a22'; c.beginPath(); c.roundRect(1, -62, 6, 9, 2); c.fill();
  c.save(); c.translate(-2, -56); c.rotate(-0.5 + Math.sin(p.t * 0.06) * 0.08);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-10, -9, -18, -2); c.quadraticCurveTo(-9, 5, 0, 0); c.fillStyle = '#4caf50'; c.fill();
  line(c, 0, 0, -15, -2, '#2e7d32', 1); c.restore();
  dunFace(c, 11, -40, p, '#b84a12');
  flipper(c, 19, -32, p.atk ? limbAngle(p) : -0.4, 6, 9, '#b84a12');
  c.restore();
}

// --- PisangDun: a chicken in a peeled-banana suit ---
function drawPisangDun(c, p) {
  chickLegs(c, p, '#f2a541');
  c.save(); c.translate(0, dunBob(p));
  const sw = Math.sin(p.t * 0.12) * 0.05 + (p.run ? Math.sin(p.t * 0.4) * 0.08 : 0);
  // peeled from the bottom: the creamy fruit shows underneath
  c.fillStyle = lg(c, -18, 0, 18, 0, [[0, '#f3e2a8'], [0.45, '#fff6d8'], [1, '#ead593']]);
  c.beginPath(); c.moveTo(-16.5, -58); c.bezierCurveTo(-18, -34, -12, -18, 0, -17); c.bezierCurveTo(12, -18, 18, -34, 16.5, -58); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(190,160,90,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-5, -40); c.quadraticCurveTo(-6, -28, -2, -21); c.stroke();
  ell(c, 0, -18, 2.4, 1.8, '#b8954a');
  // strips of peel hanging down the sides and curling outward at the bottom
  [-1, 1].forEach(s => {
    c.save(); c.translate(s * 16, -44); c.rotate(-s * sw);
    c.beginPath(); c.moveTo(-s * 3, 0); c.quadraticCurveTo(s * 3, 14, s * 12, 22); c.quadraticCurveTo(s * 5, 14, s * 3, 0); c.closePath();
    c.fillStyle = '#ffd23f'; c.fill(); c.strokeStyle = '#d9a61c'; c.lineWidth = 1; c.stroke();
    c.beginPath(); c.moveTo(s * 1, 6); c.quadraticCurveTo(s * 5, 15, s * 10, 20); c.quadraticCurveTo(s * 5, 13, s * 3, 5); c.closePath(); c.fillStyle = '#fff4d0'; c.fill();
    c.restore();
  });
  // the yellow peel still on top, with peeled tongues pointing down
  c.fillStyle = lg(c, -20, 0, 20, 0, [[0, '#f2c230'], [0.5, '#ffe066'], [1, '#e0ac1c']]);
  c.beginPath(); c.moveTo(-18.5, -44); c.bezierCurveTo(-20, -62, -12, -73, 0, -74); c.bezierCurveTo(12, -73, 20, -62, 18.5, -44);
  c.lineTo(11, -31); c.lineTo(6, -43); c.lineTo(0, -29); c.lineTo(-6, -43); c.lineTo(-11, -31); c.closePath(); c.fill();
  c.strokeStyle = '#d9a61c'; c.lineWidth = 1; c.stroke();
  c.strokeStyle = 'rgba(160,110,10,.35)'; [[-11, -33], [0, -31], [11, -33]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x * 0.3, -72); c.quadraticCurveTo(x * 1.1, -55, x, y - 2); c.stroke(); });
  c.fillStyle = '#6a4a12'; c.beginPath(); c.roundRect(-2.5, -80, 5, 8, 2); c.fill();
  dunFace(c, 6, -60, p);
  if (p.atk === 'spc' && !p.sub) { // blender full of mouldy banana smoothie
    c.save(); c.translate(26, -30); c.rotate(p.atkT >= 12 ? 0.9 : Math.sin(p.atkT * 1.2) * 0.08);
    c.fillStyle = '#4b5563'; c.beginPath(); c.roundRect(-7, 4, 14, 8, 2); c.fill();
    c.fillStyle = 'rgba(220,235,245,.55)'; c.beginPath(); c.moveTo(-6, 4); c.lineTo(6, 4); c.lineTo(8, -16); c.lineTo(-8, -16); c.closePath(); c.fill();
    c.fillStyle = '#d9cf7a'; c.beginPath(); c.moveTo(-5.5, 3); c.lineTo(5.5, 3); c.lineTo(6.6, -8); c.lineTo(-6.6, -8); c.closePath(); c.fill();
    ell(c, -2, -3, 1.6, 1.2, '#6b8e23'); ell(c, 3, -6, 1.3, 1, '#6b8e23');
    c.fillStyle = '#374151'; c.fillRect(-8.5, -19, 17, 3); ell(c, 4, 8, 1.2, 1.2, '#e63946');
    c.restore();
  }
  c.restore();
}

// --- HappyPing & Chabwick ---
const CHAB_MATS = [
  { name: 'Fluff', body: '#1d1d21', face: '#f4f6f8' }, { name: 'Gold', body: '#e9c46a', face: '#fff1b8', shine: true, dmg: 10, kb: 6.5 },
  { name: 'Stone', body: '#8d8d8d', face: '#bdbdbd', dmg: 12, kb: 6 }, { name: 'Ice', body: 'rgba(170,225,255,.85)', face: 'rgba(230,248,255,.9)', shine: true, dmg: 8, kb: 5, stun: 35 },
  { name: 'Jelly', body: 'rgba(255,120,180,.8)', face: 'rgba(255,200,225,.85)', dmg: 6, kb: 7.5, ang: 80 }, { name: 'Wood', body: '#a0703c', face: '#d9b382', dmg: 9, kb: 6 }
];
function drawChabwick(c, x, y, r, mat, t) {
  const m = CHAB_MATS[mat || 0];
  ell(c, x - r * 0.15, y + r * 0.95, r * 0.35, r * 0.15, '#f2a541'); ell(c, x + r * 0.45, y + r * 0.95, r * 0.35, r * 0.15, '#f2a541');
  ell(c, x, y, r, r, m.body);
  if (m.name === 'Wood') { c.strokeStyle = 'rgba(90,50,20,.45)'; c.lineWidth = 0.8; for (let k = -2; k <= 2; k++) { c.beginPath(); c.ellipse(x - 2, y, r * 0.7 + k, r * 0.35, 0.4, 0, Math.PI * 2); c.stroke(); } }
  if (m.name === 'Stone') { [[-4, -3], [3, 4], [5, -4]].forEach(([dx, dy]) => ell(c, x + dx, y + dy, 1.6, 1.1, 'rgba(60,60,60,.35)')); }
  ell(c, x + r * 0.25, y + r * 0.1, r * 0.62, r * 0.6, m.face);
  ell(c, x + r * 0.05, y - r * 0.15, r * 0.12, r * 0.15, '#111'); ell(c, x + r * 0.5, y - r * 0.15, r * 0.12, r * 0.15, '#111');
  ell(c, x + r * 0.32, y + r * 0.12, r * 0.18, r * 0.1, '#f2a541');
  if (m.shine) { ell(c, x - r * 0.4, y - r * 0.45, r * 0.22, r * 0.12, 'rgba(255,255,255,.8)', -0.6); }
}
function drawHappyPing(c, p) {
  const fs = p.run ? Math.sin(p.t * 0.38) * 5 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.38)) * 3 : Math.sin(p.t * 0.06) * 0.9;
  // Chabwick tags along behind (unless he's been thrown)
  if (!p.chabOut) { const hop = p.run ? Math.abs(Math.sin(p.t * 0.5 + 1)) * 5 : 0; drawChabwick(c, -27, -11 - hop, 10, p.atk === 'spc' ? (p.mat || 1) : 0, p.t); }
  ell(c, -6 + fs, -3, 7, 3, '#f2a541'); ell(c, 8 - fs, -3, 7, 3, '#f2a541');
  c.save(); c.translate(0, bob);
  // crocheted black body, nice and round
  ell(c, 0, -27, 22, 24, '#1d1d21');
  c.strokeStyle = 'rgba(255,255,255,.10)'; c.lineWidth = 1;
  for (let y = -49; y < -5; y += 4) for (let x = -20; x < 20; x += 4) {
    if ((x * x) / 441 + ((y + 27) * (y + 27)) / 529 > 1) continue;
    c.beginPath(); c.arc(x + ((y / 4) % 2) * 2, y, 1.6, Math.PI, 0); c.stroke();
  }
  ell(c, 5, -20, 13, 14, '#ffffff'); // white belly
  // white eyes, small horizontal orange beak
  if (p.hurt) { eye(c, 5, -40, 3.2, p); eye(c, 13, -40, 3.2, p); }
  else if (((p.t + 100) % 200) < 6) { line(c, 2, -40, 8, -40, '#fff', 1.6); line(c, 10, -40, 16, -40, '#fff', 1.6); }
  else { ell(c, 5, -40, 3.2, 3.6, '#ffffff'); ell(c, 13, -40, 3.2, 3.6, '#ffffff'); ell(c, 5.8, -39.5, 1, 1.2, '#111'); ell(c, 13.8, -39.5, 1, 1.2, '#111'); }
  ell(c, 15, -34, 4, 2, '#f2a541');
  // sombrero
  const tilt = Math.sin(p.t * 0.05) * 0.04;
  c.save(); c.translate(2, -52); c.rotate(tilt);
  ell(c, 0, 0, 27, 5.5, '#8fd46a'); ell(c, 0, -1, 25, 4, '#b9f09a');
  c.strokeStyle = 'rgba(60,120,40,.4)'; c.lineWidth = 0.8; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(k * 7, -3); c.lineTo(k * 8, 3); c.stroke(); }
  c.fillStyle = lg(c, -10, 0, 10, 0, [[0, '#8fd46a'], [0.5, '#c8f5a8'], [1, '#7cc25a']]); c.beginPath(); c.ellipse(0, -7, 11, 10, 0, Math.PI, 0); c.fill();
  ['#e63946', '#2a9d58', '#ffffff', '#e63946'].forEach((col, k) => { c.fillStyle = col; c.fillRect(-11 + k * 5.5, -6, 5.5, 3); });
  for (let k = -4; k <= 4; k++) ell(c, k * 6, 4.5, 1.4, 1.4, k % 2 ? '#e63946' : '#2a9d58');
  c.restore();
  c.restore();
}

const DUN_SKINS = (classic) => [['Classic', 'none', classic], ['Night', 'brightness(.7) saturate(1.2)', '#5a4a3a'], ['Candy', 'hue-rotate(300deg) saturate(1.3)', '#ff8fc8'], ['Mint', 'hue-rotate(100deg)', '#9be3b4']];
const MORE_SECRET = [
  {
    id: 'peanut', name: 'Peanut', color: '#6b7783', accent: '#d8a860', draw: drawPeanut,
    w: 36, h: 58, weight: 0.85, speed: 5.6, airSpeed: 5.2, jump: 13.6, airJumps: 2, fall: 0.6,
    special: 'peanuts', upSpecial: 'leap', specialName: 'Peanut Toss', upName: 'Happy Hop', upDesc: 'A big happy hop like mum taught him', jabName: 'Little Slap', sideName: 'Mini Charge',
    stats: { power: 2, speed: 4, weight: 2 }, lock: { key: 'peanut', text: 'Win a match as HollieDee' },
    atk: { fwd: A(30, -30, 40, 30, 6, 4.5, 0.11, 40, 3, 4, 9), side: A(38, -30, 50, 32, 8, 5.5, 0.12, 34, 6, 4, 12), up: A(2, -68, 46, 32, 6, 6, 0.11, 88, 4, 4, 9), down: A(2, -2, 38, 28, 8, 4.5, 0.1, -70, 5, 4, 11, true) },
    skins: [['Classic', 'none', '#1f2a5a'], ['Pole Position', 'sepia(.6) saturate(2.5) hue-rotate(-30deg)', '#e07a3a'], ['Pit Crew', 'sepia(.4) hue-rotate(170deg) saturate(2.2)', '#3aa0b8'], ['Night Race', 'brightness(.7) contrast(1.3)', '#3a3f45']]
  },
  {
    id: 'ebidun', name: 'EbiDun', color: '#e9b824', accent: '#ffb38a', draw: drawEbiDun,
    w: 60, h: 46, weight: 1.0, speed: 5.0, airSpeed: 5.0, jump: 13.2, airJumps: 2, fall: 0.58,
    special: 'ebi', upSpecial: 'twister', specialName: 'Ebi Boomerang', upName: 'Shrimp Spin', upDesc: 'Spinning shrimp lift that hits all around', jabName: 'Block Bump', sideName: 'Flat Slide',
    stats: { power: 3, speed: 3, weight: 3 }, lock: { key: 'ebidun', text: 'Win a match as CocoDun' },
    atk: { fwd: A(34, -18, 44, 28, 7, 5, 0.11, 38, 4, 4, 10), side: A(44, -16, 56, 30, 9, 6, 0.125, 30, 7, 5, 14), up: A(2, -56, 56, 32, 7, 6, 0.11, 87, 5, 4, 11), down: A(2, -2, 54, 26, 9, 5, 0.1, -72, 6, 5, 13, true) },
    skins: DUN_SKINS('#ffd84d')
  },
  {
    id: 'sambammerham', name: 'Sam', color: '#b5773e', accent: '#7cc24a', draw: drawSamBammerHam,
    w: 48, h: 64, weight: 1.1, speed: 4.6, airSpeed: 4.6, jump: 13, airJumps: 1, fall: 0.62,
    special: 'veggies', upSpecial: 'spring', specialName: 'Veggie Volley', upName: 'Toaster Pop', upDesc: 'Pops up like toast from a toaster', jabName: 'Crust Bonk', sideName: 'Panic Slap',
    stats: { power: 3, speed: 3, weight: 3 }, lock: { key: 'sambammerham', text: 'Finish 15 matches' },
    atk: { fwd: A(32, -34, 42, 34, 7, 5, 0.11, 38, 4, 4, 10), side: A(40, -34, 52, 36, 10, 6, 0.13, 32, 8, 5, 15), up: A(2, -76, 52, 34, 7, 6, 0.11, 87, 5, 4, 11), down: A(2, -2, 46, 30, 9, 5, 0.1, -72, 6, 5, 13, true) },
    skins: [['Classic', 'none', '#f1d29b'], ['Toasted', 'sepia(.6) brightness(.8) saturate(1.4)', '#b5773e'], ['Rye', 'brightness(.65) saturate(.8)', '#6b4a32'], ['Rainbow Bread', 'hue-rotate(200deg) saturate(1.5)', '#9bb8ff']]
  },
  {
    id: 'pumpkindun', name: 'PumpkinDun', color: '#e07a1f', accent: '#4caf50', draw: drawPumpkinDun,
    w: 52, h: 64, weight: 1.05, speed: 4.4, airSpeed: 4.4, jump: 13, airJumps: 1, fall: 0.62,
    special: 'pseeds', upSpecial: 'leap', specialName: 'Pumpkin Seeds', upName: 'Vine Hop', upDesc: 'A springy hop on the pumpkin vine', jabName: 'Shell Bump', sideName: 'Gourd Smash',
    stats: { power: 4, speed: 2, weight: 3 }, lock: { key: 'pumpkindun', text: 'Win a match on Street Food Market' },
    atk: { fwd: A(32, -32, 42, 32, 7, 5, 0.11, 38, 5, 4, 11), side: A(40, -32, 50, 36, 10, 6, 0.13, 32, 8, 5, 16), up: A(4, -74, 48, 34, 8, 6, 0.11, 86, 6, 4, 12), down: A(2, -2, 44, 30, 10, 5.5, 0.1, -72, 7, 5, 14, true) },
    skins: DUN_SKINS('#f28a24')
  },
  {
    id: 'pisangdun', name: 'PisangDun', color: '#e0ac1c', accent: '#6a4a12', draw: drawPisangDun,
    w: 42, h: 70, weight: 0.95, speed: 5.4, airSpeed: 5.2, jump: 13.6, airJumps: 2, fall: 0.6,
    special: 'bananarang', upSpecial: 'vine', specialName: 'Bananarang', upName: 'Peel Swing', upDesc: 'Swing up on a banana vine', jabName: 'Peel Slap', sideName: 'Banana Bash',
    stats: { power: 3, speed: 4, weight: 2 }, lock: { key: 'pisangdun', text: 'Unlock EbiDun and PumpkinDun' },
    atk: { fwd: A(30, -36, 40, 32, 6, 4.5, 0.11, 40, 3, 4, 9), side: A(38, -36, 50, 34, 9, 5.5, 0.125, 33, 6, 4, 13), up: A(2, -80, 46, 34, 7, 6, 0.11, 88, 4, 4, 10), down: A(2, -2, 40, 30, 8, 5, 0.1, -72, 5, 4, 12, true) },
    skins: DUN_SKINS('#ffe066')
  },
  {
    id: 'happyping', name: 'HappyPing & Chabwick', cardName: 'HappyPing<br>&amp;<br>Chabwick', color: '#1d1d21', accent: '#e63946', dotColor: '#9be07a', draw: drawHappyPing,
    w: 44, h: 64, weight: 1.0, speed: 5.0, airSpeed: 4.9, jump: 13.4, airJumps: 1, fall: 0.6,
    special: 'material', upSpecial: 'bow', specialName: 'Chabwick Change', upName: 'Sombrero Spin', upDesc: 'Spin the sombrero like a helicopter, many small hits', jabName: 'Crochet Slap', sideName: 'Fiesta Swing',
    stats: { power: 3, speed: 3, weight: 3 }, lock: { key: 'happyping', text: 'Beat the CPU on Hard 3 times' },
    atk: { fwd: A(30, -32, 42, 30, 7, 5, 0.11, 38, 4, 4, 10), side: A(38, -32, 52, 32, 9, 6, 0.125, 33, 7, 5, 14), up: A(2, -72, 54, 32, 7, 6, 0.11, 87, 5, 4, 11), down: A(2, -2, 42, 28, 9, 5, 0.1, -72, 6, 5, 13, true) },
    skins: [['Classic', 'none', '#9be07a'], ['Fiesta', 'hue-rotate(-40deg) saturate(1.6)', '#e63946'], ['Cactus', 'hue-rotate(70deg) saturate(1.3)', '#6aaa3a'], ['Midnight', 'hue-rotate(190deg) brightness(.85)', '#3a6aa8']]
  }
];
MORE_SECRET.forEach(c => { c.skins = c.skins.map(([name, f, dot]) => ({ name, f, dot })); });
CHARS.push(...MORE_SECRET);

