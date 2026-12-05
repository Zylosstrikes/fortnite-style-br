'use strict';
/* Main: renderer, input, camera, storm, bus, game flow */
(function () {
const G = window.G, T = THREE, $ = id => document.getElementById(id), Q = new URLSearchParams(location.search);
const NOLOCK = !!(navigator.webdriver || Q.has('nolock'));
const state = G.state = { phase: 'loading', paused: false, mapOpen: false, helpOpen: false, ended: false, spec: null, deathTime: 0, matchOver: false };
let renderer, scene, camera, sun, sky, sunDisc, stormMesh, stormMat, lootViz = [], ghost = {}, lastT = 0, orbit = Math.random() * 6;
const keys = G.keys = {}; const mouse = { l: false, r: false, lEdge: false }; let yaw = 0, pitch = 0, fovCur = 72;
G.setLook = (y, p) => { yaw = y; pitch = p; };
/* One look path for mouse, touch and arrow keys: sensitivity, invert-Y and pitch limit all live here. */
const LS = G.settings; let lobbyYaw = 0, lobbyElev = 0;
const pitchMax = () => LS.pitch * Math.PI / 180;
function lookBy(dx, dy, base) { const z = G.scoped ? 0.35 * LS.adsSens / 0.7 : mouse.r ? LS.adsSens : 1, k = base * LS.sens * z; yaw -= dx * k; pitch = G.clamp(pitch - dy * k * (LS.invertY ? -1 : 1), -pitchMax(), pitchMax()); }
G.lookBy = lookBy; G.onSettings = () => { pitch = G.clamp(pitch, -pitchMax(), pitchMax()); };
let dragging = false, dragX = 0, dragY = 0, dragMoved = 0, dragT = 0, everLocked = false; const dragMode = () => NOLOCK || !!G.lockFailed || !$('c').requestPointerLock;
window.addEventListener('error', e => { const b = $('errbox'); b.style.display = 'block'; b.textContent = 'Error: ' + e.message + ' (' + (e.filename || '').split('/').pop() + ':' + e.lineno + ')'; });

/* ================= init ================= */
function init() {
  const canvas = $('c'); renderer = G.renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6)); renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  scene = G.scene = new T.Scene(); scene.fog = new T.Fog(0xcfe9ff, 260, 1150);
  camera = G.cam = new T.PerspectiveCamera(72, innerWidth / innerHeight, 0.15, 3000); camera.rotation.order = 'YXZ';
  G.hemi = new T.HemisphereLight(0xdff1ff, 0x92c96e, 0.62); scene.add(G.hemi);
  sun = new T.DirectionalLight(0xfff1d0, 0.82); sun.position.set(60, 100, 40); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -75; sc.right = 75; sc.top = 75; sc.bottom = -75; sc.near = 1; sc.far = 400; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.6; scene.add(sun); scene.add(sun.target); G.sun = sun;
  // sky
  sky = new T.Mesh(new T.SphereGeometry(2400, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new T.Color(0x1f6dff) }, mid: { value: new T.Color(0x59b4ff) }, bot: { value: new T.Color(0xdff3ff) }, sdir: { value: new T.Vector3(0.45, 0.75, 0.3).normalize() } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 bot; uniform vec3 sdir; varying vec3 vD; void main(){ float y = clamp(vD.y,0.0,1.0); vec3 c = mix(bot, mid, smoothstep(0.0,0.22,y)); c = mix(c, top, smoothstep(0.18,0.85,y)); float s = max(0.0, dot(normalize(vD), sdir)); c += vec3(1.0,0.88,0.6)*pow(s, 24.0)*0.55 + vec3(1.0,0.95,0.8)*pow(s, 220.0)*1.2; c = mix(c, vec3(0.88,0.95,1.0), smoothstep(0.0, 0.05, 0.05 - abs(vD.y))*0.5); gl_FragColor = vec4(c,1.0);}' }));
  sky.renderOrder = -10; scene.add(sky); G.sky = sky;
  sunDisc = new T.Mesh(new T.SphereGeometry(70, 12, 8), new T.MeshBasicMaterial({ color: 0xfff6c0, fog: false })); scene.add(sunDisc); G.sunDisc = sunDisc;
  G.makeBuildMaterials(); G.FX.init(scene); G.World.build(scene); if (G.W5) G.W5.init(scene);
  { const GQ = G.Q; GQ.auto = !Q.has('noadapt'); G.shadowsOn = true; const ql = Q.has('q') ? parseInt(Q.get('q'), 10) : (detectTouch() || Math.min(innerWidth, innerHeight) < 600 ? ((navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ? 0 : 1) : 2); /* v5: low-end phones start on LOW */ GQ.max = 2; GQ.apply(isNaN(ql) ? 1 : ql); if (Q.has('q')) GQ.auto = false; }
  pvInit();
  // bus
  G.bus = { mesh: G.restyleBus ? G.restyleBus(G.makeBus()) : G.makeBus(), active: false, x: 0, y: 220, z: 0, dx: 1, dz: 0, vx: 0, vz: 0, t: 0 }; scene.add(G.bus.mesh);
  // storm wall
  stormMat = new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false, fog: false, uniforms: { time: { value: 0 }, cam: { value: new T.Vector3() } },
    vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix*vec4(position,1.0)).xyz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform float time; uniform vec3 cam; varying vec3 vP; void main(){ float s = 0.5+0.5*sin(vP.y*0.12 + time*1.6 + vP.x*0.02 + vP.z*0.02); float t = 0.5+0.5*sin(atan(vP.z,vP.x)*40.0 - time*2.0); float dd = distance(vP.xz, cam.xz); float a = (0.30 + 0.22*s + 0.12*t) * (1.0 - smoothstep(500.0, 1100.0, dd)*0.7) * (1.0 - smoothstep(180.0, 420.0, vP.y)); vec3 c = mix(vec3(0.45,0.1,0.95), vec3(0.85,0.45,1.0), s*t); gl_FragColor = vec4(c, a);}' });
  stormMesh = new T.Mesh(new T.CylinderGeometry(1, 1, 700, 96, 1, true), stormMat); stormMesh.position.y = 150; stormMesh.frustumCulled = false; scene.add(stormMesh); stormMesh.visible = false;
  // loot visuals
  const beamGeo = new T.CylinderGeometry(0.1, 0.2, 7, 8, 1, true);
  for (let i = 0; i < 44; i++) { const g = new T.Group(); const beam = new T.Mesh(beamGeo, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); beam.position.y = 3.5; g.add(beam); const ring = new T.Mesh(new T.RingGeometry(0.5, 0.75, 20), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; g.add(ring); const holder = new T.Group(); g.add(holder); g.visible = false; scene.add(g); lootViz.push({ g, beam, ring, holder, cur: null, icon: null }); }
  // build ghosts
  for (const t of ['wall', 'floor', 'ramp0', 'ramp1', 'ramp2', 'ramp3']) { const geo = t === 'wall' ? G.geo.wall : t === 'floor' ? G.geo.floor : G.geo.ramp[+t[4]]; const m = new T.Mesh(geo, G.previewOK); m.visible = false; scene.add(m); ghost[t] = m; }
  G.UI.init(); if (G.Meta) G.Meta.init(); bindInput(); if (detectTouch()) initTouch();
  resize();
}
function resize() { layoutTouch(); if (!renderer) return; renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 150));

/* ================= storm ================= */
function initStorm() { G.storm = { phase: 0, stage: 'wait', t: 0, cx: 0, cz: 0, r: 650, c0x: 0, c0z: 0, r0: 650, nx: 0, nz: 0, nr: 330, left: G.STORM[0].wait, dmg: 1, tick: 0 }; planStorm(); }
function planStorm() { const S = G.storm, P = G.STORM[S.phase]; const maxD = Math.max(0, S.r - P.r) * 0.7; const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * maxD; S.nr = P.r; S.nx = G.clamp(S.cx + Math.cos(a) * d, -300, 300); S.nz = G.clamp(S.cz + Math.sin(a) * d, -300, 300); if (S.r > 600) { S.nx = G.rand(-120, 120); S.nz = G.rand(-120, 120); } S.dmg = P.dmg; }
function updateStorm(dt) {
  const S = G.storm; if (!S) return; if (S.stage === 'done') { S.left = 0; } else { S.t += dt; const P = G.STORM[S.phase];
    if (S.stage === 'wait') { const l0 = S.left; S.left = P.wait - S.t; if (Math.ceil(S.left) !== Math.ceil(l0) && S.left > 0 && S.left <= 5) G.Audio.play('beep', 0.8); if (S.t >= P.wait) { S.stage = 'shrink'; S.t = 0; S.c0x = S.cx; S.c0z = S.cz; S.r0 = S.r; G.Audio.play('storm'); G.UI.toast('The storm is closing in!', 2200); } }
    else { const k = Math.min(1, S.t / P.shrink); S.left = P.shrink - S.t; S.cx = G.lerp(S.c0x, S.nx, k); S.cz = G.lerp(S.c0z, S.nz, k); S.r = G.lerp(S.r0, S.nr, k); if (k >= 1) { S.phase++; S.t = 0; if (S.phase >= G.STORM.length) { S.stage = 'done'; S.r = 0; } else { S.stage = 'wait'; planStorm(); G.UI.toast('Safe zone updated — storm phase ' + (S.phase + 1), 2000, true); } } } }
  const P2 = G.STORM[Math.min(S.phase, G.STORM.length - 1)]; S.dmg = S.stage === 'shrink' ? Math.max(P2.dmg, 1) : (S.phase > 0 ? G.STORM[S.phase - 1].dmg : 1);
  stormMesh.visible = S.r < 600; stormMesh.scale.set(Math.max(0.5, S.r), 1, Math.max(0.5, S.r)); stormMesh.position.x = S.cx; stormMesh.position.z = S.cz; stormMat.uniforms.time.value = G.time; stormMat.uniforms.cam.value.copy(camera.position);
  S.tick -= dt; if (S.tick <= 0) { S.tick = 1; for (const a of G.actors) if (a.alive && a.state !== 'bus' && Math.hypot(a.x - S.cx, a.z - S.cz) > S.r) G.damageActor(a, Math.max(1, S.dmg), null, false, 'Storm'); }
}

/* ================= bus ================= */
function startBus() {
  const b = G.bus; const th = Math.random() * 6.283, off = G.rand(-130, 130); const dx = Math.cos(th), dz = Math.sin(th), px = -dz * off, pz = dx * off;
  b.dx = dx; b.dz = dz; b.sx = px - dx * 620; b.sz = pz - dz * 620; b.ex = px + dx * 620; b.ez = pz + dz * 620; b.x = b.sx; b.z = b.sz; b.y = 230; b.vx = dx * 30; b.vz = dz * 30; b.t = 0; b.dur = 1240 / 30; b.active = true; b.mesh.visible = true;
  yaw = Math.atan2(-dx, -dz); pitch = -0.12; G.Audio.play('bus');
}
function updateBus(dt) {
  const b = G.bus; if (!b.active) { if (state.phase === 'lobby') { orbit += dt * 0.04; b.x = Math.cos(orbit * 2.2) * 330; b.z = Math.sin(orbit * 2.2) * 330; b.y = 200; b.dx = -Math.sin(orbit * 2.2); b.dz = Math.cos(orbit * 2.2); } }
  else { b.t += dt; b.x += b.vx * dt; b.z += b.vz * dt; if (b.t > b.dur) { b.active = false; for (const a of G.actors) if (a.alive && a.state === 'bus') G.jumpFromBus(a, b); b.mesh.visible = false; } }
  b.mesh.position.set(b.x, b.y + Math.sin(G.time * 0.8) * 1.1, b.z); b.mesh.rotation.y = Math.atan2(-b.dx, -b.dz); b.mesh.rotation.z = Math.sin(G.time * 0.6) * 0.035; if (b.active && Math.random() < dt * 12) G.FX.spawn(b.x - b.dx * 7 + G.rand(-1, 1), b.y + 2 + G.rand(-1, 1), b.z - b.dz * 7 + G.rand(-1, 1), -b.dx * 3, 0.3, -b.dz * 3, 0xf4f4f4, 0.45, 1.4, -0.2); /* v5: bus bobs, sways and leaves a puffy trail */ b.mesh.userData.prop.rotation.z += dt * 18;
  if (b.active) for (const a of G.actors) if (a.alive && a.state === 'bus') { a.x = b.x; a.y = b.y; a.z = b.z; }
}

/* ================= lobby character preview (scissored viewport into the main renderer) ================= */
const PV = { scene: null, cam: null, rig: null, yaw: 0.45, key: '', t: 0, drag: false, spin: 0 };
function playerSkin() { const U = UI(); const sk = { outfit: U.outfit, tone: U.tone, pick: U.pick, back: U.back || 'auto' }; if (U.skinColor != null) { sk.shirt = U.skinColor; sk.acc = U.skinColor === 0xffd83a ? 0xff5a5a : 0xffffff; } return sk; }
G.playerSkin = playerSkin;
function pvInit() {
  PV.scene = new T.Scene(); PV.cam = new T.PerspectiveCamera(30, 1.6, 0.5, 160); PV.shift = 0; PV.emote = null;
  G.Lobby.build(PV.scene);
  const el = $('previewBox'); const dn = e => { PV.drag = e.pointerId; PV.lx = e.clientX; try { el.setPointerCapture(e.pointerId); } catch (_) { } e.stopPropagation(); };
  el.addEventListener('pointerdown', dn); el.addEventListener('pointermove', e => { if (PV.drag === e.pointerId) { PV.yaw += (e.clientX - PV.lx) * 0.012; PV.lx = e.clientX; PV.spin = 6; } });
  const up = e => { if (PV.drag === e.pointerId) PV.drag = false; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  G.pvRefresh = pvRefresh;
  G.pvYaw = () => PV.yaw; G.pvRig = () => PV.rig; G.pvSetYaw = y => { PV.yaw = y; PV.spin = 99; }; G.lobbyEmote = function (name) { PV.emote = { name, t: 0 }; if (G.Anim) G.Anim.lobbyPlay(name); };
}
function pvRefresh() {
  const sk = playerSkin(), U = UI(), key = [sk.outfit, sk.tone, sk.shirt, sk.acc, sk.pick, sk.back].join('|'); if (key === PV.key || !PV.scene) return; PV.key = key;
  if (PV.rig) PV.scene.remove(PV.rig.root); PV.rig = G.makeCharacter(sk); PV.rig.setHeld('pickaxe'); PV.rig.setLOD(0); PV.scene.add(PV.rig.root);
}
function legacyLobby(rg, t, ph, dt) {
  const A = rg.arms, E = rg.elbows, Lg = rg.legs, K = rg.knees; A[0].rotation.set(0.05 + Math.sin(ph) * 0.03, 0, 0.06); E[0].rotation.set(0.25, 0, 0); A[1].rotation.set(0.5, 0, -0.1); E[1].rotation.set(0.6, 0, 0);
  Lg[0].rotation.set(0, 0, 0); Lg[1].rotation.set(0, 0, 0); K[0].rotation.set(0, 0, 0); K[1].rotation.set(0, 0, 0); rg.head.rotation.set(0, Math.sin(t * 0.7) * 0.2, 0); rg.pick.visible = !PV.emote;
  if (PV.emote) { PV.emote.t += dt; const e = PV.emote, et = e.t, nm = e.name; rg.head.rotation.set(0, 0, 0);
    if (nm === 'dance') { const s = Math.sin(et * 9); rg.m.position.y = -1 + Math.abs(s) * 0.12; A[0].rotation.set(2.8 + s * 0.7, 0, 0.5); A[1].rotation.set(2.8 - s * 0.7, 0, -0.5); E[0].rotation.x = 1.0 + s * 0.6; E[1].rotation.x = 1.0 - s * 0.6; Lg[0].rotation.x = s * 0.6; Lg[1].rotation.x = -s * 0.6; K[0].rotation.x = -Math.abs(s) * 0.7; K[1].rotation.x = -Math.abs(Math.cos(et * 9)) * 0.7; rg.lean.rotation.y = Math.sin(et * 4.5) * 0.7; }
    else if (nm === 'wave') { A[1].rotation.set(0, 0, -2.7 + Math.sin(et * 12) * 0.3); E[1].rotation.x = 0.4 + Math.sin(et * 12) * 0.5; rg.head.rotation.z = 0.08; }
    else if (nm === 'flex') { A[0].rotation.set(0.2, 0, 2.2 + Math.sin(et * 6) * 0.1); A[1].rotation.set(0.2, 0, -2.2 - Math.sin(et * 6) * 0.1); E[0].rotation.x = E[1].rotation.x = 1.6; rg.m.position.y = -1 + Math.abs(Math.sin(et * 6)) * 0.04; }
    else { rg.lean.rotation.y = et * 9; A[0].rotation.set(2.2, 0, 0.9); A[1].rotation.set(2.2, 0, -0.9); rg.m.position.y = -1 + Math.max(0, Math.sin(et * 5)) * 0.3; }
    if (et > (nm === 'spin' ? 1.4 : 3.4)) { PV.emote = null; rg.lean.rotation.y = 0; } } else rg.lean.rotation.y = 0;
}
function pvRender(dt) {
  if (!PV.scene) return; pvRefresh(); if (!PV.rig) return; G.Lobby.update(dt);
  const W = innerWidth, H = innerHeight, asp = W / H, port = asp < 0.9;
  PV.t += dt; PV.spin = Math.max(0, PV.spin - dt); if (!PV.drag && PV.spin <= 0) PV.yaw += (0.35 - PV.yaw) * Math.min(1, dt * 0.6);
  const rg = PV.rig, t = PV.t, ph = t * 1.6; rg.root.rotation.y = PV.yaw; rg.m.position.y = -1 + Math.sin(ph) * 0.012; rg.lean.rotation.set(Math.sin(ph) * 0.012, 0, 0); rg.lean.position.y = 1;
  if (!(G.Anim && G.Anim.updateLobby(rg, dt))) legacyLobby(rg, t, ph, dt);   // clips (mixer) first; the original procedural idle/emotes are the fallback
  const c = PV.cam, dist = Math.max(6.7, 1.2 / (Math.tan(15 * Math.PI / 180) * asp));
  const want = (G.LobbyUI && G.LobbyUI.tab() !== 'play' && !port) ? 0.2 : 0; PV.shift += (want - PV.shift) * Math.min(1, dt * 6);
  c.aspect = asp; c.setViewOffset(W, H, PV.shift * W, port ? -H * 0.04 : 0, W, H); c.position.set(0, 1.55, -dist); c.lookAt(0, port ? 1.2 : 1.05, 0); c.updateProjectionMatrix();
  const rd = renderer; rd.setScissorTest(false); rd.setViewport(0, 0, W, H); rd.autoClear = true; rd.render(PV.scene, c);
  if (G.LobbyUI) G.LobbyUI.layout(c, W, H);
}

/* ================= match flow ================= */
function startMatch() {
  if (state.phase === 'playing') return; G.Audio.init(); G.Audio.stopMusic(); G.Audio.musicStop(); if (G.W5) G.W5.applyTOD(G.W5.pickTOD()); if (G.Meta) G.Meta.reset();
  const name = ($('nameInput').value || 'Player').trim().slice(0, 14) || 'Player'; localStorage.setItem('sf_name', name);
  const skin = playerSkin();
  G.time = 0; G._xpDone = false; G.Extras.llamaT = 45; G.Extras.llamaN = 0; const pl = G.player = G.createActor(name, true, skin); pl.stats.born = 0; G.view = pl;
  G.Audio.ambientStart(); startBus(); G.spawnBots(34); initStorm(); G.spawnVehicles();
  $('lobby').classList.add('hidden'); $('hud').classList.remove('hidden'); $('busHint').style.display = 'block'; state.phase = 'playing'; state.startT = G.time; G.wakeLock(true); state.ended = false; state.spec = null; state.matchOver = false; state.paused = false;
  if (!NOLOCK) lock();
  $('lobbyInfo').textContent = '';
  if (G.touchOn) { $('touch').classList.remove('hidden'); $('lookpad').classList.remove('hidden'); $('busHint').innerHTML = 'Tap <b>DROP</b> to jump from the Sky Bus!'; $('pause').querySelector('p').textContent = 'Tap RESUME to keep playing.'; layoutTouch(); }
}
const UI = () => G.UI;
function lock() { if (NOLOCK || G.touchOn) return; const c = $('c'); if (!c.requestPointerLock) { lockFailed(); return; } try { const p = c.requestPointerLock(); if (p && p.catch) p.catch(lockFailed); } catch (e) { lockFailed(); } }
/* If the browser never grants pointer lock (iframe, permissions, old browser) fall back to click-and-drag look. */
function lockFailed() { if (everLocked || G.lockFailed || G.touchOn) return; G.lockFailed = true; if (state.phase === 'playing') G.UI.toast('Mouse capture unavailable — click & drag to look', 3200, true); }
document.addEventListener('pointerlockerror', lockFailed);
document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === $('c'); if (locked) { everLocked = true; G.lockFailed = false; }
  if (state.phase === 'playing' && !locked && !state.mapOpen && !state.helpOpen && !state.ended && !G.touchOn && !NOLOCK && !G.lockFailed) { state.paused = true; $('pause').classList.remove('hidden'); }
  else if (locked) { state.paused = false; $('pause').classList.add('hidden'); }
});
const kick = { p: 0, y: 0 }; const ADS_FOV = { ar: 58, burst: 52, smg: 62, pistol: 62, dual: 64, shotgun: 64, rocket: 60 };
G.hooks.recoil = function (p, y) { pitch = G.clamp(pitch + p * 0.35, -pitchMax(), pitchMax()); yaw += y * 0.4; kick.p += p * 0.65; kick.y += y * 0.6; };   // part of the kick stays, the rest springs back
G.hooks.land = function (a, imp) { if (a === G.view) camFX.dip = Math.min(0.5, (camFX.dip || 0) + imp * 0.025); };
G.hooks.death = function (a, killer, wname) {
  if (!a.isPlayer) return; state.deathTime = G.time; state.killer = killer; $('busHint').style.display = 'none'; $('airHint').style.display = 'none';
  state.spec = (killer && killer.alive) ? killer : G.actors.find(x => x.alive) || null; G.UI.toast('ELIMINATED', 2500);
};
function endGame(win) {
  state.ended = true; if (document.exitPointerLock) document.exitPointerLock(); const pl = G.player; const killer = state.killer && state.killer.name;
  if (win) { pl.stats.placement = 1; pl.stats.timeAlive = G.time - pl.stats.born; }
  G.UI.showEnd(win, pl, killer, !win && !state.matchOver);
}
function winnerCheck() {
  const pl = G.player; if (!pl || state.matchOver) return; const alive = G.aliveCount();
  if (pl.alive && alive === 1 && G.time > 12) { state.matchOver = true; pl.victory = true; pl.emote = null; setTimeout(() => endGame(true), 2400); }
  else if (!pl.alive && !state.ended && G.time - state.deathTime > 2.0) endGame(false);
  else if (!pl.alive && alive <= 1 && state.ended === 'spectating') { state.matchOver = true; const w = G.actors.find(a => a.alive); G.UI.toast((w ? w.name : 'Nobody') + ' wins the match!', 4000); setTimeout(() => { state.ended = true; G.UI.showEnd(false, pl, state.killer && state.killer.name, false); $('endSub').textContent = 'Winner: ' + (w ? w.name : 'nobody') + ' • you placed #' + pl.stats.placement; }, 3500); }
}

