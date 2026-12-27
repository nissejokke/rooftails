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
  // tips visas när katten kommer in mellan x0 och x1
  tips: [
    { x0: 215, x1: 300, k: 'paw', crate: 0 }, { x0: 1175, x1: 1300, k: 'stomp', crow: 0 }, { x0: 2095, x1: 2165, k: 'loose' }, { x0: 2745, x1: 2860, k: 'bell' }, { x0: 2870, x1: 3060, k: 'glide', crow: 2 }, { x0: 3120, x1: 3226, k: 'climb' }, { x0: 3280, x1: 3420, k: 'rush' }, { x0: 3890, x1: 4005, k: 'leap' },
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
const LEVELS = [BANA1, BANA2];
for (const L of LEVELS) for (const k of ['streets', 'balconies', 'lows', 'cans', 'fences', 'lamps', 'stacks', 'planks', 'towers', 'bells', 'birds']) L[k] = L[k] || [];
if (typeof module !== 'undefined') module.exports = LEVELS;
