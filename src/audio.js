/* ============================================================
   RUNE SWEEPER — audio.js  (WebAudio 칩튠)
   ============================================================ */
window.RS = window.RS || {};
(function () {
  const A = window.RS.A = {};
  let ctx = null, master = null, limiter = null, sfxBus = null, musBus = null;
  const chans = [];
  let cur = 0, muted = false, musicOn = true, mood = "title", step = 0, seqTimer = null, trim = 1;
  try { muted = localStorage.getItem("rs_mute") === "1"; musicOn = localStorage.getItem("rs_music") !== "0"; } catch (e) {}

  const MOODS = {
    title: { bpm: 92, root: 62, scale: [0, 2, 4, 7, 9], prog: [0, 5, 3, 4], lead: "triangle", bass: "sine" },
    explore: { bpm: 104, root: 60, scale: [0, 2, 4, 5, 7, 9], prog: [0, 3, 5, 4], lead: "square", bass: "triangle" },
    tense: { bpm: 126, root: 57, scale: [0, 1, 3, 5, 7, 8], prog: [0, 4, 2, 5], lead: "sawtooth", bass: "square" }
  };
  const SFX = { click: 1, open: 0.8, hit: 1.15, hurt: 1.2, levelup: 1.1, flag: 0.8, chord: 1, heal: 0.9, orb: 0.9, mine: 1.1, chest: 1, boss: 1.1, portal: 1, win: 1.1, fail: 1, brick: 0.9, step: 0.5, got: 0.9 };

  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9;
      limiter = ctx.createWaveShaper();
      const N = 2048, curve = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        const x = (i / (N - 1)) * 2 - 1, a = Math.abs(x);
        const y = (a <= 0.6 ? a : 0.6 + 0.4 * Math.tanh((a - 0.6) / 0.4)) * 0.95;
        curve[i] = x < 0 ? -y : y;
      }
      limiter.curve = curve; limiter.oversample = "2x";
      master.connect(limiter); limiter.connect(ctx.destination);
      sfxBus = ctx.createGain(); sfxBus.gain.value = 1.0; sfxBus.connect(master);
      musBus = ctx.createGain(); musBus.gain.value = musicOn ? 0.34 : 0; musBus.connect(master);
      for (let i = 0; i < 2; i++) { const g = ctx.createGain(); g.gain.value = i === 0 ? 1 : 0.0001; g.connect(musBus); chans.push(g); }
      const dl = ctx.createDelay(0.5); dl.delayTime.value = 0.21;
      const fb = ctx.createGain(); fb.gain.value = 0.18; const wet = ctx.createGain(); wet.gain.value = 0.15;
      dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(master);
      A.rev = dl;
    } catch (e) { ctx = null; }
    return ctx;
  }

  function tone(freq, dur, type, vol, slide, dest, when, glide) {
    const c = ensure(); if (!c) return;
    if (c.state === "suspended") c.resume();
    const t0 = when == null ? c.currentTime : when;
    const k = dest && chans.indexOf(dest) >= 0 ? 1 : trim;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || "triangle";
    o.frequency.setValueAtTime(Math.max(20, freq), t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t0 + dur);
    if (glide) o.frequency.linearRampToValueAtTime(Math.max(20, glide), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, (vol || 0.12) * k), t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest || sfxBus);
    o.start(t0); o.stop(t0 + dur + 0.03);
  }
  function noise(dur, vol, filterFreq, type, when) {
    const c = ensure(); if (!c) return;
    if (c.state === "suspended") c.resume();
    const t0 = when == null ? c.currentTime : when;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const fl = c.createBiquadFilter(); fl.type = type || "bandpass"; fl.frequency.value = filterFreq || 1400; fl.Q.value = 0.9;
    const g = c.createGain(); g.gain.setValueAtTime((vol || 0.08) * trim, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(fl); fl.connect(g); g.connect(sfxBus);
    src.start(t0); src.stop(t0 + dur + 0.02);
  }
  const now = () => ctx ? ctx.currentTime : 0;

  const S = {
    click() { tone(720, 0.05, "square", 0.07, 0.7); },
    open() { noise(0.05, 0.1, 2000); tone(480, 0.06, "triangle", 0.08, 1.2); },
    step() { noise(0.03, 0.06, 900); },
    flag() { tone(920, 0.05, "square", 0.08); },
    chord() { [660, 880, 1180].forEach((f, i) => tone(f, 0.09, "triangle", 0.08, null, null, now() + i * 0.045)); },
    hit() { noise(0.06, 0.24, 900); tone(240, 0.08, "square", 0.1, 0.5); },
    hurt() { tone(200, 0.16, "sawtooth", 0.12, 0.5); noise(0.12, 0.14, 500, "lowpass"); },
    heal() { [523, 659, 784].forEach((f, i) => tone(f, 0.16, "sine", 0.09, null, null, now() + i * 0.06)); },
    orb() { tone(1200, 0.25, "sine", 0.08, 1.5); tone(1800, 0.2, "triangle", 0.05, 1.4); },
    mine() { noise(0.2, 0.28, 300, "lowpass"); tone(120, 0.2, "sawtooth", 0.12, 0.6); },
    chest() { tone(880, 0.08, "square", 0.09); tone(1320, 0.14, "square", 0.08, null, null, now() + 0.07); },
    brick() { noise(0.05, 0.18, 800); tone(300, 0.05, "square", 0.06, 0.7); },
    levelup() { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, 0.2, "triangle", 0.1, null, null, now() + i * 0.075)); },
    boss() { tone(110, 0.6, "sawtooth", 0.12, 0.7); tone(82, 0.8, "square", 0.09, 0.8); noise(0.5, 0.12, 220, "lowpass"); },
    portal() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.3, "sine", 0.09, null, null, now() + i * 0.11)); },
    win() { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, 0.26, "square", 0.09, null, null, now() + i * 0.11)); },
    fail() { [392, 349, 294, 220].forEach((f, i) => tone(f, 0.3, "triangle", 0.09, null, null, now() + i * 0.14)); },
    got() { tone(1046, 0.06, "square", 0.07); tone(1568, 0.1, "square", 0.06, null, null, now() + 0.05); }
  };

  A.play = function (name) {
    if (muted) return;
    if (!ensure()) return;
    trim = SFX[name] || 1;
    (S[name] || S.click)();
  };

  function note(m, dur, type, vol, when) {
    const c = ensure(); if (!c) return;
    tone(mtof(m), dur, type, vol, null, chans[cur], when);
  }

  function scheduleStep(s, t, M) {
    const bar = Math.floor(s / 8) % 4;
    const beat = s % 8;
    const chordRoot = M.root + M.prog[bar];
    if (beat === 0) { note(chordRoot, 0.6, M.bass, 0.12, t); note(chordRoot + 7, 0.5, M.bass, 0.055, t); }
    if (beat === 4) note(chordRoot + 5, 0.5, M.bass, 0.08, t);
    const deg = M.scale[(beat * 3 + bar) % M.scale.length];
    if (beat % 2 === 0) note(chordRoot + 12 + deg, 0.18, M.lead, 0.055, t);
    if (beat === 6 && bar % 2 === 0) note(chordRoot + 19, 0.12, M.lead, 0.04, t);
    if (beat % 4 === 2) noise(0.03, 0.03, 5200, "highpass", t);
  }

  let stepAt = 0;
  function tick() {
    const c = ensure(); if (!c) return;
    const M = MOODS[mood] || MOODS.explore;
    const spb = 60 / M.bpm / 2;
    while (stepAt < c.currentTime + 0.25) {
      scheduleStep(step, stepAt, M);
      step++; stepAt += spb;
    }
  }

  A.startMusic = function () {
    if (!ensure() || !musicOn) return;
    if (seqTimer) return;
    stepAt = ctx.currentTime + 0.1;
    seqTimer = setInterval(tick, 90);
  };
  A.stopMusic = function () { if (seqTimer) { clearInterval(seqTimer); seqTimer = null; } };
  A.setMood = function (m) {
    if (m === mood) return;
    mood = m;
    if (!ctx) return;
    const c = chans[cur], n = chans[1 - cur];
    c.gain.cancelScheduledValues(ctx.currentTime);
    c.gain.setValueAtTime(c.gain.value, ctx.currentTime);
    c.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
    n.gain.cancelScheduledValues(ctx.currentTime);
    n.gain.setValueAtTime(0.0001, ctx.currentTime);
    n.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.6);
    cur = 1 - cur;
  };
  A.unlock = function () { const c = ensure(); if (c && c.state === "suspended") c.resume(); if (musicOn) A.startMusic(); };
  A.setMuted = function (v) { muted = v; if (master) master.gain.value = v ? 0 : 0.9; try { localStorage.setItem("rs_mute", v ? "1" : "0"); } catch (e) {} };
  A.setMusic = function (v) { musicOn = v; if (musBus) musBus.gain.value = v ? 0.34 : 0; try { localStorage.setItem("rs_music", v ? "1" : "0"); } catch (e) {} if (v) A.startMusic(); };
  A.isMuted = () => muted; A.isMusic = () => musicOn;
})();
