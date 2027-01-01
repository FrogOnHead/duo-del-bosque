/* ================= LA MESA: dibuja el estado, anima los sucesos y recoge los toques ================= */
const $ = i => document.getElementById(i), espera = ms => new Promise(r => setTimeout(r, ms));
const calma = matchMedia('(prefers-reduced-motion:reduce)').matches, TIPO = { c: 'Criatura', h: 'Hechizo', t: 'Trampa' };
const nodo = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const icono = i => `<svg aria-hidden="true"><use href="#i-${i}"/></svg>`;
const arte = id => `arte/${id}.webp`;

/* Una carta. Sin id, solo se ve el reverso (no se puede espiar ni mirando el código de la página) */
function hazCarta(id, w) {
  const e = nodo('div', 'c'); if (w) e.style.setProperty('--w', w + 'px'); const g = nodo('div', 'gira'); g.append(nodo('div', 'cara'), nodo('div', 'dorso')); e.append(g); if (id) viste(e, id); return e;
}
function viste(e, id) {
  if (e.dataset.id == id) return; e.dataset.id = id; const k = CARTAS[id], c = e.querySelector('.cara'); c.style.setProperty('--col', k.t == 't' ? '#a82f57' : k.t == 'h' ? '#2b7f93' : `var(--${k.c})`);
  c.innerHTML = `<img alt="" src="${arte(id)}"><div class="nom">${k.n}</div>` + (k.t == 'c' ? `<div class="fz">${k.f}</div><div class="es">${icono('estrella').repeat(k.s)}</div>` : `<div class="ti">${icono(k.t)}</div>`);
}

