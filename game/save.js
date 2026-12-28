// Sparar var man är i spelet. Texten i webbläsaren är saltad, förvrängd och har en kontrollsumma, så att den inte går att läsa eller ändra rakt av.
const SAVE = (() => {
  const KEY = 'rt', h = (t, a = 2166136261) => { for (let i = 0; i < t.length; i++) a = Math.imul(a ^ t.charCodeAt(i), 16777619); a ^= a >>> 15; return Math.imul(a, 2246822519) >>> 0 };
  const flow = a => () => { a = a + 1831565813 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return (t ^ t >>> 14) & 255 };
  const four = n => String.fromCharCode(n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255), num = t => (t.charCodeAt(0) << 24 | t.charCodeAt(1) << 16 | t.charCodeAt(2) << 8 | t.charCodeAt(3)) >>> 0;
  const mix = (t, salt) => { const f = flow(salt ^ 0x5bd1e995); let o = ''; for (let i = 0; i < t.length; i++) o += String.fromCharCode(t.charCodeAt(i) ^ f()); return o };
  const pack = d => { const t = JSON.stringify(d), salt = Math.random() * 4294967296 >>> 0; return btoa(four(salt) + mix(four(h(t, salt)) + t, salt)).replace(/=+$/, '') };
  const open = c => { try { const b = atob(c), salt = num(b), t = mix(b.slice(4), salt), d = t.slice(4); return num(t) === h(d, salt) ? JSON.parse(d) : null } catch { return null } };
  const bits = a => a.map(v => v ? 1 : 0).join('').replace(/.{1,30}/g, m => parseInt('1' + m, 2).toString(36) + '.'), unbits = t => t.split('.').slice(0, -1).map(m => parseInt(m, 36).toString(2).slice(1)).join('').split('').map(c => c === '1');
  return { h, pack, open, bits, unbits,
    read() { try { return open(localStorage.getItem(KEY) || '') } catch { return null } },
    write(d) { try { localStorage.setItem(KEY, pack(d)) } catch { } },
    clear() { try { localStorage.removeItem(KEY) } catch { } } };
})();
if (typeof module !== 'undefined') module.exports = SAVE;
