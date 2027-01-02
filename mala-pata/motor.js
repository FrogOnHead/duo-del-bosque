/* ================= MALA PATA · REGLAS =================
   Sin pantalla ni red: recibe un estado y una acción, y devuelve un estado nuevo con la lista
   de sucesos (ev) que la pantalla anima. El estado es JSON pequeño: así viaja entre móviles.
   Para tocar el equilibrio del juego basta con editar las tablas y pasar `node simula.js`. */
(() => {
/* ---------- Tablas ---------- */
const BIOMAS = [
  { n: 'El Claro', g: { id: 'tocho', n: 'Tocho, el jabalí', f: 3, v: 2, d: 1 } },
  { n: 'La Jungla', g: { id: 'oso', n: 'El Oso Bardo', f: 5, v: 2, d: 1 } },
  { n: 'El Volcán', g: { id: 'fuelle', n: 'Fuelle, la osa de fuego', f: 6, v: 2, d: 2 } },
  { n: 'La Nieve', g: { id: 'comandante', n: 'La Comandante', f: 8, v: 3, d: 2 } },
  { n: 'La Cima', g: { id: 'severo', n: 'Don Severo', f: 9, v: 3, d: 2 } },
];
const BICHOS = {
  rata: { n: 'Ratero', f: 1, b: 0 }, cuervo: { n: 'Cuervo', f: 2, b: 0 }, erizo: { n: 'Erizo tirador', f: 2, b: 0 }, jabato: { n: 'Jabato', f: 3, b: 0 }, muneco: { n: 'Espantapájaros', f: 2, b: 0 },
  zancudo: { n: 'Zancudo', f: 3, b: 1 }, comadreja: { n: 'Comadreja', f: 4, b: 1 }, cangrejo: { n: 'Cangrejo', f: 4, b: 1 }, zorro: { n: 'Zorro espadachín', f: 5, b: 1 }, tejona: { n: 'Tejona pirata', f: 5, b: 1 },
  murcielago: { n: 'Murciélago', f: 5, b: 2 }, barrilero: { n: 'Topo dinamitero', f: 6, b: 2 }, ceniza: { n: 'Mapache de ceniza', f: 6, b: 2 }, forjador: { n: 'Forjador', f: 7, b: 2 }, veterano: { n: 'Lobo tuerto', f: 7, b: 2 },
  buho: { n: 'Búho nival', f: 7, b: 3 }, lobon: { n: 'Lobo blanco', f: 8, b: 3 }, zapador: { n: 'Zapador', f: 8, b: 3 }, plateado: { n: 'Guardia plateado', f: 9, b: 3 }, ariete: { n: 'Jabalí acorazado', f: 9, b: 3 },
};
/* s = hueco: 0 arma, 1 cuerpo, 2 cabeza, 3 amuleto · f fuerza · v vida máxima · ef efecto · b dónde sale · ic dibujo */
const EQUIPO = {
  w0: { s: 0, f: 0, b: [], pr: 0, t: 0 }, w1: { s: 0, f: 1, b: [0, 1], pr: 5, t: 1 }, w2: { s: 0, f: 2, b: [1, 2], pr: 8, t: 2 }, w3: { s: 0, f: 3, b: [2, 3], pr: 11, t: 4 }, w4: { s: 0, f: 4, b: [3, 4], pr: 14, t: 6 },
  tun: { s: 1, n: 'Jubón de cuero', v: 2, b: [0, 1], pr: 4 }, tu2: { s: 1, n: 'Coraza de acero', v: 3, b: [1, 2], pr: 7 }, gam: { s: 1, n: 'Gambesón del norte', v: 3, f: 1, b: [2, 3], pr: 10 }, tog: { s: 1, n: 'Túnica tramposa', v: 2, ef: 'truco', b: [1, 2, 3], pr: 7 }, cap: { s: 1, n: 'Capa de explorador', v: 1, ef: 'calor', b: [0, 1, 2], pr: 5 }, cop: { s: 1, n: 'Coraza de plata', v: 5, b: [3], pr: 11 },
  caz: { s: 2, n: 'Cazuela', ef: 'escudo', b: [0, 1, 2], pr: 5 }, mag: { s: 2, n: 'Sombrero de feriante', ef: 'rico', b: [0, 1], pr: 4 }, yel: { s: 2, n: 'Yelmo de hierro', f: 1, b: [1, 2], pr: 6 }, yep: { s: 2, n: 'Yelmo alado', f: 1, ef: 'mov', b: [2, 3], pr: 9 }, set: { s: 2, n: 'Capucha sigilosa', ef: 'sigilo', b: [0, 1, 2], pr: 5 }, cor: { s: 2, n: 'Tiara de luna', f: 1, v: 2, b: [3], pr: 10 },
  zpa: { s: 3, n: 'Pata de conejo', ef: 'suerte', b: [0, 1, 2], pr: 6 }, ant: { s: 3, n: 'Ajo en rama', ef: 'inmune', b: [0, 1, 2, 3], pr: 5 }, nav: { s: 3, n: 'Navaja de Rufo', f: 1, b: [0, 1, 2, 3], pr: 6 }, die: { s: 3, n: 'Caballito veloz', ef: 'mov', b: [1, 2], pr: 6 }, ani: { s: 3, n: 'Medio anillo', v: 3, b: [1, 2, 3], pr: 7 },
};
const EFECTOS = {
  truco: 'Cada vez que robas un truco, robas otro más', escudo: 'El primer golpe de cada pelea no te duele', rico: '+2 monedas por cada monstruo', mov: '+1 al dado de moverte',
  suerte: 'Si sacas un 1 en una pelea, repites el dado', inmune: 'Las maldiciones y el sueño no te afectan',
  calor: 'Descansar y las hogueras te curan 2 más', sigilo: 'Las zarzas y los petardos no te afectan',
};
/* m: p = puteo al rival, a = ayuda, c = durante tu pelea, r = durante la pelea del rival, x = salta sola · w = lo que abunda */
const TRUCOS = {
  barril: { n: 'Barril rodante', d: 'Tu rival retrocede 3 casillas.', m: 'p', w: 4 },
  zarzas: { n: 'Zarzas', d: 'En su próximo turno, tu rival se mueve 2 como mucho.', m: 'p', w: 3 },
  cuervo: { n: 'Mal de ojo', d: 'Tu rival tiene −2 de fuerza durante 3 turnos.', m: 'p', w: 3 },
  sueno: { n: 'Infusión sospechosa', d: 'Tu rival se duerme y pierde su próximo turno.', m: 'p', w: 2 },
  ratero: { n: 'Ratero a sueldo', d: 'Le robas 4 monedas a tu rival.', m: 'p', w: 3 },
  halcon: { n: 'Halcón ladrón', d: 'Le robas un truco al azar a tu rival.', m: 'p', w: 2 },
  cabra: { n: 'Cabra hambrienta', d: 'Se come una pieza del equipo de tu rival. El arma no, que pincha.', m: 'p', w: 2 },
  cambiazo: { n: 'Cambiazo', d: 'Os cambiáis el sitio. No te salta guardianes que aún no has vencido.', m: 'p', w: 1 },
  zancudo: { n: 'Nube de mosquitos', d: 'Tu rival pierde 2 de vida, pero nunca la última.', m: 'p', w: 3 },
  notario: { n: 'Inspección sorpresa', d: 'Tu rival pierde la mitad de sus monedas. Tampoco te las quedas tú.', m: 'p', w: 2 },
  tinta: { n: 'Tinta derramada', d: 'Tu rival no puede jugar trucos antes de tirar en su próximo turno.', m: 'p', w: 2 },
  cambalache: { n: 'Cambalache', d: 'Os cambiáis todos los trucos de la mano.', m: 'p', w: 1 },
  petardo: { n: 'Petardo enterrado', d: 'Lo escondes donde estás. Si tu rival pasa por ahí, pierde 2 de vida y se para.', m: 'a', w: 3 },
  vendas: { n: 'Vendas', d: 'Recuperas 4 de vida.', m: 'a', w: 3 },
  caballo: { n: 'Al galope', d: 'Este turno tiras dos dados.', m: 'a', w: 3 },
  dado: { n: 'Dado trucado', d: 'Eliges lo que sacas al moverte.', m: 'a', w: 2 },
  trebol: { n: 'Flor de la suerte', d: '+2 de fuerza este turno y los 2 siguientes.', m: 'a', w: 2 },
  paga: { n: 'Paga extra', d: 'Ganas 4 monedas.', m: 'a', w: 2 },
  ascua: { n: 'Ascua directa', d: 'Le quita 1 de vida al monstruo sin tirar el dado.', m: 'c', w: 2 },
  humo: { n: 'Bomba de humo', d: 'Sales de la pelea sin perder monedas ni retroceder.', m: 'c', w: 2 },
  queso: { n: 'Queso de cabra', d: '+3 de fuerza en la pelea que tienes delante.', m: 'c', w: 4 },
  animo: { n: '¡Ánimo, bicho!', d: 'Mientras pelea tu rival: el monstruo tiene +3 de fuerza.', m: 'r', w: 4 },
  gafe: { n: 'Gafe', d: 'Mientras pelea tu rival: tira dos dados y se queda con el peor.', m: 'r', w: 3 },
  sales: { n: 'Sales de reanimar', d: 'Salta sola: si te quedas sin vida, sigues en pie con 3.', m: 'x', w: 2 },
  espejo: { n: 'Espejito', d: 'Salta solo: devuelve el próximo puteo a quien te lo haga.', m: 'x', w: 2 },
};
const SUCESOS = {
  viento: { n: 'Viento de cola', d: 'Avanzas 2 casillas.' }, pozo: { n: 'El pozo de los deseos', d: 'Recuperas toda la vida.' }, buzon: { n: 'Correo sin abrir', d: 'Robas 2 trucos.' },
  cometa: { n: 'Buena estrella', d: '+2 de fuerza durante 3 turnos.' }, bolsillo: { n: 'Bolsillo roto', d: 'Pierdes 3 monedas.' }, zarza: { n: 'Tropezón tonto', d: 'Retrocedes 2 casillas.' },
  hucha: { n: 'El recaudador', d: 'Quien tenga más monedas le da 4 al otro.' }, bolsas: { n: 'Bolsas cambiadas', d: 'Tú y tu rival os cambiáis las monedas.' },
  susto: { n: 'Aquí tiembla todo', d: 'Los dos perdéis 2 de vida.' }, feria: { n: 'Llueven monedas', d: 'Ganas 5 monedas.' },
  regalo: { n: 'Paquete sin remite', d: 'Dentro hay una pieza de equipo.' }, rebajas: { n: 'Vendedor ambulante', d: 'Abre la tienda aquí mismo.' }, reto: { n: '¡Te reto!', d: 'Minijuego entre los dos, ahora mismo.' },
  plaga: { n: 'Viento en contra', d: 'Se os vuela un truco a cada uno.' }, negro: { n: 'Gato negro', d: '−2 de fuerza durante 2 turnos.' },
};
const OFICIOS = [
  { n: 'Espada', d: '+1 de fuerza siempre.' }, { n: 'Escudo', d: '+3 de vida máxima.' },
  { n: 'Cuchara', d: 'Empieza con 3 trucos, juega 2 por turno y roba de dos en dos.' }, { n: 'Lanza', d: 'Gana los empates en las peleas.' },
];
const MINIS = ['pendulo', 'machaca', 'reflejos', 'topos', 'memoria', 'monedas', 'reloj', 'intruso', 'globo'];
/* misión secreta: t = cuántas veces. Al cumplirla: +1 de fuerza y 5 monedas */
const MISIONES = {
  feria: { d: 'Gana 2 minijuegos', t: 2 }, puteo: { d: 'Juega 4 trucos para fastidiar', t: 4 }, caza: { d: 'Vence a 3 monstruos', t: 3 }, atajo: { d: 'Coge 2 atajos', t: 2 }, compra: { d: 'Compra 3 cosas en tiendas', t: 3 },
  rico: { d: 'Junta 18 monedas a la vez', t: 18 }, seis: { d: 'Saca tres veces un 6 al moverte', t: 3 }, trucos: { d: 'Cae en 3 casillas de truco', t: 3 }, moda: { d: 'Lleva algo en cuerpo, cabeza y amuleto', t: 3 },
};
const MANO = 5, VIDA = 7, PARA_NIVEL = 2, PASO = 3; // PASO: lo que cuesta sumar 1 a la tirada

/* ---------- Mapa: un camino con un atajo por zona. M monstruo, T tesoro, P truco, S suceso, $ tienda, H hoguera, F feria, G guardián ---------- */
const ALTO = 540, FORMA = [[70, 50], [150, 38], [235, 55], [318, 82], [345, 158], [352, 240], [302, 308], [215, 312], [238, 205], [130, 272], [58, 342], [86, 420], [172, 440], [272, 470]];
const CIMA = [[70, 50], [160, 42], [250, 62], [320, 130], [205, 190]];
/* lo que se reparte en cada zona. Fijos: el atajo (8) es un monstruo y el final (13), el guardián. I hielo: resbalas a la siguiente · L liana: te lleva a otra casilla */
const SACO = ['TTTPPMMMSH$F', 'TTPPMMSH$F', 'TTPPMMMSF$HH', 'TTPPMMH$FIII', 'HPSH'], LIANAS = { 3: 6, 11: 9 };
const C = [];
SACO.forEach((_, b) => {
  const base = C.length, F = b < 4 ? FORMA : CIMA;
  F.forEach(([x, y], i) => { C.push({ b, i, t: i == F.length - 1 ? 'G' : 'M', li: b == 1 && LIANAS[i] ? base + LIANAS[i] : -1, x: b % 2 ? 400 - x : x, y: y + b * ALTO, nx: [], pv: [], ata: 0 }); });
  const une = (a, z) => { C[base + a].nx.push(base + z); C[base + z].pv.push(base + a); };
  if (b) { C[base - 1].nx.push(base); C[base].pv.push(base - 1); }
  if (b < 4) { for (let i = 0; i < 7; i++) une(i, i + 1); une(7, 9); une(4, 8); une(8, 9); for (let i = 9; i < 13; i++) une(i, i + 1); C[base + 8].ata = 1; }
  else for (let i = 0; i < 4; i++) une(i, i + 1);
});
const inicio = b => C.findIndex(c => c.b == b);
/* baraja las casillas de una partida a partir de su número: los dos móviles sacan el mismo tablero */
let puesto = null;
function baraja(sem) {
  if (sem === puesto) return; puesto = sem; let a = sem >>> 0; const al = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  SACO.forEach((saco, b) => {
    const H = C.filter(c => c.b == b && c.t != 'G' && c.i != 8 && c.li < 0); let L = [...saco];
    for (let n = 0; n < 60; n++) { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(al() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } H.forEach((c, i) => c.t = L[i]); if (H.every((c, i) => !(c.t == 'I' && (c.i == 4 || c.i == 0)) && (!i || L[i] != L[i - 1]))) break; }
    for (const c of C) if (c.b == b) { if (c.li >= 0) c.t = 'L'; if (c.i == 4 && c.t == 'I') c.t = 'M'; }
  });
}
/* dónde se acaba avanzando q pasos (en un cruce salen varias) */
const destinos = (p, q, c = p.c, ini = 1) => !q || !ini && C[c].t == 'G' && p.g <= C[c].b || !C[c].nx.length ? [c] : [...new Set(C[c].nx.flatMap(n => destinos(p, q - 1, n, 0)))];
/* orden a lo largo del camino, para saber quién va delante (el atajo cuenta como la mitad del rodeo) */
const ORDEN = C.map((c, i) => c.ata ? i - 2 : i);

/* ---------- Cuentas ---------- */
const clon = o => JSON.parse(JSON.stringify(o));
const eqs = p => p.e.filter(Boolean).map(id => EQUIPO[id]).filter(Boolean);
const tiene = (p, ef) => eqs(p).some(q => q.ef == ef);
const fuerza = p => Math.max(0, 2 + p.nf + (p.j == 0 ? 1 : 0) + eqs(p).reduce((a, q) => a + (q.f || 0), 0) + (p.es.ben ? 2 : 0) - (p.es.mal ? 2 : 0));
const vidaMax = p => VIDA + p.nv + (p.j == 1 ? 3 : 0) + eqs(p).reduce((a, q) => a + (q.v || 0), 0);
const fuerzaBicho = (S, b) => b.f + b.bf;

let azar = Math.random;
const d6 = () => 1 + Math.floor(azar() * 6), uno = L => L[Math.floor(azar() * L.length)];
const porPeso = T => { const k = Object.keys(T); let r = azar() * k.reduce((a, i) => a + T[i].w, 0); for (const i of k) if ((r -= T[i].w) < 0) return i; return k[0]; };
const equipoDe = (b, p) => { const k = Object.keys(EQUIPO).filter(i => EQUIPO[i].b.includes(b) && !p.e.includes(i)); const w = k.filter(i => EQUIPO[i].s == 0 && EQUIPO[i].f > (EQUIPO[p.e[0]]?.f || 0)); return azar() < .38 && w.length ? uno(w) : uno(k.filter(i => EQUIPO[i].s)); };

const calienta = () => { const L = C.map((c, i) => i).filter(i => C[i].b == 2 && C[i].i && !'GH'.includes(C[i].t)), R_ = []; while (R_.length < 4) R_.push(L.splice(Math.floor(azar() * L.length), 1)[0]); return R_; };

function nueva(jug, quien = azar() < .5 ? 0 : 1) {
  const sem = Math.floor(azar() * 2 ** 31), mis = Object.keys(MISIONES).sort(() => azar() - .5); baraja(sem);
  const S = { id: Date.now(), sem, la: calienta(), v: 1, r: 1, t: quien, esp: quien, f: 'tirar', q: 0, ju: 0, x: {}, tr: [], c: null, b: null, mi: null, gan: -1, ev: [],
    p: jug.map((a, i) => ({ ms: { k: mis[i], n: 0 }, n: a.n, k: a.k, j: a.j, c: 0, vi: 0, o: 3, nf: 0, nv: 0, xp: 0, g: 0, he: 0, at: 0, e: ['w0', null, null, null], m: [], es: {} })) };
  for (const p of S.p) { p.vi = vidaMax(p); for (let i = 0; i < (p.j == 2 ? 3 : 1); i++) p.m.push(porPeso(TRUCOS)); }
  S.p[1 - quien].o += 2; // quien sale segundo, algo de ventaja
  return S;
}

/* ---------- Motor ---------- */
function act(S0, j, a) {
  const S = S0 && jugada(S0, j, a); if (!S) return null;
  for (const [i, p] of S.p.entries()) { const m = p.ms; if (m.ok || S.f == 'fin') continue; if (m.k == 'rico') m.n = p.o; if (m.k == 'moda') m.n = p.e.slice(1).filter(Boolean).length; if (m.n >= MISIONES[m.k].t) { m.ok = 1; p.nf++; p.o += 5; const t = S.ev.findIndex(e => e.e == 'turno'); S.ev.splice(t < 0 ? S.ev.length : t, 0, { e: 'mision', j: i, k: m.k }); } }
  return S;
}
function jugada(S0, j, a) {
  if (!S0 || S0.f == 'fin' || (S0.esp != j && S0.esp != 2)) return null;
  baraja(S0.sem); const S = clon(S0), p = S.p[j], r = S.p[1 - j], ev = S.ev = [], di = (e, o) => ev.push({ ...o, e });
  S.v++;
  const num = q => S.p.indexOf(q), cuenta = (q, k) => { if (q.ms.k == k) q.ms.n++; };
  const vida = (q, d) => { const n = Math.max(0, Math.min(vidaMax(q), q.vi + d)); if (n != q.vi) di('vida', { j: num(q), d: n - q.vi }); q.vi = n; };
  const oro = (q, d) => { const n = Math.max(0, q.o + d), x = n - q.o; if (x) di('oro', { j: num(q), d: x }); q.o = n; return x; };
  const robaTruco = (q, n = 1) => { for (let i = 0; i < n; i++) { if (q.m.length >= MANO) { oro(q, 2); continue; } const id = porPeso(TRUCOS); q.m.push(id); di('roba', { j: num(q), id }); } };
  const atras = (q, n) => { const ru = [q.c]; while (n-- > 0) { const c = C[q.c]; if (!c.pv.length) break; q.c = c.pv.length > 1 ? c.pv[(q.at >> c.b) & 1] : c.pv[0]; ru.push(q.c); } if (ru.length > 1) di('mueve', { j: num(q), ru, a: 1 }); };
  const tope = q => vidaMax(q) < q.vi && (q.vi = vidaMax(q));
  const pasa = dormido => {
    const q = S.p[S.t]; if (!dormido && S.la.includes(q.c)) { di('lava', { j: S.t }); vida(q, -2); if (!q.vi) ko(q); } S.la = calienta();
    for (const k of ['mal', 'ben', 'mud']) if (q.es[k] && !--q.es[k]) delete q.es[k];
    S.b = S.c = S.mi = null; S.q = 0; S.ju = 0; S.x = {}; S.t = 1 - S.t; S.r += .5; const n = S.p[S.t]; di('turno', { j: S.t });
    if (n.es.sue) { delete n.es.sue; di('duerme', { j: S.t }); return pasa(true); }
    S.f = 'tirar'; S.esp = S.t;
  };
  /* devuelve true si se salva */
  const ko = q => {
    const o = num(q), sa = q.m.indexOf('sales'); if (sa >= 0) { q.m.splice(sa, 1); q.vi = 3; di('salva', { j: o }); return true; }
    const mitad = Math.floor(q.o / 2); di('ko', { j: o }); if (mitad) { oro(q, -mitad); oro(S.p[1 - o], mitad); }
    const de = q.c; q.c = inicio(C[q.c].b); q.es = {}; q.vi = vidaMax(q); di('vuelve', { j: o, de, a: q.c });
  };
  const nivel = () => { if (S.p[S.t].xp >= PARA_NIVEL) { S.p[S.t].xp -= PARA_NIVEL; S.f = 'nivel'; S.esp = S.t; return true; } };
  const sigue = () => { S.b = S.c = null; if (!nivel()) pasa(); };
  const pelea = (id, g = -1) => {
    const B = g >= 0 ? BIOMAS[g].g : BICHOS[id], toc = g >= 0 && r.g > g ? 2 : 0;
    S.b = { id: g >= 0 ? B.id : id, g, f: B.f - toc, v: (B.v || 1) - (g >= 0 ? p.he : 0), vm: B.v || 1, d: B.d || (B.b > 1 ? 2 : 1), bf: 0, bj: 0, esc: tiene(p, 'escudo') ? 1 : 0, n: 0, toc };
    di('pelea', { j }); if (r.m.some(i => TRUCOS[i].m == 'r')) { S.f = 'pre'; S.esp = 1 - j; } else { S.f = 'pelea'; S.esp = j; }
  };
  const mini = por => { S.um = uno(MINIS.filter(k => k != S.um)); S.mi = { k: S.um, n: S.v, por, pt: [null, null] }; S.f = 'mini'; S.esp = 2; di('mini', { k: S.mi.k, por }); };
  const tienda = q => { const zona = Math.min(C[q.c].b, 3), A = []; S.f = 'tienda'; S.esp = S.t; for (let i = 0; i < 30 && A.length < 3; i++) { const id = equipoDe(zona, q); if (id && !A.includes(id)) A.push(id); } S.c = { k: 'ti', of: [...A.map(i => ['eq', i, EQUIPO[i].pr]), ['tr', porPeso({ ...TRUCOS, vendas: { w: 0 } }), 3], ['vi', 'vendas', 2]] }; };
  /* ¿hay un petardo del otro en la casilla? */
  const pisa = q => { const j = num(q), t = tiene(q, 'sigilo') ? -1 : S.tr.findIndex(t => t[0] == q.c && t[1] != j); if (t < 0) return false; S.tr.splice(t, 1); di('bum', { j }); vida(q, -2); if (!q.vi) ko(q); pasa(); return true; };
  const cae = q => {
    const c = C[q.c], zona = Math.min(c.b, 3);
    if (c.t == 'G') return q.g <= c.b ? pelea(null, c.b) : pasa();
    if (c.t == 'I' || c.t == 'L') { const a = c.t == 'L' ? c.li : c.nx[0], ru = [q.c, a]; if (a > q.c && c.t == 'L') q.at &= ~(1 << c.b); q.c = a; di('mueve', { j: num(q), ru, [c.t == 'L' ? 'li' : 'res']: 1 }); return pisa(q) || cae(q); }
    if (q.c == S.p[1 - num(q)].c) return mini('duelo');
    if (c.t == 'M') return pelea(uno(Object.keys(BICHOS).filter(i => BICHOS[i].b == zona)));
    if (c.t == 'F') return mini('feria');
    if (c.t == 'H') { di('hoguera', { j: num(q) }); vida(q, 4 + (tiene(q, 'calor') ? 2 : 0)); return pasa(); }
    S.f = 'carta'; S.esp = S.t;
    if (c.t == 'T') S.c = { k: 'eq', id: equipoDe(zona, q) };
    if (c.t == 'P') { S.c = { k: 'tr', id: porPeso(TRUCOS) }; cuenta(q, 'trucos'); }
    if (c.t == 'S') { S.c = { k: 'su', id: uno(Object.keys(SUCESOS)) }; }
    if (c.t == '$') tienda(q);
    di('carta', { j: num(q) });
  };
  const anda = () => {
    const ru = [p.c]; const suelta = () => { if (ru.length > 1) di('mueve', { j, ru }); };
    while (S.q > 0) {
      const nx = C[p.c].nx; if (!nx.length) break;
      if (nx.length > 1 && S.x.ru == null) { suelta(); S.f = 'ruta'; S.esp = j; return; }
      const z = nx.length > 1 ? S.x.ru : 0; if (nx.length > 1) { const b = C[p.c].b; if (z) cuenta(p, 'atajo'); p.at = p.at & ~(1 << b) | z << b; delete S.x.ru; }
      p.c = nx[z]; ru.push(p.c); S.q--;
      if (!tiene(p, 'sigilo') && S.tr.some(t => t[0] == p.c && t[1] != j)) break;
      if (C[p.c].t == 'G' && p.g <= C[p.c].b) break;
    }
    S.q = 0; suelta();
    pisa(p) || cae(p);
  };
  const ponte = (q, id) => { const s = EQUIPO[id].s, v = q.e[s]; if (v && v != 'w0') oro(q, Math.max(1, Math.floor(EQUIPO[v].pr / 3))); const m = vidaMax(q); q.e[s] = id; if (vidaMax(q) > m) vida(q, vidaMax(q) - m); tope(q); di('ponte', { j: num(q), id }); };
  const puteo = (de, a, id) => { // de lanza, a recibe
    const J = num(a);
    if (id == 'barril') atras(a, 3);
    if (id == 'zarzas') { if (tiene(a, 'sigilo')) return di('inmune', { j: J, s: 1 }); a.es.zar = 1; }
    if (id == 'zancudo') vida(a, -Math.min(2, a.vi - 1)); if (id == 'notario') oro(a, -Math.floor(a.o / 2));
    if (id == 'cambalache') { [de.m, a.m] = [a.m, de.m]; di('manos', { m: S.p.map(q => [...q.m]) }); }
    if (id == 'cuervo' || id == 'sueno' || id == 'tinta') { if (tiene(a, 'inmune')) return di('inmune', { j: J }); if (id == 'cuervo') a.es.mal = 3; else if (id == 'tinta') a.es.mud = 1; else a.es.sue = 1; }
    if (id == 'ratero') oro(de, -oro(a, -4));
    if (id == 'halcon' && a.m.length) { const t = a.m.splice(Math.floor(azar() * a.m.length), 1)[0]; if (de.m.length < MANO) de.m.push(t); di('birla', { j: J, id: t }); }
    if (id == 'cabra') { const L = [1, 2, 3].filter(i => a.e[i]); if (L.length) { const s = uno(L); di('come', { j: J, id: a.e[s] }); a.e[s] = null; tope(a); } else di('hambre', { j: J }); }
    if (id == 'cambiazo') { const lim = (q, c) => { for (let b = q.g; b < BIOMAS.length; b++) { const G = C.findIndex(k => k.t == 'G' && k.b == b); return ORDEN[c] > ORDEN[G] ? G : c; } return c; }; const x = de.c, y = a.c; de.c = lim(de, y); a.c = lim(a, x); di('cambio', { a: [S.p[0].c, S.p[1].c] }); }
  };

  const [k, x, y] = a;
  if (S.f == 'tirar') {
    if (k == 'truco') {
      const id = p.m[x], T = TRUCOS[id]; if (!T || !'pa'.includes(T.m) || S.ju >= (p.j == 2 ? 2 : 1) || p.es.mud) return null;
      if (id == 'dado' && !(y >= 1 && y <= 6)) return null;
      p.m.splice(x, 1); S.ju++; if (T.m == 'p') cuenta(p, 'puteo'); di('truco', { j, id });
      if (T.m == 'p') {
        const e = r.m.indexOf('espejo');
        if (e >= 0) { r.m.splice(e, 1); di('espejo', { j: 1 - j }); puteo(r, p, id); if (id == 'sueno' && p.es.sue) { delete p.es.sue; di('duerme', { j }); pasa(true); } } else puteo(p, r, id);
      }
      if (id == 'petardo') S.tr.push([p.c, j]); if (id == 'vendas') vida(p, 4); if (id == 'caballo') S.x.d2 = 1; if (id == 'trebol') p.es.ben = 3; if (id == 'paga') oro(p, 4); if (id == 'dado') S.x.fi = Math.floor(y);
      return S;
    }
    if (k == 'tira') {
      if (C[p.c].t == 'G' && p.g <= C[p.c].b) { S.x = {}; cae(p); return S; } // delante de un guardián no se tira: se pelea
      const ds = S.x.fi ? [S.x.fi] : [d6()]; if (S.x.d2) ds.push(d6()); let n = ds.reduce((a, b) => a + b); const mas = tiene(p, 'mov') ? 1 : 0; n += mas;
      const zar = p.es.zar; if (zar) { n = Math.min(n, 2); delete p.es.zar; } di('dado', { j, ds, n, mas, zar }); S.x = {}; S.q = n; for (const d of ds) if (d == 6) cuenta(p, 'seis');
      if (!zar && p.o >= PASO && destinos(p, n).join() != destinos(p, n + 1).join()) { S.f = 'ajuste'; S.esp = j; return S; }
      anda(); return S;
    }
    if (k == 'descansa') { di('hoguera', { j }); vida(p, 3 + (tiene(p, 'calor') ? 2 : 0) + (C[p.c].b ? 0 : 2)); pasa(); return S; }
  }
  if (S.f == 'ajuste' && (k == 'mas' || k == 'anda')) { if (k == 'mas') { oro(p, -PASO); S.q++; di('mas', { j, n: S.q }); } anda(); return S; }
  if (S.f == 'ruta' && k == 'ruta' && (x == 0 || x == 1)) { S.x.ru = x; anda(); return S; }
  if (S.f == 'carta') {
    const c = S.c;
    if (c.k == 'eq') { if (k == 'pon') ponte(p, c.id); else if (k == 'vende') oro(p, Math.max(2, Math.floor(EQUIPO[c.id].pr / 2))); else return null; pasa(); return S; }
    if (k != 'vale') return null;
    if (c.k == 'tr') { if (p.m.length < MANO) { p.m.push(c.id); di('roba', { j, id: c.id }); } else oro(p, 2); robaTruco(p, (tiene(p, 'truco') ? 1 : 0) + (p.j == 2 ? 1 : 0)); pasa(); return S; }
    const s = c.id; S.c = null;
    if (s == 'regalo') { S.c = { k: 'eq', id: equipoDe(Math.min(C[p.c].b, 3), p) }; di('carta', { j }); return S; }
    if (s == 'rebajas') { tienda(p); return S; }
    if (s == 'reto') { mini('feria'); return S; }
    if (s == 'plaga') for (const q of S.p) if (q.m.length) { const id = q.m.splice(Math.floor(azar() * q.m.length), 1)[0]; di('vuela', { j: num(q), id }); }
    if (s == 'negro') { if (tiene(p, 'inmune')) di('inmune', { j }); else p.es.mal = 3; }
    if (s == 'viento') { for (let i = 0, ru = [p.c]; i < 2; i++) { if (C[p.c].t == 'G' && p.g <= C[p.c].b) break; if (C[p.c].nx.length > 1) p.at &= ~(1 << C[p.c].b); p.c = C[p.c].nx[0] ?? p.c; ru.push(p.c); if (i == 1 || C[p.c].t == 'G' && p.g <= C[p.c].b) { di('mueve', { j, ru }); break; } } }
    if (s == 'pozo') vida(p, 99); if (s == 'buzon') robaTruco(p, 2); if (s == 'cometa') p.es.ben = 4; if (s == 'bolsillo') oro(p, -3); if (s == 'zarza') atras(p, 2); if (s == 'feria') oro(p, 5);
    if (s == 'hucha' && p.o != r.o) { const [m, n] = p.o > r.o ? [p, r] : [r, p]; oro(n, -oro(m, -4)); }
    if (s == 'bolsas') { const d = r.o - p.o; oro(p, d); oro(r, -d); }
    if (s == 'susto') for (const q of S.p) { vida(q, -2); if (!q.vi) ko(q); }
    pasa(); return S;
  }
  if (S.f == 'tienda') {
    if (k == 'sale') { pasa(); return S; }
    const o = S.c.of[x]; if (k != 'compra' || !o || o[2] > p.o || o[0] == 'tr' && p.m.length >= MANO) return null;
    oro(p, -o[2]); S.c.of[x] = null; cuenta(p, 'compra'); if (o[0] == 'eq') ponte(p, o[1]); if (o[0] == 'tr') { p.m.push(o[1]); di('roba', { j, id: o[1] }); } if (o[0] == 'vi') vida(p, 4); return S;
  }
  if (S.f == 'pre') {
    if (k == 'animo' || k == 'gafe') { const i = p.m.indexOf(k); if (i < 0) return null; p.m.splice(i, 1); if (k == 'animo') S.b.bf += 3; else S.b.gaf = 1; di('truco', { j, id: k }); } else if (k != 'pasa') return null;
    S.f = 'pelea'; S.esp = 1 - j; return S;
  }
  if (S.f == 'pelea') {
    const b = S.b;
    if (k == 'queso') { const i = p.m.indexOf('queso'); if (i < 0) return null; p.m.splice(i, 1); b.bj += 3; di('truco', { j, id: 'queso' }); return S; }
    const vence = () => {
      di('gana', { j }); p.xp += b.g >= 0 ? 2 : 1; if (b.g < 0) cuenta(p, 'caza');
      if (b.g == 4) { S.f = 'fin'; S.gan = j; S.esp = -1; S.b = null; di('fin', { j }); return S; }
      oro(p, 2 + C[p.c].b + (b.g >= 0 ? 2 : 0) + (tiene(p, 'rico') ? 2 : 0) + C[p.c].ata * 2);
      if (b.g >= 0) { p.g = b.g + 1; p.he = 0; robaTruco(p); vida(p, 2); }
      sigue(); return S;
    };
    if (k == 'ascua' || k == 'humo') {
      const i = p.m.indexOf(k); if (i < 0) return null; p.m.splice(i, 1); di('truco', { j, id: k }); if (k == 'humo') { di('humo', { j }); pasa(); return S; }
      b.v--; if (b.g >= 0) p.he++; di('ascua', { j, v: b.v }); return b.v ? S : vence();
    }
    if (k == 'huye') { if (!b.n) return null; di('huye', { j }); oro(p, -2); atras(p, 3); pasa(); return S; }
    if (k != 'golpe') return null;
    let m = d6(), rep = 0; const m2 = b.gaf ? d6() : 0; if (m2) m = Math.min(m, m2); if (m == 1 && tiene(p, 'suerte')) { rep = 1; m = d6(); } const e = d6(), fm = fuerza(p) + b.bj, fe = fuerzaBicho(S, b), A = m + fm, Z = e + fe; b.n++;
    const g = A > Z || A == Z && p.j == 3 ? 1 : A == Z ? 0 : -1; let esc = 0;
    if (g > 0) { b.v--; if (b.g >= 0) p.he++; } if (g < 0 && b.esc) { esc = 1; b.esc = 0; }
    di('golpe', { j, m, db: e, A, Z, fm, fe, g, esc, rep, v: b.v }); if (g < 0 && !esc) vida(p, -b.d);
    if (!p.vi) { if (!ko(p)) pasa(); return S; }
    return b.v ? S : vence();
  }
  if (S.f == 'nivel') { if (k != 'sube' || x != 0 && x != 1) return null; if (x) { p.nv += 2; vida(p, 4); } else p.nf++; di('sube', { j, x }); if (!nivel()) pasa(); return S; }
  if (S.f == 'mini' && k == 'mini') {
    if (S.mi.pt[j] != null) return null; S.mi.pt[j] = Math.max(0, Math.min(100, Math.round(+x) || 0)); const [u, w] = S.mi.pt; if (u == null || w == null) return S;
    const ga = u == w ? -1 : u > w ? 0 : 1, du = S.mi.por == 'duelo'; di('minifin', { pt: [u, w], ga, por: S.mi.por }); if (ga >= 0) cuenta(S.p[ga], 'feria');
    if (ga < 0) for (const q of S.p) oro(q, 2); else if (du) { const d = S.p[1 - ga]; oro(S.p[ga], -oro(d, -3)); atras(d, 2); } else { oro(S.p[ga], 4); robaTruco(S.p[ga]); oro(S.p[1 - ga], 1); }
    S.esp = S.t; pasa(); return S;
  }
  return null;
}

/* ---------- La máquina: sensata, no genial. También juega las simulaciones ---------- */
function bot(S, j) {
  baraja(S.sem); const p = S.p[j], r = S.p[1 - j], hay = i => p.m.indexOf(i), prox = BIOMAS[p.g]?.g;
  if (S.f == 'pre') return azar() < .8 ? [hay('animo') >= 0 ? 'animo' : 'gafe'] : ['pasa'];
  const vale = c => { const t = C[c].t; return (S.la.includes(c) ? -3 : 0) + (t == 'I' ? vale(C[c].nx[0]) : t == 'L' ? (C[c].li > c ? 3 : -2) : { T: 3, P: 2, S: 1, $: p.o > 8 ? 3 : 0, H: (vidaMax(p) - p.vi) / 2, F: 1.5, M: p.vi > 3 ? 1.5 : -2, G: fuerza(p) >= (prox?.f || 0) - 1 && p.vi > 4 ? 4 : -3 }[t]); }, media = L => L.reduce((a, c) => a + vale(c), 0) / L.length;
  if (S.f == 'ajuste') return [media(destinos(p, S.q + 1)) - media(destinos(p, S.q)) > 2 ? 'mas' : 'anda'];
  if (S.f == 'ruta') return ['ruta', p.vi >= 4 && fuerza(p) >= (prox?.f || 0) - 1 ? 1 : 0];
  if (S.f == 'nivel') return ['sube', vidaMax(p) < 8 ? 1 : azar() < .75 ? 0 : 1];
  if (S.f == 'mini') return ['mini', 35 + azar() * 50];
  if (S.f == 'carta') {
    if (S.c.k != 'eq') return ['vale']; const n = EQUIPO[S.c.id], v = EQUIPO[p.e[n.s]], val = q => q ? (q.f || 0) * 3 + (q.v || 0) * 1.3 + (q.ef ? 2 : 0) : 0; return [val(n) > val(v) ? 'pon' : 'vende'];
  }
  if (S.f == 'tienda') { const i = S.c.of.findIndex(o => o && o[2] <= p.o && (o[0] == 'eq' ? (EQUIPO[o[1]].f || 0) > (EQUIPO[p.e[EQUIPO[o[1]].s]]?.f || 0) || !p.e[EQUIPO[o[1]].s] : o[0] == 'vi' ? p.vi < vidaMax(p) - 3 : p.m.length < 4)); return i < 0 ? ['sale'] : ['compra', i]; }
  if (S.f == 'pelea') {
    const d = fuerza(p) + S.b.bj - fuerzaBicho(S, S.b); if (d < 1 && hay('queso') >= 0 && (S.b.g >= 0 || d < 0)) return ['queso']; if (hay('ascua') >= 0 && d < 3 && (S.b.g >= 0 || d < 1)) return ['ascua']; if (hay('humo') >= 0 && p.vi <= S.b.d && d < 1) return ['humo'];
    return S.b.n && (p.vi <= S.b.d && d < 1 && azar() < .7 || d <= -4) ? ['huye'] : ['golpe'];
  }
  if (S.ju < (p.j == 2 ? 2 : 1) && !p.es.mud) {
    const va = ORDEN[r.c] - ORDEN[p.c];
    for (const [id, si] of [['vendas', p.vi <= vidaMax(p) - 4], ['cambiazo', va > 7], ['sueno', 1], ['barril', r.c > 3], ['cabra', r.e.slice(1).some(Boolean)], ['cuervo', !r.es.mal], ['ratero', r.o > 2], ['halcon', r.m.length], ['zarzas', !r.es.zar], ['zancudo', r.vi > 2], ['notario', r.o > 5], ['tinta', r.m.length > 1], ['cambalache', r.m.length > p.m.length], ['paga', 1], ['trebol', ORDEN[C.findIndex(c => c.t == 'G' && c.b == p.g)] - ORDEN[p.c] < 7], ['petardo', va < 0 && !S.tr.some(t => t[0] == p.c)], ['caballo', C[p.c].t != 'G']]) if (si && hay(id) >= 0 && azar() < .7) return ['truco', hay(id)];
    if (hay('dado') >= 0 && azar() < .5) return ['truco', hay('dado'), 6];
  }
  const g = C.findIndex(c => c.t == 'G' && c.b == p.g), cerca = ORDEN[g] - ORDEN[p.c] <= 6; return [p.vi <= (cerca ? vidaMax(p) * .55 : 2) ? 'descansa' : 'tira'];
}
const API = { MISIONES, PASO, baraja, destinos, MINIS, BIOMAS, BICHOS, EQUIPO, EFECTOS, TRUCOS, SUCESOS, OFICIOS, C, ALTO, ORDEN, MANO, PARA_NIVEL, nueva, act, bot, fuerza, vidaMax, fuerzaBicho, tiene, inicio };
if (typeof module != 'undefined') module.exports = API; else window.MOTOR = API;
})();
