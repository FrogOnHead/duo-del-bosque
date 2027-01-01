/* TAJO · mazmorra: genera cada piso y lo dibuja en falso 3D con líneas de tinta. */
'use strict';
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];

/* ---------- Generación ---------- */
function generaPiso(piso) {
  const w = piso < 3 ? 11 : piso < 6 ? 13 : 15, g = Array(w * w).fill(1), id = (x, y) => y * w + x, abre = (x, y) => { g[id(x, y)] = 0; };
  const pila = [[1, 1]]; abre(1, 1);
  while (pila.length) {
    const [x, y] = pila[pila.length - 1], op = [0, 1, 2, 3].filter(d => { const a = x + DX[d] * 2, b = y + DY[d] * 2; return a > 0 && b > 0 && a < w - 1 && b < w - 1 && g[id(a, b)]; });
    if (!op.length) { pila.pop(); continue; }
    const d = uno(op); abre(x + DX[d], y + DY[d]); abre(x + DX[d] * 2, y + DY[d] * 2); pila.push([x + DX[d] * 2, y + DY[d] * 2]);
  }
  for (let i = 0; i < 2 + (piso > 3); i++) { const x = 1 + 2 * ri(0, (w - 5) / 2), y = 1 + 2 * ri(0, (w - 5) / 2); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) abre(x + a, y + b); }
  const sal = (x, y) => [0, 1, 2, 3].filter(d => !g[id(x + DX[d], y + DY[d])]);
  // Abre parte de los callejones para que haya rodeos y huidas
  for (let y = 1; y < w; y += 2) for (let x = 1; x < w; x += 2) if (sal(x, y).length === 1 && Math.random() < .5) {
    const op = [0, 1, 2, 3].filter(d => { const a = x + DX[d], b = y + DY[d]; return g[id(a, b)] && a > 0 && b > 0 && a < w - 1 && b < w - 1; }); if (op.length) { const d = uno(op); abre(x + DX[d], y + DY[d]); }
  }
  const libres = []; for (let i = 0; i < g.length; i++) if (!g[i]) libres.push(i);
  const ini = uno(libres.filter(i => (i % w) % 2 && Math.floor(i / w) % 2)), m = { w, g, cosas: {}, bich: [], vis: Array(w * w).fill(0), v: ri(1, 999) };
  const dist = distancias(m, ini), lejos = Math.max(...libres.map(i => dist[i]));
  const esc = uno(libres.filter(i => dist[i] >= lejos * .72)); m.cosas[esc] = { t: 'escalera' };
  const ocup = new Set([ini, esc]), grado = i => sal(i % w, Math.floor(i / w)).length;
  const sitio = (min, callejon) => { let l = libres.filter(i => !ocup.has(i) && dist[i] >= min); if (callejon) { const c = l.filter(i => grado(i) === 1); if (c.length) l = c; } const i = uno(l.length ? l : libres.filter(i => !ocup.has(i))); ocup.add(i); return i; };
  const pon = (c, min = 2, cal) => { m.cosas[sitio(min, cal)] = c; };
  for (let i = 0; i < (piso > 4 ? 3 : 2); i++) pon({ t: 'cofre', vivo: piso > 1 && Math.random() < .2 }, 4, 1);
  for (let i = 0; i < 2; i++) pon({ t: 'objeto', ef: efectoAzar() }, 3);
  pon({ t: 'aceite' }, 4); if (Math.random() < .5) pon({ t: 'aceite' }, 5, 1);
  for (let i = 0; i < 2; i++) pon({ t: 'monedas', n: ri(5, 10) + piso * 2 }, 2);
  if (Math.random() < .35 || piso === 1) pon({ t: 'equipo', g: creaEquipo(piso, 0, piso === 1 ? uno(['arma', 'ropa', 'talis']) : null) }, 5, 1);
  if (Math.random() < .6) pon({ t: 'altar' }, 3, 1);
  if (Math.random() < .45 && piso > 1) pon({ t: 'tienda', of: ofertas(piso, true) }, 3, 1);
  for (let i = 0; i < 1 + Math.ceil(piso * .7) && i < 7; i++) pon({ t: 'trampa' }, 2);
  if (S.tumba && S.tumba.p === piso) pon({ t: 'tumba', l: S.tumba.l }, 4, 1);
  const jefe = jefeDe(piso); if (jefe) m.bich.push(nuevoBicho(jefe, esc, w, piso));
  const com = comunes(piso); for (let i = 0; i < Math.min(8, 3 + Math.floor(piso * .6)); i++) m.bich.push(nuevoBicho(piso === 1 && !i ? 'kasa' : uno(com), sitio(3), w, piso));
  const x = ini % w, y = Math.floor(ini / w); return { m, x, y, d: uno(sal(x, y)) };
}
function nuevoBicho(id, i, w, piso) { const hp = Math.round(BICHOS[id].hp * (BICHOS[id].jefe ? 1.9 : 1.55) * (1 + .27 * (piso - 1)) / (BICHOS[id].jefe ? 1 + .1 * (piso - 1) : 1)); return { id, x: i % w, y: Math.floor(i / w), hp, hpm: hp, des: 0 }; }
function efectoAzar() { return uno(['cura', 'cura', 'cura', 'aceite', 'aceite', 'veneno', 'furia', 'hierro', 'humo', 'mapa', 'salto', 'vuelta', 'gong', 'fuego', 'fuego', 'tiempo']); }
function ofertas(piso, conEq) {
  const o = [{ it: { tipo: 'obj', ef: efectoAzar() }, $: 12 + piso }, { it: { tipo: 'obj', ef: efectoAzar() }, $: 12 + piso }];
  if (conEq) { const g = creaEquipo(piso, .25); g.vis = true; o.push({ it: g, $: 24 + piso * 7 + g.cal * 12 }); } return o;
}
function distancias(m, ini) {
  const d = Array(m.g.length).fill(-1), q = [ini]; d[ini] = 0;
  for (let k = 0; k < q.length; k++) { const i = q[k]; for (let e = 0; e < 4; e++) { const j = i + DX[e] + DY[e] * m.w; if (!m.g[j] && d[j] < 0) { d[j] = d[i] + 1; q.push(j); } } } return d;
}

