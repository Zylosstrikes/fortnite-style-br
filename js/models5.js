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
    const dome = new T.Mesh(new T.SphereGeometry(0.3, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M(0x5a9a4a, { flatShading: true })); dome.rotation.x = Math.PI / 2; dome.scale.set(1, 0.55, 1.15); dome.position.set(0, -0.02, 0.04); dome.castShadow = true; g.add(dome);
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
