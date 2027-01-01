/* ================= PANTALLAS Y PARTIDAS ================= */
const secc = ['portada', 'banda', 'reglas', 'espera', 'mesa'], muestra = id => { secc.forEach(s => $(s).hidden = s != id); cierra(); };
const boton = (t, f, c) => { const b = nodo('button', c, t); b.onclick = () => { SON.toca(); f(b); }; return b; };
const cierra = () => $('velo').hidden = true, hoja = (...h) => { $('hoja').replaceChildren(...h); $('velo').hidden = false; $('hoja').scrollTop = 0; };
$('velo').onclick = e => { if (e.target == $('velo') && !$('velo').dataset.fijo) cierra(); };
const GESTOS = ['¡Ja!', 'Ay…', '¡Qué buena!', 'Piensa, piensa'];
let P = null;// partida en marcha

/* ---------- Ver una carta ---------- */
function verCarta(id) { const k = CARTAS[id]; hoja(Object.assign(hazCarta(id, Math.min(250, innerHeight * .34)), { className: 'c grande' }), nodo('h2', '', k.n), nodo('p', 'datos', TIPO[k.t] + (k.t == 'c' ? ` de ${k.s} ${k.s > 1 ? 'estrellas' : 'estrella'}, Fuerza ${k.f}` : k.t == 't' ? '. Escóndela: salta cuando atacan ese sitio' : '. Se usa en tu turno y se descarta')), nodo('p', '', k.x), ...(k.s > 1 ? [nodo('p', 'datos', k.s == 2 ? 'Para invocarla, ponla encima de una criatura tuya.' : 'Para invocarla, ponla encima de una criatura tuya y retira otra.')] : []), boton('Cerrar', cierra)); }

/* ---------- Portada ---------- */
const guardada = () => { try { const g = JSON.parse(RED.lee('zarpa-solo')); return g && g.v == VERSION && Array.isArray(g.log) ? g : null; } catch (e) { return null; } };
const VERSION = 1;
function portada(av) {
  deja(); muestra('portada'); musica(false); const inv = RED.hay && RED.invitado(), par = RED.hay && !inv && RED.pareja(), g = guardada(), o = [];
  $('saludo').textContent = av || (inv ? 'Te han retado a un duelo. Si es tu primera vez, mira antes cómo se juega.' : 'Un duelo de cartas para dos. Invoca, esconde, engaña.');
  if (inv) o.push(boton('Aceptar el duelo', () => conecta(inv), 'gordo'));
  else if (RED.hay) o.push(boton('Jugar con otra persona', () => conecta(RED.mia), 'gordo'));
  if (par) o.push(boton('Volver con mi última pareja', () => conecta(par), 'ancho'));
  if (g) o.push(boton('Seguir mi partida contra la máquina', () => solo(g), 'ancho'));
  o.push(boton('Contra la máquina', () => elige('solo'), RED.hay ? '' : 'gordo'), boton('Cómo se juega', () => reglas(), RED.hay ? '' : 'ancho')); $('opc').replaceChildren(...o);
}
document.querySelectorAll('.atras').forEach(b => b.onclick = () => { SON.toca(); portada(); });

