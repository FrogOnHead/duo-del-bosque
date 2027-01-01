/* ================= LA MÁQUINA =================
   No hace trampas: lo que no puede ver (mano, mazo y cartas escondidas del rival) se lo inventa al azar
   varias veces, prueba turnos enteros y se queda con la jugada que mejor sale de media. */
if (typeof module != 'undefined') Object.assign(globalThis, require('./cartas.js'), require('./reglas.js'));

const NIVEL = [{ n: 'Tranquila', mundos: 2, turnos: 7, ruido: 3.5 }, { n: 'Espabilada', mundos: 5, turnos: 30, ruido: .6 }, { n: 'Retorcida', mundos: 9, turnos: 60, ruido: 0 }];

function imagina(S, j) {
  const C = clona(S), k = 1 - j; C.sem = Math.random() * 2 ** 31 | 0;
  const ocultas = baraja(C, [...C.mazo[k], ...C.mano[k], ...C.esc[k].filter(x => x != null)]);
  // quien esconde algo suele esconder una trampa: la mitad de las veces se da por hecho
  C.esc[k] = C.esc[k].map(x => { if (x == null) return null; let i = Math.random() < .5 ? ocultas.findIndex(u => CARTAS[C.ids[u]].t == 't') : 0; if (i < 0) i = 0; return ocultas.splice(i, 1)[0]; });
  C.mano[k] = ocultas.splice(0, C.mano[k].length); C.mazo[k] = ocultas; baraja(C, C.mazo[j]); return C;
}
/* Cuánto le gusta a j esta mesa */
function valora(S, j) {
  if (S.fin != null) return S.fin == j ? 500 : -500; const k = 1 - j; let v = (S.vida[j] - S.vida[k]) * 1 + (S.vida[j] < 8 ? (S.vida[j] - 8) * 1.2 : 0) - (S.vida[k] < 8 ? (S.vida[k] - 8) * 1 : 0);
  for (const [q, l] of [[1, j], [-1, k]]) {
    v += q * Math.min(S.mano[l].length, 7) * 1.5;
    for (let s = 0; s < SITIOS; s++) {
      const f = S.cam[l][s] ? fuerza(S, l, s) : 0, e = S.cam[1 - l][s] ? fuerza(S, 1 - l, s) : 0; if (S.cam[l][s]) v += q * (1.6 + f * .75);
      const h = S.esc[l][s]; if (h != null) v += q * (carta(S, h).t == 't' ? 1.5 + 2.2 + (q > 0 && e > f ? 1 : 0) : q > 0 ? (e > f ? .9 : .1) : 1);
      // en el turno del rival: lo que puede entrar por aquí
      if (q > 0 && h == null && e > f) v -= Math.min(e - f, 6) * .45;
    }
  } return v;
}
function piensa(S, nivel = 1) {
  const N = NIVEL[nivel], j = S.j, ops = jugadas(S); if (ops.length == 1) return ops[0];
  const suma = new Map(ops.map(a => [JSON.stringify(a), { a, t: 0, n: 0 }]));
  for (let w = 0; w < N.mundos; w++) {
    const M = imagina(S, j), mejor = new Map();
    const prueba = a0 => { const C = clona(M); let a = a0; for (let i = 0; i < 24; i++) { if (a[0] == 'f') break; aplica(C, a); if (C.fin != null) break; const l = jugadas(C); a = l[Math.random() * l.length | 0]; if (a[0] == 'f' && l.length > 1 && Math.random() < .6) a = l[1 + Math.random() * (l.length - 1) | 0]; } const c = JSON.stringify(a0), v = valora(C, j); if (!(mejor.get(c) >= v)) mejor.set(c, v); };
    for (const a of ops) prueba(a);
    for (let i = 0; i < N.turnos * 8; i++) prueba(ops[Math.random() * ops.length | 0]);
    for (const [c, v] of mejor) { const q = suma.get(c); q.t += v; q.n++; }
  }
  let b = null, bv = -1e9; for (const q of suma.values()) { const v = q.t / q.n + (Math.random() - .5) * 2 * N.ruido; if (v > bv) { bv = v; b = q.a; } } return b;
}
if (typeof module != 'undefined') module.exports = { piensa, NIVEL, valora };
