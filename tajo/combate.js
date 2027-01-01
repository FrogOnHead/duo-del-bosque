/* TAJO · combate táctil: cortar lo que te lanzan, parar a tiempo, abrir la guardia y rematar. */
'use strict';
let CB = null; // combate en curso
const ONO = { corta: [['ZAS', 'ザシュ'], ['CHAS', 'スパッ'], ['RIS', 'シャッ']], clanc: [['CLANC', 'カン'], ['TINC', 'キン']], golpe: [['¡PUM!', 'ドゴッ'], ['¡CRAC!', 'バキッ']], crit: [['¡TAJO!', '斬'], ['¡ZAAAS!', 'ズバッ']], para: [['¡PARADA!', 'ガキィン']], bomba: [['¡BOOM!', 'ドカン']] };
const CALMADO = matchMedia('(prefers-reduced-motion: reduce)').matches;

function empiezaCombate(b, fin) {
  const e = BICHOS[b.id], q = totales();
  CB = { b, e, fin, q, v: lim(1 + .045 * (J.p - 1), 1, 1.5), dm: 1 + .13 * (J.p - 1), t: 0, tot: 0, intro: e.jefe ? 1.9 : 1.25, cola: [], esp: .5, pr: [], mit: [], got: [], ono: [], mar: [], gol: null, abre: 0, cansa: 0, w: 0, sac: 0, flash: 0, rojo: 0, hielo: 0, iai: 0, comb: 0, combT: 0, dedos: new Map(), cd: 0, par: 0, fase: 'pelea', ult: -1, lento: J.calma ? .68 : 1, furia: J.furia ? 1.6 : 1, quema: 0, quemaT: 0, aviso: '', avisoT: 0, dano0: J.hp };
  J.calma = J.furia = 0; J.iai = J.iai || 0; S.bes[b.id] = S.bes[b.id] || { n: 0 }; suena(e.jefe ? 'gong' : 'aviso'); vibra(40); _prox = 0; _pul = 0;
}
/* Geometría del enemigo en pantalla */
function cuerpo(w, h) { const e = CB.e, s = Math.min(h * .6 / 215, w * .86 / 215) * (e.esc ? Math.min(1.2, e.esc) : 1), x = w / 2 + (CB.dx || 0), y = h * .76; return { s, x, y, cy: y + e.y * s, rx: e.rx * s * 1.12, ry: e.ry * s * 1.05 }; }
const rotulo = (txt, x, y, s, col = W, kana) => CB.ono.push({ txt, x: lim(x, VW * .18, VW * .82), y: lim(y, VH * .1, VH * .88), s, col, kana, t: 0, r: (Math.random() - .5) * .35 });
const ono = (k, x, y, s, col) => { const [a, b] = uno(ONO[k]); rotulo(a, x, y, s, col, b); };
const avisa = (txt, t = 2.2) => { CB.aviso = txt; CB.avisoT = t; };
function gotas(x, y, n, col = K, f = 1) { if (CB.got.length < 160) for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (80 + Math.random() * 380) * f; CB.got.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: 1.5 + Math.random() * 6 * f, t: 0, col }); } }

