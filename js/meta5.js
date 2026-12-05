/* Update 5 meta layer: real local career stats, rotating quests with XP, richer match summary,
   colour-blind palettes, sound subtitles and on-screen sound cues. Everything is stored in localStorage only. */
(function () {
'use strict';
const G = window.G; const $ = id => document.getElementById(id);
const Meta = G.Meta = {};
const ld = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v && typeof v === 'object' ? v : d; } catch (e) { return d; } };
const sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
/* ---------- per-match tracker ---------- */
let M = null;
Meta.reset = function () { M = { headHits: 0, headKills: 0, chests: 0, ammoboxes: 0, healed: 0, slides: 0, longest: 0, wk: {}, landedPoi: null, landed: false, burstKills: 0, pings: 0, notified: {}, crits: 0, pinatas: 0, launches: 0, smokes: 0, edits: 0, drive: 0 }; Meta.M = M; };
Meta.reset();
function chain(name, fn) { const H = G.hooks, old = H[name]; H[name] = function (a, b, c) { if (old) old(a, b, c); try { fn(a, b, c); } catch (e) { console.warn('meta hook', name, e); } }; }
/* ---------- quests ---------- */
const QUESTS = [
  { id: 'land', name: 'Touchdown', desc: 'Land at a named location', goal: 1, xp: 60, f: (m) => m.landedPoi ? 1 : 0 },
  { id: 'elim3', name: 'Hunter', desc: 'Eliminate 3 players', goal: 3, xp: 90, f: (m, p) => p.kills },
  { id: 'chests5', name: 'Treasure Seeker', desc: 'Open 5 chests', goal: 5, xp: 80, f: (m) => m.chests },
  { id: 'dmg500', name: 'Heavy Hitter', desc: 'Deal 500 damage to players', goal: 500, xp: 90, f: (m, p) => Math.round(p.stats.dealt) },
  { id: 'top10', name: 'Survivor', desc: 'Finish in the top 10', goal: 1, xp: 80, f: (m, p, end) => end && end.place <= 10 ? 1 : 0, endOnly: true },
  { id: 'harvest300', name: 'Lumberjack', desc: 'Harvest 300 materials', goal: 300, xp: 70, f: (m, p) => p.stats.harvested },
  { id: 'build50', name: 'Architect', desc: 'Place 50 build pieces', goal: 50, xp: 70, f: (m, p) => p.stats.built },
  { id: 'heal150', name: 'Patch Up', desc: 'Restore 150 health or shield', goal: 150, xp: 60, f: (m) => Math.round(m.healed) },
  { id: 'head3', name: 'Sharpshooter', desc: 'Land 3 headshots', goal: 3, xp: 80, f: (m) => m.headHits },
  { id: 'ammo3', name: 'Stocked Up', desc: 'Open 3 ammo boxes', goal: 3, xp: 60, f: (m) => m.ammoboxes },
  { id: 'dist1500', name: 'Explorer', desc: 'Travel 1,500 m on foot', goal: 1500, xp: 70, f: (m, p) => Math.round(p.stats.dist) },
  { id: 'slide10', name: 'Slippery', desc: 'Slide 10 times', goal: 10, xp: 60, f: (m) => m.slides },
  { id: 'assist2', name: 'Team Player', desc: 'Get 2 assists', goal: 2, xp: 70, f: (m, p) => p.stats.assists || 0 },
  { id: 'crit20', name: 'Weak Spot', desc: 'Hit 20 weak points while harvesting', goal: 20, xp: 60, f: (m) => m.crits },
  { id: 'pinata1', name: 'Party Crasher', desc: 'Smash a supply piñata', goal: 1, xp: 90, f: (m) => m.pinatas },
  { id: 'launch2', name: 'Up We Go', desc: 'Get launched by a Bounce Pad or sky crystal twice', goal: 2, xp: 60, f: (m) => m.launches },
  { id: 'smoke2', name: 'Now You See Me', desc: 'Throw 2 Smoke Canisters', goal: 2, xp: 60, f: (m) => m.smokes },
  { id: 'edit5', name: 'Renovator', desc: 'Edit your builds 5 times', goal: 5, xp: 60, f: (m) => m.edits },
  { id: 'drive400', name: 'Road Trip', desc: 'Drive 400 m in a vehicle', goal: 400, xp: 70, f: (m) => Math.round(m.drive) },
];
const WEEKLY = [
  { id: 'w_win', name: 'Storm Champion', desc: 'Win a match', goal: 1, xp: 300, f: (m, p, end) => end && end.win ? 1 : 0, endOnly: true },
  { id: 'w_elim15', name: 'Relentless', desc: 'Eliminate 15 players', goal: 15, xp: 250, f: (m, p) => p.kills },
  { id: 'w_chests25', name: 'Hoarder', desc: 'Open 25 chests', goal: 25, xp: 220, f: (m) => m.chests },
  { id: 'w_dmg3000', name: 'Wrecking Crew', desc: 'Deal 3,000 damage to players', goal: 3000, xp: 260, f: (m, p) => Math.round(p.stats.dealt) },
  { id: 'w_burst', name: 'Triple Tap', desc: 'Eliminate 2 players with the Tri-Burst Rifle', goal: 2, xp: 220, f: (m) => m.burstKills },
  { id: 'w_head10', name: 'Dead Eye', desc: 'Get 3 headshot eliminations', goal: 3, xp: 240, f: (m) => m.headKills },
  { id: 'w_pinata3', name: 'Piñata Party', desc: 'Smash 3 supply piñatas', goal: 3, xp: 240, f: (m) => m.pinatas },
  { id: 'w_top5', name: 'Endgame', desc: 'Finish in the top 5 three times', goal: 3, xp: 260, f: (m, p, end) => end && end.place <= 5 ? 1 : 0, endOnly: true },
];
const dayKey = () => { const d = new Date(); return d.getFullYear() * 1000 + Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5); };
const weekKey = () => Math.floor((Date.now() / 864e5 + 3) / 7);
function seeded(seed, list, n) { let s = seed % 2147483647 || 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); }
Meta.quests = function () { // current daily (3) + weekly (3) quests with stored progress; rolls over on a new day / week
  const st = ld('sf_quests', {}); const dk = dayKey(), wk = weekKey(); let ch = false;
  if (st.day !== dk) { st.day = dk; st.dprog = {}; st.ddone = {}; ch = true; } if (st.week !== wk) { st.week = wk; st.wprog = {}; st.wdone = {}; ch = true; } if (ch) sv('sf_quests', st);
  const daily = seeded(dk * 31 + 11, QUESTS, 3).map(q => ({ q, kind: 'Daily', prog: st.dprog[q.id] || 0, done: !!st.ddone[q.id] })), weekly = seeded(wk * 17 + 5, WEEKLY, 3).map(q => ({ q, kind: 'Weekly', prog: st.wprog[q.id] || 0, done: !!st.wdone[q.id] }));
  return { st, list: daily.concat(weekly) };
};
function liveCheck() { // in-match: toast once when a quest's goal is reached
  const pl = G.player; if (!pl || !M) return; const { list } = Meta.quests();
  for (const e of list) { if (e.done || e.q.endOnly || M.notified[e.q.id]) continue; const v = e.prog + e.q.f(M, pl, null); if (v >= e.q.goal) { M.notified[e.q.id] = true; G.UI.toast('QUEST COMPLETE — ' + e.q.name + '  +' + e.q.xp + ' XP', 2600); G.Audio.play('levelup', 0.6); } }
}
/* ---------- career ---------- */
const CAREER0 = { matches: 0, wins: 0, top10: 0, kills: 0, deaths: 0, assists: 0, dealt: 0, taken: 0, headKills: 0, headHits: 0, shots: 0, hits: 0, chests: 0, harvested: 0, built: 0, dist: 0, time: 0, bestKills: 0, bestDmg: 0, bestPlace: 99, longest: 0, wk: {}, quests: 0, pinatas: 0, driven: 0, edits: 0 };
Meta.career = () => Object.assign({}, CAREER0, ld('sf_career', {}));
/* called once at the end of the match from G.awardXp: commits quests + career, returns quest XP and personal bests */
Meta.finish = function (pl, win) {
  if (!M || M.finished) return M && M.res; M.finished = true; const st = pl.stats, place = win ? 1 : st.placement, end = { win, place };
  const { st: qs, list } = Meta.quests(); let qxp = 0; const qres = [];
  for (const e of list) { if (e.done) { qres.push({ name: e.q.name, desc: e.q.desc, prog: e.q.goal, goal: e.q.goal, done: true, now: false }); continue; } const add = e.q.f(M, pl, end) || 0; const np = Math.min(e.q.goal, e.prog + add); const P = e.kind === 'Daily' ? qs.dprog : qs.wprog, D = e.kind === 'Daily' ? qs.ddone : qs.wdone; P[e.q.id] = np;
    const fin = np >= e.q.goal; if (fin) { D[e.q.id] = true; qxp += e.q.xp; } qres.push({ name: e.q.name, desc: e.q.desc, prog: np, goal: e.q.goal, done: fin, now: fin, xp: e.q.xp, add }); }
  sv('sf_quests', qs);
  const c = Meta.career(), pb = []; c.matches++; if (win) c.wins++; if (place <= 10) c.top10++; c.kills += pl.kills; if (!win) c.deaths++; c.assists += st.assists || 0; c.dealt += Math.round(st.dealt); c.taken += Math.round(st.taken); c.headKills += M.headKills; c.headHits += M.headHits;
  c.shots += st.shots; c.hits += st.hits; c.chests += M.chests + M.ammoboxes; c.pinatas += M.pinatas; c.driven += Math.round(M.drive); c.edits += M.edits; c.harvested += st.harvested; c.built += st.built; c.dist += Math.round(st.dist); c.time += Math.round(st.timeAlive || (G.time - st.born)); c.quests += qres.filter(q => q.now).length;
  if (pl.kills > c.bestKills && pl.kills > 0) { c.bestKills = pl.kills; pb.push('Most eliminations'); } if (st.dealt > c.bestDmg && st.dealt > 0) { c.bestDmg = Math.round(st.dealt); pb.push('Most damage'); } if (place < c.bestPlace) { if (c.matches > 1) pb.push('Best placement'); c.bestPlace = place; } if (M.longest > c.longest) { c.longest = M.longest; if (M.longest > 0) pb.push('Longest elimination'); }
  for (const k in M.wk) c.wk[k] = (c.wk[k] || 0) + M.wk[k]; sv('sf_career', c);
  M.res = { qxp, qres, pb, assists: st.assists || 0 }; return M.res;
};
/* ---------- lobby panels ---------- */
Meta.renderQuests = function () {
  const host = $('questsPanel'); if (!host) return; const { list } = Meta.quests(); const now = new Date(), mid = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), hrs = Math.ceil((mid - now) / 36e5);
  host.innerHTML = '<div class="ptitle">QUESTS</div><ul class="qlist">' + list.map(e => '<li class="' + (e.done ? 'qdone' : '') + '"><b>' + e.q.name + '</b><span>' + e.q.desc + '</span><div class="qbar"><i style="width:' + Math.min(100, e.prog / e.q.goal * 100) + '%"></i></div><em>' + (e.done ? 'DONE' : e.prog.toLocaleString() + ' / ' + e.q.goal.toLocaleString()) + ' · +' + e.q.xp + ' XP</em><i>' + e.kind + '</i></li>').join('') + '</ul><div class="lnote">Daily quests refresh in ' + hrs + 'h · weekly quests refresh every Monday. Progress is saved on this device when a match ends.</div>';
};
Meta.renderCareer = function () {
  const host = $('careerBody'); if (!host) return; const c = Meta.career(); const l = G.levelFromXp(G.loadXp()); const nm = (($('nameInput') || {}).value || 'Player').replace(/[<>&]/g, '');
  const fav = Object.keys(c.wk).sort((a, b) => c.wk[b] - c.wk[a])[0]; const mm = s => Math.floor(s / 3600) + 'h ' + Math.floor(s / 60) % 60 + 'm';
  const rows = [['Matches', c.matches], ['Wins', c.wins], ['Win rate', c.matches ? Math.round(c.wins / c.matches * 100) + '%' : '--'], ['Top 10', c.top10], ['Eliminations', c.kills], ['K/D', c.deaths ? (c.kills / c.deaths).toFixed(2) : c.kills], ['Assists', c.assists], ['Damage dealt', c.dealt.toLocaleString()], ['Damage taken', c.taken.toLocaleString()],
    ['Accuracy', c.shots ? Math.round(c.hits / c.shots * 100) + '%' : '--'], ['Headshots', c.headHits], ['Headshot elims', c.headKills], ['Chests & boxes', c.chests], ['Materials', c.harvested.toLocaleString()], ['Pieces built', c.built.toLocaleString()], ['Distance', (c.dist / 1000).toFixed(1) + ' km'], ['Driven', (c.driven / 1000).toFixed(1) + ' km'], ['Piñatas smashed', c.pinatas], ['Build edits', c.edits],
    ['Time survived', mm(c.time)], ['Most elims (1 match)', c.bestKills], ['Most damage (1 match)', c.bestDmg], ['Best placement', c.bestPlace < 99 ? '#' + c.bestPlace : '--'], ['Longest elim', c.longest + 'm'], ['Favourite weapon', fav ? fav + ' (' + c.wk[fav] + ')' : '--'], ['Quests completed', c.quests]];
  host.innerHTML = '<div class="cr-big"><b>' + nm + '</b><span>Level ' + l.level + '</span></div><div class="cr-bar"><i style="width:' + (l.into / l.need * 100) + '%"></i></div><div class="lnote">' + l.into + ' / ' + l.need + ' XP to the next level.</div><div class="crgrid">' + rows.map(r => '<div><b>' + r[1] + '</b><span>' + r[0] + '</span></div>').join('') + '</div>' +
    '<button id="careerReset" class="smallbtn">RESET STATS</button><div class="lnote">All stats are stored only on this device.</div>';
  $('careerReset').onclick = () => { if (!confirm('Reset all career stats on this device?')) return; try { localStorage.removeItem('sf_career'); } catch (e) { } Meta.renderCareer(); };
};
/* ---------- colour-blind palettes (rarity colours) ---------- */
const PAL = { 0: ['#b8bec6', '#4cd84c', '#3fa0ff', '#b45cff', '#ffb627'], 1: ['#c4c4c4', '#f0e04a', '#3a7dff', '#c48cff', '#ff8a1f'], 2: ['#c4c4c4', '#ffe14a', '#3f8cff', '#b48cff', '#ff9a3a'], 3: ['#c4c4c4', '#3fd88a', '#ff5aa0', '#7a5cff', '#ffb627'] };
G.applyColorblind = function (mode) { const p = PAL[mode] || PAL[0]; G.RARITY.forEach((r, i) => { r.color = p[i]; r.hex = parseInt(p[i].slice(1), 16); }); if (G.clearIconCaches) G.clearIconCaches(); };
/* ---------- sound subtitles + on-screen sound cues ---------- */
const CAT = { pistol: 'Gunfire', dual: 'Gunfire', shotgun: 'Shotgun blast', ar: 'Gunfire', smg: 'Gunfire', sniper: 'Sniper shot', rocket: 'Rocket launch', burst: 'Gunfire', explosion: 'Explosion', chesthum: 'Chest humming', chest: 'Chest opened', step: 'Footsteps', steps: 'Footsteps', stepb: 'Footsteps', stepst: 'Footsteps', stepm: 'Footsteps', stepsn: 'Footsteps', splash: 'Splashing', build_wood: 'Building', build_stone: 'Building', build_metal: 'Building', brk_wood: 'Build destroyed', brk_stone: 'Build destroyed', brk_metal: 'Build destroyed', thunder: 'Thunder', glide: 'Glider', smoke: 'Smoke canister', reload: 'Reloading', heal: 'Healing', drink: 'Drinking', slide: 'Sliding', crash: 'Crash', pinata: 'Piñata smashed', boing: 'Bounce pad' };
const CUECOL = { Gunfire: '#ff5a4a', 'Shotgun blast': '#ff5a4a', 'Sniper shot': '#ff5a4a', 'Rocket launch': '#ff8a3a', Explosion: '#ff8a3a', Footsteps: '#ffffff', 'Chest humming': '#ffd23a', 'Chest opened': '#ffd23a', Building: '#8fd0ff', 'Build destroyed': '#8fd0ff' };
const lastCap = {};
function dirWord(x, z) { const p = G.player, cam = G.cam; if (!p || !cam) return ''; const yaw = p.yaw || 0; const fx = -Math.sin(yaw), fz = -Math.cos(yaw); const dx = x - p.x, dz = z - p.z; const d = Math.hypot(dx, dz) || 1; const f = (dx * fx + dz * fz) / d, r = (dx * -fz + dz * fx) / d;
  return Math.abs(f) > Math.abs(r) ? (f > 0 ? 'ahead' : 'behind') : (r > 0 ? 'right' : 'left'); }