/* ---------- Elegir banda ---------- */
let ban = RED.lee('zarpa-banda') in BANDAS ? RED.lee('zarpa-banda') : 'mapaches', niv = +(RED.lee('zarpa-nivel') || 0);
const JEFE = { mapaches: 'rey', zorros: 'colas', sapos: 'bruja' };
function elige(modo) {
  muestra('banda'); $('bt').textContent = 'Elige tu banda';
  const pon = () => {
    $('bl').replaceChildren(...Object.entries(BANDAS).flatMap(([b, k]) => {
      const q = nodo('button', 'ban'); q.setAttribute('aria-pressed', b == ban); q.style.backgroundColor = `var(--${b})`; q.innerHTML = `<img alt="" src="${arte(JEFE[b])}"><span><b>${k.n}</b><small>${k.lema}</small></span>`; q.onclick = () => { SON.toca(); ban = b; pon(); };
      if (b != ban) return [q]; const d = nodo('div', 'det'), t = nodo('div', 'tira'); for (const id of Object.keys(k.m)) { const c = hazCarta(id, 92); c.onclick = () => verCarta(id); t.append(c); } d.append(nodo('p', '', `${k.x} ${k.plan}`), t); return [q, d];
    }));
    $('bo').hidden = modo != 'solo'; $('bo').replaceChildren(...NIVEL.map((n, i) => { const b = boton(n.n, () => { niv = i; RED.graba('zarpa-nivel', i); pon(); }); b.setAttribute('aria-pressed', i == niv); return b; })); $('bj').textContent = `Jugar con los ${BANDAS[ban].n.toLowerCase()}`;
  };
  $('bj').onclick = () => { despierta(); RED.graba('zarpa-banda', ban); if (modo == 'solo') { const l = Object.keys(BANDAS).filter(b => b != ban); solo({ v: VERSION, sem: Math.random() * 2 ** 31 | 0, bandas: [ban, l[Math.random() * l.length | 0]], nivel: niv, log: [], ini: Math.random() * 2 | 0 }); } else lista(); }; pon();
}

/* ---------- Reglas ---------- */
function reglas() {
  const C = (id, w = 104) => hazCarta(id, w), dib = (b, ...x) => { const d = nodo('div', 'dib'); d.style.backgroundImage = `url(arte/${b}.webp)`; d.append(...x); return d; }, tap = () => { const c = hazCarta(null, 104); c.classList.add('tapada'); return c; }, pila2 = (a, b) => { const d = nodo('div', 'pila2'); d.append(b, a); return d; };
  const PAG = [
    ['Deja al rival sin vida', dib('mapaches', C('tragon', 92), nodo('b', '', 'contra'), C('mensajera', 92)), 'Cada uno empieza con 30 de vida y tres sitios para sus criaturas. El número de cada criatura es su Fuerza.', 'Al pelear gana la que tiene más. Aquí, 4 contra 3: la zorra se va y su dueño pierde la diferencia, 1 de vida. Si empatan, caen las dos.'],
    ['Invoca una criatura por turno', dib('zorros', C('chispa', 84), nodo('b', '', '+'), C('bailarina', 84), nodo('b', '', '='), C('colas', 100)), 'Las de 1 estrella van a un hueco libre. Las de 2 se ponen encima de una criatura tuya. Las de 3, encima de una y retirando otra más.', 'Hechizos y trampas puedes jugar todos los que quieras.'],
    ['Se ataca de frente', dib('sapos', C('renacuajo')), 'Cada criatura actúa una vez por turno: ataca al sitio que tiene enfrente o se mueve a un hueco de al lado.', 'Si enfrente no hay nadie, el golpe va directo a la vida del rival. Por eso importa tanto dónde pones cada carta.'],
    ['Esconde cartas boca abajo', dib('mapaches', pila2(C('carterista'), C('foso')), pila2(C('trampera'), tap())), 'Detrás de cada sitio cabe una carta escondida, aunque el sitio esté vacío. Si es una trampa, salta sola cuando el rival ataca ahí.', 'Puedes esconder cualquier otra carta como farol. Si el rival pica y ataca, robas 1 carta.'],
    ['Encadena y prepara', dib('sapos', C('seta', 88), C('bruja', 88), C('seta', 88)), 'Robas 2 cartas cada turno. El orden importa: pon a la Bruja encima de la Seta, la Seta explota al irse y la Bruja la trae de vuelta.', 'Toca cualquier carta para leerla, y toca su texto para verla en grande.'],
  ];
  muestra('reglas'); const r = $('rl'); r.replaceChildren(...PAG.map(([t, d, ...p]) => { const a = nodo('article'); a.append(d, nodo('h3', '', t), ...p.map(x => nodo('p', '', x))); return a; })); r.scrollLeft = 0;
  const pag = () => Math.round(r.scrollLeft / r.clientWidth), ve = i => i < 0 || i >= PAG.length ? portada() : r.scrollTo({ left: i * r.clientWidth, behavior: 'smooth' }), n = () => { $('rn').textContent = `${pag() + 1} de ${PAG.length}`; $('ra').disabled = pag() == 0; $('rs').textContent = pag() == PAG.length - 1 ? 'Entendido' : 'Siguiente'; };
  r.onscroll = n; n(); $('ra').onclick = () => ve(pag() - 1); $('rs').onclick = () => { SON.toca(); ve(pag() + 1); };
}