const MESA = (() => {
  let S = null, yo = 0, G = {}, sel = null, puedo = false, op = {}, nombres = ['', ''];
  const el = new Map(), sit = [], flojo = () => calma ? .5 : 1;

  /* ---------- Medidas ---------- */
  function mide() {
    const m = $('mesa'), W = m.clientWidth, H = m.clientHeight, st = $('b1').offsetHeight, sb = $('b0').offsetHeight, mano = Math.max(100, Math.min(150, H * .17)), info = 84;
    const a0 = st, a1 = H - sb - mano - info, med = 26, mitad = (a1 - a0 - med) / 2, cw = Math.min((W - 40) / 3, (mitad - 10) / 1.25 / 1.22, 150), ch = cw * 1.25, aso = Math.min(ch * .52, mitad - ch - 8);
    G = { W, H, st, sb, mano, info, a0, a1, med, mitad, cw, ch, aso, cen: a0 + mitad + med / 2, k: cw / 116, km: (mano - 14) / 145 };
    $('su1').style.cssText += `;top:${a0}px;height:${mitad}px`; $('su0').style.cssText += `;top:${a0 + mitad + med}px;height:${H - (a0 + mitad + med)}px`; $('medio').style.cssText = `top:${a0 + mitad}px;height:${med}px`;
    $('info').style.cssText = `top:${a1}px;height:${info}px`;
    for (const { b, l, s } of sit) { const y = l ? a0 : a0 + mitad + med; b.style.cssText = `left:${colX(s) - 5}px;width:${cw + 10}px;top:${y}px;height:${mitad}px`; b.firstChild.style.cssText = l ? `bottom:5px;height:${ch}px` : `top:5px;height:${ch}px`; b.firstChild.style.left = b.firstChild.style.right = '5px'; }
    const c = $('fx'), d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = H * d; FX.d = d;
  }
  const colX = s => { const h = (G.W - G.cw * 3) / 4; return h + s * (G.cw + h); };
  const rival = l => l != yo;
  const camY = l => rival(l) ? G.a0 + G.mitad - G.ch - 5 : G.a0 + G.mitad + G.med + 5;
  const centro = (l, s) => [colX(s) + G.cw / 2, camY(l) + G.ch / 2];

  /* ¿Dónde está la carta u en esta foto? */
  function sitio(S, u) {
    for (const l of [0, 1]) for (let s = 0; s < 3; s++) {
      if (S.cam[l][s]?.u == u) return { z: 'cam', l, s, x: colX(s), y: camY(l), k: G.k, r: 0, n: 8 };
      if (S.esc[l][s] == u) return { z: 'esc', l, s, x: colX(s), y: camY(l) + (rival(l) ? -G.aso : G.aso), k: G.k, r: 0, n: 4, tapada: rival(l) };
    }
    let i = S.mano[yo].indexOf(u);
    if (i >= 0) { const n = S.mano[yo].length, w = 116 * G.km, paso = Math.min(w * .9, (G.W - 20 - w) / Math.max(1, n - 1)), q = i - (n - 1) / 2, act = sel?.u == u; return { z: 'mano', l: yo, x: G.W / 2 + q * paso - w / 2, y: G.a1 + G.info + 10 + (act ? -12 : Math.abs(q) * 1.6), k: G.km * (act ? 1.1 : 1), r: act ? 0 : q * 1.6, n: act ? 44 : 20 + i }; }
    i = S.mano[1 - yo].indexOf(u);
    if (i >= 0) { const n = S.mano[1 - yo].length; return { z: 'manoR', l: 1 - yo, x: G.W - 104 - (n - i) * Math.min(13, 90 / n) - 14, y: G.st - 42, k: .24, r: (i - (n - 1) / 2) * 3, n: 31 + i, tapada: true }; }
    return null;
  }
  const dueño = u => u < 20 ? 0 : 1;
  function pinta(F = S) {
    S = F; const vivas = new Set();
    for (let u = 0; u < 40; u++) {
      const p = sitio(S, u); let e = el.get(u); if (!p) { if (e && !e._q) { el.delete(u); const r = dueño(u) != yo; if (e._z == 'mano' || e._z == 'manoR' || e._z == 'esc') coloca(e, { x: -G.cw * 1.3, y: r ? G.a0 : G.a1 - G.ch, k: G.k * .7, r: -40, n: 3 }); e.style.opacity = 0; setTimeout(() => e.remove(), 380); } continue; }
      if (!e) { e = hazCarta(); el.set(u, e); const r = p.l != yo; e.classList.toggle('tapada', !!p.tapada); coloca(e, { x: G.W + 10, y: r ? G.a0 - 20 : G.H - 120, k: p.k, r: 20, n: p.n }); e.style.transition = 'none'; $('cartas').append(e); e.offsetWidth; e.style.transition = ''; enlaza(e, u); }
      vivas.add(u); e._q = 0; if (!p.tapada) viste(e, S.ids[u]); e.classList.toggle('tapada', !!p.tapada); e.classList.toggle('mano0', p.z == 'mano'); e.classList.toggle('mia', p.z == 'esc' && p.l == yo); e._z = p.z; e.style.opacity = 1;
      if (!e.classList.contains('arr')) coloca(e, p);
      const f = e.querySelector('.fz'); if (f) { const b = CARTAS[S.ids[u]].f, v = p.z == 'cam' ? fuerza(S, p.l, p.s) : b; if (f.textContent != v) { f.textContent = v; if (!calma && p.z == 'cam') f.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.7)' }, { transform: 'scale(1)' }], 320); } f.classList.toggle('mas', v > b); f.classList.toggle('menos', v < b); }
      e.classList.toggle('cansada', p.z == 'cam' && p.l == S.j && S.cam[p.l][p.s].at);
    }
    for (const j of [0, 1]) { const q = j == yo ? 0 : 1, v = $('v' + q), n = Math.max(0, S.vida[j]); if (v.textContent != n) v.textContent = n; $('n' + q).textContent = nombres[j]; $('d' + q).innerHTML = `Mazo ${S.mazo[j].length} · ${q ? 'Mano ' + S.mano[j].length : 'Descartes ' + S.pila[j].length}`; }
    const mc = $('marca'); mc.classList.toggle('cad', S.racha > 1); mc.textContent = S.racha > 1 ? `Cadena de ${S.racha} cartas` : S.j == yo ? 'Tu turno' : `Turno de ${nombres[1 - yo]}`;
    luces();
  }
  const coloca = (e, p) => { e.style.transform = `translate(${p.x}px,${p.y}px) scale(${p.k}) rotate(${p.r || 0}deg)`; e.style.zIndex = p.n; };

  /* ---------- Qué se puede tocar ---------- */
  const mias = () => puedo ? op.l ||= jugadas(S) : [];
  const delModo = () => !sel ? [] : sel.u != null ? mias().filter(a => a[0] == sel.m && a[1] == sel.u) : mias().filter(a => (a[0] == 'a' || a[0] == 'm') && a[1] == sel.s);
  /* lista de [lado, sitio] que se iluminan ahora */
  function metas() {
    const l = delModo(); if (!sel) return []; if (sel.u == null) return l.map(a => a[0] == 'a' ? [1 - yo, a[1]] : [yo, a[2]]);
    if (sel.m == 'e') return l.map(a => [yo, a[2]]);
    if (sel.m == 'i') return (sel.p ? l.filter(a => a[2] == sel.p[1]).map(a => [yo, a[3]]) : l.map(a => [yo, a[2]]));
    return l.filter(a => a.length > 2).map(a => sel.p ? (a[2] + '' == sel.p + '' ? a[3] : null) : a[2]).filter(Boolean);
  }
  function luces() {
    op.l = null; const m = metas().map(String); for (const { b, l, s } of sit) { b.classList.toggle('va', m.includes([l, s] + '')); b.classList.toggle('pel', l != yo); }
    const l = mias(), con = new Set(l.filter(a => 'ih'.includes(a[0])).map(a => a[1]));
    for (const [u, e] of el) { const p = sitio(S, u); e.classList.toggle('sel', !!sel && (sel.u == u || sel.u == null && p?.z == 'cam' && p.l == yo && p.s == sel.s)); e.classList.toggle('puede', puedo && !sel && p?.z == 'cam' && p.l == yo && l.some(a => a[0] == 'a' && a[1] == p.s)); e.classList.toggle('no', p?.z == 'mano' && puedo && !con.has(u) && CARTAS[S.ids[u]].t != 't' && sel?.u != u); }
    const queda = l.some(a => a[0] == 'a' || a[0] == 'i' || a[0] == 'h'); $('fin').disabled = !puedo; $('fin').textContent = puedo ? 'Terminar turno' : S.j == yo ? 'Espera' : 'Turno rival'; $('fin').classList.toggle('ya', puedo && !queda); panel();
  }
  const dice = (t, x, mods) => { const f = $('ficha'); f.replaceChildren(nodo('b', '', t), document.createTextNode(x || '')); $('modos').replaceChildren(...mods || []); };
  const bot = (t, f, c, on) => { const b = nodo('button', c, t); if (on != null) b.setAttribute('aria-pressed', on); b.onclick = e => { e.stopPropagation(); f(); }; return b; };
  function panel() {
    if (!S) return; if (sel?.mira) { const k = CARTAS[sel.mira]; return dice(k.n, k.x); }
    if (!sel) { if (!puedo) return dice(S.fin != null ? 'Fin de la partida' : S.j == yo ? 'Un momento…' : `Juega ${nombres[1 - yo]}`, S.j == yo ? '' : 'Toca cualquier carta de la mesa para leerla.'); const c = consejo(); return dice(c[0], c[1]); }
    if (sel.u == null) {
      const c = S.cam[yo][sel.s], k = carta(S, c.u), ata = delModo().some(a => a[0] == 'a'), mo = delModo().some(a => a[0] == 'm');
      return dice(k.n, !ata && !mo ? (c.at ? 'Ya ha actuado este turno. ' : S.t == 1 ? 'En el primer turno no se ataca. ' : '') + k.x : (ata ? pronostico(sel.s) : S.t == 1 ? 'En el primer turno no se ataca.' : '') + (mo ? ' También puede moverse al hueco de al lado.' : ''), ata ? [bot('Atacar', () => hace(['a', sel.s]), 'acc')] : []);
    }
    const u = sel.u, k = carta(S, u), l = mias().filter(a => a[1] == u), hay = q => l.some(a => a[0] == q); let x = k.x;
    if (k.t == 'c' && k.s > 1 && sel.m == 'i') x = sel.p ? 'Ahora toca la otra criatura que vas a retirar.' : `${k.s == 2 ? 'Se pone encima de una criatura tuya, que se retira.' : 'Se pone encima de una criatura tuya y retira otra más.'} ${k.x}`;
    else if (sel.p) x = 'Ahora elige la criatura del rival.';
    else if (k.t == 'c' && !hay('i')) x = (S.inv < 1 ? 'Ya has invocado este turno. ' : k.s > 1 ? `Necesitas ${k.s - 1 == 1 ? 'una criatura' : 'dos criaturas'} en la mesa. ` : 'No te queda hueco. ') + k.x;
    else if (k.t != 't' && sel.m == 'e') x = 'Es un farol: si el rival ataca ahí, robas 1 carta.'; else if (k.t == 'h' && !hay('h')) x = 'Ahora no hay a quién aplicarlo. ' + k.x;
    const m = []; if (puedo) { if (k.t == 'h' && !k.obj) m.push(bot('Usar', () => hace(['h', u]), 'acc')); else if (hay('i')) m.push(bot('Invocar', () => modo('i'), '', sel.m == 'i')); else if (hay('h')) m.push(bot('Usar', () => modo('h'), '', sel.m == 'h')); if (hay('e')) m.push(bot('Esconder', () => modo('e'), '', sel.m == 'e')); }
    dice(k.n, x, m);
  }
  const modo = m => { sel.m = m; sel.p = null; SON.toca(); luces(); };
  function pronostico(s) {
    const r = 1 - yo, a = fuerza(S, yo, s), b = S.cam[r][s] && fuerza(S, r, s), ojo = S.esc[r][s] != null ? ' ¡Ojo, hay una carta escondida!' : '';
    return (b == null ? `Golpe directo: ${a} de daño.` : a > b ? `${a} contra ${b}: ganas y haces ${a - b} de daño.` : a == b ? `${a} contra ${b}: caen las dos.` : `${a} contra ${b}: pierdes y recibes ${b - a} de daño.`) + ojo;
  }
  function consejo() {
    const l = mias(), q = t => l.some(a => a[0] == t), c = S.mano[yo].map(u => carta(S, u));
    if (q('i') && !S.cam[yo].some(Boolean)) return ['Invoca una criatura', 'Toca en tu mano una de 1 estrella y luego un hueco.'];
    if (q('i')) return ['Puedes invocar', c.some((k, i) => k.s > 1 && l.some(a => a[0] == 'i' && a[1] == S.mano[yo][i])) ? 'Las de 2 y 3 estrellas se ponen encima de las que ya tienes.' : 'Una criatura por turno. Los hechizos y las trampas no tienen límite.'];
    if (c.some(k => k.t == 't') && q('e')) return ['¿Escondes una trampa?', 'Salta cuando el rival ataca ese sitio, aunque esté vacío.'];
    if (q('a')) return ['Toca una criatura para atacar', 'Siempre ataca al sitio que tiene enfrente.'];
    if (q('h')) return ['Te quedan hechizos', 'Úsalos o guárdalos para encadenar más cartas otro turno.'];
    return ['Todo listo', 'Si no quieres hacer nada más, termina el turno.'];
  }

  /* ---------- Toques y arrastres ---------- */
  function hace(a) { if (!puedo || !vale(S, a)) return; sel = null; puedo = false; op.juega(a); }
  function elige(u) { if (sel?.u == u) { sel = null; SON.toca(); return pinta(); } const t = carta(S, u).t, l = mias().filter(a => a[1] == u), hay = q => l.some(a => a[0] == q); sel = { u, m: t == 'c' && hay('i') ? 'i' : t == 'h' && hay('h') ? 'h' : t == 't' ? 'e' : 'x', p: null }; SON.toca(); pinta(); }
  function toca(l, s) {
    if (!S) return; const M = metas().some(x => x[0] == l && x[1] == s);
    if (M) {
      if (sel.u == null) return hace(l == yo ? ['m', sel.s, s] : ['a', sel.s]);
      const r = delModo();
      if (sel.m == 'e') return hace(['e', sel.u, s]);
      if (sel.m == 'i') { if (sel.p) return hace(['i', sel.u, sel.p[1], s]); const q = r.filter(a => a[2] == s); if (q.length == 1) return hace(q[0]); sel.p = [l, s]; SON.toca(); return luces(); }
      if (sel.p) return hace(['h', sel.u, sel.p, [l, s]]); const q = r.filter(a => a[2] + '' == [l, s] + ''); if (q.length == 1) return hace(q[0]); sel.p = [l, s]; SON.toca(); return luces();
    }
    SON.toca(); const c = S.cam[l][s], h = S.esc[l][s];
    if (puedo && l == yo && c && !(sel && sel.u == null && sel.s == s)) sel = { s }; else { const antes = sel?.mira, a = c && S.ids[c.u], b = h != null && l == yo && S.ids[h]; sel = a && antes != a ? { mira: a } : b && antes != b ? { mira: b } : null; if (!a && !b && h != null) { sel = null; pinta(); return dice('Carta escondida', 'Puede ser una trampa o un farol. Solo se sabe atacando ese sitio.'); } } pinta();
  }
  function enlaza(e, u) {
    e.addEventListener('pointerdown', ev => {
      if (e._z != 'mano') return; ev.preventDefault(); const x0 = ev.clientX, y0 = ev.clientY, caja = $('mesa').getBoundingClientRect(); let mueve = false; try { e.setPointerCapture(ev.pointerId); } catch (x) {}
      const va = v => { const dx = v.clientX - x0, dy = v.clientY - y0; if (!mueve && (Math.hypot(dx, dy) < 10 || !puedo)) return; if (!mueve) { mueve = true; if (sel?.u != u) elige(u); e.classList.add('arr'); } const w = 116 * G.km * 1.1; coloca(e, { x: v.clientX - caja.left - w / 2, y: v.clientY - caja.top - w * 1.05, k: G.km * 1.1, r: 0, n: 50 }); };
      const fin = v => { e.removeEventListener('pointermove', va); e.removeEventListener('pointerup', fin); e.removeEventListener('pointercancel', fin); e.classList.remove('arr'); if (!mueve) return v.type == 'pointerup' && elige(u); const x = v.clientX - caja.left, y = v.clientY - caja.top - 20; const q = sit.find(({ l, s }) => x > colX(s) - 8 && x < colX(s) + G.cw + 8 && y > (l == yo ? G.cen : G.a0) && y < (l == yo ? G.a1 : G.cen)); const k = carta(S, u); if (v.type == 'pointerup' && y < G.a1 && k.t == 'h' && !k.obj && vale(S, ['h', u])) return hace(['h', u]); if (v.type == 'pointerup' && q && metas().some(m => m[0] == q.l && m[1] == q.s)) toca(q.l, q.s); pinta(); };
      e.addEventListener('pointermove', va); e.addEventListener('pointerup', fin); e.addEventListener('pointercancel', fin);
    });
  }

  /* ---------- Efectos ---------- */
  const FX = { d: 1, p: [], on: false };
  function bucle() { const c = $('fx'), x = c.getContext('2d'); x.setTransform(FX.d, 0, 0, FX.d, 0, 0); x.clearRect(0, 0, G.W, G.H); FX.p = FX.p.filter(p => (p.t += 1 / 60) < p.v); for (const p of FX.p) { p.x += p.dx; p.y += p.dy; p.dy += p.g; p.dx *= .97; const q = 1 - p.t / p.v; x.globalAlpha = q; x.fillStyle = p.c; x.save(); x.translate(p.x, p.y); x.rotate(p.a += p.w); const r = p.r * (.4 + q * .6); if (p.f) x.fillRect(-r, -r * .6, r * 2, r * 1.2); else { x.beginPath(); x.moveTo(0, -r * 1.6); x.quadraticCurveTo(0, 0, r * 1.6, 0); x.quadraticCurveTo(0, 0, 0, r * 1.6); x.quadraticCurveTo(0, 0, -r * 1.6, 0); x.quadraticCurveTo(0, 0, 0, -r * 1.6); x.fill(); } x.restore(); } x.globalAlpha = 1; if (FX.p.length) requestAnimationFrame(bucle); else FX.on = false; }
  function chispas(x, y, n, cs, o = {}) { if (calma) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (o.v || 5) * (.3 + Math.random()); FX.p.push({ x, y, dx: Math.cos(a) * v, dy: Math.sin(a) * v - (o.sube || 1), g: o.g ?? .13, r: 2 + Math.random() * (o.r || 5), c: cs[i % cs.length], v: .4 + Math.random() * .6, t: 0, a, w: (Math.random() - .5) * .3, f: o.papel }); } if (!FX.on) { FX.on = true; requestAnimationFrame(bucle); } }
  const COL = { mapaches: ['#a99bff', '#ffd257', '#fff3da'], zorros: ['#ff8a3c', '#ffd257', '#e8432a'], sapos: ['#9be85a', '#e6ffa0', '#3fa06a'], bosque: ['#ffd257', '#fff3da', '#c98a4c'] }, colDe = u => COL[CARTAS[S.ids[u]].c];
  function flota(x, y, t, c = '#fff3da', g = 30) { const e = nodo('div', 'flota', t); e.style.cssText = `left:${Math.max(40, Math.min(G.W - 40, x))}px;top:${y}px;color:${c};font-size:${g}px`; $('mesa').append(e); e.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-70%) scale(1.25)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,-90%) scale(1)', opacity: 1, offset: .7 }, { transform: 'translate(-50%,-150%) scale(.9)', opacity: 0 }], 1100).onfinish = () => e.remove(); }
  const tiembla = () => { const m = $('mesa'); m.classList.remove('tiembla'); m.offsetWidth; m.classList.add('tiembla'); navigator.vibrate?.(30); };
  async function cine(id, titulo, x, ms, cl = '') { const c = $('cine'); c.className = cl; c.replaceChildren(...titulo ? [nodo('h2', '', titulo)] : [], hazCarta(id, Math.min(210, G.H * .27)), nodo('p', '', x)); c.hidden = false; if (!calma) { c.children[titulo ? 1 : 0].animate([{ transform: 'scale(.2) rotate(-25deg)' }, { transform: 'scale(1.12) rotate(3deg)', offset: .6 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' }); } await espera(ms); c.hidden = true; }

  const PASO = {
    async turno(e) { pinta(e.S); SON.turno(); const m = e.j == yo; flota(G.W / 2, G.cen, m ? 'Tu turno' : `Turno de ${nombres[e.j]}`, m ? '#ffd257' : '#fff3da', 38); await espera(650); },
    async roba(e) { pinta(e.S); SON.roba(); await espera(300); }, async busca(e) { pinta(e.S); SON.hechizo(); if (e.j == yo) flota(G.W / 2, G.a1 - 20, `Encuentras: ${CARTAS[S.ids[e.us[0]]].n}`, '#ffd257', 20); else flota(G.W / 2, G.a0 + 30, 'Busca una trampa', '#fff3da', 20); await espera(600); },
    async invoca(e) { const k = carta(e.S, e.u), c = () => centro(e.j, e.s); if (k.s == 3) { SON.jefe(); pinta({ ...e.S, cam: e.S.cam.map(l => l.map(x => x?.u == e.u ? null : x)) }); await cine(S.ids[e.u], k.n, k.x, 1700); } pinta(e.S); await espera(230); SON.pon(); if (S.racha > 1) cadena(); chispas(...c(), k.s * 14, colDe(e.u), { papel: 1 }); if (k.s > 1) tiembla(); await espera(330); },
    async esconde(e) { pinta(e.S); SON.esconde(); if (S.racha > 1) cadena(); await espera(430); },
    async hechizo(e) { const c = el.get(e.u); if (c) c._q = 1; SON.hechizo(); const k = carta(e.S, e.u); el.get(e.u)?.remove(); el.delete(e.u); pinta(e.S); if (S.racha > 1) cadena(); await cine(S.ids[e.u], '', k.x, e.j == yo ? 750 : 1350); for (const [l, s] of e.obj) chispas(...centro(l, s), 16, colDe(e.u)); },
    async ataca(e) { pinta(e.S); SON.corre(); const c = el.get(e.u), a = centro(e.j, e.s), b = centro(1 - e.j, e.s); c.style.zIndex = 43; if (!calma) await c.animate([{ translate: '0 0' }, { translate: `0 ${(a[1] - b[1]) * .13}px`, offset: .45 }, { translate: `0 ${(b[1] - a[1]) * .45}px` }], { duration: 380, easing: 'ease-in', fill: 'forwards' }).finished; c._ata = 1; },
    async golpe(e) { const d = centro(1 - e.j, e.s), y = G.cen + (d[1] - G.cen) * .45; SON.golpe(); tiembla(); chispas(d[0], y, 26, ['#fff3da', '#ffd257', '#ff7448'], { v: 7 }); if (e.b != null) { flota(d[0], centro(e.j, e.s)[1] - 10, e.a, e.a >= e.b ? '#a8e06a' : '#ff8d78', 44); flota(d[0], d[1], e.b, e.b >= e.a ? '#a8e06a' : '#ff8d78', 44); } pinta(e.S); await espera(330); vuelve(); await espera(260); },
    async dano(e) { const q = e.j == yo ? 0 : 1, v = $('v' + q).parentNode; pinta(e.S); SON.dano(); v.classList.remove('ay'); v.offsetWidth; v.classList.add('ay'); flota(64, q ? G.st + 30 : G.a1 - 26, `−${e.n}`, '#ff8d78', 30 + Math.min(20, e.n * 2)); if (e.n >= 5) tiembla(); chispas(30, q ? G.st - 20 : G.H - G.sb + 20, 10 + e.n * 2, ['#e8435a', '#ff8d78', '#fff3da']); await espera(480); },
    async muere(e) { vuelve(); const d = centro(e.j, e.s), c = el.get(e.u); SON.muere(); chispas(...d, 24, [...colDe(e.u), '#fff3da'], { papel: 1, v: 6 }); if (c && !calma) await c.animate([{ filter: 'none' }, { filter: 'brightness(2.2)', offset: .3 }, { filter: 'brightness(.5)', opacity: 0 }], { duration: 260 }).finished; pinta(e.S); await espera(180); },
    async retira(e) { const d = centro(e.j, e.s); SON.sube(); chispas(...d, 18, colDe(e.u), { g: -.12, sube: 2, v: 3 }); pinta(e.S); await espera(240); },
    async sube(e) { pinta(e.S); SON.sube(); flota(...centro(e.j, e.s), `+${e.n}`, '#a8e06a'); await espera(330); }, async baja(e) { pinta(e.S); SON.baja(); const d = centro(e.j, e.s); flota(...d, `−${e.n}`, '#ff8d78'); chispas(...d, 10, ['#9be85a', '#ff8d78']); await espera(360); },
    async trampa(e) { vuelve(); SON.trampa(); navigator.vibrate?.([40, 40, 90]); tiembla(); const k = carta(e.S, e.u); el.get(e.u)?.remove(); el.delete(e.u); await cine(S.ids[e.u], '¡Trampa!', k.x, 1750, 'trampa'); pinta(e.S); },
    async farol(e) { SON.farol(); const k = carta(e.S, e.u); el.get(e.u)?.remove(); el.delete(e.u); await cine(S.ids[e.u], '¡Era un farol!', e.j == yo ? 'Ha picado. Robas 1 carta.' : `${nombres[e.j]} roba 1 carta.`, 1250); pinta(e.S); },
    async descubre(e) { const k = carta(e.S, e.u); el.get(e.u)?.remove(); el.delete(e.u); await cine(S.ids[e.u], '', `Estaba escondida: ${k.n}. Se descarta.`, 1100); pinta(e.S); },
    async rapta(e) { vuelve(); pinta(e.S); SON.hechizo(); await espera(300); chispas(...centro(e.j, e.s), 30, COL.mapaches); flota(...centro(e.j, e.s), e.j == yo ? '¡Ahora es tuya!' : '¡Te la quita!', '#ffd257', 24); await espera(650); },
    async hurta(e) { pinta(e.S); SON.farol(); flota(G.W / 2, G.cen, e.j == yo ? `Robas ${CARTAS[S.ids[e.u]].n}` : `Te roba ${CARTAS[S.ids[e.u]].n}`, '#ffd257', 22); await espera(750); },
    async vuelve(e) { vuelve(); pinta(e.S); SON.corre(); await espera(380); }, async mueve(e) { pinta(e.S); SON.corre(); await espera(320); },
    async revive(e) { pinta(e.S); SON.jefe(); await espera(260); chispas(...centro(e.j, e.s), 30, COL.sapos, { g: -.1, sube: 2 }); flota(...centro(e.j, e.s), '¡Ha vuelto!', '#e6ffa0', 22); await espera(480); },
    async chispa(e) { pinta(e.S); flota(...centro(e.j, e.s), '¡Otra invocación!', '#ffd257', 20); await espera(380); }, async otra(e) { vuelve(); pinta(e.S); flota(...centro(e.j, e.s), '¡Ataca otra vez!', '#ffd257', 22); SON.sube(); await espera(450); },
    async sobra(e) { pinta(e.S); flota(G.W / 2, e.j == yo ? G.a1 : G.a0 + 20, 'Mano llena: descarta', '#fff3da', 19); await espera(500); }, async rinde(e) { pinta(e.S); flota(G.W / 2, G.cen, `${nombres[e.j]} se rinde`, '#fff3da', 28); await espera(900); }, async fin(e) { pinta(e.S); },
  };
  const vuelve = () => { for (const c of el.values()) if (c._ata) { c._ata = 0; c.getAnimations().forEach(a => a.effect?.getTiming().fill == 'forwards' && a.cancel()); } };
  const cadena = () => { const n = S.racha; SON.cadena(n); if (n > 2) flota(G.W / 2, G.cen, `¡Cadena de ${n}!`, '#ffd257', 24 + n * 3); };

  async function anima(evs, sigue = () => true) { for (const e of evs) { if (!sigue()) return; if (document.hidden) { vuelve(); pinta(e.S); continue; } try { await PASO[e.k](e); } catch (x) { console.error(x); vuelve(); $('cine').hidden = true; pinta(e.S); } } vuelve(); }
  for (const l of [0, 1]) for (let s = 0; s < 3; s++) { const b = nodo('button', 'sit'); b.append(nodo('i')); b.onclick = () => toca(b._l, s); $('sitios').append(b); sit.push({ b, l, s }); }
  $('ficha').onclick = () => { const id = sel?.mira || (sel?.u != null ? S.ids[sel.u] : sel ? S.ids[S.cam[yo][sel.s].u] : null); if (id) op.ver(id); };
  addEventListener('resize', () => { if (!$('mesa').hidden && S) { mide(); pinta(); } });
  return {
    abre(estado, o) { S = estado; yo = o.yo; nombres = o.nombres; op = { juega: o.juega, ver: o.ver }; sel = null; puedo = false; for (const e of el.values()) e.remove(); el.clear(); document.querySelectorAll('.flota').forEach(e => e.remove()); $('cine').hidden = true;
      sit.forEach(q => { q.b._l = q.l; q.b.setAttribute('aria-label', `${q.l == yo ? 'Tu sitio' : 'Sitio del rival'} ${q.s + 1}`); }); $('su0').style.backgroundImage = `url(arte/${o.bandas[yo]}.webp)`; $('su1').style.backgroundImage = `url(arte/${o.bandas[1 - yo]}.webp)`; $('mesa').hidden = false; mide(); pinta(); },
    pinta, anima, turno(si) { puedo = si; if (!si) sel = sel?.mira ? sel : null; pinta(); }, globo(j, t) { const e = nodo('div', 'globo', t); e.style.cssText = j == yo ? `left:12px;top:${G.a1 - 52}px` : `left:12px;top:${G.st + 8}px`; $('mesa').append(e); SON.toca(); setTimeout(() => e.remove(), 2200); }, estado: () => S, aviso: dice,
  };
})();