/* ---------- Texturas: listas de trazos en coordenadas de pared (0..1) ---------- */
const TEX = {};
function haceTexturas() {
  let n = 7; const r = (a = 1, b = 0) => b + azar(++n) * (a - b), j = v => v + (r() - .5) * .018;
  const L = (o, a, b, c, d) => o.s.push([j(a), j(b), j(c), j(d)]), F = (o, c, ...p) => o.f.push({ c, p });
  const sello = (o, x, y) => { F(o, W, x, y, x + .11, y + .01, x + .1, y + .2, x - .005, y + .19); F(o, 'A', x + .035, y + .04, x + .075, y + .04, x + .07, y + .15, x + .035, y + .15); };
  TEX.ladrillo = [...Array(7)].map((_, v) => {
    const o = { s: [], f: [] }; const fil = 7;
    for (let y = 0; y < fil; y++) { const a = y / fil, b = (y + 1) / fil, off = y % 2 ? .125 : 0; for (let x = -1; x < 4; x++) { const u = x * .25 + off, u2 = Math.min(1, u + .25), u1 = Math.max(0, u); if (u2 <= 0 || r() < .3) continue; L(o, u1, b, u2, b); if (u2 < 1) L(o, u2, a, u2, b); if (r() < .13) F(o, r() < .4 ? K : 3, u1 + .012, a + .015, u2 - .012, a + .012, u2 - .012, b - .015, u1 + .012, b - .012); else if (r() < .2) for (let i = 0; i < 4; i++) L(o, u1 + .03 + i * .028, b - .02, u1 + .06 + i * .028, b - .09); } }
    if (v === 1) { F(o, K, .42, .0, .5, .0, .47, .18, .56, .3, .5, .46, .49, .3, .41, .19); L(o, .5, .46, .58, .6); L(o, .56, .3, .68, .36); }
    if (v === 2) { sello(o, .3, .3); sello(o, .56, .36); } if (v === 3) { F(o, K, .36, .3, .64, .3, .66, .66, .34, .66); F(o, 'A', .44, .48, .5, .38, .56, .48, .55, .6, .45, .6); F(o, W, .47, .53, .5, .46, .53, .53, .52, .6, .48, .6); }
    return o;
  });
  TEX.bambu = [...Array(7)].map((_, v) => {
    const o = { s: [], f: [] }; for (let i = 0; i < 7; i++) { const x = i / 7, t = r(); if (t < .14) { F(o, K, x, 0, x + .143, 0, x + .143, 1, x, 1); continue; } if (t < .3) F(o, 3, x + .09, 0, x + .143, 0, x + .143, 1, x + .09, 1); L(o, x, 0, x, 1); for (let y = r(.25); y < 1; y += r(.34, .2)) { L(o, x, y, x + .143, y + .008); L(o, x, y + .022, x + .143, y + .028); } if (r() < .4) L(o, x + .04, r(.4), x + .04, r(.9, .5)); }
    if (v === 1 || v === 4) for (let i = 0; i < 8; i++) { const x = r(.8, .2), y = r(.6, .05), q = r(.14, -.14); F(o, i % 3 ? K : 'A', x, y, x + q + .03, y + .07, x + q * 1.9, y + .2, x + q - .015, y + .1); } if (v === 2) { F(o, W, .0, .44, 1, .44, 1, .53, 0, .53); L(o, 0, .44, 1, .44); L(o, 0, .53, 1, .53); F(o, 'A', .44, .4, .56, .4, .56, .57, .44, .57); } return o;
  });
  TEX.shoji = [...Array(7)].map((_, v) => {
    const o = { s: [], f: [] }; if (v === 1) { F(o, 2, .3, .78, .28, .42, .38, .36, .36, .24, .46, .16, .56, .24, .54, .36, .66, .42, .68, .78); F(o, R, .41, .25, .45, .26, .41, .28); F(o, R, .51, .25, .47, .26, .51, .28); } if (v === 3) { F(o, 2, .45, .78, .44, .3, .36, .22, .5, .26, .64, .22, .56, .3, .58, .78); }
    F(o, K, 0, .78, 1, .78, 1, .82, 0, .82); F(o, 3, 0, .82, 1, .82, 1, 1, 0, 1); F(o, K, 0, 0, 1, 0, 1, .07, 0, .07); F(o, K, .48, .07, .52, .07, .52, .78, .48, .78); for (const x of [.16, .32, .68, .84]) L(o, x, .07, x, .78); for (const y of [.21, .35, .49, .63]) L(o, 0, y, 1, y);
    L(o, 0, .9, 1, .9); if (v === 2 || v === 5) F(o, K, .17, .22, .24, .24, .31, .34, .26, .3, .29, .42, .22, .34, .18, .4, .2, .3); if (v === 4) F(o, 'A', .68, .35, .84, .35, .84, .49, .68, .49); return o;
  });
  TEX.abismo = [...Array(7)].map((_, v) => {
    const o = { s: [], f: [] }; for (let i = 0; i < 7; i++) { const x = r(.9), h = r(.6, .15), q = r(.05, .02); F(o, K, x - q, 0, x + q, 0, x + q * .6, h * .6, x + q * .4, h, x, h + .05, x - q * .5, h, x - q * .5, h * .6); }
    for (let i = 0; i < 6; i++) { const y = r(1, .5), x = r(.6); L(o, x, y, x + .15, y - .03); L(o, x + .15, y - .03, x + .32, y + .02); } if (v < 4) { const x = r(.7, .3), y = r(.65, .4), q = .13; F(o, K, x - q, y, x - q * .4, y - q * .6, x + q * .4, y - q * .6, x + q, y, x + q * .4, y + q * .6, x - q * .4, y + q * .6); F(o, W, x - q * .8, y, x, y - q * .5, x + q * .8, y, x, y + q * .5); F(o, 'A', x - q * .25, y, x, y - q * .36, x + q * .25, y, x, y + q * .36); } return o;
  });
}