/* ---------- Partida ----------
   P.log = lo jugado en orden; de quién es cada jugada lo dice el turno */
function arranca(p) {
  P = p; const S = nueva(p.sem, p.bandas, p.ini); P.S = S; const previas = p.previas || [], fresca = !previas.length;
  if (fresca) { MESA.abre(S, opciones()); muestra('mesa'); S.ev = []; empieza(S); } else { empieza(S); for (const a of previas) { if (!vale(S, a)) break; aplica(S, a); } MESA.abre(S, opciones()); muestra('mesa'); S.ev = []; }
  musica(true); ciclo(P);
}
const opciones = () => ({ yo: P.yo, nombres: P.nombres, bandas: P.bandas, ver: verCarta, juega: a => { P.mia?.(a); } });
async function ciclo(p) {
  const S = p.S, vivo = () => P == p;
  while (vivo()) {
    const ev = S.ev; S.ev = []; if (ev.length) await MESA.anima(ev, vivo); if (!vivo()) return; MESA.pinta(clona(S));
    if (S.fin != null) return acaba(p);
    let a; if (p.fuera) a = p.fuera; else if (S.j == p.yo) { const q = new Promise(r => p.mia = r); MESA.turno(true); a = await q; p.mia = null; MESA.turno(false); } else a = await p.rival();
    if (!vivo()) return; if (!vale(S, a)) { console.error('jugada imposible', a); if (p.red) return hojaFija(nodo('h2', '', 'Las dos mesas no coinciden'), nodo('p', '', 'Recargad la página los dos y empezad otro duelo.'), boton('Salir', () => portada(), 'gordo')); continue; }
    const j = S.j; aplica(S, a); p.apunta(a, j);
  }
}
const hojaFija = (...h) => { hoja(...h); $('velo').dataset.fijo = 1; };
const deja = () => { P = null; delete $('velo').dataset.fijo; if (RED.sala) { const s = RED.sala; RED.sala = null; s.sal(); } };
/* Rendirse puede pasar en cualquier momento, también mientras piensa el otro */
function rinde(j) { const p = P; if (!p || p.S.fin != null) return; p.fuera = ['r', j]; if (p.mia) p.mia(p.fuera); else if (p.suelta) p.suelta(p.fuera); }
const colaDe = p => () => p.fuera ? Promise.resolve(p.fuera) : new Promise(r => { p.suelta = a => { p.suelta = null; r(a); }; p.mira?.(); });

function acaba(p) {
  const gano = p.S.fin == p.yo, id = gano ? JEFE[p.bandas[p.yo]] : 'foso'; gano ? SON.gana() : SON.pierde(); musica(false); if (!p.red) RED.graba('zarpa-solo', '');
  setTimeout(() => { if (P != p) return; hojaFija(Object.assign(hazCarta(id, Math.min(190, innerHeight * .28)), { className: 'c grande' }), nodo('h2', '', gano ? '¡Has ganado!' : `Gana ${p.nombres[1 - p.yo]}`), nodo('p', '', gano ? `En ${Math.ceil(p.S.t / 2)} rondas y con ${Math.max(0, p.S.vida[p.yo])} de vida.` : `Le quedaban ${Math.max(0, p.S.vida[1 - p.yo])} de vida. ¿Revancha?`),
    boton('Revancha', () => { delete $('velo').dataset.fijo; P = null; elige(p.red ? 'red' : 'solo'); }, 'gordo'), boton('Ver la mesa', () => { delete $('velo').dataset.fijo; cierra(); MESA.aviso('Fin de la partida', 'Abre el menú para jugar otra.'); }), boton('Salir', () => portada())); }, 500);
}

/* ---------- Contra la máquina ---------- */
function solo(g) {
  deja(); g.log ||= []; const graba = () => RED.graba('zarpa-solo', JSON.stringify(g)); graba(); const p = { sem: g.sem, bandas: g.bandas, ini: g.ini, yo: 0, nombres: ['Tú', BANDAS[g.bandas[1]].n], previas: [...g.log], apunta(a) { g.log.push(a); if (p.S.fin == null) graba(); } };
  p.rival = async () => { await espera(420); return p.fuera || piensa({ ...clona(p.S), ev: null }, g.nivel); }; arranca(p);
}