/* ---------- Guion del enemigo ---------- */
function sigue() {
  const c = CB; if (!c.cola.length) {
    if (c.tocaAbrir) { c.tocaAbrir = 0; abreGuardia(c.par ? 1.5 + .45 * c.par : 1.45); c.par = 0; return; }
    let i; do i = ri(0, c.e.pats.length - 1); while (i === c.ult && c.e.pats.length > 1);
    const ens = S.tut; if (c.b.id === 'kasa' && !ens.corte) i = 0; else if (!ens.para && c.e.pats.some(p => p[0][0] === 't')) i = c.e.pats.findIndex(p => p[0][0] === 't');
    c.ult = i; c.cola = c.e.pats[i].map(p => p.slice()); if (c.e.jefe && c.b.hp < c.b.hpm * .4) c.cola.push([uno(['t', 'd'])]); c.tocaAbrir = 1; c.par = 0;
  }
  const p = c.cola.shift();
  if (p[0] === 'v') { c.lluvia = { n: p[1] + (J.p > 5 && !c.e.jefe ? 1 : 0), cada: p[2] / c.v, mez: p[3], t: .35 }; if (!S.tut.corte) avisa('¡Desliza el dedo y CORTA lo que te lance!', 4); }
  else lanzaGolpe(p[0]);
}
function lanzaGolpe(k) {
  const c = CB, aprende = (k === 'd' ? !S.tut.desvia : !S.tut.para), dur = (k === 'f' ? 1.5 : k === 'd' ? 1.15 : 1.05) / c.v * (aprende ? 1.45 : 1);
  c.gol = { k, t: 0, dur, a: uno([0, 1, 2, 3, 4, 5, 6, 7]) * Math.PI / 4, estado: '', x: VW / 2 + (Math.random() - .5) * VW * .2, y: VH * .47 }; suena('aviso');
  if (k === 'd') { if (aprende) avisa('¡Corta siguiendo la FLECHA!', 3); } else if (aprende) avisa('TOCA justo cuando los círculos se junten', 3);
}
const avance = o => { const u = o.t / o.dur; return o.k !== 'f' ? u : u < .4 ? u / .4 * .72 : u < .74 ? .72 - .05 * Math.sin((u - .4) / .34 * Math.PI) : .72 + (u - .74) / .26 * .28; };
function abreGuardia(t) { const c = CB; c.abre = t; c.abreM = t; c.mar = []; c.nmar = 0; ponMarca(); if (S.tut.abre < 2 || !S.tut.abre) { avisa('¡AHORA! Córtalo sin parar y sigue las marcas', 2); S.tut.abre = (S.tut.abre || 0) + 1; } }
function ponMarca() { const c = CB, q = cuerpo(VW, VH), a = Math.random() * Math.PI, l = Math.min(q.rx, q.ry) * 1.05, x = q.x + (Math.random() - .5) * q.rx * .5, y = q.cy + (Math.random() - .5) * q.ry * .7; c.mar.push({ x1: x - Math.cos(a) * l, y1: y - Math.sin(a) * l, x2: x + Math.cos(a) * l, y2: y + Math.sin(a) * l, t: 0 }); c.nmar++; }
function lanza(mez) {
  const c = CB, q = cuerpo(VW, VH); let l = mez[Math.floor(Math.random() * mez.length)]; const r = Math.random(); if (r < .035) l = 'c'; else if (r < .05 && J.hp < totales().hp * .6) l = 'l';
  const k = { s: c.e.pr, h: c.b.id === 'arana' ? 'capullo' : 'roca', b: 'bomba', c: 'moneda', l: 'corazon' }[l], m = Math.min(VW, VH);
  c.pr.push({ l, k, t: 0, dur: (l === 'h' ? 1.7 : c.e.pr === 'pluma' && l === 's' ? 1.15 : 1.4) / c.v, x0: q.x + (Math.random() - .5) * q.rx * 1.3, y0: q.cy, x1: VW * (.14 + Math.random() * .72), y1: VH * (.62 + Math.random() * .25), arc: VH * (.16 + Math.random() * .24), R: lim(m * .115, 34, 72) * (l === 'h' ? 1.3 : 1), rot: Math.random() * 6, vr: (Math.random() - .5) * 11, hp: l === 'h' ? 2 : 1, inv: 0 }); soplo(500, 900, .1, .08);
}
const enProy = p => { const u = p.t / p.dur; return { x: p.x0 + (p.x1 - p.x0) * u, y: p.y0 + (p.y1 - p.y0) * u - p.arc * 4 * u * (1 - u), r: p.R * (.32 + .88 * u * u), u }; };

/* ---------- Daño ---------- */
function hiere(n, x, y, tipo) {
  const c = CB; let d = n * c.dm * (1 - c.q.def); if (J.hierro > 0) { d *= .5; J.hierro--; } d = Math.max(1, Math.round(d)); J.hp -= d; c.comb = 0; c.sac = CALMADO ? .15 : 1; c.rojo = 1; suena(tipo === 'bomba' ? 'bomba' : 'golpe'); vibra([60, 30, 60]); ono(tipo || 'golpe', x, y, 1.25, R); rotulo('−' + d, x, y + 50, .8, R); gotas(x, y, 14, K, 1.2); pideHud();
  if (J.hp <= 0) { if (c.q.hilo) { J.hp = Math.round(totales().hp * .35); S.eq.talis = null; c.q = totales(); c.flash = 1; c.hielo = .5; avisa('El hilo rojo se rompe… y sigues en pie', 3); suena('perfecta'); pideHud(); } else { J.hp = 0; c.fase = 'muerto'; c.t = 0; suena('muere'); } }
}
function pega(d, x, y, crit) {
  const c = CB, b = c.b, guardia = c.abre <= 0 && c.iai <= 0; d *= c.furia; if (crit) d *= c.q.crit; else if (guardia) d *= .18; d *= .9 + Math.random() * .2; d = Math.max(1, Math.round(d)); b.hp -= d; c.herido = 1;
  if (crit) { ono('crit', VW * (.3 + Math.random() * .4), VH * .27, 1.1, R); rotulo(String(d), x + 46, y - 46, 1.1, '#ffd27a'); suena('critico'); vibra(35); c.hielo = .07; c.sac = Math.max(c.sac, CALMADO ? .05 : .45); gotas(x, y, 16, R); if (c.q.vamp) { J.hp = Math.min(c.q.hp, J.hp + c.q.vamp); pideHud(); } carga(8); }
  else if (guardia) { suena('clanc'); rotulo(String(d), x, y, .55, W); gotas(x, y, 3, K, .5); } else { suena('carne'); rotulo(String(d), x, y, .8, W); if (Math.random() < .35) ono('corta', x - 40, y - 40, .7); gotas(x, y, 7, K); carga(2); }
  if (c.q.quema && !guardia) c.quema = 3;
  if (b.hp <= 0 && c.fase === 'pelea') { b.hp = 0; c.fase = 'remate'; c.t = 0; c.pr = []; c.gol = null; c.lluvia = null; c.mar = []; c.hielo = .15; c.ang = (Math.random() - .5) * 1.1; suena('gong'); }
}
const carga = n => { const a = J.iai; J.iai = Math.min(100, J.iai + n * (1 + CB.q.ultm)); if (a < 100 && J.iai >= 100) { suena('hallazgo'); if (!S.tut.iai) { avisa('IAIDO listo: púlsalo y desata tajos certeros', 3); S.tut.iai = 1; } } pideHud(); };
function iaido() { if (!CB || CB.fase !== 'pelea' || J.iai < 100 || CB.intro > 0) return; J.iai = 0; CB.iai = 3.2; CB.pr.forEach(p => parte(p, enProy(p), Math.random() * 3)); CB.pr = []; CB.gol = null; CB.lluvia = null; CB.cola = []; CB.tocaAbrir = 0; CB.esp = .6; CB.flash = 1; rotulo('IAIDO', VW / 2, VH * .22, 1.7, R, '居合'); suena('iaido'); vibra(80); pideHud(); }
function parte(p, o, a) { const c = CB, k = p.k, r = o.r; for (const l of [-1, 1]) c.mit.push({ f: g => proyectil(g, k, r), x: o.x, y: o.y, a, l, vx: -Math.sin(a) * 150 * l + (p.x1 - p.x0) * .4, vy: Math.cos(a) * 150 * l - 120, rot: p.rot, vr: l * 4, t: 0, R: r * 2 }); gotas(o.x, o.y, 8, K, .8); }