G.Audio.onAt = function (name, x, y, z, d) {
  const S = G.settings; if ((!S.subtitles && !S.cues) || !G.player || !G.debug || G.debug.state.phase !== 'playing') return; const cat = CAT[name]; if (!cat) return; const p = G.player; if (Math.hypot(x - p.x, z - p.z) < 1.5 && cat !== 'Chest humming') return; // ignore our own sounds
  const now = performance.now(); if (lastCap[cat] && now - lastCap[cat] < (cat === 'Footsteps' ? 900 : 1200)) return; lastCap[cat] = now;
  if (S.subtitles) { const box = $('subs'); if (box) { const el = document.createElement('div'); el.textContent = '[' + cat + (d > 2 ? ' — ' + dirWord(x, z) + ', ' + Math.round(d) + 'm' : '') + ']'; box.appendChild(el); while (box.children.length > 4) box.firstChild.remove(); setTimeout(() => el.remove(), 3200); } }
  if (S.cues && d < 70) { const host = $('cueRing'); if (host) { const rel = Math.atan2(x - p.x, -(z - p.z)) + (p.yaw || 0); const el = document.createElement('i'); el.style.setProperty('--a', rel.toFixed(3) + 'rad'); el.style.setProperty('--c', CUECOL[cat] || '#fff'); el.title = cat; host.appendChild(el); setTimeout(() => el.remove(), 1100); } }
};
G.caption = function (txt) { if (!G.settings.subtitles) return; const box = $('subs'); if (!box) return; const el = document.createElement('div'); el.className = 'ann'; el.textContent = '[Announcer: ' + txt + ']'; box.appendChild(el); while (box.children.length > 4) box.firstChild.remove(); setTimeout(() => el.remove(), 3600); };
/* ---------- wiring ---------- */
Meta.init = function () {
  chain('hitmarker', (head) => { if (head && M) M.headHits++; });
  chain('death', (a, killer, wname) => { if (!M) return; const p = G.player; if (killer === p && a !== p) { M.wk[wname] = (M.wk[wname] || 0) + 1; if (a.killHead) M.headKills++; M.longest = Math.max(M.longest, Math.round(Math.hypot(a.x - p.x, a.z - p.z))); if (wname === G.WEAPONS.burst.name) M.burstKills++; } });
  chain('slide', (a) => { if (a && a.isPlayer && M) M.slides++; });
  chain('harvest', (mat, got, crit) => { if (crit && M) M.crits++; });
  chain('launched', (a) => { if (a && a.isPlayer && M) M.launches++; });
  chain('gadget', (a, id) => { if (a && a.isPlayer && M && id === 'smoke') M.smokes++; });
  chain('edited', (a) => { if (a && a.isPlayer && M) M.edits++; });
  chain('healed', (a, n) => { if (a && a.isPlayer && M) M.healed += n; });
  const oc = G.World.openChest; G.World.openChest = function (c, by) { const was = c.opened; oc(c, by); if (!was && c.opened && by && by.isPlayer && M) { if (c.kind === 'ammobox') M.ammoboxes++; else if (c.kind === 'llama') M.pinatas++; else M.chests++; } };
  const ac = G.World.openChest; void ac;
  setInterval(() => { const st = G.debug && G.debug.state; if (!st || st.phase !== 'playing' || st.ended) return; const p = G.player; if (!p || !M) return;
    if (!M.landed && p.state === 'ground' && p.alive) { M.landed = true; for (const q of G.POIS) if (Math.hypot(p.x - q.x, p.z - q.z) < q.r) { M.landedPoi = q.name; break; } }
    if (p.vehicle && p.alive) { if (M.lastV) M.drive += Math.min(60, Math.hypot(p.x - M.lastV[0], p.z - M.lastV[1])); M.lastV = [p.x, p.z]; } else M.lastV = null;
    liveCheck(); }, 1000);
  const ntab = document.querySelectorAll('.ntab'); ntab.forEach(b => b.addEventListener('click', () => { if (b.dataset.tab === 'quests') Meta.renderQuests(); if (b.dataset.tab === 'career') Meta.renderCareer(); }));
  Meta.renderQuests();
  // match summary extras appended to the end screen
  const se = G.UI.showEnd; G.UI.showEnd = function (win, pl, byName, canSpec) { se(win, pl, byName, canSpec); try { Meta.endExtra(win, pl); } catch (e) { console.warn(e); } };
};
Meta.endExtra = function (win, pl) {
  const r = M && M.res; let box = $('endExtra'); if (!box) { box = document.createElement('div'); box.id = 'endExtra'; const xb = $('xpBox'); xb.parentNode.insertBefore(box, xb.nextSibling); }
  const st = pl.stats; const mini = [[M.headHits, 'HEADSHOTS'], [st.assists || 0, 'ASSISTS'], [M.chests + M.ammoboxes, 'CHESTS & BOXES'], [M.longest + 'm', 'LONGEST ELIM']];
  let h = '<div class="exStats">' + mini.map(i => '<div><b>' + i[0] + '</b><span>' + i[1] + '</span></div>').join('') + '</div>';
  if (r && r.pb.length) h += '<div class="exPB">' + r.pb.map(t => '<span>NEW PERSONAL BEST · ' + t + '</span>').join('') + '</div>';
  if (r) h += '<div class="exQ">' + r.qres.map(q => '<div class="' + (q.done ? 'd' : '') + '"><b>' + q.name + '</b><i style="width:' + Math.min(100, q.prog / q.goal * 100) + '%"></i><span>' + (q.now ? 'COMPLETE +' + q.xp + ' XP' : q.done ? 'DONE' : q.prog + ' / ' + q.goal + (q.add ? ' (+' + q.add + ')' : '')) + '</span></div>').join('') + '</div>';
  box.innerHTML = h;
};
})();