/* ---------- Dos móviles ---------- */
const sala = (t, x, ...b) => { muestra('espera'); $('et').textContent = t; $('ex').textContent = x; $('eb').replaceChildren(...b); };
async function conecta(cod) {
  deja(); sala('Conectando…', 'Un momento.', boton('Cancelar', () => portada())); let s;
  try { s = await RED.entra(cod, (q, n) => alRed(s, q, n)); } catch (e) { return portada(e.message == 'llena' ? 'En ese duelo ya hay dos jugadores. Si eras tú desde otro navegador, prueba dentro de un minuto.' : 'No hay conexión. Revisa internet y prueba otra vez.'); }
  if ($('espera').hidden) return s.sal(); RED.sala = s;
  if (s.mio && s.suyo && s.mio.n == s.suyo.n && s.mio.v == VERSION && !acabada(s)) { s.publica(s.mio); return empiezaRed(s); }
  if (s.rol == 'g' && !s.suyo) { RED.sala = null; s.sal(); return portada('Ese duelo todavía no está abierto. Pide a la otra persona que entre primero.'); }
  s.mio ||= { n: 0, a: [] }; elige('red');
}
/* Une las jugadas de los dos en orden: siempre juega quien tiene el turno */
function repasa(s) { const h = s.rol == 'h' ? s.mio : s.suyo, g = s.rol == 'h' ? s.suyo : s.mio, S = nueva(h.sem, [h.b, g.b], (h.sem + h.n) & 1), L = [h.a, g.a], i = [0, 0], log = []; empieza(S); while (S.fin == null && i[S.j] < L[S.j].length) { const j = S.j, a = L[j][i[j]++]; if (!vale(S, a)) break; aplica(S, a); log.push(a); } return { S, log, i, h, g }; }
const acabada = s => { try { return s.mio.r || s.suyo.r || repasa(s).S.fin != null; } catch (e) { return true; } };
const nombre = () => RED.lee('zarpa-nombre') || '';
function lista() {
  const s = RED.sala; if (!s) return portada('Se ha cortado la conexión.');
  const sigue = () => { const m = s.mio.n || 0, o = s.suyo?.n || 0; s.publica({ nom: nombre(), v: VERSION, n: o > m ? o : m + 1, b: ban, sem: Math.random() * 2 ** 31 | 0, a: [] }); prueba(s); };
  if (nombre()) return sigue();
  const i = nodo('input'); i.id = 'nombre'; i.maxLength = 14; i.autocomplete = 'off'; i.style.cssText = 'font:inherit;font-size:20px;min-height:50px;border:2px solid #341b3d;border-radius:12px;padding:0 12px;background:#fff;color:#341b3d;width:100%'; const l = nodo('label', '', 'Tu nombre'); l.htmlFor = 'nombre';
  hoja(nodo('h2', '', '¿Cómo te llamas?'), l, i, boton('Listo', () => { RED.graba('zarpa-nombre', i.value.trim() || 'Sin nombre'); cierra(); sigue(); }, 'gordo')); i.focus();
}
function prueba(s) {
  if (RED.sala != s || P || !s.mio?.b) return; if (s.suyo && s.suyo.n == s.mio.n && s.suyo.b) return s.suyo.v != VERSION || s.mio.v != VERSION ? sala('Versiones distintas', 'Recargad la página los dos para tener la última versión.', boton('Salir', () => portada())) : empiezaRed(s);
  if (s.esta) return sala('Falta la otra persona', 'Ya está dentro. Empezáis en cuanto elija banda.', boton('Salir', () => portada()));
  if (s.rol == 'g') return sala('Esperando', 'La otra persona no está conectada ahora mismo.', boton('Salir', () => portada()));
  const w = nodo('a', 'gordo', 'Invitar por WhatsApp'); w.href = 'https://wa.me/?text=' + encodeURIComponent(`Te reto a un duelo de Zarpa y Trampa: ${RED.enlace()}`); w.target = '_blank'; w.rel = 'noopener';
  sala('Reta a alguien', 'Envía este enlace y deja la página abierta. El enlace es siempre el mismo, así que sirve para otros días.', w, boton('Copiar enlace', async b => { try { await navigator.clipboard.writeText(RED.enlace()); b.textContent = 'Copiado'; } catch (e) { b.replaceWith(nodo('code', '', RED.enlace())); } }), boton('Salir', () => portada()));
}
function empiezaRed(s) {
  const r = repasa(s), yo = s.rol == 'h' ? 0 : 1, n = s.mio.n; let i = r.i[1 - yo], j = r.i[yo];// por dónde va cada lista
  const p = { red: s, n, sem: r.h.sem, bandas: [r.h.b, r.g.b], ini: (r.h.sem + n) & 1, yo, nombres: [0, 1].map(q => q == yo ? 'Tú' : (q ? r.g : r.h).nom || 'Rival'), previas: r.log };
  p.apunta = (a, j) => { if (a[0] == 'r') { if (a[1] == yo) s.publica({ ...s.mio, r: 1 }); return; } if (j == yo) s.publica({ ...s.mio, a: [...s.mio.a, a] }); };
  p.mira = () => { if (p.suelta && s.suyo.n == n && i < s.suyo.a.length) p.suelta(s.suyo.a[i++]); }; const q = colaDe(p); p.rival = () => q();
  arranca(p); alRed(s, 'esta');
}
function alRed(s, q, n) {
  if (!s || RED.sala != s) return; if (q == 'gesto') { if (P && GESTOS[n]) MESA.globo(1 - P.yo, GESTOS[n]); return; }
  if (!P) { if (!$('espera').hidden) prueba(s); return; }
  if (q == 'suyo') { if (s.suyo.n == P.n && s.suyo.r) return rinde(1 - P.yo); P.mira?.(); }
  $('n1').textContent = P.nombres[1 - P.yo]; const av = s.red === false ? 'Sin conexión…' : !s.esta ? 'Se ha desconectado' : ''; clearTimeout(P.tav); if (av) P.tav = setTimeout(() => { if (P && RED.sala == s && P.S.fin == null && (s.red === false || !s.esta)) MESA.globo(1 - P.yo, av); }, 2500);
}

