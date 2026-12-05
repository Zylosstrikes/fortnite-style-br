'use strict';
/* HUD, minimap, big map, screens */
(function () {
const G = window.G; const $ = id => document.getElementById(id);
const UI = G.UI = { skinColor: G.SKIN_COLORS[5], pick: (function () { try { const p = localStorage.getItem('sf_pick'); if (G.PICKAXES.some(x => x.id === p)) return p; } catch (e) { } return 'pick'; })() };
let toastT = 0, sigs = {};
/* ---------- look settings (sensitivity, invert-Y, pitch limit), saved in localStorage ---------- */
const LS_DEF = G.SETTINGS_DEF = { sens: 1, adsSens: 0.7, invertY: false, pitch: 80, crouchToggle: false, botDiff: 1, haptics: true,
  quality: -1, fps: false, fov: 72, shake: 1, master: 1, music: 0.6, sfx: 1, hudScale: 1, keyHints: true, dmgNums: true, tod: 'random', colorblind: 0, subtitles: false, cues: false,
  touchSize: 1, crossColor: 'white', crossSize: 1, autoFire: false, aimToggle: false, autoSprint: false, reduceFlash: false, mono: false, bigText: false, hudContrast: false, fpsCap: 0, resScale: 1, perfStats: false, battery: false, backbling: 'auto', miniSize: 1, showCompass: true, showFeed: true };
const LS_RANGE = G.SETTINGS_RANGE = { sens: [0.25, 3], adsSens: [0.3, 1.2], pitch: [40, 89], botDiff: [0, 2], quality: [-1, 2], fov: [60, 95], shake: [0, 1], master: [0, 1], music: [0, 1], sfx: [0, 1], hudScale: [0.75, 1.3], colorblind: [0, 3], touchSize: [0.8, 1.3], crossSize: [0.6, 1.8], fpsCap: [0, 60], resScale: [0.5, 1], miniSize: [0.75, 1.35] };
G.settings = (function () { const s = Object.assign({}, LS_DEF); try { const j = JSON.parse(localStorage.getItem('sf_look') || '{}'); for (const k in LS_DEF) { if (typeof j[k] !== typeof LS_DEF[k]) continue; s[k] = j[k]; const R = LS_RANGE[k]; if (R && typeof s[k] === 'number') s[k] = Math.min(R[1], Math.max(R[0], s[k])); } } catch (e) { } return s; })();
/* haptics: short vibrations on supported phones (Android Chrome); silently ignored elsewhere or when turned off */
G.haptic = function (pattern) { try { if (G.settings.haptics && G.touchOn && navigator.vibrate) navigator.vibrate(pattern); } catch (e) { } };
UI.saveSettings = function () { try { localStorage.setItem('sf_look', JSON.stringify(G.settings)); } catch (e) { } };
const pct = v => Math.round(v * 100) + '%';
const FMT = { resScale: v => Math.round(v * 100) + '%', crossSize: v => Math.round(v * 100) + '%', sens: v => v.toFixed(2) + 'x', adsSens: v => v.toFixed(2) + 'x', pitch: v => v + '\u00b0', fov: v => v + '\u00b0', shake: pct, master: pct, music: pct, sfx: pct, hudScale: pct };
UI.refreshSettings = function () { const S = G.settings; document.querySelectorAll('.lookset').forEach(h => { h.querySelectorAll('input,select').forEach(i => { const k = i.dataset.k; if (i.type === 'checkbox') i.checked = !!S[k]; else i.value = S[k]; const v = h.querySelector('[data-v=' + k + ']'); if (v && FMT[k]) v.textContent = FMT[k](S[k]); }); }); };
/* v5: settings grouped into tabs; every row is data-driven so the lobby and pause menus share one definition */
const ROWS = [
  ['CONTROLS', [['range', 'sens', 'LOOK SENSITIVITY', 0.25, 3, 0.05], ['range', 'adsSens', 'AIM-DOWN-SIGHTS SENSITIVITY', 0.3, 1.2, 0.05], ['range', 'pitch', 'LOOK UP/DOWN LIMIT', 40, 89, 1], ['check', 'invertY', 'Invert Y (push up to look down)'], ['check', 'crouchToggle', 'Crouch is a toggle (off = hold V)'], ['check', 'aimToggle', 'Aim is a toggle (click right mouse once to aim)'], ['check', 'autoSprint', 'Auto-sprint when moving'], ['check', 'autoFire', 'Touch: auto-fire when the crosshair is on an enemy']]],
  ['GRAPHICS', [['select', 'quality', 'GRAPHICS PRESET', [[-1, 'Auto (adapts to your device)'], [0, 'Low — phones & older laptops'], [1, 'Medium'], [2, 'High']]], ['range', 'fov', 'FIELD OF VIEW', 60, 95, 1], ['range', 'shake', 'CAMERA SHAKE', 0, 1, 0.05], ['select', 'fpsCap', 'FRAME RATE LIMIT', [[0, 'Unlimited'], [60, '60 FPS'], [30, '30 FPS (saves battery)']]], ['range', 'resScale', 'RENDER RESOLUTION', 0.5, 1, 0.05], ['check', 'battery', 'Battery saver (30 FPS, lower resolution, fewer effects)'], ['check', 'fps', 'Show FPS counter'], ['check', 'perfStats', 'Show draw calls & triangles with the FPS counter']]],
  ['AUDIO', [['range', 'master', 'MASTER VOLUME', 0, 1, 0.05], ['range', 'music', 'LOBBY MUSIC', 0, 1, 0.05], ['range', 'sfx', 'SOUND EFFECTS', 0, 1, 0.05]]],
  ['HUD', [['range', 'hudScale', 'HUD SIZE', 0.75, 1.3, 0.05], ['select', 'touchSize', 'TOUCH BUTTON SIZE', [[0.85, 'Small'], [1, 'Normal'], [1.15, 'Large'], [1.3, 'Extra large']]], ['select', 'crossColor', 'CROSSHAIR COLOUR', [['white', 'White'], ['green', 'Green'], ['yellow', 'Yellow'], ['cyan', 'Cyan'], ['magenta', 'Magenta']]], ['range', 'crossSize', 'CROSSHAIR SIZE', 0.6, 1.8, 0.1], ['select', 'miniSize', 'MINIMAP SIZE', [[0.75, 'Small'], [1, 'Normal'], [1.35, 'Large']]], ['check', 'showCompass', 'Show compass'], ['check', 'showFeed', 'Show kill feed'], ['check', 'keyHints', 'Show key hints'], ['check', 'dmgNums', 'Show damage numbers'], ['check', 'haptics', 'Vibration on phones (hits, damage, building)']]],
  ['GAME', [['select', 'botDiff', 'BOT DIFFICULTY', [[0, 'Easy'], [1, 'Normal'], [2, 'Hard']]], ['select', 'tod', 'TIME OF DAY', [['random', 'Random each match'], ['midday', 'Midday'], ['morning', 'Morning'], ['golden', 'Golden Hour'], ['overcast', 'Overcast']]]]],
  ['ACCESS', [['select', 'colorblind', 'COLOR-BLIND MODE', [[0, 'Off'], [1, 'Deuteranopia (red-green)'], [2, 'Protanopia (red-green)'], [3, 'Tritanopia (blue-yellow)']]], ['check', 'subtitles', 'Sound subtitles (captions for important sounds)'], ['check', 'cues', 'Visualize nearby sounds (gunfire, footsteps, chests)'], ['check', 'reduceFlash', 'Reduce flashes & shaking (lightning, hit flashes, camera shake)'], ['check', 'mono', 'Mono audio (no left/right panning)'], ['check', 'bigText', 'Larger text for messages, captions & kill feed'], ['check', 'hudContrast', 'High-contrast HUD (darker panels behind text)']]],
];
G.SETTINGS_ROWS = ROWS;
function rowHTML(r) { const [t, k, lab] = r; if (t === 'range') return '<div class="lsrow"><label>' + lab + '</label><input type="range" aria-label="' + lab + '" data-k="' + k + '" min="' + r[3] + '" max="' + r[4] + '" step="' + r[5] + '"><b data-v="' + k + '"></b></div>';
  if (t === 'check') return '<label class="lschk"><input type="checkbox" data-k="' + k + '"> ' + lab + '</label>';
  return '<div class="lsrow"><label>' + lab + '</label><select aria-label="' + lab + '" data-k="' + k + '"' + (typeof r[3][0][0] === 'string' ? ' data-s="1"' : '') + '>' + r[3].map(o => '<option value="' + o[0] + '">' + o[1] + '</option>').join('') + '</select></div>'; }
UI.buildLookSettings = function (host) {
  if (!host) return; host.className = 'lookset';
  host.innerHTML = '<div class="lstabs" role="tablist">' + ROWS.map((g, i) => '<button role="tab" aria-selected="' + !i + '" data-g="' + i + '"' + (i ? '' : ' class="sel"') + '>' + g[0] + '</button>').join('') + '</div>' + ROWS.map((g, i) => '<div class="lsgrp' + (i ? ' hidden' : '') + '" data-g="' + i + '">' + g[1].map(rowHTML).join('') + '</div>').join('') + '<button class="lsreset smallbtn">RESET TO DEFAULTS</button>';
  host.querySelectorAll('.lstabs button').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); host.querySelectorAll('.lstabs button').forEach(x => { x.classList.toggle('sel', x === b); x.setAttribute('aria-selected', x === b); }); host.querySelectorAll('.lsgrp').forEach(gp => gp.classList.toggle('hidden', gp.dataset.g !== b.dataset.g)); try { G.Audio.play('click', 0.5); } catch (_) { } }));
  // arrow keys move between settings tabs
  host.querySelector('.lstabs').addEventListener('keydown', e => { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; e.preventDefault(); e.stopPropagation(); const bs = [...host.querySelectorAll('.lstabs button')]; const i = bs.indexOf(document.activeElement); const n = bs[(Math.max(0, i) + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; n.focus(); n.click(); });
  host.querySelector('.lsreset').addEventListener('click', e => { e.stopPropagation(); Object.assign(G.settings, LS_DEF); UI.saveSettings(); UI.refreshSettings(); UI.applySettings(); UI.toast('Settings reset to defaults', 1200); });
  host.querySelectorAll('input,select').forEach(i => { const on = () => { const k = i.dataset.k; G.settings[k] = i.type === 'checkbox' ? i.checked : i.dataset.s ? i.value : parseFloat(i.value); UI.saveSettings(); UI.refreshSettings(); UI.applySettings(k); if (G.onSettings) G.onSettings(); }; i.addEventListener('input', on); i.addEventListener('change', on); i.addEventListener('keydown', e => e.stopPropagation()); });
  UI.refreshSettings();
};
/* apply settings that change the running game (graphics, audio, HUD) */
UI.applySettings = function (k) { const S = G.settings;
  if ((!k || k === 'quality') && !/[?&]q=/.test(location.search)) { if (G.Q && G.renderer) { if (S.quality < 0) { G.Q.auto = true; } else { G.Q.auto = false; G.Q.apply(S.quality); } } }
  if (!k || k === 'master' || k === 'music' || k === 'sfx') { G.Audio.setVolumes(S.master, S.music, S.sfx); if (k === 'music' && G.debug && G.debug.state.phase === 'lobby') { if (S.music > 0) G.Audio.musicStart(); else G.Audio.musicStop(); } }
  if (!k || k === 'hudScale') document.documentElement.style.setProperty('--hudS', S.hudScale);
  if (!k || k === 'keyHints') document.body.classList.toggle('nohints', !S.keyHints);
  if (!k || k === 'resScale' || k === 'battery') { if (G.Q && G.renderer) { G.Q.applied = -1; G.Q.apply(G.Q.level); } }
  if (!k || k === 'fps') { const f = $('fpsBox'); if (f) f.style.display = S.fps ? 'block' : 'none'; }
  if (!k || k === 'touchSize') { if (G.layoutTouch) G.layoutTouch(); }
  if (!k || k === 'crossColor' || k === 'crossSize') { const cc = { white: '#ffffff', green: '#5dff6a', yellow: '#ffe14a', cyan: '#4df2ff', magenta: '#ff5af0' }; document.documentElement.style.setProperty('--xc', cc[S.crossColor] || '#fff'); document.documentElement.style.setProperty('--xs', S.crossSize); }
  if (!k || k === 'reduceFlash') document.body.classList.toggle('calm', !!S.reduceFlash);
  if (!k || k === 'mono') G.Audio.mono = !!S.mono;
  if (!k || k === 'miniSize') document.documentElement.style.setProperty('--miniK', S.miniSize || 1);
  if (!k || k === 'showCompass') document.body.classList.toggle('nocompass', !S.showCompass);
  if (!k || k === 'showFeed') document.body.classList.toggle('nofeed', !S.showFeed);
  if (!k || k === 'bigText') document.body.classList.toggle('bigtext', !!S.bigText);
  if (!k || k === 'hudContrast') document.body.classList.toggle('hicon', !!S.hudContrast);
  if (!k || k === 'colorblind') { G.cbGen = (G.cbGen || 0) + 1; document.body.dataset.cb = S.colorblind; if (G.applyColorblind) G.applyColorblind(S.colorblind); }
};
UI.init = function () {
  UI.buildLookSettings($('lookSetLobby')); UI.buildLookSettings($('lookSetPause')); UI.applySettings();
  const lsg = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }, lss = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  UI.outfit = Math.min(G.OUTFITS.length - 1, parseInt(lsg('sf_outfit', '0'), 10) || 0); UI.tone = G.SKIN_TONES[Math.min(G.SKIN_TONES.length - 1, parseInt(lsg('sf_tone', '1'), 10) || 0)]; UI.skinColor = null;
  const pvr = () => { if (G.pvRefresh) G.pvRefresh(); };
  const orow = $('outfitRow'); G.OUTFITS.forEach((o, i) => { const d = document.createElement('div'); d.className = 'of' + (i === UI.outfit ? ' sel' : ''); d.title = o.name; d.innerHTML = '<i style="background:linear-gradient(135deg,#' + o.top.toString(16).padStart(6, '0') + ' 50%,#' + o.top2.toString(16).padStart(6, '0') + ' 50%)"></i><span>' + o.name + '</span>'; d.onclick = () => { UI.outfit = i; lss('sf_outfit', i); [...orow.children].forEach(x => x.classList.remove('sel')); d.classList.add('sel'); G.Audio.init(); G.Audio.play('click'); pvr(); }; orow.appendChild(d); });
  const trow = $('toneRow'); G.SKIN_TONES.forEach((c, i) => { const d = document.createElement('div'); d.className = 'tn' + (c === UI.tone ? ' sel' : ''); d.style.background = '#' + c.toString(16).padStart(6, '0'); d.onclick = () => { UI.tone = c; lss('sf_tone', i); [...trow.children].forEach(x => x.classList.remove('sel')); d.classList.add('sel'); G.Audio.init(); G.Audio.play('click'); pvr(); }; trow.appendChild(d); });
  const sw = $('swatches'); const d0 = document.createElement('div'); d0.className = 'sw sel def'; d0.title = 'Outfit colours'; d0.textContent = 'AUTO'; d0.onclick = () => { UI.skinColor = null; [...sw.children].forEach(x => x.classList.remove('sel')); d0.classList.add('sel'); G.Audio.init(); G.Audio.play('click'); pvr(); }; sw.appendChild(d0);
  G.SKIN_COLORS.forEach((c, i) => { const d = document.createElement('div'); d.className = 'sw'; d.style.background = '#' + c.toString(16).padStart(6, '0'); d.onclick = () => { UI.skinColor = c; [...sw.children].forEach(x => x.classList.remove('sel')); d.classList.add('sel'); G.Audio.init(); G.Audio.play('click'); pvr(); }; sw.appendChild(d); });
  const pr = $('pickRow'); G.PICKAXES.forEach(px => { const d = document.createElement('div'); d.className = 'pk' + (px.id === UI.pick ? ' sel' : ''); d.dataset.id = px.id; const url = G.itemIconURL({ type: 'pickaxe', pick: px.id }); d.innerHTML = (url ? '<img src="' + url + '">' : '') + '<span>' + px.name + '</span>'; d.onclick = () => { UI.pick = px.id; if (G.pvRefresh) G.pvRefresh(); try { localStorage.setItem('sf_pick', px.id); } catch (e) { } [...pr.children].forEach(x => x.classList.toggle('sel', x === d)); G.Audio.init(); G.Audio.play('click'); }; pr.appendChild(d); });
  UI.back = lsg('sf_back', 'auto'); if (!G.BACKS || !G.BACKS.some(b => b.id === UI.back)) UI.back = 'auto';
  const br = $('backRow'); if (br && G.BACKS) G.BACKS.forEach(b => { const d = document.createElement('div'); d.className = 'pk bk' + (b.id === UI.back ? ' sel' : ''); d.innerHTML = '<span>' + b.name + '</span>'; d.onclick = () => { UI.back = b.id; lss('sf_back', b.id); [...br.children].forEach(x => x.classList.toggle('sel', x === d)); G.Audio.init(); G.Audio.play('click'); pvr(); if (G.pvSetYaw) G.pvSetYaw(Math.PI); }; br.appendChild(d); });
  UI.refreshLevel();
  const hb = $('hotbar'); for (let i = 0; i < 6; i++) { const d = document.createElement('div'); d.className = 'slot empty'; d.setAttribute('role', 'button'); d.setAttribute('aria-label', 'Hotbar slot ' + (i + 1)); d.innerHTML = '<span class="k">' + (i + 1) + '</span>'; d.onclick = () => { if (d._lp) { d._lp = false; return; } if (G.player) G.selectSlot(G.player, i); };
    // long-press a slot (touch or mouse) to drop that item
    let lpT = 0; d.addEventListener('pointerdown', () => { UI._dragFrom = i; clearTimeout(lpT); lpT = setTimeout(() => { const p = G.player; if (!p || i < 1 || !p.inv[i]) return; d._lp = true; G.selectSlot(p, i); if (G.dropSelected(p) && navigator.vibrate && G.settings.haptics) navigator.vibrate(30); }, 600); });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) d.addEventListener(ev, () => clearTimeout(lpT)); hb.appendChild(d); }
  // drag one hotbar slot onto another to swap them
  document.addEventListener('pointerup', e => { const from = UI._dragFrom; UI._dragFrom = undefined; if (from === undefined || !G.player) return; const el = document.elementFromPoint(e.clientX, e.clientY); const slot = el && el.closest && el.closest('#hotbar .slot'); if (!slot) return; const to = [...hb.children].indexOf(slot);
    if (to >= 0 && to !== from && G.swapSlots(G.player, from, to)) { G.Audio.play('click', 0.6); UI.toast('Swapped slots ' + (from + 1) + ' and ' + (to + 1), 900, true); } });
  const bb = $('buildbar'); bb.innerHTML = ['wall|Q', 'floor|F', 'ramp|Z', 'roof|C'].map(s => { const [n, k] = s.split('|'); return '<div class="bslot" data-t="' + n + '"><b>' + k + '</b><span>' + n.toUpperCase() + '</span></div>'; }).join('') + ['wood', 'stone', 'metal'].map(m => '<div class="bmat" data-m="' + m + '"><b>0</b><span>' + m.toUpperCase() + ' (G)</span></div>').join('');
  const mb = $('matsBox'); mb.innerHTML = ['wood', 'stone', 'metal'].map(m => '<div class="mat" data-m="' + m + '" style="border-color:' + G.MATS[m].css + '">' + G.MATS[m].name + ' <b>0</b></div>').join('');
  // hooks
  const H = G.hooks;
  H.msg = t => UI.toast(t, 1600, true);
  H.poiEnter = p => { const b = $('poiBanner'); b.innerHTML = '<small>ENTERING</small>' + p.name.toUpperCase(); b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); G.Audio.play('poi', 0.8); };
  H.buff = (a, name, dur) => { if (a.isPlayer) UI.toast(name.toUpperCase() + ' for ' + dur + 's', 1600, true); };
  H.pickup = it => UI.toast('Picked up ' + G.itemName(it), 1400, true);
  H.harvest = (m, n, crit) => { if (n > 0) { const f = document.createElement('div'); f.className = 'hvf' + (crit ? ' crit' : ''); f.textContent = '+' + n + ' ' + m.toUpperCase() + (crit ? ' WEAK POINT!' : ''); f.style.left = (52 + Math.random() * 4) + '%'; $('hud').appendChild(f); setTimeout(() => f.remove(), 900); }
    const el = $('matsBox').querySelector('[data-m=' + m + ']'); if (el) { el.style.transform = 'skew(-8deg) scale(1.15)'; setTimeout(() => el.style.transform = 'skew(-8deg)', 120); } };
  H.hitmarker = (head, kill, dmg, broke) => { const h = $('hitmark'); h.className = ''; void h.offsetWidth; h.className = 'on' + (kill ? ' kill' : head ? ' head' : '') + (broke ? ' shield' : ''); clearTimeout(UI._hmT); UI._hmT = setTimeout(() => h.className = '', kill ? 260 : 120); };
  /* damage numbers: white = health, blue = shield, yellow = headshot; numbers that land within a moment on the same target stack */
  H.dmgnum = (t, dmg, head, shield) => { if (!G.cam || !G.settings.dmgNums) return; const v = new THREE.Vector3(t.x, t.y + 2.0, t.z).project(G.cam); if (v.z > 1) return;
    const now = performance.now(), st = t._dn; let d;
    if (st && now - st.t < 450 && st.el.isConnected) { st.v += dmg; st.t = now; d = st.el; d.textContent = st.v; d.style.animation = 'none'; void d.offsetWidth; d.style.animation = ''; }
    else { d = document.createElement('div'); t._dn = { el: d, v: dmg, t: now }; d.textContent = dmg; $('dmgnums').appendChild(d); setTimeout(() => d.remove(), 1000); }
    d.className = 'dn' + (head ? ' head' : shield ? ' sh' : '') + (dmg >= 100 ? ' big' : ''); d.style.left = ((v.x + 1) / 2 * innerWidth + (Math.random() - 0.5) * 20) + 'px'; d.style.top = ((1 - v.y) / 2 * innerHeight) + 'px'; };
  H.damaged = (att, dmg) => { const e = $('hurtFx'); e.style.transition = 'none'; e.style.opacity = Math.min(1, 0.45 + dmg / 60); requestAnimationFrame(() => { e.style.transition = 'opacity .5s'; e.style.opacity = 0; });
    // directional damage indicator: a red arc around the crosshair pointing at the attacker
    if (att && att !== G.player && G.player) { const p = G.player, yawTo = Math.atan2(-(att.x - p.x), -(att.z - p.z)); const rel = G.angDiff(p.yaw, yawTo); const el = document.createElement('div'); el.className = 'ddir'; el.style.transform = 'rotate(' + (-rel * 180 / Math.PI) + 'deg)'; $('dmgDir').appendChild(el); setTimeout(() => el.remove(), 1100); while ($('dmgDir').children.length > 5) $('dmgDir').firstChild.remove(); }
    if (G.haptic) G.haptic(Math.min(60, 12 + dmg)); };
  H.shieldbreak = (t, att) => { if (t.isPlayer) UI.toast('SHIELD BROKEN', 900, true); };
  H.assist = v => UI.toast('ASSIST — ' + v.name, 1200, true);
  let streakN = 0, streakT = -99;
  H.killfeed = e => {
    const d = document.createElement('div'); d.className = 'kf' + (e.you ? ' you' : '') + (e.died ? ' died' : '');
    const wl = esc(e.weapon) + (e.head ? ' · HEADSHOT' : '') + (e.dist > 4 && e.killer ? ' · ' + e.dist + 'm' : '');
    d.innerHTML = e.killer ? '<b>' + esc(e.killer) + '</b><em>[' + wl + ']</em>' + esc(e.victim) : esc(e.victim) + '<em>[' + esc(e.weapon) + ']</em>eliminated'; const f = $('killfeed'); f.appendChild(d); while (f.children.length > 6) f.firstChild.remove(); setTimeout(() => d.remove(), 7000);
    if (e.you) { // centre elimination banner + streak callouts
      const now = G.time; streakN = now - streakT < 10 ? streakN + 1 : 1; streakT = now; const names = ['', '', 'DOUBLE ELIM', 'TRIPLE ELIM', 'QUAD ELIM', 'RAMPAGE'];
      const bn = $('elimBanner'); bn.innerHTML = '<small>' + (streakN > 1 ? names[Math.min(5, streakN)] : 'ELIMINATED') + '</small><b>' + esc(e.victim) + '</b><span>' + wl + '</span>'; bn.className = ''; void bn.offsetWidth; bn.className = 'on' + (streakN > 1 ? ' streak' : '');
      clearTimeout(UI._ebT); UI._ebT = setTimeout(() => bn.className = '', 2200); G.Audio.play('elimconfirm', 0.9); if (G.haptic) G.haptic([30, 40, 60]); }
  };
  $('hitmark').className = '';
};
UI.refreshLevel = function () { const l = G.levelFromXp(G.loadXp()); $('lvlNum').textContent = l.level; $('lvlTxt').textContent = l.into + ' / ' + l.need + ' XP'; $('lvlFill').style.width = (l.into / l.need * 100) + '%'; };
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
function pop(id) { const e = $(id); if (!e) return; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }
UI.toast = function (t, ms, small) { if (small) { const st = $('toastStack'); if (st) { for (const c of st.children) if (c.textContent === t) { c.remove(); } const d = document.createElement('div'); d.textContent = t; st.appendChild(d); while (st.children.length > 3) st.firstChild.remove(); setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 300); }, ms || 1600); return; } } if (!small && G.caption && t) G.caption(String(t).replace(/<[^>]+>/g, '')); const e = $('toast'); e.textContent = t; e.style.fontSize = small ? '20px' : '30px'; e.style.top = small ? '20%' : '16%'; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms || 2200); };
function setHTML(el, key, html) { if (sigs[key] !== html) { sigs[key] = html; el.innerHTML = html; } }
const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

