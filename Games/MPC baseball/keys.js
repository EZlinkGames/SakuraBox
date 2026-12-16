// ===== MPC Baseball: keyboard bindings (changeable) and controller button names =====
const ACTIONS = [
  ['Move / aim (also throws: up 2nd · right 1st · down home · left 3rd)', [['up', 'Up'], ['down', 'Down'], ['left', 'Left'], ['right', 'Right']]],
  ['Batting', [['normal', 'Normal swing'], ['contact', 'Contact swing'], ['power', 'Power swing'], ['bunt', 'Bunt'], ['steal', 'Steal']]],
  ['Pitching', [['p1', 'Pitch 1'], ['p2', 'Pitch 2'], ['p3', 'Pitch 3'], ['p4', 'Pitch 4'], ['p5', 'Star pitch'], ['pitch', 'Throw pitch'], ['pk1', 'Pickoff 1st'], ['pk2', 'Pickoff 2nd'], ['pk3', 'Pickoff 3rd']]],
  ['Fielding & running', [['switchF', 'Switch fielder'], ['tag', 'Tag up']]],
];
const DEFAULT_BINDS = [
  { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', normal: 'Space', contact: 'KeyQ', power: 'KeyR', bunt: 'KeyB', steal: 'KeyE',
    p1: 'Digit1', p2: 'Digit2', p3: 'Digit3', p4: 'Digit4', p5: 'Digit5', pitch: 'KeyF', pk1: 'KeyZ', pk2: 'KeyX', pk3: 'KeyC', switchF: 'KeyQ', tag: 'KeyT' },
  { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', normal: 'Enter', contact: 'KeyO', power: 'KeyP', bunt: 'KeyM', steal: 'KeyK',
    p1: 'Digit6', p2: 'Digit7', p3: 'Digit8', p4: 'Digit9', p5: 'Digit0', pitch: 'KeyL', pk1: 'Comma', pk2: 'Period', pk3: 'Slash', switchF: 'Enter', tag: 'KeyJ' },
];
let BINDS = DEFAULT_BINDS.map(b => Object.assign({}, b));
try { const s = JSON.parse(localStorage.getItem('mpcBinds') || 'null'); if (s) BINDS = DEFAULT_BINDS.map((d, i) => Object.assign({}, d, s[i] || {})); } catch (e) { }
function saveBinds() { try { localStorage.setItem('mpcBinds', JSON.stringify(BINDS)); } catch (e) { } }
const ALL_BOUND = () => new Set(BINDS.flatMap(b => Object.values(b)));
function keyIs(team, action, code) { const k = BINDS[team][action]; return k === code || (k === 'Enter' && code === 'NumpadEnter'); }
function keyName(code) {
  if (!code) return '—';
  const m = { Space: 'Space', Enter: 'Enter', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']',
    Backslash: '\\', Minus: '-', Equal: '=', Backquote: '`', ShiftLeft: 'L-Shift', ShiftRight: 'R-Shift', ControlLeft: 'L-Ctrl', ControlRight: 'R-Ctrl', AltLeft: 'L-Alt', AltRight: 'R-Alt', Tab: 'Tab', CapsLock: 'Caps', Backspace: 'Backspace' };
  if (m[code]) return m[code];
  if (/^Key[A-Z]$/.test(code)) return code.slice(3);
  if (/^Digit\d$/.test(code)) return code.slice(5);
  if (/^Numpad/.test(code)) return 'Num ' + code.slice(6);
  return code;
}
const kn = (t, a) => keyName(BINDS[t][a]);
const kDirs = t => kn(t, 'up') + kn(t, 'left') + kn(t, 'down') + kn(t, 'right');

// ---------- controller names ----------
const PADN = { xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu'], ps: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options'], switch: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+'] };
const PADTITLE = { xbox: 'Xbox-style controller', ps: 'PlayStation controller', switch: 'Nintendo Switch controller' };
function padType(gp) { const id = ((gp && gp.id) || '').toLowerCase(); if (/054c|playstation|dualsense|dualshock|wireless controller/.test(id)) return 'ps'; if (/057e|nintendo|pro controller|joy-con/.test(id)) return 'switch'; return 'xbox'; }
const padOf = t => (window.padForTeam ? window.padForTeam(t) : null);
const bn = (t, i) => PADN[padType(padOf(t))][i];
const key = (t, i, a) => (padOf(t) ? bn(t, i) : kn(t, a)); // label: controller button if that player uses one, else their key

