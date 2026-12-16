
;// ==================== fixes.js ====================
// ===== Fixes: long names on fighter select, Adelie's hair, Artis's face, Sheppard's belly button, victory poses =====

// skin filters are slow on lots of little shapes: same speed-up as perf2.js, for the drawings replaced below
const fixSprite = (() => {
  const SPR = document.createElement('canvas'), SX = SPR.getContext('2d');
  const BOX = { x: -100, y: -165, w: 200, h: 205 };
  return orig => function (c, p) {
    const flt = c.filter;
    if (!flt || flt === 'none' || c === SX) return orig(c, p);
    const m = c.getTransform(), s = Math.min(3, Math.max(0.6, Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)));
    const w = Math.ceil(BOX.w * s), h = Math.ceil(BOX.h * s);
    if (SPR.width < w) SPR.width = w; if (SPR.height < h) SPR.height = h;
    SX.setTransform(1, 0, 0, 1, 0, 0); SX.clearRect(0, 0, w, h); SX.filter = 'none'; SX.globalAlpha = 1;
    SX.setTransform(s, 0, 0, s, -BOX.x * s, -BOX.y * s);
    if (p.mirror === undefined) p.mirror = m.a * m.d - m.b * m.c < 0;
    orig(SX, p);
    c.drawImage(SPR, 0, 0, w, h, BOX.x, BOX.y, BOX.w, BOX.h);
  };
})();

// ----- fighter select: long names wrap onto two lines and shrink until they fit their box -----
{
  const st = document.createElement('style');
  st.textContent = '.roster .card h3{white-space:normal;line-height:1.05;overflow:hidden;overflow-wrap:normal;flex:none;padding:0 1px}' +
    '.slot .nm{white-space:normal;line-height:1.05;overflow-wrap:normal}';
  document.head.appendChild(st);
}
function fitLines(el, max, min, lines) {
  let s = max; el.style.fontSize = s + 'px';
  if (!el.clientWidth) return; // not on screen yet: it gets fitted again once the grid is laid out
  const over = () => el.scrollWidth > el.clientWidth + 0.5 || el.scrollHeight > s * 1.05 * lines + 2;
  while (over() && s > min) { s -= 0.5; el.style.fontSize = s + 'px'; }
}
{
  const base = fitText;
  fitText = function (el, max, min) {
    if (el.matches && el.matches('.roster .card h3')) return fitLines(el, Math.min(max, 14), 7, 2);
    if (el.matches && el.matches('.slot .nm')) return fitLines(el, max, min, 2);
    return base(el, max, min);
  };
}
// the names used to be fitted before the grid had its final tile size; fit them again right after the layout
function fitCardNames() {
  document.querySelectorAll('.roster .card h3').forEach(h => {
    if (/<br/i.test(h.innerHTML)) h.innerHTML = h.innerHTML.replace(/<br\s*\/?>/gi, ' '); // HappyPing / & / Chabwick was three lines
    fitText(h, 14, 7);
  });
}
if (typeof layoutRoster === 'function') {
  const base = layoutRoster;
  layoutRoster = function () { base(); if (scr === 'select') fitCardNames(); };
}

// ----- victory screen: arms and flippers stay up in a cheer the whole time instead of lying across the belly -----
// (between the attack poses the normal standing angle came back, and for many fighters that rests on the belly)
{
  const base = limbAngle;
  limbAngle = function (p, idle) {
    if (typeof VIC !== 'undefined' && VIC.on && scr === 'results' && !p.hurt && p.atk !== 'up' && p.atk !== 'upspc')
      return p.atk ? -2.55 + Math.sin(p.t * 0.25 + (p.atkT || 0) * 0.3) * 0.3 : -2.45 + Math.sin(p.t * 0.16) * 0.35; // a waving cheer
    return base(p, idle);
  };
}
// victory screen and fighter select: the front (right) flipper of these fighters sits further out to the right, off the belly;
// on fighter select Owen's and Celeste's back wing is drawn in front of the body too
const onShowcase = () => scr === 'select' || (typeof VIC !== 'undefined' && VIC.on && scr === 'results');
const FLIP_OUT = { // id: [x, y of the front flipper, new x, new y, angle while not attacking (optional)]
  owen: [18, -46, 36, -42], peanut: [9, -30, 15, -30], eierwarmio: [11, -28, 16, -28, -0.3]
};
const FLIP_BACK = { owen: [-30, -46, -30, -42] }; // back wing [x, y, new x, new y]: level with the moved front wing
const FLIP_FRONT = { owen: [-30, -42, 18, -46], celeste: [-22, -36, 20, -32] }; // back wing [x, y], drawn right before the front wing [x, y]
Object.keys(Object.assign({}, FLIP_OUT, FLIP_FRONT)).forEach(id => {
  const d = CHARS.find(c => c.id === id); if (!d) return;
  const draw = d.draw, out = FLIP_OUT[id], fr = FLIP_FRONT[id], bk = FLIP_BACK[id];
  d.draw = function (c, p) {
    if (!onShowcase()) return draw(c, p);
    const sel = scr === 'select' && fr, fl = flipper, xf = xFlip; let back = null;
    const hook = orig => function (c2, x, y, a, ...rest) {
      if (bk && x === bk[0] && y === bk[1]) { x = bk[2]; y = bk[3]; }
      if (sel && x === fr[0] && y === fr[1]) { back = [c2, x, y, a, ...rest]; return; }
      if (sel && back && x === fr[2] && y === fr[3]) { const b = back; back = null; fl(...b); }
      if (out && x === out[0] && y === out[1]) { x = out[2]; y = out[3]; if (out[4] !== undefined && !p.atk) a = out[4]; }
      return orig(c2, x, y, a, ...rest);
    };
    flipper = hook(fl); xFlip = hook(xf);
    try { draw(c, p); if (back) fl(...back); } finally { flipper = fl; xFlip = xf; }
  };
});
// Slalie: flippers hang straight down and the eyes are half shut
{
  const d = CHARS.find(c => c.id === 'slalie');
  if (d) {
    const draw = d.draw;
    d.draw = function (c, p) {
      const fl = flipper, ey = eye, swing = p.atk && !p.anim;
      flipper = function (c2, x, y, a, rx, ry, col) { if (y === -22 && (x === -11 || (x === 9 && !swing))) a = 0; return fl(c2, x, y, a, rx, ry, col); };
      eye = function (c2, x, y, r, pp, iris) {
        ey(c2, x, y, r, pp, iris);
        if (pp.hurt || r !== 4.6) return;
        c2.save(); c2.beginPath(); c2.ellipse(x, y, r * 1.05, r * 1.15, 0, 0, Math.PI * 2); c2.clip();
        c2.fillStyle = '#1c2030'; c2.fillRect(x - r * 1.2, y - r * 1.3, r * 2.4, r * 1.4); c2.restore();
        line(c2, x - r * 0.95, y + r * 0.1, x + r * 0.95, y + r * 0.1, '#111111', 1.3);
      };
      try { return draw(c, p); } finally { flipper = fl; eye = ey; }
    };
  }
}

