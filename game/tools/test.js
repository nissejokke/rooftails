// Kör: node game/tools/test.js  -- letar igenom allt katten kan göra och visar att målet och varje fisk går att nå.
const S = require('../sim.js'), L = S.L, t0 = Date.now(); const seen = new Set(), fish = new Map(), lan = new Set(), stomp = new Set(); let goal = null, n = 0;
const acts = []; for (const d of [1, -1, 0]) for (const j of [0, 1]) acts.push({ r: d === 1, l: d === -1, j });
const F = ['x', 'y', 'vx', 'vy', 'ground', 'on', 'coyote', 'cut', 'boost', 'frame', 'jh'];
const key = s => { const lift = s.x > 2130 && s.x < 2360 ? Math.floor(s.frame / 20) % 20 : 0; return Math.floor(s.x / 6) + '|' + Math.floor(s.y / 6) + '|' + Math.round(s.vx / 68) + '|' + Math.round(s.vy / 75) + '|' + (s.ground ? 1 : 0) + (s.jh ? 1 : 0) + (s.boost ? 1 : 0) + '|' + lift };
const st = S.create(); st.jh = 0; const pack = s => F.map(f => s[f]); let q = [pack(st)];
const w = S.create();
while (q.length && Date.now() - t0 < 50000) { const nq = []; for (const p of q) for (const a of acts) {
  F.forEach((f, i) => w[f] = p[i]); w.won = false; w.buf = 0; w.stun = w.inv = w.drop = 0; w.hearts = 3; w.cp = -1; w.got.fill(false); let dead = false; const jh = p[10];
  for (let k = 0; k < 5; k++) { S.step(w, { l: a.l, r: a.r, jump: a.j, press: a.j && !jh && k === 0 }, { noCrows: true }); n++; for (const e of w.ev) { const [t, i] = e.split(':'); if (t === 'fish' && !fish.has(+i)) fish.set(+i, w.frame); if (t === 'lantern') lan.add(+i); if (t === 'win' && goal === null) goal = w.frame; if (t === 'fall') dead = true } if (dead || w.won) break }
  if (dead || w.won) continue; w.jh = a.j; const k = key(w); if (seen.has(k)) continue; seen.add(k); nq.push(pack(w)) } q = nq }
const miss = L.fish.map((f, i) => i).filter(i => !fish.has(i));
console.log(`${seen.size} lägen, ${n} steg, ${((Date.now() - t0) / 1000).toFixed(1)} s${q.length ? ' (avbruten av tidsgränsen)' : ''}`);
console.log(goal !== null ? `MÅL nås, snabbast ${(goal / 60).toFixed(1)} s` : 'MÅL NÅS INTE'); console.log(miss.length ? 'Fiskar som inte nås: ' + miss.map(i => `#${i} (${L.fish[i]})`).join(', ') : `Alla ${L.fish.length} fiskar nås`); console.log('Lyktor:', [...lan].sort().join(' ') || 'inga');
if (goal === null) { let m = 0; for (const k of seen) m = Math.max(m, +k.split('|')[0] * 6); console.log('Längst nådda x:', m) }
let bad = 0; const ok = (n, v) => { console.log((v ? 'ok   ' : 'FEL  ') + n); if (!v) bad++ }, no = {}, run = (s, n, i = no) => { const ev = []; for (let k = 0; k < n; k++) { S.step(s, i); ev.push(...s.ev) } return ev };
{ const s = S.create(); s.cp = 0; s.x = 385; s.y = 150; s.ground = false; const ev = run(s, 90); ok('fall kostar ett hjärta och börjar om vid lyktan', ev.includes('fall') && s.hearts === 2 && Math.abs(s.x - L.lanterns[0].x) < 1 && s.ground) }
{ const s = S.create(); s.cp = 1; s.hearts = 1; s.x = 385; s.y = 150; s.ground = false; const ev = run(s, 90); ok('sista hjärtat ger nya hjärtan vid lyktan', ev.includes('retry') && s.hearts === 3) }
{ const s = S.create(); s.x = 1240; s.y = 120; const ev = run(s, 400); ok('skata träffar katten', ev.includes('hurt')); ok('katten är skyddad en stund efter träff', ev.filter(e => e === 'hurt').length <= 3) }
{ const s = S.create(); s.x = s.crows[0].x; s.y = 80; s.vy = 60; s.ground = false; ok('hopp på skatan jagar bort den', run(s, 20).some(e => e === 'stomp:0') && s.hearts === 3) }
{ const s = S.create(), a = S.create(); run(s, 1, { jump: 1, press: 1 }); run(a, 1, { jump: 1, press: 1 }); let hi = s.y, lo = a.y; for (let i = 0; i < 40; i++) { run(s, 1, { jump: 1 }); run(a, 1); hi = Math.min(hi, s.y); lo = Math.min(lo, a.y) } ok('långt tryck hoppar högre än kort', hi < lo - 15) }
{ const s = S.create(), y = s.y; run(s, 1, { jump: 1, press: 1 }); let hi = s.y, k = 1; while (!s.ground && k < 90) { run(s, 1, { jump: 1 }); hi = Math.min(hi, s.y); k++ } ok(`fullt hopp är 49–50 pixlar högt och tar under 0,65 s (${(y - hi).toFixed(1)} px, ${(k / 60).toFixed(2)} s)`, y - hi > 49 && y - hi < 50.2 && k < 39) }
{ const s = S.create(); s.x = 740; s.y = 130; s.ground = false; run(s, 60); const y = s.y, on = s.ground; run(s, 20, { d: 1 }); ok('linan bär, och nedåt släpper taget', on && s.y > y + 8) }
{ const s = S.create(); S.step(s, no); const x0 = S.liftX(s.frame); s.x = x0 + 20; s.y = 150; s.ground = false; run(s, 40); const d = s.x - S.liftX(s.frame); run(s, 120); ok('hissen tar med sig katten', s.ground && Math.abs(s.x - S.liftX(s.frame) - d) < 1) }
process.exitCode = goal === null || miss.length || bad ? 1 : 0;