/* ================= input ================= */
const act = {
  jump() { const a = G.player; if (!a.alive) return; if (a.state === 'ground') a.jumpBuf = G.time; if (a.state === 'bus') { if (G.bus.active) { G.jumpFromBus(a, G.bus); $('busHint').style.display = 'none'; } } else if (a.state === 'freefall') { a.openNow = true; } },
  interact() { interact(); },
  reload() { const a = G.player; if (a.alive && a.state === 'ground') G.startReload(a); },
  build(t) { const a = G.player; if (!a.alive || a.state !== 'ground' || a.vehicle) return; if (a.buildMode && a.buildType === t) { a.buildMode = false; } else { a.buildMode = true; a.buildType = t; a.action = null; a.reloading = 0; a.swing = 0; } G.updateHeld(a); G.Audio.play('click', 0.5); },
  slot(i) { const a = G.player; if (a.alive && a.state === 'ground') { if (a.inv[i]) G.selectSlot(a, i); } },
  cycle(dir) { const a = G.player; if (!a.alive || a.state !== 'ground') return; let i = a.sel; for (let k = 0; k < 6; k++) { i = (i + dir + 6) % 6; if (a.inv[i]) { G.selectSlot(a, i); break; } } },
  mat() { const a = G.player; const o = ['wood', 'stone', 'metal']; a.buildMat = o[(o.indexOf(a.buildMat) + 1) % 3]; G.Audio.play('click', 0.5); G.UI.toast(a.buildMat.toUpperCase() + ' · ' + a.mats[a.buildMat], 900, true); },
  ping() { // v5 mark a spot (or the loot/chest you are looking at) for yourself: 3D marker, compass + minimap
    const a = G.player; if (!a || !a.alive || state.phase !== 'playing' || !G.W5) return; let label = 'Marked', x = aim.x, y = aim.y, z = aim.z; let best = 3.5;
    for (const l of G.loot) { if (l.taken) continue; const d = Math.hypot(l.x - x, l.y - y, l.z - z); if (d < best) { best = d; label = G.itemName(l.item); x = l.x; y = l.y; z = l.z; } }
    for (const c of G.chests) { if (c.opened) continue; const d = Math.hypot(c.x - x, c.y - y, c.z - z); if (d < best) { best = d; label = c.kind === 'ammobox' ? 'Ammo Box' : 'Chest'; x = c.x; y = c.y; z = c.z; } }
    if (Math.hypot(x - a.x, z - a.z) > 380) { x = a.x + (x - a.x) * 0.3; z = a.z + (z - a.z) * 0.3; } G.W5.ping(x, y, z, label); G.UI.toast('Pinged: ' + label, 900, true);
  },
  edit() { const a = G.player; if (!a.alive || a.state !== 'ground') return; const d = camDir(); G.Build.edit(a, camera.position.x, camera.position.y, camera.position.z, d.x, d.y, d.z); },
  emote(n) { if (G.player.alive) G.startEmote(G.player, n); },
  map() { toggleMap(); },
  pause() { if (state.phase !== 'playing' || state.ended === true) return; state.paused = true; keys.KeyW = keys.KeyA = keys.KeyS = keys.KeyD = false; mouse.l = false; $('pause').classList.remove('hidden');
    { const p = G.player, mt = Math.floor(G.time - (state.startT || 0)); $('pauseStats').innerHTML = '<span><b>' + G.aliveCount() + '</b>alive</span><span><b>' + p.kills + '</b>elims</span><span><b>' + Math.floor(mt / 60) + ':' + String(mt % 60).padStart(2, '0') + '</b>match time</span>'; }
    if (document.fullscreenEnabled && G.touchOn) $('fsBtn').style.display = ''; },
  mute() { const m = G.Audio.toggleMute(); G.UI.toast(m ? 'Sound off' : 'Sound on', 800, true); return m; },
  help() { toggleHelp(); },
};
G.act = act;
function toggleMap() {
  if (state.phase !== 'playing' || state.ended) return; state.mapOpen = !state.mapOpen; $('mapScreen').classList.toggle('hidden', !state.mapOpen);
  if (state.mapOpen) { G.UI.mapReset(); if (document.exitPointerLock) document.exitPointerLock(); } else lock();
}
function toggleHelp(force) {
  const open = force !== undefined ? force : !state.helpOpen; state.helpOpen = open; $('help').classList.toggle('hidden', !open);
  if (state.phase === 'playing') { state.paused = open || state.paused && !open && !NOLOCK && document.pointerLockElement !== $('c'); if (open && document.exitPointerLock) document.exitPointerLock(); if (!open) { state.paused = false; lock(); } }
}
let emOpen = false; const EMN = () => (G.Anim && G.Anim.emotes) || ['dance', 'wave', 'flex', 'spin'];
function openEmoteMenu(on) {
  const m = $('emoteMenu'); if (!m) return; if (on && (state.phase !== 'playing' || !G.player.alive || G.player.state !== 'ground' || G.player.vehicle)) return; emOpen = on; m.classList.toggle('hidden', !on);
  if (on) { keys.KeyW = keys.KeyA = keys.KeyS = keys.KeyD = false; mouse.l = false; if (document.exitPointerLock) document.exitPointerLock(); const g = $('emGrid'); if (!g.children.length) EMN().forEach((n, i) => { const b = document.createElement('button'); b.innerHTML = '<i>' + (i < 10 ? (i + 1) % 10 : '') + '</i>' + ((G.Anim && G.Anim.labels[n]) || n.toUpperCase()); b.onclick = () => { act.emote(n); openEmoteMenu(false); }; g.appendChild(b); }); }
  else if (!G.touchOn && state.phase === 'playing') lock();
}
G.openEmoteMenu = openEmoteMenu;
function bindInput() {
  window.addEventListener('keydown', e => {
    if (e.target && e.target.tagName === 'INPUT') { if (e.code === 'Enter') startMatch(); return; }
    if (e.code === 'Space' || e.code === 'Tab' || e.code.startsWith('Arrow')) e.preventDefault(); const first = !keys[e.code]; keys[e.code] = true;
    if (!first) return; G.Audio.init();
    if (e.code === 'Escape' && state.phase === 'playing' && !G.touchOn && dragMode() && !state.mapOpen && !state.helpOpen && !state.ended) { if (state.paused) { $('resumeBtn').click(); } else act.pause(); return; }
    if (e.code === 'KeyH') { toggleHelp(); return; } if (e.code === 'KeyN') { const m = G.Audio.toggleMute(); G.UI.toast(m ? 'Sound off' : 'Sound on', 800, true); return; }
    if (state.phase !== 'playing') return; if (e.code === 'KeyM') { act.map(); return; } if (state.paused || state.ended === true && !G.player.alive && false) return;
    if (!G.player.alive) return;
    if (emOpen) { if (e.code === 'KeyB' || e.code === 'Escape') openEmoteMenu(false); else if (/^Digit[0-9]$/.test(e.code)) { const n = EMN()[(+e.code[5] + 9) % 10]; if (n) { act.emote(n); openEmoteMenu(false); } } return; }
    switch (e.code) {
      case 'KeyB': openEmoteMenu(true); break;
      case 'Space': act.jump(); break; case 'KeyV': break; case 'KeyE': act.interact(); break; case 'KeyR': act.reload(); break;
      case 'KeyQ': act.build('wall'); break; case 'KeyF': act.build('floor'); break; case 'KeyZ': act.build('ramp'); break; case 'KeyC': act.build('roof'); break;
      case 'KeyG': act.mat(); break; case 'KeyX': act.edit(); break; case 'KeyL': act.ping(); break; case 'KeyK': G.dropSelected(G.player); break; case 'KeyJ': G.quickHeal(G.player); break;
      case 'KeyT': act.emote('dance'); break; case 'KeyY': act.emote('wave'); break; case 'KeyU': act.emote('flex'); break; case 'KeyI': act.emote('spin'); break;
      default: if (/^Digit[1-6]$/.test(e.code)) act.slot(+e.code[5] - 1);
    }
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'Tab') G.UI.scoreboard(false); });
  // v5: Enter = PLAY in the lobby and PLAY AGAIN on the end screen; hold Tab for the scoreboard
  window.addEventListener('keydown', e => { const tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'SELECT' || tg === 'TEXTAREA') return;
    if (e.code === 'Enter') { if (state.phase === 'lobby' && G.LobbyUI && G.LobbyUI.tab() === 'play' && $('lobbySettings').classList.contains('hidden') && $('notesPanel').classList.contains('hidden')) $('playBtn').click(); else if (!$('end').classList.contains('hidden')) $('againBtn').click(); }
    if (e.code === 'Tab' && state.phase === 'playing' && !e.repeat) G.UI.scoreboard(true); });
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.l = mouse.r = false; });
  const cv = $('c');
  window.addEventListener('mousedown', e => {
    if (e.target.closest && e.target.closest('#lobby,#help,#end,#mapScreen,#pause,.slot')) return; if (G.touchOn && e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return; G.Audio.init();
    if (state.phase !== 'playing' || state.paused) return; if (!dragMode() && !G.touchOn && document.pointerLockElement !== cv) { lock(); return; }
    if (state.spec && !G.player.alive) { if (e.button === 0) cycleSpec(); return; }
    if (dragMode() && !G.touchOn && document.pointerLockElement !== cv) {
      // click-and-drag look: a quick click shoots, holding still fires, moving the mouse while pressed turns the camera
      dragging = true; dragX = e.clientX; dragY = e.clientY; dragMoved = 0;
      if (e.button === 0) { clearTimeout(dragT); dragT = setTimeout(() => { dragT = 0; if (dragging && dragMoved < 6) { mouse.l = true; mouse.lEdge = true; } }, 150); }
      if (e.button === 2) mouse.r = LS.aimToggle ? !mouse.r : true; return;
    }
    if (e.button === 0) { mouse.l = true; mouse.lEdge = true; } if (e.button === 2) mouse.r = LS.aimToggle ? !mouse.r : true; if (e.button === 1) { e.preventDefault(); act.ping(); }
  });
  window.addEventListener('mouseup', e => {
    if (dragging && e.button === 0 && dragT) { clearTimeout(dragT); dragT = 0; if (dragMoved < 6) { mouse.l = true; mouse.lEdge = true; fireRel = true; } }  // quick click = one shot
    if (e.button === 0 && !fireRel) mouse.l = false; if (e.button === 2 && !LS.aimToggle) mouse.r = false; if (!e.buttons) dragging = false;
  });
  window.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('mousemove', e => {
    if (state.phase !== 'playing' || state.paused || state.mapOpen) return;
    if (G.touchOn && e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return;
    if (document.pointerLockElement === cv) { lookBy(e.movementX, e.movementY, 0.0022); return; }
    if (dragging && dragMode()) { const dx = e.clientX - dragX, dy = e.clientY - dragY; dragX = e.clientX; dragY = e.clientY; dragMoved += Math.abs(dx) + Math.abs(dy); if (dragMoved >= 6 && dragT) { clearTimeout(dragT); dragT = 0; } lookBy(dx, dy, 0.0022); }
  });
  window.addEventListener('wheel', e => { if (state.phase !== 'playing' || state.paused || state.mapOpen) return; act.cycle(e.deltaY > 0 ? 1 : -1); }, { passive: true });
  $('playBtn').onclick = () => { G.Audio.init(); G.Audio.play('click'); startMatch(); };
  $('helpBtn').onclick = () => toggleHelp(true); $('helpBtn2').onclick = () => toggleHelp(true); $('helpClose').onclick = () => toggleHelp(false);
  $('resumeBtn').onclick = () => { lock(); state.paused = false; $('pause').classList.add('hidden'); };
  $('pause').addEventListener('click', e => { if (e.target.id === 'pause') { lock(); } });
  $('againBtn').onclick = () => { sessionStorage.setItem('sf_auto', '1'); location.reload(); };
  $('specBtn').onclick = () => { G.UI.hideEnd(); state.ended = 'spectating'; if (!state.spec) state.spec = G.actors.find(a => a.alive) || null; G.UI.toast('Spectating — click to switch player', 2500, true); lock(); };
  initMapInput(); $('mapClose').onclick = () => toggleMap();
  initLobbyDrag();
  document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
  document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !(e.target.closest && e.target.closest('.lobby-left,.panel,.panel2,#chatLog,#notesBody'))) e.preventDefault(); }, { passive: false });
  $('optShadow').onchange = e => { G.shadowsOn = e.target.checked; G.Q.applied = -1; G.Q.apply(G.Q.level); };
  $('optSound').onchange = e => { if (G.Audio.muted === e.target.checked) G.Audio.toggleMute(); };
  const saved = localStorage.getItem('sf_name'); if (saved) $('nameInput').value = saved;
  document.addEventListener('visibilitychange', () => { if (document.hidden && state.phase === 'playing' && !state.ended && !state.paused && G.player && G.player.alive && !state.mapOpen) act.pause(); if (!document.hidden && state.phase === 'playing') G.wakeLock(true); });
  // keep a phone screen awake during a match
  let wl = null; G.wakeLock = on => { try { if (on && navigator.wakeLock && !wl && !document.hidden) navigator.wakeLock.request('screen').then(l => { wl = l; l.addEventListener('release', () => { wl = null; }); }).catch(() => { }); else if (!on && wl) { wl.release(); wl = null; } } catch (e) { } };
  $('fsBtn').addEventListener('click', () => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => { }); } catch (e) { } });
}
/* full map: drag to pan, pinch / wheel / buttons to zoom, tap or click (without dragging) to set a waypoint */
function initMapInput() {
  const bm = $('bigmap'), U = G.UI, pts = new Map(); let moved = 0, t0 = 0, pd = 0;
  const cs = () => { const r = bm.getBoundingClientRect(); return { r, f: bm.width / r.width }; };
  const mid = () => { const a = [...pts.values()]; return { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2, d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) }; };
  bm.addEventListener('pointerdown', e => { e.preventDefault(); try { bm.setPointerCapture(e.pointerId); } catch (_) { } pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) { moved = 0; t0 = performance.now(); } else if (pts.size === 2) { pd = mid().d; moved = 99; } });
  bm.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; const { r, f } = cs();
    if (pts.size === 1) { const dx = e.clientX - p.x, dy = e.clientY - p.y; moved += Math.abs(dx) + Math.abs(dy); p.x = e.clientX; p.y = e.clientY; if (moved > 6) U.mapPan(dx * f, dy * f); }
    else if (pts.size === 2) { const m0 = mid(); p.x = e.clientX; p.y = e.clientY; const m1 = mid(); if (pd > 0 && m1.d > 0) U.mapZoomAt(m1.d / pd, (m1.x - r.left) * f, (m1.y - r.top) * f); U.mapPan((m1.x - m0.x) * f, (m1.y - m0.y) * f); pd = m1.d; } });
  const up = e => { if (!pts.has(e.pointerId)) return; const wasOne = pts.size === 1; pts.delete(e.pointerId); if (wasOne && moved <= 6 && performance.now() - t0 < 700 && e.type === 'pointerup') U.bigClick(e); if (pts.size === 1) { moved = 99; } };
  bm.addEventListener('pointerup', up); bm.addEventListener('pointercancel', up); bm.addEventListener('lostpointercapture', e => pts.delete(e.pointerId));
  bm.addEventListener('wheel', e => { e.preventDefault(); const { r, f } = cs(); U.mapZoomAt(e.deltaY < 0 ? 1.2 : 1 / 1.2, (e.clientX - r.left) * f, (e.clientY - r.top) * f); }, { passive: false });
  $('mapZoomIn').onclick = () => U.mapZoomAt(1.5, 360, 360); $('mapZoomOut').onclick = () => U.mapZoomAt(1 / 1.5, 360, 360); $('mapReset').onclick = () => U.mapReset();
}
/* lobby: drag the island view to orbit it (horizontal = rotate, vertical = raise/lower camera) */
function initLobbyDrag() {
  const lob = $('lobby'); let pid = null, lx = 0, ly = 0;
  lob.addEventListener('pointerdown', e => { if (state.phase !== 'lobby' || pid !== null || (e.pointerType === 'mouse' && e.button !== 0)) return; if (e.target.closest('input,button,label,.sw,.pk,.of,.tn,#lvlBox,.lookset,select,#previewBox')) return; pid = e.pointerId; lx = e.clientX; ly = e.clientY; try { lob.setPointerCapture(pid); } catch (_) { } });
  lob.addEventListener('pointermove', e => { if (e.pointerId !== pid) return; lobbyYaw -= (e.clientX - lx) * 0.006 * LS.sens; lobbyElev = G.clamp(lobbyElev + (e.clientY - ly) * 0.004 * LS.sens * (LS.invertY ? -1 : 1), -0.55, 1); lx = e.clientX; ly = e.clientY; });
  const end = e => { if (e.pointerId === pid) pid = null; };
  lob.addEventListener('pointerup', end); lob.addEventListener('pointercancel', end); lob.addEventListener('lostpointercapture', end);
}
function cycleSpec() { const al = G.actors.filter(a => a.alive); if (!al.length) return; const i = al.indexOf(state.spec); state.spec = al[(i + 1) % al.length]; }