// ----- Fonjum & Adelie: Adelie gets six strands of hair standing straight up -----
function drawDuoHair(c, p) {
  const t = p.actT, an = p.anim, fs = p.run ? Math.sin(p.t * 0.35) * 5 : 0;
  const groove = p.run || p.air ? 0 : Math.sin(p.t * 0.2) * 1.2; // they bob to the beat
  const fly = an === 'fly' && t >= 3 && t < 32, sing = an === 'sing' && t < 22, beat = an === 'beat' && t < 20;
  const flap = fly ? Math.sin(p.t * 1.3) * 0.9 : 0;
  // --- Adelie, behind ---
  c.save(); c.translate(0, groove + (fly ? 8 : 0));
  ell(c, -17 - fs * 0.6, -2, 5, 2.5, '#f4a261'); ell(c, -8 + fs * 0.6, -2, 5, 2.5, '#f4a261');
  flipper(c, -24, -30, 0.5 + flap, 3.5, 9, '#1c2030');
  ell(c, -13, -24, 13, 20, '#1c2030'); ell(c, -10, -20, 9, 15, '#ffffff');
  ell(c, -6, -36, 7, 6, '#ffffff');
  eye(c, -6, -37, 3, p); poly(c, [[-1, -35], [5, -34], [-1, -32]], '#f28c28');
  // six thin black strands of hair standing straight up along the top of the head
  for (let i = 0; i < 6; i++) {
    const x = -19.5 + i * 2.6, u = (x + 13) / 13, top = -24 - 20 * Math.sqrt(Math.max(0, 1 - u * u));
    const sw = Math.sin(p.t * 0.1 + i) * 0.8, len = i === 2 || i === 3 ? 10 : 8;
    line(c, x, top + 2, x + sw, top - len, '#111111', 0.9);
  }
  // microphone arm: up to the beak when singing, bops forward on attacks
  const ma = sing ? -2.3 : p.atk && !an ? limbAngle(p) : beat ? -2.8 : -0.9 + Math.sin(p.t * 0.08) * 0.1;
  const [mx, my] = limbEnd(-3, -27, ma, 11);
  line(c, -3, -27, mx, my, '#1c2030', 5);
  line(c, mx, my, mx - Math.sin(ma) * 6, my + Math.cos(ma) * 6, '#3a3f4a', 2.5); ell(c, mx - Math.sin(ma) * 8, my + Math.cos(ma) * 8, 3.2, 3.2, '#9aa3b5');
  c.restore();
  // --- Fonjum the puffin, in front ---
  c.save(); c.translate(0, -groove);
  ell(c, 7 + fs, -2, 5.5, 2.6, '#ff7a1a'); ell(c, 17 - fs, -2, 5.5, 2.6, '#ff7a1a');
  ell(c, 12, -22, 14, 19, '#15161c'); ell(c, 15, -17, 9, 13, '#ffffff');
  ell(c, 12, -40, 12, 10, '#15161c'); ell(c, 17, -37, 8.5, 7.5, '#f2f2f2');
  eye(c, 18, -39, 2.6, p); poly(c, [[16, -42], [21, -41], [18, -40]], '#3a3f4a');
  // the big colourful puffin beak
  poly(c, [[22, -41], [35, -35.5], [22, -29]], '#f26b1d');
  poly(c, [[22, -41], [27, -39], [27, -31], [22, -29]], '#f4c430');
  line(c, 22, -41, 22, -29, '#8a8f98', 1.6);
  // wings: flap hard when flying, otherwise one holds the guitar
  if (fly) { flipper(c, 4, -30, -2.4 + flap, 4, 11, '#15161c'); flipper(c, 20, -30, 2.4 - flap, 4, 11, '#15161c'); }
  const swing = an === 'guitar';
  const ga = swing ? (t < 10 ? -2.7 : t < 16 ? -2.7 + (t - 10) / 6 * 3.3 : 0.6) : p.atk === 'side' || p.atk === 'fwd' ? limbAngle(p) : null;
  if (ga !== null) { // guitar used as a bat
    c.save(); c.translate(14, -28); c.rotate(ga);
    line(c, 0, 0, 0, 14, '#7a4e24', 3); ell(c, 0, 24, 8, 10, '#b5651d'); ell(c, 0, 26, 3, 3, '#3a2210');
    line(c, -2, 14, -2, 32, '#e9e9e9', 0.6); line(c, 2, 14, 2, 32, '#e9e9e9', 0.6);
    c.restore();
  } else if (!fly) { // guitar held across the body, strumming
    c.save(); c.translate(15, -18); c.rotate(-0.55);
    line(c, 4, 0, 26, 0, '#7a4e24', 3); poly(c, [[25, -2.5], [31, -3], [31, 3], [25, 2.5]], '#3a2210');
    ell(c, 0, 0, 9, 7.5, '#b5651d'); ell(c, 1, 0, 2.8, 2.8, '#3a2210');
    line(c, 4, -0.8, 28, -0.8, '#e9e9e9', 0.5); line(c, 4, 0.8, 28, 0.8, '#e9e9e9', 0.5);
    c.restore();
    flipper(c, 8, -28, -0.9 + (sing ? Math.sin(p.t * 0.9) * 0.4 : Math.sin(p.t * 0.2) * 0.15), 4, 10, '#15161c');
  }
  if (sing && typeof duoNote === 'function') { c.save(); c.translate(-8, -62 - (t % 11)); c.globalAlpha *= 0.8; duoNote(c, '♪', '#9b5de5', 13); c.restore(); }
  c.restore();
}
{ const d = CHARS.find(c => c.id === 'fonjum'); if (d) d.draw = fixSprite(drawDuoHair); }

// ----- Artis: an egg-shaped head, mostly taken up by a big dark-to-green nose, with two black eyes on top -----
function drawArtisHost(c, p) {
  const SK = '#b4b8bf', DK = '#7b8089', st = p.run ? Math.sin(p.t * 0.25) : 0, bob = p.run ? -Math.abs(st) * 3 : Math.sin(p.t * 0.05);
  c.save();
  // long legs with knees
  [[-1, DK], [1, SK]].forEach(([s, col]) => {
    const sw = st * s * 0.55, kx = 2 + Math.sin(sw) * 18 + 4, ky = -26, fx2 = Math.sin(sw) * 26, fy = -2;
    line(c, 0, -50 + bob, kx, ky + bob * 0.5, col, 5); line(c, kx, ky + bob * 0.5, fx2, fy, col, 4.5); ell(c, fx2 + 4, -1.5, 6, 2.5, col);
  });
  // thin torso
  c.save(); c.translate(0, bob);
  c.fillStyle = SK; c.beginPath(); c.roundRect(-7, -88, 14, 42, 7); c.fill();
  line(c, 0, -90, 0, -95, SK, 4);
  // egg-shaped head: narrow at the top, wide at the bottom
  c.beginPath(); c.moveTo(2, -120);
  c.bezierCurveTo(9, -120, 13, -104, 13, -99); c.bezierCurveTo(13, -93, 8, -90, 2, -90);
  c.bezierCurveTo(-4, -90, -9, -93, -9, -99); c.bezierCurveTo(-9, -104, -5, -120, 2, -120);
  c.closePath(); c.fillStyle = SK; c.fill();
  ell(c, -3, -113, 2.6, 1.8, 'rgba(255,255,255,.35)');
  // the big nose: the lower two thirds of the head, dark at the back turning green at the tip
  c.fillStyle = lg(c, -4, -106, 20, -94, [[0, '#14251a'], [0.45, '#2f6b3c'], [1, '#62c66f']]);
  c.beginPath(); c.ellipse(8, -99, 11, 9.5, -0.1, 0, Math.PI * 2); c.fill();
  ell(c, 12, -103, 3.2, 2, 'rgba(255,255,255,.3)', -0.3);
  // two black eyes on top of the nose
  if (p.hurt) { eye(c, 3, -112, 2.2, p); eye(c, 9, -112, 2.2, p); }
  else if (((p.t + 70) % 230) < 6) { line(c, 1.5, -112, 4.5, -112, '#111', 1.4); line(c, 7.5, -112, 10.5, -112, '#111', 1.4); }
  else { ell(c, 3, -112, 1.7, 2.3, '#111'); ell(c, 9, -112, 1.7, 2.3, '#111'); ell(c, 3.5, -112.9, 0.6, 0.6, '#fff'); ell(c, 9.5, -112.9, 0.6, 0.6, '#fff'); }
  // a red bow tie
  poly(c, [[0, -86], [-8, -90], [-8, -82]], '#d62828'); poly(c, [[0, -86], [8, -90], [8, -82]], '#d62828'); ell(c, 0, -86, 2.4, 2.4, '#a61b1b');
  // very long arms that bend at the elbow; the front hand holds his microphone, which can fly out on its cord
  const cord = p.anim === 'noodle' ? Math.min(1, p.actT / 10) * (p.actT < 18 ? 1 : Math.max(0, 1 - (p.actT - 18) / 8)) : 0;
  const cards = p.anim === 'cards' && p.actT < 16, applause = p.anim === 'applause' && p.actT < 30;
  const back = cards ? -2.4 + Math.min(1, p.actT / 8) * 1.3 : applause ? -2.7 : 0.15 + Math.sin(p.t * 0.06) * 0.08;
  const front = cord ? -1.57 : applause ? -2.7 : p.atk ? limbAngle(p) : -0.3 + Math.sin(p.t * 0.06 + 1) * 0.08;
  [[-1, DK, back], [1, SK, front]].forEach(([s, col, a]) => {
    const [ex, ey] = limbEnd(0, -84, a, 26), [hx, hy] = limbEnd(ex, ey, a + 0.25, 26);
    line(c, 0, -84, ex, ey, col, 4); line(c, ex, ey, hx, hy, col, 3.6); ell(c, hx, hy, 4, 4, col);
    if (s < 0) return;
    const mx = hx + cord * 80, my = hy - cord * 4;
    if (cord) { c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo((hx + mx) / 2, hy + 6 + 14 * (1 - cord), mx, my); c.strokeStyle = '#1d2340'; c.lineWidth = 1.4; c.stroke(); }
    line(c, mx - 1, my + 3, mx + 3, my - 6, '#2b2b33', 3); ell(c, mx + 4, my - 8, 3.8, 3.8, '#c0c7cf'); ell(c, mx + 3, my - 9, 1.2, 1.2, '#ffffff');
  });
  c.restore(); c.restore();
}
{ const d = CHARS.find(c => c.id === 'artis'); if (d) d.draw = fixSprite(drawArtisHost); }

