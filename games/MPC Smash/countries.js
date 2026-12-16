
;// ==================== countries.js ====================
// ===== Country stages: 16 countries plus Japan (the old Cherry Heights), in their own "Country stages" folder =====
// On the stage screen the folder is one card at the end of the strip; open it to browse the countries.

// ----- flags -----
function drawFlag(c, id, x, y, w, h) {
  const H = cols => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(x, y + h * i / cols.length, w, h / cols.length + 0.5); });
  const V = cols => cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(x + w * i / cols.length, y, w / cols.length + 0.5, h); });
  const star = (sx, sy, r, col, n = 5) => poly(c, [...Array(n * 2)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r * 0.42 : r; return [sx + Math.cos(a) * rr, sy + Math.sin(a) * rr]; }), col);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  switch (id) {
    case 'singapore': H(['#ef3340', '#ffffff']); ell(c, x + w * .19, y + h * .25, h * .17, h * .17, '#fff'); ell(c, x + w * .23, y + h * .25, h * .15, h * .15, '#ef3340');
      for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 1.2566; star(x + w * .3 + Math.cos(a) * h * .08, y + h * .25 + Math.sin(a) * h * .08, h * .035, '#fff'); } break;
    case 'china': H(['#de2910']); star(x + w * .17, y + h * .27, h * .15, '#ffde00'); [[.33, .1], [.4, .2], [.4, .35], [.33, .45]].forEach(([a, b]) => star(x + w * a, y + h * b, h * .05, '#ffde00')); break;
    case 'usa': H([...Array(13)].map((_, i) => i % 2 ? '#ffffff' : '#b22234')); c.fillStyle = '#3c3b6e'; c.fillRect(x, y, w * .4, h * 7 / 13);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) ell(c, x + w * .045 + i * w * .078, y + h * .07 + j * h * .12, h * .025, h * .025, '#fff'); break;
    case 'southafrica': H(['#e03c31', '#001489']);
      poly(c, [[x, y], [x + w * .2, y], [x + w * .5, y + h * .34], [x + w, y + h * .34], [x + w, y + h * .66], [x + w * .5, y + h * .66], [x + w * .2, y + h], [x, y + h]], '#fff');
      poly(c, [[x, y + h * .07], [x + w * .1, y + h * .07], [x + w * .44, y + h * .41], [x + w, y + h * .41], [x + w, y + h * .59], [x + w * .44, y + h * .59], [x + w * .1, y + h * .93], [x, y + h * .93]], '#007749');
      poly(c, [[x, y + h * .17], [x + w * .3, y + h * .5], [x, y + h * .83]], '#ffb81c'); poly(c, [[x, y + h * .25], [x + w * .23, y + h * .5], [x, y + h * .75]], '#000'); break;
    case 'netherlands': H(['#ae1c28', '#ffffff', '#21468b']); break;
    case 'malaysia': H([...Array(14)].map((_, i) => i % 2 ? '#ffffff' : '#cc0001')); c.fillStyle = '#010066'; c.fillRect(x, y, w * .5, h * 8 / 14);
      ell(c, x + w * .17, y + h * .29, h * .19, h * .19, '#fc0'); ell(c, x + w * .21, y + h * .29, h * .16, h * .16, '#010066'); star(x + w * .34, y + h * .29, h * .13, '#fc0', 7); break;
    case 'indonesia': H(['#ce1126', '#ffffff']); break;
    case 'canada': V(['#d52b1e', '#ffffff', '#ffffff', '#d52b1e']); star(x + w / 2, y + h * .46, h * .3, '#d52b1e', 7); c.fillStyle = '#d52b1e'; c.fillRect(x + w / 2 - h * .02, y + h * .6, h * .04, h * .2); break;
    case 'mexico': V(['#006847', '#ffffff', '#ce1126']); ell(c, x + w / 2, y + h / 2, h * .14, h * .12, '#8c5a2b'); ell(c, x + w / 2, y + h * .6, h * .12, h * .04, '#4d7a2a'); break;
    case 'argentina': H(['#74acdf', '#ffffff', '#74acdf']); ell(c, x + w / 2, y + h / 2, h * .1, h * .1, '#f6b40e'); break;
    case 'morocco': H(['#c1272d']); c.strokeStyle = '#006233'; c.lineWidth = h * .045; c.beginPath();
      for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * 4 * Math.PI / 5, px = x + w / 2 + Math.cos(a) * h * .26, py = y + h / 2 + Math.sin(a) * h * .26; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); break;
    case 'egypt': H(['#ce1126', '#ffffff', '#000000']); ell(c, x + w / 2, y + h / 2, h * .09, h * .11, '#c09300'); break;
    case 'italy': V(['#009246', '#ffffff', '#ce2b37']); break;
    case 'france': V(['#0055a4', '#ffffff', '#ef4135']); break;
    case 'sweden': H(['#006aa7']); c.fillStyle = '#fecc00'; c.fillRect(x + w * .31, y, w * .12, h); c.fillRect(x, y + h * .4, w, h * .2); break;
    case 'australia': H(['#012169']);
      line(c, x, y, x + w * .5, y + h * .5, '#fff', h * .1); line(c, x + w * .5, y, x, y + h * .5, '#fff', h * .1); line(c, x, y, x + w * .5, y + h * .5, '#c8102e', h * .03); line(c, x + w * .5, y, x, y + h * .5, '#c8102e', h * .03);
      c.fillStyle = '#fff'; c.fillRect(x + w * .21, y, w * .08, h * .5); c.fillRect(x, y + h * .19, w * .5, h * .12); c.fillStyle = '#c8102e'; c.fillRect(x + w * .23, y, w * .04, h * .5); c.fillRect(x, y + h * .22, w * .5, h * .06);
      star(x + w * .25, y + h * .75, h * .12, '#fff', 7); [[.75, .2], [.62, .45], [.88, .4], [.75, .82], [.8, .58]].forEach(([a, b], i) => star(x + w * a, y + h * b, h * (i === 4 ? .04 : .07), '#fff', 7)); break;
    case 'cherry': H(['#ffffff']); ell(c, x + w / 2, y + h / 2, h * .3, h * .3, '#bc002d'); break;
    case 'britain': H(['#012169']); // the Union Jack
      line(c, x, y, x + w, y + h, '#ffffff', h * .2); line(c, x + w, y, x, y + h, '#ffffff', h * .2);
      line(c, x, y, x + w, y + h, '#c8102e', h * .07); line(c, x + w, y, x, y + h, '#c8102e', h * .07);
      c.fillStyle = '#ffffff'; c.fillRect(x + w / 2 - h * .17, y, h * .34, h); c.fillRect(x, y + h * .33, w, h * .34);
      c.fillStyle = '#c8102e'; c.fillRect(x + w / 2 - h * .1, y, h * .2, h); c.fillRect(x, y + h * .4, w, h * .2); break;
    default: H(['#dddddd']);
  }
  c.restore(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 1; c.strokeRect(x, y, w, h);
}
const flagPics = {};
function flagPic(id) {
  if (!flagPics[id]) { const cv2 = document.createElement('canvas'); cv2.width = 144; cv2.height = 92; const g = cv2.getContext('2d'); g.scale(2, 2); drawFlag(g, id, 0.5, 0.5, 71, 45); flagPics[id] = cv2; }
  return flagPics[id];
}
function wavyFlag(c, id, x, y, w, h, t) { // the flag drawn in thin strips that ripple in the wind
  const pic = flagPic(id), n = 14, sw = pic.width / n;
  for (let i = 0; i < n; i++) { const dy = Math.sin(t * 0.12 - i * 0.55) * 3.2 * (i / n); c.drawImage(pic, i * sw, 0, sw + 0.5, pic.height, x + i * w / n, y + dy, w / n + 0.6, h); }
}