/* ================= touch ================= */
function detectTouch() {
  if (Q.has('notouch')) return false; if (Q.has('touch')) return true;
  const mm = q => !!(window.matchMedia && matchMedia(q).matches);
  if (mm('(pointer:coarse)')) return true;
  return ('ontouchstart' in window) && !mm('(pointer:fine)') && !mm('(hover:hover)');
}
/* One scale factor drives every touch control so the layout is identical in shape on every phone/tablet. */
G.layoutTouch = () => layoutTouch();
function layoutTouch() {
  if (!G.touchOn) return; const w = innerWidth, h = innerHeight, port = h >= w, r = document.documentElement.style;
  const s = (port ? G.clamp(w / 390, 0.82, 1.2) : G.clamp(h / 390, 0.8, 1.2)) * (LS.touchSize || 1);
  const slot = port ? Math.floor(Math.min(50, (w - 28 - 5 * 4) / 6)) : Math.floor(Math.min(46, h * 0.115, (w - 640) / 6 + 20));
  r.setProperty('--s', s.toFixed(3)); r.setProperty('--slot', Math.max(34, slot) + 'px');
  // portrait: controls sit above the ammo/health/hotbar stack; landscape: stack lives between the two thumbs
  r.setProperty('--hb', port ? (Math.max(34, slot) + 60) + 'px' : '0px');
  document.body.classList.toggle('port', port); document.body.classList.toggle('land', !port);
}
const ICONS = {
  map: '<svg viewBox="0 0 24 24"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>',
  sound: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="wave" d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/><path class="x" d="M17 9l5 6M22 9l-5 6"/></svg>',
  help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.6 2.6 0 115 .8c0 1.8-2.5 2-2.5 3.7M12 17.5v.1"/></svg>',
};
let fireRel = false, fireTick = 0, simTick = 0; // a very short tap still reaches one sim step
const TB = {}; let sprintL = false, joyFar = false, aimOn = false, tsig = {};
function initTouch() {
  G.touchOn = true; document.body.classList.add('touch'); layoutTouch();
  const t = $('touch'), lp = $('lookpad');
  t.innerHTML = '<div id="leftCtl"><div id="buildPanel" class="hidden"></div><div id="joy"><i></i></div></div><div id="actions"></div>';
  const actions = $('actions'), panel = $('buildPanel');
  const look = (dx, dy) => lookBy(dx, dy, 0.005);
  const bindPtr = (el, h) => { let pid = null;
    el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (pid !== null) return; pid = e.pointerId; try { el.setPointerCapture(pid); } catch (_) { } el.classList.add('down'); G.Audio.init(); h.down && h.down(e); });
    el.addEventListener('pointermove', e => { if (e.pointerId === pid && h.move) h.move(e); });
    const up = e => { if (e.pointerId !== pid) return; pid = null; el.classList.remove('down'); h.up && h.up(e); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
    el.addEventListener('contextmenu', e => e.preventDefault()); };
  const mk = (parent, id, label, cls, pos, h) => { const b = document.createElement('div'); b.className = 'tb ' + cls; b.id = 'tb-' + id; b.innerHTML = label; if (pos) b.style.cssText = pos; parent.appendChild(b); TB[id] = b; bindPtr(b, h); return b; };
  const P = (r, b, s) => 'right:' + r + 'px;bottom:' + b + 'px;width:' + s + 'px;height:' + s + 'px';
  /* ---- right-hand action cluster (design px, scaled by --s). FIRE in the corner, the rest in an arc around it ---- */
  let fx = 0, fy = 0;
  mk(actions, 'fire', 'FIRE', 'fire', P(0, 0, 80), { down: e => { mouse.l = true; mouse.lEdge = true; fireRel = false; fireTick = simTick; fx = e.clientX; fy = e.clientY; }, move: e => { look(e.clientX - fx, e.clientY - fy); fx = e.clientX; fy = e.clientY; }, up: () => { if (simTick === fireTick) fireRel = true; else mouse.l = false; } });
  mk(actions, 'aim', 'AIM', '', P(88, 6, 52), { down: () => { aimOn = !aimOn; mouse.r = aimOn; TB.aim.classList.toggle('on', aimOn); } });
  mk(actions, 'jump', 'JUMP', '', P(13, 90, 54), { down: () => { keys.Space = true; act.jump(); }, up: () => { keys.Space = false; } });
  mk(actions, 'sprint', 'SPRINT', '', P(88, 70, 48), { down: () => { sprintL = !sprintL; sprintSync(); } });
  mk(actions, 'reload', 'RELOAD', '', P(148, 62, 48), { down: () => act.reload() });
  mk(actions, 'crouch', 'CROUCH', '', P(148, 6, 48), { down: () => { touchCrouchEdge = true; const a = G.player; const sliding = a && a.speedNow > 6.4; touchCrouch = sliding ? touchCrouch : !touchCrouch; TB.crouch.classList.toggle('on', touchCrouch); G.haptic && G.haptic(12); } });
  mk(actions, 'build', 'BUILD', '', P(13, 154, 50), { down: () => { const a = G.player; if (!a || !a.alive) return; if (a.buildMode) act.build(a.buildType); else act.build(a.buildType || 'wall'); } });
  mk(actions, 'emote', 'EMOTE', '', P(148, 116, 44), { down: () => openEmotes(true) });
  mk(actions, 'ping', 'PING', '', P(204, 6, 42), { down: () => act.ping() });
  mk(actions, 'use', '<b>E</b><span>USE</span>', 'ctx off', P(88, 126, 54), { down: () => act.interact() });
  mk(actions, 'air', 'DROP', 'ctx off', P(13, 90, 54), { down: () => act.jump() });
  /* ---- build panel: wall/floor/ramp/roof, material cycle, edit ---- */
  for (const [n, k] of [['wall', 'Q'], ['floor', 'F'], ['ramp', 'Z'], ['roof', 'C']]) mk(panel, n, '<b>' + k + '</b>' + n.toUpperCase(), '', '', { down: () => { const a = G.player; if (!a || !a.alive || a.state !== 'ground') return; if (!(a.buildMode && a.buildType === n)) act.build(n); } });
  mk(panel, 'mat', '<b>0</b>WOOD', 'mat', '', { down: () => act.mat() });
  mk(panel, 'edit', '<b>X</b>EDIT', 'edit', '', { down: () => act.edit() });
  /* ---- joystick (left thumb) ---- */
  const joy = $('joy'), knob = joy.firstChild; let jid = null;
  const jset = e => { const r = joy.getBoundingClientRect(), R = r.width / 2, sc = r.width / 124; let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R); const m = R * 0.62, l = Math.hypot(dx, dy); if (l > m) { dx *= m / l; dy *= m / l; }
    knob.style.transform = 'translate(' + (dx / sc) + 'px,' + (dy / sc) + 'px)'; const nx = dx / m, ny = dy / m;
    keys.KeyW = ny < -0.28; keys.KeyS = ny > 0.28; keys.KeyA = nx < -0.28; keys.KeyD = nx > 0.28; joyFar = l >= m * 0.97 && ny < -0.45; sprintSync(); };
  const jend = () => { jid = null; knob.style.transform = ''; keys.KeyW = keys.KeyS = keys.KeyA = keys.KeyD = false; joyFar = false; sprintL = false; sprintSync(); };
  joy.addEventListener('pointerdown', e => { e.preventDefault(); if (jid !== null) return; jid = e.pointerId; try { joy.setPointerCapture(jid); } catch (_) { } G.Audio.init(); jset(e); });
  joy.addEventListener('pointermove', e => { if (e.pointerId === jid) jset(e); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) joy.addEventListener(ev, e => { if (e.pointerId === jid) jend(); });
  /* ---- look pad: drag to look, tap to switch spectated player ---- */
  let lid = null, lx = 0, ly = 0, lt = 0, lm = 0;
  lp.addEventListener('pointerdown', e => { e.preventDefault(); if (lid !== null) return; lid = e.pointerId; try { lp.setPointerCapture(lid); } catch (_) { } lx = e.clientX; ly = e.clientY; lt = performance.now(); lm = 0; G.Audio.init(); });
  lp.addEventListener('pointermove', e => { if (e.pointerId !== lid) return; const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; lm += Math.abs(dx) + Math.abs(dy); if (state.phase === 'playing' && !state.paused && !state.mapOpen) look(dx, dy); });
  const lend = e => { if (e.pointerId !== lid) return; lid = null; if (lm < 10 && performance.now() - lt < 300 && state.spec && !G.player.alive) cycleSpec(); };
  lp.addEventListener('pointerup', lend); lp.addEventListener('pointercancel', lend); lp.addEventListener('lostpointercapture', lend);
  /* ---- top-right menu cluster: map / pause / sound / help ---- */
  const mc = $('menuCluster'); mc.innerHTML = '';
  for (const [id, ic, fn] of [['map', ICONS.map, () => act.map()], ['pause', ICONS.pause, () => act.pause()], ['sound', ICONS.sound, () => { const m = act.mute(); TB.sound.classList.toggle('muted', m); }], ['help', ICONS.help, () => act.help()]]) {
    const b = document.createElement('div'); b.className = 'mb'; b.id = 'tb-' + id; b.innerHTML = ic; b.setAttribute('role', 'button'); b.setAttribute('aria-label', id); mc.appendChild(b); TB[id] = b; bindPtr(b, { down: fn }); }
  TB.sound.classList.toggle('muted', !!G.Audio.muted);
  bindPtr($('mini'), { down: () => act.map() });
  bindPtr($('aliveP'), { down: () => { G.UI.scoreboard(); clearTimeout(G._sbT); G._sbT = setTimeout(() => G.UI.scoreboard(false), 5000); } });
  /* ---- emote wheel: one button opens it ---- */
  const ew = document.createElement('div'); ew.id = 'emoteWheel'; ew.className = 'hidden';
  ew.innerHTML = '<div class="ring"></div>'; t.appendChild(ew); const ring = ew.firstChild;
  for (const [n, l] of [['dance', 'DANCE'], ['spin', 'SPIN'], ['flex', 'FLEX'], ['wave', 'WAVE'], ['more', 'MORE ▸']]) { const b = document.createElement('div'); b.className = 'tb'; b.textContent = l; ring.appendChild(b); bindPtr(b, { down: () => { if (n === 'more') { openEmotes(false); openEmoteMenu(true); } else { act.emote(n); openEmotes(false); } } }); }
  const x = document.createElement('div'); x.className = 'tb'; x.textContent = '✕'; ring.appendChild(x); bindPtr(x, { down: () => openEmotes(false) });
  ew.addEventListener('pointerdown', e => { if (e.target === ew) openEmotes(false); });
  G.openEmotes = openEmotes;
}
function openEmotes(on) { const ew = $('emoteWheel'); if (!ew) return; ew.classList.toggle('hidden', !on); if (on) { keys.KeyW = keys.KeyA = keys.KeyS = keys.KeyD = false; mouse.l = false; } }
function sprintSync() { keys.ShiftLeft = sprintL || joyFar; if (TB.sprint) TB.sprint.classList.toggle('on', keys.ShiftLeft); }
const setOff = (id, off) => { const e = TB[id]; if (e && tsig[id] !== off) { tsig[id] = off; e.classList.toggle('off', off); } };
const setTxt = (id, html) => { const e = TB[id]; if (e && tsig['t' + id] !== html) { tsig['t' + id] = html; e.innerHTML = html; } };
/* Contextual visibility: only controls that make sense for the player's current state are shown. */
function touchUpdate() {
  const a = G.player; if (!a) return; const alive = a.alive, ground = alive && a.state === 'ground', veh = ground && !!a.vehicle, onFoot = ground && !a.vehicle;
  const bus = alive && a.state === 'bus' && G.bus.active, fall = alive && a.state === 'freefall';
  for (const id of ['fire', 'aim', 'reload', 'build', 'emote', 'sprint', 'crouch']) setOff(id, !onFoot); setOff('ping', !(ground || a.state === 'glide')); if (TB.crouch) { TB.crouch.innerHTML = a.slide ? 'SLIDE' : 'CROUCH'; TB.crouch.classList.toggle('on', touchCrouch || !!a.slide); }
  setOff('jump', !onFoot);
  setOff('air', !(bus || fall)); if (bus) setTxt('air', 'DROP'); else if (fall) setTxt('air', 'GLIDE');
  const tg = promptTarget && !state.mapOpen && ground ? promptTarget : null; setOff('use', !tg);
  if (tg) setTxt('use', '<b>E</b><span>' + ({ chest: 'OPEN', loot: 'TAKE', veh: 'DRIVE', exit: 'EXIT', bush: a.hideLock ? 'LEAVE' : 'HIDE' }[tg.kind] || 'USE') + '</span>');
  const bm = onFoot && !!a.buildMode; $('buildPanel').classList.toggle('hidden', !bm); TB.build.classList.toggle('on', bm);
  if (bm) { for (const n of ['wall', 'floor', 'ramp', 'roof']) TB[n].classList.toggle('sel', a.buildType === n); const mc = G.MATS[a.buildMat]; setTxt('mat', '<b>' + a.mats[a.buildMat] + '</b>' + mc.name.toUpperCase()); TB.mat.style.borderColor = mc.css; }
  if (!onFoot && aimOn) { aimOn = false; mouse.r = false; TB.aim.classList.remove('on'); }
  if (!alive || (state.ended === true)) openEmotes(false);
  if ($('progressWrap').style.display === 'block') $('prompt').style.display = 'none'; // heal/reload bar and prompt share one slot
}
G.touchUpdate = touchUpdate;

