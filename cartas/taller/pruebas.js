/* Comprueba lo que hace cada carta.  node cartas/taller/pruebas.js */
const d = '../', A = require('assert'); Object.assign(globalThis, require(d + 'cartas.js'), require(d + 'reglas.js'));
/* Mesa a medida: yo (0) tengo el turno 3. mano/mia/rival/mias/suyas/pila por nombre de carta */
function mesa(o = {}) {
  const S = nueva(5, ['mapaches', 'mapaches']); S.ids = S.ids.slice(); let n = [0, 20]; const u = (j, id) => { S.ids[n[j]] = id; return n[j]++; };
  S.cam = [[0, 1, 2], [0, 1, 2]].map((l, j) => l.map(s => { const id = (j ? o.rival : o.mia)?.[s]; return id ? { u: u(j, id), f: 0, ft: 0, at: false } : null; }));
  S.esc = [0, 1].map(j => [0, 1, 2].map(s => { const id = (j ? o.suyas : o.mias)?.[s]; return id ? u(j, id) : null; }));
  S.mano = [(o.mano || []).map(x => u(0, x)), (o.manoR || []).map(x => u(1, x))]; S.pila = [(o.pila || []).map(x => u(0, x)), []]; S.mazo = [[], []]; while (n[0] < 20) S.mazo[0].push(u(0, 'merienda')); while (n[1] < 40) S.mazo[1].push(u(1, 'merienda'));
  S.t = 3; S.j = 0; S.inv = 1; S.racha = 0; return S;
}
const ids = (S, l) => l.map(c => c == null ? null : S.ids[c.u ?? c]), juega = (S, ...as) => { for (const a of as) { A(vale(S, a), 'no vale ' + JSON.stringify(a)); aplica(S, a); } return S; };
const T = {
  combate() { let S = juega(mesa({ mia: ['tragon'], rival: ['carterista'] }), ['a', 0]); A.equal(S.vida[1], 29); A.equal(S.cam[1][0], null); S = juega(mesa({ mia: ['trampera'], rival: ['carterista'] }), ['a', 0]); A.equal(S.vida[0], 29); A.equal(S.cam[0][0], null); S = juega(mesa({ mia: ['carterista'], rival: ['carterista'] }), ['a', 0]); A.deepEqual([S.cam[0][0], S.cam[1][0], ...S.vida], [null, null, 30, 30]); A.equal(juega(mesa({ mia: ['tragon'] }), ['a', 0]).vida[1], 26); },
  turnos() { const S = mesa({ mia: ['tragon'] }); juega(S, ['a', 0]); A(!vale(S, ['a', 0])); A(!vale(S, ['m', 0, 1])); S.t = 1; S.cam[0][0].at = false; A(!vale(S, ['a', 0])); },
  estrellas() { let S = mesa({ mano: ['ladrona', 'rey'], mia: ['carterista', null, 'vigia'] }); A(!vale(S, ['i', S.mano[0][0], 1])); A(!vale(S, ['i', S.mano[0][1], 0])); juega(S, ['i', S.mano[0][1], 0, 2]); A.deepEqual(ids(S, S.cam[0]), ['rey', null, null]); A(!vale(S, ['i', S.mano[0][0], 0])); },
  farol() { const S = juega(mesa({ mia: ['tragon'], suyas: ['merienda'] }), ['a', 0]); A.equal(S.mano[1].length, 1); A.equal(S.vida[1], 26); },
  foso() { const S = juega(mesa({ mia: ['tragon'], suyas: ['foso'] }), ['a', 0]); A.deepEqual([S.cam[0][0], S.vida[1]], [null, 30]); },
  espejo() { const S = juega(mesa({ mia: ['tragon'], suyas: ['espejo'] }), ['a', 0]); A.deepEqual(S.vida, [26, 30]); A(S.cam[0][0]); },
  jaula() { let S = juega(mesa({ mia: ['tragon'], suyas: ['jaula'] }), ['a', 0]); A.deepEqual(ids(S, S.cam[1]), ['tragon', null, null]); S = juega(mesa({ mia: ['tragon'], rival: ['seta'], suyas: ['jaula'] }), ['a', 0]); A.deepEqual(ids(S, S.mano[0]), ['tragon']); },
  cola() { let S = juega(mesa({ mia: ['tragon'], rival: ['chispa'], suyas: ['cola'] }), ['a', 0]); A.equal(S.vida[0], 27); A.equal(fuerza(S, 1, 0), 2); S = juega(mesa({ mia: ['tragon'], suyas: ['cola'] }), ['a', 0]); A.equal(S.vida[1], 29); },
  arenas() { const S = juega(mesa({ mia: ['duelista'], suyas: ['arenas'] }), ['a', 0]); A.equal(S.vida[1], 29); },
  farolillo() { const S = mesa({ mano: ['farolillo'], suyas: [null, 'foso'] }); juega(S, ['h', S.mano[0][0], [1, 1]]); A.equal(S.esc[1][1], null); A.equal(S.mano[0].length, 1); },
  merienda() { const S = mesa({ mano: ['merienda'] }); juega(S, ['h', S.mano[0][0]]); A.equal(S.mano[0].length, 2); },
  carterista() { const S = mesa({ mano: ['carterista'], mias: [null, 'foso'] }); juega(S, ['i', S.mano[0][0], 0]); A.equal(S.mano[0].length, 1); },
  trampera() { const S = mesa({ mano: ['trampera'] }); S.ids[S.mazo[0][3]] = 'jaula'; juega(S, ['i', S.mano[0][0], 0]); A.deepEqual(ids(S, S.mano[0]), ['jaula']); },
  vigia() { const S = mesa({ mia: ['vigia', 'vigia'], mias: ['merienda'] }); A.deepEqual([fuerza(S, 0, 0), fuerza(S, 0, 1)], [5, 3]); },
  ladrona() { const S = mesa({ mano: ['ladrona'], mia: ['carterista'], suyas: [null, 'foso', null] }); juega(S, ['i', S.mano[0][0], 0]); A.deepEqual(ids(S, S.mano[0]), ['foso']); A.equal(S.esc[1][1], null); },
  rey() { const S = mesa({ mano: ['rey'], mia: ['carterista', 'vigia'], rival: [null, 'barro'] }); juega(S, ['i', S.mano[0][0], 1, 0]); A.deepEqual(ids(S, S.cam[0]), ['barro', 'rey', null]); juega(S, ['a', 0]); A.equal(S.vida[1], 20); },
  humo() { const S = mesa({ mano: ['humo'], rival: ['barro'] }); juega(S, ['h', S.mano[0][0], [1, 0]]); A.deepEqual(ids(S, S.mano[1]), ['barro']); },
  chispa() { const S = mesa({ mano: ['chispa', 'bailarina'] }); juega(S, ['i', S.mano[0][0], 0], ['i', S.mano[0][1], 1]); A.equal(fuerza(S, 0, 1), 4); juega(S, ['f']); A.equal(fuerza(S, 0, 1), 2); },
  mensajera() { let S = mesa({ mano: ['mensajera'] }); juega(S, ['i', S.mano[0][0], 0]); A.equal(S.mano[0].length, 0); S = mesa({ mano: ['foso', 'mensajera'] }); juega(S, ['e', S.mano[0][0], 0], ['i', S.mano[0][1], 0]); A.equal(S.mano[0].length, 1); },
  duelista() { const S = mesa({ mia: ['duelista'], rival: ['tragon'] }); juega(S, ['a', 0], ['a', 0]); A.equal(S.vida[1], 24); A(!vale(S, ['a', 0])); },
  colas() { const S = mesa({ mano: ['foso', 'colas'], mia: ['chispa', 'chispa'] }); juega(S, ['e', S.mano[0][0], 0], ['i', S.mano[0][1], 0, 1]); A.equal(S.vida[1], 28); },
  llamarada() { const S = mesa({ mano: ['llamarada'], rival: ['tragon', 'duelista'] }); A(!vale(S, ['h', S.mano[0][0], [1, 1]])); juega(S, ['h', S.mano[0][0], [1, 0]]); A.equal(S.cam[1][0], null); },
  grito() { const S = mesa({ mano: ['grito'], mia: ['chispa'] }); juega(S, ['h', S.mano[0][0], [0, 0]], ['a', 0]); A.equal(S.vida[1], 25); juega(S, ['f']); A.equal(fuerza(S, 0, 0), 2); },
  renacuajo() { const S = juega(mesa({ mia: ['renacuajo'], rival: ['barro'] }), ['a', 0]); A.equal(S.mano[0].length, 2); },
  combo_bruja() { const S = mesa({ mano: ['bruja'], mia: [null, 'seta', 'tragon'], rival: [null, 'carterista'] }); juega(S, ['i', S.mano[0][0], 1]); A.equal(S.cam[1][1], null); A.deepEqual(ids(S, S.cam[0]), ['seta', 'bruja', 'tragon']); A.equal(fuerza(S, 0, 2), 6); },
  barro() { const S = mesa({ mano: ['barro'], mia: ['tragon', 'tragon'], rival: ['chispa', 'tragon'] }); juega(S, ['i', S.mano[0][0], 0, 1]); A.equal(S.cam[1][0], null); A.equal(fuerza(S, 1, 1), 2 + 2); },
  fango() { const S = mesa({ mano: ['fango'], pila: ['seta', 'barro', 'foso'] }); juega(S, ['h', S.mano[0][0], [0, 2]]); A.deepEqual(ids(S, S.cam[0]), [null, null, 'barro']); },
  trueque() { const S = mesa({ mano: ['trueque'], mia: ['renacuajo'], rival: [null, null, 'rey'] }); juega(S, ['h', S.mano[0][0], [0, 0], [1, 2]]); A.equal(S.cam[1][2], null); A.equal(S.mano[0].length, 2); },
  cartas_contadas() { for (let g = 0; g < 400; g++) { const B = Object.keys(BANDAS), S = nueva(g * 7919, [B[g % 3], B[(g / 3 | 0) % 3]], g % 2), L = []; empieza(S); while (S.fin == null && S.t < 60) { const l = jugadas(S), a = l[azar({ sem: g * 31 + L.length }) * l.length | 0]; L.push(a); aplica(S, a); const q = [...S.mazo.flat(), ...S.mano.flat(), ...S.pila.flat(), ...S.esc.flat().filter(x => x != null), ...S.cam.flat().filter(Boolean).map(c => c.u)].sort((a, b) => a - b); A.deepEqual(q, [...Array(40).keys()]); } const R = nueva(g * 7919, [B[g % 3], B[(g / 3 | 0) % 3]], g % 2); empieza(R); JSON.parse(JSON.stringify(L)).forEach(a => aplica(R, a)); A.deepEqual(clona(R), clona(S)); } },
  mazos() { for (const b in BANDAS) A.equal(mazoDe(b).length, 20, b); for (const id in CARTAS) A(require('fs').existsSync(__dirname + '/../arte/' + id + '.webp'), id); },
};
let mal = 0; for (const [n, f] of Object.entries(T)) try { f(); } catch (e) { mal++; console.log('MAL', n, e.message.split('\n').slice(0, 9).join(' ')); } console.log(Object.keys(T).length - mal, 'bien,', mal, 'mal'); process.exit(mal ? 1 : 0);
