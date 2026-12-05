'use strict';
/* Update 5: original back accessories ("back items") built from simple shapes, each with a little procedural motion.
   Chosen in the locker (BACK tab); bots wear a random one now and then. No external art. */
(function () {
const G = window.G, T = THREE;
G.BACKS = [
  { id: 'auto', name: 'Outfit default' }, { id: 'none', name: 'Nothing' },
  { id: 'satchel', name: 'Trail Satchel' }, { id: 'rocket', name: 'Twin Rocket Pack' }, { id: 'wings', name: 'Paper Wings' },
  { id: 'shell', name: 'Dome Shell' }, { id: 'banner', name: 'Pocket Banner' },
];
const M = (c, o) => G.mat(c, o);
const box = (w, h, d, c, x, y, z, p) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); p.add(m); return m; };
const glowM = c => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false });
/* returns { grp, tick(dt, s) } where s = { speed, air, glide, t } */
G.makeBackAcc = function (id, tint) {
  const g = new T.Group(); let tick = null; tint = tint === undefined ? 0x3a8cff : tint;
  if (id === 'satchel') {
    const body = box(0.44, 0.46, 0.18, 0x8a6a42, 0, 0, 0.09, g); body.castShadow = true;
    const flap = box(0.46, 0.2, 0.2, 0x6e5232, 0, 0.16, 0.1, g); box(0.08, 0.1, 0.03, 0xd8c070, 0, 0.06, 0.205, g);
    box(0.36, 0.14, 0.08, 0x7a5c38, 0, -0.14, 0.2, g); for (const s of [-1, 1]) box(0.05, 0.62, 0.03, 0x4a3a28, s * 0.15, 0.08, -0.005, g);
    const roll = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.5, 8), M(tint)); roll.rotation.z = Math.PI / 2; roll.position.set(0, 0.28, 0.1); g.add(roll);
    tick = (dt, s) => { flap.rotation.x = -Math.abs(Math.sin(s.t * 9)) * 0.12 * Math.min(1, s.speed / 6); };
  } else if (id === 'rocket') {
    const tanks = []; for (const sx of [-0.13, 0.13]) { const tk = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.5, 10), M(0xe8ecf2)); tk.position.set(sx, 0, 0.12); tk.castShadow = true; g.add(tk);
      const cone = new T.Mesh(new T.ConeGeometry(0.1, 0.16, 10), M(tint)); cone.position.set(sx, 0.33, 0.12); g.add(cone);
      const noz = new T.Mesh(new T.CylinderGeometry(0.06, 0.09, 0.08, 8), M(0x3a3f4a)); noz.position.set(sx, -0.29, 0.12); g.add(noz);
      const fl = new T.Mesh(new T.ConeGeometry(0.07, 0.3, 8), glowM(0xffa83a)); fl.rotation.x = Math.PI; fl.position.set(sx, -0.47, 0.12); g.add(fl); tanks.push(fl); }
    box(0.2, 0.08, 0.06, tint, 0, 0.08, 0.12, g); box(0.34, 0.3, 0.04, 0x3a3f4a, 0, 0, 0.0, g);
    tick = (dt, s) => { const k = s.air ? 1 : s.speed > 6 ? 0.45 : 0.12; for (const f of tanks) { const fl = k * (0.8 + Math.random() * 0.4); f.scale.set(1, Math.max(0.05, fl), 1); f.position.y = -0.33 - 0.14 * fl; f.material.opacity = 0.35 + 0.6 * k; } };
  } else if (id === 'wings') {
    const L = [];
    for (const sd of [-1, 1]) { const piv = new T.Group(); piv.position.set(sd * 0.08, 0.12, 0.1); g.add(piv); L.push([piv, sd]);
      for (let i = 0; i < 4; i++) { const f = new T.Mesh(new T.BoxGeometry(0.5 - i * 0.08, 0.1, 0.015), M(i % 2 ? 0xf4f4ee : tint)); f.position.set(sd * (0.25 - i * 0.02), 0.06 - i * 0.09, 0); f.rotation.z = sd * (0.25 + i * 0.18); piv.add(f); } }
    tick = (dt, s) => { const spread = s.glide ? 1 : s.air ? 0.7 : 0; const flap = Math.sin(s.t * (s.glide ? 3 : 1.6)) * (s.glide ? 0.12 : 0.08); for (const [p, sd] of L) { p.rotation.y = sd * (0.55 - spread * 0.5 + flap); p.rotation.z = sd * flap * 0.5; } };
  } else if (id === 'shell') {
    const dome = new T.Mesh(new T.SphereGeometry(0.3, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M(0x5a9a4a)); dome.rotation.x = Math.PI / 2; dome.scale.set(1, 0.55, 1.15); dome.position.set(0, -0.02, 0.04); dome.castShadow = true; g.add(dome);
    const rim = new T.Mesh(new T.TorusGeometry(0.3, 0.035, 6, 18), M(0xd8c070)); rim.scale.set(1, 1.15, 1); rim.position.set(0, -0.02, 0.04); g.add(rim);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const hx = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.02, 6), M(tint)); hx.rotation.x = Math.PI / 2; hx.position.set(Math.cos(a) * 0.14, Math.sin(a) * 0.16 - 0.02, 0.17); g.add(hx); }
    const top = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.02, 6), M(tint)); top.rotation.x = Math.PI / 2; top.position.set(0, -0.02, 0.2); g.add(top);
    tick = (dt, s) => { g.rotation.z = Math.sin(s.t * 7) * 0.04 * Math.min(1, s.speed / 6); };
  } else if (id === 'banner') {
    const pole = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 1.0, 6), M(0x3a3f4a)); pole.position.set(0.12, 0.3, 0.1); g.add(pole); box(0.06, 0.06, 0.06, 0xd8c070, 0.12, 0.81, 0.1, g);
    box(0.24, 0.3, 0.08, 0x4a3a28, 0, -0.05, 0.06, g); const segs = [];
    let par = new T.Group(); par.position.set(0.12, 0.7, 0.1); g.add(par);
    for (let i = 0; i < 4; i++) { const sg = new T.Group(); sg.position.x = i ? 0.1 : 0; par.add(sg); const cl = new T.Mesh(new T.BoxGeometry(0.1, 0.24, 0.01), M(i % 2 ? 0xffffff : tint)); cl.position.x = 0.05; sg.add(cl); segs.push(sg); par = sg; }
    tick = (dt, s) => { const amp = 0.25 + Math.min(1, s.speed / 6) * 0.35 + (s.air ? 0.4 : 0); segs.forEach((sg, i) => { sg.rotation.y = Math.sin(s.t * 6 - i * 0.9) * amp * (i ? 1 : 0.5) + (i ? 0 : 0.6); }); };
  } else return null;
  g.traverse(o => { if (o.isMesh && o.castShadow === undefined) o.castShadow = false; });
  return { grp: g, tick: tick || (() => { }), id };
};
/* per-frame motion; a is an actor (or null in the lobby) */
G.tickBackAcc = function (rig, dt, a) {
  const B = rig.backAcc; if (!B || !rig.hi.visible) return; B.t = (B.t || 0) + dt;
  B.tick(dt, { t: B.t, speed: a ? (a.speedNow || 0) : 0, air: !!(a && (a.state === 'freefall' || a.state === 'glide' || (!a.onGround && a.state === 'ground' && a.vy < -4))), glide: !!(a && a.state === 'glide') });
};
})();
/* ---------- Update 5 originality pass: Sky Bus (orange bus under a striped blimp), Supply Piñata (star), Champion Crown crest ---------- */
(function () {
const G = window.G, T = THREE;
function swapBlue(geo) { const c = geo.attributes.color; if (!c) return; for (let i = 0; i < c.count; i++) { const r = c.getX(i), g = c.getY(i), b = c.getZ(i); if (b > r * 1.25 && b > g * 1.05 && b > 0.18) { const v = b; c.setXYZ(i, Math.min(1, v * 1.15), v * 0.55, r * 0.6); } } c.needsUpdate = true; }
G.restyleBus = function (g) {
  const prop = g.userData.prop; g.updateMatrixWorld(true); const box = new T.Box3(), ctr = new T.Vector3(); const hide = [];
  g.traverse(o => { if (!o.isMesh) return; let pp = o; while (pp) { if (pp === prop) return; pp = pp.parent; }
    box.setFromObject(o); box.getCenter(ctr); const local = g.worldToLocal(ctr.clone()); if (local.y > 2.6 / g.scale.y) { hide.push(o); return; }
    if (o.geometry && o.geometry.attributes.color) { o.geometry = o.geometry.clone(); swapBlue(o.geometry); } });
  for (const o of hide) o.visible = false;
  // blimp envelope: cream and orange bands, tail fins, gondola struts
  const env = new T.SphereGeometry(4, 28, 14); const p = env.attributes.position, cols = []; const A = new T.Color(0xfff1d6), B = new T.Color(0xff8a2a), C2 = new T.Color(0x2ec4b6);
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i); const band = Math.floor((z + 4) / 1.0) % 2; const c = Math.abs(p.getY(i)) < 0.35 ? C2 : band ? B : A; cols.push(c.r, c.g, c.b); p.setXYZ(i, p.getX(i) * 0.75, p.getY(i) * 0.75, z * 1.75); }
  env.setAttribute('color', new T.Float32BufferAttribute(cols, 3)); env.computeVertexNormals(); const em = new T.Mesh(env, G.vcMat); em.position.set(0, 8.6, 0.4); em.castShadow = true; g.add(em);
  for (const [rx, rz] of [[0, 0], [Math.PI / 2, 0]]) { const fin = new T.Mesh(new T.BoxGeometry(0.15, 3.2, 1.8), G.mat(0x2ec4b6)); fin.position.set(0, 8.6, 6.9); fin.rotation.z = rx; g.add(fin); }
  for (const sx of [-1, 1]) for (const sz of [-2.6, 3.4]) { const s = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 6.2, 5), G.mat(0x3a3f4a)); s.position.set(sx * 1.25, 4.4, sz); s.rotation.z = sx * 0.12; g.add(s); }
  const fan = new T.Group(); fan.position.set(0, 8.6, 7.6); const hub = new T.Mesh(new T.CylinderGeometry(0.25, 0.25, 0.4, 8), G.mat(0x3a3f4a)); hub.rotation.x = Math.PI / 2; fan.add(hub);
  for (let i = 0; i < 3; i++) { const bl = new T.Mesh(new T.BoxGeometry(0.25, 1.6, 0.06), G.mat(0xfff1d6)); bl.position.y = 0.8; const pv = new T.Group(); pv.rotation.z = i * 2.094; pv.add(bl); fan.add(pv); } g.add(fan);
  const op = g.userData.prop; g.userData.prop = { rotation: { set z(v) { if (op) op.rotation.z = v; fan.rotation.z = v * 0.6; }, get z() { return op ? op.rotation.z : fan.rotation.z; } } };
  return g;
};
/* Supply Piñata: a paper star with fringe, hanging from a striped balloon (same userData as the old drop model) */
G.makePinata = function () {
  const g = new T.Group(), body = new T.Group(); g.add(body); const sh = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.55 : 1.25; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i) sh.lineTo(x, y); else sh.moveTo(x, y); } sh.closePath();
  const sg = new T.ExtrudeGeometry(sh, { depth: 0.7, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 1 }); sg.translate(0, 0, -0.35);
  const star = new T.Mesh(sg, G.mat(0xffc83a, { emissive: 0x6a4300, emissiveIntensity: 0.35 })); star.position.y = 1.55; star.castShadow = true; body.add(star);
  const cols = [0xff5fb0, 0x3fd0ff, 0x7dff5a, 0xffffff, 0xb45cff];
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + Math.PI / 2; const tip = new T.Mesh(new T.ConeGeometry(0.16, 0.36, 6), G.mat(cols[i])); tip.position.set(Math.cos(a) * 1.3, 1.55 + Math.sin(a) * 1.3, 0); tip.rotation.z = a - Math.PI / 2; body.add(tip);
    for (let k = 0; k < 3; k++) { const fr = new T.Mesh(new T.BoxGeometry(0.06, 0.32, 0.02), G.mat(cols[(i + k) % 5])); fr.position.set(Math.cos(a) * 1.3 + (k - 1) * 0.07, 1.55 + Math.sin(a) * 1.3 - 0.3, 0.37); body.add(fr); } }
  for (const s of [-1, 1]) { const eye = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), G.mat(0x2a1500)); eye.position.set(s * 0.22, 1.7, 0.42); body.add(eye); } const sm = new T.Mesh(new T.TorusGeometry(0.16, 0.035, 5, 10, Math.PI), G.mat(0x2a1500)); sm.rotation.z = Math.PI; sm.position.set(0, 1.45, 0.42); body.add(sm);
  const stand = new T.Mesh(new T.CylinderGeometry(0.5, 0.6, 0.25, 10), G.mat(0xff5fb0)); stand.position.y = 0.12; body.add(stand); const pole = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.5, 6), G.mat(0xffffff)); pole.position.y = 0.4; body.add(pole);
  const balloon = new T.Group(); const geo = new T.SphereGeometry(2.1, 16, 12); const p = geo.attributes.position, bc = []; const cc = [new T.Color(0xff5fb0), new T.Color(0xffe03a), new T.Color(0x3fd0ff), new T.Color(0xffffff)];
  for (let i = 0; i < p.count; i++) { const k = Math.floor((p.getY(i) + 2.1) / 0.7) % 4; bc.push(cc[k].r, cc[k].g, cc[k].b); } geo.setAttribute('color', new T.Float32BufferAttribute(bc, 3)); const bm = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true })); bm.scale.y = 1.2; bm.position.y = 8.2; balloon.add(bm);
  for (const [x, z] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) { const l = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 5.6, 3), G.mat(0xeeeeee)); l.position.set(x * 1.6, 5.4, z * 1.6); l.rotation.z = -x * 0.22; l.rotation.x = z * 0.22; balloon.add(l); }
  g.add(balloon);
  const beam = new T.Mesh(new T.CylinderGeometry(0.5, 1.0, 90, 8, 1, true), new T.MeshBasicMaterial({ color: 0xff7ad0, transparent: true, opacity: 0.22, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); beam.position.y = 45; g.add(beam);
  g.userData = { body, balloon, beam }; g.scale.setScalar(1.25); return g;
};
})();
