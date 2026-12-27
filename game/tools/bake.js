// Ritar alla spelbilder till ../assets. Kör: node game/tools/bake.js
const path = require('path'), fs = require('fs'), R0 = path.join(__dirname, '../..');
const { Buf, ramp, rng, fbm, hash, clamp, C, lerp, quantize, png, mix } = require(R0 + '/concept/src/lib');
const { cat } = require(R0 + '/concept/src/cat'), st = require(R0 + '/concept/src/styles'), { blob, spr, HEART, FISH } = require(R0 + '/concept/src/util');
const LV = require('../level.js'), OUT = path.join(__dirname, '../assets/');
const base = JSON.parse(fs.readFileSync(R0 + '/concept/out/palett-A.json'));
const pal = [...new Set([...base, ...['fur', 'white', 'stripe'].flatMap(k => st.A[k]), st.A.outline, st.A.rim, st.A.inner, st.A.nose, '#1f1233', '#341a3f', '#552545', '#7d3447', '#a94a48', '#d46a4c', '#f59a62', '#17113a', '#241a52'])];
const save = (b, n) => { png(quantize(b, pal), OUT + n); console.log(n, b.w + 'x' + b.h, (fs.statSync(OUT + n).size / 1024).toFixed(1) + ' kB') };
const SKY = ['#17113a', '#241a52', '#3a2269', '#5b2c7c', '#853a88', '#b24a8a', '#dc6485', '#f5877c', '#ffae7d', '#ffd094', '#ffe6b4'];
const T = ['#1f1233', '#341a3f', '#552545', '#7d3447', '#a94a48', '#d46a4c', '#f59a62'];
const SX = 316, SY = 148;
// ---- himmel
{ const b = new Buf(480, 270), R = rng(7);
  for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) { const d = Math.hypot((x - SX) * .62, y - SY) / 205; b.px(x, y, ramp(SKY, clamp(y / 186) * .72 + clamp(1 - d) ** 2 * .42, x, y, .9)) }
  for (let i = 0; i < 150; i++) { const x = R() * 480 | 0, y = (R() ** 1.6) * 110 | 0; b.px(x, y, R() < .3 ? '#ffe6b4' : '#853a88') }
  b.ell(SX, SY, 45, 45, '#ffd094'); b.ell(SX, SY, 42, 42, '#ffe6b4'); b.ell(SX, SY, 38, 38, '#fff3d2');
  for (let y = 14; y < 170; y++) for (let x = 0; x < 480; x++) { const v = fbm(x / 46 + 3, y / 6.2, 11, 4), k = .58 - .05 * Math.sin(y / 17) + .13 * clamp(1.5 - Math.hypot(x - SX, y - SY) / 45), v2 = fbm(x / 46 + 3, (y + 2) / 6.2, 11, 4); if (v > k) { const near = clamp(1 - Math.hypot((x - SX) * .6, y - SY) / 120); b.px(x, y, SKY[clamp(Math.round(y / 186 * 6.3 + near * 2.2 + (v2 < k ? 2 : -.6)), 1, 10)]) } }
  save(b, 'sky.png') }
// ---- stadslager som går runt i sidled
class Wrap extends Buf { px(x, y, c, t) { super.px(((Math.round(x) % this.w) + this.w) % this.w, y, c, t) } }
const lay = (b, base, col, hi, win, seed, minw, maxw, minh, maxh) => { const r = rng(seed), W = b.w, H = b.h; let x = 0; while (x < W) { let w = minw + r() * (maxw - minw) | 0; if (W - x - w < minw) w = W - x; const h = minh + r() * (maxh - minh) | 0, y = base - h, k = r(); b.rect(x, y, w, H - y, col);
  if (k < .4) b.poly([[x - 1, y], [x + w / 2, y - w * .45], [x + w + 1, y]], col); else if (k < .7) b.poly([[x - 1, y], [x + 3, y - 7], [x + w - 3, y - 7], [x + w + 1, y]], col); else b.rect(x + 2, y - 2, w - 4, 2, col);
  if (r() < .7) { const cx = x + 3 + r() * (w - 7) | 0; b.rect(cx, y - 10, 3, 10, col); b.rect(cx - 1, y - 11, 5, 1, col) }
  if (hi) b.rect(x + w - 1, y, 1, H, hi);
  if (win) for (let j = y + 4; j < H - 4; j += 7) for (let i = x + 3; i < x + w - 3; i += 5) if (r() < .4 * (1 - (j - y) / 160)) b.rect(i, j, 2, 3, win[r() * win.length | 0]);
  x += w } };
