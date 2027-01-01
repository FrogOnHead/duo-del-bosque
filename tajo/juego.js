/* TAJO · juego: estado, exploración, objetos, refugio y pantallas. */
'use strict';
const $ = s => document.querySelector(s), CLAVE = 'tajo-partida';
let S, J = null, modo = 'portada', VW = 360, VH = 400, hudPend = true, espera = null, bloqueo = 0;
function nuevaPartida() {
  const ap = {}; for (const c of ['f', 's']) { const ks = Object.keys(EFECTOS).filter(k => EFECTOS[k].c === c), m = baraja([0, 1, 2, 3, 4, 5]); ks.forEach((k, i) => ap[k] = m[i]); }
  return { v: 1, apar: ap, sabe: {}, pistas: {}, arcon: [], eq: EQ_INICIAL(), bolsa: [], mon: 0, rec: 0, recSal: 0, bajadas: 0, muertes: 0, bes: {}, tumba: null, tut: {}, run: null, gano: 0, mudo: false, tienda: null };
}
try { S = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) {} if (!S || S.v !== 1) S = nuevaPartida();
const guarda = () => { S.run = J; try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) {} };
const pideHud = () => { hudPend = true; };

/* ---------- Suma del equipo ---------- */
function totales() {
  const q = { d: 10, cd: .15, al: 1, crit: 2.4, par: 0, hp: VIDA, def: 0, luz: 0, lmax: 0, vamp: 0, quema: 0, ultm: 0, mon: 0, ojo: 0, oido: 0, hilo: 0, cura: 0, hambre: 0, cdm: 0 };
  for (const g of Object.values(S.eq)) { if (!g) continue; const b = baseDe(g); if (g.tipo === 'arma') { q.d = danoDe(g); q.cd = b.cd; q.al = b.al; q.crit = b.crit; } else if (g.tipo === 'ropa') { q.hp += hpDe(g); q.def += defDe(g); } for (const o of [g.tipo === 'ropa' ? { luz: b.luz, cura: b.cura } : g.tipo === 'arma' ? { par: b.par, ultm: b.ultm } : b, ...g.af.map(a => AFIJOS[a]), g.mal ? MALES[g.mal] : {}]) for (const k in o) if (typeof o[k] === 'number' && !(g.tipo === 'arma' && o === b)) q[k] += o[k]; }
  q.cd = Math.max(.06, q.cd * (1 + q.cdm)); q.def = lim(q.def, -.2, .6); return q;
}
const luzMax = () => LUZ + totales().lmax;
const ganaMon = n => { n = Math.round(n * (1 + totales().mon)); J.mon += n; pideHud(); return n; };
const hpTope = () => { if (J) { J.hp = Math.min(J.hp, totales().hp); J.luz = Math.min(J.luz, luzMax()); } };

