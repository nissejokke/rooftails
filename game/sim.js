// Spelets regler: rörelse, kollision, fiskar, skator. makeSim(bana) ger reglerna för en bana. Ingen grafik här, så allt går att testa i Node.
// Ett steg = 1/60 sekund.
const makeSim = L => {
  const DT = 1 / 60, HW = 6, HH = 20, LOW = 11; // kattens halva bredd, höjd och höjd när den trycker sig
  const P = { run: 135, acc: 760, airAcc: 560, fric: 950, gUp: 820, gJump: 992, gCut: 2300, gDown: 1160, jump: 322, maxFall: 330, coyote: 6, buffer: 7, bounce: 410,
    rush: 240, rushAcc: 420, slip: 520, sneak: 40, charge: 20, leap: 385, climb: 70, grip: 78, slide: 55, wallX: 150, wallY: 300, paw: 18, looseT: 36, looseBack: 170, ledge: 12, glide: 260, stompHi: 330, snack: 12, birdBack: 150, flut: 45, flap: 75, wind: 150, sink: .42,
    gust: 150, gustAir: 100, gustT: 260, gustWarn: 134, gustBlow: 188, train: 400 }; // fartvind: takt, när den förvarnar och när den blåser. train: tågets fart i pixlar per sekund
  const bases = [...L.roofs, ...L.streets], roofAt = x => bases.find(r => x >= r.x && x < r.x + r.w), footOf = o => o.y !== undefined ? o.y : roofAt(o.x).y; // footOf: där något står. I tornet finns flera våningar på samma x, så där anges y
  if (L.storm) Object.assign(P, { gustT: 240, gustWarn: 118, gustBlow: 172 });
  const floorAt = x => L.low && x > L.low[0] && x < L.low[1] ? L.h : L.base || L.h; // nedersta synliga raden: under den har katten ramlat

  const solids = [], surfs = [], vents = [];
  for (const r of L.streets) solids.push({ x: r.x - 2, y: r.y, w: r.w + 4, h: r.t || 999 });
  for (const b of L.boats) { surfs.push({ type: 'boat', x0: b.x - 3, x1: b.x + b.w + 3, f: () => b.y }); solids.push({ x: b.x + b.cab[0], y: b.y - b.cab[2], w: b.cab[1], h: b.cab[2] }) }
  const buoys = L.buoys.map((b, i) => { const f = { type: 'buoy', id: i, x0: b.x - 4, x1: b.x + 32, yy: b.y, f: () => f.yy }; surfs.push(f); return f });
  const swingAt = (q, f) => { const u = .5 - .5 * Math.cos(f * DT / q.period * Math.PI * 2); return [q.x0 + (q.x1 - q.x0 - q.w) * u, q.y - q.arc * (2 * u - 1) ** 2] };
  const swings = L.swings.map((q, i) => { const f = { type: 'swing', id: i, x0: 0, x1: 0, yy: q.y, f: () => f.yy }; surfs.push(f); return f });
  const firm = f => f.type === 'gable' || f.type === 'boat'; // här kan katten trycka sig och ta språng
  for (const r of L.roofs) solids.push({ x: r.x - 2, y: r.y, w: r.w + 4, h: 999, brick: r.brick });
  for (const s of L.stacks) solids.push({ x: s.x - 3, y: s.y, w: s.w + 6, h: 999, brick: 1 });
  for (const c of L.chimneys) { const y = roofAt(c.x).y; solids.push({ x: c.x - 3, y: y - c.h, w: c.w + 6, h: c.h, brick: 1 }); if (c.vent) vents.push({ x: c.x, w: c.w, y: y - c.h }) }
  for (const c of L.cans) solids.push({ x: c.x, y: roofAt(c.x).y - c.h, w: c.w, h: c.h });
  const lows = L.lows.map(q => { const b = { x: q.x, y: q.y, w: q.w, h: q.h }; solids.push(b); return b }); // låga passager
  const boxes = L.crates.map(c => { const b = { x: c.x, y: 0, w: 20, h: 0, box: 1, base: roofAt(c.x).y }; solids.push(b); return b });
  for (const d of L.dormers) { const e = roofAt(d.x).y - 30; solids.push({ x: d.x, y: e, w: 54, h: 30 }); surfs.push({ type: 'gable', x0: d.x - 7, x1: d.x + 61, f: x => e - Math.max(0, 24 * (1 - Math.abs(x - d.x - 27) / 34)) }) }
  for (const p of L.planks) surfs.push({ type: 'plank', x0: p.x - 3, x1: p.x + p.w + 3, f: () => p.y });
  for (const p of L.balconies) surfs.push({ type: 'plank', x0: p.x - 3, x1: p.x + p.w + 3, f: () => p.y });
  for (const p of L.fences) { const y = roofAt(p.x).y - p.h; surfs.push({ type: 'plank', x0: p.x - 3, x1: p.x + p.w + 3, f: () => y }) }
  L.bouncers.forEach((b, i) => { const y = roofAt(b.x).y - 23; surfs.push({ type: 'bounce', id: i, x0: b.x - 4, x1: b.x + 44, f: () => y }) });
  L.ropes.forEach((r, i) => { r.at = x => { const u = (x - r.x0) / (r.x1 - r.x0); return r.y0 + (r.y1 - r.y0) * u + r.sag * Math.sin(Math.PI * u) }; surfs.push({ type: 'rope', id: i, x0: r.x0, x1: r.x1, f: r.at }) });
  for (const t of L.towers) { for (const x of [t.x, t.x + t.w - t.wall]) solids.push({ x, y: t.y + 22, w: t.wall, h: t.foot - t.y - 22, brick: 1 }); solids.push({ x: t.x - 4, y: t.y, w: t.w + 8, h: 22 }) }
  for (const b of L.blocks) solids.push({ x: b.x, y: b.y, w: b.w, h: b.h, brick: b.brick });
  // urverket. Allt utom loden är rena funktioner av bildrutan f
  const gears = L.gears.map((q, i) => { const f = { type: 'gear', id: i, x0: q.x - q.r * .75, x1: q.x + q.r * .75, f: x => q.y - Math.sqrt(Math.max(0, q.r * q.r - (x - q.x) ** 2)) }; surfs.push(f); return f });
  const lods = L.lods.flatMap((q, i) => [q.a, q.b].map((x, k) => { const f = { type: 'lod', id: i, side: k ? -1 : 1, x0: x - 3, x1: x + q.w + 3, yy: q.y, f: () => f.yy }; surfs.push(f); return f }));
  const pendAt = (q, f) => { const a = q.amp * Math.cos(f / q.period * Math.PI * 2); return [q.x + Math.sin(a) * q.len, q.y + Math.cos(a) * q.len, a] };
  const TICKS = [0, 1, 2, 3, 4, 5, 6, 6, 3, 0], handAt = f => { const n = f % 480, i = Math.floor(n / 48), a = TICKS[(i + 9) % 10], b = TICKS[i], u = Math.min(1, n % 48 / 7); return (a + (b - a) * u) * Math.PI / 30 }; // visaren hoppar ett steg i taget upp till 36 grader och faller tillbaka
  let handA = 0; const hand = L.hand && { type: 'hand', x0: 0, x1: 0, f: x => L.hand.y - (L.hand.x - x) * Math.tan(handA) }; if (hand) surfs.push(hand);
  const stoneAt = (i, f) => { const q = L.rubble[i], u = (f + 480 - i * 160) % 480; if (u < 42) return { warn: 1, u }; const t = (u - 42) / 60, y = q.y0 + 260 * t * t; return y > q.y1 ? null : { y } }; // klockslag, damm, sten
  const rodAt = (q, f) => { const u = (f + q.ph) % 240; return u < 156 ? 0 : u < 228 ? 1 : 2 }; // 0 lugnt, 1 det gnistrar, 2 blixten slår ner
  const loose = L.loose.map((p, i) => { const f = { type: 'loose', id: i, x0: p.x - 3, x1: p.x + 47, f: () => p.y }; surfs.push(f); return f });
  const liftX = f => { const l = L.lift; if (!l) return 0; return l.x0 + (l.x1 - l.x0 - l.w) * (.5 - .5 * Math.cos(f * DT / l.period * Math.PI * 2)) };
  if (L.lift) surfs.push({ type: 'lift', x0: 0, x1: 0, f: () => L.lift.y });

  // 0 lugnt, 1 vindstruten reser sig, 2 det blåser
  const gustOf = (x, y) => L.gusts.find(q => x > q.x0 && x < q.x1 && (q.y0 === undefined || y === undefined || y > q.y0 && y < q.y1));
  const gustAt = (x, f, y) => { if (!gustOf(x, y)) return 0; const u = f % P.gustT; return u < P.gustWarn ? 0 : u < P.gustBlow ? 1 : 2 };
  const TUN = 640, tunnelX = (i, t) => L.tunnels[i].x + (L.tunnels[i].lead || TUN) - P.train * t / 60; // tunnelns mynning, t steg efter att den satts igång
  const SP = { w: 38, y0: 210, y1: 224 }, spoutX = s => s.spx - P.train * s.sp / 60; // vattentornets arm: för låg att krypa under, lagom att hoppa över
  const inside = s => L.tunnels.find((q, i) => { if (!s.tun[i] || s.tun[i] >= 300) return false; const f = tunnelX(i, s.tun[i]); return s.x > f && s.x < f + q.len });

  // climb: 1 klättrar, 2 glider. grip: ork kvar. wc/ws: nyss vid vägg och på vilken sida. wj: sida för senaste vägghoppet. duck: hur länge katten tryckt sig
  const MOVE = { climb: 0, grip: P.grip, wc: 0, ws: 0, wj: 0, lock: 0, duck: 0, dp: false, paw: 0, hit: false, flap: P.flap, flut: 0, grab: 0, dark: 0 };
  const create = () => ({ frame: 0, time: 0, x: L.start.x, y: L.start.y, vx: 0, vy: 0, face: 1, ground: true, on: -1, coyote: 0, buf: 0, cut: false, air: 0, drop: 0, inv: 0, stun: 0, hearts: 3, cp: -1, got: L.fish.map(() => false), crows: L.crows.map((c, i) => ({ x: c.x0 + (c.x1 - c.x0) * .5, dir: i % 2 ? 1 : -1, away: 0, y: c.y, vy: 0 })), crates: L.crates.map(c => c.n), loose: L.loose.map(() => 0), gold: L.gold.map(() => false), birds: L.birds.map(() => 0), sink: L.buoys.map(() => 0), tun: L.tunnels.map(() => 0), sp: 0, spx: 0, spn: 0, lod: L.lods.map(() => 0), bell: 0, snack: 0, ...MOVE, won: false, ev: [] });
  const respawn = s => { const c = s.cp < 0 ? L.start : { x: L.lanterns[s.cp].x, y: footOf(L.lanterns[s.cp]) }; Object.assign(s, { x: c.x, y: c.y, vx: 0, vy: 0, ground: true, on: -1, inv: 90, stun: 0, face: 1, buf: 0, drop: 0, ...MOVE }); s.loose.fill(0); s.birds.fill(0); s.sink.fill(0); s.tun.fill(0); s.lod.fill(0); s.sp = 0 };
  const hurt = (s, dir) => { s.hearts--; s.ev.push('hurt'); if (s.hearts <= 0) { s.hearts = 3; s.ev.push('retry'); respawn(s); return } s.inv = 90; s.stun = 16; s.vx = dir * 120; s.vy = -187; s.ground = false; s.cut = true; s.duck = 0; s.climb = 0; s.wc = 0 };

  // inp: { l, r, d, rush, jump (hålls), press, paw (nytt tryck detta steg) }. opt.no stänger av en teknik, för testerna
  function step(s, inp, opt = {}) {
    s.ev.length = 0; if (s.won) { s.vx = 0; return s }
    s.frame++; s.time += DT; let ldx = 0; if (L.lift) { const lx = liftX(s.frame), lift = surfs[surfs.length - 1]; ldx = lx - liftX(s.frame - 1); lift.x0 = lx - 3; lift.x1 = lx + L.lift.w + 3 }
    if (s.inv) s.inv--; if (s.stun) s.stun--; if (s.drop) s.drop--; if (s.lock) s.lock--; if (s.wc) s.wc--;
    swings.forEach((f, i) => { const q = L.swings[i], a = swingAt(q, s.frame); if (s.ground && s.on >= 0 && surfs[s.on] === f) ldx = a[0] - swingAt(q, s.frame - 1)[0]; f.x0 = a[0] - 3; f.x1 = a[0] + q.w + 3; f.yy = a[1] });
    buoys.forEach((f, i) => { const on = s.ground && s.on >= 0 && surfs[s.on] === f; s.sink[i] = Math.max(0, s.sink[i] + (on ? P.sink : -.6)); f.yy = L.buoys[i].y + s.sink[i] });
    const stand = s.ground && s.on >= 0 ? surfs[s.on] : null; if (stand && stand.type === 'gear') { const q = L.gears[stand.id]; ldx = q.v * DT * (q.y - stand.f(s.x)) / q.r }
    L.lods.forEach((q, i) => { const k = stand && stand.type === 'lod' && stand.id === i ? stand.side : 0; s.lod[i] = k ? Math.max(-q.d, Math.min(q.d, s.lod[i] + k * .8)) : Math.abs(s.lod[i]) < .25 ? 0 : s.lod[i] - Math.sign(s.lod[i]) * .25 }); for (const f of lods) f.yy = L.lods[f.id].y + f.side * s.lod[f.id];
    if (hand) { handA = handAt(s.frame); hand.x0 = L.hand.x - L.hand.len * Math.cos(handA); hand.x1 = L.hand.x + L.hand.tail; if (s.frame % 48 === 0 && s.y < 640) s.ev.push('tick') }
    boxes.forEach((b, i) => { b.h = 20 * s.crates[i]; b.y = b.base - b.h });
    loose.forEach((f, i) => { const T = L.loose[i].t || P.looseT; if (s.loose[i] && ++s.loose[i] > P.looseBack) s.loose[i] = 0; if (s.loose[i] === T) s.ev.push('drop:' + i); f.x1 = s.loose[i] >= T ? f.x0 - 1 : f.x0 + 50 }); if (s.bell) s.bell--;
    s.birds.forEach((t, i) => { if (t) s.birds[i] = t >= P.birdBack ? 0 : t + 1 });
    // tunnel: den som inte ligger ner när mynningen kommer slår i
    L.tunnels.forEach((q, i) => { if (s.tun[i]) { if (s.tun[i] < 300) s.tun[i]++ } else if (s.x > q.x && s.x < q.x + 300) { s.tun[i] = 1; s.ev.push('tunnel:' + i) } });
    // vattentorn: kommer aldrig samtidigt som en tunnel eller så att armen är framme när det blåser
    if (s.sp) { if (++s.sp > 330) s.sp = 0 } else if (!opt.noCrows && s.ground && s.tun.every(t => !t || t > 200)) { const q = L.spouts.find(q => s.x > q.x0 && s.x < q.x1), u = s.frame % P.gustT; if (q && (u <= P.gustBlow - 28 - q.lead * .15 || u >= P.gustT + 2 - q.lead * .094 || !L.gusts.some(w => s.x < w.x1 && s.x + 240 > w.x0))) { s.sp = 1; s.spx = s.x + q.lead; s.spn++; s.ev.push('spout:' + s.spn) } }
    const cave = inside(s); if (cave && !s.dark) { s.dark = 1; if (s.y - (s.duck ? LOW : HH) < cave.y) { s.y = Math.max(s.y, cave.y + LOW); s.vy = Math.max(0, s.vy); s.vx = 0; if (!s.inv) { s.hearts--; s.ev.push('hurt', 'bonk'); if (s.hearts <= 0) { s.hearts = 3; s.ev.push('retry'); respawn(s) } else s.inv = 90 } } } else if (!cave) s.dark = 0;
    const tight = !!inside(s) && s.y - HH < cave.y && s.y - LOW >= cave.y - .01 || lows.some(b => s.x + HW > b.x && s.x - HW < b.x + b.w && s.y - HH < b.y + b.h && s.y - LOW >= b.y + b.h - .01); // för lågt för att resa sig
    const dir = s.stun ? 0 : s.lock ? -s.ws : (inp.r ? 1 : 0) - (inp.l ? 1 : 0), v0 = Math.abs(s.vx);
    // smyga: nytt tryck nedåt på fast underlag. Släpp efter en stund så blir det språng
    const flat = s.duck, low = s.ground && !s.stun && (inp.d && (s.duck || !s.dp) || tight) && (s.on < 0 || firm(surfs[s.on]) || surfs[s.on].type === 'loose' && (s.duck || tight || v0 > 90)), charged = s.duck >= P.charge && opt.no !== 'leap'; let leap = charged && s.ground && !s.stun && !tight && (!inp.d || inp.press); s.duck = low && !leap ? tight && !inp.d ? 1 : v0 > 90 ? Math.min(s.duck + 1, 2) : s.duck + 1 : 0; /* språnget laddas bara när katten smyger, inte i ett glid */ s.dp = !!inp.d; if (s.duck === P.charge && opt.no !== 'leap') s.ev.push('ready'); if (s.duck === 1 && !flat && v0 > 150) s.ev.push('glide');
    const gust = gustAt(s.x, s.frame, s.y), hear = gust || L.storm && gustAt(s.x, s.frame, s.y - 20); if (hear && s.frame % P.gustT === (hear === 1 ? P.gustWarn : P.gustBlow)) s.ev.push(hear === 1 ? 'whistle' : 'gust'); /* den som står i lä strax under vinden hör den också */ if (hear === 2 && s.duck) s.grab = 1; if (!s.duck) s.grab = 0; else if (s.grab) s.duck = Math.min(s.duck, 2); // den som håller fast laddar inget språng
    const blow = gust === 2 && !(s.ground && s.duck) ? s.ground ? P.gust : P.gustAir : 0;
    const top = s.duck ? P.sneak : !s.ground ? Math.max(P.run, v0) : inp.rush && opt.no !== 'rush' ? P.rush : P.run;
    if (dir) { s.face = dir; const back = Math.sign(s.vx) === -dir, a = (!s.ground ? P.airAcc : v0 >= P.run && !back ? P.rushAcc : P.acc) * (back ? 1.8 : 1); let v = s.vx + dir * a * DT; if (Math.abs(v) > top) v = Math.sign(v) * (v0 > top ? Math.max(top, v0 - (!s.duck ? P.slip : v0 > 90 && opt.no !== 'glide' ? P.glide : P.fric) * DT) : top); s.vx = v }
    else if (!s.stun) { const f = (s.duck && v0 > 90 && opt.no !== 'glide' ? P.glide : v0 > P.run && s.ground ? P.slip : P.fric) * (s.ground ? 1 : .35) * DT; s.vx = v0 <= f ? 0 : s.vx - Math.sign(s.vx) * f }
    if (inp.press) s.buf = P.buffer; else if (s.buf) s.buf--;
    s.coyote = s.ground ? P.coyote : Math.max(0, s.coyote - 1);
    if (s.ground && inp.d && s.on >= 0 && surfs[s.on].type !== 'bounce' && surfs[s.on].type !== 'buoy' && !firm(surfs[s.on]) && !(s.duck && surfs[s.on].type === 'loose')) { s.drop = 12; s.ground = false; s.on = -1; s.coyote = 0; s.y += 2 }
    let jumped = false;
    if (leap) { s.vy = -P.leap; s.vx = dir * P.run; s.boost = true; s.buf = 0; s.coyote = 0; s.ground = false; s.on = -1; s.cut = false; jumped = true; s.ev.push('leap') }
    else if (s.buf && s.coyote && !s.stun && !tight) { s.vy = -P.jump; s.buf = 0; s.coyote = 0; s.ground = false; s.on = -1; s.cut = false; jumped = true; s.ev.push('jump') }
    else if (s.buf && s.wc && !s.ground && !s.stun && s.wj !== s.ws) { s.vy = -P.wallY; s.vx = -s.ws * P.wallX; s.face = -s.ws; s.wj = s.ws; s.wc = 0; s.lock = 9; s.buf = 0; s.cut = false; s.boost = false; jumped = true; s.ev.push('walljump') }
    if (!s.ground) { if (s.vy < 0 && !inp.jump) s.cut = true; const g = s.vy < 0 ? (s.boost ? P.gUp : s.cut ? P.gCut : P.gJump) : P.gDown; s.vy = Math.min(P.maxFall, s.vy + g * DT); if (s.vy >= 0) s.boost = false }
    // fladdra: ungen bromsar fallet så länge hoppet hålls och orken räcker. I en uppvind bär det uppåt
    const flew = s.flut; s.flut = 0;
    if (L.chick && !s.ground && inp.jump && !s.stun && !s.climb && opt.no !== 'flutter') { const w = L.winds.some(w => s.x > w.x && s.x < w.x + w.w && s.y > w.y1 && s.y < w.y0);
      if (w) { s.flut = 2; s.flap = P.flap; if (s.vy > -P.wind) { s.vy = Math.max(-P.wind, s.vy - 1700 * DT); if (s.vy < 0) s.boost = true } } else if (s.vy > P.flut - 20 && s.flap > 0) { s.flut = 1; s.flap--; s.vy = Math.max(P.flut, s.vy - 2600 * DT) }
      if (s.flut && !flew) s.ev.push('flap') }
    for (const v of vents) if (s.x > v.x - 2 && s.x < v.x + v.w + 2 && s.y <= v.y + 2 && s.y > v.y - 100) { if (s.ground) { s.ground = false; s.on = -1; s.ev.push('vent') } s.boost = true; s.vy = Math.max(-215, Math.min(s.vy, 60) - (P.gUp + 900) * DT) }
    // sidled
    const hh = tight || s.duck ? LOW : HH, px = s.x, py = s.y, was = s.ground, on = s.on; let wall = 0, lip = null; if (was && on >= 0 && (surfs[on].type === 'lift' || surfs[on].type === 'swing' || surfs[on].type === 'gear')) s.x += ldx;
    s.x += (s.vx + blow * ((blow && gustOf(s.x, s.y) || 0).dir || -1)) * DT; s.x = Math.max(8, Math.min(L.w - 10, s.x));
    for (const b of solids) if (s.x + HW > b.x && s.x - HW < b.x + b.w && s.y > b.y + .01 && s.y - hh < b.y + b.h) { if (b.brick && dir && (px <= b.x ? 1 : px >= b.x + b.w ? -1 : 0) === dir) wall = dir; if (!b.box && dir && (dir > 0 ? px <= b.x : px >= b.x + b.w) && s.y - b.y <= P.ledge) lip = b; if (px <= b.x) s.x = b.x - HW; else if (px >= b.x + b.w) s.x = b.x + b.w + HW; else s.x = px < b.x + b.w / 2 ? b.x - HW : b.x + b.w + HW; s.vx = 0 }
    // klättra: håll mot tegel i luften. Orken räcker en stund, sedan glider katten
    const clung = s.climb; s.climb = 0;
    if (wall && !was && !jumped && !s.stun && !s.lock && opt.no !== 'climb') { s.wc = 6; s.ws = wall; if (s.vy > -P.climb && !s.boost) { if (s.grip > 0 && !inp.d) { s.grip--; s.vy = -P.climb; s.climb = 1 } else { s.vy = Math.min(s.vy, P.slide); s.climb = 2 } s.cut = true; if (!clung) s.ev.push('grab') } }
    // kanthugg: fattas bara några pixlar häver sig katten upp över kanten
    if (lip && opt.no !== 'ledge' && !was && !jumped && !s.stun && !inp.d && s.vy >= 0) { s.vy = -Math.sqrt(2 * P.gUp * (s.y - lip.y + 5)); s.boost = true; s.climb = 0; s.ev.push('ledge') }
    // höjdled
    const fall = Math.max(0, s.vy); s.ground = false; s.on = -1; let ny = was && !jumped ? s.y : s.y + s.vy * DT;
    if (!was || jumped) for (const b of solids) if (s.x + HW > b.x && s.x - HW < b.x + b.w) { if (s.vy >= 0 && py <= b.y + .01 && ny >= b.y) { ny = b.y; s.ground = true } else if (s.vy < 0 && py - hh >= b.y + b.h - .01 && ny - hh < b.y + b.h) { ny = b.y + b.h + hh; s.vy = 0 } }
    if (was && !jumped) for (const b of solids) if (s.x + HW > b.x && s.x - HW < b.x + b.w && Math.abs(s.y - b.y) < .5) s.ground = true;
    if (s.vy >= 0 && !jumped) for (let i = 0; i < surfs.length; i++) { const f = surfs[i]; if (s.x < f.x0 || s.x > f.x1 || (s.drop && !firm(f))) continue; const y1 = f.f(s.x), y0 = f.f(Math.max(f.x0, Math.min(f.x1, px)));
      if ((was && on === i) || (was && (firm(f) || f.type === 'loose') && Math.abs(s.y - y1) < 4) || (!was && py <= y0 + (f.type === 'swing' ? 3 : f.type === 'hand' ? 5 : 1.5) && ny >= y1)) { if (f.type === 'bounce') { s.vy = -P.bounce; s.boost = true; s.cut = false; s.ground = false; s.on = -1; ny = y1; s.ev.push('bounce:' + f.id); break } if (!s.ground || y1 <= ny) { ny = y1; s.ground = true; s.on = i } } }
    s.y = ny; if (s.ground) { if (!was && fall > 60) s.ev.push(fall > 250 ? 'thud' : 'land'); s.vy = 0; s.boost = false; s.air = 0; s.flap = P.flap; s.grip = P.grip; s.wj = 0; s.wc = 0; s.climb = 0 } else s.air++;
    if (s.ground && s.on >= 0 && surfs[s.on].type === 'loose' && !s.loose[surfs[s.on].id]) { s.loose[surfs[s.on].id] = 1; s.ev.push('loose:' + surfs[s.on].id) }
    // tasslag: träffar en skata eller en låda framför nosen
    if (inp.paw && !s.paw && !s.stun && !s.climb && opt.no !== 'paw') { s.paw = P.paw; s.hit = false; s.ev.push('paw') } else if (s.paw) s.paw--;
    if (!s.hit && s.paw > 7 && s.paw < 16) { const hx = s.x + s.face * 15;
      if (!opt.noCrows) s.crows.forEach((c, i) => { if (!s.hit && !c.away && Math.abs(c.x - hx) < 19 && Math.abs(c.y - s.y + 10) < 20) { c.away = 1; c.dir = s.face; s.hit = true; s.ev.push('swat:' + i) } });
      boxes.forEach((b, i) => { if (!s.hit && s.crates[i] && Math.abs(b.x + 10 - hx) < 18 && s.y > b.y + 2 && s.y - 14 < b.base) { s.crates[i]--; s.hit = true; s.ev.push((s.crates[i] ? 'crate:' : 'open:') + i) } }) }
    // fiskar, lyktor, mål
    L.fish.forEach((f, i) => { if (!s.got[i] && (f[2] === undefined || !s.crates[f[2]]) && Math.abs(f[0] - s.x) < 13 && Math.abs(f[1] - (s.y - 11)) < 15) { s.got[i] = true; s.snack = Math.min(P.snack, s.snack + 1); s.ev.push('fish:' + i) } });
    if (s.snack >= P.snack && s.hearts < 3) { s.snack = 0; s.hearts++; s.ev.push('heart') }
    L.gold.forEach((f, i) => { if (!s.gold[i] && (f[2] === undefined || !s.crates[f[2]]) && Math.abs(f[0] - s.x) < 13 && Math.abs(f[1] - (s.y - 11)) < 15) { s.gold[i] = true; s.ev.push('gold:' + i) } });
    L.bells.forEach((b, i) => { if (Math.abs(b.x - s.x) < 15 && Math.abs(b.y - (s.y - 14)) < 18) { if (!s.bell) s.ev.push('bell:' + i); s.bell = 40 } });
    L.lanterns.forEach((c, i) => { if (i > s.cp && Math.abs(c.x - s.x) < 14 && Math.abs(s.y - footOf(c)) < 40) { s.cp = i; s.hearts = 3; s.ev.push('lantern:' + i) } });
    if (s.x > L.goalX && s.ground && (L.goalY === undefined || s.y === L.goalY)) { s.won = true; s.vx = 0; s.ev.push('win'); return s }
    // skator på stället: trampa på dem för att studsa vidare
    if (opt.no !== 'stomp') L.birds.forEach((b, i) => { if (!s.birds[i] && s.vy > 30 && Math.abs(b[0] - s.x) < 18 && s.y > b[1] - 6 && s.y < b[1] + 8) { s.birds[i] = 1; s.vy = inp.jump ? -P.stompHi : -260; s.grip = P.grip; s.flap = P.flap; s.wj = 0; s.boost = true; s.ground = false; s.ev.push('hop:' + i) } });
    // skator och igelkottar som går fram och tillbaka. Igelkotten sticks om man hoppar på den
    if (!opt.noCrows) s.crows.forEach((c, i) => { const d = L.crows[i]; if (c.away) { c.away++; if (d.man) { c.up = false; if (c.away > 240) c.away = 0; return } if (d.hog) { c.x += c.dir * Math.max(0, 3.4 - c.away / 30);
        if (!roofAt(c.x)) { c.y += Math.max(1, (c.y - d.y) * .2); if (c.away < 500 && c.y > (L.water || L.h)) { c.away = 500; if (L.water) s.ev.push('splash:' + Math.round(c.x)) } } } else { c.x += c.dir * 2; c.y -= 1.6 } return }
      if (d.man) { // konduktören: luckan skallrar, han tittar upp en stund och försvinner igen
        const u = (s.frame + d.ph) % 300, was = c.up; c.up = u > 195 && !s.tun.some(t => t && t < 260) && !(s.sp && s.sp < 130); c.shake = u > 150 && !c.up; c.dir = s.x < c.x ? -1 : 1; if (u === 151 && Math.abs(s.x - c.x) < 260) s.ev.push('rattle:' + i); if (!c.up) return; const dx = Math.abs(s.x - c.x);
        if (!was) { s.ev.push('hatch:' + i); if (dx < 17 && s.y > d.y && s.y < d.y + 24) { s.vy = -260; s.boost = true; s.ground = false; s.on = -1; return } }
        if (dx < 15 && s.y > d.y - 6 && s.y < d.y + 24) { if (s.vy > 30 && s.y < d.y + 8) { c.away = 1; s.vy = inp.jump ? -P.stompHi : -260; s.grip = P.grip; s.wj = 0; s.boost = true; s.ground = false; s.ev.push('stomp:' + i) } else if (s.duck && Math.abs(s.vx) > 110) { c.away = 1; s.ev.push('swat:' + i) } else if (!s.inv) hurt(s, s.x < c.x ? -1 : 1) } return }
      if (d.gull) { // måsen varnar, dyker förbi där katten är på väg och flyger hem igen
        if (!c.t) { c.x = d.x0 + Math.sin(s.frame / 40) * 10; c.y = d.y + Math.sin(s.frame / 23) * 4; c.dir = s.x < c.x ? -1 : 1; if (Math.abs(s.x - c.x) < 85 && s.y > d.y + 20 && s.y < d.y + 190 && !s.inv) { c.t = 1; s.ev.push('warn:' + i) } }
        else { c.t++; if (c.t === 45) { c.hx = c.x; c.hy = c.y; c.tx = s.x + s.vx * .3; c.ty = s.y - 12; c.dir = c.tx < c.x ? -1 : 1; s.ev.push('dive:' + i) } const u = (c.t - 45) / 80; if (u > 0 && u <= 1) { c.x = c.hx + (c.tx - c.hx) * 2 * u; c.y = c.hy + (c.ty - c.hy) * Math.sin(Math.PI * u) } else if (u > 1) { c.dir = d.x0 < c.x ? -1 : 1; c.x += (d.x0 - c.x) * .04; c.y += (d.y - c.y) * .04; if (c.t > 300) c.t = 0 } } }
      else c.x += c.dir * (d.hog ? 20 : 42) * DT; if (!d.gull) { if (c.x > d.x1) c.dir = -1; if (c.x < d.x0) c.dir = 1; c.y = d.hog ? d.y : d.y + Math.sin((s.frame + i * 40) / 14) * 4 }
      if (s.duck && Math.abs(s.vx) > 110 && Math.abs(c.x - s.x) < 22 && Math.abs(c.y - s.y + 12) < 18) { c.away = 1; c.dir = Math.sign(s.vx); s.ev.push('swat:' + i); return }
      if (Math.abs(c.x - s.x) < 13 && s.y > c.y - 6 && s.y - (s.duck ? 6 : HH) < c.y + 5) { if (!d.hog && s.vy > 30 && s.y < c.y + 5) { c.away = 1; s.vy = inp.jump ? -P.stompHi : -260; s.grip = P.grip; s.flap = P.flap; s.wj = 0; s.boost = true; s.ground = false; s.ev.push('stomp:' + i) } else if (!s.inv) hurt(s, s.x < c.x ? -1 : 1) } });
    if (s.sp && !s.inv) { const x = spoutX(s); if (s.x + HW > x && s.x - HW < x + SP.w && s.y > SP.y0 + 4 && s.y - (s.duck ? LOW : HH) < SP.y1) { s.ev.push('bonk', 'douse'); hurt(s, -1) } }
    if (L.storm) { const h = s.duck ? LOW : HH;
      L.rods.forEach((q, i) => { const k = rodAt(q, s.frame), near = Math.abs(s.x - q.x) < 420 && Math.abs(s.y - q.y) < 420; if (near && rodAt(q, s.frame - 1) !== k) { if (k === 1) s.ev.push('spark:' + i); if (k === 2) s.ev.push('bolt:' + i) } if (k === 2 && !s.inv && Math.abs(s.x - q.x) < q.r + HW && s.y > q.y - q.h && s.y - h < q.y + 4) { s.ev.push('zap'); hurt(s, s.x < q.x ? -1 : 1) } });
      if (!s.inv) for (const q of L.pends) { const [x, y] = pendAt(q, s.frame), dx = Math.max(0, Math.abs(s.x - x) - HW), dy = Math.max(0, y - s.y, s.y - h - y); if (dx * dx + dy * dy < q.r * q.r) { s.ev.push('bonk'); hurt(s, s.x < x ? -1 : 1) } }
      if (s.y < 560 && s.x > L.tower.x0 && s.x < L.tower.x1) { if (s.frame % 160 === 0) s.ev.push('strike'); L.rubble.forEach((q, i) => { const k = stoneAt(i, s.frame); if (k && !k.warn && !s.inv && Math.abs(s.x - q.x) < HW + 7 && s.y > k.y - 7 && s.y - h < k.y + 7) { s.ev.push('bonk'); hurt(s, s.x < q.x ? -1 : 1) } }) } }
    const fell = L.falls.find(q => s.x > q.x0 && s.x < q.x1 && s.y > q.y);
    if (fell || s.y > (L.water ? L.water + 14 : L.track && s.x < L.stop + 60 ? L.track : floorAt(s.x) + 40)) { if (L.water) s.ev.push('splash:' + Math.round(s.x)); s.hearts--; s.ev.push('fall'); if (s.hearts <= 0) { s.hearts = 3; s.ev.push('retry') } respawn(s) }
    return s;
  }
  // spelar in spökkatten till en lektion: en ruta per steg med läge, pose och nedtryckta knappar
  const record = q => { const s = create(), m = {}, out = []; let j = false, x = false, won = 0; Object.assign(s, { x: q.from, y: roofAt(q.from).y, vx: 0, vy: 0, ground: true, on: -1, face: 1 }); if (q.crow !== undefined) { const c = s.crows[q.crow]; c.x = q.at; c.dir = -1 }
    for (let t = 0; t < 420 && won < 45; t++) { const k = q.go(s, t, m), c = s.crows[q.crow]; step(s, { l: k.l, r: k.r, d: k.d, rush: k.f, jump: k.j, press: k.j && !j, paw: k.x && !x }, { noCrows: q.crow === undefined }); j = k.j; x = k.x; if (won || q.ok(s)) won++;
      out.push({ x: s.x, y: s.y, vx: s.vx, vy: s.vy, face: s.face, ground: s.ground, climb: s.climb, duck: s.duck, paw: s.paw, stun: s.stun, keys: k, crow: c && { x: c.x, y: c.y, dir: c.dir, away: c.away } }) }
    out.ok = won > 0; out.hurt = s.hearts < 3; return out };
  return { record, L, P, step, create, liftX, roofAt, footOf, floorAt, swingAt, pendAt, handAt, stoneAt, rodAt, gustAt, tunnelX, spoutX, vents, surfs, solids };
};
if (typeof module !== 'undefined') module.exports = makeSim;