// ----- Sheppard: a big wooden belly button with an X on it -----
{
  const d = CHARS.find(c => c.id === 'sheppard');
  if (d) {
    const base = d.draw;
    d.draw = function (c, p) {
      base(c, p);
      // the same waddle as the star body, so the button moves with it
      const rock = p.run ? Math.sin(p.t * 0.45) * 0.16 : p.air ? -0.08 : Math.sin(p.t * 0.05) * 0.02;
      c.save(); c.translate(0, -2); c.rotate(rock); c.translate(0, 2);
      const x = 0, y = -27, r = 6.5; // the middle of the star body
      c.fillStyle = rg(c, x - 2, y - 2, 1, r, [[0, '#d9a86c'], [0.7, '#a8733f'], [1, '#7a4c24']]);
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#5a3418'; c.lineWidth = 1.3; c.stroke();
      c.beginPath(); c.arc(x, y, r - 2, 0, Math.PI * 2); c.strokeStyle = 'rgba(90,52,24,.35)'; c.lineWidth = 0.8; c.stroke();
      line(c, x - 2.6, y - 2.6, x + 2.6, y + 2.6, '#4a2a12', 1.7); line(c, x + 2.6, y - 2.6, x - 2.6, y + 2.6, '#4a2a12', 1.7);
      c.restore();
    };
  }
}

// ----- pause menu: one highlighted cursor for keyboard, controller and mouse -----
// keyboard: W/S/A/D or arrows choose · Enter/Space/F select · G back · controller: stick/D-pad choose · A select · B back · + move on
let pauseLock = 0; // ignore controllers for a moment after pausing, so a button held in the fight doesn't press anything
{
  const base = openPause;
  openPause = function () {
    base(); pauseLock = 10; NAV.rep = [{}, {}]; navClear();
    const L = navLayer(); if (L) navSet(navCands(L).find(e => e.id === 'btnResume') || null);
  };
  $('pauseKeysTip').innerHTML = '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / arrows choose · <kbd>Enter</kbd> / <kbd>F</kbd> select · <kbd>G</kbd> back · <kbd>Esc</kbd> move on · <kbd>M</kbd> moves · <kbd>N</kbd> all moves · <kbd>R</kbd> restart';
  $('pausePadTip').innerHTML = 'Controller: stick or <kbd>D-pad</kbd> choose · <kbd>A</kbd> select · <kbd>B</kbd> back · <kbd>+</kbd> move on · <kbd>−</kbd> moves · <kbd>X</kbd>/<kbd>Y</kbd> all moves';
}
// the cursor walks the pause buttons in reading order: left / right go to the previous / next button (also onto the
// next row), up / down jump a row. The old nearest-in-that-direction search couldn't get from Move on to Moves.
function pauseStep(cands, dx, dy) {
  if (!cands.length) return null;
  if (!NAV.el || !cands.includes(NAV.el)) return cands[0];
  const R = new Map(cands.map(e => [e, e.getBoundingClientRect()]));
  const my = e => R.get(e).top + R.get(e).height / 2, mx = e => R.get(e).left + R.get(e).width / 2;
  const rows = [];
  [...cands].sort((a, b) => my(a) - my(b)).forEach(e => { const r = rows[rows.length - 1]; if (r && Math.abs(my(r[0]) - my(e)) < R.get(e).height / 2) r.push(e); else rows.push([e]); });
  rows.forEach(r => r.sort((a, b) => mx(a) - mx(b)));
  const flat = rows.flat(), i = flat.indexOf(NAV.el);
  if (dx) return flat[(i + dx + flat.length) % flat.length];
  const ri = rows.findIndex(r => r.includes(NAV.el)), row = rows[(ri + dy + rows.length) % rows.length];
  if (row === rows[ri]) return null;
  const x = mx(NAV.el); return row.reduce((b, e) => Math.abs(mx(e) - x) < Math.abs(mx(b) - x) ? e : b);
}
const pauseNav = (L, cands, dx, dy) => L[0].id === 'pauseMain' ? pauseStep(cands, dx, dy) : navStep(cands, dx, dy) || pauseStep(cands, dx, dy);
const pauseResume = () => { if (settingsOpen()) closeSettings(); else { togglePausePanel(false); resumeFight(); } };
function pausePad() {
  PAD.prev = PAD.cur; PAD.cur = PAD.use[0] || PAD.use[1] ? readPads() : [{}, {}];
  const L = allMovesOpen() ? null : navLayer(), cands = L ? navSync(L) : null;
  if (!L && NAV.el) navClear();
  if (pauseLock > 0) { pauseLock--; return; }
  for (const p of [0, 1]) {
    if (!PAD.use[p] || scr !== 'paused') continue;
    const c = PAD.cur[p], e = k => padEdge(k, p), DP = { l: 'dpL', r: 'dpR', u: 'dpU', d: 'dpD' };
    const rp = k => { const n = NAV.rep[p][k] = c[k] || c[DP[k]] ? (NAV.rep[p][k] || 0) + 1 : 0; return n === 1 || n > 20 && n % 6 === 0; };
    const dir = [['l', -1, 0], ['r', 1, 0], ['u', 0, -1], ['d', 0, 1]].filter(([k]) => rp(k))[0];
    if (e('plus')) return pauseResume();
    if (e('minus')) return onMenuKey('KeyM');
    if (!L) { // All moves: left / right flips fighters, A / B / X / Y go back
      if (dir && dir[1]) stepAllMoves(dir[1]);
      if (e('atk') || e('spc') || e('jump')) return togglePausePanel(false);
      continue;
    }
    if (dir) { const nx = pauseNav(L, cands, dir[1], dir[2]); if (nx) { navSet(nx); tone(880, 0.03, 'triangle', 0.025); } }
    if (e('atk')) return navPress(NAV.el);
    if (e('spc')) return navBack(L[0]);
    if (e('jump') && L[0].id === 'pauseMain') return onMenuKey('KeyN');
  }
}
{
  const base = onMenuKey, OK = ['Enter', 'Space', 'KeyF', 'KeyK'], BACK = ['KeyG', 'KeyL', 'Backspace'];
  const DIR = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  onMenuKey = function (code) {
    const L = scr === 'paused' && !allMovesOpen() ? navLayer() : null;
    if (!L || !(DIR[code] || OK.includes(code) || BACK.includes(code))) return base(code);
    const cands = navSync(L);
    if (DIR[code]) { const nx = pauseNav(L, cands, ...DIR[code]); if (nx) { navSet(nx); tone(880, 0.03, 'triangle', 0.025); } }
    else if (OK.includes(code)) { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); navPress(NAV.el); }
    else navBack(L[0]);
  };
}
addEventListener('mouseover', e => { // the mouse moves the same cursor
  const b = scr === 'paused' && e.target.closest && e.target.closest('#pause button, #setModal button');
  if (b && navShown(b)) navSet(b);
});
{ // the whole pause screen goes through pausePad; X / Y start the fight once both fighters are locked in
  const base = pollPad;
  pollPad = function () {
    if (scr === 'paused') return pausePad();
    base();
    if (scr === 'select' && fightReady() && [0, 1].some(p => PAD.use[p] && padEdge('jump', p))) openStages();
  };
}

// ----- fighter select: a Random card, and a "ready" screen over the roster instead of the FIGHT! button -----
function drawRandomCard(c, p) {
  ell(c, 0, -2, 18, 4, 'rgba(29,35,64,.18)');
  c.save(); c.translate(0, -34 + Math.sin(p.t * 0.08) * 2); c.rotate(Math.sin(p.t * 0.05) * 0.08);
  ell(c, 0, 0, 28, 28, '#1d2340'); ell(c, 0, 0, 24, 24, '#f4b41a');
  c.font = 'bold 40px "Cooper Black", Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = 5; c.strokeStyle = '#1d2340'; c.strokeText('?', 0, 3); c.fillStyle = '#fff'; c.fillText('?', 0, 3);
  c.restore();
}
CHARS.push({ id: 'random', name: 'Random', color: '#d68a00', accent: '#f4b41a', draw: drawRandomCard, w: 44, h: 64, stats: {}, atk: {},
  specialName: '?', upName: '?', skins: [{ name: 'Surprise', f: 'none', dot: '#f4b41a' }] });
