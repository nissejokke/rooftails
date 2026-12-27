// Musiken: fyra låtar skrivna som noter. Inget ljud här, så låtarna går att granska i Node.
// Tiden räknas i sextondelar. Melodier skrivs "ton:längd", utan längd = 2 (en åttondel), "-" är paus och "|" taktstreck.
// form: vilka delar som spelas i ordning och med vilka stämmor. l melodi, h andrastämma, p mattan, r brutna ackord, b bas, d trummor
const SONGS = [
  { name: 'Takåsar', bpm: 100, bar: 16, swing: .6, lead: 'pluck', arpInst: 'harp', vol: 1, // solnedgång på taken, gungande och varm
    form: ['A:lbd', 'A:lbdr', 'B:lpbdh', 'A:lhbdr', 'C:lpbr', 'B:lpbdh', 'A:lbdr'],
    arp: '..0.2.1...3.2.1.', bass: '0...0.5.8...5.0.', drums: { k: 'x......x..x.....', s: '....x.......x...', h: 'x.o.x.o.x.o.x.oo' },
    A: { ch: 'Am7 Fmaj7 C G Am7 Fmaj7 E7 Am', mel: 'e5:4 a5 g5 e5:4 c5 d5 | c5:6 a4 c5:4 -:4 | e5:4 g5 d5 e5 c5 g4:4 | d5:6 e5 d5:4 b4:4 | c5:4 e5 g5 a5:4 g5 e5 | f5:6 e5 c5:4 a4:4 | b4 c5 b4 g#4 e4:4 g#4 b4 | a4:8 -:4 c5 d5' },
    B: { ch: 'F G Em7 Am7 Dm7 G7 C E7', mel: 'a5:4 g5 f5 a5:4 c6:4 | b5:6 a5 g5:4 d5:4 | g5:4 e5 d5 e5:4 b4:4 | c5 d5 e5:4 a5:6 - | a5:4 f5 d5 f5:4 a5:4 | g5:6 f5 d5:4 b4:4 | e5:4 c5 e5 g5:8 | g#5:4 b5 g#5 e5:4 -:4' },
    C: { ch: 'Fmaj7 Em7 Dm7 C Fmaj7 G Am Am', mel: '-:8 a4 c5 e5:4 | d5:6 b4 g4:8 | -:8 f4 a4 d5:4 | c5:6 g4 e4:8 | -:8 a4 c5 f5:4 | d5:6 b4 g4:4 b4:4 | a4:12 -:4 | -:16' } },
  { name: 'Månsken', bpm: 84, bar: 16, swing: .56, lead: 'vibes', arpInst: 'harp', vol: 1.05, // tassande bas och vibrafon
    form: ['A:lbd', 'A:lpbd', 'B:lpbdr', 'C:lbd', 'A:lhpbd', 'B:lhpbdr', 'C:lpbr'],
    arp: '....2...3...1...', bass: '0...8...5...8...', drums: { k: 'x.........x.....', r: '....x.......x...', h: '..o...o...o...oo' },
    A: { ch: 'Dm Bb Dm A7 Gm7 Dm Bb/A7 Dm', mel: '-:4 a4 d5 f5:4 e5 d5 | f5:6 d5 bb4:8 | -:4 a4 d5 a5:4 g5 f5 | e5:6 c#5 e5:8 | bb5:4 a5 g5 d5:4 g5:4 | f5:4 e5 d5 a4:8 | d5:4 f5:4 e5 c#5 e5 g5 | d5:12 -:4' },
    B: { ch: 'F C Gm Dm Bb F Em7b5 A7', mel: 'c5:4 f5:4 a5:6 g5 | g5:4 e5:4 c5:8 | bb4:4 d5:4 g5:6 f5 | f5:4 d5:4 a4:8 | d5:4 f5:4 bb5:6 a5 | a5:4 f5 g5 a5:4 c6:4 | bb5:6 a5 g5:4 e5:4 | c#5:4 e5:4 a5:4 -:4' },
    C: { ch: 'Dm Dm Gm Gm Bb A7 Dm Dm/A7', mel: 'd5 -:6 a5 -:6 | f5 - e5 - d5:4 -:4 | d5 -:6 bb5 -:6 | g5 - f5 - d5:4 -:4 | f5:4 -:4 d5:4 -:4 | e5:4 -:4 c#5:4 -:4 | d5:8 a4:8 | -:8 a4:4 c#5:4' } },
  { name: 'Hamnen', bpm: 144, bar: 12, swing: .5, lead: 'squeeze', arpInst: 'harp', vol: .95, // sjömansvals på dragspel
    form: ['A:lbd', 'A:lpbd', 'B:lhpbd', 'C:vrb', 'A:lhpbdr', 'B:lhpbdr', 'C:vrbd'],
    arp: '0.1.2.3.2.1.', bass: '0...........', bass2: '5...........', drums: { k: 'x...........', s: '....x...x...', h: '....o...o.o.' }, oom: 1,
    A: { ch: 'C C F C Am Am D7 G C C F C F G C C', mel: 'g4:4 c5:4 e5:4 | g5:6 e5 c5:4 | a5:4 f5:4 c5:4 | e5:8 -:4 | a4:4 c5:4 e5:4 | a5:6 g5 e5:4 | f#5:4 d5:4 f#5:4 | g5:8 -:4 | g4:4 c5:4 e5:4 | g5:6 e5 c5:4 | a5:4 c6:4 a5:4 | g5:8 e5:4 | f5:4 a5 g5 f5:4 | d5:4 g5 f5 d5:4 | c5:8 -:4 | -:12' },
    B: { ch: 'Am Em F C F C D7 G Am Em F C F G C C', mel: 'a5:6 b5 c6:4 | b5:6 g5 e5:4 | a5:6 g5 f5:4 | g5:8 e5:4 | f5:4 a5:4 f5:4 | e5:4 g5:4 e5:4 | d5:4 f#5:4 a5:4 | b5:4 g5:4 d5:4 | a5:6 b5 c6:4 | b5:6 g5 e5:4 | a5:4 c6:4 a5:4 | g5:4 e5:4 c5:4 | a4:4 c5:4 f5:4 | d5:4 b4:4 g4:4 | c5:8 -:4 | -:12' },
    C: { ch: 'F C G C F C D7 G', mel: '-:4 a5 c6 a5:4 | g5:8 -:4 | -:4 b5 d6 b5:4 | c6:8 -:4 | -:4 a5 c6 a5:4 | g5:4 e5:4 c5:4 | d5:4 f#5:4 a5:4 | g5:8 -:4' } },
  { name: 'Tåget hem', bpm: 132, bar: 16, swing: .53, lead: 'reed', arpInst: 'banjo', vol: .82, // tågtakt, banjo och munspel
    form: ['A:lbdr', 'B:lpbd', 'C:lbdr', 'A:lhbdr', 'B:lhpbdr', 'C:lpbdr'],
    arp: '0.2.3.1.2.3.1.2.', bass: '0...5...0...5...', drums: { k: 'x...x...x...x...', s: 'o.oxo.oxo.oxo.oX', h: '..x...x...x...x.' },
    A: { ch: 'G G C G G Em A7 D G G C G C D G G', mel: 'd5:4 g5 a5 b5:4 a5 g5 | b5:6 a5 g5:4 d5:4 | e5:4 g5 e5 c5:4 e5:4 | d5:12 -:4 | d5:4 g5 a5 b5:4 d6:4 | b5:6 a5 g5:4 e5:4 | a5:4 g5 e5 c#5:4 e5:4 | d5:4 f#5:4 a5:4 -:4 | d5:4 g5 a5 b5:4 a5 g5 | b5:6 a5 g5:4 d5:4 | e5:4 g5 a5 c6:4 a5 g5 | b5:4 g5 a5 b5:8 | c6:4 b5 a5 g5:4 e5:4 | f#5:4 a5 g5 f#5:4 d5:4 | g5:12 -:4 | -:8 b4 g4 a4 b4' },
    B: { ch: 'Em C G D Em C D D Em C G B7 C D G G', mel: 'e5:8 g5:4 b5:4 | c6:8 g5:4 e5:4 | d5:8 g5:4 b5:4 | a5:12 -:4 | b5:8 g5:4 e5:4 | e5:4 g5:4 c6:6 b5 | a5:4 f#5:4 d5:4 f#5:4 | a5:12 -:4 | e5:8 g5:4 b5:4 | c6:8 e6:4 c6:4 | d6:8 b5:4 g5:4 | b5:8 a5:4 f#5:4 | e5:4 g5 a5 c6:4 a5 g5 | a5:6 g5 f#5:4 d5:4 | g5:12 -:4 | -:16' },
    C: { ch: 'G F C G G F C D', mel: 'g5 - g5 a5 b5 -:6 | a5 - a5 g5 f5 -:6 | e5 - e5 g5 c6 -:6 | b5 - a5 b5 g5:4 -:4 | g5 - g5 a5 b5 -:6 | a5 - a5 g5 f5 -:6 | e5 - g5 a5 c6:4 e6:4 | d6:6 c6 a5:4 f#5:4' } },
];
const MUSIC = (() => {
  const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, KIND = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], m7b5: [0, 3, 6, 10] };
  const pc = t => (PC[t[0].toLowerCase()] + (t[1] === '#' ? 1 : t[1] === 'b' ? -1 : 0) + 12) % 12, midi = t => { const m = /^([a-g])([#b]?)(\d)$/.exec(t); if (!m) throw new Error('okänd ton ' + t); return 12 * (+m[3] + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) };
  const chord = t => { const m = /^([A-G][#b]?)(.*)$/.exec(t), k = KIND[m[2]]; if (!k) throw new Error('okänt ackord ' + t); return { name: t, root: pc(m[1]), pcs: k.map(i => (pc(m[1]) + i) % 12) } };
  const up = (p, lo) => lo + ((p - lo) % 12 + 12) % 12; // lägsta tonen med tonklass p från lo och uppåt
  const melody = (txt, bar) => txt.split('|').map((b, n) => { let t = 0; const out = []; for (const w of b.trim().split(/\s+/)) { const [a, l] = w.split(':'), d = l ? +l : 2; if (a !== '-') out.push({ t, d, m: midi(a) }); t += d } if (t !== bar) throw new Error(`takt ${n + 1} är ${t} lång, ska vara ${bar}`); return out });
  // hela låten som en lista per sextondel: { i instrument, m ton, d längd, v styrka }
  const compile = (S, calm) => { const steps = [], put = (t, i, m, d, v) => (steps[t] = steps[t] || []).push({ i, m, d, v }); let at = 0; const parts = {};
    for (const f of S.form) { const [name, voices] = f.split(':'), P = S[name], M = parts[name] = parts[name] || { ch: P.ch.split(' ').map(c => c.split('/').map(chord)), mel: melody(P.mel, S.bar) }, has = c => voices.includes(c), B = S.bar; if (M.ch.length !== M.mel.length) throw new Error('olika många takter i ' + name);
      M.ch.forEach((cs, n) => { const T = at + n * B, len = B / cs.length, on = t => cs[Math.floor(t / len)], last = n === M.ch.length - 1;
        if (has('l') || has('v')) for (const e of M.mel[n]) { put(T + e.t, has('v') ? 'vibes' : S.lead, e.m, e.d, e.t % (B === 12 ? 12 : 8) === 0 ? 1 : .82);
          if (has('h') && e.d >= 4) { const c = on(e.t).pcs; for (let k = e.m - 3; k > e.m - 11; k--) if (c.includes(k % 12)) { put(T + e.t, S.lead, k, e.d, .42); break } } }
        cs.forEach((c, k) => { if (has('p')) c.pcs.forEach(p => put(T + k * len, 'pad', up(p, 54), len, 1)); if (S.oom && has('d')) for (const t of [4, 8]) c.pcs.slice(0, 3).forEach(p => put(T + t, 'chop', up(p, 55), 2, 1)) });
        if (has('r')) [...S.arp].forEach((x, t) => { if (x === '.') return; const c = on(t), v = c.pcs.map(p => up(p, 60)).sort((a, b) => a - b); if (v.length < 4) v.push(v[0] + 12); put(T + t, S.arpInst, v[+x], 3, t % 4 ? .8 : 1) });
        if (has('b')) [...(S.bass2 && n % 2 ? S.bass2 : S.bass)].forEach((x, t) => { if (x === '.') return; const c = on(t), r = up(c.root, 33); let m = x === '5' ? r + (c.pcs[2] - c.root + 12) % 12 : x === '8' ? r + 12 : r; if (m > 50) m -= 12; put(T + t, 'bass', m, B === 12 ? 8 : 3, t ? .85 : 1) });
        if (has('d') && !calm) for (const [k, p] of Object.entries(S.drums)) [...p].forEach((x, t) => { if (x !== '.') put(T + t, k, 0, 1, x === 'X' ? 1.3 : x === 'x' ? 1 : .5) });
        if (has('d') && !calm && last) for (const [t, v] of [[B - 3, .5], [B - 2, .7], [B - 1, .9]]) put(T + t, S.drums.s ? 's' : 'r', 0, 1, v) }); // liten virvel in i nästa del
      at += M.ch.length * B }
    return { steps, length: at, parts } };
  return { compile, chord, midi };
})();
if (typeof module !== 'undefined') module.exports = { SONGS, MUSIC };
