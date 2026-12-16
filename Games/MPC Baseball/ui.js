// ===== MPC Baseball: menus and the one-on-one draft =====
const $ = id => document.getElementById(id);
const cfg = { mode: 'cpu', innings: 3, diff: 1 };
const emptyTeam = () => Array(9).fill(null);
let picks = [emptyTeam(), emptyTeam()], turn = 0, firstPick = 0, drafting = false, botTimer = null;
function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); }

document.querySelectorAll('[data-mode],[data-inn],[data-diff]').forEach(b => b.addEventListener('click', () => {
  const k = b.dataset.mode ? 'mode' : b.dataset.inn ? 'inn' : 'diff';
  document.querySelectorAll(`[data-${k}]`).forEach(x => x.classList.toggle('sel', x === b));
  if (k === 'mode') cfg.mode = b.dataset.mode; if (k === 'inn') cfg.innings = +b.dataset.inn; if (k === 'diff') cfg.diff = +b.dataset.diff;
}));
$('goHow').onclick = () => show('how');
document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { clearTimeout(botTimer); show('title'); });
$('goSelect').onclick = () => { buildGrid(); startDraft(); show('select'); };

// how well a fighter suits each position (the bot uses this to draft)
const POS_FIT = [
  ch => ch.pitch * 2 + ch.con * .3, ch => ch.pitch * 1.4 + ch.con * .6 - ch.spd * .2, ch => ch.pow * 1.4 + ch.con * .6,
  ch => ch.con * 1.1 + ch.spd, ch => ch.pow + ch.pitch * .8 + ch.con * .3, ch => ch.spd * 1.1 + ch.pitch * .6 + ch.con * .5,
  ch => ch.pow + ch.con * .7 + ch.spd * .3, ch => ch.spd * 1.6 + ch.con * .4, ch => ch.pow + ch.pitch * .8 + ch.spd * .3];

function portrait(ch, w, h, s) {
  const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); g.scale(2, 2);
  g.fillStyle = ch.col + '33'; g.beginPath(); g.arc(w / 2, h * .58, w * .42, 0, 7); g.fill();
  drawBatter(g, ch, w / 2 - 6, h * .92, s, 0.6, 0.05, 1); return c;
}
function bar(n) { return `<div class="bar"><i style="width:${n * 20}%"></i></div>`; }
function buildGrid() {
  const grid = $('grid'); grid.innerHTML = '';
  CHARS.forEach(ch => {
    const d = document.createElement('div'); d.className = 'ch'; d.dataset.id = ch.id;
    d.appendChild(portrait(ch, 110, 110, .74));
    d.insertAdjacentHTML('beforeend', `<span class="fit" title="Plays ${POS_NAME[ch.pos]}">${POS[ch.pos]}</span><b>${ch.name}</b><small>${ch.role}</small><div class="stats"><span>PWR</span>${bar(ch.pow)}<span>CON</span>${bar(ch.con)}<span>SPD</span>${bar(ch.spd)}<span>ARM</span>${bar(ch.pitch)}</div><div style="font-size:9.5px;color:#6b5e4a;margin-top:3px;line-height:1.25" title="Pitch arsenal">⚾ ${arsenal(ch).slice(0, 4).map(k => PITCH[k].s).join(' · ')}</div>`);
    d.onclick = () => humanPick(ch); grid.appendChild(d);
  });
}

// ---------- draft ----------
const isBot = t => t === 1 && cfg.mode === 'cpu';
const owner = ch => picks[0][ch.pos] === ch ? 0 : picks[1][ch.pos] === ch ? 1 : -1;
const canPick = (t, ch) => owner(ch) < 0 && !picks[t][ch.pos];
const pickCount = () => picks[0].filter(Boolean).length + picks[1].filter(Boolean).length;
function teamName(t) { return t ? (cfg.mode === 'cpu' ? 'Bot' : 'Player 2') : 'Player 1'; }

