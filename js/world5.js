/* Update 5 world & ambience layer: time of day, storm lightning/rain/rumble, birds, grass tufts, sand dust,
   tree leaves, POI signs + entry banner, pings, compass, shore water ambience. All procedural & original. */
(function () {
'use strict';
const G = window.G, T = THREE;
const W5 = G.W5 = {};
/* ---------- time of day presets ---------- */
const TOD = G.TOD = [
  { id: 'midday', name: 'Midday', top: 0x1f6dff, mid: 0x59b4ff, bot: 0xdff3ff, dir: [0.45, 0.75, 0.3], sun: 0xfff1d0, sunI: 0.82, hs: 0xdff1ff, hg: 0x92c96e, hI: 0.62, fog: 0xcfe9ff, disc: 0xfff6c0, insects: 0 },
  { id: 'morning', name: 'Morning', top: 0x3a78e0, mid: 0x8ec2f0, bot: 0xffe2c8, dir: [0.85, 0.32, -0.2], sun: 0xffe0b8, sunI: 0.72, hs: 0xe8eeff, hg: 0x8fbf72, hI: 0.6, fog: 0xf2e2d6, disc: 0xfff0d0, insects: 0 },
  { id: 'golden', name: 'Golden Hour', top: 0x3a64c8, mid: 0xf0b888, bot: 0xffdcaa, dir: [-0.8, 0.26, 0.35], sun: 0xffc890, sunI: 0.8, hs: 0xffe0c0, hg: 0x8a9a5a, hI: 0.6, fog: 0xf2d4b4, disc: 0xffc070, insects: 1 },
  { id: 'overcast', name: 'Overcast', top: 0x8a98ac, mid: 0xb4c0cc, bot: 0xd8dee4, dir: [0.3, 0.8, 0.4], sun: 0xe8eef4, sunI: 0.45, hs: 0xe4ecf4, hg: 0x8aa08a, hI: 0.8, fog: 0xc8d0d8, disc: 0xdfe6ee, insects: 0, nodisc: true, fogFar: 900 },
];
G.sunDir = new T.Vector3(0.45, 0.75, 0.3).normalize();
W5.applyTOD = function (id) {
  const t = TOD.find(q => q.id === id) || TOD[0]; W5.tod = t; const s = G.sky && G.sky.material.uniforms; G.sunDir.set(t.dir[0], t.dir[1], t.dir[2]).normalize();
  if (s) { s.top.value.setHex(t.top); s.mid.value.setHex(t.mid); s.bot.value.setHex(t.bot); s.sdir.value.copy(G.sunDir); }
  if (G.sun) { G.sun.color.setHex(t.sun); G.sun.intensity = t.sunI; } if (G.hemi) { G.hemi.color.setHex(t.hs); G.hemi.groundColor.setHex(t.hg); G.hemi.intensity = t.hI; W5.hemiBase = t.hI; }
  if (G.scene && G.scene.fog) { G.scene.fog.color.setHex(t.fog); G.fogK = (t.fogFar || 1150) / 1150; G.scene.fog.far = [800, 1000, 1150][G.Q ? G.Q.level : 2] * G.fogK; } if (G.sunDisc) { G.sunDisc.material.color.setHex(t.disc); G.sunDisc.visible = !t.nodisc; }
  if (lampMat) lampMat.emissiveIntensity = t.id === 'golden' || t.id === 'overcast' ? 1.1 : 0.08;
  if (G.World.waterU && G.World.waterU.sunDir) G.World.waterU.sunDir.value.copy(G.sunDir);
};
W5.pickTOD = function () { const pref = (G.settings && G.settings.tod) || 'random'; return pref === 'random' ? TOD[Math.floor(Math.random() * TOD.length)].id : pref; };

/* ---------- init ---------- */
let scene, birds = [], birdMesh, grass, grassPos = [], flowers, flowerPos = [], lampMat, rain, rainOn = false, bolt, boltT = 0, nextBolt = 4, flashT = 0, signs = [], pings = [], curPoi = null, poiT = 0, dustT = 0, ambT = 0, shoreLvl = 0;
const _m = new T.Matrix4(), _q = new T.Quaternion(), _s = new T.Vector3(), _p = new T.Vector3(), _e = new T.Euler();
W5.init = function (sc) {
  scene = sc;
  // birds: three small flocks of V-shaped gliders circling over the island
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute([0, 0, -0.4, -1.1, 0.15, 0.3, 0, 0, 0.1, 0, 0, -0.4, 0, 0, 0.1, 1.1, 0.15, 0.3], 3)); bg.computeVertexNormals();
  birdMesh = new T.InstancedMesh(bg, new T.MeshBasicMaterial({ color: 0x2a2f3a, side: T.DoubleSide }), 24); birdMesh.frustumCulled = false; scene.add(birdMesh);
  for (let f = 0; f < 3; f++) { const cx = G.rand(-300, 300), cz = G.rand(-300, 300), r = G.rand(60, 140), h = G.rand(55, 95), sp = G.rand(0.08, 0.14) * (f % 2 ? 1 : -1); for (let i = 0; i < 8; i++) birds.push({ cx, cz, r: r + G.rand(-8, 8), h: h + G.rand(-4, 4), sp, ph: G.rand(0, 6.28) + i * 0.06, off: i * 0.05, flap: G.rand(0, 6) }); }
  // grass tufts recycled around the player (quality > 0)
  const gg = new T.PlaneGeometry(0.5, 0.5); gg.translate(0, 0.25, 0); const g2 = gg.clone(); g2.rotateY(Math.PI / 2); const merged = mergeGeos([gg, g2]);
  const gt = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); for (let i = 0; i < 14; i++) { const bx = 6 + Math.random() * 52; x.strokeStyle = ['#5fae3a', '#76c44a', '#4f9a30'][i % 3]; x.lineWidth = 3; x.beginPath(); x.moveTo(bx, 64); x.quadraticCurveTo(bx + (Math.random() - 0.5) * 16, 32, bx + (Math.random() - 0.5) * 20, 6 + Math.random() * 20); x.stroke(); } return new T.CanvasTexture(c); })();
  grass = new T.InstancedMesh(merged, new T.MeshLambertMaterial({ map: gt, alphaTest: 0.5, side: T.DoubleSide }), 320); grass.frustumCulled = false; grass.count = 0; scene.add(grass);
  const ft = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); for (let i = 0; i < 6; i++) { const bx = 8 + Math.random() * 48, top = 14 + Math.random() * 26; x.strokeStyle = '#4f9a30'; x.lineWidth = 2; x.beginPath(); x.moveTo(bx, 64); x.lineTo(bx + (Math.random() - 0.5) * 8, top); x.stroke();
    x.fillStyle = ['#ffd84a', '#ff7ab8', '#ffffff', '#9a8cff'][i % 4]; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(bx + Math.cos(k * 1.26) * 4, top + Math.sin(k * 1.26) * 4, 3, 0, 6.3); x.fill(); } x.fillStyle = '#f0a020'; x.beginPath(); x.arc(bx, top, 2, 0, 6.3); x.fill(); } return new T.CanvasTexture(c); })();
  flowers = new T.InstancedMesh(merged, new T.MeshLambertMaterial({ map: ft, alphaTest: 0.5, side: T.DoubleSide }), 90); flowers.frustumCulled = false; flowers.count = 0; scene.add(flowers);
  // street lamps along the roads (heads glow at golden hour / overcast)
  const lp = []; for (const r of G.World.roads) { const L = Math.hypot(r[2] - r[0], r[3] - r[1]); const nx = -(r[3] - r[1]) / L, nz = (r[2] - r[0]) / L; for (let d = 20; d < L - 20; d += 46) { const s = (lp.length % 2 ? 1 : -1) * 5.2; const x = r[0] + (r[2] - r[0]) * d / L + nx * s, z = r[1] + (r[3] - r[1]) * d / L + nz * s;
      if (G.POIS.some(q => Math.hypot(x - q.x, z - q.z) < q.r * 0.7)) continue; const h = G.World.heightAt(x, z); if (h < G.WATER_Y + 0.5 || G.World.blocked(x, z, h, 0.6)) continue; lp.push([x, h, z, Math.atan2(-nx * Math.sign(s), -nz * Math.sign(s))]); } }
  const poleM = new T.InstancedMesh(new T.CylinderGeometry(0.09, 0.13, 4.6, 6).translate(0, 2.3, 0), G.mat(0x3a3f4a), lp.length || 1), armM = new T.InstancedMesh(new T.BoxGeometry(0.1, 0.1, 1.1).translate(0, 4.5, -0.45), G.mat(0x3a3f4a), lp.length || 1);
  lampMat = new T.MeshLambertMaterial({ color: 0xfff2c0, emissive: 0xffd27a, emissiveIntensity: 0.1 }); const headM = new T.InstancedMesh(new T.BoxGeometry(0.42, 0.18, 0.5).translate(0, 4.42, -0.95), lampMat, lp.length || 1);
  lp.forEach((l, i) => { _p.set(l[0], l[1], l[2]); _e.set(0, l[3], 0); _q.setFromEuler(_e); _s.set(1, 1, 1); _m.compose(_p, _q, _s); poleM.setMatrixAt(i, _m); armM.setMatrixAt(i, _m); headM.setMatrixAt(i, _m); G.World.addBox({ x0: l[0] - 0.15, x1: l[0] + 0.15, z0: l[2] - 0.15, z1: l[2] + 0.15, y0: l[1], y1: l[1] + 4.6, kind: 'prop', mat: 'metal' }); });
  for (const m of [poleM, armM, headM]) { m.castShadow = true; m.count = lp.length; scene.add(m); } W5.lamps = lp.length; W5.lampMeshes = [poleM, armM, headM];
  // storm rain streaks (shown only while you are inside the storm)
  const rp = new Float32Array(400 * 6); rain = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0xc9a8ff, transparent: true, opacity: 0.55 })); rain.geometry.setAttribute('position', new T.BufferAttribute(rp, 3)); rain.frustumCulled = false; rain.visible = false; scene.add(rain);
  for (let i = 0; i < 400; i++) { const x = G.rand(-25, 25), y = G.rand(-5, 25), z = G.rand(-25, 25); rp.set([x, y, z, x + 0.15, y + 1.4, z], i * 6); }
  // lightning bolt line
  bolt = new T.Line(new T.BufferGeometry().setFromPoints(new Array(14).fill(0).map(() => new T.Vector3())), new T.LineBasicMaterial({ color: 0xf4e8ff, transparent: true, opacity: 1, fog: false })); bolt.frustumCulled = false; bolt.visible = false; scene.add(bolt);
  // wooden signposts at the edge of each named location
  for (const p of G.POIS) { const s = makeSign(p.name); const a = Math.atan2(-p.z, -p.x) + 0.35; const x = p.x + Math.cos(a) * (p.r * 0.92), z = p.z + Math.sin(a) * (p.r * 0.92); const y = G.World.groundY(x, z, 500, 0); if (y < G.WATER_Y + 0.3) continue;
    s.position.set(x, y, z); s.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)) + Math.PI; scene.add(s); signs.push(s); }
};
function mergeGeos(list) { const pos = [], uv = [], nor = [], idx = []; let off = 0; for (const g of list) { const p = g.attributes.position.array, u = g.attributes.uv.array, n = g.attributes.normal.array; pos.push(...p); uv.push(...u); nor.push(...n); for (const i of g.index.array) idx.push(i + off); off += p.length / 3; }
  const m = new T.BufferGeometry(); m.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); m.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); m.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); m.setIndex(idx); return m; }
