// ===== MPC Baseball: stadium sound, organ music and announcer =====
const SND = { music: true, crowd: true, voice: true };
try { Object.assign(SND, JSON.parse(localStorage.getItem('mpcSnd') || '{}')); } catch (e) { }
function saveSnd() { try { localStorage.setItem('mpcSnd', JSON.stringify(SND)); } catch (e) { } }

let BUS = null, crowd = null, boost = 0, crowdTone = 700;
function buses() {
  const a = ac(); if (!a) return null;
  if (!BUS) {
    BUS = { music: a.createGain(), crowd: a.createGain() };
    BUS.music.connect(a.destination); BUS.crowd.connect(a.destination); applySnd(); startCrowd(a);
  }
  return BUS;
}
function unlock() { const a = ac(); if (!a) return; if (a.state === 'suspended') a.resume(); buses(); }
['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, unlock));
function applySnd() {
  if (BUS) { BUS.music.gain.value = SND.music ? .45 : 0; BUS.crowd.gain.value = SND.crowd ? 1 : 0; }
  if (window.speechSynthesis) speechSynthesis.cancel();
  document.querySelectorAll('[data-snd]').forEach(b => b.classList.toggle('sel', !!SND[b.dataset.snd]));
}
document.querySelectorAll('[data-snd]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.snd; SND[k] = !SND[k]; saveSnd(); unlock(); applySnd(); }));
applySnd();

// ---------- crowd bed: looping filtered noise with slow swells ----------
function startCrowd(a) {
  const len = a.sampleRate * 4, buf = a.createBuffer(2, len, a.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch); let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b0 = .99 * b0 + w * .05; b1 = .96 * b1 + w * .08; b2 = .6 * b2 + w * .2; d[i] = (b0 + b1 + b2) * .4 * (.75 + .25 * Math.sin(i / len * Math.PI * 6 + ch * 2)); }
  }
  const src = a.createBufferSource(); src.buffer = buf; src.loop = true;
  const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = .55;
  const g = a.createGain(); g.gain.value = 0;
  src.connect(bp); bp.connect(g); g.connect(BUS.crowd); src.start();
  crowd = { g, bp, a };
}
function crowdSet(v, f) { if (!crowd) return; const t = crowd.a.currentTime; crowd.g.gain.setTargetAtTime(v, t, .18); crowd.bp.frequency.setTargetAtTime(f, t, .25); }
function roar(amount, tone) { boost = Math.min(1, boost + amount); crowdTone = tone || 1100; }

function clapAt(t, vol) {
  const a = ac(), b = buses(); if (!a || !b) return;
  const len = Math.floor(a.sampleRate * .09), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (a.sampleRate * .014));
  const hp = a.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 1400; hp.Q.value = .8; hp.connect(b.crowd);
  for (let k = 0; k < 7; k++) { const s = a.createBufferSource(), g = a.createGain(); s.buffer = buf; g.gain.value = vol * rnd(.4, 1); s.connect(g); g.connect(hp); s.start(t + rnd(0, .035)); }
}
function clapChant() { // clap clap, clap-clap-clap
  const a = ac(); if (!a || !SND.crowd) return; const t = a.currentTime + .05;
  [0, .42, 1.05, 1.27, 1.49].forEach(o => clapAt(t + o, .5)); [0, 1.9].forEach(r => [0, .42, 1.05, 1.27, 1.49].forEach(o => clapAt(t + 1.9 + r + o, .45)));
}

