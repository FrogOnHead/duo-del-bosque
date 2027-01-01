/* ================= TRES EN GARRA: REGLAS =================
   Elementos: 0 fuego, 1 agua, 2 planta. Cada uno gana al anterior: agua a fuego, planta a agua, fuego a planta.
   Una carta es un número de 0 a 14: elemento * 5 + (fuerza - 1). Los dos jugadores tienen el mismo mazo de 15.
   Todo es determinista: con la misma semilla y las mismas cartas jugadas, los dos móviles ven lo mismo.
   Desde el segundo asalto, las cartas de fuerza 1 son trampas y las de fuerza 2 son ladrones. */
const EL = ['fuego', 'agua', 'planta'], elem = c => c / 5 | 0, num = c => c % 5 + 1, MANO = 5, ASALTOS = 2;
const puede = (a, b) => (a - b + 3) % 3 == 1;// ¿el elemento a gana al b?
const azar = S => { S.sem = (S.sem + 0x6D2B79F5) | 0; let t = Math.imul(S.sem ^ S.sem >>> 15, 1 | S.sem); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const baraja = (S, l) => { for (let i = l.length - 1; i > 0; i--) { const k = azar(S) * (i + 1) | 0; [l[i], l[k]] = [l[k], l[i]]; } return l; };

const nueva = sem => reparte({ sem: sem | 0, asalto: 0, coronas: [0, 0], fin: null });
/* Empieza un asalto: la primera mano trae siempre los tres elementos */
function reparte(S) {
  S.asalto++; S.ronda = 0; S.trucos = S.asalto > 1; S.gana = null; S.fichas = [[], []]; S.pila = [[], []]; S.mazo = []; S.mano = [];
  for (const j of [0, 1]) { let m; do m = baraja(S, [...Array(15).keys()]); while (new Set(m.slice(0, MANO).map(elem)).size < 3); S.mano[j] = m.splice(0, MANO); S.mazo[j] = m; }
  return S;
}
const cuenta = l => EL.map((_, e) => l.filter(x => x == e).length);
/* Tres en raya: columna (tres iguales) o fila (una de cada). Devuelve las casillas [elemento, altura] */
function raya(l) { const n = cuenta(l), c = n.findIndex(x => x >= 3); return c >= 0 ? [[c, 0], [c, 1], [c, 2]] : n.every(x => x) ? [[0, 0], [1, 0], [2, 0]] : null; }
const faltan = l => raya(l) ? [] : [0, 1, 2].filter(e => raya([...l, e]));// con qué elemento ganaría ya
const ganador = (a, b) => elem(a) == elem(b) ? (num(a) == num(b) ? -1 : num(a) > num(b) ? 0 : 1) : puede(elem(a), elem(b)) ? 0 : 1;

/* Resuelve la ronda en la que 0 juega a y 1 juega b. Devuelve lo que ha pasado, para animarlo */
function juega(S, a, b) {
  const c = [a, b], w = ganador(a, b), r = { c, w, ficha: null, quita: null, trampa: false };
  for (const j of [0, 1]) { S.mano[j].splice(S.mano[j].indexOf(c[j]), 1); S.pila[j].push(c[j]); }
  if (w >= 0) { const l = 1 - w; r.igual = elem(a) == elem(b);
    if (S.trucos && num(c[l]) == 1) r.trampa = true;
    else { r.ficha = elem(c[w]); S.fichas[w].push(r.ficha); if (S.trucos && num(c[w]) == 2 && S.fichas[l].length) { r.quita = S.fichas[l].pop(); } } }
  S.ronda++; for (const j of [0, 1]) { if (!S.mazo[j].length) { S.mazo[j] = baraja(S, S.pila[j]); S.pila[j] = []; } S.mano[j].push(S.mazo[j].shift()); }
  if (w >= 0 && raya(S.fichas[w])) { S.gana = w; S.coronas[w]++; if (S.coronas[w] >= ASALTOS) S.fin = w; }
  return r;
}

/* ---------- La máquina: ve lo mismo que una persona (los elementos de tu mano, no los números) ---------- */
const memo = new Map();
/* Opciones de ganar el asalto con estas fichas, si a partir de aquí todo fuera al azar */
function valor(a, b, h = 7) {
  if (raya(a)) return 1; if (raya(b)) return 0; if (!h) return .5; const k = cuenta(a) + '|' + cuenta(b) + h; if (memo.has(k)) return memo.get(k);
  let v = 0; for (let e = 0; e < 3; e++) v += valor([...a, e], b, h - 1) + valor(a, [...b, e], h - 1); memo.set(k, v /= 6); return v;
}
function piensa(S, j, nivel = 1) {
  const k = 1 - j, M = S.mano[j], suyos = [...new Set(S.mano[k].map(elem))]; if (nivel == 0 && Math.random() < .55) return M[Math.random() * M.length | 0];
  const pago = (x, e) => { let t = 0, n = 0; for (let f = 1; f <= 5; f++) { const y = e * 5 + f - 1; if (S.pila[k].includes(y)) continue; n++; const w = ganador(x, y); let A = S.fichas[j], B = S.fichas[k]; if (w == 0 && !(S.trucos && f == 1)) { A = [...A, elem(x)]; if (S.trucos && num(x) == 2) B = B.slice(0, -1); } if (w == 1 && !(S.trucos && num(x) == 1)) { B = [...B, e]; if (S.trucos && f == 2) A = A.slice(0, -1); } t += valor(A, B); } return (n ? t / n : .5) - num(x) * .004; };// a igualdad, guarda las fuertes
  const T = M.map(x => suyos.map(e => pago(x, e))), p = M.map(() => 0), q = suyos.map(() => 0);
  /* juego repetido: cada lado responde a lo que el otro suele hacer, hasta que se equilibran */
  const sx = M.map(() => 0), sy = suyos.map(() => 0); let y = Math.random() * suyos.length | 0;
  for (let i = 0; i < (nivel ? 500 : 1); i++) { M.forEach((_, a) => sx[a] += T[a][y]); const x = sx.indexOf(Math.max(...sx)); p[x]++; suyos.forEach((_, b) => sy[b] += T[x][b]); y = sy.indexOf(Math.min(...sy)); q[y]++; }
  let r = Math.random() * p.reduce((a, b) => a + b); for (let i = 0; i < p.length; i++) if ((r -= p[i]) < 0) return M[i]; return M[0];
}
if (typeof module != 'undefined') module.exports = { EL, elem, num, puede, nueva, reparte, cuenta, raya, faltan, ganador, juega, piensa, valor };
