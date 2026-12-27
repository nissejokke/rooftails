// Kör: node game/tools/test.js  -- letar igenom vad katten kan göra. Banan delas i sträckor som söks samtidigt i egna processer.
// Varje sträcka börjar stillastående vid en lykta och är klar när katten står vid nästa, så sträckorna går att lägga ihop.
// För varje teknik söks också stället som kräver den, med tekniken avstängd: då ska ingen väg hittas.
const S = require('../sim.js'), L = S.L, { fork } = require('child_process'), os = require('os');
const NAME = { paw: 'tass', climb: 'klättring', rush: 'rusning', leap: 'språng' }, stops = [L.start.x, ...L.lanterns.map(l => l.x)];
const JOBS = [...stops.map((x, i) => ({ from: x, to: stops[i + 1] || L.goalX, a: (stops[i - 1] || 0) - 0, b: (stops[i + 1] || L.w) + 60, lamp: true })),
  { no: 'paw', from: 60, to: 330, a: 0, b: 480 }, { no: 'climb', from: 2712, to: 3230, a: 2680, b: 3480 }, { no: 'rush', from: 3260, to: 3558, a: 2980, b: 3780 }, { no: 'leap', from: 3580, to: 4005, a: 3420, b: 4230 }];
function search({ no, from, to, a: xa, b: xb, lamp }) {
  const t0 = Date.now(), seen = new Set(), fish = new Set(), gold = new Set(); let goal = null, n = 0, far = 0, cut = false;
  const acts = []; for (const d of [1, -1, 0]) { const m = { r: d === 1, l: d === -1 }; for (const jump of [0, 1]) { acts.push({ ...m, jump }); if (d && no !== 'rush') acts.push({ ...m, jump, rush: 1, land: 1 }) } if (no !== 'leap') acts.push({ ...m, jump: 0, d: 1, land: 1 }) } if (no !== 'paw') acts.push({ jump: 0, paw: 1, land: 1, box: 1 });
  const F = ['x', 'y', 'vx', 'vy', 'ground', 'on', 'coyote', 'cut', 'boost', 'frame', 'face', 'climb', 'grip', 'wc', 'ws', 'wj', 'lock', 'duck', 'dp', 'paw', 'hit'], NF = F.length, NC = L.crates.length, NL = L.loose.length;
  const near = (x, cr) => { for (let i = 0; i < NC; i++) if (Math.abs(L.crates[i].x + 10 - x) < 45) return 1 + cr(i); return 0 };
  const g0 = s => { let m = 0; for (let i = 0; i < NL; i++) if (Math.abs(L.loose[i].x + 22 - s.x) < 50) m = Math.max(m, Math.min(4, Math.ceil(s.loose[i] / 9))); return m }; // den plankans ålder som ligger närmast
  const key = s => { const lift = s.x > L.lift.x0 - 38 && s.x < L.lift.x1 + 58 ? Math.floor(s.frame / 20) % 15 : g0(s), c = near(s.x, i => s.crates[i]), g = s.ground;
    const a = (g ? 1 : 0) + (s.jh ? 2 : 0) + (s.boost ? 4 : 0) + (g && s.dp ? 8 : 0) + (s.lock ? 16 : 0) + (s.wj + 1) * 32 + (c && s.face < 0 ? 128 : 0), b = Math.min(4, Math.floor(s.duck / 5)) + 5 * (c ? Math.ceil(s.paw / 5) : 0) + 25 * c + 200 * (s.climb ? 1 + Math.floor(s.grip / 13) : s.grip < 78 ? 8 + Math.floor(s.grip / 26) : 0);
    return ((Math.floor(s.x / 6) * 128 + Math.floor(s.y / 6) + 40) * 8 + Math.round(s.vx / 70) + 4) * 16 + Math.round(s.vy / 75) + 8 + (a + b * 256 + lift * 256 * 3000) * 2 ** 27 };
  const w = S.create(); w.jh = 0; w.x = from; w.y = S.roofAt(from).y; const pack = s => { const p = F.map(f => s[f]); p.push(s.jh, ...s.crates, ...s.loose); return p }; let q = [pack(w)];
  const inp = { l: 0, r: 0, d: 0, rush: 0, jump: 0, press: 0, paw: 0 }, opt = { noCrows: true, no };
  while (q.length && !cut) { const nq = []; for (const p of q) { if (Date.now() - t0 > 55000) { cut = true; break } for (const a of acts) {
    if (a.land && !p[4] || a.box && !near(p[0], i => p[NF + 1 + i])) continue; // rusa, smyga och slå prövas bara på marken, slå bara nära lådor
    for (let i = 0; i < NF; i++) w[F[i]] = p[i]; const jh = p[NF]; for (let i = 0; i < NC; i++) w.crates[i] = p[NF + 1 + i]; for (let i = 0; i < NL; i++) w.loose[i] = p[NF + 1 + NC + i]; w.bell = 9; w.gold.fill(false); w.won = false; w.buf = w.stun = w.inv = w.drop = 0; w.hearts = 3; w.cp = L.lanterns.length - 1; for (let i = 0; i < L.fish.length; i++) w.got[i] = fish.has(i);
    inp.l = a.l; inp.r = a.r; inp.d = a.d; inp.rush = a.rush; inp.jump = a.jump; let stop = false;
    for (let k = 0; k < 5 && !stop; k++) { inp.press = a.jump && !jh && k === 0; inp.paw = a.paw && k === 0; S.step(w, inp, opt); n++; for (const e of w.ev) { if (e.startsWith('fish:')) fish.add(+e.slice(5)); if (e.startsWith('gold:')) gold.add(+e.slice(5)); if (e === 'fall' || e === 'win') stop = e }
      if (w.ground && stop !== 'fall') { if (w.x > far) far = w.x; if (goal === null && (lamp && to !== L.goalX ? Math.abs(w.x - to) < 14 && Math.abs(w.vx) < 20 : w.x >= to)) goal = w.frame } }
    if (stop || w.x < xa || w.x > xb) continue; w.jh = a.jump; const k = key(w); if (seen.has(k)) continue; seen.add(k); nq.push(pack(w)) } } q = nq }
  return { no, from, to, goal, far: Math.round(far), fish: [...fish], gold: [...gold], states: seen.size, sec: (Date.now() - t0) / 1000, cut } }
