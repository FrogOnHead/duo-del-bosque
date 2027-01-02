/* ================= MALA PATA · PARTIDA Y PANTALLA =================
   S: estado de verdad · V: lo que se está viendo (se pone al día suceso a suceso mientras se anima) */
(() => {
const { BIOMAS, BICHOS, EQUIPO, EFECTOS, TRUCOS, SUCESOS, OFICIOS, C, fuerza, vidaMax } = MOTOR, { px, py, cam } = MAPA;
const PR = new URLSearchParams(location.search).has('rapido') ? .04 : 1, esp = ms => new Promise(r => setTimeout(r, ms * PR)), clon = o => JSON.parse(JSON.stringify(o));
let S = null, V = null, modo = '', yo = 0, ocupado = false, cola = [], tapada = true, pj = [], fx = [null, null], flotan = [], pose = [null, null], miniHecho = 0, generacion = 0, rivalOn = false, rivalVisto = false, sonido = true, avT = 0;
const TINTA = ['#e4513f', '#2f86c9'];

/* ---------- Trocitos ---------- */
const el = (t, o = {}, ...h) => { const d = document.createElement(t); for (const k in o) k == 'on' ? d.addEventListener('click', o.on) : k in d && k != 'style' ? d[k] = o[k] : d.setAttribute(k, o[k]); d.append(...h.filter(x => x != null && x !== false)); return d; };
const bot = (t, f, c = '') => el('button', { className: c, on: e => { wake(); f(e); } }, t);
const copia = (c, cl_ = '') => { const r = MAPA.ajusta(c), q = el('canvas', { className: cl_, 'aria-hidden': 'true' }); q.width = r[2]; q.height = r[3]; q.getContext('2d').drawImage(c, ...r, 0, 0, r[2], r[3]); return q; };
const SVG = { vida: 'M12 21C4 15 2 11 2 7.500A5 5 0 0 1 12 6A5 5 0 0 1 22 7.500C22 11 20 15 12 21Z', fuerza: 'M19 2L22 2L22 5L11 16L8 13ZM5 12L12 19L10 21L7.500 18.500L4 22L2 20L5.500 16.500L3 14Z', oro: 'M12 2a10 10 0 1 0 .01 0ZM12 6.500l1.700 3.600l3.900 .5l-2.900 2.700l.8 3.900l-3.500-1.900l-3.500 1.900l.8-3.900l-2.900-2.700l3.900-.5Z', truco: 'M6 2H18A2 2 0 0 1 20 4V20A2 2 0 0 1 18 22H6A2 2 0 0 1 4 20V4A2 2 0 0 1 6 2ZM12 6L8 12L12 18L16 12Z', xp: 'M12 1.500l3.200 7l7.600 .8l-5.700 5.100l1.600 7.500l-6.700-3.800l-6.700 3.800l1.600-7.500L1.200 9.300l7.600-.8Z' };
const ic = k => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i ' + k); s.innerHTML = `<path fill-rule="evenodd" d="${SVG[k]}"/>`; return s; };
const dato = (k, v, t) => el('span', { title: t }, ic(k), ' ' + v);
/* equipo del juego de tablero → equipo del otro juego, para dibujarlo puesto */
const idEq = (p, id) => EQUIPO[id].s == 0 ? 'a' + p.j + EQUIPO[id].t : id, nomEq = (p, id) => EQUIPO[id].n || EQ['a' + p.j + EQUIPO[id].t].n;
const heroe = p => figura({ k: p.k, j: p.j, e: [0, 1, 2, 3].map(i => p.e?.[i] && EQUIPO[p.e[i]] ? idEq(p, p.e[i]) : null) });
const queHace = id => { const q = EQUIPO[id]; return [q.f && `+${q.f} de fuerza`, q.v && `+${q.v} de vida máxima`, q.ef && EFECTOS[q.ef]].filter(Boolean).join('. ') || 'Nada, pero es tuya'; };
const DIBT = { barril: () => prop('barril').c, zarzas: () => prop('zarza').c, cuervo: () => bicho('cuervo').c, sueno: () => pintaIcono('an'), ratero: () => bicho('rata').c, halcon: () => bicho('halcon').c, cabra: () => bicho('cabra').c, cambiazo: () => prop('carro').c, petardo: () => pintaIcono('pe'), vendas: () => pintaIcono('ga'), caballo: () => prop('caballito').c, dado: () => dadoC(6), queso: () => pintaIcono('qu'), animo: () => prop('banderin').c, espejo: () => pintaIcono('a15') };
const DIBS = { viento: () => prop('cometa').c, pozo: () => prop('pozo').c, buzon: () => prop('carta').c, cometa: () => pintaIcono('ma'), bolsillo: () => pintaIcono('tun'), zarza: () => prop('roca').c, hucha: () => bicho('notario').c, bolsas: () => pintaIcono('cu'), susto: () => bicho('murcielago').c, feria: () => pintaIcono('mo') };
const PUNTOS = [, [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
function dadoC(n) { const [z, x] = mk(60, 60); x.fillStyle = '#cdbfa6'; x.beginPath(); x.roundRect(4, 7, 52, 50, 11); x.fill(); x.fillStyle = '#fff6e2'; x.beginPath(); x.roundRect(4, 3, 52, 50, 11); x.fill(); x.fillStyle = '#2a1f38'; for (const i of PUNTOS[n]) { x.beginPath(); x.arc(16 + i % 3 * 14, 14 + (i / 3 | 0) * 14, 4.8, 0, 7); x.fill(); } return z; }
const dadoD = n => { const d = el('div', { className: 'dado' }); d.append(...[...Array(9)].map(() => el('i'))); d.pon = n => [...d.children].forEach((c, i) => c.className = PUNTOS[n].includes(i) ? 's' : ''); d.pon(n || 6); return d; };
const rueda = async (ds, fin, ms = 700) => { const t0 = performance.now(); ds.forEach(d => d.classList.add('gira')); while (performance.now() - t0 < ms * PR) { ds.forEach(d => d.pon(1 + Math.random() * 6 | 0)); sfx.paso(); await esp(70); } ds.forEach((d, i) => { d.classList.remove('gira'); d.pon(fin[i]); }); sfx.good(); };
const nom = j => S?.p[j].n || '', soyYo = j => modo == 'red' ? j == yo : modo == 'bot' ? j == 0 : true;
const aviso = (t, ms = 2200) => { $('aviso').textContent = t; $('aviso').className = 'si'; clearTimeout(avT); avT = setTimeout(() => $('aviso').className = '', ms); };
const ver = (i, on) => $(i).hidden = !on;

/* ---------- Guardar y publicar ---------- */
const guarda = () => { try { S && S.f != 'fin' ? localStorage.setItem('mp-partida', JSON.stringify({ modo, yo, S, sala: modo == 'red' && yo ? salaAct : '' })) : localStorage.removeItem('mp-partida'); } catch (e) {} };
const guardada = () => { try { const g = JSON.parse(localStorage.getItem('mp-partida')); return g?.S?.p?.length == 2 ? g : null; } catch (e) { return null; } };
function manda(j, a) { if (ocupado) return; const N = MOTOR.act(S, j, a); if (!N) return; S = N; guarda(); if (modo == 'red') RED.pub({ S }); encola(N); }
/* quién tiene que decidir ahora, en este aparato */
const actor = () => S.esp == 2 ? -1 : S.esp;
const puedo = () => !ocupado && S && S.f != 'fin' && S.esp >= 0 && S.esp < 2 && soyYo(S.esp);

/* ---------- Animar lo que ha pasado ---------- */
async function encola(N) {
  cola.push(N); if (ocupado) return; ocupado = true; const gen = generacion; panel();
  while (cola.length) { const s = cola.shift(); for (const e of s.ev) { if (gen != generacion) return; try { await anima(e, s); } catch (x) { console.error(x); } } if (gen != generacion) return; V = clon(s); coloca(); cabecera(); }
  ocupado = false; turno();
}
const coloca = () => V.p.forEach((p, i) => { const c = C[p.c], jun = V.p[0].c == V.p[1].c; pj[i] = { ...pj[i], x: px(c) + (jun ? i ? 13 : -13 : 0), y: py(c) + (jun ? i ? 3 : -3 : 0), z: 0 }; });
const foco = j => MAPA.mira(pj[j].x, pj[j].y - 45);
const flota = (j, t, c) => flotan.push({ x: pj[j].x, y: pj[j].y - 75, t, c, n: performance.now(), d: flotan.filter(f => performance.now() - f.n < 500).length * 22 });
async function camina(j, ru, atras) {
  const p = pj[j]; if (atras) pose[j] = 'dolor';
  for (let i = 1; i < ru.length; i++) { const a = { x: p.x, y: p.y }, c = C[ru[i]], X = px(c), Y = py(c), t0 = performance.now(), D_ = (atras ? 210 : 330) * PR + 1; if (!atras) p.f = X < a.x - 4 ? -1 : 1; MAPA.mira(X, Y - 45);
    await new Promise(ok => { const f = () => { const t = Math.min(1, (performance.now() - t0) / D_); p.x = a.x + (X - a.x) * t; p.y = a.y + (Y - a.y) * t; p.z = Math.sin(t * Math.PI) * 26; t < 1 ? requestAnimationFrame(f) : ok(); }; f(); setTimeout(ok, D_ + 400); }); p.z = 0; p.x = X; p.y = Y; sfx.paso(); V.p[j].c = ru[i]; }
  pose[j] = null;
}
async function anima(e, s) {
  const p = V.p[e.j], n = e.j != null ? V.p[e.j].n : '';
  switch (e.e) {
    case 'turno': cierraCapas(); V.t = e.j; tapada = true; coloca(); cabecera(); foco(e.j); aviso(modo == 'local' || !soyYo(e.j) ? `Turno de ${n}` : 'Te toca'); sfx.good(); await esp(650); break;
    case 'dado': { const z = $('dados'), D_ = e.ds.map(() => dadoD()); z.replaceChildren(...D_); z.hidden = false; foco(e.j); await rueda(D_, e.ds); const t = e.zar ? `Las zarzas frenan: ${e.n}` : e.mas || e.ds.length > 1 ? `Avanza ${e.n}` : ''; if (t) z.append(el('b', {}, t)); await esp(600); z.hidden = true; break; }
    case 'mueve': await camina(e.j, e.ru, e.a); await esp(180); break;
    case 'vida': p.vi += e.d; cabecera(); flota(e.j, (e.d > 0 ? '+' : '−') + Math.abs(e.d) + ' vida', e.d > 0 ? '#3da36a' : '#e4513f'); pose[e.j] = e.d < 0 ? 'dolor' : 'feliz'; e.d > 0 ? sfx.heal() : sfx.hurt(); golpeVisto(e); await esp(e.d < 0 ? 620 : 450); pose[e.j] = null; break;
    case 'oro': p.o += e.d; cabecera(); flota(e.j, (e.d > 0 ? '+' : '−') + Math.abs(e.d) + (Math.abs(e.d) == 1 ? ' moneda' : ' monedas'), '#c98a10'); sfx.mon(); await esp(330); break;
    case 'roba': { const c = soyYo(e.j) && modo != 'local'; if (c) aviso(`Nuevo truco: ${TRUCOS[e.id].n}`); else flota(e.j, '+1 truco', '#8a5cc2'); p.m.push(e.id); cabecera(); mano(); await esp(450); break; }
    case 'truco': { const i = p.m.indexOf(e.id); if (i >= 0) p.m.splice(i, 1); cabecera(); mano(); sfx.fuerte(); await ensena(cartaT(e.id), `${n} juega`, 1500); break; }
    case 'espejo': sfx.perf(); await ensena(cartaT('espejo'), `¡${n} se lo devuelve!`, 1900); break;
    case 'inmune': aviso(`${n} huele a ajo: no le hace efecto`); await esp(1100); break;
    case 'birla': aviso(soyYo(e.j) || soyYo(1 - e.j) && modo != 'local' ? `Le han birlado a ${n}: ${TRUCOS[e.id].n}` : `Le han birlado un truco a ${n}`, 2600); await esp(1200); break;
    case 'come': aviso(`La cabra se ha comido: ${nomEq(p, e.id)}`, 2800); sfx.hurt(); await esp(1300); break;
    case 'hambre': aviso('La cabra se va con hambre: no había nada que comer'); await esp(1200); break;
    case 'cambio': sfx.jump(); e.a.forEach((c, i) => { V.p[i].c = c; fx[i] = performance.now(); }); coloca(); foco(V.t); await esp(900); break;
    case 'bum': sfx.boom(); aviso(`¡Pum! ${n} ha pisado un petardo`, 2600); flota(e.j, '¡Pum!', '#ef7f3a'); await esp(700); break;
    case 'duerme': aviso(`${n} se queda frito y pierde el turno`, 2600); foco(e.j); await esp(1500); break;
    case 'hoguera': aviso(C[p.c].t == 'H' ? `${n} se calienta en la hoguera` : `${n} descansa`); await esp(350); break;
    case 'ponte': { const q = EQUIPO[e.id]; p.e[q.s] = e.id; cabecera(); aviso(`${n} se equipa: ${nomEq(p, e.id)}`); pose[e.j] = 'feliz'; sfx.save(); foco(e.j); cierraCarta(); await esp(900); pose[e.j] = null; break; }
    case 'carta': foco(e.j); await esp(250); break;
    case 'pelea': V.b = clon(s.b); V.t = e.j; await abrePelea(); break;
    case 'golpe': await golpea(e); break;
    case 'huye': aviso(`${n} pone pies en polvorosa`); sfx.adios(); ver('pelea', 0); await esp(300); break;
    case 'gana': { const q = $('pelea').querySelector('.malo'); q?.classList.add('fuera'); sfx.clap(2); rotulo('¡Victoria!'); await esp(1100); ver('pelea', 0); foco(e.j); break; }
    case 'ko': sfx.adios(); ver('pelea', 0); ver('carta', 0); pose[e.j] = 'ko'; aviso(`${n} se desmaya y suelta la mitad de sus monedas`, 3000); foco(e.j); await esp(1400); break;
    case 'vuelve': { p.c = e.a; p.vi = vidaMax(p); pose[e.j] = null; fx[e.j] = performance.now(); coloca(); cabecera(); foco(e.j); await esp(800); break; }
    case 'sube': aviso(e.x ? `${n} gana 2 de vida máxima` : `${n} gana 1 de fuerza`); nivel(); pose[e.j] = 'arriba'; await esp(900); pose[e.j] = null; break;
    case 'mini': await esp(300); break;
    case 'minifin': { const m = $('mini'), du = e.por == 'duelo'; ver('mini', 1); m.replaceChildren(el('h2', {}, e.ga < 0 ? '¡Empate!' : `Gana ${V.p[e.ga].n}`), el('div', { className: 'marcador' }, ...[0, 1].map(i => el('div', { className: i == e.ga ? 'g' : '' }, copia(heroe(V.p[i]).pose(i == e.ga ? 'arriba' : e.ga < 0 ? 'feliz' : 'dolor')), el('b', {}, String(e.pt[i])), V.p[i].n))), el('p', {}, e.ga < 0 ? '2 monedas para cada uno.' : du ? `Se lleva 3 monedas de ${V.p[1 - e.ga].n}, que además retrocede 2 casillas.` : '4 monedas y un truco para quien gana. Una moneda de consuelo para el otro.')); sfx.clap(2); await esp(2900); ver('mini', 0); break; }
    case 'fin': cierraCapas(); foco(e.j); pose[e.j] = 'arriba'; sfx.save(); await esp(900); break;
  }
}

/* ---------- Cabecera ---------- */
function cabecera() {
  if (!V) return; V.p.forEach((p, j) => { const b = $('j' + j), cara = el('canvas', { width: 110, height: 110 }); const h = heroe(p).fr[0]; cara.getContext('2d').drawImage(h, h.width / 2 - 150, 95, 300, 300, 0, 0, 110, 110);
    const es = [p.es.mal && 'Maldito', p.es.sue && 'Dormido', p.es.zar && 'Zarzas', p.es.ben && 'Inspirado'].filter(Boolean);
    b.className = 'ju' + (V.t == j ? ' on' : ''); b.style.setProperty('--c', TINTA[j]); b.replaceChildren(cara, el('b', {}, p.n), el('span', { className: 'd' }, dato('vida', `${p.vi}/${vidaMax(p)}`, 'Vida'), dato('fuerza', fuerza(p), 'Fuerza'), dato('oro', p.o, 'Monedas'), dato('truco', p.m.length, 'Trucos')), es.length ? el('small', {}, es.join(', ')) : ''); });
}
const ficha = j => { const p = V.p[j], ES = { mal: `−2 de fuerza, ${p.es.mal} turnos`, ben: `+2 de fuerza, ${p.es.ben} turnos`, sue: 'Perderá su próximo turno', zar: 'Se moverá 2 como mucho' };
  hoja(el('h2', {}, p.n), el('p', {}, `${OFICIOS[p.j].n}: ${OFICIOS[p.j].d} Le ${MOTOR.PARA_NIVEL - p.xp == 1 ? 'falta 1 estrella' : `faltan ${MOTOR.PARA_NIVEL - p.xp} estrellas`} para subir de nivel (1 por monstruo, 2 por guardián).`), ...Object.keys(p.es).map(k => el('p', { className: 'est' }, ES[k])), el('div', { className: 'lista' }, ...p.e.map((id, i) => id ? el('div', {}, icono(idEq(p, id)), el('span', {}, el('b', {}, nomEq(p, id)), el('br'), queHace(id))) : el('div', { className: 'vacio' }, ['Arma', 'Cuerpo', 'Cabeza', 'Amuleto'][i] + ': vacío'))), bot('Cerrar', cierraHoja, 'hot')); };
let hojaAb = false; const hoja = (...h) => { hojaAb = true; $('aviso').className = ''; $('carta').replaceChildren(el('div', { className: 'hoja' }, ...h)); ver('carta', 1); }, cierraHoja = () => { hojaAb = false; cierraCarta(); if (!ocupado) turno(); };

/* ---------- Cartas ---------- */
const TIPO = { p: 'Para fastidiar', a: 'Para ayudarte', c: 'En tu pelea', r: 'En la pelea del rival', x: 'Salta solo' };
const carta = (c, tipo, n, d, img, cl_ = '') => el('div', { className: 'car ' + cl_, style: `--k:${c}` }, el('small', {}, tipo), el('div', { className: 'dib' }, copia(img)), el('b', {}, n), el('p', {}, d));
const cartaT = id => carta(TRUCOS[id].m == 'p' || TRUCOS[id].m == 'r' ? '#8a5cc2' : '#2f9a86', TIPO[TRUCOS[id].m], TRUCOS[id].n, TRUCOS[id].d, DIBT[id]());
const cartaE = (p, id) => carta('#e0a020', ['Arma', 'Cuerpo', 'Cabeza', 'Amuleto'][EQUIPO[id].s], nomEq(p, id), queHace(id), pintaIcono(idEq(p, id)));
const cierraCarta = () => { if (!hojaAb) ver('carta', 0); }, cierraCapas = () => { hojaAb = false; for (const i of ['carta', 'pelea', 'mini', 'dados']) ver(i, 0); };
async function ensena(c, t, ms) { $('aviso').className = ''; $('carta').replaceChildren(el('h2', {}, t), c); ver('carta', 1); await esp(ms); ver('carta', 0); }
function mano() {
  const z = $('mano'); if (!V) return; const j = modo == 'red' ? yo : modo == 'bot' ? 0 : V.f == 'pre' ? V.esp : V.t, p = V.p[j], tapa = modo == 'local' && tapada;
  z.replaceChildren(...p.m.map((id, i) => { const T = TRUCOS[id]; if (tapa) return el('button', { className: 'mini dorso', 'aria-label': 'Carta tapada', on: () => { tapada = false; mano(); } });
    const ok = puedo() && S.esp == j && usable(id, p); return el('button', { className: 'mini' + (ok ? ' ok' : ''), style: `--k:${T.m == 'p' || T.m == 'r' ? '#8a5cc2' : '#2f9a86'}`, on: () => verTruco(j, id) }, copia(DIBT[id]()), el('span', {}, T.n)); }), p.m.length ? '' : el('p', { className: 'sin' }, 'Sin trucos en la mano'));
  if (tapa && p.m.length) z.append(bot(`Ver los trucos de ${p.n}`, () => { tapada = false; mano(); }, 'sec'));
}
const usable = (id, p) => S.f == 'tirar' ? 'pa'.includes(TRUCOS[id].m) && S.ju < (p.j == 2 ? 2 : 1) : S.f == 'pelea' ? id == 'queso' : S.f == 'pre' && id == 'animo';
function verTruco(j, id) {
  const p = V.p[j], ok = puedo() && S.esp == j && usable(id, p), i = () => S.p[j].m.indexOf(id), va = (...a) => { hojaAb = false; ver('carta', 0); manda(j, a); };
  const por = ok ? '' : TRUCOS[id].m == 'x' ? 'No hay que jugarla: espera en tu mano.' : 'pa'.includes(TRUCOS[id].m) ? S.esp == j && S.f == 'tirar' ? 'Ya has jugado tu truco de este turno.' : 'Se juega en tu turno, antes de tirar.' : id == 'queso' ? 'Se juega cuando estés peleando.' : 'Se juega cuando pelee tu rival. Te avisaremos.';
  hojaAb = true; $('aviso').className = ''; $('carta').replaceChildren(cartaT(id), por ? el('p', { className: 'nota' }, por) : '', el('div', { className: 'fila' }, ...(ok ? id == 'dado' ? [1, 2, 3, 4, 5, 6].map(n => bot(String(n), () => va('truco', i(), n), 'hot num')) : [bot('Jugar', () => S.f == 'tirar' ? va('truco', i()) : va(id), 'hot')] : []), bot('Cerrar', cierraHoja))); ver('carta', 1);
}

/* ---------- Pelea ---------- */
const nomB = b => b.g >= 0 ? BIOMAS[b.g].g.n : BICHOS[b.id].n;
function abrePelea(quieta) {
  const b = V.b, p = V.p[V.t], z = $('pelea'), B = bicho(b.id), H = heroe(p); $('aviso').className = ''; const suelo = MAPA.SUELO[C[p.c].b]; z.style.setProperty('--s', suelo[0]); z.style.setProperty('--t', suelo[2]);
  const lado = (c, n, img, d) => el('div', { className: 'lado ' + c }, el('b', {}, n), el('div', { className: 'vidas' }), el('div', { className: 'fig' }, copia(img)), el('div', { className: 'suma' }), d);
  z.replaceChildren(el('div', { className: 'rot' }), lado('bueno', p.n, H.fr[0], dadoD(6)), el('i', { className: 'vs' }, 'contra'), lado('malo' + (b.g >= 0 ? ' jefe' : ''), nomB(b), B.fr[0], dadoD(6))); z.classList.toggle('entra', !quieta); ver('pelea', 1); ver('carta', 0); datosPelea(); if (!quieta) { b.g >= 0 ? sfx.boom() : sfx.zas(); rotulo(b.g >= 0 ? (b.toc ? 'Llega ya magullado: −2' : b.v < b.vm ? 'Aún le duelen tus golpes' : '¡Guardián!') : '¡A pelear!'); }
  return esp(quieta ? 0 : 1100);
}
const rotulo = t => { const r = $('pelea').querySelector('.rot'); if (r) { r.textContent = t; r.className = 'rot'; void r.offsetWidth; r.className = 'rot si'; } };
function datosPelea(vi) {
  const z = $('pelea'), b = V.b, p = V.p[V.t]; if (!b || !z.querySelector('.bueno')) return;
  const cor = (n, m) => m > 8 ? [ic('vida'), ` ${n}/${m}`] : [...Array(m)].map((_, i) => { const s = ic('vida'); if (i >= n) s.classList.add('no'); return s; });
  z.querySelector('.bueno .vidas').replaceChildren(...cor(p.vi, vidaMax(p))); z.querySelector('.malo .vidas').replaceChildren(...cor(b.v, b.vm));
  z.querySelector('.bueno .suma').textContent = `Fuerza ${fuerza(p) + b.bj}`; z.querySelector('.malo .suma').textContent = `Fuerza ${b.f + b.bf}`; 
}
const posa = (l, c) => { const f = $('pelea').querySelector(`.${l} .fig`); f?.replaceChildren(copia(c)); };
async function golpea(e) {
  if ($('pelea').hidden) await abrePelea(true); const z = $('pelea'), [a, b] = z.querySelectorAll('.dado'), H = heroe(V.p[e.j]), B = bicho(V.b.id); posa('bueno', H.fr[0]); posa('malo', B.fr[0]);
  await rueda([a, b], [e.m, e.e], 750); z.querySelector('.bueno .suma').textContent = `${e.fm} + ${e.m} = ${e.A}`; z.querySelector('.malo .suma').textContent = `${e.fe} + ${e.e} = ${e.Z}`; await esp(650);
  const su = (l, c) => { const f = z.querySelector(`.${l}`); f.classList.remove('ata', 'ay'); void f.offsetWidth; f.classList.add(c); };
  if (e.g > 0) { posa('bueno', H.pose('golpe')); su('bueno', 'ata'); await esp(200); sfx.hit(); posa('malo', B.pose('dolor')); su('malo', 'ay'); V.b.v = e.v; rotulo(e.A == e.Z ? '¡La lanza llega antes!' : '¡Toma!'); }
  else if (e.g < 0) { su('malo', 'ata'); await esp(200); if (e.esc) { sfx.fuerte(); rotulo('¡Clonc! La cazuela aguanta'); } else { sfx.hit(); posa('bueno', H.pose('dolor')); su('bueno', 'ay'); rotulo('¡Ay!'); } }
  else { sfx.zas(); rotulo('Empate: nadie se hace daño'); } datosPelea(); z.querySelector('.bueno .suma').textContent = `${e.A}`; z.querySelector('.malo .suma').textContent = `${e.Z}`; await esp(800);
}
const golpeVisto = e => { if (V.b && !$('pelea').hidden) datosPelea(); };

/* ---------- A quién le toca y qué puede hacer ---------- */
function panel(...b) { $('btn').replaceChildren(...b); $('pan').classList.toggle('quieto', !b.length); mano(); if (ocupado) $('que').textContent = ''; }
function turno() {
  if (!S || ocupado) return; const j = S.esp, p = S.p[j], q = $('que'); cabecera();
  if (S.f == 'fin') return final();
  if (S.f == 'mini') { panel(); q.textContent = 'Minijuego'; return minijuego(); }
  if (S.b) { if ($('pelea').hidden) abrePelea(true); else { V.b = clon(S.b); datosPelea(); } } else ver('pelea', 0);
  if (!puedo()) {
    if (!hojaAb) { if (S.c && S.f != 'pre') muestraCarta(false); else cierraCarta(); }
    panel(); q.textContent = S.f == 'pre' ? `${nom(j)} está decidiendo si se mete…` : modo == 'red' && !rivalOn ? `${nom(1 - yo)} no está conectado. La partida os espera.` : `Le toca a ${nom(j)}`;
    if (modo == 'bot') { const gen = generacion, v = S.v; setTimeout(() => { if (gen == generacion && S.v == v && !ocupado) manda(1, MOTOR.bot(S, 1)); }, (S.c ? 1500 : 750) * PR); } return;
  }
  if (S.c || S.b) $('aviso').className = '';
  const va = (...a) => () => manda(j, a), ya = modo == 'local' ? `${p.n}: ` : '';
  if (S.f == 'tirar') {
    const c = C[p.c], g = c.t == 'G' && p.g <= c.b, x = S.x; q.textContent = ya + (x.fi ? `Dado trucado: sacarás un ${x.fi}` : x.d2 ? 'Al galope: dos dados' : S.ju ? 'Ahora, a tirar' : g ? 'El guardián te corta el paso' : 'Juega un truco si quieres, y tira');
    panel(bot(g ? 'Volver a pelear' : 'Tirar el dado', va('tira'), 'hot gra'), bot(`Descansar: +3 de vida`, va('descansa')));
  }
  if (S.f == 'ruta') { q.textContent = `${ya}El camino se divide. Te ${S.q == 1 ? 'queda 1 paso' : `quedan ${S.q} pasos`}`; const c = C[p.c].nx; panel(bot(el('span', {}, 'Rodeo', el('small', {}, '3 casillas, más cosas')), va('ruta', 0), 'hot'), bot(el('span', {}, 'Atajo', el('small', {}, '1 casilla, con monstruo')), va('ruta', 1))); MAPA.mira((px(C[c[0]]) + px(C[c[1]])) / 2, py(C[c[0]]) - 20); }
  if (S.f == 'carta') { muestraCarta(true); const c = S.c; q.textContent = ya + { eq: '¡Tesoro!', tr: 'Un truco para tu mano', su: 'Suceso' }[c.k];
    if (c.k == 'eq') { const a = p.e[EQUIPO[c.id].s]; if (a && a != 'w0') $('carta').append(el('p', { className: 'nota' }, `Sustituye a ${nomEq(p, a)}: ${queHace(a)}`)); panel(bot(a && a != 'w0' ? 'Cambiar' : 'Equipar', va('pon'), 'hot gra'), bot(`Vender por ${Math.max(2, Math.floor(EQUIPO[c.id].pr / 2))}`, va('vende'))); } else panel(bot(c.k == 'tr' ? (p.m.length >= MOTOR.MANO ? 'Mano llena: +2 monedas' : 'Guardar') : 'Vale', va('vale'), 'hot gra')); }
  if (S.f == 'tienda') { muestraCarta(true); q.textContent = `${ya}Tienes ${p.o} ${p.o == 1 ? 'moneda' : 'monedas'}`; panel(bot('Salir de la tienda', va('sale'), 'hot')); }
  if (S.f == 'pre') { q.textContent = `${ya}${nom(1 - j)} pelea contra ${nomB(S.b)}. ¿Animas al monstruo?`; panel(bot('¡Ánimo, bicho! +3', va('animo'), 'hot gra'), bot('Lo dejo pasar', va('pasa'))); }
  if (S.f == 'pelea') { const d = fuerza(p) + S.b.bj - S.b.f - S.b.bf, L = [...Array(36)].map((_, i) => d + (i % 6) - (i / 6 | 0)), w = Math.round(L.filter(x => x > 0 || !x && p.j == 3).length / .36); q.textContent = `${ya}Aciertas el ${w} %. Cada fallo te quita ${S.b.d}`;
    panel(bot('¡Atacar!', va('golpe'), 'hot gra'), p.m.includes('queso') ? bot('Queso: +3', va('queso')) : '', S.b.n ? bot('Huir', va('huye')) : ''); }
  if (S.f == 'nivel') { cierraCarta(); q.textContent = `${ya}¡Subes de nivel! Elige`; panel(bot('+1 de fuerza', va('sube', 0), 'hot'), bot('+2 de vida máxima', va('sube', 1), 'hot')); }
  if (!S.c && !hojaAb) cierraCarta();
}
function muestraCarta(mia) {
  const c = S.c, p = S.p[S.t], z = $('carta'); hojaAb = false; ver('carta', 1);
  if (c.k == 'eq') return z.replaceChildren(cartaE(p, c.id));
  if (c.k == 'tr') return z.replaceChildren(mia && modo != 'local' || modo == 'local' ? cartaT(c.id) : el('div', { className: 'car dorso' }));
  if (c.k == 'su') return z.replaceChildren(carta('#3a8fd0', 'Suceso', SUCESOS[c.id].n, SUCESOS[c.id].d, DIBS[c.id]()));
  z.replaceChildren(el('h2', {}, 'Tienda de Tapón'), el('div', { className: 'tienda' }, ...c.of.map((o, i) => { if (!o) return el('div', { className: 'art ya' }, 'Vendido'); const [k, id, pr] = o, a = k == 'eq' && p.e[EQUIPO[id].s], no = !mia || p.o < pr || k == 'tr' && p.m.length >= MOTOR.MANO;
    return el('button', { className: 'art', disabled: no, on: () => manda(S.esp, ['compra', i]) }, copia(k == 'eq' ? pintaIcono(idEq(p, id)) : DIBT[id]()), el('span', {}, el('b', {}, k == 'eq' ? nomEq(p, id) : TRUCOS[id].n), el('small', {}, k == 'eq' ? queHace(id) : k == 'vi' ? 'Recuperas 4 de vida ahora' : TRUCOS[id].d), a && a != 'w0' ? el('small', { className: 'cam' }, `Sustituye a: ${nomEq(p, a)}`) : ''), el('em', {}, ic('oro'), ' ' + pr)); })));
}

/* ---------- Minijuego: cada uno en su móvil a la vez, o por turnos en el mismo ---------- */
function minijuego() {
  const m = S.mi, G = MINI[m.k], z = $('mini'), T = m.por == 'duelo' ? `¡Duelo! ${nom(S.t)} ha caído encima de ${nom(1 - S.t)}` : '¡Feria!'; ver('mini', 1); ver('carta', 0);
  const j = modo == 'red' ? yo : modo == 'bot' ? 0 : m.pt[S.t] == null ? S.t : 1 - S.t;
  const espera = () => z.replaceChildren(el('h2', {}, G.n), el('p', {}, `Esperando a ${nom(1 - j)}…`));
  if (modo == 'red' && (miniHecho == m.n || m.pt[j] != null)) { espera(); return recogeMini(); }
  if (z.dataset.n == m.n + '-' + j && z.childElementCount) return; z.dataset.n = m.n + '-' + j;
  const gen = generacion; z.replaceChildren(el('p', { className: 'por' }, T), el('h2', {}, G.n), el('p', {}, G.d), bot(modo == 'local' ? `Empieza ${nom(j)}` : '¡Empezar!', async () => {
    const a = el('div', { className: 'arena' }); z.replaceChildren(el('h2', {}, G.n), a); const pt = Math.max(0, Math.min(100, Math.round(await G.juega(a)))); if (gen != generacion) return; z.dataset.n = '';
    if (modo == 'red') { miniHecho = m.n; RED.pub({ ms: [S.id, m.n, pt] }); if (S.t == yo) manda(yo, ['mini', pt]); espera(); recogeMini(); }
    else { manda(j, ['mini', pt]); if (modo == 'bot') { const r = () => ocupado ? setTimeout(r, 50) : manda(1, MOTOR.bot(S, 1)); r(); } }
  }, 'hot gra'));
}
/* solo escribe la partida quien tiene el turno: recoge los puntos del otro */
function recogeMini() { const r = otro(); if (modo == 'red' && S?.f == 'mini' && S.t == yo && !ocupado && r?.ms && r.ms[0] == S.id && r.ms[1] == S.mi.n && S.mi.pt[1 - yo] == null) manda(1 - yo, ['mini', +r.ms[2] || 0]); }

/* ---------- Final ---------- */
function final() {
  cierraCapas(); panel(); $('que').textContent = ''; $('aviso').className = ''; guarda(); const g = S.gan, p = S.p[g], z = $('carta'); pose[g] = 'arriba';
  z.replaceChildren(el('div', { className: 'hoja fin' }, el('div', { className: 'podio' }, copia(heroe(p).pose('arriba')), copia(pintaIcono('a00'), 'sar')), el('h2', {}, `¡${p.n} se queda la Sardina de Oro!`), el('p', {}, `En ${Math.floor(S.r)} rondas. ${nom(1 - g)} exige la revancha.`),
    modo == 'red' && yo ? el('p', {}, `${nom(0)} puede empezar otra partida.`) : bot('Otra partida', () => arranca(MOTOR.nueva(S.p.map(p => ({ n: p.n, k: p.k, j: p.j })), 1 - g)), 'hot gra'), bot('Salir', salir))); ver('carta', 1);
}

/* ---------- Dibujar ---------- */
let ult = 0; const lob = { y: 0 };
function bucle(t) {
  requestAnimationFrame(bucle); const dt = Math.min(.1, (t - ult) / 1000 || 0); if (document.hidden || !cv.width) return; ult = t;
  if (!V) { lob.y += dt; MAPA.mira(380, 1250 + Math.cos(lob.y * .09) * 1150); }
  MAPA.pinta(dt, x => {
    const L = [], f = calm ? 0 : t / 190 | 0;
    BIOMAS.forEach((B, b) => { if (V && V.p[0].g > b && V.p[1].g > b) return; const c = C.find(c => c.t == 'G' && c.b == b), y = py(c); if (y < cam.v - 20 || y - 150 > cam.v + cam.h) return; const q = bicho(B.g.id), k = 92 / q.h * (q.h > 220 ? 1.35 : 1.05); L.push([y - 6, () => x.drawImage(q.fr[f % 4], px(c) - q.w * k / 2 + (V?.p.some(p => C[p.c] == c) ? 30 : 0), y - 8 - (q.h - 10) * k, q.w * k, q.h * k)]); });
    V?.tr.forEach(([c, j]) => { if (modo == 'local' || !soyYo(j)) return; const q = prop('bidon'), X = px(C[c]) + 18, Y = py(C[c]) + 9; L.push([Y, () => x.drawImage(q.c, X - 15, Y - 30, 30, 35)]); });
    V?.p.forEach((p, j) => { const q = pj[j]; if (!q) return; const H = heroe(p), c = pose[j] ? H.pose(pose[j]) : H.fr[(f / 1.4 | 0) % H.fr.length], k = .46, w = c.width / D * k, h = c.height / D * k; L.push([q.y + j * .1, () => {
      x.fillStyle = TINTA[j]; x.beginPath(); x.ellipse(q.x, q.y + 1, 19, 9, 0, 0, 7); x.fill(); x.strokeStyle = '#fff6e2'; x.lineWidth = 2; x.stroke(); x.save(); x.translate(q.x, q.y - q.z + 2); if (fx[j]) { const e = (t - fx[j]) / 500; e < 1 ? x.scale(e, 2 - e) : fx[j] = null; } x.scale(q.f || 1, 1); x.drawImage(c, -w / 2, -h + 10 * k, w, h); x.restore();
      if (V.t == j && V.f != 'fin') { const a = q.y - q.z - 74 + Math.sin(t / 220) * 3; x.fillStyle = TINTA[j]; x.strokeStyle = '#fff6e2'; x.lineWidth = 3; x.lineJoin = 'round'; x.beginPath(); x.moveTo(q.x - 8, a - 9); x.lineTo(q.x + 8, a - 9); x.lineTo(q.x, a + 2); x.closePath(); x.stroke(); x.fill(); } }]); });
    L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
    if (!ocupado && S?.f == 'ruta') C[S.p[S.t].c].nx.forEach((n, i) => { const c = C[n]; x.strokeStyle = i ? '#e4513f' : '#ffce3d'; x.lineWidth = 5; x.beginPath(); x.ellipse(px(c), py(c), 31 + Math.sin(t / 150) * 2, 23 + Math.sin(t / 150) * 2, 0, 0, 7); x.stroke(); });
    flotan = flotan.filter(f => t - f.n < 1500); x.font = '800 17px Grandstander, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; for (const f of flotan) { const e = (t - f.n) / 1500; x.globalAlpha = Math.min(1, 3 - e * 3); x.lineWidth = 5; x.strokeStyle = '#fff6e2'; const y = f.y - e * 28 - f.d; x.strokeText(f.t, f.x, y); x.fillStyle = f.c; x.fillText(f.t, f.x, y); } x.globalAlpha = 1;
  }); suena();
}
/* música: los temas del otro juego, uno por zona */
let mT = 0, mI = 0; function suena() { if (!ac || ac.state != 'running' || !V || !sonido) return; const k = V.b && !$('pelea').hidden ? (V.b.g >= 0 ? 'jefe' : 'comb') : ['pueblo', 'charca', 'cenizal', 'paso', 'casona'][C[V.p[V.t].c].b], [B, N, v] = TEMAS[k] || TEMAS.pueblo; if (mT < ac.currentTime) mT = ac.currentTime + .05; while (mT < ac.currentTime + .15) { const i = mI++, w = mT - ac.currentTime, b = B[(i >> 3) % 4]; if (i % 4 == 0) tone(98 * 2 ** (b / 12), v * 2, 'triangle', .05, 0, w); if (i % 2 == 0) tone(196 * 2 ** (N[(i * 3 + (i >> 3)) % 8] / 12), v * 1.2, 'sine', .018, 0, w); mT += v; } }
const bson = () => { $('bson').textContent = sonido ? 'Sonido' : 'Mudo'; };

/* ---------- Empezar, entrar y salir ---------- */
function arranca(s, seguir) {
  generacion++; cola = []; ocupado = false; S = s; V = clon(s); pj = [{ f: 1 }, { f: 1 }]; pose = [null, null]; flotan = []; tapada = true; miniHecho = 0; $('mini').dataset.n = ''; cierraCapas();
  for (const i of ['lob', 'cre', 'ayu']) ver(i, 0); for (const i of ['top', 'util', 'pan']) ver(i, 1); MAPA.mide(); coloca(); cabecera(); foco(S.t); cam.x = cam.tx; cam.y = cam.ty; guarda(); if (modo == 'red' && !seguir) RED.pub({ S }); aviso(seguir ? 'Seguimos donde lo dejamos' : `Empieza ${nom(S.t)}`); turno();
}
function salir() { generacion++; cola = []; ocupado = false; S = V = null; datosYo = null; window.RED?.sal(); if (window.RED?.invitado()) history.replaceState(null, '', location.pathname + location.search); modo = ''; cierraCapas(); for (const i of ['top', 'util', 'pan', 'cre', 'ayu']) ver(i, 0); MAPA.mide(); portada(); }
function portada() {
  ver('lob', 1); const g = guardada(), L = [], inv = window.RED?.invitado();
  if (g && (g.modo != 'red' || window.RED) && !(inv && g.sala != inv)) L.push(bot(`Seguir contra ${g.S.p[g.modo == 'red' ? 1 - g.yo : 1].n}`, () => { modo = g.modo; yo = g.yo; if (modo == 'red') { conecta(yo ? g.sala : RED.mia, g.S.p[yo]); } arranca(g.S, true); }, 'hot gra'));
  if (inv) L.push(bot('Entrar en la partida', () => crea('red', 1), 'hot gra')); else if (window.RED) L.push(bot('Jugar a distancia', () => crea('red', 0), g ? '' : 'hot gra'));
  L.push(bot('Dos en este aparato', () => crea('local')), bot('Contra la máquina', () => crea('bot')), bot('Cómo se juega', ayuda, 'sec')); $('lb').replaceChildren(...L);
}
const NOMBRES = ['Bigotes', 'Churro', 'Lenteja', 'Pelusa', 'Tuercas', 'Migas', 'Trufa', 'Panceta', 'Calcetín', 'Roncha'], azar = L => L[Math.random() * L.length | 0];
/* animal nuevo, o el que se hizo la última vez */
function crea(m, lugar = 0, otros = []) {
  let h; try { h = !otros.length && JSON.parse(localStorage.getItem('mp-animal')); } catch (e) {} h = h && typeof h.n == 'string' ? { n: h.n.slice(0, 12), k: sano(h.k), j: h.j & 3 } : { n: azar(NOMBRES), k: alAzar(), j: otros.length ? (otros[0].j + 1) % 4 : 0 };
  const z = $('cre'), cv_ = el('div', { className: 've' }), inp = el('input', { id: 'nom', maxLength: 12, value: h.n, autocomplete: 'off', spellcheck: false }), of = el('div', { className: 'ofi' });
  const pinta = () => { cv_.replaceChildren(copia(retrato({ k: h.k, j: h.j, e: ['a' + h.j + '0'] }))); of.replaceChildren(...OFICIOS.map((o, i) => el('button', { className: i == h.j ? 'on' : '', 'aria-pressed': String(i == h.j), on: () => { h.j = i; pinta(); } }, icono(`a${i}0`), el('b', {}, o.n), el('small', {}, o.d)))); };
  const listo = () => { h.n = inp.value.trim().slice(0, 12) || 'Sin nombre'; wake(); if (!otros.length) try { localStorage.setItem('mp-animal', JSON.stringify(h)); } catch (e) {} ver('cre', 0);
    if (m == 'local' && !otros.length) return crea('local', 1, [h]); modo = m; yo = lugar;
    if (m == 'local') { yo = 0; return arranca(MOTOR.nueva([otros[0], h])); } if (m == 'bot') { yo = 0; return arranca(MOTOR.nueva([h, { n: azar(NOMBRES.filter(n => n != h.n)), k: alAzar(), j: Math.random() * 4 | 0 }])); }
    conecta(lugar ? RED.invitado() : RED.mia, h); sala(); };
  z.replaceChildren(el('div', {}, el('h2', {}, m == 'local' ? `Jugador ${otros.length + 1}` : 'Tu animal'), cv_, el('div', { className: 'fila' }, ...ESPECIE.map((e, i) => bot(e, () => { h.k = { ...deRaza(i, Math.random() * 7 | 0), ge: Math.random() * 4 | 0 }; pinta(); }))), el('label', { htmlFor: 'nom' }, 'Nombre'), inp, of, el('div', { className: 'fila' }, bot('Volver', () => { ver('cre', 0); portada(); }), bot('Listo', listo, 'hot')))); pinta(); ver('lob', 0); ver('cre', 1); z.scrollTop = 0;
}
/* ---------- Red ---------- */
let datosYo = null, salaAct = '', gente = new Map(), conectado = false;
const otro = () => { if (!S || modo != 'red') return null; const id = yo ? S.ids?.[0] : S.ids?.[1]; return gente.get(id); };
function conecta(cod, h) { salaAct = cod; gente = new Map(); rivalVisto = false; datosYo = { n: h.n, k: h.k, j: h.j }; RED.entra(cod, m => { gente = m; recibe(); }, ok => { conectado = ok; if (ok != null && S && !ok) aviso('Sin conexión. Reintentando…', 4000); if (!S) sala(); }); RED.pub({ h: datosYo, l: yo, ...(S ? { S } : {}) }); }
const valido = s => s && s.p?.length == 2 && Array.isArray(s.ev) && Array.isArray(s.ids) && s.p.every(p => C[p.c] && OFICIOS[p.j] && Array.isArray(p.m) && p.m.every(i => TRUCOS[i]) && p.e.every(i => !i || EQUIPO[i]));
function recibe() {
  if (modo != 'red') return; for (const [id, d] of gente) {
    const s = d.S; if (!valido(s) || !s.ids.includes(RED.yo) || !s.ids.includes(id) || id == RED.yo) continue;
    if (!S || s.id > S.id) { if (d.l === 0) { arranca(clon(s), true); aviso(s.v > 1 ? 'De vuelta a la partida' : `Empieza ${nom(S.t)}`); } }
    else if (s.id == S.id && s.v > S.v) { const salto = s.v > S.v + 1; S = clon(s); guarda(); RED.pub({ S }); if (salto && !ocupado) { arranca(S, true); aviso('Al día otra vez'); } else encola(S); }
  }
  if (!S && yo == 0) { const r = [...gente].find(([, d]) => d.l === 1 && d.h && !d.S); if (r) { const [id, d] = r, s = MOTOR.nueva([datosYo, { n: String(d.h.n || 'Rival').slice(0, 12), k: sano(d.h.k), j: d.h.j & 3 }]); s.ids = [RED.yo, id]; return arranca(s); } }
  if (S) { const on = !!otro(); if (on != rivalOn) { rivalOn = on; if (!on && rivalVisto) aviso(`${nom(1 - yo)} se ha desconectado`, 3500); rivalVisto ||= on; if (!ocupado && !hojaAb) turno(); } recogeMini(); } else sala();
}
function sala() {
  if (S || modo != 'red') return; const z = $('cre'), u = RED.enlace(), t = `¿Echamos una a Mala Pata? Entra aquí: ${u}`, llena = yo && [...gente.values()].some(d => d.S?.ids && !d.S.ids.includes(RED.yo)); ver('cre', 1);
  z.replaceChildren(el('div', {}, el('div', { className: 've' }, copia(retrato({ k: datosYo.k, j: datosYo.j, e: ['a' + datosYo.j + '0'] }))), el('h2', {}, llena ? 'Esa partida ya tiene a sus dos jugadores' : yo ? 'Entrando…' : 'Invita a tu rival'), el('p', {}, llena ? 'Pide que empiecen una nueva, o crea tú la tuya.' : !conectado ? 'Conectando…' : yo ? 'Esperando a quien te ha invitado. Tiene que tener el juego abierto.' : 'Mándale el enlace. La partida empieza sola en cuanto entre.'),
    yo ? '' : el('div', { className: 'fila' }, el('a', { className: 'b hot', href: 'https://wa.me/?text=' + encodeURIComponent(t), target: '_blank', rel: 'noopener' }, 'Enviar por WhatsApp'), bot('Copiar enlace', async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(u); b.textContent = 'Copiado'; } catch (x) { b.textContent = u; } })), bot('Volver', salir)));
}
function ayuda() {
  const z = $('ayu'), fila = (t, n) => el('div', {}, el('i', { style: `background:${MAPA.COLOR[t]}` }), n); z.replaceChildren(el('div', {}, el('h2', {}, 'Cómo se juega'), el('p', {}, 'Gana quien antes llegue a la Cima y venza a Don Severo. En tu turno puedes jugar un truco y luego tirar el dado, o descansar para recuperar 3 de vida.'), el('h3', {}, 'Casillas'), el('div', { className: 'ley' }, ...Object.entries(MAPA.NOMBRE).map(([t, n]) => fila(t, n))),
    el('h3', {}, 'Peleas'), el('p', {}, 'Cada lado tira un dado y suma su fuerza. El más alto pega. Si te va mal puedes huir: pierdes 2 monedas y retrocedes 3 casillas. Los guardianes no recuperan la vida que ya les has quitado, y llegan con 2 menos de fuerza para quien va detrás.'), el('h3', {}, 'Mala idea'), el('p', {}, 'Si caes donde está tu rival hay duelo: quien pierda suelta 3 monedas y retrocede 2. Si te quedas sin vida vuelves al principio de la zona y tu rival se lleva la mitad de tus monedas. Puedes guardar hasta 5 trucos.'), el('h3', {}, 'Mejorar'), el('p', {}, 'Cada monstruo da una estrella y cada guardián, dos. Con dos estrellas subes de nivel. Toca a un jugador para ver su equipo, y una casilla para saber qué es.'), bot('Entendido', () => ver('ayu', 0), 'hot gra'))); ver('ayu', 1); z.scrollTop = 0;
}

/* ---------- Arranque ---------- */
let ar = null; $('tab').addEventListener('pointerdown', e => { if (e.target != cv || !V) return; ar = { x: e.clientX, y: e.clientY, tx: cam.tx, ty: cam.ty, m: 0 }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (!ar) return; const k = cv.width / cv.clientWidth / cam.s, a = e.clientX - ar.x, b = e.clientY - ar.y; if (Math.hypot(a, b) > 8) ar.m = 1; if (ar.m) { cam.tx = ar.tx - a * k; cam.ty = ar.ty - b * k; } });
cv.addEventListener('pointerup', e => { if (ar && !ar.m) { const c = MAPA.casillaEn(e.clientX, e.clientY); if (c) aviso(c.t == 'G' ? `${BIOMAS[c.b].g.n}: fuerza ${BIOMAS[c.b].g.f}, ${BIOMAS[c.b].g.v} de vida` : MAPA.NOMBRE[c.t], 2600); } ar = null; }); cv.addEventListener('pointercancel', () => ar = null);
cv.addEventListener('wheel', e => { if (V) { cam.ty += e.deltaY / cam.s * 1.5; e.preventDefault(); } }, { passive: false });
$('j0').addEventListener('click', () => { if (!ocupado) ficha(0); }); $('j1').addEventListener('click', () => { if (!ocupado) ficha(1); }); $('bayu').addEventListener('click', ayuda); $('bson').addEventListener('click', () => { wake(); sonido = !sonido; bson(); if (ac) sonido ? ac.resume() : ac.suspend(); });
$('bsal').addEventListener('click', () => { if (ocupado) return; hoja(el('h2', {}, '¿Salir de la partida?'), el('p', {}, 'Se queda guardada en este aparato y puedes seguirla luego.'), bot('Salir', salir, 'hot'), bot('Seguir jugando', cierraHoja)); });
addEventListener('resize', MAPA.mide); new ResizeObserver(MAPA.mide).observe($('tab')); addEventListener('hashchange', () => { if (!S) { ver('cre', 0); portada(); } });
window.JUEGO = { get S() { return S; }, get ocupado() { return ocupado; }, manda };
bson(); portada(); MAPA.mide(); (document.fonts ? Promise.race([document.fonts.load('800 27px Grandstander', '?'), new Promise(r => setTimeout(r, 2500))]).catch(() => {}) : Promise.resolve()).then(() => { MAPA.prepara(); requestAnimationFrame(bucle); });
})();
