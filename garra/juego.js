/* ================= TRES EN GARRA: PANTALLA Y PARTIDAS ================= */
const $ = i => document.getElementById(i), espera = ms => new Promise(r => setTimeout(r, ms)), calma = matchMedia('(prefers-reduced-motion:reduce)').matches, VERSION = 1;
const nodo = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const boton = (t, f, c) => { const b = nodo('button', c, t); b.onclick = () => { SON.toca(); f(b); }; return b; };
const ico = (i, c = '') => `<svg class="${c}" aria-hidden="true"><use href="#i-${i}"/></svg>`, fi = e => `<img alt="${EL[e]}" src="arte/ficha${e}.webp">`;
const VERBO = ['El fuego quema la planta', 'El agua apaga el fuego', 'La planta bebe el agua'], GESTOS = ['¡Ja!', '¡Ay!', '¡Qué buena!', 'Te leo la mente'];
const truco = c => num(c) == 1 ? 'Trampa' : num(c) == 2 ? 'Ladrón' : '';
function carta(c, conTruco, et = 'div') { const k = nodo(et, 'k'); k.style.setProperty('--e', `var(--e${elem(c)})`); const t = conTruco && truco(c); k.innerHTML = `<img alt="" src="arte/${c}.webp"><b>${num(c)}</b><img class="s" alt="" src="arte/ficha${elem(c)}.webp">${t ? `<u>${t}</u>` : ''}`; k.classList.toggle('tr', !!t); k.setAttribute('aria-label', `${EL[elem(c)]} ${num(c)}${t ? ', ' + t : ''}`); return k; }
const tapada = () => { const k = nodo('div', 'k du'); k.append(nodo('span', '', '?')); return k; };
let P = null, sel = null;

/* ---------- Dibujar la mesa ---------- */
function tablero(el, l, o = {}) { const n = cuenta(l), f = o.fan != null ? [o.fan, n[o.fan]] : null, cl = o.claves || [], r = raya(l) || []; el.innerHTML = [2, 1, 0].map(h => [0, 1, 2].map(e => `<i data-e="${e}" class="${cl.includes(e) && h == n[e] ? 'cla' : ''} ${r.some(x => x[0] == e && x[1] == h) ? 'ray' : ''}">${h < n[e] ? fi(e) : f && f[0] == e && f[1] == h ? fi(e).replace('<img', '<img class="fan"') : ''}</i>`).join('')).join(''); }
function pinta() {
  const { S, yo } = P, k = 1 - yo, c = sel, M = S.mano[yo]; tablero($('t0'), S.fichas[yo], { claves: faltan(S.fichas[yo]), fan: c != null ? elem(c) : null }); tablero($('t1'), S.fichas[k], { claves: faltan(S.fichas[k]) });
  for (const [q, j] of [[0, yo], [1, k]]) $('c' + q).innerHTML = [0, 1].map(i => ico('co', i < S.coronas[j] ? 'si' : '')).join(''); $('n1').textContent = P.nombres[k]; $('asa').textContent = `Asalto ${S.asalto}`;
  const orden = [...S.mano[k]].map(elem).sort();// ordenadas por elemento: el orden no delata nada
  $('suya').replaceChildren(...orden.map(e => { const d = nodo('div'); d.style.backgroundImage = `url(arte/dorso${e}.webp)`; d.setAttribute('aria-label', EL[e]); if (c != null) { const r = puede(elem(c), e) ? 'si' : puede(e, elem(c)) ? 'no' : 'ig'; d.innerHTML = `<span class="${r}_">${ico(r)}</span>`; } return d; }));
  $('mano').replaceChildren(...[...M].sort((a, b) => a - b).map(x => { const b = carta(x, S.trucos, 'button'); b.classList.toggle('sel', x == c); b.onclick = () => toca(x); return b; })); $('mano').classList.toggle('no', !P.pide);
  const fa = faltan(S.fichas[k]), fm = faltan(S.fichas[yo]), a1 = $('av1'), a0 = $('av0'); a1.className = fa.length ? 'ojo' : ''; a1.innerHTML = fa.length ? `¡Cuidado! Gana si te vence con ${fa.map(fi).join('')}` : 'Estas son sus cartas: ves el color, no el número.';
  if (c != null) { const e = elem(c), g = orden.filter(x => puede(e, x)).length, p = orden.filter(x => puede(x, e)).length, t = S.trucos && truco(c); a0.textContent = t == 'Trampa' ? 'Si pierde, el rival no gana ficha.' : t ? 'Si gana, le quita su última ficha.' : `Gana a ${g}, pierde con ${p}${orden.length - g - p ? ` y con ${orden.length - g - p} decide el número` : ''}.`; }
  else a0.innerHTML = !P.pide ? '' : fm.length ? `¡Te falta una! Gana con ${fm.map(fi).join('')}` : S.ronda == 0 && S.asalto == 1 ? 'Toca una carta y mira a cuáles gana.' : 'Haz tres en raya.';
  const b = $('jugar'); b.disabled = c == null || !P.pide; b.textContent = !P.pide ? P.elegida != null ? 'Esperando al rival…' : 'Mira qué pasa…' : c == null ? 'Elige una carta' : '¡Jugar esta!';
}
const toca = x => { if (!P?.pide) return; SON.toca(); if (sel == x) return lanza(); sel = x; pinta(); };
const lanza = () => { if (P?.pide && sel != null) { const c = sel, f = P.pide; P.pide = null; P.elegida = c; sel = null; f(c); } };
$('jugar').onclick = lanza;
$('ciclo').innerHTML = `${fi(0)}<span>quema</span>${ico('fl')}${fi(2)}<span>bebe</span>${ico('fl')}${fi(1)}<span>apaga</span>${ico('fl')}${fi(0)}`;

