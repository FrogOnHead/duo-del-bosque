/* Juega miles de partidas máquina contra máquina para vigilar el equilibrio:  node simula.js [partidas] */
const M = require('./motor.js'), N = +process.argv[2] || 4000, med = L => L.reduce((a, b) => a + b, 0) / L.length, pc = (L, q) => [...L].sort((a, b) => a - b)[Math.floor(L.length * q)];
const CONOCE = new Set([...require('fs').readFileSync(__dirname + '/juego.js', 'utf8').matchAll(/case '(\w+)'/g)].map(m => m[1]));
const R = [], KO = [], GD = Array.from({ length: 5 }, () => [0, 0]), OF = [0, 0, 0, 0].map(() => [0, 0]), DIF = [], FU = Array.from({ length: 5 }, () => []), TRU = [], MIS = {}; let mas = 0, lav = 0, res = 0, li = 0; let sale = 0, cam = 0, largo = 0, cuelga = 0, accs = 0;
for (let n = 0; n < N; n++) {
  const j = [0, 1].map(() => Math.floor(Math.random() * 4)); let S = M.nueva(j.map(j => ({ n: 'X', k: {}, j }))), q = S.t, ko = 0, i = 0, lid = -1, tr = 0;
  while (S.f != 'fin' && i++ < 4000) {
    const quien = S.esp == 2 ? (S.mi.pt[0] == null ? 0 : 1) : S.esp, A = M.bot(S, quien), b = S.b, T = M.act(S, quien, A);
    if (!T) throw new Error('acción rechazada ' + JSON.stringify([S.f, A, S.p[quien]]));
    if (A[0] == 'mas') mas++; for (const e of T.ev) { if (e.e == 'lava') lav++; if (e.res) res++; if (e.li) li++; if (!process.argv[3] && !CONOCE.has(e.e)) throw new Error('la pantalla no conoce el suceso ' + JSON.stringify(e)); if (e.e == 'ko') ko++; if (e.e == 'truco') tr++; if (e.e == 'pelea' && T.b.g >= 0) { GD[T.b.g][0]++; if (!T.b.toc) FU[T.b.g].push(M.fuerza(T.p[e.j])); } if (e.e == 'gana' && b.g >= 0) GD[b.g][1]++; }
    for (const p of T.p) if (!(p.vi > 0 && p.vi <= M.vidaMax(p)) || p.o < 0 || p.m.length > M.MANO || !M.C[p.c]) throw new Error('estado roto ' + JSON.stringify([A, p]));
    largo = Math.max(largo, JSON.stringify(T).length); S = T; const d = M.ORDEN[S.p[0].c] - M.ORDEN[S.p[1].c], l = d > 0 ? 0 : d < 0 ? 1 : lid; if (l != lid) { if (lid >= 0) cam++; lid = l; }
  }
  if (S.f != 'fin') { cuelga++; continue; }
  for (const p of S.p) { const m = MIS[p.ms.k] ||= [0, 0]; m[0]++; if (p.ms.ok) m[1]++; }
  accs += i; R.push(S.r); KO.push(ko); TRU.push(tr); if (S.gan == q) sale++; DIF.push(Math.abs(M.ORDEN[S.p[0].c] - M.ORDEN[S.p[1].c])); if (j[0] != j[1]) { OF[j[S.gan]][1]++; OF[j[0]][0]++; OF[j[1]][0]++; }
}
const p = x => (x * 100).toFixed(0) + '%';
console.log(`Rondas: media ${med(R).toFixed(1)}, de ${pc(R, .1)} a ${pc(R, .9)} (80% central) · decisiones ${(accs / N).toFixed(0)} · sin acabar ${cuelga}`);
console.log(`Gana quien sale: ${p(sale / R.length)} · cambios de líder ${(cam / N).toFixed(1)} · desmayos ${med(KO).toFixed(2)} · trucos ${med(TRU).toFixed(1)} · distancia final ${med(DIF).toFixed(1)}`);
console.log('Guardianes, victorias por intento: ' + GD.map(([a, b], i) => `${M.BIOMAS[i].g.id} ${p(b / a)} (llegan con ${med(FU[i]).toFixed(1)})`).join(', '));
console.log(`Por partida: +1 pagado ${(mas / N).toFixed(1)}, quemaduras ${(lav / N).toFixed(1)}, resbalones ${(res / N).toFixed(1)}, lianas ${(li / N).toFixed(1)}`);
console.log('Misiones cumplidas: ' + Object.entries(MIS).map(([k, [a, b]]) => `${k} ${p(b / a)}`).join(', '));
console.log('Oficios: ' + OF.map(([a, b], i) => `${M.OFICIOS[i].n} ${p(b / a)}`).join(', ') + ` · estado más largo ${largo} letras`);
