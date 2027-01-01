/* ================= REGLAMENTO =================
   Todo es determinista: con la misma semilla y las mismas jugadas, los dos móviles llegan al mismo sitio.
   Una jugada es una lista corta:
     ['i', carta, sitio, sitio2?]  invocar (con 2 o 3 estrellas, encima de la criatura de `sitio`)
     ['e', carta, sitio]           esconder boca abajo
     ['h', carta, ...objetivos]    hechizo; cada objetivo es [lado, sitio]
     ['a', sitio]                  atacar al sitio de enfrente
     ['m', sitio, destino]         moverse a un hueco de al lado
     ['f']                         terminar el turno
     ['r', lado]                   rendirse */
if (typeof module != 'undefined') Object.assign(globalThis, require('./cartas.js'));

const azar = S => { S.sem = (S.sem + 0x6D2B79F5) | 0; let t = Math.imul(S.sem ^ S.sem >>> 15, 1 | S.sem); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const baraja = (S, l) => { for (let i = l.length - 1; i > 0; i--) { const k = azar(S) * (i + 1) | 0; [l[i], l[k]] = [l[k], l[i]]; } return l; };

/* ids[u] dice qué carta es cada una: 0-19 del jugador 0 y 20-39 del jugador 1 */
function nueva(semilla, bandas, empieza = 0) {
  const ids = bandas.flatMap(mazoDe), S = { sem: semilla | 0, ids, t: 0, j: empieza, vida: [VIDA, VIDA], mazo: [[], []], mano: [[], []], pila: [[], []], cam: [[null, null, null], [null, null, null]], esc: [[null, null, null], [null, null, null]], inv: 0, racha: 0, fin: null, prim: empieza };
  for (const j of [0, 1]) { S.mazo[j] = baraja(S, ids.map((_, u) => u).filter(u => (u < 20) == (j == 0))); S.mano[j] = S.mazo[j].splice(0, MANO_INI); asegura(S, j); }
  return S;
}
/* La primera mano siempre trae alguna criatura de una estrella */
function asegura(S, j) { const una = u => CARTAS[S.ids[u]].s == 1; if (S.mano[j].some(una)) return; const i = S.mazo[j].findIndex(una); [S.mano[j][0], S.mazo[j][i]] = [S.mazo[j][i], S.mano[j][0]]; }

const clonCri = c => c && { ...c };
const clona = S => ({ ...S, vida: [...S.vida], mazo: S.mazo.map(l => [...l]), mano: S.mano.map(l => [...l]), pila: S.pila.map(l => [...l]), cam: S.cam.map(l => l.map(clonCri)), esc: S.esc.map(l => [...l]), ev: null });

const dueno = u => u < 20 ? 0 : 1, carta = (S, u) => CARTAS[S.ids[u]];
function fuerza(S, j, s) {
  const c = S.cam[j][s]; if (!c) return 0; const id = S.ids[c.u];
  return Math.max(0, CARTAS[id].f + c.f + c.ft + (id == 'vigia' && S.esc[j][s] != null ? 2 : 0) + (id == 'bailarina' && S.j == j ? S.racha : 0));
}

/* --- Sucesos: la pantalla los recibe con una foto del estado y los anima uno a uno --- */
const suceso = (S, k, d = {}) => { if (S.ev) S.ev.push({ k, ...d, S: clona(S) }); };

function robar(S, j, n, por) { const r = []; for (let i = 0; i < n; i++) { if (!S.mazo[j].length) { if (!S.pila[j].length) break; S.mazo[j] = baraja(S, S.pila[j]); S.pila[j] = []; } const u = S.mazo[j].shift(); S.mano[j].push(u); r.push(u); } if (r.length) suceso(S, 'roba', { j, us: r, por }); }
const dano = (S, j, n, d = {}) => { if (n <= 0) return; S.vida[j] -= n; suceso(S, 'dano', { j, n, ...d }); if (S.vida[j] <= 0 && S.fin == null) S.fin = 1 - j; };
const aPila = (S, u) => S.pila[dueno(u)].push(u);

/* Una criatura se va a los descartes (porque muere, o porque la retiran) */
function seVa(S, j, s, modo) {
  const c = S.cam[j][s]; if (!c) return; S.cam[j][s] = null; aPila(S, c.u); suceso(S, modo, { j, s, u: c.u });
  const id = S.ids[c.u];
  if (id == 'renacuajo') robar(S, j, 2, c.u);
  if (id == 'seta') pierde(S, 1 - j, s, 4, c.u);
  S.cam[j].forEach((o, i) => { if (o && S.ids[o.u] == 'tragon') { o.f += 2; suceso(S, 'sube', { j, s: i, n: 2, u: o.u }); } });
}
function pierde(S, j, s, n, por) { const c = S.cam[j][s]; if (!c) return; c.f -= n; suceso(S, 'baja', { j, s, n, u: c.u, por }); if (fuerza(S, j, s) <= 0) seVa(S, j, s, 'muere'); }

const pon = (S, j, s, u) => { S.cam[j][s] = { u, f: 0, ft: 0, at: false }; };
function llega(S, j, s) {
  const u = S.cam[j][s].u, id = S.ids[u], k = 1 - j;
  if (id == 'carterista' && S.esc[j].some(x => x != null)) robar(S, j, 1, u);
  if (id == 'trampera') { const i = S.mazo[j].findIndex(x => carta(S, x).t == 't'); if (i >= 0) { const [x] = S.mazo[j].splice(i, 1); S.mano[j].push(x); suceso(S, 'busca', { j, us: [x], por: u }); } }
  if (id == 'ladrona') { const d = S.esc[k][s] != null ? s : S.esc[k].findIndex(x => x != null); if (d >= 0) { const x = S.esc[k][d]; S.esc[k][d] = null; S.mano[j].push(x); suceso(S, 'hurta', { j, s: d, u: x, por: u }); } }
  if (id == 'rey' && S.cam[k][s]) { const d = S.cam[j].findIndex(x => !x); if (d >= 0) { const c = S.cam[k][s]; S.cam[k][s] = null; S.cam[j][d] = { ...c, at: false }; suceso(S, 'rapta', { j, s: d, u: c.u, por: u }); } }
  if (id == 'chispa') { S.inv++; suceso(S, 'chispa', { j, s, u }); }
  if (id == 'mensajera' && S.racha > 1) robar(S, j, 1, u);
  if (id == 'colas') dano(S, k, S.racha, { por: u, fuego: 1 });
  if (id == 'bruja') { const l = S.pila[j], i = l.findLastIndex(x => carta(S, x).s == 1), d = S.cam[j].findIndex(x => !x); if (i >= 0 && d >= 0) { const [x] = l.splice(i, 1); pon(S, j, d, x); suceso(S, 'revive', { j, s: d, u: x, por: u }); llega(S, j, d); } }
  if (id == 'barro') for (let i = 0; i < SITIOS; i++) pierde(S, k, i, 2, u);
}
const mejorPila = (S, j) => S.pila[j].reduce((m, u, i) => carta(S, u).t == 'c' && (m < 0 || carta(S, u).f > carta(S, S.pila[j][m]).f) ? i : m, -1);

function atacar(S, s) {
  const j = S.j, k = 1 - j, yo = S.cam[j][s]; yo.at = true; suceso(S, 'ataca', { j, s, u: yo.u, dir: !S.cam[k][s] });
  const h = S.esc[k][s]; let extra = 0;
  if (h != null) {
    const id = S.ids[h]; S.esc[k][s] = null; aPila(S, h);
    if (CARTAS[id].t != 't') { suceso(S, 'farol', { j: k, s, u: h }); robar(S, k, 1, h); }
    else {
      suceso(S, 'trampa', { j: k, s, u: h });
      if (id == 'foso') return seVa(S, j, s, 'muere');
      if (id == 'espejo') return dano(S, j, fuerza(S, j, s), { por: h });
      if (id == 'jaula') { S.cam[j][s] = null; if (!S.cam[k][s]) { S.cam[k][s] = { ...yo, ft: 0, at: false }; suceso(S, 'rapta', { j: k, s, u: yo.u, por: h }); } else aMano(S, j, s, yo); return; }
      if (id == 'cola') { if (S.cam[k][s]) { extra = 5; suceso(S, 'sube', { j: k, s, n: 5, u: S.cam[k][s].u }); } else pierde(S, j, s, 3, h); }
      if (id == 'arenas') pierde(S, j, s, 4, h);
      if (!S.cam[j][s]) return;
    }
  }
  const a = fuerza(S, j, s), el = S.cam[k][s];
  if (!el) { suceso(S, 'golpe', { j, s, dir: 1 }); return dano(S, k, a, { s }); }
  const b = fuerza(S, k, s) + extra; suceso(S, 'golpe', { j, s, a, b });
  if (a >= b) { if (a > b) dano(S, k, a - b, { s }); seVa(S, k, s, 'muere'); if (a > b && S.cam[j][s]?.u == yo.u && S.ids[yo.u] == 'duelista') { yo.at = false; suceso(S, 'otra', { j, s, u: yo.u }); } }
  if (b >= a) { if (b > a) dano(S, j, b - a, { s }); if (S.cam[j][s]?.u == yo.u) seVa(S, j, s, 'muere'); }
}
function aMano(S, j, s, c) { S.cam[j][s] = null; S.mano[dueno(c.u)].push(c.u); suceso(S, 'vuelve', { j: dueno(c.u), s, u: c.u }); }

function empieza(S) {
  S.t++; S.inv = 1; S.racha = 0; for (const c of S.cam[S.j]) if (c) c.at = false;
  suceso(S, 'turno', { j: S.j }); robar(S, S.j, S.t == 1 ? 1 : 2, 'turno');
}
function termina(S) {
  for (const l of S.cam) for (const c of l) if (c) c.ft = 0;
  const m = S.mano[S.j]; if (m.length > MANO_MAX) { const us = m.splice(0, m.length - MANO_MAX); us.forEach(u => aPila(S, u)); suceso(S, 'sobra', { j: S.j, us }); }
  S.j = 1 - S.j; empieza(S);
}

/* ¿Se puede hacer esta jugada? */
function vale(S, a) {
  if (S.fin != null || !Array.isArray(a)) return false; const j = S.j, k = 1 - j, [q, u, s, s2] = a, sit = x => Number.isInteger(x) && x >= 0 && x < SITIOS;
  if (q == 'f') return true; if (q == 'r') return u === 0 || u === 1;
  if (q == 'a') return sit(u) && S.t > 1 && !!S.cam[j][u] && !S.cam[j][u].at;
  if (q == 'm') return sit(u) && sit(s) && Math.abs(u - s) == 1 && !!S.cam[j][u] && !S.cam[j][u].at && !S.cam[j][s];
  if (!S.mano[j].includes(u)) return false; const c = carta(S, u);
  if (q == 'e') return sit(s) && S.esc[j][s] == null;
  if (q == 'i') { if (c.t != 'c' || S.inv < 1 || !sit(s)) return false; if (c.s == 1) return !S.cam[j][s]; if (!S.cam[j][s]) return false; return c.s == 2 || sit(s2) && s2 != s && !!S.cam[j][s2]; }
  if (q == 'h') { if (c.t != 'h') return false; if (!c.obj) return true; const l = [].concat(c.obj), o = a.slice(2); return o.length == l.length && l.every((t, i) => Array.isArray(o[i]) && sit(o[i][1]) && objetivo(S, u, t, o[i])); }
  return false;
}
function objetivo(S, u, t, [l, s]) {
  const j = S.j, c = S.cam[l]?.[s];
  if (t == 'mia') return l == j && !!c; if (t == 'cualquiera') return !!c; if (t == 'escondida') return l != j && S.esc[l]?.[s] != null;
  if (t == 'rival') return l != j && !!c && (!carta(S, u).max || fuerza(S, l, s) <= carta(S, u).max);
  return l == j && !c && mejorPila(S, j) >= 0;
}

function aplica(S, a) {
  const j = S.j, k = 1 - j, [q, u, s, s2] = a;
  if (q == 'r') { S.fin = 1 - u; suceso(S, 'rinde', { j: u }); return S; }
  if (q == 'f') { termina(S); return S; }
  if (q == 'a') atacar(S, u);
  else if (q == 'm') { const c = S.cam[j][u]; c.at = true; S.cam[j][s] = c; S.cam[j][u] = null; suceso(S, 'mueve', { j, s, u: c.u }); }
  else {
    S.mano[j].splice(S.mano[j].indexOf(u), 1); S.racha++; const c = carta(S, u), id = S.ids[u];
    if (q == 'e') { S.esc[j][s] = u; suceso(S, 'esconde', { j, s, u }); }
    if (q == 'i') { S.inv--; if (c.s == 3) seVa(S, j, s2, 'retira'); if (c.s > 1) seVa(S, j, s, 'retira'); pon(S, j, s, u); suceso(S, 'invoca', { j, s, u }); llega(S, j, s); }
    if (q == 'h') {
      const [A, B] = a.slice(2); suceso(S, 'hechizo', { j, u, obj: a.slice(2) });
      if (id == 'merienda') robar(S, j, 2, u);
      if (id == 'farolillo') { const x = S.esc[k][A[1]]; S.esc[k][A[1]] = null; aPila(S, x); suceso(S, 'descubre', { j: k, s: A[1], u: x }); robar(S, j, 1, u); }
      if (id == 'humo') aMano(S, A[0], A[1], S.cam[A[0]][A[1]]);
      if (id == 'llamarada') seVa(S, A[0], A[1], 'muere');
      if (id == 'grito') { const x = S.cam[j][A[1]]; x.ft += 3; suceso(S, 'sube', { j, s: A[1], n: 3, u: x.u }); }
      if (id == 'fango') { const [x] = S.pila[j].splice(mejorPila(S, j), 1); pon(S, j, A[1], x); suceso(S, 'revive', { j, s: A[1], u: x, por: u }); llega(S, j, A[1]); }
      if (id == 'trueque') { seVa(S, j, A[1], 'retira'); seVa(S, k, B[1], 'muere'); }
      aPila(S, u); // el hechizo va a los descartes cuando ya ha hecho efecto
    }
  }
  if (S.fin != null) suceso(S, 'fin');
  return S;
}

/* Todas las jugadas posibles (para la máquina y para iluminar la mesa) */
function jugadas(S) {
  if (S.fin != null) return []; const r = [['f']], j = S.j, N = [0, 1, 2];
  for (const s of N) { r.push(['a', s], ['m', s, s - 1], ['m', s, s + 1]); }
  for (const u of S.mano[j]) { const c = carta(S, u);
    for (const s of N) { r.push(['e', u, s]); if (c.t == 'c') { if (c.s < 3) r.push(['i', u, s]); else for (const q of N) r.push(['i', u, s, q]); } }
    if (c.t == 'h') { if (!c.obj) r.push(['h', u]); else { const l = [].concat(c.obj), todos = [0, 1].flatMap(l => N.map(s => [l, s])); for (const A of todos) if (l.length == 1) r.push(['h', u, A]); else if (S.cam[j][A[1]] && A[0] == j) for (const B of todos) r.push(['h', u, A, B]); } } }
  return r.filter(a => vale(S, a));
}
if (typeof module != 'undefined') module.exports = { nueva, clona, aplica, vale, jugadas, fuerza, empieza, carta, baraja, azar, objetivo, mejorPila };