/* ---------- Efectos ---------- */
const FX = { p: [], on: false }, COL = [['#ff5a2a', '#ffb02e', '#ffe08a'], ['#2f8fdc', '#8fd8f8', '#ffffff'], ['#4fa544', '#9be05a', '#e0ffa0']];
function bucle() { const c = $('fx'), d = Math.min(2, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight; if (c.width != W * d | 0) { c.width = W * d; c.height = H * d; } const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); FX.p = FX.p.filter(p => (p.t += 1 / 60) < p.v); for (const p of FX.p) { p.x += p.dx; p.y += p.dy; p.dy += p.g; p.dx *= .97; x.globalAlpha = 1 - p.t / p.v; x.fillStyle = p.c; x.save(); x.translate(p.x, p.y); x.rotate(p.a += p.w); x.beginPath(); if (p.e == 2) x.ellipse(0, 0, p.r * 1.5, p.r * .7, 0, 0, 7); else x.arc(0, 0, p.r, 0, 7); x.fill(); x.restore(); } x.globalAlpha = 1; if (FX.p.length) requestAnimationFrame(bucle); else FX.on = false; }
const medio = e => { const r = e.getBoundingClientRect(), m = $('mesa').getBoundingClientRect(); return [r.left - m.left + r.width / 2, r.top - m.top + r.height / 2]; };
function chispas(el, e, n = 34, v = 7) { if (calma) return; const [x, y] = medio(el); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, q = v * (.3 + Math.random()); FX.p.push({ x, y, dx: Math.cos(a) * q, dy: Math.sin(a) * q - 1, g: e == 0 ? -.1 : e == 1 ? .25 : .07, r: 3 + Math.random() * 6, c: COL[e][i % 3], v: .5 + Math.random() * .7, t: 0, a, w: (Math.random() - .5) * .3, e }); } if (!FX.on) { FX.on = true; requestAnimationFrame(bucle); } }
const grita = t => { const g = $('grito'); g.textContent = t; if (t && !calma) g.animate([{ scale: .3, opacity: 0 }, { scale: 1.15, opacity: 1, offset: .6 }, { scale: 1 }], 300); };
const mueve = (e, k, ms) => calma ? Promise.resolve() : e.animate(k, { duration: ms, easing: 'ease-in-out', fill: 'forwards' }).finished;
async function vuela(src, de, a, ms = 480) { const A = de.getBoundingClientRect(), B = a.getBoundingClientRect(), i = nodo('img', 'vuela'); i.src = src; const w = B.width * 1.08; i.style.cssText = `width:${w}px;height:${w}px;left:${A.left + A.width / 2 - w / 2}px;top:${A.top + A.height / 2 - w / 2}px`; document.body.append(i); const dx = B.left + B.width / 2 - A.left - A.width / 2, dy = B.top + B.height / 2 - A.top - A.height / 2; await mueve(i, [{ transform: 'scale(.4)' }, { transform: `translate(${dx * .4}px,${dy * .4 - 30}px) scale(2.1)`, offset: .45 }, { transform: `translate(${dx}px,${dy}px)` }], ms); i.remove(); }
const tiembla = () => { const m = $('mesa'); m.classList.remove('tie'); m.offsetWidth; m.classList.add('tie'); navigator.vibrate?.(35); };

