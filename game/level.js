// Banorna som data. Används av både spelet och verktyget som ritar bilderna.
// Koordinater i pixlar, y nedåt. y på tak = taknockens höjd.
// Bana 1: fyra ställen kräver varsin teknik: lådtornet (tass), brandmuren (klättra), breda gluggen (rusa), släta väggen (språng).
const BANA1 = {
  id: 1, name: 'Skymning', tid: 'takasar-tid-3', home: 'Hemma igen',
  art: { sky: 'sky', city1: 'city1', city2: 'city2', city3: 'city3', level: 'level', cat: 'cat', items: 'items' },
  look: { bird: '#341a3f', line: '#1f1233', cable: '#341a3f', smoke: ['#91508f', '#f0a088'] },
  w: 4745, h: 300, start: { x: 60, y: 205 }, goalX: 4621,
  roofs: [ // brick = tegelgavlar som klorna fäster i
    { x: -20, w: 380, y: 205 }, { x: 410, w: 270, y: 195 }, { x: 800, w: 260, y: 182 },
    { x: 1078, w: 252, y: 120 }, { x: 1395, w: 300, y: 200 }, { x: 1930, w: 230, y: 172 },
    { x: 2690, w: 250, y: 190 }, { x: 2990, w: 240, y: 180 }, { x: 3230, w: 190, y: 70, brick: 1 }, { x: 3558, w: 187, y: 70 }, { x: 3745, w: 260, y: 215 }, { x: 4005, w: 180, y: 145 },
    { x: 4375, w: 370, y: 190 },
  ],
  stacks: [{ x: 1756, w: 28, y: 178 }, { x: 1846, w: 28, y: 160 }],            // fristående skorstenar
  chimneys: [{ x: 160, w: 26, h: 28, pipes: 1 }, { x: 950, w: 32, h: 58, vent: 1 }, { x: 1470, w: 26, h: 34, pipes: 1 }, { x: 2070, w: 28, h: 38, pipes: 1 }, { x: 4465, w: 28, h: 32, pipes: 1 }],
  dormers: [{ x: 500 }, { x: 1985 }],
  crates: [{ x: 300, n: 5 }, { x: 905, n: 1 }, { x: 4545, n: 2 }],             // n lådor på varandra
  planks: [{ x: 1610, w: 60, y: 98 }],
  bouncers: [{ x: 600, w: 36 }, { x: 1560, w: 36 }],
  loose: [{ x: 2202, y: 172 }, { x: 2282, y: 160 }, { x: 2362, y: 170 }, { x: 2442, y: 150 }, { x: 2522, y: 162 }, { x: 2602, y: 176 }], // lösa plankor, 44 breda, rasar strax efter att katten klivit på
  towers: [{ x: 2790, w: 96, y: 8, wall: 20, foot: 146 }],                     // klockstapel på ben: två tegelväggar med ett schakt emellan
  bells: [{ x: 2838, y: 38 }],
  gold: [[527, 48], [2838, 52], [3431, 128]],                                 // gömda: över takkupan, i klockstapeln, nedanför brandmurens högra kant
  ropes: [
    { x0: 666, y0: 167, x1: 814, y1: 154, sag: 15, wash: 1 },
    { x0: 1318, y0: 92, x1: 1410, y1: 160, sag: 8, lamps: 1 },
  ],
  lift: { x0: 4193, x1: 4327, w: 40, y: 172, period: 5 },
  lanterns: [{ x: 440 }, { x: 1125 }, { x: 1950 }, { x: 2712 }, { x: 3260 }, { x: 3775 }],
  crows: [{ x0: 1170, x1: 1300, y: 104 }, { x0: 1500, x1: 1552, y: 182 }, { x0: 3065, x1: 3165, y: 163 }, { x0: 3630, x1: 3715, y: 53 }, { x0: 4400, x1: 4457, y: 172 }],
  pigeons: [{ x: 225, n: 3 }, { x: 578, n: 2 }, { x: 1040, n: 2 }, { x: 1660, n: 3 }, { x: 2130, n: 2 }, { x: 2915, n: 2 }, { x: 3045, n: 2 }, { x: 3850, n: 3 }, { x: 4110, n: 3 }, { x: 4515, n: 2 }],
  antennas: [[22, 40], [848, 34], [1215, 38], [3380, 36], [3600, 34], [4155, 36], [4508, 40]],
  fish: [ // tredje talet: fisken ligger i den lådan
    [118, 190], [173, 160], [173, 144], [250, 168], [310, 194, 0], [385, 160], [470, 180], [527, 124], [584, 180], [650, 76], [682, 64], [714, 68], [746, 88],
    [705, 150], [740, 146], [775, 142], [860, 166], [915, 171, 1], [966, 96], [966, 76], [966, 56],
    [1060, 70], [1150, 104], [1235, 78], [1310, 104], [1365, 112], [1440, 184], [1483, 148], [1578, 130], [1625, 84], [1655, 84],
    [1728, 150], [1770, 158], [1815, 132], [1860, 140], [1905, 132], [2012, 100], [2084, 116], [2145, 156],
    [2224, 150], [2304, 138], [2384, 148], [2464, 128], [2544, 140], [2624, 154], [2760, 174], [2965, 150], [3100, 132], [3218, 128], [3218, 96], [3340, 54], [3456, 26], [3489, 14], [3522, 24], [3670, 24],
    [3765, 130], [3870, 114], [3987, 122], [4070, 129],
    [4260, 146], [4260, 126], [4479, 138], [4555, 179, 2],
  ],
  // lektioner: en skylt vid varje ny teknik och en spökkatt som visar rörelsen medan katten är mellan x0 och x1.
  // go styr spökkatten med samma regler som i spelet: s är spökkatten, t steget, m dess minne. Svaret är knapparna den håller. ok = den lyckades
  lessons: [
    { k: 'jump', title: 'HOPPA', sign: 92, x0: 0, x1: 172, keys: ['r', 'j'], from: 70, go: (s, t, m) => { if (s.x > 126 && s.ground && !m.done) { m.h = 24; m.done = 1 } return { r: s.x < 222, j: m.h-- > 0 } }, ok: s => s.ground && s.x > 200 },
    { k: 'paw', title: 'SLÅ', sign: 224, x0: 196, x1: 300, crate: 0, keys: ['x'], from: 286, go: (s, t) => ({ x: t > 20 && t % 42 < 9 }), ok: s => s.crates[0] < 3 },
    { k: 'high', title: 'HÖGT HOPP', sign: 874, x0: 815, x1: 1074, keys: ['r', 'j'], from: 856, go: (s, t, m) => { if (s.ground && s.x > 880 && s.x < 945 && !(m.h > 0) && !m.w) { m.h = 24; m.w = 34 } if (m.w) m.w--; return { r: s.x < 1112, j: m.h-- > 0 } }, ok: s => s.ground && s.y === 120 },
    { k: 'stomp', title: 'STUDSA', sign: 1160, x0: 1130, x1: 1300, crow: 0, at: 1290, keys: ['r', 'j'], from: 1146, go: (s, t, m) => { if (s.crows[0].x - s.x < 98) m.j = 1; return { r: s.x < 1306 && !(m.j && s.crows[0].away && s.vy > 0), j: m.j } }, ok: s => s.crows[0].away > 0 },
    { k: 'bell', title: 'VÄGGHOPP', sign: 2758, x0: 2735, x1: 2872, keys: ['l', 'r', 'j'], from: 2838, go: (s, t, m) => { m.d = m.d || 1; if (s.climb) m.c = (m.c || 0) + 1; if (t === 12 || m.c > 14) { if (m.c > 14) m.d = -m.d; m.c = 0; m.h = 20 } return { r: t > 8 && m.d > 0 && !s.bell, l: m.d < 0 && !s.bell, j: m.h-- > 0 } }, ok: s => s.bell > 0 || s.y < 62 },
    { k: 'glide', title: 'GLID', sign: 3014, x0: 2870, x1: 3075, crow: 2, at: 3160, keys: ['r', 'f', 'd'], from: 2880, go: (s, t, m) => { if (s.x > 2926 && !m.a) { m.a = 1; m.h = 18 } if (s.ground && s.x > 3060) m.g = 1; return { r: !m.g || s.vx > 20, f: !m.g, d: m.g, j: m.h-- > 0 } }, ok: s => s.crows[2].away > 0 },
    { k: 'climb', title: 'KLÄTTRA', sign: 3176, x0: 3120, x1: 3228, keys: ['r', 'j'], from: 3180, go: (s, t, m) => { if (s.x > 3198 && !m.a) { m.a = 1; m.h = 24 } return { r: s.x < 3262, j: m.h-- > 0 } }, ok: s => s.ground && s.y === 70 },
    { k: 'rush', title: 'RUSA', sign: 3312, x0: 3240, x1: 3422, keys: ['r', 'f', 'j'], from: 3270, go: (s, t, m) => { if (s.x > 3408 && !m.a) { m.a = 1; m.h = 30 } return { r: s.x < 3580, f: s.x < 3575, j: m.h-- > 0 } }, ok: s => s.ground && s.x > 3555 },
    { k: 'leap', title: 'SPRÅNG', sign: 3930, x0: 3880, x1: 4006, keys: ['d'], from: 3976, go: (s, t) => ({ d: t > 15 && t < 60, r: t > 72 && s.x < 4040 }), ok: s => s.ground && s.y === 145 },
  ],
  // tips visas när katten kommer in mellan x0 och x1
  tips: [
    { x0: 2095, x1: 2165, k: 'loose' },
  ],
};
// Bana 2: natt. Tre ställen kräver varsin rörelse: första huset (kanthugg), stupet efter fiskskylten (skatstuds) och mjölkskylten (glid).
// Däremellan ned i en gränd och upp igen. Mellan low[0] och low[1] finns mark långt under taken.
const BANA2 = {
  id: 2, name: 'Månsken', tid: 'takasar-tid-b2-1', home: 'Framme!', night: 1,
  art: { sky: 'sky2', city1: 'city1b', city2: 'city2b', city3: 'city3b', level: 'level2', cat: 'cat2', items: 'items' },
  look: { bird: '#43639c', line: '#8fb0cf', cable: '#6183b4', smoke: ['#2f4a86', '#6183b4'] },
  w: 4720, h: 520, base: 300, low: [1600, 2740], start: { x: 60, y: 200 }, goalX: 4596,
  roofs: [
    { x: -20, w: 350, y: 200 }, { x: 460, w: 300, y: 143 }, { x: 856, w: 184, y: 143 }, { x: 1380, w: 230, y: 110 },
    { x: 2740, w: 200, y: 250, brick: 1 }, { x: 3045, w: 260, y: 195 }, { x: 3401, w: 100, y: 195 }, { x: 3786, w: 170, y: 121 }, { x: 4300, w: 420, y: 190 },
  ],
  streets: [{ x: 1610, w: 1130, y: 470 }],
  balconies: [{ x: 412, w: 48, y: 200 }, { x: 1612, w: 44, y: 190, right: 1 }, { x: 1612, w: 66, y: 280, right: 1 }, { x: 1612, w: 44, y: 370, right: 1 }, { x: 2690, w: 48, y: 380 }, { x: 3738, w: 48, y: 178 }],
  lows: [{ kind: 'neon', text: 'FISK', x: 787, y: 20, w: 52, h: 109 }, { kind: 'van', x: 2150, y: 400, w: 132, h: 56 }, { kind: 'neon', text: 'MJÖLK', x: 3327, y: 72, w: 62, h: 109 }], // låga passager: 14 pixlar fritt under
  cans: [{ x: 1880, w: 18, h: 24 }, { x: 1902, w: 18, h: 24 }, { x: 2570, w: 56, h: 34, big: 1 }],
  fences: [{ x: 1945, w: 165, h: 60 }],
  lamps: [{ x: 1790 }, { x: 2128 }, { x: 2520 }],
  chimneys: [{ x: 150, w: 26, h: 28, pipes: 1 }, { x: 4500, w: 28, h: 32, pipes: 1 }],
  dormers: [{ x: 1490 }, { x: 2850 }],
  crates: [{ x: 1640, n: 2 }, { x: 4455, n: 1 }],
  bouncers: [{ x: 885, w: 36 }],
  loose: [{ x: 762, y: 143, t: 50 }, { x: 806, y: 143, t: 50 }, { x: 3307, y: 195, t: 44 }, { x: 3351, y: 195, t: 44 }, { x: 3975, y: 118 }, { x: 4120, y: 104 }],
  birds: [[1122, 138], [1208, 126], [1294, 114], [2660, 348], [3580, 188], [3664, 174], [4062, 112], [4215, 98]], // skator som flaxar på stället. De kommer tillbaka efter en stund
  gold: [[813, 6], [1650, 458, 0], [2590, 285]],                              // gömda: ovanpå skylten, i en låda under brandtrappan, till vänster om skatan i gränden
  ropes: [{ x0: 2330, y0: 426, x1: 2450, y1: 426, sag: 12, wash: 1 }, { x0: 2926, y0: 222, x1: 3060, y1: 165, sag: 10, lamps: 1 }],
  lanterns: [{ x: 490 }, { x: 960 }, { x: 1420 }, { x: 1710 }, { x: 2480 }, { x: 2790 }, { x: 3090 }, { x: 3440 }, { x: 3825 }],
  crows: [{ x0: 575, x1: 690, y: 126 }, { x0: 1740, x1: 1855, y: 464, hog: 1 }, { x0: 1960, x1: 2095, y: 464, hog: 1 }, { x0: 2175, x1: 2260, y: 464, hog: 1 }, { x0: 3150, x1: 3250, y: 178 }, { x0: 4350, x1: 4430, y: 172 }],
  pigeons: [{ x: 230, n: 3 }, { x: 700, n: 2 }, { x: 1010, n: 2 }, { x: 1570, n: 2 }, { x: 1930, n: 2 }, { x: 2380, n: 3 }, { x: 2830, n: 2 }, { x: 3275, n: 2 }, { x: 3900, n: 3 }, { x: 4540, n: 2 }],
  antennas: [[24, 40], [735, 36], [1020, 34], [1395, 38], [3065, 36], [3480, 34], [3940, 36], [4320, 40]],
  fish: [
    [163, 156], [250, 184], [300, 184], [372, 150], [436, 184], [436, 160], [520, 127], [600, 127], [640, 127], [680, 127], [785, 135], [813, 135], [841, 135],
    [905, 60], [905, 40], [1080, 104], [1165, 84], [1251, 70], [1337, 56], [1440, 94], [1517, 40], [1580, 94],
    [1680, 150], [1640, 174], [1660, 264], [1690, 330], [1640, 354], [1690, 420], [1800, 456], [1840, 456], [1900, 424], [1970, 396], [2020, 396], [2070, 396], [2025, 456], [2190, 460], [2216, 460], [2242, 460], [2180, 386], [2250, 386],
    [2360, 416], [2390, 419], [2420, 416], [2598, 420], [2712, 430], [2724, 330], [2724, 290], [2877, 170], [2960, 190], [3010, 170],
    [3150, 179], [3200, 179], [3250, 179], [3325, 187], [3356, 187], [3387, 187], [3540, 150], [3622, 134], [3700, 122], [3762, 162], [3762, 138], [3870, 105],
    [3997, 100], [4030, 70], [4095, 62], [4142, 86], [4185, 56], [4260, 62], [4300, 120], [4390, 174], [4465, 179, 1], [4514, 140],
  ],
  tips: [
    { x0: 270, x1: 455, k: 'ledge' }, { x0: 540, x1: 760, k: 'tunnel' }, { x0: 975, x1: 1040, k: 'birds' }, { x0: 1560, x1: 1625, k: 'down' }, { x0: 1725, x1: 1850, k: 'hog', crow: 1 }, { x0: 2110, x1: 2150, k: 'van' }, { x0: 2630, x1: 2738, k: 'up' }, { x0: 3130, x1: 3300, k: 'combo' },
  ],
};
// Bana 3: gryning i hamnen. Katten bär en skatunge som fladdrar när man håller kvar hoppet, så att fallet bromsas.
// Två ställen kräver fladdret: det breda vattnet efter bryggan och vinden upp till kranen.
const BANA3 = {
  id: 3, name: 'Gryning', tid: 'takasar-tid-b3-1', home: 'Ungen är hemma!', chick: 1, harbor: 1,
  art: { sky: 'sky3', city1: 'city1c', city2: 'city2c', city3: 'city3c', level: 'level3', cat: 'cat', items: 'items' },
  look: { bird: '#5a6a98', line: '#4a3a58', cable: '#4a3a58', smoke: ['#e3b9c8', '#fff3d2'] },
  w: 4935, h: 520, water: 470, start: { x: 60, y: 430 }, goalX: 4825,
  roofs: [{ x: 3260, w: 240, y: 270, brick: 1 }],
  streets: [ // kajer, brygga och kranens banor. t = tjocklek, annars går de ända ned
    { x: -20, w: 600, y: 430, kind: 'quay' }, { x: 1000, w: 300, y: 436, kind: 'pier', t: 12 }, { x: 2010, w: 690, y: 430, kind: 'quay' }, { x: 3060, w: 205, y: 430, kind: 'quay' },
    { x: 3605, w: 120, y: 190, kind: 'jib', t: 14 }, { x: 3835, w: 215, y: 70, kind: 'jib', t: 14 }, { x: 4200, w: 160, y: 80, kind: 'jib', t: 14 }, { x: 4605, w: 330, y: 70, kind: 'jib', t: 14 },
  ],
  boats: [{ x: 715, w: 140, y: 446, cab: [74, 36, 30], c: 0 }, { x: 1505, w: 170, y: 446, cab: [30, 36, 30], c: 1 }],
  buoys: [{ x: 1735, y: 450 }, { x: 1803, y: 450 }, { x: 1871, y: 450 }, { x: 1939, y: 450 }],             // 28 breda, sjunker sakta under katten
  swings: [{ x0: 2725, x1: 3035, w: 48, y: 424, arc: 34, period: 5 }],
  winds: [{ x: 3503, w: 96, y0: 350, y1: 160 }, { x: 3732, w: 98, y0: 260, y1: 40 }],                     // uppvindar: bär bara den som fladdrar
  cans: [{ x: 190, w: 14, h: 14, kind: 'bollard' }, { x: 262, w: 30, h: 22, kind: 'fish' }, { x: 520, w: 14, h: 14, kind: 'bollard' }, { x: 2245, w: 96, h: 40, kind: 'cont', c: 0 }, { x: 2350, w: 96, h: 80, kind: 'cont', c: 1 }, { x: 3160, w: 96, h: 40, kind: 'cont', c: 2 }],
  lows: [{ kind: 'cont', x: 2500, y: 376, w: 100, h: 40 }],
  crates: [{ x: 2160, n: 2 }],
  bouncers: [],
  birds: [[4435, 78], [4520, 66]],
  gold: [[807, 316], [2880, 352], [3550, 122]],                                // gömda: ovanför styrhytten, över svängande kroken, högst upp i första vinden
  ropes: [], loose: [], dormers: [], chimneys: [],
  lanterns: [{ x: 1030 }, { x: 1275 }, { x: 2040 }, { x: 2660 }, { x: 3085 }, { x: 3290 }, { x: 3665 }, { x: 3860 }, { x: 4225 }, { x: 4630 }],
  crows: [{ x0: 330, x1: 450, y: 424, hog: 1, crab: 1 }, { x0: 1150, x1: 1150, y: 330, gull: 1 }, { x0: 2075, x1: 2145, y: 424, hog: 1, crab: 1 }, { x0: 2560, x1: 2560, y: 290, gull: 1 }, { x0: 3380, x1: 3380, y: 170, gull: 1 }],
  pigeons: [{ x: 120, n: 2 }, { x: 480, n: 2 }, { x: 1100, n: 2 }, { x: 2210, n: 2 }, { x: 3345, n: 3 }, { x: 3940, n: 2 }, { x: 4700, n: 3 }],
  antennas: [],
  fish: [
    [140, 412], [197, 392], [277, 384], [390, 412], [470, 412], [610, 376], [648, 372], [686, 384], [735, 430], [835, 430], [893, 392], [930, 384], [967, 396],
    [1080, 418], [1150, 418], [1220, 418], [1330, 380], [1370, 370], [1410, 368], [1450, 376], [1553, 398], [1630, 430], [1749, 426], [1817, 426], [1885, 426], [1953, 426],
    [2095, 412], [2125, 412], [2170, 419, 0], [2293, 366], [2398, 326], [2398, 306], [2520, 422], [2550, 422], [2580, 422], [2550, 352],
    [2760, 368], [2880, 402], [3000, 368], [3120, 412], [3208, 366], [3246, 330], [3246, 296], [3330, 252], [3430, 232], [3470, 226],
    [3550, 270], [3550, 230], [3550, 190], [3640, 172], [3690, 172], [3780, 190], [3780, 150], [3780, 110], [3900, 52], [3960, 52], [4080, 20], [4125, 16], [4170, 26], [4280, 62], [4400, 36], [4478, 14], [4563, 14], [4690, 52], [4750, 52],
  ],
  tips: [
    { x0: 20, x1: 180, k: 'carry' }, { x0: 300, x1: 460, k: 'crab', crow: 0 }, { x0: 490, x1: 580, k: 'flutter' }, { x0: 1060, x1: 1180, k: 'gull', crow: 1 }, { x0: 1200, x1: 1300, k: 'wide' }, { x0: 1600, x1: 1690, k: 'buoy' }, { x0: 2615, x1: 2700, k: 'swing' }, { x0: 3400, x1: 3500, k: 'wind' }, { x0: 4290, x1: 4360, k: 'mom' },
  ],
};
// Bana 4: tåget hem, från förmiddag till skymning. Tåget står still i banans koordinater, det är landskapet som rör sig.
// gusts: fartvind i takt (samma takt för alla), håll nedåt så griper klorna tag. tunnels: sätter igång när katten passerar x och sveper förbi framifrån; y är takets underkant
const BANA4 = {
  id: 4, name: 'Tåget hem', tid: 'takasar-tid-b4-3', home: 'Äntligen hemma!', train: 1, track: 296,
  art: { sky: 'sky', city1: 'city1', city2: 'city2', city3: 'city3', level: 'level4', cat: 'cat', items: 'items' },
  look: { bird: '#4a5a70', line: '#3a3350', cable: '#3a3350', smoke: ['#c9b8cc', '#f4ecec'] },
  w: 4814, h: 330, start: { x: 60, y: 230 }, goalX: 4690, stop: 4440,
  roofs: [{ x: 4500, w: 330, y: 190 }],
  streets: [ // vagnarnas tak och golv, t = tjocklek
    { x: -40, w: 300, y: 230, t: 44, kind: 'cont', c: 0 }, { x: 310, w: 330, y: 230, t: 44, kind: 'cont', c: 1 }, { x: 696, w: 254, y: 264, t: 10, kind: 'flat' }, { x: 1006, w: 284, y: 230, t: 44, kind: 'cont', c: 2 },
    { x: 1345, w: 355, y: 266, t: 10, kind: 'hay' }, { x: 1756, w: 254, y: 230, t: 44, kind: 'cattle' },
    { x: 2066, w: 318, y: 230, t: 44, kind: 'pass' }, { x: 2452, w: 350, y: 230, t: 44, kind: 'diner' }, { x: 2876, w: 346, y: 230, t: 44, kind: 'pass' },
    { x: 3300, w: 220, y: 230, t: 44, kind: 'mail' }, { x: 3702, w: 210, y: 230, t: 44, kind: 'mail' }, { x: 4016, w: 124, y: 240, t: 34, kind: 'tender' }, { x: 4168, w: 84, y: 206, t: 68, kind: 'cab' }, { x: 4252, w: 186, y: 236, t: 38, kind: 'boiler' },
  ],
  cans: [
    { x: 312, w: 10, h: 12, kind: 'stop' }, { x: 738, w: 132, h: 20, kind: 'logs' }, { x: 758, w: 92, h: 40, kind: 'logs' }, { x: 1008, w: 10, h: 12, kind: 'stop' },
    { x: 1345, w: 8, h: 30, kind: 'plank' }, { x: 1692, w: 8, h: 30, kind: 'plank' }, { x: 3302, w: 10, h: 12, kind: 'stop' }, { x: 3704, w: 10, h: 12, kind: 'stop' }, { x: 4046, w: 64, h: 12, kind: 'coal' }, { x: 4300, w: 22, h: 10, kind: 'dome' },
  ],
  gusts: [{ x0: 330, x1: 650 }, { x0: 1000, x1: 1300 }, { x0: 2520, x1: 2690 }, { x0: 3296, x1: 3560 }, { x0: 3690, x1: 3920 }],
  tunnels: [{ x: 2110, y: 216, len: 470, lead: 600 }, { x: 2930, y: 216, len: 520, lead: 540 }],
  spouts: [{ x0: 1026, x1: 1120, lead: 600 }, { x0: 1765, x1: 1840, lead: 520 }, { x0: 2462, x1: 2560, lead: 600 }, { x0: 3722, x1: 3790, lead: 420 }], // vattentorn: här kan ett dyka upp, lead pixlar framför katten
  swings: [{ x0: 3530, x1: 3692, w: 58, y: 240, arc: 0, period: 13 / 3 }],     // lös dressin mellan två vagnar
  crates: [{ x: 900, n: 2 }, { x: 1420, n: 2 }],
  bouncers: [{ x: 1500, w: 36 }, { x: 1600, w: 36 }],                          // höbalar
  chimneys: [{ x: 2700, w: 26, h: 24, vent: 1 }, { x: 4392, w: 24, h: 30, vent: 1 }],
  gold: [[804, 150], [1640, 120], [2713, 96]],                                 // gömda: över timret, högt över höet, i ångan från restaurangvagnen
  loose: [], ropes: [], dormers: [], birds: [],
  lanterns: [{ x: 240 }, { x: 716 }, { x: 1374 }, { x: 1786 }, { x: 2096 }, { x: 2904 }, { x: 3334 }, { x: 3736 }, { x: 4206 }],
  crows: [{ x0: 1900, x1: 1900, y: 210, man: 1, ph: 0 }, { x0: 2340, x1: 2340, y: 210, man: 1, ph: 150 }, { x0: 2590, x1: 2590, y: 210, man: 1, ph: 60 }, { x0: 3170, x1: 3170, y: 210, man: 1, ph: 200 }, { x0: 3830, x1: 3830, y: 210, man: 1, ph: 160 }, { x0: 3425, x1: 3425, y: 210, man: 1, ph: 100 }],
  pigeons: [{ x: 150, n: 2 }, { x: 1450, n: 3, hen: 1 }, { x: 1560, n: 2, hen: 1 }, { x: 1665, n: 3, hen: 1 }, { x: 4560, n: 3 }],
  antennas: [],
  fish: [
    [110, 212], [170, 212], [285, 184], [380, 212], [440, 212], [500, 212], [560, 212], [668, 194], [718, 246], [772, 226], [804, 204], [836, 204], [905, 253, 0], [978, 208],
    [1090, 212], [1150, 212], [1210, 212], [1268, 212], [1318, 194], [1398, 248], [1425, 255, 1], [1520, 200], [1520, 170], [1570, 248], [1620, 200], [1620, 160], [1728, 196], [1830, 212], [1870, 212], [1960, 212],
    [2038, 186], [2130, 212], [2210, 216], [2250, 216], [2290, 216], [2418, 188], [2530, 212], [2640, 212], [2713, 176], [2713, 146], [2713, 120], [2790, 190], [2839, 188],
    [2980, 216], [3020, 216], [3060, 216], [3100, 216], [3261, 186], [3390, 212], [3440, 212], [3490, 212], [3610, 214], [3610, 190], [3780, 212], [3880, 212], [3950, 186], [3978, 190], [4078, 210], [4154, 190], [4230, 188], [4311, 208], [4350, 218], [4404, 150], [4404, 120], [4450, 110], [4476, 118], [4570, 172], [4620, 172],
  ],
  tips: [
    { x0: 20, x1: 180, k: 'board' }, { x0: 300, x1: 560, k: 'hold' }, { x0: 1350, x1: 1480, k: 'hay' }, { x0: 1780, x1: 1890, k: 'man', crow: 0 }, { x0: 2100, x1: 2260, k: 'dark' }, { x0: 2625, x1: 2690, k: 'steam' }, { x0: 3440, x1: 3518, k: 'cart' }, { x0: 3850, x1: 3910, k: 'gap' }, { x0: 4255, x1: 4390, k: 'home' },
  ],
};
const LEVELS = [BANA1, BANA2, BANA3, BANA4];
for (const L of LEVELS) for (const k of ['streets', 'balconies', 'lows', 'cans', 'fences', 'lamps', 'stacks', 'planks', 'towers', 'bells', 'birds', 'boats', 'buoys', 'swings', 'winds', 'lessons', 'gusts', 'tunnels', 'spouts']) L[k] = L[k] || [];
if (typeof module !== 'undefined') module.exports = LEVELS;