UI.update = function (dt) {
  const p = G.view || G.player; if (!p) return;
  { const al = G.aliveCount(), kn = G.player.kills; if (UI._al !== al) { if (UI._al !== undefined) { pop('aliveP'); if (al < UI._al && G.player.alive && [25, 10, 5, 3, 2].includes(al)) { UI.toast(al === 2 ? 'FINAL TWO!' : al + ' PLAYERS LEFT', 1800); G.Audio.play('beep', 0.7); } } UI._al = al; $('aliveN').textContent = al; } if (UI._kn !== kn) { if (UI._kn !== undefined && kn > UI._kn) pop('killP'); UI._kn = kn; $('killN').textContent = kn; } }
  { const tr = UI._trail || (UI._trail = { hp: 100, sh: 0 }); for (const [k, v, id] of [['hp', Math.max(0, p.hp), 'hpGhost'], ['sh', p.shield, 'shGhost']]) { if (v >= tr[k]) tr[k] = v; else tr[k] = Math.max(v, tr[k] - dt * (G.time - (p.lastHitT || 0) > 0.6 ? 60 : 0)); const g = $(id); if (g) g.style.width = Math.min(100, tr[k]) + '%'; }
    const healing = p.action && p.action.type === 'heal'; $('bars').classList.toggle('healing', !!healing || !!p.camp); }
  { const S2 = G.storm; const urgent = S2 && S2.stage !== 'done' && (S2.stage === 'shrink' || S2.left <= 10); $('stormBox').classList.toggle('urgent', !!urgent); }
  { const sb = $('specBanner'), v = G.view; const on = v && v !== G.player && !G.player.alive && v.alive; const txt = on ? 'SPECTATING <b>' + v.name.replace(/[<>&]/g, '') + '</b> · ' + v.kills + ' elims · ' + (G.touchOn ? 'tap' : 'click') + ' for next' : ''; setHTML(sb, 'spec', txt); sb.style.display = on ? 'block' : 'none'; }
  { const ab = $('altBox'); let txt = ''; if (p === G.player && p.alive && (p.state === 'freefall' || p.state === 'glide')) { const gy = G.World.heightAt(p.x, p.z); txt = Math.max(0, Math.round(p.y - Math.max(gy, G.WATER_Y))) + 'm' + (p.state === 'freefall' ? ' · ' + Math.round(-p.vy * 3.6) + ' km/h' : ''); }
    else if (p === G.player && p.vehicle && p.alive) txt = Math.round(Math.abs(p.vehicle.speed || 0) * 3.6) + ' km/h';
    else if (p === G.player && p.state === 'bus' && G.bus && G.bus.active) txt = 'BUS LEAVES THE ISLAND IN ' + Math.max(0, Math.ceil(G.bus.dur - G.bus.t)) + 's'; setHTML(ab, 'alt', txt); }
  $('hpBar').style.width = Math.max(0, p.hp) + '%'; $('shBar').style.width = p.shield + '%'; $('hpTxt').textContent = Math.ceil(p.hp); $('shTxt').textContent = Math.ceil(p.shield);
  // hotbar
  const slots = $('hotbar').children;
  for (let i = 0; i < 6; i++) {
    const s = p.inv[i], el = slots[i]; let sig = (G.cbGen || 0) + '|' + i + '|' + (p.sel === i && !p.buildMode ? 1 : 0) + '|' + (s ? (s.type + (s.w || s.id || '') + (s.rarity === undefined ? '' : s.rarity) + (s.mag === undefined ? '' : s.mag) + (s.n || '')) : '-');
    if (sigs['s' + i] === sig) continue; sigs['s' + i] = sig; el.className = 'slot' + (s ? '' : ' empty') + (p.sel === i && !p.buildMode ? ' sel' : '');
    let inner = '<span class="k">' + (i + 1) + '</span>';
    if (s) { let col = '#fff', nm = '', c = '';
      if (s.type === 'pickaxe') { nm = G.PICKAXES.find(x => x.id === (p.skin && p.skin.pick)) ? G.PICKAXES.find(x => x.id === p.skin.pick).name.split(' ')[1] || 'Pickaxe' : 'Pickaxe'; col = '#ff9a3a'; } else if (s.type === 'weapon') { nm = G.WEAPONS[s.w].short; col = G.RARITY[s.rarity].color; c = s.mag; } else if (s.type === 'gadget') { nm = G.GADGETS[s.id].short; col = G.GADGETS[s.id].color; c = s.n; } else { nm = G.HEALS[s.id].name.replace(' Potion', '').replace('Small Shield', 'Mini Shield'); col = G.HEALS[s.id].color; c = s.n; }
      const url = G.itemIconURL(s.type === 'pickaxe' ? { type: 'pickaxe', pick: p.skin && p.skin.pick } : s);
      el.style.borderColor = col; inner += (url ? '<span class="ic img" style="background-image:url(' + url + ');color:' + col + '"></span>' : '<span class="ic" style="background:' + col + ';color:' + col + '"></span>') + '<span class="n">' + nm + '</span><span class="c">' + c + '</span>'; } else el.style.borderColor = '';
    el.innerHTML = inner;
  }
  // build bar / mats
  const bb = $('buildbar'), hbx = $('hotbar'); const bm = !!p.buildMode; bb.classList.toggle('hidden', !bm || !!G.touchOn); hbx.classList.toggle('hidden', bm && !G.touchOn);
  $('cross').classList.toggle('build', bm);
  if (bm) { for (const el of bb.querySelectorAll('.bslot')) el.classList.toggle('sel', el.dataset.t === (p.buildType === 'floor' || p.buildType === 'roof' || p.buildType === 'ramp' || p.buildType === 'wall' ? p.buildType : 'wall')); for (const el of bb.querySelectorAll('.bmat')) { const m = el.dataset.m; el.classList.toggle('sel', p.buildMat === m); el.firstChild.textContent = p.mats[m]; el.style.borderColor = p.buildMat === m ? '' : ''; } }
  for (const el of $('matsBox').children) { const m = el.dataset.m, nv = p.mats[m], ov = +el.dataset.last; if (!isNaN(ov) && nv > ov) { el.classList.remove('gain'); void el.offsetWidth; el.classList.add('gain'); } el.dataset.last = nv; el.lastElementChild.textContent = nv; el.classList.toggle('sel', bm && p.buildMat === m); }
  // ammo
  const it = p.inv[p.sel]; let main = '', res = '';
  if (!p.buildMode && it && it.type === 'weapon') { const W = G.WEAPONS[it.w]; main = it.mag + ' <small>/ ' + p.ammo[W.ammo] + '</small>'; res = G.RARITY[it.rarity].name + ' ' + W.name + (p.reloading > 0 ? ' — RELOADING' : ''); $('ammoRes').style.color = G.RARITY[it.rarity].color; }
  else if (it && it.type === 'heal' && !p.buildMode) { main = it.n; res = G.HEALS[it.id].name; $('ammoRes').style.color = G.HEALS[it.id].color; }
  else if (it && it.type === 'gadget' && !p.buildMode) { main = it.n; res = G.GADGETS[it.id].name + (it.id === 'tnt' ? ' — LMB to throw' : ' — LMB to place'); $('ammoRes').style.color = G.GADGETS[it.id].color; } else { $('ammoRes').style.color = '#fff'; res = p.buildMode ? 'Building — ' + p.buildType.toUpperCase() + ' (' + G.MATS[p.buildMat].name + ')' : ''; }
  { const am = $('ammoMain'), wpn = !p.buildMode && it && it.type === 'weapon'; const Wm = wpn && G.WEAPONS[it.w]; am.classList.toggle('low', !!wpn && it.mag > 0 && it.mag <= Math.ceil(Wm.mag * 0.25)); am.classList.toggle('empty', !!wpn && it.mag <= 0 && p.reloading <= 0); if (wpn && it.mag <= 0 && p.ammo[Wm.ammo] <= 0) res = 'OUT OF AMMO — find ' + G.AMMO[Wm.ammo].name; }
  $('hpTxt').classList.toggle('crit', p.hp > 0 && p.hp <= 25);
  { const key = p.sel + '|' + (it ? (it.w || it.id || it.type) + (it.rarity || 0) : '-'); if (p === G.player && UI._swapK !== key && !p.buildMode) { const first = UI._swapK === undefined; UI._swapK = key; const sn = $('swapName'); if (!first && it && it.type !== 'pickaxe') { sn.textContent = it.type === 'weapon' ? G.RARITY[it.rarity].name + ' ' + G.WEAPONS[it.w].name : it.type === 'heal' ? G.HEALS[it.id].name : G.GADGETS[it.id].name; sn.style.color = it.type === 'weapon' ? G.RARITY[it.rarity].color : '#fff'; sn.classList.add('on'); clearTimeout(UI._swapT); UI._swapT = setTimeout(() => sn.classList.remove('on'), 900); } } }
  setHTML($('ammoMain'), 'am', main); setHTML($('ammoRes'), 'ar', res);
  setHTML($('ammoAll'), 'aa', Object.keys(G.AMMO).map(t => '<span style="color:' + G.AMMO[t].color + '">' + G.AMMO[t].name.replace(' Bullets', '') + ' ' + p.ammo[t] + '</span>').join('<br>'));
  // action progress
  const pw = $('progressWrap');
  if (p.action) { pw.style.display = 'block'; $('progressLabel').textContent = G.HEALS[p.action.id].name; $('progress').firstChild.style.width = (p.action.t / p.action.dur * 100) + '%'; }
  else if (p.reloading > 0) { pw.style.display = 'block'; $('progressLabel').textContent = 'Reloading'; $('progress').firstChild.style.width = (1 - p.reloading / p.reloadDur) * 100 + '%'; } else pw.style.display = 'none';
  // storm
  const S = G.storm; if (S) {
    $('stormText').textContent = S.stage === 'wait' ? (S.phase === 0 ? 'Storm forming — closes in' : 'Storm shrinks in') : S.stage === 'shrink' ? 'Storm is closing' : 'Final storm'; $('stormTime').textContent = S.stage === 'done' ? '--' : mmss(S.left);
    const inStorm = Math.hypot(p.x - S.cx, p.z - S.cz) > S.r; $('stormFx').classList.toggle('on', inStorm && p.alive);
    { const dz = S.stage === 'done' ? 0 : Math.hypot(p.x - S.nx, p.z - S.nz) - S.nr; setHTML($('zoneDist'), 'zd', dz > 0 && p.alive && p.state !== 'bus' ? 'SAFE ZONE ' + Math.round(dz) + 'm' : ''); } // v5 distance to the next safe zone
  }
  // crosshair: shape per item + bloom that shows the real current spread
  { const cr = $('cross'), W_ = it && it.type === 'weapon' ? G.WEAPONS[it.w] : null; const shape = p.buildMode ? 'build' : !W_ ? 'dot' : it.w === 'shotgun' ? 'sg' : '';
    let gap = 6; if (W_ && G.cam) { const mv = Math.min(1, (p.speedNow || 0) / 7), sp = W_.spread * (1 + p.bloom * 1.2) * (1 + mv * 0.9) * (p.input.ads ? 0.55 : 1) * (p.slide ? 1.35 : p.crouch ? 0.75 : 1) * (p.onGround === false ? 1.5 : 1); gap = G.clamp(sp * (innerHeight / 2) / Math.tan(G.cam.fov * Math.PI / 360), 3, 70); }
    const key = shape + '|' + Math.round(gap); if (sigs.cr !== key) { sigs.cr = key; cr.className = shape; cr.style.setProperty('--g', gap.toFixed(0) + 'px'); } }
  // low ammo + reload / no-ammo hint under the crosshair
  { const W_ = it && it.type === 'weapon' && !p.buildMode ? G.WEAPONS[it.w] : null, low = W_ && it.mag <= Math.max(1, Math.floor(W_.mag * 0.25)); $('ammoMain').classList.toggle('low', !!low);
    const hint = !W_ || p !== G.player || p.reloading > 0 ? '' : it.mag === 0 && p.ammo[W_.ammo] > 0 ? (G.touchOn ? 'RELOAD' : 'RELOAD  [R]') : it.mag === 0 ? 'NO AMMO' : ''; setHTML($('reloadHint'), 'rh', hint); }
  // low health: pulsing red vignette + heartbeat
  { const bf = $('buffs'), lg = p.lowGravT > G.time ? Math.ceil(p.lowGravT - G.time) : 0; const txt = lg ? 'LOW GRAVITY ' + lg + 's' : ''; if (bf.textContent !== txt) { bf.textContent = txt; bf.style.display = txt ? 'block' : 'none'; } }
  { const low = p === G.player && p.alive && p.hp < 30 && p.state === 'ground'; $('lowHp').classList.toggle('on', low); if (low) { UI._hb = (UI._hb || 0) - dt; if (UI._hb <= 0) { UI._hb = 0.55 + p.hp / 40; G.Audio.play('heartbeat', 0.8); } } }
  { const rr = $('reloadRing'); const on = p === G.player && p.reloading > 0 && p.reloadDur; rr.style.display = on ? 'block' : 'none'; if (on) rr.style.setProperty('--p', ((1 - p.reloading / p.reloadDur) * 100).toFixed(0)); }
  $('scope').classList.toggle('on', !!G.scoped); $('hideTag').style.display = p.hidden ? 'block' : 'none'; $('campTag').style.display = p.camp ? 'block' : 'none';
  $('cross').style.display = G.scoped || (G.view && G.view !== G.player) || p.state === 'bus' ? 'none' : 'block';
};