/* Enseña las dos cartas y lo que ha pasado. antes = fichas de antes de la ronda */
async function resuelve(p, r, antes, trucos) {
  const { S, yo } = p, k = 1 - yo, vivo = () => P == p, suya = carta(r.c[k], trucos), mia = $('h0').firstChild, H = [null, null]; H[yo] = $('h0'); H[k] = $('h1');
  const q = [...$('suya').children].find(d => d.getAttribute('aria-label') == EL[elem(r.c[k])]); if (q) q.style.visibility = 'hidden';
  const t = $('h1').firstChild; if (t) await mueve(t, [{ transform: 'none' }, { transform: 'scaleX(0)' }], 130); $('h1').replaceChildren(suya); SON.esconde(); await mueve(suya, [{ transform: 'scaleX(0)' }, { transform: 'scale(1.12)' }, { transform: 'none' }], 260); await espera(350); if (!vivo()) return;
  if (r.w < 0) { grita('¡Empate!'); SON.farol(); await espera(1000); }
  else {
    const g = r.w == yo, W = H[r.w].firstChild, L = H[1 - r.w].firstChild, e = elem(r.c[r.w]), dx = (r.w == yo ? -1 : 1) * 46; H[r.w].style.zIndex = 3;
    await mueve(W, [{ transform: 'none' }, { transform: `translateX(${-dx * .5}px) rotate(${-dx * .1}deg)`, offset: .5 }, { transform: `translateX(${dx}px) scale(1.12)` }], 330); SON[EL[e]](); SON.golpe(); tiembla(); chispas(L, e); grita(r.igual ? `${num(r.c[r.w])} gana a ${num(r.c[1 - r.w])}` : VERBO[e]);
    mueve(L, [{ transform: 'none', filter: 'none' }, { transform: 'scale(.82) rotate(7deg)', filter: 'grayscale(1) brightness(.7)' }], 260); mueve(W, [{ transform: `translateX(${dx}px) scale(1.12)` }, { transform: 'scale(1.06)' }], 260); await espera(1050); if (!vivo()) return;
    if (r.trampa) { SON.trampa(); tiembla(); grita(g ? '¡Era una trampa! Sin ficha' : '¡Ha caído en tu trampa!'); chispas(W, 0, 40, 9); mueve(W, [{ transform: 'scale(1.06)' }, { transform: 'scale(.85) rotate(-8deg)', filter: 'grayscale(1)' }], 250); await espera(1450); }
    else {
      const tab = $(g ? 't0' : 't1'), otr = $(g ? 't1' : 't0'), fs = antes.map(l => [...l]), cas = (T, e, h) => T.children[(2 - h) * 3 + e]; await vuela(`arte/ficha${e}.webp`, W, cas(tab, e, cuenta(fs[r.w])[e])); if (!vivo()) return; fs[r.w].push(r.ficha); tablero(tab, fs[r.w]); SON.ficha();
      if (r.quita != null) { await espera(250); grita(g ? '¡Le quitas una ficha!' : '¡Te quita una ficha!'); SON.farol(); const h = cuenta(fs[1 - r.w])[r.quita] - 1, c = cas(otr, r.quita, h); vuela(`arte/ficha${r.quita}.webp`, c, W, 420); c.innerHTML = ''; await espera(1100); }
    }
    H[r.w].style.zIndex = ''; if (S.gana != null) { grita(g ? '¡Tres en raya!' : 'Te hace tres en raya'); g ? SON.gana() : SON.pierde(); chispas($(g ? 't0' : 't1'), 0, 40, 9); await espera(1900); } else await espera(350);
  }
  grita('');
}