const isRnd = i => !!CHARS[i] && CHARS[i].id === 'random';
const fightReady = () => sel.ready[0] && sel.ready[1] && !(typeof ARC !== 'undefined' && ARC.picking);
// code that picks from every fighter (arcade ladder, Random button) never sees the Random card
const noRandom = fn => function (...a) {
  const i = CHARS.findIndex(c => c.id === 'random'); if (i < 0) return fn.apply(this, a);
  const [r] = CHARS.splice(i, 1);
  try { return fn.apply(this, a); } finally { CHARS.splice(i, 0, r); }
};
arcBegin = noRandom(arcBegin);
$('btnRandom').onclick = noRandom($('btnRandom').onclick);
sel.rndCard = [false, false];
{ // locking in the Random card picks a secret random unlocked fighter and skin
  const base = lock;
  lock = function (s) {
    if (!isRnd(sel.cur[s])) { sel.rndCard[s] = false; return base(s); }
    const open = CHARS.map((c, i) => i).filter(i => !isRnd(i) && !isLocked(CHARS[i])), i = open[Math.floor(Math.random() * open.length)];
    sel.cur[s] = i; sel.skin[s] = Math.floor(Math.random() * CHARS[i].skins.length); sel.rndCard[s] = true;
    base(s);
    if (sel.ready[s]) { sel.hidden[s] = true; refreshSelect(); }
  };
}
{ // picking again puts the cursor back on the Random card
  const base = unlock;
  unlock = function () {
    base();
    [0, 1].forEach(s => { if (!sel.ready[s] && sel.rndCard[s]) { sel.rndCard[s] = false; sel.cur[s] = CHARS.length - 1; sel.skin[s] = 0; } });
    refreshSelect();
  };
}
{ const base = slotStatsHTML; slotStatsHTML = c => c.id === 'random' ? '<div class="slock">🎲 Picks a random unlocked fighter and skin. It stays secret until the fight starts.</div>' : base(c); }
stepAllMoves = function (d) {
  const n = CHARS.length; amIdx = (amIdx + d + n) % n; if (isRnd(amIdx)) amIdx = (amIdx + d + n) % n;
  tone(660, 0.05, 'triangle', 0.04); renderAllMoves();
};
{ const base = renderAllMoves; renderAllMoves = function () { if (isRnd(amIdx)) amIdx = 0; base(); $('amCount').textContent = `${amIdx + 1} / ${CHARS.length - 1}`; }; }
{
  const base = openSelect;
  openSelect = function (mode) { base(mode); const n = $('rosterCount'); if (n) n.textContent = `${CHARS.filter(c => c.id !== 'random' && !isLocked(c)).length} / ${CHARS.length - 1} unlocked`; };
}
{ // the ready screen covers only the fighter grid, so both players' stats stay visible
  const st = document.createElement('style');
  st.textContent = '#btnFight{display:none!important}#select>.sHead{grid-row:1}#roster{grid-row:2;grid-column:1}#select>.slots{grid-row:3}' +
    '#fightGo{grid-row:2;grid-column:1;z-index:4;display:none;align-items:center;justify-content:center;background:rgba(29,35,64,.55);border-radius:18px;cursor:pointer}#fightGo.on{display:flex}' +
    '#fightGo .box{padding:18px 34px;text-align:center;display:flex;flex-direction:column;gap:9px;align-items:center;transform:rotate(-1.5deg)}' +
    '#fightGo h3{font-family:var(--display);font-weight:normal;font-size:clamp(34px,8vh,64px);margin:0;color:var(--red);text-shadow:3px 3px 0 var(--ink)}' +
    '#fightGo .how{font-weight:700;font-size:17px}#fightGo .how kbd{font-size:15px}';
  document.head.appendChild(st);
  const go = document.createElement('div'); go.id = 'fightGo';
  go.innerHTML = '<div class="box sticker"><h3>Ready to fight!</h3><div class="how">Controller: press <kbd>X</kbd> or <kbd>Y</kbd> to start</div>' +
    '<div class="how">Keyboard: press <kbd>Enter</kbd> or <kbd>Space</kbd> to start (or click here)</div>' +
    '<div class="pauseBtns"><button class="red" id="fightGoStart">Start! <kbd>Enter</kbd></button><button id="fightGoBack">Pick again</button></div>' +
    '<div class="tip">Changed your mind? <kbd>B</kbd> on the controller, <kbd>G</kbd> for Player 1 or <kbd>L</kbd> for Player 2 picks again. Clicking next to this box lets both players pick again.</div></div>';
  $('roster').after(go);
  go.onclick = e => { if (e.target === go) unlockAll(); }; // the dimmed area around the box: change your mind
  $('fightGoStart').onclick = () => openStages();
  $('fightGoBack').onclick = () => unlockAll();
  const base = refreshSelect;
  refreshSelect = function () { base(); go.classList.toggle('on', fightReady()); };
}
// unlock one player's own fighter (a Random pick goes back to the Random card)
function unlockSlot(s) {
  if (!sel.ready[s]) return;
  sel.ready[s] = false; sel.hidden[s] = false;
  if (sel.rndCard[s]) { sel.rndCard[s] = false; sel.cur[s] = CHARS.length - 1; sel.skin[s] = 0; }
  tone(440, 0.06, 'triangle', 0.04); refreshSelect();
}
function unlockAll() { [1, 0].forEach(unlockSlot); }
// B (G / L on the keyboard) unlocks your fighter if it is locked in; with nothing locked it goes back to the main menu
function selectToMenu() { tone(440, 0.06, 'triangle', 0.04); show('title'); game = null; }
{
  const base = onMenuKey;
  onMenuKey = function (code) {
    if (scr === 'select' && !(typeof settingsOpen === 'function' && settingsOpen())) {
      const p2 = cfg.mode === '2p' && MAPS[1].spc.includes(code);
      if (code === 'KeyG' || p2) {
        const s = p2 ? 1 : cfg.mode === '2p' ? 0 : sel.ready[1] ? 1 : sel.ready[0] ? 0 : -1;
        if (s >= 0 && sel.ready[s]) unlockSlot(s); else selectToMenu();
        return;
      }
      // when both are locked in, left / right (stick, A/D or arrows) change the stocks
      const d = { KeyA: -1, ArrowLeft: -1, KeyD: 1, ArrowRight: 1 }[code];
      if (d && fightReady()) { const v = [1, 2, 3, 5], i = v.indexOf(cfg.stocks); cfg.stocks = v[Math.max(0, Math.min(v.length - 1, i + d))]; chips('stockChips', v, 'stocks'); tone(620 + d * 60, 0.06, 'triangle', 0.04); return; }
    }
    base(code);
  };
}
{ // no Random / Back buttons; the stocks are only chosen on the ready screen, once both fighters are locked in
  const st = document.createElement('style');
  st.textContent = '#btnRandom,#btnBack{display:none!important}#fightGo .grp{display:flex;align-items:center;gap:8px;font-weight:700;font-size:15px;text-transform:uppercase;letter-spacing:.08em}' +
    '#fightGo .grp>span{display:flex;gap:6px;text-transform:none;letter-spacing:0}';
  document.head.appendChild(st);
  const grp = $('stockChips').closest('.grp');
  $('fightGo').querySelector('h3').after(grp);
  grp.insertAdjacentHTML('beforeend', '<em class="tip" style="font-style:normal">stick / <kbd>A</kbd><kbd>D</kbd> / <kbd>←</kbd><kbd>→</kbd></em>');
  $('fightGo').querySelector('.box > .tip').innerHTML = 'Changed your mind? <kbd>B</kbd> on the controller, <kbd>G</kbd> for Player 1 or <kbd>L</kbd> for Player 2 picks again. With nothing locked in, <kbd>B</kbd> / <kbd>G</kbd> goes back to the main menu.';
}

