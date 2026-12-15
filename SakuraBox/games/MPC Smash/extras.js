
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