/* ---------- Partida ---------- */
function arranca(p) {
  deja(!!p.red); P = p; sel = null; p.S ||= nueva(p.sem); muestra('mesa'); $('h0').replaceChildren(); $('h1').replaceChildren(); musica(true); ciclo(p);
}
async function ciclo(p) {
  const vivo = () => P == p, { S, yo } = p, k = 1 - yo;
  while (vivo()) {
    if (p.fuera != null) S.fin = 1 - p.fuera; if (S.fin != null) return acaba(p);
    if (S.gana != null) { const g = S.gana == yo; reparte(S); if (S.asalto == 2) await trucos(g); else await nuevoAsalto(g, S.asalto); if (!vivo()) return; if (p.fuera != null) continue; }
    $('h0').replaceChildren(nodo('span', '', 'Tu carta')); $('h1').replaceChildren(nodo('span', '', 'Está pensando…')); let suya = null;
    const ella = p.rival().then(c => { suya = c; if (vivo() && p.fuera == null) $('h1').replaceChildren(tapada()); return c; });
    const mia = p.ya ? p.ya.shift() : await new Promise(r => { p.pide = r; p.elegida = null; pinta(); }); if (p.ya && !p.ya.length) p.ya = null; if (!vivo()) return; if (p.fuera != null) { p.pide = null; continue; }
    p.pide = null; p.elegida = mia; pinta(); const mm = [...$('mano').children].find(b => b.getAttribute('aria-label') == carta(mia, S.trucos).getAttribute('aria-label')); if (mm) mm.style.visibility = 'hidden';
    $('h0').replaceChildren(carta(mia, S.trucos)); SON.pon(); p.dice?.(mia); await Promise.race([ella, new Promise(r => p.corta = r)]); if (!vivo()) return; if (p.fuera != null) continue;
    if (!S.mano[k].includes(suya) || !S.mano[yo].includes(mia)) return hojaFija(nodo('h2', '', 'Las dos mesas no coinciden'), nodo('p', '', 'Recargad la página los dos y empezad otra.'), boton('Salir', () => portada(), 'gordo'));
    p.elegida = null; pinta(); if (mm) { const m2 = [...$('mano').children].find(b => b.getAttribute('aria-label') == mm.getAttribute('aria-label')); if (m2) m2.style.visibility = 'hidden'; }
    const antes = S.fichas.map(l => [...l]), tr = S.trucos, r = juega(S, ...(yo ? [suya, mia] : [mia, suya])); await resuelve(p, r, antes, tr); if (vivo()) { sel = null; pinta(); }
  }
}
const fuera = j => { const p = P; if (!p || p.S.fin != null) return; p.fuera = j; p.pide?.(-1); p.corta?.(); };// alguien se rinde
function acaba(p) {
  const g = p.S.fin == p.yo; musica(false); g ? SON.gana() : SON.pierde(); const c = carta(g ? 14 : 0); c.classList.add('fina');
  hojaFija(c, nodo('h2', '', g ? '¡Has ganado!' : `Gana ${p.nombres[1 - p.yo]}`), nodo('p', '', `${p.S.coronas[p.yo]} a ${p.S.coronas[1 - p.yo]} en asaltos.${g ? '' : ' ¿Otra?'}`), boton('Revancha', () => { suelta(); if (p.red) { P = null; lista(); } else solo(p.nivel); }, 'gordo'), boton('Salir', () => portada()));
}
const hoja = (...h) => { $('hoja').replaceChildren(...h); $('velo').hidden = false; $('hoja').scrollTop = 0; }, cierra = () => $('velo').hidden = true, hojaFija = (...h) => { hoja(...h); $('velo').dataset.fijo = 1; }, suelta = () => { delete $('velo').dataset.fijo; cierra(); };
$('velo').onclick = e => { if (e.target == $('velo') && !$('velo').dataset.fijo) cierra(); };
const pausa = (...h) => new Promise(r => { const p = P; p.corta = () => { suelta(); r(); }; hojaFija(...h, boton('Seguir', () => { suelta(); r(); }, 'gordo')); });
const marcador = g => g ? 'Este asalto es tuyo' : 'Asalto para el rival', filaT = (c, t, x) => { const d = nodo('div', 'tru'), q = nodo('div'); q.append(nodo('h3', '', t), nodo('p', '', x)); d.append(carta(c, true), q); return d; };
const trucos = g => pausa(nodo('h2', '', marcador(g)), nodo('p', '', 'Gana quien se lleve 2 asaltos. Desde ahora, las cartas bajas tienen truco:'), filaT(10, 'Los 1 son trampas', 'Si pierden, el rival se queda sin ficha.'), filaT(6, 'Los 2 son ladrones', 'Si ganan, además le quitan al rival su última ficha.'));
const nuevoAsalto = g => pausa(nodo('h2', '', marcador(g)), nodo('p', '', 'Vais 1 a 1. Quien gane este asalto, gana la partida.'));