// ----- the ready box: only how to start, plus stocks and (in Vs Bot) the bot level; the controller cursor stays inside it -----
{
  const go = $('fightGo'), box = go.querySelector('.box'), hows = box.querySelectorAll('.how');
  const st = document.createElement('style');
  st.textContent = '#fightGo .pauseBtns,#fightGo .box>.tip,#fightGo .grp>em{display:none!important}#fightGo .box{cursor:pointer}' +
    '#fightGo .grp .chip{cursor:pointer}.nameRow select:disabled{opacity:.55;cursor:not-allowed}';
  document.head.appendChild(st);
  const bot = $('botGrp'); bot.classList.add('grp'); box.querySelector('.grp').after(bot); // keeps its own show / hide for Vs Bot
  hows[0].innerHTML = 'Controller: stick to choose · <kbd>A</kbd> to set · <kbd>X</kbd> or <kbd>Y</kbd> to start';
  hows[1].innerHTML = 'Keyboard: <kbd>A</kbd><kbd>D</kbd> stocks' + ' <span class="botKeys">· <kbd>W</kbd><kbd>S</kbd> bot level</span> · <kbd>Enter</kbd> or <kbd>Space</kbd> to start';
  go.onclick = e => { if (e.target === go) unlockAll(); else if (!e.target.closest('button')) openStages(); }; // click the box to start
  const base = refreshSelect;
  refreshSelect = function () {
    base();
    const on = fightReady();
    const bk = box.querySelector('.botKeys'); if (bk) bk.style.display = cfg.mode === 'bot' ? '' : 'none';
    // names can't be changed on the ready screen
    document.querySelectorAll('.nameRow select, .nameRow input, .nameRow button').forEach(el => { el.disabled = on; });
    if (!on && NAV.root === go) navClear();
  };
}
{ // keyboard W / S changes the bot level on the ready screen
  const base = onMenuKey;
  onMenuKey = function (code) {
    const d = { KeyW: -1, ArrowUp: -1, KeyS: 1, ArrowDown: 1 }[code];
    if (d && scr === 'select' && fightReady() && cfg.mode === 'bot') {
      cfg.botLevel = Math.max(0, Math.min(2, cfg.botLevel + d)); chips('botChips', [0, 1, 2], 'botLevel', ['Easy', 'Normal', 'Hard']); refreshSelect(); tone(620 - d * 60, 0.06, 'triangle', 0.04); return;
    }
    base(code);
  };
}
// controllers on the ready screen: the stick only moves between the stock and bot level chips
function readyPad() {
  PAD.prev = PAD.cur; PAD.cur = readPads();
  const go = $('fightGo'), cands = navSync([go, '.grp button']);
  for (const p of [0, 1]) {
    if (!PAD.use[p]) continue;
    const c = PAD.cur[p], e = k => padEdge(k, p), DP = { l: 'dpL', r: 'dpR', u: 'dpU', d: 'dpD' };
    const rp = k => { const n = NAV.rep[p][k] = c[k] || c[DP[k]] ? (NAV.rep[p][k] || 0) + 1 : 0; return n === 1 || n > 20 && n % 6 === 0; };
    if (['atk', 'spc', 'jump', 'plus'].some(e) && typeof ac === 'function') ac();
    const dir = [['l', -1, 0], ['r', 1, 0], ['u', 0, -1], ['d', 0, 1]].filter(([k]) => rp(k))[0];
    if (dir) { const nx = navStep(cands, dir[1], dir[2]); if (nx) { navSet(nx); tone(880, 0.03, 'triangle', 0.025); } }
    if (e('jump') || e('plus')) return openStages();
    if (e('atk')) { navPress(NAV.el); return; }
    if (e('spc')) return onMenuKey(cfg.mode === '2p' && p === 1 ? 'KeyL' : 'KeyG');
  }
}
{
  const base = pollPad;
  pollPad = function () {
    if (scr === 'select' && fightReady() && (PAD.use[0] || PAD.use[1])) return readyPad();
    if (NAV.root === $('fightGo')) navClear();
    base();
  };
}
{ // in 2 Players, G (or Player 1's B) unlocks Player 1's own fighter, L (or Player 2's B) unlocks Player 2's
  const base = onMenuKey;
  onMenuKey = function (code) {
    if (scr === 'select' && cfg.mode === '2p' && !(typeof ARC !== 'undefined' && ARC.picking)) {
      if (code === 'KeyG' && sel.ready[0]) return unlockSlot(0);
      if (MAPS[1].spc.includes(code) && sel.ready[1]) return unlockSlot(1);
    }
    base(code);
  };
}

// ----- the order of the menus: main menu → stage → fighters → fight -----
const flowStages0 = openStages;
const flowStart = () => { if (fightReady()) startMatch(); };
function flowStagesFor(mode) { if (mode) cfg.mode = mode; game = null; flowStages0(); }
openStages = function () { if (scr === 'select') return flowStart(); return flowStages0(); }; // old "go to stages" paths on fighter select now start the fight
pickStage = function () { closeMusic(); sel.stage = sel.stageCur; sfx.count(true); openSelect(); };
const flowStagesBack = () => { closeMusic(); show('title'); game = null; };
// B with nothing locked in goes back one step: to the stage (Arcade, which has no stage select, goes to the main menu)
selectToMenu = function () { tone(440, 0.06, 'triangle', 0.04); if (typeof ARC !== 'undefined' && ARC.picking) { show('title'); game = null; } else flowStages0(); };
$('btn2p').onclick = () => { ac(); flowStagesFor('2p'); };
$('btnBot').onclick = () => { ac(); flowStagesFor('bot'); };
$('btnStageBack').onclick = flowStagesBack;
$('btnStageGo').innerHTML = 'Choose fighters <kbd>F</kbd>';
{
  const tip = document.querySelector('#stages .stBottom .tip');
  if (tip) tip.innerHTML = tip.innerHTML.replace('</kbd> fight ·', '</kbd> choose fighters ·').replace('</kbd> back ·', '</kbd> main menu ·');
  const base = onMenuKey;
  onMenuKey = function (code) {
    if (typeof settingsOpen === 'function' && settingsOpen()) return base(code);
    if (scr === 'title' && !(typeof howOpen === 'function' && howOpen())) {
      if (code === 'Digit1' || code === 'Enter') return flowStagesFor('2p');
      if (code === 'Digit2') return flowStagesFor('bot');
    }
    if (scr === 'stages' && !musicOpen && (code === 'KeyG' || code === 'Escape' || MAPS[1].spc.includes(code))) return flowStagesBack();
    if (scr === 'select' && (code === 'Enter' || code === 'Space')) return flowStart();
    base(code);
  };
}
// the ready box: just one line on how to start (+ on a controller, Enter on the keyboard)
{
  const go = $('fightGo'), hows = go.querySelectorAll('.how');
  hows[0].innerHTML = 'Press <kbd>+</kbd> to start';
  hows[1].innerHTML = 'Press <kbd>Enter</kbd> to start';
  go.onclick = e => { if (e.target === go) unlockAll(); else if (!e.target.closest('button')) flowStart(); };
  $('fightGoStart').onclick = flowStart;
  const base = refreshSelect;
  refreshSelect = function () {
    base();
    const pad = !!(PAD.use[0] || PAD.use[1]);
    hows[0].style.display = pad ? '' : 'none'; hows[1].style.display = pad ? 'none' : '';
  };
}
// controllers on the ready screen: the stick moves between the stock and bot level chips, A sets, + starts, B picks again
readyPad = function () {
  PAD.prev = PAD.cur; PAD.cur = readPads();
  const go = $('fightGo'), cands = navSync([go, '.grp button']);
  for (const p of [0, 1]) {
    if (!PAD.use[p]) continue;
    const c = PAD.cur[p], e = k => padEdge(k, p), DP = { l: 'dpL', r: 'dpR', u: 'dpU', d: 'dpD' };
    const rp = k => { const n = NAV.rep[p][k] = c[k] || c[DP[k]] ? (NAV.rep[p][k] || 0) + 1 : 0; return n === 1 || n > 20 && n % 6 === 0; };
    if (['atk', 'spc', 'jump', 'plus'].some(e) && typeof ac === 'function') ac();
    const dir = [['l', -1, 0], ['r', 1, 0], ['u', 0, -1], ['d', 0, 1]].filter(([k]) => rp(k))[0];
    if (dir) { const nx = navStep(cands, dir[1], dir[2]) || pauseStep(cands, dir[1], dir[2]); if (nx) { navSet(nx); tone(880, 0.03, 'triangle', 0.025); } }
    if (e('plus')) return flowStart();
    if (e('atk')) { navPress(NAV.el); return; }
    if (e('spc')) return onMenuKey(cfg.mode === '2p' && p === 1 ? 'KeyL' : 'KeyG');
  }
};

