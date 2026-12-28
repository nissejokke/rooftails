// Kontrollerar sparfilen. Kör: node game/tools/testsave.js
const S = require('../save.js'); let bad = 0; const ok = (t, v) => { console.log((v ? 'ok   ' : 'FEL  ') + t); if (!v) bad++ };
const d = { l: 3, s: 0, v: 12345, c: 4, t: 9876, g: S.bits(Array.from({ length: 72 }, (_, i) => i % 3 === 0)), o: S.bits([true, false, true]), k: [0, 5] }, c = S.pack(d);
ok('det som sparas går att läsa igen', JSON.stringify(S.open(c)) === JSON.stringify(d));
for (const n of [0, 1, 3, 29, 30, 31, 60, 66, 72]) { const a = Array.from({ length: n }, (_, i) => i * 7 % 5 < 2); ok(`fiskar som bitar, ${n} st`, JSON.stringify(S.unbits(S.bits(a))) === JSON.stringify(a)) }
ok('två sparningar av samma sak ser olika ut', S.pack(d) !== S.pack(d)); ok('inget läsbart i texten', !/[{}":]/.test(c) && !/"l"/.test(atob(c)));
let slip = 0; for (let i = 0; i < c.length; i++) for (const q of 'Ab9/') if (q !== c[i]) { const x = c.slice(0, i) + q + c.slice(i + 1); if (atob(x) !== atob(c) && S.open(x)) slip++ } ok(`ändrade tecken upptäcks (${slip} slank igenom)`, !slip);
for (const x of ['', 'x', '%%%', 'e30', '{"l":4}', btoa('{"l":4}')]) ok('skräp ger ingen sparning: ' + JSON.stringify(x), S.open(x) === null);
process.exitCode = bad ? 1 : 0;