// ---------- stadium organ ----------
function NOTE(n) { const m = /^([A-G])(#|b)?(\d)$/.exec(n); const s = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); return 440 * Math.pow(2, (s + (+m[3] - 4) * 12 - 9) / 12); }
function organNote(f, t, dur, vol, dest) {
  const a = ac(); const g = a.createGain(); g.connect(dest || BUS.music);
  [[1, 1], [2, .5], [3, .22], [4, .12], [.5, .3]].forEach(([h, v]) => { const o = a.createOscillator(), og = a.createGain(); o.type = 'sine'; o.frequency.value = f * h; og.gain.value = v; o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + .1); });
  const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 6.2; lg.gain.value = vol * .18; lfo.connect(lg); lg.connect(g.gain); lfo.start(t); lfo.stop(t + dur + .1);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.setValueAtTime(vol, t + dur * .85); g.gain.linearRampToValueAtTime(0, t + dur + .07);
}
function playTune(seq, bpm, t0, vol, dest) {
  let t = t0; const beat = 60 / bpm;
  seq.forEach(([n, b]) => { const d = b * beat; if (n !== '-') { const ns = Array.isArray(n) ? n : [n]; ns.forEach(x => organNote(NOTE(x), t, d * .9, vol / Math.sqrt(ns.length), dest)); } t += d; });
  return t;
}
function tune(seq, bpm, vol) { const a = ac(), b = buses(); if (!a || !b || !SND.music) return 0; return playTune(seq, bpm, a.currentTime + .05, vol || .07) - a.currentTime; }

const CHARGE = [['G4', .5], ['C5', .5], ['E5', .5], ['G5', .75], ['E5', .25], ['G5', 2]];
const RIFFS = [
  [['C5', .5], ['E5', .5], ['G5', .5], ['A5', .5], ['G5', 1], [['C4', 'E4', 'G4', 'E5'], 1]],
  [['G4', .5], ['G4', .5], ['A4', .5], ['B4', .5], ['C5', 1], [['C4', 'E4', 'G4', 'C5'], 1]],
  [['C5', .25], ['C#5', .25], ['D5', .25], ['D#5', .25], ['E5', .5], ['C5', .5], ['G5', 1], [['F4', 'A4', 'C5', 'F5'], 1]],
  [['E5', .5], ['D5', .5], ['C5', .5], ['D5', .5], ['E5', .5], ['E5', .5], ['E5', 1], [['G3', 'B3', 'D4', 'G4'], 1]],
  [[['C4', 'E4', 'G4'], .5], ['-', .5], [['C4', 'E4', 'G4'], .5], ['-', .5], [['D4', 'F4', 'A4'], .5], [['D4', 'F4', 'A4'], .5], [['E4', 'G4', 'C5'], 1]],
  [['A4', .5], ['C5', .5], ['E5', .5], ['A5', .5], ['G5', .5], ['E5', .5], ['C5', .5], ['D5', .5], [['C4', 'E4', 'G4', 'C5'], 1]],
];
const VICTORY = [['C5', .33], ['C5', .33], ['C5', .33], ['E5', 1], ['C5', .5], ['E5', .5], ['G5', 2], [['C4', 'E4', 'G4', 'C5'], 2]];
const SAD = [['G4', 1], ['F#4', 1], ['F4', 1], [['E4', 'G3', 'C4'], 3]];
const HOMER = [['C5', .25], ['E5', .25], ['G5', .25], ['C6', .5], ['G5', .25], ['C6', .25], ['E6', .5], ['D6', .25], ['C6', .25], [['C5', 'E5', 'G5', 'C6'], 2]];

// title theme: an original ballpark waltz (melody + oom-pah-pah bass)
const T_MEL = [['C5', 1], ['E5', 1], ['G5', 1], ['A5', 1], ['G5', 1], ['E5', 1], ['F5', 2], ['D5', 1], ['G5', 3], ['E5', 1], ['G5', 1], ['C6', 1], ['B5', 1], ['A5', 1], ['G5', 1], ['A5', 1], ['F5', 1], ['D5', 1], ['C5', 3],
  ['E5', 1], ['F5', 1], ['G5', 1], ['C6', 2], ['A5', 1], ['G5', 1], ['F5', 1], ['E5', 1], ['D5', 3], ['E5', 1], ['F5', 1], ['G5', 1], ['A5', 1], ['G5', 1], ['E5', 1], ['D5', 1], ['E5', 1], ['D5', 1], ['C5', 3]];
const T_CH = ['C', 'C', 'Dm', 'G', 'C', 'F', 'Dm', 'C', 'C', 'F', 'F', 'G', 'C', 'Am', 'G', 'C'];
const CHORD = { C: ['C3', ['E4', 'G4']], F: ['F3', ['A4', 'C5']], Dm: ['D3', ['F4', 'A4']], G: ['G3', ['B3', 'D4']], Am: ['A3', ['C4', 'E4']] };
let titleOn = false, titleNext = 0, titleTimer = null, titleBus = null;
function titleLoop() {
  if (!titleOn) return; const a = ac();
  if (titleNext < a.currentTime + 1) {
    const bpm = 138, t0 = Math.max(titleNext, a.currentTime + .05);
    const end = playTune(T_MEL, bpm, t0, .06, titleBus);
    const bass = []; T_CH.forEach(c => { const [r, ch] = CHORD[c]; bass.push([r, 1], [ch, 1], [ch, 1]); });
    playTune(bass, bpm, t0, .045, titleBus); titleNext = end + 60 / bpm;
  }
  titleTimer = setTimeout(titleLoop, 300);
}
function startTitle() { const a = ac(), b = buses(); if (!a || !b || titleOn) return; titleOn = true; titleBus = a.createGain(); titleBus.connect(b.music); titleNext = 0; titleLoop(); }
function stopTitle() { if (!titleOn) return; titleOn = false; clearTimeout(titleTimer); const a = ac(), g = titleBus; g.gain.setTargetAtTime(0, a.currentTime, .15); setTimeout(() => g.disconnect(), 1200); }

// ---------- announcer / umpire voice ----------
function say() { } // voice-over removed
function unusedSay(text, o) { // old speech code, never called
  if (!window.speechSynthesis) return;
  if (o && o.now) speechSynthesis.cancel(); else if (speechSynthesis.pending) speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.rate = (o && o.rate) || 1; u.pitch = (o && o.pitch) || 1; u.volume = .95;
  const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); if (vs.length) u.voice = vs.find(v => /US|GB/i.test(v.lang)) || vs[0];
  speechSynthesis.speak(u);
}
const ump = t => say(t, { rate: 1.15, pitch: .75, now: true });
const announcer = t => say(t, { rate: .92, pitch: .9 });