/* ---------- Cámara ---------- */
const cam = { x: 1.5, y: 1.5, a: 0, x0: 0, y0: 0, a0: 0, x1: 0, y1: 0, a1: 0, t: 1, dur: .2, anda: 0, golpe: 0 };
function camaraA(x, y, d, ya, dur = .2) {
  let a = d * Math.PI / 2; while (a - cam.a > Math.PI + .01) a -= 2 * Math.PI; while (a - cam.a < -Math.PI - .01) a += 2 * Math.PI;
  Object.assign(cam, { x0: cam.x, y0: cam.y, a0: cam.a, x1: x + .5, y1: y + .5, a1: a, t: ya ? 1 : 0, dur }); if (ya) Object.assign(cam, { x: x + .5, y: y + .5, a });
}
function mueveCamara(dt) { if (cam.t < 1) { cam.t = Math.min(1, cam.t + dt / cam.dur); const e = cam.t < .5 ? 2 * cam.t * cam.t : 1 - 2 * (1 - cam.t) ** 2; cam.x = cam.x0 + (cam.x1 - cam.x0) * e; cam.y = cam.y0 + (cam.y1 - cam.y0) * e; cam.a = cam.a0 + (cam.a1 - cam.a0) * e; cam.anda = Math.hypot(cam.x1 - cam.x0, cam.y1 - cam.y0) > .1 ? Math.sin(cam.t * Math.PI) : 0; } cam.golpe = Math.max(0, cam.golpe - dt * 6); }

