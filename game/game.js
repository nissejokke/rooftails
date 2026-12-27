// Ritar spelet i 480 x 270 pixlar (320 x 270 på stående mobil) och sköter tangenter, pekskärm och menyer.
{
  let W = 480, H = 270; const $ = id => document.getElementById(id), L = LEVEL, FN = L.fish.length;
  const cv = $('game'), g = cv.getContext('2d'); const IMG = {}; let s = SIM.create(), mode = 'title', camX = 0, camY = 30, tick = 0, idle = 99, dist = 0, meow = 0, hold = {}, press = false, parts = [], dip = 0, dipRope = -1, squash = {}, pigeons = [], hudZ = 1;
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v, R = Math.round;
  const h2 = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x) };

  function fit() { const d = window.devicePixelRatio || 1, box = $('stage').getBoundingClientRect(), w = box.width < 640 && box.height > box.width ? 320 : 480; if (w !== W || cv.width !== w) { W = w; cv.width = W; cv.height = H } const q = Math.min(box.width / W, box.height / H), k = box.width < 640 ? q : Math.max(1, Math.floor(q * d)) / d; $('screen').style.width = W * k + 'px'; $('screen').style.height = H * k + 'px'; $('screen').style.setProperty('--u', k * W / 320 + 'px'); hudZ = k < 1 ? 3 : k < 1.5 ? 2 : 1 }
  const newPigeons = () => { pigeons = []; L.pigeons.forEach((p, k) => { const y = SIM.roofAt(p.x).y; for (let i = 0; i < p.n; i++) pigeons.push({ x: p.x + i * 17 - 14 + h2(k * 9 + i) * 5, y, dir: h2(k + i * 3) < .5 ? -1 : 1, fly: 0, vx: 0, vy: 0, o: h2(k * 5 + i) * 200 | 0 }) }) };

  // ---- små bokstäver och siffror
  const F3 = { 0: '75557', 1: '26227', 2: '71747', 3: '71717', 4: '55711', 5: '74717', 6: '74757', 7: '71122', 8: '75757', 9: '75717', '/': '11244', M: '57755', J: '11152', A: '25755', U: '55557', x: '05250' };
  const text = (t, x, y, c, sh) => { for (const ch of t) { const r = F3[ch]; if (r) for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (+r[j] >> (2 - i) & 1) { if (sh) { g.fillStyle = sh; g.fillRect(x + i + 1, y + j + 1, 1, 1) } g.fillStyle = c; g.fillRect(x + i, y + j, 1, 1) } x += 4 } };
  const item = (i, j, w, h, x, y, flip) => { x = R(x); y = R(y); if (flip) { g.save(); g.translate(x + w, y); g.scale(-1, 1); g.drawImage(IMG.items, i * 24, j * 24, w, h, 0, 0, w, h); g.restore() } else g.drawImage(IMG.items, i * 24, j * 24, w, h, x, y, w, h) };
  const puff = (x, y, n, c, v = 30) => { for (let i = 0; i < n; i++) parts.push({ x, y, vx: rnd(-v, v), vy: rnd(-v * .8, -4), life: rnd(16, 34), c: Array.isArray(c) ? c[i % c.length] : c, g: 60 }) };

  // ---- händelser från reglerna
  function events() { for (const e of s.ev) { const [t, i] = e.split(':'); (SOUND.fx[t === 'retry' ? 'x' : t] || (() => {}))();
      if (t === 'fish') puff(L.fish[i][0], L.fish[i][1], 7, ['#fff3d2', '#8fd0d8', '#ffd098'], 45); if (t === 'jump' || t === 'land') puff(s.x, s.y - 1, 3, '#c5588a', 18); if (t === 'thud') puff(s.x, s.y - 1, 7, '#e3b9c8', 34);
      if (t === 'bounce') { squash[i] = 10; puff(s.x, s.y, 5, '#fff3d2', 40) } if (t === 'stomp') puff(s.crows[i].x, s.crows[i].y, 10, ['#3a2269', '#5b2c7c', '#853a88'], 50); if (t === 'hurt') puff(s.x, s.y - 12, 8, ['#ff5a72', '#ffd0c8'], 50);
      if (t === 'lantern') { puff(L.lanterns[i].x, SIM.roofAt(L.lanterns[i].x).y - 20, 14, ['#ffd98a', '#fff3d2'], 50); say('Lyktan är tänd. Här börjar du om ifall du ramlar.') } if (t === 'retry') { say('Upp igen! Du har tre nya hjärtan.') } if (t === 'fall' || t === 'retry') idle = 0; if (t === 'win') win() } }
  let sayT = 0; const say = t => { $('say').textContent = t; $('say').className = 'on'; sayT = 200 };

  // ---- ett steg
  function update() { tick++; if (sayT && !--sayT) $('say').className = ''; if (meow) meow--;
    if (mode === 'play') { SIM.step(s, { l: hold.l, r: hold.r, d: hold.d, jump: hold.j, press }); press = false; events(); dist += Math.abs(s.vx) / 60; idle = s.ground && Math.abs(s.vx) < 4 && !hold.l && !hold.r ? idle + 1 : 0;
      if (tick === 260 && s.x < 100) say('Gå med pilarna, hoppa med mellanslag.') }
    for (const k in squash) if (squash[k]) squash[k]--;
    const rope = s.ground && s.on >= 0 && SIM.surfs[s.on].type === 'rope'; if (rope) dipRope = SIM.surfs[s.on].id; dip += ((rope ? 4 : 0) - dip) * .18;
    const look = mode === 'title' ? 84 : s.face * 38, tx = clamp(s.x + look - W / 2, 0, L.w - W), ty = clamp(s.y - 175, -80, L.h - H); camX += (tx - camX) * (mode === 'title' ? 1 : .07); camY += (ty - camY) * (s.ground ? .07 : .045); if (s.y - camY < 50) camY = Math.max(-80, s.y - 50); if (s.y - camY > 226) camY = clamp(s.y - 226, -80, L.h - H);
    for (const p of pigeons) { if (!p.fly) { if (Math.abs(p.x - s.x) < (meow > 25 ? 90 : 34) && Math.abs(p.y - s.y) < 50 && mode === 'play') { p.fly = 1; p.dir = p.x > s.x ? 1 : -1; p.vx = p.dir * rnd(50, 95); p.vy = -rnd(50, 90); if (Math.random() < .5) SOUND.fx.coo(); puff(p.x, p.y - 4, 2, '#e3b9c8', 20) } } else { p.fly++; p.x += p.vx / 60; p.y += p.vy / 60; p.vy -= .3 } }
    parts = parts.filter(p => { p.x += p.vx / 60; p.y += p.vy / 60; p.vy += p.g / 60; return --p.life > 0 }) }

  // ---- rita
  const layer = (img, f, y) => { const w = img.width; let x = -R(camX * f) % w; for (; x < W; x += w) g.drawImage(img, x, R(y)) };
  const smoke = (x, y, n, seed, wide) => { for (let i = 0; i < n; i++) { const u = ((i + tick / (wide ? 26 : 60) + seed) % n) / n, px = x + (wide ? Math.sin(u * 9 + i * 2) * 7 : u * u * 30 + Math.sin(u * 8 + seed) * 2) - camX, py = y - u * (wide ? 92 : 46) - camY, r = wide ? 4 + u * 5 : 2 + u * 5; if (px < -20 || px > W + 20) continue; g.fillStyle = wide ? '#e3b9c8' : '#91508f'; g.globalAlpha = (1 - u) * (wide ? .45 : .6); disc(R(px), R(py), r); g.fillStyle = '#f0a088'; g.globalAlpha *= .7; disc(R(px + r * .4), R(py - r * .3), r * .45) } g.globalAlpha = 1 };
  const disc = (x, y, r) => { for (let j = -r | 0; j <= r; j++) { const w = Math.sqrt(r * r - j * j) | 0; g.fillRect(x - w, y + j, w * 2 + 1, 1) } };
  const glow = (x, y, r, c, a) => { g.globalCompositeOperation = 'lighter'; g.fillStyle = c; for (const k of [1, .66, .36]) { g.globalAlpha = a; disc(R(x), R(y), r * k) } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' };
  const ropeY = (i, x) => { const r = L.ropes[i]; let y = r.at(x); if (i === dipRope && dip > .1) y += dip * Math.max(0, 1 - Math.abs(x - s.x) / 60); return y };
  const WASH = [['#fff3d2', 15, 17], ['#ff5a72', 11, 12], ['#8fd0d8', 9, 20], ['#fff3d2', 18, 15], ['#fcae7c', 11, 13], ['#c5588a', 10, 16]];
  function drawRope(r, i) { if (r.x1 < camX - 5 || r.x0 > camX + W + 5) return;
    if (r.wash) { let x = r.x0 + 12; WASH.forEach(([c, w, h], k) => { for (let a = 0; a < w; a++) { const top = ropeY(i, x + a), sw = Math.sin(tick / 26 + k + a * .22), len = h + R(sw * 1.4); for (let j = 0; j < len; j++) { const lx = R(x + a + sw * j * .09 - camX); g.fillStyle = c; g.fillRect(lx, R(top + j - camY), 1, 1) } if ((a + k) % 5 === 0 || a === w - 1) { g.fillStyle = 'rgba(58,34,105,.3)'; g.fillRect(R(x + a - camX), R(top - camY), 1, len) } } g.fillStyle = '#341a3f'; g.fillRect(R(x + 1 - camX), R(ropeY(i, x + 1) - camY) - 1, 1, 3); g.fillRect(R(x + w - 2 - camX), R(ropeY(i, x + w - 2) - camY) - 1, 1, 3); x += w + 7 }) }
    g.fillStyle = '#1f1233'; for (let x = r.x0; x <= r.x1; x++) g.fillRect(R(x - camX), R(ropeY(i, x) - camY), 1, 1);
    if (r.lamps) for (let k = 1; k < 8; k++) { const x = r.x0 + (r.x1 - r.x0) * k / 8, y = ropeY(i, x) + 1, on = Math.sin(tick / 22 + k * 2.1) > -.7; if (on) glow(x - camX, y + 2 - camY, 8, '#6a3010', .35); g.fillStyle = on ? '#ffd98a' : '#c06a50'; g.fillRect(R(x - camX) - 1, R(y - camY) + 1, 3, 2); g.fillStyle = on ? '#fff3d2' : '#ffb35c'; g.fillRect(R(x - camX), R(y - camY) + 1, 1, 1) } }
  function drawCat() { let row, f, p = tick / 60; const v = Math.abs(s.vx);
    if (mode === 'title') { row = 5; f = p / 3.2 } else if (s.won) { row = 0; f = p / 2.4 } else if (!s.ground) { row = s.vy < 0 && !(s.stun) ? 3 : 4; f = p } else if (v > 92) { row = 2; f = dist / 33 } else if (v > 6) { row = 1; f = dist / 17 } else if (idle < 70) { row = 7; f = p / 2 } else if (idle < 620) { row = 0; f = p / 2.4 } else if (idle < 720) { row = 6; f = p } else { row = 5; f = p / 3.2 }
    if (s.inv && s.inv % 8 < 4 && mode === 'play') return; const fr = Math.floor(((f % 1) + 1) % 1 * 12) % 12, left = s.face < 0; let y = s.y; if (s.on >= 0 && SIM.surfs[s.on].type === 'rope') y += dip;
    const x = R(s.x - camX), yy = R(y - camY) - 43 + (row === 0 || row === 5 ? 1 : 0); if (left) { g.save(); g.translate(x + 30, yy); g.scale(-1, 1); g.drawImage(IMG.cat, fr * 64, (row + 8) * 48, 64, 48, 0, 0, 64, 48); g.restore() } else g.drawImage(IMG.cat, fr * 64, row * 48, 64, 48, x - 30, yy, 64, 48);
    if (row === 5) { const u = (p / 2.6) % 1; g.fillStyle = '#fff3d2'; const zx = x + 18 + R(u * 6), zy = yy + 24 - R(u * 12); g.globalAlpha = 1 - u; g.fillRect(zx, zy, 4, 1); g.fillRect(zx + 2, zy + 1, 1, 1); g.fillRect(zx + 1, zy + 2, 1, 1); g.fillRect(zx, zy + 3, 4, 1); g.globalAlpha = 1 }
    if (meow) bubble(x + (left ? -34 : 12), yy + 1, 'MJAU') }
  const bubble = (x, y, t) => { const w = t.length * 4 + 5; g.fillStyle = '#24102e'; g.fillRect(x - 1, y, w + 2, 11); g.fillRect(x, y - 1, w, 13); g.fillStyle = '#fff3d2'; g.fillRect(x, y, w, 11); g.fillRect(x + 3, y + 11, 3, 1); g.fillRect(x + 3, y + 12, 1, 1); text(t, x + 3, y + 3, '#7d3447') };
  function draw() { g.imageSmoothingEnabled = false; const cy = L.h - H - camY; g.drawImage(IMG.sky, (W - 480) / 2, 0);
    g.fillStyle = '#341a3f'; for (let i = 0; i < 5; i++) { const x = R(((i * 17 + tick * .09 + 120) % (W + 100)) - 40), y = 66 + (i * 7) % 17 + R(Math.sin(tick / 50 + i) * 2), u = (tick >> 3) + i & 3, a = u === 1 ? 2 : u === 3 ? -1 : 1; g.fillRect(x, y, 1, 1); g.fillRect(x - 1, y - (a > 1 ? 1 : 0), 1, 1); g.fillRect(x + 1, y - (a > 1 ? 1 : 0), 1, 1); g.fillRect(x - 2, y - a, 1, 1); g.fillRect(x + 2, y - a, 1, 1) }
    layer(IMG.city1, .08, 44 + cy * .05); layer(IMG.city2, .18, 40 + cy * .1); layer(IMG.city3, .36, 44 + cy * .2);
    L.chimneys.forEach((c, i) => { const y = SIM.roofAt(c.x).y - c.h; c.vent ? smoke(c.x + c.w / 2, y, 11, i, true) : smoke(c.x + c.w / 2, y - 2, 8, i * 1.7) }); L.stacks.forEach((c, i) => smoke(c.x + c.w / 2, c.y - 2, 7, i + 3));
    g.drawImage(IMG.level, -clamp(R(camX), 0, L.w - W), -R(camY));
    for (const d of L.dormers) glow(d.x + 27 - camX, SIM.roofAt(d.x).y - 12 - camY, 38, '#5a2c0c', .15); glow(2655 - camX, 168 - camY, 40, '#5a2c0c', .15);
    L.ropes.forEach(drawRope); L.lanterns.forEach((c, i) => { const y = SIM.roofAt(c.x).y, on = i <= s.cp; if (on) glow(c.x - camX, y - 19 - camY, 20 + Math.sin(tick / 9) * 1.5, '#7a3e10', .3); item(on ? 11 : 10, 0, 24, 24, c.x - 11 - camX, y - 24 - camY) });
    L.bouncers.forEach((b, i) => { const y = SIM.roofAt(b.x).y; squash[i] > 3 ? g.drawImage(IMG.items, 48, 24, 40, 24, R(b.x - camX), R(y - 24 - camY), 40, 24) : item(0, 1, 40, 24, b.x - camX, y - 24 - camY) });
    { const x = SIM.liftX(s.frame) - camX, y = L.lift.y - camY; if (x > -60 && x < W + 20) { g.fillStyle = '#341a3f'; g.fillRect(R(2154 - camX), R(y) - 62, 204, 1); g.fillRect(R(x) + 5, R(y) - 61, 1, 61); g.fillRect(R(x) + 34, R(y) - 61, 1, 61); g.fillStyle = '#d46a4c'; g.fillRect(R(x) + 3, R(y) - 64, 5, 4); g.fillRect(R(x) + 32, R(y) - 64, 5, 4); item(4, 1, 40, 8, x, y) } }
    L.fish.forEach((f, i) => { if (s.got[i]) return; const x = f[0] - 5 - camX, y = f[1] - 3 + Math.sin(tick / 18 + f[0] / 20) * 2 - camY; if (x < -14 || x > W) return; item(7, 0, 12, 7, x, y); const k = (tick + i * 23) % 150; if (k < 14) { g.fillStyle = '#fff3d2'; const q = k < 4 || k > 10 ? 0 : 1; g.fillRect(R(x) + 3 - q, R(y), 1 + q * 2, 1); g.fillRect(R(x) + 3, R(y) - q, 1, 1 + q * 2) } });
    for (const p of pigeons) { const x = p.x - camX; if (x < -20 || x > W + 20 || p.y < camY - 30) continue; const f = p.fly ? 5 + (p.fly >> 2 & 1) : (tick + p.o) % 190 < 34 && (tick >> 3) & 1 ? 4 : 3; item(f, 0, 12, 8, x - 5, p.y - 8 - camY, p.dir > 0) }
    { const f = Math.floor(tick / 60 / 2.6 * 12) % 12; g.save(); g.translate(R(2712 - camX), R(191 - camY) - 43); g.scale(-1, 1); g.drawImage(IMG.friend, f * 64, 0, 64, 48, 0, 0, 64, 48); g.restore() }
    s.crows.forEach(c => { if (c.y < camY - 30) return; item(c.away ? 1 + (tick >> 2 & 1) : 1 + (tick >> 3 & 1), 0, 24, 17, c.x - 12 - camX, c.y - 11 - camY, c.dir < 0) });
    drawCat(); for (const p of parts) { g.fillStyle = p.c; const z = p.life > 12 ? 2 : 1; g.fillRect(R(p.x - camX), R(p.y - camY), z, z) }
    if (s.won) { const u = (tick >> 4) & 1; for (const [r, j] of [['0110110', 0], ['1111111', 1], ['1111111', 2], ['0111110', 3], ['0011100', 4], ['0001000', 5]]) [...r].forEach((q, i) => { if (+q) { g.fillStyle = j === 1 && i === 2 ? '#ffd0c8' : '#ff5a72'; g.fillRect(R(2642 - camX) + i, R(138 - camY) - u + j, 1, 1) } }) }
    if (mode !== 'title') { g.save(); g.scale(hudZ, hudZ); if (hudZ > 1) g.translate(-4, -4); for (let i = 0; i < 3; i++) item(i < s.hearts ? 8 : 9, 0, 8, 8, 8 + i * 9, 8); item(7, 0, 12, 7, 8, 19); const n = s.got.filter(Boolean).length; text('x' + n + '/' + FN, 22, 20, '#fff3d2', '#17113a'); g.restore() } }

  // ---- menyer
  const show = id => { for (const p of ['title', 'pause', 'win']) $(p).hidden = p !== id; $('pads').classList.toggle('on', !id); $('bpause').hidden = mode !== 'play' };
  const time = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  function play(fresh) { SOUND.init(); if (fresh) { s = SIM.create(); newPigeons(); parts = []; camX = 0; camY = L.h - H; tick = 0 } mode = 'play'; idle = 0; hold = {}; press = false; show(null); SOUND.music(true); if (document.activeElement) document.activeElement.blur() }
  function pause() { if (mode !== 'play') return; mode = 'pause'; hold = {}; show('pause'); SOUND.music(false); $('resume').focus() }
  function win() { mode = 'won'; hold = {}; SOUND.music(false); const n = s.got.filter(Boolean).length; let best = null; try { best = +localStorage.getItem('takasar-tid') || null; if (!best || s.time < best) localStorage.setItem('takasar-tid', s.time) } catch {}
    $('wfish').textContent = n + ' av ' + FN; $('wtime').textContent = time(s.time); $('wbest').textContent = best && best <= s.time ? 'Din bästa tid är ' + time(best) + '.' : 'Det är din bästa tid hittills.'; $('wline').textContent = n === FN ? 'Alla fiskar är med. Det blir kalas i kväll.' : 'Kompisen har väntat med maten. ' + (FN - n === 1 ? 'En fisk' : FN - n + ' fiskar') + ' är kvar där ute.'; setTimeout(() => { if (mode === 'won') { show('win'); $('again').focus() } }, 1500) }
  const doMeow = () => { if (mode === 'play' && meow < 15) { meow = 50; SOUND.fx.meow() } };
  const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowDown: 'd', KeyS: 'd', ArrowUp: 'j', KeyW: 'j', Space: 'j' };
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = KEY[e.code]; if (k && mode === 'play') { e.preventDefault(); if (k === 'j' && !hold.j) press = true; hold[k] = true; return } if (e.repeat) return;
    if (e.code === 'KeyE') doMeow(); if (e.code === 'KeyM') sound(); if (e.code === 'KeyP' || e.code === 'Escape') mode === 'play' ? pause() : mode === 'pause' && play(); if ((e.code === 'Enter' || e.code === 'Space') && mode === 'title' && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); play(true) } });
  addEventListener('keyup', e => { const k = KEY[e.code]; if (k) hold[k] = false });
  for (const b of document.querySelectorAll('#pads button')) { const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId) } catch {} if (k === 'm') return doMeow(); if (k === 'j') press = true; hold[k] = true; b.classList.add('down') }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { hold[k] = false; b.classList.remove('down') }); b.addEventListener('contextmenu', e => e.preventDefault()) }
  const sound = () => { SOUND.toggle(); lab() }, lab = () => { $('bsound').setAttribute('aria-pressed', SOUND.on); $('bsound').textContent = SOUND.on ? 'Ljud på' : 'Ljud av' };
  $('start').onclick = () => play(true); $('resume').onclick = () => play(); $('restart').onclick = $('again').onclick = () => play(true); $('bpause').onclick = pause; $('bsound').onclick = () => { SOUND.init(); sound(); $('bsound').blur() };
  addEventListener('blur', pause); document.addEventListener('visibilitychange', () => { if (document.hidden) pause() }); addEventListener('resize', fit);

  // ---- start
  let last = 0, acc = 0; const loop = t => { acc += Math.min(.1, (t - last) / 1000 || 0); last = t; let n = 0; while (acc >= 1 / 60 && n++ < 6) { acc -= 1 / 60; if (mode !== 'pause') update() } draw(); requestAnimationFrame(loop) };
  const names = ['sky', 'city1', 'city2', 'city3', 'level', 'cat', 'friend', 'items'];
  Promise.all(names.map(n => new Promise((ok, no) => { const i = IMG[n] = new Image(); i.onload = ok; i.onerror = () => no(new Error(n)); i.src = 'assets/' + n + '.png' }))).then(() => { fit(); lab(); newPigeons(); $('start').disabled = false; $('start').textContent = 'Börja'; const hot = window.claude?.hot; hot?.snapshot?.(() => mode === 'title' ? null : { cp: s.cp, got: s.got, time: s.time }); const back = d => { if (d && d.got && d.got.length === FN) { s.cp = d.cp; s.got = d.got; s.time = d.time; if (d.cp >= 0) { s.x = L.lanterns[d.cp].x; s.y = SIM.roofAt(s.x).y } mode = 'pause'; show('pause') } }; hot?.ready ? hot.ready(back) : back(hot?.data); requestAnimationFrame(loop) }).catch(e => { $('start').textContent = 'Bilderna kunde inte laddas' });
  window.TAKASAR = { get state() { return s }, get mode() { return mode }, warp(x) { s.x = x; s.y = SIM.roofAt(x).y; s.vx = s.vy = 0; s.ground = true; s.on = -1; camX = clamp(x - W / 2, 0, L.w - W); camY = clamp(s.y - 175, -80, L.h - H) } };
}
