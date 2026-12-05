'use strict';
/* STORMFALL ROYALE - utilities, noise, audio */
(function () {
const G = window.G = {};
G.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
G.lerp = (a, b, t) => a + (b - a) * t;
G.smooth = (a, b, x) => { const t = G.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
G.rand = (a, b) => a + Math.random() * (b - a);
G.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
G.angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
G.seeded = function (seed) { let s = seed >>> 0; return function () { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const SEED = 1337;
function hash2(ix, iz) { let h = (Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + SEED * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function vnoise(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz), b = hash2(ix + 1, iz), c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
G.noise = vnoise;
G.fbm = function (x, z, oct) { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < oct; i++) { s += a * vnoise(x * f, z * f); n += a; a *= 0.5; f *= 2.03; } return s / n; };

/* ---------- Audio (WebAudio beeps + noise) ---------- */
G.Audio = (function () {
  let ctx = null, master = null, noiseBuf = null, muted = false, voices = 0, engine = null, amb = null, sfx = null, mus = null, far = null, bus = null, loops = {}, music = null;
  const VOL = { master: 1, music: 0.6, sfx: 1 };
  const L = { x: 0, y: 0, z: 0, yaw: 0 };
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.45 * VOL.master; master.connect(ctx.destination);
      sfx = ctx.createGain(); sfx.gain.value = VOL.sfx; sfx.connect(master); mus = ctx.createGain(); mus.gain.value = VOL.music; mus.connect(master);
      far = ctx.createBiquadFilter(); far.type = 'lowpass'; far.frequency.value = 900; far.Q.value = 0.4; far.connect(sfx); bus = sfx; // v5: distant sounds go through a muffling low-pass
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ctx = null; }
  }
  function route(g, pan) {
    const out = bus || master; if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = G.Audio && G.Audio.mono ? 0 : G.clamp(pan || 0, -1, 1); g.connect(p); p.connect(out); } else g.connect(out);
  }
  function tone(f, dur, type, vol, slide, delay, pan) {
    if (!ctx || muted || voices > 40) return;
    const t = ctx.currentTime + (delay || 0); const o = ctx.createOscillator(); o.type = type || 'square';
    o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); route(g, pan); o.start(t); o.stop(t + dur + 0.02); voices++; o.onended = () => voices--;
  }
  function noise(dur, vol, fc, type, pan, delay, fcEnd) {
    if (!ctx || muted || voices > 40) return;
    const t = ctx.currentTime + (delay || 0); const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type || 'lowpass'; f.frequency.setValueAtTime(fc, t);
    if (fcEnd) f.frequency.exponentialRampToValueAtTime(fcEnd, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); route(g, pan); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02); voices++; s.onended = () => voices--;
  }
  const S = {
    dual: (v, p) => { noise(0.12, 0.5 * v, 2500, 'bandpass', p, 0, 600); tone(300, 0.08, 'square', 0.15 * v, 90, 0, p); tone(340, 0.06, 'square', 0.1 * v, 100, 0.03, p); },
    pistol: (v, p) => { noise(0.12, 0.5 * v, 2500, 'bandpass', p, 0, 600); tone(300, 0.08, 'square', 0.15 * v, 90, 0, p); },
    shotgun: (v, p) => { noise(0.35, 0.9 * v, 1800, 'lowpass', p, 0, 200); tone(120, 0.2, 'sawtooth', 0.3 * v, 40, 0, p); },
    ar: (v, p) => { noise(0.1, 0.55 * v, 3200, 'bandpass', p, 0, 800); tone(220, 0.07, 'square', 0.18 * v, 70, 0, p); },
    smg: (v, p) => { noise(0.07, 0.4 * v, 4000, 'bandpass', p, 0, 1200); tone(380, 0.05, 'square', 0.12 * v, 120, 0, p); },
    sniper: (v, p) => { noise(0.5, 0.9 * v, 1500, 'lowpass', p, 0, 120); tone(90, 0.4, 'sawtooth', 0.35 * v, 30, 0, p); },
    rocket: (v, p) => { noise(0.5, 0.6 * v, 900, 'lowpass', p, 0, 200); tone(150, 0.4, 'sawtooth', 0.2 * v, 60, 0, p); },
    explosion: (v, p) => { noise(1.1, 1.0 * v, 700, 'lowpass', p, 0, 60); tone(70, 0.8, 'sawtooth', 0.4 * v, 25, 0, p); },
    reload: (v, p) => { tone(900, 0.04, 'square', 0.12 * v, 0, 0, p); tone(600, 0.05, 'square', 0.12 * v, 0, 0.18, p); tone(1100, 0.04, 'square', 0.1 * v, 0, 0.5, p); },
    empty: (v, p) => tone(200, 0.05, 'square', 0.12 * v, 0, 0, p),
    pickup: (v) => { tone(660, 0.07, 'triangle', 0.25 * v); tone(990, 0.1, 'triangle', 0.25 * v, 0, 0.06); },
    chest: (v, p, r) => { const n = 3 + (r || 0), base = [523, 587, 659, 784, 880, 1047, 1175, 1319]; for (let i = 0; i < n; i++) tone(base[i] * (r >= 3 ? 1.0 : 1), 0.18, 'triangle', 0.25 * v, 0, i * 0.07, p); if (r >= 3) tone(base[n - 1] * 2, 0.4, 'sine', 0.12 * v, 0, n * 0.07, p); }, // v5 longer arpeggio for rarer chests
    hit: (v) => tone(1500, 0.05, 'square', 0.14 * v, 900),
    pinata: (v, p) => { noise(0.18, 0.3 * v, 1800, 'bandpass', p); for (let i = 0; i < 6; i++) tone(900 + Math.random() * 1400, 0.05, 'triangle', 0.06 * v, 600, 0.04 + i * 0.05, p); },
    boing: (v, p) => { tone(180, 0.35, 'sine', 0.22 * v, 620, 0, p); tone(360, 0.25, 'triangle', 0.08 * v, 900, 0.03, p); },
    hitsh: (v) => { tone(2300, 0.05, 'triangle', 0.13 * v, 1700); tone(3400, 0.04, 'sine', 0.07 * v, 2600, 0.015); },
    headshot: (v) => { tone(2000, 0.08, 'square', 0.18 * v, 1200); tone(1000, 0.1, 'triangle', 0.18 * v, 0, 0.03); },
    hurt: (v) => { tone(160, 0.18, 'sawtooth', 0.3 * v, 70); noise(0.1, 0.2 * v, 1200, 'lowpass'); },
    build: (v, p) => { noise(0.12, 0.5 * v, 500, 'lowpass', p); tone(140, 0.09, 'square', 0.18 * v, 70, 0, p); },
    harvest: (v, p) => { noise(0.08, 0.5 * v, 1800, 'bandpass', p); tone(260, 0.06, 'square', 0.12 * v, 160, 0, p); },
    break: (v, p) => { noise(0.4, 0.6 * v, 1200, 'lowpass', p, 0, 150); },
    heal: (v) => { tone(520, 0.12, 'sine', 0.22 * v); tone(780, 0.14, 'sine', 0.22 * v, 0, 0.1); },
    drink: (v) => { for (let i = 0; i < 3; i++) tone(300 + i * 40, 0.1, 'sine', 0.12 * v, 200, i * 0.12); },
    jump: (v) => tone(300, 0.15, 'sine', 0.15 * v, 600),
    glide: (v) => noise(0.6, 0.35 * v, 600, 'bandpass', 0, 0, 1800),
    splash: (v, p) => noise(0.3, 0.4 * v, 1500, 'bandpass', p, 0, 400),
    storm: (v) => { tone(220, 0.5, 'sawtooth', 0.15 * v, 160); tone(165, 0.6, 'sawtooth', 0.15 * v, 110, 0.3); },
    victory: (v) => { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.28, 'triangle', 0.3 * v, 0, i * 0.15)); },
    levelup: (v) => { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.22, 'triangle', 0.28 * v, 0, i * 0.09)); },
    elim: (v) => { [440, 370, 311, 247].forEach((f, i) => tone(f, 0.3, 'sawtooth', 0.22 * v, 0, i * 0.18)); },
    click: (v) => tone(800, 0.04, 'square', 0.1 * v, 600),
    emote: (v, p) => { [392, 523, 659, 523].forEach((f, i) => tone(f, 0.12, 'square', 0.12 * v, 0, i * 0.1, p)); },
    kill: (v) => { tone(880, 0.1, 'square', 0.2 * v); tone(1320, 0.18, 'square', 0.2 * v, 0, 0.09); },
    bus: (v) => { tone(180, 0.35, 'sawtooth', 0.2 * v, 0); tone(240, 0.5, 'sawtooth', 0.2 * v, 0, 0.35); },
    crash: (v, p) => { noise(0.3, 0.7 * v, 600, 'lowpass', p, 0, 120); },
    step: (v, p) => { noise(0.07, 0.13 * v, 520 + Math.random() * 200, 'lowpass', p); },
    steps: (v, p) => { noise(0.09, 0.11 * v, 3200, 'highpass', p, 0, 6000); },
    stepb: (v, p) => { noise(0.05, 0.16 * v, 1400 + Math.random() * 400, 'bandpass', p); tone(150 + Math.random() * 30, 0.04, 'square', 0.05 * v, 90, 0, p); },
    chirp: (v, p) => { const f = 2400 + Math.random() * 1400; tone(f, 0.06, 'sine', 0.05 * v, f * 1.5, 0, p); tone(f * 1.1, 0.07, 'sine', 0.05 * v, f * 0.8, 0.09, p); if (Math.random() < 0.6) tone(f * 1.25, 0.06, 'sine', 0.04 * v, f * 1.6, 0.2, p); },
    whoosh: (v) => noise(0.35, 0.25 * v, 500, 'bandpass', 0, 0, 2200),
    whiz: (v, p) => { noise(0.16, 0.3 * v, 3000, 'bandpass', p, 0, 900); tone(1800, 0.12, 'sine', 0.05 * v, 700, 0, p); },
    shieldbreak: (v, p) => { [1568, 1175, 880, 659].forEach((f, i) => tone(f, 0.1, 'triangle', 0.14 * v, f * 0.7, i * 0.04, p)); noise(0.25, 0.25 * v, 4200, 'highpass', p); },
    heartbeat: (v) => { tone(62, 0.12, 'sine', 0.45 * v, 40); tone(58, 0.14, 'sine', 0.35 * v, 38, 0.2); },
    elimconfirm: (v) => { tone(660, 0.08, 'square', 0.16 * v); tone(990, 0.1, 'square', 0.16 * v, 0, 0.07); tone(1320, 0.22, 'triangle', 0.2 * v, 0, 0.15); },
    slide: (v, p) => { noise(0.55, 0.32 * v, 900, 'bandpass', p, 0, 320); noise(0.3, 0.12 * v, 2600, 'highpass', p, 0.05); },
    mantle: (v, p) => { noise(0.14, 0.22 * v, 700, 'lowpass', p); tone(180, 0.08, 'triangle', 0.08 * v, 120, 0.12, p); },
    stepst: (v, p) => { noise(0.05, 0.17 * v, 2200 + Math.random() * 600, 'bandpass', p); tone(320 + Math.random() * 60, 0.03, 'triangle', 0.04 * v, 200, 0, p); },
    stepm: (v, p) => { noise(0.04, 0.12 * v, 3400, 'bandpass', p); tone(620 + Math.random() * 120, 0.09, 'triangle', 0.06 * v, 560, 0, p); },
    stepsn: (v, p) => { noise(0.12, 0.14 * v, 900 + Math.random() * 300, 'lowpass', p, 0, 300); },
    burst: (v, p) => { noise(0.08, 0.5 * v, 3600, 'bandpass', p, 0, 900); tone(250, 0.06, 'square', 0.16 * v, 80, 0, p); },
    munch: (v, p) => { for (let i = 0; i < 3; i++) noise(0.05, 0.2 * v, 1400 + i * 300, 'bandpass', p, i * 0.12); },
    boing: (v, p) => { tone(180, 0.35, 'sine', 0.3 * v, 720, 0, p); tone(360, 0.25, 'triangle', 0.1 * v, 900, 0.05, p); },
    crit: (v, p) => { tone(1320, 0.08, 'triangle', 0.22 * v, 0, 0, p); tone(1760, 0.12, 'triangle', 0.18 * v, 0, 0.05, p); },
    build_wood: (v, p) => { noise(0.1, 0.5 * v, 700, 'lowpass', p); tone(160, 0.08, 'square', 0.15 * v, 90, 0, p); tone(240, 0.05, 'triangle', 0.08 * v, 0, 0.04, p); },
    build_stone: (v, p) => { noise(0.14, 0.55 * v, 420, 'lowpass', p); tone(110, 0.1, 'square', 0.18 * v, 60, 0, p); },
    build_metal: (v, p) => { noise(0.08, 0.35 * v, 2600, 'bandpass', p); tone(420, 0.18, 'triangle', 0.14 * v, 380, 0, p); tone(630, 0.14, 'triangle', 0.07 * v, 0, 0.02, p); },
    brk_wood: (v, p) => { noise(0.35, 0.6 * v, 1400, 'lowpass', p, 0, 200); tone(140, 0.12, 'sawtooth', 0.1 * v, 60, 0.03, p); },
    brk_stone: (v, p) => { noise(0.5, 0.7 * v, 800, 'lowpass', p, 0, 90); },
    brk_metal: (v, p) => { noise(0.3, 0.45 * v, 3000, 'bandpass', p, 0, 600); tone(520, 0.4, 'triangle', 0.14 * v, 300, 0, p); },
    edit: (v, p) => { tone(880, 0.05, 'square', 0.1 * v, 0, 0, p); noise(0.08, 0.3 * v, 1800, 'bandpass', p, 0.03); },
    smoke: (v, p) => { noise(1.6, 0.4 * v, 1600, 'highpass', p, 0, 500); tone(90, 0.3, 'sine', 0.2 * v, 50, 0, p); },
    chesthum: (v, p) => { tone(392, 0.9, 'sine', 0.08 * v, 0, 0, p); tone(587, 0.9, 'sine', 0.05 * v, 0, 0.1, p); tone(784, 0.6, 'sine', 0.03 * v, 0, 0.3, p); },
    pk_weapon: (v) => { noise(0.08, 0.25 * v, 1800, 'bandpass'); tone(330, 0.06, 'square', 0.1 * v, 0, 0.04); tone(660, 0.08, 'triangle', 0.15 * v, 0, 0.08); },
    pk_ammo: (v) => { for (let i = 0; i < 3; i++) tone(2000 + i * 300, 0.03, 'triangle', 0.08 * v, 0, i * 0.04); },
    pk_heal: (v) => { tone(523, 0.1, 'sine', 0.2 * v); tone(784, 0.14, 'sine', 0.18 * v, 0, 0.07); },
    pk_gadget: (v) => { tone(440, 0.06, 'square', 0.1 * v); tone(330, 0.08, 'square', 0.1 * v, 0, 0.06); },
    thunder: (v, p) => { noise(1.8, 0.7 * v, 300, 'lowpass', p, 0, 60); noise(0.4, 0.4 * v, 1400, 'lowpass', p, 0, 200); },
    beep: (v) => { tone(880, 0.09, 'square', 0.12 * v); },
    fanfare: (v) => { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i === 6 ? 0.7 : 0.16, 'triangle', 0.2 * v, 0, i * 0.12)); tone(262, 1.2, 'sine', 0.15 * v, 0, 0.6); },
    defeat: (v) => { [392, 349, 311, 262].forEach((f, i) => tone(f, i === 3 ? 0.8 : 0.25, 'triangle', 0.16 * v, 0, i * 0.22)); },
    hover: (v) => { tone(1400, 0.03, 'sine', 0.05 * v); },
    ping: (v) => { tone(1046, 0.08, 'sine', 0.2 * v); tone(1568, 0.16, 'sine', 0.16 * v, 0, 0.07); },
    poi: (v) => { tone(659, 0.2, 'sine', 0.1 * v); tone(988, 0.3, 'sine', 0.08 * v, 0, 0.12); },
    puff: (v, p) => { noise(0.12, 0.08 * v, 700, 'lowpass', p); },
    pk_mats: (v) => { noise(0.06, 0.2 * v, 900, 'lowpass'); tone(500, 0.05, 'triangle', 0.1 * v, 0, 0.03); },
  };
  const maxD = { dual: 120, shotgun: 160, sniper: 300, rocket: 220, explosion: 300, ar: 180, smg: 140, pistol: 120, reload: 30, build: 60, harvest: 50, break: 90, emote: 40, crash: 80, step: 25, steps: 25, stepb: 25, stepst: 25, stepm: 28, stepsn: 25, slide: 40, mantle: 30, whiz: 20, shieldbreak: 60, chest: 40, splash: 40, burst: 175, munch: 20, boing: 30, crit: 40, build_wood: 60, build_stone: 60, build_metal: 60, brk_wood: 90, brk_stone: 90, brk_metal: 90, edit: 40, smoke: 70, chesthum: 16, thunder: 2000, puff: 18 };
  return {
    L, init, tone, noise, get ctx() { return ctx; },
    play(name, vol, pan, ex) { if (!ctx || muted) return; const f = S[name]; if (f) f(vol === undefined ? 1 : vol, pan || 0, ex); },
    at(name, x, y, z, vol, ex) {
      if (!ctx || muted) return; const dx = x - L.x, dz = z - L.z, dy = y - L.y; const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      const md = maxD[name] || 100; if (d > md) return; const v = Math.pow(1 - d / md, 1.6) * (vol === undefined ? 1 : vol);
      const rx = Math.cos(L.yaw), rz = -Math.sin(L.yaw); const pan = d > 0.5 ? (dx * rx + dz * rz) / d : 0;
      if (G.Audio.onAt) G.Audio.onAt(name, x, y, z, d); const f = S[name]; if (f) { bus = d > md * 0.42 ? far : sfx; try { f(v, pan, ex); } finally { bus = sfx; } }
    },
    toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.45 * VOL.master; return muted; },
    setVolumes(m, mu, s) { VOL.master = m; VOL.music = mu; VOL.sfx = s; if (!ctx) return; if (!muted) master.gain.value = 0.45 * m; mus.gain.value = mu; sfx.gain.value = s; },
    get vol() { return VOL; },
    /* v5 looping ambience beds: storm rumble, shoreline water, night insects; set(level 0..1) each frame */
    loop(kind) {
      if (!ctx) return null; if (loops[kind]) return loops[kind]; const g = ctx.createGain(); g.gain.value = 0; g.connect(sfx); let nodes = [];
      if (kind === 'storm' || kind === 'water') { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = kind === 'storm' ? 180 : 650;
        const lfo = ctx.createOscillator(); lfo.frequency.value = kind === 'storm' ? 0.23 : 0.17; const lg = ctx.createGain(); lg.gain.value = kind === 'storm' ? 70 : 260; lfo.connect(lg); lg.connect(f.frequency); s.connect(f); f.connect(g); s.start(); lfo.start(); nodes = [s, lfo]; }
      else if (kind === 'insects') { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 4300; const am = ctx.createGain(); am.gain.value = 0; const lfo = ctx.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 14; const lg = ctx.createGain(); lg.gain.value = 0.5; lfo.connect(lg); lg.connect(am.gain); o.connect(am); am.connect(g); o.start(); lfo.start(); nodes = [o, lfo]; }
      const L2 = { g, lvl: 0, max: kind === 'storm' ? 0.55 : kind === 'water' ? 0.22 : 0.03, set(v, dt) { L2.lvl += (v - L2.lvl) * Math.min(1, (dt || 0.05) * 2); g.gain.value = muted ? 0 : L2.lvl * L2.max; }, stop() { for (const n of nodes) try { n.stop(); } catch (e) { } g.disconnect(); delete loops[kind]; } };
      loops[kind] = L2; return L2;
    },
    stopLoops() { for (const k in loops) loops[k].stop(); },
    get muted() { return muted; },
    engineStart() {
      if (!ctx || engine) return; const o = ctx.createOscillator(); o.type = 'sawtooth'; const g = ctx.createGain(); g.gain.value = 0.06;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400; o.connect(f); f.connect(g); g.connect(sfx); o.start(); engine = { o, g };
    },
    engineSet(sp) { if (engine) { engine.o.frequency.value = 50 + sp * 4; engine.g.gain.value = muted ? 0 : 0.05 + sp * 0.002; } },
    engineStop() { if (engine) { try { engine.o.stop(); } catch (e) { } engine = null; } },
    /* v5 procedural lobby music: a four-chord loop with pad, bass, arpeggio and soft drums, generated live (no audio files) */
    musicStart() {
      if (!ctx || music) return; const bpm = 104, beat = 60 / bpm; const prog = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]]; const root = 220 * Math.pow(2, -2 / 12); let step = 0, next = ctx.currentTime + 0.1;
      const nt = (semi) => root * Math.pow(2, semi / 12);
      const voice = (f, t, dur, type, vol, cut) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.06, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        let n = o; if (cut) { const f2 = ctx.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = cut; o.connect(f2); n = f2; } n.connect(g); g.connect(mus); o.start(t); o.stop(t + dur + 0.05); };
      const hit = (t, fc, vol, dur) => { const s = ctx.createBufferSource(); s.buffer = noiseBuf; const f = ctx.createBiquadFilter(); f.type = fc > 2000 ? 'highpass' : 'lowpass'; f.frequency.value = fc; const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(mus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02); };
      const kick = (t) => { const o = ctx.createOscillator(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.18); const g = ctx.createGain(); g.gain.setValueAtTime(0.32, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(g); g.connect(mus); o.start(t); o.stop(t + 0.25); };
      const tick = () => { if (!music) return; while (next < ctx.currentTime + 0.25) { const bar = Math.floor(step / 8) % 4, ch = prog[bar], s8 = step % 8, t = next;
          if (s8 === 0) for (const n of ch) voice(nt(n), t, beat * 4.1, 'sawtooth', 0.018, 1100);
          if (s8 % 2 === 0) voice(nt(ch[0] - 12), t, beat * 0.9, 'triangle', 0.09, 600);
          voice(nt(ch[s8 % 3] + 12 + (s8 >= 6 ? 12 : 0)), t, beat * 0.45, 'triangle', 0.035, 3000);
          if (s8 === 0 || s8 === 4) kick(t); if (s8 === 2 || s8 === 6) hit(t, 1800, 0.08, 0.14); hit(t, 7000, 0.025, 0.04);
          step++; next += beat / 2; } };
      music = setInterval(tick, 90); tick();
    },
    musicStop() { if (music) { clearInterval(music); music = null; } },
    lobbyMusic() {
      if (!ctx) return; const notes = [262, 330, 392, 330, 294, 370, 440, 370]; let i = 0;
      G._music = setInterval(() => { if (muted) return; tone(notes[i % 8], 0.4, 'triangle', 0.07, 0); if (i % 4 === 0) tone(notes[i % 8] / 2, 0.8, 'sine', 0.08); i++; }, 380);
    },
    stopMusic() { clearInterval(G._music); },
    /* ambience: looping filtered wind (louder when high / fast) + occasional birds near the ground */
    ambientStart() {
      if (!ctx || amb) return; const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; const g = ctx.createGain(); g.gain.value = 0.0;
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.11; const lg = ctx.createGain(); lg.gain.value = 140; lfo.connect(lg); lg.connect(f.frequency); s.connect(f); f.connect(g); g.connect(sfx); s.start(); lfo.start(); amb = { s, g, f, lfo, t: 3, base: 0.03 };
    },
    ambientStop() { if (amb) { try { amb.s.stop(); amb.lfo.stop(); } catch (e) { } amb = null; } },
    ambTick(dt, alt, speed) {
      if (!amb) return; const w = 0.025 + Math.min(0.2, Math.max(0, (alt - 20) * 0.0007) + speed * 0.0035); amb.g.gain.value += (w - amb.g.gain.value) * Math.min(1, dt * 2); amb.f.frequency.value = 380 + speed * 14 + Math.max(0, alt) * 0.5;
      amb.t -= dt; if (amb.t <= 0) { amb.t = 3 + Math.random() * 7; if (alt < 40 && !muted) S.chirp(0.5 + Math.random() * 0.5, (Math.random() - 0.5) * 1.6); }
    }
  };
})();
})();