// ----- one shared recipe for the backgrounds: sky, sun, clouds, far hills, landmarks, ground -----
function countryBg(d) {
  return c => {
    const R = rng(d.seed);
    c.fillStyle = lg(c, 0, -200, 0, 520, [[0, d.sky[0]], [0.55, d.sky[1]], [1, d.sky[2]]]); c.fillRect(-560, -200, 2400, 1000);
    if (d.night) { for (let i = 0; i < 220; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + R() * 0.6})`; c.fillRect(-560 + R() * 2400, -200 + R() * 520, 1.6, 1.6); } }
    if (d.sun) {
      const [sx, sy] = d.sun;
      c.fillStyle = rg(c, sx, sy, 10, 460, [[0, 'rgba(255,246,220,.95)'], [0.3, 'rgba(255,236,200,.35)'], [1, 'rgba(255,236,200,0)']]); c.fillRect(-560, -200, 2400, 1000);
      ell(c, sx, sy, d.night ? 34 : 44, d.night ? 34 : 44, d.night ? '#eef0f6' : '#fff3cf');
    }
    if (!d.night && d.clouds !== false) clouds(c, R, 8, -170, 130, 'rgba(255,255,255,.85)', 'rgba(170,190,215,.4)');
    if (d.far) blurred(c, 2.5, c2 => d.far(c2, R));
    haze(c, 220, 480, d.haze || 'rgba(240,236,228,.45)');
    // the landmarks are painted on their own layer first, so they can be lit, shaded and given shadows and reflections
    const T = c.getTransform(), k = Math.min(2, Math.max(1, Math.hypot(T.a, T.b))), lay = landLayer(d, k);
    groundTexture(c, d);
    castShadow(c, lay, d);
    c.drawImage(lay, -560, -200, 2400, 1000);
    if (d.water) waterReflect(c, lay, d);
    if (d.front) d.front(c, R);
    grade(c, d);
  };
}

// ----- the realism pass -----
let NOISE = null;
function noisePat(c) { // fine grain, like the texture of stone, plaster and earth
  if (!NOISE) {
    NOISE = document.createElement('canvas'); NOISE.width = NOISE.height = 160; const g = NOISE.getContext('2d'), im = g.createImageData(160, 160), R = rng(4242);
    for (let i = 0; i < im.data.length; i += 4) { const v = R() < 0.5 ? 0 : 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 20 + R() * 60; }
    g.putImageData(im, 0, 0);
  }
  return c.createPattern(NOISE, 'repeat');
}
const LAYERS = {};
const LAND = {}; // the detailed buildings for each country (filled in at the end of this file); they replace the simple ones
function landLayer(d, k) {
  const key = d.id + k; if (LAYERS[key]) return LAYERS[key];
  const cv2 = document.createElement('canvas'); cv2.width = 2400 * k; cv2.height = 1000 * k;
  const c = cv2.getContext('2d'); c.scale(k, k); c.translate(560, 200);
  const land = LAND[d.id] || d.land; if (land) land(c, rng(d.seed + 1));
  const sx = d.sun ? d.sun[0] : 640;
  c.globalCompositeOperation = 'source-atop';
  // sunlight: brighter on the side facing the sun, falling off away from it
  c.fillStyle = lg(c, sx - 1400, 0, sx + 1400, 0, [[0, 'rgba(20,24,48,.28)'], [0.5, d.night ? 'rgba(255,240,210,.0)' : 'rgba(255,236,196,.16)'], [1, 'rgba(20,24,48,.28)']]); c.fillRect(-560, -200, 2400, 1000);
  // the air in between: far things take on the colour of the sky
  c.fillStyle = d.sky[2]; c.globalAlpha = 0.14; c.fillRect(-560, -200, 2400, 1000); c.globalAlpha = 1;
  // shade gathers low down, near the ground
  c.fillStyle = lg(c, 0, 360, 0, 482, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(10,12,24,.3)']]); c.fillRect(-560, 360, 2400, 122);
  c.fillStyle = noisePat(c); c.fillRect(-560, -200, 2400, 1000);
  if (d.night) { c.fillStyle = 'rgba(8,16,44,.4)'; c.fillRect(-560, -200, 2400, 1000); }
  c.globalCompositeOperation = 'source-over';
  return (LAYERS[key] = cv2);
}
function castShadow(c, lay, d) { // the landmarks' shadows fall across the ground, away from the sun
  const sx = d.sun ? d.sun[0] : 640, lean = sx < 640 ? 0.9 : -0.9;
  c.save(); c.beginPath(); c.rect(-560, 478, 2400, 322); c.clip();
  c.globalAlpha = d.night ? 0.25 : 0.3; c.filter = 'brightness(0) blur(3px)';
  c.transform(1, 0, -lean * 0.35, -0.28, lean * 0.35 * 478, 478 * 1.28); // flatten and flip the layer onto the ground at the horizon
  c.drawImage(lay, -560, -200, 2400, 1000);
  c.restore();
}
function waterReflect(c, lay, d) { // the stage mirrored in the water, broken up by small waves
  const [y1, y2] = d.water, R = rng(d.seed + 9);
  c.save(); c.beginPath(); c.rect(-560, y1, 2400, y2 - y1); c.clip();
  c.globalAlpha = 0.35; c.translate(0, 2 * y1); c.scale(1, -1); c.drawImage(lay, -560, -200, 2400, 1000);
  c.restore();
  c.save(); c.beginPath(); c.rect(-560, y1, 2400, y2 - y1); c.clip();
  for (let i = 0; i < 160; i++) { const y = y1 + R() * (y2 - y1); c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.35)' : 'rgba(0,20,40,.18)'; c.fillRect(-560 + R() * 2400, y, 10 + R() * 40, 1); }
  c.restore();
}
function groundTexture(c, d) {
  c.fillStyle = lg(c, 0, 478, 0, 800, [[0, d.ground[0]], [1, d.ground[1]]]); c.fillRect(-560, 478, 2400, 322);
  const R = rng(d.seed + 5), top = d.body && d.body.top, hex = s => parseInt(s, 16), g0 = d.ground[0];
  const grassy = hex(g0.slice(3, 5)) > hex(g0.slice(1, 3)) + 12;
  // patches of lighter and darker ground
  for (let i = 0; i < 70; i++) { c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.07)'; c.beginPath(); c.ellipse(-560 + R() * 2400, 490 + R() * 300, 30 + R() * 90, 4 + R() * 10, 0, 0, Math.PI * 2); c.fill(); }
  if (top === 'sand') for (let i = 0; i < 90; i++) { const x = -560 + R() * 2400, y = 486 + R() * 300; c.strokeStyle = 'rgba(120,80,30,.16)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 20, y - 3, x + 44, y); c.stroke(); } // ripples in the sand
  else if (top === 'snow') for (let i = 0; i < 160; i++) ell(c, -560 + R() * 2400, 484 + R() * 300, 1, 1, 'rgba(255,255,255,.9)'); // glitter on the snow
  else if (grassy) for (let i = 0; i < 900; i++) { const x = -560 + R() * 2400, y = 482 + R() * 300, h = 3 + R() * 6; line(c, x, y, x + (R() - 0.5) * 3, y - h, R() < 0.5 ? 'rgba(30,60,20,.35)' : 'rgba(200,230,140,.3)', 1.2); } // grass blades
  c.fillStyle = noisePat(c); c.fillRect(-560, 478, 2400, 322);
  c.fillStyle = lg(c, 0, 478, 0, 520, [[0, 'rgba(0,0,0,.18)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(-560, 478, 2400, 42); // where the ground meets the town
}
function grade(c, d) { // a soft colour wash over the whole picture, like light through real air
  c.save(); c.globalCompositeOperation = 'soft-light';
  c.fillStyle = d.night ? 'rgba(40,70,140,.35)' : lg(c, 0, -200, 0, 800, [[0, 'rgba(120,150,210,.25)'], [1, 'rgba(255,200,140,.25)']]); c.fillRect(-560, -200, 2400, 1000);
  c.restore();
}
function countryDyn(d) {
  return (c, t) => {
    if (d.anim) d.anim(c, t);
    const [px, py] = d.pole || [1540, 480];
    line(c, px, py, px, py - 160, '#5a5f68', 4); ell(c, px, py - 162, 4.5, 4.5, '#d4af37');
    wavyFlag(c, d.id, px + 2, py - 158, 76, 48, t);
  };
}
const LAYOUTS = [
  { main: { x1: 250, x2: 1030, y: 505, bottom: 595 }, plats: [[320, 500, 390], [780, 960, 390], [560, 720, 272]] },
  { main: { x1: 270, x2: 1010, y: 505, bottom: 595 }, plats: [[340, 560, 380], [720, 940, 380]] },
  { main: { x1: 240, x2: 1040, y: 500, bottom: 592 }, plats: [[300, 460, 395], [560, 720, 330], [820, 980, 395]] },
  { main: { x1: 280, x2: 1000, y: 505, bottom: 595 }, plats: [[470, 810, 395], [545, 735, 268]] }
];
function addCountry(d) {
  const L = LAYOUTS[d.layout || 0];
  const s = {
    id: d.id, name: d.name, sub: d.sub, weather: d.weather || 'none', grav: 1, bg: countryBg(d), dyn: countryDyn(d), country: true,
    main: Object.assign({ solid: true }, L.main), plats: L.plats.map(p => ({ x1: p[0], x2: p[1], y: p[2] })), look: Object.assign({ lights: false }, d.look)
  };
  s.all = [s.main, ...s.plats]; s.blast = BLAST; s.cx = (s.main.x1 + s.main.x2) / 2;
  STAGES.push(s); BODY[d.id] = d.body; STAGE_SONG[d.id] = d.song;
  if (d.fact) STAGE_FACT[d.id] = [d.fact, false];
}
// small drawing helpers used by several countries
const shade = (col, f) => { // a colour made lighter (f > 0) or darker (f < 0)
  const n = parseInt(col.slice(1), 16), ch = s => Math.round(f > 0 ? s + (255 - s) * f : s * (1 + f));
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
};
const skyline = (c, R, x0, x1, base, hMin, hMax, col, lit) => {
  for (let x = x0; x < x1;) {
    const w = 36 + R() * 50, h = hMin + R() * (hMax - hMin), side = w * 0.18;
    c.fillStyle = shade(col, -0.25); c.fillRect(x + w - side, base - h, side, h); // the side in shadow
    c.fillStyle = lg(c, 0, base - h, 0, base, [[0, shade(col, 0.12)], [1, shade(col, -0.08)]]); c.fillRect(x, base - h, w - side, h);
    c.fillStyle = shade(col, -0.35); c.fillRect(x - 1, base - h - 3, w - side + 2, 3); // roof edge
    if (R() < 0.3) { c.fillStyle = shade(col, -0.2); c.fillRect(x + w * 0.3, base - h - 10, w * 0.2, 7); } // a little roof box
    c.fillStyle = lg(c, x, 0, x + w, 0, [[0, 'rgba(255,255,255,0)'], [0.4, 'rgba(255,255,255,.12)'], [0.6, 'rgba(255,255,255,0)']]); c.fillRect(x, base - h, w - side, h); // glare on the glass
    if (lit) { c.fillStyle = lit; for (let wy = base - h + 8; wy < base - 6; wy += 13) for (let wx = x + 5; wx < x + w - side - 6; wx += 10) if (R() < 0.45) c.fillRect(wx, wy, 4, 6); }
    else { c.fillStyle = 'rgba(30,40,60,.16)'; for (let wy = base - h + 8; wy < base - 6; wy += 13) c.fillRect(x + 4, wy, w - side - 8, 5); } // rows of windows
    x += w + 3;
  }
};
const palm = (c, x, base, h, s = 1) => {
  const tx = x + 6 * s, ty = base - h;
  c.lineCap = 'round';
  c.strokeStyle = '#6a4c30'; c.lineWidth = 8 * s; c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + 14 * s, base - h * 0.5, tx, ty); c.stroke();
  c.strokeStyle = '#9a7a52'; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(x - 2 * s, base); c.quadraticCurveTo(x + 11 * s, base - h * 0.5, tx - 2 * s, ty); c.stroke(); // the lit side
  for (let r = 0.08; r < 0.95; r += 0.08) { const u = r, px = (1 - u) * (1 - u) * x + 2 * u * (1 - u) * (x + 14 * s) + u * u * tx, py = base - h * u; line(c, px - 4 * s, py, px + 4 * s, py - 1, 'rgba(60,40,20,.5)', 1.2); } // trunk rings
  for (let k = 0; k < 9; k++) { // fronds: a spine with leaves, darker ones behind
    const a = -Math.PI + k * Math.PI / 8 + Math.sin(k * 7) * 0.1, L = (48 + (k % 3) * 8) * s, ex = tx + Math.cos(a) * L, ey = ty + 14 * s + Math.abs(Math.cos(a)) * 10 * s, mx = tx + Math.cos(a) * L * 0.5, my = ty - 14 * s;
    const col = k % 2 ? '#2f6e34' : '#3f8a3e';
    c.strokeStyle = col; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
    for (let j = 1; j < 9; j++) { const u = j / 9, qx = (1 - u) * (1 - u) * tx + 2 * u * (1 - u) * mx + u * u * ex, qy = (1 - u) * (1 - u) * ty + 2 * u * (1 - u) * my + u * u * ey, ll = (1 - u * 0.6) * 12 * s;
      line(c, qx, qy, qx - Math.sin(a) * 3 * s, qy + ll, col, 2 * s); }
  }
  ell(c, tx, ty + 4 * s, 5 * s, 5 * s, '#5a3e22'); ell(c, tx + 6 * s, ty + 6 * s, 4 * s, 4 * s, '#6a4a28'); // coconuts
};
const pine = (c, x, base, h, col = '#24553a') => {
  c.fillStyle = '#4a3424'; c.fillRect(x - 3, base - h * 0.14, 6, h * 0.14);
  for (let k = 0; k < 4; k++) { // layers of branches, lit on the left and dark on the right, with ragged edges
    const top = base - h + k * h * 0.18, bot = base - h * 0.4 + k * h * 0.17, hw = h * (0.14 + k * 0.07);
    c.fillStyle = col; c.beginPath(); c.moveTo(x, top);
    for (let j = 0; j <= 6; j++) { const u = j / 6; c.lineTo(x + hw * u, bot - (j % 2) * 5 - (1 - u) * 2); }
    for (let j = 6; j >= 0; j--) { const u = j / 6; c.lineTo(x - hw * u, bot - (j % 2) * 5 - (1 - u) * 2); }
    c.fill();
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.moveTo(x, top); c.lineTo(x + hw, bot); c.lineTo(x, bot); c.fill();
    c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.moveTo(x, top); c.lineTo(x - hw * 0.8, bot - 3); c.lineTo(x - hw * 0.3, bot - 3); c.fill();
  }
};

addCountry({
  id: 'singapore', name: 'Singapore', sub: 'Marina Bay at sunset, with the Merlion', seed: 6501, sky: ['#3b4a8f', '#e9809a', '#ffcf8a'], sun: [1080, 380], song: 'brawl', layout: 0, fact: '🦁 The Merlion', water: [470, 480],
  far: (c, R) => skyline(c, R, -560, 1840, 450, 60, 220, '#6a5a86', 'rgba(255,220,150,.5)'),
  land: (c, R) => {
    // Marina Bay Sands: three towers with the long boat on top
    [0, 1, 2].forEach(k => { const x = 560 + k * 95; c.fillStyle = lg(c, x, 0, x + 50, 0, [[0, '#cfd6e2'], [1, '#8f9ab0']]); c.beginPath(); c.moveTo(x, 470); c.lineTo(x + 6, 150); c.lineTo(x + 52, 150); c.lineTo(x + 48, 470); c.fill(); });
    c.fillStyle = '#5a6276'; c.beginPath(); c.moveTo(540, 150); c.lineTo(860, 132); c.lineTo(830, 152); c.lineTo(545, 160); c.fill();
    // the bay
    c.fillStyle = lg(c, 0, 470, 0, 480, [[0, '#5b6aa0'], [1, '#4a5888']]); c.fillRect(-560, 470, 2400, 10);
    // the Merlion spouting water
    const mx = 1280; c.fillStyle = '#ece6dc'; c.beginPath(); c.moveTo(mx - 20, 478); c.quadraticCurveTo(mx - 30, 420, mx - 6, 395); c.quadraticCurveTo(mx + 22, 400, mx + 16, 430); c.quadraticCurveTo(mx + 30, 455, mx + 20, 478); c.fill();
    ell(c, mx + 2, 392, 16, 14, '#ece6dc'); ell(c, mx + 8, 388, 2, 2, '#333');
    c.fillStyle = '#d8cfc2'; c.fillRect(mx - 34, 470, 70, 10);
  },
  front: (c, R) => { for (let k = 0; k < 8; k++) palm(c, -520 + k * 330 + R() * 60, 500, 110 + R() * 30); },
  anim: (c, t) => { // the Merlion's water jet
    c.strokeStyle = 'rgba(220,240,255,.75)'; c.lineWidth = 4; c.beginPath(); c.moveTo(1296, 396);
    for (let i = 1; i <= 10; i++) c.lineTo(1296 + i * 9, 396 - i * 3 + i * i * 0.6 + Math.sin(t * 0.3 + i) * 0.8); c.stroke();
  },
  ground: ['#7f8a99', '#4f5666'], look: { plat: '#3a4258', platTop: '#d9dde6', lights: true },
  body: { blocks: ['#b9bec8', '#a9aeb9', '#c6cad3'], mortar: '#6f7482', top: 'cobble' }
});
addCountry({
  id: 'china', name: 'China', sub: 'The Great Wall winding over the hills', seed: 8888, sky: ['#9cc0dc', '#e6e4d6', '#f6dcb8'], sun: [300, 140], song: 'zen', layout: 2, fact: '🧱 The Great Wall',
  far: (c, R) => { hills(c, 400, 60, '#9aaa98', 0.004); hills(c, 440, 40, '#7f9480', 0.006); },
  land: (c, R) => {
    // the wall riding along the hill tops, with watch towers
    const Y = x => 420 - Math.sin(x * 0.004) * 50 - Math.sin(x * 0.011 + 1) * 18;
    c.strokeStyle = '#b5a07c'; c.lineWidth = 16; c.lineJoin = 'round'; c.beginPath(); for (let x = -560; x <= 1840; x += 20) x === -560 ? c.moveTo(x, Y(x)) : c.lineTo(x, Y(x)); c.stroke();
    c.fillStyle = '#9c8762'; for (let x = -560; x <= 1840; x += 14) c.fillRect(x, Y(x) - 14, 7, 6);
    [-380, 20, 1180, 1560].forEach(x => { const y = Y(x); c.fillStyle = '#a8936d'; c.fillRect(x - 22, y - 50, 44, 50); c.fillStyle = '#5a4a36'; c.fillRect(x - 6, y - 36, 12, 18); poly(c, [[x - 30, y - 50], [x + 30, y - 50], [x + 18, y - 64], [x - 18, y - 64]], '#7a3328'); });
    // a pagoda on the right
    const px = 1400; for (let k = 0; k < 5; k++) { const w = 90 - k * 14, y = 470 - k * 38; c.fillStyle = '#c2453a'; c.fillRect(px - w * 0.35, y - 30, w * 0.7, 30); poly(c, [[px - w / 2 - 10, y - 26], [px + w / 2 + 10, y - 26], [px + w * 0.3, y - 42], [px - w * 0.3, y - 42]], '#2f3b38'); }
  },
  front: (c, R) => { for (let k = 0; k < 6; k++) { const x = -500 + k * 420 + R() * 80; for (let j = 0; j < 4; j++) line(c, x + j * 9, 500, x + j * 9 + 4, 380 + j * 8, '#5b8a3a', 4); } },
  anim: (c, t) => [[200, 150], [900, 110]].forEach(([x, y], k) => { // red lanterns swaying
    const sw = Math.sin(t * 0.03 + k) * 4; line(c, x, y - 40, x + sw, y, '#3a2a22', 1.5);
    c.fillStyle = rg(c, x + sw, y + 14, 2, 18, [[0, '#ffd27a'], [1, '#d62828']]); c.beginPath(); c.ellipse(x + sw, y + 14, 13, 16, 0, 0, Math.PI * 2); c.fill();
  }),
  ground: ['#8fa070', '#5f7048'], look: { plat: '#7a3328', platTop: '#d9c39a', roof: true },
  body: { blocks: ['#b5a07c', '#a89370', '#c1ad88'], mortar: '#7d6b4f', top: 'cobble' }
});
addCountry({
  id: 'usa', name: 'USA', sub: 'New York harbour and the Statue of Liberty', seed: 1776, sky: ['#5f93d0', '#bcd6ee', '#f2e6d2'], sun: [1120, 120], song: 'brawl', layout: 1, fact: '🗽 Statue of Liberty', water: [460, 480],
  far: (c, R) => { skyline(c, R, -560, 1840, 460, 80, 300, '#8796ad'); c.fillStyle = '#8796ad'; c.fillRect(80, 60, 50, 400); poly(c, [[80, 60], [105, 0], [130, 60]], '#8796ad'); line(c, 105, 0, 105, -40, '#8796ad', 3); },
  land: (c, R) => {
    c.fillStyle = lg(c, 0, 460, 0, 480, [[0, '#4f7fa8'], [1, '#3f6f98']]); c.fillRect(-560, 460, 2400, 20);
    // Lady Liberty on her pedestal
    const x = 1300; c.fillStyle = '#9aa38f'; c.fillRect(x - 40, 380, 80, 90); c.fillRect(x - 52, 455, 104, 18);
    c.fillStyle = '#6fb39a'; c.beginPath(); c.moveTo(x - 24, 382); c.lineTo(x - 14, 280); c.lineTo(x + 14, 280); c.lineTo(x + 24, 382); c.fill();
    ell(c, x, 268, 12, 13, '#6fb39a'); for (let k = -3; k <= 3; k++) line(c, x, 262, x + k * 7, 246, '#6fb39a', 3);
    line(c, x + 12, 290, x + 26, 220, '#6fb39a', 7); poly(c, [[x + 20, 222], [x + 32, 222], [x + 26, 204]], '#ffcf4a');
    c.fillStyle = '#5a9c84'; c.fillRect(x - 26, 300, 12, 30);
  },
  anim: (c, t) => { // a yellow taxi cab and the torch glowing
    const x = ((t * 1.4) % 2600) - 600; c.fillStyle = '#f7c600'; c.beginPath(); c.roundRect(x, 486, 70, 16, 5); c.fill(); c.fillRect(x + 16, 476, 36, 12); ell(c, x + 14, 503, 6, 6, '#222'); ell(c, x + 56, 503, 6, 6, '#222');
    c.globalAlpha = 0.4 + 0.2 * Math.sin(t * 0.2); ell(c, 666, 208, 14, 16, '#ffd27a'); c.globalAlpha = 1;
  },
  ground: ['#8a8d91', '#5f6266'], look: { plat: '#3c3b6e', platTop: '#e8e8ee', lights: true },
  body: { blocks: ['#b0a59a', '#a0958a', '#bfb4a8'], mortar: '#6f665d', top: 'cobble' }
});
addCountry({
  id: 'southafrica', name: 'South Africa', sub: 'Table Mountain above Cape Town', seed: 2710, sky: ['#5aa0dc', '#bfe0f2', '#f6e6c4'], sun: [260, 120], song: 'beach', layout: 0, fact: '⛰ Table Mountain',
  far: (c, R) => { c.fillStyle = '#7d8f86'; c.beginPath(); c.moveTo(-200, 470); c.lineTo(80, 240); c.lineTo(980, 230); c.lineTo(1200, 300); c.quadraticCurveTo(1330, 250, 1420, 330); c.lineTo(1700, 470); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(90, 226, 880, 12); },
  land: (c, R) => {
    skyline(c, R, -560, 1840, 470, 20, 70, '#d9cfc0', 'rgba(70,90,120,.45)');
    // acacia trees
    [-420, 1480, 1700].forEach(x => { line(c, x, 480, x + 6, 410, '#5a3e2c', 6); c.fillStyle = '#4f7a3a'; c.beginPath(); c.ellipse(x + 6, 402, 70, 16, 0, 0, Math.PI * 2); c.fill(); });
  },
  anim: (c, t) => { // a cable car going up the mountain, and a herd walking past
    const u = (Math.sin(t * 0.004) + 1) / 2, cx2 = 600 + u * 300, cy2 = 420 - u * 180; line(c, 600, 420, 900, 240, 'rgba(40,40,40,.5)', 1.2); c.fillStyle = '#e63946'; c.fillRect(cx2 - 9, cy2 + 2, 18, 12);
    for (let k = 0; k < 3; k++) { const x = ((t * 0.4 + k * 60) % 2600) - 600, y = 490; ell(c, x, y, 18, 9, '#6b5a48'); ell(c, x + 16, y - 6, 6, 5, '#6b5a48'); line(c, x - 10, y, x - 10, y + 12, '#4a3e32', 3); line(c, x + 10, y, x + 10, y + 12, '#4a3e32', 3); }
  },
  ground: ['#c9a86a', '#9a7a48'], look: { plat: '#007749', platTop: '#ffb81c' },
  body: { blocks: ['#c98a5a', '#b97a4a', '#d79a6a'], mortar: '#7a4a2a', top: 'sand' }
});

const windmill = (c, x, base, s) => {
  c.fillStyle = '#6b4a35'; c.beginPath(); c.moveTo(x - 24 * s, base); c.lineTo(x - 14 * s, base - 110 * s); c.lineTo(x + 14 * s, base - 110 * s); c.lineTo(x + 24 * s, base); c.fill();
  poly(c, [[x - 18 * s, base - 108 * s], [x + 18 * s, base - 108 * s], [x, base - 132 * s]], '#3a2a22');
  c.fillStyle = '#f4efe6'; c.fillRect(x - 6 * s, base - 30 * s, 12 * s, 30 * s);
};
addCountry({
  id: 'netherlands', name: 'Netherlands', sub: 'Windmills, canals and fields of tulips', seed: 1581, sky: ['#7fa9d6', '#d4e4f0', '#f4ecdc'], sun: [1150, 110], song: 'carnaval', layout: 0, fact: '🌷 Tulip fields', water: [470, 480],
  far: (c, R) => { c.fillStyle = '#9fb48a'; c.fillRect(-560, 430, 2400, 50); },
  land: (c, R) => {
    [-380, 60, 1250, 1600].forEach((x, k) => windmill(c, x, 470, k % 2 ? 0.8 : 1.05));
    // a row of canal houses with stepped gables
    for (let k = 0; k < 6; k++) { const x = 380 + k * 90, h = 120 + (k % 3) * 20, col = ['#8a3b2e', '#4a5a6a', '#b36a3a'][k % 3]; c.fillStyle = col; c.fillRect(x, 470 - h, 80, h); for (let st = 0; st < 3; st++) c.fillRect(x + st * 12, 470 - h - (st + 1) * 12, 80 - st * 24, 12); c.fillStyle = '#f4efe6'; for (let wy = 470 - h + 16; wy < 450; wy += 30) { c.fillRect(x + 12, wy, 18, 20); c.fillRect(x + 50, wy, 18, 20); } }
    c.fillStyle = lg(c, 0, 468, 0, 480, [[0, '#6f9ab8'], [1, '#517e9e']]); c.fillRect(-560, 470, 2400, 10);
  },
  front: (c, R) => { // stripes of tulips
    const cols = ['#e63946', '#f4b41a', '#ff8fab', '#ffffff', '#9b5de5'];
    for (let r = 0; r < 6; r++) for (let x = -560; x < 1840; x += 9) { const y = 520 + r * 40 + R() * 6; c.fillStyle = '#3f7a3a'; c.fillRect(x, y, 2, 10); ell(c, x + 1, y, 4, 5, cols[(r + Math.floor((x + 560) / 400)) % 5]); }
  },
  anim: (c, t) => [[-380, 1.05], [60, 0.8], [1250, 1.05], [1600, 0.8]].forEach(([x, s], k) => { // the sails turn
    const hx = x, hy = 470 - 112 * s; c.save(); c.translate(hx, hy); c.rotate(t * 0.012 + k);
    for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.fillStyle = '#f4efe6'; c.fillRect(-5 * s, 8 * s, 10 * s, 80 * s); c.strokeStyle = '#6b4a35'; c.lineWidth = 1; for (let g = 1; g < 6; g++) { c.beginPath(); c.moveTo(-5 * s, 8 * s + g * 13 * s); c.lineTo(5 * s, 8 * s + g * 13 * s); c.stroke(); } }
    c.restore(); ell(c, hx, hy, 5 * s, 5 * s, '#3a2a22');
  }),
  ground: ['#6f9a4a', '#4f7a34'], look: { plat: '#21468b', platTop: '#f4efe6' },
  body: { blocks: ['#a8543e', '#98482f', '#b86a52'], mortar: '#e2d6c2', top: 'cobble' }
});
addCountry({
  id: 'malaysia', name: 'Malaysia', sub: 'Kuala Lumpur and the Petronas Twin Towers', seed: 1957, sky: ['#1d2a5a', '#6a5a9a', '#f29a6a'], sun: [300, 360], song: 'beach', layout: 2, fact: '🏙 Petronas Towers',
  far: (c, R) => skyline(c, R, -560, 1840, 460, 50, 200, '#3e3a6a', 'rgba(255,214,140,.55)'),
  land: (c, R) => {
    [560, 720].forEach(x => { // the twin towers, narrowing in steps, with a sky bridge
      for (let k = 0; k < 7; k++) { const w = 70 - k * 7, y0 = 470 - k * 50; c.fillStyle = lg(c, x - w / 2, 0, x + w / 2, 0, [[0, '#d9dee8'], [0.5, '#a9b2c4'], [1, '#7f889c']]); c.fillRect(x - w / 2, y0 - 50, w, 50); }
      line(c, x, 120, x, 40, '#c9ced8', 4); c.fillStyle = 'rgba(255,230,160,.5)'; for (let y = 140; y < 460; y += 14) c.fillRect(x - 16, y, 32, 3);
    });
    c.fillStyle = '#9aa3b5'; c.fillRect(590, 300, 100, 10); line(c, 600, 310, 640, 350, '#9aa3b5', 3); line(c, 680, 310, 640, 350, '#9aa3b5', 3);
  },
  front: (c, R) => { for (let k = 0; k < 7; k++) palm(c, -520 + k * 360 + R() * 80, 500, 100 + R() * 40); },
  anim: (c, t) => { for (let k = 0; k < 5; k++) { const x = ((t * 0.6 + k * 500) % 2600) - 600, y = 80 + k * 30 + Math.sin(t * 0.05 + k) * 8; c.globalAlpha = 0.6; ell(c, x, y, 3, 3, ['#ffd23f', '#72efdd', '#ff8fab'][k % 3]); c.globalAlpha = 1; } }, // fireflies
  ground: ['#4f6a4a', '#2f4a32'], look: { plat: '#010066', platTop: '#fc0', lights: true },
  body: { blocks: ['#c9b49a', '#b9a48a', '#d6c2a8'], mortar: '#7d6b55', top: 'cobble' }
});
addCountry({
  id: 'indonesia', name: 'Indonesia', sub: 'Candi Borobudur and Candi Kalasan below a smoking volcano', seed: 1945, sky: ['#8fbfe0', '#e2ecd8', '#f6e0b8'], sun: [1100, 140], song: 'zen', layout: 3, fact: '🛕 Borobudur & Kalasan',
  far: (c, R) => {
    c.fillStyle = '#6a7a72'; c.beginPath(); c.moveTo(200, 470); c.lineTo(580, 150); c.lineTo(700, 150); c.lineTo(1080, 470); c.fill();
    c.fillStyle = 'rgba(80,70,60,.6)'; poly(c, [[580, 150], [700, 150], [670, 190], [610, 190]], 'rgba(80,70,60,.6)');
  },
  land: (c, R) => { // green rice terraces in curved steps
    for (let k = 0; k < 7; k++) { const y = 360 + k * 18; c.fillStyle = k % 2 ? '#7cb342' : '#9ccc65'; c.beginPath(); c.moveTo(-560, 480); for (let x = -560; x <= 1840; x += 40) c.lineTo(x, y + Math.sin(x * 0.005 + k) * 14); c.lineTo(1840, 480); c.fill(); }
    // a little Borobudur-style stupa
    const x = -300; for (let k = 0; k < 4; k++) { const w = 200 - k * 40; c.fillStyle = '#8a8070'; c.fillRect(x - w / 2, 440 - k * 22, w, 22); } ell(c, x, 340, 18, 22, '#8a8070'); line(c, x, 318, x, 296, '#8a8070', 4);
  },
  front: (c, R) => { [-540, -430, -320, 1330, 1640, 1760].forEach(x => palm(c, x, 500, 90 + R() * 40, 0.9)); },
  anim: (c, t) => { for (let k = 0; k < 6; k++) { const ph = ((t * 0.25 + k * 40) % 240) / 240; c.globalAlpha = 0.45 * (1 - ph); ell(c, 640 + Math.sin(t * 0.01 + k) * 20 + ph * 80, 140 - ph * 200, 30 + ph * 50, 20 + ph * 30, '#d8d4cc'); } c.globalAlpha = 1; }, // volcano smoke
  ground: ['#7cb342', '#4f7a2a'], look: { plat: '#8a6a3a', platTop: '#ce1126' },
  body: { blocks: ['#8a8070', '#7a7062', '#9a9080'], mortar: '#5a5246', top: 'cobble' }
});
addCountry({
  id: 'canada', name: 'Canada', sub: 'Snowy Rocky Mountains and a frozen lake', seed: 1867, sky: ['#6fa4d8', '#cfe4f2', '#f2f4f2'], sun: [340, 120], song: 'cold', layout: 1, weather: 'snow', fact: '🍁 Rocky Mountains', water: [450, 480],
  far: (c, R) => {
    c.fillStyle = '#8fa6bf'; c.beginPath(); c.moveTo(-560, 470); for (let x = -560; x <= 1840; x += 90) c.lineTo(x, 200 + R() * 140); c.lineTo(1840, 470); c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)'; for (let x = -560; x <= 1840; x += 90) { const y = 200 + R() * 60; poly(c, [[x, y], [x + 30, y + 40], [x - 30, y + 40]], 'rgba(255,255,255,.8)'); }
  },
  land: (c, R) => {
    c.fillStyle = lg(c, 0, 440, 0, 480, [[0, '#cfe6f2'], [1, '#9fc8de']]); c.fillRect(-560, 450, 2400, 30); // frozen lake
    for (let k = 0; k < 26; k++) pine(c, -540 + k * 95 + R() * 40, 470, 80 + R() * 60, k % 2 ? '#24553a' : '#1f4a32');
    // a log cabin
    const x = 1350; c.fillStyle = '#8a5a3a'; c.fillRect(x, 410, 110, 60); poly(c, [[x - 12, 412], [x + 55, 370], [x + 122, 412]], '#f4fbff'); c.fillStyle = '#ffd98a'; c.fillRect(x + 20, 428, 22, 18); c.fillStyle = '#5a3e2c'; c.fillRect(x + 70, 430, 20, 40);
  },
  anim: (c, t) => { const ph = ((t * 0.4) % 200) / 200; c.globalAlpha = 0.5 * (1 - ph); ell(c, 1440 + ph * 30, 360 - ph * 120, 10 + ph * 20, 8 + ph * 14, '#e8e8ee'); c.globalAlpha = 1; }, // chimney smoke
  ground: ['#f4fbff', '#c9dcea'], look: { plat: '#d52b1e', platTop: '#ffffff' },
  body: { blocks: ['#9a7a5a', '#8a6a4a', '#aa8a6a'], mortar: '#5a3e2c', top: 'snow' }
});

const cactus = (c, x, base, h) => {
  c.fillStyle = '#3f7a3a'; c.beginPath(); c.roundRect(x - 8, base - h, 16, h, 8); c.fill();
  c.beginPath(); c.roundRect(x - 26, base - h * 0.6, 10, h * 0.32, 5); c.fill(); c.fillRect(x - 26, base - h * 0.32, 20, 8);
  c.beginPath(); c.roundRect(x + 16, base - h * 0.75, 10, h * 0.3, 5); c.fill(); c.fillRect(x + 6, base - h * 0.5, 20, 8);
};
addCountry({
  id: 'mexico', name: 'Mexico', sub: 'The pyramid of Chichén Itzá in the jungle', seed: 1810, sky: ['#4f9ad8', '#bfe0ee', '#fbe2b0'], sun: [1150, 130], song: 'beach', layout: 2, fact: '🌵 Chichén Itzá',
  far: (c, R) => { hills(c, 430, 30, '#4f7a3a', 0.006); },
  land: (c, R) => {
    const x = 640; for (let k = 0; k < 9; k++) { const w = 520 - k * 50, y = 470 - k * 28; c.fillStyle = k % 2 ? '#c9b48a' : '#b9a47a'; c.fillRect(x - w / 2, y - 28, w, 28); }
    c.fillStyle = '#c9b48a'; c.fillRect(x - 60, 190, 120, 50); c.fillStyle = '#5a4a36'; c.fillRect(x - 16, 206, 32, 34);
    c.fillStyle = '#a8936a'; c.beginPath(); c.moveTo(x - 30, 470); c.lineTo(x - 22, 240); c.lineTo(x + 22, 240); c.lineTo(x + 30, 470); c.fill(); // the staircase
  },
  front: (c, R) => { [-460, -200, 1300, 1520, 1720].forEach(x => cactus(c, x, 500, 80 + R() * 50)); },
  anim: (c, t) => { // papel picado banners fluttering
    [[-400, 300], [1100, 1700]].forEach(([x1, x2]) => { line(c, x1, 40, x2, 40, '#3a2a22', 1.5); const n = Math.floor((x2 - x1) / 50);
      for (let i = 0; i < n; i++) { const x = x1 + 20 + i * 50, sw = Math.sin(t * 0.08 + i) * 3; c.fillStyle = ['#e63946', '#2a9d58', '#f4b41a', '#9b5de5', '#4cc9f0'][i % 5]; c.beginPath(); c.moveTo(x - 16, 40); c.lineTo(x + 16, 40); c.lineTo(x + 14 + sw, 76); c.lineTo(x - 14 + sw, 76); c.fill(); } });
  },
  ground: ['#d9b46a', '#a8843a'], look: { plat: '#006847', platTop: '#ce1126' },
  body: { blocks: ['#c9b48a', '#b9a47a', '#d6c29a'], mortar: '#7d6b4a', top: 'sand' }
});
addCountry({
  id: 'argentina', name: 'Argentina', sub: 'Buenos Aires, with the Andes far away', seed: 1816, sky: ['#5d9be0', '#c6e0f4', '#f4ead6'], sun: [300, 110], song: 'brawl', layout: 0, fact: '🗼 The Obelisco',
  far: (c, R) => { c.fillStyle = '#9fb0c8'; c.beginPath(); c.moveTo(-560, 470); for (let x = -560; x <= 1840; x += 70) c.lineTo(x, 260 + R() * 120); c.lineTo(1840, 470); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(-560, 300, 2400, 4); },
  land: (c, R) => {
    skyline(c, R, -560, 1840, 470, 40, 160, '#c9bfb2', 'rgba(80,100,130,.4)');
    const x = 1300; c.fillStyle = lg(c, x - 20, 0, x + 20, 0, [[0, '#f4efe6'], [1, '#c9c2b6']]); c.beginPath(); c.moveTo(x - 20, 470); c.lineTo(x - 12, 120); c.lineTo(x, 96); c.lineTo(x + 12, 120); c.lineTo(x + 20, 470); c.fill();
    // La Boca: brightly painted houses
    for (let k = 0; k < 6; k++) { const hx = -420 + k * 70; c.fillStyle = ['#e63946', '#f4b41a', '#2a6fdb', '#2a9d58', '#ff8fab', '#74acdf'][k]; c.fillRect(hx, 400, 66, 70); poly(c, [[hx - 2, 400], [hx + 33, 380], [hx + 68, 400]], '#5a5f68'); c.fillStyle = '#fff'; c.fillRect(hx + 14, 420, 14, 18); c.fillRect(hx + 40, 420, 14, 18); }
  },
  anim: (c, t) => { // tango dancers
    const x = 1500, sw = Math.sin(t * 0.06) * 6;
    ell(c, x + sw, 470, 7, 22, '#111'); ell(c, x + sw, 442, 6, 6, '#e8b796'); c.fillStyle = '#c1121f'; c.beginPath(); c.moveTo(x + 22 - sw, 450); c.lineTo(x + 36 - sw, 492); c.lineTo(x + 10 - sw, 492); c.fill(); ell(c, x + 22 - sw, 440, 6, 6, '#e8b796');
  },
  ground: ['#a9a49a', '#77726a'], look: { plat: '#74acdf', platTop: '#ffffff' },
  body: { blocks: ['#c9c2b6', '#b9b2a6', '#d6d0c4'], mortar: '#7d7870', top: 'cobble' }
});
addCountry({
  id: 'morocco', name: 'Morocco', sub: 'The Hassan II Mosque and the Koutoubia minaret above a desert town', seed: 1956, sky: ['#3f7fc8', '#bcd8ee', '#f6d8a8'], sun: [1120, 160], song: 'boss', layout: 3, weather: 'dust', fact: '🕌 Hassan II Mosque',
  far: (c, R) => { for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? '#e0b070' : '#d4a060'; c.beginPath(); c.ellipse(-400 + k * 440, 470, 320, 80, 0, Math.PI, 0); c.fill(); } },
  land: (c, R) => {
    // flat-roofed clay houses and the minaret
    for (let k = 0; k < 12; k++) { const x = -540 + k * 200 + R() * 40, h = 60 + R() * 60; c.fillStyle = ['#c98a5a', '#d49a68', '#b97a4a'][k % 3]; c.fillRect(x, 470 - h, 120, h); c.fillStyle = '#5a3a2a'; c.beginPath(); c.roundRect(x + 20, 470 - h + 18, 14, 22, [7, 7, 0, 0]); c.fill(); c.beginPath(); c.roundRect(x + 70, 470 - h + 18, 14, 22, [7, 7, 0, 0]); c.fill(); }
    const x = 1320; c.fillStyle = '#d9b48a'; c.fillRect(x - 30, 160, 60, 310); c.fillRect(x - 18, 120, 36, 40);
    c.strokeStyle = '#2a8a5a'; c.lineWidth = 3; for (let y = 190; y < 440; y += 50) c.strokeRect(x - 20, y, 40, 30); ell(c, x, 112, 10, 10, '#d4af37'); line(c, x, 102, x, 86, '#d4af37', 3);
  },
  anim: (c, t) => { // a camel caravan crossing the dunes
    for (let k = 0; k < 3; k++) { const x = ((t * 0.35 + k * 70) % 2800) - 700, y = 440 + Math.sin(x * 0.004) * 6;
      c.fillStyle = '#8a5a2a'; c.beginPath(); c.ellipse(x, y, 22, 10, 0, 0, Math.PI * 2); c.fill(); ell(c, x - 4, y - 10, 10, 8, '#8a5a2a'); line(c, x + 18, y - 4, x + 28, y - 22, '#8a5a2a', 5); ell(c, x + 30, y - 24, 6, 4, '#8a5a2a');
      [-14, -6, 8, 16].forEach(dx => line(c, x + dx, y + 6, x + dx, y + 24, '#6a4a22', 3)); }
  },
  ground: ['#e6c07a', '#b9904a'], look: { plat: '#c1272d', platTop: '#006233' },
  body: { blocks: ['#d4a068', '#c49058', '#e0b078'], mortar: '#8a5a2a', top: 'sand' }
});
addCountry({
  id: 'egypt', name: 'Egypt', sub: 'The pyramids of Giza and the Sphinx', seed: 2560, sky: ['#5f9ad8', '#d8e4ea', '#f8dca8'], sun: [300, 140], song: 'boss', layout: 1, weather: 'dust', fact: '🔺 Pyramids of Giza',
  far: (c, R) => { c.fillStyle = '#e8c88a'; c.fillRect(-560, 440, 2400, 40); },
  land: (c, R) => {
    [[700, 320, 300], [1150, 230, 220], [260, 180, 150]].forEach(([x, w, h]) => {
      poly(c, [[x - w, 470], [x, 470 - h], [x + w, 470]], '#d9b070'); poly(c, [[x, 470 - h], [x + w, 470], [x + w * 0.2, 470]], '#b98e50');
      c.strokeStyle = 'rgba(120,80,40,.18)'; c.lineWidth = 1; for (let y = 470 - h + 12; y < 470; y += 12) { const k = (y - (470 - h)) / h; c.beginPath(); c.moveTo(x - w * k, y); c.lineTo(x + w * k, y); c.stroke(); }
    });
    // the Sphinx
    const x = -300; c.fillStyle = '#c9a060'; c.fillRect(x, 430, 180, 40); c.fillRect(x + 140, 390, 50, 50); poly(c, [[x + 132, 392], [x + 198, 392], [x + 190, 440], [x + 140, 440]], '#b98e50'); ell(c, x + 175, 410, 3, 3, '#5a3e22'); c.fillRect(x + 180, 450, 40, 20);
  },
  front: (c, R) => { for (let k = 0; k < 5; k++) palm(c, 1400 + k * 90, 500, 90 + R() * 30, 0.85); },
  anim: (c, t) => { const x = ((t * 0.5) % 2800) - 700, y = 90 + Math.sin(t * 0.02) * 10; c.strokeStyle = '#5a4a3a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 10, y - Math.sin(t * 0.2) * 4); c.quadraticCurveTo(x - 4, y - 4, x, y); c.quadraticCurveTo(x + 4, y - 4, x + 10, y - Math.sin(t * 0.2) * 4); c.stroke(); }, // a hawk
  ground: ['#ecc888', '#c09a58'], look: { plat: '#c09300', platTop: '#ffffff' },
  body: { blocks: ['#d9b070', '#c9a060', '#e6c080'], mortar: '#8a6a3a', top: 'sand' }
});

addCountry({
  id: 'italy', name: 'Italy', sub: 'Rome\'s Colosseum, and the Leaning Tower of Pisa', seed: 1861, sky: ['#6fa8dc', '#d6e6ee', '#f8e2c0'], sun: [1080, 120], song: 'carnaval', layout: 0, fact: '🏛 The Colosseum',
  far: (c, R) => { hills(c, 420, 30, '#9aa880', 0.004); for (let k = 0; k < 14; k++) { const x = -520 + k * 180 + R() * 60; c.fillStyle = '#3f5a3a'; c.beginPath(); c.ellipse(x, 400, 8, 40, 0, 0, Math.PI * 2); c.fill(); } }, // cypress trees
  land: (c, R) => {
    // the Colosseum: three rows of arches, the top partly broken off
    const x0 = 300, w = 680; c.fillStyle = '#d6b98a'; c.beginPath(); c.moveTo(x0, 470); c.lineTo(x0, 300); c.lineTo(x0 + w * 0.55, 300); c.lineTo(x0 + w * 0.7, 340); c.lineTo(x0 + w, 360); c.lineTo(x0 + w, 470); c.fill();
    for (let r = 0; r < 3; r++) for (let x = x0 + 14; x < x0 + w - 30; x += 44) { const y = 320 + r * 50; if (y < 340 + (x > x0 + w * 0.6 ? 30 : 0)) continue; c.fillStyle = '#7a5a3a'; c.beginPath(); c.moveTo(x, y + 40); c.lineTo(x, y + 14); c.arc(x + 14, y + 14, 14, Math.PI, 0); c.lineTo(x + 28, y + 40); c.fill(); }
    // the Leaning Tower
    c.save(); c.translate(1400, 470); c.rotate(0.09); for (let k = 0; k < 7; k++) { c.fillStyle = k % 2 ? '#f2ead8' : '#e6dcc4'; c.fillRect(-34, -k * 38 - 38, 68, 38); c.fillStyle = 'rgba(90,70,50,.3)'; for (let a = -26; a < 30; a += 13) c.fillRect(a, -k * 38 - 30, 5, 22); } c.fillStyle = '#e6dcc4'; c.fillRect(-24, -296, 48, 30); c.restore();
  },
  anim: (c, t) => { // a red scooter buzzing past
    const x = ((t * 1.8) % 2800) - 700; ell(c, x, 500, 8, 8, '#222'); ell(c, x + 40, 500, 8, 8, '#222'); c.fillStyle = '#c1121f'; c.beginPath(); c.roundRect(x - 6, 480, 50, 14, 6); c.fill(); line(c, x + 40, 480, x + 36, 462, '#555', 3); ell(c, x + 14, 466, 7, 7, '#e8b796');
  },
  ground: ['#c9b48a', '#9a8460'], look: { plat: '#009246', platTop: '#ffffff' },
  body: { blocks: ['#e0c89a', '#d0b88a', '#ecd6aa'], mortar: '#9a8460', top: 'cobble' }
});
addCountry({
  id: 'france', name: 'France', sub: 'Paris, under the Eiffel Tower', seed: 1789, sky: ['#4a5a9a', '#d89ab0', '#ffd4a0'], sun: [300, 330], song: 'brawl', layout: 2, fact: '🗼 The Eiffel Tower',
  far: (c, R) => { for (let x = -560; x < 1840; x += 64) { const h = 70 + R() * 40; c.fillStyle = '#b9a8a8'; c.fillRect(x, 470 - h, 60, h); c.fillStyle = '#6f7a86'; c.beginPath(); c.moveTo(x - 2, 470 - h); c.lineTo(x + 6, 470 - h - 20); c.lineTo(x + 54, 470 - h - 20); c.lineTo(x + 62, 470 - h); c.fill(); } },
  land: (c, R) => {
    const x = 640, top = -60; c.strokeStyle = '#5a4a3e'; c.fillStyle = '#5a4a3e';
    c.beginPath(); c.moveTo(x - 170, 470); c.quadraticCurveTo(x - 60, 300, x - 18, top + 60); c.lineTo(x + 18, top + 60); c.quadraticCurveTo(x + 60, 300, x + 170, 470); c.lineTo(x + 100, 470); c.quadraticCurveTo(x, 360, x - 100, 470); c.fill();
    c.fillRect(x - 110, 330, 220, 14); c.fillRect(x - 60, 190, 120, 10); c.fillRect(x - 6, top + 10, 12, 50); line(c, x, top + 10, x, top - 20, '#5a4a3e', 3);
    c.lineWidth = 1; c.strokeStyle = 'rgba(255,220,160,.35)'; for (let y = top + 70; y < 460; y += 12) { const k = (y - top) / (470 - top), hw = 18 + k * k * 150; c.beginPath(); c.moveTo(x - hw, y); c.lineTo(x + hw, y); c.stroke(); }
  },
  anim: (c, t) => { // the tower lights sparkle on the hour (every few seconds)
    if ((t % 600) < 180) for (let k = 0; k < 30; k++) { const R = rng(k + 7), y = -40 + R() * 500, k2 = (y + 60) / 530, x = 640 + (R() - 0.5) * 2 * (18 + k2 * k2 * 150); if ((t + k * 7) % 20 < 10) ell(c, x, y, 2, 2, '#fff8d6'); }
  },
  ground: ['#a9a094', '#6f685e'], look: { plat: '#0055a4', platTop: '#ef4135', lights: true },
  body: { blocks: ['#e6dcc6', '#d6ccb6', '#f0e8d6'], mortar: '#9a907e', top: 'cobble' }
});
addCountry({
  id: 'sweden', name: 'Sweden', sub: 'Red cottages by a lake under the northern lights', seed: 1523, sky: ['#071430', '#1d3a5a', '#2f5a6a'], sun: [1150, 90], night: true, song: 'xmas', layout: 1, weather: 'snow', fact: '🌌 Northern lights', water: [470, 480],
  far: (c, R) => { c.fillStyle = '#1a2e3a'; c.beginPath(); c.moveTo(-560, 470); for (let x = -560; x <= 1840; x += 60) c.lineTo(x, 380 + R() * 50); c.lineTo(1840, 470); c.fill(); },
  land: (c, R) => {
    for (let k = 0; k < 22; k++) pine(c, -540 + k * 110 + R() * 40, 460, 70 + R() * 50, '#13281e');
    [-300, 1200, 1420].forEach(x => { c.fillStyle = '#a3271f'; c.fillRect(x, 420, 120, 50); poly(c, [[x - 10, 422], [x + 60, 384], [x + 130, 422]], '#f4fbff'); c.fillStyle = '#fff'; c.fillRect(x, 420, 120, 3); c.fillStyle = '#ffd98a'; c.fillRect(x + 16, 434, 20, 16); c.fillRect(x + 84, 434, 20, 16); });
    c.fillStyle = lg(c, 0, 466, 0, 480, [[0, '#2f5a6a'], [1, '#1d3a4a']]); c.fillRect(-560, 470, 2400, 10);
  },
  anim: (c, t) => { // the aurora ripples across the sky
    c.save(); c.globalCompositeOperation = 'screen';
    [['rgba(80,255,170,.22)', 0], ['rgba(120,170,255,.16)', 1.6], ['rgba(200,120,255,.1)', 3]].forEach(([col, ph], k) => {
      c.beginPath(); c.moveTo(-560, 20 + k * 30); for (let x = -560; x <= 1840; x += 40) c.lineTo(x, 20 + k * 30 + Math.sin(x * 0.004 + t * 0.01 + ph) * 50);
      for (let x = 1840; x >= -560; x -= 40) c.lineTo(x, 140 + k * 30 + Math.sin(x * 0.004 + t * 0.01 + ph + 0.7) * 60); c.closePath(); c.fillStyle = col; c.fill();
    }); c.restore();
  },
  ground: ['#e6f0f6', '#b9ccd8'], look: { plat: '#006aa7', platTop: '#fecc00' },
  body: { blocks: ['#8a6a52', '#7a5a44', '#9a7a62'], mortar: '#4a3628', top: 'snow' }
});
addCountry({
  id: 'australia', name: 'Australia', sub: 'Sydney Harbour: the Opera House and the bridge', seed: 1901, sky: ['#3f8fd8', '#bfe2f4', '#f8ecd0'], sun: [1150, 110], song: 'beach', layout: 0, fact: '🦘 Sydney Harbour', water: [450, 480],
  far: (c, R) => skyline(c, R, 900, 1840, 450, 60, 200, '#8fa2b8'),
  land: (c, R) => {
    c.fillStyle = lg(c, 0, 440, 0, 480, [[0, '#3f8fc0'], [1, '#2f6f9a']]); c.fillRect(-560, 450, 2400, 30);
    // the Harbour Bridge arch
    c.strokeStyle = '#6f7a86'; c.lineWidth = 10; c.beginPath(); c.moveTo(900, 440); c.quadraticCurveTo(1300, 180, 1700, 440); c.stroke();
    c.fillStyle = '#6f7a86'; c.fillRect(880, 400, 840, 10); c.lineWidth = 2; for (let x = 940; x < 1680; x += 40) { const u = (x - 900) / 800, y = 440 - 4 * u * (1 - u) * 130; c.beginPath(); c.moveTo(x, y); c.lineTo(x, 400); c.stroke(); }
    [890, 1690].forEach(x => { c.fillStyle = '#c9b49a'; c.fillRect(x - 20, 360, 40, 90); });
    // the Opera House sails
    const x0 = 120; c.fillStyle = '#c9a880'; c.fillRect(x0 - 40, 440, 400, 20);
    [[0, 120, 70], [80, 150, 90], [170, 130, 80], [250, 100, 60]].forEach(([dx, h, w]) => { c.fillStyle = '#f6f2ea'; c.beginPath(); c.moveTo(x0 + dx, 442); c.quadraticCurveTo(x0 + dx + w * 0.2, 442 - h, x0 + dx + w, 442 - h * 0.9); c.quadraticCurveTo(x0 + dx + w * 0.7, 442 - h * 0.4, x0 + dx + w * 0.9, 442); c.fill(); c.strokeStyle = 'rgba(120,120,130,.4)'; c.lineWidth = 1.5; c.stroke(); });
  },
  anim: (c, t) => { // a kangaroo hopping along the shore
    const x = ((t * 1.2) % 2800) - 700, hop = Math.abs(Math.sin(t * 0.12)) * 26, y = 500 - hop;
    c.fillStyle = '#b5743a'; c.beginPath(); c.ellipse(x, y - 22, 14, 20, -0.4, 0, Math.PI * 2); c.fill(); ell(c, x + 12, y - 44, 7, 6, '#b5743a'); poly(c, [[x + 10, y - 50], [x + 12, y - 62], [x + 15, y - 49]], '#b5743a');
    line(c, x - 10, y - 10, x - 34, y + 4, '#b5743a', 6); line(c, x, y - 4, x + 12, y + 2, '#8a5a2a', 5);
  },
  ground: ['#e6d0a0', '#b9a070'], look: { plat: '#012169', platTop: '#ffffff' },
  body: { blocks: ['#c9a880', '#b99870', '#d6b890'], mortar: '#7d6448', top: 'sand' }
});
addCountry({
  id: 'britain', name: 'Great Britain', sub: 'London by the Thames: Big Ben, the London Eye and Tower Bridge', seed: 1066, sky: ['#7f97b2', '#c4cfda', '#e8e2d6'], sun: [260, 130], song: 'brawl', layout: 1, fact: '🕰️ Big Ben', water: [455, 480], pole: [1010, 480],
  far: (c, R) => {
    skyline(c, R, -560, 1840, 455, 40, 140, '#97a3b2');
    c.fillStyle = '#97a3b2'; c.fillRect(1030, 360, 60, 95); c.beginPath(); c.ellipse(1060, 362, 34, 38, 0, Math.PI, 0); c.fill(); line(c, 1060, 324, 1060, 300, '#97a3b2', 3); // St Paul's dome
    poly(c, [[1700, 455], [1740, 120], [1790, 455]], '#a9b6c6'); // the Shard
  },
  land: (c, R) => {
    water(c, 455, 480, '#7a8f9e', '#566b7a');
    // the Houses of Parliament: a long gothic front with rows of pinnacles and tall windows
    const pc = '#c9b48a';
    box(c, -520, 395, 760, 62, pc);
    for (let x = -510; x < 236; x += 18) { poly(c, [[x, 395], [x + 6, 395], [x + 3, 380]], shade(pc, -0.15)); c.fillStyle = 'rgba(60,50,36,.42)'; c.fillRect(x + 5, 405, 6, 40); }
    c.fillStyle = shade(pc, -0.2); c.fillRect(-520, 393, 760, 3);
    box(c, -500, 290, 64, 167, pc, 6); wins(c, -496, 300, 56, 140, 3, 6, '#5a4a36'); // the Victoria Tower
    [-500, -444].forEach(x => poly(c, [[x, 290], [x + 8, 290], [x + 4, 270]], shade(pc, -0.15)));
    box(c, -140, 340, 40, 56, pc); poly(c, [[-144, 340], [-96, 340], [-120, 300]], '#5a6366'); // the central tower
    // the Elizabeth Tower with Big Ben
    const bx = 300;
    box(c, bx - 22, 232, 44, 225, pc, 6);
    c.strokeStyle = 'rgba(80,64,40,.35)'; c.lineWidth = 1; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(bx + k * 8, 262); c.lineTo(bx + k * 8, 455); c.stroke(); }
    box(c, bx - 27, 206, 54, 56, '#b8a275', 6);
    ell(c, bx, 234, 19, 19, '#d4af37'); ell(c, bx, 234, 16, 16, '#f4efe0');
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; ell(c, bx + Math.cos(a) * 13, 234 + Math.sin(a) * 13, 1, 1, '#2a2a2a'); }
    line(c, bx, 234, bx, 223, '#1d1d1d', 1.8); line(c, bx, 234, bx + 8, 237, '#1d1d1d', 1.8);
    box(c, bx - 20, 176, 40, 30, pc); for (let k = 0; k < 3; k++) arch(c, bx - 16 + k * 12, 182, 8, 20, '#4a3e2a'); // the belfry
    poly(c, [[bx - 25, 178], [bx + 25, 178], [bx, 104]], '#4a5552'); [-24, 24].forEach(dx => poly(c, [[bx + dx - 4, 178], [bx + dx + 4, 178], [bx + dx, 160]], '#d4af37'));
    line(c, bx, 104, bx, 88, '#d4af37', 2);
    // the London Eye: the big white wheel with its capsules, leaning on two legs
    const ex = 780, ey = 290, er = 150;
    line(c, ex, ey, ex - 80, 470, '#e6e8ec', 6); line(c, ex, ey, ex - 40, 470, '#d6d8dc', 4);
    c.strokeStyle = '#eef0f4'; c.lineWidth = 4; c.beginPath(); c.arc(ex, ey, er, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 1.5; c.beginPath(); c.arc(ex, ey, er - 9, 0, Math.PI * 2); c.stroke();
    for (let k = 0; k < 32; k++) { const a = k * Math.PI / 16; line(c, ex, ey, ex + Math.cos(a) * er, ey + Math.sin(a) * er, 'rgba(230,234,240,.55)', 0.8); }
    ell(c, ex, ey, 11, 11, '#d6d8dc'); ell(c, ex, ey, 5, 5, '#9aa0a8');
    for (let k = 0; k < 32; k++) { const a = k * Math.PI / 16; ell(c, ex + Math.cos(a) * (er + 4), ey + Math.sin(a) * (er + 4), 6, 4.5, '#cfe3f0'); }
    // Tower Bridge: two stone towers with blue walkways and the road in between
    [1300, 1580].forEach(tx => {
      box(c, tx - 32, 280, 64, 180, '#d8cdb4', 6); wins(c, tx - 28, 292, 56, 150, 3, 6, '#4a5a6a');
      arch(c, tx - 16, 400, 32, 60, '#4a5a6a');
      poly(c, [[tx - 34, 282], [tx + 34, 282], [tx, 236]], '#4a5a6a');
      [-30, 30].forEach(dx => { box(c, tx + dx - 6, 256, 12, 28, '#d8cdb4'); poly(c, [[tx + dx - 8, 258], [tx + dx + 8, 258], [tx + dx, 236]], '#4a5a6a'); });
      line(c, tx, 236, tx, 222, '#d4af37', 2);
    });
    box(c, 1332, 296, 216, 12, '#6a8aa8'); box(c, 1332, 318, 216, 12, '#6a8aa8');
    c.strokeStyle = 'rgba(40,60,80,.5)'; c.lineWidth = 1; for (let x = 1336; x < 1548; x += 10) { c.beginPath(); c.moveTo(x, 308); c.lineTo(x + 5, 318); c.stroke(); }
    box(c, 1250, 440, 380, 10, '#4a6a8a');
    c.strokeStyle = '#6a8aa8'; c.lineWidth = 4; [[1268, 290, 1180, 440], [1612, 290, 1720, 440]].forEach(([x1, y1, x2, y2]) => { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, y2 - 30, x2, y2); c.stroke(); });
  },
  front: (c, R) => [-420, 1480].forEach(x => { // red phone boxes on the embankment
    c.fillStyle = '#c8102e'; c.beginPath(); c.roundRect(x - 14, 430, 28, 70, [6, 6, 0, 0]); c.fill();
    c.fillStyle = 'rgba(220,240,255,.75)'; for (let j = 0; j < 3; j++) { c.fillRect(x - 10, 446 + j * 15, 8, 12); c.fillRect(x + 2, 446 + j * 15, 8, 12); }
    c.fillStyle = '#1d1d1d'; c.fillRect(x - 11, 436, 22, 5);
  }),
  anim: (c, t) => { // a red double-decker bus driving along the embankment
    const x = ((t * 1.5) % 2800) - 700, y = 476;
    c.fillStyle = '#c8102e'; c.beginPath(); c.roundRect(x, y - 50, 96, 44, 6); c.fill();
    c.fillStyle = 'rgba(220,240,255,.8)'; for (let k = 0; k < 5; k++) { c.fillRect(x + 6 + k * 18, y - 45, 13, 10); c.fillRect(x + 6 + k * 18, y - 28, 13, 10); }
    c.fillStyle = '#f4efe0'; c.fillRect(x, y - 32, 96, 2);
    ell(c, x + 20, y - 5, 7, 7, '#1d1d1d'); ell(c, x + 76, y - 5, 7, 7, '#1d1d1d'); ell(c, x + 20, y - 5, 3, 3, '#9aa0a8'); ell(c, x + 76, y - 5, 3, 3, '#9aa0a8');
  },
  ground: ['#8f8a80', '#5f5a52'], look: { plat: '#012169', platTop: '#c8102e' },
  body: { blocks: ['#b9b2a4', '#a9a294', '#c6bfb1'], mortar: '#6f6a60', top: 'cobble' }
});

// ----- Cherry Heights is now Japan, and it is a country stage too -----
{ const s = STAGES.find(s => s.id === 'cherry'); if (s) { s.name = 'Japan'; s.sub = 'A temple among the cherry blossoms'; s.country = true; STAGE_FACT.cherry = ['🌸 Cherry blossoms', false]; } }
const COUNTRY_ORDER = ['singapore', 'china', 'cherry', 'usa', 'southafrica', 'netherlands', 'malaysia', 'indonesia', 'canada', 'mexico', 'argentina', 'morocco', 'egypt', 'italy', 'france', 'britain', 'sweden', 'australia'];

// ----- the stage screen: a Random card, the normal stages, then a "Country stages" folder card that opens the countries -----
// SF.open: browsing the countries · SF.folder: the folder card (or, inside, the Back card) is the one picked
// SF.rnd: the Random card is picked (inside the folder it picks a random country)
const SF = { open: false, folder: false, rnd: false };
const stIdx = id => STAGES.findIndex(s => s.id === id);
const stageView = () => SF.open ? [-2, -3, ...COUNTRY_ORDER.map(stIdx).filter(i => i >= 0)] : [-3, ...STAGES.map((s, i) => i).filter(i => !STAGES[i].country), -1];
const stageCurItem = () => SF.rnd ? -3 : SF.folder ? (SF.open ? -2 : -1) : sel.stageCur;
{
  const st = document.createElement('style');
  st.textContent = '#stageGrid .scard .flag{position:absolute;top:6px;left:6px;width:30px;height:19px;border-radius:3px;box-shadow:0 1px 3px rgba(0,0,0,.5)}' +
    '#stageGrid .scard .flag ~ .last{left:42px}#stageGrid .scard.folder,#stageGrid .scard.back,#stageGrid .scard.rnd{background:#cfe0ff}' +
    '#stageGrid .scard.folder.on,#stageGrid .scard.back.on,#stageGrid .scard.rnd.on{background:#fff1c9}' +
    // no Back / Random stage / Choose fighters buttons: the keys (and the Random card) do those jobs
    '#stages .stOpts .actions{display:none!important}' +
    // the info card: the name shrinks to fit, so long names don't push the platform map out of the card
    '#stages .stInfo{grid-template-columns:minmax(0,1fr) auto!important}#stages .stInfo h2{overflow-wrap:break-word;min-width:0}' +
    '#stages .stInfo.noMap #stageMap,#stages .stInfo.noMap .stFacts{visibility:hidden}';
  document.head.appendChild(st);
}
function drawFolderPic(cv2, kind) {
  const c = cv2.getContext('2d'), back = kind === 'back';
  if (kind === 'rnd') {
    c.fillStyle = lg(c, 0, 0, 384, 216, [[0, '#9b5de5'], [0.5, '#e63946'], [1, '#f4b41a']]); c.fillRect(0, 0, 384, 216);
    c.fillStyle = 'rgba(255,255,255,.14)'; for (let k = 0; k < 12; k++) c.fillRect(k * 36 - 20, 0, 14, 216);
    ell(c, 192, 100, 60, 60, '#1d2340'); ell(c, 192, 100, 52, 52, '#f4b41a');
    c.font = 'bold 76px "Cooper Black", Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 8; c.strokeStyle = '#1d2340'; c.strokeText('?', 192, 106); c.fillStyle = '#fff'; c.fillText('?', 192, 106);
    return;
  }
  c.fillStyle = lg(c, 0, 0, 0, 216, [[0, back ? '#3a4258' : '#2a6fdb'], [1, back ? '#1d2340' : '#1d3f8a']]); c.fillRect(0, 0, 384, 216);
  if (back) { c.fillStyle = '#fff6e6'; c.font = 'bold 84px Bahnschrift, "Trebuchet MS", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('◀', 192, 96); return; }
  COUNTRY_ORDER.slice(0, 12).forEach((id, k) => { const x = 24 + (k % 4) * 88, y = 16 + Math.floor(k / 4) * 58; c.save(); c.translate(x + 36, y + 22); c.rotate((k % 3 - 1) * 0.06); drawFlag(c, id, -36, -22, 72, 44); c.restore(); });
}
function buildStageGrid() {
  const grid = $('stageGrid'); grid.innerHTML = '';
  let lastId = null; try { lastId = (JSON.parse(localStorage.getItem(LAST_KEY) || 'null') || {}).stage; } catch (e) { }
  stageView().forEach(i => {
    const el = document.createElement('div'); el.className = 'scard'; el.dataset.i = i;
    if (i === -3) {
      el.classList.add('rnd');
      el.innerHTML = `<canvas width="384" height="216"></canvas><h3>🎲 ${SF.open ? 'Random country' : 'Random'}</h3>`;
      drawFolderPic(el.querySelector('canvas'), 'rnd');
      el.onclick = () => { SF.rnd = true; SF.folder = false; pickStage(); };
      el.onmouseenter = () => { if (!SF.rnd) { SF.rnd = true; SF.folder = false; refreshStages(); } };
    } else if (i < 0) {
      const back = i === -2; el.classList.add(back ? 'back' : 'folder');
      el.innerHTML = `<canvas width="384" height="216"></canvas><h3>${back ? '◀ All stages' : '🌍 Country stages'}</h3>`;
      drawFolderPic(el.querySelector('canvas'), back ? 'back' : 'folder');
      el.onclick = () => back ? closeCountries() : openCountries();
      el.onmouseenter = () => { if (!SF.folder) { SF.folder = true; SF.rnd = false; refreshStages(); } };
    } else {
      const s = STAGES[i];
      el.innerHTML = `<canvas width="384" height="216"></canvas><h3>${s.name}</h3>`;
      el.onclick = () => { SF.folder = false; SF.rnd = false; sel.stageCur = i; pickStage(); };
      el.onmouseenter = () => { if (SF.folder || SF.rnd || sel.stageCur !== i) { SF.folder = false; SF.rnd = false; sel.stageCur = i; refreshStages(); } };
      const b = document.createElement('div'); b.className = 'badges';
      if (s.grav < 1) b.innerHTML += '<i title="Low gravity">🪶</i>';
      if (STAGE_FACT[s.id] && STAGE_FACT[s.id][1]) b.innerHTML += '<i title="Hazard">⚠</i>';
      if (s.weather && s.weather !== 'none') b.innerHTML += `<i title="${WEATHER_NAME[s.weather] || ''}">${(WEATHER_NAME[s.weather] || '').split(' ')[0]}</i>`;
      el.appendChild(b);
      if (s.country) { const f = document.createElement('canvas'); f.className = 'flag'; f.width = 60; f.height = 38; drawFlag(f.getContext('2d'), s.id, 0.5, 0.5, 59, 37); el.appendChild(f); }
      if (s.id === lastId) { const l = document.createElement('div'); l.className = 'last'; l.textContent = 'Last played'; el.appendChild(l); }
    }
    grid.appendChild(el);
  });
}
function openCountries() {
  SF.open = true; SF.folder = false; SF.rnd = false;
  if (!STAGES[sel.stageCur].country) sel.stageCur = stIdx(COUNTRY_ORDER[0]);
  buildStageGrid(); tone(660, 0.06, 'triangle', 0.05); refreshStages();
}
function closeCountries() { SF.open = false; SF.folder = true; SF.rnd = false; buildStageGrid(); tone(440, 0.06, 'triangle', 0.05); refreshStages(); }
function stageStep(d) {
  const v = stageView(); let k = v.indexOf(stageCurItem()); if (k < 0) k = 0;
  const nx = v[(k + d + v.length) % v.length];
  SF.rnd = nx === -3; SF.folder = nx === -1 || nx === -2;
  if (nx >= 0) sel.stageCur = nx;
  tone(880, 0.03, 'triangle', 0.025); refreshStages();
}
// thumbnails: the cards no longer line up with the list of stages, so each card says which stage it shows
drawThumbs = function () {
  document.querySelectorAll('#stageGrid .scard').forEach(el => {
    const i = +el.dataset.i; if (i < 0) return;
    const cv2 = el.querySelector('canvas'), s = STAGES[i], img = thumbCache[s.id], c = cv2.getContext('2d');
    if (cv2.dataset.done === s.id) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (img) { c.clearRect(0, 0, 384, 216); c.drawImage(img, 0, 0, 384, 216); cv2.dataset.done = s.id; return; }
    c.fillStyle = lg(c, 0, 0, 0, 216, [[0, '#cfe6f5'], [1, '#fde3cf']]); c.fillRect(0, 0, 384, 216);
    c.fillStyle = 'rgba(29,35,64,.55)'; c.font = 'bold 18px Bahnschrift, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('Preparing' + '.'.repeat(1 + Math.floor(frame / 20) % 3), 192, 108);
    warm(s);
  });
};
{
  const base = refreshStages; // the earlier versions still fill in the info card and the map
  refreshStages = function () {
    const s = STAGES[sel.stageCur];
    if (!SF.folder && !SF.rnd && s && !!s.country !== SF.open) { SF.open = !!s.country; buildStageGrid(); } // a country picked by Random (or played last time)
    base();
    const cur = stageCurItem(), grid = $('stageGrid'); let on = null;
    grid.querySelectorAll('.scard').forEach(el => { const y = +el.dataset.i === cur; el.classList.toggle('on', y); if (y) on = el; });
    if (on) grid.scrollTo({ left: on.offsetLeft - grid.clientWidth / 2 + on.offsetWidth / 2, behavior: scr === 'stages' ? 'smooth' : 'auto' });
    if (SF.rnd) {
      $('stageName').textContent = SF.open ? 'Random country' : 'Random';
      $('stageSub').textContent = SF.open ? 'A surprise country stage' : 'A surprise stage: any stage can come up, the countries too';
    } else if (SF.folder) {
      $('stageName').textContent = SF.open ? 'All stages' : 'Country stages';
      $('stageSub').textContent = SF.open ? 'Go back to the other stages' : `${COUNTRY_ORDER.length} countries from all over the world: open the folder to pick one`;
    }
    document.querySelector('#stages .stInfo').classList.toggle('noMap', SF.rnd || SF.folder);
    fitStageName();
    const v = stageView(); $('stageNum').textContent = ` ${v.indexOf(cur) + 1}/${v.length}`;
    if (scr === 'stages') drawThumbs();
  };
}
// the stage name shrinks until it fits next to the map (Sint Servaasbrug and Mergelgrotten were too wide)
function fitStageName() {
  const h = $('stageName'); h.style.fontSize = '';
  if (!h.clientWidth) return;
  let s = parseFloat(getComputedStyle(h).fontSize);
  while (h.scrollWidth > h.clientWidth + 0.5 && s > 18) { s -= 1; h.style.fontSize = s + 'px'; }
}
{ // picking the folder card opens it (or, inside, goes back); picking Random picks a surprise stage
  const base = pickStage;
  pickStage = function () {
    if (scr === 'stages' && SF.folder) return SF.open ? closeCountries() : openCountries();
    if (scr === 'stages' && SF.rnd) {
      const pool = SF.open ? COUNTRY_ORDER.map(stIdx).filter(i => i >= 0) : STAGES.map((s, i) => i), keep = sel.stageCur;
      sel.stageCur = pool[Math.floor(Math.random() * pool.length)];
      const r = base(); sel.stageCur = keep; return r; // the cursor stays on the Random card
    }
    return base();
  };
}
{
  const r = $('btnStageRandom').onclick;
  $('btnStageRandom').onclick = () => { SF.folder = false; SF.rnd = false; r(); };
  document.querySelectorAll('#stages .stStrip .arw').forEach((b, k) => { b.onclick = () => stageStep(k ? 1 : -1); });
  const sh = show;
  show = function (id) { if (id === 'stages') SF.folder = false; return sh(id); };
}
{ // keys (controllers send the same keys): left / right browse, F opens the folder, G inside the folder goes back out
  const base = onMenuKey;
  onMenuKey = function (code) {
    if (scr === 'stages' && !musicOpen && !(typeof settingsOpen === 'function' && settingsOpen())) {
      if (code === 'KeyA' || code === 'ArrowLeft') return stageStep(-1);
      if (code === 'KeyD' || code === 'ArrowRight') return stageStep(1);
      if (SF.folder && (code === 'KeyF' || code === 'Enter' || code === 'Space' || MAPS[1].atk.includes(code))) return SF.open ? closeCountries() : openCountries();
      if (SF.open && (code === 'KeyG' || code === 'Escape' || code === 'Backspace' || MAPS[1].spc.includes(code))) return closeCountries();
    }
    base(code);
  };
}
SF.open = !!(STAGES[sel.stageCur] && STAGES[sel.stageCur].country);
buildStageGrid();

// ==================== detailed buildings ====================
const box = (c, x, y, w, h, col, side = 0) => { // a block lit from the left, with an optional shaded side
  c.fillStyle = lg(c, x, 0, x + w, 0, [[0, shade(col, 0.12)], [1, shade(col, -0.1)]]); c.fillRect(x, y, w, h);
  if (side) { c.fillStyle = shade(col, -0.3); c.fillRect(x + w, y, side, h); }
};
const wins = (c, x, y, w, h, cols, rows, col, frame) => { // a grid of windows, with frames if asked
  const gw = w / cols, gh = h / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const wx = x + i * gw + gw * 0.2, wy = y + j * gh + gh * 0.18, ww = gw * 0.6, wh = gh * 0.64;
    if (frame) { c.fillStyle = frame; c.fillRect(wx - 1.5, wy - 1.5, ww + 3, wh + 3); }
    c.fillStyle = lg(c, 0, wy, 0, wy + wh, [[0, shade(col, 0.3)], [1, col]]); c.fillRect(wx, wy, ww, wh);
  }
};
const arch = (c, x, y, w, h, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.fill(); };
const water = (c, y1, y2, top, bot) => { c.fillStyle = lg(c, 0, y1, 0, y2, [[0, top], [1, bot]]); c.fillRect(-560, y1, 2400, y2 - y1); };
const eave = (c, x, y, w, col) => { // an Asian roof whose corners curl up
  c.fillStyle = col; c.beginPath(); c.moveTo(x - w / 2 - 16, y - 12); c.quadraticCurveTo(x - w / 2 + 2, y + 3, x - w / 2 + 14, y + 2);
  c.lineTo(x + w / 2 - 14, y + 2); c.quadraticCurveTo(x + w / 2 - 2, y + 3, x + w / 2 + 16, y - 12); c.lineTo(x + w * 0.28, y - 24); c.lineTo(x - w * 0.28, y - 24); c.fill();
  c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x - w / 2 + 10, y, w - 20, 3);
  c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; for (let tx = x - w * 0.26; tx < x + w * 0.28; tx += 6) { c.beginPath(); c.moveTo(tx, y - 23); c.lineTo(tx + (tx - x) * 0.5, y); c.stroke(); } // roof tiles
};

LAND.singapore = (c, R) => {
  // Gardens by the Bay: the Supertrees, wrapped in plants
  [[-470, 150], [-400, 196], [-330, 128], [-250, 172]].forEach(([x, h]) => {
    const t = 478 - h;
    c.fillStyle = lg(c, x - 8, 0, x + 8, 0, [[0, '#8a5a9a'], [1, '#4a2f5a']]); c.beginPath(); c.moveTo(x - 7, 478); c.lineTo(x - 4, t + h * 0.3); c.lineTo(x - 38, t); c.lineTo(x + 38, t); c.lineTo(x + 4, t + h * 0.3); c.lineTo(x + 7, 478); c.fill();
    for (let k = -4; k <= 4; k++) line(c, x + k, t + h * 0.3, x + k * 9.5, t, 'rgba(255,150,80,.7)', 1.4);
    for (let y = t + h * 0.35; y < 476; y += 6) { ell(c, x - 5 + R() * 10, y, 3, 2, R() < 0.5 ? '#4f8a3a' : '#c84a8a'); }
    c.fillStyle = '#e07ab8'; c.fillRect(x - 40, t - 4, 80, 5);
  });
  line(c, -470, 400, -250, 380, '#5a3f6a', 3); // the skywalk between them
  // the Singapore Flyer
  const fx = -60, fy = 310, fr = 120;
  line(c, fx - 50, 470, fx, fy, '#c9ced8', 5); line(c, fx + 50, 470, fx, fy, '#c9ced8', 5);
  c.strokeStyle = '#e6eaf0'; c.lineWidth = 4; c.beginPath(); c.arc(fx, fy, fr, 0, Math.PI * 2); c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.arc(fx, fy, fr - 8, 0, Math.PI * 2); c.stroke();
  for (let k = 0; k < 28; k++) { const a = k * Math.PI * 2 / 28; line(c, fx, fy, fx + Math.cos(a) * fr, fy + Math.sin(a) * fr, 'rgba(220,225,235,.55)', 0.8); c.fillStyle = '#bfe0f0'; c.beginPath(); c.ellipse(fx + Math.cos(a) * (fr + 7), fy + Math.sin(a) * (fr + 7), 6, 4, a, 0, Math.PI * 2); c.fill(); }
  ell(c, fx, fy, 9, 9, '#9aa3b5'); box(c, fx - 70, 452, 140, 22, '#d9dee6');
  // the ArtScience Museum, shaped like a lotus flower
  for (let k = -4; k <= 4; k++) { c.save(); c.translate(390 + k * 7, 466); c.rotate(k * 0.24); c.fillStyle = lg(c, -14, 0, 14, 0, [[0, '#ffffff'], [1, '#c9ced8']]); c.beginPath(); c.moveTo(-13, 0); c.quadraticCurveTo(-16, -60, 0, -92 + Math.abs(k) * 6); c.quadraticCurveTo(16, -60, 13, 0); c.fill(); c.restore(); }
  // Marina Bay Sands: three curved glass towers carrying the long SkyPark
  [0, 1, 2].forEach(k => {
    const x = 560 + k * 95;
    c.fillStyle = lg(c, x, 0, x + 52, 0, [[0, '#e6ecf4'], [0.5, '#b9c3d4'], [1, '#7f8aa0']]); c.beginPath(); c.moveTo(x, 470); c.quadraticCurveTo(x - 10, 300, x + 6, 152); c.lineTo(x + 52, 152); c.lineTo(x + 50, 470); c.fill();
    c.fillStyle = 'rgba(70,90,130,.25)'; for (let y = 160; y < 468; y += 7) c.fillRect(x + 2, y, 48, 2.2); // floors of glass
    c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x + 30, 156, 4, 312); // the seam where the two halves lean together
  });
  c.fillStyle = lg(c, 0, 128, 0, 158, [[0, '#d9dee8'], [1, '#6a7286']]); c.beginPath(); c.moveTo(530, 148); c.lineTo(880, 128); c.lineTo(900, 132); c.lineTo(860, 158); c.lineTo(536, 160); c.fill();
  for (let x = 560; x < 840; x += 12) ell(c, x, 140 - (x - 560) * 0.05, 5, 4, '#4f8a3a'); c.fillStyle = '#6fd3f0'; c.fillRect(570, 146, 140, 3); // trees and the long pool on top
  // the Esplanade: two spiky "durian" domes
  [[1030, 70], [1150, 56]].forEach(([x, r]) => { c.fillStyle = lg(c, x - r, 0, x + r, 0, [[0, '#d9cfa8'], [1, '#8a7f5a']]); c.beginPath(); c.ellipse(x, 470, r, r * 0.8, 0, Math.PI, 0); c.fill();
    c.strokeStyle = 'rgba(70,60,40,.5)'; c.lineWidth = 1; for (let a = 0.1; a < Math.PI; a += 0.16) for (let rr = 0.25; rr < 1; rr += 0.18) { const px = x - Math.cos(a) * r * rr, py = 470 - Math.sin(a) * r * 0.8 * rr; c.beginPath(); c.moveTo(px - 3, py + 2); c.lineTo(px, py - 3); c.lineTo(px + 3, py + 2); c.stroke(); } });
  water(c, 470, 480, '#6b7fb8', '#4a5888');
  // the Merlion: a lion's head on a fish's body, sitting on a rock
  const mx = 1280; c.fillStyle = lg(c, mx - 50, 0, mx + 40, 0, [[0, '#8a8478'], [1, '#5a564e']]); c.beginPath(); c.moveTo(mx - 48, 480); c.quadraticCurveTo(mx - 40, 456, mx - 10, 458); c.quadraticCurveTo(mx + 30, 452, mx + 44, 480); c.fill();
  c.fillStyle = lg(c, mx - 30, 0, mx + 30, 0, [[0, '#fbf8f2'], [1, '#cfc8bc']]); c.beginPath(); c.moveTo(mx - 22, 462); c.quadraticCurveTo(mx - 34, 420, mx - 8, 398); c.quadraticCurveTo(mx + 24, 404, mx + 18, 432); c.quadraticCurveTo(mx + 32, 450, mx + 22, 462); c.fill();
  c.strokeStyle = 'rgba(120,110,95,.45)'; c.lineWidth = 1; for (let y = 418; y < 460; y += 6) for (let x = mx - 18; x < mx + 18; x += 8) { c.beginPath(); c.arc(x + (y % 12 ? 4 : 0), y, 4, 0, Math.PI); c.stroke(); } // fish scales
  c.fillStyle = '#fbf8f2'; c.beginPath(); c.moveTo(mx - 22, 456); c.quadraticCurveTo(mx - 54, 452, mx - 48, 424); c.quadraticCurveTo(mx - 40, 446, mx - 22, 446); c.fill(); // the curled tail
  ell(c, mx + 2, 392, 17, 15, '#fbf8f2'); for (let k = 0; k < 9; k++) { const a = Math.PI * 0.6 + k * 0.28; ell(c, mx + 2 + Math.cos(a) * 15, 392 + Math.sin(a) * 13, 5, 5, '#e6dfd2'); } // the mane
  ell(c, mx + 8, 387, 2.2, 2.2, '#333'); ell(c, mx + 14, 396, 4, 3, '#cfc8bc');
};

LAND.china = (c, R) => {
  // the Great Wall riding over the hills: a brick road with battlements, and watch towers
  const Y = x => 420 - Math.sin(x * 0.004) * 50 - Math.sin(x * 0.011 + 1) * 18;
  c.fillStyle = '#8f7c5a'; c.beginPath(); c.moveTo(-560, 480); for (let x = -560; x <= 1840; x += 10) c.lineTo(x, Y(x) + 12); c.lineTo(1840, 480); c.fill(); // the hill side beneath
  c.fillStyle = lg(c, 0, 360, 0, 470, [[0, '#c9b48e'], [1, '#9c8762']]); c.beginPath(); for (let x = -560; x <= 1840; x += 10) x === -560 ? c.moveTo(x, Y(x) - 8) : c.lineTo(x, Y(x) - 8); for (let x = 1840; x >= -560; x -= 10) c.lineTo(x, Y(x) + 12); c.fill();
  c.strokeStyle = 'rgba(90,70,45,.35)'; c.lineWidth = 0.8; for (let x = -560; x <= 1840; x += 9) { const y = Y(x); c.beginPath(); c.moveTo(x, y - 4); c.lineTo(x + 9, Y(x + 9) - 4); c.moveTo(x + 4, y + 3); c.lineTo(x + 13, Y(x + 13) + 3); c.stroke(); } // brick courses
  for (let x = -560; x <= 1840; x += 14) { const y = Y(x); c.fillStyle = '#b5a07c'; c.fillRect(x, y - 17, 8, 9); c.fillStyle = '#7d6b4f'; c.fillRect(x + 6, y - 17, 2, 9); }
  [-380, 20, 1180, 1560].forEach(x => {
    const y = Y(x) - 4; box(c, x - 26, y - 56, 52, 60, '#b5a07c', 6);
    arch(c, x - 18, y - 42, 10, 18, '#3a2e22'); arch(c, x - 5, y - 42, 10, 18, '#3a2e22'); arch(c, x + 8, y - 42, 10, 18, '#3a2e22');
    for (let k = 0; k < 6; k++) { c.fillStyle = '#a8936d'; c.fillRect(x - 28 + k * 10, y - 64, 6, 8); }
  });
  // a pagoda: red walls and pillars, tiled roofs that curl up, a golden tip
  const px = 1400;
  for (let k = 0; k < 5; k++) {
    const w = 96 - k * 14, y = 470 - k * 40;
    box(c, px - w * 0.36, y - 32, w * 0.72, 32, '#c2453a');
    for (let p = 0; p <= 4; p++) { c.fillStyle = '#8a2a22'; c.fillRect(px - w * 0.36 + p * (w * 0.72 - 4) / 4, y - 32, 4, 32); }
    c.fillStyle = '#f0c75a'; c.fillRect(px - w * 0.3, y - 30, w * 0.6, 3); c.fillStyle = '#2a1e18'; c.fillRect(px - 6, y - 24, 12, 18);
    eave(c, px, y - 30, w + 10, '#2f4a42');
  }
  line(c, px, 278, px, 236, '#d4af37', 4); [0, 1, 2].forEach(k => ell(c, px, 270 - k * 9, 6 - k, 3, '#d4af37'));
  // a stone arch gate at the bottom of the hill
  const gx = -140; [gx - 70, gx - 26, gx + 18, gx + 62].forEach(x => box(c, x, 400, 10, 72, '#b8302a'));
  eave(c, gx, 400, 170, '#1f4a3a'); eave(c, gx, 376, 90, '#1f4a3a'); c.fillStyle = '#1d3f8a'; c.fillRect(gx - 20, 404, 40, 14); c.fillStyle = '#f0c75a'; c.fillRect(gx - 14, 409, 28, 4);
};

LAND.usa = (c, R) => {
  water(c, 460, 480, '#5f8fb8', '#3f6f98');
  // a Staten Island ferry crossing the harbour
  const bx = -260; c.fillStyle = '#f07a22'; c.beginPath(); c.moveTo(bx - 70, 462); c.lineTo(bx + 76, 462); c.lineTo(bx + 64, 474); c.lineTo(bx - 60, 474); c.fill();
  box(c, bx - 56, 446, 112, 16, '#f4efe6'); box(c, bx - 40, 434, 80, 12, '#f4efe6'); wins(c, bx - 54, 448, 108, 10, 14, 1, '#3a4a5a'); c.fillStyle = '#222'; c.fillRect(bx - 4, 424, 8, 10);
  // Liberty Island in the middle of the harbour, with its trees and star-shaped fort
  const x = 640;
  ell(c, x, 470, 170, 12, '#5f8a4a'); for (let k = 0; k < 9; k++) ell(c, x - 150 + k * 36, 460 - (k % 2) * 4, 16, 11, k % 2 ? '#3f6a3a' : '#4f7a3a');
  poly(c, [[x - 100, 470], [x - 70, 452], [x - 30, 456], [x, 446], [x + 30, 456], [x + 70, 452], [x + 100, 470]], '#a39a88');
  // the granite pedestal: base, a band of windows, and a cap
  box(c, x - 46, 400, 92, 56, '#b9b0a0'); box(c, x - 38, 360, 76, 40, '#c6bdad');
  for (let k = 0; k < 4; k++) arch(c, x - 32 + k * 17, 368, 9, 20, '#6a6256'); c.fillStyle = '#d6cebe'; c.fillRect(x - 42, 356, 84, 6); c.fillRect(x - 50, 396, 100, 6);
  // Lady Liberty in green copper: a robe with folds, a tablet, a crown and the torch
  c.fillStyle = lg(c, x - 26, 0, x + 26, 0, [[0, '#8fd0b6'], [0.5, '#6fb39a'], [1, '#3f7f6a']]);
  c.beginPath(); c.moveTo(x - 26, 358); c.lineTo(x - 16, 282); c.quadraticCurveTo(x, 272, x + 16, 282); c.lineTo(x + 26, 358); c.fill();
  c.strokeStyle = 'rgba(30,70,58,.5)'; c.lineWidth = 1.4; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + k * 6, 288); c.quadraticCurveTo(x + k * 8 + 3, 324, x + k * 9, 358); c.stroke(); }
  c.fillStyle = '#5a9c84'; c.beginPath(); c.moveTo(x - 18, 290); c.lineTo(x - 30, 330); c.lineTo(x - 22, 334); c.lineTo(x - 12, 300); c.fill(); c.fillStyle = '#7fc0a6'; c.fillRect(x - 34, 300, 12, 32); // the tablet
  c.strokeStyle = '#6fb39a'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 12, 290); c.lineTo(x + 26, 226); c.stroke();
  c.fillStyle = '#c9a23a'; c.beginPath(); c.moveTo(x + 18, 226); c.lineTo(x + 34, 226); c.lineTo(x + 30, 216); c.lineTo(x + 22, 216); c.fill(); poly(c, [[x + 20, 218], [x + 32, 218], [x + 26, 200]], '#ffcf4a');
  ell(c, x, 268, 11, 12, '#7fc0a6'); ell(c, x - 3, 270, 2, 1.5, '#3f7f6a'); ell(c, x + 4, 270, 2, 1.5, '#3f7f6a');
  for (let k = -3; k <= 3; k++) poly(c, [[x + k * 3.5 - 2, 258], [x + k * 3.5 + 2, 258], [x + k * 9, 240 + Math.abs(k) * 3]], '#6fb39a');
};

LAND.southafrica = (c, R) => {
  skyline(c, R, 200, 1100, 470, 20, 70, '#e6dccc');
  // Bo-Kaap: rows of brightly painted houses with flat roofs and fancy parapets
  const cols = ['#ff7aa8', '#7ad3f0', '#ffd23f', '#9ae07a', '#c08af0', '#ff9a52', '#5ad3b0', '#f05a5a'];
  for (let k = 0; k < 8; k++) {
    const x = -540 + k * 76, h = 66 + (k % 3) * 10, col = cols[k];
    box(c, x, 470 - h, 74, h, col); c.fillStyle = shade(col, 0.4); c.fillRect(x - 2, 470 - h - 6, 78, 6);
    c.fillStyle = shade(col, 0.4); c.beginPath(); c.moveTo(x + 22, 470 - h - 6); c.quadraticCurveTo(x + 37, 470 - h - 22, x + 52, 470 - h - 6); c.fill();
    wins(c, x + 4, 470 - h + 10, 66, h * 0.4, 3, 1, '#2a3a4a', '#ffffff');
    c.fillStyle = shade(col, -0.45); c.fillRect(x + 28, 470 - 32, 18, 32); c.fillStyle = '#fff'; c.fillRect(x + 26, 470 - 34, 22, 3);
  }
  // a red-and-white lighthouse on the rocks
  const lx = 1260; c.fillStyle = '#6a625a'; c.beginPath(); c.ellipse(lx, 476, 70, 14, 0, Math.PI, 0); c.fill();
  for (let k = 0; k < 6; k++) { const y0 = 470 - k * 30, w0 = 22 - k * 1.6, w1 = 22 - (k + 1) * 1.6; c.fillStyle = k % 2 ? '#ffffff' : '#d62828'; c.beginPath(); c.moveTo(lx - w0, y0); c.lineTo(lx - w1, y0 - 30); c.lineTo(lx + w1, y0 - 30); c.lineTo(lx + w0, y0); c.fill(); }
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(lx + 4, 290, 12, 180);
  c.fillStyle = '#2a2a2a'; c.fillRect(lx - 16, 286, 32, 4); c.fillStyle = '#fff6c0'; c.fillRect(lx - 9, 268, 18, 18); c.strokeStyle = '#2a2a2a'; c.lineWidth = 1.5; c.strokeRect(lx - 9, 268, 18, 18);
  poly(c, [[lx - 12, 268], [lx + 12, 268], [lx, 254]], '#d62828');
  // Cape Town Stadium, wrapped in its white mesh
  const sx = 1060; c.fillStyle = lg(c, 0, 420, 0, 470, [[0, '#ffffff'], [1, '#c9ced8']]); c.beginPath(); c.ellipse(sx, 470, 110, 46, 0, Math.PI, 0); c.fill();
  c.strokeStyle = 'rgba(120,130,150,.35)'; c.lineWidth = 1; for (let a = 0.1; a < Math.PI; a += 0.1) { c.beginPath(); c.moveTo(sx - Math.cos(a) * 110, 470 - Math.sin(a) * 46); c.lineTo(sx - Math.cos(a + 0.2) * 96, 470 - Math.sin(a + 0.2) * 34); c.stroke(); }
  // acacia trees: twisted trunks and flat, layered tops
  [160, 1480, 1700].forEach(x => {
    c.strokeStyle = '#4a3424'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 480); c.lineTo(x + 4, 440); c.lineTo(x - 24, 410); c.moveTo(x + 4, 440); c.lineTo(x + 34, 408); c.stroke();
    [[-24, 404, 52], [30, 402, 50], [4, 394, 60]].forEach(([dx, y, w], k) => { c.fillStyle = k === 2 ? '#5f8a44' : '#4a7034'; c.beginPath(); c.ellipse(x + dx, y, w, 12, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(x + dx, y + 5, w * 0.9, 5, 0, 0, Math.PI); c.fill(); });
  });
};

const windmill2 = (c, x, base, s) => { // a Dutch windmill: brick body, a wooden walkway, a thatched cap
  c.fillStyle = lg(c, x - 26 * s, 0, x + 26 * s, 0, [[0, '#9a5a3e'], [1, '#5a3424']]);
  c.beginPath(); c.moveTo(x - 28 * s, base); c.lineTo(x - 16 * s, base - 108 * s); c.lineTo(x + 16 * s, base - 108 * s); c.lineTo(x + 28 * s, base); c.fill();
  c.strokeStyle = 'rgba(40,20,12,.3)'; c.lineWidth = 0.8; for (let y = base - 4; y > base - 106 * s; y -= 5 * s) { c.beginPath(); c.moveTo(x - 27 * s, y); c.lineTo(x + 27 * s, y); c.stroke(); }
  c.fillStyle = '#4a3424'; c.fillRect(x - 40 * s, base - 46 * s, 80 * s, 4 * s); for (let k = -4; k <= 4; k++) c.fillRect(x + k * 9 * s, base - 46 * s, 1.5 * s, 14 * s); // the walkway
  c.fillStyle = '#2a4a3a'; c.fillRect(x - 7 * s, base - 30 * s, 14 * s, 30 * s); c.fillStyle = '#f4efe6'; c.fillRect(x - 6 * s, base - 78 * s, 10 * s, 12 * s);
  c.fillStyle = lg(c, x - 20 * s, 0, x + 20 * s, 0, [[0, '#8a7a52'], [1, '#4a3e28']]); c.beginPath(); c.moveTo(x - 20 * s, base - 106 * s); c.quadraticCurveTo(x - 18 * s, base - 132 * s, x, base - 134 * s); c.quadraticCurveTo(x + 18 * s, base - 132 * s, x + 20 * s, base - 106 * s); c.fill();
};
LAND.netherlands = (c, R) => {
  [-380, 60, 1250, 1600].forEach((x, k) => windmill2(c, x, 470, k % 2 ? 0.8 : 1.05));
  // canal houses: brick fronts with stepped, bell and neck gables, white windows, green shutters, hoist beams
  const bricks = ['#8a3b2e', '#4a5a6a', '#b36a3a', '#6a2e26', '#7a7a6a', '#a8543e'];
  for (let k = 0; k < 6; k++) {
    const x = 380 + k * 90, h = 120 + (k % 3) * 20, col = bricks[k], top = 470 - h, g = k % 3;
    box(c, x, top, 84, h, col);
    c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 0.7; for (let y = top + 4; y < 470; y += 4) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 84, y); c.stroke(); }
    c.fillStyle = col;
    if (g === 0) for (let st = 0; st < 3; st++) { c.fillRect(x + 6 + st * 12, top - (st + 1) * 12, 72 - st * 24, 12); c.fillStyle = '#f4efe6'; c.fillRect(x + 6 + st * 12, top - (st + 1) * 12, 72 - st * 24, 2); c.fillStyle = col; }
    else if (g === 1) { c.beginPath(); c.moveTo(x + 8, top); c.quadraticCurveTo(x + 4, top - 30, x + 26, top - 34); c.quadraticCurveTo(x + 42, top - 56, x + 58, top - 34); c.quadraticCurveTo(x + 80, top - 30, x + 76, top); c.fill(); c.strokeStyle = '#f4efe6'; c.lineWidth = 2; c.stroke(); }
    else { c.fillRect(x + 22, top - 40, 40, 40); poly(c, [[x + 22, top - 40], [x + 42, top - 54], [x + 62, top - 40]], col); poly(c, [[x + 6, top], [x + 22, top - 18], [x + 22, top]], '#f4efe6'); poly(c, [[x + 78, top], [x + 62, top - 18], [x + 62, top]], '#f4efe6'); }
    for (let y = top + 14; y < 440; y += 32) [x + 12, x + 50].forEach(wx => { c.fillStyle = '#f4efe6'; c.fillRect(wx - 2, y - 2, 26, 24); c.fillStyle = lg(c, 0, y, 0, y + 20, [[0, '#9fc0d8'], [1, '#3a4a5a']]); c.fillRect(wx, y, 22, 20); c.fillStyle = '#f4efe6'; c.fillRect(wx + 10, y, 2, 20); c.fillRect(wx, y + 9, 22, 2); c.fillStyle = '#2a5a3a'; c.fillRect(wx - 7, y, 5, 20); });
    c.fillStyle = '#3a2a22'; c.fillRect(x + 40, top - 6, 4, 10); // the hoist beam
    c.fillStyle = '#2a3a2a'; c.fillRect(x + 32, 444, 20, 26); c.fillStyle = '#c9c2b6'; c.fillRect(x + 28, 466, 28, 4);
  }
  water(c, 470, 480, '#6f9ab8', '#517e9e');
  // a white drawbridge and bikes parked by the water
  const bx = 1000; c.fillStyle = '#f4efe6'; c.fillRect(bx - 60, 462, 120, 6); line(c, bx - 30, 462, bx - 30, 410, '#f4efe6', 4); line(c, bx + 30, 462, bx + 30, 410, '#f4efe6', 4); c.fillRect(bx - 34, 408, 68, 6); line(c, bx - 30, 412, bx - 60, 462, '#ddd6c8', 1.5); line(c, bx + 30, 412, bx + 60, 462, '#ddd6c8', 1.5);
  for (let k = 0; k < 5; k++) { const x = 400 + k * 110; c.strokeStyle = '#1d2340'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, 466, 6, 0, Math.PI * 2); c.arc(x + 20, 466, 6, 0, Math.PI * 2); c.stroke(); line(c, x, 466, x + 8, 456, '#1d2340', 1.5); line(c, x + 8, 456, x + 20, 466, '#1d2340', 1.5); line(c, x + 8, 456, x + 18, 456, k % 2 ? '#c1121f' : '#1d2340', 2); }
};

LAND.malaysia = (c, R) => {
  // a mosque with a blue dome and white minarets
  const mx = -300; box(c, mx - 80, 400, 160, 70, '#f4efe6'); for (let k = 0; k < 6; k++) arch(c, mx - 70 + k * 25, 420, 14, 40, '#3a5a8a');
  c.fillStyle = lg(c, mx - 50, 0, mx + 50, 0, [[0, '#7ab0f0'], [1, '#2a4a9a']]); c.beginPath(); c.ellipse(mx, 400, 52, 58, 0, Math.PI, 0); c.fill(); line(c, mx, 342, mx, 322, '#d4af37', 3);
  [mx - 110, mx + 110].forEach(x => { box(c, x - 8, 300, 16, 170, '#f4efe6'); c.fillStyle = '#2a4a9a'; c.beginPath(); c.ellipse(x, 300, 10, 14, 0, Math.PI, 0); c.fill(); c.fillStyle = '#d4af37'; c.fillRect(x - 10, 340, 20, 3); });
  // the Petronas Twin Towers: shiny steel, built in steps, each step folded into many points like a star
  [560, 720].forEach(x => {
    for (let k = 0; k < 7; k++) {
      const w = 74 - k * 7, y0 = 470 - k * 50, n = 8;
      for (let f = 0; f < n; f++) { c.fillStyle = f < n / 2 ? shade('#c9d0dc', 0.2 - f * 0.08) : shade('#c9d0dc', -0.1 - (f - n / 2) * 0.08); c.fillRect(x - w / 2 + f * w / n, y0 - 50, w / n + 0.5, 50); }
      c.fillStyle = 'rgba(40,60,90,.35)'; for (let y = y0 - 46; y < y0; y += 5) c.fillRect(x - w / 2, y, w, 1.6);
      c.fillStyle = '#eef2f8'; c.fillRect(x - w / 2 - 2, y0 - 52, w + 4, 3);
    }
    for (let k = 0; k < 5; k++) ell(c, x, 118 - k * 12, 9 - k * 1.4, 3, '#dfe4ec'); // the rings at the top
    line(c, x, 60, x, 4, '#e6eaf0', 3);
  });
  c.fillStyle = '#8a93a8'; c.fillRect(592, 292, 96, 8); c.fillRect(592, 302, 96, 6); wins(c, 594, 293, 92, 14, 12, 2, '#9fc0e0');
  line(c, 598, 308, 640, 352, '#8a93a8', 4); line(c, 682, 308, 640, 352, '#8a93a8', 4);
  // Menara KL: the TV tower with its round pod
  const tx = 1180; c.fillStyle = lg(c, tx - 10, 0, tx + 10, 0, [[0, '#e6eaf0'], [1, '#8a93a8']]); c.beginPath(); c.moveTo(tx - 12, 470); c.lineTo(tx - 6, 200); c.lineTo(tx + 6, 200); c.lineTo(tx + 12, 470); c.fill();
  c.fillStyle = lg(c, 0, 170, 0, 210, [[0, '#dfe4ec'], [1, '#6a7286']]); c.beginPath(); c.moveTo(tx - 30, 196); c.quadraticCurveTo(tx, 160, tx + 30, 196); c.lineTo(tx + 20, 210); c.lineTo(tx - 20, 210); c.fill();
  c.fillStyle = '#4a8ad0'; c.fillRect(tx - 26, 190, 52, 6); line(c, tx, 168, tx, 90, '#c9ced8', 2);
};

LAND.indonesia = (c, R) => {
  // rice terraces: green steps with a strip of shining water along each edge
  for (let k = 0; k < 7; k++) {
    const y = 360 + k * 18, Y = x => y + Math.sin(x * 0.005 + k) * 14;
    c.fillStyle = lg(c, 0, y - 14, 0, 480, [[0, k % 2 ? '#8cc34a' : '#a6d46a'], [1, '#5f8a2a']]); c.beginPath(); c.moveTo(-560, 480); for (let x = -560; x <= 1840; x += 30) c.lineTo(x, Y(x)); c.lineTo(1840, 480); c.fill();
    c.strokeStyle = 'rgba(200,230,255,.5)'; c.lineWidth = 2; c.beginPath(); for (let x = -560; x <= 1840; x += 30) x === -560 ? c.moveTo(x, Y(x) + 2) : c.lineTo(x, Y(x) + 2); c.stroke();
    c.strokeStyle = 'rgba(60,90,30,.35)'; c.lineWidth = 1; for (let x = -560; x <= 1840; x += 7) { const yy = Y(x) + 5; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + 1, yy + 6); c.stroke(); } // rows of rice plants
  }
  // Candi Borobudur: six square terraces carved with stories, three round terraces with rings of bell-shaped stupas, and one big stupa on top
  const x = 40;
  for (let k = 0; k < 6; k++) {
    const w = 420 - k * 46, y = 470 - k * 19;
    box(c, x - w / 2, y - 19, w, 19, k % 2 ? '#8a8070' : '#938a78');
    c.fillStyle = 'rgba(40,36,30,.35)'; for (let px = x - w / 2 + 5; px < x + w / 2 - 9; px += 11) c.fillRect(px, y - 15, 7, 9); // the carved story panels
    c.fillStyle = '#a49a88'; c.fillRect(x - w / 2, y - 19, w, 2);
    for (let px = x - w / 2 + 8; px < x + w / 2 - 4; px += 22) { c.fillStyle = '#7a7062'; c.beginPath(); c.moveTo(px - 3, y - 19); c.lineTo(px, y - 25); c.lineTo(px + 3, y - 19); c.fill(); } // little spires along the walls
  }
  c.fillStyle = 'rgba(255,240,210,.18)'; c.fillRect(x - 12, 356, 24, 114); for (let y = 362; y < 470; y += 6) { c.fillStyle = 'rgba(40,36,30,.3)'; c.fillRect(x - 12, y, 24, 1.5); } // the stair up the middle
  for (let k = 0; k < 6; k++) arch(c, x - 9, 452 - k * 19, 18, 15, '#3a342c'); // a gate on every terrace
  const stupa = (sx, y, r) => {
    c.fillStyle = lg(c, sx - r, 0, sx + r, 0, [[0, '#aca290'], [1, '#6a6256']]); c.beginPath(); c.moveTo(sx - r, y); c.quadraticCurveTo(sx - r, y - r * 1.7, sx, y - r * 1.9); c.quadraticCurveTo(sx + r, y - r * 1.7, sx + r, y); c.fill();
    c.fillStyle = 'rgba(30,26,22,.55)'; for (let j = 0; j < 3; j++) for (let i = -1; i <= 1; i++) if (j < 2 || i === 0) { const dx = i * r * 0.5 + (j % 2) * r * 0.25 - r * 0.12, dy = y - r * 0.4 - j * r * 0.45; c.beginPath(); c.moveTo(dx + sx, dy - 2.5); c.lineTo(dx + sx + 2, dy); c.lineTo(dx + sx, dy + 2.5); c.lineTo(dx + sx - 2, dy); c.fill(); } // the diamond holes
    box(c, sx - 1.5, y - r * 2.6, 3, r * 0.75, '#7a7062');
  };
  [[356, 11, 9], [340, 8, 9], [326, 6, 8]].forEach(([y, n, r], k) => { box(c, x - n * 13 - 6, y, n * 26 + 12, 6, '#9a9080'); for (let i = 0; i < n; i++) stupa(x - (n - 1) * 13 + i * 26, y, r); });
  stupa(x, 326, 26); box(c, x - 4, 258, 8, 24, '#7a7062');
  // Candi Kalasan: one tall temple on a high base, with a gate on every side, a demon-face (kala) over the door and a roof of stupas
  const kx = 1160, ks = '#7f7464';
  box(c, kx - 110, 448, 220, 22, '#8c8272'); c.fillStyle = '#a0968a'; c.fillRect(kx - 110, 448, 220, 3); for (let s = 0; s < 4; s++) { c.fillStyle = 'rgba(40,36,30,.3)'; c.fillRect(kx - 16, 452 + s * 5, 32, 1.5); } // the base and its stair
  box(c, kx - 74, 340, 148, 108, ks, 8);
  [kx - 74, kx + 52].forEach(nx => { box(c, nx, 352, 22, 92, shade(ks, -0.08)); arch(c, nx + 5, 372, 12, 34, '#3a342c'); c.fillStyle = 'rgba(255,240,210,.25)'; c.fillRect(nx, 352, 2, 92); }); // the corner niches
  box(c, kx - 32, 320, 64, 128, '#8c8272', 5); // the gate sticking out at the front
  arch(c, kx - 14, 382, 28, 66, '#2a241e');
  c.fillStyle = '#6a6052'; c.beginPath(); c.ellipse(kx, 368, 18, 12, 0, 0, Math.PI * 2); c.fill(); // the kala face over the door
  ell(c, kx - 7, 365, 3.5, 3, '#2a241e'); ell(c, kx + 7, 365, 3.5, 3, '#2a241e'); c.fillStyle = '#2a241e'; c.fillRect(kx - 8, 373, 16, 3); for (let t = -6; t <= 6; t += 4) c.fillRect(kx + t, 373, 1.5, 5);
  c.fillStyle = 'rgba(40,36,30,.35)'; [[kx - 66, 360], [kx + 40, 360]].forEach(([px, py]) => { for (let j = 0; j < 4; j++) c.fillRect(px + 4, py + j * 18 + 40, 18, 2); }); // carved bands
  for (let k = 0; k < 3; k++) { // the stepped roof, each step lined with little stupas
    const w = 150 - k * 34, y = 340 - k * 26;
    box(c, kx - w / 2, y - 22, w, 22, shade(ks, 0.04 - k * 0.04)); c.fillStyle = '#9a9080'; c.fillRect(kx - w / 2 - 4, y - 2, w + 8, 4);
    const n = 5 - k; for (let i = 0; i < n; i++) stupa(kx - w / 2 + 8 + i * (w - 16) / (n - 1), y - 22, 6);
  }
  stupa(kx, 262, 18); box(c, kx - 3, 208, 6, 14, '#6a6052');
  // a Balinese split gate: two dark stone towers, cut down the middle
  const gx = 1500; [-1, 1].forEach(sd => {
    for (let k = 0; k < 6; k++) { const w = 46 - k * 6, y = 470 - k * 22; const x0 = sd < 0 ? gx - 12 - w : gx + 12; box(c, x0, y - 22, w, 22, k % 2 ? '#5a4a42' : '#a8543e'); c.fillStyle = '#3a302a'; c.fillRect(x0, y - 22, w, 3); }
    poly(c, sd < 0 ? [[gx - 12, 338], [gx - 30, 338], [gx - 12, 300]] : [[gx + 12, 338], [gx + 30, 338], [gx + 12, 300]], '#3a302a');
  });
};

LAND.canada = (c, R) => {
  // the Château Frontenac: a brick hotel with steep green copper roofs and turrets
  const hx = -260;
  box(c, hx - 140, 360, 280, 110, '#a8543e'); wins(c, hx - 136, 370, 272, 90, 14, 4, '#ffd98a', '#e6d6c2');
  c.fillStyle = '#4f9a7a'; c.beginPath(); c.moveTo(hx - 146, 362); c.lineTo(hx - 120, 300); c.lineTo(hx + 120, 300); c.lineTo(hx + 146, 362); c.fill();
  for (let k = 0; k < 8; k++) { const dx = hx - 112 + k * 32; c.fillStyle = '#e6d6c2'; c.fillRect(dx, 322, 12, 14); poly(c, [[dx - 3, 324], [dx + 15, 324], [dx + 6, 312]], '#3f8a6a'); }
  box(c, hx - 30, 250, 60, 110, '#a8543e'); wins(c, hx - 26, 262, 52, 90, 3, 4, '#ffd98a', '#e6d6c2');
  c.fillStyle = '#4f9a7a'; c.beginPath(); c.moveTo(hx - 36, 252); c.lineTo(hx - 20, 186); c.lineTo(hx + 20, 186); c.lineTo(hx + 36, 252); c.fill(); line(c, hx, 186, hx, 164, '#3a3a3a', 2);
  [hx - 140, hx + 140].forEach(tx => { box(c, tx - 18, 330, 36, 140, '#9a4a36'); c.fillStyle = '#4f9a7a'; poly(c, [[tx - 22, 332], [tx + 22, 332], [tx, 270]], '#4f9a7a'); });
  water(c, 450, 480, '#d6ecf6', '#9fc8de');
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1; for (let k = 0; k < 30; k++) { const x = -560 + R() * 2400, y = 452 + R() * 26; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20 + R() * 40, y + (R() - 0.5) * 4); c.stroke(); } // cracks in the ice
  for (let k = 0; k < 26; k++) { const x = -540 + k * 95 + R() * 40; if (x > hx - 170 && x < hx + 170) continue; pine(c, x, 470, 80 + R() * 60, k % 2 ? '#24553a' : '#1f4a32'); poly(c, [[x, 470 - 80], [x + 10, 470 - 66], [x - 10, 470 - 66]], 'rgba(255,255,255,.8)'); }
  // a log cabin with a stone chimney and snow on the roof
  const x = 1350; box(c, x, 410, 110, 60, '#8a5a3a');
  for (let y = 414; y < 470; y += 7) { c.fillStyle = 'rgba(40,20,10,.35)'; c.fillRect(x, y, 110, 1.5); ell(c, x + 2, y + 3, 3, 3, '#b98a5a'); ell(c, x + 108, y + 3, 3, 3, '#b98a5a'); }
  box(c, x + 82, 346, 18, 64, '#8a8478'); c.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 350; y < 410; y += 8) c.fillRect(x + 82, y, 18, 1.5);
  poly(c, [[x - 14, 414], [x + 55, 368], [x + 124, 414]], '#5a3a24'); poly(c, [[x - 14, 412], [x + 55, 364], [x + 124, 412], [x + 116, 406], [x + 55, 372], [x - 6, 406]], '#f4fbff');
  c.fillStyle = '#e6d6c2'; c.fillRect(x + 16, 426, 28, 22); c.fillStyle = '#ffd98a'; c.fillRect(x + 18, 428, 24, 18); c.fillStyle = '#e6d6c2'; c.fillRect(x + 29, 428, 2, 18);
  c.fillStyle = '#4a2e1e'; c.fillRect(x + 62, 430, 20, 40);
  // a red canoe pulled up on the shore
  c.fillStyle = '#c1121f'; c.beginPath(); c.moveTo(1180, 470); c.quadraticCurveTo(1220, 480, 1270, 470); c.quadraticCurveTo(1220, 474, 1180, 470); c.fill(); line(c, 1210, 470, 1240, 462, '#8a5a2a', 2);
};

LAND.mexico = (c, R) => {
  // El Castillo at Chichén Itzá: nine terraces with carved panels, a steep stair with snake heads, and the temple on top
  const x = 640;
  for (let k = 0; k < 9; k++) {
    const w = 520 - k * 50, y = 470 - k * 28;
    c.fillStyle = lg(c, x - w / 2, 0, x + w / 2, 0, [[0, '#ddc89e'], [1, '#9a845a']]); c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2 + 6, y - 28); c.lineTo(x + w / 2 - 6, y - 28); c.lineTo(x + w / 2, y); c.fill();
    c.fillStyle = 'rgba(70,50,30,.28)'; for (let px = x - w / 2 + 12; px < x + w / 2 - 20; px += 22) c.fillRect(px, y - 22, 12, 14);
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x - w / 2 + 6, y - 28, w - 12, 2);
  }
  c.fillStyle = lg(c, x - 30, 0, x + 30, 0, [[0, '#c9b48a'], [1, '#a8936a']]); c.beginPath(); c.moveTo(x - 34, 470); c.lineTo(x - 22, 240); c.lineTo(x + 22, 240); c.lineTo(x + 34, 470); c.fill();
  c.fillStyle = 'rgba(60,44,26,.35)'; for (let y = 246; y < 470; y += 6) { const t = (y - 240) / 230, hw = 22 + t * 12; c.fillRect(x - hw, y, hw * 2, 1.5); }
  [-1, 1].forEach(sd => { c.fillStyle = '#9a845a'; c.beginPath(); c.moveTo(x + sd * 34, 470); c.lineTo(x + sd * 22, 240); c.lineTo(x + sd * 26, 240); c.lineTo(x + sd * 40, 470); c.fill(); ell(c, x + sd * 40, 464, 12, 8, '#8a7448'); ell(c, x + sd * 46, 466, 2, 2, '#2a1e12'); }); // the serpent heads
  box(c, x - 64, 186, 128, 56, '#c9b48a'); c.fillStyle = '#9a845a'; c.fillRect(x - 68, 182, 136, 10);
  [-34, 0, 34].forEach(dx => { c.fillStyle = '#2a1e12'; c.fillRect(x + dx - 9, 206, 18, 36); }); c.fillStyle = '#b5a07a'; c.fillRect(x - 6, 206, 3, 36); c.fillRect(x + 3, 206, 3, 36);
  // little painted houses
  const cols = ['#ff7aa8', '#4cc9f0', '#f4b41a', '#2a9d58'];
  [-520, -430, 1130, 1220].forEach((hx, k) => { box(c, hx, 420, 80, 50, cols[k]); c.fillStyle = shade(cols[k], 0.5); c.fillRect(hx - 2, 416, 84, 6); c.fillStyle = '#5a3a2a'; c.fillRect(hx + 30, 440, 18, 30); c.fillStyle = '#1d3f8a'; c.fillRect(hx + 8, 432, 14, 14); c.fillRect(hx + 58, 432, 14, 14); });
  // agave plants
  [-330, 1060, 1330].forEach(ax => { for (let k = -4; k <= 4; k++) { c.fillStyle = k % 2 ? '#5f8a7a' : '#7aa898'; c.beginPath(); c.moveTo(ax - 4, 476); c.lineTo(ax + k * 9, 476 - 34 + Math.abs(k) * 4); c.lineTo(ax + 4, 476); c.fill(); } });
};

LAND.argentina = (c, R) => {
  skyline(c, R, -560, 1840, 470, 40, 160, '#c9bfb2');
  // La Boca: houses made of painted metal sheets, with balconies
  const cols = ['#e63946', '#f4b41a', '#2a6fdb', '#2a9d58', '#ff8fab', '#74acdf'];
  for (let k = 0; k < 6; k++) {
    const hx = -440 + k * 72, col = cols[k]; box(c, hx, 392, 68, 78, col);
    c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 1; for (let x = hx + 3; x < hx + 68; x += 4) { c.beginPath(); c.moveTo(x, 392); c.lineTo(x, 470); c.stroke(); } // the ribbed metal
    poly(c, [[hx - 4, 394], [hx + 34, 374], [hx + 72, 394]], '#5a5f68');
    c.fillStyle = cols[(k + 2) % 6]; c.fillRect(hx + 12, 408, 16, 20); c.fillRect(hx + 40, 408, 16, 20); c.fillStyle = '#2a3a4a'; c.fillRect(hx + 14, 410, 12, 16); c.fillRect(hx + 42, 410, 12, 16);
    c.fillStyle = cols[(k + 3) % 6]; c.fillRect(hx + 4, 430, 60, 3); for (let b = hx + 6; b < hx + 64; b += 5) c.fillRect(b, 430, 1.5, 10); // the balcony rail
    c.fillStyle = shade(col, -0.45); c.fillRect(hx + 26, 448, 16, 22);
  }
  // the Casa Rosada: the pink palace with arches and columns
  const px = 860; box(c, px - 150, 380, 300, 90, '#e8a0a0'); c.fillStyle = '#f4c4c0'; c.fillRect(px - 154, 376, 308, 8); c.fillRect(px - 150, 422, 300, 4);
  for (let k = 0; k < 11; k++) { arch(c, px - 140 + k * 26, 430, 14, 36, '#8a4a4a'); arch(c, px - 140 + k * 26, 390, 14, 26, '#a85a5a'); c.fillStyle = '#f4d4d0'; c.fillRect(px - 145 + k * 26, 386, 3, 84); }
  box(c, px - 34, 346, 68, 34, '#e8a0a0'); arch(c, px - 18, 432, 36, 38, '#5a2a2a'); c.fillStyle = '#f4c4c0'; c.beginPath(); c.moveTo(px - 40, 348); c.lineTo(px, 326); c.lineTo(px + 40, 348); c.fill();
  // the Obelisco, with its single little window near the top
  const x = 1300; c.fillStyle = lg(c, x - 20, 0, x + 20, 0, [[0, '#ffffff'], [0.6, '#dcd6ca'], [1, '#a8a094']]); c.beginPath(); c.moveTo(x - 20, 470); c.lineTo(x - 12, 120); c.lineTo(x, 96); c.lineTo(x + 12, 120); c.lineTo(x + 20, 470); c.fill();
  c.fillStyle = '#3a3a3a'; c.fillRect(x - 3, 126, 6, 8); c.fillStyle = '#c9c2b6'; c.fillRect(x - 30, 462, 60, 10); c.strokeStyle = 'rgba(0,0,0,.1)'; c.lineWidth = 1; for (let y = 160; y < 470; y += 30) { c.beginPath(); c.moveTo(x - 18, y); c.lineTo(x + 18, y); c.stroke(); }
};

const horseshoe = (c, x, y, w, h, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x + w * 0.1, y + h); c.lineTo(x + w * 0.1, y + w * 0.55); c.arc(x + w / 2, y + w * 0.5, w * 0.5, Math.PI * 0.85, Math.PI * 0.15); c.lineTo(x + w * 0.9, y + h); c.fill(); };
LAND.morocco = (c, R) => {
  // clay houses: flat roofs with stepped edges, horseshoe-arch doors, green tiles and wooden window screens
  const cols = ['#c98a5a', '#d49a68', '#b97a4a', '#dca878'];
  for (let k = 0; k < 12; k++) {
    const x = -540 + k * 200 + R() * 40, h = 60 + R() * 60, col = cols[k % 4]; if ((x > 1240 && x < 1400) || (x > 250 && x < 1010)) continue;
    box(c, x, 470 - h, 120, h, col, 10);
    for (let m = 0; m < 8; m++) { c.fillStyle = col; c.fillRect(x + m * 16, 470 - h - 7, 9, 7); }
    c.fillStyle = '#2a8a5a'; c.fillRect(x + 8, 470 - h + 10, 104, 4); for (let t = x + 8; t < x + 112; t += 6) { c.fillStyle = t % 12 < 6 ? '#3aaa7a' : '#1f6a4a'; c.fillRect(t, 470 - h + 14, 6, 3); }
    horseshoe(c, x + 46, 470 - 40, 28, 40, '#4a2a1a'); c.strokeStyle = '#f4e6cc'; c.lineWidth = 2; c.beginPath(); c.arc(x + 60, 470 - 26, 14, Math.PI * 0.85, Math.PI * 0.15); c.stroke();
    [x + 12, x + 90].forEach(wx => { c.fillStyle = '#6a3a22'; c.fillRect(wx, 470 - h + 24, 18, 22); c.strokeStyle = 'rgba(255,220,170,.5)'; c.lineWidth = 0.8; for (let g = 3; g < 18; g += 4) { c.beginPath(); c.moveTo(wx + g, 470 - h + 24); c.lineTo(wx + g, 470 - h + 46); c.stroke(); } });
  }
  // striped market awnings
  [[-160, '#e63946'], [-60, '#2a6fdb'], [40, '#f4b41a']].forEach(([x, col]) => { for (let s = 0; s < 6; s++) { c.fillStyle = s % 2 ? '#f4efe6' : col; poly(c, [[x + s * 14, 440], [x + s * 14 + 14, 440], [x + s * 16 + 18, 456], [x + s * 16 + 2, 456]], c.fillStyle); } line(c, x + 2, 456, x + 2, 476, '#5a3a22', 2); line(c, x + 98, 456, x + 98, 476, '#5a3a22', 2); });
  // the Hassan II Mosque: a long prayer hall of white marble with rows of horseshoe arches and green-tiled roofs,
  // and the tallest minaret in the world, covered in green zellige tiles, with a golden lantern on top
  const hx = 620, zel = (zx, zy, zw, zh) => { // a panel of zellige: green and white diamonds
    c.fillStyle = '#1f7a5a'; c.fillRect(zx, zy, zw, zh);
    c.save(); c.beginPath(); c.rect(zx, zy, zw, zh); c.clip(); c.fillStyle = '#e8f2ea';
    for (let yy = zy; yy < zy + zh + 6; yy += 6) for (let xx = zx + ((yy - zy) / 6 % 2) * 3; xx < zx + zw + 6; xx += 6) { c.beginPath(); c.moveTo(xx, yy - 2); c.lineTo(xx + 1.6, yy); c.lineTo(xx, yy + 2); c.lineTo(xx - 1.6, yy); c.fill(); }
    c.restore(); c.strokeStyle = '#c9a23a'; c.lineWidth = 1.5; c.strokeRect(zx, zy, zw, zh);
  };
  box(c, hx - 330, 456, 660, 14, '#ece4d4'); c.fillStyle = '#d6ccb8'; c.fillRect(hx - 330, 456, 660, 2); // the marble square
  box(c, hx - 280, 380, 560, 76, '#f2ebdc');
  for (let k = 0; k < 15; k++) { const ax = hx - 268 + k * 36.5; horseshoe(c, ax, 398, 22, 58, '#3a5a4a'); c.strokeStyle = '#c9a23a'; c.lineWidth = 1.2; c.beginPath(); c.arc(ax + 11, 409, 11, Math.PI * 0.85, Math.PI * 0.15); c.stroke(); c.fillStyle = '#e6dcc6'; c.fillRect(ax + 25, 396, 5, 60); }
  c.fillStyle = '#c9b48a'; c.fillRect(hx - 280, 384, 560, 6); c.fillStyle = '#1f7a5a'; for (let t = hx - 280; t < hx + 280; t += 8) c.fillRect(t, 386, 4, 2); // a carved band with green tiles
  const roof = (rx, rw, ry, rh) => { // a green-tiled hip roof
    c.fillStyle = lg(c, rx - rw / 2, 0, rx + rw / 2, 0, [[0, '#3aa07a'], [0.5, '#1f7a5a'], [1, '#125040']]); c.beginPath(); c.moveTo(rx - rw / 2, ry); c.lineTo(rx - rw * 0.2, ry - rh); c.lineTo(rx + rw * 0.2, ry - rh); c.lineTo(rx + rw / 2, ry); c.fill();
    c.strokeStyle = 'rgba(0,30,20,.35)'; c.lineWidth = 0.8; for (let yy = ry - 3; yy > ry - rh; yy -= 3.5) { const u = (ry - yy) / rh, hw = rw / 2 - (rw * 0.3) * u; c.beginPath(); c.moveTo(rx - hw, yy); c.lineTo(rx + hw, yy); c.stroke(); }
  };
  roof(hx - 170, 200, 380, 22); roof(hx + 170, 200, 380, 22); box(c, hx - 90, 346, 180, 34, '#f2ebdc'); for (let k = 0; k < 6; k++) horseshoe(c, hx - 80 + k * 28, 352, 16, 26, '#3a5a4a'); roof(hx, 220, 346, 36);
  line(c, hx, 310, hx, 296, '#d4af37', 2); ell(c, hx, 302, 3, 3, '#e6c24a');
  const mx = hx + 330, top = 40; // the minaret
  box(c, mx - 30, top + 40, 60, 470 - top - 40, '#efe6d2', 8);
  for (let y = top + 70; y < 440; y += 90) { zel(mx - 22, y, 44, 60); horseshoe(c, mx - 9, y + 12, 18, 40, 'rgba(20,40,30,.55)'); }
  c.fillStyle = '#c9a23a'; for (let y = top + 62; y < 450; y += 90) c.fillRect(mx - 30, y, 60, 3);
  for (let m = 0; m < 5; m++) { c.fillStyle = '#efe6d2'; c.fillRect(mx - 30 + m * 13, top + 30, 8, 10); } // battlements
  box(c, mx - 15, top, 30, 32, '#efe6d2'); zel(mx - 10, top + 6, 20, 22);
  c.fillStyle = '#1f7a5a'; c.beginPath(); c.ellipse(mx, top, 15, 12, 0, Math.PI, 0); c.fill();
  line(c, mx, top - 12, mx, top - 52, '#d4af37', 2); [top - 20, top - 31, top - 40].forEach((y, k) => ell(c, mx, y, 5.5 - k * 1.2, 5.5 - k * 1.2, '#e6c24a'));
  // the Koutoubia minaret: carved stone panels, a band of turquoise tiles, battlements, and a lantern with three golden balls
  const x = 1320; box(c, x - 34, 160, 68, 310, '#d9a878', 8);
  [[200, 60], [280, 70], [370, 70]].forEach(([y, h]) => { c.strokeStyle = 'rgba(110,60,30,.6)'; c.lineWidth = 2; c.strokeRect(x - 24, y, 48, h);
    for (let k = 0; k < 3; k++) horseshoe(c, x - 22 + k * 16, y + 8, 12, h - 16, 'rgba(110,60,30,.35)');
    c.strokeStyle = 'rgba(110,60,30,.3)'; c.lineWidth = 1; for (let dx = -24; dx < 24; dx += 8) { c.beginPath(); c.moveTo(x + dx, y); c.lineTo(x + dx + 8, y + 8); c.lineTo(x + dx + 16, y); c.stroke(); } });
  c.fillStyle = '#1f9a8a'; c.fillRect(x - 34, 164, 68, 10); for (let t = x - 34; t < x + 34; t += 6) { c.fillStyle = '#f4efe6'; c.fillRect(t + 2, 167, 2, 4); }
  for (let m = 0; m < 5; m++) { c.fillStyle = '#d9a878'; c.fillRect(x - 34 + m * 14, 150, 9, 10); }
  box(c, x - 16, 112, 32, 40, '#d9a878'); horseshoe(c, x - 8, 120, 16, 24, '#6a3a22'); poly(c, [[x - 18, 114], [x + 18, 114], [x, 96]], '#2a8a5a');
  line(c, x, 96, x, 52, '#d4af37', 2); [88, 76, 66].forEach((y, k) => ell(c, x, y, 6 - k * 1.2, 6 - k * 1.2, '#e6c24a'));
};

LAND.egypt = (c, R) => {
  // ruined temple columns on the left
  for (let k = 0; k < 6; k++) { const x = -520 + k * 40, h = k % 3 === 2 ? 50 : 110; box(c, x, 470 - h, 20, h, '#d6b47a'); c.fillStyle = 'rgba(100,70,30,.25)'; for (let y = 470 - h + 6; y < 470; y += 12) c.fillRect(x, y, 20, 1.5); if (h > 60) { c.fillStyle = '#c9a060'; c.fillRect(x - 5, 470 - h - 8, 30, 8); } }
  c.fillStyle = '#c9a060'; c.fillRect(-525, 352, 150, 10);
  // the three pyramids: rows of stone blocks, a sunny side and a shady side; the middle one keeps its smooth white tip
  [[260, 180, 150], [1150, 230, 220], [700, 320, 300]].forEach(([x, w, h], n) => {
    poly(c, [[x - w, 470], [x, 470 - h], [x + w * 0.25, 470]], '#e3bf80'); poly(c, [[x + w * 0.25, 470], [x, 470 - h], [x + w, 470]], '#b98e50');
    for (let y = 470 - h + 8; y < 470; y += 8) { const t = (y - (470 - h)) / h; c.strokeStyle = 'rgba(110,70,30,.25)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - w * t, y); c.lineTo(x + w * t, y); c.stroke();
      c.strokeStyle = 'rgba(110,70,30,.15)'; for (let bx = x - w * t + ((y / 8) % 2) * 6; bx < x + w * t; bx += 12) { c.beginPath(); c.moveTo(bx, y); c.lineTo(bx, y - 8); c.stroke(); } }
    if (n === 1) { poly(c, [[x - w * 0.18, 470 - h * 0.82], [x, 470 - h], [x + w * 0.18, 470 - h * 0.82]], '#f2e6cc'); poly(c, [[x + w * 0.05, 470 - h * 0.82], [x, 470 - h], [x + w * 0.18, 470 - h * 0.82]], '#d6c4a0'); }
  });
  [[930, 50, 40], [1000, 40, 32], [1060, 34, 26]].forEach(([x, w, h]) => { poly(c, [[x - w, 470], [x, 470 - h], [x + w * 0.25, 470]], '#dcb878'); poly(c, [[x + w * 0.25, 470], [x, 470 - h], [x + w, 470]], '#b08850'); }); // the small queens' pyramids
  // the Sphinx: a lion's body with its paws stretched out, wearing the striped royal headdress
  const x = -300; c.fillStyle = lg(c, 0, 410, 0, 470, [[0, '#d6b070'], [1, '#a8824a']]);
  c.beginPath(); c.moveTo(x, 470); c.lineTo(x + 6, 432); c.quadraticCurveTo(x + 60, 418, x + 140, 424); c.lineTo(x + 150, 470); c.fill();
  c.fillRect(x + 140, 452, 70, 18); c.fillStyle = 'rgba(80,50,20,.3)'; c.fillRect(x + 140, 460, 70, 2);
  c.fillStyle = '#c9a060'; c.beginPath(); c.moveTo(x + 128, 446); c.lineTo(x + 130, 400); c.quadraticCurveTo(x + 152, 378, x + 176, 400); c.lineTo(x + 180, 446); c.fill(); // the headdress
  c.strokeStyle = 'rgba(80,50,20,.35)'; c.lineWidth = 2; for (let y = 404; y < 446; y += 6) { c.beginPath(); c.moveTo(x + 130, y); c.lineTo(x + 142, y); c.moveTo(x + 166, y); c.lineTo(x + 178, y); c.stroke(); }
  box(c, x + 140, 398, 28, 34, '#d6b070'); ell(c, x + 148, 410, 3, 2, '#5a3e22'); ell(c, x + 160, 410, 3, 2, '#5a3e22'); c.fillStyle = '#a8824a'; c.fillRect(x + 152, 414, 4, 8); c.fillRect(x + 148, 424, 12, 2);
  // an obelisk covered in carvings
  const ox = 1420; c.fillStyle = lg(c, ox - 10, 0, ox + 10, 0, [[0, '#d6a878'], [1, '#9a6a42']]); c.beginPath(); c.moveTo(ox - 11, 470); c.lineTo(ox - 7, 280); c.lineTo(ox, 266); c.lineTo(ox + 7, 280); c.lineTo(ox + 11, 470); c.fill();
  c.fillStyle = 'rgba(70,40,20,.45)'; for (let y = 290; y < 460; y += 9) c.fillRect(ox - 3, y, 6, R() < 0.5 ? 4 : 2);
};

LAND.italy = (c, R) => {
  // Florence's cathedral: striped marble front and the big red-brick dome with white ribs
  const fx = -330;
  box(c, fx - 70, 380, 140, 90, '#f2ece0'); c.fillStyle = '#3f7a5a'; for (let k = 0; k < 6; k++) c.fillRect(fx - 66 + k * 26, 384, 4, 86); c.fillStyle = '#c98a7a'; c.fillRect(fx - 70, 420, 140, 4);
  c.fillStyle = '#f2ece0'; c.fillRect(fx - 50, 330, 100, 52); c.fillStyle = '#3f7a5a'; for (let k = 0; k < 5; k++) c.fillRect(fx - 46 + k * 22, 334, 3, 48);
  c.fillStyle = lg(c, fx - 60, 0, fx + 60, 0, [[0, '#d0704a'], [1, '#8a3a22']]); c.beginPath(); c.moveTo(fx - 58, 330); c.quadraticCurveTo(fx - 56, 250, fx, 240); c.quadraticCurveTo(fx + 56, 250, fx + 58, 330); c.fill();
  c.strokeStyle = '#f2ece0'; c.lineWidth = 2.5; [-30, 0, 30].forEach(dx => { c.beginPath(); c.moveTo(fx + dx * 1.8, 330); c.quadraticCurveTo(fx + dx * 1.4, 270, fx + dx * 0.12, 242); c.stroke(); });
  box(c, fx - 8, 222, 16, 20, '#f2ece0'); poly(c, [[fx - 8, 222], [fx + 8, 222], [fx, 206]], '#c9c2b6'); ell(c, fx, 204, 3, 3, '#d4af37');
  // the Colosseum: three rows of arches with columns between them, a top wall with square windows, one side broken away
  const x0 = 300, w = 680, top = x => 300 + (x > x0 + w * 0.55 ? (x - x0 - w * 0.55) * 0.5 : 0);
  c.fillStyle = '#b9986a'; c.beginPath(); c.moveTo(x0 + 20, 470); c.lineTo(x0 + 20, 330); c.lineTo(x0 + w - 20, 360); c.lineTo(x0 + w - 20, 470); c.fill(); // the inner ring, showing through the gap
  c.fillStyle = lg(c, x0, 0, x0 + w, 0, [[0, '#eed4a4'], [0.6, '#d6b98a'], [1, '#a8885a']]); c.beginPath(); c.moveTo(x0, 470); c.lineTo(x0, 300);
  for (let x = x0; x <= x0 + w; x += 20) c.lineTo(x, top(x) + (x > x0 + w * 0.55 ? (R() - 0.5) * 10 : 0)); c.lineTo(x0 + w, 470); c.fill();
  for (let r = 0; r < 3; r++) for (let x = x0 + 10; x < x0 + w - 30; x += 40) {
    const y = 340 + r * 44; if (y < top(x + 20) + 6) continue;
    arch(c, x + 6, y, 24, 36, '#5a3e26'); arch(c, x + 8, y + 2, 20, 34, 'rgba(30,20,12,.5)');
    c.fillStyle = 'rgba(255,240,210,.45)'; c.fillRect(x, y, 4, 40); c.fillStyle = 'rgba(80,60,30,.25)'; c.fillRect(x + 3, y, 2, 40);
  }
  for (let r = 0; r < 3; r++) { c.fillStyle = 'rgba(80,60,30,.35)'; c.fillRect(x0, 336 + r * 44, w * (r ? 1 : 0.55), 3); }
  for (let x = x0 + 18; x < x0 + w * 0.55; x += 40) { c.fillStyle = '#7a5a3a'; c.fillRect(x, 312, 10, 12); }
  // the Leaning Tower of Pisa: six rings of little arches with columns, and the bell room on top
  c.save(); c.translate(1400, 470); c.rotate(0.09);
  for (let k = 0; k < 7; k++) { const y = -k * 38 - 38; c.fillStyle = lg(c, -34, 0, 34, 0, [[0, '#fbf6ea'], [0.6, '#e6dcc4'], [1, '#b9ae96']]); c.fillRect(-34, y, 68, 38);
    for (let a = -30; a < 30; a += 10) { arch(c, a + 1, y + 6, 8, 26, k ? 'rgba(90,70,50,.45)' : 'rgba(90,70,50,.25)'); c.fillStyle = '#fffaf0'; c.fillRect(a - 0.5, y + 4, 1.5, 30); }
    c.fillStyle = '#d6ccb4'; c.fillRect(-36, y, 72, 3); }
  c.fillStyle = '#efe6d0'; c.fillRect(-24, -296, 48, 30); for (let a = -20; a < 20; a += 10) arch(c, a + 1, -290, 8, 22, 'rgba(90,70,50,.5)'); c.fillStyle = '#d6ccb4'; c.fillRect(-26, -298, 52, 3);
  c.restore();
};

LAND.france = (c, R) => {
  // Paris apartment blocks: cream stone, iron balconies, grey slate roofs with little windows and chimney pots
  const haus = (x, w) => {
    box(c, x, 380, w, 90, '#efe2c8'); c.fillStyle = '#d9c8a8'; c.fillRect(x, 452, w, 18);
    wins(c, x + 4, 386, w - 8, 64, Math.round(w / 22), 3, '#3a4a5a', '#fff6e6');
    [404, 446].forEach(y => { c.fillStyle = '#2a2a30'; c.fillRect(x + 2, y, w - 4, 2); for (let b = x + 4; b < x + w - 4; b += 4) c.fillRect(b, y - 7, 1, 7); });
    c.fillStyle = lg(c, 0, 340, 0, 380, [[0, '#7a8494'], [1, '#4f5866']]); c.beginPath(); c.moveTo(x - 2, 380); c.lineTo(x + 10, 344); c.lineTo(x + w - 10, 344); c.lineTo(x + w + 2, 380); c.fill();
    for (let d = x + 16; d < x + w - 20; d += 28) { box(c, d, 352, 12, 16, '#efe2c8'); c.fillStyle = '#3a4a5a'; c.fillRect(d + 3, 356, 6, 10); poly(c, [[d - 2, 352], [d + 14, 352], [d + 6, 344]], '#4f5866'); }
    for (let ch = x + 10; ch < x + w; ch += 46) { box(c, ch, 330, 10, 14, '#b9776a'); c.fillStyle = '#8a5a4a'; c.fillRect(ch + 2, 326, 2, 4); c.fillRect(ch + 6, 326, 2, 4); }
  };
  haus(-540, 150); haus(-380, 130); haus(-240, 150); haus(940, 140); haus(1090, 120);
  // the Arc de Triomphe
  const ax = 1300; box(c, ax - 50, 380, 100, 90, '#e6d6b8', 8); arch(c, ax - 20, 410, 40, 60, '#4a3e2e'); c.fillStyle = '#d6c4a2'; c.fillRect(ax - 54, 380, 108, 10); c.fillRect(ax - 50, 398, 100, 3);
  c.fillStyle = 'rgba(90,70,40,.25)'; c.fillRect(ax - 44, 412, 18, 30); c.fillRect(ax + 26, 412, 18, 30);
  // the Eiffel Tower: four curved iron legs with criss-cross bracing, three platforms, and the antenna
  const x = 640, T = -60, halfW = y => { const k = (y - T) / (470 - T); return 8 + k * k * 162; };
  const iron = '#6a4a36';
  [[-1], [1]].forEach(([sd]) => {
    c.strokeStyle = iron; c.lineWidth = 5; c.beginPath(); for (let y = T + 40; y <= 470; y += 6) { const hx = x + sd * halfW(y); y === T + 40 ? c.moveTo(hx, y) : c.lineTo(hx, y); } c.stroke(); // outer edge
    c.lineWidth = 3; c.beginPath(); for (let y = 330; y <= 470; y += 6) { const hx = x + sd * (halfW(y) - 30 - (y - 330) * 0.25); y === 330 ? c.moveTo(hx, y) : c.lineTo(hx, y); } c.stroke(); // inner edge of the leg
  });
  c.strokeStyle = 'rgba(106,74,54,.75)'; c.lineWidth = 1;
  for (let y = T + 40; y < 460; y += 14) { const a = halfW(y), b = halfW(y + 14); c.beginPath(); c.moveTo(x - a, y); c.lineTo(x + b, y + 14); c.moveTo(x + a, y); c.lineTo(x - b, y + 14); c.moveTo(x - a, y); c.lineTo(x + a, y); c.stroke(); } // the lattice
  c.fillStyle = iron; c.beginPath(); c.moveTo(x - halfW(330) + 10, 470); c.quadraticCurveTo(x, 360, x + halfW(330) - 10, 470); c.lineTo(x + halfW(330) - 22, 470); c.quadraticCurveTo(x, 380, x - halfW(330) + 22, 470); c.fill(); // the big arch under the first floor
  [[330, 4], [200, 3], [T + 40, 2]].forEach(([y, s]) => { const hw = halfW(y) + 10; c.fillStyle = '#5a3e2c'; c.fillRect(x - hw, y - 5 * s / 2, hw * 2, 5 * s / 1.5); c.fillStyle = 'rgba(255,220,160,.35)'; for (let px = x - hw + 4; px < x + hw - 4; px += 6) c.fillRect(px, y - 2, 3, 2); });
  box(c, x - 7, T + 4, 14, 36, '#5a3e2c'); line(c, x, T + 4, x, T - 26, '#5a3e2c', 2.5);
};

LAND.sweden = (c, R) => {
  for (let k = 0; k < 22; k++) pine(c, -540 + k * 110 + R() * 40, 460, 70 + R() * 50, '#13281e');
  // a white wooden church with a tall black spire
  const ch = 900; box(c, ch - 60, 400, 120, 70, '#e6ecf0'); poly(c, [[ch - 66, 402], [ch, 366], [ch + 66, 402]], '#2a2e36');
  for (let k = 0; k < 3; k++) arch(c, ch - 40 + k * 30, 420, 14, 26, '#ffd98a');
  box(c, ch - 18, 300, 36, 100, '#e6ecf0'); arch(c, ch - 7, 320, 14, 22, '#2a2e36'); poly(c, [[ch - 22, 302], [ch + 22, 302], [ch, 200]], '#1f2228'); line(c, ch, 200, ch, 180, '#d4af37', 2); line(c, ch - 6, 188, ch + 6, 188, '#d4af37', 2);
  // red Falu cottages: wooden boards, white corners and window frames, lit windows, snowy roofs and a porch
  [-300, 1200, 1420].forEach(x => {
    box(c, x, 414, 124, 56, '#a3271f'); c.strokeStyle = 'rgba(40,0,0,.35)'; c.lineWidth = 1; for (let b = x + 4; b < x + 124; b += 5) { c.beginPath(); c.moveTo(b, 414); c.lineTo(b, 470); c.stroke(); }
    c.fillStyle = '#f4f4f0'; c.fillRect(x, 414, 4, 56); c.fillRect(x + 120, 414, 4, 56);
    poly(c, [[x - 12, 416], [x + 62, 374], [x + 136, 416]], '#3a3a40'); poly(c, [[x - 12, 414], [x + 62, 370], [x + 136, 414], [x + 128, 410], [x + 62, 378], [x - 4, 410]], '#f4fbff');
    box(c, x + 86, 360, 14, 26, '#5a5a60'); c.fillStyle = '#f4fbff'; c.fillRect(x + 84, 358, 18, 4);
    [x + 14, x + 84].forEach(wx => { c.fillStyle = '#f4f4f0'; c.fillRect(wx - 3, 426, 28, 24); c.fillStyle = rg(c, wx + 11, 438, 2, 20, [[0, '#ffe8a8'], [1, '#e09a3a']]); c.fillRect(wx, 429, 22, 18); c.fillStyle = '#f4f4f0'; c.fillRect(wx + 10, 429, 2, 18); c.fillRect(wx, 437, 22, 2); });
    c.fillStyle = '#f4f4f0'; c.fillRect(x + 48, 426, 26, 44); c.fillStyle = '#6a1a14'; c.fillRect(x + 51, 430, 20, 40); poly(c, [[x + 44, 428], [x + 61, 416], [x + 78, 428]], '#f4f4f0');
  });
  water(c, 470, 480, '#2f5a6a', '#1d3a4a');
};

LAND.australia = (c, R) => {
  water(c, 450, 480, '#4f9fd0', '#2f6f9a');
  // the Harbour Bridge: a steel arch made of two curves joined by criss-cross bars, the road hanging below, and stone towers at each end
  const A = 900, B = 1700, top = u => 440 - 4 * u * (1 - u) * 260, bot = u => 440 - 4 * u * (1 - u) * 210;
  c.strokeStyle = '#5f6a76'; c.lineWidth = 5;
  [top, bot].forEach(f => { c.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, x = A + u * (B - A); i ? c.lineTo(x, f(u)) : c.moveTo(x, f(u)); } c.stroke(); });
  c.lineWidth = 1.6; for (let i = 0; i < 40; i++) { const u = i / 40, v = (i + 1) / 40, x1 = A + u * (B - A), x2 = A + v * (B - A); c.beginPath(); c.moveTo(x1, top(u)); c.lineTo(x2, bot(v)); c.moveTo(x1, bot(u)); c.lineTo(x2, top(v)); c.moveTo(x1, top(u)); c.lineTo(x1, bot(u)); c.stroke(); }
  c.fillStyle = '#5f6a76'; c.fillRect(A - 40, 396, B - A + 80, 10); c.fillStyle = '#4a5460'; c.fillRect(A - 40, 406, B - A + 80, 4);
  c.lineWidth = 1.2; for (let i = 2; i < 39; i += 2) { const u = i / 40, x = A + u * (B - A), y = bot(u); if (y < 396) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, 396); c.stroke(); } }
  [A - 10, B + 10].forEach(x => { box(c, x - 26, 330, 52, 120, '#c9b49a', 6); c.fillStyle = '#b5a086'; c.fillRect(x - 28, 330, 56, 8); arch(c, x - 10, 350, 20, 40, '#8a7a64'); c.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 340; y < 450; y += 10) c.fillRect(x - 26, y, 52, 1); });
  // the Opera House: white shells covered in tiles, glass in front, on a big stone base with steps
  const x0 = 120; box(c, x0 - 60, 436, 440, 24, '#c9a880'); for (let s = 0; s < 4; s++) { c.fillStyle = s % 2 ? '#b99870' : '#d6b890'; c.fillRect(x0 - 60 + s * 8, 446 + s * 4, 440 - s * 16, 4); }
  [[0, 120, 70], [80, 156, 92], [170, 132, 80], [250, 100, 62], [300, 70, 44]].forEach(([dx, h, w], k) => {
    const bx = x0 + dx;
    c.fillStyle = lg(c, 0, 436 - h, 0, 436, [[0, '#7a6a5a'], [1, '#3a3028']]); c.beginPath(); c.moveTo(bx + w * 0.12, 438); c.lineTo(bx + w * 0.55, 438 - h * 0.45); c.lineTo(bx + w * 0.9, 438); c.fill(); // the glass under each shell
    c.fillStyle = lg(c, bx, 0, bx + w, 0, [[0, '#ffffff'], [0.6, '#f2eee4'], [1, '#c9c4b8']]); c.beginPath(); c.moveTo(bx, 438); c.quadraticCurveTo(bx + w * 0.2, 438 - h, bx + w, 438 - h * 0.9); c.quadraticCurveTo(bx + w * 0.7, 438 - h * 0.4, bx + w * 0.9, 438); c.quadraticCurveTo(bx + w * 0.45, 438 - h * 0.55, bx, 438); c.fill();
    c.strokeStyle = 'rgba(150,140,120,.45)'; c.lineWidth = 0.8; for (let t = 0.15; t < 1; t += 0.12) { c.beginPath(); c.moveTo(bx + w * t * 0.3, 438 - h * t * 0.5); c.quadraticCurveTo(bx + w * (0.2 + t * 0.3), 438 - h * (0.4 + t * 0.5), bx + w * (0.4 + t * 0.6), 438 - h * 0.9 * t); c.stroke(); } // tile lines
  });
  // a green-and-cream Sydney ferry
  const fx = 700; c.fillStyle = '#1f6a3a'; c.beginPath(); c.moveTo(fx - 60, 456); c.lineTo(fx + 66, 456); c.lineTo(fx + 56, 468); c.lineTo(fx - 52, 468); c.fill();
  box(c, fx - 46, 440, 92, 16, '#f2e6c8'); wins(c, fx - 44, 442, 88, 12, 10, 1, '#2a3a4a'); box(c, fx - 30, 430, 60, 10, '#f2e6c8'); c.fillStyle = '#1f6a3a'; c.fillRect(fx - 4, 420, 8, 10);
};
for (const k in LAYERS) delete LAYERS[k]; // in case a picture was painted before the detailed buildings were ready

// ----- Singapore: Gardens by the Bay on the stage itself, a Supertree holding up every platform -----
function supertree(c, x, base, top, w, t) {
  const h = base - top, neck = top + Math.min(70, h * 0.35);
  // the trunk, flaring out into the canopy at the top
  c.fillStyle = lg(c, x - 11, 0, x + 11, 0, [[0, '#7a5a8a'], [1, '#3f2a4f']]);
  c.beginPath(); c.moveTo(x - 11, base); c.lineTo(x - 6, neck); c.lineTo(x - w / 2, top + 6); c.lineTo(x + w / 2, top + 6); c.lineTo(x + 6, neck); c.lineTo(x + 11, base); c.fill();
  for (let i = -5; i <= 5; i++) line(c, x + i * 1.1, neck, x + i * w / 10.5, top + 6, 'rgba(255,170,90,.75)', 1.6); // the steel ribs
  // the vertical garden of ferns and flowers growing up the trunk
  for (let y = neck + 4; y < base - 4; y += 5) for (let j = 0; j < 3; j++) {
    const s = Math.sin(y * 12.9898 + j * 78.233 + x) * 43758.5453, r = s - Math.floor(s), tw = 5 + (base - y) / h * 5;
    ell(c, x + (r - 0.5) * 2 * tw, y, 2.6, 1.8, r < 0.3 ? '#d0559a' : r < 0.65 ? '#4f8a3a' : '#6fbf4a');
  }
  // the canopy ring with its coloured lights
  ell(c, x, top + 6, w / 2, 6, '#4a2f5a'); c.strokeStyle = '#e07ab8'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, top + 6, w / 2, 6, 0, 0, Math.PI * 2); c.stroke();
  const cols = ['#ff5ab8', '#5ad3ff', '#ffd23f', '#9b5de5'];
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; c.globalAlpha = 0.55 + 0.45 * Math.sin(t * 0.1 + i); ell(c, x + Math.cos(a) * w / 2 * 0.94, top + 6 + Math.sin(a) * 5, 2.4, 2.4, cols[(i + (t >> 4)) % 4]); }
  c.globalAlpha = 1;
  // a flower bed around the foot
  [[-20, '#2f6e34'], [20, '#2f6e34'], [-12, '#3f8a3e'], [12, '#3f8a3e']].forEach(([dx, col]) => ell(c, x + dx, base - 4, 12, 6, col));
  [-22, -10, 8, 20].forEach((dx, i) => ell(c, x + dx, base - 8, 2.4, 2.4, i % 2 ? '#ff8fab' : '#ffd23f'));
}
{
  const s = STAGES.find(s => s.id === 'singapore');
  if (s) s.fore = (c, t) => {
    const m = STAGE.main;
    STAGE.plats.forEach(p => {
      const x = (p.x1 + p.x2) / 2; if (x < m.x1 || x > m.x2) return;
      supertree(c, x, m.y, p.y + 8, Math.min(170, p.x2 - p.x1 - 16), t);
    });
  };
  if (s) s.sub = 'Marina Bay at sunset: the Supertrees of Gardens by the Bay hold up the platforms';
}

// ----- stage cards: pictures saved from an older version of the country stages are made again -----
{
  const KEY = 'mpcSmash.countryThumbs', VER = 'v7';
  let stale = [];
  try {
    if (localStorage.getItem(KEY) !== VER) {
      stale = STAGES.filter(s => s.country).map(s => s.id);
      stale.forEach(id => delete thumbStore[id]);
      localStorage.setItem(THUMB_KEY, JSON.stringify(thumbStore)); localStorage.setItem(KEY, VER);
    }
  } catch (e) { }
  const drop = () => stale.forEach(id => { if (thumbCache[id] instanceof HTMLImageElement) delete thumbCache[id]; });
  drop();
  const base = drawThumbs;
  drawThumbs = function () { drop(); return base(); };
}


;// ==================== achievements (was achievements.js) ====================
// ===== Achievements: unlocked per account (kept in the save), checked after every match, listed from the title screen =====
// save.ach = { id: time unlocked } · save.achData = { winsBy: { fighter: 1 }, stages: { stage: 1 } }
// An achievement is either a counter (prog: [now, needed]) or something that has to happen in one match (match).
const secretCount = S => CHARS.filter(c => c.lock && S.unlocked && S.unlocked[c.lock.key]).length;
const secretTotal = () => CHARS.filter(c => c.lock).length;
const achD = S => S.achData || (S.achData = { winsBy: {}, stages: {} });
const playedCountries = S => COUNTRY_ORDER.filter(id => achD(S).stages[id]).length;
const ACHIEVEMENTS = [
  { id: 'first', icon: '🥊', name: 'First Fight', desc: 'Finish your first match', prog: S => [S.matches || 0, 1] },
  { id: 'm10', icon: '🎟️', name: 'Club Regular', desc: 'Finish 10 matches', prog: S => [S.matches || 0, 10] },
  { id: 'm50', icon: '🎖️', name: 'Veteran', desc: 'Finish 50 matches', prog: S => [S.matches || 0, 50] },
  { id: 'm100', icon: '👑', name: 'MPC Legend', desc: 'Finish 100 matches', prog: S => [S.matches || 0, 100] },
  { id: 'k25', icon: '💥', name: 'KO Collector', desc: 'Land 25 KOs in total', prog: S => [S.kos || 0, 25] },
  { id: 'k100', icon: '☄️', name: 'KO Machine', desc: 'Land 100 KOs in total', prog: S => [S.kos || 0, 100] },
  { id: 'botN', icon: '🤖', name: 'Bot Beater', desc: 'Beat the Normal bot (or the Hard one)', match: (g, w) => g.mode === 'bot' && w && g.botLevel >= 1 },
  { id: 'botH', icon: '🔥', name: 'Hard Mode Hero', desc: 'Beat the Hard bot', match: (g, w) => g.mode === 'bot' && w && g.botLevel === 2 },
  { id: 'hard5', icon: '🏅', name: 'Unstoppable', desc: 'Beat the Hard bot 5 times', prog: S => [S.hardWins || 0, 5] },
  { id: 'flawless', icon: '💎', name: 'Flawless', desc: 'Win a match of 2 or more stocks without losing a single one', match: (g, w) => w && w.falls === 0 && w.stocks >= 2 },
  { id: 'comeback', icon: '🩹', name: 'Comeback Kid', desc: 'Win on your very last stock, in a match of 3 or more stocks', match: (g, w) => w && w.stocks === 1 && w.stocks + w.falls >= 3 },
  { id: 'hanging', icon: '🧗', name: 'Hanging On', desc: 'Win a match while you are on 150% or more', match: (g, w) => w && w.dmg >= 150 },
  { id: 'speed', icon: '⚡', name: 'Speed Run', desc: 'Win a match in under 45 seconds', match: (g, w) => w && g.secs !== undefined && g.secs < 45 },
  { id: 'dealer', icon: '🎯', name: 'Damage Dealer', desc: 'Deal 250% damage in one match', match: g => g.fighters.some(f => !f.brain && f.dealt >= 250) },
  { id: 'name', icon: '🏷️', name: 'Name Tag', desc: 'Fight a match with an in-game name', match: g => g.fighters.some(f => !f.brain && f.tag) },
  { id: 'variety', icon: '🎭', name: 'Many Faces', desc: 'Win with 10 different fighters', prog: S => [Object.keys(achD(S).winsBy).length, 10] },
  { id: 'explorer', icon: '🗺️', name: 'Explorer', desc: 'Fight on 10 different stages', prog: S => [Object.keys(achD(S).stages).length, 10] },
  { id: 'globe', icon: '✈️', name: 'Globetrotter', desc: 'Fight on 5 country stages', prog: S => [playedCountries(S), 5] },
  { id: 'world', icon: '🌍', name: 'World Tour', desc: 'Fight on every country stage', prog: S => [playedCountries(S), COUNTRY_ORDER.length] },
  { id: 'koefort', icon: '🐄', name: 'Koefort Conqueror', desc: 'Win a match on Koefort', match: (g, w) => w && STAGE.id === 'koefort' },
  { id: 'eerweer', icon: '🏢', name: 'Eerweerbeer', desc: 'Win a match as Eerweer', match: (g, w) => w && w.def.id === 'eerweer' },
  { id: 'secret5', icon: '🔓', name: 'Secret Finder', desc: 'Unlock 5 secret fighters', prog: S => [secretCount(S), 5] },
  { id: 'roster', icon: '📚', name: 'Full Roster', desc: 'Unlock every secret fighter', prog: S => [secretCount(S), secretTotal()] },
  // ----- more achievements -----
  { id: 'm250', icon: '🏟️', name: 'Club Icon', desc: 'Finish 250 matches', prog: S => [S.matches || 0, 250] },
  { id: 'k250', icon: '🌋', name: 'KO Legend', desc: 'Land 250 KOs in total', prog: S => [S.kos || 0, 250] },
  { id: 'hard25', icon: '🦾', name: 'Bot Breaker', desc: 'Beat the Hard bot 25 times', prog: S => [S.hardWins || 0, 25] },
  { id: 'variety25', icon: '🎪', name: 'Master of Disguise', desc: 'Win with 25 different fighters', prog: S => [Object.keys(achD(S).winsBy).length, 25] },
  { id: 'explorer20', icon: '🧭', name: 'Map Maker', desc: 'Fight on 20 different stages', prog: S => [Object.keys(achD(S).stages).length, 20] },
  { id: 'arcade1', icon: '🕹️', name: 'Arcade Champ', desc: 'Clear arcade mode', prog: S => [S.arcade ? Object.keys(S.arcade.clears || {}).length : 0, 1] },
  { id: 'arcade5', icon: '🏆', name: 'Arcade Ace', desc: 'Get 5 arcade clears', prog: S => [S.arcade ? Object.keys(S.arcade.clears || {}).length : 0, 5] },
  { id: 'crew', icon: '🧶', name: "Pierre's Crew", desc: 'Unlock Pierre, Stitch and Pitaya', prog: S => [['pierre', 'stitch', 'pitaya'].filter(k => S.unlocked && S.unlocked[k]).length, 3] },
  { id: 'party', icon: '🎉', name: 'Party Time', desc: 'Fight a match with 6 fighters', match: g => g.fighters.length >= 6 },
  { id: 'wrecking', icon: '🔨', name: 'Wrecking Ball', desc: 'Deal 400% damage in one match', match: g => g.fighters.some(f => !f.brain && f.dealt >= 400) },
  { id: 'scratch', icon: '🛡️', name: 'Not a Scratch', desc: 'Win a match without losing a stock and on 0% damage', match: (g, w) => w && w.falls === 0 && w.dmg < 1 },
  { id: 'lightning', icon: '🌩️', name: 'Lightning Fast', desc: 'Win a match in under 25 seconds', match: (g, w) => w && g.secs !== undefined && g.secs < 25 },
  { id: 'survivor', icon: '🧟', name: 'Survivor', desc: 'Win a match while you are on 200% or more', match: (g, w) => w && w.dmg >= 200 },
  { id: 'nono', icon: '🐧', name: "Leader's Pride", desc: 'Win a match as Nono', match: (g, w) => w && w.def.id === 'nono' },
  { id: 'photo', icon: '📸', name: 'Holiday Snap', desc: 'Win a match as Pierre on a country stage', match: (g, w) => w && w.def.id === 'pierre' && !!STAGE.country },
  { id: 'local', icon: '⛪', name: 'Maastricht Local', desc: 'Win a match on Vrijthof', match: (g, w) => w && STAGE.id === 'vrijthof' },
  { id: 'clubhouse', icon: '🍽️', name: 'Canteen King', desc: 'Win a match in the MPC Clubhouse', match: (g, w) => w && STAGE.id === 'clubhouse' }
];

// ----- checking -----
function achUnlocked(S, a) { return !!(S.ach && S.ach[a.id]); }
function checkAchievements(g) { // g: the match that just ended, or null to only check the counters
  const S = save; S.ach = S.ach || {};
  const w = g && g.winner && !g.winner.brain ? g.winner : null, got = [];
  ACHIEVEMENTS.forEach(a => {
    if (S.ach[a.id]) return;
    let ok = false;
    try { if (a.prog) { const [n, need] = a.prog(S); ok = n >= need; } else if (a.match && g) ok = !!a.match(g, w); } catch (e) { }
    if (ok) { S.ach[a.id] = Date.now(); got.push(a); }
  });
  if (got.length) persist();
  return got;
}
let achQueue = [], achBusy = false;
function achToast(list) { // one message after the other, so none of them gets lost
  achQueue.push(...list);
  if (achBusy) return;
  const next = () => {
    const a = achQueue.shift(); if (!a) { achBusy = false; return; }
    achBusy = true; toast(`🏅 Achievement unlocked: ${a.icon} ${a.name}`);
    tone(880, 0.1, 'triangle', 0.05); setTimeout(() => tone(1320, 0.18, 'triangle', 0.05), 110);
    setTimeout(next, 3500);
  };
  next();
}
// how long a match took (the countdown doesn't count)
{
  const base = step;
  step = function () { if (game && game.f0 === undefined) game.f0 = frame; base(); };
}
{
  const base = recordMatch;
  recordMatch = function (g) {
    base(g);
    const D = achD(save), w = g.winner && !g.winner.brain ? g.winner : null;
    D.stages[STAGE.id] = 1;
    if (w) D.winsBy[w.def.id] = 1;
    if (g.f0 !== undefined) g.secs = (frame - g.f0 - 200) / 60;
    g.newAch = checkAchievements(g);
    persist();
    if (g.newAch.length) achToast(g.newAch);
  };
}
// the results panel lists what was unlocked in this match
{
  const st = document.createElement('style');
  st.textContent = `#achNew{display:flex;flex-direction:column;gap:6px;width:100%}
#achNew .an{display:flex;align-items:center;gap:12px;background:#fff1c9;border:2.5px solid var(--ink);border-radius:12px;padding:6px 14px;text-align:left}
#achNew .an i{font-style:normal;font-size:26px}#achNew .an b{font-family:var(--display);font-size:17px;display:block}#achNew .an span{font-size:12px;opacity:.8}
#achScreen{position:fixed;inset:0;z-index:25;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(29,35,64,.45)}
#achScreen.on{display:flex}
#achScreen .box{width:min(900px,96vw);max-height:calc(100vh - 40px);display:flex;flex-direction:column;gap:12px;padding:20px 24px}
#achScreen .aHead{display:flex;align-items:center;justify-content:space-between;gap:14px}
#achScreen h3{font-family:var(--display);font-weight:normal;font-size:clamp(26px,5vh,38px);margin:0}
#achScreen .aWho{font-weight:700;font-size:14px}#achScreen .aWho b{font-family:var(--display);color:var(--red);font-weight:normal;font-size:17px}
#achScreen .aBar{height:12px;border-radius:6px;background:#eadfcb;border:2px solid var(--ink);overflow:hidden}#achScreen .aBar b{display:block;height:100%;background:var(--gold)}
#achList{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;overflow-y:auto;padding:4px 6px 6px 2px;min-height:0}
#achList .ac{display:flex;align-items:center;gap:12px;border:2.5px solid var(--ink);border-radius:14px;padding:8px 12px;background:#fff;box-shadow:3px 3px 0 var(--ink);min-width:0}
#achList .ac.on{background:#fff1c9}
#achList .ac .ic{font-size:30px;flex:none;width:40px;text-align:center}
#achList .ac.off .ic{filter:grayscale(1);opacity:.45}
#achList .ac>div{min-width:0;flex:1}
#achList .ac b{font-family:var(--display);font-weight:normal;font-size:17px;display:block;line-height:1.1}
#achList .ac p{margin:2px 0 0;font-size:12px;opacity:.8;line-height:1.3}
#achList .ac em{font-style:normal;font-size:11px;font-weight:700;color:var(--green)}
#achList .ac.off em{color:#8a7f70}
#achList .ac .pb{height:6px;border-radius:3px;background:#eadfcb;margin-top:4px;overflow:hidden}#achList .ac .pb i{display:block;height:100%;background:var(--red)}
#achList .ac.cur{outline:4px solid var(--red);outline-offset:2px;transform:translate(-1px,-1px);box-shadow:5px 5px 0 var(--ink)}
#achScreen .aKeys{font-size:13px;font-weight:700;text-align:center;opacity:.85}#achScreen .aKeys kbd{font-size:12px}
@media (max-width:700px){#achList{grid-template-columns:minmax(0,1fr)}}`;
  document.head.appendChild(st);
  const base = showResults;
  showResults = function () {
    base();
    let box = $('achNew');
    if (!box) { box = document.createElement('div'); box.id = 'achNew'; $('newChallenger').after(box); }
    const list = (game && game.newAch) || [];
    box.style.display = list.length ? '' : 'none';
    box.innerHTML = list.map(a => `<div class="an"><i>${a.icon}</i><div><b>Achievement unlocked: ${a.name}</b><span>${a.desc}</span></div></div>`).join('');
  };
}

// ----- the list, opened from the title screen (J or − on a controller) -----
const achScreen = document.createElement('div');
achScreen.id = 'achScreen';
achScreen.innerHTML = `<div class="box sticker"><div class="aHead"><div><h3>🏅 Achievements</h3><div class="aWho" id="achWho"></div></div><button class="chip" id="btnAchClose" type="button">Close <kbd>Esc</kbd></button></div>
  <div class="aBar"><b id="achBar"></b></div><div id="achList"></div><div class="aKeys" id="achKeys"></div></div>`;
document.body.appendChild(achScreen);
const achOpen = () => achScreen.classList.contains('on');
function renderAchievements() {
  const S = save, n = ACHIEVEMENTS.filter(a => achUnlocked(S, a)).length;
  $('achWho').innerHTML = `${user ? `Account <b>${escHTML(user)}</b>` : 'Playing as <b>Guest</b>'} · ${n} of ${ACHIEVEMENTS.length} unlocked`;
  $('achBar').style.width = (n / ACHIEVEMENTS.length * 100) + '%';
  // unlocked ones first, the rest in the order of the list
  const sorted = ACHIEVEMENTS.filter(a => achUnlocked(S, a)).concat(ACHIEVEMENTS.filter(a => !achUnlocked(S, a)));
  $('achList').innerHTML = sorted.map(a => {
    const on = achUnlocked(S, a);
    let extra = '';
    if (on) extra = `<em>✓ Unlocked on ${new Date(S.ach[a.id]).toLocaleDateString()}</em>`;
    else if (a.prog) { let [k, need] = [0, 1]; try { [k, need] = a.prog(S); } catch (e) { } k = Math.min(k, need); extra = `<em>🔒 ${k} / ${need}</em><div class="pb"><i style="width:${k / need * 100}%"></i></div>`; }
    else extra = '<em>🔒 Locked</em>';
    return `<div class="ac ${on ? 'on' : 'off'}"><div class="ic">${a.icon}</div><div><b>${a.name}</b><p>${a.desc}</p>${extra}</div></div>`;
  }).join('');
}
function achKeysHTML() {
  const pad = PAD.use[0] || PAD.use[1];
  $('achKeys').innerHTML = pad
    ? 'Controller: stick or <kbd>D-pad</kbd> choose · <kbd>ZL</kbd>/<kbd>ZR</kbd> jump a page · <kbd>B</kbd> or <kbd>−</kbd> close'
    : 'Keyboard: <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / arrows choose · <kbd>Q</kbd>/<kbd>E</kbd> jump a page · <kbd>G</kbd> or <kbd>Esc</kbd> close';
}
function openAchievements() {
  achToast(checkAchievements(null)); renderAchievements(); achKeysHTML();
  achScreen.classList.add('on'); $('achList').scrollTop = 0; achSet(0, true); tone(660, 0.06, 'triangle', 0.05);
}
function closeAchievements() { achScreen.classList.remove('on'); }
{
  const b = document.createElement('button'); b.className = 'chip'; b.id = 'btnAch'; b.type = 'button';
  b.innerHTML = '🏅 Achievements <kbd>J</kbd> <kbd>−</kbd>'; b.onclick = () => { ac(); openAchievements(); };
  const links = document.querySelector('#title .tLinks') || document.querySelector('#title .tLeft'); if (links) links.appendChild(b);
  $('btnAchClose').onclick = closeAchievements;
  achScreen.onclick = e => { if (e.target === achScreen) closeAchievements(); };
}
// moving through the list: one highlighted card, for keyboard and controller
let achCur = 0;
function achCards() { return [...$('achList').querySelectorAll('.ac')]; }
function achSet(i, quiet) {
  const cards = achCards(); if (!cards.length) return;
  achCur = Math.max(0, Math.min(cards.length - 1, i));
  cards.forEach((el, k) => el.classList.toggle('cur', k === achCur));
  cards[achCur].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  if (!quiet) tone(880, 0.03, 'triangle', 0.025);
}
function achMove(dx, dy) { // left / right go to the next card, up / down jump a row (two cards side by side, one on small screens)
  const cards = achCards(); if (!cards.length) return;
  const cols = cards.length > 1 && Math.abs(cards[0].getBoundingClientRect().top - cards[1].getBoundingClientRect().top) < 4 ? 2 : 1;
  const n = achCur + dx + dy * cols;
  if (n >= 0 && n < cards.length) achSet(n);
}
{ // keys: J opens the list on the title screen; G / Esc / J closes it, W A S D or the arrows move the highlighted card
  const base = onMenuKey;
  onMenuKey = function (code) {
    if (achOpen()) {
      const DIR = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }[code];
      if (['Escape', 'KeyG', 'KeyJ', 'Backspace'].includes(code) || MAPS[1].spc.includes(code)) closeAchievements();
      else if (DIR) achMove(...DIR);
      else if (code === 'KeyQ' || code === 'PageUp') achSet(achCur - 6);
      else if (code === 'KeyE' || code === 'PageDown') achSet(achCur + 6);
      return;
    }
    if (scr === 'title' && code === 'KeyJ') { openAchievements(); return; }
    base(code);
  };
}
{ // controllers: while the list is open only the list listens (the title menu underneath doesn't move); on the title screen − opens it
  const base = pollPad;
  pollPad = function () {
    if (!achOpen()) {
      base();
      if (scr === 'title' && !(typeof settingsOpen === 'function' && settingsOpen()) && !(typeof howOpen === 'function' && howOpen())
        && [0, 1].some(p => PAD.use[p] && padEdge('minus', p))) openAchievements();
      return;
    }
    PAD.prev = PAD.cur; PAD.cur = PAD.use[0] || PAD.use[1] ? readPads() : [{}, {}];
    for (const p of [0, 1]) {
      if (!PAD.use[p]) continue;
      const c = PAD.cur[p], e = k => padEdge(k, p), DP = { l: 'dpL', r: 'dpR', u: 'dpU', d: 'dpD' };
      const rp = k => { const n = NAV.rep[p][k] = c[k] || c[DP[k]] ? (NAV.rep[p][k] || 0) + 1 : 0; return n === 1 || n > 20 && n % 6 === 0; };
      const dir = [['l', -1, 0], ['r', 1, 0], ['u', 0, -1], ['d', 0, 1]].filter(([k]) => rp(k))[0];
      if (dir) achMove(dir[1], dir[2]);
      if (e('zl')) achSet(achCur - 6);
      if (e('zr')) achSet(achCur + 6);
      if (e('spc') || e('minus') || e('plus')) { closeAchievements(); tone(440, 0.06, 'triangle', 0.04); return; }
    }
  };
}
// switching account: close the list, and give the new account anything its old progress already earned
{
  const base = enterAs;
  enterAs = function (name) { closeAchievements(); base(name); const got = checkAchievements(null); if (got.length) achToast(got); };
}
addEventListener('load', () => { const got = checkAchievements(null); if (got.length) achToast(got); });

// ----- save codes carry the achievements too -----
{
  const baseMake = makeSaveCode;
  makeSaveCode = function () {
    const code = baseMake();
    try {
      const d = readSaveCode(code); d.a = save.ach || {}; d.x = save.achData || {};
      const b = btoa(unescape(encodeURIComponent(JSON.stringify(d)))).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
      return ('MPC' + checksum(b) + b).match(/.{1,5}/g).join(' ');
    } catch (e) { return code; }
  };
  const baseMerge = mergeInto;
  mergeInto = function (target, d) {
    baseMerge(target, d);
    if (d && d.a) { target.ach = target.ach || {}; Object.keys(d.a).forEach(k => { if (!target.ach[k]) target.ach[k] = d.a[k]; }); }
    if (d && d.x) { // the stages fought on and fighters won with travel along too
      const D = target.achData || (target.achData = { winsBy: {}, stages: {} });
      ['winsBy', 'stages'].forEach(k => { D[k] = D[k] || {}; Object.assign(D[k], d.x[k] || {}); });
    }
    return target;
  };
}