/* ---------- Dedos ---------- */
function toca(id, x, y) {
  const c = CB; if (!c) return; if (c.intro > .25) { if (c.tot > .4) c.intro = .25; return; } c.dedos.set(id, { x, y, t: performance.now(), pts: [{ x, y, t: c.tot }], dentro: 0, rec: 0, x0: x, y0: y, marca: {}, hechos: new Set(), n: 0 });
  const o = c.gol; if (o && o.k !== 'd' && !o.estado && o.t > .25) parar();
}
function parar() {
  const c = CB, o = c.gol; if (!o || o.k === 'd' || o.estado) return; const f = (o.dur - o.t), v = .125 + c.q.par + (S.tut.para ? 0 : .07);
  if (Math.abs(f) <= v) { o.estado = 'perfecta'; c.par++; c.flash = 1; c.hielo = .13; c.sac = CALMADO ? .05 : .4; suena('perfecta'); vibra([20, 20, 50]); ono('para', o.x, VH * .3, 1.35, W); gotas(o.x, o.y, 18, ACC); S.tut.para = 1; J.paradas = (J.paradas || 0) + 1; carga(18); finGolpe(); }
  else if (f > 0 && f < .36) { o.estado = 'bloqueo'; } else { o.estado = 'pronto'; rotulo('¡PRONTO!', o.x, o.y - 60, .8, W); }
}
function finGolpe() { const c = CB; c.gol = null; c.w = 1; c.esp = c.cola.length && c.cola[0][0] !== 'v' ? .28 / c.v : .1; if (!c.cola.length) { c.tocaAbrir = 0; abreGuardia(c.par ? 1.45 + .45 * c.par : 1); c.par = 0; } }
function segDist(px, py, a, b) { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, k = l ? lim(((px - a.x) * dx + (py - a.y) * dy) / l, 0, 1) : 0; return Math.hypot(px - a.x - dx * k, py - a.y - dy * k); }
function arrastra(id, x, y) {
  const c = CB, d = c && c.dedos.get(id); if (!d) return; const ah = performance.now(), a = { x: d.x, y: d.y }, b = { x, y }, l = Math.hypot(x - d.x, y - d.y); if (l < 3) return; const vel = l / Math.max(1, ah - d.t) * 1000; d.x = x; d.y = y; d.t = ah; d.pts.push({ x, y, t: c.tot }); if (d.pts.length > 24) d.pts.shift(); if (vel < 220) return;
  const ang = Math.atan2(y - a.y, x - a.x), q = cuerpo(VW, VH), al = c.q.al;
  if (c.fase === 'remate') { if (c.t > .25 && Math.hypot(x - d.x0, y - d.y0) > Math.min(VW, VH) * .28 && segDist(q.x, q.cy, { x: d.x0, y: d.y0 }, b) < q.ry) remata(Math.atan2(y - d.y0, x - d.x0)); return; } if (c.fase !== 'pelea') return;
  for (const p of c.pr) { const o = enProy(p); if (o.u < .1 || p.inv > 0 || d.hechos.has(p)) continue; if (segDist(o.x, o.y, a, b) < o.r * .85 + 9 * al) { d.hechos.add(p); corta(p, o, ang, d); } } c.pr = c.pr.filter(p => !p.fuera);
  const o = c.gol; if (o && o.k === 'd' && !o.estado && o.t > o.dur * .25) { const tx = x - d.x0, ty = y - d.y0, L = Math.hypot(tx, ty); if (L > Math.min(VW, VH) * .2) { if ((tx * Math.cos(o.a) + ty * Math.sin(o.a)) / L > .8) { o.estado = 'perfecta'; c.par++; c.flash = .8; c.hielo = .1; suena('perfecta'); vibra([20, 20, 40]); rotulo('¡DESVÍO!', o.x, VH * .3, 1.3, W, 'キィン'); gotas(o.x, o.y, 16, ACC); S.tut.desvia = 1; J.paradas = (J.paradas || 0) + 1; carga(15); finGolpe(); } d.x0 = x; d.y0 = y; } }
  for (const m of c.mar) { const M = d.marca, r = 34 + 8 * al, e1 = segDist(m.x1, m.y1, a, b) < r, e2 = segDist(m.x2, m.y2, a, b) < r; M.m === m || (M.m = m, M.a = M.b = 0); if (e1) M.a = 1; if (e2) M.b = 1; if (M.a && M.b) { m.hecha = 1; M.m = null; pega(c.q.d, (m.x1 + m.x2) / 2, (m.y1 + m.y2) / 2, 1); if (c.fase === 'pelea' && c.nmar < 6) ponMarca(); } } c.mar = c.mar.filter(m => !m.hecha);
  if (c.fase !== 'pelea') return; const den = segDist((a.x + b.x) / 2, (a.y + b.y) / 2, { x: q.x, y: q.cy - q.ry * .4 }, { x: q.x, y: q.cy + q.ry * .4 }) < q.rx * (.75 + .25 * al); // cuerpo = cápsula
  if (den) { d.rec += l; if ((!d.dentro || d.rec > q.rx * 1.7) && c.cd <= 0) { d.rec = 0; c.cd = c.q.cd; pega(c.q.d, (a.x + b.x) / 2, (a.y + b.y) / 2); } d.dentro = 1; } else { d.dentro = 0; d.rec = 0; }
}
function corta(p, o, a, d) {
  const c = CB; if (p.l === 'b') { p.fuera = 1; c.flash = .6; hiere(c.e.d * 1.5, o.x, o.y, 'bomba'); gotas(o.x, o.y, 30, K, 1.7); if (!S.tut.bomba) { avisa('Los tarros con la X roja NO se cortan: déjalos pasar', 3); S.tut.bomba = 1; } return; }
  p.hp--; d.n++; c.comb++; c.combT = 1.6; J.mejor = Math.max(J.mejor || 0, c.comb); S.tut.corte = 1; suena('corta'); vibra(12);
  if (p.hp > 0) { p.inv = .12; rotulo('¡OTRO!', o.x, o.y - 30, .7, W); p.t = Math.max(p.dur * .12, p.t - .12); gotas(o.x, o.y, 5); return; }
  p.fuera = 1; parte(p, o, a); carga(4); if (p.l === 'c') { const n = ganaMon(2 + J.p); rotulo('+' + n, o.x, o.y, .9, '#ffd27a'); suena('moneda'); return; } if (p.l === 'l') { J.hp = Math.min(c.q.hp, J.hp + 8); rotulo('+8', o.x, o.y, .9, W); suena('cura'); pideHud(); return; }
  if (Math.random() < .4) ono('corta', o.x, o.y, .75); if (d.n > 1) { rotulo('×' + d.n, o.x, o.y - 36, .7 + d.n * .12, '#ffd27a'); pega(c.q.d * .5 * d.n / (c.abre > 0 ? 1 : .18), cuerpo(VW, VH).x, cuerpo(VW, VH).cy); }
}
const suelta = id => { if (CB) { const d = CB.dedos.get(id); if (d) d.fin = CB.tot; } };
function remata(a) { const c = CB; c.fase = 'partido'; c.t = 0; c.ang = a; c.flash = 1.2; c.sac = CALMADO ? .1 : .8; c.hielo = .22; suena('critico'); suena('iaido'); vibra([30, 30, 120]); const q = cuerpo(VW, VH); gotas(q.x, q.cy, 50, K, 1.6); gotas(q.x, q.cy, 24, R, 1.3); }