const spire = (b, x, base, h, w, c, hi) => { b.rect(x - w, base - h * .42, w * 2, h, c); b.poly([[x - w - 1, base - h * .42], [x - 1.5, base - h * .62], [x + 1.5, base - h * .62], [x + w + 1, base - h * .42]], c); b.rect(x - 2, base - h * .7, 4, h * .1, c); b.poly([[x - 2.5, base - h * .7], [x, base - h], [x + 2.5, base - h * .7]], c); b.line(x, base - h - 4, x, base - h, c); b.px(x - 1, base - h - 2, c); b.px(x + 1, base - h - 2, c); if (hi) b.rect(x + w - 1, base - h * .42, 1, h * .4, hi) };
{ const b = new Wrap(480, 180); spire(b, 60, 130, 66, 5, '#c5588a', '#e07a88'); spire(b, 300, 130, 54, 4, '#c5588a', '#e07a88'); lay(b, 130, '#c5588a', '#e07a88', null, 3, 14, 30, 6, 22); save(b, 'city1.png') }
{ const b = new Wrap(640, 210); spire(b, 150, 144, 64, 6, '#91408a', '#c5588a'); spire(b, 470, 144, 48, 5, '#91408a', '#c5588a'); lay(b, 144, '#91408a', '#b24a8a', ['#ffb37d', '#c5588a', '#c5588a'], 21, 14, 28, 10, 28); save(b, 'city2.png') }
{ const b = new Wrap(800, 250); lay(b, 164, '#552a78', '#7a3785', ['#ffd98a', '#ffb35c', '#853a88', '#853a88'], 34, 20, 38, 8, 32); save(b, 'city3.png') }
// ---- förgrund: hela banan i en bild
{ const b = new Buf(LV.w, LV.h);
  const lit = x => .5 + .28 * Math.sin(x / 61) * Math.sin(x / 137 + 1);
  const brick = (x, y, w, h, up = 0) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const row = j / 4 | 0, o = (i + (row & 1 ? 4 : 0)) % 8; let v = 2 + (i > w - 4 ? 2.2 : i > w - 8 ? .8 : i < 3 ? -1 : 0) + (hash((i + (row & 1 ? 4 : 0)) / 8 | 0, row, x) - .5) * 1.5 + up - (j > 70 && !up ? (j - 70) / 40 : 0); if (j % 4 === 3 || o === 7) v -= 1.2; b.px(x + i, y + j, T[clamp(Math.round(v), 0, 6)]) } };
  const cap = (x, y, w) => { b.rect(x - 3, y, w + 6, 5, T[2]); b.rect(x - 3, y, w + 6, 1, T[5]); b.rect(x + w - 2, y, 5, 4, T[5]); b.rect(x + w + 2, y, 1, 4, T[6]); b.rect(x - 3, y + 4, w + 6, 1, T[0]) };
  const roofAt = x => LV.roofs.find(r => x >= r.x && x < r.x + r.w);
  LV.roofs.forEach((r, n) => { const RY = r.y, fy = RY + 47;
    // fasad
    const wall = [['#46234c', '#552a55', '#341a3f'], ['#4a2350', '#5b2c62', '#341a3f'], ['#552545', '#6b3358', '#341a3f']][n % 3], q = rng(n + 60);
    b.rect(r.x + 5, fy, r.w - 10, LV.h - fy, wall[0]); b.rect(r.x + r.w - 8, fy, 3, LV.h - fy, '#8f4660'); b.rect(r.x + 5, fy, 3, LV.h - fy, wall[2]);
    for (let y = fy + 6; y < LV.h; y += 6) for (let x = r.x + 9; x < r.x + r.w - 9; x++) if (hash(x >> 3, y, n) < .5) b.px(x, y, wall[2]);
    for (let y = fy + 9; y < LV.h - 4; y += 36) for (let x = r.x + (r.brick ? 34 : 18); x < r.x + r.w - (r.brick ? 40 : 26); x += 28) { const on = q() < .42; b.rect(x - 2, y - 2, 16, 21, '#8f4660'); b.rect(x - 2, y + 18, 16, 2, T[4]); b.rect(x - 1, y - 1, 14, 19, '#2a1536'); for (let j = 0; j < 17; j++) for (let i = 0; i < 12; i++) b.px(x + i, y + j, on ? ramp(['#ffd97a', '#ffb450', '#e5843f'], Math.hypot(i - 6, j - 5) / 13, x + i, y + j, 1) : (i - j + 20) % 11 < 2 ? '#5b2c7c' : '#241a52'); b.rect(x + 5, y, 2, 17, '#4a2342'); b.rect(x, y + 7, 12, 2, '#4a2342') }
    b.rect(r.x + 5, fy, r.w - 10, 5, '#1f1233');
    // tegel
    for (let y = RY; y < fy; y++) for (let x = r.x; x < r.x + r.w; x++) { const row = ((y - RY) / 9) | 0, ry = (y - RY) % 9, cx = (x + (row & 1 ? 4 : 0)) % 8; let v = 1.7 + lit(x) * 2 + (cx === 1 || cx === 2 ? .95 : cx === 0 ? .35 : cx >= 6 ? -1.1 : cx === 5 ? -.4 : 0) + (ry <= 1 ? -1.5 : ry === 2 ? -.6 : 0) + (ry === 8 ? .8 : 0) - (y - RY) / 34; if (ry === 8 && (cx === 7 || cx === 0)) v -= 1.8; v += (hash((x + (row & 1 ? 4 : 0)) / 8 | 0, row, 4) - .5) * .95; if (x < r.x + 3) v = 1; if (x > r.x + r.w - 4) v = x === r.x + r.w - 1 ? 5 : 3.5; b.px(x, y, T[clamp(Math.round(v), 0, 5)]) }
    b.rect(r.x - 2, fy - 2, r.w + 4, 4, T[2]); b.rect(r.x - 2, fy - 2, r.w + 4, 1, T[4]); b.rect(r.x - 2, fy + 1, r.w + 4, 1, T[0]);
    // nockpannor: ovankanten ligger exakt på y
    for (let x = r.x - 2; x < r.x + r.w + 2; x++) { const i = (x - r.x + 2) % 11; for (let j = 0; j < 7; j++) { const top = (i === 0 || i === 10) ? 1 : 0; if (j < top) continue; let v = 2.4 + lit(x) * 2.4 - j * .5 + (i === 0 ? -1.6 : i === 10 ? -.5 : 0) + (j === top ? 1.5 : 0); if (j === 6) v = 0; b.px(x, RY + j, T[clamp(Math.round(v), 0, 6)]) } } });
  // brandmurar: tegelgavlar som klorna fäster i
  for (const r of LV.roofs) if (r.brick) for (const [x, w] of [[r.x - 2, 26], [r.x + r.w - 24, 26]]) { brick(x, r.y + 7, w, LV.h - r.y, .9); b.rect(x, r.y + 7, w, 1, T[0]); const q = rng(x); if (x < r.x) for (let k = 0; k < 9; k++) { const X = x + 2 + q() * 9 | 0, Y = r.y + 22 + q() * 88 | 0; for (const d of [0, 2, 4]) b.line(X + d, Y, X + d - 1, Y + 4, T[6]) } }
  // klockstapel: träben, två tegelväggar och ett litet tak
  for (const t of LV.towers) { const ry = roofAt(t.x).y, top = t.y + 22;
    for (const x of [t.x, t.x + t.w - t.wall]) { for (const d of [3, t.wall - 6]) { b.rect(x + d, t.foot, 3, ry - t.foot + 2, T[1]); b.rect(x + d + 2, t.foot, 1, ry - t.foot + 2, T[4]) } b.line(x + 4, t.foot + 4, x + t.wall - 5, ry - 4, T[2]); b.line(x + t.wall - 5, t.foot + 4, x + 4, ry - 4, T[2]); brick(x, top, t.wall, t.foot - top, .9); b.rect(x - 1, t.foot - 3, t.wall + 2, 4, T[2]); b.rect(x - 1, t.foot - 3, t.wall + 2, 1, T[5]); b.rect(x - 1, t.foot, t.wall + 2, 1, T[0]) }
    for (let y = top; y < t.foot - 3; y++) for (let x = t.x + t.wall; x < t.x + t.w - t.wall; x++) if (y < top + 30 - ((x * 7 + y * 3) % 4)) b.px(x, y, '#241a52'); // skuggan under taket
    b.poly([[t.x - 6, top], [t.x - 1, t.y], [t.x + t.w + 1, t.y], [t.x + t.w + 6, top]], (x, y) => C(T[clamp(((y - t.y) % 6 === 0 ? 1 : 3) + ((x + y * 3) % 9 === 0 ? 1 : 0), 0, 5)])); b.rect(t.x - 4, t.y, t.w + 8, 2, T[6]); b.rect(t.x - 6, top - 2, t.w + 12, 2, T[1]); b.rect(t.x - 6, top - 3, t.w + 12, 1, T[5]); b.rect(t.x + t.w / 2 - 1, top, 2, 4, T[4]) }
  // stolpar mellan de lösa plankorna
  for (const p of LV.loose) { b.rect(p.x + 21, p.y + 7, 2, LV.h - p.y, T[1]); b.rect(p.x + 22, p.y + 7, 1, LV.h - p.y, T[3]); b.rect(p.x + 17, p.y + 7, 10, 2, T[2]) }
  // fristående skorstenar
  for (const s of LV.stacks) { brick(s.x, s.y + 4, s.w, LV.h - s.y); cap(s.x, s.y, s.w); b.rect(s.x - 1, s.y + 34, s.w + 2, 3, T[2]); b.rect(s.x - 1, s.y + 34, s.w + 2, 1, T[4]) }
  // skorstenar på tak
  for (const c of LV.chimneys) { const y = roofAt(c.x).y; brick(c.x, y - c.h + 4, c.w, c.h + 6); cap(c.x, y - c.h, c.w); for (let i = -2; i < c.w + 2; i++) b.px(c.x + i, y + 9 + (i % 5 === 0 ? 1 : 0), T[0]);
    if (c.vent) { b.rect(c.x + 3, y - c.h, c.w - 6, 2, '#1f1233'); for (let i = 4; i < c.w - 4; i += 4) b.rect(c.x + i, y - c.h, 1, 2, '#ffae7d') } }
  // takkupor
  for (const d of LV.dormers) { const dx = d.x, dy = roofAt(d.x).y - 34;
    b.poly([[dx - 6, dy + 4], [dx + 27, dy - 20], [dx + 60, dy + 4]], (x, y) => C(T[clamp(2 + ((x + y) % 5 === 0 ? -1 : 0) + (x < dx + 27 ? 1 : 0), 0, 5)]));
    b.line(dx - 7, dy + 4, dx + 27, dy - 20, T[6]); b.line(dx - 7, dy + 5, dx + 27, dy - 19, T[4]); b.line(dx + 27, dy - 20, dx + 61, dy + 4, T[5]); b.line(dx + 27, dy - 19, dx + 61, dy + 5, T[2]);
    b.rect(dx, dy + 5, 54, 43, '#6b3358'); b.rect(dx, dy + 5, 2, 43, '#c46a62'); b.rect(dx + 2, dy + 5, 1, 43, '#8f4660'); b.rect(dx + 48, dy + 5, 6, 43, '#46234c'); b.rect(dx, dy + 5, 54, 2, T[0]); for (let j = dy + 11; j < dy + 48; j += 5) b.rect(dx + 3, j, 45, 1, '#5a2a50');
    b.rect(dx + 10, dy + 9, 34, 28, '#2a1536'); for (let y = 0; y < 24; y++) for (let x = 0; x < 30; x++) b.px(dx + 12 + x, dy + 11 + y, ramp(['#fff0b8', '#ffd97a', '#ffb450', '#e5843f'], Math.hypot(x - 12, (y - 9) * 1.1) / 22, x, y, 1));
    b.poly([[dx + 12, dy + 11], [dx + 19, dy + 11], [dx + 15, dy + 24], [dx + 12, dy + 33]], '#d0603f'); b.poly([[dx + 42, dy + 11], [dx + 35, dy + 11], [dx + 39, dy + 24], [dx + 42, dy + 33]], '#a84440');
    b.rect(dx + 26, dy + 11, 2, 24, '#4a2342'); b.rect(dx + 12, dy + 20, 30, 2, '#4a2342'); b.rect(dx + 7, dy + 36, 40, 2, '#c46a62'); b.rect(dx + 7, dy + 38, 40, 5, '#7d3447'); b.rect(dx + 7, dy + 43, 40, 1, T[0]);
    const r2 = rng(dx); for (let i = 0; i < 13; i++) blob(b, dx + 9 + i * 3, dy + 34 - (i % 3), 3.2, 3, ['#1e2a3c', '#2f5048', '#56804f', '#93b45a'], { seed: i + 1, sc: .8 }); for (let i = 0; i < 16; i++) { const x = dx + 8 + r2() * 38 | 0, y = dy + 30 + r2() * 6 | 0, c = ['#ff7f8f', '#ffd0a8', '#f05a78'][i % 3]; b.px(x, y, c); b.px(x + 1, y, c); b.px(x, y - 1, '#ffe6d0') } }
  // hyllplan
  for (const p of LV.planks) { const ry = roofAt(p.x).y; for (const x of [p.x + 5, p.x + p.w - 8]) { b.rect(x, p.y + 4, 3, ry - p.y - 2, T[1]); b.rect(x + 2, p.y + 4, 1, ry - p.y - 2, T[4]) } b.line(p.x + 8, ry - 4, p.x + p.w - 9, p.y + 40, T[2]); b.line(p.x + 8, p.y + 44, p.x + p.w - 9, p.y + 8, T[2]); b.rect(p.x, p.y, p.w, 5, T[4]); b.rect(p.x, p.y, p.w, 1, T[6]); b.rect(p.x, p.y + 4, p.w, 1, T[0]); for (let i = 11; i < p.w; i += 12) b.rect(p.x + i, p.y + 1, 1, 3, T[2]) }
  // stolpar till linor
  for (const r of LV.ropes) for (const [x, y] of [[r.x0, r.y0], [r.x1, r.y1]]) { const ry = roofAt(x).y; b.rect(x - 1, y - 3, 3, ry - y + 6, T[1]); b.rect(x + 1, y - 3, 1, ry - y + 6, T[4]); b.rect(x - 2, y - 4, 5, 2, T[5]) }
  for (const x of [LV.lift.x0 - 15, LV.lift.x1 + 56]) { const y = roofAt(x).y; b.rect(x - 1, 107, 3, y - 104, T[1]); b.rect(x + 1, 107, 1, y - 104, T[4]); b.rect(x - 2, 106, 5, 2, T[5]) } // hissens stolpar
  // antenner
  for (const [x, h] of LV.antennas) { const y = roofAt(x).y; b.rect(x, y - h, 1, h, T[0]); b.rect(x - 10, y - h + 5, 21, 1, T[0]); b.rect(x - 7, y - h + 10, 15, 1, T[0]); for (const i of [-10, -6, -2, 3, 7, 10]) b.rect(x + i, y - h + 2, 1, 6, T[0]) }
  // hemma: takterrass med dörr
  { const x = LV.goalX + 36, y = roofAt(x).y; b.rect(x, y - 66, 76, 70, '#6b3358'); for (let j = y - 60; j < y; j += 5) b.rect(x + 2, j, 72, 1, '#5a2a50'); b.rect(x, y - 66, 2, 66, '#c46a62'); b.rect(x + 70, y - 66, 6, 66, '#46234c');
    b.poly([[x - 9, y - 64], [x + 8, y - 92], [x + 68, y - 92], [x + 85, y - 64]], (X, Y) => C(T[clamp(((Y - y + 92) % 6 === 0 ? 1 : 3) + ((X + Y * 3) % 9 === 0 ? 1 : 0), 0, 5)])); b.rect(x + 8, y - 93, 60, 2, T[6]); b.rect(x - 9, y - 64, 94, 2, T[1]); b.rect(x - 9, y - 65, 94, 1, T[5]);
    b.rect(x + 10, y - 48, 26, 48, '#2a1536'); for (let j = 0; j < 45; j++) for (let i = 0; i < 22; i++) b.px(x + 12 + i, y - 45 + j, ramp(['#fff0b8', '#ffd97a', '#ffb450', '#e5843f'], Math.hypot(i - 11, (j - 16) * .7) / 24, i, j, 1)); b.rect(x + 8, y - 50, 30, 3, '#c46a62');
    b.rect(x + 44, y - 44, 22, 22, '#2a1536'); for (let j = 0; j < 18; j++) for (let i = 0; i < 18; i++) b.px(x + 46 + i, y - 42 + j, ramp(['#fff0b8', '#ffd97a', '#ffb450'], Math.hypot(i - 9, j - 8) / 15, i, j, 1)); b.rect(x + 54, y - 42, 2, 18, '#4a2342'); b.rect(x + 46, y - 34, 18, 2, '#4a2342'); b.rect(x + 43, y - 23, 24, 2, '#c46a62');
    b.rect(x + 41, y - 2, 27, 2, T[1]); b.rect(x + 46, y - 7, 16, 5, '#ff5a72'); b.rect(x + 46, y - 7, 16, 1, '#ffd0c8'); b.rect(x + 48, y - 9, 12, 2, '#8fd0d8') }
  save(b, 'level.png') }