/* ---------- Textos de objetos ---------- */
const sabido = it => it.tipo !== 'obj' || S.sabe[it.ef];
const nombre = it => it.tipo === 'obj' ? (sabido(it) ? EFECTOS[it.ef].n : APAR[EFECTOS[it.ef].c][S.apar[it.ef]]) : nombreEq(it);
function detalle(it) {
  if (it.tipo === 'obj') { const e = EFECTOS[it.ef]; if (sabido(it)) return `<p>${e.t}</p>`; const p = S.pistas[it.ef]; return p ? `<p>Al olerlo de cerca, ${e.p}. Podría ser:</p><p class="marca">${p.map(k => EFECTOS[k].n).join(' · ')}</p>` : '<p>No sabes qué hace. Puedes probarlo, examinarlo gastando luz o llevarlo vivo al refugio para estudiarlo.</p>'; }
  const b = baseDe(it), a = S.eq[it.tipo], l = [], dif = (v, w) => a && a !== it ? ` <b class="${v >= w ? 'mas' : 'menos'}">(${v >= w ? '+' : '−'}${Math.abs(Math.round((v - w) * 10) / 10)})</b>` : '';
  if (it.tipo === 'arma') l.push(`Daño ${danoDe(it)}${dif(danoDe(it), a ? danoDe(a) : 0)}`, `Ritmo ${b.cd < .11 ? 'rapidísimo' : b.cd < .17 ? 'rápido' : b.cd < .25 ? 'medio' : 'lento'} · alcance ${b.al > 1.3 ? 'enorme' : b.al > 1.05 ? 'largo' : b.al < 1 ? 'corto' : 'normal'}`); if (it.tipo === 'ropa') l.push(`Vida +${hpDe(it)}${dif(hpDe(it), a ? hpDe(a) : 0)}`, `Defensa ${Math.round(defDe(it) * 100)} %${dif(Math.round(defDe(it) * 100), a ? Math.round(defDe(a) * 100) : 0)}`);
  if (it.vis) { for (const k of it.af) l.push('<span class="bien">' + AFIJOS[k].t + '</span>'); if (it.mal) l.push('<span class="mala">' + MALES[it.mal].t + '</span>'); } else l.push('<span class="marca">Esconde algo. Lo sabrás al ponértelo.</span>'); return `<p>${b.t}</p><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
}
const casilla = (it, at = '') => `<button class="casilla${it && it.tipo !== 'obj' ? ' c' + it.cal + (it.mal && it.vis ? ' maldita' : '') : ''}" ${at} ${it ? `aria-label="${nombre(it)}"` : 'disabled aria-label="Hueco vacío"'}>${it ? `<img src="${icono(it)}" alt="">${sabido(it) && it.vis !== false ? '' : '<i>?</i>'}` : ''}</button>`;

/* ---------- Hojas (viñetas de diálogo) ---------- */
let hojaViva = null;
function hoja(o) {
  hojaViva = o; const h = $('#hoja'); h.className = 'abierta ' + (o.cls || ''); h.innerHTML = `<div class="vin" role="dialog" aria-label="${o.t || ''}">${o.kana ? `<span class="kana" aria-hidden="true">${o.kana}</span>` : ''}${o.t ? `<h2>${o.t}</h2>` : ''}${o.h || ''}<div class="ops">${(o.ops || []).map((p, i) => `<button class="op ${p.cls || ''}" data-op="${i}" ${p.no ? 'disabled' : ''}><strong>${p.t}</strong>${p.d ? `<small>${p.d}</small>` : ''}</button>`).join('')}</div></div>`;
  h.querySelectorAll('[data-op]').forEach(b => b.onclick = () => { suena('giro'); o.ops[+b.dataset.op].f(); }); if (o.al) o.al(h); h.scrollTop = 0; const s = h.querySelector('.vin'); if (s) s.scrollTop = o.y || 0;
}
function cierra() { hojaViva = null; $('#hoja').className = ''; $('#hoja').innerHTML = ''; pideHud(); if (J && modo === 'explora') guarda(); }
let _avT = 0; function dice(t, dur = 2600) { const r = $('#rotulo'); r.textContent = t; r.className = 'ver'; clearTimeout(_avT); _avT = setTimeout(() => r.className = '', dur); }

/* ---------- Exploración ---------- */
function bajar() { S.bajadas++; J = { p: 0, hp: totales().hp, luz: luzMax(), mon: 0, pasos: 0, muertos: 0, iai: 0, hierro: 0, furia: 0, calma: 0, osc: 0 }; S.tienda = null; pisoNuevo(); }
function pisoNuevo() {
  J.p++; S.rec = Math.max(S.rec, J.p); const r = generaPiso(J.p); J.m = r.m; J.x = r.x; J.y = r.y; J.d = r.d; J.osc = 0; if (J.p > 1) { J.luz = Math.min(luzMax(), J.luz + 30); J.hp = Math.min(totales().hp, J.hp + 12); } camaraA(J.x, J.y, J.d, true); marcaVisto(J); ponModo('explora'); suena('baja'); guarda(); const z = zona(J.p), jf = jefeDe(J.p);
  hoja({ cls: 'capitulo', t: `Piso ${J.p}`, kana: '第' + J.p + '話', h: `<p class="lema">${z.n}</p><p>${jf ? 'El suelo tiembla. Un guardián duerme delante de la escalera.' : z.frase}</p>${J.p === 1 && S.bajadas < 3 ? '<p>Cada paso gasta aceite del farol. Busca la escalera (el torii), y allí decides: bajar más o volver con lo que lleves.</p>' : ''}${S.tumba && S.tumba.p === J.p ? '<p class="marca">Aquí caíste. Tu equipo sigue en algún rincón.</p>' : ''}`, ops: [{ t: 'Adelante', cls: 'fuerte', f: cierra }] });
}
const celda = (x, y) => y * J.m.w + x, bichoEn = (x, y) => J.m.bich.find(b => b.x === x && b.y === y);
function accion(a) {
  if (modo !== 'explora' || hojaViva || bloqueo) return; if (cam.t < .8) { espera = a; return; } espera = null;
  if (a === 'l' || a === 'r') { J.d = (J.d + (a === 'r' ? 1 : 3)) % 4; camaraA(J.x, J.y, J.d, false, .19); suena('giro'); marcaVisto(J); pideHud(); return; }
  const d = a === 'f' ? J.d : (J.d + 2) % 4, x = J.x + DX[d], y = J.y + DY[d]; if (J.m.g[celda(x, y)]) { cam.golpe = 1; suena('pared'); return; }
  const b = bichoEn(x, y); if (b) { encara(b); return; } J.x = x; J.y = y; camaraA(x, y, J.d, false, .23); suena('paso'); paso();
}
function paso() {
  const q = totales(); J.pasos++; J.luz = Math.max(0, J.luz - (1 + q.luz)); marcaVisto(J); if (q.hambre && J.pasos % q.hambre === 0) J.hp = Math.max(1, J.hp - 1); if (J.luz > 0 && J.luz < 20 && J.luz + 1 + q.luz >= 20) { dice('El farol parpadea. Queda poca luz.'); suena('mal'); } pideHud();
  const k = celda(J.x, J.y), c = J.m.cosas[k]; if (c && c.t === 'trampa' && !c.usada) { c.usada = c.vista = 1; const d = Math.round(9 + J.p * 2.5); J.hp -= d; cam.golpe = 1; suena('golpe'); vibra(80); destello(); dice(`¡Pinchos! −${d} de vida.`); if (J.hp <= 0) { muere('una trampa'); return; } }
  if (J.luz <= 0) { J.osc++; if (J.osc === 1) { dice('Oscuridad total. Algo respira a tu lado.', 3500); suena('mal'); } else if (J.osc > 3 && Math.random() < .24) { J.osc = 0; encara({ ...nuevoBicho('sombra', k, J.m.w, J.p), suelta: 1 }, true); return; } } else J.osc = 0;
  for (const b of J.m.bich) { if (BICHOS[b.id].jefe) continue; if (b.quieto > 0) { b.quieto--; continue; } const d = distancias(J.m, celda(b.x, b.y))[k]; if (d <= (b.des ? 7 : 4)) { if (!b.des && d <= 4) b.des = 1; if (Math.random() < .62 || b.furia) { const D = distancias(J.m, k), op = [0, 1, 2, 3].filter(e => D[celda(b.x + DX[e], b.y + DY[e])] === D[celda(b.x, b.y)] - 1); if (!op.length) continue; const e = uno(op), x = b.x + DX[e], y = b.y + DY[e]; if (x === J.x && y === J.y) { encara(b); return; } if (!bichoEn(x, y)) { b.x = x; b.y = y; } } } }
  if (c && c.t !== 'trampa') { bloqueo = 1; setTimeout(() => { bloqueo = 0; if (modo === 'explora' && !hojaViva) pisa(c, k); }, 230); } else guarda();
}
function encara(b, aqui) {
  if (!aqui) { const e = [0, 1, 2, 3].find(e => J.x + DX[e] === b.x && J.y + DY[e] === b.y); if (e != null && e !== J.d) { J.d = e; camaraA(J.x, J.y, J.d, false, .2); } } guarda(); bloqueo = 1; setTimeout(() => { bloqueo = 0; if (!J) return; ponModo('combate'); empiezaCombate(b, r => finCombate(b, r)); }, 210);
}
function destello() { const v = $('#vineta'); v.classList.remove('dano'); void v.offsetWidth; v.classList.add('dano'); }
function finCombate(b, r) {
  if (r === 'muerto') { muere(BICHOS[b.id].n); return; } ponModo('explora'); J.hierro = J.hierro || 0; const e = BICHOS[b.id], q = totales(); S.bes[b.id].n++; J.muertos++; J.m.bich = J.m.bich.filter(x => x !== b); const n = ganaMon(e.mon + ri(0, 3) + J.p); if (q.cura) J.hp = Math.min(q.hp, J.hp + q.cura); suena('moneda');
  if (b.cofre != null) { abreCofre(b.cofre, .35); return; } if (e.jefe) { J.hp = Math.min(q.hp, J.hp + 30); J.luz = Math.min(luzMax(), J.luz + 25); const g = creaEquipo(J.p + 1, .45), sig = () => halla(g, `El guardián ha caído. +${n} mon, +30 de vida y +25 de luz. Y dejó esto:`, () => pisa(J.m.cosas[celda(b.x, b.y)], celda(b.x, b.y), 1)); if (b.id === 'caligrafa' && !S.gano) { S.gano = 1; hoja({ cls: 'capitulo', t: 'Fin… ¿o no?', kana: '完', h: '<p class="lema">Has cortado la mano que dibujaba la mazmorra.</p><p>La tinta se derrama y abre un hueco más hondo. Nadie ha vuelto de ahí: el abismo no tiene último piso.</p>', ops: [{ t: 'Recoger el botín', cls: 'fuerte', f: sig }] }); suena('hallazgo'); return; } sig(); return; }
  if (b.id === 'farol' || b.id === 'sombra') { const l = b.id === 'farol' ? 12 : 30; J.luz = Math.min(luzMax(), J.luz + l); dice(`+${n} mon y +${l} de luz.`); } else if (Math.random() < .2) { const it = { tipo: 'obj', ef: efectoAzar() }; halla(it, `+${n} mon. ${e.n} llevaba algo encima:`); return; } else dice(`+${n} mon.`); pideHud(); guarda();
}
function huye(gratis) { const c = CB; if (!c || c.fase !== 'pelea') return; if (!gratis) { const d = Math.round(totales().hp * .12); J.hp -= d; J.luz = Math.max(0, J.luz - 6); if (J.hp <= 0) { J.hp = 1; } dice(`Escapas. −${d} de vida y −6 de luz.`); } else dice('Te esfumas entre la tinta.'); c.b.quieto = 4; CB = null; ponModo('explora'); const d = (J.d + 2) % 4, x = J.x + DX[d], y = J.y + DY[d]; if (!J.m.g[celda(x, y)] && !bichoEn(x, y)) { J.x = x; J.y = y; camaraA(x, y, J.d, false, .25); } suena('paso'); guarda(); }

/* ---------- Lo que hay en cada casilla ---------- */
function quita(k) { delete J.m.cosas[k]; }
function pisa(c, k, dejado) {
  if (!c) { guarda(); return; } const q = totales();
  if (c.t === 'aceite') { quita(k); J.luz = Math.min(luzMax(), J.luz + 30); dice('Aceite para el farol: +30 de luz.'); suena('cura'); pideHud(); guarda(); }
  else if (c.t === 'monedas') { quita(k); dice(`+${ganaMon(c.n)} mon.`); suena('moneda'); guarda(); }
  else if (c.t === 'objeto') halla({ tipo: 'obj', ef: c.ef }, c.it ? '' : 'Algo brilla en el suelo.', null, k); else if (c.t === 'equipo') halla(c.g, 'Alguien lo dejó aquí clavado.', null, k);
  else if (c.t === 'cofre') { const ruido = c.ruido ?? (c.ruido = c.vivo || Math.random() < .25); hoja({ t: 'Un cofre', kana: '箱', h: `<p>${ruido ? 'Juraría que acaba de respirar.' : 'Polvo de años. Nadie lo ha tocado.'}</p>`, ops: [{ t: 'Abrirlo', cls: 'fuerte', f() { cierra(); if (c.vivo) { const b = { ...nuevoBicho('cofre', k, J.m.w, J.p), cofre: k }; encara(b, true); } else abreCofre(k, .08); } }, { t: 'Dejarlo en paz', f: cierra }] }); }
  else if (c.t === 'tumba') { const l = c.l.slice(), sig = () => { const g = l.shift(); if (!g) { quita(k); S.tumba = null; cierra(); return; } halla(g, 'Tu antiguo equipo. Seguía esperándote.', sig); }; sig(); }
  else if (c.t === 'altar') { if (c.usado) return; const fin = t => { c.usado = 1; cierra(); dice(t); pideHud(); guarda(); }, des = S.bolsa.filter(i => !sabido(i)).length; hoja({ t: 'Jizo del camino', kana: '祈', h: '<p>Una estatua de piedra con un babero rojo. Solo atiende una petición.</p>', ops: [{ t: 'Pedir salud', d: '+35 de vida', f() { J.hp = Math.min(q.hp, J.hp + 35); suena('cura'); fin('La piedra está tibia. +35 de vida.'); } }, { t: 'Pedir luz', d: '+35 de luz', f() { J.luz = Math.min(luzMax(), J.luz + 35); suena('cura'); fin('La llama crece. +35 de luz.'); } }, { t: 'Pedir saber', d: des ? 'Revela los objetos desconocidos que llevas' : 'No llevas nada desconocido', no: !des, f() { S.bolsa.forEach(i => { if (i.tipo === 'obj') S.sabe[i.ef] = 1; }); suena('hallazgo'); fin('Ahora sabes lo que llevas en la mochila.'); } }, { t: 'Ofrecer sangre', d: 'Pierdes 30 de vida, recibes una pieza de calidad', no: J.hp <= 30, f() { J.hp -= 30; c.usado = 1; suena('mal'); halla(creaEquipo(J.p + 1, .5), 'La estatua abre la mano.'); pideHud(); } }, { t: 'Seguir de largo', f: cierra }] }); }
  else if (c.t === 'tienda') tienda(c.of, () => J.mon, n => { J.mon -= n; }, 'Tanuki ambulante', '«Lo mío siempre funciona. Casi siempre.»', true);
  else if (c.t === 'escalera') { const ab = J.m.g.filter(v => !v).length, v = Math.round(J.m.g.reduce((a, g, i) => a + (!g && J.m.vis[i] ? 1 : 0), 0) / ab * 100), sg = J.p + 1, jf = jefeDe(sg); hoja({ t: 'La escalera', kana: '階', h: `<p>Has visto el ${v} % del piso ${J.p}. Te quedan <b>${Math.ceil(J.hp)}</b> de vida y <b>${Math.ceil(J.luz)}</b> de luz. Llevas <b>${J.mon}</b> mon${S.bolsa.length ? ` y ${S.bolsa.length} ${S.bolsa.length === 1 ? 'cosa' : 'cosas'} en la mochila` : ''}.</p>`, ops: [{ t: `Bajar al piso ${sg}`, d: jf ? 'Hay un guardián. Pega muy fuerte y suelta muy bueno.' : sg % 3 === 1 ? 'Zona nueva: otros yokais y mejor equipo. +30 de luz.' : 'Enemigos más duros, mejor equipo. +30 de luz.', cls: 'fuerte', f() { cierra(); pisoNuevo(); } }, { t: 'Retirarme al refugio', d: 'Te quedas con todo y estudias lo desconocido', f: vuelve }, { t: 'Seguir explorando', d: dejado ? '' : 'La escalera no se va a mover', f: cierra }] }); }
}
function abreCofre(k, ex) { quita(k); suena('cofre'); const r = Math.random(); if (r < .68) { const g = creaEquipo(J.p, ex + .1); J.m.cosas[k] = { t: 'equipo', g }; halla(g, 'Dentro del cofre:', null, k); } else { const n = ganaMon(8 + J.p * 3); const ef = efectoAzar(); J.m.cosas[k] = { t: 'objeto', ef }; halla({ tipo: 'obj', ef }, `+${n} mon y algo más al fondo:`, null, k); } }
const aBolsa = it => { if (S.bolsa.length >= HUECOS) return false; S.bolsa.push(it); return true; };
/* Encontrar algo: k = casilla donde se queda si no lo coges */
function halla(it, txt, luego, k) {
  suena('hallazgo'); const sig = () => { if (k != null) quita(k); luego ? luego() : cierra(); pideHud(); }, llena = S.bolsa.length >= HUECOS;
  const ops = []; if (it.tipo !== 'obj') ops.push({ t: 'Ponérmelo ya', d: S.eq[it.tipo] ? (llena ? 'Se pierde lo que llevas puesto: ' : 'Guardas en la mochila: ') + nombre(S.eq[it.tipo]) : '', cls: 'fuerte', f() { const a = S.eq[it.tipo]; S.eq[it.tipo] = it; revela(it); if (a && a.base !== 'kimono' && a.g !== 1) aBolsa(a); hpTope(); sig(); } });
  ops.push({ t: llena ? 'Cambiar por algo de la mochila' : 'A la mochila', d: `${S.bolsa.length} de ${HUECOS} huecos`, cls: it.tipo === 'obj' ? 'fuerte' : '', f() { if (aBolsa(it)) sig(); else cambia(it, sig, () => halla(it, txt, luego, k)); } }); if (it.tipo === 'obj') ops.push({ t: 'Usarlo ahora', f() { if (k != null) quita(k); cierra(); usa(it); if (luego && !hojaViva) luego(); } }); ops.push({ t: 'Dejarlo', f() { if (luego) luego(); else cierra(); } });
  hoja({ t: nombre(it), h: `<p class="tenue">${txt || ''}</p><div class="ficha">${casilla(it, 'tabindex="-1"')}<div>${detalle(it)}</div></div>`, ops });
}
function cambia(it, sig, atras) { hoja({ t: 'Mochila llena', h: `<p>¿Qué dejas aquí para llevarte <b>${nombre(it)}</b>?</p>`, ops: S.bolsa.map((b, i) => ({ t: nombre(b), f() { S.bolsa[i] = it; sig(); } })).concat({ t: 'Volver', f: atras }) }); }
const revela = g => { if (!g.vis) { g.vis = true; dice(g.mal ? 'Estaba maldita… ' + MALES[g.mal].t.replace('MALDITA: ', '') : 'Despierta: ' + g.af.map(a => AFIJOS[a].t).join('. '), 4200); if (g.mal) suena('mal'); } };
function tienda(of, dinero, paga, t, frase, aceite) {
  const ve = () => tienda(of, dinero, paga, t, frase, aceite), ops = of.map(o => ({ t: nombre(o.it) + (o.v ? '' : ` · ${o.$} mon`), d: o.v ? 'Vendido' : o.it.tipo === 'obj' ? (sabido(o.it) ? EFECTOS[o.it.ef].t : 'Ni él sabe qué hace') : detalle(o.it).replace(/<\/li>/g, '. ').replace(/<\/p>/g, ' ').replace(/<[^>]+>/g, ''), no: o.v || dinero() < o.$ || S.bolsa.length >= HUECOS, f() { paga(o.$); o.v = 1; S.bolsa.push(o.it); suena('moneda'); pideHud(); ve(); } })); if (aceite) ops.push({ t: `Rellenar el farol · ${10 + J.p} mon`, d: '+35 de luz', no: dinero() < 10 + J.p || J.luz >= luzMax(), f() { paga(10 + J.p); J.luz = Math.min(luzMax(), J.luz + 35); suena('cura'); pideHud(); ve(); } });
  ops.push({ t: 'Nada más', f: aceite ? cierra : verRefugio }); hoja({ t, kana: '店', h: `<p>${frase}</p><p>Tienes <b>${dinero()}</b> mon. Mochila: ${S.bolsa.length} de ${HUECOS}.</p>`, ops });
}

/* ---------- Usar objetos ---------- */
function usa(it) {
  const nuevo = !S.sabe[it.ef], e = EFECTOS[it.ef], i = S.bolsa.indexOf(it); if (i >= 0) S.bolsa.splice(i, 1); S.sabe[it.ef] = 1; const c = CB, q = totales(), r = t => { if (CB) avisa((nuevo ? `Era ${e.n}. ` : '') + t, 2.4); else dice((nuevo ? `Era ${e.n}. ` : '') + t, 3600); }, lanz = !nuevo; if (nuevo) suena('hallazgo');
  const dana = (n, t) => { const b = c.b, k = cuerpo(VW, VH); pega(n / c.furia, k.x, k.cy); gotas(k.x, k.cy, 40, R, 1.4); c.sac = 1; suena('bomba'); r(t); void b; };
  switch (it.ef) {
    case 'cura': J.hp = Math.min(q.hp, J.hp + 45); suena('cura'); r('+45 de vida.'); break; case 'aceite': J.luz = Math.min(luzMax(), J.luz + 40); suena('cura'); r('+40 de luz.'); break;
    case 'veneno': if (c && lanz) dana(c.b.hpm / (c.e.jefe ? 7 : 3) / (c.abre > 0 || c.iai > 0 ? 1 : .18), '¡Frasco a la cara!'); else { J.hp -= 20; suena('mal'); destello(); if (J.hp <= 0) J.hp = 1; r('−20 de vida. La próxima vez, lánzalo.'); } break;
    case 'furia': if (c) c.furia = 1.6; else J.furia = 1; r('Te arde la sangre.'); break; case 'hierro': J.hierro = 4; r('Tu piel se endurece.'); break;
    case 'humo': if (c) { huye(true); if (nuevo) r('Escapas en una nube negra.'); } else { J.luz = Math.max(0, J.luz - 15); r('El farol se mancha. −15 de luz.'); } break;
    case 'mapa': J.m.vis.fill(1); r('Ves el piso entero.'); break; case 'salto': { if (c) { CB = null; c.b.quieto = 3; ponModo('explora'); } const l = J.m.g.map((g, k) => k).filter(k => !J.m.g[k] && !J.m.cosas[k] && !bichoEn(k % J.m.w, Math.floor(k / J.m.w))), s = l.filter(k => !J.m.vis[k]), k = uno(s.length ? s : l); J.x = k % J.m.w; J.y = Math.floor(k / J.m.w); J.d = [0, 1, 2, 3].find(d => !J.m.g[celda(J.x + DX[d], J.y + DY[d])]); camaraA(J.x, J.y, J.d, true); marcaVisto(J); dice((nuevo ? `Era ${e.n}. ` : '') + 'Apareces en otro rincón.'); break; }
    case 'vuelta': if (c) CB = null; vuelve(); return; case 'gong': { suena('gong'); J.m.bich.forEach(b => { if (!BICHOS[b.id].jefe) { b.des = 1; b.furia = 1; } }); const n = ganaMon(15 + J.p * 4); r(`Todo el piso te ha oído. +${n} mon.`); break; }
    case 'fuego': if (c) dana((45 + J.p * 16) / (c.abre > 0 || c.iai > 0 ? 1 : .18), '¡Todo arde!'); else { J.hp = Math.max(1, J.hp - 10); suena('mal'); destello(); r('Te quemas. −10 de vida.'); } break; case 'tiempo': if (c) c.lento = .62; else J.calma = 1; r('El mundo se vuelve lento.'); break;
  } pideHud(); if (modo === 'explora') guarda();
}
function examina(it) { const e = EFECTOS[it.ef]; J.luz = Math.max(0, J.luz - 8); S.pistas[it.ef] = baraja([it.ef, ...baraja(Object.keys(EFECTOS).filter(k => k !== it.ef && EFECTOS[k].c === e.c && !S.sabe[k])).slice(0, 2)]); if (S.pistas[it.ef].length === 1) S.sabe[it.ef] = 1; pideHud(); }

/* ---------- Mochila ---------- */
function mochila(sel, donde, y) {
  const enRef = modo === 'refugio', it = sel == null ? null : donde === 'eq' ? S.eq[sel] : donde === 'arcon' ? S.arcon[sel] : S.bolsa[sel], ve = (s, d) => { const v = $('#hoja .vin'); mochila(s, d, v ? v.scrollTop : 0); }, ops = [], q = totales();
  const mete = g => enRef && S.bolsa.length >= HUECOS ? S.arcon.length < HUECOS_ARCON && S.arcon.push(g) : aBolsa(g);
  if (it) {
    if (it.tipo === 'obj') { if (!enRef) { ops.push({ t: 'Usar', cls: 'fuerte', f() { cierra(); usa(it); } }); if (!sabido(it)) ops.push({ t: 'Examinar', d: S.pistas[it.ef] ? 'Ya lo has examinado' : 'Gasta 8 de luz y te da una pista', no: S.pistas[it.ef] || J.luz < 8, f() { examina(it); ve(sel, donde); } }); } }
    else if (donde !== 'eq') ops.push({ t: 'Ponérmelo', cls: 'fuerte', f() { const a = S.eq[it.tipo], l = donde === 'arcon' ? S.arcon : S.bolsa; l.splice(sel, 1); S.eq[it.tipo] = it; if (a && a.g !== 1 && a.g !== 2) l.push(a); revela(it); hpTope(); suena('tajo'); ve(it.tipo, 'eq'); } });
    if (donde === 'eq' && it.g !== 1 && it.g !== 2) ops.push({ t: 'Quitármelo', f() { if (!mete(it)) { dice('No te cabe en la mochila.'); return; } S.eq[it.tipo] = EQ_INICIAL()[it.tipo]; hpTope(); ve(); } });
    if (enRef && donde === 'bolsa') ops.push({ t: 'Guardar en el arcón', no: S.arcon.length >= HUECOS_ARCON, f() { S.arcon.push(S.bolsa.splice(sel, 1)[0]); ve(); } }); if (enRef && donde === 'arcon') ops.push({ t: 'Llevármelo', no: S.bolsa.length >= HUECOS, f() { S.bolsa.push(S.arcon.splice(sel, 1)[0]); ve(); } });
    if (donde !== 'eq') { const $$ = it.tipo === 'obj' ? 4 : 6 + it.niv * 3 + it.cal * 5; ops.push(enRef ? { t: `Vender por ${$$} mon`, f() { (donde === 'arcon' ? S.arcon : S.bolsa).splice(sel, 1); S.mon += $$; suena('moneda'); ve(); } } : { t: 'Tirar', f() { S.bolsa.splice(sel, 1); ve(); } }); }
  }
  if (!enRef && !it) ops.push({ t: S.mudo ? 'Activar sonido' : 'Silenciar', f() { $('#mudo').onclick(); ve(); } });
  ops.push({ t: enRef ? 'Volver' : 'Cerrar', f() { enRef ? verRefugio() : cierra(); } }); const fila = (l, n, d) => Array.from({ length: n }, (_, i) => casilla(l[i], `data-d="${d}" data-i="${i}" aria-pressed="${donde === d && sel === i}"`)).join('');
  hoja({ cls: 'alta', t: enRef ? 'Equipo y arcón' : 'Mochila', kana: '袋', y, h: `<div class="puesto">${['arma', 'ropa', 'talis'].map((k, i) => `<div><span>${['Arma', 'Ropa', 'Talismán'][i]}</span>${casilla(S.eq[k], `data-d="eq" data-i="${k}" aria-pressed="${donde === 'eq' && sel === k}"`)}</div>`).join('')}<p>Daño <b>${q.d}</b><br>Vida <b>${q.hp}</b><br>Defensa <b>${Math.round(q.def * 100)} %</b><br>Luz <b>${luzMax()}</b></p></div><h3>Mochila</h3><div class="rejilla">${fila(S.bolsa, HUECOS, 'bolsa')}</div>${enRef ? `<h3>Arcón</h3><div class="rejilla">${fila(S.arcon, Math.max(8, Math.ceil(S.arcon.length / 4) * 4), 'arcon')}</div>` : ''}<div class="elegido">${it ? `<h3>${nombre(it)}</h3>${detalle(it)}` : '<p class="tenue">Toca algo para ver qué es.</p>'}</div>`, ops, al(h) { h.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const d = b.dataset.d; ve(d === 'eq' ? b.dataset.i : +b.dataset.i, d); }); } });
}
/* ---------- Cuaderno ---------- */
const _ret = {}; function retrato(id) { if (_ret[id]) return _ret[id]; const c = document.createElement('canvas'); c.width = 200; c.height = 200; const g = c.getContext('2d'); g.fillStyle = W; g.fillRect(0, 0, 200, 200); const a = ACC; ACC = R; yokai(g, id, 100, 188, .74, { t: 1, w: .1 }); ACC = a; return _ret[id] = c.toDataURL(); }
function cuaderno(atras) {
  const ef = Object.keys(EFECTOS), yo = Object.keys(BICHOS), n = ef.filter(k => S.sabe[k]).length, m = yo.filter(k => S.bes[k]).length;
  hoja({ cls: 'alta', t: 'Cuaderno', kana: '記', h: `<p>Lo que aprendes se queda contigo aunque mueras.</p><h3>Objetos: ${n} de ${ef.length}</h3><div class="saber">${ef.sort((a, b) => !!S.sabe[b] - !!S.sabe[a]).map(k => { const it = { tipo: 'obj', ef: k }; return S.sabe[k] ? `<div><img src="${icono(it)}" alt=""><p><b>${EFECTOS[k].n}</b> (${APAR[EFECTOS[k].c][S.apar[k]].toLowerCase()}). ${EFECTOS[k].t}</p></div>` : ''; }).join('')}${n < ef.length ? `<p class="tenue">Te faltan ${ef.length - n} por descubrir.</p>` : ''}</div><h3>Yokais: ${m} de ${yo.length}</h3><div class="besti">${yo.map(k => S.bes[k] ? `<figure><img src="${retrato(k)}" alt=""><figcaption><b>${BICHOS[k].n}</b> ×${S.bes[k].n}<br>${BICHOS[k].pista}</figcaption></figure>` : '<figure class="nose"><span>?</span><figcaption>Sin encontrar</figcaption></figure>').join('')}</div>`, ops: [{ t: 'Cerrar', f: atras || cierra }] });
}

/* ---------- Final de la bajada ---------- */
const perdible = g => g && g.g !== 1 && g.g !== 2;
function muere(por) {
  const l = Object.values(S.eq).filter(perdible), p = J.p, inf = { ...J }; S.muertes++; if (l.length) S.tumba = { p, l }; const perd = l.map(nombre).concat(S.bolsa.map(nombre)); S.eq = EQ_INICIAL(); S.bolsa = []; J = null; CB = null; guarda(); ponModo('refugio'); suena('muere');
  hoja({ cls: 'fin', t: 'Has caído', kana: '死', h: `<p class="lema">${por === 'una trampa' ? 'Una trampa' : por} pudo contigo en el piso ${p}.</p>${cuenta(inf)}${perd.length ? `<p>Pierdes: ${perd.join(', ')}${inf.mon ? ` y ${inf.mon} mon` : ''}.</p>` : inf.mon ? `<p>Pierdes ${inf.mon} mon.</p>` : ''}${l.length ? `<p class="marca">Lo que llevabas puesto te espera en el piso ${p}. Si llegas, es tuyo otra vez.</p>` : ''}<p>Conservas el cuaderno, el arcón y tus mon del refugio.</p>`, ops: [{ t: 'Bajar otra vez', cls: 'fuerte', f: bajar }, { t: 'Ir al refugio', f: verRefugio }] });
}
const cuenta = i => `<dl><div><dt>Pasos</dt><dd>${i.pasos}</dd></div><div><dt>Yokais</dt><dd>${i.muertos}</dd></div><div><dt>Paradas</dt><dd>${i.paradas || 0}</dd></div><div><dt>Mejor racha</dt><dd>${i.mejor || 0}</dd></div></dl>`;
function vuelve() {
  const nuevos = [...new Set(S.bolsa.filter(i => !sabido(i)).map(i => i.ef))]; nuevos.forEach(k => S.sabe[k] = 1); S.bolsa.concat(Object.values(S.eq)).forEach(g => { if (g && g.tipo !== 'obj') g.vis = true; }); const i = { ...J }, rec = i.p > S.recSal; S.recSal = Math.max(S.recSal, i.p); S.mon += i.mon; J = null; CB = null; S.tienda = ofertas(Math.max(1, S.recSal), false).concat(ofertas(1, false)[0]); guarda(); ponModo('refugio'); suena('hallazgo');
  hoja({ cls: 'fin vivo', t: 'De vuelta, y entero', kana: '帰', h: `<p class="lema">Sales del piso ${i.p}${rec ? '. Tu retirada más profunda.' : '.'}</p>${cuenta(i)}<p>Traes <b>${i.mon}</b> mon${S.bolsa.length ? ` y ${S.bolsa.length} ${S.bolsa.length === 1 ? 'cosa' : 'cosas'} en la mochila` : ''}.</p>${nuevos.length ? `<p>Con calma y buena luz, estudias lo que no conocías:</p><ul>${nuevos.map(k => `<li><b>${EFECTOS[k].n}</b>: ${EFECTOS[k].t}</li>`).join('')}</ul>` : ''}`, ops: [{ t: 'Al refugio', cls: 'fuerte', f: verRefugio }] });
}
function verRefugio() {
  J = null; ponModo('refugio'); if (!S.tienda) S.tienda = ofertas(Math.max(1, S.recSal), false); guarda(); hoja({ cls: 'refugio', t: 'Refugio', kana: '庵', h: `<p>Piso más hondo: <b>${S.rec || '—'}</b>. Retirada más honda: <b>${S.recSal || '—'}</b>. Tienes <b>${S.mon}</b> mon.</p>${S.tumba ? `<p class="marca">Tu equipo perdido está en el piso ${S.tumba.p}.</p>` : ''}`, ops: [{ t: 'Bajar a la mazmorra', d: `Llevas ${nombre(S.eq.arma)}${S.bolsa.length ? ` y ${S.bolsa.length} en la mochila` : ''}`, cls: 'fuerte', f: bajar }, { t: 'Equipo y arcón', d: `${S.arcon.length} ${S.arcon.length === 1 ? 'pieza guardada' : 'piezas guardadas'}. Lo del arcón no se pierde al morir`, f: () => mochila() }, { t: 'Herborista', d: 'Vende frascos y sellos', f: () => tienda(S.tienda, () => S.mon, n => { S.mon -= n; guarda(); }, 'Herborista', '«Recién traído del pozo. No preguntes cómo.»') }, { t: 'Cuaderno', d: `${Object.keys(S.sabe).length} de ${Object.keys(EFECTOS).length} objetos descubiertos`, f: () => cuaderno(verRefugio) }, { t: 'Empezar de cero', d: 'Borra la partida', cls: 'flojo', f: borrar }] });
}
function borrar() { hoja({ t: '¿Empezar de cero?', h: '<p>Se borran el arcón, el cuaderno, los mon y los récords. No se puede deshacer.</p>', ops: [{ t: 'No, me lo quedo', cls: 'fuerte', f: verRefugio }, { t: 'Borrar todo', f() { S = nuevaPartida(); for (const k in _ico) delete _ico[k]; verRefugio(); } }] }); }

/* ---------- Interfaz ---------- */
function ponModo(m) { modo = m; document.body.dataset.modo = m; if (m === 'explora' || m === 'combate') document.documentElement.style.setProperty('--acc', zona(J ? J.p : 1).acc); else document.documentElement.style.setProperty('--acc', R); pideHud(); }
function hud() {
  hudPend = false; $('#mudo').setAttribute('aria-pressed', S.mudo); $('#mudo').textContent = S.mudo ? 'Sonido: no' : 'Sonido: sí'; if (!J) return; const q = totales(), L = luzMax(); $('#piso').textContent = 'Piso ' + J.p; $('#vida i').style.width = lim(J.hp / q.hp * 100, 0, 100) + '%'; $('#vida b').textContent = `${Math.ceil(J.hp)}/${q.hp}`; $('#luz i').style.width = lim(J.luz / L * 100, 0, 100) + '%'; $('#luz b').textContent = `${Math.ceil(J.luz)}/${L}`; $('#luz').classList.toggle('poca', J.luz < 20); $('#mon').textContent = J.mon + ' mon'; $('#nbolsa').textContent = `${S.bolsa.length}/${HUECOS}`;
  if (modo === 'explora') dibujaMapa($('#mapa'), J); if (modo === 'combate') { const l = S.bolsa.filter(i => i.tipo === 'obj'); $('#cinto').innerHTML = l.length ? l.map((it, i) => `<button class="casilla" data-u="${i}" aria-label="Usar ${nombre(it)}"><img src="${icono(it)}" alt="">${sabido(it) ? '' : '<i>?</i>'}<span>${sabido(it) && EFECTOS[it.ef].c === 'f' ? nombre(it).split(' ')[0] : nombre(it).split(' ').pop()}</span></button>`).join('') : '<p class="tenue">Sin objetos en la mochila</p>'; $('#cinto').querySelectorAll('[data-u]').forEach(b => b.onclick = () => { if (CB && CB.fase === 'pelea' && CB.intro <= 0) usa(l[+b.dataset.u]); }); $('#iaido').disabled = J.iai < 100; $('#iaido i').style.height = J.iai + '%'; }
}
const lz = $('#lienzo'), G = lz.getContext('2d'); function mide() { const r = lz.parentElement.getBoundingClientRect(), D = Math.min(2, devicePixelRatio || 1); VW = Math.max(50, r.width); VH = Math.max(50, r.height); lz.width = Math.round(VW * D); lz.height = Math.round(VH * D); if (TR.dpr !== D) haceTramas(D); _fk = ''; pideHud(); }
const pos = e => { const r = lz.getBoundingClientRect(); return [(e.clientX - r.left) * VW / r.width, (e.clientY - r.top) * VH / r.height]; }; let gesto = null;
lz.addEventListener('pointerdown', e => { e.preventDefault(); despiertaAudio(); const [x, y] = pos(e); try { lz.setPointerCapture(e.pointerId); } catch (_) {} if (modo === 'combate') toca(e.pointerId, x, y); else if (modo === 'explora') gesto = { x, y, id: e.pointerId }; });
lz.addEventListener('pointermove', e => { if (modo !== 'combate') return; const l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const v of l.length ? [l[l.length - 1]] : [e]) arrastra(e.pointerId, ...pos(v)); });
const fuera = e => { if (modo === 'combate') suelta(e.pointerId); else if (modo === 'explora' && gesto && gesto.id === e.pointerId && e.type === 'pointerup') { const [x, y] = pos(e), dx = x - gesto.x, dy = y - gesto.y; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) accion(dx < 0 ? 'r' : 'l'); else if (Math.abs(dy) > 40) accion(dy < 0 ? 'f' : 'b'); else accion(x < VW * .25 ? 'l' : x > VW * .75 ? 'r' : 'f'); } gesto = null; }; lz.addEventListener('pointerup', fuera); lz.addEventListener('pointercancel', fuera);
let rep = null; const pararRep = () => { clearInterval(rep); rep = null; };
document.querySelectorAll('[data-m]').forEach(b => { b.addEventListener('pointerdown', e => { e.preventDefault(); despiertaAudio(); accion(b.dataset.m); pararRep(); rep = setInterval(() => accion(b.dataset.m), 250); }); for (const k of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(k, pararRep); b.addEventListener('click', e => { if (e.detail === 0) accion(b.dataset.m); }); b.addEventListener('contextmenu', e => e.preventDefault()); });
const ret = $('#iaido'); ret.addEventListener('pointerdown', e => { e.preventDefault(); iaido(); }); ret.addEventListener('click', e => { if (!e.detail) iaido(); }); $('#huir').onclick = () => { if (CB && CB.intro <= 0) huye(); }; $('#bmochila').onclick = () => { if (!hojaViva && !bloqueo) mochila(); }; $('#bcuaderno').onclick = () => { if (!hojaViva && !bloqueo) cuaderno(); }; $('#mudo').onclick = () => { S.mudo = !S.mudo; despiertaAudio(); if (MASTER) MASTER.gain.value = S.mudo ? 0 : .55; pideHud(); guarda(); };
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (e.ctrlKey || e.metaKey || e.altKey) return; if (hojaViva) { if (k === 'escape' && modo === 'explora') { const o = hojaViva.ops; o[o.length - 1].f(); } return; } const a = { arrowup: 'f', w: 'f', arrowdown: 'b', s: 'b', arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r' }[k]; if (modo === 'explora') { if (a) { e.preventDefault(); accion(a); } if (k === 'i' || k === 'm') mochila(); if (k === 'c') cuaderno(); } else if (modo === 'combate') { if (k === ' ') { e.preventDefault(); if (!e.repeat) parar(); } if (k === 'f') iaido(); } });
function empezar() { despiertaAudio(); $('#portada').hidden = true; if (S.run) { J = S.run; camaraA(J.x, J.y, J.d, true); marcaVisto(J); ponModo('explora'); const c = J.m.cosas[celda(J.x, J.y)]; if (c && c.t !== 'trampa' && !(c.t === 'altar' && c.usado)) pisa(c, celda(J.x, J.y)); } else if (!S.bajadas) bajar(); else verRefugio(); }

let _ant = 0, _T = 0;
function bucle(ts) {
  const dt = Math.min(.05, (ts - _ant) / 1000 || 0); _ant = ts; _T += dt; FR = CALMADO ? 0 : Math.floor(_T * 6) % 3; G.setTransform(TR.dpr, 0, 0, TR.dpr, 0, 0); mueveCamara(dt); if (espera && cam.t >= .8) { const a = espera; espera = null; accion(a); }
  if (modo === 'combate' && CB) { if (!hojaViva) pasoCombate(dt); musica('combate', CB && CB.e.jefe); } else musica(modo); if (modo === 'combate' && CB) dibujaCombate(G, VW, VH, _T); else if (modo === 'explora' && J) dibujaMazmorra(G, VW, VH, _T, J); else if (modo === 'refugio') refugio(G, VW, VH, _T); else if (modo === 'portada') portada(G, VW, VH, _T); if (hudPend) hud(); requestAnimationFrame(bucle);
}
haceTexturas(); ponModo('portada'); mide(); new ResizeObserver(mide).observe(lz.parentElement); $('#jugar').textContent = S.run ? `Seguir en el piso ${S.run.p}` : S.bajadas ? 'Volver al refugio' : 'Bajar a la mazmorra'; $('#jugar').onclick = empezar; if (document.fonts) document.fonts.load('20px "Dela Gothic One"', 'TAJO斬ザシュ').catch(() => {}); requestAnimationFrame(bucle);
