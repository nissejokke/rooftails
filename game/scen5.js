// Mellanakt 4 (ovädret över terrassen) och slutet på bana 5. Bilderna kommer från tools/bake5c.js
const SCEN5 = (() => {
  const R = Math.round, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = u => { u = clamp(u); return u * u * (3 - 2 * u) }, h2 = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x) };
  const act = [[0, 'Home at last. Both cats were fast asleep.'], [165, 'But in the night the rain came.'], [325, 'And then the thunder.'], [445, 'The friend got scared and ran straight into the night.'], [595, 'The cat woke up. The spot next to it was empty.'], [785, 'Lightning flashed. Someone was sitting at the top of the clock tower.'], [890, 'The clock said a quarter to twelve.'], [985, 'Wait for me, said the cat. I’m coming.'], [1075, '']], end = 1090;
  const B1 = 330, B2 = 452, B3 = 795, B4 = 906, LYST = [[560, 50], [250, 60], [620, 70]]; // blixtarnas bildrutor, och mitten på de upplysta molnen i scen5.png (samma tal i bake5c.js)
  const fx = { [B1 + 2]: 'bolt', 372: 'meow', [B2 + 2]: 'bolt', 520: 'jump', 704: 'meow', [B3 + 6]: 'bolt', [B4 + 6]: 'bolt', 944: 'meow', 1000: 'meow', 1042: 'jump' };
  // blixtens styrka: två toppar tätt ihop och sedan ett sken som dör ut. I lugnt läge en enda mjuk ton
  const sken = (k, calm) => k < 0 || k > 54 ? 0 : calm ? (k < 10 ? k / 10 : 1 - (k - 10) / 44) * .75 : k < 4 ? 1 : k < 8 ? .5 : k < 13 ? .9 : .9 * (1 - (k - 13) / 41);
  const rita = (g, i, sx, sy, w, h, x, y, a = 1) => { if (a <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(i, sx, sy, w, h, R(x), R(y), w, h); g.globalAlpha = 1 };
  const sken2 = (v, i, x, y, a) => { const g = v.g; g.globalCompositeOperation = 'lighter'; i ? rita(g, v.ALL.scen5g, 102, 2, 236, 236, x - 118, y - 118, a) : rita(g, v.ALL.scen5g, 0, 0, 110, 110, x - 55, y - 55, a); g.globalCompositeOperation = 'source-over' }; // urtavlans gloria
  // regnet: två djup, streck av hela pixlar som lutar åt vänster. k = 0..1 hur mycket det regnar
  function regn(v, k, t, n = 230) { if (k <= 0) return; const { g, W, H } = v, m = R(n * W / 480 * k); for (const [c, a, f, l] of [['#4c7080', .5, 5.2, 2], ['#8fb0bc', .6, 7.6, 3]]) { g.fillStyle = c; g.globalAlpha = a; for (let i = l; i < m; i += l === 2 ? 1 : 3) { const s = i * 7 + l, u = h2(s) * 310 + t * (f + h2(s + 1) * 1.4), q = Math.floor(u / 310), y = R(u - q * 310) - 20, x = R(h2(s + 2 + q * 13) * (W + 100) - y * .36), L = l + (h2(s + 3) * 2 | 0); for (let j = 0; j < L; j++) if (y + j * 3 < H) g.fillRect(x - j, y + j * 3, 1, 3) } } g.globalAlpha = 1 }
  // droppar som studsar mot en vågrät kant
  function stank(v, k, t, x0, x1, y) { const g = v.g, n = R((x1 - x0) / 9 * k); for (let i = 0; i < n; i++) { const u = t / 11 + h2(i) * 9, q = Math.floor(u), f = u - q, x = R(x0 + h2(i * 3 + q * 17) * (x1 - x0)); if (f > .75) continue; g.fillStyle = f < .3 ? '#c8dce0' : '#7ea0a8'; const d = f < .3 ? 1 : 2; g.fillRect(x - d, y - d, 1, 1); g.fillRect(x + d, y - d - (i & 1), 1, 1); if (f < .3) g.fillRect(x, y - 1, 1, 1) } }
  const gnistor = (g, x, y, k) => { for (let i = 0; i < 9; i++) { const a = i * 2.4 + h2(i), r = 2 + k * (.35 + h2(i + 5) * .4); g.fillStyle = i % 3 ? '#ffe98a' : '#f6f4ff'; g.fillRect(R(x + Math.cos(a) * r), R(y + Math.sin(a) * r + k * k * .012), k < 10 ? 2 : 1, k < 10 ? 2 : 1) } };
  const utrop = (g, x, y) => { g.fillStyle = '#17113a'; g.fillRect(x - 1, y, 7, 17); g.fillRect(x, y - 1, 5, 19); g.fillStyle = '#ffb450'; g.fillRect(x + 1, y + 1, 3, 9); g.fillRect(x + 1, y + 13, 3, 3); g.fillStyle = '#fff3d2'; g.fillRect(x + 1, y + 1, 3, 1); g.fillRect(x + 1, y + 13, 3, 1) };
  const zzz = (g, x, y, u) => { u = ((u % 1) + 1) % 1; x += R(u * 6); y -= R(u * 12); g.fillStyle = '#fff3d2'; g.globalAlpha = 1 - u; g.fillRect(x, y, 4, 1); g.fillRect(x + 2, y + 1, 1, 1); g.fillRect(x + 1, y + 2, 1, 1); g.fillRect(x, y + 3, 4, 1); g.globalAlpha = 1 };
  const HJ = ['..kkk...kkk..', '.kaaak.kbbbk.', 'kaabbbkbbbbbk', 'kabbbbbbbbbck', 'kabbbbbbbbbck', 'kbbbbbbbbbcck', '.kbbbbbbbcck.', '..kbbbbbcck..', '...kbbbcck...', '....kbcck....', '.....kck.....', '......k......'], HF = { k: '#24102e', a: '#ffd0c8', b: '#ff5a72', c: '#c8385a' };
  const stort = (g, x, y, a) => { g.globalAlpha = a; HJ.forEach((r, j) => { for (let i = 0; i < 13; i++) if (HF[r[i]]) { g.fillStyle = HF[r[i]]; g.fillRect(x + i, y + j, 1, 1) } }); g.globalAlpha = 1 };
  const sloja = (v, c, a) => { if (a <= 0) return; v.g.fillStyle = c; v.g.globalAlpha = Math.min(1, a); v.g.fillRect(0, 0, v.W, v.H); v.g.globalAlpha = 1 };
  // springer åt höger, över skorstenen vid x 273 och ut från takkanten vid 352
  const rusa = (v, img, d, x0, row, y0 = 160) => { const x = x0 + d, a = (x - 226) / 94, b = (x - 352) / 130, up = a > 0 && a < 1 ? 184 * a * (1 - a) : b > 0 ? 150 * b * (1 - b) : 0; v.pose(img, up ? (a < .5 || b > 0 && b < .4 ? 3 : 4) : row, up ? .3 : d / (row === 11 ? 52 : 33), x, y0 - up) };

  // ---- hemma på terrassen: regnet kommer, åskan knallar, kompisen springer
  function hemma(v, t) { const { g, ALL, W, CALM } = v, ox = R((W - 480) / 2 * .55), p = t / 60, X = 140, F = 178, k = ease((t - 150) / 190), blot = ease((t - 215) / 120), moln = R(ox + 480 - 690 * ease((t - 60) / 290) - t * .1);
    const s1 = sken(t - B1, CALM), s2 = sken(t - B2, CALM), s = Math.max(s1, s2);
    g.drawImage(ALL.sky2, (W - 480) / 2, 0); g.drawImage(ALL.scen5, moln, 0); // molnen drar in från höger och täcker månen
    if (s1) rita(g, ALL.scen5l, 0, 0, 400, 270, moln + LYST[0][0] - 200, 0, s1); if (s2) rita(g, ALL.scen5l, 0, 270, 400, 270, moln + LYST[1][0] - 200, 0, s2);
    if (t >= B2 && t < B2 + 16) rita(g, ALL.scen5s, 110, 0, 110, 210, ox + 6, -26, s2 * 1.1); // slår ner bakom huset
    g.drawImage(ALL.city1b, ox, 44); g.drawImage(ALL.city2b, ox - 90, 40); g.drawImage(ALL.city3b, ox - 200, 44);
    sloja(v, '#0b1020', k * .34 * (1 - s * .7)); g.drawImage(ALL.scen2, ox, 0); if (k > 0) { g.globalAlpha = k * .22; g.fillStyle = '#0b1020'; g.fillRect(0, 160, ox + 372, 110); g.globalAlpha = 1 }
    if (s > 0) rita(g, ALL.scen5h, 0, 270, 480, 270, ox, 0, s * (CALM ? .55 : .8)); rita(g, ALL.scen5h, 0, 0, 480, 270, ox, 0, blot * .8);
    g.save(); g.translate(ox, 0); v.glow(50, 138, 44, '#5a2c0c', .22);
    if (t >= B1 && t < B1 + 16) rita(g, ALL.scen5s, 0, 0, 110, 210, 361 - 95, 0, s1 * 1.1); if (t >= B1 && t < B1 + 34) gnistor(g, 361, 76, t - B1); // masten på takets ände tar första smällen
    // kompisen: sover, rycker till, kurar ihop sig och rusar iväg
    const pal = ALL.friend2, h = t - B1 - 5, skak = t > B1 + 30 && t < B2 && !CALM ? (t >> 2 & 1) : 0;
    if (h < 0) { v.pose(pal, 5, p / 3.2 + .4, F, 161); if (t > 40 && t < 300) zzz(g, F + 18, 142, p / 2.6 + .5) } else if (h < 20) v.pose(pal, 3, .2, F, 161 - R(Math.sin(h / 20 * Math.PI) * 13)); else if (t < B2 + 5) v.pose(pal, t < 420 ? 7 : 9, t < 420 ? p : .1, F + skak, t < 420 ? 160 : 161, t >= 420); else if (t < B2 + 23) v.pose(pal, 3, .2, F, 160 - R(Math.sin((t - B2 - 5) / 18 * Math.PI) * 15)); else rusa(v, pal, (t - B2 - 23) * 3.1, F, 11);
    if (h >= 0 && h < 34) utrop(g, F + 12, 98); if (t > 372 && t < 418) v.bubble(F + 14, 118, 'MEOW');
    // katten: sover tungt genom alltihop, vaknar och ser sig om
    const me = ALL.cat2; if (t < 606) { v.pose(me, 5, p / 3.2, X, 161); if (t > 20) zzz(g, X + 18, 142, p / 2.6) } else if (t < 672) v.pose(me, 6, (t - 606) / 66 * .999, X, 160); else v.pose(me, 7, p / 2, X, 160, t > 742);
    if (t > 704 && t < 748) v.bubble(X + 12, 118, 'MEOW');
    stank(v, k, t, 4, 370, 160); stank(v, k, t + 40, 28, 78, 67); stank(v, k, t + 90, 250, 282, 128); g.restore();
    regn(v, k, t); if (!CALM) sloja(v, '#a99cff', s * .16) }

  // ---- från takets ände syns tornet långt borta. När det blixtrar bakom det sitter någon i valvet
  function langtbort(v, t) { const { g, ALL, W, CALM } = v, smal = W < 400, tx = smal ? 236 : 338, ox = smal ? -252 : -226, dy = 34, s = sken(t - B3, CALM), moln = tx - LYST[2][0] - R((t - B3) * .1), T = tx - 35;
    g.drawImage(ALL.scen5, moln, 0); rita(g, ALL.scen5l, 0, 540, 400, 270, moln + LYST[2][0] - 200, 0, s); if (t >= B3 && t < B3 + 16) rita(g, ALL.scen5s, 220, 0, 110, 210, tx + (smal ? -2 : 6), -6, s * 1.1);
    const sk = smal ? -60 : 0; g.drawImage(ALL.city1b, sk, 50); sloja(v, '#0b1020', .42 * (1 - s * .5)); for (const [n, a] of [[0, 1], [70, s]]) { rita(g, ALL.scen5t, n, 0, 70, 260, T, 6, a) } if (s > .15) rita(g, ALL.scen5s, 332, 40, 7, 8, tx + 7, 6 + 16 + 71, 1);
    sken2(v, 0, tx, 131, .95); g.drawImage(ALL.city2b, sk - 120, 52); g.drawImage(ALL.city3b, sk - 260, 58); g.globalAlpha = .42; g.fillStyle = '#0b1020'; g.fillRect(0, 160, W, 110); g.globalAlpha = 1;
    g.drawImage(ALL.scen2, ox, dy); rita(g, ALL.scen5h, 0, 270, 480, 270, ox, dy, s * (CALM ? .5 : .75)); rita(g, ALL.scen5h, 0, 0, 480, 270, ox, dy);
    // katten går fram till kanten, ser tornet, och tar sats
    const me = ALL.cat2, y = 160 + dy, K = 352 + ox - 34, p = t / 60; if (t < 795) { const u = (t - 762) / 33; v.pose(me, 1, u * 1.9, K - 32 * (1 - u), y) } else if (t < 1018) v.pose(me, 7, p / 2, K, y); else if (t < 1034) v.pose(me, 9, .1, K, y + 1); else { const u = t - 1034, x = K + u * 3.2, b = Math.max(0, x - K - 22); v.pose(me, b ? (b < 70 ? 3 : 4) : 2, b ? .3 : u * 3.2 / 33, x, y - b * .95 + b * b * .0072) }
    if (t > 1000 && t < 1026) v.bubble(K + 10, y - 42, 'MEOW'); stank(v, 1, t, 0, 372 + ox, y); regn(v, 1, t); if (!CALM) sloja(v, '#a99cff', s * .16) }

  // ---- nära: urtavlan på kvart i tolv, klockan och den lilla skuggan med två ögon
  function nara(v, t) { const { g, ALL, W, CALM } = v, x0 = R(W / 2 - 130), s = sken(t - B4, CALM), moln = W / 2 + 40 - LYST[2][0] - R((t - B4) * .15), up = R(8 - 8 * ease((t - 880) / 90));
    g.drawImage(ALL.scen5, moln, 0); rita(g, ALL.scen5l, 0, 540, 400, 270, moln + LYST[2][0] - 200, 0, s); if (t >= B4 && t < B4 + 16) rita(g, ALL.scen5s, 110, 0, 110, 210, W / 2 + (W < 400 ? 62 : 84), 6, s * 1.1);
    const kx = R(W / 2 + 22), ky = 104 - 19 + up; // skuggan sitter i valvet till höger om klockan
    rita(g, ALL.scen5n, 0, 0, 260, 270, x0, up); rita(g, ALL.scen5n, 260, 0, 260, 270, x0, up, s); rita(g, ALL.scen5s, 330, 0, 20, 19, kx, ky); rita(g, ALL.scen5s, 370, 0, 20, 19, kx, ky, s);
    if (t % 78 < 73) { g.fillStyle = '#c4f0f0'; g.fillRect(kx + 3, ky + 4, 1, 2); g.fillRect(kx + 6, ky + 4, 1, 2) }
    sken2(v, 1, W / 2, 180 + up, .8); if (t > 944 && t < 980) v.bubble(kx + 7, ky - 15, 'MEOW');
    stank(v, 1, t, W / 2 - 84, W / 2 + 84, 104 + up); regn(v, 1, t + 300); if (!CALM) sloja(v, '#a99cff', s * .14) }

  function paint(v) { const { g, W, H } = v, t = v.act; g.fillStyle = '#0b1020'; g.fillRect(0, 0, W, H); t < 758 ? hemma(v, t) : t < 880 || t >= 985 ? langtbort(v, t) : nara(v, t);
    sloja(v, '#070a24', Math.max(1 - t / 30, (t - (end - 40)) / 40, ...[758, 880, 985].map(q => 1 - Math.abs(t - q + .5) / 9))) }

  // ---- slutet. Kameran glider åt höger så att himlen bredvid tornet syns, regnet slutar, molnen dras isär och månen kommer fram
  const smal = W => W < 400, cam = (L, W) => [L.tower.x1 + 24 - R(W * (smal(W) ? .7 : .6)), L.goalY - 206], endFx = { 1: 'strike', 14: 'meow' }, NOS = 78; // cam = var kameran ska stanna, endFx = ljud per bildruta sedan målgång, NOS = då de går bort till klockan
  // ritas efter ovädrets himmel men före staden
  function endingSky(v) { const { g, W, ALL, wt, L } = v, u = ease((wt - 40) / 150); if (u <= 0) return; const [cx] = cam(L, W), par = (cx - v.camX) * .15, mx = R(smal(W) ? W - 45 : W - 96) + R(par); // månen står till höger om tornet när kameran stannat
    rita(g, ALL.scen5k, 0, 0, 640, 270, mx - 440, 0, u);
    const d = ease((wt - 50) / 240), t = v.CALM ? 0 : wt * .012; rita(g, ALL.scen5m, 0, 0, 640, 180, mx - 330 - d * 150 - t % 60, 14, Math.min(1, u * 1.8) * (1 - d * .6)); rita(g, ALL.scen5m, 0, 0, 640, 180, mx - 420 + d * 190, 62, Math.min(1, u * 1.8) * (1 - d * .3)); rita(g, ALL.scen5s, 340, 80, 62, 62, mx - 31, 53, ease((wt - 170) / 110)) }
  // ritas sist, i stället för katten, kompisen, regnet och hjärtat
  function ending(v) { const { g, s, L, ALL, camX, wt } = v, y = L.goalY - v.camY, X = x => x - camX, me = ALL.cat2, pal = ALL.friend2, p = v.tick / 60, k = 1 - ease((wt - 20) / 150), klar = ease((wt - 70) / 130), bx = L.bells[0].x, x1 = L.pal - 33, d = Math.max(0, wt - NOS), a = bx - 17, b = bx + 9;
    // månljuset på avsatsen och på valvens högra kanter
    if (klar > 0) { g.globalAlpha = klar * .8; g.fillStyle = '#c4dbe6'; g.fillRect(X(1856), y, 208, 1); g.globalAlpha = 1 }
    { const x = Math.max(b, L.pal - d); if (wt < 12) v.pose(pal, 0, p / 2.4, X(L.pal), y + 1, true); else if (!d) v.pose(pal, 7, p / 2, X(L.pal), y, true); else if (x > b) v.pose(pal, 1, d / 17, X(x), y, true); else v.pose(pal, 0, p / 2.4 + .3, X(b), y + 1) }
    { const x = Math.max(a, x1 - d), n = Math.abs(x1 - s.x), f = Math.min(1, wt / Math.max(1, n)); if (f < 1) v.pose(me, 1, f * n / 17, X(s.x + (x1 - s.x) * f), y, x1 < s.x); else if (!d) v.pose(me, 7, p / 2, X(x1), y); else if (x > a) v.pose(me, 1, d / 17 + .4, X(x), y, true); else v.pose(me, 0, p / 2.4, X(a), y + 1) }
    if (wt > 14 && wt < 52) v.bubble(X(L.pal) - 18, y - 47, 'MEOW');
    const h = wt - NOS - (L.pal - b) - 12; if (h > 0) stort(g, R(X(bx - 1)) - 3, R(y - 38 - ease(h / 45) * 10) - (h > 45 && !v.CALM ? v.tick >> 5 & 1 : 0), Math.min(1, h / 12));
    if (k > 0) { stank(v, k, v.tick, X(1856), X(2064), y); regn(v, k, v.tick) }
    if (wt > 120) for (let i = 0; i < 5; i++) { const q = (wt + i * 47) % 150, dx = R(X(1862 + h2(i + 3) * 200)), dy = 95 - v.camY + q * q * .05; if (dy < y && q > 4) { g.fillStyle = '#8fb0cf'; g.fillRect(dx, R(dy), 1, 2) } } } // det droppar från takfoten

  return { names: ['scen5', 'scen5g', 'scen5h', 'scen5k', 'scen5l', 'scen5m', 'scen5n', 'scen5s', 'scen5t'], act, end, fx, paint, cam, endFx, endingSky, ending };
})();