/* ---------- minimap ---------- */
/* v5 compass strip: heading ticks + markers for pings, your map marker and the safe zone */
UI.drawCompass = function () {
  const cv = $('compass'); if (!cv) return; const p = G.view || G.player; const show = p && p.alive && G.debug.state.phase === 'playing' && p.state !== 'bus'; cv.style.display = show ? 'block' : 'none'; if (!show) return;
  const hd = ((-(p.yaw || 0) * 180 / Math.PI) % 360 + 360) % 360; { const sg = Math.round(hd * 4) + '|' + (G.W5 ? G.W5.pings.length : 0) + '|' + (G.waypoint ? 1 : 0); UI._cf = (UI._cf || 0) + 1; if (sg === UI._csig && UI._cf % 10) return; UI._csig = sg; } // v5 perf: redraw the compass only when you turn
  const c = cv.getContext('2d'), Wd = cv.width, Hd = cv.height; c.clearRect(0, 0, Wd, Hd); const ppd = Wd / 180;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, Wd, Hd); c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let d = Math.floor((hd - 90) / 15) * 15; d <= hd + 90; d += 15) { const x = Wd / 2 + (d - hd) * ppd, dd = ((d % 360) + 360) % 360; const lab = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' }[dd];
    if (lab) { c.fillStyle = lab === 'N' ? '#ffd23a' : '#fff'; c.font = 'bold ' + (lab.length === 1 ? 14 : 11) + 'px system-ui'; c.fillText(lab, x, Hd / 2); } else { c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(x - 0.5, Hd - 8, 1, 6); c.font = '9px system-ui'; c.fillText(dd, x, 7); } }
  const mark = (x, z, col) => { let b = Math.atan2(x - p.x, -(z - p.z)) * 180 / Math.PI; let df = ((b - hd + 540) % 360) - 180; df = G.clamp(df, -88, 88); const sx = Wd / 2 + df * ppd; c.fillStyle = col; c.beginPath(); c.moveTo(sx, Hd - 1); c.lineTo(sx - 5, Hd - 9); c.lineTo(sx + 5, Hd - 9); c.fill(); };
  if (G.W5) for (const pg of G.W5.pings) mark(pg.x, pg.z, '#4dffd2'); if (G.waypoint) mark(G.waypoint.x, G.waypoint.z, '#4de3ff');
  const St = G.storm; if (St && St.stage !== 'done' && Math.hypot(p.x - St.nx, p.z - St.nz) > St.nr) mark(St.nx, St.nz, '#ffffff');
  c.fillStyle = '#fff'; c.fillRect(Wd / 2 - 1, 0, 2, 5);
};
UI.drawMini = function () {
  const p = G.view || G.player; if (!p) return; const cv = $('mini'), c = cv.getContext('2d'), S = cv.width; const src = G.World.mapCanvas; if (!src) return;
  const want = (p.state === 'bus' || p.state === 'freefall' || p.state === 'glide') ? 720 : p.vehicle ? 540 : 360; UI._span = UI._span ? UI._span + (want - UI._span) * 0.08 : want; // zoom out while in the air or driving
  const span = Math.round(UI._span), k = S / span; c.save(); c.clearRect(0, 0, S, S); c.fillStyle = '#1b6a9a'; c.fillRect(0, 0, S, S);
  const sc = 512 / G.MAPSZ; const sx = (p.x + G.HALF) * sc - span * sc / 2, sz = (p.z + G.HALF) * sc - span * sc / 2; c.imageSmoothingEnabled = true;
  c.drawImage(src, sx, sz, span * sc, span * sc, 0, 0, S, S);
  const wx = x => (x - p.x) * k + S / 2, wz = z => (z - p.z) * k + S / 2;
  const St = G.storm; if (St) {
    c.save(); c.beginPath(); c.rect(0, 0, S, S); c.arc(wx(St.cx), wz(St.cz), St.r * k, 0, 6.2832, true); c.fillStyle = 'rgba(150,50,255,.5)'; c.fill('evenodd'); c.restore();
    c.strokeStyle = '#e9d0ff'; c.lineWidth = 2; c.beginPath(); c.arc(wx(St.cx), wz(St.cz), St.r * k, 0, 6.2832); c.stroke();
    if (St.stage !== 'done') { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(wx(St.nx), wz(St.nz), St.nr * k, 0, 6.2832); c.stroke(); }
  }
  const B = G.bus; if (B && B.active) { c.strokeStyle = 'rgba(255,230,80,.8)'; c.setLineDash([6, 6]); c.lineWidth = 2; c.beginPath(); c.moveTo(wx(B.sx), wz(B.sz)); c.lineTo(wx(B.ex), wz(B.ez)); c.stroke(); c.setLineDash([]); c.fillStyle = '#ffd83a'; c.beginPath(); c.arc(wx(B.x), wz(B.z), 6, 0, 6.3); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 1; c.stroke(); }
  for (const ch of G.chests) { if (ch.opened || ch.kind === 'ammobox') continue; const dx = ch.x - p.x, dz = ch.z - p.z; const big = ch.kind === 'llama' || ch.kind === 'truck'; if (Math.abs(dx) < span / 2 - 4 && Math.abs(dz) < span / 2 - 4 && (big || dx * dx + dz * dz < 140 * 140)) { if (ch.kind === 'llama') { c.fillStyle = '#ff5fb0'; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(wx(ch.x), wz(ch.z), 6, 0, 6.3); c.fill(); c.stroke(); } else if (ch.kind === 'truck') { c.fillStyle = '#c08aff'; c.fillRect(wx(ch.x) - 4, wz(ch.z) - 4, 8, 8); } else { c.fillStyle = ch.style === 'metal' ? '#4de3ff' : '#ffd23a'; c.fillRect(wx(ch.x) - 2, wz(ch.z) - 2, 4, 4); } } }
  if (G.Extras) { for (const q of G.Extras.camps) { const dx = q.x - p.x, dz = q.z - p.z; if (Math.abs(dx) < span / 2 - 4 && Math.abs(dz) < span / 2 - 4) { c.fillStyle = '#ff8a2a'; c.beginPath(); c.arc(wx(q.x), wz(q.z), 3, 0, 6.3); c.fill(); } } for (const q of G.Extras.rifts) { const dx = q.x - p.x, dz = q.z - p.z; if (Math.abs(dx) < span / 2 - 5 && Math.abs(dz) < span / 2 - 5) { c.fillStyle = '#b8a8ff'; c.beginPath(); c.moveTo(wx(q.x), wz(q.z) - 5); c.lineTo(wx(q.x) + 4, wz(q.z)); c.lineTo(wx(q.x), wz(q.z) + 5); c.lineTo(wx(q.x) - 4, wz(q.z)); c.fill(); } } }
  if (G.W5) for (const pg of G.W5.pings) { let x = G.clamp(wx(pg.x), 7, S - 7), z = G.clamp(wz(pg.z), 7, S - 7); c.fillStyle = '#4dffd2'; c.strokeStyle = '#003'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, z - 6); c.lineTo(x + 5, z); c.lineTo(x, z + 6); c.lineTo(x - 5, z); c.closePath(); c.fill(); c.stroke(); }
  { c.save(); c.translate(S / 2, S / 2); c.rotate(-(p.yaw || 0)); c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 46, -Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55); c.closePath(); c.fill(); c.restore(); } // v5 view cone
  if (G.waypoint) { let x = wx(G.waypoint.x), z = wz(G.waypoint.z); x = G.clamp(x, 8, S - 8); z = G.clamp(z, 8, S - 8); c.fillStyle = '#4de3ff'; c.beginPath(); c.moveTo(x, z + 8); c.lineTo(x - 6, z - 6); c.lineTo(x + 6, z - 6); c.fill(); }
  // player
  if (p.state !== 'bus') { c.save(); c.translate(S / 2, S / 2); c.rotate(Math.atan2(-Math.cos(p.yaw), -Math.sin(p.yaw)) + Math.PI / 2); c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -9); c.lineTo(7, 8); c.lineTo(0, 4); c.lineTo(-7, 8); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  c.restore();
};
/* ---------- big map ---------- */
/* full map: pan by drag, zoom by pinch / wheel / buttons. View origin (x,y) is in unzoomed canvas px. */
UI.mapView = { z: 1, x: 0, y: 0 };
UI.mapClamp = function () { const v = UI.mapView, S = 720; v.z = Math.min(6, Math.max(1, v.z)); v.x = Math.min(S - S / v.z, Math.max(0, v.x)); v.y = Math.min(S - S / v.z, Math.max(0, v.y)); };
UI.mapZoomAt = function (f, cx, cy) { const v = UI.mapView, nz = Math.min(6, Math.max(1, v.z * f)); const wx = v.x + cx / v.z, wy = v.y + cy / v.z; v.z = nz; v.x = wx - cx / nz; v.y = wy - cy / nz; UI.mapClamp(); };
UI.mapPan = function (dx, dy) { const v = UI.mapView; v.x -= dx / v.z; v.y -= dy / v.z; UI.mapClamp(); };
UI.mapReset = function () { UI.mapView.z = 1; UI.mapView.x = 0; UI.mapView.y = 0; };
/* v5 scoreboard: top eliminators this match (hold Tab, or tap the ALIVE counter on touch) */
UI.scoreboard = function (on) { const el = $('scoreBoard'); if (!el) return; if (on === undefined) on = el.classList.contains('hidden'); el.classList.toggle('hidden', !on); if (!on) return;
  const list = G.actors.slice().sort((a, b) => b.kills - a.kills || (b.alive - a.alive) || b.stats.dealt - a.stats.dealt); const top = list.slice(0, 8); if (!top.includes(G.player)) top.push(G.player);
  el.innerHTML = '<h3>MATCH · ' + G.aliveCount() + ' ALIVE</h3><table><tr><th>#</th><th>Player</th><th>Elims</th><th>Damage</th><th></th></tr>' + top.map(a => '<tr class="' + (a === G.player ? 'me' : '') + (a.alive ? '' : ' out') + '"><td>' + (list.indexOf(a) + 1) + '</td><td>' + esc(a.name) + '</td><td>' + a.kills + '</td><td>' + Math.round(a.stats.dealt) + '</td><td>' + (a.alive ? '' : 'OUT') + '</td></tr>').join('') + '</table>'; };