if (process.argv[2] === 'sök') { process.send(search(JOBS[+process.argv[3]])); return }
const one = i => new Promise((klar, fel) => { const c = fork(__filename, ['sök', i]); let r; c.on('message', m => r = m); c.on('exit', k => r ? klar(r) : fel(new Error('sökning ' + i + ' dog, kod ' + k))) });
const res = []; let nxt = 0; const work = async () => { while (nxt < JOBS.length) { const i = nxt++; res[i] = await one(i) } };
const all = Promise.all(Array.from({ length: Math.max(1, Math.min(JOBS.length, os.cpus().length - 2)) }, work));
let bad = 0; const ok = (n, v) => { console.log((v ? 'ok   ' : 'FEL  ') + n); if (!v) bad++ }, no = {}, run = (s, n, i = no) => { const ev = []; for (let k = 0; k < n; k++) { S.step(s, i); ev.push(...s.ev) } return ev };
{ const s = S.create(); s.cp = 0; s.x = 385; s.y = 150; s.ground = false; const ev = run(s, 90); ok('fall kostar ett hjärta och börjar om vid lyktan', ev.includes('fall') && s.hearts === 2 && Math.abs(s.x - L.lanterns[0].x) < 1 && s.ground) }
{ const s = S.create(); s.cp = 1; s.hearts = 1; s.x = 385; s.y = 150; s.ground = false; const ev = run(s, 90); ok('sista hjärtat ger nya hjärtan vid lyktan', ev.includes('retry') && s.hearts === 3) }
{ const s = S.create(); s.x = 1240; s.y = 120; const ev = run(s, 400); ok('skata träffar katten', ev.includes('hurt')); ok('katten är skyddad en stund efter träff', ev.filter(e => e === 'hurt').length <= 3) }
{ const s = S.create(); s.x = s.crows[0].x; s.y = 80; s.vy = 60; s.ground = false; ok('hopp på skatan jagar bort den', run(s, 20).some(e => e === 'stomp:0') && s.hearts === 3) }
{ const s = S.create(), a = S.create(); run(s, 1, { jump: 1, press: 1 }); run(a, 1, { jump: 1, press: 1 }); let hi = s.y, lo = a.y; for (let i = 0; i < 40; i++) { run(s, 1, { jump: 1 }); run(a, 1); hi = Math.min(hi, s.y); lo = Math.min(lo, a.y) } ok('långt tryck hoppar högre än kort', hi < lo - 15) }
{ const s = S.create(), y = s.y; run(s, 1, { jump: 1, press: 1 }); let hi = s.y, k = 1; while (!s.ground && k < 90) { run(s, 1, { jump: 1 }); hi = Math.min(hi, s.y); k++ } ok(`fullt hopp är 49–50 pixlar högt och tar under 0,65 s (${(y - hi).toFixed(1)} px, ${(k / 60).toFixed(2)} s)`, y - hi > 49 && y - hi < 50.2 && k < 39) }
{ const s = S.create(); s.x = 740; s.y = 130; s.ground = false; run(s, 60); const y = s.y, on = s.ground; run(s, 20, { d: 1 }); ok('linan bär, och nedåt släpper taget', on && s.y > y + 8) }
{ const s = S.create(); S.step(s, no); const x0 = S.liftX(s.frame); s.x = x0 + 20; s.y = 150; s.ground = false; run(s, 40); const d = s.x - S.liftX(s.frame); run(s, 120); ok('hissen tar med sig katten', s.ground && Math.abs(s.x - S.liftX(s.frame) - d) < 1) }
{ const s = S.create(), v = []; for (const rush of [0, 1]) { s.x = 3245; s.y = 70; s.vx = 0; run(s, 42, { r: 1, rush }); v.push(Math.round(s.vx)) } ok(`rusning går fortare än vanlig fart (${v[1]} mot ${v[0]})`, v[1] > 200 && v[0] === 135) }
{ const s = S.create(); s.x = 210; run(s, 30, { d: 1, r: 1 }); const v = s.vx, ev = run(s, 1, { r: 1 }); let hi = s.y; for (let i = 0; i < 50; i++) { run(s, 1); hi = Math.min(hi, s.y) } ok(`smyga går sakta och släpp ger språng (${(205 - hi).toFixed(1)} px högt)`, v <= 40 && ev.includes('leap') && 205 - hi > 82 && 205 - hi < 92) }
{ const s = S.create(); run(s, 8, { d: 1 }); ok('kort tryck nedåt ger inget språng', !run(s, 5).includes('leap') && s.ground) }
{ const s = S.create(); s.x = 3216; s.y = 180; run(s, 1, { r: 1, jump: 1, press: 1 }); run(s, 110, { r: 1, jump: 1 }); ok('katten klättrar uppför brandmuren', s.ground && s.y === 70) }
{ const s = S.create(); s.x = 3216; s.y = 290; s.vy = 0; s.ground = false; const ev = run(s, 300, { r: 1 }); ok('orken tar slut så att katten glider ned', ev.includes('grab') && ev.includes('fall')) }
{ const s = S.create(); s.x = 1748; s.y = 230; s.ground = false; run(s, 20, { r: 1 }); const ev = run(s, 1, { r: 1, jump: 1, press: 1 }), x = s.x; run(s, 10, { jump: 1 }); ok('vägghopp slungar katten bort från väggen', ev.includes('walljump') && s.x < x - 15) }
{ const s = S.create(); s.x = 3997; s.y = 160; s.ground = false; run(s, 14, { r: 1 }); ok('klorna fäster inte i slät vägg', !s.climb && s.vy > 200) }
{ const s = S.create(); s.x = 290; const ev = []; for (let i = 0; i < 5; i++) { ev.push(...run(s, 1, { paw: 1 }), ...run(s, 24)) } ok('fem tasslag slår sönder lådtornet', ev.filter(e => e === 'crate:0').length === 4 && ev.includes('open:0')); run(s, 40, { r: 1 }); ok('fisken i lådan går att ta', s.got[L.fish.findIndex(f => f[2] === 0)]) }
{ const s = S.create(); s.x = s.crows[0].x - 26; s.y = 120; const ev = [...run(s, 1, { paw: 1 }), ...run(s, 12)]; ok('tassen jagar bort skatan från sidan', ev.includes('swat:0') && s.hearts === 3) }
{ const s = S.create(); s.x = 1240; s.y = 120; ok('skator flyger över en katt som trycker sig', !run(s, 400, { d: 1 }).includes('hurt')) }
{ const s = S.create(), p = L.loose[0]; s.x = p.x + 22; s.y = p.y - 5; s.ground = false; const ev = run(s, 50); ok('lös planka rasar under katten', ev.includes('loose:0') && ev.includes('drop:0') && s.y > p.y + 5); run(s, 160); ok('plankorna är tillbaka när katten börjar om', s.loose.every(v => v === 0)) }
{ const s = S.create(); s.x = 392; s.y = 185; s.vy = 200; s.vx = 135; s.ground = false; const ev = run(s, 40, { r: 1 }); ok('kanthugg räddar katten som nästan når takkanten', ev.includes('ledge') && s.ground && s.y === 195) }
{ const s = S.create(); s.x = 392; s.y = 215; s.vy = 200; s.vx = 135; s.ground = false; ok('för lågt ger inget kanthugg', !run(s, 60, { r: 1 }).includes('ledge')) }
{ const s = S.create(); s.x = 296 - 40; s.y = 186; s.ground = false; s.crates[0] = 1; ok('lådor ger inget kanthugg', !run(s, 60, { r: 1 }).includes('ledge')) }
{ const s = S.create(); s.x = 3000; s.y = 180; s.crows[2].x = 3165; run(s, 34, { r: 1, rush: 1 }); s.crows[2].x = s.x + 60; const x = s.x, ev = run(s, 36, { r: 1, d: 1 }); ok(`glid i full fart bär ${Math.round(s.x - x)} px och sopar undan skatan`, s.x - x > 70 && ev.includes('swat:2') && s.hearts === 3) }
{ const hi = [0, 1].map(jump => { const s = S.create(); s.x = s.crows[0].x; s.y = 80; s.vy = 60; s.ground = false; let t = 0, m = 999; for (let i = 0; i < 60; i++) { if (run(s, 1, { jump }).includes('stomp:0')) t = 1; if (t) m = Math.min(m, s.y) } return m }); ok(`håll hopp på skatan ger högre studs (${Math.round(hi[0] - hi[1])} px)`, hi[0] - hi[1] > 15) }
{ const s = S.create(); s.hearts = 2; s.snack = S.P.snack - 1; s.x = L.fish[0][0]; const ev = run(s, 2); ok('var tolfte fisk ger tillbaka ett hjärta', ev.includes('heart') && s.hearts === 3 && s.snack === 0) }
all.then(() => { const way = res.filter(x => !x.no), got = new Set(way.flatMap(x => x.fish)), miss = L.fish.map((f, i) => i).filter(i => !got.has(i));
  for (const x of res) console.log(`${x.no ? 'utan ' + NAME[x.no] : 'alla tekniker'} ${x.from}-${x.to}: ${x.states} lägen, ${x.sec.toFixed(1)} s, längst x ${x.far}${x.cut ? ' (AVBRUTEN)' : ''}`);
  for (const x of way) ok(`från ${x.from} går det att nå ${x.to}` + (x.goal ? ` (${(x.goal / 60).toFixed(1)} s)` : ''), x.goal !== null);
  ok(`alla ${L.fish.length} fiskar nås` + (miss.length ? ', saknar ' + miss.map(i => `#${i} (${L.fish[i]})`).join(' ') : ''), !miss.length);
  const au = new Set(way.flatMap(x => x.gold)); ok(`alla ${L.gold.length} guldfiskar nås (${[...au].sort()})`, au.size === L.gold.length);
  for (const x of res.filter(x => x.no)) ok(`utan ${NAME[x.no]} hittas ingen väg förbi x ${x.to}`, x.goal === null && !x.cut); process.exitCode = bad ? 1 : 0 });