/* ================= interaction ================= */
let promptT = 0, promptTarget = null, pillTxt = '';
function updatePill() { // label of the primary-mouse action for the current item (E is always interact)
  const a = G.player, e = $('cpFire'); if (!a || !e) return; const it = a.inv && a.inv[a.sel];
  const t = a.buildMode ? 'PLACE' : !it ? 'FIRE' : it.type === 'pickaxe' ? 'SWING / HARVEST' : it.type === 'weapon' ? 'FIRE' : it.type === 'gadget' ? 'THROW / USE' : 'USE'; if (t !== pillTxt) { pillTxt = t; e.lastChild.textContent = t; }
  const cp = $('ctrlPill'); const on = !state.mapOpen && a.alive && a.state === 'ground' && !a.vehicle; if (cp.style.display !== (on ? '' : 'none')) cp.style.display = on ? '' : 'none';
}
function lootSub(a, it) { // v5 prompt detail line: weapon stats, heal amounts, and what a full inventory would swap out
  let s = ''; if (it.kind === 'weapon') { const W = G.WEAPONS[it.w], R = G.RARITY[it.rarity]; s = 'DMG ' + Math.round(W.dmg * R.mult) + (W.pellets > 1 ? '×' + W.pellets : '') + ' · ' + (W.burst ? W.burst + '-RD BURST' : W.rate + '/s') + ' · MAG ' + W.mag;
    const full = [1, 2, 3, 4, 5].every(i => a.inv[i]); if (full) { const cur = a.inv[a.sel]; s += cur && a.sel >= 1 ? ' · <b>SWAP</b> for ' + G.itemName(cur.type === 'weapon' ? { kind: 'weapon', w: cur.w, rarity: cur.rarity } : { kind: cur.type, id: cur.id, n: cur.n }) : ' · <b>FULL</b> — select a slot to swap'; } }
  else if (it.kind === 'heal') { const h = G.HEALS[it.id]; s = h.effect === 'lowgrav' ? 'Low gravity for ' + h.dur + 's' : (h.hp ? '+' + h.hp + ' HP ' : '') + (h.sh ? '+' + h.sh + ' SHIELD ' : '') + '· ' + h.time + 's'; }
  else if (it.kind === 'gadget' && it.id === 'smoke') s = 'Thick cloud for ' + G.GADGETS.smoke.life + 's · blocks enemy sight';
  return s;
}
function findInteract() {
  const a = G.player; if (!a.alive || a.state !== 'ground') return null; if (a.vehicle) return { kind: 'exit', text: 'Exit vehicle' };
  let best = null, bd = 99;
  const c = G.nearestChest(a, 3.4); if (c) { const d = Math.hypot(c.x - a.x, c.z - a.z); best = { kind: 'chest', o: c, text: c.kind === 'llama' ? 'Smash Supply Piñata' : c.kind === 'truck' ? 'Open Armored Truck' : c.kind === 'ammobox' ? 'Open Ammo Box' : 'Open ' + (c.style === 'metal' ? 'Blue Metal' : 'Wooden') + ' Chest (' + G.RARITY[c.rar].name + ')', color: G.RARITY[c.rar].color }; bd = d; }
  const l = G.nearestLoot(a, 3.2); if (l) { const d = Math.hypot(l.x - a.x, l.z - a.z); if (d < bd) { bd = d; best = { kind: 'loot', o: l, text: 'Pick up ' + G.itemName(l.item), sub: lootSub(a, l.item), color: G.RARITY[l.item.rarity !== undefined ? l.item.rarity : 0].color }; } }
  const v = G.nearestVehicle(a, 3.4); if (v) { const d = Math.hypot(v.x - a.x, v.z - a.z); if (d < bd) { bd = d; best = { kind: 'veh', o: v, text: 'Drive Buggy' }; } }
  if (!best && G.Extras) { const b = a.hideLock ? a.hideLock : G.Extras.nearestBush(a, 3.4); if (b && (a.hideLock || Math.hypot(b.x - a.x, b.z - a.z) > b.r * 0.6)) best = { kind: 'bush', o: b, text: a.hideLock ? 'Leave bush' : 'Hide in bush' }; }
  return best;
}
function interact() {
  const a = G.player; if (!a.alive || state.paused) return; const t = findInteract(); if (!t) { if (a.state === 'ground' && !a.vehicle) G.UI.toast('Nothing to use here · E = chest / loot / vehicle / bush · FIRE = Left Click', 1700, true); return; }
  if (t.kind === 'exit') G.exitVehicle(a); else if (t.kind === 'chest') { G.World.openChest(t.o, a); G.Audio.play('chest', 1, 0, t.o.rar); } else if (t.kind === 'loot') G.pickupLoot(a, t.o); else if (t.kind === 'veh') G.enterVehicle(a, t.o); else if (t.kind === 'bush') { if (a.hideLock) { const b = a.hideLock; a.hideLock = null; a.x = b.x - Math.sin(a.yaw) * (b.r + 1.4); a.z = b.z - Math.cos(a.yaw) * (b.r + 1.4); } else { G.Extras.enterBush(a, t.o); G.UI.toast('Hidden in the bush', 900, true); } }
}