function startDraft() {
  clearTimeout(botTimer);
  picks = [emptyTeam(), emptyTeam()]; firstPick = turn = Math.random() < .5 ? 0 : 1; drafting = true;
  refreshSelect(); $('select').scrollTop = 0;
  if (isBot(turn)) botTimer = setTimeout(botPick, 900);
}
function place(t, ch) {
  picks[t][ch.pos] = ch;
  if (pickCount() >= 18) { drafting = false; refreshSelect(); return; }
  turn = 1 - turn; refreshSelect();
  if (isBot(turn)) botTimer = setTimeout(botPick, 650);
}
function humanPick(ch) { if (!drafting || isBot(turn) || !canPick(turn, ch)) return; place(turn, ch); }
function botPick() {
  if (!drafting || !isBot(turn)) return;
  const opts = CHARS.filter(ch => canPick(1, ch)), noise = 2.4 - cfg.diff * 1.1;
  let best = opts[0], bs = -1e9;
  opts.forEach(ch => {
    const mate = CHARS.find(c => c.pos === ch.pos && c !== ch), f = POS_FIT[ch.pos];
    const gap = mate && owner(mate) < 0 ? f(ch) - f(mate) : 0; // grab the better of a pair before the other team does
    const s = gap * 1.5 + f(ch) * .15 + Math.random() * noise; if (s > bs) { bs = s; best = ch; }
  });
  place(1, best);
}
function lineupEl(t) {
  const team = picks[t], box = document.createElement('div'); box.className = 'lineup mini';
  if (drafting && turn === t) box.style.boxShadow = '0 0 0 4px var(--gold), 4px 4px 0 var(--navy)';
  box.innerHTML = `<h4 style="color:${t ? 'var(--navy)' : 'var(--red)'}">${teamName(t)}${drafting && turn === t ? ' · picking ✎' : ''}${firstPick === t ? ' <small style="color:#8a7b62">(won the coin toss)</small>' : ''}</h4>`;
  const slots = document.createElement('div'); slots.className = 'slots';
  for (let i = 0; i < 9; i++) {
    const s = document.createElement('div'), ch = team[i];
    s.className = 'slot' + (ch ? ' full' : '');
    s.innerHTML = `<span class="pos">${POS[i]}</span>`;
    if (ch) s.appendChild(portrait(ch, 52, 52, .36)); else s.insertAdjacentHTML('beforeend', '<div style="height:52px;display:grid;place-items:center;color:#b9a98a;font-size:22px">+</div>');
    s.insertAdjacentHTML('beforeend', `<span>${ch ? ch.name : POS_NAME[i]}</span><em>bats ${LINEUP.indexOf(i) + 1}</em>`);
    slots.appendChild(s);
  }
  box.appendChild(slots); return box;
}
function refreshSelect() {
  const n = pickCount();
  $('selTitle').textContent = drafting ? `Pick ${n + 1} of 18 · ${teamName(turn)}${isBot(turn) ? ' is thinking…' : "'s turn"}` : 'Draft complete!';
  $('selHint').textContent = drafting
    ? `${teamName(firstPick)} won the coin toss and picks first. Take turns picking one fighter at a time. Every position has two fighters, and each fighter can only be picked once, so when one is taken, the other is left for the other team.`
    : 'Both nines are set. Press PLAY BALL!';
  const L = $('lineups'); L.innerHTML = ''; L.appendChild(lineupEl(0)); L.appendChild(lineupEl(1));
  document.querySelectorAll('.ch').forEach(d => {
    const ch = CHARS.find(c => c.id === d.dataset.id), o = owner(ch), old = d.querySelector('.cnt'); if (old) old.remove();
    if (o >= 0) d.insertAdjacentHTML('beforeend', `<span class="cnt" style="background:${o ? 'var(--navy)' : 'var(--red)'}">${o ? (cfg.mode === 'cpu' ? 'BOT' : 'P2') : 'P1'}</span>`);
    const ok = drafting && !isBot(turn) && canPick(turn, ch);
    d.style.opacity = o >= 0 ? .35 : ok || !drafting ? 1 : .55; d.style.cursor = ok ? 'pointer' : 'default';
    d.classList.toggle('t1', o === 0); d.classList.toggle('t2', o === 1);
  });
  $('autoFill').textContent = 'Random pick'; $('clearTeam').textContent = 'Restart draft';
  $('autoFill').style.display = drafting ? '' : 'none'; $('autoFill').disabled = isBot(turn);
  $('doneTeam').style.display = 'none'; $('editTeam').style.display = 'none';
  $('playBall').style.display = drafting ? 'none' : '';
}
$('autoFill').onclick = () => { if (!drafting || isBot(turn)) return; const o = CHARS.filter(ch => canPick(turn, ch)); place(turn, o[Math.floor(Math.random() * o.length)]); };
$('clearTeam').onclick = startDraft;

let lastTeams = null;
function begin(teams) { lastTeams = teams; show(null); startGame({ ...cfg, teams }); showBanner('Play ball!', 'Top 1 · ' + teams[0][LINEUP[0]].name + ' leads off', 1.6); }
$('playBall').onclick = () => begin([picks[0].slice(), picks[1].slice()]);

window.togglePause = () => { paused = !paused; show(paused ? 'pause' : null); };
$('resume').onclick = () => { paused = false; show(null); };
$('showCtrl').onclick = () => { buildControls(); show('controls'); };
$('goCtrl').onclick = () => { buildControls(); show('controls'); };
$('ctrlBack').onclick = () => { window.rebinding = null; show(G ? 'pause' : 'title'); if (G) { updateHUD(); pitchUI(); batUI(); } };
$('quit').onclick = () => { paused = false; quitGame(); show('title'); };

window.onGameOver = snap => {
  const s = snap.score, nm = t => t ? (snap.cfg.mode === '2p' ? 'Player 2' : 'The Bot') : 'Player 1', win = s[0] > s[1] ? 0 : 1;
  $('overTitle').textContent = nm(win) + ' wins!';
  const inn = Math.max(snap.line[0].length, snap.line[1].length), td = 'style="padding:2px 8px"';
  $('overScore').innerHTML = `<table style="margin:auto;border-collapse:collapse;font-weight:bold">` +
    `<tr><td></td>${Array.from({ length: inn }, (_, i) => `<td ${td}>${i + 1}</td>`).join('')}<td ${td} style="color:var(--red)">R</td><td ${td}>H</td><td ${td}>E</td></tr>` +
    [0, 1].map(t => `<tr><td style="padding:2px 10px;text-align:left">${nm(t)}</td>${Array.from({ length: inn }, (_, i) => `<td>${snap.line[t][i] ?? 'x'}</td>`).join('')}<td style="color:var(--red)">${s[t]}</td><td>${snap.hits[t]}</td><td>${snap.errs[t]}</td></tr>`).join('') + '</table>';
  const oc = $('overCanvas'), g = oc.getContext('2d'); g.clearRect(0, 0, 640, 200);
  snap.teams[win].forEach((ch, i) => drawBatter(g, ch, 40 + i * 70, 185, .62, i, 1, i % 2 ? -1 : 1));
  show('over');
};
$('again').onclick = () => begin(lastTeams);
$('toTitle').onclick = () => show('title');