// ----- emotes during the victory celebration: the same keys as in a fight (P1 1 2 3 4, P2 6 7 8 9, controller D-pad) -----
// the winner and the players clapping behind can all emote; a bubble pops up over their head like in a fight
function vicEmote(i, k) {
  const f = game && game.fighters[i];
  if (!f || f.brain || (f.vEmo && f.vEmo.cool > 0)) return;
  f.vEmo = { k, t: EMOTE_LIFE, cool: 30 };
  const [, , snd] = emotesOf(f.def)[k];
  (EMOTE_SND[snd] || EMOTE_SND.wave)(emotePitch(f.def)); VIC.dirty = true;
}
const vicCelebrating = () => scr === 'results' && VIC.on && !!game;
{ // keys: the emote keys emote (they no longer skip the celebration); S also opens stage select from the results
  const base = onMenuKey;
  onMenuKey = function (code) {
    if (vicCelebrating()) for (let i = 0; i < 2; i++) { const k = EMOTE_KEYS[i].indexOf(code); if (k >= 0) return vicEmote(i, k); }
    if (scr === 'results' && code === 'KeyS' && !(VIC.on && !VIC.shown) && !settingsOpen()) return $('btnReselect').click();
    base(code);
  };
}
{ // controllers: while celebrating, the D-pad is for emotes (the stick still moves between the buttons)
  const rp = readPads;
  readPads = function () {
    const r = rp();
    if (vicCelebrating()) r.forEach(c => EMOTE_PAD.forEach((b, k) => { c['emo' + k] = c[b]; c[b] = false; }));
    return r;
  };
  const base = pollPad;
  pollPad = function () {
    base();
    if (vicCelebrating()) [0, 1].forEach(p => { if (PAD.use[p]) for (let k = 0; k < 4; k++) if (padEdge('emo' + k, p)) vicEmote(p, k); });
  };
}
{
  const base = vicTick;
  vicTick = function () {
    base();
    if (game) game.fighters.forEach(f => { const e = f.vEmo; if (!e) return; if (e.cool > 0) e.cool--; if (--e.t <= 0) f.vEmo = null; });
  };
}
function vicEmoBubble(c, f, x, y, s) {
  const e = f.vEmo, [emoji, cap] = emotesOf(f.def)[e.k], t = EMOTE_LIFE - e.t;
  const pop = t < 8 ? 0.4 + t / 8 * 0.75 : t < 12 ? 1.15 - (t - 8) / 4 * 0.15 : 1, F = 'bold 11px "Cooper Black", Georgia, serif';
  c.save(); c.globalAlpha = Math.min(1, e.t / 12); c.translate(x, y + Math.sin(t * 0.15) * 2 * s); c.scale(pop * s, pop * s);
  c.font = F; const hw = Math.max(26, c.measureText(cap).width / 2 + 10);
  c.fillStyle = '#fffaf1'; c.strokeStyle = '#1d2340'; c.lineWidth = 3;
  c.beginPath(); c.roundRect(-hw, -30, hw * 2, 52, 14); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-6, 21); c.lineTo(0, 31); c.lineTo(6, 21); c.closePath(); c.fill(); c.stroke();
  c.fillRect(-7, 18, 14, 5);
  c.fillStyle = f.def.color || '#1d2340'; c.fillRect(-hw + 10, 1, hw * 2 - 20, 2);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '24px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; c.fillText(emoji, 0, -13);
  c.font = F; c.fillStyle = '#1d2340'; c.fillText(cap, 0, 12);
  c.restore();
}
{
  const base = vicDraw;
  vicDraw = function () {
    base();
    const L = VIC.L; if (!L || !game) return;
    const c = VIC.cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), H = innerHeight;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = VIC.w;
    if (w && w.vEmo) { const s = Math.max(1, Math.min(2.6, L.hp / 110)); vicEmoBubble(c, w, L.wx, L.wy - L.hp - 36 * s, s); }
    VIC.losers.forEach((f, i) => {
      const q = L.ls[i]; if (!f.vEmo || !q) return;
      const s = Math.max(0.9, Math.min(1.8, L.hp * 0.5 / 100));
      vicEmoBubble(c, f, q.x + q.cx, L.wy - H * 0.015 - L.hp * 0.5 - 34 * s, s);
    });
  };
}

// ----- the results screen: "Stage select" instead of "Character select" (you pick the fighters again after the stage) -----
$('btnReselect').innerHTML = 'Stage select <kbd>S</kbd>';
$('btnReselect').onclick = () => { Music.stop(); flowStagesFor(); };

// ----- Artis: his microphone swing (neutral special) gets a much bigger hitbox, so it reaches short fighters too -----
{
  const base = SPECIALS.noodle;
  SPECIALS.noodle = function (f) {
    const a = base(f), b0 = a.box, hit = b0(10); // the original hit, with its "Come on down!" pull
    a.box = t => t >= 8 && t < 20 ? Object.assign({}, hit, { ox: 92, oy: -58, w: 140, h: 104 }) : null;
    return a;
  };
}

// ----- Ground Pound, for every fighter: press ZL + ZR together (keyboard: X for Player 1, ' for Player 2) -----
// A tiny pause in the air, then a super fast slam straight down: it spikes anyone below, and the landing sends out a
// shockwave on both sides. It only works in the air.
MAPS[0].gp = ['KeyX']; MAPS[1].gp = ['Quote']; GAMEKEYS.add('KeyX'); GAMEKEYS.add('Quote');
KEYS[0].gp = 'X'; KEYS[1].gp = "'";
{
  const base = readHuman, wait = [0, 0];
  readHuman = function (i) {
    const r = base(i);
    let gp = any(MAPS[i].gp, pressed);
    if (i < 2 && PAD.use[i]) {
      const c = PAD.cur[i], p = PAD.prev[i], both = !!(c.zl && c.zr);
      if (both && !(p.zl && p.zr)) gp = true;
      if (both) { r.shield = false; r.shieldP = false; wait[i] = 0; } // both triggers is the Ground Pound, not a shield
      else if (r.shieldP && (c.zl && !p.zl || c.zr && !p.zr)) { r.shieldP = false; wait[i] = 4; } // one trigger: hold the air dodge back a few frames in case the other one follows
      else if (wait[i] > 0 && --wait[i] === 0 && (c.zl || c.zr)) r.shieldP = true;
    }
    r.gpP = gp;
    return r;
  };
}
function makeGroundPound(f) {
  return {
    kind: 'down', gp: true, t: 0, dur: 400, hit: new Set(), ctrl: false,
    update(f, t) {
      if (this.boom) return;
      if (t === 1) { f.vx = 0; f.vy = 0; tone(760, 0.06, 'triangle', 0.04, 300); }
      if (t <= 4) { f.vx = 0; f.vy *= 0.4; return; } // the tiny pause before the slam
      if (!f.ground) {
        this.fall = true; f.vx = 0;
        if (t % 2 === 0) parts.push({ x: f.x + (Math.random() - 0.5) * f.w * 0.6, y: f.y - f.h, vx: 0, vy: -4, life: 10, max: 10, col: '#ffffff', size: 4, type: 'streak' });
        if (t > 90) this.dur = t; // fell off the stage
        return;
      }
      this.boom = true; this.fall = false; this.dur = t + 12; this.hit.clear(); // landed
      sfx.boom(); shake = Math.max(shake, 9);
      burst(f.x, f.y, f.def.accent, 14, 5, 4); ring(f.x, f.y - 8, '#ffffff', 70);
      [-1, 1].forEach(s => { for (let k = 0; k < 5; k++) parts.push({ x: f.x + s * (10 + k * 14), y: f.y - 2, vx: s * (3 + k), vy: -1 - Math.random() * 2, life: 22, max: 22, col: '#d8d2c4', size: 6, type: 'dust' }); });
    },
    box(t) {
      if (this.fall) return { ox: 0, oy: -8, w: f.w + 14, h: 34, dmg: 10, kb: 8, growth: 0.13, ang: -85, gpSpike: true }; // spike on the way down
      if (this.boom && t <= this.dur - 7) return { ox: 0, oy: -14, w: f.w + 130, h: 30, dmg: 7, kb: 7.5, growth: 0.1, ang: 65, both: true }; // the shockwave
      return null;
    }
  };
}
{
  const base = Fighter.prototype.update;
  Fighter.prototype.update = function (inp) {
    const a = this.act;
    if (inp && inp.gpP && a && a.gp && !a.boom && !this.ground && !this.dead) { // pressed again in the air: cancel the slam
      this.act = null; this.vy = Math.min(this.vy, 2); tone(520, 0.06, 'triangle', 0.04, -200);
      burst(this.x, this.y - this.h / 2, '#ffffff', 6, 2, 3);
      return base.call(this, Object.assign({}, inp, { gpP: false }));
    }
    if (inp && inp.gpP && !this.ground && !this.dead &&!this.hold && !this.lag && !(this.hitstun > 0) && !(this.stun > 0) && !this.grabbing && !this.grabbedBy && !this.helpless
      && (!a || a.kind === 'charge' && a.t < 12)) { this.shielding = false; this.act = makeGroundPound(this); }
    return base.call(this, inp);
  };
  const mv = Fighter.prototype.move;
  Fighter.prototype.move = function (inp) { if (this.act && this.act.gp && this.act.fall && !this.ground) this.vy = 28; return mv.call(this, inp); }; // really fast
}
{ // counters: an up tilt or up smash beats a Ground Pound. The slam can't spike someone doing (or charging) one,
  // and getting hit by one while slamming down sends the pounder flying straight up with extra damage
  const upMove = f => { const a = f && f.act; return !!a && (a.kind === 'up' && (a.smash || !a.air) || a.kind === 'charge' && a.dir === 'up'); };
  const base = applyHit;
  applyHit = function (t, h, atk, dirX) {
    if (h && h.gpSpike && upMove(t)) return;
    const a = atk && atk.act;
    if (t && t.act && t.act.gp && t.act.fall && upMove(atk) && a.box && a.box(a.t) === h) {
      floatText(t.x, t.y - t.h - 30, 'COUNTER!', '#ffd23f'); ring(t.x, t.y - t.h / 2, '#ffd23f', 70);
      return base(t, Object.assign({}, h, { dmg: h.dmg + 5, kb: h.kb * 1.5 + 2, growth: h.growth * 1.3, ang: 88 }), atk, dirX);
    }
    if (h && h.gpSpike && t && !t.ground && !t.shielding) floatText(t.x, t.y - t.h - 30, 'SPIKE!', '#ff5d5d');
    return base(t, h, atk, dirX);
  };
}
{ // the CPU ground pounds when it is right above you
  const base = Bot.prototype.think;
  Bot.prototype.think = function (o) {
    const inp = base.call(this, o), f = this.f;
    if (o && !o.dead && !f.ground && !f.act && f.hitstun === 0 && Math.abs(o.x - f.x) < 36 && o.y - f.y > 50 && o.y - f.y < 420 && Math.random() < [0.03, 0.08, 0.15][this.lv]) inp.gpP = 1;
    return inp;
  };
}
// (Ground Pound isn't a tile in the moves lists: it is the same for everyone, so it is on the Attack screen instead)