// ---------- Controls screen ----------
let showKb = false;
window.rebinding = null;
function padCard() {
  const gp = padOf(0) || (window.padList && window.padList[0]), T = padType(gp), N = PADN[T];
  return `<div class="card"><h3>🎮 ${PADTITLE[T]}</h3><table>
    <tr><td><b>Bat</b></td><td>Left stick / D-pad: aim the bat<br><kbd>${N[0]}</kbd> normal swing · <kbd>${N[1]}</kbd> contact swing · <kbd>${N[2]}</kbd> power swing<br><kbd>${N[3]}</kbd> bunt · <kbd>${N[5]}</kbd> steal · <kbd>${N[7]}</kbd> normal swing</td></tr>
    <tr><td><b>Pitch</b></td><td><kbd>${N[4]}</kbd> / <kbd>${N[5]}</kbd> choose pitch · stick / D-pad: aim · <kbd>${N[0]}</kbd> / <kbd>${N[7]}</kbd> throw<br>Pickoff: <kbd>${N[1]}</kbd> 1st · <kbd>${N[3]}</kbd> 2nd · <kbd>${N[2]}</kbd> 3rd</td></tr>
    <tr><td><b>Field</b></td><td>Stick / D-pad: run the ▼ fielder · <kbd>${N[4]}</kbd> / <kbd>${N[2]}</kbd> switch fielder<br>With the ball: <kbd>${N[3]}</kbd> 2nd · <kbd>${N[1]}</kbd> 1st · <kbd>${N[0]}</kbd> home · <kbd>${N[2]}</kbd> 3rd</td></tr>
    <tr><td><b>Run</b></td><td><kbd>${N[3]}</kbd> / <kbd>${N[5]}</kbd> tag up after a catch</td></tr>
    <tr><td><b>Menus</b></td><td>Stick / D-pad move · <kbd>${N[0]}</kbd> select · <kbd>${N[1]}</kbd> back · <kbd>${N[9]}</kbd> pause</td></tr></table>
    <p style="font-size:13px;margin:8px 0 0">Vs Bot: any controller is Player 1. 2 Players: the first controller is P1, the second is P2. A player without a controller uses the keyboard.</p></div>`;
}
function kbCard(t) {
  let rows = '';
  ACTIONS.forEach(([g, list]) => {
    rows += `<tr><td colspan="2" style="padding-top:8px"><b style="color:var(--red)">${g}</b></td></tr>`;
    list.forEach(([a, label]) => {
      const waiting = window.rebinding && window.rebinding.t === t && window.rebinding.a === a;
      const dup = list.some(([b]) => b !== a && BINDS[t][b] === BINDS[t][a]) ? ' <small style="color:var(--red)">⚠ used twice</small>' : '';
      rows += `<tr><td>${label}</td><td><button class="btn keyb${waiting ? ' sel' : ''}" data-t="${t}" data-a="${a}">${waiting ? 'Press a key…' : keyName(BINDS[t][a])}</button>${dup}</td></tr>`;
    });
  });
  return `<div class="card"><h3>⌨ Player ${t + 1}: keyboard</h3><table>${rows}</table>
    ${t === 0 ? '<p style="font-size:13px;margin:8px 0 0">Mouse (P1): move = aim the bat · left click normal · middle click contact · right click power.</p>' : ''}
    <div class="row" style="margin-top:10px;justify-content:flex-start"><button class="btn keyreset" data-t="${t}" style="font-size:14px;padding:6px 12px">Reset Player ${t + 1} keys</button></div></div>`;
}
function buildControls() {
  const el = document.getElementById('ctrlBody'); if (!el) return;
  const anyPad = window.padsConnected && window.padsConnected();
  let html = anyPad ? padCard() : '';
  if (!anyPad || showKb) html += kbCard(0) + kbCard(1);
  html += `<div class="card"><h3>How keys work</h3><p style="margin:0;font-size:14px">Click a key button, then press the new key (Esc cancels). Keys are saved for next time. A key can be used for different things in different phases (like Q for contact swing and for switching fielders), but give each player their own keys so you don't clash in 2-player games.</p></div>`;
  el.innerHTML = html;
  const tg = document.getElementById('kbToggle');
  tg.style.display = anyPad ? '' : 'none'; tg.textContent = showKb ? 'Hide keyboard settings' : 'Show keyboard settings';
  el.querySelectorAll('.keyb').forEach(b => b.onclick = () => { window.rebinding = { t: +b.dataset.t, a: b.dataset.a }; buildControls(); });
  el.querySelectorAll('.keyreset').forEach(b => b.onclick = () => { const t = +b.dataset.t; BINDS[t] = Object.assign({}, DEFAULT_BINDS[t]); saveBinds(); buildControls(); });
}
document.getElementById('kbToggle').onclick = () => { showKb = !showKb; buildControls(); };
addEventListener('keydown', e => {
  if (!window.rebinding) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const { t, a } = window.rebinding; window.rebinding = null;
  if (e.code !== 'Escape') { BINDS[t][a] = e.code; saveBinds(); }
  buildControls();
}, true);