function makeSign(name) {
  const g = new T.Group(); const wood = G.mat(0x7a5232); const post = new T.Mesh(new T.BoxGeometry(0.25, 3.2, 0.25), wood); post.position.y = 1.6; g.add(post);
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#c99a62'; x.fillRect(0, 0, 512, 128); x.strokeStyle = '#6a4424'; x.lineWidth = 10; x.strokeRect(5, 5, 502, 118);
  for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(90,55,25,.18)'; x.fillRect(0, 18 + i * 28, 512, 3); } x.fillStyle = '#3a2412'; x.font = 'bold 54px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name.toUpperCase(), 256, 66, 480);
  const tex = new T.CanvasTexture(c); const board = new T.Mesh(new T.BoxGeometry(3.4, 0.85, 0.12), [wood, wood, wood, wood, new T.MeshLambertMaterial({ map: tex }), new T.MeshLambertMaterial({ map: tex })]); board.position.y = 2.75; g.add(board);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
/* v5 perf: fewer shadow casters and rain streaks on lower quality */
W5.onQuality = function (q) { if (W5.lampMeshes) for (const m of W5.lampMeshes) m.castShadow = q >= 2; for (const s of signs) s.traverse(o => { if (o.isMesh) o.castShadow = q >= 1; }); if (rain) rain.geometry.setDrawRange(0, q >= 2 ? 800 : 400); };
/* ---------- pings ---------- */
W5.ping = function (x, y, z, label) {
  if (pings.length >= 3) W5.removePing(pings[0]); const el = document.createElement('div'); el.className = 'ping3d'; el.innerHTML = '<b></b><span></span>'; document.getElementById('hud').appendChild(el);
  const p = { x, y, z, label: label || 'Marked', t: G.time, el }; pings.push(p); G.Audio.play('ping', 0.8); if (G.haptic) G.haptic(12); return p;
};
W5.removePing = function (p) { p.el.remove(); const i = pings.indexOf(p); if (i >= 0) pings.splice(i, 1); };
W5.pings = pings;
/* ---------- per-frame ---------- */
W5.update = function (dt, cam) {
  if (!scene) return; const p = G.view || G.player; const t = G.time, playing = G.debug && G.debug.state && G.debug.state.phase === 'playing' && !G.debug.state.ended; const q = G.Q ? G.Q.level : 1;
  // birds (updated every other frame on LOW quality)
  W5._bf = (W5._bf || 0) + 1; if (q > 0 || W5._bf % 2 === 0) for (let i = 0; i < birds.length; i++) { const b = birds[i]; const tn = performance.now() / 1000, a = b.ph + tn * b.sp; const x = b.cx + Math.cos(a - b.off) * b.r, z = b.cz + Math.sin(a - b.off) * b.r; const fl = Math.sin(tn * 9 + b.flap) * 0.5 + 0.6, sg = Math.sign(b.sp);
    _p.set(x, b.h + Math.sin(tn * 0.7 + i) * 1.5, z); _e.set(0, Math.atan2(Math.sin(a - b.off) * sg, -Math.cos(a - b.off) * sg), 0); _q.setFromEuler(_e); _s.set(1.3, fl * 1.3, 1.3); _m.compose(_p, _q, _s); birdMesh.setMatrixAt(i, _m); }
  if (q > 0 || W5._bf % 2 === 0) birdMesh.instanceMatrix.needsUpdate = true;
  if (!p) return;
  // grass tufts around the viewer on grassy ground
  scatter(grass, grassPos, 320, 24, q, p); scatter(flowers, flowerPos, 90, 8, q, p); W5.update2(dt, cam, p, q, t, playing);
};
function scatter(grass, grassPos, need, per, q, p) {
  if (grass) { grass.visible = q > 0 && p.y < 120; if (grass.visible) { let moved = false;
      for (let k = 0; k < per; k++) { let i = grassPos.length < need ? grassPos.length : Math.floor(Math.random() * need); const gp = grassPos[i]; if (gp && Math.hypot(gp[0] - p.x, gp[1] - p.z) < 34) continue;
        const a = Math.random() * 6.28, r = 3 + Math.sqrt(Math.random()) * 30, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; const h = G.World.heightAt(x, z); let ok = h > G.WATER_Y + 0.4 && G.surfaceAt({ x, z, y: h }) === 'grass' && (!G.World.roadDist || G.World.roadDist(x, z) > 5) && !G.POIS.some(q3 => (q3.style === 'town' || q3.style === 'industrial') && Math.hypot(x - q3.x, z - q3.z) < q3.r * 0.8) && Math.abs(G.World.groundY(x, z, h + 2, 0.6) - h) < 0.3;
        _p.set(x, ok ? h : -999, z); _e.set(0, Math.random() * 3, 0); _q.setFromEuler(_e); const sc = G.rand(0.8, 1.5); _s.set(sc, sc * G.rand(0.8, 1.3), sc); _m.compose(_p, _q, _s); grass.setMatrixAt(i, _m); grassPos[i] = [x, z]; moved = true; }
      grass.count = grassPos.length; if (moved) grass.instanceMatrix.needsUpdate = true; } }
}
W5.update2 = function (dt, cam, p, q, t, playing) {
  const S = G.storm; const inStorm = S && p.alive && playing && Math.hypot(p.x - S.cx, p.z - S.cz) > S.r; const wallD = S ? Math.abs(Math.hypot(p.x - S.cx, p.z - S.cz) - S.r) : 999;
  // rain inside the storm
  rain.visible = !!inStorm && q > 0; if (rain.visible) { rain.position.set(cam.position.x, cam.position.y - 8 + (-(t * 38) % 30 + 30) % 30 - 15, cam.position.z); }
  // lightning on the storm wall near you
  if (S && S.r < 600 && playing) { nextBolt -= dt; if (nextBolt <= 0) { nextBolt = G.rand(3, 8); const a = Math.atan2(p.z - S.cz, p.x - S.cx) + G.rand(-0.6, 0.6); const bx = S.cx + Math.cos(a) * S.r, bz = S.cz + Math.sin(a) * S.r; const d = Math.hypot(bx - p.x, bz - p.z);
      if (d < 420) { const arr = bolt.geometry.attributes.position; let x = bx, z = bz; for (let i = 0; i < 14; i++) { arr.setXYZ(i, x, 260 - i * 20, z); x += G.rand(-6, 6); z += G.rand(-6, 6); } arr.needsUpdate = true; bolt.visible = true; boltT = 0.16; if (d < 140 || inStorm) flashT = 0.12;
        setTimeout(() => G.Audio.at('thunder', bx, 20, bz, G.clamp(1.4 - d / 400, 0.25, 1)), Math.min(2500, d / 340 * 1000)); G.hook('soundcue', 'Thunder', bx, bz); } } }
  if (boltT > 0) { boltT -= dt; bolt.material.opacity = Math.max(0, boltT / 0.16); if (boltT <= 0) bolt.visible = false; }
  if (G.hemi && W5.hemiBase) { if (flashT > 0) { flashT -= dt; G.hemi.intensity = W5.hemiBase + (G.settings && G.settings.reduceFlash ? 0.15 : 0.9) * Math.max(0, flashT / 0.12); } else G.hemi.intensity = W5.hemiBase; }
  // ambience beds: storm rumble near the wall, water at the shore, insects at golden hour
  ambT -= dt; if (ambT <= 0) { ambT = 0.5; let w = 0; for (let k = 0; k < 8; k++) { const a = k * 0.785, h = G.World.heightAt(p.x + Math.cos(a) * 18, p.z + Math.sin(a) * 18); if (h < G.WATER_Y) w++; } shoreLvl = p.state === 'ground' ? w / 8 : 0; }
  const A = G.Audio; if (A.ctx && playing) { const ls = A.loop('storm'), lw = A.loop('water'), li = A.loop('insects'); if (ls) ls.set(S && S.r < 600 ? (inStorm ? 1 : G.clamp(1 - wallD / 70, 0, 1) * 0.8) : 0, dt); if (lw) lw.set(shoreLvl, dt); if (li) li.set(W5.tod && W5.tod.insects && p.state === 'ground' && !inStorm ? 1 : 0, dt); }
  // sprint dust on sand / snow
  dustT -= dt; if (dustT <= 0 && playing) { dustT = 0.09; for (const a of G.actors) { if (!a.alive || a.state !== 'ground' || !a.onGround || (a.speedNow || 0) < 6.5 || a.inWater) continue; if (Math.abs(a.x - p.x) > 40 || Math.abs(a.z - p.z) > 40) continue; const sf = G.surfaceAt(a); if (sf !== 'sand' && sf !== 'snow') continue;
      G.FX.spawn(a.x + G.rand(-0.3, 0.3), a.y + 0.1, a.z + G.rand(-0.3, 0.3), -a.vx * 0.08 + G.rand(-0.4, 0.4), G.rand(0.4, 1.0), -a.vz * 0.08 + G.rand(-0.4, 0.4), sf === 'snow' ? 0xf4f8ff : 0xe0c890, 0.16, 0.5, 1.5); } }
  // POI entry banner
  poiT -= dt; if (poiT <= 0 && playing) { poiT = 0.5; let now = null; if (p === G.player && p.alive && (p.state === 'ground' || p.state === 'glide')) for (const q2 of G.POIS) if (Math.hypot(p.x - q2.x, p.z - q2.z) < q2.r * 0.8) { now = q2; break; }
    if (now !== curPoi) { curPoi = now; if (now) G.hook('poiEnter', now); } }
  // pings: project to screen, fade after 20 s
  for (let i = pings.length - 1; i >= 0; i--) { const pg = pings[i]; if (t - pg.t > 20) { W5.removePing(pg); continue; } _p.set(pg.x, pg.y + 1.2, pg.z).project(cam); const vis = _p.z < 1;
    pg.el.style.display = vis ? 'block' : 'none'; if (vis) { const sx = G.clamp((_p.x * 0.5 + 0.5) * innerWidth, 20, innerWidth - 20), sy = G.clamp((-_p.y * 0.5 + 0.5) * innerHeight, 30, innerHeight - 30); pg.el.style.transform = 'translate(' + sx.toFixed(0) + 'px,' + sy.toFixed(0) + 'px)'; pg.el.lastChild.textContent = pg.label + ' · ' + Math.round(Math.hypot(pg.x - p.x, pg.y - p.y, pg.z - p.z)) + 'm'; } }
};
/* falling leaves when a tree is hit */
G.leafBurst = function (x, y, z) { const n = Math.round(6 * (G.fxScale || 1)); for (let i = 0; i < n; i++) G.FX.spawn(x + G.rand(-1.5, 1.5), y + G.rand(1.5, 3.5), z + G.rand(-1.5, 1.5), G.rand(-0.6, 0.6), G.rand(-0.2, 0.3), G.rand(-0.6, 0.6), [0x5fbf3a, 0x7fd24a, 0xa6d84a][i % 3], 0.13, G.rand(1.4, 2.2), 0.6); };
})();
