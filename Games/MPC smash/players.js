
;// ==================== Pierre, Stitch and Pitaya ====================
// ===== Three new fighters: Pierre the world traveller, and his crew Stitch and Pitaya =====
// Pierre: a light blue crochet penguin shaped like a ball, with a big round white belly, a flat orange oval beak
//         and shiny black plastic eyes. He has been to every country in the world and loves taking photos.
// Stitch: a red crochet penguin shaped like a peanut; the bottom part has the same white belly as Pierre,
//         six very thin red hairs stand straight up, and her eyes are crocheted in black. Pierre's crew.
// Pitaya: a small green parrot with a yellow oval belly, yellow wings and the same plastic eyes as Pierre. Pierre's crew.

// ----- shared drawing bits -----
// crochet texture: little rows of "v" stitches over an oval
function crochet(c, x, y, rx, ry, col) {
  c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.clip();
  c.strokeStyle = col; c.lineWidth = 0.9; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
  for (let yy = y - ry + 2, row = 0; yy < y + ry; yy += 4, row++)
    for (let xx = x - rx + (row % 2) * 2; xx < x + rx; xx += 4) { c.moveTo(xx - 1.4, yy - 1.2); c.lineTo(xx, yy + 1); c.lineTo(xx + 1.4, yy - 1.2); }
  c.stroke(); c.restore();
}
// shiny black plastic (safety) eyes, used by Pierre and Pitaya
function plasticEye(c, x, y, r, p) {
  if (p.hurt) return eye(c, x, y, r, p);
  if (((p.t + 80) % 210) < 6) return line(c, x - r, y, x + r, y, '#111', 1.5);
  ell(c, x, y, r, r, '#0d0d12');
  ell(c, x - r * 0.35, y - r * 0.38, r * 0.34, r * 0.3, '#ffffff');
  ell(c, x + r * 0.38, y + r * 0.36, r * 0.13, r * 0.13, 'rgba(255,255,255,.65)');
}
// crocheted black eyes for Stitch: a small black knot with visible stitches
function knitEye(c, x, y, r, p) {
  if (p.hurt) return eye(c, x, y, r, p);
  if (((p.t + 30) % 200) < 6) return line(c, x - r, y, x + r, y, '#111', 1.5);
  ell(c, x, y, r, r * 1.1, '#141418');
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 0.6; c.beginPath();
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; c.moveTo(x - Math.cos(a) * r * 0.8, y - Math.sin(a) * r * 0.8); c.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); }
  c.stroke();
}
function pierreCamera(c, x, y, s) { // a little camera with a big lens
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#2b2d42'; c.beginPath(); c.roundRect(-8, -5, 16, 10, 2.5); c.fill();
  c.fillStyle = '#3d405b'; c.fillRect(-5, -7.5, 5, 3);
  ell(c, 2, 0, 4.2, 4.2, '#8d99ae'); ell(c, 2, 0, 2.6, 2.6, '#1d2340'); ell(c, 1.2, -0.8, 0.9, 0.9, '#ffffff');
  ell(c, -6, -3, 1, 1, '#f4b41a');
  c.restore();
}
function pierreSuitcase(c) { // brown suitcase covered in travel stickers
  c.fillStyle = '#8a5a2b'; c.beginPath(); c.roundRect(-11, 4, 22, 17, 3); c.fill();
  line(c, -4, 4, -4, 0, '#5a3b22', 2); line(c, 4, 4, 4, 0, '#5a3b22', 2); line(c, -4, 0, 4, 0, '#5a3b22', 2);
  ell(c, -5, 10, 3, 3, '#e63946'); ell(c, 5, 15, 3.2, 2.4, '#2a6fdb'); c.fillStyle = '#f4b41a'; c.fillRect(1, 7, 6, 4); ell(c, -4, 17, 2.4, 2, '#2a9d58');
}

// ---------- Pierre ----------
const PI_BLUE = '#6fb4ea', PI_DARK = '#4f97d2', PI_WHITE = '#fbfaf5';
function drawPierre(c, p) {
  const t = p.actT, an = p.anim, fs = p.run ? Math.sin(p.t * 0.33) * 5 : 0;
  const bob = p.run ? -Math.abs(Math.sin(p.t * 0.33)) * 3 : Math.sin(p.t * 0.06) * 0.8;
  ell(c, -9 + fs, -2, 7, 3, '#f28c28'); ell(c, 10 - fs, -2, 7, 3, '#f28c28');
  c.save(); c.translate(0, bob);
  if (p.run) c.rotate(Math.sin(p.t * 0.33) * 0.05); // a round little waddle
  flipper(c, -23, -34, (an === 'flag' ? -2.4 : 0.5) + (p.air ? Math.sin(p.t * 0.45) * 0.5 : 0), 5, 11, PI_DARK);
  // ball-shaped body and the big round belly, both crocheted
  ell(c, 0, -30, 27, 28, PI_BLUE); crochet(c, 0, -30, 27, 28, 'rgba(40,95,135,.26)');
  ell(c, 5, -24, 19, 19, PI_WHITE); crochet(c, 5, -24, 19, 19, 'rgba(150,140,120,.28)');
  ell(c, -9, -46, 7, 4, 'rgba(255,255,255,.25)', -0.5);
  // plastic eyes and the flat oval beak
  plasticEye(c, 6, -42, 3.6, p); plasticEye(c, 16, -42, 3.6, p);
  ell(c, 15, -34, 9, 3.6, '#f28c28'); line(c, 7, -34, 23, -34, '#c4661a', 0.8);
  // camera: hangs on its strap, or goes up to his eye for a photo
  const photo = an === 'photo' && t < 22;
  if (!photo) {
    c.beginPath(); c.moveTo(-14, -48); c.quadraticCurveTo(-2, -26, 10, -18); c.strokeStyle = '#3d405b'; c.lineWidth = 1.4; c.stroke();
    pierreCamera(c, 10, -16, 0.8);
  }
  // front flipper: on the right side of his body (clear of the beak), hanging outward
  let a = p.atk ? limbAngle(p) : -0.35 - Math.sin(p.t * 0.08) * 0.08;
  if (photo) a = -2.6; else if (an === 'suitcase') a = t < 8 ? -1.1 : -0.35; else if (an === 'flag') a = -2.5; else if (an === 'balloon') a = -2.9;
  flipper(c, 25, -27, a, 5, 11, PI_DARK);
  if (photo) pierreCamera(c, 29, -42, 1);
  if (an === 'suitcase' && t < 8) { const [hx, hy] = limbEnd(25, -27, a, 16); c.save(); c.translate(hx, hy); c.rotate(a); pierreSuitcase(c); c.restore(); }
  c.restore();
}

// ---------- Stitch ----------
const ST_RED = '#d93a48', ST_DARK = '#a82633';
function drawStitch(c, p) {
  const t = p.actT, an = p.anim, fs = p.run ? Math.sin(p.t * 0.38) * 5 : 0;
  const bob = p.run ? -Math.abs(Math.sin(p.t * 0.38)) * 3 : Math.sin(p.t * 0.065) * 0.8;
  ell(c, -7 + fs, -2, 6, 2.6, '#f28c28'); ell(c, 8 - fs, -2, 6, 2.6, '#f28c28');
  c.save(); c.translate(0, bob);
  flipper(c, -16, -24, 0.45 + (p.air ? Math.sin(p.t * 0.45) * 0.5 : 0), 4, 9, ST_DARK);
  // peanut shape: a big bottom part, a narrower waist and a round top part
  ell(c, 0, -19, 18, 18, ST_RED); ell(c, 2, -48, 13.5, 13, ST_RED);
  crochet(c, 0, -19, 18, 18, 'rgba(90,10,20,.25)'); crochet(c, 2, -48, 13.5, 13, 'rgba(90,10,20,.25)');
  // the bottom part has the white belly, just like Pierre's
  ell(c, 4, -17, 13, 13, PI_WHITE); crochet(c, 4, -17, 13, 13, 'rgba(150,140,120,.28)');
  // six very thin red hairs standing straight up
  const sw = Math.sin(p.t * 0.09) * 0.4;
  for (let i = 0; i < 6; i++) {
    const x = -4.5 + i * 2.6, u = (x - 2) / 13.5, top = -48 - 13 * Math.sqrt(Math.max(0, 1 - u * u));
    line(c, x, top + 1.5, x + sw, top - 9, ST_DARK, 0.8);
  }
  // crocheted black eyes and a little beak
  knitEye(c, 6.5, -50, 1.8, p); knitEye(c, 13, -50, 1.8, p);
  poly(c, [[14, -45], [20.5, -43.5], [14, -41.5]], '#f28c28');
  // front flipper with her crochet hook or a ball of yarn
  let a = p.atk ? limbAngle(p) : 0.35 + Math.sin(p.t * 0.09) * 0.08;
  if (an === 'hook') a = -1.6; else if (an === 'yarn') a = t < 8 ? -2.5 : -1.3; else if (an === 'knot') a = -0.2;
  flipper(c, 13, -26, a, 4, 9, ST_DARK);
  const [hx, hy] = limbEnd(13, -26, a, 14);
  if (an === 'hook' && t < 26) { c.save(); c.translate(hx, hy); c.rotate(a); line(c, 0, 0, 0, 26, '#c0c7cf', 2.2); c.beginPath(); c.arc(-2, 26, 2.4, 0, Math.PI); c.strokeStyle = '#c0c7cf'; c.lineWidth = 2.2; c.stroke(); c.restore(); }
  if (an === 'yarn' && t < 8) { ell(c, hx, hy, 6, 6, ST_RED); c.beginPath(); c.arc(hx, hy, 4, 0.3, 2.6); c.strokeStyle = '#ffffff'; c.lineWidth = 0.8; c.stroke(); }
  c.restore();
}

// ---------- Pitaya ----------
const PT_GREEN = '#3dbb4f', PT_DARK = '#2a8a3a', PT_YEL = '#ffd23f';
function drawPitaya(c, p) {
  const an = p.anim, t = p.actT, fs = p.run ? Math.sin(p.t * 0.5) * 4 : 0;
  const fly = an === 'flutter' && t < 30, bob = fly ? 0 : p.run ? -Math.abs(Math.sin(p.t * 0.5)) * 3 : Math.sin(p.t * 0.08) * 0.8;
  [-4 + fs, 5 - fs].forEach(x => { line(c, x, -8, x, -2, '#9a8a7a', 2); line(c, x - 3, -1, x + 4, -1, '#9a8a7a', 1.8); });
  c.save(); c.translate(0, bob);
  if (an === 'peck' && t < 22) { c.translate(0, -16); c.rotate(0.5); c.translate(0, 16); } // leans forward, beak first
  const flap = fly ? Math.sin(p.t * 1.4) * 1.1 : 0;
  flipper(c, -8, -26, (fly ? -2.2 + flap : 0.45 + (p.air ? Math.sin(p.t * 0.5) * 0.6 : 0)), 4.5, 11, PT_YEL);
  // body with a yellow oval belly, and the head, all crocheted like Pierre and Stitch
  ell(c, 0, -20, 13, 17, PT_GREEN); crochet(c, 0, -20, 13, 17, 'rgba(15,70,25,.28)');
  ell(c, 3, -17, 8, 11.5, PT_YEL); crochet(c, 3, -17, 8, 11.5, 'rgba(150,110,10,.3)');
  ell(c, 4, -36, 11, 10, PT_GREEN); crochet(c, 4, -36, 11, 10, 'rgba(15,70,25,.28)');
  [[-1, -45, -0.6], [3, -47, -0.2], [7, -46, 0.3]].forEach(([x, y, r]) => { ell(c, x, y, 2, 4.5, PT_DARK, r); line(c, x, y - 3, x, y + 3, 'rgba(10,50,18,.35)', 0.6); }); // little crocheted head tuft
  plasticEye(c, 5, -38, 2.8, p); plasticEye(c, 12, -38, 2.8, p);
  // hooked parrot beak
  c.fillStyle = '#3a3f4a'; c.beginPath(); c.moveTo(13, -36); c.quadraticCurveTo(22, -37, 20, -29); c.quadraticCurveTo(17, -31, 13, -31); c.closePath(); c.fill();
  let a = p.atk ? limbAngle(p) : 0.4 + Math.sin(p.t * 0.1) * 0.08;
  if (fly) a = -2.2 - flap; else if (an === 'toss') a = t < 8 ? -2.6 : -1.2; else if (an === 'drop') a = t < 8 ? -1.2 : -0.3;
  flipper(c, 6, -26, a, 4.5, 11, PT_YEL);
  if (an === 'toss' && t < 8) { const [hx, hy] = limbEnd(6, -26, a, 15); pitayaFruit(c, hx, hy, 0.8); }
  if (an === 'drop' && t < 8) { const [hx, hy] = limbEnd(6, -26, a, 15); pierreCamera(c, hx, hy + 3, 0.9); }
  c.restore();
}
function pitayaFruit(c, x, y, s) { // a pink dragon fruit with green leaf tips
  c.save(); c.translate(x, y); c.scale(s, s);
  ell(c, 0, 0, 8, 10, '#e83e8c');
  [[-6, -5, -0.8], [6, -4, 0.8], [-6, 4, -2.2], [6, 5, 2.2], [0, -10, 0]].forEach(([px, py, r]) => { c.save(); c.translate(px, py); c.rotate(r); poly(c, [[-2, 0], [2, 0], [0, -5]], '#7cc24a'); c.restore(); });
  ell(c, -2.5, -3, 2, 3, 'rgba(255,255,255,.35)');
  c.restore();
}

// ----- their moves -----
// Pierre's flags: every UN member state (193). They are tiny on screen, so each flag is a simplified version,
// written as layers: F fill · H / V equal stripes · D disc · S star · M crescent · T hoist triangle · N nordic cross
// X cross · Xs short cross · Y saltire · C canton · B middle band · G hoist band · P middle upright band · K middle box
// W rhombus · U union jack corner · Q / Qr diagonal halves · Q4 quarters · Z / Zr diagonal band · I side triangles
// A upright triangle · E two-colour disc · @ a flag the game already draws
const UN_COL = { r: '#ce1126', w: '#ffffff', b: '#0038a8', n: '#012169', l: '#6cace4', g: '#009739', G: '#00563f', y: '#fcd116', k: '#000000', o: '#ff8200', m: '#8a1538', t: '#00a3dd' };
const UN_FLAGS = [
  ['Afghanistan', 'V k r g|D w .2'], ['Albania', 'F r|S k .3'], ['Algeria', 'V g w|M r .3|S r .12 .56'], ['Andorra', 'V b y r'], ['Angola', 'H r k|D y .2'],
  ['Antigua and Barbuda', 'F r|A k .38|A l .3|A w .22|S y .1 .5 .3'], ['Argentina', 'H l w l|D y .1'], ['Armenia', 'H r b o'],
  ['Australia', 'F n|U|S w .14 .25 .75|S w .07 .75 .3|S w .07 .82 .6|S w .07 .7 .8'], ['Austria', 'H r w r'], ['Azerbaijan', 'H t r g|M w .17 .48|S w .07 .56'],
  ['the Bahamas', 'H t y t|T k .4'], ['Bahrain', 'F r|G w .3'], ['Bangladesh', 'F G|D r .3 .45'], ['Barbados', 'V n y n'], ['Belarus', 'H r r g|G w .08'],
  ['Belgium', 'V k y r'], ['Belize', 'H r b b b b b r|D w .3'], ['Benin', 'H y r|G g .4'], ['Bhutan', 'Q y o|D w .12'], ['Bolivia', 'H r y g'],
  ['Bosnia and Herzegovina', 'F b|Qr y b'], ['Botswana', 'F l|B w .3|B k .2'], ['Brazil', 'F g|W y|D n .25'], ['Brunei', 'F y|Z w .3|Z k .15|D r .18'],
  ['Bulgaria', 'H w g r'], ['Burkina Faso', 'H r g|S y .15'], ['Burundi', 'F r|Q4 r g g r|Y w|D w .25'], ['Cabo Verde', 'F b|B w .15|B r .07|S y .08 .38 .62'],
  ['Cambodia', 'H b r r b|D w .15'], ['Cameroon', 'V g r y|S y .12'], ['Canada', '@ canada'], ['the Central African Republic', 'H b w g y|P r'], ['Chad', 'V b y r'],
  ['Chile', 'H w r|C b .33 .5|S w .1 .17 .25'], ['China', '@ china'], ['Colombia', 'H y y b r'], ['Comoros', 'H y w r b|T g .4|M w .14 .15'],
  ['the Congo', 'Q g r|Z y .3'], ['Costa Rica', 'H b w r r w b'], ["Côte d'Ivoire", 'V o w g'], ['Croatia', 'H r w b|D r .17|D w .1'], ['Cuba', 'H b w b w b|T r .4|S w .1 .14'],
  ['Cyprus', 'F w|D o .2|B g .05'], ['Czechia', 'H w r|T b .5'], ['the DR Congo', 'F t|Z y .32|Z r .22|S y .14 .15 .25'], ['Denmark', 'F r|N w'],
  ['Djibouti', 'H t g|T w .45|S r .08 .15'], ['Dominica', 'F g|X y|D r .22|S g .08'], ['the Dominican Republic', 'Q4 b r r b|X w'], ['Ecuador', 'H y y b r|D o .15'],
  ['Egypt', '@ egypt'], ['El Salvador', 'H b w b|D y .1'], ['Equatorial Guinea', 'H g w r|T b .3'], ['Eritrea', 'H g t|T r .95|D y .15 .25'], ['Estonia', 'H b k w'],
  ['Eswatini', 'H b y r r y b|D w .12'], ['Ethiopia', 'H g y r|D b .25|S y .15'], ['Fiji', 'F l|U|D w .15 .72'], ['Finland', 'F w|N b'], ['France', '@ france'],
  ['Gabon', 'H g y b'], ['the Gambia', 'H r b g|B w .4|B b .25'], ['Georgia', 'F w|X r'], ['Germany', 'H k r y'], ['Ghana', 'H r y g|S k .15'],
  ['Greece', 'H b w b w b w b w b|C b .4 .55|Xs w'], ['Grenada', 'F r|K y .82 .74|Q4 y g g y|D r .12'], ['Guatemala', 'V l w l|D g .12'], ['Guinea', 'V r y g'],
  ['Guinea-Bissau', 'H y g|G r .35|S k .12 .17'], ['Guyana', 'F g|T w 1|T y .95|T k .5|T r .45'], ['Haiti', 'H b r|K w .3 .3'], ['Honduras', 'H b w b|S b .08'],
  ['Hungary', 'H r w g'], ['Iceland', 'F b|N w r'], ['India', 'H o w g|D b .12'], ['Indonesia', '@ indonesia'], ['Iran', 'H g w r|D r .1'], ['Iraq', 'H r w k|S g .1'],
  ['Ireland', 'V g w o'], ['Israel', 'H w b w w w b w|S b .17'], ['Italy', '@ italy'], ['Jamaica', 'F g|I k|Y y'], ['Japan', '@ cherry'],
  ['Jordan', 'H k w g|T r .45|S w .07 .15'], ['Kazakhstan', 'F t|D y .2'], ['Kenya', 'H k r g|B w .38|B r .28|D r .2|D k .1'], ['Kiribati', 'H r r b w|D y .15 .5 .35'],
  ['Kuwait', 'H g w r|T k .3'], ['Kyrgyzstan', 'F r|D y .25|D r .12'], ['Laos', 'H r b b r|D w .2'], ['Latvia', 'H m m w m m'], ['Lebanon', 'H r w w r|S g .15'],
  ['Lesotho', 'H b w w g|D k .12'], ['Liberia', 'H r w r w r w r w r w r|C n .4 .45|S w .12 .2 .23'], ['Libya', 'H r k k g|M w .18 .48|S w .07 .56'],
  ['Liechtenstein', 'H b r|S y .12 .2 .3'], ['Lithuania', 'H y g r'], ['Luxembourg', 'H r w l'], ['Madagascar', 'H r g|G w .35'], ['Malawi', 'H k r g|D r .15 .5 .17'],
  ['Malaysia', '@ malaysia'], ['the Maldives', 'F r|K g|M w .15 .52'], ['Mali', 'V g y r'], ['Malta', 'V w r'], ['the Marshall Islands', 'F b|Z o .2|S w .14 .2 .3'],
  ['Mauritania', 'F g|M y .25 .5 .55|S y .08 .5 .3'], ['Mauritius', 'H r b y g'], ['Mexico', '@ mexico'], ['Micronesia', 'F l|S w .1 .5 .25|S w .1 .3 .5|S w .1 .7 .5|S w .1 .5 .75'],
  ['Moldova', 'V b y r|D o .12'], ['Monaco', 'H r w'], ['Mongolia', 'V r b r|S y .1 .17'], ['Montenegro', 'F r|K y .9 .84|K r .86 .78|D y .22'], ['Morocco', '@ morocco'],
  ['Mozambique', 'H g k y|B w .38|B k .3|T r .4|S y .1 .15'], ['Myanmar', 'H y g r|S w .3'], ['Namibia', 'Q b g|Z w .35|Z r .25|D y .12 .18 .25'],
  ['Nauru', 'F n|B y .08|S w .12 .3 .7'], ['Nepal', 'F w|T n .95|T r .88|D w .1 .2 .35|D w .12 .2 .7'], ['the Netherlands', '@ netherlands'],
  ['New Zealand', 'F n|U|S r .1 .75 .3|S r .1 .7 .55|S r .1 .82 .5|S r .1 .75 .78'], ['Nicaragua', 'H b w b|D y .1'], ['Niger', 'H o w g|D o .13'], ['Nigeria', 'V g w g'],
  ['North Korea', 'H b r b|D w .18 .35|S r .15 .35'], ['North Macedonia', 'F r|Y y|X y|D y .2|D r .14|D y .1'], ['Norway', 'F r|N w b'], ['Oman', 'H w r g|G r .3'],
  ['Pakistan', 'F G|G w .25|M w .3 .62|S w .1 .7 .42'], ['Palau', 'F l|D y .3 .45'], ['Panama', 'Q4 w r b w|S b .1 .25 .25|S r .1 .75 .75'],
  ['Papua New Guinea', 'Qr r k|S w .1 .25 .7|S y .12 .7 .3'], ['Paraguay', 'H r w b|D y .1'], ['Peru', 'V r w r'], ['the Philippines', 'H b r|T w .45|D y .1 .15'],
  ['Poland', 'H w r'], ['Portugal', 'V g r r|D y .2 .4'], ['Qatar', 'F m|G w .35'], ['Romania', 'V b y r'], ['Russia', 'H w b r'], ['Rwanda', 'H l l y g|D y .12 .8 .3'],
  ['Saint Kitts and Nevis', 'Q g r|Z y .35|Z k .25|S w .07 .38 .62|S w .07 .62 .38'], ['Saint Lucia', 'F l|A w .22|A k .19|A y .14'], ['Saint Vincent and the Grenadines', 'V b y g|D g .12'],
  ['Samoa', 'F r|C b .5 .5|S w .08 .25 .25'], ['San Marino', 'H w l'], ['Sao Tome and Principe', 'H g y g|T r .3|S k .1 .45|S k .1 .7'], ['Saudi Arabia', 'F G|B w .05'],
  ['Senegal', 'V g y r|S g .13'], ['Serbia', 'H r b w'], ['Seychelles', 'H b y r w g'], ['Sierra Leone', 'H g w b'], ['Singapore', '@ singapore'],
  ['Slovakia', 'H w b r|D r .2 .35'], ['Slovenia', 'H w b r|D b .15 .3 .38'], ['the Solomon Islands', 'Q b g|Z y .12|S w .07 .15 .2'], ['Somalia', 'F l|S w .25'],
  ['South Africa', '@ southafrica'], ['South Korea', 'F w|E r b .25'], ['South Sudan', 'H k r g|B w .38|B r .3|T b .4|S y .1 .13'], ['Spain', 'H r y y r'],
  ['Sri Lanka', 'F y|G g .12|K m .6 .8'], ['Sudan', 'H r w k|T g .4'], ['Suriname', 'H g r g|B w .45|B r .35|S y .15'], ['Sweden', '@ sweden'],
  ['Switzerland', 'F r|Xs w'], ['Syria', 'H r w k|S g .1 .38|S g .1 .62'], ['Tajikistan', 'H r w g|D y .1'], ['Tanzania', 'Q g l|Z y .35|Z k .25'],
  ['Thailand', 'H r w b b w r'], ['Timor-Leste', 'F r|T y .5|T k .35|S w .08 .13'], ['Togo', 'H g y g y g|C r .4 .6|S w .12 .2 .3'], ['Tonga', 'F r|C w .4 .5'],
  ['Trinidad and Tobago', 'F r|Zr w .35|Zr k .25'], ['Tunisia', 'F r|D w .28|M r .2|S r .08 .54'], ['Türkiye', 'F r|M w .28 .42|S w .1 .55'], ['Turkmenistan', 'F g|G m .25'],
  ['Tuvalu', 'F l|U|S y .07 .65 .3|S y .07 .8 .6|S y .07 .7 .8'], ['Uganda', 'H k y r k y r|D w .2'], ['Ukraine', 'H b y'], ['the United Arab Emirates', 'H g w k|G r .25'],
  ['the United Kingdom', 'F n|U 1'], ['the United States', '@ usa'], ['Uruguay', 'H w b w b w b w b w|C w .4 .55|D y .12 .2 .28'], ['Uzbekistan', 'H t w g|M w .13 .15 .2'],
  ['Vanuatu', 'H r g|B k .1|T k .45|D y .1 .15'], ['Venezuela', 'H y b r|S w .08'], ['Viet Nam', 'F r|S y .3'], ['Yemen', 'H r w k'], ['Zambia', 'F g|K o .12 .4|S o .1 .85 .22'],
  ['Zimbabwe', 'H g y r k r y g|T w .45|S r .1 .15']
];
function drawUN(c, spec, x, y, w, h) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.lineCap = 'butt';
  const star = (sx, sy, r, col) => poly(c, [...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; return [sx + Math.cos(a) * rr, sy + Math.sin(a) * rr]; }), col);
  const rect = (col, rx, ry, rw, rh) => { c.fillStyle = col; c.fillRect(rx, ry, rw, rh); };
  spec.split('|').forEach(seg => {
    const [op, ...a] = seg.trim().split(/\s+/), C = UN_COL[a[0]] || a[0], C2 = UN_COL[a[1]] || a[1];
    const n = (i, d) => a[i] !== undefined && !isNaN(+a[i]) ? +a[i] : d;
    const cx = x + w * n(2, 0.5), cy = y + h * n(3, 0.5);
    switch (op) {
      case '@': c.restore(); drawFlag(c, a[0], x, y, w, h); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); break;
      case 'F': rect(C, x, y, w, h); break;
      case 'H': a.forEach((k, i) => rect(UN_COL[k], x, y + h * i / a.length, w, h / a.length + 0.5)); break;
      case 'V': a.forEach((k, i) => rect(UN_COL[k], x + w * i / a.length, y, w / a.length + 0.5, h)); break;
      case 'D': ell(c, cx, cy, h * n(1, 0.2), h * n(1, 0.2), C); break;
      case 'S': star(cx, cy, h * n(1, 0.2), C); break;
      case 'M': { const r = h * n(1, 0.3); c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 6.283); c.clip(); c.beginPath(); c.rect(x, y, w, h); c.arc(cx + r * 0.35, cy, r * 0.82, 0, 6.283); c.fillStyle = C; c.fill('evenodd'); c.restore(); break; }
      case 'T': poly(c, [[x, y], [x + w * n(1, 0.4), y + h / 2], [x, y + h]], C); break;
      case 'N': { const vx = x + w * 0.36, t1 = h * 0.22; rect(C, vx - t1 / 2, y, t1, h); rect(C, x, y + h / 2 - t1 / 2, w, t1); if (a[1]) { const t2 = h * 0.11; rect(C2, vx - t2 / 2, y, t2, h); rect(C2, x, y + h / 2 - t2 / 2, w, t2); } break; }
      case 'X': { const t1 = h * 0.2; rect(C, x + w / 2 - t1 / 2, y, t1, h); rect(C, x, y + h / 2 - t1 / 2, w, t1); break; }
      case 'Xs': { const t1 = h * 0.18, L = h * 0.6; rect(C, x + w / 2 - t1 / 2, y + h / 2 - L / 2, t1, L); rect(C, x + w / 2 - L / 2, y + h / 2 - t1 / 2, L, t1); break; }
      case 'Y': line(c, x, y, x + w, y + h, C, h * 0.15); line(c, x + w, y, x, y + h, C, h * 0.15); break;
      case 'C': rect(C, x, y, w * n(1, 0.4), h * n(2, 0.5)); break;
      case 'B': { const t1 = h * n(1, 0.33); rect(C, x, y + h / 2 - t1 / 2, w, t1); break; }
      case 'G': rect(C, x, y, w * n(1, 0.25), h); break;
      case 'P': { const t1 = w * n(1, 0.2); rect(C, x + w / 2 - t1 / 2, y, t1, h); break; }
      case 'K': { const kw = w * n(1, 0.5), kh = h * n(2, 0.5); rect(C, x + w / 2 - kw / 2, y + h / 2 - kh / 2, kw, kh); break; }
      case 'W': poly(c, [[x + w * 0.08, y + h / 2], [x + w / 2, y + h * 0.1], [x + w * 0.92, y + h / 2], [x + w / 2, y + h * 0.9]], C); break;
      case 'U': { const s = a[0] !== undefined ? +a[0] : 0.5, uw = w * s, uh = h * s;
        c.save(); c.beginPath(); c.rect(x, y, uw, uh); c.clip(); rect(UN_COL.n, x, y, uw, uh);
        line(c, x, y, x + uw, y + uh, '#ffffff', uh * 0.2); line(c, x + uw, y, x, y + uh, '#ffffff', uh * 0.2);
        line(c, x, y, x + uw, y + uh, '#c8102e', uh * 0.07); line(c, x + uw, y, x, y + uh, '#c8102e', uh * 0.07);
        rect('#ffffff', x + uw / 2 - uh * 0.17, y, uh * 0.34, uh); rect('#ffffff', x, y + uh / 2 - uh * 0.17, uw, uh * 0.34);
        rect('#c8102e', x + uw / 2 - uh * 0.1, y, uh * 0.2, uh); rect('#c8102e', x, y + uh / 2 - uh * 0.1, uw, uh * 0.2); c.restore(); break; }
      case 'Q': poly(c, [[x, y], [x + w, y], [x, y + h]], C); poly(c, [[x + w, y], [x + w, y + h], [x, y + h]], C2); break;
      case 'Qr': poly(c, [[x, y], [x + w, y], [x + w, y + h]], C); poly(c, [[x, y], [x, y + h], [x + w, y + h]], C2); break;
      case 'Q4': a.forEach((k, i) => rect(UN_COL[k], x + (i % 2) * w / 2, y + (i >> 1) * h / 2, w / 2 + 0.5, h / 2 + 0.5)); break;
      case 'Z': line(c, x - 2, y + h + 2, x + w + 2, y - 2, C, h * n(1, 0.3)); break;
      case 'Zr': line(c, x - 2, y - 2, x + w + 2, y + h + 2, C, h * n(1, 0.3)); break;
      case 'I': poly(c, [[x, y], [x + w * 0.4, y + h / 2], [x, y + h]], C); poly(c, [[x + w, y], [x + w * 0.6, y + h / 2], [x + w, y + h]], C); break;
      case 'A': { const hw = w * n(1, 0.2); poly(c, [[x + w / 2, y + h * 0.12], [x + w / 2 + hw, y + h * 0.9], [x + w / 2 - hw, y + h * 0.9]], C); break; }
      case 'E': { const r = h * n(2, 0.25); c.beginPath(); c.arc(x + w / 2, y + h / 2, r, Math.PI, 0); c.fillStyle = C; c.fill(); c.beginPath(); c.arc(x + w / 2, y + h / 2, r, 0, Math.PI); c.fillStyle = C2; c.fill(); break; }
    }
  });
  c.restore(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 1; c.strokeRect(x, y, w, h);
}
const unPics = {};
function unPic(spec) { // each flag is painted once into a little picture and reused
  if (!unPics[spec]) { const cv2 = document.createElement('canvas'); cv2.width = 144; cv2.height = 92; const g = cv2.getContext('2d'); g.scale(2, 2); drawUN(g, spec, 0.5, 0.5, 71, 45); unPics[spec] = cv2; }
  return unPics[spec];
}
function unWavy(c, spec, x, y, w, h, t) { // the flag drawn in strips that ripple in the wind
  const pic = unPic(spec), k = 12, sw = pic.width / k;
  for (let i = 0; i < k; i++) { const dy = Math.sin(t * 0.12 - i * 0.55) * 3 * (i / k); c.drawImage(pic, i * sw, 0, sw + 0.5, pic.height, x + i * w / k, y + dy, w / k + 0.6, h); }
}
Object.assign(SPECIALS, {
  snapshot(f) { // Pierre: takes a photo; the polaroid slides out of the camera and the wind blows it at foes
    return {
      dur: 30, anim: 'photo', update(f, t) {
        f.vx *= 0.7; if (!f.ground) f.vy = Math.min(f.vy, 2);
        if (t === 5) tone(1400, 0.04, 'square', 0.03);
        if (t === 12) { // the flash (just for show)
          noise(0.06, 0.1, 5000); tone(1900, 0.1, 'sine', 0.04, -600);
          fx(f, { x: f.x + f.facing * 30, y: f.y - 42, vx: 0, vy: 0, life: 6, drawFn(c, p) {
            c.globalAlpha = p.life / 6; const g = c.createRadialGradient(0, 0, 1, 0, 0, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
            c.fillStyle = g; c.fillRect(-30, -30, 60, 60); line(c, -20, 0, 20, 0, '#ffffff', 2); line(c, 0, -20, 0, 20, '#ffffff', 2);
          } });
        }
        if (t !== 15) return;
        tone(600, 0.15, 'square', 0.02, -200); // the printer whirr
        const dir = f.facing;
        fx(f, { kind: 'polaroid', x: f.x + dir * 30, y: f.y - 40, vx: dir * 0.6, vy: 0.5, life: 90, r: 11, dmg: 7, kb: 4.5, growth: 0.07, ang: 40, dir,
          upd(p) {
            if (p.t < 10) { p.vx = p.dir * 0.6; p.vy = 0.5; return; } // slides out of the camera
            p.vx += (p.dir * 6.5 - p.vx) * 0.15; p.vy = Math.sin(p.t * 0.22) * 1.8 - 0.25; // then the wind takes it
            if (p.t % 12 === 0) parts.push({ x: p.x - p.dir * 14, y: p.y + (Math.random() - 0.5) * 10, vx: -p.dir * 2, vy: 0, life: 10, max: 10, col: '#ffffff', size: 2, type: 'dot' });
          },
          onHit(o) { floatText(o.x, o.y - o.h - 22, 'Nice shot!', '#2a6fdb'); },
          drawFn(c, p) {
            c.rotate(p.t < 10 ? 0 : Math.sin(p.t * 0.3) * 0.5 + p.dir * 0.2);
            c.fillStyle = '#fbfaf5'; c.fillRect(-8, -9, 16, 19); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 0.8; c.strokeRect(-8, -9, 16, 19);
            // the picture slowly develops
            const dev = Math.min(1, p.t / 30);
            c.fillStyle = '#2b2d42'; c.fillRect(-6, -7, 12, 11);
            c.globalAlpha *= dev; c.fillStyle = '#8fd3ff'; c.fillRect(-6, -7, 12, 11);
            ell(c, 3, -4, 2, 2, '#ffd23f'); c.fillStyle = '#4caf50'; c.beginPath(); c.moveTo(-6, 4); c.quadraticCurveTo(-1, -3, 6, 4); c.fill();
          } });
      }, box: () => null, ctrl: true, cool: 40
    };
  },
  yarnball(f) { // Stitch: throws a ball of red yarn in an arc
    return {
      dur: 24, anim: 'yarn', update(f, t) {
        if (t !== 8) return;
        sfx.throw();
        fx(f, { kind: 'yarn', x: f.x + f.facing * 22, y: f.y - 40, vx: f.facing * 8, vy: -4.5, g: 0.33, life: 90, r: 10, dmg: 6, kb: 4.5, growth: 0.07, ang: 42,
          onHit(o) { burst(o.x, o.y - o.h * 0.6, ST_RED, 6, 3, 3); },
          drawFn(c, p) {
            c.rotate(p.t * 0.2 * Math.sign(p.vx || 1));
            ell(c, 0, 0, 9, 9, ST_RED); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 0.9;
            [0, 1, 2].forEach(k => { c.beginPath(); c.arc(0, 0, 3 + k * 2.5, 0.3 + k, 2.8 + k); c.stroke(); });
          } });
      }, box: () => null, ctrl: true, cool: 26
    };
  },
  pitayatoss(f) { // Pitaya: tosses a dragon fruit
    return {
      dur: 24, anim: 'toss', update(f, t) {
        if (t !== 8) return;
        sfx.throw();
        fx(f, { kind: 'pitaya', x: f.x + f.facing * 20, y: f.y - 28, vx: f.facing * 10, vy: 0, life: 60, r: 10, dmg: 7, kb: 5, growth: 0.08, ang: 35,
          onHit(o) { noise(0.1, 0.1, 900); burst(o.x, o.y - o.h * 0.6, '#e83e8c', 10, 3, 4); burst(o.x, o.y - o.h * 0.6, '#ffffff', 5, 2, 3); },
          drawFn(c, p) { c.rotate(p.t * 0.18 * Math.sign(p.vx || 1)); pitayaFruit(c, 0, 0, 1); } });
      }, box: () => null, ctrl: true, cool: 28
    };
  }
});
['snapshot', 'yarnball', 'pitayatoss'].forEach(s => RANGED.add(s));
SPC_DESC.snapshot = 'Takes a photo: the polaroid slides out of the camera and the wind blows it into foes';
SPC_DESC.yarnball = 'Throws a ball of red yarn in an arc';
SPC_DESC.pitayatoss = 'Launches a juicy dragon fruit straight ahead';

Object.assign(UPS, {
  balloon(f) { // Pierre: a hot-air balloon lifts him up
    return {
      dur: 44, anim: 'balloon', update(f, t) {
        if (t === 3) {
          tone(420, 0.35, 'sine', 0.04, 300);
          fx(f, { vx: 0, vy: 0, life: 40, upd: follow(f, 0, -100), drawFn(c, p) {
            c.globalAlpha = Math.min(1, p.life / 8, p.t / 4);
            line(c, -12, 18, -6, 42, '#6b4423', 1.2); line(c, 12, 18, 6, 42, '#6b4423', 1.2);
            ell(c, 0, -4, 25, 28, '#e63946'); ell(c, 0, -4, 14, 28, '#f4b41a'); ell(c, 0, -4, 5, 28, '#2a6fdb');
            ell(c, -11, -16, 5, 8, 'rgba(255,255,255,.35)', -0.4);
            c.fillStyle = '#8a5a2b'; c.fillRect(-7, 20, 14, 4);
          } });
        }
        if (t >= 3 && t < 34) { f.vy = -7.2; f.vx = f.facing * 2.2; }
      }, box: t => t >= 3 && t < 20 ? { ox: 0, oy: -104, w: 56, h: 60, dmg: 7, kb: 6, growth: 0.09, ang: 85 } : null, ctrl: true
    };
  },
  pompom(f) { // Stitch: bounces up off a big springy pom-pom of yarn
    return {
      dur: 34, anim: 'pompom', update(f, t) {
        if (t !== 3) return;
        sfx.boing(); f.vy = -15.5; f.vx = f.facing * 2;
        const x = f.x, y = f.y;
        fx(f, { x, y, vx: 0, vy: 0, life: 18, drawFn(c, p) {
          const sq = p.t < 4 ? 0.6 : 1; c.globalAlpha = Math.min(1, p.life / 6);
          ell(c, 0, -8 * sq, 16, 10 * sq, ST_RED); crochet(c, 0, -8 * sq, 16, 10 * sq, 'rgba(255,255,255,.5)');
        } });
      }, box: t => t >= 3 && t < 14 ? { ox: 0, oy: -22, w: 50, h: 58, dmg: 7, kb: 6, growth: 0.09, ang: 85 } : null, ctrl: true
    };
  },
  flutter(f) { // Pitaya: flaps up fast, pecking anyone on the way
    return {
      dur: 34, multi: 4, anim: 'flutter', update(f, t) {
        if (t >= 3 && t < 28) {
          f.vy = -6.8;
          if (t % 5 === 0) tone(1100 + t * 10, 0.03, 'triangle', 0.03);
          if (t % 4 === 0) parts.push({ x: f.x + (Math.random() - 0.5) * 20, y: f.y - 10, vx: (Math.random() - 0.5) * 2, vy: 1.5, life: 20, max: 20, col: t % 8 ? PT_GREEN : PT_YEL, size: 3, type: 'dot' });
        }
        if (t === 27) this.hit.clear();
      }, box: t => t >= 3 && t < 26 ? { ox: 0, oy: -32, w: 50, h: 50, dmg: 2, kb: 2.5, growth: 0.02, ang: 80 } : t >= 27 && t < 31 ? { ox: 0, oy: -40, w: 56, h: 50, dmg: 4, kb: 6, growth: 0.08, ang: 85 } : null, ctrl: true
    };
  }
});
UP_DESC.balloon = 'A striped hot-air balloon lifts him up; the balloon hits foes above';
UP_DESC.pompom = 'Bounces high up off a big springy pom-pom of yarn';
UP_DESC.flutter = 'Flaps up fast, pecking everyone on the way';

Object.assign(SIDE_SPC, {
  pierre: { name: 'Rolling Suitcase', desc: 'Sends his suitcase rolling down the stage on its wheels. Can be used once every second', make(f) {
    return { dur: 28, anim: 'suitcase', update(f, t) {
        f.vx *= 0.7;
        if (t !== 8) return;
        sfx.throw(); tone(300, 0.1, 'square', 0.03);
        const dir = f.facing;
        fx(f, { kind: 'suitcase', x: f.x + dir * 28, y: f.y - 14, vx: dir * 7.5, vy: 0, g: 0.45, roll: true, life: 150, r: 13, dmg: 10, kb: 6.5, growth: 0.12, ang: 38, dir,
          upd(p) { p.vx = p.dir * 7.5; if (p.t % 6 === 0) tone(180 + (p.t % 12) * 10, 0.03, 'square', 0.015); },
          onHit: o => floatText(o.x, o.y - o.h - 24, 'Bon voyage!', '#2a6fdb'),
          drawFn(c, p) {
            if (p.life < 30 && p.life % 6 < 3) c.globalAlpha = 0.45;
            c.scale(p.dir, 1); c.translate(0, -6);
            pierreSuitcase(c);
            line(c, -9, 2, -9, -10, '#5a3b22', 1.6); line(c, -9, -10, -5, -10, '#5a3b22', 1.6); // pulled-up handle
            [-6, 6].forEach(x => { ell(c, x, 22, 3, 3, '#1d2340'); line(c, x, 22, x + Math.cos(p.x * 0.3) * 2.4, 22 + Math.sin(p.x * 0.3) * 2.4, '#8d99ae', 1); }); // spinning wheels
          } });
      }, box: () => null, ctrl: false, cool: typeof COOL_SCALE !== 'undefined' && COOL_SCALE > 0 ? Math.round(60 / COOL_SCALE) : 60 };
  } },
  stitch: { name: 'Hook Lunge', desc: 'Lunges forward with her big crochet hook', make(f) {
    return { dur: 34, anim: 'hook', update(f, t) {
        if (t === 6) sfx.swing();
        if (t >= 6 && t < 16) f.vx = f.facing * 9; else f.vx *= 0.8;
      }, box: t => t >= 6 && t < 16 ? { ox: 34, oy: -30, w: 50, h: 30, dmg: 9, kb: 6, growth: 0.12, ang: 34 } : null, ctrl: false, cool: 30 };
  } },
  pitaya: { name: 'Peck Rush', desc: 'Darts forward beak first, pecking everything in the way', make(f) {
    return { dur: 30, multi: 3, anim: 'peck', update(f, t) {
        if (t >= 4 && t < 18) { f.vx = f.facing * 10.5; f.vy = Math.min(f.vy, 0.5); if (t % 3 === 0) tone(1500, 0.02, 'square', 0.02); } else f.vx *= 0.75;
        if (t === 18) this.hit.clear();
      }, box: t => t >= 4 && t < 18 ? { ox: 24, oy: -30, w: 40, h: 28, dmg: 2, kb: 2, growth: 0.02, ang: 30 } : t >= 18 && t < 22 ? { ox: 28, oy: -30, w: 44, h: 32, dmg: 5, kb: 6, growth: 0.1, ang: 36 } : null, ctrl: false, cool: 30 };
  } }
});
Object.assign(DOWN_SPC, {
  pierre: { name: 'Flag Plant', desc: 'Plants the flag of a country he visited. The next foe who walks into it is launched', make(f) {
    return { dur: 26, anim: 'flag', update(f, t) {
        f.vx *= 0.6;
        if (t !== 9) return;
        const x = f.x + f.facing * 32, s = floorUnder(x, f.y - 4);
        if (!s) return;
        capOwned(f, 'pflag', 2); tone(900, 0.06, 'triangle', 0.04); burst(x, s.y, '#c8b890', 6, 2, 3);
        const [nm, cc] = UN_FLAGS[Math.floor(Math.random() * UN_FLAGS.length)];
        floatText(x, s.y - 60, nm.replace(/^the /, '').replace(/^./, m => m.toUpperCase()), '#2a6fdb');
        fx(f, { kind: 'pflag', x, y: s.y - 4, vx: 0, vy: 0, trap: true, landed: true, life: 480, r: 18, dmg: 9, kb: 7, growth: 0.11, ang: 80, cc,
          onHit: o => { tone(700, 0.1, 'square', 0.04); floatText(o.x, o.y - o.h - 22, 'Greetings from ' + nm + '!', '#2a6fdb'); },
          drawFn(c, p) {
            if (p.life < 90 && frame % 10 < 5) c.globalAlpha = 0.45;
            line(c, 0, 4, 0, -40, '#8a8f98', 2.2); ell(c, 0, -41, 2, 2, '#f4b41a');
            unWavy(c, p.cc, 1, -40, 24, 15, p.t);
          } });
      }, box: () => null, ctrl: false, cool: 50 };
  } },
  stitch: { name: 'Knot Trap', desc: 'Drops a tangle of yarn on the floor. Whoever walks into it gets stuck for a moment', make(f) {
    return { dur: 22, anim: 'knot', update(f, t) {
        if (t !== 7) return;
        capOwned(f, 'knot', 1); sfx.throw();
        fx(f, { kind: 'knot', x: f.x + f.facing * 28, y: f.y - 20, vx: f.facing * 2, vy: -2, g: 0.4, life: 600, trap: true, dmg: 5, kb: 2, growth: 0.02, ang: 80, stun: 50, stunText: 'Tangled!',
          upd(p) { if (settle(p, 4)) p.r = 16; },
          drawFn(c, p) {
            if (p.landed && p.life < 120 && frame % 10 < 5) c.globalAlpha = 0.4;
            c.lineWidth = 1.6;
            [[ST_RED, 0], ['#ffffff', 1], [ST_RED, 2], [ST_DARK, 3]].forEach(([col, k]) => { c.strokeStyle = col; c.beginPath(); c.ellipse(-4 + k * 3, -3 - (k % 2) * 2, 7, 4, k * 0.7, 0, Math.PI * 2); c.stroke(); });
            line(c, 8, -2, 16, 1, ST_RED, 1.4);
          } });
      }, box: () => null, ctrl: true, cool: 34 };
  } },
  pitaya: { name: 'Camera Drop', desc: "Drops Pierre's camera on foes below. It breaks with a flash when it hits the floor", make(f) {
    return { dur: 26, anim: 'drop', update(f, t) {
        f.vx *= 0.7; if (!f.ground) f.vy = Math.min(f.vy, 1);
        if (t !== 8) return;
        capOwned(f, 'pcam', 1); tone(900, 0.06, 'triangle', 0.04);
        fx(f, { kind: 'pcam', x: f.x + f.facing * 8, y: f.y - (f.ground ? 46 : 8), vx: f.facing * 0.5, vy: f.ground ? -2 : 2, g: 0.5, life: 120, r: 11, dmg: 10, kb: 6, growth: 0.11, ang: -60,
          onHit(o) { floatText(o.x, o.y - o.h - 22, 'Click!', '#2a6fdb'); noise(0.08, 0.12, 2500); },
          upd(p) { // breaks with a flash on the floor
            const s = typeof floorUnder === 'function' ? floorUnder(p.x, p.y - 12) : null;
            if (p.vy > 0 && s && p.y + 6 >= s.y) {
              p.life = 0; noise(0.1, 0.12, 3500); tone(1900, 0.08, 'sine', 0.04, -900);
              burst(p.x, s.y - 4, '#2b2d42', 8, 3, 3); burst(p.x, s.y - 4, '#ffffff', 6, 3, 3); ring(p.x, s.y - 8, '#ffffff', 34);
            }
          },
          drawFn(c, p) { c.rotate(p.t * 0.15); pierreCamera(c, 0, 0, 1.3); } });
      }, box: () => null, ctrl: true, cool: 40 };
  } }
});

// ----- the three fighters -----
const PIERRE_CREW = [
  { id: 'pierre', name: 'Pierre', tag: 'World traveller. Been to every country.', color: PI_BLUE, accent: '#f28c28', draw: drawPierre, dotColor: PI_BLUE,
    w: 54, h: 60, weight: 0.92, speed: 5.3, airSpeed: 4.8, jump: 13.2, airJumps: 1, fall: 0.6,
    special: 'snapshot', upSpecial: 'balloon', specialName: 'Snapshot', upName: 'Hot-Air Balloon', upDesc: 'A striped hot-air balloon lifts him up', jabName: 'Flipper Pat', sideName: 'Belly Bump',
    stats: { power: 3, speed: 4, weight: 2 },
    atk: { fwd: A(32, -30, 42, 32, 7, 5, 0.11, 38, 4, 4, 10), side: A(38, -26, 52, 36, 10, 6.5, 0.13, 32, 7, 5, 15), up: A(4, -70, 56, 36, 8, 6, 0.11, 86, 5, 4, 12), down: A(2, -2, 46, 30, 9, 5.5, 0.1, -72, 6, 5, 13, true) },
    skins: [['Classic', 'none', PI_BLUE], ['Mint', 'hue-rotate(-50deg)', '#8ee6c0'], ['Lilac', 'hue-rotate(60deg)', '#b79ce6'], ['Sunset', 'hue-rotate(160deg)', '#e6a88e']] },
  { id: 'stitch', name: 'Stitch', tag: "Pierre's crew. Crocheted with love.", color: ST_RED, accent: '#ffffff', draw: drawStitch, dotColor: ST_RED,
    w: 40, h: 64, weight: 0.92, speed: 5.2, airSpeed: 4.8, jump: 13.6, airJumps: 1, fall: 0.6,
    special: 'yarnball', upSpecial: 'pompom', specialName: 'Yarn Ball', upName: 'Pom-Pom Bounce', upDesc: 'Bounces high off a springy pom-pom of yarn', jabName: 'Hook Poke', sideName: 'Peanut Bump',
    stats: { power: 3, speed: 4, weight: 2 },
    atk: { fwd: A(28, -28, 38, 30, 6, 4.5, 0.1, 40, 3, 3, 9), side: A(36, -24, 50, 32, 9, 6, 0.12, 34, 6, 4, 13), up: A(4, -72, 50, 34, 7, 6, 0.11, 88, 4, 4, 10), down: A(2, -2, 42, 30, 8, 5, 0.1, -72, 5, 5, 12, true) },
    skins: [['Classic', 'none', ST_RED], ['Ocean', 'hue-rotate(200deg)', '#3a6fd9'], ['Lime', 'hue-rotate(100deg)', '#6cc24a'], ['Bubblegum', 'hue-rotate(320deg) brightness(1.15)', '#ff8fab']] },
  { id: 'pitaya', name: 'Pitaya', tag: "Pierre's crew. Small, green and loud.", color: PT_GREEN, accent: PT_YEL, draw: drawPitaya, dotColor: PT_GREEN, pscale: 1.15,
    w: 34, h: 44, weight: 0.72, speed: 6.0, airSpeed: 5.6, jump: 13.8, airJumps: 3, fall: 0.5,
    special: 'pitayatoss', upSpecial: 'flutter', specialName: 'Pitaya Toss', upName: 'Flutter Up', upDesc: 'Flaps up fast, pecking everyone on the way', jabName: 'Peck', sideName: 'Wing Slap',
    stats: { power: 2, speed: 5, weight: 1 },
    atk: { fwd: A(24, -22, 32, 24, 5, 4, 0.1, 40, 2, 3, 7), side: A(32, -22, 44, 26, 8, 5.5, 0.12, 34, 5, 4, 11), up: A(4, -52, 40, 30, 6, 5.5, 0.1, 88, 3, 4, 9), down: A(2, -2, 36, 26, 7, 4.5, 0.09, -70, 4, 4, 10, true) },
    skins: [['Classic', 'none', PT_GREEN], ['Macaw', 'hue-rotate(-120deg) saturate(1.3)', '#e04a3a'], ['Sky', 'hue-rotate(90deg)', '#3a9fe0'], ['Sunny', 'hue-rotate(-60deg) brightness(1.1)', '#f4b41a']] }
];
PIERRE_CREW.forEach(d => { d.skins = d.skins.map(([name, f, dot]) => ({ name, f, dot })); });
// all three are secret fighters: Pierre first, then his crew one after the other
const CREW_LOCK = {
  pierre: { text: 'Fight on 5 country stages', ok: (g, w) => typeof playedCountries === 'function' && playedCountries(save) >= 5 },
  stitch: { text: 'Win a match as Pierre', ok: (g, w) => w && w.def.id === 'pierre' },
  pitaya: { text: 'Win a match as Stitch', ok: (g, w) => w && w.def.id === 'stitch' }
};
PIERRE_CREW.forEach(d => { d.lock = { key: d.id, text: CREW_LOCK[d.id].text }; });
{
  const base = recordMatch;
  recordMatch = function (g) {
    base(g);
    save.unlocked = save.unlocked || {};
    const w = g && g.winner && !g.winner.brain ? g.winner : null;
    PIERRE_CREW.forEach(d => {
      if (save.unlocked[d.id]) return;
      let ok = false; try { ok = !!CREW_LOCK[d.id].ok(g, w); } catch (e) { }
      if (ok) { save.unlocked[d.id] = true; if (g.newly) g.newly.push(d); persist(); }
    });
    if (typeof checkAchievements === 'function') { // "Pierre's Crew" and "Full Roster" right away when the last one unlocks
      const got = checkAchievements(null);
      if (got.length) { g.newAch = (g.newAch || []).concat(got); achToast(got); }
    }
  };
}
{ // into the roster, before the Random card if there is one (the remembered picks move along with it)
  const ri = CHARS.findIndex(c => c.id === 'random');
  if (ri >= 0) {
    CHARS.splice(ri, 0, ...PIERRE_CREW);
    if (typeof sel !== 'undefined') ['pick', 'cur'].forEach(k => { if (sel[k]) sel[k] = sel[k].map(v => v >= ri ? v + PIERRE_CREW.length : v); });
  } else CHARS.push(...PIERRE_CREW);
  if (typeof buildRoster === 'function' && $('roster') && $('roster').children.length) buildRoster();
}
// their Final Smashes and victory poses
if (typeof FS_LIST !== 'undefined') {
  FS_LIST.pierre = { type: 'trap', name: 'Photo Finish', desc: 'A giant camera flash freezes every foe for a world-famous photo, then the big finish', c1: PI_BLUE, c2: '#ffffff', icon: '📸' };
  FS_LIST.stitch = { type: 'rain', name: 'Yarn Storm', desc: 'Balls of yarn rain down all over the stage', c1: ST_RED, c2: '#ffffff', icon: '🧶', n: 15 };
  FS_LIST.pitaya = { type: 'summon', name: 'Parrot Flock', desc: 'A giant parrot swoops right through the stage', c1: PT_GREEN, c2: PT_YEL, icon: '🦜', s: 170, v: 19, face: 'l' };
}
if (typeof VICTORY !== 'undefined') {
  VICTORY.pierre = { in: 'rollIn', loop: 'bob', hit: [[40, 'spc']], beat: [90, 'spc'], rain: ['📸', '🌍', '✈️', '🗺️'], fx: 'flashes', snd: 'sparkle', quote: 'Every country in the world, and this is my favourite photo yet. Smile!' };
  VICTORY.stitch = { in: 'dropIn', loop: 'hop', hit: [[45, 'side']], beat: [80, 'spc'], rain: ['🧶', '🪡', '❤️'], fx: 'sparkle', snd: 'giggle', quote: 'All tied up! Pierre, did you get a photo of that?' };
  VICTORY.pitaya = { in: 'flipIn', loop: 'hop', hit: [[40, 'up']], beat: [70, 'side'], rain: ['🦜', '🪶', '🌴'], fx: 'aura', snd: 'ooh', quote: 'SQUAWK! Pitaya wins! Pitaya wins! Next stop: everywhere!' };
}

;// ==================== Vogelbekdier, Pinkwin, Roy and Goose ====================
// Vogelbekdier: a flat platypus · Pinkwin: a pink penguin who is always laughing and cheering everyone up
// Roy: a very fast icebird · Goose: a long-necked goose, ribbed like a ribble chip, with a carrot-shaped beak
const VB_BROWN = '#8a5a3a', PK_PINK = '#ff8fc8', PK_BEAK = '#e0661a', ROY_BLUE = '#2a6fdb', ROY_ORANGE = '#f28c28', GS_CHIP = '#efc66a', GS_ORANGE = '#f4791f';

function drawVogelbekdier(c, p) { // long and flat, low to the ground
  const fs = p.run ? Math.sin(p.t * 0.5) * 5 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.5)) * 2 : Math.sin(p.t * 0.07) * 0.6;
  // little webbed feet
  [[-14 + fs, '#5a3a24'], [12 - fs, '#5a3a24']].forEach(([x, col]) => { ell(c, x, -3, 6, 3, col); poly(c, [[x + 2, -3], [x + 9, -1], [x + 2, 0]], '#3a2616'); });
  c.save(); c.translate(0, bob);
  // the flat beaver tail, with a criss-cross pattern
  const tw = Math.sin(p.t * 0.1) * 0.12;
  c.save(); c.translate(-24, -10); c.rotate(tw);
  ell(c, -14, 0, 16, 6, '#5e3b22');
  c.save(); c.beginPath(); c.ellipse(-14, 0, 16, 6, 0, 0, Math.PI * 2); c.clip();
  c.strokeStyle = 'rgba(30,18,10,.45)'; c.lineWidth = 0.8;
  for (let k = -34; k < 6; k += 5) { c.beginPath(); c.moveTo(k, -7); c.lineTo(k + 7, 7); c.moveTo(k + 7, -7); c.lineTo(k, 7); c.stroke(); }
  c.restore(); c.restore();
  // the flat body
  c.fillStyle = lg(c, 0, -26, 0, -2, [[0, '#a06a44'], [1, '#6e4528']]);
  c.beginPath(); c.ellipse(0, -13, 27, 12, 0, 0, Math.PI * 2); c.fill();
  ell(c, 4, -8, 18, 5, '#c4936a'); // lighter belly
  // fur lines
  c.strokeStyle = 'rgba(60,36,20,.35)'; c.lineWidth = 0.8; for (let k = -18; k < 18; k += 6) { c.beginPath(); c.moveTo(k, -22); c.quadraticCurveTo(k + 2, -18, k + 1, -14); c.stroke(); }
  // the duck bill (it swings up and slams down for his Beak Slam)
  const slam = p.anim === 'beakslam', st = p.actT || 0;
  const ba = slam ? (st < 10 ? -0.55 * st / 10 : st < 20 ? 0.5 : 0.5 * Math.max(0, 1 - (st - 20) / 12)) : p.atk ? -0.1 : 0;
  c.save(); c.translate(22, -14); c.rotate(ba);
  c.fillStyle = lg(c, 0, -5, 0, 5, [[0, '#3d3d46'], [1, '#26262c']]); c.beginPath(); c.ellipse(10, 0, 13, 5, 0, 0, Math.PI * 2); c.fill(); // one flat duck bill
  ell(c, 18, -2, 1, 0.8, '#5a5a66'); ell(c, 15, -2.5, 1, 0.8, '#5a5a66'); // nostrils
  c.restore();
  // small eye
  if (p.hurt) eye(c, 16, -19, 2.2, p); else { ell(c, 16, -19, 2.2, 2.2, '#111'); ell(c, 15.4, -19.7, 0.7, 0.7, '#fff'); }
  // a front paw that swings for attacks
  const a = limbAngle(p, 0.5); c.save(); c.translate(10, -10); c.rotate(a); ell(c, 0, 5, 3, 6, '#6e4528'); c.restore();
  c.restore();
}

function drawPinkwin(c, p) { // a pink penguin who never stops laughing
  const fs = p.run ? Math.sin(p.t * 0.4) * 5 : 0;
  const giggle = Math.sin(p.t * 0.5) * (p.run ? 0 : 1.2); // she shakes with laughter
  const bob = p.run ? -Math.abs(Math.sin(p.t * 0.4)) * 3 : Math.sin(p.t * 0.08) * 1 + giggle * 0.5;
  // penguin feet, the same dark orange as her beak
  [-6 + fs, 9 - fs].forEach(x => { ell(c, x, -3, 7.5, 3.2, PK_BEAK); poly(c, [[x + 4, -4], [x + 10, -2], [x + 4, -1]], '#c4520f'); });
  c.save(); c.translate(0, bob);
  flipper(c, -15, -30, p.air ? -0.9 + Math.sin(p.t * 0.45) * 0.5 : 0.4 + giggle * 0.08, 4.5, 11, '#e86fae');
  // shaped like an 8: a big round bottom and a round head on top, pinched in between
  c.fillStyle = lg(c, -20, 0, 20, 0, [[0, '#e86fae'], [0.5, PK_PINK], [1, '#ffb3dc']]);
  c.beginPath(); c.ellipse(0, -17, 18, 17, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(3, -45, 14, 13, 0, 0, Math.PI * 2); c.fill();
  ell(c, 1.5, -31, 9, 4, PK_PINK); // the narrow waist joining the two
  ell(c, 4, -16, 12, 13, '#ffffff'); // white belly
  ell(c, 6, -43, 10, 9, '#ffffff'); // white face
  // rosy cheeks
  ell(c, -1, -40, 3.2, 2, 'rgba(255,90,150,.45)'); ell(c, 13, -40, 3, 2, 'rgba(255,90,150,.45)');
  // eyes: blue with a big white pupil; squeezed shut with joy now and then
  const laughShut = !p.hurt && (p.t % 150) < 40;
  if (p.hurt) { eye(c, 1, -47, 3, p); eye(c, 10, -47, 3, p); }
  else if (laughShut) [1, 10].forEach(x => { c.beginPath(); c.arc(x, -46, 2.8, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = '#1d2340'; c.lineWidth = 1.6; c.lineCap = 'round'; c.stroke(); });
  else [1, 10].forEach(x => { ell(c, x, -47, 3.4, 3.6, '#2f8fe8'); ell(c, x + 0.3, -47, 1.9, 2, '#ffffff'); ell(c, x - 0.8, -48.4, 0.6, 0.6, '#ffffff'); });
  // round dark orange beak, open in a laugh
  c.fillStyle = PK_BEAK; c.beginPath(); c.arc(7, -41.5, 3.6, 0, Math.PI * 2); c.fill();
  if (!p.hurt) { c.fillStyle = '#8a2a10'; c.beginPath(); c.ellipse(7, -40, 2, 1.2 + Math.abs(giggle) * 0.6, 0, 0, Math.PI * 2); c.fill(); }
  flipper(c, 12, -32, p.atk ? limbAngle(p) : -0.5 + giggle * 0.15, 4.5, 11, '#e86fae');
  c.restore();
}

function drawRoy(c, p) { // a fast icebird: blue head, white band, orange belly, long grey beak
  const fs = p.run ? Math.sin(p.t * 0.6) * 6 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.6)) * 3 : Math.sin(p.t * 0.07) * 0.8;
  // thin legs
  [-4 + fs, 6 - fs].forEach(x => { line(c, x, -10, x, -2, '#d9682a', 2); line(c, x, -2, x + 5, -1, '#d9682a', 1.8); });
  c.save(); c.translate(0, bob);
  if (p.run) { c.translate(0, -2); c.rotate(0.25); } // leans forward when he runs
  flipper(c, -10, -30, p.air ? -1 + Math.sin(p.t * 0.6) * 0.6 : 0.5, 4, 10, '#1f55b0');
  // body: blue back, orange belly
  c.fillStyle = lg(c, -16, 0, 16, 0, [[0, '#1f55b0'], [1, ROY_BLUE]]);
  c.beginPath(); c.ellipse(0, -23, 15, 19, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = lg(c, 0, -34, 0, -6, [[0, '#ffa64a'], [1, '#e8701a']]);
  c.beginPath(); c.ellipse(4, -20, 10.5, 15, 0, 0, Math.PI * 2); c.fill();
  // blue head and the white band between the head and the orange belly
  ell(c, 4, -39, 11.5, 4, '#ffffff');
  c.fillStyle = lg(c, -8, 0, 16, 0, [[0, '#1f55b0'], [1, '#3f86f0']]);
  c.beginPath(); c.ellipse(4, -47, 11, 10, 0, 0, Math.PI * 2); c.fill();
  ell(c, 0, -52, 5, 2, 'rgba(160,210,255,.5)'); // a shine of ice blue on top
  // two black eyes (one eye, seen from the side, while he celebrates on the victory screen)
  const eyes = typeof scr !== 'undefined' && scr === 'results' ? [9] : [4, 10];
  if (p.hurt) eyes.forEach(x => eye(c, x, -48, 2.4, p));
  else if (((p.t + 60) % 180) < 6) eyes.forEach(x => line(c, x - 2, -48, x + 2, -48, '#111', 1.4));
  else eyes.forEach(x => { ell(c, x, -48, 2.2, 2.6, '#111'); ell(c, x - 0.6, -49, 0.7, 0.7, '#fff'); });
  // the long grey beak
  c.fillStyle = lg(c, 0, -49, 0, -42, [[0, '#a9b0ba'], [1, '#6d747e']]);
  c.beginPath(); c.moveTo(13, -48.5); c.lineTo(38, -45.5); c.lineTo(13, -42.5); c.closePath(); c.fill();
  line(c, 14, -45.5, 36, -45.5, 'rgba(40,44,52,.5)', 0.7);
  flipper(c, 8, -28, p.atk ? limbAngle(p) : -0.3, 4, 10, ROY_BLUE);
  c.restore();
}

function gooseRibs(c, path, col) { // the wavy ridges of a ribble chip, clipped to a shape
  c.save(); path(); c.clip();
  c.strokeStyle = col; c.lineWidth = 1.2;
  for (let y = -60; y < 4; y += 4) { c.beginPath(); for (let x = -40; x <= 64; x += 4) { const yy = y + Math.sin(x * 0.45) * 1.6; x === -40 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); }
  c.restore();
}
function drawGoose(c, p) { // a white goose lying flat on his belly, his long neck stretched out in front, ribbed like a ribble chip
  const fs = p.run ? Math.sin(p.t * 0.45) * 4 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.45)) * 2 : Math.sin(p.t * 0.06) * 0.6;
  const RIB = 'rgba(140,150,170,.4)';
  // goose feet sticking out behind him, the same orange as the beak
  [[-30, -3 + fs * 0.4], [-28, -8 - fs * 0.4]].forEach(([x, y]) => {
    c.fillStyle = GS_ORANGE; c.beginPath(); c.moveTo(x, y - 2); c.lineTo(x - 13, y - 4); c.lineTo(x - 14, y + 1); c.lineTo(x - 12, y + 3); c.lineTo(x, y + 2); c.closePath(); c.fill();
    line(c, x - 2, y, x - 12, y - 1, '#c4520f', 0.7); line(c, x - 2, y + 1, x - 12, y + 2, '#c4520f', 0.7);
  });
  c.save(); c.translate(0, bob);
  // the flat white body lying on the floor
  const body = () => { c.beginPath(); c.ellipse(-4, -11, 27, 11, 0, 0, Math.PI * 2); };
  c.fillStyle = lg(c, 0, -22, 0, 0, [[0, '#ffffff'], [1, '#d9dde6']]); body(); c.fill();
  gooseRibs(c, body, RIB);
  poly(c, [[-28, -15], [-38, -19], [-30, -8]], '#e6e9f0'); // the tail
  // the long neck, stretched out low in front and curving up a little to the head
  const sway = Math.sin(p.t * 0.06) * 1.5 + (p.atk ? 5 : 0);
  const neck = () => { c.beginPath(); c.moveTo(14, -19); c.quadraticCurveTo(28, -24, 38 + sway, -32); c.lineTo(42 + sway, -24); c.quadraticCurveTo(30, -14, 16, -8); c.closePath(); };
  c.fillStyle = lg(c, 0, -32, 0, -8, [[0, '#ffffff'], [1, '#e2e6ee']]); neck(); c.fill();
  gooseRibs(c, neck, RIB);
  // the head
  const hx = 44 + sway, hy = -30;
  const head = () => { c.beginPath(); c.ellipse(hx, hy, 9, 8, 0, 0, Math.PI * 2); };
  c.fillStyle = '#ffffff'; head(); c.fill(); gooseRibs(c, head, 'rgba(140,150,170,.3)');
  // joyful eyes: a happy curve with a sparkle
  if (p.hurt) eye(c, hx + 2, hy - 2, 2.4, p);
  else {
    ell(c, hx + 2, hy - 2, 2.4, 2.6, '#111'); ell(c, hx + 1.3, hy - 3, 0.9, 0.9, '#fff');
    c.beginPath(); c.arc(hx + 2, hy + 1.2, 2.6, Math.PI * 1.15, Math.PI * 1.85, true); c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.stroke(); // the lower lid smiles
    ell(c, hx + 5.5, hy + 2.5, 2, 1.2, 'rgba(255,120,90,.35)');
  }
  // the long orange carrot beak, with little lines across it
  c.fillStyle = lg(c, 0, hy - 4, 0, hy + 4, [[0, '#ff9a3c'], [1, '#e0600f']]);
  c.beginPath(); c.moveTo(hx + 7, hy - 3.5); c.quadraticCurveTo(hx + 22, hy - 1.5, hx + 32, hy + 1); c.quadraticCurveTo(hx + 22, hy + 3, hx + 7, hy + 3.5); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(150,60,10,.5)'; c.lineWidth = 0.8;
  [12, 17, 22, 27].forEach(d => { c.beginPath(); c.moveTo(hx + d, hy - 2.5 + d * 0.08); c.lineTo(hx + d + 1, hy + 2.2 - d * 0.04); c.stroke(); });
  // white goose wing folded along his back (it flaps up in the air and swings for attacks)
  const wa = p.atk ? limbAngle(p) : p.air ? -1.2 + Math.sin(p.t * 0.5) * 0.7 : 1.35;
  c.save(); c.translate(2, -17); c.rotate(wa);
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10, 8, 4, 22); c.quadraticCurveTo(-4, 14, -6, 2); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(140,150,170,.75)'; c.lineWidth = 1; c.stroke();
  c.lineWidth = 0.8; [8, 13, 18].forEach(y => { c.beginPath(); c.moveTo(-2, y - 4); c.lineTo(5, y); c.stroke(); });
  c.restore();
  c.restore();
}

// ----- their moves -----
Object.assign(SPECIALS, {
  platyzap(f) { // the platypus senses electricity: a buzzing pulse along the floor that stuns
    return {
      dur: 26, update(f, t) {
        f.vx *= 0.7;
        if (t !== 8) return;
        tone(1400, 0.15, 'sawtooth', 0.03, -900); noise(0.15, 0.06, 4000);
        fx(f, { kind: 'zap', x: f.x + f.facing * 30, y: f.y - 12, vx: f.facing * 8, vy: 0, life: 40, r: 16, dmg: 5, kb: 3, growth: 0.04, ang: 30, stun: 35, stunText: 'Bzzt!',
          drawFn(c, p) { c.globalAlpha = Math.min(1, p.life / 10); c.strokeStyle = p.t % 4 < 2 ? '#7fe3ff' : '#ffffff'; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= 6; i++) c.lineTo(-14 + i * 5, (i % 2 ? -8 : 8) * Math.sin(p.t * 0.9 + i)); c.stroke(); } });
      }, box: () => null, ctrl: true, cool: 40
    };
  },
  giggle(f) { // Pinkwin laughs so hard that her "HA HA!" makes foes laugh along and stop fighting for a moment
    return {
      dur: 28, update(f, t) {
        if (t === 6 || t === 14) {
          tone(t === 6 ? 880 : 990, 0.12, 'triangle', 0.05, 200);
          fx(f, { kind: 'haha', x: f.x + f.facing * 24, y: f.y - 46 + (t === 14 ? -12 : 0), vx: f.facing * 6.5, vy: 0, life: 55, r: 15, dmg: 3, kb: 2, growth: 0.02, ang: 60, stun: 40, stunText: 'Haha!',
            drawFn(c, p) { c.globalAlpha = Math.min(1, p.life / 12); c.font = 'bold 18px "Cooper Black", Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 4; c.strokeStyle = '#ffffff'; c.strokeText('HA!', 0, Math.sin(p.t * 0.4) * 3); c.fillStyle = '#ff5aa8'; c.fillText('HA!', 0, Math.sin(p.t * 0.4) * 3); } });
        }
        if (!f.ground) f.vy = Math.min(f.vy, 3);
      }, box: () => null, ctrl: true, cool: 40
    };
  },
  honk(f) { // a huge HONK: sound rings that push foes away
    return {
      dur: 30, update(f, t) {
        f.vx *= 0.75;
        if (t !== 9) return;
        tone(180, 0.35, 'sawtooth', 0.07, -40); tone(240, 0.3, 'square', 0.03, -60); shake = Math.max(shake, 4);
        fx(f, { kind: 'honk', x: f.x + f.facing * 70, y: f.y - 30, vx: f.facing * 7, vy: 0, life: 32, r: 24, pierce: true, dmg: 7, kb: 7, growth: 0.1, ang: 30,
          drawFn(c, p) { c.globalAlpha = Math.min(1, p.life / 10); const d = -Math.sign(p.vx || 1); [0, 1, 2].forEach(k => { c.beginPath(); c.arc(d * 10, 0, 8 + k * 8 + (p.t % 5), -0.8, 0.8); c.strokeStyle = k === 1 ? GS_ORANGE : '#ffffff'; c.lineWidth = 4 - k; c.stroke(); }); } });
      }, box: () => null, ctrl: true, cool: 36
    };
  }
});
['platyzap', 'giggle', 'honk'].forEach(s => RANGED.add(s));
Object.assign(UPS, {
  platyspring(f) { // a flick of the flat tail flings the platypus up
    return { dur: 30, update(f, t) { if (t === 3) { sfx.boing(); f.vy = -16; f.vx = f.facing * 3; ring(f.x - f.facing * 20, f.y, '#c4936a', 30); } }, box: t => t >= 3 && t < 13 ? { ox: -10, oy: -14, w: 60, h: 34, dmg: 7, kb: 6, growth: 0.09, ang: 80 } : null, ctrl: true };
  },
  cheerjump(f) { // a happy cheerleader jump with hearts
    return { dur: 32, update(f, t) { if (t === 3) { tone(700, 0.2, 'triangle', 0.05, 500); f.vy = -16.5; } if (t >= 3 && t < 18 && t % 3 === 0) parts.push({ x: f.x + (Math.random() - 0.5) * 40, y: f.y - 20, vx: (Math.random() - 0.5) * 2, vy: 1, life: 24, max: 24, col: '#ff8fc8', size: 4, type: 'dot' }); }, box: t => t >= 3 && t < 14 ? { ox: 0, oy: -50, w: 54, h: 44, dmg: 7, kb: 6, growth: 0.09, ang: 84 } : null, ctrl: true };
  },
  icerocket(f) { // Roy shoots up and forward like a bolt of ice
    return { dur: 28, update(f, t) { if (t === 3) { sfx.up(); f.vy = -15; f.vx = f.facing * 7; } if (t >= 3 && t < 16 && t % 2 === 0) parts.push({ x: f.x, y: f.y - 20, vx: -f.facing * 2, vy: 1, life: 18, max: 18, col: t % 4 ? '#bfe9ff' : '#ffffff', size: 4, type: 'dot' }); }, box: t => t >= 3 && t < 14 ? { ox: 18, oy: -36, w: 56, h: 50, dmg: 8, kb: 6, growth: 0.09, ang: 65 } : null, ctrl: true };
  },
  gooseflap(f) { // big white wings flap him up three times
    return { dur: 40, update(f, t) { if (t === 3 || t === 14 || t === 25) { sfx.swing(); f.vy = -9.5; } }, box: t => (t >= 3 && t < 8) || (t >= 14 && t < 19) || (t >= 25 && t < 30) ? { ox: 0, oy: -40, w: 76, h: 44, dmg: 4, kb: 5, growth: 0.06, ang: 80 } : null, ctrl: true, multi: 11 };
  }
});
Object.assign(SIDE_SPC, {
  vogelbekdier: { name: 'Belly Slide', desc: 'Slides flat across the floor and bowls foes over', make(f) {
    return { dur: 34, slide: true, update(f, t) { if (t < 5) { f.vx *= 0.6; return; } if (t === 5) noise(0.3, 0.06, 2500); if (t < 26) f.vx = f.facing * 10; else f.vx *= 0.8; }, box: t => t >= 5 && t < 26 ? { ox: 20, oy: -12, w: 64, h: 24, dmg: 9, kb: 6, growth: 0.1, ang: 35 } : null, ctrl: false, cool: 30 };
  } },
  pinkwin: { name: 'Happy Twirl', desc: 'Spins forward laughing, with lots of small hits', make(f) {
    return { dur: 34, spinY: true, multi: 6, update(f, t) { if (t === 4) tone(990, 0.1, 'triangle', 0.04); if (t >= 4 && t < 28) f.vx = f.facing * 5; else f.vx *= 0.8; }, box: t => t >= 4 && t < 24 ? { ox: 10, oy: -30, w: 60, h: 52, dmg: 2, kb: 3, growth: 0.02, ang: 50 } : t >= 24 && t < 28 ? { ox: 14, oy: -30, w: 64, h: 56, dmg: 6, kb: 6.5, growth: 0.1, ang: 40 } : null, ctrl: false, cool: 30 };
  } },
  roy: { name: 'Beak Drill', desc: 'Spins forward beak first like a drill: lots of small hits, then a launch', make(f) {
    return { dur: 34, spinY: true, multi: 4, update(f, t) {
        if (t === 5) tone(900, 0.3, 'sawtooth', 0.03, 600);
        if (t >= 6 && t < 28) { f.vx = f.facing * 11; if (!f.ground) f.vy = Math.min(f.vy, 0.5); if (t % 2 === 0) parts.push({ x: f.x - f.facing * 18, y: f.y - 30 + (Math.random() - 0.5) * 20, vx: -f.facing * 3, vy: 0, life: 14, max: 14, col: t % 4 ? '#bfe9ff' : '#ffffff', size: 3, type: 'streak' }); }
        else f.vx *= 0.75;
        if (t === 26) this.hit.clear();
      }, box: t => t >= 6 && t < 26 ? { ox: 28, oy: -36, w: 48, h: 30, dmg: 2, kb: 2, growth: 0.02, ang: 30 } : t >= 26 && t < 30 ? { ox: 30, oy: -36, w: 54, h: 36, dmg: 6, kb: 7, growth: 0.11, ang: 38 } : null, ctrl: false, cool: 28 };
  } },
  goose: { name: 'Goose Chase', desc: 'Neck stretched out, charges forward honking and pecking', make(f) {
    return { dur: 40, update(f, t) { if (t === 6) tone(200, 0.25, 'sawtooth', 0.05, -40); if (t >= 6 && t < 32) f.vx = f.facing * 7.5; else f.vx *= 0.8; }, box: t => t >= 6 && t < 32 && t % 6 < 3 ? { ox: 50, oy: -26, w: 40, h: 34, dmg: 3, kb: 3.5, growth: 0.03, ang: 40 } : null, ctrl: false, cool: 34, multi: 6 };
  } }
});
DOWN_SPC.vogelbekdier = { name: 'Beak Slam', desc: 'Swings his flat bill up and slaps it down on the floor in front of him. It spikes: foes are slammed down, and off the stage they go straight down', make(f) {
  const hit = { ox: 44, oy: -8, w: 54, h: 34, dmg: 11, kb: 6.5, growth: 0.11, ang: -75 }; // a downward angle: a spike
  return { dur: 34, anim: 'beakslam', update(f, t) {
      f.vx *= 0.6; if (!f.ground) f.vy = Math.min(f.vy, t < 10 ? 1 : 6);
      if (t === 4) tone(500, 0.12, 'triangle', 0.03, 300);
      if (t !== 10) return;
      const x = f.x + f.facing * 46, y = f.ground ? f.ground.y : f.y;
      tone(130, 0.2, 'square', 0.06, -60); noise(0.18, 0.14, 900); shake = Math.max(shake, 6);
      burst(x, y, '#c4936a', 10, 4, 3); ring(x, y - 4, '#ffffff', 34);
      if (typeof dust === 'function') { dust(x, y, 4, 30, f.facing); dust(x, y, 4, 30, -f.facing); }
    }, box: t => t >= 10 && t < 15 ? hit : null, ctrl: false, cool: 34 };
} };
SPECIALS.icicle = function (f) { // Roy: a fast icicle that freezes for a moment
  return {
    dur: 22, update(f, t) {
      if (!f.ground) f.vy = Math.min(f.vy, 2.5);
      if (t !== 7) return;
      tone(1600, 0.08, 'triangle', 0.04, -500); noise(0.06, 0.05, 6000);
      fx(f, { kind: 'icicle', x: f.x + f.facing * 30, y: f.y - 44, vx: f.facing * 13, vy: 0, life: 45, r: 9, dmg: 6, kb: 4, growth: 0.06, ang: 30,
        onHit(o) { burst(o.x, o.y - o.h * 0.6, '#bfe9ff', 10, 3, 3); },
        upd(p) { if (p.t % 3 === 0) parts.push({ x: p.x, y: p.y, vx: 0, vy: 0.4, life: 12, max: 12, col: '#e6f7ff', size: 2.5, type: 'dot' }); },
        drawFn(c, p) {
          c.scale(Math.sign(p.vx || 1), 1);
          c.fillStyle = lg(c, 0, -5, 0, 5, [[0, '#ffffff'], [1, '#8fd3ff']]);
          c.beginPath(); c.moveTo(14, 0); c.lineTo(-8, -5); c.lineTo(-12, 0); c.lineTo(-8, 5); c.closePath(); c.fill();
          c.strokeStyle = 'rgba(60,140,200,.6)'; c.lineWidth = 1; c.stroke();
          line(c, -6, -1.5, 9, -0.5, 'rgba(255,255,255,.9)', 1.2);
        } });
    }, box: () => null, ctrl: true, cool: 26
  };
};
RANGED.add('icicle');
if (typeof SPC_DESC !== 'undefined') SPC_DESC.icicle = 'Fires a fast icicle straight ahead that knocks the foe back a little';
DOWN_SPC.roy = { name: 'Ice Patch', desc: 'Drops a slippery patch of ice on the floor. A foe who runs onto it slips and falls over. One patch at a time', make(f) {
  return { dur: 24, update(f, t) {
      f.vx *= 0.7;
      if (t !== 8) return;
      capOwned(f, 'icepatch', 1); tone(1200, 0.1, 'sine', 0.04, -400);
      fx(f, { kind: 'icepatch', x: f.x + f.facing * 32, y: f.y - 10, vx: f.facing * 1.5, vy: -2, g: 0.4, life: 600, trap: true, dmg: 4, kb: 2, growth: 0.02, ang: 80, stun: 45, stunText: 'Slip!',
        onHit(o) { noise(0.12, 0.08, 4000); burst(o.x, o.y, '#e6f7ff', 8, 3, 3); },
        upd(p) { if (settle(p, 3)) p.r = 20; },
        drawFn(c, p) {
          if (p.landed && p.life < 120 && frame % 10 < 5) c.globalAlpha = 0.4;
          ell(c, 0, 0, 22, 4.5, 'rgba(170,225,255,.85)'); ell(c, 0, -0.5, 18, 3, 'rgba(230,248,255,.9)');
          line(c, -12, -1, -4, -1.5, '#ffffff', 1.2); line(c, 6, -0.5, 12, -1, '#ffffff', 1);
          if ((frame + p.x) % 60 < 6) ell(c, 8, -2, 2, 2, '#ffffff');
        } });
    }, box: () => null, ctrl: true, cool: 34 };
} };
DOWN_SPC.goose = { name: 'Wing Shield', desc: 'Throws his big white wings up in front of him: shots bounce back faster, and a foe who hits him close up gets countered', make(f) {
  return { dur: 40, wingShield: true, update(f, t) {
      f.vx *= 0.6; if (!f.ground) f.vy = Math.min(f.vy, 1.2);
      if (t === 3) { tone(520, 0.08, 'triangle', 0.04, 300); noise(0.08, 0.05, 3000); }
      if (t < GS_WIN[0] || t > GS_WIN[1] || this.done) return;
      // shots that fly into the wings bounce back, a bit faster, and now belong to Goose
      const cy = f.y - f.h / 2, R = f.w * 0.6 + 34;
      for (const p of projs) {
        if (!p || p.owner === f || p.trap || p.fsKill || !(p.life > 0) || !(p.dmg > 0) || p.gsBounced === f) continue;
        if (Math.hypot(p.x - f.x, p.y - cy) > R + (p.r || 8)) continue;
        const away = Math.sign(p.x - f.x) || f.facing;
        p.owner = f; p.gsBounced = f; p.vx = away * Math.max(6, Math.abs(p.vx || 0) * 1.25); if (p.vy) p.vy *= -0.5;
        if (p.dir !== undefined) p.dir = away; if (p.hit && p.hit.clear) p.hit.clear();
        p.dmg = Math.round(p.dmg * 1.25); p.life = Math.max(p.life, 40);
        tone(1500, 0.06, 'square', 0.035, -400); ring(p.x, p.y, '#ffffff', 26);
      }
    }, box: () => null, ctrl: false, cool: 40 };
} };
const GS_WIN = [4, 22]; // frames the wings are up
{ // a hit close up while the wings are up: Goose takes nothing and strikes back
  const base = applyHit;
  applyHit = function (t, h, atk, dirX) {
    const a = t && t.act;
    if (a && a.wingShield && !a.done && a.t >= GS_WIN[0] && a.t <= GS_WIN[1] && atk && atk !== t && !h.fsKill && !(atk.act && atk.act.final)) {
      if (h && h.life !== undefined && h.vx !== undefined) return; // a shot the wings caught: it just stops on them
      a.done = true; a.dur = a.t + 12; t.inv = Math.max(t.inv || 0, 20);
      tone(300, 0.15, 'square', 0.05, 200); noise(0.15, 0.1, 1500); shake = Math.max(shake, 6);
      ring(t.x, t.y - t.h / 2, '#ffffff', 70); burst(atk.x, atk.y - atk.h / 2, '#ffffff', 12, 4, 4);
      applyHit(atk, { dmg: Math.max(8, Math.round((h.dmg || 6) * 1.3)), kb: 7.5, growth: 0.12, ang: 40 }, t, Math.sign(atk.x - t.x) || t.facing);
      return;
    }
    return base(t, h, atk, dirX);
  };
}
{ // the two big wings raised in front of him
  const base = drawFighter;
  drawFighter = function (f) {
    base(f);
    const a = f.act; if (!a || !a.wingShield || f.dead) return;
    const up = a.t >= GS_WIN[0] && a.t <= GS_WIN[1] && !a.done, k = Math.min(1, a.t / 4), cy = f.y - f.h / 2;
    cx.save(); cx.translate(f.x + f.facing * f.w * 0.42, cy); cx.scale(f.facing, 1); cx.globalAlpha = up ? 0.95 : 0.45;
    [-1, 1].forEach(s => {
      cx.save(); cx.rotate(s * (0.5 - k * 0.15));
      ell(cx, 4, s * 16 * k, 11, 24 * k + 4, '#ffffff'); cx.strokeStyle = '#c9ced8'; cx.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) { cx.beginPath(); cx.moveTo(-2, s * (6 + i * 8) * k); cx.lineTo(10, s * (10 + i * 8) * k); cx.stroke(); }
      cx.restore();
    });
    if (up) { cx.globalAlpha = 0.35 + Math.sin(a.t * 0.8) * 0.1; cx.strokeStyle = '#fff3b0'; cx.lineWidth = 3; cx.beginPath(); cx.arc(0, 0, f.h * 0.75, -1.2, 1.2); cx.stroke(); }
    cx.restore();
  };
}
const NEW_FOUR = [
  { id: 'vogelbekdier', name: 'Vogelbekdier', tag: 'A flat platypus. Hard to hit, quick to zap.', color: VB_BROWN, accent: '#7fe3ff', draw: drawVogelbekdier, dotColor: VB_BROWN,
    w: 62, h: 34, weight: 0.95, speed: 5.4, airSpeed: 4.8, jump: 13, airJumps: 1, fall: 0.62,
    special: 'platyzap', upSpecial: 'platyspring', specialName: 'Electro Sense', upName: 'Tail Spring', upDesc: 'A flick of the flat tail flings him up', jabName: 'Bill Bonk', sideName: 'Tail Slap',
    stats: { power: 3, speed: 3, weight: 3 },
    atk: { fwd: A(32, -14, 40, 24, 6, 4.5, 0.1, 35, 3, 3, 9), side: A(40, -14, 54, 26, 9, 6, 0.12, 30, 6, 4, 13), up: A(10, -40, 50, 34, 7, 6, 0.11, 86, 4, 4, 11), down: A(0, -2, 56, 24, 8, 5, 0.1, -72, 5, 5, 12, true) },
    skins: [['Classic', 'none', VB_BROWN], ['River', 'hue-rotate(160deg)', '#3a8a9a'], ['Sandy', 'brightness(1.3) saturate(.8)', '#c9a070'], ['Midnight', 'brightness(.6) saturate(1.2)', '#4a3020']] },
  { id: 'pinkwin', name: 'Pinkwin', tag: 'Always laughing, always cheering everyone up.', color: PK_PINK, accent: '#2f8fe8', draw: drawPinkwin, dotColor: PK_PINK,
    w: 42, h: 60, weight: 0.9, speed: 5.0, airSpeed: 4.9, jump: 13.6, airJumps: 1, fall: 0.6,
    special: 'giggle', upSpecial: 'cheerjump', specialName: 'Ha Ha Ha!', upName: 'Cheer Jump', upDesc: 'A happy cheerleader jump full of hearts', jabName: 'Happy Pat', sideName: 'Giggle Bump',
    stats: { power: 2, speed: 3, weight: 2 },
    atk: { fwd: A(28, -30, 38, 30, 6, 4.5, 0.1, 40, 3, 3, 9), side: A(36, -28, 50, 32, 9, 6, 0.12, 34, 6, 4, 13), up: A(4, -68, 50, 34, 7, 6, 0.11, 88, 4, 4, 10), down: A(2, -2, 42, 30, 8, 5, 0.1, -72, 5, 5, 12, true) },
    skins: [['Classic', 'none', PK_PINK], ['Lilac', 'hue-rotate(-50deg)', '#c08af0'], ['Peach', 'hue-rotate(30deg)', '#ffb08a'], ['Bubblegum', 'saturate(1.4) brightness(1.05)', '#ff6fb8']] },
  { id: 'roy', name: 'Roy', tag: 'An icebird. The fastest fighter in the club.', color: ROY_BLUE, accent: ROY_ORANGE, draw: drawRoy, dotColor: ROY_BLUE,
    w: 36, h: 56, weight: 0.78, speed: 7.6, airSpeed: 6.2, jump: 14, airJumps: 2, fall: 0.62,
    special: 'icicle', upSpecial: 'icerocket', specialName: 'Icicle Shot', upName: 'Ice Rocket', upDesc: 'Shoots up and forward like a bolt of ice', jabName: 'Beak Jab', sideName: 'Wing Clip',
    stats: { power: 2, speed: 5, weight: 1 },
    atk: { fwd: A(34, -40, 40, 22, 5, 4, 0.09, 35, 2, 3, 6), side: A(40, -30, 50, 28, 8, 5.5, 0.11, 32, 4, 4, 10), up: A(6, -64, 44, 32, 6, 5.5, 0.1, 88, 3, 4, 8), down: A(2, -2, 38, 28, 7, 4.5, 0.09, -72, 4, 4, 9, true) },
    skins: [['Classic', 'none', ROY_BLUE], ['Emerald', 'hue-rotate(-80deg)', '#2a9d58'], ['Royal', 'hue-rotate(40deg)', '#6a3ad8'], ['Frost', 'saturate(.4) brightness(1.3)', '#9fc8e8']] },
  { id: 'goose', name: 'Goose', tag: 'A flat white goose, crunchy like a ribble chip.', color: '#e6e9f0', accent: GS_ORANGE, draw: drawGoose, dotColor: '#ffffff',
    w: 70, h: 38, weight: 1.05, speed: 4.8, airSpeed: 4.6, jump: 13, airJumps: 1, fall: 0.62,
    special: 'honk', upSpecial: 'gooseflap', specialName: 'Mega Honk', upName: 'Wing Flap', upDesc: 'Big white wings flap him up three times', jabName: 'Peck', sideName: 'Neck Whip',
    stats: { power: 4, speed: 2, weight: 3 },
    atk: { fwd: A(46, -26, 42, 30, 7, 5, 0.11, 38, 4, 4, 10), side: A(54, -24, 58, 32, 10, 6.5, 0.13, 32, 7, 5, 15), up: A(14, -48, 60, 36, 8, 6, 0.11, 86, 5, 4, 12), down: A(0, -2, 60, 28, 9, 5.5, 0.1, -72, 6, 5, 13, true) },
    skins: [['Classic', 'none', '#ffffff'], ['Paprika', 'sepia(.6) hue-rotate(-25deg) saturate(2)', '#e07a3a'], ['Salted', 'sepia(.35)', '#efe4c8'], ['Cheese & Onion', 'sepia(.5) hue-rotate(50deg) saturate(1.6)', '#a8c86a']] }
];
NEW_FOUR.forEach(d => { d.skins = d.skins.map(([name, f, dot]) => ({ name, f, dot })); });
if (typeof SPC_DESC !== 'undefined') Object.assign(SPC_DESC, { platyzap: 'A buzzing electric pulse along the floor that stuns foes', giggle: 'Laughs "HA!" twice: whoever gets hit laughs along and stops for a moment', honk: 'A huge HONK: sound rings that push foes far away' });
{ // into the roster, before the Random card (the remembered picks move along)
  const ri = CHARS.findIndex(c => c.id === 'random');
  if (ri >= 0) {
    CHARS.splice(ri, 0, ...NEW_FOUR);
    if (typeof sel !== 'undefined') ['pick', 'cur'].forEach(k => { if (sel[k]) sel[k] = sel[k].map(v => v >= ri ? v + NEW_FOUR.length : v); });
  } else CHARS.push(...NEW_FOUR);
  if (typeof buildRoster === 'function' && $('roster') && $('roster').children.length) buildRoster();
}
if (typeof FS_LIST !== 'undefined') {
  FS_LIST.vogelbekdier = { type: 'trap', name: 'Power Surge', desc: 'A giant electric shock freezes every foe, then the big finish', c1: '#7fe3ff', c2: '#ffffff', icon: '⚡' };
  FS_LIST.pinkwin = { type: 'rain', name: 'Laughing Fit', desc: 'Pink hearts and laughter rain down all over the stage', c1: PK_PINK, c2: '#ffffff', icon: '💖', n: 15 };
  FS_LIST.roy = { type: 'summon', name: 'Ice Storm Dive', desc: 'A giant icebird streaks right through the stage', c1: ROY_BLUE, c2: ROY_ORANGE, icon: '🧊', s: 170, v: 24, face: 'l' };
  FS_LIST.goose = { type: 'summon', name: 'Goose Stampede', desc: 'A giant honking goose charges right through the stage', c1: '#ffffff', c2: GS_ORANGE, icon: '🪿', s: 170, v: 17, face: 'l' };
}
if (typeof VICTORY !== 'undefined') {
  VICTORY.vogelbekdier = { in: 'rollIn', loop: 'bob', hit: [[40, 'spc']], beat: [80, 'side'], rain: ['⚡', '🦆', '💧'], fx: 'flashes', snd: 'sparkle', quote: 'Flat, fast and full of zap. Never underestimate a platypus!' };
  VICTORY.pinkwin = { in: 'dropIn', loop: 'hop', hit: [[40, 'spc']], beat: [70, 'up'], rain: ['💖', '😂', '🌸'], fx: 'sparkle', snd: 'giggle', quote: 'Hahaha! That was so much fun! Come on, everybody smile!' };
  VICTORY.roy = { in: 'flipIn', loop: 'hop', hit: [[30, 'side']], beat: [60, 'up'], rain: ['🧊', '💨', '⚡'], fx: 'aura', snd: 'ooh', quote: 'Too slow! You blinked and I already won.' };
  VICTORY.goose = { in: 'dropIn', loop: 'bob', hit: [[40, 'spc']], beat: [80, 'side'], rain: ['🪿', '🥕', '🥔'], fx: 'sparkle', snd: 'ooh', quote: 'HONK! HONK! Flat, crunchy and undefeated!' };
}


;// ==================== players.js ====================
// ===== Up to 8 fighters: one "Smash" button, and a + on fighter select to add a player (− removes one) =====
// Player 1 and 2 use the keyboard or their own controller as before. Players 3 to 8 join with a controller:
// press A on a free controller on fighter select. Any extra slot can also be a CPU (Player 1 picks its fighter).
const MAXP = 8, XS = [2, 3, 4, 5, 6, 7]; // the most fighters in a match, and the extra slots (players 3 to 8)
const PCOL = ['#e63946', '#2a6fdb', '#e0a100', '#2a9d58', '#8e44ad', '#ff7f11', '#e84393', '#00a3a3'], LVN = ['Easy', 'Normal', 'Hard'];
const PL = { n: 2, cpu: [false, false, true, true, true, true, true, true], lv: [1, 1, 1, 1, 1, 1, 1, 1], pad: [null, null, null, null, null, null, null, null], cur: XS.concat([0, 1]).map(() => ({})), prev: XS.concat([0, 1]).map(() => ({})), raw: {} };
try {
  const s = JSON.parse(localStorage.getItem('mpc_players') || 'null');
  if (s) {
    PL.n = Math.max(2, Math.min(MAXP, s.n || 2));
    PL.cpu = PL.cpu.map((v, i) => i === 0 ? false : i === 1 ? !!s.cpu[1] : s.cpu[i] !== false);
    PL.lv = PL.lv.map((v, i) => Math.max(0, Math.min(2, ((s.lv || [])[i] ?? v) | 0)));
  }
} catch (e) { }
const plSave = () => { try { localStorage.setItem('mpc_players', JSON.stringify({ n: PL.n, cpu: PL.cpu, lv: PL.lv })); } catch (e) { } };
const plArc = () => typeof ARC !== 'undefined' && (ARC.picking || ARC.on);
const plN = () => plArc() ? 2 : PL.n;
const plCol = (f, i) => f && f.brain ? '#6b7280' : PCOL[i] || PCOL[1];
const rndIdx = () => Math.max(0, CHARS.findIndex(c => c.id === 'random'));
['pick', 'cur', 'skin'].forEach(k => { while (sel[k].length < MAXP) sel[k].push(rndIdx()); });
XS.forEach(i => { sel.skin[i] = 0; KEYS[i] = { atk: 'A', spc: 'B', smash: 'R-stick', shield: 'ZL', grab: 'L', l: '←', r: '→', u: '↑', d: '↓', gp: 'ZL+ZR' }; });
const plExtraReset = () => {
  ['ready', 'hidden', 'rndCard'].forEach(k => { sel[k] = sel[k] || []; XS.forEach(i => { sel[k][i] = false; }); });
  XS.forEach(i => { if (!CHARS[sel.cur[i]] || isLocked(CHARS[sel.cur[i]])) sel.cur[i] = rndIdx(); });
};
plExtraReset();
const allReady = () => { for (let i = 0; i < plN(); i++) if (!sel.ready[i]) return false; return true; };
// which CPU slot (3 to 6) Player 1 is picking for right now, or -1
const plTarget = () => {
  if (plArc() || !sel.ready[0] || (cfg.mode === 'bot' && !sel.ready[1])) return -1;
  for (let i = 2; i < PL.n; i++) if (PL.cpu[i] && !sel.ready[i]) return i;
  return -1;
};

// ----- title screen: one Smash button instead of 2 Players and Vs Bot -----
{
  const b = $('btn2p');
  b.innerHTML = '<span class="tNum">1</span><span class="tTxt"><b>Smash</b><small>2 to 8 fighters · players or CPUs</small></span>';
  b.onclick = () => { ac(); flowStagesFor(PL.cpu[1] ? 'bot' : '2p'); };
  $('btnBot').style.display = 'none';
  const arc = document.querySelector('#btnArcade .tNum'); if (arc) arc.textContent = '2';
  const base = onMenuKey;
  onMenuKey = function (code) {
    if (scr === 'title' && !(typeof settingsOpen === 'function' && settingsOpen()) && !(typeof howOpen === 'function' && howOpen()) && !(typeof achOpen === 'function' && achOpen())) {
      if (code === 'Digit1' || code === 'Enter') return flowStagesFor(PL.cpu[1] ? 'bot' : '2p');
      if (code === 'Digit2') return arcOpen();
    }
    base(code);
  };
}

// ----- the extra player panels, the + tile and the per-slot buttons -----
{
  const st = document.createElement('style');
  st.textContent = `
.slots:not(.many){grid-template-columns:minmax(0,1fr) auto minmax(0,1fr) auto}
.slots.many{grid-template-columns:repeat(var(--n),minmax(0,1fr)) auto;gap:clamp(6px,1vw,14px)}
.slots.many .mid{display:none}
.slots.many .slot{flex-wrap:wrap;align-content:flex-start;padding:8px 10px;gap:6px 10px}
.slots.many .slot canvas{width:clamp(46px,8.5vh,84px);height:clamp(46px,8.5vh,84px)}
.slots.many #slot2{flex-direction:row;text-align:left;border-right-width:3px;border-left:12px solid var(--p2)}
.slots.many #slot2>div{align-items:flex-start}.slots.many #slot2 .skins,.slots.many #slot2 .nameRow{flex-direction:row}
.slots.many .slot>.sStats,.slots.many #slot2>.sStats{width:100%;flex:1 1 100%;padding:5px 0 0;border:0;border-top:2px dashed rgba(29,35,64,.22)}
.slots.many .slot .nameRow select{max-width:110px}
.slots.many .nstats{display:none}
/* 5 or 6 fighters: even more compact panels */
.slots.lots{gap:clamp(4px,.6vw,10px)}
.slots.lots .slot{padding:6px 7px;gap:4px 6px;border-left-width:8px!important}
.slots.lots .slot canvas{width:clamp(34px,6.5vh,62px);height:clamp(34px,6.5vh,62px)}
.slots.lots .slot .nm{font-size:16px}
.slots.lots .slot .who,.slots.lots .slot .ctl,.slots.lots .slot .st{font-size:10px;letter-spacing:.08em}
.slots.lots .sStats .srow{font-size:8px}.slots.lots .sStats .srow span{width:34px}.slots.lots .sStats .srow em{display:none}
.slots.lots .sBar .chip{padding:1px 6px;font-size:10px}
.slots.lots #slotBtns{min-width:clamp(54px,6vw,86px)}.slots.lots #slotAdd,.slots.lots #slotDel{font-size:26px;padding:3px 6px}
${XS.map(i => `#slot${i + 1}{border-left:12px solid ${PCOL[i]}}#slot${i + 1} .who{color:${PCOL[i]}}`).join('')}
.slot .ctl{font-size:11px;font-weight:700;opacity:.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.slot .ctl.none{color:var(--red);opacity:1}
.sBar{display:flex;gap:5px;flex-wrap:wrap;margin:2px 0}
#slot2 .sBar{justify-content:flex-end}.slots.many #slot2 .sBar{justify-content:flex-start}
.sBar .chip{padding:2px 9px;font-size:11px}
.sBar .sType.cpu{background:var(--cpu);color:#fff}
#slotBtns{display:flex;flex-direction:column;gap:8px;min-width:clamp(70px,8vw,110px)}
#slotAdd,#slotDel{flex:1 1 0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px 10px;border-style:dashed;font-size:34px;line-height:1;border-radius:18px;min-height:0}
#slotDel{background:#ffe1d6}
#slotAdd small,#slotDel small{font-family:var(--body);font-size:11px;font-weight:700;text-align:center;line-height:1.2}
/* cursor badges for players 3 to 6: P3 and P4 under the card's corners, P5 and P6 under its middle and top middle */
.card .cur.c3,.card .cur.c4,.card .cur.c5{top:auto;bottom:-11px}
.card .cur.c3{left:4px;background:${PCOL[2]}}.card .cur.c4{right:4px;background:${PCOL[3]}}
.card .cur.c5{left:50%;transform:translateX(-50%);background:${PCOL[4]}}.card .cur.c6{left:50%;transform:translateX(-50%);background:${PCOL[5]}}
${XS.map(i => `.card.h${i + 1} .cur.c${i + 1}{display:block}.card.h${i + 1}${[...Array(i).keys()].map(j => `:not(.h${j + 1})`).join('')}{outline:4px solid ${PCOL[i]};outline-offset:2px;z-index:1}`).join('\n')}
#pause .mvBox{overflow-y:auto}`;
  document.head.appendChild(st);
  const slots = document.querySelector('#select .slots');
  XS.forEach(i => { const k = i + 1;
    const el = document.createElement('div'); el.className = 'slot sticker'; el.id = 'slot' + k; el.style.display = 'none';
    el.innerHTML = `<canvas width="192" height="192"></canvas><div><div class="who">Player ${k}</div><div class="nm">?</div><div class="info"></div><div class="skins"></div><div class="st"></div></div>`;
    slots.appendChild(el);
  });
  const add = document.createElement('button'); add.id = 'slotAdd'; add.className = 'sticker'; add.type = 'button';
  add.innerHTML = '+<small>Add a player · ZR</small>';
  const del = document.createElement('button'); del.id = 'slotDel'; del.className = 'sticker'; del.type = 'button';
  del.innerHTML = '−<small>Remove a player · ZL</small>';
  const wrap = document.createElement('div'); wrap.id = 'slotBtns'; wrap.append(add, del); slots.appendChild(wrap);
  for (let k = 1; k <= MAXP; k++) {
    const col = $('slot' + k).querySelector(':scope > div'), who = col.querySelector('.who');
    const bar = document.createElement('div'); bar.className = 'sBar'; bar.dataset.s = k - 1; who.after(bar);
    const ctl = document.createElement('div'); ctl.className = 'ctl'; col.appendChild(ctl);
  }
}
// ----- controllers: what each slot is using -----
const plPadOf = i => { if (PL.pad[i] === null) return null; const g = padList().find(g => g.index === PL.pad[i]); if (!g) PL.pad[i] = null; return g || null; };
function plCtlText(i) {
  if (i >= 1 && (i === 1 ? cfg.mode === 'bot' : PL.cpu[i])) return ['🤖 Computer', false];
  if (i < 2) {
    if (!PAD.use[i]) return ['No controller connected', true];
    const g = padFor(i, padList());
    return g ? ['🎮 ' + padName(g), false] : ['No controller connected', true];
  }
  const g = plPadOf(i);
  return g ? ['🎮 ' + padName(g), false] : ['No controller connected', true];
}
// ----- adding, removing and switching slots -----
const SEL_KEYS = ['cur', 'pick', 'ready', 'skin', 'hidden', 'rndCard'];
function plAdd(human, padIdx) {
  if (plArc() || PL.n >= MAXP) return -1;
  const i = PL.n++;
  PL.cpu[i] = !human; PL.pad[i] = human && padIdx !== undefined ? padIdx : null;
  sel.cur[i] = rndIdx(); sel.skin[i] = 0; sel.ready[i] = sel.hidden[i] = sel.rndCard[i] = false;
  plSave(); tone(660, 0.08, 'triangle', 0.05); plLayout(); refreshSelect(); return i;
}
function plRemove(i) {
  if (plArc() || PL.n <= 2 || i < 2 || i >= PL.n) return;
  for (let j = i; j < PL.n - 1; j++) {
    PL.cpu[j] = PL.cpu[j + 1]; PL.lv[j] = PL.lv[j + 1]; PL.pad[j] = PL.pad[j + 1];
    SEL_KEYS.forEach(k => { sel[k][j] = sel[k][j + 1]; });
  }
  PL.n--; const k = PL.n;
  PL.cpu[k] = true; PL.pad[k] = null; sel.cur[k] = rndIdx(); sel.ready[k] = sel.hidden[k] = sel.rndCard[k] = false;
  plSave(); tone(440, 0.08, 'triangle', 0.05); plLayout(); refreshSelect();
}
function plToggleCpu(i) {
  if (plArc()) return;
  if (i === 1) {
    cfg.mode = cfg.mode === 'bot' ? '2p' : 'bot'; PL.cpu[1] = cfg.mode === 'bot';
    sel.ready[1] = sel.hidden[1] = false; if (sel.rndCard) sel.rndCard[1] = false;
    $('botGrp').style.display = cfg.mode === 'bot' ? '' : 'none'; renderNameRow(0); renderNameRow(1);
  } else if (i >= 2) {
    PL.cpu[i] = !PL.cpu[i]; if (PL.cpu[i]) PL.pad[i] = null;
    sel.ready[i] = sel.hidden[i] = sel.rndCard[i] = false; sel.cur[i] = rndIdx();
  }
  plSave(); tone(620, 0.06, 'triangle', 0.04); refreshSelect();
}
function plCycleLv(i) {
  if (i === 1) { cfg.botLevel = (cfg.botLevel + 1) % 3; chips('botChips', [0, 1, 2], 'botLevel', LVN); }
  else PL.lv[i] = (PL.lv[i] + 1) % 3;
  plSave(); tone(700, 0.05, 'triangle', 0.04); refreshSelect();
}
// ----- keyboard or controller: chosen on fighter select (only with 2 fighters), no longer on the start screen -----
// The old picker on the start screen stays hidden; its buttons still do the real switching.
$('ctrlPick').style.display = 'none';
const plCtlRow = i => document.querySelector(`#ctrlPick .ctrlRow[data-p="${i}"]`);
const plUsesKb = i => { const r = plCtlRow(i), s = r && r.querySelector('.chip.sel'); return s ? s.dataset.c === 'kb' : !PAD.use[i]; };
const plKbShown = i => i < 2 && !plArc() && plN() === 2 && !(i === 1 && cfg.mode === 'bot');
function plToggleKb(i) {
  const r = plCtlRow(i); if (!r) return;
  const b = r.querySelector(`.chip[data-c="${plUsesKb(i) ? 'pad' : 'kb'}"]`); if (b) b.click();
  tone(620, 0.06, 'triangle', 0.04); refreshSelect();
}
{
  const st = document.createElement('style');
  st.textContent = '.sBar .sCtl.kb{background:var(--ink);color:var(--cream)}';
  document.head.appendChild(st);
}
function plLayout() { // how many panels show, and how compact they are
  const n = plN(), slots = document.querySelector('#select .slots');
  slots.classList.toggle('many', n > 2); slots.classList.toggle('lots', n > 4); slots.style.setProperty('--n', n);
  XS.forEach(i => { $('slot' + (i + 1)).style.display = n > i ? '' : 'none'; });
  $('slotBtns').style.display = plArc() ? 'none' : '';
  $('slotAdd').style.display = PL.n < MAXP ? '' : 'none';
  $('slotDel').style.display = PL.n > 2 ? '' : 'none';
  if (scr === 'select' && typeof layoutRoster === 'function') requestAnimationFrame(layoutRoster);
}
$('slotAdd').onclick = () => { ac(); plAdd(false); };
$('slotDel').onclick = () => { ac(); plRemove(PL.n - 1); };
document.querySelector('#select .slots').addEventListener('click', e => {
  const b = e.target.closest('.sBar button'); if (!b) return;
  e.stopPropagation(); const i = +b.closest('.sBar').dataset.s;
  if (b.classList.contains('sCtl')) plToggleKb(i); else if (b.classList.contains('sType')) plToggleCpu(i); else if (b.classList.contains('sLv')) plCycleLv(i);
});
{ // opening fighter select: the extra slots start fresh; slot 2 follows the CPU / player choice
  const base = openSelect;
  openSelect = function (mode) {
    if (!mode) cfg.mode = PL.cpu[1] ? 'bot' : '2p'; // the arcade passes its own mode and is left alone
    base(mode);
    plExtraReset(); plLayout(); refreshSelect();
  };
}
// fighter stats in the panels: only the bars, no moves
{ const base = slotStatsHTML; slotStatsHTML = c => base(c).replace(/<div class="smv">[\s\S]*?<\/div>/g, ''); }
// the P3 to P6 cursor badges on the fighter cards
{
  const base = buildRoster;
  buildRoster = function () {
    base();
    document.querySelectorAll('#roster .card').forEach(el => el.insertAdjacentHTML('afterbegin', XS.map(i => `<span class="cur c${i + 1}">P${i + 1}</span>`).join('')));
  };
}
const plShowCur = i => i < plN() && !isHidden(i) && (PL.cpu[i] ? plTarget() === i || sel.ready[i] : PL.pad[i] !== null || sel.ready[i]);
{
  const base = refreshSelect;
  refreshSelect = function () {
    base();
    const n = plN(), tg = plTarget();
    document.querySelectorAll('#roster .card').forEach((el, ci) => {
      XS.forEach(i => {
        el.classList.toggle('h' + (i + 1), plShowCur(i) && (sel.ready[i] ? sel.pick[i] : sel.cur[i]) === ci);
        const b = el.querySelector('.c' + (i + 1)); if (b) b.textContent = PL.cpu[i] ? 'CPU' : 'P' + (i + 1);
      });
    });
    for (let i = 0; i < MAXP; i++) {
      const slot = $('slot' + (i + 1)), bar = slot.querySelector('.sBar'), ctl = slot.querySelector('.ctl');
      const cpu = i === 1 ? cfg.mode === 'bot' : i > 1 && PL.cpu[i], lv = i === 1 ? cfg.botLevel : PL.lv[i];
      const kbH = plKbShown(i) ? `<button class="chip sCtl${plUsesKb(i) ? ' kb' : ''}" type="button" title="Play with the keyboard or a controller">${plUsesKb(i) ? '⌨️ Keyboard' : '🎮 Controller'}</button>` : '';
      const barH = plArc() || i === 0 ? kbH : kbH + `<button class="chip sType${cpu ? ' cpu' : ''}" type="button" title="Switch between a player and a CPU">${cpu ? 'CPU' : 'Player'}</button>` +
        (cpu ? `<button class="chip sLv" type="button" title="CPU level">${LVN[lv]}</button>` : '');
      if (bar.innerHTML !== barH) bar.innerHTML = barH;
      const [txt, bad] = plArc() ? ['', false] : plCtlText(i);
      ctl.textContent = txt; ctl.classList.toggle('none', bad);
      if (i < 2 || i >= n) continue;
      // Player 3 to 6: name, skins, hint and stats
      const c = CHARS[sel.ready[i] ? sel.pick[i] : sel.cur[i]] || CHARS[0], wait = cpu && !sel.ready[i] && tg !== i, hid = isHidden(i), lk = isLocked(c);
      slot.classList.toggle('ready', !!sel.ready[i]);
      const who = slot.querySelector('.who'); who.textContent = cpu ? 'CPU · ' + LVN[lv] : 'Player ' + (i + 1); who.style.color = cpu ? 'var(--cpu)' : '';
      slot.style.borderLeftColor = cpu ? 'var(--cpu)' : PCOL[i];
      const nm = slot.querySelector('.nm'); nm.textContent = hid ? 'Random' : wait ? '?' : lk ? '???' : c.name; nm.style.color = hid ? 'var(--ink)' : c.color;
      const sk = slot.querySelector('.skins');
      sk.innerHTML = hid || wait || lk ? '' : c.skins.map((k, j) => `<span class="dot${j === sel.skin[i] ? ' on' : ''}" data-j="${j}" title="${k.name}" style="${k.dot ? `background:${k.dot}` : `background:${c.dotColor || c.color};filter:${k.f}`}"></span>`).join('') + `<em>${c.skins[sel.skin[i]] ? c.skins[sel.skin[i]].name : ''}</em>`;
      sk.querySelectorAll('.dot').forEach(dn => dn.onclick = e => { e.stopPropagation(); sel.skin[i] = +dn.dataset.j; refreshSelect(); });
      const stEl = slot.querySelector('.st');
      stEl.innerHTML = sel.ready[i] ? (hid ? '✓ Ready! (secret random pick)' : '✓ Ready!') : lk ? '🔒 ' + c.lock.text
        : cpu ? (tg === i ? 'P1 picks the CPU: <kbd>A</kbd><kbd>D</kbd> <kbd>W</kbd><kbd>S</kbd> <kbd>F</kbd>' : 'Waiting for P1…')
        : PL.pad[i] !== null ? 'stick fighter · <kbd>D-pad</kbd> skin · <kbd>A</kbd> lock' : '';
      let box = slot.querySelector('.sStats');
      if (!box) { box = document.createElement('div'); box.className = 'sStats'; slot.appendChild(box); }
      const html = hid || wait ? '' : slotStatsHTML(c);
      if (box.innerHTML !== html) box.innerHTML = html;
    }
    // the ready box only comes up once every player is locked in
    const go = $('fightGo'); if (go) go.classList.toggle('on', fightReady() && allReady());
    if (scr === 'select') document.querySelectorAll(XS.map(i => `#slot${i + 1} .nm`).join(', ')).forEach(el => fitText(el, n > 4 ? 16 : 22, 9));
  };
}
// the pictures in the Player 3 and 4 panels (redrawn only when they change), and the controller status
setInterval(() => {
  if (scr !== 'select') return;
  for (let i = 2; i < plN(); i++) {
    const cvs = document.querySelector('#slot' + (i + 1) + ' canvas'), c = CHARS[sel.ready[i] ? sel.pick[i] : sel.cur[i]] || CHARS[0];
    const wait = PL.cpu[i] && !sel.ready[i] && plTarget() !== i;
    const key = isHidden(i) ? 'hidden' : wait ? 'empty' : c.id + ':' + sel.skin[i] + ':' + isLocked(c);
    if (cvs.dataset.key === key) continue;
    cvs.dataset.key = key; cvs.style.filter = isLocked(c) && !isHidden(i) ? 'brightness(0) opacity(.45)' : '';
    const g = cvs.getContext('2d');
    if (key === 'hidden') { g.clearRect(0, 0, 192, 192); g.font = '120px "Cooper Black", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = '#1d2340'; g.strokeText('?', 96, 100); g.fillStyle = '#f4b41a'; g.fillText('?', 96, 100); }
    else if (key === 'empty') g.clearRect(0, 0, 192, 192);
    else drawPortrait(cvs, c, 0, false, sel.skin[i]);
  }
}, 60);
{
  let was = '';
  setInterval(() => {
    if (scr !== 'select') return;
    const now = [...Array(MAXP).keys()].map(i => plCtlText(i)[0]).join('|');
    if (now !== was) { was = now; refreshSelect(); }
  }, 400);
}
{ // the layout follows arcade / player count changes
  let lk = '';
  const base = refreshSelect;
  refreshSelect = function () { const k = plN() + '|' + PL.n + '|' + plArc(); if (k !== lk) { lk = k; plLayout(); } base(); };
}

// ----- keyboard: Player 1 picks for the CPUs in slots 3 and 4; + / − add and remove a player -----
function plRow(s, dir) {
  const r = $('roster'), n = CHARS.length, cols = Math.max(1, +(r && r.dataset.cols) || 1);
  let i = sel.cur[s] + dir * cols;
  if (i >= n) { if (Math.floor(sel.cur[s] / cols) < Math.floor((n - 1) / cols)) i = n - 1; else return; }
  if (i < 0) return;
  sel.cur[s] = i; sel.skin[s] = 0; refreshSelect();
}
{
  const base = onMenuKey;
  onMenuKey = function (code) {
    if (scr === 'select' && !plArc() && !(typeof settingsOpen === 'function' && settingsOpen())) {
      if (code === 'Equal' || code === 'NumpadAdd') { plAdd(false); return; }
      if (code === 'Minus' || code === 'NumpadSubtract') { plRemove(PL.n - 1); return; }
      const t = plTarget();
      if (t >= 0) {
        if (code === 'KeyA') return moveCur(t, -1);
        if (code === 'KeyD') return moveCur(t, 1);
        if (code === 'KeyW') return cycleSkin(t, -1);
        if (code === 'KeyS') return cycleSkin(t, 1);
        if (code === 'KeyF') return lock(t);
      }
      if (code === 'KeyG') { for (let i = PL.n - 1; i >= 2; i--) if (PL.cpu[i] && sel.ready[i]) return unlockSlot(i); }
      // players 1 and 2 are ready but someone else isn't: no stocks / bot level changes yet
      if (fightReady() && !allReady() && ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(code)) return;
    }
    base(code);
  };
}
{ // a controller's stick up / down for Player 1 also moves the CPU cursor
  const base = rosterRow;
  rosterRow = function (p, dir) { const t = p === 0 ? plTarget() : -1; if (t >= 0) return plRow(t, dir); return base(p, dir); };
}
// ----- mouse: once players 1 and 2 are locked in, clicking a card picks for the next player -----
{
  const r = $('roster');
  const next = () => { for (let i = 2; i < plN(); i++) if (!sel.ready[i] && (PL.cpu[i] ? plTarget() === i : true)) return i; return -1; };
  r.addEventListener('click', e => {
    const card = e.target.closest('.card'); if (!card || scr !== 'select' || activeSlot() >= 0) return;
    const s = next(); if (s < 0) return;
    ac(); sel.cur[s] = +card.dataset.i; lock(s);
  }, true);
  r.addEventListener('mouseover', e => {
    const card = e.target.closest('.card'); if (!card || scr !== 'select' || activeSlot() >= 0) return;
    const s = next(); if (s < 0 || sel.cur[s] === +card.dataset.i) return;
    sel.cur[s] = +card.dataset.i; sel.skin[s] = 0; refreshSelect();
  });
}
// ----- controllers for players 3 and 4 -----
{ // Player 1 and 2 never take a controller that belongs to Player 3 or 4
  const base = padClaim;
  padClaim = function (list) { return base(list.filter(g => !PL.pad.includes(g.index))); };
}
function plClaimed() { // every controller already in use, and the button pattern of each (some browsers list one controller twice)
  const list = padList(), idx = [];
  [0, 1].forEach(p => { if (PAD.slot[p] !== null) idx.push(PAD.slot[p], ...(PAD.twin[p] || [])); });
  PL.pad.forEach(x => { if (x !== null) idx.push(x); });
  return { list, idx, sigs: list.filter(g => idx.includes(g.index) && padPressed(g)).map(padSig) };
}
function plPoll() {
  const list = padList();
  PL.prev = PL.cur; PL.cur = PL.pad.map(() => ({}));
  for (let i = 2; i < MAXP; i++) { const g = PL.pad[i] !== null && list.find(g => g.index === PL.pad[i]); if (g) PL.cur[i] = readOne(g); else if (PL.pad[i] !== null && !g) PL.pad[i] = null; }
  // a free controller pressing A or + on fighter select joins as a new player
  const C = plClaimed();
  list.forEach(g => {
    const a = !!(g.buttons[1] && g.buttons[1].pressed), pl = !!(g.buttons[9] && g.buttons[9].pressed), was = PL.raw[g.index] || {};
    PL.raw[g.index] = { a, pl };
    if (scr !== 'select' || plArc() || !(a && !was.a || pl && !was.pl)) return;
    if (C.idx.includes(g.index) || C.sigs.includes(padSig(g))) return;
    let i = -1;
    for (let k = 2; k < PL.n; k++) if (!PL.cpu[k] && PL.pad[k] === null) { i = k; break; }
    if (i >= 0) { PL.pad[i] = g.index; tone(880, 0.08, 'triangle', 0.05); }
    else i = plAdd(true, g.index);
    if (i >= 0) { PL.cur[i] = PL.prev[i] = readOne(g); refreshSelect(); toast(`Player ${i + 1} joined with a ${padName(g)}`); }
  });
}
function plPads() { // what players 3 to 6 do with their controllers
  for (let i = 2; i < MAXP; i++) {
    if (PL.pad[i] === null || i >= plN()) continue;
    const c = PL.cur[i], p = PL.prev[i], e = k => !!c[k] && !p[k];
    if (scr === 'fight') {
      if (e('plus')) onMenuKey('Escape');
      EMOTE_PAD.forEach((b, k) => { if (e(b)) doEmote(i, k); });
      continue;
    }
    if (scr !== 'select' || PL.cpu[i]) continue;
    if (!sel.ready[i]) {
      if (e('l')) moveCur(i, -1); if (e('r')) moveCur(i, 1);
      if (e('u')) plRow(i, -1); if (e('d')) plRow(i, 1);
      if (e('dpU') || e('dpL')) cycleSkin(i, -1); if (e('dpD') || e('dpR')) cycleSkin(i, 1);
      if (e('atk')) lock(i);
    } else {
      if (e('spc')) unlockSlot(i);
      if ((e('plus') || e('jump')) && allReady()) flowStart();
    }
  }
}
// with players 1 and 2 locked in but someone else still picking, their controllers keep the normal picking controls
function plBasicPads() {
  PAD.prev = PAD.cur; PAD.cur = readPads();
  if (NAV.el) navClear();
  [0, 1].forEach(p => {
    if (!PAD.use[p]) return;
    const e = k => padEdge(k, p), M = MENU_CODES[p], send = code => onMenuKey(code);
    if (e('l')) send(M.l); if (e('r')) send(M.r);
    if (e('u')) rosterRow(p, -1); if (e('d')) rosterRow(p, 1);
    if (e('dpU') || e('dpL')) send(M.u); if (e('dpD') || e('dpR')) send(M.d);
    if (e('atk')) send(M.atk); if (e('spc')) send(M.spc);
  });
}
{
  const base = pollPad;
  pollPad = function () {
    if (scr === 'select' && !plArc() && fightReady() && !allReady()) plBasicPads(); else base();
    plPoll(); plPads();
    // on fighter select ZR adds a player (a CPU, switchable to a player) and ZL removes the last one, on any joined controller
    if (scr === 'select' && !plArc() && !(typeof settingsOpen === 'function' && settingsOpen())) {
      let add = false, del = false;
      [0, 1].forEach(p => { if (PAD.use[p]) { if (padEdge('zr', p)) add = true; if (padEdge('zl', p)) del = true; } });
      for (let i = 2; i < MAXP; i++) { if (PL.pad[i] === null) continue; const c = PL.cur[i] || {}, q = PL.prev[i] || {}; if (c.zr && !q.zr) add = true; if (c.zl && !q.zl) del = true; }
      if (add && !del) { ac(); plAdd(false); } else if (del && !add) { ac(); plRemove(PL.n - 1); }
    }
  };
}
{ // the controller cursor on fighter select can also reach the Player / CPU, level, − and + buttons
  const base = navLayer;
  navLayer = function () {
    const L = base();
    if (L && scr === 'select' && L[0] === $('select')) return [L[0], L[1] + ', .sBar button, #slotAdd, #slotDel'];
    return L;
  };
}
// ----- the fight: 3 or 4 fighters, last one standing wins -----
// With more than 2 fighters someone running out of stocks only drops out; the match ends when one is left.
class FList extends Array {
  find(fn, t) {
    const r = super.find(fn, t);
    if (typeof game === 'undefined' || !game || game.fighters !== this || game.over) return r;
    const alive = []; for (const f of this) if (f.stocks > 0) alive.push(f);
    if (r && r.stocks <= 0 && alive.length >= 2) return undefined;
    if (alive.length === 1 && r && r.stocks <= 0 && fn.call(t, alive[0])) return alive[0];
    return r;
  }
}
{
  const base = startMatch;
  startMatch = function () {
    if (scr === 'select' && !plArc() && !allReady()) { tone(110, 0.2, 'square', 0.05); return; }
    const r = base.apply(this, arguments);
    if (!game || game.arcade || plArc() || PL.n <= 2) return r;
    const L = new FList(); L.push(...game.fighters);
    for (let i = 2; i < PL.n; i++) {
      const d = CHARS[sel.pick[i]]; if (!d || d.id === 'random') continue;
      const f = new Fighter(d, i, cfg.stocks, PL.cpu[i], sel.skin[i] || 0);
      if (PL.cpu[i]) f.brain = new Bot(f, PL.lv[i]);
      f.tag = PL.cpu[i] ? null : (sel.names && sel.names[i]) || null; L.push(f);
    }
    game.fighters = L;
    // spread everyone out: P1 on the far left, P2 on the far right, everyone else in between
    const m = STAGE.main, N = L.length, order = { 3: [0, 2, 1], 4: [0, 3, 1, 2], 5: [0, 4, 1, 3, 2], 6: [0, 5, 1, 4, 2, 3], 7: [0, 6, 1, 5, 2, 4, 3], 8: [0, 7, 1, 6, 2, 5, 3, 4] }[N] || L.map((_, i) => i);
    L.forEach((f, i) => { const k = order[i] !== undefined ? order[i] : i; f.x = m.x1 + (m.x2 - m.x1) * (0.12 + 0.76 * k / (N - 1)); f.facing = f.x < STAGE.cx ? 1 : -1; });
    return r;
  };
}
{ // Players 3 and 4 play with their own controller
  const base = readHuman;
  readHuman = function (i) {
    if (i < 2) return base(i);
    const c = PL.cur[i] || {}, p = PL.prev[i] || {}, e = k => !!c[k] && !p[k], both = !!(c.zl && c.zr);
    return { l: !!(c.l || c.sl), r: !!(c.r || c.sr), u: !!(c.u || c.su), d: !!(c.d || c.sd), jumpP: e('jump'), downP: e('d'), atkP: e('atk'), spcP: e('spc'),
      smash: !!c.smash, smashP: e('smash'), shield: !!c.shield && !both, shieldP: e('shield') && !both, grabP: e('grab'), lP: e('l') || e('sl'), rP: e('r') || e('sr'),
      gpP: both && !(p.zl && p.zr) };
  };
}
{ // CPUs go after the nearest fighter still in the match
  const near = f => { let b = null, bd = 1e9; for (const o of game.fighters) { if (o === f || o.dead) continue; const d = Math.hypot(o.x - f.x, o.y - f.y); if (d < bd) { bd = d; b = o; } } return b; };
  const base = Bot.prototype.think;
  Bot.prototype.think = function (o) {
    if (game && game.fighters.length > 2) o = near(this.f) || game.fighters.find(x => x !== this.f && x.stocks > 0) || o;
    if (!o) return {};
    return base.call(this, o);
  };
}
// ----- player cards: with 3 or 4 fighters they shrink and move to the bottom, so they don't cover the timer -----
const plHud = [{}, {}, {}, {}];
function plCard(c, f, i) { // the normal card, in this player's colour
  const col = plCol(f, i); let n = 0;
  const g = Object.create(f); if (!f.brain && !f.tag) g.tag = 'Player ' + (i + 1);
  const P = new Proxy(c, {
    get(t, k) { const v = t[k]; return typeof v === 'function' ? v.bind(t) : v; },
    set(t, k, v) { if (k === 'fillStyle' && !n && (v === '#2a6fdb' || v === '#e63946')) { n = 1; v = col; } t[k] = v; return true; }
  });
  drawHUDCard(P, g, 1);
}
{
  const base = drawHUD;
  drawHUD = function () {
    if (!game || game.fighters.length <= 2) return base();
    const r = Math.min(3, window.devicePixelRatio || 1), pw = Math.round(innerWidth * r), ph = Math.round(innerHeight * r);
    if (HUDL.el.width !== pw || HUDL.el.height !== ph) { HUDL.el.width = pw; HUDL.el.height = ph; }
    HUDL.used = true; HUDL.c.setTransform(1, 0, 0, 1, 0, 0); HUDL.c.clearRect(0, 0, pw, ph);
    if (FS.cut) return;
    const n = game.fighters.length, gap = 12, cw = HUD_W + 5, s = Math.min(0.92, (W - 48 - gap * (n - 1)) / (n * cw));
    const k = pw / cv.width, hs = SC * k * s, x0 = (W - (n * cw * s + gap * (n - 1))) / 2, y = H - (HUD_H() + 5) * s - 36;
    game.fighters.forEach((f, i) => {
      const x = x0 + i * (cw * s + gap), ch = f.act && f.act.kind === 'charge' ? f.act.charge / 60 : -1;
      const key = [hs, Math.floor(f.dmg), f.stocks, cfg.stocks, f.hitstun > 0, f.shakeDmg > 0 ? frame : 0, ch < 0 ? -1 : ch >= 1 ? 'max' + (frame % 8 < 4) : Math.round(ch * 40),
        frame >> 2, f.skin, f.def.id, f.tag, !!f.brain, cfg.finalSmash, Math.floor(f.fsMeter || 0), !!f.fsReady, !!(f.act && f.act.final)].join('|');
      const hc = plHud[i] || (plHud[i] = {});
      if (!hc.cv) hc.cv = document.createElement('canvas');
      if (hc.key !== key) {
        hc.key = key;
        const w2 = Math.ceil((cw + HUD_PAD * 2) * hs), h2 = Math.ceil((HUD_H() + 5 + HUD_PAD * 2) * hs);
        if (hc.cv.width !== w2 || hc.cv.height !== h2) { hc.cv.width = w2; hc.cv.height = h2; }
        const c = hc.cv.getContext('2d');
        c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w2, h2);
        c.setTransform(hs, 0, 0, hs, Math.round(HUD_PAD * hs), Math.round(HUD_PAD * hs));
        if (f.stocks <= 0) c.globalAlpha = 0.45; // out of the match
        if (i < 2 && !f.brain) drawHUDCard(c, f, i); else plCard(c, f, i);
        c.globalAlpha = 1;
      }
      HUDL.c.drawImage(hc.cv, Math.round(OX * k + (x - HUD_PAD * s) * SC * k), Math.round(OY * k + (y - HUD_PAD * s) * SC * k));
    });
  };
}
{ // bubbles for fighters off screen: in each player's colour, and kept clear of the cards at the bottom
  const base = drawOffscreen;
  drawOffscreen = function () {
    if (!game || game.fighters.length <= 2) return base();
    const bottom = H - (HUD_H() + 5) * 0.8 - 70;
    game.fighters.forEach((f, i) => {
      if (f.dead) return;
      const sx = (f.x - cam.x) * cam.z + W / 2, sy = (f.y - f.h / 2 - cam.y) * cam.z + H / 2;
      if (sx > 0 && sx < W && sy > 0 && sy < H) return;
      const px = Math.max(40, Math.min(W - 40, sx)), py = Math.max(80, Math.min(bottom, sy));
      ell(cx, px, py, 28, 28, '#fffaf1'); cx.beginPath(); cx.arc(px, py, 28, 0, Math.PI * 2); cx.strokeStyle = plCol(f, i); cx.lineWidth = 4; cx.stroke();
      cx.save(); cx.beginPath(); cx.arc(px, py, 26, 0, Math.PI * 2); cx.clip(); cx.translate(px, py + 22); cx.scale(0.55 * f.facing, 0.55); cx.filter = f.def.skins[f.skin].f; f.def.draw(cx, f.pose()); cx.restore(); cx.filter = 'none';
    });
  };
}
{ // the P3 / P4 tag over the fighter's head in their own colour
  const base = drawFighter;
  drawFighter = function (f) {
    base(f);
    if (f.idx < 2 || f.brain || f.dead || (f.act && f.act.vanish && f.act.t < f.act.vanish)) return;
    const col = PCOL[f.idx], ty = f.y - f.h - 24 + Math.sin(frame * 0.1) * 2;
    poly(cx, [[f.x - 7, ty], [f.x + 7, ty], [f.x, ty + 9]], col);
    cx.fillStyle = col; cx.font = 'bold 15px Bahnschrift, "Trebuchet MS", sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'alphabetic';
    cx.fillText('P' + (f.idx + 1), f.x, ty - 3);
  };
}
{ // the pause screen line lists everyone
  const base = openPause;
  openPause = function () {
    base();
    if (!game || game.fighters.length <= 2) return;
    const nm = f => (f.brain ? 'CPU' : f.tag || 'P' + (f.idx + 1)) + ' ' + f.def.name;
    $('pauseInfo').textContent = `${STAGE.name} · ${fmtTime(game.timeF || 0)} · ` + game.fighters.map(f => `${nm(f)} ${Math.floor(f.dmg)}% (${f.stocks})`).join(' · ');
  };
}
plLayout();

;// ==================== ground pound switch ====================
// ===== Stage select: turn ground pound on or off for the match =====
// The choice is remembered. With it off, nobody (players or CPUs) can start a ground pound.
let gpOn = true;
try { gpOn = localStorage.getItem('mpc_gp') !== 'off'; } catch (e) { }
{
  const bar = document.createElement('div');
  bar.className = 'musicBar sticker'; bar.id = 'gpBar';
  bar.innerHTML = '<span>Ground pound:</span> <span id="gpChips" style="display:flex;gap:6px">' +
    '<button class="chip" type="button" data-v="on">On</button><button class="chip" type="button" data-v="off">Off</button></span> <kbd>5</kbd>';
  const music = $('btnMusic').closest('.musicBar');
  music.after(bar);
  const tip = document.querySelector('#stages .stBottom .tip');
  if (tip) tip.insertAdjacentHTML('beforeend', ' · <kbd>5</kbd> ground pound');
}
function gpRender() {
  document.querySelectorAll('#gpChips .chip').forEach(b => b.classList.toggle('sel', (b.dataset.v === 'on') === gpOn));
}
function gpSet(on) {
  gpOn = !!on;
  try { localStorage.setItem('mpc_gp', gpOn ? 'on' : 'off'); } catch (e) { }
  tone(gpOn ? 700 : 500, 0.06, 'triangle', 0.04); gpRender();
}
document.querySelectorAll('#gpChips .chip').forEach(b => b.onclick = e => { e.stopPropagation(); ac(); gpSet(b.dataset.v === 'on'); });
gpRender();
{ // keyboard: 5 switches it on stage select (not while the music list is open)
  const base = onMenuKey;
  onMenuKey = function (code) {
    if (scr === 'stages' && (code === 'Digit5' || code === 'Numpad5') && $('musicMenu').style.display === 'none') { gpSet(!gpOn); return; }
    base(code);
  };
}
{ // controller: the options cursor on stage select (X) can reach the On / Off buttons
  const base = navLayer;
  navLayer = function () {
    const L = base();
    if (L && scr === 'stages' && L[0] && L[0].contains && L[0].contains($('gpBar')) && !/gpChips/.test(L[1])) return [L[0], L[1] + ', #gpChips button'];
    return L;
  };
}
{ // with ground pound off, the ground pound input is ignored for every fighter
  const base = Fighter.prototype.update;
  Fighter.prototype.update = function (inp) {
    if (!gpOn && inp && inp.gpP) inp = Object.assign({}, inp, { gpP: false });
    return base.call(this, inp);
  };
}

;// ==================== MPC Clubhouse ====================
// ===== New stage: the canteen of the MPC clubhouse =====
// A warm wooden canteen: the serving counter with a penguin cook and a chalk menu, tables and chairs,
// windows looking out on the snowy icebergs, the big MPC banner, photos of club members, hanging lamps and a clock.
function bgClubhouse(c) {
  const R = rng(5150);
  // walls with soft vertical wallpaper stripes
  c.fillStyle = lg(c, 0, -200, 0, 340, [[0, '#f1dcb8'], [1, '#e7c99b']]); c.fillRect(-560, -200, 2400, 560);
  for (let x = -560; x < 1840; x += 44) { c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x, -150, 14, 490); }
  // ceiling beams
  c.fillStyle = '#5a3b22'; c.fillRect(-560, -200, 2400, 46);
  for (let x = -540; x < 1840; x += 260) { c.fillStyle = '#6b4627'; c.fillRect(x, -200, 40, 60); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x + 32, -200, 8, 60); }
  // windows looking out on a snowy night with icebergs
  [[-430, 20], [-250, 20], [1330, 20], [1510, 20], [1690, 20]].forEach(([x, y]) => {
    c.fillStyle = '#6b4627'; c.fillRect(x - 8, y - 8, 136, 196);
    c.fillStyle = lg(c, 0, y, 0, y + 180, [[0, '#1d3a6b'], [1, '#5a86b8']]); c.fillRect(x, y, 120, 180);
    poly(c, [[x, y + 180], [x + 30, y + 110], [x + 55, y + 140], [x + 90, y + 95], [x + 120, y + 150], [x + 120, y + 180]], '#dff2fb');
    for (let i = 0; i < 14; i++) ell(c, x + R() * 120, y + R() * 150, 1.4, 1.4, 'rgba(255,255,255,.9)');
    c.fillStyle = '#6b4627'; c.fillRect(x + 57, y, 6, 180); c.fillRect(x, y + 86, 120, 6);
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x + 6, y + 6, 20, 70);
  });
  // the big MPC banner
  c.fillStyle = '#b52434'; c.beginPath(); c.moveTo(400, -150); c.lineTo(880, -150); c.lineTo(880, -50); c.lineTo(640, -20); c.lineTo(400, -50); c.closePath(); c.fill();
  c.strokeStyle = '#f4b41a'; c.lineWidth = 5; c.stroke();
  c.fillStyle = '#f4b41a'; c.font = 'bold 44px "Cooper Black", Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('MPC CLUBHOUSE', 640, -98);
  c.font = 'bold 16px "Trebuchet MS", sans-serif'; c.fillStyle = '#fff4dc'; c.fillText('Maastrichtse Penguin Club · Kantine', 640, -60);
  // photos of club members on the wall
  [[150, 40, '#22305a'], [260, 70, '#2a9d58'], [1000, 40, '#d62839'], [1110, 70, '#6fb4ea']].forEach(([x, y, col], k) => {
    c.save(); c.translate(x + 40, y + 50); c.rotate((k % 2 ? 1 : -1) * 0.04);
    c.fillStyle = '#8a5a2b'; c.fillRect(-44, -54, 88, 108); c.fillStyle = '#fbf3e2'; c.fillRect(-36, -46, 72, 92);
    c.fillStyle = '#bfe3f2'; c.fillRect(-30, -40, 60, 64);
    ell(c, 0, -2, 14, 20, col); ell(c, 3, 2, 9, 13, '#fffaf0'); ell(c, 4, -14, 2, 2, '#111'); poly(c, [[10, -10], [18, -8], [10, -6]], '#f28c28');
    c.fillStyle = '#5a3b22'; c.font = 'bold 9px "Trebuchet MS", sans-serif'; c.textAlign = 'center'; c.fillText(['Nono', 'Gale', 'Hope', 'Pierre'][k], 0, 36);
    c.restore();
  });
  // wooden panelling on the lower wall
  c.fillStyle = lg(c, 0, 330, 0, 520, [[0, '#b07a45'], [1, '#8a5a2b']]); c.fillRect(-560, 330, 2400, 190);
  c.fillStyle = '#6b4627'; c.fillRect(-560, 326, 2400, 8);
  for (let x = -560; x < 1840; x += 60) { c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x, 334, 2, 186); }
  // tiled floor
  for (let y = 520, r = 0; y < 800; y += 40, r++) for (let x = -560, k = 0; x < 1840; x += 60, k++) { c.fillStyle = (r + k) % 2 ? '#d8cdb9' : '#bfb19a'; c.fillRect(x, y, 60, 40); }
  // the serving counter on the left, with a chalk menu above it
  c.fillStyle = '#2f3b33'; c.fillRect(-520, 120, 300, 170); c.strokeStyle = '#8a5a2b'; c.lineWidth = 8; c.strokeRect(-520, 120, 300, 170);
  c.fillStyle = '#f4f1e8'; c.textAlign = 'left'; c.font = 'bold 22px "Cooper Black", Georgia, serif'; c.fillText('MENU', -500, 150);
  c.font = '15px "Trebuchet MS", sans-serif';
  ['Vis & friet ........ 3,-', 'Haring ............. 2,-', 'Vlaai ............... 2,-', 'Warme chocomel .. 1,-'].forEach((s, i) => c.fillText(s, -500, 182 + i * 26));
  c.fillStyle = '#8a5a2b'; c.fillRect(-540, 400, 620, 120); c.fillStyle = '#d9c6ad'; c.fillRect(-552, 388, 644, 16);
  c.fillStyle = 'rgba(0,0,0,.15)'; for (let x = -520; x < 80; x += 70) c.fillRect(x, 412, 3, 108);
  // food on the counter: fish trays, a pie and a big soup pot
  [[-470, 0], [-380, 1], [-290, 0]].forEach(([x, k]) => { c.fillStyle = '#c0c7cf'; c.fillRect(x, 376, 64, 12); ell(c, x + 32, 372, k ? 22 : 18, 7, k ? '#e0a050' : '#9ec2d8'); });
  ell(c, -140, 378, 26, 8, '#c9853a'); ell(c, -140, 374, 22, 5, '#e9b872');
  c.fillStyle = '#6f7b85'; c.fillRect(-60, 334, 70, 54); ell(c, -25, 334, 35, 7, '#8d99ae');
  // tables and chairs on the right
  [[1180, 0], [1440, 1], [1700, 0]].forEach(([x]) => {
    c.fillStyle = '#6b4627'; c.fillRect(x - 6, 450, 12, 70); c.fillRect(x - 70, 440, 140, 12);
    c.fillStyle = '#f4e6cf'; c.fillRect(x - 74, 434, 148, 10);
    [-1, 1].forEach(s => { const cx2 = x + s * 95; c.fillStyle = '#8a5a2b'; c.fillRect(cx2 - 20, 470, 40, 8); c.fillRect(cx2 + s * 14, 410, 6, 110); c.fillRect(cx2 - s * 18, 478, 5, 42); c.fillRect(cx2 + s * 14, 478, 5, 42); });
    ell(c, x - 30, 430, 10, 4, '#ffffff'); ell(c, x + 26, 430, 9, 4, '#e63946');
  });
}
function dynClubhouse(c, t) {
  // hanging lamps that sway a little, with a warm glow
  [120, 640, 1160].forEach((x, k) => {
    const a = Math.sin(t * 0.012 + k * 1.7) * 0.05, L = 110, lx = x + Math.sin(a) * L, ly = -154 + Math.cos(a) * L;
    c.fillStyle = rg(c, lx, ly + 10, 6, 240, [[0, 'rgba(255,226,160,.38)'], [1, 'rgba(255,226,160,0)']]); c.fillRect(lx - 240, ly - 230, 480, 480);
    line(c, x, -154, lx, ly, '#3a2a1a', 2);
    c.fillStyle = '#2f4b3a'; c.beginPath(); c.moveTo(lx - 30, ly + 16); c.lineTo(lx - 10, ly - 4); c.lineTo(lx + 10, ly - 4); c.lineTo(lx + 30, ly + 16); c.closePath(); c.fill();
    ell(c, lx, ly + 16, 10, 5, '#fff3c4');
  });
  // the wall clock
  const cx0 = 1240, cy0 = -60; ell(c, cx0, cy0, 32, 32, '#6b4627'); ell(c, cx0, cy0, 26, 26, '#fbf3e2');
  const ha = t * 0.0006, ma = t * 0.007;
  line(c, cx0, cy0, cx0 + Math.sin(ha) * 13, cy0 - Math.cos(ha) * 13, '#1d2340', 3); line(c, cx0, cy0, cx0 + Math.sin(ma) * 20, cy0 - Math.cos(ma) * 20, '#1d2340', 2);
  // steam from the soup pot
  for (let k = 0; k < 4; k++) { const u = ((t * 0.6 + k * 25) % 100) / 100; c.globalAlpha = (1 - u) * 0.45; ell(c, -25 + Math.sin(t * 0.04 + k) * 8, 326 - u * 90, 8 + u * 10, 6 + u * 8, '#ffffff'); }
  c.globalAlpha = 1;
  // the penguin cook behind the counter, with a chef's hat and a ladle
  const bob = Math.sin(t * 0.06) * 2, px = -200, py = 392 + bob;
  ell(c, px, py - 26, 20, 28, '#22305a'); ell(c, px + 4, py - 20, 13, 20, '#fffaf0');
  ell(c, px + 5, py - 44, 2.6, 3, '#111'); poly(c, [[px + 14, py - 40], [px + 24, py - 37], [px + 14, py - 34]], '#f28c28');
  c.fillStyle = '#ffffff'; c.fillRect(px - 14, py - 64, 28, 10); ell(c, px - 7, py - 68, 9, 8, '#ffffff'); ell(c, px + 7, py - 68, 9, 8, '#ffffff'); ell(c, px, py - 74, 9, 8, '#ffffff');
  const la = Math.sin(t * 0.08) * 0.5; line(c, px + 16, py - 26, px + 30 + Math.sin(la) * 6, py - 50, '#9aa3b5', 2.5);
}
STAGES.push({
  id: 'clubhouse', name: 'MPC Clubhouse', sub: 'Lunch time in the MPC canteen', weather: 'none', grav: 1, bg: bgClubhouse, dyn: dynClubhouse,
  main: { x1: 250, x2: 1030, y: 505, bottom: 595, solid: true }, plats: [{ x1: 300, x2: 470, y: 390 }, { x1: 810, x2: 980, y: 390 }, { x1: 545, x2: 735, y: 280 }],
  look: { top: '#f4e6cf', body: ['#b8834d', '#8a5a2b'], line: 'rgba(60,30,20,.3)', plat: '#8a5a2b', platTop: '#f4e6cf', lights: false }
});
{ const s = STAGES[STAGES.length - 1]; s.all = [s.main, ...s.plats]; s.blast = BLAST; s.cx = (s.main.x1 + s.main.x2) / 2; }
if (typeof BODY !== 'undefined') BODY.clubhouse = { blocks: ['#b8834d', '#a8743f', '#c4925a'], mortar: '#6b4423', top: 'wood' };
{ // the stage strip was built before the clubhouse existed: build it again, and paint the clubhouse's picture on its card
  if (typeof STAGE_SONG !== 'undefined') STAGE_SONG.clubhouse = 'brawl';
  if (typeof buildStageGrid === 'function') buildStageGrid();
  const club = STAGES.find(s => s.id === 'clubhouse'), ci = STAGES.indexOf(club);
  const base = drawThumbs;
  drawThumbs = function () {
    const r = base();
    if (!thumbCache.clubhouse) { try { thumbCache.clubhouse = makeThumb(club); } catch (e) { console.warn('clubhouse thumbnail failed', e); return r; } }
    document.querySelectorAll('#stageGrid .scard, .scard').forEach(el => {
      if (el.dataset.i !== undefined && +el.dataset.i !== ci) return;
      if (el.dataset.i === undefined && [...document.querySelectorAll('.scard')].indexOf(el) !== ci) return;
      const cv2 = el.querySelector('canvas'); if (!cv2 || cv2.dataset.done === 'clubhouse') return;
      const c = cv2.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 384, 216);
      c.drawImage(thumbCache.clubhouse, 0, 0, 384, 216); cv2.dataset.done = 'clubhouse';
    });
    return r;
  };
}

;// ==================== tall vs small fix ====================
// Attack boxes sit at a fixed height on the attacker's body, so a tall fighter's forward, side and smash
// attacks went right over the head of a tiny fighter (like Simo). On the ground, sideways attacks and grabs
// now also reach down to the floor in front of the attacker, so they can hit anyone small standing there.
{
  const base = boxWorld;
  boxWorld = function (f, b) {
    const r = base(f, b);
    if (!f || !f.ground || !b) return r;
    const ang = b.ang === undefined ? 30 : b.ang;
    if (b.grab || (ang > -15 && ang < 65)) { // sideways hits and grabs, not up or down attacks
      const floor = f.y - 2, bottom = r.y + r.h;
      if (bottom < floor) r.h = floor - r.y;
    }
    return r;
  };
}

;// ==================== arcade tours ====================
// ===== Arcade: before picking a fighter, choose which arcade to play =====
// Random (as before) · World Tour (10 countries) · Maastricht Tour (7 Maastricht stages in order) · MPC Tour (MPC penguins, then Koeguy)
const ARC_TOURS = [
  { id: 'random', name: 'Random', desc: '7 random CPUs on random stages, then Koeguy at Koefort', icon: '🎲' },
  { id: 'world', name: 'World Tour', desc: '10 fights in 10 countries around the world', icon: '🌍' },
  { id: 'maastricht', name: 'Maastricht Tour', desc: 'Vrijthof · Street Food Market · Sint Servaasbrug · Mergelgrotten · Maas Riverboat · Helpoort · Station Maastricht', icon: '🏰' },
  { id: 'mpc', name: 'MPC Tour', desc: "MPC Clubhouse · MPC Iceberg · Club Iglo Disco · Seahorse Reef · Eerweer's Rooftops · Koefort (Koeguy!)", icon: '🐧' }
];
const ARC_MPC_STAGES = [/clubhouse/i, /iceberg/i, /disco|iglo/i, /reef/i, /rooftop/i];
const ARC_MAAS = [/vrijthof/i, /street ?food|food ?market/i, /servaas/i, /mergel|grot/i, /river ?boat|boat/i, /helpoort/i, /station/i];
const ARC_COUNTRIES = ['singapore', 'china', 'usa', 'southafrica', 'netherlands', 'malaysia', 'indonesia', 'canada', 'mexico', 'argentina', 'morocco', 'egypt', 'italy', 'france', 'sweden', 'australia', 'cherry', 'japan'];
const ARC_MPC = ['nono', 'gale', 'xping', 'hope', 'pongo', 'slalie', 'pierre', 'stitch', 'eierwarmio', 'fonjum', 'waddles', 'pato', 'travelpen'];
ARC.tour = 'random';
const arcTourOf = () => ARC_TOURS.find(t => t.id === ARC.tour) || ARC_TOURS[0];
{ // the tour picker screen
  const st = document.createElement('style');
  st.textContent = '#arcTour{background:var(--dots),rgba(255,246,230,.92)}' +
    '#arcTour .box{padding:22px 30px;display:flex;flex-direction:column;gap:12px;align-items:stretch;width:min(620px,94vw);max-height:calc(100vh - 60px);overflow-y:auto}' +
    '#arcTour h2{font-family:var(--display);font-weight:normal;font-size:clamp(28px,5.5vh,44px);margin:0;text-align:center;transform:rotate(-1deg)}' +
    '#arcTour h2 span{color:#2a6fdb}#arcTour .ticket{width:100%}#arcTour .ticket .tNum{font-size:clamp(22px,4vh,32px)}' +
    '#arcTour .ticket.hl{outline:4px solid #2a6fdb;outline-offset:3px}#arcTour .row{display:flex;justify-content:center;gap:12px}';
  document.head.appendChild(st);
  const sc = document.createElement('section'); sc.className = 'screen'; sc.id = 'arcTour';
  sc.innerHTML = `<div class="box sticker"><div class="kicker" style="text-align:center">Arcade</div><h2>Choose your <span>arcade</span></h2>` +
    ARC_TOURS.map((t, i) => `<button class="ticket${i ? '' : ' hl'}" type="button" data-t="${t.id}"><span class="tNum">${t.icon}</span><span class="tTxt"><b>${t.name}</b><small>${t.desc}</small></span></button>`).join('') +
    `<div class="row"><button id="arcTourBack" type="button">Back</button></div><div class="tip"><kbd>W</kbd><kbd>S</kbd> / <kbd>↑</kbd><kbd>↓</kbd> choose · <kbd>F</kbd> / <kbd>Enter</kbd> pick · <kbd>1</kbd>–<kbd>4</kbd> · <kbd>Esc</kbd> back</div></div>`;
  document.body.appendChild(sc);
  sc.querySelectorAll('.ticket').forEach(b => b.onclick = () => { ac(); arcPickTour(b.dataset.t); });
  $('arcTourBack').onclick = () => { ac(); show('title'); };
  const t = document.querySelector('#btnArcade small'); if (t) t.textContent = 'Pick a tour, then fight alone';
}
let arcHl = 0;
function arcHlSet(i) { arcHl = (i + ARC_TOURS.length) % ARC_TOURS.length; document.querySelectorAll('#arcTour .ticket').forEach((b, k) => b.classList.toggle('hl', k === arcHl)); tone(660, 0.04, 'triangle', 0.03); }
function arcPickTour(id) { ARC.tour = id; openSelect('bot'); ARC.picking = true; refreshSelect(); }
arcOpen = function () { show('arcTour'); arcHlSet(Math.max(0, ARC_TOURS.findIndex(t => t.id === ARC.tour))); };
{ // keyboard and controller on the tour picker (a controller's stick / A / B arrive here as the same keys)
  const base = onMenuKey;
  onMenuKey = function (code) {
    if (scr === 'arcTour') {
      if (['KeyW', 'ArrowUp', 'KeyA', 'ArrowLeft'].includes(code)) return arcHlSet(arcHl - 1);
      if (['KeyS', 'ArrowDown', 'KeyD', 'ArrowRight'].includes(code)) return arcHlSet(arcHl + 1);
      if (['KeyF', 'KeyK', 'Enter', 'Space'].includes(code)) return arcPickTour(ARC_TOURS[arcHl].id);
      const n = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(code); if (n >= 0) return arcPickTour(ARC_TOURS[n].id);
      if (['Escape', 'KeyG', 'KeyL', 'Backspace'].includes(code)) return show('title');
      return;
    }
    base(code);
  };
}
{ // build the ladder for the chosen tour
  const base = arcBegin;
  arcBegin = function (me, skin) {
    const tour = ARC.tour || 'random';
    if (tour === 'random') { ARC.total = 8; return base(me, skin); }
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const koe = CHARS.findIndex(c => c.id === 'koeguy'), fort = STAGES.findIndex(s => s.id === 'koefort');
    const anyFoes = () => shuffle(CHARS.map((c, i) => i).filter(i => i !== me && i !== koe && CHARS[i].id !== 'random'));
    const otherStages = () => shuffle(STAGES.map((s, i) => i).filter(i => i !== fort));
    let stages, foes, boss = false;
    if (tour === 'world') {
      const isCountry = s => { const id = String(s.id || '').toLowerCase(); return ARC_COUNTRIES.some(k => id.includes(k) || s.flag === k || s.country === k); };
      stages = shuffle(STAGES.map((s, i) => i).filter(i => isCountry(STAGES[i]))).slice(0, 10);
      if (stages.length < 10) stages = stages.concat(otherStages().filter(i => !stages.includes(i))).slice(0, 10); // not enough countries found: fill up
      foes = anyFoes();
    } else if (tour === 'maastricht') {
      stages = ARC_MAAS.map(rx => STAGES.findIndex(s => rx.test((s.id || '') + ' ' + (s.name || '')))).filter((i, k, a) => i >= 0 && a.indexOf(i) === k);
      if (!stages.length) stages = otherStages().slice(0, 7);
      foes = anyFoes();
    } else { // mpc: the clubhouse and the club's own places in order, MPC penguins as foes, then Koeguy at Koefort
      const mpc = shuffle(ARC_MPC.map(id => CHARS.findIndex(c => c.id === id)).filter(i => i >= 0 && i !== me));
      foes = mpc.concat(anyFoes().filter(i => !mpc.includes(i)));
      stages = ARC_MPC_STAGES.map(rx => STAGES.findIndex(s => s.id !== 'koefort' && rx.test((s.id || '') + ' ' + (s.name || '')))).filter((i, k, a) => i >= 0 && a.indexOf(i) === k);
      if (!stages.length) stages = otherStages().slice(0, 5);
      boss = koe >= 0 && fort >= 0;
    }
    const n = stages.length;
    ARC.ladder = stages.map((st, i) => { const f = foes[i % foes.length]; return { foe: f, skin: Math.floor(Math.random() * CHARS[f].skins.length), stage: st, level: n < 2 ? 2 : i < n * 0.3 ? 0 : i < n * 0.7 ? 1 : 2 }; });
    if (boss) ARC.ladder.push({ foe: koe, skin: 0, stage: fort, level: 2, boss: true });
    ARC.total = ARC.ladder.length;
    Object.assign(ARC, { on: true, picking: false, me, skin, round: 1, score: 0, continues: 0, state: 'new' });
    startMatch();
  };
}
{ // the fighter select panel tells you which tour you are about to play
  const base = refreshSelect;
  refreshSelect = function () {
    base();
    if (!ARC.picking) return;
    const t = arcTourOf(), slot = $('slot2');
    const rounds = t.id === 'random' ? 8 : t.id === 'world' ? 10 : t.id === 'maastricht' ? ARC_MAAS.length : ARC_MPC_STAGES.length + 1;
    slot.querySelector('.who').textContent = `${t.name} · ${rounds} rounds`;
    slot.querySelector('.nm').textContent = t.name;
    const stEl = slot.querySelector('.st'); if (t.id !== 'random') stEl.innerHTML = t.desc;
  };
}

;// ==================== players 3 to 6: the same as players 1 and 2 ====================
// Names on fighter select, emotes on the victory screen, the pause menu, Moves and Attack screens, rumble,
// nothing spilling out of its box with 3 or more fighters, and button names that match each controller
// (Nintendo, PlayStation DualSense / DualShock, or Xbox).

// ----- button names per controller family (the game reads buttons by position, so A = the right button) -----
const PAD_LBL = {
  nin: { A: 'A', B: 'B', X: 'X', Y: 'Y', L: 'L', R: 'R', ZL: 'ZL', ZR: 'ZR', '+': '+', '−': '−' },
  ps: { A: '○', B: '✕', X: '△', Y: '□', L: 'L1', R: 'R1', ZL: 'L2', ZR: 'R2', '+': 'Options', '−': 'Create' },
  ps4: { A: '○', B: '✕', X: '△', Y: '□', L: 'L1', R: 'R1', ZL: 'L2', ZR: 'R2', '+': 'Options', '−': 'Share' },
  xb: { A: 'B', B: 'A', X: 'Y', Y: 'X', L: 'LB', R: 'RB', ZL: 'LT', ZR: 'RT', '+': 'Menu', '−': 'View' }
};
function padFam(gp) {
  if (!gp) return null;
  const n = padName(gp);
  if (/dualshock/i.test(n)) return 'ps4';
  if (/playstation|dualsense/i.test(n)) return 'ps';
  if (/xbox/i.test(n)) return 'xb';
  return 'nin';
}
const plPadFor = i => i < 2 ? (PAD.use[i] ? padFor(i, padList()) : null) : plPadOf(i);
const plFam = i => padFam(plPadFor(i));
function plSharedFam() { // for hints that aren't tied to one player
  for (let i = 0; i < MAXP; i++) { const f = plFam(i); if (f) return f; }
  const g = padList()[0]; return padFam(g) || 'nin';
}
const padLabels = (html, fam) => { const L = PAD_LBL[fam] || PAD_LBL.nin; return html.replace(/<kbd>(A|B|X|Y|L|R|ZL|ZR|\+|−)<\/kbd>/g, (m, k) => `<kbd>${L[k]}</kbd>`); };
function relabel(el, fam) { // swaps the button names in a hint; the original text is kept so it can switch again
  if (!el) return;
  fam = fam || 'nin';
  if (el._out !== undefined && el.innerHTML === el._out) { if (el._fam === fam) return; } else el._src = el.innerHTML;
  el.innerHTML = padLabels(el._src, fam); el._out = el.innerHTML; el._fam = fam;
}
function plSetKeys(i) { // the keys shown in the Moves list for players 3 to 6
  const L = PAD_LBL[plFam(i) || plSharedFam()];
  KEYS[i] = { atk: L.A, spc: L.B, smash: 'R-stick', shield: L.ZL, grab: L.L, l: '←', r: '→', u: '↑', d: '↓', gp: L.ZL + '+' + L.ZR };
}
setInterval(() => { // the fixed hints: How to play, the pause screen, the ready box and the + / − buttons
  const sh = plSharedFam();
  relabel($('p1Pad'), plFam(0) || sh); relabel($('p2Pad'), plFam(1) || sh);
  relabel($('pausePadTip'), sh);
  const how = document.querySelector('#fightGo .how'); relabel(how, sh);
  const L = PAD_LBL[sh], a = document.querySelector('#slotAdd small'), d = document.querySelector('#slotDel small');
  if (a && a.textContent !== 'Add a player · ' + L.ZR) a.textContent = 'Add a player · ' + L.ZR;
  if (d && d.textContent !== 'Remove a player · ' + L.ZL) d.textContent = 'Remove a player · ' + L.ZL;
}, 400);
{ // the pause screen shows the controller hint when only players 3 to 6 have a controller too
  const base = openPause;
  openPause = function () {
    base();
    if (PL.pad.some((x, i) => i >= 2 && x !== null)) $('pausePadTip').style.display = '';
    relabel($('pausePadTip'), plSharedFam());
  };
}

// ----- names for players 3 to 6 -----
while (sel.names.length < MAXP) sel.names.push(null);
SEL_KEYS.push('names'); // removing a player moves the names of the players after them along
XS.forEach(i => { const nm = document.querySelector(`#slot${i + 1} .nm`); if (nm && !nm.parentNode.querySelector('.nameRow')) nm.insertAdjacentHTML('afterend', '<div class="nameRow"></div>'); });
const plNoName = s => s >= plN() || (s === 1 ? cfg.mode === 'bot' : s >= 2 && PL.cpu[s]);
function plNamesAll() { for (let s = 0; s < MAXP; s++) renderNameRow(s); }
renderNameRow = function (s) { // the same name picker as players 1 and 2, for every slot; a name can only be used once
  const row = document.querySelector('#slot' + (s + 1) + ' .nameRow'); if (!row) return;
  if (row._stats) { row._stats.remove(); row._stats = null; }
  if (plNoName(s)) { row.innerHTML = ''; sel.names[s] = null; return; }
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
  const only = () => { for (let j = 0; j < MAXP; j++) if (j !== s && sel.names[j] === sel.names[s]) sel.names[j] = null; };
  const pick = row.querySelector('select'), box = row.querySelector('.newName'), inp = box.querySelector('input');
  pick.onchange = () => {
    if (pick.value === '__new') { pick.style.display = 'none'; box.style.display = ''; inp.focus(); }
    else { sel.names[s] = pick.value || null; if (sel.names[s]) only(); plNamesAll(); }
  };
  const done = () => {
    const v = inp.value.trim().slice(0, 12);
    if (v) {
      const ex = names.find(n => n.toLowerCase() === v.toLowerCase());
      if (!ex) { names.push(v); persist(); }
      sel.names[s] = ex || v; only(); sfx.count(true);
    }
    plNamesAll();
  };
  box.querySelector('button').onclick = done;
  inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); done(); } else if (e.key === 'Escape') renderNameRow(s); };
};
{ // the name rows follow players being added, removed or switched to a CPU
  const a = plAdd, r = plRemove, t = plToggleCpu;
  plAdd = function (...x) { const v = a.apply(this, x); plNamesAll(); return v; };
  plRemove = function (...x) { const v = r.apply(this, x); plNamesAll(); return v; };
  plToggleCpu = function (...x) { const v = t.apply(this, x); plNamesAll(); return v; };
}
{ const base = openSelect; openSelect = function (mode) { base(mode); plNamesAll(); }; }
{ // the names can still be changed while someone is picking; they lock once everyone is ready
  const base = refreshSelect;
  refreshSelect = function () {
    base();
    const on = fightReady() && allReady();
    document.querySelectorAll('.nameRow select, .nameRow input, .nameRow button').forEach(el => { el.disabled = on; });
    // controller hints in the panels use that controller's button names
    for (let i = 0; i < plN(); i++) {
      const st = document.querySelector('#slot' + (i + 1) + ' .st'), fam = plFam(i);
      if (st && fam && /stick|D-pad/.test(st.innerHTML)) relabel(st, fam);
    }
  };
}

// ----- nothing spills out of its box with 3 or more fighters -----
{
  const st = document.createElement('style');
  st.textContent = `
.slots.many .slot>div{min-width:0;max-width:100%}
.slots.many .slot .who{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.slots.many .nameRow{flex-wrap:wrap;min-width:0;max-width:100%;gap:3px 6px}
.slots.many .nameRow select,.slots.many .nameRow input{min-width:0;max-width:100%;width:auto;flex:1 1 70px}
.slots.many .nameRow .newName{display:flex;gap:4px;min-width:0;max-width:100%}
.slots.lots .nameRow .lbl{display:none}
.slots.lots .nameRow select,.slots.lots .nameRow input{font-size:11px;padding:1px 4px}
.slots.many .skins{flex-wrap:wrap;row-gap:3px}.slots.many .skins em{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.slots.many .slot .st{white-space:normal;overflow-wrap:anywhere;line-height:1.35}
.slots.many .sBar{min-width:0;max-width:100%}
/* Moves: every fighter gets a full card, and the list scrolls when it doesn't fit */
#pause #movesBox{max-height:calc(100vh - 24px);display:flex;flex-direction:column}
#movesCols{min-height:0;flex:1 1 auto;overflow-y:auto;overflow-x:hidden;align-content:start;padding:2px 10px 10px 2px}
#movesCols.many{grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr))}
#movesCols .stile p{display:block;-webkit-line-clamp:unset;overflow:visible}
#movesCols .mcol table{width:100%}
#attackCols{padding-right:6px}
#results .stats{max-width:100%}#results .stats>div{min-width:0;overflow-wrap:anywhere}`;
  document.head.appendChild(st);
}
{ // the cards on the fight screen: a long name plus a long fighter name is squeezed to fit instead of running off the card
  const base = drawHUDCard;
  drawHUDCard = function (c, f, i) {
    const ft = c.fillText;
    c.fillText = function (t, x, y, mw) {
      if (y === 22 && x === 104 && mw === undefined) mw = f.def.cardName ? 96 : 190;
      return mw === undefined ? ft.call(this, t, x, y) : ft.call(this, t, x, y, mw);
    };
    try { return base(c, f, i); } finally { try { delete c.fillText; } catch (e) { } }
  };
}
// the Moves list: every player gets their own card, in their own colour, with their controller's buttons
const plFighter = i => { if (!game) return null; for (const f of game.fighters) if (f.idx === i) return f; return null; };
{
  const base = movesHTML;
  const DIRS = ['D-pad ↑', 'D-pad →', 'D-pad ↓', 'D-pad ←'];
  movesHTML = function (f) {
    if (f.idx >= 2) plSetKeys(f.idx);
    let h = base(f);
    if (f.idx >= 2) {
      h = h.replace(/<span style="color:[^"]*">(Player \d|CPU)<\/span>/, (m, w) => `<span style="color:${plCol(f, f.idx)}">${w}</span>`);
      ['6', '7', '8', '9'].forEach((k, j) => { h = h.replace(`<kbd>${k}</kbd>`, `<kbd>${DIRS[j]}</kbd>`); });
    }
    return h;
  };
  const sm = showMoves;
  showMoves = function () {
    sm();
    const box = $('movesCols'), fs = game ? [...game.fighters] : [];
    box.classList.toggle('many', fs.length > 2); box.scrollTop = 0;
    box.querySelectorAll('.mcol').forEach((col, j) => { const cv2 = col.querySelector('canvas'), f = fs[j]; if (cv2 && f) drawPortrait(cv2, f.def, frame, false, f.skin); });
  };
  $('btnMoves').onclick = () => showMoves();
}
// the Attack screen: a column for every player, players 3 to 6 included, with the right button names
{
  const base = attackColHTML;
  function plAttackCol(i) {
    const f = plFighter(i); if (!f || !game) return '';
    const F = game.fighters, u0 = PAD.use[0], f0 = F[0];
    let h;
    PAD.use[0] = true; F[0] = f;
    try { h = base(0); } finally { PAD.use[0] = u0; F[0] = f0; }
    const g = plPadOf(i);
    h = h.replace('background:var(--p1)', 'background:' + plCol(f, i)).replace(/>(Player 1|CPU) · /, `>${f.brain ? 'CPU' : 'Player ' + (i + 1)} · `)
      .replace(/<small>[^<]*<\/small>/, `<small>${g ? padName(g) : 'Controller'} (arrows = left stick)</small>`);
    return padLabels(h, padFam(g) || plSharedFam());
  }
  attackColHTML = function (p) {
    if (p >= 2) return plAttackCol(p);
    const h = base(p);
    return PAD.use[p] ? padLabels(h, plFam(p) || plSharedFam()) : h;
  };
  const sa = showAttacks;
  showAttacks = function () {
    sa();
    if (!game) return;
    const extra = game.fighters.filter(f => f.idx >= 2 && !f.brain);
    if (extra.length) $('attackCols').insertAdjacentHTML('beforeend', extra.map(f => attackColHTML(f.idx)).join(''));
  };
  $('btnAttacks').onclick = showAttacks;
}

// ----- emotes: found by player number (not by place in the list), in a fight and on the victory screen -----
doEmote = function (i, k) {
  if (scr !== 'fight' || !game) return;
  const f = plFighter(i);
  if (!f || f.dead || f.brain || (f.emoteCool || 0) > 0) return;
  f.emote = { k, t: EMOTE_LIFE }; f.emoteCool = 40; f.squash = 1.18;
  const [, , snd] = emotesOf(f.def)[k];
  (EMOTE_SND[snd] || EMOTE_SND.wave)(emotePitch(f.def));
};
vicEmote = function (i, k) {
  const f = plFighter(i);
  if (!f || f.brain || (f.vEmo && f.vEmo.cool > 0)) return;
  f.vEmo = { k, t: EMOTE_LIFE, cool: 30 };
  const [, , snd] = emotesOf(f.def)[k];
  (EMOTE_SND[snd] || EMOTE_SND.wave)(emotePitch(f.def)); VIC.dirty = true;
};

// ----- controllers of players 3 to 6 on the pause screen and the results / victory screen -----
function plMenuPads() {
  for (let i = 2; i < MAXP; i++) {
    if (PL.pad[i] === null || i >= PL.n) continue;
    const c = PL.cur[i] || {}, p = PL.prev[i] || {}, e = k => !!c[k] && !p[k];
    if (scr === 'results') {
      if (VIC.on) EMOTE_PAD.forEach((b, k) => { if (e(b)) vicEmote(i, k); }); // D-pad: emotes while celebrating
      if (VIC.on && !VIC.shown) { if (['atk', 'spc', 'jump', 'plus'].some(e)) vicReveal(); }
      else if (e('jump') || e('plus')) onMenuKey('KeyR'); // rematch, like players 1 and 2
    } else if (scr === 'paused') {
      if (typeof pauseLock !== 'undefined' && pauseLock > 0) continue;
      if (e('plus')) return pauseResume();
      if (e('minus')) return onMenuKey('KeyM');
      const dir = [['l', 'dpL', -1, 0], ['r', 'dpR', 1, 0], ['u', 'dpU', 0, -1], ['d', 'dpD', 0, 1]].find(([a, b]) => e(a) || e(b));
      const L = allMovesOpen() ? null : navLayer();
      if (!L) { if (dir && dir[2]) stepAllMoves(dir[2]); if (e('atk') || e('spc') || e('jump')) togglePausePanel(false); continue; }
      const cands = navSync(L);
      if (dir) { const nx = pauseNav(L, cands, dir[2], dir[3]); if (nx) { navSet(nx); tone(880, 0.03, 'triangle', 0.025); } }
      if (e('atk')) return navPress(NAV.el);
      if (e('spc')) return navBack(L[0]);
      if (e('jump') && L[0].id === 'pauseMain') return onMenuKey('KeyN');
    }
  }
}
{
  const base = pollPad;
  pollPad = function () {
    base(); // (players 3 to 6 are read in there, also while paused)
    plMenuPads();
  };
}
// rumble on the controllers of players 3 to 6 too
{
  const base = rumble;
  rumble = function (f, strength, ms) {
    if (!f || f.brain || f.idx < 2) return base(f, strength, ms);
    try {
      const gp = plPadOf(f.idx), act = gp && gp.vibrationActuator;
      if (!act || !act.playEffect) return;
      const pr = act.playEffect('dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: Math.min(1, strength), weakMagnitude: Math.min(1, strength * 0.7) });
      if (pr && pr.catch) pr.catch(() => { });
    } catch (e) { }
  };
}
// a controller of player 3 to 6 dropping out mid-fight pauses the game, just like for players 1 and 2
addEventListener('gamepaddisconnected', e => {
  const i = PL.pad.indexOf(e.gamepad && e.gamepad.index);
  if (i < 2 || scr !== 'fight') return;
  autoPause(); toast(`Player ${i + 1}'s controller disconnected: the game is paused`);
});
// the shield bubble of players 3 to 6 in their own colour (it was always Player 2's blue)
{
  const base = drawFighter;
  drawFighter = function (f) {
    base(f);
    if (!f.shielding || f.dead || f.brain || f.idx < 2) return;
    const k = Math.max(0, f.shieldHp) / 100, r = f.h * 0.62 * (0.45 + 0.55 * k), sy = f.y - f.h / 2;
    cx.save(); cx.globalAlpha = 0.85; cx.beginPath(); cx.arc(f.x, sy, r, 0, Math.PI * 2); cx.strokeStyle = PCOL[f.idx]; cx.lineWidth = 3.5; cx.stroke();
    cx.globalAlpha = 0.18; cx.fillStyle = PCOL[f.idx]; cx.fill(); cx.restore();
  };
}
plNamesAll();

;// ==================== portraits always fit their box ====================
// Portraits were sized by a fighter's height only, so long flat fighters (Goose, Vogelbekdier, Bagheera...)
// stuck out of the player boxes and fighter cards. Each portrait is now drawn on a bigger hidden canvas first,
// its real edges are measured, and only a picture that would not fit is shrunk and centred. The rest look the same.
{
  const base = drawPortrait, off = document.createElement('canvas'), edges = {};
  drawPortrait = function (canvas, def, t, flip, skin) {
    const w = canvas.width, h = canvas.height;
    if (!def || !def.draw || !w || !h) return base(canvas, def, t, flip, skin);
    // 3 × as wide and 2 × as tall, at the same scale: the feet land w further right and 0.9 h further down
    off.width = w * 3; off.height = h * 2;
    const had = Object.prototype.hasOwnProperty.call(def, 'pscale'), ps = def.pscale, k0 = portraitScale(def);
    def.pscale = k0 / 2;
    try { base(off, def, t, flip, skin); } finally { if (had) def.pscale = ps; else delete def.pscale; }
    const key = def.id + '|' + w + '|' + h + '|' + (flip ? 1 : 0);
    let e = edges[key];
    if (!e) { // the drawn area, measured once per fighter and canvas size
      const d = off.getContext('2d').getImageData(0, 0, off.width, off.height).data, W3 = off.width;
      let x0 = W3, x1 = -1, y0 = off.height, y1 = -1;
      for (let y = 0; y < off.height; y += 2) for (let x = 0; x < W3; x += 2) if (d[(y * W3 + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) return base(canvas, def, t, flip, skin);
      e = edges[key] = { x0: x0 - 2, x1: x1 + 3, y0: y0 - 2, y1: y1 + 3 };
    }
    const c = canvas.getContext('2d'), m = Math.max(2, w * 0.03);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.filter = 'none';
    // where the picture's edges would be on the real canvas (the hidden one is shifted by w across and 0.9 h down)
    const oy = h * 0.9, L = e.x0 - w, R = e.x1 - w, T = e.y0 - oy, B = e.y1 - oy;
    if (L >= m && R <= w - m && T >= 0 && B <= h) c.drawImage(off, w, oy, w, h, 0, 0, w, h); // fits: unchanged
    else {
      const bw = e.x1 - e.x0, bh = e.y1 - e.y0, k = Math.min(1, (w - m * 2) / bw, (h - m) / bh);
      let dx = L, dw = bw * k, dh = bh * k;
      if (k < 1 || L < m || R > w - m) dx = (w - dw) / 2;
      const foot = h * 0.9; let dy = foot + (T - foot) * k;
      if (dy < m * 0.5) dy = m * 0.5;
      if (dy + dh > h) dy = h - dh;
      c.drawImage(off, e.x0, e.y0, bw, bh, dx, dy, dw, dh);
    }
    c.restore();
  };
}

;// ==================== every player needs a keyboard or a controller ====================
// A human player can only lock in, start a match or carry on after a pause when their keyboard or controller works.
// Players 1 and 2: keyboard (WASD / arrow keys) or their own controller. Players 3 to 6: their own controller.
// A controller that drops out pauses the game; press A on it (or on another free controller) to connect it again.
const plIsCpu = i => i === 1 ? cfg.mode === 'bot' : i > 1 && !!PL.cpu[i];
function plInputOK(i) {
  if (plIsCpu(i)) return true;
  if (i < 2) return !PAD.use[i] || !!padFor(i, padList());
  return !!plPadOf(i);
}
const plMissing = () => { const out = []; for (let i = 0; i < plN(); i++) if (!plInputOK(i)) out.push(i); return out; };
const plMissingInGame = () => game ? game.fighters.filter(f => !f.brain && !plInputOK(f.idx)).map(f => f.idx) : [];
const plLblA = () => (PAD_LBL[plSharedFam()] || PAD_LBL.nin).A;
let plWarnT = 0;
function plWarn(list, what) {
  tone(110, 0.2, 'square', 0.05);
  if (performance.now() - plWarnT < 900) return; plWarnT = performance.now();
  const who = list.map(i => 'Player ' + (i + 1)).join(', ');
  toast(`${who}: ${list.some(i => i >= 2 || PAD.use[i]) ? 'connect a controller and press ' + plLblA() : 'pick a keyboard or a controller'} ${what}`);
}
// what each panel says about its controls
plCtlText = function (i) {
  if (plIsCpu(i)) return ['🤖 Computer', false];
  if (i < 2 && !PAD.use[i]) return ['⌨️ Keyboard · ' + (i ? 'arrow keys' : 'WASD'), false];
  const g = i < 2 ? padFor(i, padList()) : plPadOf(i);
  return g ? ['🎮 ' + padName(g), false] : [i < 2 ? '🎮 Press a button on your controller' : '🎮 No controller: connect one and press ' + plLblA(), true];
};
{ // no locking in without working controls
  const base = lock;
  lock = function (s) { if (!plInputOK(s)) return plWarn([s], 'to pick a fighter'); return base(s); };
}
{ // no match without everyone's controls (also for a rematch after a controller dropped out)
  const base = startMatch;
  startMatch = function () {
    const miss = scr === 'paused' ? plMissingInGame() : plMissing();
    if (miss.length) return plWarn(miss, 'to start the match');
    return base.apply(this, arguments);
  };
}
{ // no carrying on after a pause while someone's controller is missing (Quit still works)
  const base = resumeFight;
  resumeFight = function () {
    const miss = game && !game.over ? plMissingInGame() : [];
    if (miss.length) return plWarn(miss, 'to carry on');
    return base.apply(this, arguments);
  };
}
// the hint in each player's panel on fighter select
{
  const base = refreshSelect;
  refreshSelect = function () {
    base();
    if (scr !== 'select') return;
    for (let i = 0; i < plN(); i++) {
      if (plInputOK(i) || sel.ready[i]) continue;
      const st = document.querySelector('#slot' + (i + 1) + ' .st'); if (!st) continue;
      const h = i < 2 ? 'Press a button on your controller' + (plKbShown(i) ? ', or switch to ⌨️ Keyboard' : '') : `Connect a controller and press <kbd>${plLblA()}</kbd> to join`;
      if (st.innerHTML !== h) st.innerHTML = h;
    }
  };
}
// a dropped controller of player 3 to 6 connects again with A (or +) while paused, in a fight or on the results screen
{
  const raw = {};
  const base = pollPad;
  pollPad = function () {
    base();
    if (!game || !['paused', 'fight', 'results'].includes(scr)) return;
    const need = game.fighters.filter(f => !f.brain && f.idx >= 2 && PL.pad[f.idx] === null).map(f => f.idx);
    let C = null;
    padList().forEach(g => {
      const a = !!(g.buttons[1] && g.buttons[1].pressed) || !!(g.buttons[9] && g.buttons[9].pressed), was = raw[g.index];
      raw[g.index] = a;
      if (!need.length || !a || was) return;
      C = C || plClaimed();
      if (C.idx.includes(g.index) || C.sigs.includes(padSig(g))) return;
      const i = need.shift(); PL.pad[i] = g.index; PL.cur[i] = PL.prev[i] = readOne(g); C.idx.push(g.index);
      tone(880, 0.08, 'triangle', 0.05); toast(`Player ${i + 1} is connected again (${padName(g)})`);
    });
  };
}
// the pause screen says who still has to connect
{
  const st = document.createElement('style');
  st.textContent = '#pauseWarn{font-weight:700;font-size:14px;color:var(--red);max-width:560px}#pauseWarn:empty{display:none}';
  document.head.appendChild(st);
  const w = document.createElement('div'); w.id = 'pauseWarn';
  const info = $('pauseInfo'); (info || $('pauseMain').querySelector('h2')).after(w);
  setInterval(() => {
    const miss = scr === 'paused' ? plMissingInGame() : [];
    const t = miss.length ? miss.map(i => `Player ${i + 1}: ${i >= 2 || PAD.use[i] ? 'controller not connected, press ' + plLblA() + ' on it to connect again' : 'no controls'}`).join(' · ') : '';
    if (w.textContent !== t) w.textContent = t;
  }, 300);
}

;// ==================== emotes for the newest fighters ====================
// Pierre, Stitch, Pitaya, Vogelbekdier, Pinkwin, Roy and Goose had only the classic four; now each has their own.
Object.assign(EMOTE_SND, {
  shutter: p => { noise(0.04, 0.12, 6000); later(70, () => tone(1900 * p, 0.05, 'square', 0.03)); later(160, () => tone(700 * p, 0.12, 'sine', 0.03, -300)); },
  squawk: p => [0, 1].forEach(k => later(k * 130, () => tone((1100 - k * 200) * p, 0.1, 'sawtooth', 0.04, 400))),
  zap: p => { tone(1500 * p, 0.12, 'sawtooth', 0.03, -1100); later(90, () => noise(0.08, 0.06, 5000)); },
  haha: p => [0, 1, 2, 3, 4].forEach(k => later(k * 85, () => tone((1000 - k * 50 + (k % 2) * 160) * p, 0.06, 'triangle', 0.045))),
  ice: p => [0, 1, 2].forEach(k => later(k * 60, () => tone((2400 + k * 300) * p, 0.07, 'sine', 0.035, -400))),
  bighonk: p => { tone(200 * p, 0.3, 'sawtooth', 0.06, -40); tone(260 * p, 0.25, 'square', 0.025, -50); },
  crunch: p => [0, 1, 2].forEach(k => later(k * 70, () => noise(0.05, 0.13, 2500 - k * 400)))
});
{
  const NEW_EMOTES = {
    pierre: [['📸', 'Say cheese!', 'shutter'], ['🌍', 'Been there!', 'cool'], ['😤', 'Lost my luggage!', 'angry'], ['✈️', 'Bon voyage!', 'whistle']],
    stitch: [['🧶', 'All stitched up!', 'giggle'], ['🪡', 'Hooked on you', 'sparkle'], ['😠', 'You pulled a thread!', 'angry'], ['❤️', 'Knit to meet you!', 'wave']],
    pitaya: [['🦜', 'SQUAWK!', 'squawk'], ['🍉', 'Pitaya party!', 'chomp'], ['😡', 'Pretty bird? ANGRY bird!', 'squawk'], ['👋', 'Hello! Hello!', 'squawk']],
    vogelbekdier: [['⚡', 'Bzzt! Got you', 'zap'], ['🦆', 'Duck? Beaver? Both!', 'cool'], ['😤', 'Flat out mad!', 'angry'], ['💧', 'Splish splash!', 'splash']],
    pinkwin: [['😂', 'HAHAHA!', 'haha'], ['💖', 'Smile, everyone!', 'sparkle'], ['🥺', 'Aww, no fighting!', 'giggle'], ['🤗', 'Hugs for all!', 'haha']],
    roy: [['💨', 'Too slow!', 'whistle'], ['🧊', 'Ice cold', 'ice'], ['😠', 'Who melted my ice?!', 'angry'], ['⚡', 'Zoom zoom!', 'whistle']],
    goose: [['🪿', 'HONK!', 'bighonk'], ['🥔', 'Extra crunchy', 'crunch'], ['😤', 'HONK HONK!!', 'bighonk'], ['🥕', 'Nice beak, huh?', 'honk']]
  };
  for (const id in NEW_EMOTES) if (!FIGHTER_EMOTES[id]) FIGHTER_EMOTES[id] = NEW_EMOTES[id];
}

;// ==================== the Players box on the start screen ====================
// Eight rows, one per player: ⌨️ Keyboard (players 1 and 2 only: WASD and the arrow keys, so at most 2),
// 🎮 Controller (any player) or 🤖 None (a CPU plays that slot). Plus how many fighters are in the match.
// The choices are remembered and fighter select starts with them (its + / − and Player / CPU buttons still work).
{
  const st = document.createElement('style');
  st.textContent = `
#title{overflow-y:auto}
#title .tRight{justify-self:center;align-self:center;width:min(560px,100%)}
#tPlayers{margin:0;padding:12px 16px;width:100%;display:flex;flex-direction:column;gap:6px;text-align:left;transform:rotate(-.6deg)}
#tPlayers h3{margin:0 0 2px;font-family:var(--display);font-weight:normal;font-size:22px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
#tPlayers h3 .cnt{display:flex;gap:4px;font-family:var(--body);font-size:12px;font-weight:700;align-items:center}
.tpRow{display:grid;grid-template-columns:34px auto minmax(0,1fr);align-items:center;gap:8px;font-size:12px;font-weight:700}
.tpRow.off{opacity:.38}
.tpRow .p{font-family:var(--display);font-size:17px;text-align:center;border-radius:8px;color:#fff;padding:0 2px}
.tpRow .opts{display:flex;gap:4px}
#tPlayers .chip{padding:2px 8px;font-size:12px}
#tPlayers .chip.sel{background:var(--ink);color:var(--cream)}
#tPlayers .chip:disabled{opacity:.3;cursor:not-allowed}
.tpRow .stt{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.8}
.tpRow .stt.bad{color:var(--red);opacity:1}`;
  document.head.appendChild(st);
  const box = document.createElement('div'); box.id = 'tPlayers'; box.className = 'sticker';
  box.innerHTML = `<h3>Players <span class="cnt">Fighters in the match: ${[...Array(MAXP - 1).keys()].map(k => k + 2).map(n => `<button class="chip" type="button" data-n="${n}">${n}</button>`).join('')}</span></h3>` +
    [...Array(MAXP).keys()].map(i => `<div class="tpRow" data-i="${i}"><span class="p" style="background:${PCOL[i]}">P${i + 1}</span><span class="opts">` +
      `<button class="chip" type="button" data-t="kb"${i >= 2 ? ' disabled title="The keyboard has room for 2 players: player 1 (WASD) and player 2 (arrow keys)"' : ''}>⌨️ Keyboard</button>` +
      `<button class="chip" type="button" data-t="pad">🎮 Controller</button>` +
      `<button class="chip" type="button" data-t="none"${i === 0 ? ' disabled title="Player 1 is always a player"' : ''}>🤖 None</button></span><span class="stt"></span></div>`).join('');
  const right = document.querySelector('#title .tRight'), modes = document.querySelector('#title .modes');
  if (right) right.appendChild(box); else if (modes) modes.after(box); else document.querySelector('#title').appendChild(box);
}
function tpType(i) {
  if (i === 0) return plUsesKb(0) ? 'kb' : 'pad';
  if (PL.cpu[i]) return 'none';
  return i === 1 && plUsesKb(1) ? 'kb' : 'pad';
}
function tpCount(n) { // how many fighters: new slots start on Random, removed ones go back to a CPU
  n = Math.max(2, Math.min(MAXP, n));
  while (PL.n < n) { const i = PL.n++; PL.pad[i] = null; sel.cur[i] = rndIdx(); sel.skin[i] = 0; sel.ready[i] = sel.hidden[i] = sel.rndCard[i] = false; }
  while (PL.n > n) { const k = --PL.n; PL.pad[k] = null; sel.cur[k] = rndIdx(); sel.ready[k] = sel.hidden[k] = sel.rndCard[k] = false; }
}
function tpSet(i, t) {
  if (i >= PL.n) tpCount(i + 1); // picking something for a slot that isn't playing adds it
  if (i < 2 && t !== 'none') {
    if (i === 1) { PL.cpu[1] = false; cfg.mode = '2p'; }
    const r = plCtlRow(i), b = r && r.querySelector(`.chip[data-c="${t}"]`);
    if (b && !b.classList.contains('sel')) b.click();
  } else if (i === 1) { PL.cpu[1] = true; cfg.mode = 'bot'; }
  else if (i >= 2) { PL.cpu[i] = t === 'none'; if (PL.cpu[i]) PL.pad[i] = null; }
  plSave(); tone(620, 0.06, 'triangle', 0.04); tpRender();
}
function tpStatus(i) {
  if (i >= PL.n) return ['Not playing', false];
  const t = tpType(i);
  if (t === 'none') return ['🤖 A CPU plays here', false];
  if (t === 'kb') return [i ? 'Arrow keys' : 'WASD', false];
  const g = i < 2 ? padFor(i, padList()) : plPadOf(i);
  if (g) return ['🎮 ' + padName(g), false];
  return [i < 2 ? 'Press a button on a controller' : `Press ${plLblA()} on a controller on fighter select`, true];
}
function tpRender() {
  const box = $('tPlayers'); if (!box) return;
  box.querySelectorAll('.cnt .chip').forEach(b => b.classList.toggle('sel', +b.dataset.n === PL.n));
  box.querySelectorAll('.tpRow').forEach(r => {
    const i = +r.dataset.i, t = tpType(i);
    r.classList.toggle('off', i >= PL.n);
    r.querySelectorAll('.chip').forEach(b => b.classList.toggle('sel', i < PL.n && b.dataset.t === t));
    const [txt, bad] = tpStatus(i), s = r.querySelector('.stt');
    if (s.textContent !== txt) s.textContent = txt; s.classList.toggle('bad', bad);
  });
}
$('tPlayers').addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b || b.disabled) return;
  e.stopPropagation(); ac();
  if (b.dataset.n) { tpCount(+b.dataset.n); plSave(); tone(660, 0.06, 'triangle', 0.04); tpRender(); return; }
  tpSet(+b.closest('.tpRow').dataset.i, b.dataset.t);
});
{
  const base = show;
  show = function (id) { const r = base(id); if (id === 'title') tpRender(); return r; };
}
setInterval(() => { if (scr === 'title') tpRender(); }, 400); // controllers plugging in or out
cfg.mode = PL.cpu[1] ? 'bot' : '2p';
tpRender();

;// ==================== controller fixes ====================
// Picking "Controller" could leave a player with a controller that did nothing:
// - a controller that had joined as player 3 to 6 stayed theirs forever, so player 1 or 2 could never get it back
// - with player 2 on None (a CPU), player 2 still took the second controller, so it couldn't join as player 3
// - a controller pressed while player 1 or 2 was still waiting for theirs could join as a new player instead
// - the start screen didn't say when there are fewer controllers than players set to Controller
const plRelease = () => { for (let i = 2; i < MAXP; i++) PL.pad[i] = null; };
{ // back on the start screen every controller is free again; players 3 to 6 join again with A on fighter select
  const base = show;
  show = function (id) { if (id === 'title') plRelease(); return base(id); };
  const ts = tpSet;
  tpSet = function (i, t) { plRelease(); return ts(i, t); };
  const tc = tpCount;
  tpCount = function (n) { plRelease(); return tc(n); };
}
{ // a CPU player 2 never takes a controller
  const base = padClaim;
  padClaim = function (list) {
    const u1 = PAD.use[1];
    if (cfg.mode === 'bot') PAD.use[1] = false;
    try { return base(list); } finally { PAD.use[1] = u1; }
  };
}
// player 1 or 2 is set to Controller but doesn't have one yet: they go first
const plWaits = () => [0, 1].some(p => PAD.use[p] && PAD.slot[p] === null && !(p === 1 && cfg.mode === 'bot'));
plPoll = function () {
  const list = padList();
  PL.prev = PL.cur; PL.cur = PL.pad.map(() => ({}));
  for (let i = 2; i < MAXP; i++) { const g = PL.pad[i] !== null && list.find(g => g.index === PL.pad[i]); if (g) PL.cur[i] = readOne(g); else if (PL.pad[i] !== null && !g) PL.pad[i] = null; }
  const C = plClaimed(), wait = plWaits();
  list.forEach(g => {
    const a = !!(g.buttons[1] && g.buttons[1].pressed), pl = !!(g.buttons[9] && g.buttons[9].pressed), was = PL.raw[g.index] || {};
    PL.raw[g.index] = { a, pl };
    if (scr !== 'select' || plArc() || !(a && !was.a || pl && !was.pl)) return;
    if (C.idx.includes(g.index) || C.sigs.includes(padSig(g))) return;
    if (wait) return; // this controller is about to become player 1's or 2's
    let i = -1;
    for (let k = 2; k < PL.n; k++) if (!PL.cpu[k] && PL.pad[k] === null) { i = k; break; }
    if (i >= 0) { PL.pad[i] = g.index; tone(880, 0.08, 'triangle', 0.05); }
    else i = plAdd(true, g.index);
    if (i >= 0) { PL.cur[i] = PL.prev[i] = readOne(g); C.idx.push(g.index); refreshSelect(); toast(`Player ${i + 1} joined with a ${padName(g)}`); }
  });
};
{ // the Players box says when controllers are missing
  const base = tpStatus;
  tpStatus = function (i) {
    if (i >= PL.n || tpType(i) !== 'pad') return base(i);
    const g = i < 2 ? padFor(i, padList()) : plPadOf(i);
    if (g) return ['🎮 ' + padName(g), false];
    const want = [...Array(PL.n).keys()].filter(k => tpType(k) === 'pad').length, have = padList().length;
    if (!have) return ['No controller connected: plug one in', true];
    if (have < want) return [`Only ${have} controller${have === 1 ? '' : 's'} for ${want} players on Controller`, true];
    if (i === 1 && PAD.use[0] && PAD.slot[0] === null) return ['Player 1 first: press a button on theirs', true];
    return base(i);
  };
}
tpRender();

;// ==================== Ground Pound on / off, and the Ground Pound counter ====================
// Stage select: "Ground Pound: On / Off" (key 5). With it on, "Counter: On / Off" (key 6).
// Counter on: Y (Nintendo) / □ (PlayStation) / X (Xbox) puts up a quick counter, on the ground or in the air.
// A Ground Pound that lands on you while it is up does nothing to you, and the pounder is launched straight up.
// That button then no longer jumps in a fight (the top button, X / △ / Y, still does). Keyboard: V for Player 1, / for Player 2.
cfg.groundPound = localStorage.getItem('mpc_gp') !== '0';
cfg.gpCounter = localStorage.getItem('mpc_gpctr') !== '0';
const gpCtrOn = () => cfg.groundPound && cfg.gpCounter;
MAPS[0].ctr = ['KeyV']; MAPS[1].ctr = ['Slash']; GAMEKEYS.add('KeyV'); GAMEKEYS.add('Slash');
KEYS[0].ctr = 'V'; KEYS[1].ctr = '/';
{ // the controllers: the left face button is read on its own as "y"
  const base = readOne;
  readOne = function (gp) {
    const r = base(gp); if (!gp) return r;
    const b = i => !!(gp.buttons[i] && gp.buttons[i].pressed);
    r.y = b(2);
    if (scr === 'fight' && gpCtrOn()) r.jump = b(3); // Y / □ is the counter now, not a jump
    return r;
  };
}
{
  const base = readHuman;
  readHuman = function (i) {
    const r = base(i);
    if (!cfg.groundPound) { r.gpP = false; return r; }
    if (!cfg.gpCounter) return r;
    let c = i < 2 && MAPS[i].ctr ? any(MAPS[i].ctr, pressed) : false;
    if (i < 2 && PAD.use[i]) c = c || padEdge('y', i);
    if (i >= 2) { const q = PL.cur[i] || {}, p = PL.prev[i] || {}; c = c || (!!q.y && !p.y); }
    r.ctrP = !!c;
    return r;
  };
}
const GPC_WIN = 18; // frames the counter is up
function makeGpCounter(f) {
  return { kind: 'spc', gpCounter: true, t: 0, dur: 32, hit: new Set(), ctrl: false,
    update(f, t) {
      f.vx *= 0.7; if (!f.ground) f.vy = Math.min(f.vy, 1.5);
      if (t === 1) tone(1250, 0.05, 'triangle', 0.035, 300);
    }, box: () => null };
}
{
  const base = Fighter.prototype.update;
  Fighter.prototype.update = function (inp) {
    if (inp && !cfg.groundPound && inp.gpP) inp = Object.assign({}, inp, { gpP: false });
    if (inp && inp.ctrP && gpCtrOn() && !this.dead && !this.act && !this.hold && !this.lag && !(this.hitstun > 0) && !(this.stun > 0) &&
      !this.grabbing && !this.grabbedBy && !this.ledge && !this.helpless && scr === 'fight') {
      this.shielding = false; this.act = makeGpCounter(this);
      inp = Object.assign({}, inp, { ctrP: false, jumpP: false, atkP: false, spcP: false });
    }
    return base.call(this, inp);
  };
}
{ // a Ground Pound (the slam or its shockwave) hitting a raised counter
  const base = applyHit;
  applyHit = function (t, h, atk, dirX) {
    const a = t && t.act;
    if (gpCtrOn() && a && a.gpCounter && !a.done && a.t <= GPC_WIN && atk && atk !== t && atk.act && atk.act.gp) {
      a.done = true; a.dur = a.t + 10; t.inv = Math.max(t.inv || 0, 24);
      atk.act = null; atk.vy = 0;
      sfx.boom(); shake = Math.max(shake, 10);
      ring(t.x, t.y - t.h - 6, '#ffd23f', 80); burst(atk.x, atk.y - atk.h / 2, '#ffd23f', 16, 5, 4);
      parts.push({ life: 6, max: 6, col: '#ffffff', type: 'flash' }); rumble(t, 0.5, 160);
      applyHit(atk, { dmg: 12, kb: 9, growth: 0.14, ang: 88 }, t, Math.sign(atk.x - t.x) || t.facing);
      return;
    }
    return base(t, h, atk, dirX);
  };
}
{ // the counter: a golden half ring over the head while it is up
  const base = drawFighter;
  drawFighter = function (f) {
    base(f);
    const a = f.act; if (!a || !a.gpCounter || f.dead) return;
    const on = a.t <= GPC_WIN && !a.done, r = Math.max(26, f.w * 0.75) * (on ? 1 + Math.sin(a.t * 0.6) * 0.05 : 0.9);
    cx.save(); cx.globalAlpha = on ? 0.9 : 0.3; cx.strokeStyle = '#ffd23f'; cx.lineWidth = 5; cx.lineCap = 'round';
    cx.beginPath(); cx.arc(f.x, f.y - f.h * 0.55, r, Math.PI * 1.1, Math.PI * 1.9); cx.stroke();
    cx.globalAlpha *= 0.35; cx.fillStyle = '#fff3b0'; cx.beginPath(); cx.arc(f.x, f.y - f.h * 0.55, r, Math.PI * 1.1, Math.PI * 1.9); cx.closePath(); cx.fill();
    cx.restore();
  };
}
{ // the CPU counters a Ground Pound coming down on it (and never pounds with it off)
  const base = Bot.prototype.think;
  Bot.prototype.think = function (o) {
    const inp = base.call(this, o), f = this.f;
    if (!cfg.groundPound) inp.gpP = 0;
    const foes = game ? game.fighters.filter(x => x !== f && !x.dead) : [];
    const pounder = foes.find(x => x.act && x.act.gp && x.act.fall && Math.abs(x.x - f.x) < 70 && x.y < f.y - 10 && f.y - x.y < 260);
    if (gpCtrOn() && pounder && !f.act && Math.random() < [0.06, 0.16, 0.32][this.lv || 0]) inp.ctrP = 1;
    return inp;
  };
}
// ----- stage select: the two options -----
function renderGpChips() {
  const box = $('gpChips'); box.innerHTML = '';
  [['On', true], ['Off', false]].forEach(([l, v]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (cfg.groundPound === v ? ' sel' : ''); b.textContent = l;
    b.title = v ? 'ZL + ZR in the air: a fast slam straight down that spikes' : 'No Ground Pound';
    b.onclick = () => setGp(v); box.appendChild(b);
  });
  const cb = $('gpcChips'); cb.innerHTML = '';
  [['On', true], ['Off', false]].forEach(([l, v]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (cfg.gpCounter === v ? ' sel' : ''); b.textContent = l;
    b.title = v ? 'Y / □ (keyboard V or /) counters a Ground Pound and launches the pounder. That button no longer jumps' : 'No counter button: Y / □ jumps as before';
    b.onclick = () => setGpCtr(v); cb.appendChild(b);
  });
  cb.closest('.musicBar').style.display = cfg.groundPound ? '' : 'none'; // only with Ground Pound on
}
function setGp(v) { cfg.groundPound = v; try { localStorage.setItem('mpc_gp', v ? '1' : '0'); } catch (e) { } renderGpChips(); tone(v ? 880 : 440, 0.08, 'triangle', 0.04); }
function setGpCtr(v) { cfg.gpCounter = v; try { localStorage.setItem('mpc_gpctr', v ? '1' : '0'); } catch (e) { } renderGpChips(); tone(v ? 990 : 440, 0.08, 'triangle', 0.04); }
{
  const after = ($('ballChips') || $('fsChips')).closest('.musicBar');
  const b1 = document.createElement('div'); b1.className = 'musicBar sticker';
  b1.innerHTML = '<span>Ground Pound:</span> <span id="gpChips" style="display:flex;gap:6px"></span> <kbd>5</kbd>';
  const b2 = document.createElement('div'); b2.className = 'musicBar sticker';
  b2.innerHTML = '<span>Counter (Y / □):</span> <span id="gpcChips" style="display:flex;gap:6px"></span> <kbd>6</kbd>';
  after.after(b1); b1.after(b2); renderGpChips();
  const tip = document.querySelector('#stages .stBottom .tip'); if (tip) tip.innerHTML += ' · <kbd>5</kbd> Ground Pound · <kbd>6</kbd> counter';
  const how = document.querySelector('#howTo .tip');
  if (how) how.innerHTML += ' With the Ground Pound <b>counter</b> on (stage select), press <kbd>Y</kbd> / <kbd>□</kbd> (keyboard <kbd>V</kbd> or <kbd>/</kbd>) just before a Ground Pound hits you: it does nothing and the pounder flies straight up.';
  const base = onMenuKey;
  onMenuKey = function (code) {
    if (scr === 'stages' && !musicOpen && !settingsOpen()) {
      if (code === 'Digit5') return setGp(!cfg.groundPound);
      if (code === 'Digit6' && cfg.groundPound) return setGpCtr(!cfg.gpCounter);
    }
    base(code);
  };
}
// ----- the Attack screen: the counter row, and no Ground Pound rows when it is off -----
{
  const base = attackColHTML;
  attackColHTML = function (p) {
    let h = base(p);
    if (!h) return h;
    const grp = '<tr class="grp"><td colspan="2">Ground Pound</td></tr>';
    if (!cfg.groundPound) return h.replace(new RegExp(grp.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '<tr>.*?</tr>'), '');
    const pad = p >= 2 || PAD.use[p];
    let key = pad ? '<kbd>Y</kbd>' : `<kbd>${KEYS[p].ctr}</kbd>`;
    if (pad) key = padLabels(key, plFam(p) || plSharedFam());
    const row = '<tr class="grp"><td colspan="2">Ground Pound counter</td></tr>' + (cfg.gpCounter
      ? `<tr><td>${key}</td><td>Press just before a Ground Pound hits you: it does nothing to you and the pounder flies straight up</td></tr>`
      : `<tr><td>${key}</td><td><i>Off · turn it on at stage select (key 6)</i></td></tr>`);
    const i = h.indexOf(grp); if (i < 0) return h;
    const end = h.indexOf('</tr>', i + grp.length) + 5; // after the Ground Pound row
    return h.slice(0, end) + row + h.slice(end);
  };
}

;// ==================== a controller always does something on the start screen ====================
// With every player on Keyboard (the default) the game never read the controllers in menus, so a controller
// seemed dead. Now, when nobody is on Controller, pressing any button on a controller on the start screen
// switches Player 1 to that controller (switch back in the Players box).
{
  const raw = {};
  const base = pollPad;
  pollPad = function () {
    base();
    const list = padList();
    const nobody = !PAD.use[0] && !PAD.use[1] && ![2, 3, 4, 5].some(i => i < PL.n && !PL.cpu[i]);
    list.forEach(g => {
      const now = !!(g.buttons[1] && g.buttons[1].pressed), was = raw[g.index]; raw[g.index] = now;
      if (!now || was || scr !== 'title' || !nobody) return;
      if (typeof settingsOpen === 'function' && settingsOpen()) return;
      tpSet(0, 'pad');
      toast(`Player 1 now plays with the ${padName(g)} · switch back to ⌨️ Keyboard in the Players box`);
    });
  };
}

;// ==================== players 1 and 2 connect with A too ====================
// Like players 3 to 6, players 1 and 2 only get a controller by pressing A on it
// (A on Switch, B on Xbox, ○ on PlayStation: the right-hand button). No other button, and no controller is
// handed out by itself any more. Player 1 still connects first when both use a controller.
const PL_A_TXT = 'A (Switch) / B (Xbox) / ○ (PS)';
{ // controller names say "PS" instead of "PlayStation"
  const base = padName;
  padName = function (g) { const n = base(g); return typeof n === 'string' ? n.replace(/PlayStation/gi, 'PS') : n; };
}
{ // and every other text on screen too (menus, hints, messages)
  const fix = root => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) if (/PlayStation/i.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/PlayStation/gi, 'PS');
    root.querySelectorAll && root.querySelectorAll('[title*="layStation"]').forEach(el => { el.title = el.title.replace(/PlayStation/gi, 'PS'); });
  };
  fix(document.body);
  new MutationObserver(ms => ms.forEach(m => {
    if (m.type === 'characterData') { if (/PlayStation/i.test(m.target.nodeValue)) m.target.nodeValue = m.target.nodeValue.replace(/PlayStation/gi, 'PS'); }
    else m.addedNodes.forEach(n => n.nodeType === 3 ? (/PlayStation/i.test(n.nodeValue) && (n.nodeValue = n.nodeValue.replace(/PlayStation/gi, 'PS'))) : n.nodeType === 1 && fix(n));
  })).observe(document.body, { childList: true, subtree: true, characterData: true });
}
const padA = g => !!(g && g.buttons[1] && g.buttons[1].pressed);
padClaim = function (list) {
  list = list.filter(g => !PL.pad.includes(g.index)); // never a controller of player 3 to 6
  const use = [PAD.use[0], PAD.use[1] && cfg.mode !== 'bot']; // a CPU player 2 takes no controller
  [0, 1].forEach(p => { // let go of a controller that is unplugged, or when the player switches away from Controller
    if (PAD.slot[p] !== null && (!use[p] || !list.some(g => g.index === PAD.slot[p]))) { PAD.slot[p] = null; PAD.twin[p] = []; PAD.mute[p] = false; }
  });
  [0, 1].forEach(p => {
    if (!use[p] || PAD.slot[p] !== null) return;
    const o = 1 - p;
    if (p === 1 && use[0] && PAD.slot[0] === null) return; // Player 1 connects first
    const mine = PAD.slot[o] !== null ? list.find(g => g.index === PAD.slot[o]) : null;
    const taken = PAD.slot[o] !== null ? [PAD.slot[o], ...PAD.twin[o]] : [];
    const free = list.filter(g => !taken.includes(g.index) && !(mine && padPressed(g) && padSig(g) === padSig(mine)));
    const gp = free.find(padA);
    if (!gp) return;
    PAD.slot[p] = gp.index; PAD.mute[p] = true; // the A used to connect doesn't also press something
    PAD.twin[p] = list.filter(g => g !== gp && padPressed(g) && padSig(g) === padSig(gp)).map(g => g.index); // the same controller listed twice
    tone(p ? 660 : 880, 0.08, 'triangle', 0.05);
    toast(`Player ${p + 1} connected: ${padName(gp)}`);
  });
};
// the hints say which button to press
{
  const fix = s => typeof s === 'string' ? s.replace(/Press a button on (your|a) controller/g, `Press ${PL_A_TXT} on your controller`)
    .replace('Player 1 first: press a button on theirs', 'Player 1 first: press A / B / ○ on theirs')
    .replace(/press a button on your controller/g, `press ${PL_A_TXT} on your controller`) : s;
  const ct = plCtlText;
  plCtlText = function (i) { const r = ct(i); return [fix(r[0]), r[1]]; };
  const ts = tpStatus;
  tpStatus = function (i) { const r = ts(i); return [fix(r[0]), r[1]]; };
  const rs = refreshSelect;
  refreshSelect = function () {
    rs();
    for (let i = 0; i < 2; i++) { const st = document.querySelector('#slot' + (i + 1) + ' .st'); if (st && /Press a button/.test(st.innerHTML)) st.innerHTML = fix(st.innerHTML); }
  };
  const rc = renderCtrlPick;
  renderCtrlPick = function () {
    rc();
    ['padStatus', 'padStatus2'].forEach(id => { const el = $(id); if (el && /press a button|press any button/i.test(el.textContent)) el.textContent = `Press ${PL_A_TXT} on your controller`; });
  };
}

;// ==================== Sprinkle, Fiesta and SundaePen ====================
// Three pink penguins with joyful eyes, yellow penguin feet and a flat oval beak of the same yellow, a white face
// with a pink stripe down it shaped like Nono's. Between her flippers each holds her favourite treat:
// Sprinkle a pink-iced donut with sprinkles, Fiesta (with a party hat) a pizza slice, SundaePen a soft serve.
const SP_PINK = '#ff8cc6', SP_PINK_D = '#e0609f', SP_YEL = '#ffd23f', SP_YEL_D = '#e0a910';
const SP_SPRINK = ['#ff4d4d', '#4fc3f7', '#7ed957', '#ffffff', '#ffd23f', '#b57bff'];
function spDonut(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s || 1, s || 1);
  c.beginPath(); c.arc(0, 0, 8, 0, Math.PI * 2); c.arc(0, 0, 2.8, 0, Math.PI * 2, true); c.fillStyle = '#d99a52'; c.fill('evenodd');
  c.beginPath(); c.arc(0, -0.6, 7, 0, Math.PI * 2); c.arc(0, -0.6, 3.4, 0, Math.PI * 2, true); c.fillStyle = '#ff6fb5'; c.fill('evenodd');
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3, r = i % 2 ? 4.6 : 5.8; c.save(); c.translate(Math.cos(a) * r, Math.sin(a) * r - 0.6); c.rotate(a * 2); line(c, -1, 0, 1, 0, SP_SPRINK[i % SP_SPRINK.length], 1.1); c.restore(); }
  c.restore();
}
function spPizza(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s || 1, s || 1);
  poly(c, [[-8, -7], [8, -7], [1, 11]], '#ffcf4a');
  ell(c, -1, 6, 1.4, 2.4, '#ffcf4a'); // a drip of cheese
  line(c, -8.5, -7.5, 8.5, -7.5, '#c9853a', 4);
  [[-3, -3], [3, -2], [0, 3]].forEach(([a, b]) => ell(c, a, b, 2, 2, '#d9412b'));
  c.restore();
}
function spSoftServe(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s || 1, s || 1);
  poly(c, [[-6, -1], [6, -1], [0, 13]], '#e0a95a');
  c.strokeStyle = 'rgba(140,80,20,.5)'; c.lineWidth = 0.7;
  [[-4, 2, 2, 8], [0, -1, 4, 5], [4, 2, -2, 8], [0, -1, -4, 5]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); });
  const n = arguments.length > 4 ? arguments[4] : 3; // how many swirls are left on the cone
  if (n > 0) ell(c, 0, -3, 7.5, 3.6, '#fffaf0');
  if (n > 1) ell(c, 0.5, -7, 6, 3.2, '#fffdf7');
  if (n > 2) {
    ell(c, 1, -10.5, 4.2, 2.8, '#ffffff');
    c.beginPath(); c.moveTo(1, -12.5); c.quadraticCurveTo(2, -16, 4.5, -16.5); c.strokeStyle = '#ffffff'; c.lineWidth = 2.2; c.lineCap = 'round'; c.stroke();
  }
  c.strokeStyle = 'rgba(180,170,150,.5)'; c.lineWidth = 0.7; [[-3, -6.5, 3.5, -5.5], [-2, -10, 3.5, -9]].slice(0, Math.max(0, n - 1)).forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(0, b + 1.5, d, e); c.stroke(); });
  c.restore();
}
function spHat(c) { // a striped party hat with a pompom, a little tilted
  c.save(); c.translate(1, -58); c.rotate(-0.3);
  c.beginPath(); c.moveTo(-7.5, 0); c.lineTo(7.5, 0); c.lineTo(0, -19); c.closePath(); c.fillStyle = '#4fc3f7'; c.fill();
  c.save(); c.clip(); [-14, -8, -2].forEach(y => line(c, -10, y + 6, 10, y, SP_YEL, 2.6)); c.restore();
  ell(c, 0, -19.5, 3.2, 3.2, '#ff4d8d'); ell(c, 0, 0, 8, 1.6, '#2a8fd0');
  c.restore();
}
function spPenguin(c, p, held, hat) {
  const fs = p.run ? Math.sin(p.t * 0.4) * 5 : 0;
  const bob = p.run ? -Math.abs(Math.sin(p.t * 0.4)) * 3 : Math.sin(p.t * 0.08);
  // yellow penguin feet
  [-6 + fs, 8 - fs].forEach(x => { ell(c, x, -3, 7, 3, SP_YEL); poly(c, [[x + 4, -4], [x + 10, -2], [x + 4, -1]], SP_YEL_D); });
  c.save(); c.translate(0, bob);
  if (p.slide) { c.translate(0, 14); c.rotate(1.3); }
  // round pink body and head
  c.fillStyle = lg(c, -18, 0, 18, 0, [[0, SP_PINK_D], [0.55, SP_PINK], [1, '#ffb6dc']]);
  c.beginPath(); c.ellipse(0, -23, 17, 20, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(3, -45, 14, 0, Math.PI * 2); c.fill();
  ell(c, 5, -19, 11, 14, '#ffffff'); // white belly
  ell(c, 7.5, -45, 10, 9.5, '#ffffff'); // white face
  // the pink stripe down the face, the same shape as Nono's
  c.fillStyle = SP_PINK; c.beginPath();
  c.moveTo(5.2, -57); c.lineTo(9.4, -57); c.quadraticCurveTo(9, -49, 8.6, -43.5); c.lineTo(6, -43.5); c.quadraticCurveTo(5.6, -49, 5.2, -57); c.fill();
  // rosy cheeks
  ell(c, 0.5, -41.5, 2.8, 1.7, 'rgba(255,90,150,.45)'); ell(c, 14.5, -41.5, 2.6, 1.7, 'rgba(255,90,150,.45)');
  // joyful eyes: happy little arches, opened wide (with a sparkle) when she attacks
  if (p.hurt) { eye(c, 2.2, -48, 2.6, p); eye(c, 12.6, -48, 2.6, p); }
  else if (p.atk) [2.2, 12.6].forEach(x => { ell(c, x, -48, 2.3, 2.9, '#1d2340'); ell(c, x - 0.6, -49.2, 0.8, 0.9, '#ffffff'); ell(c, x + 0.7, -47, 0.4, 0.4, '#ffffff'); });
  else [2.2, 12.6].forEach(x => { c.beginPath(); c.arc(x, -47, 2.7, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = '#1d2340'; c.lineWidth = 1.7; c.lineCap = 'round'; c.stroke(); });
  // the flat oval beak, lying sideways, the same yellow as her feet
  ell(c, 7.5, -41.5, 4.8, 2.3, SP_YEL); line(c, 4, -41, 11, -41, SP_YEL_D, 0.8);
  if (hat) spHat(c);
  // the treat held between her flippers (the front flipper lets go to swing when she attacks)
  const hold = !p.atk || p.atk === 'spc';
  flipper(c, 3, -35, -1.15 + Math.sin(p.t * 0.08) * 0.05, 4.2, 10, SP_PINK_D);
  held(c, 20, -25, 1);
  flipper(c, 9, -32, hold ? -0.75 + Math.sin(p.t * 0.08) * 0.05 : limbAngle(p), 4.5, 10.5, SP_PINK);
  c.restore();
}
const drawSprinkle = (c, p) => spPenguin(c, p, spDonut, false);
const drawFiesta = (c, p) => spPenguin(c, p, spPizza, true);
let spCur = null; // the fighter being drawn right now (for SundaePen's swirls)
const drawSundaePen = (c, p) => spPenguin(c, p, (c2, x, y, s) => {
  const f = spCur; if (f && f.noCone) return; // she threw the whole cone
  spSoftServe(c2, x, y, s, f && f.scoops !== undefined ? f.scoops : 3);
}, false);
// ----- their moves: each one does something no other fighter does -----
const spFoes = f => (game ? game.fighters : []).filter(o => o !== f && !o.dead);
const spConfetti = (x, y, n) => { for (let i = 0; i < n; i++) parts.push({ x: x + (Math.random() - 0.5) * 30, y, vx: (Math.random() - 0.5) * 5, vy: -Math.random() * 4, life: 30, max: 30, col: SP_SPRINK[i % SP_SPRINK.length], size: 3, type: 'dot' }); };
Object.assign(SPECIALS, {
  donuttoss(f) { // Sprinkle: Donut Halo. The donut lands on the foe's head like a halo: a sugar crash slows them down for 3 seconds
    return { dur: 24, update(f, t) {
        if (!f.ground) f.vy = Math.min(f.vy, 2.5);
        if (t !== 8) return;
        capOwned(f, 'donut', 1); tone(760, 0.1, 'triangle', 0.04, 200);
        fx(f, { kind: 'donut', x: f.x + f.facing * 26, y: f.y - 34, vx: f.facing * 7.5, vy: -2.5, g: 0.12, life: 70, r: 11, dmg: 4, kb: 2, growth: 0.03, ang: 50,
          onHit(o) { o.sweetSlow = 180; tone(500, 0.3, 'sine', 0.04, -250); floatText(o.x, o.y - o.h - 26, 'Sugar crash!', '#ff6fb5'); },
          drawFn(c, p) { c.rotate(p.t * 0.3 * Math.sign(p.vx || 1)); spDonut(c, 0, 0, 1.3); } });
      }, box: () => null, ctrl: true, cool: 50 };
  },
  pizzaspin(f) { // Fiesta: Cheese String. A slice that sticks a string of cheese on the foe and reels them in to her
    return { dur: 26, update(f, t) {
        if (!f.ground) f.vy = Math.min(f.vy, 2.5);
        if (t !== 8) return;
        tone(600, 0.12, 'sawtooth', 0.025, 300);
        fx(f, { kind: 'pizza', x: f.x + f.facing * 26, y: f.y - 30, vx: f.facing * 10, vy: 0, life: 40, r: 12, dmg: 4, kb: 1.5, growth: 0.02, ang: 20,
          onHit(o) { o.cheeseT = 34; o.cheeseTo = f; tone(250, 0.3, 'sine', 0.04, 200); },
          drawFn(c, p) { c.rotate(Math.PI / 2 * Math.sign(p.vx || 1)); spPizza(c, 0, 0, 1.25); } });
      }, box: () => null, ctrl: true, cool: 50 };
  },
  brainfreeze(f) { // SundaePen: Swirl Shot. Throws the top swirl off her soft serve (3 swirls, one grows back every 2.5 s). Out of swirls? She throws the whole cone
    const cone = !f.scoops;
    return { dur: cone ? 30 : 22, update(f, t) {
        if (!f.ground) f.vy = Math.min(f.vy, 2.5);
        if (t !== 8) return;
        if (f.noCone) { floatText(f.x, f.y - f.h - 20, 'No cone!', '#fff3e6'); return; }
        if (cone) {
          f.noCone = true; f.scoopT = -150; tone(300, 0.2, 'square', 0.04, -100);
          fx(f, { kind: 'cone', x: f.x + f.facing * 24, y: f.y - 34, vx: f.facing * 9, vy: -3, g: 0.22, life: 70, r: 12, dmg: 11, kb: 7.5, growth: 0.12, ang: 40,
            drawFn(c, p) { c.rotate(p.t * 0.3 * Math.sign(p.vx || 1)); spSoftServe(c, 0, 0, 1.3, 0); } });
        } else {
          f.scoops--; f.scoopT = 0; tone(1100, 0.1, 'sine', 0.04, -300);
          fx(f, { kind: 'swirl', x: f.x + f.facing * 24, y: f.y - 40, vx: f.facing * 8, vy: -4, g: 0.25, life: 60, r: 10, dmg: 6, kb: 4.5, growth: 0.07, ang: 40,
            onHit(o) { burst(o.x, o.y - o.h * 0.6, '#fffaf0', 10, 3, 3); },
            drawFn(c, p) { ell(c, 0, 2, 8, 4, '#fffaf0'); ell(c, 0.5, -1.5, 6, 3.4, '#fffdf7'); ell(c, 1, -4.5, 3.6, 2.6, '#ffffff'); } });
        }
      }, box: () => null, ctrl: true, cool: 16 };
  }
});
['donuttoss', 'pizzaspin', 'brainfreeze'].forEach(s => RANGED.add(s));
Object.assign(UPS, {
  sprinklepop(f) { // Sprinkle Jet: sprays sprinkles down like a jetpack. She rises slowly, and the sprinkles hit (and push down) whoever is below
    return { dur: 40, update(f, t) {
        if (t === 2) tone(700, 0.5, 'triangle', 0.03, 600);
        if (t >= 3 && t < 30) {
          f.vy = -7.5; f.vx *= 0.9;
          if (t % 3 === 0) { const col = SP_SPRINK[t % SP_SPRINK.length];
            fx(f, { kind: 'jet', x: f.x + (Math.random() - 0.5) * 12, y: f.y, vx: (Math.random() - 0.5) * 2, vy: 9, life: 22, r: 7, dmg: 2, kb: 3, growth: 0.04, ang: -70,
              drawFn(c, p) { c.rotate(Math.PI / 2); line(c, -3, 0, 3, 0, col, 2.6); } }); }
        }
      }, box: () => null, ctrl: true };
  },
  partypopper(f) { // Balloon Bunch: floats up slowly on party balloons; at the top they all pop
    return { dur: 66, balloons: true, update(f, t) {
        if (t === 2) tone(500, 0.3, 'sine', 0.04, 400);
        if (t < 56) { f.vy = Math.max(f.vy - 0.7, -4.4); }
        if (t === 56) { noise(0.15, 0.15, 3000); tone(900, 0.1, 'square', 0.04, -500); spConfetti(f.x, f.y - f.h - 20, 24); shake = Math.max(shake, 3); }
      }, box: t => t >= 56 && t < 61 ? { ox: 0, oy: -f.h - 20, w: 96, h: 70, dmg: 8, kb: 7, growth: 0.1, ang: 80 } : null, ctrl: true };
  },
  conerocket(f) { // Ice Block Rocket: freezes into a block of ice and shoots up. Hits can't knock her out of it, then it shatters into shards
    return { dur: 40, iceArmor: true, update(f, t) {
        if (t === 4) { tone(1200, 0.3, 'sine', 0.05, -700); f.vy = -14.5; f.vx *= 0.5; }
        if (t === 26) {
          tone(1800, 0.2, 'square', 0.03, -1200); noise(0.2, 0.1, 4000);
          for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.15 + i * 0.14);
            fx(f, { kind: 'shard', x: f.x, y: f.y - 30, vx: Math.cos(a) * 6, vy: Math.sin(a) * 6, g: 0.35, life: 40, r: 7, dmg: 3, kb: 3, growth: 0.04, ang: 60,
              drawFn(c, p) { c.rotate(p.t * 0.3); poly(c, [[0, -6], [3, 0], [0, 6], [-3, 0]], '#cdefff'); } }); }
        }
      }, box: t => t >= 4 && t < 20 ? { ox: 0, oy: -40, w: 50, h: 60, dmg: 7, kb: 6, growth: 0.09, ang: 85 } : null, ctrl: true };
  }
});
Object.assign(SIDE_SPC, {
  sprinkle: { name: 'Sugar Rush', desc: 'Takes a big bite of her donut: 4 seconds of super speed. Then comes the sugar crash and she is slow for a moment', make(f) {
    return { dur: 20, update(f, t) {
        f.vx *= 0.7;
        if (t === 8) { f.sugar = 240; f.crash = 0; tone(600, 0.1, 'triangle', 0.05, 900); later(90, () => tone(1200, 0.1, 'triangle', 0.04, 600)); spConfetti(f.x, f.y - 30, 16); floatText(f.x, f.y - f.h - 20, 'SUGAR RUSH!', '#ff6fb5'); }
      }, box: () => null, ctrl: true, cool: 720 };
  } },
  fiesta: { name: 'Conga Line', desc: 'Dances forward: every foe she bumps joins her conga line behind her, and at the end she flings them all away', make(f) {
    return { dur: 48, update(f, t) {
        if (t >= 4 && t < 40) { f.vx = f.facing * 5; if (f.ground && t % 10 === 4) { f.vy = -3.5; f.ground = null; tone(620 + (t % 20) * 15, 0.07, 'triangle', 0.04); } }
        else f.vx *= 0.7;
        const line = [...this.hit].filter(o => o && o !== f && !o.dead && !o.grabbedBy);
        if (t < 40) line.forEach((o, k) => { o.x = f.x - f.facing * (f.w / 2 + o.w / 2 + 6 + k * 34); o.y = f.y; o.vx = f.vx; o.vy = 0; o.ground = f.ground; o.hitstun = Math.max(o.hitstun || 0, 4); o.facing = f.facing; });
        if (t === 40 && line.length) { sfx.throw(); spConfetti(f.x, f.y - 30, 14); line.forEach(o => { o.hitstun = 0; applyHit(o, { dmg: 6, kb: 7.5, growth: 0.12, ang: 50 }, f, f.facing); }); }
      }, box: t => t >= 4 && t < 38 ? { ox: 14, oy: -28, w: 42, h: 46, dmg: 2, kb: 1, growth: 0, ang: 45 } : null, ctrl: false, cool: 40 };
  } },
  sundaepen: { name: 'Melt Down', desc: 'Melts into a puddle that slides along the floor. Nothing can hit her while she is melted, then she pops back up with a hit', make(f) {
    return { dur: 40, melt: true, update(f, t) {
        if (t === 4) { tone(400, 0.3, 'sine', 0.04, -250); }
        if (t >= 4 && t < 30) { f.inv = Math.max(f.inv || 0, 2); f.vx = f.facing * 7.5; }
        else f.vx *= 0.7;
        if (t === 30) { tone(900, 0.08, 'triangle', 0.05, 500); burst(f.x, f.y - 10, '#fffaf0', 12, 4, 4); }
      }, box: t => t >= 30 && t < 35 ? { ox: 0, oy: -30, w: 70, h: 60, dmg: 9, kb: 7, growth: 0.1, ang: 70 } : null, ctrl: false, cool: 40 };
  } }
});
DOWN_SPC.sprinkle = { name: 'Donut Spring', desc: 'Lays her donut on the floor as a springy ring for 8 seconds. Sprinkle bounces high off it and gets her jumps back; foes who step on it get bounced up', make(f) {
  return { dur: 22, update(f, t) {
      f.vx *= 0.7;
      if (t !== 8) return;
      capOwned(f, 'donutspring', 1); tone(300, 0.2, 'sine', 0.05, 300);
      const cd = new Map();
      fx(f, { kind: 'donutspring', x: f.x + f.facing * 24, y: f.y - 10, vx: f.facing * 1, vy: -1, g: 0.5, life: 480, trap: true, r: 1, dmg: 0, kb: 0, ang: 90, hitSet: new Set(game ? game.fighters : []), sq: 0,
        upd(p) {
          if (settle(p, 3)) p.landed = true;
          if (p.sq > 0) p.sq--;
          if (!p.landed) return;
          for (const o of (game ? game.fighters : [])) {
            if (o.dead || o.grabbedBy || Math.abs(o.x - p.x) > 28 || o.y < p.y - 18 || o.y > p.y + 10 || o.vy < 0) continue;
            if (o === f) { o.vy = -17; o.ground = null; o.jumps = o.def.airJumps; o.usedUp = false; o.helpless = false; }
            else if ((cd.get(o) || 0) < frame) { cd.set(o, frame + 40); applyHit(o, { dmg: 4, kb: 8, growth: 0.04, ang: 88 }, f, 1); }
            else continue;
            p.sq = 8; sfx.boing(); spConfetti(p.x, p.y, 6);
          }
        },
        drawFn(c, p) {
          if (p.life < 90 && frame % 10 < 5) c.globalAlpha = 0.4;
          c.scale(1.6 + p.sq * 0.04, 0.55 - p.sq * 0.03); spDonut(c, 0, 0, 1.6);
        } });
    }, box: () => null, ctrl: true, cool: 40 };
} };
DOWN_SPC.fiesta = { name: 'Party Horn', desc: 'Blows a long party horn: the tip hits hard from far away, and the blast of air pushes everyone in front of her back', make(f) {
  return { dur: 34, horn: true, update(f, t) {
      f.vx *= 0.7; if (!f.ground) f.vy = Math.min(f.vy, 1.5);
      if (t === 8) { tone(330, 0.35, 'sawtooth', 0.05, 30); tone(440, 0.35, 'square', 0.02, 20); }
      if (t >= 8 && t < 24) for (const o of spFoes(f)) {
        const dx = (o.x - f.x) * f.facing;
        if (dx > 0 && dx < 170 && Math.abs(o.y - f.y) < 60 && !o.grabbedBy) o.x += f.facing * 3.2;
      }
      if (t >= 8 && t < 24 && t % 2 === 0) parts.push({ x: f.x + f.facing * 90, y: f.y - 30 + (Math.random() - 0.5) * 30, vx: f.facing * 8, vy: 0, life: 14, max: 14, col: '#ffffff', size: 3, type: 'streak' });
    }, box: t => t >= 10 && t < 14 ? { ox: 82, oy: -30, w: 30, h: 26, dmg: 12, kb: 8, growth: 0.12, ang: 35 } : null, ctrl: false, cool: 34 };
} };
DOWN_SPC.sundaepen = { name: 'Brain Freeze', desc: 'Breathes out an icy cloud around her. Foes caught in it get a brain freeze: left and right are swapped for them for 2.5 seconds', make(f) {
  return { dur: 32, update(f, t) {
      f.vx *= 0.6; if (!f.ground) f.vy = Math.min(f.vy, 1.5);
      if (t === 6) tone(1400, 0.4, 'sine', 0.04, -900);
      if (t === 10) {
        ring(f.x, f.y - f.h / 2, '#cdefff', 95); burst(f.x, f.y - f.h / 2, '#e6f7ff', 18, 4, 4);
        for (const o of spFoes(f)) {
          if (Math.hypot(o.x - f.x, (o.y - o.h / 2) - (f.y - f.h / 2)) > 95) continue;
          if (o.shielding) { burst(o.x, o.y - o.h / 2, '#cdefff', 6, 2, 3); continue; }
          applyHit(o, { dmg: 5, kb: 3.5, growth: 0.03, ang: 60 }, f, Math.sign(o.x - f.x) || f.facing);
          o.confT = 150; floatText(o.x, o.y - o.h - 26, 'Brain freeze! ⇄', '#9be7ff');
        }
      }
    }, box: () => null, ctrl: false, cool: 60 };
} };
if (typeof SPC_DESC !== 'undefined') Object.assign(SPC_DESC, {
  donuttoss: 'The donut lands on the foe\'s head like a halo: a sugar crash slows them down for 3 seconds',
  pizzaspin: 'A slice that sticks a string of cheese on the foe and reels them in to her',
  brainfreeze: 'Throws the top swirl off her soft serve (3 swirls, one grows back every 2.5 s). Out of swirls? She throws the whole cone, a big hit'
});
// the effects of these moves on fighters
{
  const base = Fighter.prototype.update;
  Fighter.prototype.update = function (inp) {
    if (this.confT > 0) { this.confT--; if (inp) inp = Object.assign({}, inp, { l: inp.r, r: inp.l, lP: inp.rP, rP: inp.lP }); } // brain freeze
    const x0 = this.x, r = base.call(this, inp);
    if (this.dead) { this.sweetSlow = this.sugar = this.crash = this.cheeseT = this.confT = 0; return r; }
    let m = 1;
    if (this.sweetSlow > 0) { this.sweetSlow--; m *= 0.6; }
    if (this.sugar > 0) {
      this.sugar--; m *= 1.45;
      if (frame % 4 === 0) parts.push({ x: this.x + (Math.random() - 0.5) * 20, y: this.y - Math.random() * this.h, vx: -this.vx * 0.2, vy: 0, life: 18, max: 18, col: SP_SPRINK[frame % SP_SPRINK.length], size: 3, type: 'dot' });
      if (!this.sugar) { this.crash = 75; floatText(this.x, this.y - this.h - 20, 'sugar crash…', '#c48aa8'); }
    } else if (this.crash > 0) { this.crash--; m *= 0.65; }
    if (m !== 1 && !(this.hitstun > 0) && !this.grabbedBy && Math.abs(this.x - x0) < 30) this.x = x0 + (this.x - x0) * m;
    if (this.cheeseT > 0) { // reeled in on the cheese string
      this.cheeseT--; const o = this.cheeseTo;
      if (o && !o.dead && !this.grabbedBy) { const dx = o.x - this.x; if (Math.abs(dx) > o.w) this.x += Math.sign(dx) * Math.min(6, Math.abs(dx) * 0.12); }
    }
    if (this.def.id === 'sundaepen') { // the swirls grow back
      if (this.scoops === undefined) { this.scoops = 3; this.scoopT = 0; }
      if (this.scoops < 3 && ++this.scoopT >= 150) { this.scoops++; this.scoopT = 0; this.noCone = false; }
    }
    return r;
  };
}
{ // Ice Block Rocket: hits still do damage but can't knock her out of it
  const base = applyHit;
  applyHit = function (t, h, atk, dirX) {
    const a = t && t.act;
    if (a && a.iceArmor && a.t < 26 && !t.dead && h && !h.fsKill && !(atk && atk.act && atk.act.final)) {
      const d = Math.round((h.dmg || 0) * 0.8); t.dmg += d; if (atk && atk !== t) atk.dealt += d;
      t.shakeDmg = 6; tone(1500, 0.06, 'square', 0.03, -500); burst(t.x, t.y - t.h / 2, '#cdefff', 6, 3, 3);
      return;
    }
    return base(t, h, atk, dirX);
  };
}
{ // drawing: the melted puddle, the donut halo, the cheese string, the brain freeze, the balloons, the ice block, the party horn
  const base = drawFighter;
  drawFighter = function (f) {
    const a = f.act;
    if (a && a.melt && a.t >= 4 && a.t < 30 && !f.dead) {
      cx.save(); ell(cx, f.x, f.y - 3, 26, 5, '#ff8cc6'); ell(cx, f.x + 3, f.y - 4, 16, 3.5, '#fffaf0'); ell(cx, f.x + f.facing * 10, f.y - 6, 3, 2, '#ffd23f'); cx.restore();
      return;
    }
    spCur = f; try { base(f); } finally { spCur = null; }
    if (f.dead) return;
    const top = f.y - f.h;
    cx.save();
    if (f.sweetSlow > 0) { cx.save(); cx.translate(f.x, top - 4); cx.scale(1.5, 0.5); spDonut(cx, 0, 0, 1.4); cx.restore(); }
    if (f.cheeseT > 0 && f.cheeseTo && !f.cheeseTo.dead) {
      const o = f.cheeseTo, mx = (f.x + o.x) / 2, my = Math.max(f.y, o.y) - 10;
      cx.strokeStyle = '#ffcf4a'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(f.x, f.y - f.h / 2); cx.quadraticCurveTo(mx, my, o.x + o.facing * 14, o.y - o.h / 2); cx.stroke();
    }
    if (f.confT > 0) { cx.font = 'bold 16px sans-serif'; cx.textAlign = 'center'; cx.fillStyle = '#9be7ff'; cx.fillText('❄ ⇄ ❄', f.x, top - 14 + Math.sin(frame * 0.2) * 2); }
    if (a && a.balloons && a.t < 56) {
      ['#ff4d8d', '#4fc3f7', '#ffd23f'].forEach((col, i) => {
        const bx = f.x + (i - 1) * 16, by = top - 38 - (i === 1 ? 10 : 0) + Math.sin(frame * 0.1 + i) * 2;
        line(cx, f.x, top + 4, bx, by + 12, '#ffffff', 1); ell(cx, bx, by, 9, 11, col); ell(cx, bx - 3, by - 4, 2, 3, 'rgba(255,255,255,.6)');
      });
    }
    if (a && a.iceArmor && a.t < 26) {
      cx.globalAlpha = 0.45; cx.fillStyle = '#bfe9ff'; cx.fillRect(f.x - f.w / 2 - 8, top - 8, f.w + 16, f.h + 12);
      cx.globalAlpha = 0.9; cx.strokeStyle = '#ffffff'; cx.lineWidth = 2; cx.strokeRect(f.x - f.w / 2 - 8, top - 8, f.w + 16, f.h + 12);
    }
    if (a && a.horn && a.t >= 6 && a.t < 28) {
      const L = Math.min(1, (a.t - 6) / 5) * 80 * (a.t > 22 ? (28 - a.t) / 6 : 1), y = f.y - 30, x = f.x + f.facing * 16;
      cx.strokeStyle = '#4fc3f7'; cx.lineWidth = 7; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + f.facing * L, y); cx.stroke();
      cx.strokeStyle = '#ffd23f'; cx.lineWidth = 2; cx.setLineDash([5, 5]); cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + f.facing * L, y); cx.stroke(); cx.setLineDash([]);
      ell(cx, x + f.facing * L, y, 3, 6, '#ff4d8d');
    }
    cx.restore();
  };
}
const SWEET_THREE = [
  { id: 'sprinkle', name: 'Sprinkle', tag: 'A pink penguin who never goes anywhere without her donut.', color: SP_PINK, accent: SP_YEL, draw: drawSprinkle, dotColor: SP_PINK,
    w: 40, h: 60, weight: 0.9, speed: 5.2, airSpeed: 4.9, jump: 13.6, airJumps: 1, fall: 0.6,
    special: 'donuttoss', upSpecial: 'sprinklepop', specialName: 'Donut Toss', upName: 'Sprinkle Pop', upDesc: 'A burst of sprinkles pops her high up', jabName: 'Flipper Pat', sideName: 'Donut Bonk',
    stats: { power: 3, speed: 3, weight: 2 },
    atk: { fwd: A(28, -30, 38, 30, 6, 4.5, 0.1, 40, 3, 3, 9), side: A(36, -28, 50, 32, 9, 6, 0.12, 34, 6, 4, 13), up: A(4, -68, 50, 34, 7, 6, 0.11, 88, 4, 4, 10), down: A(2, -2, 42, 30, 8, 5, 0.1, -72, 5, 5, 12, true) },
    skins: [['Classic', 'none', SP_PINK], ['Mint', 'hue-rotate(-140deg)', '#7fe0c0'], ['Lavender', 'hue-rotate(-40deg)', '#b98ef0'], ['Strawberry', 'saturate(1.5) brightness(.95)', '#ff4f9a']] },
  { id: 'fiesta', name: 'Fiesta', tag: "Sprinkle's party twin. Brings the hat and the pizza.", color: '#ff7ab8', accent: '#4fc3f7', draw: drawFiesta, dotColor: '#4fc3f7',
    w: 40, h: 64, weight: 0.95, speed: 5.0, airSpeed: 4.8, jump: 13.4, airJumps: 1, fall: 0.62,
    special: 'pizzaspin', upSpecial: 'partypopper', specialName: 'Pizza Boomerang', upName: 'Party Popper', upDesc: 'POP! A party popper blasts her up in a cloud of confetti', jabName: 'Flipper Pat', sideName: 'Slice Swipe',
    stats: { power: 3, speed: 3, weight: 3 },
    atk: { fwd: A(28, -30, 38, 30, 6, 4.5, 0.1, 40, 3, 3, 9), side: A(36, -28, 52, 32, 10, 6.5, 0.13, 34, 7, 4, 14), up: A(4, -70, 50, 34, 7, 6, 0.11, 88, 4, 4, 10), down: A(2, -2, 42, 30, 8, 5, 0.1, -72, 5, 5, 12, true) },
    skins: [['Classic', 'none', '#ff7ab8'], ['Lime Party', 'hue-rotate(120deg)', '#8fe05a'], ['Disco', 'hue-rotate(200deg) saturate(1.3)', '#5a8fff'], ['Glow', 'brightness(1.2) saturate(1.4)', '#ffa0d8']] },
  { id: 'sundaepen', name: 'SundaePen', tag: 'The coolest of the three. Her soft serve never melts.', color: '#ffa3d1', accent: '#fff3e6', draw: drawSundaePen, dotColor: '#fff3e6',
    w: 40, h: 60, weight: 0.85, speed: 5.6, airSpeed: 5.1, jump: 13.8, airJumps: 1, fall: 0.58,
    special: 'brainfreeze', upSpecial: 'conerocket', specialName: 'Brain Freeze', upName: 'Cone Rocket', upDesc: 'Spins up like an upside-down cone, hitting a few times', jabName: 'Flipper Pat', sideName: 'Cone Poke',
    stats: { power: 2, speed: 4, weight: 2 },
    atk: { fwd: A(28, -30, 38, 30, 5, 4.5, 0.1, 40, 3, 3, 8), side: A(36, -28, 50, 32, 8, 6, 0.12, 34, 5, 4, 12), up: A(4, -68, 50, 34, 7, 6, 0.11, 88, 4, 4, 10), down: A(2, -2, 42, 30, 8, 5, 0.1, -72, 5, 5, 11, true) },
    skins: [['Classic', 'none', '#ffa3d1'], ['Chocolate', 'sepia(.8) saturate(1.4) brightness(.8)', '#9a6a4a'], ['Pistachio', 'hue-rotate(-150deg) saturate(.8)', '#a8d8a0'], ['Blueberry', 'hue-rotate(-90deg)', '#8a9ef0']] }
];
Object.assign(SWEET_THREE[0], { specialName: 'Donut Halo', upName: 'Sprinkle Jet', upDesc: 'Sprays sprinkles down like a jetpack: she rises slowly and the sprinkles hit whoever is below her' });
Object.assign(SWEET_THREE[1], { specialName: 'Cheese String', upName: 'Balloon Bunch', upDesc: 'Floats up slowly on three party balloons, then they all pop with a bang of confetti' });
Object.assign(SWEET_THREE[2], { specialName: 'Swirl Shot', upName: 'Ice Block Rocket', upDesc: 'Freezes into a block of ice and shoots up: hits can\'t knock her out of it. At the top it shatters into ice shards' });
SWEET_THREE.forEach(d => { d.skins = d.skins.map(([name, f, dot]) => ({ name, f, dot })); });
{ // into the roster, before the Random card (the remembered picks move along)
  const ri = CHARS.findIndex(c => c.id === 'random');
  if (ri >= 0) {
    CHARS.splice(ri, 0, ...SWEET_THREE);
    if (typeof sel !== 'undefined') ['pick', 'cur'].forEach(k => { if (sel[k]) sel[k] = sel[k].map(v => v >= ri ? v + SWEET_THREE.length : v); });
  } else CHARS.push(...SWEET_THREE);
  if (typeof buildRoster === 'function' && $('roster') && $('roster').children.length) buildRoster();
}
if (typeof FS_LIST !== 'undefined') {
  FS_LIST.sprinkle = { type: 'rain', name: 'Donut Downpour', desc: 'Pink donuts with sprinkles rain down all over the stage', c1: SP_PINK, c2: SP_YEL, icon: '🍩', n: 15 };
  FS_LIST.fiesta = { type: 'rain', name: 'Pizza Party', desc: 'Pizza slices and confetti rain down all over the stage', c1: '#ff7ab8', c2: '#4fc3f7', icon: '🍕', n: 15 };
  FS_LIST.sundaepen = { type: 'trap', name: 'Ultimate Brain Freeze', desc: 'A giant soft serve freezes every foe, then the big finish', c1: '#fff3e6', c2: SP_PINK, icon: '🍦' };
}
if (typeof VICTORY !== 'undefined') {
  VICTORY.sprinkle = { in: 'dropIn', loop: 'hop', hit: [[40, 'spc']], beat: [70, 'up'], rain: ['🍩', '✨', '💖'], fx: 'sparkle', snd: 'giggle', quote: 'Sweet victory! Who wants a donut?' };
  VICTORY.fiesta = { in: 'flipIn', loop: 'hop', hit: [[40, 'up']], beat: [70, 'spc'], rain: ['🍕', '🎉', '🎊'], fx: 'aura', snd: 'sparkle', quote: "Party's on me! Pizza for everyone!" };
  VICTORY.sundaepen = { in: 'rollIn', loop: 'bob', hit: [[40, 'spc']], beat: [80, 'side'], rain: ['🍦', '🍒', '❄️'], fx: 'sparkle', snd: 'ooh', quote: 'Stay cool. Mine never melts.' };
}
{
  const SWEET_EMOTES = {
    sprinkle: [['🍩', 'Donut worry!', 'chomp'], ['💖', 'Sweet!', 'sparkle'], ['😤', 'Hands off my donut!', 'angry'], ['👋', 'Hi-hi!', 'wave']],
    fiesta: [['🎉', "Let's party!", 'haha'], ['🍕', 'Pizza time!', 'chomp'], ['😠', 'Party pooper!', 'angry'], ['🥳', 'Woo-hoo!', 'sparkle']],
    sundaepen: [['🍦', 'Cool as ice cream', 'ice'], ['🍒', 'Cherry on top!', 'sparkle'], ['🥶', 'Brain freeze!', 'ice'], ['😎', 'Chill out', 'cool']]
  };
  for (const id in SWEET_EMOTES) if (!FIGHTER_EMOTES[id]) FIGHTER_EMOTES[id] = SWEET_EMOTES[id];
}

;// ==================== Friends: friend codes with stats and achievements ====================
// The game has no server, so friends swap codes: your friend code holds your stats and achievements.
// Paste a friend's code under "Add a friend" to see their card. Ask them for a new code to see their newest stats
// (adding the same friend again updates their card). Every account (and the guest) has its own friend list.
const FR_KEY = 'mpcSmash.friends';
const frStats = () => { save.fc = Object.assign({ w: 0, l: 0, streak: 0, best: 0, dmg: 0, used: {} }, save.fc || {}); return save.fc; };
{ // record each match for Player 1 (the one who is logged in)
  const base = showResults;
  showResults = function () {
    const g = game;
    try {
      if (g && !g._frDone) {
        g._frDone = true;
        const me = g.fighters.find(f => f.idx === 0 && !f.brain);
        if (me) {
          const s = frStats();
          s.used[me.def.id] = (s.used[me.def.id] || 0) + 1; s.dmg += Math.round(me.dealt || 0);
          if (g.winner === me) { s.w++; s.streak++; s.best = Math.max(s.best, s.streak); } else { s.l++; s.streak = 0; }
          persist();
        }
      }
    } catch (e) { console.warn('friend stats', e); }
    return base.apply(this, arguments);
  };
}
const FR_ACH = [
  ['🥊', 'First Fight', 'Play a match', d => d.m >= 1],
  ['🎖️', 'Regular', 'Play 25 matches', d => d.m >= 25],
  ['🏟️', 'Veteran', 'Play 100 matches', d => d.m >= 100],
  ['🏆', 'Winner', 'Win 10 matches', d => d.w >= 10],
  ['👑', 'Champion', 'Win 50 matches', d => d.w >= 50],
  ['🔥', 'Hot Streak', 'Win 5 matches in a row', d => d.b >= 5],
  ['💥', 'KO Rookie', 'Get 10 KOs', d => d.k >= 10],
  ['☄️', 'KO Master', 'Get 100 KOs', d => d.k >= 100],
  ['💪', 'Heavy Hitter', 'Deal 1000% damage in total', d => d.d >= 1000],
  ['🐧', 'All-Rounder', 'Play with 10 different fighters', d => Object.keys(d.f || {}).length >= 10],
  ['🔓', 'Secret Finder', 'Unlock a secret fighter', d => (d.u || []).length >= 1],
  ['🗝️', 'Collector', 'Unlock every secret fighter', d => { const all = new Set(CHARS.filter(c => c.lock).map(c => c.lock.key)); return all.size > 0 && [...all].every(k => (d.u || []).includes(k)); }]
];
function frMine() {
  const s = frStats(), top = Object.entries(s.used).sort((a, b) => b[1] - a[1]);
  return { v: 1, n: user || 'Guest', m: save.matches || 0, k: save.kos || 0, w: s.w, l: s.l, b: s.best, d: s.dmg,
    u: Object.keys(save.unlocked || {}).filter(k => save.unlocked[k]), f: Object.fromEntries(top.slice(0, 12)), at: Date.now() };
}
function frCode() {
  const b = btoa(unescape(encodeURIComponent(JSON.stringify(frMine())))).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  return ('FRND' + checksum(b) + b).match(/.{1,5}/g).join(' ');
}
function frRead(code) {
  const raw = String(code || '').replace(/\s+/g, '');
  if (/^MPC/i.test(raw)) throw new Error('That is a save code. Ask your friend for their friend code (Friends → Copy).');
  if (!/^FRND/i.test(raw) || raw.length < 10) throw new Error("That doesn't look like a friend code.");
  const sum = raw.slice(4, 6).toUpperCase(), b = raw.slice(6);
  if (checksum(b) !== sum) throw new Error('The code has a typo somewhere. Check it and try again.');
  let d; try { d = JSON.parse(decodeURIComponent(escape(atob(b.replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { throw new Error('The code could not be read.'); }
  if (!d || d.v !== 1 || !d.n) throw new Error('This friend code is from a different version.');
  return d;
}
const frListKey = () => (user ? user.toLowerCase() : '~guest');
function frAll() { try { return JSON.parse(localStorage.getItem(FR_KEY)) || {}; } catch (e) { return {}; } }
function frList() { return frAll()[frListKey()] || []; }
function frStore(list) { const a = frAll(); a[frListKey()] = list; try { localStorage.setItem(FR_KEY, JSON.stringify(a)); } catch (e) { } }
const frEsc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function frCard(d, i) {
  const got = FR_ACH.filter(a => a[3](d)), fav = Object.entries(d.f || {}).sort((a, b) => b[1] - a[1]).slice(0, 3)
    .map(([id, n]) => { const c = CHARS.find(c => c.id === id); return c ? `<span style="color:${c.color}">${frEsc(c.name)}</span> ×${n}` : ''; }).filter(Boolean).join(' · ');
  const games = (d.w || 0) + (d.l || 0), rate = games ? Math.round(d.w / games * 100) + '%' : '–';
  const when = d.at ? new Date(d.at).toLocaleDateString() : '?';
  return `<div class="frCard"><div class="frTop"><b>${frEsc(d.n)}</b>${i === undefined ? '<em>You</em>' : `<em>code from ${when}</em><button class="chip" data-del="${i}" title="Remove friend">✕</button>`}</div>
    <div class="frStats"><span><b>${d.m || 0}</b>matches</span><span><b>${d.w || 0}</b>wins</span><span><b>${rate}</b>win rate</span><span><b>${d.k || 0}</b>KOs</span><span><b>${d.b || 0}</b>best streak</span><span><b>${d.d || 0}%</b>damage</span></div>
    ${fav ? `<div class="frFav">Favourite fighters: ${fav}</div>` : ''}
    <div class="frAch">${FR_ACH.map(a => `<span class="${got.includes(a) ? 'on' : ''}" title="${a[1]}: ${a[2]}">${a[0]}</span>`).join('')}<small>${got.length}/${FR_ACH.length} achievements</small></div></div>`;
}
{
  const st = document.createElement('style');
  st.textContent = `#friendsModal .box{width:min(640px,95vw);max-height:calc(100vh - 40px);overflow-y:auto;text-align:left}
#friendsModal h3{text-align:center}#friendsModal h4{font-family:var(--display);font-weight:normal;font-size:19px;margin:6px 0 0}
#friendsModal textarea{font-family:Consolas,"Courier New",monospace;font-size:13px;padding:8px 10px;border:3px solid var(--ink);border-radius:10px;background:#fff;resize:none;user-select:text;width:100%}
.frRow{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.frErr{color:var(--red);font-weight:700;font-size:13px;min-height:16px}
.frCard{border:2.5px solid var(--ink);border-radius:14px;background:#fff;padding:9px 12px;box-shadow:3px 3px 0 var(--ink);display:flex;flex-direction:column;gap:6px}
.frTop{display:flex;align-items:center;gap:8px}.frTop b{font-family:var(--display);font-size:20px;color:var(--red)}.frTop em{font-style:normal;font-size:12px;opacity:.65;flex:1}
.frStats{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;font-size:10px;text-transform:uppercase;letter-spacing:.06em;font-weight:700;text-align:center;opacity:.9}
.frStats b{display:block;font-family:var(--display);font-size:17px;letter-spacing:0;text-transform:none}
.frFav{font-size:12px;font-weight:700}
.frAch{display:flex;align-items:center;gap:4px;flex-wrap:wrap}.frAch span{font-size:19px;filter:grayscale(1) opacity(.3)}.frAch span.on{filter:none}
.frAch small{margin-left:auto;font-weight:700;font-size:12px;opacity:.75}#frList{display:flex;flex-direction:column;gap:10px}`;
  document.head.appendChild(st);
  const m = document.createElement('div'); m.className = 'codeModal'; m.id = 'friendsModal'; m.style.display = 'none';
  m.innerHTML = `<div class="box sticker"><h3>Friends</h3>
    <div id="frMe"></div>
    <h4>Your friend code</h4>
    <div class="tip" style="text-align:left;max-width:none">Send this code to a friend so they can see your stats and achievements. Make a new one after playing to share your newest stats.</div>
    <textarea id="frOut" rows="3" readonly spellcheck="false"></textarea>
    <div class="frRow"><button class="chip" id="frCopy">Copy</button><span class="copyMsg" id="frCopyMsg"></span></div>
    <h4>Add a friend</h4>
    <textarea id="frIn" rows="2" spellcheck="false" placeholder="Paste your friend's code here (FRND...)"></textarea>
    <div class="frRow"><button class="chip red" id="frAdd">Add friend</button><span class="frErr" id="frErr"></span></div>
    <h4>Your friends</h4><div id="frList"></div>
    <div class="frRow" style="justify-content:center"><button id="frClose">Close</button></div></div>`;
  document.body.appendChild(m);
  m.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') frClose(); });
  m.addEventListener('keyup', e => e.stopPropagation());
  const btn = document.createElement('button'); btn.className = 'chip'; btn.id = 'btnFriends'; btn.textContent = 'Friends';
  $('btnSaveCode').before(btn);
  btn.onclick = frOpen;
  $('frClose').onclick = frClose;
  $('frCopy').onclick = async () => {
    try { await navigator.clipboard.writeText($('frOut').value); $('frCopyMsg').textContent = 'Copied!'; }
    catch (e) { $('frOut').select(); $('frCopyMsg').textContent = 'Selected: press Ctrl+C to copy.'; }
  };
  $('frAdd').onclick = () => {
    try {
      const d = frRead($('frIn').value), list = frList();
      if (d.n.toLowerCase() === (user || 'Guest').toLowerCase() && d.n !== 'Guest') throw new Error("That's your own code.");
      const i = list.findIndex(x => x.n.toLowerCase() === d.n.toLowerCase());
      if (i >= 0) { list[i] = d; toast(`${d.n}'s card is updated`); } else { list.push(d); toast(`${d.n} is now your friend!`); }
      frStore(list); $('frIn').value = ''; $('frErr').textContent = ''; sfx.count(true); frRender();
    } catch (err) { $('frErr').textContent = err.message; tone(110, 0.2, 'square', 0.05); }
  };
  $('frList').onclick = e => {
    const b = e.target.closest('[data-del]'); if (!b) return;
    const list = frList(), d = list[+b.dataset.del]; if (!d || !confirm(`Remove ${d.n} from your friends?`)) return;
    list.splice(+b.dataset.del, 1); frStore(list); frRender();
  };
}
let frIsOpen = false;
function frRender() {
  $('frMe').innerHTML = frCard(frMine());
  $('frOut').value = frCode(); $('frCopyMsg').textContent = '';
  const list = frList();
  $('frList').innerHTML = list.length ? list.map((d, i) => frCard(d, i)).join('') : '<div class="tip" style="text-align:left">No friends yet. Paste a friend code above to add one.</div>';
}
function frOpen() { frIsOpen = true; $('friendsModal').style.display = 'flex'; $('frErr').textContent = ''; frRender(); }
function frClose() { frIsOpen = false; $('friendsModal').style.display = 'none'; }
{ // nothing else reacts to keys or controllers while the Friends window is open
  const base = onMenuKey;
  onMenuKey = function (code) { if (frIsOpen) { if (code === 'Escape') frClose(); return; } return base(code); };
  const pp = pollPad;
  pollPad = function () {
    if (!frIsOpen) return pp();
    const g = padList()[0];
    if (g && g.buttons[0] && g.buttons[0].pressed) frClose(); // B / ✕ closes
  };
}

;// ==================== every fighter has their own Ground Pound counter ====================
// Same button and timing for everyone (Y / □, keyboard V or /), but each fighter counters in their own style,
// with their own look, sound and effect on the pounder:
// launch: straight up · fling: far away to the side · freeze: frozen for a moment · sleep: falls asleep
// trap: stuck inside something · boing: bounced extra high · slam: smacked down into the floor · shock: zapped, then up
const GPC = {
  nono: ['Royal Ice Wall', '🧊', 'freeze', '#9be7ff'], minnie: ['Cheese Block', '🧀', 'trap', '#ffd23f'],
  gale: ['Game Over Block', '👾', 'shock', '#4cc9f0'], owen: ['Rainbow Wing', '🌈', 'fling', '#ff595e'],
  seahorse: ['Bubble Shield', '🫧', 'boing', '#4cc9f0'], mickey: ['Magic Wand', '✨', 'launch', '#7b5cff'],
  sheppard: ['Fluff Cushion', '☁️', 'sleep', '#e8e8f0'], travelpen: ['Pillow Block', '😴', 'sleep', '#86b9e0'],
  cocodun: ['Coconut Shell', '🥥', 'slam', '#7a4a22'], bagheera: ['Panther Swipe', '🐾', 'fling', '#d6e05a'],
  griella: ['Horn Toss', '🐮', 'launch', '#9c6a3a'], holliedee: ['Pit Stop', '🏁', 'fling', '#2a9d58'],
  owa: ['Banana Peel', '🍌', 'slam', '#ffd23f'], waddles: ['Hot Coffee', '☕', 'launch', '#c47a1e'],
  pato: ['Swim Ring', '🛟', 'boing', '#7cc6e8'], verano: ['Beach Umbrella', '⛱️', 'fling', '#fb8500'],
  rosa: ['Flamingo Kick', '🦩', 'launch', '#ff6f91'], platana: ['Camera Flash', '📸', 'freeze', '#ffd23f'],
  mi: ['Melon Helmet', '🍉', 'boing', '#2f9e44'], peanut: ['Shell Shock', '🥜', 'shock', '#c8955c'],
  ebidun: ['Shrimp Flip', '🍤', 'fling', '#ff8c69'], sambammerham: ['Bread Shield', '🍞', 'trap', '#e9b872'],
  pumpkindun: ['Pumpkin Pop', '🎃', 'launch', '#f28a24'], pisangdun: ['Peel Slip', '🍌', 'slam', '#ffe066'],
  happyping: ['Piñata Bash', '🪅', 'launch', '#e63946'], xping: ['Present Block', '🎁', 'trap', '#d62839'],
  brocodun: ['Broccoli Tree', '🥦', 'launch', '#2e7d32'], trexie: ['Dino Chomp', '🦖', 'slam', '#43a047'],
  plattetys: ['Plush Hug', '🧸', 'sleep', '#6a4c93'], heyman: ['Tractor Beam', '🛸', 'shock', '#b8f25c'],
  artis: ['Spotlight', '🎤', 'freeze', '#f4b41a'], cptdodo: ['Hero Uppercut', '🦸', 'launch', '#d62828'],
  simo: ['Tail Whip', '🐀', 'fling', '#9a9ca3'], hope: ['Crane Block', '🥋', 'slam', '#d62828'],
  pongo: ['Header', '⚽', 'fling', '#ff7f11'], celeste: ['Star Shield', '🌠', 'launch', '#23306b'],
  fonjum: ['Power Chord', '🎸', 'shock', '#9b5de5'], leon: ['Tongue Grab', '🦎', 'slam', '#6ab04c'],
  slalie: ['Big Idea', '💡', 'shock', '#ffd23f'], ben: ['Jelly Wobble', '🍮', 'boing', '#c8955c'],
  koeguy: ['Udder Chaos', '🐄', 'fling', '#1d2340'], eierwarmio: ['Rocket Boost', '🚀', 'launch', '#e63946'],
  mac: ['Tray Bash', '🍔', 'slam', '#e63946'], eerweer: ['Brick Wall', '🧱', 'slam', '#8a8f98'],
  pierre: ['Flash Photo', '📸', 'freeze', '#6fb4ea'], stitch: ['Yarn Knot', '🧶', 'trap', '#d93a48'],
  pitaya: ['Peck Up', '🦜', 'launch', '#3dbb4f'], vogelbekdier: ['Electro Sense', '⚡', 'shock', '#7fe3ff'],
  pinkwin: ['Tickle Fit', '😂', 'sleep', '#ff8fc8'], roy: ['Ice Spike', '🧊', 'freeze', '#2a6fdb'],
  goose: ['Honk Blast', '🪿', 'fling', '#f4791f'], sprinkle: ['Donut Spring', '🍩', 'boing', '#ff8cc6'],
  fiesta: ['Pizza Pan', '🍕', 'slam', '#ff7ab8'], sundaepen: ['Brain Freeze', '🍦', 'freeze', '#cdefff']
};
const GPC_KIND = {
  launch: { h: { dmg: 12, kb: 9, growth: 0.14, ang: 88 }, what: 'launches the pounder straight up' },
  fling: { h: { dmg: 11, kb: 10, growth: 0.15, ang: 30 }, what: 'flings the pounder far to the side' },
  freeze: { h: { dmg: 9, kb: 4, growth: 0.05, ang: 80 }, stun: 70, what: 'freezes the pounder for a moment' },
  sleep: { h: { dmg: 6, kb: 2, growth: 0.02, ang: 80 }, stun: 100, what: 'puts the pounder to sleep' },
  trap: { h: { dmg: 10, kb: 3, growth: 0.04, ang: 85 }, stun: 60, what: 'traps the pounder for a moment' },
  boing: { h: { dmg: 7, kb: 12, growth: 0.16, ang: 90 }, what: 'bounces the pounder extra high' },
  slam: { h: { dmg: 14, kb: 7, growth: 0.1, ang: -70 }, what: 'smacks the pounder down into the floor' },
  shock: { h: { dmg: 13, kb: 8, growth: 0.12, ang: 80 }, zap: true, what: 'zaps the pounder, then sends them up' }
};
const gpcOf = def => {
  const g = def && GPC[def.id];
  return g ? { name: g[0], icon: g[1], kind: g[2], col: g[3] } : { name: 'Counter', icon: '🛡️', kind: 'launch', col: (def && def.accent) || '#ffd23f' };
};
makeGpCounter = function (f) {
  const c = gpcOf(f.def);
  return { kind: 'spc', gpc2: c, t: 0, dur: 32, hit: new Set(), ctrl: false,
    update(f, t) {
      f.vx *= 0.7; if (!f.ground) f.vy = Math.min(f.vy, 1.5);
      if (t === 1) tone(1250, 0.05, 'triangle', 0.035, 300);
    }, box: () => null };
};
{ // the counter catching a Ground Pound
  const base = applyHit;
  applyHit = function (t, h, atk, dirX) {
    const a = t && t.act;
    if (gpCtrOn() && a && a.gpc2 && !a.done && a.t <= GPC_WIN && atk && atk !== t && atk.act && atk.act.gp) {
      const c = a.gpc2, K = GPC_KIND[c.kind] || GPC_KIND.launch;
      a.done = true; a.dur = a.t + 10; t.inv = Math.max(t.inv || 0, 24); t.gpcShow = { c, t: 50 };
      atk.act = null; atk.vy = 0;
      shake = Math.max(shake, 10); rumble(t, 0.5, 160);
      ring(t.x, t.y - t.h - 6, c.col, 80); burst(atk.x, atk.y - atk.h / 2, c.col, 16, 5, 4); parts.push({ life: 6, max: 6, col: '#ffffff', type: 'flash' });
      const snd = (emotesOf(t.def)[1] || [])[2]; (EMOTE_SND[snd] || EMOTE_SND.wave)(emotePitch(t.def)); sfx.boom();
      const dir = Math.sign(atk.x - t.x) || t.facing;
      if (K.zap) for (let i = 1; i <= 3; i++) later(i * 70, () => { if (!atk.dead) { atk.shakeDmg = 8; burst(atk.x, atk.y - atk.h / 2, c.col, 6, 3, 3); tone(1400, 0.05, 'sawtooth', 0.03, -600); } });
      applyHit(atk, Object.assign({}, K.h), t, dir);
      if (K.stun && !atk.dead) { atk.stun = Math.max(atk.stun || 0, K.stun); atk.gpcStuck = { c, t: K.stun }; }
      return;
    }
    return base(t, h, atk, dirX);
  };
}
{ // drawing: the fighter's own counter while it is up, the name when it works, and the stuck / frozen / sleeping pounder
  const base = drawFighter;
  drawFighter = function (f) {
    base(f);
    if (f.dead) { f.gpcShow = f.gpcStuck = null; return; }
    const a = f.act, emo = (e, x, y, s) => { cx.font = s + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(e, x, y); };
    cx.save();
    if (a && a.gpc2) {
      const c = a.gpc2, on = a.t <= GPC_WIN && !a.done, r = Math.max(26, f.w * 0.75) * (on ? 1 + Math.sin(a.t * 0.6) * 0.05 : 0.9), y = f.y - f.h * 0.55;
      cx.globalAlpha = on ? 0.9 : 0.3; cx.strokeStyle = c.col; cx.lineWidth = 5; cx.lineCap = 'round';
      cx.beginPath(); cx.arc(f.x, y, r, Math.PI * 1.1, Math.PI * 1.9); cx.stroke();
      cx.globalAlpha *= 0.3; cx.fillStyle = c.col; cx.beginPath(); cx.arc(f.x, y, r, Math.PI * 1.1, Math.PI * 1.9); cx.closePath(); cx.fill();
      cx.globalAlpha = on ? 1 : 0.4; emo(c.icon, f.x, y - r - 4 + Math.sin(a.t * 0.5) * 2, 22);
    }
    if (false && f.gpcShow && f.gpcShow.t > 0) { // the name popping up after a counter is turned off
      const S = f.gpcShow, k = S.t / 50; S.t--;
      cx.globalAlpha = Math.min(1, k * 3); cx.font = 'bold 15px "Cooper Black", Georgia, serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      const y = f.y - f.h - 46 - (1 - k) * 14;
      cx.lineWidth = 4; cx.strokeStyle = '#1d2340'; cx.strokeText(S.c.name.toUpperCase() + '!', f.x, y); cx.fillStyle = S.c.col; cx.fillText(S.c.name.toUpperCase() + '!', f.x, y);
    }
    if (f.gpcStuck && f.gpcStuck.t > 0 && f.stun > 0) {
      const S = f.gpcStuck; S.t--;
      const K = (GPC_KIND[S.c.kind] || {}), mid = f.y - f.h / 2;
      if (S.c.kind === 'freeze') { cx.globalAlpha = 0.45; cx.fillStyle = '#bfe9ff'; cx.fillRect(f.x - f.w / 2 - 6, f.y - f.h - 6, f.w + 12, f.h + 8); }
      else if (S.c.kind === 'sleep') { cx.globalAlpha = 0.9; emo('💤', f.x + 14, f.y - f.h - 10 - (frame % 40) * 0.3, 18); }
      else { cx.globalAlpha = 0.8; emo(S.c.icon, f.x, mid, Math.max(40, f.h * 1.1)); }
      void K;
    } else if (f.gpcStuck && !(f.stun > 0)) f.gpcStuck = null;
    cx.restore();
  };
}
{ // the Attack screen names each fighter's own counter
  const base = attackColHTML;
  attackColHTML = function (p) {
    const h = base(p), f = typeof plFighter === 'function' ? plFighter(p) : null;
    if (!h || !f || !cfg.gpCounter) return h;
    const c = gpcOf(f.def), K = GPC_KIND[c.kind] || GPC_KIND.launch;
    return h.replace('Press just before a Ground Pound hits you: it does nothing to you and the pounder flies straight up',
      `${c.icon} <b>${c.name}</b>: press just before a Ground Pound hits you. It does nothing to you and ${K.what}`);
  };
}

;// ==================== smash charge sparkles: white only when fully charged ====================
// While charging a smash, sparkles rise in the fighter's accent colour and turn white at full charge.
// Fighters with a white (or nearly white) accent always looked fully charged; they now charge in another colour of their own.
const whitish = col => {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(col || '').trim()); if (!m) return false;
  let h = m[1]; if (h.length === 3) h = h.split('').map(x => x + x).join('');
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return Math.min(r, g, b) > 205; // light and without much colour
};
const chargeCol = d => !whitish(d.accent) ? d.accent : !whitish(d.color) ? d.color : (d.skins && d.skins[0] && d.skins[0].dot && !whitish(d.skins[0].dot) ? d.skins[0].dot : '#f4b41a');
{
  const base = Fighter.prototype.update;
  Fighter.prototype.update = function (inp) {
    const n = parts.length, r = base.call(this, inp), a = this.act;
    if (a && a.kind === 'charge' && a.t < 60 && whitish(this.def.accent) && parts.length > n) {
      const col = chargeCol(this.def);
      for (let i = n; i < parts.length; i++) { const p = parts[i]; if (p.type === 'dot' && p.col === this.def.accent) p.col = col; }
    }
    return r;
  };
}

;// ==================== Puddles ====================
// A green-blue crochet penguin shaped like a ball, with the same big white belly and flat orange beak as Pierre,
// the same crocheted black eyes as Stitch, and a hair knot on top of her head in the same green-blue as her body.
// She loves rain and yarn: her moves use rain clouds, splashes and the yarn of her hair knot.
const PU_COL = '#3fb3a6', PU_DARK = '#2a8f86';
function drawPuddles(c, p) {
  const fs = p.run ? Math.sin(p.t * 0.33) * 5 : 0;
  const bob = p.run ? -Math.abs(Math.sin(p.t * 0.33)) * 3 : Math.sin(p.t * 0.06) * 0.8;
  ell(c, -9 + fs, -2, 7, 3, '#f28c28'); ell(c, 10 - fs, -2, 7, 3, '#f28c28');
  c.save(); c.translate(0, bob);
  if (p.run) c.rotate(Math.sin(p.t * 0.33) * 0.05);
  flipper(c, -23, -34, 0.5 + (p.air ? Math.sin(p.t * 0.45) * 0.5 : 0), 5, 11, PU_DARK);
  // the hair knot: a round crocheted bun with a little twist, the same colour as her body
  const lasso = p.anim === 'lasso';
  if (!lasso) {
    ell(c, -2, -62, 9.5, 8.5, PU_COL); crochet(c, -2, -62, 9.5, 8.5, 'rgba(10,70,65,.3)');
    c.beginPath(); c.arc(-2, -62, 5, 0.4, 4.4); c.strokeStyle = 'rgba(10,70,65,.45)'; c.lineWidth = 1.2; c.stroke();
    ell(c, -2, -54.5, 6, 2.2, PU_DARK); // where the knot is tied
  } else ell(c, -2, -57, 5, 3, PU_DARK); // the knot is unravelled for her yarn lasso
  // ball-shaped body and the big white belly, crocheted like Pierre's
  ell(c, 0, -30, 27, 28, PU_COL); crochet(c, 0, -30, 27, 28, 'rgba(10,70,65,.26)');
  ell(c, 5, -24, 19, 19, PI_WHITE); crochet(c, 5, -24, 19, 19, 'rgba(150,140,120,.28)');
  ell(c, -9, -46, 7, 4, 'rgba(255,255,255,.25)', -0.5);
  // Stitch's crocheted black eyes and Pierre's flat oval beak
  knitEye(c, 6, -42, 2.6, p); knitEye(c, 16, -42, 2.6, p);
  ell(c, 15, -34, 9, 3.6, '#f28c28'); line(c, 7, -34, 23, -34, '#c4661a', 0.8);
  flipper(c, 25, -27, p.atk ? limbAngle(p) : lasso ? -1.4 : -0.35 - Math.sin(p.t * 0.08) * 0.08, 5, 11, PU_DARK);
  c.restore();
}
function puCloud(c, w) { // a small crocheted grey-blue rain cloud
  [[-w * 0.35, 2, w * 0.32], [w * 0.32, 3, w * 0.3], [0, -3, w * 0.42]].forEach(([x, y, r]) => { ell(c, x, y, r, r * 0.8, '#9fb4c7'); crochet(c, x, y, r, r * 0.8, 'rgba(40,60,90,.25)'); });
}
const puDrop = (f, x, y, vx) => fx(f, { kind: 'raindrop', x, y, vx: vx || 0, vy: 6, g: 0.2, life: 50, r: 6, dmg: 2, kb: 1.5, growth: 0.02, ang: -80,
  drawFn(c) { c.beginPath(); c.moveTo(0, -5); c.quadraticCurveTo(4, 2, 0, 4); c.quadraticCurveTo(-4, 2, 0, -5); c.fillStyle = '#5ec8f2'; c.fill(); } });
Object.assign(SPECIALS, {
  raincloud(f) { // Rain Cloud: a little cloud floats after the nearest foe and rains on them for 4 seconds
    return { dur: 22, update(f, t) {
        if (!f.ground) f.vy = Math.min(f.vy, 2.5);
        if (t !== 8) return;
        capOwned(f, 'raincloud', 1); tone(500, 0.2, 'sine', 0.04, -150);
        fx(f, { kind: 'raincloud', x: f.x + f.facing * 20, y: f.y - 95, vx: 0, vy: 0, life: 240, r: 1, dmg: 0, kb: 0, ang: 0, hitSet: new Set(game ? game.fighters : []),
          upd(p) {
            p.vy = 0; const foes = spFoes(f).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x)), o = foes[0];
            if (o) { p.x += Math.max(-2.4, Math.min(2.4, (o.x - p.x) * 0.05)); p.y += ((o.y - o.h - 70) - p.y) * 0.04; }
            if (p.life % 14 === 0) puDrop(f, p.x + (Math.random() - 0.5) * 30, p.y + 10, 0);
          },
          drawFn(c, p) { if (p.life < 50 && frame % 10 < 5) c.globalAlpha = 0.5; puCloud(c, 46); } });
      }, box: () => null, ctrl: true, cool: 80 };
  }
});
RANGED.add('raincloud');
UPS.geyser = function (f) { // Splash Geyser: a water geyser shoots her up and keeps spouting for 2 seconds. Anyone in it gets pushed up
  return { dur: 30, update(f, t) {
      if (t !== 3) return;
      f.vy = -13.5; tone(300, 0.4, 'sine', 0.05, 600); noise(0.3, 0.1, 2000);
      const cd = new Map(), x0 = f.x, y0 = f.y + 4;
      fx(f, { kind: 'geyser', x: x0, y: y0, vx: 0, vy: 0, life: 120, r: 1, dmg: 0, kb: 0, ang: 0, hitSet: new Set(game ? game.fighters : []),
        upd(p) {
          p.x = x0; p.y = y0; p.vx = p.vy = 0;
          for (const o of (game ? game.fighters : [])) {
            if (o.dead || o.grabbedBy || Math.abs(o.x - x0) > 24 || o.y < y0 - 170 || o.y > y0 + 4) continue;
            o.vy = Math.min(o.vy, -6.5);
            if (o !== f && (cd.get(o) || 0) < frame) { cd.set(o, frame + 45); applyHit(o, { dmg: 3, kb: 4, growth: 0.04, ang: 90 }, f, 1); }
          }
          if (frame % 3 === 0) parts.push({ x: x0 + (Math.random() - 0.5) * 30, y: y0 - 160 * Math.random(), vx: (Math.random() - 0.5) * 2, vy: -3, life: 16, max: 16, col: '#bfefff', size: 3, type: 'dot' });
        },
        drawFn(c, p) {
          const k = Math.min(1, (120 - p.life) / 6) * Math.min(1, p.life / 15), H = 170 * k;
          c.globalAlpha = 0.55; c.fillStyle = lg(c, -18, 0, 18, 0, [[0, '#5ec8f2'], [0.5, '#d6f6ff'], [1, '#5ec8f2']]);
          c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-18 + Math.sin(frame * 0.3) * 3, -H / 2, -10, -H); c.lineTo(10, -H); c.quadraticCurveTo(18 + Math.sin(frame * 0.3 + 1) * 3, -H / 2, 14, 0); c.closePath(); c.fill();
          c.globalAlpha = 0.8; ell(c, 0, -H, 16, 6, '#ffffff');
        } });
    }, box: () => null, ctrl: true };
};
SIDE_SPC.puddles = { name: 'Yarn Lasso', desc: 'Unravels her hair knot and lassos the first foe in front of her, swings them over her head and slams them down behind her', make(f) {
  return { dur: 44, anim: 'lasso', update(f, t) {
      f.vx *= 0.75; if (!f.ground) f.vy = Math.min(f.vy, 1.2);
      if (t === 6) tone(700, 0.15, 'triangle', 0.035, -300);
      if (t >= 6 && t < 16 && !this.cap) {
        this.reach = (t - 5) * 16; this.tip = { x: f.x + f.facing * (20 + this.reach), y: f.y - 32 };
        const o = spFoes(f).find(o => !o.grabbedBy && Math.abs(o.x - this.tip.x) < o.w / 2 + 10 && Math.abs((o.y - o.h / 2) - this.tip.y) < o.h / 2 + 14);
        if (o) { this.cap = o; this.capT = t; tone(1000, 0.08, 'square', 0.03); }
      }
      if (t === 16 && !this.cap) this.dur = 26; // missed: reel the yarn back in
      const o = this.cap;
      if (o && !o.dead && t <= 34) {
        const k = Math.min(1, (t - this.capT) / (34 - this.capT)), th = k * Math.PI, R = 74;
        o.x = f.x + f.facing * Math.cos(th) * R; o.y = f.y - 20 - Math.sin(th) * R + o.h / 2;
        o.vx = o.vy = 0; o.hitstun = Math.max(o.hitstun || 0, 4); this.tip = { x: o.x, y: o.y - o.h / 2 };
        if (t === 34) { tone(160, 0.25, 'square', 0.06, -60); shake = Math.max(shake, 7); burst(o.x, o.y, PU_COL, 12, 4, 4); o.hitstun = 0; applyHit(o, { dmg: 12, kb: 7.5, growth: 0.12, ang: -40 }, f, -f.facing); this.cap = null; this.tip = null; }
      }
      if (!o && t >= 16) { const r = Math.max(0, (this.reach || 0) - (t - 15) * 18); this.reach = r; this.tip = r > 0 ? { x: f.x + f.facing * (20 + r), y: f.y - 32 } : null; }
    }, box: () => null, ctrl: false, cool: 40 };
} };
DOWN_SPC.puddles = { name: 'Soggy Shake', desc: 'Shakes herself dry like a wet dog: foes close by get soaked. Soaked foes are heavy for 4 seconds, so they fall faster and jump lower', make(f) {
  return { dur: 30, update(f, t) {
      f.vx *= 0.6; if (!f.ground) f.vy = Math.min(f.vy, 1.5);
      if (t >= 6 && t < 20) { f.squash = 1 + Math.sin(t * 1.6) * 0.08; if (t % 2 === 0) for (let s of [-1, 1]) parts.push({ x: f.x + s * 20, y: f.y - 30 - Math.random() * 20, vx: s * (3 + Math.random() * 3), vy: -2 - Math.random() * 2, life: 22, max: 22, col: '#5ec8f2', size: 3, type: 'dot' }); }
      if (t === 6) noise(0.35, 0.08, 2500);
      if (t === 12) for (const o of spFoes(f)) {
        if (Math.abs(o.x - f.x) > 80 || Math.abs(o.y - f.y) > 70) continue;
        if (o.shielding) continue;
        applyHit(o, { dmg: 6, kb: 4, growth: 0.04, ang: 45 }, f, Math.sign(o.x - f.x) || f.facing);
        o.soakT = 240; floatText(o.x, o.y - o.h - 26, 'Soaked!', '#5ec8f2');
      }
    }, box: () => null, ctrl: false, cool: 50 };
} };
if (typeof SPC_DESC !== 'undefined') SPC_DESC.raincloud = 'A little rain cloud floats after the nearest foe and rains on them for 4 seconds. One cloud at a time';
{ // soaked fighters are heavy and drip
  const base = Fighter.prototype.update;
  Fighter.prototype.update = function (inp) {
    const r = base.call(this, inp);
    if (this.soakT > 0) {
      if (this.dead) this.soakT = 0;
      else { this.soakT--; if (!this.ground && !this.grabbedBy) this.vy += this.vy < 0 ? 0.45 : 0.25;
        if (frame % 8 === 0) parts.push({ x: this.x + (Math.random() - 0.5) * this.w, y: this.y - this.h * Math.random(), vx: 0, vy: 2, life: 18, max: 18, col: '#5ec8f2', size: 2.5, type: 'dot' }); }
    }
    return r;
  };
}
{ // the yarn of the lasso, and a little cloud over soaked fighters
  const base = drawFighter;
  drawFighter = function (f) {
    base(f);
    if (f.dead) return;
    const a = f.act;
    if (a && a.anim === 'lasso' && a.tip) {
      const hx = f.x - 2 * f.facing, hy = f.y - 58;
      cx.save(); cx.strokeStyle = PU_COL; cx.lineWidth = 3; cx.lineCap = 'round';
      cx.beginPath(); cx.moveTo(hx, hy); cx.quadraticCurveTo((hx + a.tip.x) / 2, Math.min(hy, a.tip.y) - 24, a.tip.x, a.tip.y); cx.stroke();
      cx.strokeStyle = 'rgba(10,70,65,.4)'; cx.lineWidth = 1; cx.setLineDash([3, 3]); cx.stroke(); cx.setLineDash([]);
      cx.beginPath(); cx.arc(a.tip.x, a.tip.y, a.cap ? 14 : 7, 0, Math.PI * 2); cx.strokeStyle = PU_COL; cx.lineWidth = 2.5; cx.stroke();
      cx.restore();
    }
    if (f.soakT > 0) { cx.save(); cx.globalAlpha = Math.min(1, f.soakT / 40) * 0.85; cx.translate(f.x, f.y - f.h - 18); puCloud(cx, 26); cx.restore(); }
  };
}
const PUDDLES = { id: 'puddles', name: 'Puddles', tag: "Pierre's rainy-day friend. Jumps in every puddle she sees.", color: PU_COL, accent: '#5ec8f2', draw: drawPuddles, dotColor: PU_COL,
  w: 46, h: 60, weight: 1.05, speed: 4.8, airSpeed: 4.7, jump: 13.2, airJumps: 1, fall: 0.62,
  special: 'raincloud', upSpecial: 'geyser', specialName: 'Rain Cloud', upName: 'Splash Geyser', upDesc: 'A water geyser shoots her up and keeps spouting for 2 seconds. Anyone who stands in it gets pushed up, foes too', jabName: 'Flipper Pat', sideName: 'Bun Bonk',
  stats: { power: 3, speed: 2, weight: 4 },
  atk: { fwd: A(28, -30, 40, 32, 6, 4.5, 0.1, 40, 3, 3, 9), side: A(38, -30, 54, 34, 10, 6.5, 0.13, 35, 7, 4, 14), up: A(0, -72, 52, 34, 8, 6, 0.11, 88, 4, 4, 11), down: A(2, -2, 46, 30, 8, 5, 0.1, -72, 5, 5, 12, true) },
  skins: [{ name: 'Classic', f: 'none', dot: PU_COL }, { name: 'Storm', f: 'saturate(.5) brightness(.85)', dot: '#6f8a8e' }, { name: 'Lagoon', f: 'hue-rotate(25deg) saturate(1.3)', dot: '#2fa6d6' }, { name: 'Lily Pad', f: 'hue-rotate(-50deg)', dot: '#6cc04a' }] };
{
  const ri = CHARS.findIndex(c => c.id === 'random');
  if (ri >= 0) {
    CHARS.splice(ri, 0, PUDDLES);
    if (typeof sel !== 'undefined') ['pick', 'cur'].forEach(k => { if (sel[k]) sel[k] = sel[k].map(v => v >= ri ? v + 1 : v); });
  } else CHARS.push(PUDDLES);
  if (typeof buildRoster === 'function' && $('roster') && $('roster').children.length) buildRoster();
}
if (typeof FS_LIST !== 'undefined') FS_LIST.puddles = { type: 'rain', name: 'Thunderstorm', desc: 'A huge storm cloud covers the stage and big raindrops pour down everywhere', c1: PU_COL, c2: '#5ec8f2', icon: '💧', n: 18 };
if (typeof VICTORY !== 'undefined') VICTORY.puddles = { in: 'dropIn', loop: 'hop', hit: [[40, 'up']], beat: [70, 'spc'], rain: ['💧', '☔', '🌈'], fx: 'sparkle', snd: 'giggle', quote: 'Splish splash, I won!' };
if (!FIGHTER_EMOTES.puddles) FIGHTER_EMOTES.puddles = [['☔', 'Rainy day!', 'sparkle'], ['💦', 'Splish splash!', 'haha'], ['😤', "Don't touch my bun!", 'angry'], ['🌈', 'After rain comes a rainbow', 'wave']];
GPC.puddles = ['Puddle Jump', '💦', 'boing', PU_COL];

;// ==================== Eierwarmio's new look: a very small traffic cone ====================
// Grey and shaped like a little traffic cone with a round head, no feet (so he hops when he walks),
// two black eyes, a small dark orange beak, and a fish held between his body and his right flipper.
function drawEierwarmio(c, p) {
  const G = '#8d939b', GL = '#b4b9bf', GD = '#5f656d';
  const hop = p.run ? Math.abs(Math.sin(p.t * 0.33)) : 0;
  const bob = p.run ? -hop * 5 : Math.sin(p.t * 0.06) * 0.6;
  c.save(); c.translate(0, bob);
  if (p.run) c.rotate(Math.sin(p.t * 0.33) * 0.06);
  // the back (left) flipper
  flipper(c, -11, -24, 0.55 + (p.air ? Math.sin(p.t * 0.45) * 0.5 : 0), 3.6, 9, GD);
  // the cone body, wide at the bottom and narrowing up into a round head
  c.fillStyle = lg(c, -16, 0, 16, 0, [[0, GD], [0.45, G], [1, GL]]);
  c.beginPath(); c.moveTo(-16, 0); c.quadraticCurveTo(0, 3, 16, 0); c.lineTo(8, -34); c.lineTo(-8, -34); c.closePath(); c.fill();
  c.beginPath(); c.arc(1, -39, 11, 0, Math.PI * 2); c.fill();
  // two black eyes and a small dark orange beak
  if (p.hurt) { eye(c, 0.5, -41, 1.9, p); eye(c, 6.5, -41, 1.9, p); }
  else if (((p.t + 40) % 170) < 6) { line(c, -1, -41, 2, -41, '#111', 1.2); line(c, 5, -41, 8, -41, '#111', 1.2); }
  else { [0.5, 6.5].forEach(x => { ell(c, x, -41, 1.7, 2.1, '#111'); ell(c, x - 0.5, -41.8, 0.55, 0.55, '#fff'); }); }
  poly(c, [[7, -37.5], [12.5, -36], [7, -34.5]], '#c4561a');
  // the fish, tucked between his body and his right flipper
  c.save(); c.translate(14, -21); c.rotate(-0.35 + Math.sin(p.t * 0.15) * 0.05);
  poly(c, [[-9, 0], [-14, -4], [-14, 4]], '#5f9fd0'); // tail
  ell(c, 0, 0, 10, 4.2, '#7cb8e6'); ell(c, 1, 1.4, 7, 2, '#c9e6fa');
  ell(c, 6.5, -0.8, 0.9, 0.9, '#111');
  c.restore();
  // the front (right) flipper, holding the fish against him (it swings free when he attacks)
  flipper(c, 11, -27, p.atk ? limbAngle(p) : -0.45 + Math.sin(p.t * 0.08) * 0.05, 3.8, 9.5, G);
  c.restore();
}
{
  const d = CHARS.find(c => c.id === 'eierwarmio');
  if (d) {
    d.draw = drawEierwarmio; // the old picture is no longer used
    d.h = Math.min(d.h || 52, 52); d.w = Math.min(d.w || 36, 36); // a very small cone
    if (typeof portraitCache !== 'undefined' && portraitCache && portraitCache.clear) portraitCache.clear();
    if (typeof buildRoster === 'function' && $('roster') && $('roster').children.length) buildRoster();
  }
}

;// ==================== 7 and 8 players, the Extra Large stage, and names for controllers ====================
// ----- fighter select with 7 or 8 fighters: the panels go in two rows of four -----
{
  const st = document.createElement('style');
  st.textContent = `
.slots.tons{grid-template-columns:repeat(4,minmax(0,1fr)) auto!important}
.slots.tons #slotBtns{grid-column:5;grid-row:1 / span 2}
.slots.tons .sStats{display:none}
.card .cur.c7,.card .cur.c8{top:50%;bottom:auto;transform:translateY(-50%)}
.card .cur.c7{left:-8px;background:${PCOL[6]}}.card .cur.c8{right:-8px;background:${PCOL[7]}}
.tpRow .tpRn{padding:2px 6px}
#tPlayers .tpRow{font-size:11.5px}`;
  document.head.appendChild(st);
  const base = plLayout;
  plLayout = function () { base(); document.querySelector('#select .slots').classList.toggle('tons', plN() > 6); };
  plLayout();
}
// ----- stage select: an Extra Large size for 7 or 8 players, with extra ledges -----
STAGE_SIZES.xl = { f: 2.3, label: 'Extra Large', who: '7–8 players' };
{
  const base = sizedStage;
  sizedStage = function (s, size) {
    if (size !== 'xl') return base(s, size);
    const r = base(s, 'xl'), m = r.main, w = 150, top = Math.min(...s.plats.map(p => p.y), m.y - 120);
    const extra = [
      { x1: m.x1 + 50, x2: m.x1 + 50 + w, y: top + 10 }, { x1: m.x2 - 50 - w, x2: m.x2 - 50, y: top + 10 }, // high ledges near both ends
      { x1: m.x1 + 230, x2: m.x1 + 230 + w, y: m.y - 110 }, { x1: m.x2 - 230 - w, x2: m.x2 - 230, y: m.y - 110 } // low ones in between
    ];
    r.plats = r.plats.concat(extra); r.all = [m, ...r.plats];
    return r;
  };
}
if (typeof renderSizeChips === 'function') renderSizeChips();
{ // with 7 or 8 fighters the stage starts on Extra Large (you can still pick another size)
  const base = openStages;
  openStages = function () {
    const r = base.apply(this, arguments);
    if (plN() >= 7 && cfg.stageSize !== 'xl') { cfg.stageSize = 'xl'; renderSizeChips(); toast(`${plN()} fighters: the stage is set to Extra Large`); }
    return r;
  };
}
// ----- names for controllers -----
// Give a controller a name in the Players box on the start screen (✏️ next to it). It is remembered in this
// browser and shown everywhere the controller is mentioned, also the next time it connects.
// The browser only tells the game the kind of controller and the order it was connected in, so two controllers
// of the same kind are told apart by that order: connect them in the same order next time to get the same names.
const PN_KEY = 'mpc_padnames';
let PN = {}; try { PN = JSON.parse(localStorage.getItem(PN_KEY)) || {}; } catch (e) { }
const pnKey = g => (g.id || '?') + '#' + g.index;
const pnRaw = padName;
padName = function (g) { const b = pnRaw(g), n = g && PN[pnKey(g)]; return n ? `${n} (${b})` : b; };
padFam = function (gp) { // reads the real kind of controller, not the name it was given
  if (!gp) return null;
  const n = pnRaw(gp);
  if (/dualshock/i.test(n)) return 'ps4';
  if (/playstation|dualsense|\bPS\b/i.test(n)) return 'ps';
  if (/xbox/i.test(n)) return 'xb';
  return 'nin';
};
function pnRename(g) {
  const old = PN[pnKey(g)] || '';
  const v = prompt(`Name this controller (${pnRaw(g)}). Leave it empty to remove the name.`, old);
  if (v === null) return;
  const nm = v.trim().slice(0, 16);
  if (nm) PN[pnKey(g)] = nm; else delete PN[pnKey(g)];
  try { localStorage.setItem(PN_KEY, JSON.stringify(PN)); } catch (e) { }
  toast(nm ? `This controller is now called "${nm}"` : 'The controller name is removed');
  tpRender(); if (typeof renderCtrlPick === 'function') renderCtrlPick();
}
{ // a ✏️ button next to every connected controller in the Players box
  const base = tpRender;
  tpRender = function () {
    base();
    document.querySelectorAll('#tPlayers .tpRow').forEach(r => {
      const i = +r.dataset.i, g = i < PL.n && tpType(i) === 'pad' ? (i < 2 ? padFor(i, padList()) : plPadOf(i)) : null;
      let b = r.querySelector('.tpRn');
      if (!g) { if (b) b.remove(); return; }
      if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'chip tpRn'; b.textContent = '✏️'; r.querySelector('.opts').appendChild(b); }
      b.dataset.g = g.index; b.title = PN[pnKey(g)] ? `Rename "${PN[pnKey(g)]}"` : 'Give this controller a name';
    });
  };
  $('tPlayers').addEventListener('click', e => {
    const b = e.target.closest('.tpRn'); if (!b) return;
    e.stopImmediatePropagation(); e.preventDefault();
    const g = padList().find(x => x.index === +b.dataset.g); if (g) pnRename(g);
  }, true);
  tpRender();
}

// ----- Arcade: an options screen before the ladder starts -----
// Main menu → Arcade → options (the same options as stage select: stage size, music, Final Smash, Ground Pound ...)
// → pick your fighter → 8 fights. It is the stage select screen with the stages hidden, so every option, key and
// controller button works exactly like there. The stage size and music you pick are used for every arcade round
// (with "Stage theme" the final round still gets its own boss song).
ARC.opts = false; ARC.optSize = null; ARC.optMusic = null;
{
  const st = document.createElement('style');
  st.textContent = `#arcOptHead{display:none}
#stages.arcOpts{background:rgba(255,246,230,.6)}
#stages.arcOpts.on{justify-content:center}
#stages.arcOpts .stTop{flex-direction:column;align-items:center;gap:16px}
#stages.arcOpts .stOpts{align-items:center}
#stages.arcOpts .stInfo{display:block;text-align:center;max-width:min(620px,92vw)}
#stages.arcOpts .stInfo>:not(#arcOptHead),#stages.arcOpts .stBottom,#stages.arcOpts #btnStageRandom,#stages.arcOpts #btnStageGo{display:none!important}
#stages.arcOpts #arcOptHead{display:block}
#arcOptHead h2{font-family:var(--display);font-weight:normal;font-size:clamp(30px,7vh,58px);line-height:.95;margin:4px 0 6px;color:#2a6fdb}
#arcOptHead p{margin:0;font-weight:700;font-size:clamp(13px,2vh,16px);opacity:.8}
#btnArcGo{display:none}#stages.arcOpts #btnArcGo{display:inline-block}`;
  document.head.appendChild(st);
  const head = document.createElement('div'); head.id = 'arcOptHead';
  head.innerHTML = '<div class="kicker">Arcade · 8 fights in a row</div><h2>Options</h2>' +
    '<p>Set up your run, then choose your fighter. The stage size and music are used for every round.</p>' +
    '<p class="arcKeys" style="margin-top:6px;font-size:13px"></p>';
  document.querySelector('#stages .stInfo').appendChild(head);
  const go = document.createElement('button'); go.className = 'red'; go.id = 'btnArcGo'; go.innerHTML = 'Choose fighter <kbd>F</kbd>';
  document.querySelector('#stages .stOpts .actions').appendChild(go);
  go.onclick = () => arcOptsGo();
}
function arcOptsKeys() {
  const el = document.querySelector('#arcOptHead .arcKeys'); if (!el) return;
  el.innerHTML = (PAD.use[0] || PAD.use[1])
    ? 'Controller: push up to reach the options · <kbd>A</kbd> choose fighter · <kbd>B</kbd> main menu'
    : '<kbd>F</kbd> / <kbd>Enter</kbd> choose fighter · <kbd>G</kbd> main menu · <kbd>1</kbd> music · <kbd>2</kbd> stage size';
}
const arcOpen0 = arcOpen;
function arcOptsOpen() {
  cfg.mode = 'bot'; game = null; arcEnd();
  if (typeof NAV !== 'undefined' && NAV.opts) { NAV.opts = false; document.body.classList.remove('padOpts'); }
  flowStages0(); // the stage select screen (shows 'stages')
  ARC.opts = true; $('stages').classList.add('arcOpts'); arcOptsKeys();
}
function arcOptsGo() {
  if (!ARC.opts) return;
  closeMusic();
  ARC.optSize = cfg.stageSize; ARC.optMusic = sel.music;
  sfx.count(true);
  arcOpen0(); // fighter select, only Player 1 picks
}
arcOpen = arcOptsOpen; // the Arcade ticket and the 3 key on the main menu open the options first
{ // leaving the screen ends options mode
  const base = show;
  show = function (id) { if (id !== 'stages' && ARC.opts) { ARC.opts = false; $('stages').classList.remove('arcOpts'); } return base(id); };
}
{ // keys on the options screen: no browsing stages; F / Enter / Space goes on to fighter select
  const base = onMenuKey;
  const GO = ['KeyF', 'Enter', 'Space', 'KeyK', 'Numpad1', 'Period'], BROWSE = ['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight', 'KeyR'];
  onMenuKey = function (code) {
    if (scr === 'stages' && ARC.opts && !musicOpen && !(typeof settingsOpen === 'function' && settingsOpen())) {
      if (GO.includes(code)) return arcOptsGo();
      if (BROWSE.includes(code)) return;
    }
    base(code);
  };
}
{ // anything that would pick a stage goes on to fighter select instead
  const base = pickStage;
  pickStage = function () { if (ARC.opts) return arcOptsGo(); return base.apply(this, arguments); };
}
{ // B on the arcade fighter select (nothing locked in) goes back to the options
  const base = selectToMenu;
  selectToMenu = function () { if (ARC.picking) { tone(440, 0.06, 'triangle', 0.04); return arcOptsOpen(); } return base.apply(this, arguments); };
}
{ // every arcade round uses the chosen stage size ...
  const base = sizedStage;
  sizedStage = function (s, size) { if (ARC.on && ARC.optSize && scr !== 'stages') size = ARC.optSize; return base(s, size); };
}
{ // ... and the chosen music ("Stage theme" keeps each stage's song and the boss song)
  let starting = false;
  const play = Music.play;
  Music.play = function (id) { if (starting && ARC.optMusic && ARC.optMusic !== 'auto') id = ARC.optMusic; return play.call(this, id); };
  const base = startMatch;
  startMatch = function () {
    if (!ARC.on) return base.apply(this, arguments);
    starting = true;
    try { return base.apply(this, arguments); } finally { starting = false; }
  };
  $('btnRematch').onclick = () => startMatch();
}

// ----- TKG: Eerweer and Koeguy are left out of fighter select, unless the TKG button (top left) is switched on -----
// They stay in the game (Koeguy is still the Arcade boss); only their cards are hidden and skipped. The choice is remembered.
const TKG_IDS = ['eerweer', 'koeguy'];
let TKG = localStorage.getItem('mpc_tkg') === '1';
const tkgHid = i => !TKG && !!CHARS[i] && TKG_IDS.includes(CHARS[i].id);
const tkgVis = () => CHARS.map((c, i) => i).filter(i => !tkgHid(i));
{
  const st = document.createElement('style');
  st.textContent = '.roster .card.tkgOff{display:none!important}' +
    '#btnTKG{font-family:var(--display);font-size:16px;padding:5px 14px;margin-right:12px;flex:none}#btnTKG.on{background:var(--red);color:#fff}' +
    '#select .sHead{justify-content:flex-start}#select .sHead .actions{margin-left:auto}';
  document.head.appendChild(st);
  const b = document.createElement('button'); b.id = 'btnTKG'; b.type = 'button'; b.className = 'chip';
  b.title = 'Show or hide Eerweer and Koeguy';
  document.querySelector('#select .sHead').prepend(b);
  b.onclick = () => { ac(); tkgSet(!TKG); };
}
function tkgFix() { // cursors that aren't locked in never stay on a hidden card
  sel.cur.forEach((v, s) => { if (tkgHid(v) && !sel.ready[s]) { sel.cur[s] = 0; sel.skin[s] = 0; } });
}
function tkgApply() {
  const b = $('btnTKG'); b.textContent = 'TKG ' + (TKG ? 'on' : 'off'); b.classList.toggle('on', TKG);
  document.querySelectorAll('#roster .card').forEach((el, i) => el.classList.toggle('tkgOff', tkgHid(i)));
}
function tkgSet(on) {
  TKG = on; try { localStorage.setItem('mpc_tkg', on ? '1' : '0'); } catch (e) { }
  tone(on ? 760 : 520, 0.07, 'triangle', 0.05);
  tkgFix(); tkgApply(); layoutRoster(); refreshSelect();
  toast(on ? 'Eerweer and Koeguy are in fighter select' : 'Eerweer and Koeguy are hidden');
}
{ const base = buildRoster; buildRoster = function () { base.apply(this, arguments); tkgApply(); }; }
{ const base = refreshSelect; refreshSelect = function () { tkgApply(); return base.apply(this, arguments); }; }
{ const base = openSelect; openSelect = function () { tkgFix(); const r = base.apply(this, arguments); tkgApply(); return r; }; }
{ // the grid size only counts the cards you can see
  const base = layoutRoster;
  layoutRoster = function () {
    const r = $('roster'); if (!r) return base.apply(this, arguments);
    const gone = [...r.children].filter(el => el.classList.contains('tkgOff')).map(el => [el, el.nextSibling]);
    gone.forEach(([el]) => el.remove());
    try { return base.apply(this, arguments); }
    finally { for (let k = gone.length - 1; k >= 0; k--) r.insertBefore(gone[k][0], gone[k][1]); }
  };
}
{ // left / right skip the hidden cards
  const base = moveCur;
  moveCur = function (s, d) {
    base(s, d);
    for (let n = 0; n < CHARS.length && tkgHid(sel.cur[s]); n++) base(s, d > 0 ? 1 : -1);
  };
}
{ // up / down move a row of the cards you can see
  const base = rosterRow;
  rosterRow = function (p, dir) {
    const before = sel.cur.slice();
    base(p, dir);
    const s = sel.cur.findIndex((v, k) => v !== before[k]);
    if (s < 0 || TKG) return;
    const vis = tkgVis(), r = $('roster'), cols = Math.max(1, +(r && r.dataset.cols) || 1), from = vis.indexOf(before[s]);
    if (from < 0) return;
    let to = from + dir * cols;
    if (to >= vis.length) to = Math.floor(from / cols) < Math.floor((vis.length - 1) / cols) ? vis.length - 1 : from;
    if (to < 0) to = from;
    sel.cur[s] = vis[to]; refreshSelect();
  };
}
{ // the Random card doesn't pick them while they are hidden
  const base = lock;
  lock = function (s) {
    if (TKG || !CHARS[sel.cur[s]] || CHARS[sel.cur[s]].id !== 'random') return base.apply(this, arguments);
    const hid = CHARS.filter(c => TKG_IDS.includes(c.id)), old = hid.map(c => c.lock);
    hid.forEach(c => { c.lock = { key: '__tkg_hidden', text: '' }; });
    try { return base.apply(this, arguments); } finally { hid.forEach((c, k) => { c.lock = old[k]; }); }
  };
}
tkgApply();

// ----- fighter select: Puddles stands next to the rest of Pierre's crew (right after Pierre, Stitch and Pitaya) -----
{
  const CREW = ['pierre', 'stitch', 'pitaya'];
  const from = CHARS.findIndex(c => c.id === 'puddles');
  if (from >= 0) {
    const ids = k => (sel[k] || []).map(v => CHARS[v] ? CHARS[v].id : null); // remember picks by fighter, not by place
    const keep = { pick: ids('pick'), cur: ids('cur') };
    const [pu] = CHARS.splice(from, 1);
    let to = -1; CHARS.forEach((c, i) => { if (CREW.includes(c.id)) to = i; });
    CHARS.splice(to >= 0 ? to + 1 : from, 0, pu);
    ['pick', 'cur'].forEach(k => { if (sel[k]) sel[k] = sel[k].map((v, s) => { const i = CHARS.findIndex(c => c.id === keep[k][s]); return i >= 0 ? i : v; }); });
    if ($('roster') && $('roster').children.length) { buildRoster(); if (scr === 'select') refreshSelect(); }
  }
}

// ----- Gale's new look: a penguin shaped like an 8 -----
// A round head on a slightly oval lower body, white belly and face, blue eyes with big black pupils,
// a glittery orange beak and feet, and a glittery red christmas beanie with a white glitter ball on top
// and two more hanging down from the sides, like apples on a tree.
function galeGlitter(c, x, y, rx, ry, n, t, col) { // little twinkling sparkles spread over an oval
  for (let k = 0; k < n; k++) {
    const a = k * 2.399, r = Math.sqrt((k + 0.5) / n), px = x + Math.cos(a) * rx * r * 0.9, py = y + Math.sin(a) * ry * r * 0.9;
    const tw = 0.5 + 0.5 * Math.sin(t * 0.18 + k * 2.1);
    c.globalAlpha = 0.35 + tw * 0.65; ell(c, px, py, 0.5 + tw * 0.6, 0.5 + tw * 0.6, col || '#ffffff');
    if (tw > 0.85) { line(c, px - 1.8, py, px + 1.8, py, col || '#ffffff', 0.5); line(c, px, py - 1.8, px, py + 1.8, col || '#ffffff', 0.5); }
  }
  c.globalAlpha = 1;
}
function galeOrange(c, y1, y2) { const g = c.createLinearGradient(0, y1, 0, y2); g.addColorStop(0, '#ffb347'); g.addColorStop(1, '#f07d12'); return g; }
function galeBall(c, x, y, r, t, k) { // a white glitter ball
  ell(c, x, y, r, r, '#ffffff'); ell(c, x + r * 0.2, y + r * 0.25, r * 0.75, r * 0.7, '#e8edf5');
  galeGlitter(c, x, y, r, r, 5, t + k * 13, '#bfd7ff'); ell(c, x - r * 0.35, y - r * 0.35, r * 0.28, r * 0.28, '#ffffff');
}
function drawGale8(c, p) {
  const t = p.t, fs = p.run ? Math.sin(t * 0.35) * 5 : 0;
  const bob = p.run ? -Math.abs(Math.sin(t * 0.35)) * 3 : Math.sin(t * 0.06 + 1) * 0.8;
  const K = '#23263a', KD = '#171928';
  // glittery orange penguin feet
  [[-7 + fs], [9 - fs]].forEach(([x]) => { ell(c, x, -3, 8, 3.6, galeOrange(c, -6, 0)); galeGlitter(c, x, -3, 7, 3, 4, t + x, '#fff3c4'); });
  c.save(); c.translate(0, bob);
  if (p.run) c.rotate(Math.sin(t * 0.35) * 0.04);
  // back flipper
  flipper(c, -16, -28, 0.45 + (p.air ? Math.sin(t * 0.45) * 0.5 : 0), 4.5, 11, KD);
  // the 8: a slightly oval lower body and a round head on top
  ell(c, 0, -20, 19, 17, K);
  ell(c, 2, -46, 14, 14, K);
  // white belly and white face
  ell(c, 5, -19, 13, 13.5, '#ffffff');
  ell(c, 6, -45, 10, 10.5, '#ffffff');
  ell(c, -7, -26, 5, 3, 'rgba(255,255,255,.12)', -0.5);
  // blue eyes with big black pupils
  if (p.hurt) { eye(c, 2.5, -46.5, 3, p); eye(c, 10, -46.5, 3, p); }
  else if (((t + 100) % 190) < 6) { line(c, 0, -46.5, 5, -46.5, '#111', 1.5); line(c, 7.5, -46.5, 12.5, -46.5, '#111', 1.5); }
  else [[2.5, -46.5], [10, -46.5]].forEach(([x, y]) => {
    ell(c, x, y, 3.4, 3.8, '#2f80ed'); ell(c, x + 0.5, y + 0.2, 2.3, 2.6, '#0d0d12');
    ell(c, x - 0.4, y - 1.2, 0.8, 0.8, '#ffffff');
  });
  // glittery orange beak, the same as his feet
  c.beginPath(); c.moveTo(13, -45); c.quadraticCurveTo(22, -43, 23, -41.5); c.quadraticCurveTo(18, -39, 13, -39.5); c.closePath();
  c.fillStyle = galeOrange(c, -45, -39); c.fill(); galeGlitter(c, 17, -42, 4, 1.8, 3, t + 7, '#fff3c4');
  // his game controller, held in front of his belly (put away while attacking or getting hit)
  const pad = !p.atk && !p.hurt;
  if (pad) {
    c.fillStyle = '#5c6178'; c.beginPath(); c.roundRect(5, -27, 20, 10, 5); c.fill();
    ell(c, 20, -23, 1.6, 1.6, '#ff4d6d'); ell(c, 17, -20, 1.6, 1.6, '#4cc9f0'); line(c, 8, -22, 12, -22, '#d9dbe8', 1.6); line(c, 10, -24, 10, -20, '#d9dbe8', 1.6);
  }
  // front flipper
  flipper(c, 14, -30, p.atk || p.hurt || p.air ? limbAngle(p) : pad ? -0.9 + Math.sin(t * 0.3) * 0.06 : -0.35 - Math.sin(t * 0.08) * 0.08, 4.5, 11, KD);
  // the red glittery christmas beanie, sitting a little higher so his eyes stay free
  const sw = Math.sin(t * 0.09) * 0.12 + (p.run ? Math.sin(t * 0.35) * 0.15 : 0) + (p.air ? -0.2 : 0);
  [[-12, -53], [17, -53]].forEach(([x, y], k) => { // two glitter balls hanging down from the sides, like apples on a tree
    const a = sw + (k ? 0.05 : -0.05), bx = x + Math.sin(a) * 9, by = y + Math.cos(a) * 9;
    line(c, x, y, bx, by, '#b3122a', 1.2); galeBall(c, bx, by + 2.6, 3, t, k + 1);
  });
  c.beginPath(); c.moveTo(-13, -54); c.bezierCurveTo(-13, -69, 17, -69, 17, -54); c.closePath();
  c.fillStyle = (() => { const g = c.createLinearGradient(0, -67, 0, -54); g.addColorStop(0, '#ff3b4e'); g.addColorStop(1, '#c8102e'); return g; })(); c.fill();
  c.save(); c.clip(); galeGlitter(c, 2, -60, 15, 7, 14, t, '#ffd6dc'); c.restore();
  // the folded rim
  c.fillStyle = '#b3122a'; c.beginPath(); c.roundRect(-14.5, -57, 33, 5, 2.5); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 0.7;
  for (let x = -12; x <= 16; x += 3) { c.beginPath(); c.moveTo(x, -56.5); c.lineTo(x, -52.5); c.stroke(); }
  galeGlitter(c, 2, -54.5, 15, 2, 6, t + 31, '#ffd6dc');
  galeBall(c, 2, -68, 4.2, t, 0); // the glitter ball on top
  c.restore();
}
{ const d = CHARS.find(c => c.id === 'gale'); if (d) d.draw = fixSprite(drawGale8); }
if (typeof buildRoster === 'function' && $('roster') && $('roster').children.length) buildRoster();

;// ==================== Slaapiwi ====================
// A sleeping mask with a penguin face. It is flat, so its elastic strap goes down to the floor on both sides and
// keeps it standing up. Black dot eyes divided by a black stripe like Nono's, pink blush at the bottom left and right,
// and a flat yellow oval beak inside a black oval. Everything he does is about sleep.
const SW_K = '#1b1d2b', SW_FACE = '#fff4e0', SW_STRAP = '#5b5f86';
function swMask(c, grow, col) { // the two-lobed sleeping mask shape
  c.beginPath();
  c.ellipse(-12, -36, 15 + grow, 12 + grow, 0, 0, Math.PI * 2);
  c.moveTo(27 + grow, -36); c.ellipse(12, -36, 15 + grow, 12 + grow, 0, 0, Math.PI * 2);
  c.fillStyle = col; c.fill('nonzero');
}
function drawSlaapiwi(c, p) {
  const an = p.anim, t = p.actT || 0;
  const bob = p.run ? -Math.abs(Math.sin(p.t * 0.35)) * 4 : Math.sin(p.t * 0.05) * 1.5; // he floats and bounces a little
  const snap = an === 'snap' && t < 6 ? t / 6 : 0; // the strap stretches before it snaps him up
  const nap = an === 'nap' && t < 62, drift = an === 'drift' && t < 30;
  c.save(); c.translate(0, 14 + bob); // the mask sits low, just above the floor
  if (snap) c.scale(1 + snap * 0.12, 1 - snap * 0.25);
  if (p.run) c.rotate(Math.sin(p.t * 0.35) * 0.05);
  // the elastic strap, worn as if around an invisible head: it loops back from both sides of the mask
  const strap = () => {
    c.beginPath(); c.ellipse(0, -40, 27.5, 14, 0, Math.PI, 0); // the back of the loop, seen a little from above
    c.strokeStyle = SW_STRAP; c.lineWidth = 4; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1; c.stroke();
    for (let k = 1; k < 8; k++) { const a = Math.PI + k * Math.PI / 8, x = Math.cos(a) * 27.5, y = -40 + Math.sin(a) * 14; line(c, x, y - 1.6, x, y + 1.6, 'rgba(0,0,0,.25)', 0.8); } // elastic ridges
  };
  if (!drift && !nap) strap();
  c.save();
  if (nap) { c.translate(0, -22); c.scale(1.05, 0.45); c.translate(0, 22); } // lying down flat for a nap
  if (drift) { c.translate(0, -36); c.rotate(Math.sin(p.t * 0.4) * 0.1); c.scale(1, 0.55); c.translate(0, 36); } // flat, gliding
  if (p.atk && !an) c.rotate(p.atk === 'up' ? -0.12 : 0.12);
  // the mask: a black penguin rim and top, with a creamy face
  swMask(c, 2.5, SW_K);
  c.save(); swMask(c, 0, SW_K); c.clip();
  c.beginPath(); c.ellipse(-11, -33, 13, 10.5, 0, 0, Math.PI * 2); c.moveTo(24, -33); c.ellipse(11, -33, 13, 10.5, 0, 0, Math.PI * 2); c.fillStyle = SW_FACE; c.fill();
  const sh = c.createLinearGradient(0, -50, 0, -22); sh.addColorStop(0, 'rgba(255,255,255,.18)'); sh.addColorStop(1, 'rgba(0,0,0,.08)');
  c.fillStyle = sh; c.fillRect(-30, -52, 60, 32);
  c.restore();
  // the black stripe between the eyes, like Nono's, running down to the beak
  c.fillStyle = SW_K; c.beginPath();
  c.moveTo(-2.2, -48); c.lineTo(2.2, -48); c.quadraticCurveTo(1.8, -38, 1.5, -30); c.lineTo(-1.5, -30); c.quadraticCurveTo(-1.8, -38, -2.2, -48); c.fill();
  // black dot eyes
  if (p.hurt) { eye(c, -9, -37, 2.6, p); eye(c, 9, -37, 2.6, p); }
  else if (nap || ((p.t + 60) % 170) < 6) { [-9, 9].forEach(x => { c.beginPath(); c.arc(x, -38, 2.6, 0.2, Math.PI - 0.2); c.strokeStyle = '#111'; c.lineWidth = 1.4; c.stroke(); }); }
  else [-9, 9].forEach(x => { ell(c, x, -37, 2.5, 2.5, '#111'); ell(c, x - 0.8, -37.9, 0.7, 0.7, '#ffffff'); });
  // blushing at the bottom left and right of his face
  ell(c, -17, -29, 4.5, 2.6, 'rgba(255,120,150,.55)'); ell(c, 17, -29, 4.5, 2.6, 'rgba(255,120,150,.55)');
  // the flat yellow oval beak inside a black oval
  ell(c, 0, -27.5, 7.5, 4.4, SW_K); ell(c, 0, -27.5, 5.4, 2.5, '#ffd23f'); ell(c, -1.5, -28.3, 2, 0.8, 'rgba(255,255,255,.5)');
  c.restore();
  if (nap) { c.fillStyle = '#6c7bd9'; c.font = 'bold 12px "Cooper Black", Georgia, serif'; c.textAlign = 'center'; c.fillText('Z', 18, -40 - (p.t % 30) * 0.5); }
  c.restore();
}
function swSheep(c) { // a tiny counting sheep
  [[-4, 0], [4, 0], [0, -3], [-2, 3], [3, 3]].forEach(([x, y]) => ell(c, x, y, 4.5, 4, '#ffffff'));
  ell(c, 7, -1, 3, 2.6, '#2b2d42'); ell(c, 7.8, -1.6, 0.7, 0.7, '#ffffff');
  line(c, -3, 4, -3, 8, '#2b2d42', 1.4); line(c, 3, 4, 3, 8, '#2b2d42', 1.4);
}
Object.assign(SPECIALS, {
  csheep(f) { // Counting Sheep: three little sheep hop forward one after another; the third one makes you sleepy
    return { dur: 30, update(f, t) {
        if (!f.ground) f.vy = Math.min(f.vy, 3);
        if (t !== 6 && t !== 12 && t !== 18) return;
        const n = (t - 6) / 6; if (n === 0) capOwned(f, 'csheep', 3);
        tone(700 + n * 120, 0.06, 'triangle', 0.04);
        fx(f, { kind: 'csheep', x: f.x + f.facing * 22, y: f.y - 18, vx: f.facing * (4.2 + n * 0.4), vy: -5, g: 0.38, life: 110, r: 9,
          dmg: 3, kb: 3, growth: 0.04, ang: 55, stun: n === 2 ? 45 : 0, stunText: n === 2 ? 'Sleepy…' : null,
          upd(p) {
            if (p.vy <= 0) return;
            const s = STAGE.all.find(s => p.x > s.x1 && p.x < s.x2 && p.y + 8 >= s.y && p.y + 8 - p.vy <= s.y + 2);
            if (s) { p.y = s.y - 8; p.vy = -5.5; }
          },
          drawFn(c, p) { c.scale(Math.sign(p.vx) || 1, 1); c.rotate(Math.max(-0.4, Math.min(0.4, p.vy * 0.05))); swSheep(c); } });
      }, box: () => null, ctrl: true, cool: 45 };
  }
});
RANGED.add('csheep');
if (typeof SPC_DESC !== 'undefined') SPC_DESC.csheep = 'Three little sheep hop forward one after another. The third one makes a foe sleepy for a moment';
UPS.elasticsnap = function (f) { // Elastic Snap: the strap stretches, then snaps him high up
  return { dur: 34, anim: 'snap', update(f, t) {
      if (t < 6) { f.vx *= 0.5; f.vy = Math.min(f.vy, 1); }
      if (t === 6) { sfx.boing(); f.vy = -17; f.vx = f.facing * 3; ring(f.x, f.y, SW_STRAP, 30); }
    }, box: t => t >= 6 && t < 16 ? { ox: 0, oy: -40, w: 60, h: 56, dmg: 8, kb: 6.5, growth: 0.1, ang: 82 } : null, ctrl: true };
};
SIDE_SPC.slaapiwi = { name: 'Lights Out', desc: 'Glides forward flat like a mask and covers the face of the first foe he hits: for 2.5 seconds they can only see half of what they press', make(f) {
  return { dur: 30, anim: 'drift', slide: true, update(f, t) {
      if (t < 4) f.vx *= 0.6; else if (t < 24) { f.vx = f.facing * 8.5; if (!f.ground) f.vy = Math.min(f.vy, 1); } else f.vx *= 0.8;
      if (t === 4) noise(0.2, 0.05, 3000);
    }, box: t => t >= 4 && t < 24 ? { ox: 14, oy: -34, w: 60, h: 30, dmg: 6, kb: 4, growth: 0.05, ang: 40, onHit: o => { if (!o.shielding) o.blindT = 150; } } : null, ctrl: false, cool: 45 };
} };
DOWN_SPC.slaapiwi = { name: 'Power Nap', desc: 'Lies down for a quick nap and heals up to 8%. When he wakes up, a big yawn pushes away everyone close by. Getting hit wakes him up early', make(f) {
  return { dur: 72, anim: 'nap', update(f, t) {
      f.vx *= 0.5;
      if (t === 4) EMOTE_SND.snore(1);
      if (t >= 8 && t < 56 && t % 6 === 0) { f.dmg = Math.max(0, f.dmg - 1); parts.push({ x: f.x + 10, y: f.y - 30, vx: 0.5, vy: -1, life: 24, max: 24, col: '#9fb0ff', size: 3, type: 'dot' }); }
      if (t === 60) {
        tone(220, 0.35, 'sine', 0.05, -80); ring(f.x, f.y - 20, '#9fb0ff', 90);
        for (const o of spFoes(f)) if (Math.abs(o.x - f.x) < 95 && Math.abs(o.y - f.y) < 80) applyHit(o, { dmg: 8, kb: 7, growth: 0.08, ang: 45 }, f, Math.sign(o.x - f.x) || f.facing);
      }
    }, box: () => null, ctrl: false, cool: 120 };
} };
{ // a covered face: half of the buttons are missed, and a little mask is drawn over their eyes
  const base = Fighter.prototype.update;
  Fighter.prototype.update = function (inp) {
    if (this.blindT > 0) {
      if (this.dead) this.blindT = 0;
      else { this.blindT--; if (inp && Math.random() < 0.5) inp = Object.assign({}, inp, { atkP: false, spcP: false, jumpP: false, smashP: false, grabP: false }); }
    }
    return base.call(this, inp);
  };
  const dr = drawFighter;
  drawFighter = function (f) {
    dr(f);
    if (f.dead || !(f.blindT > 0)) return;
    cx.save(); cx.globalAlpha = Math.min(1, f.blindT / 20); cx.translate(f.x, f.y - f.h * 0.72 + 36 * 0.4); cx.scale(f.facing * 0.45, 0.4);
    swMask(cx, 2.5, SW_K); swMask(cx, 0, '#3b3f63'); cx.restore();
  };
}
const SLAAPIWI = { id: 'slaapiwi', name: 'Slaapiwi', tag: 'A sleeping mask with a penguin face. Always ready for a nap.', color: '#3b3f63', accent: '#9fb0ff', draw: fixSprite(drawSlaapiwi), dotColor: '#3b3f63',
  w: 50, h: 46, weight: 0.85, speed: 4.9, airSpeed: 5.0, jump: 13.6, airJumps: 1, fall: 0.5,
  special: 'csheep', upSpecial: 'elasticsnap', specialName: 'Counting Sheep', upName: 'Elastic Snap', upDesc: 'The strap stretches, then snaps him high up into the air, hitting anyone above', jabName: 'Strap Flick', sideName: 'Pillow Push',
  stats: { power: 2, speed: 4, weight: 2 },
  atk: { fwd: A(28, -32, 40, 30, 5, 4.5, 0.1, 40, 3, 3, 8), side: A(38, -32, 52, 32, 9, 6.5, 0.13, 35, 6, 4, 13), up: A(0, -62, 54, 30, 8, 6, 0.11, 88, 4, 4, 11), down: A(2, -2, 46, 28, 8, 5, 0.1, -72, 5, 5, 12, true) },
  skins: [{ name: 'Classic', f: 'none', dot: '#3b3f63' }, { name: 'Silk Pink', f: 'hue-rotate(95deg) saturate(1.4) brightness(1.15)', dot: '#c46aa0' }, { name: 'Midnight', f: 'brightness(.75) saturate(1.3)', dot: '#23264a' }, { name: 'Lavender', f: 'hue-rotate(30deg) brightness(1.2)', dot: '#8f7fd6' }] };
{
  const ri = CHARS.findIndex(c => c.id === 'random');
  if (ri >= 0) {
    CHARS.splice(ri, 0, SLAAPIWI);
    ['pick', 'cur'].forEach(k => { if (sel[k]) sel[k] = sel[k].map(v => v >= ri ? v + 1 : v); });
  } else CHARS.push(SLAAPIWI);
  if ($('roster') && $('roster').children.length) buildRoster();
}
if (typeof FS_LIST !== 'undefined') FS_LIST.slaapiwi = { type: 'rain', name: 'Sweet Dreams', desc: 'Giant Zzz clouds and pillows rain down all around the foe', c1: '#3b3f63', c2: '#9fb0ff', icon: '💤', n: 16 };
if (typeof VICTORY !== 'undefined') VICTORY.slaapiwi = { in: 'riseUp', loop: 'snooze', hit: [[45, 'up']], beat: [0], rain: ['💤', '🌙', '⭐', '🐑'], fx: 'zzz', snd: 'snore', quote: 'Wake me up when someone can actually beat me. Zzz…' };
FIGHTER_EMOTES.slaapiwi = [['😴', 'Zzz…', 'snore'], ['🌙', 'Sweet dreams!', 'sparkle'], ['😤', 'Let me sleep!', 'angry'], ['👋', 'Good night!', 'wave']];
GPC.slaapiwi = ['Snooze Alarm', '⏰', 'sleep', '#6c7bd9'];

;// ==================== Travelpen's new face ====================
// A white face on top of his neck pillow, split by a stripe like Nono's (in the pillow's darker blue) that runs
// from between his joyful eyes down to his beak, which is Slaapiwi's flat yellow oval beak (without the black oval).
function drawTravelPen2(c, p) {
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
  // the white face on top of the U, shaped like an arch: round at the top, going further down at the sides
  c.beginPath(); c.moveTo(-5.5, -27); c.lineTo(-5.5, -42); c.arc(6, -42, 11.5, Math.PI, 0); c.lineTo(17.5, -27);
  c.quadraticCurveTo(17.5, -24, 14.5, -24); c.lineTo(-2.5, -24); c.quadraticCurveTo(-5.5, -24, -5.5, -27); c.closePath();
  c.fillStyle = '#ffffff'; c.fill();
  ell(c, 3, -47, 5, 2.2, 'rgba(185,226,248,.45)', -0.3);
  // the stripe like Nono's, from between the eyes down to the beak
  c.fillStyle = '#5aa6d6'; c.beginPath();
  c.moveTo(4.4, -51.2); c.lineTo(7.6, -51.2); c.quadraticCurveTo(7.2, -45, 6.9, -40.5); c.lineTo(5.1, -40.5); c.quadraticCurveTo(4.8, -45, 4.4, -51.2); c.fill();
  // joyful eyes: happy little arcs (an X when he gets hit)
  if (p.hurt) { line(c, -1, -46, 3, -42, '#1d2340', 1.8); line(c, 3, -46, -1, -42, '#1d2340', 1.8); line(c, 9, -46, 13, -42, '#1d2340', 1.8); line(c, 13, -46, 9, -42, '#1d2340', 1.8); }
  else [1, 11].forEach(x => { c.beginPath(); c.arc(x, -42.5, 2.8, Math.PI * 1.12, Math.PI * 1.88); c.strokeStyle = '#1d2340'; c.lineWidth = 1.9; c.lineCap = 'round'; c.stroke(); });
  // blushing cheeks
  ell(c, -2.5, -38.5, 3, 1.8, 'rgba(255,120,150,.7)'); ell(c, 14.5, -38.5, 3, 1.8, 'rgba(255,120,150,.7)');
  // Slaapiwi's flat yellow oval beak, without the black oval
  ell(c, 6, -37.8, 5.4, 2.5, '#ffd23f'); ell(c, 4.5, -38.6, 2, 0.8, 'rgba(255,255,255,.5)');
  c.restore();
}
{ const d = CHARS.find(c => c.id === 'travelpen'); if (d) d.draw = fixSprite(drawTravelPen2); }
if ($('roster') && $('roster').children.length) buildRoster();

;// ==================== Nelly on top of the Platte Tys stack ====================
// Nelly: a little snow owl sitting on the rainbow owl's head. She has Gale's eyes (blue with big black pupils),
// a tiny grey beak, and grey owl feet in the same colour. She wobbles the most, being the highest.
function drawNelly(c, p) {
  const gallop = p.anim === 'stampede' && p.actT >= 6 && p.actT < 24, buck = p.anim === 'stampede' && p.actT >= 24 && p.actT < 34;
  const run = p.run || gallop ? Math.sin(p.t * (gallop ? 0.8 : 0.3)) : 0, sway = Math.sin(p.t * 0.07) * 1.4 + run * 1.6;
  const topple = p.anim === 'topple' ? Math.min(1, p.actT / 12) * (p.actT < 30 ? 1 : Math.max(0, 1 - (p.actT - 30) / 6)) : 0;
  const G = '#9aa0a8'; // her beak and feet
  c.save(); if (topple) c.rotate(topple * 1.2);
  if (gallop) c.translate(0, -Math.abs(run) * 5);
  if (buck) c.rotate(Math.sin((p.actT - 24) * 0.9) * 0.12);
  c.translate(sway * 4, 0);
  // grey owl feet gripping the owl's head
  [-1.5, 5.5].forEach(x => { [-1.4, 0, 1.4].forEach(d => line(c, x + d, -96.5, x + d * 1.6, -94, G, 1.2)); ell(c, x, -97, 2.6, 1.4, G); });
  // little wings, flapping when the stack takes off
  const flap = p.anim === 'owllift' ? Math.sin(p.t * 0.9) * 0.9 : 0.15 + Math.sin(p.t * 0.05) * 0.05;
  [[-1, -8], [1, 10]].forEach(([s, x]) => { c.save(); c.translate(x, -106); c.rotate(s * (0.25 + flap)); ell(c, 0, 4, 3, 6, '#eef0f4'); ell(c, 0, 6, 1.2, 1, '#2b2d36'); c.restore(); });
  // round white snow owl body with a few dark speckles
  ell(c, 1, -106, 10, 9.5, '#ffffff');
  [[-5, -101, 1], [-2, -99, 0.8], [4, -100.5, 0.9], [-6, -105, 0.7], [7, -103, 0.7]].forEach(([x, y, r]) => ell(c, x, y, r * 1.2, r * 0.8, '#3a3d48'));
  // tiny ear tufts and a soft face disc
  poly(c, [[-6, -112], [-6.5, -117], [-2.5, -113.5]], '#f2f3f7'); poly(c, [[8, -112], [8.5, -117], [4.5, -113.5]], '#f2f3f7');
  ell(c, 1, -108.5, 8, 5.5, '#f7f8fb');
  // Gale's eyes: blue with big black pupils
  if (p.hurt) { eye(c, -2, -109, 2.4, p); eye(c, 4.5, -109, 2.4, p); }
  else if (((p.t + 140) % 190) < 6) { line(c, -4, -109, 0, -109, '#111', 1.2); line(c, 2.5, -109, 6.5, -109, '#111', 1.2); }
  else [-2, 4.5].forEach(x => { ell(c, x, -109, 2.6, 2.9, '#2f80ed'); ell(c, x + 0.4, -108.8, 1.75, 2, '#0d0d12'); ell(c, x - 0.3, -110, 0.6, 0.6, '#ffffff'); });
  // a tiny grey beak
  poly(c, [[0.4, -106.8], [2.6, -106.8], [1.5, -104.6]], G);
  c.restore();
}
{
  const d = CHARS.find(c => c.id === 'plattetys');
  if (d) {
    d.draw = fixSprite((c, p) => { drawPlatteTys(c, p); drawNelly(c, p); });
    d.h = (d.h || 100) + 16; // she makes the stack taller
  }
  if (typeof VICTORY !== 'undefined' && VICTORY.plattetys) VICTORY.plattetys.quote = 'Five plushies, one tower, zero losses. Nelly saw it all from the top!';
  if ($('roster') && $('roster').children.length) buildRoster();
}

// ----- Simo: his hitbox reaches higher above him, so shots at normal height (like Roy's neutral B) hit him -----
// He is only 34 tall, so most projectiles flew right over him. The hitbox now goes 16 higher (50 in total);
// his drawing, his attacks and where his name tag floats stay the same.
{
  const SIMO_EXTRA = 16;
  const base = Fighter.prototype.hurtbox;
  Fighter.prototype.hurtbox = function () {
    const b = base.call(this);
    if (!this.def || this.def.id !== 'simo') return b;
    const k = typeof shrinkK === 'function' ? shrinkK(this) : 1, ex = SIMO_EXTRA * k;
    return { x: b.x, y: b.y - ex, w: b.w, h: b.h + ex };
  };
}

// ----- Arcade options screen: + (Switch) / Options (PS) / Menu (Xbox) confirms everything and goes on to fighter select -----
{
  const raw = {};
  const plusOf = g => !!(g.buttons[9] && g.buttons[9].pressed);
  const base = pollPad;
  pollPad = function () {
    const list = padList();
    if (scr === 'stages' && ARC.opts && !musicOpen && !(typeof settingsOpen === 'function' && settingsOpen())) {
      let go = false;
      list.forEach(g => { const d = plusOf(g), was = raw[g.index]; raw[g.index] = d; if (d && !was) go = true; });
      if (go) {
        PAD.cur = PAD.cur.map(c => Object.assign({}, c, { plus: true })); // so the same press doesn't also count as "back" on the next screen
        if (typeof NAV !== 'undefined' && NAV.opts && typeof navExit === 'function') navExit();
        arcOptsGo();
      }
    } else list.forEach(g => { raw[g.index] = plusOf(g); });
    return base.apply(this, arguments);
  };
  try { arcOptsKeys = function () {
    const el = document.querySelector('#arcOptHead .arcKeys'); if (!el) return;
    el.innerHTML = (PAD.use[0] || PAD.use[1] || padList().length)
      ? 'Controller: push up to reach the options · <kbd>+</kbd> (PS: <kbd>Options</kbd>, Xbox: <kbd>Menu</kbd>) confirm and choose your fighter · <kbd>B</kbd> main menu'
      : '<kbd>F</kbd> / <kbd>Enter</kbd> choose fighter · <kbd>G</kbd> main menu · <kbd>1</kbd> music · <kbd>2</kbd> stage size';
  }; } catch (err) {}
  if ($('btnArcGo')) $('btnArcGo').innerHTML = 'Choose fighter <kbd>F</kbd> / <kbd>+</kbd>';
}

// ----- the Players box on the start screen: two columns (players 1–4 on the left, 5–8 on the right), no status text -----
// The text next to each row ("A CPU plays here", "DualSense connected" ...) is gone. When something is wrong
// (like a missing controller) the P badge gets a red ring, and the reason shows when you hover over the row.
{
  const st = document.createElement('style');
  st.textContent = `#title .tRight{width:min(760px,100%)}
#tPlayers .tpGrid{display:grid;grid-template-columns:repeat(2,max-content);grid-template-rows:repeat(4,auto);grid-auto-flow:column;gap:6px 22px;justify-content:center}
#tPlayers .tpRow{grid-template-columns:34px auto;gap:6px}
#tPlayers .tpRow .stt{display:none}
#tPlayers .tpRow.bad .p{box-shadow:0 0 0 2px var(--red)}
@media (max-width:640px){#tPlayers .tpGrid{grid-template-columns:max-content;grid-template-rows:none;grid-auto-flow:row}}`;
  document.head.appendChild(st);
  const box = $('tPlayers');
  if (box && !box.querySelector('.tpGrid')) {
    const g = document.createElement('div'); g.className = 'tpGrid';
    const rows = [...box.querySelectorAll('.tpRow')].sort((a, b) => a.dataset.i - b.dataset.i);
    rows[0].before(g); rows.forEach(r => g.appendChild(r));
  }
  const base = tpRender;
  tpRender = function () {
    base();
    document.querySelectorAll('#tPlayers .tpRow').forEach(r => {
      const s = r.querySelector('.stt'), txt = s ? s.textContent : '';
      if (r.title !== txt) r.title = txt;
      r.classList.toggle('bad', !!(s && s.classList.contains('bad')));
    });
  };
  tpRender();
}

// ----- the Players box: a small "connected" label on every row (players 1–4 on the left, 5–8 on the right) -----
// Green 🎮 Connected when that player's controller is plugged in, grey "No controller" when it isn't.
{
  const st = document.createElement('style');
  st.textContent = `#tPlayers .tpRow{grid-template-columns:34px auto auto}
#tPlayers .tpRow .tpCon{font-size:11px;font-weight:700;white-space:nowrap;padding:2px 7px;border-radius:999px;align-self:center;background:rgba(255,255,255,.08);color:#9aa0a8}
#tPlayers .tpRow .tpCon.on{background:rgba(46,204,113,.18);color:#2ecc71}
#tPlayers .tpRow .tpCon.off{background:rgba(231,76,60,.15);color:#ff7b6b}`;
  document.head.appendChild(st);
  const base = tpRender;
  tpRender = function () {
    base.apply(this, arguments);
    const list = padList();
    document.querySelectorAll('#tPlayers .tpRow').forEach((r, k) => {
      const s = r.querySelector('.stt'), txt = s ? s.textContent : '', bad = !!(s && s.classList.contains('bad'));
      const i = r.dataset.i !== undefined ? +r.dataset.i : k;
      // look at the controller itself: P1 / P2 through their controller setting, P3–P8 through the controller they were given
      let pad = false;
      try { pad = i < 2 ? !!padFor(i, list) : !!plPadOf(i); } catch (e) { }
      const on = pad || txt.trim().startsWith('🎮') || (!bad && /connected/i.test(txt) && !/not connected|disconnected|no controller/i.test(txt));
      const wantsPad = bad && /controller|pad|press|connect/i.test(txt);
      let tag = r.querySelector('.tpCon');
      if (!tag) { tag = document.createElement('span'); tag.className = 'tpCon'; r.appendChild(tag); }
      const label = on ? '🎮 Connected' : '🎮 No controller', cls = 'tpCon' + (on ? ' on' : wantsPad ? ' off' : '');
      if (tag.textContent !== label) tag.textContent = label;
      if (tag.className !== cls) tag.className = cls;
    });
  };
  tpRender();
  window.addEventListener('gamepadconnected', () => tpRender());
  window.addEventListener('gamepaddisconnected', () => tpRender());
  setInterval(() => { if (scr === 'title') tpRender(); }, 500); // browsers often only report a controller after its first button press
}

;// ==================== Mooshy ====================
// A round cow like Griella, a bit bigger. White, with red at his top left and at the bottom and bottom middle of his
// left side (seen from the back, so when he faces the other way, that red is at the top right and bottom right).
// Left ear red, right ear white, both pink inside. Griella's eyes, but the right one doesn't wink and has a red oval
// around it. A red mushroom with white dots grows on his body, bottom middle right. Griella's tail, white with a red tip.
const MO_RED = '#d62839', MO_PINK = '#f7a9b8';
function moMush(c, x, y, s) { // a red toadstool with white dots
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#fbf6ea'; c.beginPath(); c.roundRect(-2.6, -5, 5.2, 7, 2); c.fill();
  c.beginPath(); c.moveTo(-7.5, -4); c.quadraticCurveTo(-7.5, -12.5, 0, -12.5); c.quadraticCurveTo(7.5, -12.5, 7.5, -4); c.closePath(); c.fillStyle = MO_RED; c.fill();
  [[-4, -7, 1.4], [0.5, -10, 1.3], [4, -6.5, 1.2], [-1, -5.5, 0.9]].forEach(([dx, dy, r]) => ell(c, dx, dy, r, r, '#ffffff'));
  c.restore();
}
function drawMooshy(c, p) {
  const fs = p.run ? Math.sin(p.t * 0.35) * 4 : 0, bob = p.run ? -Math.abs(Math.sin(p.t * 0.35)) * 3 : Math.sin(p.t * 0.06) * 1;
  c.save(); c.scale(1.15, 1.15); // slightly bigger than Griella
  // legs: the left one red, the right one white, both with dark hooves
  [[-14 + fs, MO_RED], [12 - fs, '#f4f1ea']].forEach(([x, col]) => { c.fillStyle = col; c.fillRect(x - 4, -12, 9, 10); c.fillStyle = '#3a2a22'; c.fillRect(x - 4.5, -4, 10, 4); });
  c.save(); c.translate(0, bob);
  // Griella's tail, but white with a red tip
  c.beginPath(); c.moveTo(-27, -30); c.quadraticCurveTo(-36, -28 + Math.sin(p.t * 0.12) * 3, -36, -18); c.strokeStyle = '#ece8de'; c.lineWidth = 2.5; c.stroke();
  ell(c, -36, -17, 3, 4, MO_RED);
  // the round white body
  c.fillStyle = rg(c, -8, -44, 4, 34, [[0, '#ffffff'], [0.7, '#f4f1ea'], [1, '#e2ddd2']]);
  c.beginPath(); c.arc(0, -31, 28, 0, Math.PI * 2); c.fill();
  // red patches: top left, and the bottom and bottom middle of his left side
  c.save(); c.beginPath(); c.arc(0, -31, 28, 0, Math.PI * 2); c.clip();
  ell(c, -21, -52, 15, 12, MO_RED, 0.4);
  c.beginPath(); c.moveTo(-30, -24); c.quadraticCurveTo(-18, -22, -10, -14); c.quadraticCurveTo(-2, -8, 4, -4); c.lineTo(4, 2); c.lineTo(-30, 2); c.closePath(); c.fillStyle = MO_RED; c.fill();
  c.restore();
  ell(c, -10, -40, 6, 4.5, 'rgba(255,255,255,.25)');
  // the mushroom growing on his body, bottom middle right
  moMush(c, 13, -9, 0.95);
  // horns and ears: the left ear red, the right ear white, both pink inside
  poly(c, [[-4, -56], [-8, -66], [1, -58]], '#f4ead2'); poly(c, [[12, -57], [16, -67], [18, -57]], '#f4ead2');
  ell(c, -10, -52, 6, 3, MO_RED, -0.5); ell(c, -10.5, -52, 3.6, 1.6, MO_PINK, -0.5);
  ell(c, 24, -52, 6, 3, '#f7f4ee', 0.5); ell(c, 24.5, -52, 3.6, 1.6, MO_PINK, 0.5);
  // a red oval around his right eye
  ell(c, 16, -46, 6.5, 7, MO_RED);
  // Griella's eyes, both open (the right one doesn't wink)
  if (p.hurt) { eye(c, 2, -46, 3.5, p); eye(c, 16, -46, 3.5, p); }
  else { ell(c, 2, -46, 3.6, 4, '#111'); ell(c, 3, -47.3, 1.2, 1.2, '#fff'); ell(c, 16, -46, 3.6, 4, '#111'); ell(c, 17, -47.3, 1.2, 1.2, '#fff'); }
  // Griella's smiley nose
  ell(c, 9, -36, 10, 6, '#f2a8a8');
  ell(c, 5.5, -37, 1.6, 1.8, '#8a4a4a'); ell(c, 12.5, -37, 1.6, 1.8, '#8a4a4a');
  c.beginPath(); c.arc(9, -36.5, 4, 0.25, Math.PI - 0.25); c.strokeStyle = '#8a4a4a'; c.lineWidth = 1.4; c.stroke();
  c.restore(); c.restore();
}
// ----- his moves: all about mushrooms -----
Object.assign(SPECIALS, {
  spores(f) { // Spore Puff: a slow cloud of mushroom spores drifts forward; foes in it get dizzy for a moment
    return { dur: 26, update(f, t) {
        if (!f.ground) f.vy = Math.min(f.vy, 2.5);
        if (t !== 8) return;
        capOwned(f, 'spore', 2); noise(0.35, 0.06, 1200); tone(420, 0.2, 'sine', 0.04, -120);
        fx(f, { kind: 'spore', x: f.x + f.facing * 34, y: f.y - 42, vx: f.facing * 2.6, vy: 0, life: 100, r: 22, pierce: true, dmg: 3, kb: 2, growth: 0.02, ang: 70, stun: 35, stunText: 'Dizzy!',
          drawFn(c, p) {
            c.globalAlpha = Math.min(1, p.life / 20) * 0.75;
            for (let k = 0; k < 9; k++) { const a = k * 2.4 + p.t * 0.03, r = 6 + (k % 3) * 6; ell(c, Math.cos(a) * r, Math.sin(a) * r * 0.7, 6 - (k % 3), 5 - (k % 3), k % 2 ? '#f7c6d0' : '#efe3c8'); }
          } });
      }, box: () => null, ctrl: true, cool: 50 };
  }
});
RANGED.add('spores');
if (typeof SPC_DESC !== 'undefined') SPC_DESC.spores = 'A slow cloud of mushroom spores drifts forward. Foes in it get dizzy for a moment. Two clouds at a time';
UPS.mushbounce = function (f) { // Mushroom Bounce: a big mushroom pops up under him and bounces him high
  return { dur: 30, update(f, t) {
      if (t !== 3) return;
      f.vy = -17.5; f.vx = f.facing * 2; sfx.boing();
      const x = f.x, y = f.y;
      fx(f, { x, y, vx: 0, vy: 0, life: 30, r: 1, dmg: 0, kb: 0, ang: 0, hitSet: new Set(game ? game.fighters : []),
        upd(p) { p.x = x; p.y = y; p.vx = p.vy = 0; },
        drawFn(c, p) { const k = Math.min(1, (30 - p.life) / 5) * Math.min(1, p.life / 8); c.globalAlpha = Math.min(1, p.life / 8); moMush(c, 0, 2, 2.4 * k); } });
    }, box: t => t >= 3 && t < 12 ? { ox: 0, oy: -20, w: 58, h: 50, dmg: 7, kb: 6, growth: 0.09, ang: 85 } : null, ctrl: true };
};
SIDE_SPC.mooshy = { name: 'Toadstool Toss', desc: 'Throws a little mushroom in an arc. Where it lands it grows into a big toadstool that launches the next foe who walks into it', make(f) {
  return { dur: 26, update(f, t) {
      f.vx *= 0.7;
      if (t !== 8) return;
      sfx.throw(); capOwned(f, 'toad', 1);
      fx(f, { kind: 'toad', x: f.x + f.facing * 24, y: f.y - 46, vx: f.facing * 6.5, vy: -6, g: 0.35, life: 420, r: 10, dmg: 5, kb: 4, growth: 0.05, ang: 45,
        upd(p) {
          if (!p.planted) {
            if (!settle(p, 4)) return;
            Object.assign(p, { planted: p.t || 1, dmg: 0, kb: 0, r: 16 }); p.hitSet = new Set(game ? game.fighters : []);
            burst(p.x, p.y, '#8a6a4a', 5, 1.5, 2); tone(500, 0.08, 'triangle', 0.04);
            return;
          }
          if (!p.grown && p.t - p.planted >= 30) {
            Object.assign(p, { grown: true, trap: true, landed: true, dmg: 10, kb: 7.5, growth: 0.11, ang: 85, r: 20 });
            p.hitSet = new Set(); tone(300, 0.2, 'sine', 0.05, 400);
          }
          if (p.grown && p.hitSet.size) { if (!p.used) { p.used = true; sfx.boing(); p.life = Math.min(p.life, 12); } }
        },
        drawFn(c, p) {
          if (p.life < 40 && p.life % 8 < 4) c.globalAlpha = 0.5;
          if (!p.planted) { c.rotate(p.t * 0.25 * Math.sign(p.vx || 1)); moMush(c, 0, 5, 0.9); return; }
          const g = p.grown ? 1 : (p.t - p.planted) / 30;
          moMush(c, 0, 2, 0.9 + g * 1.4 + (p.used ? 0.3 : 0));
        } });
    }, box: () => null, ctrl: false, cool: 40 };
} };
DOWN_SPC.mooshy = { name: 'Fairy Ring', desc: 'Stomps the floor: a ring of little mushrooms pops up all around him and bounces foes on both sides into the air', make(f) {
  return { dur: 32, update(f, t) {
      f.vx *= 0.6; if (!f.ground) f.vy = Math.min(f.vy, 3);
      if (t !== 8) return;
      sfx.boom(); shake = Math.max(shake, 4);
      const x = f.x, y = f.y;
      fx(f, { x, y, vx: 0, vy: 0, life: 26, r: 1, dmg: 0, kb: 0, ang: 0, hitSet: new Set(game ? game.fighters : []),
        upd(p) { p.x = x; p.y = y; p.vx = p.vy = 0; },
        drawFn(c, p) {
          const k = Math.min(1, (26 - p.life) / 4); c.globalAlpha = Math.min(1, p.life / 8);
          [-62, -44, -26, 26, 44, 62].forEach((dx, i) => moMush(c, dx, 1, (0.8 + (i % 2) * 0.3) * k));
        } });
    }, box: t => t >= 8 && t < 14 ? { ox: 0, oy: -10, w: 140, h: 26, dmg: 9, kb: 7, growth: 0.1, ang: 80, both: true } : null, ctrl: false, cool: 45 };
} };
const MOOSHY = { id: 'mooshy', name: 'Mooshy', tag: 'A big white cow with a mushroom growing on him', color: MO_RED, accent: '#ffffff', draw: fixSprite(drawMooshy), dotColor: MO_RED,
  w: 62, h: 69, weight: 1.4, speed: 3.8, airSpeed: 4.1, jump: 12.8, airJumps: 2, fall: 0.56,
  special: 'spores', upSpecial: 'mushbounce', specialName: 'Spore Puff', upName: 'Mushroom Bounce', upDesc: 'A big mushroom pops up under him and bounces him high, hitting foes above', jabName: 'Headbutt', sideName: 'Horn Shove',
  stats: { power: 4, speed: 2, weight: 4 },
  atk: { fwd: A(40, -34, 48, 40, 8, 5.5, 0.12, 38, 6, 4, 13), side: A(48, -34, 58, 44, 11, 6.5, 0.135, 32, 9, 5, 17), up: A(2, -86, 62, 38, 9, 6.5, 0.12, 88, 6, 5, 14), down: A(2, -2, 58, 34, 11, 5.5, 0.11, -74, 8, 5, 16, true) },
  skins: [{ name: 'Classic', f: 'none', dot: MO_RED }, { name: 'Forest', f: 'hue-rotate(110deg)', dot: '#3a9d4a' }, { name: 'Blueberry', f: 'hue-rotate(220deg)', dot: '#3a5fd6' }, { name: 'Chocolate', f: 'sepia(.7) brightness(.8)', dot: '#7a4a2a' }] };
{
  const ri = CHARS.findIndex(c => c.id === 'random');
  if (ri >= 0) {
    CHARS.splice(ri, 0, MOOSHY);
    ['pick', 'cur'].forEach(k => { if (sel[k]) sel[k] = sel[k].map(v => v >= ri ? v + 1 : v); });
  } else CHARS.push(MOOSHY);
  if ($('roster') && $('roster').children.length) buildRoster();
}
if (typeof FS_LIST !== 'undefined') FS_LIST.mooshy = { type: 'rain', name: 'Mushroom Kingdom', desc: 'Huge red toadstools rain down all around the foe and bounce them sky-high', c1: MO_RED, c2: '#ffffff', icon: '🍄', n: 16 };
if (typeof VICTORY !== 'undefined') VICTORY.mooshy = { in: 'dropIn', loop: 'sway', hit: [[50, 'up']], beat: [100, 'fwd'], rain: ['🍄', '🐮', '🌿'], fx: 'sparkle', snd: 'moo', heavy: true, quote: 'Moo! Looks like you got... mushroomed.' };
FIGHTER_EMOTES.mooshy = [['🍄', 'Mushroom power!', 'sparkle'], ['🐮', 'MOOO!', 'moo'], ['😤', 'Not my mushroom!', 'angry'], ['👋', 'Moo-ve over!', 'wave']];
GPC.mooshy = ['Mushroom Pop', '🍄', 'boing', MO_RED];
// Mooshy's neutral B and side B swapped: neutral B is now Toadstool Toss, side B is now Spore Puff
{
  const toad = SIDE_SPC.mooshy;
  SPECIALS.toadtoss = f => toad.make(f);
  RANGED.add('toadtoss');
  if (typeof SPC_DESC !== 'undefined') SPC_DESC.toadtoss = toad.desc;
  SIDE_SPC.mooshy = { name: 'Spore Puff', desc: 'A slow cloud of mushroom spores drifts forward. Foes in it get dizzy for a moment. Two clouds at a time', make: f => SPECIALS.spores(f) };
  MOOSHY.special = 'toadtoss'; MOOSHY.specialName = 'Toadstool Toss';
}

// ----- Goose: the card at the top of the fight screen only shows his face, zoomed in -----
// His neck is so long that the whole goose came out tiny in the card. Where his head is gets measured once
// from his own drawing (the top of the picture: head and carrot beak), and the card zooms in on just that.
{
  const isGoose = d => !!d && (d.id === 'goose' || /^goose$/i.test(d.name || ''));
  const heads = new Map();
  const gooseHead = d => {
    if (heads.has(d)) return heads.get(d);
    const N = 400, OX = 200, OY = 340, cv = document.createElement('canvas'); cv.width = cv.height = N;
    const g = cv.getContext('2d'); g.translate(OX, OY);
    let hd = { x: 4, y: -(d.h || 90) + 16 };
    try {
      d.draw(g, { t: 1, atk: null, hurt: false });
      const px = g.getImageData(0, 0, N, N).data, on = (x, y) => px[(y * N + x) * 4 + 3] > 40;
      let top = -1;
      for (let y = 0; y < N && top < 0; y++) for (let x = 0; x < N; x++) if (on(x, y)) { top = y; break; }
      if (top >= 0) {
        const bot = Math.min(N - 1, top + 30); let x0 = N, x1 = 0;
        for (let y = top; y <= bot; y++) for (let x = 0; x < N; x++) if (on(x, y)) { if (x < x0) x0 = x; if (x > x1) x1 = x; }
        hd = { x: (x0 + x1) / 2 - OX, y: (top + bot) / 2 - OY };
      }
    } catch (e) { }
    heads.set(d, hd); return hd;
  };
  const base = drawHUDCard;
  drawHUDCard = function (c, f, i) {
    if (!f || !isGoose(f.def)) return base.apply(this, arguments);
    const d = f.def, orig = d.draw, hd = gooseHead(d), s = (typeof portraitScale === 'function' && portraitScale(d)) || 1, Z = 1.9;
    d.draw = function (cc, p) { // the card is at its bottom middle here; move to its centre and zoom in on the head
      cc.save(); cc.scale(1 / s, 1 / s); cc.translate(0, -40); cc.scale(Z, Z); cc.translate(-hd.x, -hd.y);
      try { return orig.call(this, cc, p); } finally { cc.restore(); }
    };
    try { return base.apply(this, arguments); } finally { d.draw = orig; }
  };
}

// ----- Super armor -----
// While a fighter has super armor they still TAKE the damage, but they don't flinch: no knockback, no hitstun,
// and their move keeps going. Who has it:
//  - heavy fighters (weight 1.3 or more) while charging and swinging a smash attack
//  - any move that has `armor: true` on it (so it can be added to single moves later)
// The armor breaks on a hit that is too strong. How much it can take depends on the fighter's weight;
// at high damage % hits get stronger, so the armor breaks sooner. Shields, grabs and throws work as normal.
const ARMOR_MIN_WEIGHT = 1.3;
const armorOn = f => {
  const a = f && f.act; if (!a || f.dead) return false;
  if (a.armor) return true;
  return (f.def.weight || 1) >= ARMOR_MIN_WEIGHT && (a.kind === 'charge' || !!a.smash);
};
const armorLimit = f => 6 + ((f.def.weight || 1) - 1) * 12; // weight 1.3 → 9.6, weight 1.5 → 12
{
  const base = applyHit;
  applyHit = function (t, h, atk, dirX) {
    if (!t || !h || t.shielding || h.grab || !armorOn(t)) return base.apply(this, arguments);
    const dmgAfter = Math.min(999, t.dmg + h.dmg);
    const kb = (h.kb + dmgAfter * (h.growth || 0)) / Math.pow(t.def.weight || 1, 0.6);
    if (kb > armorLimit(t)) { // too strong: the armor breaks and the hit lands like normal
      floatText(t.x, t.y - t.h - 30, 'Armor broken!', '#e63946');
      return base.apply(this, arguments);
    }
    // the armor holds: damage only
    t.dmg = dmgAfter; t.lastHitBy = atk || t.lastHitBy;
    if (atk) { atk.dealt += h.dmg; atk.lag = Math.max(atk.lag || 0, Math.min(8, 2 + Math.floor(h.dmg * 0.3))); }
    t.shakeDmg = 10; t.armorFlash = 14;
    const hx = t.x, hy = t.y - t.h / 2;
    burst(hx, hy, '#f4b41a', 6 + h.dmg, 3, 3); ring(hx, hy, '#ffd23f', 30 + h.dmg * 2);
    tone(220, 0.12, 'square', 0.05, -60); tone(880, 0.08, 'triangle', 0.03);
    shake = Math.max(shake, Math.min(8, h.dmg * 0.4));
  };
  // a golden glow while the armor is on, and a flash when it takes a hit
  const df = drawFighter;
  drawFighter = function (f) {
    df.apply(this, arguments);
    if (!f || f.dead) return;
    const on = armorOn(f), fl = f.armorFlash > 0 ? f.armorFlash-- : 0;
    if (!on && !fl) return;
    cx.save();
    const r = Math.max(f.w, f.h) * 0.62 + (fl ? 6 : 0) + Math.sin(frame * 0.4) * 2;
    cx.globalAlpha = fl ? 0.55 + fl / 40 : 0.35 + Math.sin(frame * 0.3) * 0.1;
    cx.strokeStyle = fl ? '#ffffff' : '#f4b41a'; cx.lineWidth = fl ? 5 : 3;
    cx.beginPath(); cx.ellipse(f.x, f.y - f.h / 2, r * 0.8, r, 0, 0, Math.PI * 2); cx.stroke();
    cx.globalAlpha *= 0.25; cx.fillStyle = '#ffd23f'; cx.fill();
    cx.restore();
  };
}

// ----- Owen: while he walks, his front flipper hangs at the side of his body instead of over his face -----
// Normally it hangs from his shoulder (x 18, y -46) and swings across his eyes while walking.
// Walking (on the ground, not attacking or hurt) it moves to the edge of his round body and swings a little there.
{
  const owen = CHARS.find(c => c.id === 'owen');
  if (owen) {
    const od = owen.draw;
    owen.draw = function (c, p) {
      if (!p || p.atk || p.hurt || p.air) return od.apply(this, arguments); // standing still and walking both use the side spot
      const fl = flipper;
      flipper = function (cc, x, y, a, rx, ry, col) {
        if (x === 18 && y === -46) { x = 31; y = -44; a = p.run ? -0.12 + Math.sin(p.t * 0.28) * 0.22 : -0.12 + Math.sin(p.t * 0.06) * 0.05; }
        return fl.call(this, cc, x, y, a, rx, ry, col);
      };
      try { return od.apply(this, arguments); } finally { flipper = fl; }
    };
  }
}

// ----- Controllers: the right stick (smash stick) only aims smash attacks, it doesn't walk -----
// It used to count as left/right too, so if it was still tilted after a smash (or tilted while busy with another move),
// the fighter walked that way. Now it only gives a direction while starting or charging a smash, or while holding a grab (throws).
{
  const MASK = { sl: false, sr: false, su: false, sd: false };
  const base = readHuman;
  readHuman = function (i) {
    let src = null, prev = null;
    if (i < 2) { if (PAD.use[i]) { src = PAD.cur; prev = PAD.prev; } }
    else if (typeof PL !== 'undefined' && PL.cur) { src = PL.cur; prev = PL.prev; }
    const c = src && src[i];
    if (!c || !(c.sl || c.sr || c.su || c.sd)) return base.apply(this, arguments);
    const f = typeof plFighter === 'function' ? plFighter(i) : null;
    const aiming = !!f && (!!f.grabbing || (!!f.act && f.act.kind === 'charge'));
    const starting = !!c.smash && !((prev && prev[i]) || {}).smash;
    if (aiming || starting) return base.apply(this, arguments);
    src[i] = Object.assign({}, c, MASK);
    try { return base.apply(this, arguments); } finally { src[i] = c; }
  };
}
