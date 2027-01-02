/* Busca fallos jugando a lo loco: acciones al azar, válidas o no. Comprueba en cada paso que el estado es sano
   y que los sucesos que anima la pantalla llevan al mismo sitio que las reglas.  node prueba.js [partidas] */
const M = require('./motor.js'), N = +process.argv[2] || 400, uno = L => L[Math.floor(Math.random() * L.length)], fallos = {}, vistos = {};
const apunta = (k, x) => { (fallos[k] ||= { n: 0, x }).n++; };
const posibles = (S, j) => { const m = S.p[j].m.map((id, i) => ['truco', i, 1 + Math.floor(Math.random() * 6)]); return { tirar: [...m, ['tira'], ['tira'], ['tira'], ['descansa']], ajuste: [['mas'], ['anda']], ruta: [['ruta', 0], ['ruta', 1]], carta: [['vale'], ['pon'], ['vende']], tienda: [['sale'], ['sale'], ...[0, 1, 2, 3, 4].map(i => ['compra', i])], pre: [['animo'], ['gafe'], ['pasa']], pelea: [['golpe'], ['golpe'], ['golpe'], ['huye'], ['queso'], ['ascua'], ['humo']], nivel: [['sube', 0], ['sube', 1]], mini: [['mini', Math.random() * 100]] }[S.f]; };
for (let n = 0; n < N; n++) {
  let S = M.nueva([0, 1].map(() => ({ n: 'X', k: {}, j: Math.floor(Math.random() * 4) }))), i = 0;
  while (S.f != 'fin' && i++ < 20000) {
    const j = S.esp == 2 ? (S.mi.pt[0] == null ? 0 : 1) : S.esp, A = Math.random() < .35 ? M.bot(S, j) : uno(posibles(S, j)), antes = JSON.stringify(S), T = M.act(S, j, A);
    if (JSON.stringify(S) != antes) apunta('la acción ha tocado el estado viejo', A); if (!T) { if (S.esp != 2 && M.act(S, 1 - j, A)) apunta('juega quien no le toca', A); continue; }
    vistos[T.f] = 1; const V = JSON.parse(antes).p.map(p => ({ c: p.c, vi: p.vi, o: p.o }));
    for (const e of T.ev) { const v = V[e.j]; vistos['ev ' + e.e] = 1; if (e.e == 'mueve') { if (e.ru[0] != v.c) apunta('un movimiento no empieza donde estaba', [A, e, v.c]); v.c = e.ru.at(-1); } if (e.e == 'vida') v.vi += e.d; if (e.e == 'oro') v.o += e.d; if (e.e == 'mision') v.o += 5; if (e.e == 'salva') v.vi = 3; if (e.e == 'vuelve') { v.c = e.a; v.vi = null; } if (e.e == 'cambio') e.a.forEach((c, k) => V[k].c = c); }
    T.p.forEach((p, k) => { const v = V[k]; if (v.c != p.c) apunta('la pantalla deja al personaje en otra casilla', [A, S.f, T.ev]); if (v.o != p.o) apunta('no cuadran las monedas', [A, T.ev]); if (v.vi != null && v.vi != p.vi && !T.ev.some(e => e.e == 'come' || e.e == 'ponte')) apunta('no cuadra la vida', [A, S.f, T.ev, v.vi, p.vi]); if (!(p.vi > 0) || p.vi > M.vidaMax(p)) apunta('vida imposible', [A, p]); if (p.o < 0) apunta('monedas negativas', A); if (p.m.length > M.MANO) apunta('mano de más', A); });
    const tu = T.ev.findIndex(e => e.e == 'turno'), ms = T.ev.findIndex(e => e.e == 'mision'); if (tu >= 0 && ms > tu) apunta('la misión se anuncia en el turno del otro', A);
    const dor = T.ev.findIndex(e => e.e == 'duerme'); if (dor >= 0 && T.ev.slice(dor).some(e => e.e == 'lava')) apunta('la lava quema a quien duerme sin haberla visto', A);
    for (const e of T.ev) if (e.e == 'mueve' && (e.li || e.res)) { const t = S.tr.find(t => t[0] == e.ru[1] && t[1] != e.j); if (t && !M.tiene(S.p[e.j], 'sigilo') && !T.ev.some(x => x.e == 'bum')) apunta('un resbalón se salta un petardo', e); }
    S = T;
  }
  if (S.f != 'fin') apunta('no acaba', S.f);
}
console.log(Object.keys(fallos).length ? Object.entries(fallos).map(([k, f]) => `FALLO ${k}: ${f.n} veces. Ejemplo: ${JSON.stringify(f.x).slice(0, 330)}`).join('\n') : `Sin fallos en ${N} partidas a lo loco`);
console.log('Visto:', Object.keys(vistos).length, 'fases y sucesos'); process.exit(Object.keys(fallos).length ? 1 : 0);