/* ---------- Portada y explicación ---------- */
const secc = ['portada', 'espera', 'mesa'], muestra = id => { secc.forEach(s => $(s).hidden = s != id); suelta(); };
const deja = red => { if (P) { const p = P; P = null; p.corta?.(); } if (!red && RED.sala) { const s = RED.sala; RED.sala = null; s.sal(); } };
function portada(av) {
  deja(); muestra('portada'); musica(false); const inv = RED.hay && RED.invitado(), par = RED.hay && !inv && RED.pareja(), o = [];
  $('saludo').textContent = av || (inv ? '¡Te han retado!' : 'Fuego, agua, planta y tres en raya.');
  if (inv) o.push(boton('Aceptar el reto', () => sabe(() => conecta(inv)), 'gordo')); else if (RED.hay) o.push(boton('Jugar con otra persona', () => sabe(() => conecta(RED.mia)), 'gordo'));
  if (par) o.push(boton('Volver con mi última pareja', () => conecta(par), 'ancho')); o.push(boton('Contra la máquina', () => sabe(nivel), RED.hay ? '' : 'gordo'), boton('Cómo se juega', () => explica(cierra, 'Entendido'), RED.hay ? '' : 'ancho')); $('opc').replaceChildren(...o);
}
const sabe = f => RED.lee('garra-sabe') ? f() : explica(() => { RED.graba('garra-sabe', 1); cierra(); f(); }, '¡A jugar!');
function explica(f, t) {
  const tri = nodo('div', 'tri'); tri.innerHTML = [[0, 'quema', 2], [2, 'bebe', 1], [1, 'apaga', 0]].map(([a, v, b]) => `<div>${fi(a)}<span>${v}${ico('fl')}</span>${fi(b)}</div>`).join('');
  const ra = nodo('div', 'rayas'); for (const [l, x] of [[[0, 1, 2], 'una de cada'], [[1, 1, 1], 'o tres iguales']]) { const d = nodo('div'), b = nodo('div', 'tab'); tablero(b, l); d.append(b, nodo('span', '', x)); ra.append(d); }
  hoja(nodo('h2', '', 'Elegís carta a la vez'), tri, nodo('p', '', 'Mismo elemento: gana el número más alto. Quien gana pone una ficha.'), nodo('h2', '', 'Gana el tres en raya'), ra, boton(t, f, 'gordo'));
}
const nivel = () => hoja(nodo('h2', '', 'Contra la máquina'), boton('Fácil', () => solo(0), 'gordo'), boton('Lista', () => solo(1), 'gordo'), boton('Volver', cierra));
function solo(nv) { const p = { yo: 0, nivel: nv, sem: Math.random() * 2 ** 31 | 0, nombres: ['Tú', nv ? 'Máquina lista' : 'Máquina fácil'] }; p.rival = async () => { const c = piensa(p.S, 1, nv); await espera(500 + Math.random() * 900); return c; }; arranca(p); }