/* ================= loot visuals / culling ================= */
let lootT = 0, cullT = 0;
const tmpv = new T.Vector3();
function updateLootViz(dt) {
  lootT -= dt; const cx = camera.position.x, cz = camera.position.z;
  if (lootT <= 0) {
    lootT = 0.25; const cand = []; const L = G.loot; for (let i = 0; i < L.length; i++) { const l = L[i]; if (l.taken) continue; const d = (l.x - cx) ** 2 + (l.z - cz) ** 2; if (d < 110 * 110) cand.push([d, l]); }
    cand.sort((a, b) => a[0] - b[0]); const want = new Set(cand.slice(0, lootViz.length).map(c => c[1]));
    for (const v of lootViz) if (v.cur && !want.has(v.cur)) { v.cur = null; v.g.visible = false; } const have = new Set(lootViz.map(v => v.cur).filter(Boolean));
    for (const l of want) { if (have.has(l)) continue; const v = lootViz.find(q => !q.cur); if (!v) break; v.cur = l; v.g.visible = true; v.g.position.set(l.x, l.y, l.z); while (v.holder.children.length) v.holder.remove(v.holder.children[0]); const ic = G.pickupIcon(l.item); v.holder.add(ic); const col = G.itemColor(l.item); v.beam.material.color.setHex(col); v.ring.material.color.setHex(col);
      const rr = l.item.kind === 'weapon' ? l.item.rarity : l.item.kind === 'ammo' ? -1 : 1; v.rar = rr; v.beam.material.opacity = 0.22; v.ring.scale.setScalar(1); const bs = rr < 0 ? 0.3 : [0.55, 0.75, 1, 1.3, 1.7][rr]; v.beam.scale.set(rr >= 3 ? 1.3 : 1, bs, rr >= 3 ? 1.3 : 1); v.beam.position.y = 3.5 * bs; }
    if (G.loot.length > 1500) G.loot = G.loot.filter(l => !l.taken);
  }
  const t = G.time; for (const v of lootViz) if (v.cur) { if (v.cur.taken) { v.cur = null; v.g.visible = false; continue; } v.beam.visible = (v.cur.x - camera.position.x) ** 2 + (v.cur.z - camera.position.z) ** 2 > 36; v.holder.rotation.y = t * 1.6; v.holder.position.y = 0.75 + Math.sin(t * 2.5 + v.cur.id) * 0.12;
    const l = v.cur; if (l.pop !== undefined) { const k = G.clamp((t - l.pop) / 0.45, 0, 1); if (k < 1) { v.g.position.set(G.lerp(l.sx, l.x, k), G.lerp(l.sy, l.y, k) + Math.sin(k * Math.PI) * 1.1, G.lerp(l.sz, l.z, k)); } else { v.g.position.set(l.x, l.y, l.z); l.pop = undefined; } } // v5 pop-out arc
    if (v.rar >= 2) { v.beam.material.opacity = 0.18 + Math.sin(t * (v.rar >= 4 ? 4 : 2.5) + l.id) * 0.07; const rs = 1 + Math.sin(t * 3 + l.id) * 0.08; v.ring.scale.set(rs, rs, rs); } // rarer loot pulses
    if (v.rar >= 3 && Math.random() < dt * (v.rar >= 4 ? 6 : 2.5) * (G.fxScale || 1) && (l.x - cx) ** 2 + (l.z - cz) ** 2 < 1600) G.FX.spawn(l.x + G.rand(-0.4, 0.4), l.y + G.rand(0.2, 1.2), l.z + G.rand(-0.4, 0.4), 0, G.rand(0.6, 1.4), 0, v.rar >= 4 ? 0xffd34a : 0xc77bff, 0.07, 0.8, -0.2); }
}
let chestFxT = 0;
function updateChestFX(dt) { // v5 chest lid spring-open, idle sparkles and a soft hum near unopened chests
  for (let i = G.chestAnims.length - 1; i >= 0; i--) { const c = G.chestAnims[i]; c.openT += dt; const k = Math.min(1, c.openT / 0.38), e = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2); c.lid.rotation.x = -1.9 * e; if (c.grp && c.kind === 'chest') c.grp.position.y = c.y + Math.sin(Math.min(1, c.openT / 0.25) * Math.PI) * 0.08; if (k >= 1) { c.lid.rotation.x = -1.9; if (c.grp && c.kind === 'chest') c.grp.position.y = c.y; G.chestAnims.splice(i, 1); } }
  const p = G.view || G.player; if (!p || state.phase !== 'playing') return; chestFxT -= dt; let near = null, nd = 14;
  for (const c of G.chests) { if (c.opened || c.falling || c.kind !== 'chest') continue; const dx = c.x - p.x, dz = c.z - p.z; if (Math.abs(dx) > 30 || Math.abs(dz) > 30) continue; const d = Math.hypot(dx, dz, c.y - p.y);
    if (d < 30 && Math.random() < dt * 3 * (G.fxScale || 1)) G.FX.spawn(c.x + G.rand(-0.5, 0.5), c.y + G.rand(0.5, 1.0), c.z + G.rand(-0.5, 0.5), 0, G.rand(0.5, 1.2), 0, 0xffe27a, 0.06, 0.7, -0.3); if (d < nd) { nd = d; near = c; } }
  if (near && chestFxT <= 0) { chestFxT = 1.2; G.Audio.at('chesthum', near.x, near.y, near.z, 1); }
}
function updateCull(dt) {
  cullT -= dt; if (cullT > 0) return; cullT = 0.3; const cx = camera.position.x, cz = camera.position.z;
  for (const c of G.chests) { const d = Math.hypot(c.x - cx, c.z - cz); c.grp.visible = !c.gone && d < 380; c.mesh.visible = c.lid.visible = d < 130; }
  for (const a of G.actors) { if (a === G.view && a.isPlayer) { a.rig.setLOD(a.state === 'bus' ? 3 : 0); continue; } if (!a.alive) continue; if (a.state === 'bus') continue; const d = Math.hypot(a.x - cx, a.z - cz); a.rig.root.visible = d < G.cullFar * 0.6 && !(a.hidden && d > 9); a.rig.setLOD(d < G.outlineDist ? 0 : d < [44, 60, 80][G.Q.level] ? 1 : 2); if (a.plate) a.plate.visible = d < 32 && a.alive && !a.hidden; }
}