/* ---------- Paso del tiempo ---------- */
function pasoCombate(dt0) {
  const c = CB; c.tot += dt0; c.flash = Math.max(0, c.flash - dt0 * 5); c.rojo = Math.max(0, c.rojo - dt0 * 2.5); c.sac = Math.max(0, c.sac - dt0 * 4); c.avisoT -= dt0; for (const [k, d] of c.dedos) if (d.fin && c.tot - d.fin > .2) c.dedos.delete(k);
  for (const o of c.ono) o.t += dt0; c.ono = c.ono.filter(o => o.t < .75); if (c.hielo > 0) { c.hielo -= dt0; return; } if (c.intro > 0) { c.intro -= dt0; return; }
  let dt = dt0 * c.lento * (c.iai > 0 ? .3 : 1) * (c.fase === 'remate' ? .25 : 1); c.t += dt0; c.cd -= dt0; c.herido = Math.max(0, (c.herido || 0) - dt0 * 7); c.w = Math.max(0, c.w - dt * 4); if ((c.combT -= dt) < 0) c.comb = 0;
  for (const m of c.mit) { m.t += dt; m.x += m.vx * dt; m.y += m.vy * dt; m.vy += 900 * dt; m.rot += m.vr * dt; } c.mit = c.mit.filter(m => m.t < 1); for (const p of c.got) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 800 * dt; } c.got = c.got.filter(p => p.t < .8);
  if (c.fase === 'muerto') { if (c.t > 1.5) { const f = c.fin; CB = null; f('muerto'); } return; } if (c.fase === 'partido') { if (c.t > 1.35) { const f = c.fin; CB = null; f('gana'); } return; } if (c.fase !== 'pelea') return;
  if (c.quema > 0) { c.quema -= dt; if ((c.quemaT -= dt) < 0) { c.quemaT = .5; const q = cuerpo(VW, VH); c.b.hp = Math.max(1, c.b.hp - Math.round(c.q.quema * (1 + .2 * (J.p - 1)) / 2)); gotas(q.x, q.cy, 3, R, .6); } } for (const m of c.mar) m.t += dt;
  if (c.iai > 0) { c.iai -= dt0; if (!c.mar.length) ponMarca(); if (c.nmar > 5) c.nmar = 0; if (c.iai <= 0) { c.mar = []; c.nmar = 0; c.abre = 0; } return; }
  for (const p of c.pr) { p.t += dt; p.rot += p.vr * dt; p.inv -= dt; if (p.t >= p.dur) { p.fuera = 1; const o = enProy(p); if ('sh'.includes(p.l)) hiere(c.e.d * (p.l === 'h' ? 1.5 : 1), o.x, o.y); else if (p.l === 'b') { S.tut.bomba = 1; } if (c.fase !== 'pelea') return; } } c.pr = c.pr.filter(p => !p.fuera);
  if (c.gol) { const o = c.gol; o.t += dt; c.w = Math.min(1, avance(o)); if (o.t > o.dur + (o.estado ? 0 : .08)) { const ok = o.estado === 'bloqueo'; c.par = 0; if (ok) { suena('bloqueo'); const d = Math.max(1, Math.round(c.e.d * 1.5 * c.dm * (1 - c.q.def) * .35)); J.hp = Math.max(1, J.hp - d); rotulo('BLOQUEO', o.x, o.y, .9, W, 'ガッ'); rotulo('−' + d, o.x, o.y + 46, .7, R); c.sac = CALMADO ? .05 : .4; vibra(30); pideHud(); } else { hiere(c.e.d * 1.5, o.x, o.y); if (c.fase !== 'pelea') return; } finGolpe(); } return; }
  if (c.lluvia) { const l = c.lluvia; if ((l.t -= dt) <= 0) { lanza(l.mez); c.w = .7; l.t = l.cada; if (--l.n <= 0) c.lluvia = null; } return; }
  if (c.pr.length) return; if (c.abre > 0) { c.abre -= dt; if (c.abre <= 0) { c.mar = []; c.esp = .45 / c.v; } return; } if ((c.esp -= dt) <= 0) { c.esp = .25; sigue(); }
}