G.gridRef = (x, z) => 'ABCDEFGHIJ'[G.clamp(Math.floor((x + G.HALF) / G.MAPSZ * 10), 0, 9)] + (G.clamp(Math.floor((z + G.HALF) / G.MAPSZ * 10), 0, 9) + 1);
UI.drawBig = function () {
  const cv = $('bigmap'), c = cv.getContext('2d'), S = cv.width, k = S / G.MAPSZ; const p = G.view || G.player; const src = G.World.mapCanvas; if (!src) return;
  const Z = UI.mapView.z; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, S, S); c.setTransform(Z, 0, 0, Z, -UI.mapView.x * Z, -UI.mapView.y * Z); c.drawImage(src, 0, 0, S, S); const wx = x => (x + G.HALF) * k, wz = z => (z + G.HALF) * k;
  { c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 1 / Z; c.beginPath(); for (let i = 1; i < 10; i++) { c.moveTo(i * S / 10, 0); c.lineTo(i * S / 10, S); c.moveTo(0, i * S / 10); c.lineTo(S, i * S / 10); } c.stroke();
    c.font = 'bold ' + 11 / Z + 'px Trebuchet MS, Arial'; c.fillStyle = 'rgba(255,255,255,.7)'; c.textAlign = 'left'; for (let i = 0; i < 10; i++) { c.fillText('ABCDEFGHIJ'[i], i * S / 10 + 3 / Z, 12 / Z); if (i) c.fillText(String(i + 1), 3 / Z, i * S / 10 + 12 / Z); } } /* v5: map grid */
  { const yb = $('mapYou'); if (yb && p) { let t = 'You are in ' + G.gridRef(p.x, p.z); if (G.waypoint) t += ' · waypoint ' + G.gridRef(G.waypoint.x, G.waypoint.z) + ', ' + Math.round(Math.hypot(G.waypoint.x - p.x, G.waypoint.z - p.z)) + ' m'; if (yb.textContent !== t) yb.textContent = t; } }
  const St = G.storm; if (St) { c.save(); c.beginPath(); c.rect(0, 0, S, S); c.arc(wx(St.cx), wz(St.cz), St.r * k, 0, 6.2832, true); c.fillStyle = 'rgba(150,50,255,.45)'; c.fill('evenodd'); c.restore(); c.strokeStyle = '#e9d0ff'; c.lineWidth = 3; c.beginPath(); c.arc(wx(St.cx), wz(St.cz), St.r * k, 0, 6.2832); c.stroke(); if (St.stage !== 'done') { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(wx(St.nx), wz(St.nz), St.nr * k, 0, 6.2832); c.stroke(); } }
  const B = G.bus; if (B && B.active) { c.strokeStyle = 'rgba(255,230,80,.9)'; c.setLineDash([10, 8]); c.lineWidth = 3; c.beginPath(); c.moveTo(wx(B.sx), wz(B.sz)); c.lineTo(wx(B.ex), wz(B.ez)); c.stroke(); c.setLineDash([]); c.fillStyle = '#ffd83a'; c.beginPath(); c.arc(wx(B.x), wz(B.z), 9, 0, 6.3); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 2; c.stroke(); }
  c.font = 'bold ' + 15 / Z + 'px Trebuchet MS, Arial'; c.textAlign = 'center'; c.lineWidth = 4 / Z; c.strokeStyle = 'rgba(0,0,0,.8)'; c.fillStyle = '#fff';
  for (const q of G.POIS) { c.strokeText(q.name, wx(q.x), wz(q.z) - 8); c.fillText(q.name, wx(q.x), wz(q.z) - 8); c.fillStyle = '#ffe36a'; c.beginPath(); c.arc(wx(q.x), wz(q.z), 4, 0, 6.3); c.fill(); c.fillStyle = '#fff'; }
  c.font = 'italic ' + 13 / Z + 'px Trebuchet MS, Arial'; c.fillStyle = '#e8f6ff'; for (const q of G.REGIONS) { c.strokeText(q.name, wx(q.x), wz(q.z)); c.fillText(q.name, wx(q.x), wz(q.z)); }
  for (const v of G.vehicles) { if (v.driver) continue; c.fillStyle = '#ff7a3a'; c.fillRect(wx(v.x) - 3, wz(v.z) - 3, 6, 6); }
  if (G.Extras) { for (const q of G.Extras.camps) { c.fillStyle = '#ff8a2a'; c.beginPath(); c.arc(wx(q.x), wz(q.z), 4, 0, 6.3); c.fill(); c.strokeStyle = '#000'; c.lineWidth = 1; c.stroke(); } for (const q of G.Extras.rifts) { c.fillStyle = '#b8a8ff'; c.beginPath(); c.moveTo(wx(q.x), wz(q.z) - 7); c.lineTo(wx(q.x) + 5, wz(q.z)); c.lineTo(wx(q.x), wz(q.z) + 7); c.lineTo(wx(q.x) - 5, wz(q.z)); c.fill(); c.stroke(); }
    for (const ch of G.chests) { if (ch.opened || (ch.kind !== 'llama' && ch.kind !== 'truck')) continue; c.fillStyle = ch.kind === 'llama' ? '#ff5fb0' : '#c08aff'; c.beginPath(); c.arc(wx(ch.x), wz(ch.z), ch.kind === 'llama' ? 8 : 6, 0, 6.3); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#fff'; c.font = 'bold ' + 12 / Z + 'px Trebuchet MS'; c.textAlign = 'center'; c.fillText(ch.kind === 'llama' ? 'PIÑATA' : 'TRUCK', wx(ch.x), wz(ch.z) - 11); } }
  if (G.W5) for (const pg of G.W5.pings) { const x = wx(pg.x), z = wz(pg.z), r = 8 / Z; c.fillStyle = '#4dffd2'; c.strokeStyle = '#012'; c.lineWidth = 2 / Z; c.beginPath(); c.moveTo(x, z - r); c.lineTo(x + r * 0.8, z); c.lineTo(x, z + r); c.lineTo(x - r * 0.8, z); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.font = 'bold ' + 11 / Z + 'px Trebuchet MS'; c.fillText(pg.label, x, z - r - 3 / Z); }
  if (G.waypoint) { c.fillStyle = '#4de3ff'; c.beginPath(); c.moveTo(wx(G.waypoint.x), wz(G.waypoint.z) + 4); c.lineTo(wx(G.waypoint.x) - 8, wz(G.waypoint.z) - 14); c.lineTo(wx(G.waypoint.x) + 8, wz(G.waypoint.z) - 14); c.fill(); }
  if (p && p.state !== 'bus') { c.save(); c.translate(wx(p.x), wz(p.z)); c.rotate(Math.atan2(-Math.cos(p.yaw), -Math.sin(p.yaw)) + Math.PI / 2); c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -13); c.lineTo(10, 11); c.lineTo(0, 6); c.lineTo(-10, 11); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  c.setTransform(1, 0, 0, 1, 0, 0);
};
UI.bigClick = function (e) { const cv = $('bigmap'), r = cv.getBoundingClientRect(), v = UI.mapView, S = cv.width; const cx = (e.clientX - r.left) / r.width * S, cy = (e.clientY - r.top) / r.height * S; const x = (v.x + cx / v.z) / S * G.MAPSZ - G.HALF, z = (v.y + cy / v.z) / S * G.MAPSZ - G.HALF; G.waypoint = { x, z }; G.Audio.play('click'); UI.toast('Waypoint set', 900, true); };

/* ---------- end screens ---------- */
UI.showEnd = function (win, pl, byName, canSpec) {
  const e = $('end'); e.classList.remove('hidden', 'win', 'lose'); e.classList.add(win ? 'win' : 'lose'); $('endTitle').textContent = win ? 'STORM CHAMPION' : 'ELIMINATED';
  const st = pl.stats; $('endSub').textContent = win ? 'You are the last one standing!' : ('You placed #' + st.placement + (byName ? ' — eliminated by ' + byName : ''));
  const acc = st.shots ? Math.round(st.hits / st.shots * 100) + '%' : '--'; const tm = mmss(st.timeAlive || (G.time - st.born));
  const items = [['#' + (win ? 1 : st.placement), 'PLACEMENT'], [pl.kills, 'ELIMINATIONS'], [Math.round(st.dealt), 'DAMAGE DEALT'], [Math.round(st.taken), 'DAMAGE TAKEN'], [acc, 'ACCURACY'], [tm, 'TIME SURVIVED'], [Math.round(st.dist) + 'm', 'DISTANCE'], [st.harvested + ' / ' + st.built, 'MATS / BUILT']];
  $('endStats').innerHTML = items.map(i => '<div class="st"><b>' + i[0] + '</b><span>' + i[1] + '</span></div>').join(''); $('specBtn').style.display = canSpec ? '' : 'none';
  const cf = $('confetti'); cf.innerHTML = ''; if (win) { for (let i = 0; i < 90; i++) { const d = document.createElement('div'); d.className = 'cf'; d.style.left = Math.random() * 100 + '%'; d.style.background = ['#ffd83a', '#ff5a5a', '#3fa0ff', '#5ad65a', '#ff6bd0', '#fff'][i % 6]; d.style.animationDuration = (2.5 + Math.random() * 3) + 's'; d.style.animationDelay = Math.random() * 2 + 's'; cf.appendChild(d); } }
  // Victory crown render + XP / level-up badge
  const cr = $('crownImg'); if (win) { if (!UI._crownURL) UI._crownURL = G.renderIcon(G.makeCrown(), 260, 0.45, 0.4); if (UI._crownURL) { cr.src = UI._crownURL; cr.style.display = 'block'; } } else cr.style.display = 'none';
  if (!G._xpDone) { G._xpDone = true; try { G._xpRes = G.awardXp(pl, win); } catch (err) { G._xpRes = null; } }
  const xr = G._xpRes, xb = $('xpBox'); $('lvlBadge').classList.add('hidden');
  if (xr) { xb.style.display = 'block';
    const fr = o => o.into / o.need * 100; const startW = fr(xr.lb), endW = fr(xr.la);
    xb.innerHTML = '<div class="xpHead"><b>+' + xr.gain + ' XP</b><span>LEVEL ' + xr.la.level + '</span></div><div class="xpBar"><i id="xpFill" style="width:' + startW + '%"></i></div><div class="xpParts">' + xr.parts.filter(q => q[1] > 0).map(q => '<em>' + q[0] + ' +' + q[1] + '</em>').join('') + '</div>';
    const fill = $('xpFill'); setTimeout(() => { if (xr.levelUp) { fill.style.width = '100%'; setTimeout(() => { fill.style.transition = 'none'; fill.style.width = '0%'; requestAnimationFrame(() => { fill.style.transition = 'width .9s'; fill.style.width = endW + '%'; }); }, 1000); } else fill.style.width = endW + '%'; }, 250);
    if (xr.levelUp) { const bd = $('lvlBadge'); $('lvlBadgeNum').textContent = xr.la.level; bd.classList.remove('hidden'); bd.style.animation = 'none'; void bd.offsetWidth; bd.style.animation = ''; setTimeout(() => G.Audio.play('levelup'), 600); }
    UI.refreshLevel(); }
  G.Audio.play(win ? 'fanfare' : 'defeat'); G.Audio.stopLoops(); if (G.wakeLock) G.wakeLock(false);
};
UI.hideEnd = function () { $('end').classList.add('hidden'); };
})();
