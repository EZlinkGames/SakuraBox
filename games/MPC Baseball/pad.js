// ===== MPC Baseball: controller (Gamepad API, standard Xbox / PlayStation layout) =====
// A/✕=0 B/○=1 X/□=2 Y/△=3 LB=4 RB=5 LT=6 RT=7 Back=8 Start=9 · D-pad 12-15 · left stick axes 0/1
const BTN = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, BACK: 8, START: 9, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
const padPrev = {};
let padList = [];

function readPads() { return [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(p => p && p.connected); }
window.padsConnected = () => padList.length;
// vs Bot: every controller is Player 1. 2 Players: 1st controller = P1, 2nd = P2.
function teamOfPad(n) { return (G ? G.cfg.mode : cfg.mode) === '2p' ? (n === 0 ? 0 : 1) : 0; }
window.padForTeam = t => ((G ? G.cfg.mode : cfg.mode) === '2p' ? padList[t] : t === 0 ? padList[0] : null) || null;
function padChanged() {
  padList = readPads(); window.padList = padList;
  const c = document.getElementById('controls'); if (c && c.classList.contains('on')) buildControls();
  if (G) { updateHUD(); pitchUI(); batUI(); }
}
addEventListener('gamepadconnected', () => setTimeout(padChanged, 50));
addEventListener('gamepaddisconnected', () => setTimeout(padChanged, 50));

function stick(p) {
  let x = p.axes[0] || 0, y = p.axes[1] || 0;
  if (Math.hypot(x, y) < .25) { x = 0; y = 0; }
  const b = i => p.buttons[i] && p.buttons[i].pressed;
  if (b(BTN.LEFT)) x = -1; if (b(BTN.RIGHT)) x = 1; if (b(BTN.UP)) y = -1; if (b(BTN.DOWN)) y = 1;
  return [x, y];
}
window.padMove = team => {
  let x = 0, y = 0;
  padList.forEach((p, n) => { if (teamOfPad(n) !== team) return; const [sx, sy] = stick(p); if (Math.abs(sx) > Math.abs(x)) x = sx; if (Math.abs(sy) > Math.abs(y)) y = sy; });
  return [x, y];
};

// ---------- menu navigation ----------
let focusEl = null, lastCenter = null;
function focusables() {
  const s = document.querySelector('.screen.on'); if (!s) return [];
  return [...s.querySelectorAll('button:not([disabled]), .ch, .lineup:not(.mini) .slot')].filter(e => e.offsetParent !== null);
}
function center(e) { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
function setFocus(e) {
  if (focusEl) focusEl.classList.remove('padfocus');
  focusEl = e; if (!e) return;
  e.classList.add('padfocus'); lastCenter = center(e); e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
function ensureFocus(list) {
  if (focusEl && list.includes(focusEl)) { focusEl.classList.add('padfocus'); return true; }
  if (!list.length) return false;
  let best = list[0];
  if (lastCenter) { let bd = 1e9; list.forEach(e => { const [x, y] = center(e), d = Math.hypot(x - lastCenter[0], y - lastCenter[1]); if (d < bd) { bd = d; best = e; } }); }
  setFocus(best); return false;
}
function moveFocus(dx, dy) {
  const list = focusables(); if (!ensureFocus(list)) return;
  const [ax, ay] = center(focusEl); let best = null, bs = 1e9;
  list.forEach(e => {
    if (e === focusEl) return; const [cx2, cy2] = center(e), x = cx2 - ax, y = cy2 - ay, along = x * dx + y * dy;
    if (along <= 4) return; const s = along + Math.abs(x * dy - y * dx) * 2.5; if (s < bs) { bs = s; best = e; }
  });
  if (best) setFocus(best);
}
function menuBack() {
  const s = document.querySelector('.screen.on'); if (!s) return;
  if (s.id === 'pause') return document.getElementById('resume').click();
  const b = s.querySelector('[data-back]:not([style*="none"]), #ctrlBack'); if (b) b.click();
}

// ---------- toast ----------
function padToast(msg) {
  let el = document.getElementById('padToast');
  if (!el) { el = document.createElement('div'); el.id = 'padToast'; document.body.appendChild(el); }
  el.textContent = msg; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2200);
}
addEventListener('gamepadconnected', e => padToast('🎮 Controller connected: ' + (e.gamepad.id.split('(')[0].trim() || 'Gamepad')));
addEventListener('gamepaddisconnected', () => padToast('🎮 Controller disconnected'));

// ---------- polling ----------
function cyclePitch(dir) {
  const n = arsenal(pitcher()).length; let p = G.ptype;
  for (let k = 0; k < n; k++) { p = (p + dir + n) % n; if (!(p === STAR_IDX && G.starUsed)) break; }
  G.ptype = p; pitchUI();
}
function pollPads(now) {
  padList = readPads(); window.padList = padList;
  padList.forEach((p, n) => {
    const st = padPrev[p.index] || (padPrev[p.index] = { b: [], dir: [0, 0], rep: 0 });
    const down = i => p.buttons[i] && p.buttons[i].pressed, hit = i => down(i) && !st.b[i];
    const [sx, sy] = stick(p), dir = [Math.abs(sx) > .5 ? Math.sign(sx) : 0, Math.abs(sy) > .5 ? Math.sign(sy) : 0];
    let dirHit = (dir[0] !== st.dir[0] || dir[1] !== st.dir[1]) && (dir[0] || dir[1]);
    if (dir[0] || dir[1]) { if (dirHit) st.rep = now + 400; else if (now > st.rep) { dirHit = true; st.rep = now + 160; } }
    const menuOn = !!document.querySelector('.screen.on');

    if (hit(BTN.START) && G) window.togglePause();
    else if (menuOn) {
      if (dirHit) { if (dir[0]) moveFocus(dir[0], 0); else moveFocus(0, dir[1]); }
      if (hit(BTN.A)) { const list = focusables(); if (ensureFocus(list) && focusEl) { focusEl.click(); setTimeout(() => ensureFocus(focusables()), 30); } }
      if (hit(BTN.B)) menuBack();
    } else if (G && !paused && G.phase === 'play') {
      const team = teamOfPad(n);
      if (human(fld()) && fld() === team) {
        if (P && P.holder >= 0) { if (hit(BTN.Y)) playThrow(team, 2); else if (hit(BTN.B)) playThrow(team, 1); else if (hit(BTN.A)) playThrow(team, 4); else if (hit(BTN.X)) playThrow(team, 3); }
        else if (hit(BTN.LB) || hit(BTN.X)) playSwitch(team);
      }
      if (human(bat()) && bat() === team && (hit(BTN.Y) || hit(BTN.RB))) tagUp(team);
    } else if (G && !paused) {
      const team = teamOfPad(n);
      if (human(bat()) && bat() === team) { // bottom = normal · right = contact · left = power · top = bunt · R1/RB = steal
        if (hit(BTN.A) || hit(BTN.RT)) doSwing('normal');
        else if (hit(BTN.B)) doSwing('contact');
        else if (hit(BTN.X)) doSwing('power');
        if (hit(BTN.Y)) toggleBunt();
        if (hit(BTN.RB)) callSteal();
      }
      if (human(fld()) && fld() === team) {
        if (G.phase === 'ready') { // aiming is smooth via the stick (handled in the game loop)
          if (hit(BTN.LB)) cyclePitch(-1);
          if (hit(BTN.RB)) cyclePitch(1);
          if (hit(BTN.A) || hit(BTN.RT)) throwPitch();
          else if (hit(BTN.B)) pickoff(0); else if (hit(BTN.Y)) pickoff(1); else if (hit(BTN.X)) pickoff(2);
        }
      }
    }
    st.b = p.buttons.map(b => b.pressed); st.dir = dir;
  });
  requestAnimationFrame(pollPads);
}
requestAnimationFrame(pollPads);