/* ---------- Botones de la mesa ---------- */
$('fin').onclick = () => P?.mia?.(['f']);
$('pilas').onclick = () => { const S = P?.S; if (!S) return; const t = nodo('div', 'tira'); [...S.pila[P.yo]].reverse().forEach(u => { const c = hazCarta(S.ids[u], 96); c.onclick = () => verCarta(S.ids[u]); t.append(c); }); hoja(nodo('h2', '', 'Tus descartes'), nodo('p', '', S.pila[P.yo].length ? 'La primera es la última que se fue.' : 'Todavía no hay ninguna.'), t, boton('Cerrar', cierra)); };
$('menu').onclick = () => {
  SON.toca(); if (!P) return; const p = P, g = nodo('div', 'reac'); GESTOS.forEach((t, i) => g.append(boton(t, () => { cierra(); MESA.globo(p.yo, t); p.red?.gesto(i); })));
  hoja(nodo('h2', '', 'Menú'), ...(p.red ? [g] : []), boton(mudo ? 'Activar el sonido' : 'Quitar el sonido', b => { mudo = !mudo; RED.graba('zarpa-mudo', mudo ? 1 : 0); b.textContent = mudo ? 'Activar el sonido' : 'Quitar el sonido'; }),
    ...(p.S.fin != null ? [boton('Revancha', () => { P = null; elige(p.red ? 'red' : 'solo'); }, 'gordo')] : [boton('Rendirme', b => { if (b.dataset.si) { cierra(); rinde(p.yo); } else { b.dataset.si = 1; b.textContent = '¿Seguro? Toca otra vez'; } })]), boton(p.red ? 'Salir (podéis seguir luego)' : 'Salir (se guarda la partida)', () => portada()), boton('Cerrar', cierra));
};
addEventListener('hashchange', () => { if (!P) portada(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) AU?.resume?.(); });
portada();