// react to every play call in the game
const _banner = showBanner;
showBanner = function (a, b, d) {
  _banner(a, b, d);
  const t = String(a).replace(/<[^>]*>/g, ''), home = G && human(bat());
  if (/HOME RUN|GRAND SLAM/.test(t)) { roar(1, 1300); tune(HOMER, 170, .08); announcer(t.includes('GRAND') ? 'Grand slam! Unbelievable!' : "It's outta here!"); }
  else if (/Triple|Double!|Single|Bunt single|Sac fly|Infield/.test(t)) { roar(t.includes('Triple') ? .7 : t.includes('Double') ? .55 : .4, 1150); }
  else if (/What a catch/.test(t)) { roar(.75, 1200); announcer('What a catch!'); }
  else if (/Double play/.test(t)) { roar(.5, 900); ump('Out!'); }
  else if (/Strike three/.test(t)) { ump('Strike three!'); roar(.35, home ? 420 : 1050); }
  else if (/Swing and a miss|^Strike!|Missed the bunt/.test(t)) ump('Strike!');
  else if (/Ball four/.test(t)) { ump('Ball four!'); roar(.2, 950); }
  else if (/^Ball$/.test(t)) ump('Ball.');
  else if (/Foul/.test(t)) { ump('Foul ball!'); roar(.1, 800); }
  else if (/Picked off|^Out!|Fielder|Sacrifice/.test(t)) { ump('Out!'); roar(.25, home ? 420 : 1000); }
  else if (/^Safe/.test(t)) ump('Safe!');
  else if (/Error|Wild throw/.test(t)) roar(.4, 1000);
  else if (/Play ball/.test(t)) { announcer('Welcome to the Vrijthof Ballpark! Play ball!'); roar(.5, 1100); }
  if (b && /steals/.test(b)) { ump('Safe!'); roar(.35, 1100); }
  if (b && /Caught stealing/.test(b)) { ump("He's out!"); roar(.3, 600); }
};
const _over = window.onGameOver;
window.onGameOver = snap => {
  _over(snap);
  const win = snap.score[0] > snap.score[1] ? 0 : 1, happy = snap.cfg.mode === '2p' || win === 0;
  setTimeout(() => { tune(happy ? VICTORY : SAD, happy ? 140 : 70, .08); roar(happy ? .9 : .4, happy ? 1200 : 450); announcer((win ? (snap.cfg.mode === '2p' ? 'Player 2' : 'The bot') : 'Player 1') + ' wins the ball game!'); }, 300);
};

// ---------- stadium director: watches the game and cues sound ----------
const S = { half: '', ann: '', riffAt: 0 };
setInterval(() => {
  if (!BUS) return;
  const scr = document.querySelector('.screen.on'), id = scr ? scr.id : '';
  if (SND.music && !G && ['title', 'select', 'how', 'controls'].includes(id)) startTitle(); else stopTitle();
  boost *= .9;
  const base = !G ? (id === 'over' ? .1 : 0) : paused ? .025 : G.phase === 'pitch' ? .05 : .1;
  crowdSet(Math.min(.85, base + boost * .7), boost > .08 ? crowdTone : 700);
  if (!G) { S.half = ''; S.ann = ''; return; }
  if (paused) { if (window.speechSynthesis) speechSynthesis.cancel(); return; }
  const now = performance.now(), half = G.half + '-' + G.inning;
  if (half !== S.half) { // new half inning: organ break and applause
    if (S.half) { setTimeout(() => tune(RIFFS[Math.floor(Math.random() * RIFFS.length)], 150), 200); roar(.3, 1000); }
    S.half = half; S.riffAt = now + 2500;
  }
  const key = half + ':' + G.order[bat()];
  if (G.phase === 'ready' && key !== S.ann) { // new batter: announce, then a walk-up riff
    S.ann = key; const h = batter();
    announcer(`Now batting for ${bat() ? (G.cfg.mode === '2p' ? 'Player 2' : 'the bot') : 'Player 1'}, the ${POS_NAME[batSlot()].toLowerCase()}, ${h.name}!`);
    const risp = (G.bases[1] || G.bases[2]) && G.outs < 2;
    if (now > S.riffAt) {
      if (risp && Math.random() < .55) setTimeout(() => { tune(CHARGE, 168, .08); setTimeout(() => { roar(.6, 1250); say('Charge!', { rate: 1.1, pitch: 1.1 }); }, 1600); }, 2600);
      else if (Math.random() < .4) setTimeout(() => tune(RIFFS[Math.floor(Math.random() * RIFFS.length)], 150), 2600);
      else if (Math.random() < .3) setTimeout(clapChant, 2600);
      S.riffAt = now + 6000;
    }
  }
}, 120);