/* ---------- Dos móviles: cada uno publica la lista de cartas que ha jugado ---------- */
const sala = (t, x, ...b) => { muestra('espera'); $('et').textContent = t; $('ex').textContent = x; $('eb').replaceChildren(...b, boton('Salir', () => portada())); };
async function conecta(cod) {
  deja(); sala('Conectando…', 'Un momento.'); let s; try { s = await RED.entra(cod, (q, n) => alRed(s, q, n)); } catch (e) { return portada(e.message == 'llena' ? 'En esa partida ya hay dos personas. Si eras tú desde otro navegador, prueba dentro de un minuto.' : 'No hay conexión. Revisa internet y prueba otra vez.'); }
  if ($('espera').hidden) return s.sal(); RED.sala = s; if (s.rol == 'g' && !s.suyo) { RED.sala = null; s.sal(); return portada('Esa partida todavía no está abierta. Pide a la otra persona que entre primero.'); }
  if (s.mio && s.suyo && s.mio.n == s.suyo.n && s.mio.v == VERSION && !repasa(s).fin) { s.publica(s.mio); return prueba(s); } s.mio ||= { n: 0, a: [] }; lista();
}
/* Vuelve a jugar lo que ya han jugado los dos */
function repasa(s) { const h = s.rol == 'h' ? s.mio : s.suyo, g = s.rol == 'h' ? s.suyo : s.mio, S = nueva((h.sem + h.n) | 0); let i = 0; for (; i < Math.min(h.a.length, g.a.length) && S.fin == null; i++) { if (S.gana != null) reparte(S); if (!S.mano[0].includes(h.a[i]) || !S.mano[1].includes(g.a[i])) return { fin: true }; juega(S, h.a[i], g.a[i]); } return { S, i, h, g, fin: S.fin != null || !!h.r || !!g.r }; }
function lista() {
  const s = RED.sala; if (!s) return portada('Se ha cortado la conexión.'); const sigue = () => { const m = s.mio.n || 0, o = s.suyo?.n || 0; s.publica({ nom: RED.lee('garra-nombre'), v: VERSION, n: o > m ? o : m + 1, sem: Math.random() * 2 ** 31 | 0, a: [] }); prueba(s); }; if (RED.lee('garra-nombre')) return sigue();
  const i = nodo('input'); i.id = 'nombre'; i.maxLength = 12; i.autocomplete = 'off'; i.style.cssText = 'font:inherit;font-size:20px;min-height:52px;border:2px solid #4a2a22;border-radius:14px;padding:0 12px;background:#fff;color:#4a2a22;width:100%'; const l = nodo('label', '', 'Tu nombre'); l.htmlFor = 'nombre'; hojaFija(nodo('h2', '', '¿Cómo te llamas?'), l, i, boton('Listo', () => { RED.graba('garra-nombre', i.value.trim() || 'Sin nombre'); suelta(); sigue(); }, 'gordo')); i.focus();
}
function prueba(s) {
  if (RED.sala != s || P || !s.mio?.v || !$('velo').hidden) return; const par = s.suyo && s.suyo.n == s.mio.n;
  if (par && s.esta) return s.suyo.v != s.mio.v ? sala('Versiones distintas', 'Recargad la página los dos para tener la última versión.') : empiezaRed(s);
  if (s.esta) return sala('Falta la otra persona', 'Está dentro. Empezáis en cuanto pulse Revancha.'); if (s.rol == 'g') return sala('Esperando', 'La otra persona no está conectada ahora mismo.');
  const w = nodo('a', 'gordo', 'Invitar por WhatsApp'); w.href = 'https://wa.me/?text=' + encodeURIComponent(`¿Una partida rápida a Tres en Garra? ${RED.enlace()}`); w.target = '_blank'; w.rel = 'noopener';
  sala('Reta a alguien', 'Envía este enlace y deja la página abierta. Siempre es el mismo, así que sirve para otros días.', w, boton('Copiar enlace', async b => { try { await navigator.clipboard.writeText(RED.enlace()); b.textContent = 'Copiado'; } catch (e) { b.replaceWith(nodo('code', '', RED.enlace())); } }));
}
function empiezaRed(s) {
  const r = repasa(s), yo = s.rol == 'h' ? 0 : 1, n = s.mio.n, p = { red: s, n, yo, S: r.S, nombres: yo ? [r.h.nom || 'Rival', 'Tú'] : ['Tú', r.g.nom || 'Rival'] }; let i = r.i; if (s.mio.a.length > i) p.ya = s.mio.a.slice(i);// ya había elegido antes de recargar
  const mia = s.mio.a.length; let hechas = r.i; p.dice = c => { if (++hechas > mia) s.publica({ ...s.mio, a: [...s.mio.a, c] }); };
  p.rival = () => new Promise(ok => { p.mira = () => { if (s.suyo.n == n && s.suyo.a.length > i) { p.mira = null; ok(s.suyo.a[i++]); } }; p.mira(); }); arranca(p);
}
function alRed(s, q, n) {
  if (!s || RED.sala != s) return; if (q == 'gesto') { if (P && GESTOS[n]) globo(1, GESTOS[n]); return; } if (!P) { if (!$('espera').hidden) prueba(s); return; }
  if (q == 'suyo') { if (s.suyo.n == P.n && s.suyo.r) return fuera(1 - P.yo); P.mira?.(); } clearTimeout(P.tav); const p = P; if (s.red === false || !s.esta) p.tav = setTimeout(() => { if (P == p && p.S.fin == null && (s.red === false || !s.esta)) globo(1, s.red === false ? 'Sin conexión…' : 'Se ha desconectado'); }, 2500);
}
function globo(q, t) { const e = nodo('div', 'globo', t), y = medio($(q ? 't1' : 't0'))[1]; e.style.cssText = `right:16px;top:${y - 20}px`; $('mesa').append(e); SON.toca(); setTimeout(() => e.remove(), 2300); }
$('menu').onclick = () => {
  if (!P) return; SON.toca(); const p = P, g = nodo('div', 'reac'); GESTOS.forEach((t, i) => g.append(boton(t, () => { cierra(); globo(0, t); p.red?.gesto(i); })));
  hoja(nodo('h2', '', 'Menú'), ...(p.red ? [g] : []), boton('Cómo se juega', () => explica(cierra, 'Entendido')), boton(mudo ? 'Activar el sonido' : 'Quitar el sonido', b => { mudo = !mudo; RED.graba('garra-mudo', mudo ? 1 : 0); b.textContent = mudo ? 'Activar el sonido' : 'Quitar el sonido'; }), ...(p.red ? [boton('Rendirme', b => { if (!b.dataset.si) { b.dataset.si = 1; b.textContent = '¿Seguro? Toca otra vez'; return; } cierra(); p.red.publica({ ...p.red.mio, r: 1 }); fuera(p.yo); })] : []), boton(p.red ? 'Salir (podéis seguir luego)' : 'Salir', () => portada()), boton('Cerrar', cierra, 'gordo'));
};
addEventListener('hashchange', () => { if (!P) portada(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) AU?.resume?.(); });
/* Carga antes todos los dibujos, para que ninguna carta aparezca en blanco */
const CARGA = [...Array(15).keys(), "dorso0", "dorso1", "dorso2", "ficha0", "ficha1", "ficha2"].map(n => { const i = new Image(); i.src = `arte/${n}.webp`; return i; });
portada();
