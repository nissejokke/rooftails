// Musiken: fem låtar skrivna som noter. Inget ljud här, så låtarna går att granska i Node: node game/tools/testsong.js --noter
// Tiden räknas i sextondelar. Melodier skrivs "ton:längd", utan längd = 2 (en åttondel), "-" är paus och "|" taktstreck.
// Ackord: "C@G" har G i basen, "Dm7/G7" byter mitt i takten.
// form: vilka delar som spelas i ordning och med vilka stämmor. l melodi, h andrastämma, m motstämma (mot), p mattan, o orgelstötar, r brutna ackord, b bas, u djup bas, d trummor
// En del får ha egna arp, bass, org, drums, fill (trummor i sista takten), lead och motInst. Mönster med "|" växlar takt för takt.
// bass: 0 grundton, 5 kvint, 8 oktav, a ledton mot nästa ackord. arp: 0-3 ackordton, c hela ackordet i en röst (chipackord).
// from: stämman (d: trumman) hörs först vid den tätheten i banan. calm: byten för mellanakternas lugna version.
// Kattmotivet, upp en kvart, ett steg ner och en ters ner (mi-la-so-mi), finns i alla fem låtar.
const SONGS = [
  { name: 'Skymning', bpm: 104, bar: 16, swing: .61, lead: 'lead1', motInst: 'pluck', arpInst: 'arp', vol: 1, // tassar på varma tak: motivet frågar, pausen lyssnar
    form: ['A:lbdm', 'A2:lpbdm', 'B:lpbdrm', 'C:lpbd', 'A2:lhpbdm'],
    calm: { form: ['A:lpbm', 'A2:lpbm', 'B:lpbr', 'A2:lpbm'], lead: 'bell', bass: '0.......5.......', basl: 7, arp: '....0...2...1...' },
    basl: 3, bass: '0...5...0...a...', arp: '..0.2...3...1...',
    drums: { k: 'x.........x.....|x......o..x.....', r: '....x.......x...|....x.......x..o', h: '..o...x...o...x.' },
    A: { ch: 'C6 G@B Am7 C7@G F6 Fm C@G Dm7/G7', mel: `e5 a5:3 g5:1 e5:4 -:6 | -:4 d5 e5 g5:4 d5:4 | e5 a5:3 g5:1 e5:4 -:6 | -:4 c5 d5 e5:4 c5:4 |
      a5 d6:3 c6:1 a5:4 -:6 | -:4 c6 bb5 ab5:4 f5:4 | e5 g5:3 e5:1 c5:4 -:6 | -:4 f5 e5 d5:6 -`,
      mot: '-:12 g4 e4 | -:16 | -:12 a4 e4 | -:16 | -:12 a4 f4 | -:16 | -:12 g4 e4 | -:16' },
    A2: { ch: 'C6 G@B Am7 C7@G F6/Fm C@G/A7 Dm7/G7 C6', mel: `e5 a5:3 g5:1 e5:4 -:6 | -:4 d5 e5 g5:4 d5:4 | e5 a5:3 g5:1 e5:4 -:6 | -:4 c5 d5 e5 g5 c5 - |
      a5 d6:3 c6:1 a5 ab5:4 f5:4 | g5:4 e5 g5 a5:4 g5 - | f5:4 d5 e5 f5:4 b4 d5 | c5:4 -:12`,
      mot: '-:12 g4 e4 | -:16 | -:12 a4 e4 | -:16 | -:16 | -:16 | -:16 | -:6 e5 a5:3 g5:1 e5:4',
      drums: { k: 'x......x..x.....', s: '....x.......x...', h: '..x...x...x...xo' }, fill: { s: '....x.......x.oo', k: 'x......x........', h: '..x...x.........' } },
    B: { ch: 'Fmaj7 G7@F Em7 Am7 Dm7 E7 Am7/D7 G7sus4/G7', lead: 'lead2', mel: `a5:6 g5 f5:4 c5:4 | d5:6 e5 f5:4 -:4 | g5:6 f5 e5:4 b4:4 | c5:6 d5 e5:4 -:4 |
      f5:6 e5 d5:4 f5:4 | e5:4 f#5 g#5 b5:4 d6:4 | c6:6 b5 a5:4 f#5:4 | g5:10 -:6`,
      mot: '-:16 | -:12 b5 d6 | -:16 | -:12 a5 g5 | -:16 | -:16 | -:16 | -:10 g4 b4 d5', motInst: 'bell', bass: '0.....0.5.....a.', basl: 5, arp: '....c.......c...',
      drums: { k: 'x.....x...x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.o.' }, fill: { s: '....x...x.......', k: 'x.....x.........', h: 'x.x.x.x.x.......' } },
    C: { ch: 'Am Am@G# Am7@G D7@F# Fmaj7 C@E Dm7 G7', lead: 'pluck', mel: `a4 - c5 - e5:4 -:4 | -:4 d#5 e5 -:8 | a4 - c5 - g5:4 e5 - | -:4 e5 f#5 a5:4 -:4 |
      a4 - c5 - f5:4 -:4 | -:4 d5 e5 g5:4 -:4 | d5 - f5 - a5 - c6 - | b5 - - g5 -:8`,
      bass: '0.......0.......', basl: 6, drums: { t: 'x...o...x...o...' }, fill: { t: 'x...o...........', s: '........o.o.x.xX', k: '............x...' } } },

  { name: 'Månsken', bpm: 84, bar: 16, swing: .56, lead: 'lead2', motInst: 'bell', arpInst: 'arp', vol: 1, // neon i gränden: basen går nerför trappan medan motivet svävar
    form: ['A:lbdm', 'A2:lpbdm', 'B:lpbdr', 'C:lpumd'],
    calm: { form: ['A:lpbm', 'A2:lpbm', 'C:lpum'], bass: '0...............', basl: 14 },
    basl: 6, bass: '0.....0...5.....', arp: '....0...2...1...',
    drums: { k: 'x.........o.....', r: '....x.......x...|....x.......x..o', h: '..o...o...o...o.' },
    A: { ch: 'Dm7 Dm7@C G7@B Bbmaj7 Gm7 Dm7@A Ebmaj7 A7', mel: `a4 d5:6 c5 a4:6 | -:6 g4 a4:4 -:4 | d5 g5:6 f5 d5:6 | -:6 c5 d5:4 -:4 |
      d5 bb5:6 g5 f5:6 | f5:4 e5 d5 a4:4 -:4 | bb4:4 d5 eb5 g5:6 - | e5:4 c#5:4 a4:4 -:4`,
      mot: '-:16 | f5 c6:3 -:11 | -:16 | f5 d6:3 -:11 | -:16 | -:16 | -:16 | -:12 g5 e5' },
    A2: { ch: 'Dm7 Dm7@C G7@B Bbmaj7 Gm7 Dm7@A Em7b5/A7 Dm7', mel: `a4 d5:6 c5 a4:6 | -:6 g4 a4 c5 a4 - | d5 g5:6 f5 d5:6 | -:6 c5 d5 f5 d5 - |
      d5 bb5:6 g5 f5:6 | f5:4 e5 d5 a5:4 -:4 | bb5:4 a5 g5 e5:4 c#5:4 | d5:8 -:8`,
      mot: '-:16 | f5 c6:3 -:11 | -:16 | f5 d6:3 -:11 | -:16 | -:16 | -:16 | -:10 a4 d5 f5', fill: { k: 'x...............', r: '....x.....o.x.x.', h: '..o...o.........' } },
    B: { ch: 'Gm7 C7 Fmaj7 F#dim7 Gm7 Bbm6 F@C/A7 Dm7', lead: 'lead1', mel: `d5:4 f5:4 g5:6 a5 | bb5:6 a5 g5:4 -:4 | c5:4 e5:4 f5:6 g5 | a5:6 g5 f#5:4 -:4 |
      g5:4 bb5:4 d6:6 c6 | db6:6 bb5 g5:4 -:4 | a5:4 g5 f5 e5:4 c#5:4 | d5:8 -:8`,
      bass: '0.....0.5.....a.', drums: { k: 'x.....o...x.....', s: '....x.......x...', h: 'o.o.x.o.o.o.x.o.' }, fill: { k: 'x.......x.......', s: '....x...........', h: 'o.o.............' } },
    C: { ch: 'Dm7 Dm7 Ebmaj7@D Ebmaj7@D Gm7 Em7b5 A7sus4 A7', lead: 'bell', motInst: 'lead2', mel: `a5 - f5 - d5:4 -:4 | -:16 | bb5 - g5 - eb5:4 -:4 | -:16 |
      d6 - bb5 - g5:4 -:4 | -:4 d5 e5 g5:4 -:4 | a5 - g5 - e5:4 -:4 | -:4 c#5 d5 e5:4 -:4`,
      mot: '-:16 | a4 d5:6 c5 a4:6 | -:16 | bb4 eb5:6 d5 bb4:6 | -:16 | -:16 | -:16 | -:16', drums: { t: 'x.......o.......' }, fill: { t: 'x.......o.......', r: '............o.x.' } } },

  { name: 'Hamnen', bpm: 126, bar: 12, swing: .5, lead: 'lead1', motInst: 'pluck', arpInst: 'arp', vol: 1, // 6/8 i morgonsol: gungar i två, och i mitten vänder dyningen till tretakt
    form: ['A:lbom', 'A2:lpbdom', 'B:lpbdr', 'B2:lpbdr', 'C:lpbd', 'A:lbdom', 'A2:lhpbdom'],
    calm: { form: ['A:lpbm', 'A2:lpbm', 'B:lpb', 'C:lpb', 'A2:lpbm'], lead: 'bell', bass: '0...........', basl: 10 },
    basl: 4, bass: '0.....5.....|0.....5...a.', org: '....x.....x.', arp: '0...2.3...1.',
    drums: { k: 'x...........', s: '......x.....|......x...o.', h: 'o...x.o...x.' },
    A: { ch: 'G G C G@B Am7 D7@F# G D7', mel: 'b4:4 e5 d5:4 b4 | g4:4 a4 b4:4 - | c5:4 e5 g5:4 e5 | d5:6 -:6 | e5:4 a5 g5:4 e5 | d5:4 e5 f#5:4 - | g5:4 f#5 g5:4 b5 | a5:6 -:6',
      mot: '-:12 | -:12 | -:12 | -:6 d5 b4 g4 | -:12 | -:12 | -:12 | -:6 d5 c5 a4' },
    A2: { ch: 'G G7@F C@E Cm6@Eb G@D E7 Am7/D7 G', mel: 'b4:4 e5 d5:4 b4 | g4:4 b4 d5:4 - | e5:4 g5 c6:4 b5 | a5:4 g5 eb5:4 - | d5:4 g5 b5:4 a5 | g#5:4 b5 e5:4 - | g5:4 e5 f#5:4 a5 | g5:6 -:6',
      mot: '-:12 | -:12 | -:12 | -:12 | -:12 | -:12 | -:12 | -:6 b4 d5 g4', fill: { k: 'x.....x.....', s: '......x.o.x.', h: 'o...x.......' } },
    B: { ch: 'Em Bm7 C G@B Am7 A7@C# D7sus4 D7', lead: 'lead2', mel: 'g5:10 f#5 | f#5:6 d5:4 - | e5:10 d5 | d5:6 b4:4 - | c5:6 e5:4 g5 | a5:6 g5:4 e5 | d5:6 g5:4 - | f#5:6 -:6',
      bass: '0.........5.|0.....0...a.' },
    B2: { ch: 'Em Bm7 C G@B Am7 Cm6 G@D/E7 Am7/D7', lead: 'lead2', mel: 'g5:10 f#5 | f#5:6 d5:4 - | e5:10 d5 | d5:6 b4:4 - | c5:4 e5 a5:4 b5 | c6:6 a5:4 g5 | b5:4 g5 e5:4 g#5 | a5:4 g5 f#5:4 -',
      bass: '0.........5.|0.....0...a.', fill: { k: 'x...........', s: '......x.x.x.', h: 'o...........' } },
    C: { ch: 'C D7@C Bm7 Em7 Am7 D7 G6 G6', lead: 'pluck', mel: 'e5 - g5 - e5 - | f#5 - a5 - f#5 - | d5:4 f#5:4 a5:4 | g5:6 -:6 | c5 - e5 - a5 - | c6 - a5 - f#5 - | g5:6 -:6 | -:12',
      bass: '0...........', basl: 10, drums: { t: 'x...o...o...' }, fill: { t: 'x...........', s: '......o.x.X.' } } },

  { name: 'Tåget hem', bpm: 140, bar: 16, swing: .5, lead: 'lead1', motInst: 'pluck', arpInst: 'pluck', vol: 1, // skenskarvar i trummorna och långa språng som längtar
    form: ['A:lbdm', 'A2:lpbdom', 'B:lpbdm', 'B2:lpbdrm', 'C:lpbd', 'A2:lhpbdom'],
    calm: { form: ['A:lpbm', 'B:lpbm', 'B2:lpb', 'A2:lpbm'], lead: 'lead2', bass: '0.......5.......', basl: 7 },
    mid: 40, basl: 2, bass: '0..0..0.5...0...', org: '..x...x...x...x.', arp: '0...2..3..1.....',
    drums: { k: 'x.......x.......|x.......x.....o.', s: '..o.x.o...o.x.o.|..o.x.o...o.x.oo', h: 'x...o...x...o...' },
    A: { ch: 'D C6@D Gmaj7@D D Bm7 E7@G# Em7@G A7', mel: `f#5 b5:4 a5:6 f#5:4 | g5:6 e5:6 -:4 | d5 g5:4 f#5:6 d5:4 | d5:4 e5 f#5:6 -:4 |
      f#5 b5:4 a5:6 f#5:4 | g#5:6 b5:6 -:4 | b5 d6:4 b5:6 g5:4 | a5:10 -:6`,
      mot: '-:16 | -:12 g4 c5 | -:16 | -:12 f#4 a4 | -:16 | -:12 e5 g#5 | -:16 | -:10 e5 c#5 a4' },
    A2: { ch: 'D C6@D Gmaj7@D D Em7 Gm6 D@A/A7 D', mel: `f#5 b5:4 a5:6 f#5:4 | g5:6 e5:6 -:4 | d5 g5:4 f#5:6 d5:4 | d5:4 e5 f#5:6 -:4 |
      g5 b5:4 d6:6 b5:4 | bb5:6 g5:6 -:4 | f#5:4 a5:4 g5:4 e5:4 | d5:6 -:10`,
      mot: '-:16 | -:12 g4 c5 | -:16 | -:12 f#4 a4 | -:16 | -:12 d5 bb4 | -:16 | -:8 f#5 a5:4 f#5', fill: { k: 'x.......x.......', s: '..o.x.o.x.o.x.xx', h: 'x...o...........' } },
    B: { ch: 'Gmaj7 A F#m7 Bm7 Em7 A7 D D7', lead: 'lead2', mel: `d5:4 b5:10 - | a5:4 g5 f#5 e5:4 -:4 | c#5:4 a5:10 - | f#5:4 e5 d5 b4:4 -:4 |
      b4:4 g5:10 - | g5:4 f#5 e5 c#5:4 -:4 | d5:4 e5 f#5 a5:6 - | c6:4 a5:4 f#5:4 -:4`,
      mot: '-:8 d5 e5 f#5:4 | -:16 | -:8 c#5 d5 e5:4 | -:16 | -:8 b4 c#5 d5:4 | -:16 | -:16 | -:16', bass: '0..0..0.0..0..5.', drums: { k: 'x.....x.x.......', s: '..o.x.o...o.x.o.', h: 'x.o.x.o.x.o.x.o.' }, fill: { k: 'x.....x.x.......', s: '..o.x.o.....x.x.', h: 'x.o.x.o.x.......' } },
    B2: { ch: 'Gmaj7 A7@G F#7@A# Bm7 Em7 Gm6 D@A A7', lead: 'lead2', mel: `d5:4 b5:10 - | a5:4 b5 c#6 e6:4 -:4 | c#6:4 a#5:10 - | b5:4 a5 f#5 d5:4 -:4 |
      e5:4 g5:10 - | bb5:4 a5 g5 e5:4 -:4 | f#5:4 e5 d5 a5:4 -:4 | c#5:4 d5 e5 g5:6 -`,
      mot: '-:8 d5 e5 f#5:4 | -:16 | -:8 e5 c#5 f#5:4 | -:16 | -:8 b4 c#5 d5:4 | -:16 | -:16 | -:16', bass: '0..0..0.0..0..5.', drums: { k: 'x.....x.x.......', s: '..o.x.o...o.x.o.', h: 'x.o.x.o.x.o.x.o.' }, fill: { k: 'x...............', s: 'x...............', o: 'x...............' } },
    C: { ch: 'Bm Bm G G Em7 Cmaj7 F#7 A7', lead: 'pluck', mel: `b4 b4 d5 b4 f#5:4 -:4 | -:4 e5 d5 b4:4 -:4 | b4 b4 d5 b4 g5:4 -:4 | -:4 f#5 e5 d5:4 -:4 |
      b4 b4 e5 b4 g5:4 -:4 | -:4 b5 g5 e5:4 -:4 | c#5 c#5 f#5 c#5 a#5:4 -:4 | a5:6 -:2 g5:4 -:4`,
      bass: '0...............', basl: 12, drums: { r: '..o.x.....o.x...', t: 'x.......x.......' }, fill: { k: 'x...x...x...x...', s: '........o.o.xoxX', r: '..o.x...........' } } },

  { name: 'Klocktornet', bpm: 150, bar: 16, swing: .5, lead: 'lead1', motInst: 'bell', arpInst: 'arp', vol: .93, // en fjärdedel = 24 bildrutor. Klockan frågar, katten svarar, basen klättrar halvton för halvton, tolv slag, och hem till första låten
    form: ['A:lpbdm', 'A2:lpbdmr', 'B:lpbdmr', 'B2:lhpbdmru', 'C:lpbdmou', 'D:lpbdm'],
    calm: { form: ['A:lpbm', 'A2:lpbm', 'C:lpm', 'D:lpbm'], lead: 'lead2', bass: '0...............', basl: 14 },
    from: { l: .2, p: .3, r: .45, h: .75, o: .6, u: .55, d: { t: 0, k: .35, h: .5, s: .6, o: .6, r: .35 } }, // m och b hörs alltid
    basl: 4, bass: '0.......0.......|0.......0...a...', org: 'x.....x...x.....', arp: '..0...1...2...1.',
    drums: { t: 'x...o...x...o...', k: 'x.......o.......', h: '..o...o...o...o.', s: '........x.......' },
    A: { ch: 'Am Am Dm@A E7@G# Am Am7@G Fmaj7 E7', mel: `-:16 | c5 b4 a4 b4 c5:4 -:4 | -:16 | d5 c5 b4 c5 d5:4 -:4 |
      -:16 | e5 d5 c5 d5 e5 g5 e5 - | -:16 | -:4 b4 d5 e5:4 -:4`,
      mot: 'e5:4 a5:6 g#5 e5:4 | -:16 | f5:4 a5:6 g#5 f5:4 | -:16 | e5:4 a5:6 g#5 e5:4 | -:16 | a5:4 c6:6 b5 a5:4 | g#5:4 -:12', fill: {} },
    A2: { ch: 'Am Am Dm@A E7@G# Am@C Dm7 Bm7b5/E7 Am', mel: `-:16 | c5 b4 a4 b4 c5:4 e5 - | -:16 | d5 c5 b4 c5 d5:4 g#5 - |
      -:16 | a5 g5 f5 g5 a5:4 f5 - | d5:4 f5:4 e5:4 g#4 b4 | a4:4 -:12`,
      mot: 'e5:4 a5:6 g#5 e5:4 | -:16 | f5:4 a5:6 g#5 f5:4 | -:16 | e5:4 a5:6 g#5 e5:4 | -:16 | -:16 | -:8 e5:4 a5:4', arp: '0...1...2...1...', fill: { k: 'x.......x...x...', s: '........x...x.x.' } },
    B: { ch: 'Am Bb G7@B C A7@C# Dm D#dim7 E7', mel: `a4:4 e5:6 d5 c5:4 | bb4:4 f5:6 eb5 d5 - | b4:4 f5:6 e5 d5:4 | c5:4 g5:6 f5 e5 - |
      c#5:4 g5:6 f5 e5:4 | d5:4 a5:6 g5 f5 - | d#5:4 a5:4 c6:4 a5:4 | b5:10 -:6`,
      mot: '-:16 | -:16 | -:8 d6:4 -:4 | -:16 | -:8 e6:4 -:4 | -:16 | -:16 | -:10 e5 g#5:4', arp: '0.1.2...0.1.2...', bass: '0.....0.0.....0.', drums: { t: 'x...o...x...o...', k: 'x.......x.......', h: '..o...o...o...o.', s: '....x.......x...' } },
    B2: { ch: 'Dm E7@D Am@C A7@C# Dm7 Bm7b5 E7sus4 E7', mel: `a5:4 d6:6 c6 a5:4 | b5:6 g#5 e5:4 -:4 | e5:4 a5:6 g5 e5:4 | g5:6 e5 c#5:4 -:4 |
      f5:4 a5:6 g5 f5:4 | d5:6 f5 a5:4 -:4 | b5:4 a5:4 e5:4 a5:4 | g#5:8 -:8`,
      mot: '-:16 | -:12 g#5 b5 | -:16 | -:12 a4 c#5 | -:16 | -:12 a5 f5 | -:16 | -:8 b4:4 g#4:4', arp: '0.1.2...3.2.1...', bass: '0.....0.0.....0.', drums: { t: 'x...o...x...o...', k: 'x.....x.x.......', h: 'x.o.x.o.x.o.x.o.', s: '....x.......x...' }, fill: { t: 'x...o...x...o...', k: 'x...............', s: '....x...x.x.xxxX' } },
    C: { ch: 'Am Am7@G F#m7b5 Fmaj7 C@E E7@D Am@C A7@C# Dm9 B7sus4 E7sus4 E7', mel: `-:16 | -:4 a5:4 g5:4 e5:4 | -:16 | -:4 a5:4 c6:4 a5:4 | -:16 | -:4 b5:4 d6:4 b5:4 |
      c6:8 -:8 | -:4 c#6:4 e6:4 c#6:4 | d6:6 c6 a5:4 g5:4 | e5:4 f#5 a5 b5:4 -:4 | a5:4 b5:4 d6:4 b5:4 | g#5:4 -:12`, // tolv takter, tolv slag på samma ton
      mot: Array(12).fill('e4:16').join('|'), bass: '0...............', basl: 14, drums: { t: 'x...o...x...o...', k: 'x...............', o: 'x...............' }, fill: { t: 'x...o...x...o...', k: 'x...............' } },
    D: { ch: 'C6 C6 G@B G F6 Fm C6@G E7', lead: 'pluck', mel: `e5:4 a5:6 g5 e5:4 | -:16 | -:8 d5:4 e5:4 | g5:8 d5:4 -:4 | a5:4 d6:6 c6 a5:4 | c6:4 bb5:4 ab5:4 f5:4 | e5:4 a5:6 g5 e5:4 | -:16`,
      mot: '-:16 | -:8 g4:4 e4:4 | -:16 | -:16 | -:16 | -:16 | -:16 | -:8 e5:4 g#5:4', bass: '0...............', basl: 12, drums: { t: 'x...o...x...o...' }, fill: {} } },
];
const MUSIC = (() => {
  const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, KIND = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], m7b5: [0, 3, 6, 10], dim7: [0, 3, 6, 9], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], '7sus4': [0, 5, 7, 10], m9: [0, 3, 7, 10, 14] };
  const pc = t => (PC[t[0].toLowerCase()] + (t[1] === '#' ? 1 : t[1] === 'b' ? -1 : 0) + 12) % 12, midi = t => { const m = /^([a-g])([#b]?)(\d)$/.exec(t); if (!m) throw new Error('okänd ton ' + t); return 12 * (+m[3] + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) };
  const chord = t => { const [h, low] = t.split('@'), m = /^([A-G][#b]?)(.*)$/.exec(h), k = m && KIND[m[2]]; if (!k) throw new Error('okänt ackord ' + t); const root = pc(m[1]), pcs = k.map(i => (root + i) % 12), bass = low ? pc(low) : root;
    return { name: t, root, bass, pcs, top: pcs.length > 3 ? pcs.filter(p => p !== bass).slice(-4) : pcs } }; // top: mattans toner, basens ton utelämnas i fyrklanger så att det inte skaver
  const up = (p, lo) => lo + ((p - lo) % 12 + 12) % 12; // lägsta tonen med tonklass p från lo och uppåt
  const melody = (txt, bar) => txt.split('|').map((b, n) => { let t = 0; const out = []; for (const w of b.trim().split(/\s+/)) { const [a, l] = w.split(':'), d = l ? +l : 2; if (a !== '-') out.push({ t, d, m: midi(a) }); t += d } if (t !== bar) throw new Error(`takt ${n + 1} är ${t} lång, ska vara ${bar}`); return out });
  const row = (p, n, bar) => { const a = p.split('|'), r = a[n % a.length]; if (r.length !== bar) throw new Error(`mönstret ${r} ska vara ${bar} långt`); return [...r] }; // mönstret för takt n
  // basens gång: varje ny baston läggs så nära den förra som möjligt, så att trappor låter som trappor
  const steer = (chs, mid) => { let r = mid; const far = m => Math.abs(m - r) + Math.max(0, m - 46) * .4; return chs.map(cs => cs.map(c => { let b = 0; for (let m = 33; m <= 53; m++) if (m % 12 === c.bass && (!b || far(m) < far(b))) b = m; return r = b })) };
  // hela låten som en lista per sextondel: { i instrument, k stämma, m ton, d längd, v styrka, from täthet, c ackordtoner }
  const compile = (S0, calm) => { const C = calm && S0.calm || {}, S = { ...S0, ...C }, steps = [], parts = {}, form = [], B = S.bar, F = S.from; let at = 0;
    const put = (t, k, i, m, d, v, c) => { const e = { i, k, m, d, v }; if (c) e.c = c; if (F) e.from = calm ? 0 : (k === 'd' ? (F.d || {})[i] : F[k]) || 0; (steps[t] = steps[t] || []).push(e) };
    for (const f of S.form) { const [name, voices] = f.split(':'), P = S[name]; form.push([name, at]); const own = q => C[q] || P[q] || S[q], M = parts[name] = parts[name] || { ch: P.ch.split(' ').map(c => c.split('/').map(chord)), mel: melody(P.mel, B), mot: P.mot ? melody(P.mot, B) : [] }, has = c => voices.includes(c);
      if (M.ch.length !== M.mel.length || P.mot && M.mot.length !== M.ch.length) throw new Error('olika många takter i ' + name); M.bass = M.bass || steer(M.ch, S.mid || 45);
      const lead = own('lead'), line = M.bass.flat(), drums = own('drums') || {}, fill = P.fill || S.fill || { ...drums, s: '.'.repeat(B - 3) + 'oxx' };
      let no = 0; M.ch.forEach((cs, n) => { const T = at + n * B, len = B / cs.length, on = t => cs[Math.floor(t / len)], last = n === M.ch.length - 1, beat = B === 12 ? 6 : 8;
        if (has('l')) for (const e of M.mel[n]) { put(T + e.t, 'l', lead, e.m, e.d, e.t % beat === 0 ? 1 : e.d >= 6 ? .95 : .84);
          if (has('h') && e.d >= 4) { const c = on(e.t).pcs; for (let k = e.m - 3; k > e.m - 11; k--) if (c.includes(k % 12)) { put(T + e.t, 'h', lead, k, e.d, .42); break } } }
        if (has('m')) for (const e of M.mot[n] || []) put(T + e.t, 'm', own('motInst'), e.m, e.d, e.t % beat === 0 ? .8 : .66);
        cs.forEach((c, k) => { if (has('p')) c.top.forEach(p => put(T + k * len, 'p', 'pad', up(p, 54), len, 1)); if (has('u')) put(T + k * len, 'u', 'sub', M.bass[n][k], len, 1) });
        if (has('o')) row(own('org'), n, B).forEach((x, t) => { if (x !== '.') on(t).top.slice(-3).forEach(p => put(T + t, 'o', 'organ', up(p, 55), 2, x === 'o' ? .6 : 1)) });
        if (has('r')) { const r = row(own('arp'), n, B); r.forEach((x, t) => { if (x === '.') return; const v = on(t).pcs.map(p => up(p, 57)).sort((a, b) => a - b); if (v.length < 4) v.push(v[0] + 12); let d = 1; while (x === 'c' && d < 4 && r[t + d] === '.') d++; x === 'c' ? put(T + t, 'r', S.arpInst, v[0], d, .9, v) : put(T + t, 'r', S.arpInst, v[+x], 3, t % 4 ? .8 : 1) }) }
        if (has('b')) { const r = row(own('bass'), n, B); r.forEach((x, t) => { if (x === '.') return; const j = Math.floor(t / len), c = cs[j], b = M.bass[n][j], nx = line[(no + j + 1) % line.length]; let d = 1; while (t + d < B && r[t + d] === '.') d++; const fifth = up(c.root === c.bass ? (c.root + c.pcs[2] - c.pcs[0]) % 12 : c.root, Math.max(31, b - 5));
          put(T + t, 'b', 'bass', x === '5' ? fifth : x === '8' ? b + 12 : x === 'a' ? nx > b + 1 ? nx - 1 : nx < b - 1 ? nx + 1 : fifth : b, Math.min(d, C.basl || P.basl || S.basl || 3), t ? .85 : 1) }) }
        if (has('d') && !calm) for (const [k, p] of Object.entries(last && (P.fill ? Object.keys(fill).length : 1) ? fill : drums)) row(p, n, B).forEach((x, t) => { if (x !== '.') put(T + t, 'd', k, 0, 1, x === 'X' ? 1.3 : x === 'x' ? 1 : .5) });
        no += cs.length });
      at += M.ch.length * B }
    return { steps, length: at, parts, form } };
  // samma ställe i en annan version av låten: samma del och takt, även om versionerna har olika många delar
  const follow = (a, pos, b) => { const i = a.form.findLastIndex(f => f[1] <= pos), [name, at] = a.form[i], same = b.form.map((f, n) => [Math.abs(n - i), f]).filter(q => q[1][0] === name).sort((p, q) => p[0] - q[0] || q[1][1] - p[1][1])[0]; return same ? (same[1][1] + pos - at) % b.length : 0 };
  return { compile, follow, chord, midi };
})();
if (typeof module !== 'undefined') module.exports = { SONGS, MUSIC };