/* ================= camera ================= */
function camDir() { const cp = Math.cos(pitch); return { x: -Math.sin(yaw) * cp, y: Math.sin(pitch), z: -Math.cos(yaw) * cp }; }
let camPos = new T.Vector3(); const aim = { x: 0, y: 0, z: 0 }; const camFX = { k: 0, ph: 0, kick: 0, was: false };
function updateCamera(dt) {
  const v = G.view; let fovT = 72;
  if (state.phase === 'lobby') {
    orbit += dt * 0.04; const R = 560, oa = orbit + lobbyYaw; camera.position.set(Math.cos(oa) * R, 210 + lobbyElev * 320, Math.sin(oa) * R); camera.lookAt(0, 15, 0); fovT = 62; G.scoped = false;
  } else {
    const p = G.player;
    if (state.spec && !p.alive) { if (!state.spec.alive) state.spec = G.actors.find(a => a.alive) || null; G.view = state.spec || p; } else G.view = p;
    const w = G.view;
    if (w !== p) { yaw = w.yaw; pitch = G.clamp(w.pitch, -1, 1); }
    const it = w.inv[w.sel]; const sniper = it && it.type === 'weapon' && G.WEAPONS[it.w].zoom; const ads = w === p && mouse.r && w.state === 'ground' && !w.buildMode && it && it.type === 'weapon' && !w.vehicle;
    G.scoped = !!(ads && sniper);
    const d = camDir(); const eye = w.state === 'bus' ? 0 : (w.vehicle ? 2.1 : 1.65 - 0.5 * (w.crouchK || 0) - 0.82 * (w.slideK || 0)); let head;
    if (w.state === 'bus') { head = { x: G.bus.x, y: G.bus.y + 6, z: G.bus.z }; const dist = 34; camPos.set(head.x - d.x * dist, head.y - d.y * dist + 4, head.z - d.z * dist); }
    else {
      head = { x: w.x, y: w.y + eye, z: w.z }; let dist = w.state === 'freefall' ? 7.5 : w.state === 'glide' ? 8 : w.vehicle ? 7 : w.buildMode ? 4.6 : ads ? 2.2 : 3.7; let sh = w.state === 'glide' || w.state === 'freefall' ? 0 : w.vehicle ? 0 : ads ? 0.55 : 0.95; if (G.scoped) { dist = 0.05; sh = 0; }
      const rx = Math.cos(yaw), rz = -Math.sin(yaw); const dx = -d.x * dist + rx * sh, dy = -d.y * dist + 0.25, dz = -d.z * dist + rz * sh; const len = Math.hypot(dx, dy, dz) || 1;
      const r = G.World.raycast(head.x, head.y, head.z, dx / len, dy / len, dz / len, len + 0.25); const t = r.hit && r.t < len + 0.25 ? Math.max(0.35, r.t - 0.3) : len;
      camPos.set(head.x + dx / len * t, head.y + dy / len * t, head.z + dz / len * t); const gh = G.World.heightAt(camPos.x, camPos.z) + 0.45; if (camPos.y < gh) camPos.y = gh;
    }
    const sh = G.FX.shake * 0.35 * LS.shake * (LS.reduceFlash ? 0.3 : 1); camera.position.set(camPos.x + (Math.random() - 0.5) * sh, camPos.y + (Math.random() - 0.5) * sh, camPos.z + (Math.random() - 0.5) * sh);
    // sprint: footfall-synced camera bob / sway / roll + a quick FOV kick when the sprint starts
    const sprinting = w === p && w.state === 'ground' && w.onGround && !w.vehicle && w.input.sprint && w.speedNow > 6 && !ads && !G.scoped;
    camFX.k += ((sprinting ? 1 : 0) - camFX.k) * Math.min(1, dt * 6); camFX.ph += dt * (w.speedNow || 0) * 1.9;
    if (sprinting && !camFX.was) camFX.kick = 1; camFX.was = sprinting; camFX.kick = Math.max(0, camFX.kick - dt * 3);
    if (camFX.k > 0.01) { const k = camFX.k, sw = Math.sin(camFX.ph) * 0.035 * k; camera.position.y += (Math.abs(Math.cos(camFX.ph)) - 0.5) * 0.07 * k; camera.position.x += Math.cos(yaw) * sw; camera.position.z -= Math.sin(yaw) * sw; }
    camFX.dip = Math.max(0, (camFX.dip || 0) - dt * 1.6); camera.position.y -= Math.sin(Math.min(1, camFX.dip * 2) * Math.PI) * camFX.dip * 0.6;
    const kd = Math.max(0, 1 - dt * 11); kick.p *= kd; kick.y *= kd; let swP = 0, swY = 0;
    if (G.scoped) { const amp = w.crouch ? 0.0012 : 0.0035; swP = Math.sin(G.time * 1.3) * amp; swY = Math.cos(G.time * 0.9) * amp * 1.3; }   // scope sway, steadier when crouched
    const rc = w.recoil || 0; camera.rotation.set(pitch + (w === p ? rc * 0.6 + kick.p : 0) + swP, yaw + (w === p ? kick.y : 0) + swY, Math.sin(camFX.ph) * 0.01 * camFX.k + (w.slideK || 0) * 0.05);
    fovT = G.scoped ? it && G.WEAPONS[it.w].zoom : ads ? (ADS_FOV[it.w] || 58) : (w.state === 'freefall' ? 85 : w.input.sprint && w.speedNow > 6 ? LS.fov + 5 + 7 * camFX.kick : LS.fov) + (w.slideK || 0) * 8;
    // aim point
    const dd = camDir(); const rr = G.World.raycast(camera.position.x, camera.position.y, camera.position.z, dd.x, dd.y, dd.z, 400); if (rr.hit) { aim.x = rr.x; aim.y = rr.y; aim.z = rr.z; } else { aim.x = camera.position.x + dd.x * 300; aim.y = camera.position.y + dd.y * 300; aim.z = camera.position.z + dd.z * 300; }
    { let foe = null; const ox = camera.position.x, oy = camera.position.y, oz = camera.position.z, lim = Math.min(160, (rr.hit ? Math.hypot(rr.x - ox, rr.y - oy, rr.z - oz) : 300) + 0.8);
      for (const t of G.actors) { if (t === G.player || !t.alive || t.state === 'bus') continue; const ex = t.x - ox, ey = t.y + 1.1 - oy, ez = t.z - oz; const al = ex * dd.x + ey * dd.y + ez * dd.z; if (al < 1 || al > lim) continue;
        const px = ex - dd.x * al, py = ey - dd.y * al, pz = ez - dd.z * al; if (px * px + py * py * 0.35 + pz * pz < 0.42) { foe = t; break; } }
      G.aimFoe = foe; const cr = $('cross'); if (cr) cr.classList.toggle('foe', !!foe && G.player.alive && !G.player.buildMode); }
    // hide player model when scoped
    if (w === p) p.rig.root.visible = !G.scoped && p.state !== 'bus' && p.alive || (!p.alive);
  }
  if (G.debug && G.debug.cam) { const c = G.debug.cam; camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]); }
  fovCur += (fovT - fovCur) * Math.min(1, dt * 10); if (Math.abs(camera.fov - fovCur) > 0.05) { camera.fov = fovCur; camera.updateProjectionMatrix(); }
  // follow lights / sky
  sky.position.copy(camera.position); { const sd = G.sunDir; sunDisc.position.set(camera.position.x + 1400 * sd.x, camera.position.y + 1400 * sd.y, camera.position.z + 1400 * sd.z); }
  const fx = state.phase === 'playing' && G.view ? G.view : null; const tx = fx ? fx.x : 0, tz = fx ? fx.z : 0, ty = fx ? fx.y : 0;
  sun.position.set(tx + G.sunDir.x * 130, ty + G.sunDir.y * 130, tz + G.sunDir.z * 130); sun.target.position.set(tx, ty, tz); sun.target.updateMatrixWorld();
  G.Audio.L.x = camera.position.x; G.Audio.L.y = camera.position.y; G.Audio.L.z = camera.position.z; G.Audio.L.yaw = yaw;
}