const HP = 1.3; // altura de pared
let _of = null;
/* Dibuja el piso desde la cámara. limpio = sin manos (fondo del combate) */
function dibujaMazmorra(g, w, h, t, J, limpio) {
  const m = J.m, z = zona(J.p), tex = TEX[z.tex]; ACC = z.acc; const f = Math.max(w, h * .92) * .7, H0 = h * .46 + Math.sin(cam.anda * Math.PI) * 5 + cam.golpe * 6;
  const sa = Math.sin(cam.a), ca = Math.cos(cam.a), atr = .34 - cam.golpe * .12, px = cam.x - sa * atr, py = cam.y + ca * atr, N = .09;
  const lz = J.luz / luzMax(), Lr = (1.5 + 4.6 * Math.pow(Math.max(0, lz), .75)) * (1 + .025 * Math.sin(t * 9) + .02 * Math.sin(t * 23));
  const nivel = (d, e = 0) => Math.floor(Math.max(0, d - .55) / Lr * 8 + e), tono = n => n <= 0 ? null : n > 7 ? K : n;
  const Z = (x, y) => (x - px) * sa - (y - py) * ca, X = (x, y) => (x - px) * ca + (y - py) * sa;
  g.fillStyle = K; g.fillRect(0, 0, w, h);
  // Qué se ve: un abanico de rayos sobre la cuadrícula
  const caras = new Map(), celdas = new Set(), rayos = 130, max = Math.min(10, Lr + 2.5);
  for (let i = 0; i <= rayos; i++) {
    const s = (i / rayos * 2 - 1) * (w / 2 + 8) / f, dx = sa + ca * s, dy = -ca + sa * s; let x = Math.floor(px), y = Math.floor(py); const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, ax = Math.abs(1 / dx), ay = Math.abs(1 / dy); let tx = (dx > 0 ? x + 1 - px : px - x) * ax, ty = (dy > 0 ? y + 1 - py : py - y) * ay; celdas.add(y * m.w + x);
    for (let q = 0; q < 24; q++) { let lado; if (tx < ty) { if (tx > max) break; x += sx; tx += ax; lado = 0; } else { if (ty > max) break; y += sy; ty += ay; lado = 1; } if (x < 0 || y < 0 || x >= m.w || y >= m.w) break; const k = y * m.w + x; if (m.g[k]) { caras.set(k * 4 + lado * 2 + ((lado ? sy : sx) > 0 ? 1 : 0), [x, y, lado, lado ? sy : sx]); break; } celdas.add(k); }
  }
  // Suelo y techo por celdas, con recorte en el plano cercano
  const poli = (pts, v) => { const q = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], za = Z(...a) - N, zb = Z(...b) - N; if (za >= 0) q.push(a); if (za * zb < 0) { const k = za / (za - zb); q.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); } } if (q.length < 3) return false; g.beginPath(); q.forEach((p, i) => { const zz = Math.max(N, Z(...p)); g[i ? 'lineTo' : 'moveTo'](w / 2 + f * X(...p) / zz, H0 + f * v * HP / zz); }); g.closePath(); return true; };
  const linea = (x1, y1, x2, y2, v) => { let a = Z(x1, y1), b = Z(x2, y2); if (a < N && b < N) return; if (a < N) { const k = (N - a) / (b - a); x1 += (x2 - x1) * k; y1 += (y2 - y1) * k; a = N; } if (b < N) { const k = (N - b) / (a - b); x2 += (x1 - x2) * k; y2 += (y1 - y2) * k; b = N; } g.moveTo(w / 2 + f * X(x1, y1) / a, H0 + f * v * HP / a); g.lineTo(w / 2 + f * X(x2, y2) / b, H0 + f * v * HP / b); };
  const eqv = totales(); g.strokeStyle = K; g.lineCap = 'round';
  for (const k of celdas) {
    const x = k % m.w, y = Math.floor(k / m.w), d = Math.hypot(x + .5 - px, y + .5 - py), n = nivel(d); if (n > 8) continue; const c = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]];
    if (poli(c, .5)) { g.fillStyle = W; g.fill(); const q = tono(n); if (q) pinta(g, q, 0); if (n < 7) { g.lineWidth = lim(2 / Math.max(.5, d), .6, 2.4); g.beginPath(); linea(x, y, x + 1, y, .5); linea(x, y, x, y + 1, .5); const a = azar(k + m.v); if (a < .6) linea(x + .5, y, x + .5, y + .5, .5); if (a > .3) linea(x, y + .5, x + 1, y + .5, .5); if (a > .7) { linea(x + .6, y + .7, x + .8, y + .62, .5); linea(x + .8, y + .62, x + .9, y + .75, .5); } g.stroke(); } }
    if (poli(c, -.5)) { g.fillStyle = W; g.fill(); pinta(g, tono(n + 4), 0); if (n < 5) { g.lineWidth = lim(5 / Math.max(.6, d), 1, 7); g.beginPath(); linea(x, y + .5, x + 1, y + .5, -.5); linea(x + .5, y, x + .5, y + 1, -.5); g.stroke(); } }
    const co = m.cosas[k]; if (co && co.t === 'trampa' && (co.vista || eqv.ojo || (d < 1.9 && !limpio))) { const s = .32; if (poli([[x + .5 - s, y + .5 - s], [x + .5 + s, y + .5 - s], [x + .5 + s, y + .5 + s], [x + .5 - s, y + .5 + s]], .499)) { const ver = co.vista || eqv.ojo; if (ver) { g.fillStyle = co.usada ? K : ACC; g.fill(); } g.lineWidth = 2; g.stroke(); } }
  }
  // Paredes y figuras, de lejos a cerca
  const L1 = (x, y) => Math.abs(x + .5 - px) + Math.abs(y + .5 - py), cola = [];
  for (const c of caras.values()) cola.push({ o: L1(c[0], c[1]), c });
  for (const k of celdas) { const co = m.cosas[k], x = k % m.w, y = Math.floor(k / m.w); if (co && COSA[co.t]) cola.push({ o: L1(x, y) + .01, co, x, y }); }
  if (!limpio) for (const b of m.bich) if (celdas.has(b.y * m.w + b.x)) cola.push({ o: L1(b.x, b.y), b, x: b.x, y: b.y });
  cola.sort((a, b) => b.o - a.o);
  for (const q of cola) {
    if (q.c) {
      const [x, y, lado, s] = q.c; let a, b; if (!lado) { const xx = s > 0 ? x : x + 1; a = [xx, y]; b = [xx, y + 1]; if (s < 0) [a, b] = [b, a]; } else { const yy = s > 0 ? y : y + 1; a = [x + 1, yy]; b = [x, yy]; if (s < 0) [a, b] = [b, a]; }
      let za = Z(...a), zb = Z(...b), u0 = 0, u1 = 1; const xa = X(...a), xb = X(...b); if (za < N && zb < N) continue; if (za < N) u0 = (N - za) / (zb - za); if (zb < N) u1 = (N - za) / (zb - za);
      const pu = (u, v) => { const zz = za + (zb - za) * u; return [w / 2 + f * (xa + (xb - xa) * u) / zz, H0 + f * (v - .5) * HP / zz, zz]; };
      const d = Math.hypot((a[0] + b[0]) / 2 - px, (a[1] + b[1]) / 2 - py), n = nivel(d, lado ? 0 : 1.6), e = [pu(u0, 0), pu(u1, 0), pu(u1, 1), pu(u0, 1)];
      const caja = () => { g.beginPath(); e.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); }; caja(); g.fillStyle = n > 7 ? K : W; g.fill(); if (n > 7) continue; if (n > 0) { g.fillStyle = TR[n]; g.fill(); }
      const T = tex[Math.floor(azar(x * 7.3 + y * 31.7 + lado * 3 + m.v) * tex.length)];
      for (const F of T.f) { if (u0 || u1 < 1) { let fuera = false; for (let i = 0; i < F.p.length; i += 2) if (F.p[i] < u0 || F.p[i] > u1) fuera = true; if (fuera) continue; } g.beginPath(); for (let i = 0; i < F.p.length; i += 2) { const p = pu(F.p[i], F.p[i + 1]); g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } g.closePath(); g.fillStyle = F.c === 'A' ? ACC : typeof F.c === 'number' ? TR[F.c] : F.c; g.fill(); if (F.c !== K && typeof F.c !== 'number') { g.lineWidth = lim(2 / d, .6, 2.5); g.stroke(); if (n > 2) { g.fillStyle = TR[Math.min(7, n)]; g.fill(); } } }
      for (let c = 0; c < 3; c++) { g.beginPath(); let hay = 0; for (let [a1, v1, a2, v2] of T.s) { if ((a1 < u0 && a2 < u0) || (a1 > u1 && a2 > u1)) continue; const rec = (p, qv, o, ov) => { const k = lim(p, u0, u1); return p === o ? [k, qv] : [k, qv + (ov - qv) * (k - p) / (o - p)]; }; const A = rec(a1, v1, a2, v2), B2 = rec(a2, v2, a1, v1), p = pu(...A), r = pu(...B2), zm = (p[2] + r[2]) / 2; if ((zm < 1 ? 0 : zm < 2.2 ? 1 : 2) !== c) continue; g.moveTo(p[0], p[1]); g.lineTo(r[0], r[1]); hay = 1; } if (hay) { g.lineWidth = [2.5, 1.7, 1][c]; g.stroke(); } }
      caja(); g.lineWidth = lim(4.5 / d, 1, 5); g.stroke();
    } else {
      const zz = Z(q.x + .5, q.y + .5); if (zz < .5) continue; const sx = w / 2 + f * X(q.x + .5, q.y + .5) / zz, sy = H0 + f * .5 * HP / zz, s = f / zz / 205, n = nivel(zz);
      if (n > 7) { if (q.b) { for (const e of [-1, 1]) { g.fillStyle = R; g.beginPath(); g.ellipse(sx + e * 15 * s, sy - 165 * s, 6 * s, 3.5 * s, e * .35, 0, 7); g.fill(); } } continue; }
      // Figura en lienzo aparte para poder oscurecerla con trama
      const an = Math.ceil(270 * s), al = Math.ceil(290 * s), D = TR.dpr; if (an > 1600) continue; _of = _of || document.createElement('canvas'); const oa = Math.ceil(an * D), ol = Math.ceil(al * D); if (_of.width < oa || _of.height < ol) { _of.width = Math.max(_of.width, oa); _of.height = Math.max(_of.height, ol); } const o = _of.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, oa + 2, ol + 2); o.setTransform(D, 0, 0, D, 0, 0);
      if (q.b) yokai(o, q.b.id, an / 2, al - 16 * s, s * (BICHOS[q.b.id].esc ? 1.08 : .92), { t: t + q.x }); else cosa(o, q.co.t, an / 2, al - 16 * s, s, t + q.x, q.co);
      if (n > 1) { o.globalCompositeOperation = 'source-atop'; o.fillStyle = TR[Math.min(7, n - 1)]; o.fillRect(0, 0, an, al); o.globalCompositeOperation = 'source-over'; }
      g.fillStyle = K; g.beginPath(); g.ellipse(sx, sy, 60 * s, 9 * s, 0, 0, 7); g.fill(); g.drawImage(_of, 0, 0, oa, ol, sx - an / 2, sy - al + 16 * s, oa / D, ol / D);
    }
  }
  if (!limpio) manos(g, w, h, t, lz);
}
/* Farol en la izquierda (se vacía con la luz) y arma en la derecha */
function manos(g, w, h, t, lz) {
  const s = Math.min(w, h * .9) / 420, bx = Math.sin(t * 1.7) * 3 + Math.sin(cam.t * 6.28) * cam.anda * 8, by = cam.anda * 9 + Math.sin(t * 2.1) * 2;
  g.save(); g.translate(64 * s + bx, h - 150 * s + by); g.scale(s, s); g.rotate(Math.sin(t * 2.3) * .05 + Math.sin(cam.t * 6.28) * cam.anda * .12); SEM = 900; escalaTrama(s);
  C(g, [14, -74, 34, -76, 58, -20, 78, 80, 120, 240, 30, 240, 34, 90, 26, -10], K, 4); raya(g, 46, 10, 4, 8, 8, 10, 60, 1.6, W); C(g, [0, -36, 2, -60, 18, -78], null, 4, 1); P(g, [-18, -36, 18, -36, 21, -25, -21, -25], K); C(g, [0, -28, 30, -18, 40, 14, 30, 46, 0, 54, -30, 46, -40, 14, -30, -18], lz > .3 ? W : [W, 4], 4);
  g.save(); g.beginPath(); g.ellipse(0, 13, 38, 40, 0, 0, 7); g.clip(); g.fillStyle = lz > .3 ? '#ffd27a' : R; g.fillRect(-45, 54 - 82 * lz, 90, 90); g.restore(); C(g, [0, -28, 30, -18, 40, 14, 30, 46, 0, 54, -30, 46, -40, 14, -30, -18], null, 4); for (const y of [-12, 2, 16, 30, 43]) B(g, -38 + Math.abs(y - 14) * .18, y, 0, y + 7, 38 - Math.abs(y - 14) * .18, y, 1.5); P(g, [-17, 51, 17, 51, 15, 60, -15, 60], K);
  C(g, [6, -84, 26, -92, 40, -80, 34, -62, 14, -60], W, 4); g.restore();
  g.save(); g.translate(w - 58 * s - bx, h - 62 * s + by); g.scale(s, s); g.rotate(-.42); SEM = 950; const b = S.eq.arma.base, lg = { tanto: 90, nodachi: 215, naginata: 200 }[b] || 160;
  if (b === 'pincel') { P(g, [-6, -20, 6, -20, 5, -130, -5, -130], W, 4); C(g, [-11, -130, 11, -130, 9, -160, -4, -190, -12, -158], K); } else { C(g, [-8, -20, 9, -20, 7, -lg * .6, -10, -lg, -12, -lg * .5], W, 4); B(g, 2, -24, 1, -lg * .5, -7, -lg * .92, 2); } O(g, 0, -18, 21, 8, ACC, 4); P(g, [-7, -10, 7, -10, 7, 60, -7, 60], K); C(g, [-20, 6, 0, -4, 20, 6, 22, 36, 0, 46, -22, 34], W, 4); for (const y of [14, 25]) B(g, -20, y, 0, y + 3, 19, y, 2); C(g, [-30, 150, -22, 44, 22, 44, 50, 150], K, 4); g.restore(); escalaTrama(1);
}