/* ---------- Dibujo ---------- */
let _fondo = null, _fk = '';
function dibujaCombate(g, w, h, t) {
  const c = CB, q = cuerpo(w, h), D = TR.dpr; ACC = zona(J.p).acc; const sx = (Math.random() - .5) * c.sac * 26, sy = (Math.random() - .5) * c.sac * 26, kf = `${w}x${h}|${J.x},${J.y},${J.d},${J.p}`; g.save();
  if (_fk !== kf || !_fondo) { _fk = kf; _fondo = _fondo || document.createElement('canvas'); _fondo.width = w * D; _fondo.height = h * D; const o = _fondo.getContext('2d'); o.setTransform(D, 0, 0, D, 0, 0); dibujaMazmorra(o, w, h, 0, J, true); }
  const neg = c.flash > .55 || c.iai > 0, F = neg ? K : W, T = neg ? W : K; g.fillStyle = F; g.fillRect(0, 0, w, h); g.translate(sx, sy);
  if (!neg) { g.globalAlpha = .42; g.drawImage(_fondo, 0, 0, w, h); g.globalAlpha = 1; } if (c.abre > 0 && !neg) { g.fillStyle = ACC; g.beginPath(); g.ellipse(q.x, q.cy, q.rx * 2.1, q.ry * 1.9, 0, 0, 7); g.fill(); }
  const ten = c.gol ? avance(c.gol) : 0; cineticas(g, w, h, q.x, q.cy, Math.min(w, h) * (c.abre > 0 || c.iai > 0 ? .5 : .74 - ten * .2), c.abre > 0 || c.iai > 0 ? 110 : 70, T, CALMADO ? 0 : Math.floor(t * 9) % 5); g.fillStyle = T; g.beginPath(); g.ellipse(q.x, q.y, q.rx * 1.5, 11 * q.s, 0, 0, 7); g.fill();
  const hx = c.herido ? Math.sin(t * 70) * 9 * c.herido : 0, can = c.abre > 0 ? Math.sin(t * 10) * 2 : 0, ac = 1 + (c.gol ? ten * .1 : 0), ver = o => yokai(o, c.b.id, q.x + hx, q.y + can, q.s * ac, { t: c.iai > 0 ? t * .3 : t, w: c.w });
  if (c.fase === 'partido') { const e = Math.min(1, c.t / .9), dd = (1 - (1 - e) ** 3) * q.rx * 1.1; for (const l of [-1, 1]) { g.save(); g.translate(q.x, q.cy); g.rotate(c.ang); g.translate(l * dd * .6, l * dd * .3); g.beginPath(); g.rect(-2000, l < 0 ? -2000 : 0, 4000, 2000); g.clip(); g.rotate(-c.ang); g.translate(-q.x, -q.cy); g.globalAlpha = lim(2.6 - c.t * 2, 0, 1); ver(g); g.restore(); } g.globalAlpha = 1; if (c.t < .5) { g.save(); g.translate(q.x, q.cy); g.rotate(c.ang); B(g, -w - h, 0, 0, 0, w + h, 0, 26 * (1 - c.t * 2), neg ? W : R); g.restore(); } g.globalAlpha = lim(5 - c.t * 4, 0, 1); letra(g, '斬', w * .5 + Math.min(w * .34, 210), h * .27, Math.min(w, h) * .27, R, .08, lim(1.6 - c.t * 5, 1, 1.6), 1); g.globalAlpha = 1; }
  else ver(g);
  if (c.quema > 0) for (let i = 0; i < 5; i++) { const a = azar(i + Math.floor(t * 8)); C(g, [q.x + (a - .5) * q.rx * 2, q.cy + q.ry - i * 14, q.x + (a - .5) * q.rx * 2 + 9, q.cy + q.ry - 30 - i * 14, q.x + (a - .5) * q.rx * 2 - 9, q.cy + q.ry - 12 - i * 14], R, 2); }
  for (const m of c.mar) { const p = .5 + .5 * Math.sin(t * 14), a = Math.atan2(m.y2 - m.y1, m.x2 - m.x1); g.lineCap = 'round'; for (const [lw, co] of [[13, K], [7, W]]) { g.lineWidth = lw; g.strokeStyle = co; g.beginPath(); g.moveTo(m.x1, m.y1); g.lineTo(m.x2, m.y2); g.stroke(); } g.setLineDash([13, 13]); g.lineDashOffset = -t * 60; g.lineWidth = 5; g.strokeStyle = R; g.beginPath(); g.moveTo(m.x1, m.y1); g.lineTo(m.x2, m.y2); g.stroke(); g.setLineDash([]); for (const [x, y] of [[m.x1, m.y1], [m.x2, m.y2]]) O(g, x, y, 13 + p * 3, 13 + p * 3, W, 4); O(g, m.x1, m.y1, 6, 6, R, 0); O(g, m.x2, m.y2, 6, 6, R, 0); }
  for (const p of c.pr.slice().sort((a, b) => a.t / a.dur - b.t / b.dur)) { const o = enProy(p); if (p.l !== 'b' && o.u > .72) O(g, o.x, o.y, o.r * 1.35, o.r * 1.35, null, 4, 0, FR % 2 ? R : K); g.save(); g.translate(o.x, o.y); g.rotate(p.l === 'b' ? Math.sin(p.rot) * .3 : p.rot); if (p.l !== 'b') { g.fillStyle = W; g.beginPath(); g.arc(0, 0, o.r * 1.02, 0, 7); g.globalAlpha = .75; g.fill(); g.globalAlpha = 1; } proyectil(g, p.k, o.r); g.restore(); if (p.l === 'h' && p.hp === 1) { B(g, o.x - o.r, o.y + o.r * .3, o.x, o.y, o.x + o.r, o.y - o.r * .4, 5, R); } }
  for (const m of c.mit) { g.save(); g.translate(m.x, m.y); g.rotate(m.a + m.rot * .15); g.beginPath(); g.rect(-m.R, m.l < 0 ? -m.R : 0, m.R * 2, m.R); g.clip(); g.rotate(m.rot * .2 - m.a); m.f(g); g.restore(); }
  for (const p of c.got) { g.fillStyle = neg && p.col === K ? W : p.col; g.beginPath(); g.arc(p.x, p.y, p.r * (1 - p.t), 0, 7); g.fill(); }
  if (c.gol) dibujaGolpe(g, c.gol, w, h, t);
  for (const d of c.dedos.values()) estela(g, d, c.tot, c.q.al);
  for (const o of c.ono) { const k = o.t < .09 ? .5 + o.t / .09 * .75 : o.t < .16 ? 1.25 - (o.t - .09) / .07 * .25 : 1, al = lim((.75 - o.t) * 5, 0, 1), z = Math.min(w, 560) * .088 * o.s; g.globalAlpha = al; if (o.kana) letra(g, o.kana, o.x, o.y - z * .95, z * .62, neg ? W : K, o.r, k, 1, neg ? K : W); letra(g, o.txt, o.x, o.y, z, o.col, o.r, k, 1); g.globalAlpha = 1; }
  if (c.fase === 'remate') { const L = Math.min(w, h) * .46, p = (c.t * 1.3) % 1; g.save(); g.translate(q.x, q.cy); g.rotate(c.ang); g.lineCap = 'round'; for (const [lw, co] of [[17, K], [9, W]]) { g.lineWidth = lw; g.strokeStyle = co; g.beginPath(); g.moveTo(-L, 0); g.lineTo(L, 0); g.stroke(); } B(g, -L, 0, -L + L * p, 0, -L + 2 * L * p, 0, 12, R); O(g, -L + 2 * L * p, 0, 15, 15, R, 4); g.restore(); letra(g, '¡REMATA!', w / 2, h * .15, Math.min(w, 560) * .15, R, -.06, 1 + .05 * Math.sin(t * 12), 1); }
  g.restore();
  if (c.rojo > 0) { g.globalAlpha = c.rojo * .8; cineticas(g, w, h, w / 2, h / 2, Math.min(w, h) * .55, 60, R, 2); g.globalAlpha = 1; }
  if (c.intro <= 0) barras(g, w, h, t); if (c.intro > 0) entrada(g, w, h, t);
  if (c.fase === 'muerto') { g.fillStyle = K; const e = lim(c.t / 1.1, 0, 1); g.beginPath(); g.rect(0, 0, w, h); g.arc(w / 2, h / 2, Math.hypot(w, h) * .6 * (1 - e) + .1, 0, 7, true); g.fill('evenodd'); }
}
function letra(g, txt, x, y, s, col, r = 0, k = 1, borde = 1, cb = K) { g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); g.font = `${s}px "Dela Gothic One","Noto Sans JP",Impact,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (borde) { if (cb === K) { g.lineWidth = s * .3; g.strokeStyle = col === W ? K : W; g.strokeText(txt, 0, 0); if (col !== W) { g.lineWidth = s * .14; g.strokeStyle = K; g.strokeText(txt, 0, 0); } } else { g.lineWidth = s * .2; g.strokeStyle = cb; g.strokeText(txt, 0, 0); } } g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); }
function estela(g, d, t, al) { const p = d.pts.filter(p => t - p.t < .17); if (p.length < 2) return; for (const [ex, co] of [[7, K], [2.5, W]]) { g.beginPath(); const iz = [], de = []; for (let i = 0; i < p.length; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, v = i / (p.length - 1), an = (Math.sin(Math.min(1, v * 1.15) * Math.PI * .85) * 8 * al + ex) * (i ? 1 : .1), nx = -(b.y - a.y) / l * an, ny = (b.x - a.x) / l * an; iz.push([p[i].x + nx, p[i].y + ny]); de.unshift([p[i].x - nx, p[i].y - ny]); } iz.concat(de).forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.closePath(); g.fillStyle = co; g.fill(); } }
function dibujaGolpe(g, o, w, h, t) {
  const m = Math.min(w, h), u = avance(o), cerca = o.dur - o.t < .14, mal = o.estado === 'pronto';
  if (o.k !== 'd') { const r = m * .13, r2 = r + (1 - u) * m * .36; O(g, o.x, o.y, r, r, null, 13, 0, K); O(g, o.x, o.y, r, r, null, 6, 0, cerca ? R : W); O(g, o.x, o.y, r2, r2, null, 15, 0, K); O(g, o.x, o.y, r2, r2, null, 8, 0, mal ? '#8b8880' : cerca ? R : ACC); if (!o.estado) letra(g, cerca ? '¡YA!' : 'TOCA', o.x, o.y, r * (cerca ? .72 : .5), cerca ? R : W, 0, 1, 1); if (o.estado === 'bloqueo') O(g, o.x, o.y, r * .8, r * .8, null, 7, 0, W); }
  else { const L = m * .33; g.save(); g.translate(o.x, o.y); g.rotate(o.a); const fl = [-L, -13, L * .52, -17, L * .46, -44, L, 0, L * .46, 44, L * .52, 17, -L, 13]; P(g, fl, K, 16); P(g, fl, W, 5); g.save(); g.beginPath(); g.rect(-L - 9, -60, (2 * L + 18) * u, 120); g.clip(); P(g, fl, u > .7 ? R : ACC, 5); g.restore(); for (let i = 0; i < 3; i++) { const x = -L + ((t * 1.7 + i / 3) % 1) * L * 1.5; C(g, [x - 7, -8, x + 4, 0, x - 7, 8], null, 4, 1, K); } g.restore(); }
}
function barras(g, w, h, t) {
  const c = CB, b = c.b, an = Math.min(w * .82, 460), x = (w - an) / 2, y = 34; c.hv = c.hv == null ? b.hp : c.hv + (b.hp - c.hv) * .1; letraIz(g, c.e.n, x, y - 9, 19); P(g, [x, y, x + an, y - 2, x + an - 6, y + 17, x - 5, y + 16], K, 5); const f = (v, co) => { if (v <= 0) return; g.beginPath(); g.moveTo(x + 2, y + 3); g.lineTo(x + an * v - 3, y + 2); g.lineTo(x + an * v - 8, y + 13); g.lineTo(x - 2, y + 13); g.fillStyle = co; g.fill(); }; f(1, '#4a4640'); f(c.hv / b.hpm, W); f(b.hp / b.hpm, R);
  if (c.abre > 0) { const v = c.abre / c.abreM; g.fillStyle = K; g.fillRect(x, y + 23, an, 9); g.fillStyle = '#ffd27a'; g.fillRect(x + 2, y + 25, (an - 4) * v, 5); letra(g, '¡CORTA!', w / 2, y + 56, 30, R, -.04, 1 + .07 * Math.sin(t * 20)); } if (c.iai > 0) { g.fillStyle = W; g.fillRect(x, y + 23, an * c.iai / 3.2, 6); }
  if (c.comb > 2) letra(g, c.comb + ' tajos', w - 74, h - 30, 24, '#ffd27a', -.1); if (c.avisoT > 0 && c.aviso) { g.font = '600 18px "Klee One","Comic Sans MS",sans-serif'; const pa = c.aviso.split(' '), ls = ['']; for (const p of pa) { const z = ls[ls.length - 1]; if (g.measureText(z + p).width > Math.min(w * .8, 420)) ls.push(p + ' '); else ls[ls.length - 1] = z + p + ' '; } const W2 = Math.max(...ls.map(l => g.measureText(l).width)) + 34, H2 = ls.length * 24 + 20, X = w / 2 - W2 / 2, Y = h - H2 - 16; P(g, [X, Y, X + W2, Y, X + W2, Y + H2, X, Y + H2], W, 4); g.fillStyle = K; g.textAlign = 'center'; g.textBaseline = 'middle'; ls.forEach((l, i) => g.fillText(l.trim(), w / 2, Y + 22 + i * 24)); }
}
function letraIz(g, tx, x, y, s) { g.save(); g.font = `${s}px "Dela Gothic One",Impact,sans-serif`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = W; g.strokeText(tx, x, y + 3); g.fillStyle = K; g.fillText(tx, x, y + 3); g.restore(); }
/* Viñeta de entrada: los ojos del enemigo en una franja diagonal */
function entrada(g, w, h, t) {
  const c = CB, tt = c.tot, e = lim(tt / .2, 0, 1), sal = lim((.22 - c.intro) / .22, 0, 1), al = h * .34, y = h * .36, X = (1 - e) * w * 1.3 - sal * w * 1.4; g.save(); g.fillStyle = K; g.globalAlpha = .55 * (1 - sal); g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.translate(X, 0); const caja = () => { g.beginPath(); g.moveTo(-20, y + h * .05); g.lineTo(w + 20, y - h * .05); g.lineTo(w + 20, y + al - h * .03); g.lineTo(-20, y + al + h * .06); g.closePath(); };
  g.save(); caja(); g.fillStyle = W; g.fill(); g.clip(); cineticas(g, w, h, w * .5, y + al * .5, w * .2, 80, c.e.jefe ? R : K, Math.floor(t * 12)); const s = al / (c.e.jefe ? 88 : 78); yokai(g, c.b.id, w / 2, y + al * .5 - c.e.ojo * s, s, { t, w: .2 }); g.restore(); caja(); g.lineWidth = 9; g.strokeStyle = K; g.stroke(); g.restore();
  const X2 = -(1 - e) * w * 1.3 + sal * w * 1.4; letra(g, c.e.n.toUpperCase(), w / 2 + X2, y + al + h * .13, Math.min(w, 620) * lim(1.15 / c.e.n.length, .09, .2), R, -.05); letra(g, c.e.s, w / 2 + X2, y + al + h * .215, Math.min(w, 560) * .047, W, -.05); if (c.e.jefe) letra(g, 'GUARDIÁN', w / 2 - X2, y - h * .1, Math.min(w, 560) * .1, W, -.05);
}
