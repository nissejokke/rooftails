// Banan som data. Används av både spelet och verktyget som ritar bilderna.
// Koordinater i pixlar, y nedåt. y på tak = taknockens höjd.
// Fyra ställen kräver varsin teknik: lådtornet (tass), brandmuren (klättra), breda gluggen (rusa), släta väggen (språng).
const LEVEL = {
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
if (typeof module !== 'undefined') module.exports = LEVEL;