// ----- Owen: a new down special. His old one (Owl Drop) was already a ground pound, which every fighter has now -----
DOWN_SPC.owen = { name: 'Feather Fan', desc: 'Fan out five rainbow feathers up and forward; they glide and hit anyone in their way', make(f) {
  return {
    dur: 26, update(f, t) {
      f.vx *= 0.8; if (!f.ground) f.vy = Math.min(f.vy, 2);
      if (t !== 8) return;
      noise(0.2, 0.06, 4000); tone(900, 0.12, 'triangle', 0.04, 400);
      for (let i = 0; i < 5; i++) {
        const a = (-12 - i * 15) * Math.PI / 180, col = OWEN_BANDS[i % OWEN_BANDS.length];
        fx(f, { x: f.x + f.facing * 18, y: f.y - 40, vx: Math.cos(a) * 9 * f.facing, vy: Math.sin(a) * 9, g: 0.12, life: 50, r: 9, dmg: 4, kb: 4.5, growth: 0.06, ang: 55,
          drawFn(c, p) { c.rotate(Math.atan2(p.vy, p.vx)); c.globalAlpha = Math.min(1, p.life / 10); ell(c, 0, 0, 13, 4, col); line(c, -13, 0, 13, 0, '#ffffff', 1); } });
      }
    }, box: () => null, ctrl: true, cool: 35
  };
} };

// ----- pause menu: an "Attack" screen showing how to do every move, for each player's own keys or controller -----
{
  const st = document.createElement('style');
  st.textContent = '#pause.atkOpen{padding:8px}#pause #attackBox{width:min(1600px,99vw);max-height:calc(100vh - 16px);gap:6px;padding:10px 16px}#pause #attackBox .mvHead h2{font-size:clamp(22px,4vh,34px)}' +
    '#attackCols{display:grid;grid-template-columns:repeat(auto-fit,minmax(520px,1fr));gap:clamp(10px,1.4vw,18px);width:100%;flex:1 1 auto;min-height:0;overflow-y:auto;text-align:left}' +
    '.atkBody{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));column-gap:4px}.atkBody table{align-self:start}' +
    '.atkCol{border:3px solid var(--ink);border-radius:16px;background:#fff;box-shadow:4px 4px 0 var(--ink);overflow:hidden}' +
    '.atkCol h4{margin:0;padding:7px 14px;font-family:var(--display);font-weight:normal;font-size:20px;color:#fff;text-shadow:2px 2px 0 var(--ink);border-bottom:3px solid var(--ink)}' +
    '.atkCol h4 small{font-family:var(--body);font-weight:700;font-size:11px;letter-spacing:.12em;text-transform:uppercase;margin-left:8px;opacity:.9}' +
    '.atkCol table{width:100%;border-collapse:collapse;font-size:clamp(11px,1.8vh,13.5px)}.atkCol td{padding:1px 10px;vertical-align:middle}.atkCol td:first-child{white-space:nowrap;width:1%}' +
    '.atkCol tr.grp td{padding:4px 10px 1px;font-weight:700;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--red)}' +
    '.atkCol td i{font-style:normal;opacity:.6;font-size:11.5px}.atkCol kbd{font-size:11px;padding:0 4px}';
  document.head.appendChild(st);
  const box = document.createElement('div'); box.className = 'box sticker mvBox'; box.id = 'attackBox'; box.style.display = 'none';
  box.innerHTML = '<div class="mvHead"><div class="kicker">How to press every move</div><h2>Attack</h2></div><div id="attackCols"></div>' +
    '<div class="pauseBtns"><button class="red" id="btnResume4">Move on</button><button id="btnAttackBack">Back</button></div>';
  $('pause').appendChild(box);
  const btn = document.createElement('button'); btn.className = 'big'; btn.id = 'btnAttacks'; btn.textContent = 'Attack';
  $('btnAllMoves').after(btn);
}
const attackOpen = () => $('attackBox').style.display !== 'none';
function attackColHTML(p) {
  const pad = PAD.use[p], K = KEYS[p] || {}, k = s => `<kbd>${s}</kbd>`, f = game && game.fighters[p];
  const KB = [{ atk: 'F', smash: 'C', shield: 'E', grab: 'Space' }, { atk: 'K', smash: ';', shield: 'Right Shift', grab: 'Enter' }][p];
  const L = pad ? k('←') : k(K.l), R = pad ? k('→') : k(K.r), U = pad ? k('↑') : k(K.u), D = pad ? k('↓') : k(K.d), LR = L + R;
  const A = pad ? k('A') : k(K.atk || KB.atk), B = pad ? k('B') : k(K.spc), J = pad ? k('X') + '/' + k('Y') : U;
  const SH = pad ? k('ZL') + '/' + k('ZR') : k(K.shield || KB.shield), GR = pad ? k('L') + '/' + k('R') : k(K.grab || KB.grab);
  const smash = d => pad ? 'right stick ' + k(d) : 'hold ' + k(K.smash || KB.smash) + ' + ' + k(d === '↑' ? K.u : d === '↓' ? K.d : K.l + '/' + K.r);
  const sp = f && f.def.id !== 'random' ? Object.fromEntries(specialMoves(f).map(m => [m[0], m[3]])) : {};
  const nm = n => n ? ` <i>· ${n}</i>` : '';
  const G = t => `<tr class="grp"><td colspan="2">${t}</td></tr>`, row = (keys, what) => `<tr><td>${keys}</td><td>${what}</td></tr>`;
  const emo = pad ? k('D-pad') : EMOTE_KEYS[p].map(c => k(c.replace('Digit', ''))).join('');
  const who = f && f.brain ? 'CPU' : 'Player ' + (p + 1), col = p ? 'var(--p2)' : 'var(--p1)';
  return `<div class="atkCol"><h4 style="background:${col}">${who}${f ? ' · ' + f.def.name : ''}<small>${pad ? 'Controller (arrows = left stick)' : 'Keyboard'}</small></h4><div class="atkBody"><table>` +
    G('Moving') + row(LR, 'Walk / run') + row(J, 'Jump (again in the air: double jump)') + row(D, 'Drop through a platform / fast fall') +
    G('Attacks on the ground') + row(A, 'Jab') + row(LR + '+' + A, 'Side attack') + row(U + '+' + A, 'Up tilt <i>· counters a Ground Pound</i>') + row(D + '+' + A, 'Down attack') +
    G('Smash attacks · hold to charge, the longer the harder') + row(smash('→'), 'Side smash') + row(smash('↑'), 'Up smash <i>· counters a Ground Pound</i>') + row(smash('↓'), 'Down smash') +
    G('Attacks in the air') + row(A, 'Neutral air: hits all around') + row(k('toward') + '+' + A, 'Forward air') + row(k('away') + '+' + A, 'Back air') + row(U + '+' + A, 'Up air') + row(D + '+' + A, 'Down air <i>· sends foes down</i>') +
    '</table><table>' + G('Specials') + row(B, 'Neutral special' + nm(sp.neutral)) + row(LR + '+' + B, 'Side special' + nm(sp.side)) + row(U + '+' + B, 'Up special: recovery' + nm(sp.up)) + row(D + '+' + B, 'Down special' + nm(sp.down)) +
    (cfg.finalSmash ? row(B, 'Final Smash, while you glow' + nm(f && fsOf(f.def).name)) : '') +
    G('Ground Pound') + row(pad ? k('ZL') + '+' + k('ZR') : k(K.gp), 'In the air only: a super fast slam down that spikes. An up tilt or up smash counters it') +
    G('Defence & grabs') + row(SH, 'Hold to shield') + row(SH, 'In the air: air dodge') + row(GR, 'Grab') +
    G('Other') + row(emo, 'Emotes') + row(pad ? k('+') : k('Esc'), 'Pause') +
    '</table></div></div>';
}
function showAttacks() {
  const ps = game ? [0, 1].filter(p => game.fighters[p] && !game.fighters[p].brain) : [0];
  $('attackCols').innerHTML = (ps.length ? ps : [0]).map(attackColHTML).join('');
  ['pauseMain', 'movesBox', 'allMovesBox'].forEach(id => { $(id).style.display = 'none'; });
  $('attackBox').style.display = ''; $('pause').classList.add('atkOpen'); tone(660, 0.05, 'triangle', 0.04);
}
{
  const base = togglePausePanel;
  togglePausePanel = function (moves) { $('attackBox').style.display = 'none'; $('pause').classList.remove('atkOpen'); base(moves); };
  $('btnAttacks').onclick = showAttacks;
  $('btnAttackBack').onclick = () => togglePausePanel(false);
  $('btnResume4').onclick = () => { togglePausePanel(false); resumeFight(); };
  const nl = navLayer; // the controller / keyboard cursor moves between its two buttons
  navLayer = function () { return scr === 'paused' && attackOpen() && !settingsOpen() ? [$('attackBox'), 'button'] : nl(); };
  const nb = navBack;
  navBack = function (root) { if (root && root.id === 'attackBox') return togglePausePanel(false); return nb(root); };
  const mk = onMenuKey; // B opens it from the pause menu; R doesn't restart while it is open
  onMenuKey = function (code) {
    if (scr === 'paused' && !settingsOpen()) {
      if (code === 'KeyB' && !allMovesOpen()) { if (attackOpen()) togglePausePanel(false); else showAttacks(); return; }
      if (attackOpen() && code === 'KeyR') return;
    }
    mk(code);
  };
  $('pauseKeysTip').innerHTML += ' · <kbd>B</kbd> attack';
}