/* ================= player control ================= */
function updatePlayer(dt) {
  const a = G.player; if (!a.alive) return; const inp = a.input;
  if (!a.vehicle) a.yaw = yaw; a.pitch = pitch;
  inp.f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0); inp.s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0); inp.sprint = !!(keys.ShiftLeft || keys.ShiftRight); if (LS.autoSprint && !G.touchOn) inp.sprint = !inp.sprint && inp.f > 0 && !mouse.r; // auto-sprint: Shift walks instead
  { const cr = !!keys.KeyV, edge = cr && !crPrev; crPrev = cr; if (edge && LS.crouchToggle) a.crouchTog = !a.crouchTog; if (edge || touchCrouchEdge) inp.crouchEdge = true; touchCrouchEdge = false;
    inp.crouch = (LS.crouchToggle ? !!a.crouchTog : cr) || touchCrouch; if (inp.crouch && inp.sprint && !a.slide && a.speedNow < 6.4) inp.sprint = false; }
  inp.jumpHeld = !!keys.Space;
  G.aimPt = G.aimPt || [0, 0, 0]; G.aimPt[0] = aim.x; G.aimPt[1] = aim.y; G.aimPt[2] = aim.z;
  const it = a.inv[a.sel]; inp.ads = mouse.r && a.state === 'ground' && it && it.type === 'weapon' && !a.buildMode;
  if (a.emote && (inp.f || inp.s || keys.Space)) a.emote = null;
  if (a.state === 'ground' && !a.vehicle) { inp.jump = !!keys.Space; }
  if (a.state === 'freefall' && keys.Space && G.time - (a.jumpedAt || 0) > 0.6) a.openNow = true;
  if (a.state === 'ground' && !a.vehicle && a.alive) {
    G.autoAmmoT = (G.autoAmmoT || 0) - dt; if (G.autoAmmoT <= 0) { G.autoAmmoT = 0.2; G.autoAmmo(a); }
    if (a.buildMode) {
      if (mouse.l && a.placeCD <= 0) { const sp = G.Build.spec(a, a.buildType); const ok = G.Build.canPlace(a, sp); if (!ok && a.mats[a.buildMat] < 10) { const alt = ['wood', 'stone', 'metal'].find(k => a.mats[k] >= 10); if (alt) { a.buildMat = alt; G.UI.toast('Out of materials — switched to ' + alt.toUpperCase(), 1100, true); } } // v5 auto-switch
        const ok2 = ok || G.Build.canPlace(a, sp); if (ok2) { G.Build.place(a, sp); a.placeCD = 0.09; } else if (mouse.lEdge) { G.UI.toast(a.mats[a.buildMat] < 10 ? 'Not enough materials' : 'Spot taken', 800, true); } }
    } else if (mouse.l || (G.touchOn && LS.autoFire && G.aimFoe && it && it.type === 'weapon')) {
      if (it && it.type === 'weapon') { const W = G.WEAPONS[it.w]; if (W.auto || mouse.lEdge || !mouse.l) G.tryFire(a, aim.x, aim.y, aim.z); }
      else if (it && it.type === 'pickaxe') G.startSwing(a);
      else if (it && it.type === 'heal' && mouse.lEdge) G.startHeal(a);
      else if (it && it.type === 'gadget' && mouse.lEdge) G.useGadget(a, aim.x, aim.y, aim.z);
    }
    // auto-reload a moment after the magazine runs dry (and the trigger is released)
    if (it && it.type === 'weapon' && it.mag <= 0 && a.ammo[G.WEAPONS[it.w].ammo] > 0 && a.reloading <= 0 && !a.action && !mouse.l && G.time - (a.lastShotT || -9) > 0.25) G.startReload(a);
    a.placeCD -= 0; // handled in updateActor
  }
  mouse.lEdge = false; simTick++; if (fireRel) { fireRel = false; mouse.l = false; }
}
let ghostShown = null, crPrev = false, touchCrouch = false, touchCrouchEdge = false;
function updateGhost() {
  const a = G.player; for (const k in ghost) ghost[k].visible = false; ghostShown = null;
  if (!a.alive || !a.buildMode || a.state !== 'ground' || state.phase !== 'playing') return;
  const sp = G.Build.spec(a, a.buildType); const ok = G.Build.canPlace(a, sp); let m;
  if (sp.type === 'wall') { m = ghost.wall; m.position.set(sp.cx, sp.lv, sp.cz); m.rotation.y = sp.o ? Math.PI / 2 : 0; }
  else if (sp.type === 'floor') { m = ghost.floor; m.position.set(sp.cx, sp.lv, sp.cz); m.rotation.y = 0; }
  else { m = ghost['ramp' + sp.d]; m.position.set(sp.cx, sp.lv, sp.cz); m.rotation.y = 0; }
  if (!G.previewMats) { G.previewMats = {}; for (const [k, c] of [['wood', 0xffc46b], ['stone', 0xd8d2c4], ['metal', 0x7fd0ff]]) G.previewMats[k] = new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.45, depthWrite: false }); }
  const pm = G.previewMats[a.buildMat] || G.previewOK; pm.opacity = 0.36 + Math.sin(G.time * 6) * 0.08; // v5 ghost tinted by material, gently pulsing
  m.material = ok ? pm : G.previewBad; m.visible = true;
}
let critMark = null, pieceHpT = 0;
function updateCritMark() { // v5 glowing weak-point on whatever the player is harvesting
  const a = G.player, b = G.critBox, it = a && a.inv[a.sel]; const show = b && !b.dead && b.crit && it && it.type === 'pickaxe' && a.alive && Math.hypot(b.crit[0] - a.x, b.crit[2] - a.z) < 9;
  if (!critMark) { critMark = new T.Mesh(new T.RingGeometry(0.16, 0.3, 18), new T.MeshBasicMaterial({ color: 0x7ff0ff, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); const dot = new T.Mesh(new T.CircleGeometry(0.1, 12), critMark.material); critMark.add(dot); scene.add(critMark); }
  critMark.visible = !!show; if (!show) return; const n = b.crit[3]; critMark.position.set(b.crit[0], b.crit[1], b.crit[2]); critMark.lookAt(b.crit[0] + n[0], b.crit[1] + n[1], b.crit[2] + n[2]); if (b.kind === 'tree' || n[1]) critMark.lookAt(camera.position); critMark.scale.setScalar(1 + Math.sin(G.time * 8) * 0.15);
}
function updatePieceHp(dt) { // v5 health bar for the build piece under the crosshair
  pieceHpT -= dt; if (pieceHpT > 0) return; pieceHpT = 0.1; const el = $('pieceHp'); const a = G.player; if (!el || !a) return;
  let p = null; if (a.alive && a.state === 'ground' && state.phase === 'playing') { const d = camDir(); const r = G.World.raycast(camera.position.x, camera.position.y, camera.position.z, d.x, d.y, d.z, 16); if (r.box && r.box.piece && !r.box.piece.dead) p = r.box.piece; }
  if (!p) { if (el.style.display !== 'none') el.style.display = 'none'; return; } el.style.display = 'block'; const f = G.clamp(p.hp / p.max, 0, 1);
  el.innerHTML = '<div class="phb"><i style="width:' + (f * 100).toFixed(0) + '%;background:' + (f < 0.33 ? '#ff5a4a' : f < 0.66 ? '#ffc23a' : '#6dff7a') + '"></i></div><span>' + p.mat.toUpperCase() + ' ' + Math.ceil(p.hp) + ' / ' + p.max + (p.grow ? ' ▲' : '') + '</span>';
}

/* ================= main loop ================= */
let acc = 0, uiT = 0;
function simStep(dt) {
  { const ax = (keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0), ay = (keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0); if ((ax || ay) && !state.mapOpen) lookBy(-ax * 1.9 * dt, -ay * 1.5 * dt, 1); }
  G.time += dt; updateBus(dt); updateStorm(dt);
  updatePlayer(dt);
  if (!G.debug.noAI) for (const a of G.actors) { if (a.isBot) G.AI.update(a, dt); }
  G.updateVehicles(dt);
  for (const a of G.actors) G.updateActor(a, dt);
  G.updateExtras(dt); G.updatePieces(dt); G.updateProjectiles(dt); G.FX.update(dt); G.World.updateClouds(dt); winnerCheck();
  const p = G.player; $('busHint').style.display = p.state === 'bus' && p.alive ? 'block' : 'none';
  const ah = $('airHint'); if (p.state === 'freefall') { ah.style.display = 'block'; ah.innerHTML = G.touchOn ? 'Free-falling — stick forward to dive • tap <b>GLIDE</b> (auto at low altitude)' : 'Free-falling — <b>W</b> dive • <b>SPACE</b> deploy glider (auto at low altitude)'; } else if (p.state === 'glide') { ah.style.display = 'block'; ah.innerHTML = 'Gliding — steer to land near buildings & loot'; } else ah.style.display = 'none';
  if (G.waypoint && Math.hypot(p.x - G.waypoint.x, p.z - G.waypoint.z) < 8) G.waypoint = null;
  promptT -= dt; if (promptT <= 0) { promptT = 0.08; promptTarget = findInteract(); updatePill(); const pe = $('prompt'); if (promptTarget && !state.mapOpen) { pe.style.display = 'block'; pe.innerHTML = '<kbd>E</kbd>' + promptTarget.text + (promptTarget.sub ? '<div class="psub">' + promptTarget.sub + '</div>' : ''); pe.style.borderColor = promptTarget.color || '#fff'; } else pe.style.display = 'none'; }
}
G.simStep = simStep;

let fpsN = 0, fpsT = 0;
let pausedDraw = 0;
function frame(ts) {
  requestAnimationFrame(frame);
  { const cap = LS.battery ? 30 : LS.fpsCap; if (cap && lastT && ts - lastT < 1000 / cap - 3) return; } // v5: frame-rate limit / battery saver
  if ((state.paused || state.helpOpen) && state.phase === 'playing' && ts - pausedDraw < 100) return; pausedDraw = ts; /* v5: draw the paused game at 10 FPS to save power */
  const rawDt = (ts - lastT) / 1000 || 0.016, dt = Math.min(0.05, rawDt); lastT = ts; { const cap = LS.battery ? 30 : LS.fpsCap; if (rawDt < 0.5 && !state.paused && !state.helpOpen) G.Q.tick(cap ? rawDt * cap / 60 : rawDt); } /* v5: a frame cap or the pause screen no longer drags auto-quality down */
  if (LS.fps) { fpsN++; fpsT += rawDt; if (fpsT >= 0.5) { const fb = $('fpsBox'); if (fb) fb.textContent = Math.round(fpsN / fpsT) + ' FPS · ' + ['LOW', 'MED', 'HIGH'][G.Q.level] + (G.Q.auto ? ' (auto)' : '') + (LS.perfStats ? ' · ' + renderer.info.render.calls + ' calls · ' + Math.round(renderer.info.render.triangles / 1000) + 'k tris' : ''); fpsN = 0; fpsT = 0; } } // v5 FPS counter
  if (state.phase === 'loading') return;
  if (state.phase === 'lobby') { pvRender(dt); return; }
  if (!state.paused && !state.helpOpen) simStep(dt);
  { const vw = G.view || G.player; G.Audio.ambTick(dt, vw.y, vw.speedNow || 0); } updateCamera(dt); updateGhost(); updateLootViz(dt); updateChestFX(dt); if (G.W5) G.W5.update(dt, camera); updateCritMark(); updatePieceHp(dt); updateCull(dt); G.World.cullTrees(camera, G.cullFar);
  uiT -= dt; G.UI.update(dt); if (G.touchOn) touchUpdate(); if (G.Q.level === 2 || (simTick & 1) === 0 || state.phase !== 'playing') G.UI.drawMini(); /* v5 perf: minimap at half rate on LOW/MED */ G.UI.drawCompass(); if (state.mapOpen) G.UI.drawBig();
  renderer.render(scene, camera);
}

/* ================= debug helpers (used for automated testing) ================= */
G.debug = {
  drop(poiId, dx, dz) { const p = G.POIS.find(q => q.id === poiId) || G.POIS[0]; const a = G.player; a.state = 'ground'; a.x = p.x + (dx || 0); a.z = p.z + (dz || 0); a.y = G.World.groundY(a.x, a.z, 500, 0); a.onGround = true; a.vx = a.vy = a.vz = 0; a.rig.glider.visible = false; a.rig.lean.rotation.x = 0; $('busHint').style.display = 'none'; },
  kit() { const a = G.player; for (const [i, w, r] of [[1, 'ar', 3], [2, 'shotgun', 2], [3, 'sniper', 4], [4, 'rocket', 1]]) a.inv[i] = { type: 'weapon', w, rarity: r, mag: G.WEAPONS[w].mag }; a.inv[5] = { type: 'heal', id: 'medkit', n: 2 }; a.ammo = { light: 100, medium: 150, shells: 30, heavy: 20, rockets: 8 }; a.mats = { wood: 300, stone: 200, metal: 100 }; G.selectSlot(a, 1); },
  kit2() { const a = G.player; a.inv[1] = { type: 'weapon', w: 'shotgun', rarity: 3, mag: 2 }; a.inv[2] = { type: 'weapon', w: 'dual', rarity: 2, mag: 24 }; a.inv[3] = { type: 'gadget', id: 'tnt', n: 4 }; a.inv[4] = { type: 'gadget', id: 'launchpad', n: 2 }; a.inv[5] = { type: 'heal', id: 'chug', n: 1 }; a.ammo = { light: 100, medium: 150, shells: 30, heavy: 20, rockets: 8 }; G.selectSlot(a, 1); },
  step(n, dt) { for (let i = 0; i < n; i++) { simStep(dt || 0.05); } },
  fastForward(sec) { G.time += sec; const S = G.storm; for (let i = 0; i < sec * 10; i++) updateStorm(0.1); },
  warpBus(t) { const b = G.bus; if (b.active) { b.x += b.vx * t; b.z += b.vz * t; b.t += t; } },
  look(y, p) { yaw = y; pitch = p; },
  cull() { cullT = 0; updateCull(0.01); G.World.cullTrees(camera, G.cullFar); },
  state, mouse, keys,
};

/* ================= boot ================= */
const boot = () => {
  try { init(); } catch (e) { $('loadMsg').textContent = 'Failed to start: ' + e.message; console.error(e); throw e; }
  $('loading').style.display = 'none'; state.phase = 'lobby'; G.Audio.lobbyMusic && 0; 
  $('lobbyInfo').innerHTML = 'Island: ' + G.POIS.length + ' named locations • ' + G.World.buildings.length + ' buildings • ' + G.chests.length + ' chests & supply trucks • ' + G.Extras.bushes.length + ' bushes • ' + G.Extras.camps.length + ' campfires • ' + G.Extras.rifts.length + ' sky crystals<br>35 players • 34 AI bots • storm shrinks in 6 phases<br>Three.js (bundled locally) — all art generated procedurally';
  requestAnimationFrame(frame);
  if (Q.has('autostart') || sessionStorage.getItem('sf_auto')) { sessionStorage.removeItem('sf_auto'); setTimeout(() => startMatch(), 200); }
};
setTimeout(() => { const lm = $('loadMsg'); if (lm && G.Assets && G.Assets.enabled) lm.textContent = 'Loading models…'; Promise.all([G.Assets ? G.Assets.load() : Promise.resolve(), G.Clips ? G.Clips.load('assets/models/rigged/anims.glb') : Promise.resolve()]).then(boot, boot); }, 60);
})();