/* ---------- Mapa ---------- */
function marcaVisto(J) { const m = J.m, v = (x, y) => { if (x >= 0 && y >= 0 && x < m.w && y < m.w) m.vis[y * m.w + x] = 1; }; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) v(J.x + a, J.y + b); let x = J.x, y = J.y; for (let i = 0; i < 2 + 3 * J.luz / luzMax(); i++) { x += DX[J.d]; y += DY[J.d]; v(x, y); const l = (J.d + 1) % 4; v(x + DX[l], y + DY[l]); v(x - DX[l], y - DY[l]); if (m.g[y * m.w + x]) break; } }
function dibujaMapa(cv, J) {
  const r = cv.clientWidth, D = TR.dpr; if (!r) return; if (cv.width !== Math.round(r * D)) cv.width = cv.height = Math.round(r * D); const g = cv.getContext('2d'), m = J.m, c = r / m.w; g.setTransform(D, 0, 0, D, 0, 0); g.fillStyle = K; g.fillRect(0, 0, r, r); const acc = zona(J.p).acc, oido = totales().oido;
  for (let i = 0; i < m.g.length; i++) { if (!m.vis[i] || m.g[i]) continue; const x = i % m.w, y = Math.floor(i / m.w); g.fillStyle = W; g.fillRect(x * c - .3, y * c - .3, c + .6, c + .6); const o = m.cosas[i]; if (!o || (o.t === 'trampa' && !o.vista)) continue; const X = x * c + c / 2, Y = y * c + c / 2; g.fillStyle = o.t === 'escalera' ? acc : K; if (o.t === 'escalera') g.fillRect(x * c, y * c, c, c); else if (o.t === 'trampa') { g.font = `${c}px sans-serif`; g.textAlign = 'center'; g.fillText('×', X, Y + c * .35); } else { g.beginPath(); g.arc(X, Y, c * .24, 0, 7); g.fill(); } }
  for (const b of m.bich) { if (!oido && !(m.vis[b.y * m.w + b.x] && Math.hypot(b.x - J.x, b.y - J.y) < 4)) continue; g.fillStyle = R; g.beginPath(); g.moveTo(b.x * c + c / 2, b.y * c); g.lineTo(b.x * c + c, b.y * c + c); g.lineTo(b.x * c, b.y * c + c); g.fill(); }
  g.save(); g.translate(J.x * c + c / 2, J.y * c + c / 2); g.rotate(J.d * Math.PI / 2); g.fillStyle = K; g.strokeStyle = W; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -c * .6); g.lineTo(c * .46, c * .46); g.lineTo(0, c * .2); g.lineTo(-c * .46, c * .46); g.closePath(); g.stroke(); g.fill(); g.restore();
}