// ---- katten: rad per rörelse, 12 rutor. Rad 0-11 åt höger, 12-23 samma med ljuset speglat
const ROWS = ['sit', 'walk', 'run', 'jump', 'fall', 'sleep', 'stretch', 'stand', 'climb', 'duck', 'paw', 'rush'], N = 12, sheet = (style, n, name) => { const o = new Buf(64 * N, 48 * n); for (let r = 0; r < n; r++) for (let f = 0; f < N; f++) { const s = r < 12 ? style : { ...style, rimDir: [-1, -1], light: [-.55, -.6, .55] }; const c = cat(ROWS[r % 12], f / N, s); o.blit(c, f * 64, r * 48) } save(o, name) };
sheet(st.A, 24, 'cat.png');
sheet({ ...st.A, pattern: 'calico', stripe: ['#231d33', '#352b45', '#4a3c58', '#64526c', '#7f6a80'], eye: '#8fd0d8' }, 1, 'friend.png');
// ---- småsaker, 24 px rutor
{ const o = new Buf(24 * 12, 48), M = { o: '#17113a', a: '#488cb0', b: '#fff3d2', c: '#853a88', y: '#ffb35c', e: '#17113a', w: '#fff3d2', g: '#91508f', h: '#c5588a', p: '#ff7f8f' };
  const at = (i, j, rows, m = M) => spr(o, rows, m, i * 24, j * 24);
  at(0, 0, ['..............', '......ooooo...', '....ooabbbbo..', '...oabbbbeobyy', '..oaabbbbbbyy.', '.oaaabbbbbo...', 'oaaaaabbbo....', 'ooooaaaoo.....', '....oooo......'].map(r => '....' + r).reduce((a, r) => (a.push(r), a), ['', '', '', '', '', '']));
  const wing = u => u ? ['', '', '', '..........oo', '.........oao', '........oabo', '.......oabbo..ooo', '......oaabboobbbbo', '....ooaabbbbbbbeobyy', '..ooaaaabbbbbbbbbyy', '.oaaaaaabbbbbbbbo', 'oooooaaaaabbbboo', '.....ooooooooo'] : ['', '', '', '', '', '', '..............ooo', '......ooooooobbbbo', '....ooaabbbbbbbeobyy', '..ooaaabbbbbbbbbbyy', '.oaaaaaaabbbbbbbo', 'ooooooaaaabbbboo', '......oaaabooo', '.......oaaao', '........oaao', '.........oo'];
  at(0, 0, ['']); at(1, 0, wing(1)); at(2, 0, wing(0));
  const pg = { o: '#341a3f', a: '#91508f', b: '#c5588a', c: '#e3b9c8', y: '#ffb35c' };
  at(3, 0, ['', '..oo', '.oaao', 'yoabo', '.obbaoo', '.obaaaaoo', '..oaaaaoo', '...oyoyo'], pg); at(4, 0, ['', '', '', '', '...oooo', '.ooaaaaoo', 'oabaaaaaoo', 'yooooyoyo'], pg);
  at(5, 0, ['......o', '..oo.oao', '.oaaooao', 'yoabbaaoo', '.oobbaaaoo', '...oooooo'], pg); at(6, 0, ['', '..oo', '.oaaoooo', 'yoabbaaaoo', '.oobaaaoo', '...oaao', '....oo'], pg);
  spr(o, FISH, { o: '#17113a', a: '#8fd0d8', b: '#4a8fb0', e: '#17113a' }, 7 * 24, 0); spr(o, HEART, { o: '#17113a', a: '#ff5a72', h: '#ffd0c8' }, 8 * 24, 0); spr(o, HEART, { o: '#17113a', a: '#5b2c7c', h: '#853a88' }, 9 * 24, 0);
  // lykta släckt / tänd
  for (const on of [0, 1]) { const x = (10 + on) * 24 + 5, y = 0; o.rect(x + 5, y + 9, 2, 14, T[1]); o.rect(x + 6, y + 9, 1, 14, T[4]); o.rect(x + 3, y + 22, 6, 2, T[2]); o.rect(x + 2, y + 1, 8, 9, T[1]); o.rect(x + 3, y + 2, 6, 7, on ? '#ffd98a' : '#3a2269'); if (on) o.rect(x + 5, y + 3, 2, 5, '#fff3d2'); o.rect(x + 1, y, 10, 1, T[on ? 6 : 3]) }
  // studsmarkis (vila / nedtryckt), 40 bred
  for (const k of [0, 1]) { const x = k * 48, y = 24 + (k ? 6 : 0), h = k ? 10 : 13; for (let i = 0; i < 40; i++) { const d = Math.round(((i - 19.5) / 19.5) ** 2 * 3); for (let j = d; j < h; j++) o.px(x + i, y + j, j === d ? '#fff3d2' : (i / 5 | 0) % 2 ? (j > h - 3 ? '#a94a48' : '#ff5a72') : (j > h - 3 ? '#e3b9c8' : '#fff3d2')); if (i % 5 < 3) o.px(x + i, y + h, (i / 5 | 0) % 2 ? '#a94a48' : '#e3b9c8') } o.rect(x + 4, y + h, 2, 24 - (k ? 6 : 0) - h, T[1]); o.rect(x + 34, y + h, 2, 24 - (k ? 6 : 0) - h, T[1]) }
  // hiss
  { const x = 96, y = 24; o.rect(x, y, 40, 5, T[4]); o.rect(x, y, 40, 1, T[6]); o.rect(x, y + 4, 40, 1, T[0]); for (let i = 7; i < 40; i += 8) o.rect(x + i, y + 1, 1, 3, T[2]); o.rect(x + 2, y + 5, 36, 2, T[1]) }
  // trälåda 20 x 20
  { const x = 144, y = 24; o.rect(x, y, 20, 20, T[3]); for (let i = 0; i < 20; i += 5) o.rect(x + i, y, 1, 20, T[2]); o.frame(x, y, 20, 20, T[4]); o.line(x + 2, y + 17, x + 17, y + 2, T[5]); o.line(x + 2, y + 16, x + 16, y + 2, T[4]); o.rect(x, y, 20, 1, T[6]); o.rect(x + 19, y, 1, 20, T[5]); o.rect(x, y + 19, 20, 1, T[0]) }
  // lös planka 44 bred, guldfisk, guldfisk som saknas, klocka
  { const x = 168, y = 24; o.rect(x, y, 44, 5, T[4]); o.rect(x, y, 44, 1, '#ffd094'); o.rect(x, y + 4, 44, 1, T[0]); for (const i of [11, 22, 33]) o.rect(x + i, y + 1, 1, 3, T[2]); for (const i of [3, 40]) o.px(x + i, y + 2, T[1]); o.line(x + 12, y + 3, x + 16, y + 1, T[2]) }
  spr(o, FISH, { o: '#17113a', a: '#ffd98a', b: '#f59a62', e: '#17113a' }, 9 * 24, 24); spr(o, FISH, { o: '#17113a', a: '#853a88', b: '#5b2c7c', e: '#17113a' }, 9 * 24, 36);
  { const x = 240, y = 24; o.rect(x + 6, y, 2, 3, T[1]); o.poly([[x + 3, y + 3], [x + 11, y + 3], [x + 12, y + 10], [x + 14, y + 13], [x, y + 13], [x + 2, y + 10]], X => X < x + 5 ? '#f59a62' : X < x + 9 ? '#ffd98a' : '#d46a4c'); o.rect(x, y + 12, 14, 1, '#a94a48'); o.rect(x + 5, y + 4, 1, 6, '#fff3d2'); o.rect(x + 6, y + 13, 2, 3, T[1]) }
  save(o, 'items.png') }