// ----- Controllers: each player claims their own controller by pressing a button on it -----
// A controller that belongs to one player can't be picked by the other (also when the browser lists the same controller twice).
// The title screen says what kind of controller each player has.
PAD.slot = [null, null]; PAD.twin = [[], []]; PAD.mute = [false, false];
function padName(gp) {
  const raw = (gp && gp.id) || '', id = raw.toLowerCase();
  const m = id.match(/vendor:\s*([0-9a-f]{4}).*product:\s*([0-9a-f]{4})/) || id.match(/^([0-9a-f]{1,4})-([0-9a-f]{1,4})-/);
  const v = m ? m[1].padStart(4, '0') : '', pr = m ? m[2].padStart(4, '0') : '';
  if (v === '057e') return { '2009': 'Nintendo Switch Pro Controller', '2006': 'Joy-Con (L)', '2007': 'Joy-Con (R)', '200e': 'Joy-Con pair' }[pr] || 'Nintendo controller';
  if (v === '054c') return { '0ce6': 'PlayStation DualSense', '0df2': 'PlayStation DualSense Edge', '05c4': 'PlayStation DualShock 4', '09cc': 'PlayStation DualShock 4', '0268': 'PlayStation DualShock 3' }[pr] || 'PlayStation controller';
  if (v === '045e' || /xbox|xinput/.test(id)) return 'Xbox controller';
  if (v === '2dc8' || /8bitdo/.test(id)) return '8BitDo controller';
  if (/pro controller/.test(id)) return 'Nintendo Switch Pro Controller';
  if (/joy-con/.test(id)) return 'Joy-Con';
  if (/dualsense/.test(id)) return 'PlayStation DualSense';
  if (/dualshock/.test(id)) return 'PlayStation DualShock';
  const name = raw.replace(/\(.*$/, '').replace(/^[0-9a-f]{1,4}-[0-9a-f]{1,4}-/i, '').trim();
  return name || 'Controller';
}
const padPressed = g => g.buttons.some(b => b.pressed);
const padSig = g => g.buttons.map(b => b.pressed ? 1 : 0).join('');
function padClaim(list) {
  [0, 1].forEach(p => { // let go of a controller when it is unplugged or the player switches to keyboard
    if (PAD.slot[p] !== null && (!PAD.use[p] || !list.some(g => g.index === PAD.slot[p]))) { PAD.slot[p] = null; PAD.twin[p] = []; PAD.mute[p] = false; }
  });
  [0, 1].forEach(p => {
    if (!PAD.use[p] || PAD.slot[p] !== null) return;
    const o = 1 - p, oPad = PAD.use[o];
    if (p === 1 && PAD.use[0] && PAD.slot[0] === null) return; // Player 1 picks first
    const mine = PAD.slot[o] !== null ? list.find(g => g.index === PAD.slot[o]) : null;
    const taken = PAD.slot[o] !== null ? [PAD.slot[o], ...PAD.twin[o]] : [];
    // a free controller that isn't just echoing the other player's buttons
    const free = list.filter(g => !taken.includes(g.index) && !(mine && padPressed(g) && padSig(g) === padSig(mine)));
    let gp = free.find(padPressed);
    if (!gp && !oPad && free.length) gp = free[0]; // only one player on a controller: just take the first one
    if (!gp) return;
    PAD.slot[p] = gp.index; PAD.mute[p] = padPressed(gp); // the button used to claim doesn't also press something
    PAD.twin[p] = padPressed(gp) ? list.filter(g => g !== gp && padPressed(g) && padSig(g) === padSig(gp)).map(g => g.index) : [];
    tone(p ? 660 : 880, 0.08, 'triangle', 0.05);
  });
}
padFor = function (p, list) {
  if (!PAD.use[p] || PAD.slot[p] === null) return null;
  return list.find(g => g.index === PAD.slot[p]) || null;
};
{
  const base = readPads;
  readPads = function () {
    padClaim(padList());
    const r = base(), list = padList();
    [0, 1].forEach(p => {
      if (!PAD.mute[p]) return;
      const gp = padFor(p, list);
      if (gp && padPressed(gp)) r[p] = {}; else PAD.mute[p] = false;
    });
    return r;
  };
}
{
  const base = renderCtrlPick;
  renderCtrlPick = function () {
    base();
    const list = padList();
    [0, 1].forEach(p => {
      if (!PAD.use[p]) return;
      const el = $(p ? 'padStatus2' : 'padStatus'), gp = padFor(p, list), o = 1 - p;
      const free = list.filter(g => g.index !== PAD.slot[o] && !PAD.twin[o].includes(g.index)).length;
      el.textContent = gp ? '✓ ' + padName(gp) + ' connected'
        : p === 1 && PAD.use[0] && PAD.slot[0] === null ? 'Player 1 first: press a button on your controller'
        : PAD.use[o] && PAD.slot[o] !== null && !free ? 'Connect a second controller (that one is Player ' + (o + 1) + "'s)"
        : list.length ? 'Press a button on your controller' : 'Connect the controller and press any button';
    });
  };
  addEventListener('gamepadconnected', () => renderCtrlPick());
  addEventListener('gamepaddisconnected', () => renderCtrlPick());
  let was = '';
  setInterval(() => { // refresh the title screen when someone claims a controller
    if (scr !== 'title' || !(PAD.use[0] || PAD.use[1])) return;
    const now = PAD.slot.join() + '|' + padList().length;
    if (now !== was) { was = now; renderCtrlPick(); }
  }, 250);
}
// the Attack screen names the controller too
{
  const base = attackColHTML;
  attackColHTML = function (p) {
    const gp = PAD.use[p] && padFor(p, padList());
    const html = base(p);
    return gp ? html.replace('Controller (arrows = left stick)', padName(gp) + ' (arrows = left stick)') : html;
  };
}
