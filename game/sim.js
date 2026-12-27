// Spelets regler: rörelse, kollision, fiskar, kråkor. Ingen grafik här, så allt går att testa i Node.
// Ett steg = 1/60 sekund.
const SIM = (() => {
  const L = typeof LEVEL !== 'undefined' ? LEVEL : require('./level.js');
  const DT = 1 / 60, HW = 6, HH = 20; // kattens halva bredd och höjd
  const P = { run: 135, acc: 760, airAcc: 560, fric: 950, gUp: 820, gJump: 992, gCut: 2300, gDown: 1160, jump: 322, maxFall: 330, coyote: 6, buffer: 7, bounce: 410 };
  const roofAt = x => L.roofs.find(r => x >= r.x && x < r.x + r.w);

  const solids = [], surfs = [], vents = [];
  for (const r of L.roofs) solids.push({ x: r.x - 2, y: r.y, w: r.w + 4, h: 999 });
  for (const s of L.stacks) solids.push({ x: s.x - 3, y: s.y, w: s.w + 6, h: 999 });
  for (const c of L.chimneys) { const y = roofAt(c.x).y; solids.push({ x: c.x - 3, y: y - c.h, w: c.w + 6, h: c.h }); if (c.vent) vents.push({ x: c.x, w: c.w, y: y - c.h }) }
  for (const c of L.crates) solids.push({ x: c.x, y: roofAt(c.x).y - 20 * c.n, w: 20, h: 20 * c.n });
  for (const d of L.dormers) { const e = roofAt(d.x).y - 30; solids.push({ x: d.x, y: e, w: 54, h: 30 }); surfs.push({ type: 'gable', x0: d.x - 7, x1: d.x + 61, f: x => e - Math.max(0, 24 * (1 - Math.abs(x - d.x - 27) / 34)) }) }
  for (const p of L.planks) surfs.push({ type: 'plank', x0: p.x - 3, x1: p.x + p.w + 3, f: () => p.y });
  L.bouncers.forEach((b, i) => { const y = roofAt(b.x).y - 23; surfs.push({ type: 'bounce', id: i, x0: b.x - 4, x1: b.x + 44, f: () => y }) });
  L.ropes.forEach((r, i) => { r.at = x => { const u = (x - r.x0) / (r.x1 - r.x0); return r.y0 + (r.y1 - r.y0) * u + r.sag * Math.sin(Math.PI * u) }; surfs.push({ type: 'rope', id: i, x0: r.x0, x1: r.x1, f: r.at }) });
  const liftX = f => { const l = L.lift; return l.x0 + (l.x1 - l.x0 - l.w) * (.5 - .5 * Math.cos(f * DT / l.period * Math.PI * 2)) };
  surfs.push({ type: 'lift', x0: 0, x1: 0, f: () => L.lift.y });

  const create = () => ({ frame: 0, time: 0, x: L.start.x, y: L.start.y, vx: 0, vy: 0, face: 1, ground: true, on: -1, coyote: 0, buf: 0, cut: false, air: 0, drop: 0, inv: 0, stun: 0, hearts: 3, cp: -1, got: L.fish.map(() => false), crows: L.crows.map((c, i) => ({ x: c.x0 + (c.x1 - c.x0) * .5, dir: i % 2 ? 1 : -1, away: 0, y: c.y, vy: 0 })), won: false, ev: [] });
  const respawn = s => { const c = s.cp < 0 ? L.start : { x: L.lanterns[s.cp].x, y: roofAt(L.lanterns[s.cp].x).y }; Object.assign(s, { x: c.x, y: c.y, vx: 0, vy: 0, ground: true, on: -1, inv: 90, stun: 0, face: 1, buf: 0, drop: 0 }) };
  const hurt = (s, dir) => { s.hearts--; s.ev.push('hurt'); if (s.hearts <= 0) { s.hearts = 3; s.ev.push('retry'); respawn(s); return } s.inv = 90; s.stun = 16; s.vx = dir * 120; s.vy = -187; s.ground = false; s.cut = true };

  // inp: { l, r, d, jump (hålls), press (nytt tryck detta steg) }
  function step(s, inp, opt = {}) {
    s.ev.length = 0; if (s.won) { s.vx = 0; return s }
    s.frame++; s.time += DT; const lx = liftX(s.frame), ldx = lx - liftX(s.frame - 1), lift = surfs[surfs.length - 1]; lift.x0 = lx - 3; lift.x1 = lx + L.lift.w + 3;
    if (s.inv) s.inv--; if (s.stun) s.stun--; if (s.drop) s.drop--;
    const dir = s.stun ? 0 : (inp.r ? 1 : 0) - (inp.l ? 1 : 0);
    if (dir) { s.face = dir; const a = (s.ground ? P.acc : P.airAcc) * (Math.sign(s.vx) === -dir ? 1.8 : 1); s.vx += dir * a * DT; if (Math.abs(s.vx) > P.run) s.vx = Math.sign(s.vx) * P.run }
    else if (!s.stun) { const f = P.fric * (s.ground ? 1 : .35) * DT; s.vx = Math.abs(s.vx) <= f ? 0 : s.vx - Math.sign(s.vx) * f }
    if (inp.press) s.buf = P.buffer; else if (s.buf) s.buf--;
    s.coyote = s.ground ? P.coyote : Math.max(0, s.coyote - 1);
    if (s.ground && inp.d && s.on >= 0 && surfs[s.on].type !== 'bounce' && surfs[s.on].type !== 'gable') { s.drop = 12; s.ground = false; s.on = -1; s.coyote = 0; s.y += 2 }
    let jumped = false;
    if (s.buf && s.coyote && !s.stun) { s.vy = -P.jump; s.buf = 0; s.coyote = 0; s.ground = false; s.on = -1; s.cut = false; jumped = true; s.ev.push('jump') }
    if (!s.ground) { if (s.vy < 0 && !inp.jump) s.cut = true; const g = s.vy < 0 ? (s.boost ? P.gUp : s.cut ? P.gCut : P.gJump) : P.gDown; s.vy = Math.min(P.maxFall, s.vy + g * DT); if (s.vy >= 0) s.boost = false }
    for (const v of vents) if (s.x > v.x - 2 && s.x < v.x + v.w + 2 && s.y <= v.y + 2 && s.y > v.y - 100) { if (s.ground) { s.ground = false; s.on = -1; s.ev.push('vent') } s.boost = true; s.vy = Math.max(-215, Math.min(s.vy, 60) - (P.gUp + 900) * DT) }
    // sidled
    const px = s.x, py = s.y, was = s.ground, on = s.on; if (was && on >= 0 && surfs[on].type === 'lift') s.x += ldx;
    s.x += s.vx * DT; s.x = Math.max(8, Math.min(L.w - 10, s.x));
    for (const b of solids) if (s.x + HW > b.x && s.x - HW < b.x + b.w && s.y > b.y + .01 && s.y - HH < b.y + b.h) { if (px <= b.x) s.x = b.x - HW; else if (px >= b.x + b.w) s.x = b.x + b.w + HW; else s.x = px < b.x + b.w / 2 ? b.x - HW : b.x + b.w + HW; s.vx = 0 }
    // höjdled
    const fall = Math.max(0, s.vy); s.ground = false; s.on = -1; let ny = was && !jumped ? s.y : s.y + s.vy * DT;
    if (!was || jumped) for (const b of solids) if (s.x + HW > b.x && s.x - HW < b.x + b.w) { if (s.vy >= 0 && py <= b.y + .01 && ny >= b.y) { ny = b.y; s.ground = true } else if (s.vy < 0 && py - HH >= b.y + b.h && ny - HH < b.y + b.h) { ny = b.y + b.h + HH; s.vy = 0 } }
    if (was && !jumped) for (const b of solids) if (s.x + HW > b.x && s.x - HW < b.x + b.w && Math.abs(s.y - b.y) < .5) s.ground = true;
    if (s.vy >= 0 && !jumped) for (let i = 0; i < surfs.length; i++) { const f = surfs[i]; if (s.x < f.x0 || s.x > f.x1 || (s.drop && f.type !== 'gable')) continue; const y1 = f.f(s.x), y0 = f.f(Math.max(f.x0, Math.min(f.x1, px)));
      if ((was && on === i) || (was && f.type === 'gable' && Math.abs(s.y - y1) < 4) || (!was && py <= y0 + 1.5 && ny >= y1)) { if (f.type === 'bounce') { s.vy = -P.bounce; s.boost = true; s.cut = false; s.ground = false; s.on = -1; ny = y1; s.ev.push('bounce:' + f.id); break } if (!s.ground || y1 <= ny) { ny = y1; s.ground = true; s.on = i } } }
    s.y = ny; if (s.ground) { if (!was && fall > 60) s.ev.push(fall > 250 ? 'thud' : 'land'); s.vy = 0; s.boost = false; s.air = 0 } else s.air++;
    // fiskar, lyktor, mål
    L.fish.forEach((f, i) => { if (!s.got[i] && Math.abs(f[0] - s.x) < 13 && Math.abs(f[1] - (s.y - 11)) < 15) { s.got[i] = true; s.ev.push('fish:' + i) } });
    L.lanterns.forEach((c, i) => { if (i > s.cp && Math.abs(c.x - s.x) < 14 && Math.abs(s.y - roofAt(c.x).y) < 40) { s.cp = i; s.hearts = 3; s.ev.push('lantern:' + i) } });
    if (s.x > L.goalX && s.ground) { s.won = true; s.vx = 0; s.ev.push('win'); return s }
    // kråkor
    if (!opt.noCrows) s.crows.forEach((c, i) => { const d = L.crows[i]; if (c.away) { c.away++; c.x += c.dir * 2; c.y -= 1.6; return }
      c.x += c.dir * 42 * DT; if (c.x > d.x1) c.dir = -1; if (c.x < d.x0) c.dir = 1; c.y = d.y + Math.sin((s.frame + i * 40) / 14) * 4;
      if (Math.abs(c.x - s.x) < 13 && s.y > c.y - 6 && s.y - HH < c.y + 5) { if (s.vy > 30 && s.y < c.y + 5) { c.away = 1; s.vy = -260; s.boost = true; s.ground = false; s.ev.push('stomp:' + i) } else if (!s.inv) hurt(s, s.x < c.x ? -1 : 1) } });
    if (s.y > L.h + 40) { s.hearts--; s.ev.push('fall'); if (s.hearts <= 0) { s.hearts = 3; s.ev.push('retry') } respawn(s) }
    return s;
  }
  return { L, P, step, create, liftX, roofAt, vents, surfs };
})();
if (typeof module !== 'undefined') module.exports = SIM;
