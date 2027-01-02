/* ================= MALA PATA · TABLERO =================
   Pinta el mapa entero una vez en un lienzo grande (capas de papel rasgado, camino, casillas y decorado)
   y cada fotograma recorta el trozo que se ve y pone encima lo que se mueve. */
(() => {
const { C, ALTO, BIOMAS } = MOTOR, AN = 760, X0 = -180, PIE = 150, AL = ALTO * 4 + 470 + PIE, K = Math.min(1.8, Math.max(1.3, (devicePixelRatio || 1) * .9));
const px = c => c.x - X0, py = c => AL - PIE - c.y;
const SUELO = [['#a9d17c', '#c0df93', '#8fbe68'], ['#3f9468', '#55a877', '#2f7a58'], ['#5d4350', '#705262', '#48333f'], ['#dbe8f1', '#f1f7fa', '#bfd3e3'], ['#46508a', '#5a65a3', '#363e70']];
const SENDA = ['#f0dca6', '#d8cf8c', '#a98078', '#a9c2d8', '#8791c4'];
const COLOR = { M: '#d8483c', T: '#f2b632', P: '#8a5cc2', S: '#3a8fd0', $: '#3da36a', H: '#ef7f3a', F: '#e7669b', G: '#40313c', L: '#4f9a3b', I: '#8fcdea' };
const NOMBRE = { M: 'Monstruo: toca pelear', T: 'Tesoro: una pieza de equipo', P: 'Truco: una carta para fastidiar o ayudarte', S: 'Suceso: puede pasar cualquier cosa', $: 'Tienda: gasta tus monedas', H: 'Hoguera: recuperas 4 de vida', F: 'Feria: minijuego entre los dos', G: 'Guardián: hay que vencerlo para seguir', L: 'Liana: te columpias hasta otra casilla', I: 'Hielo: resbalas a la casilla siguiente' };
const REGLA = ['Aquí se descansa mejor: +5 de vida en vez de +3', 'Si caes en una liana, te lleva a otra casilla', 'Si acabas el turno sobre lava, pierdes 2 de vida. Cambia de sitio cada turno', 'Si caes en hielo, resbalas a la casilla siguiente', 'Arriba espera Don Severo. Ánimo'];
/* decorado por zona: [qué, variante, escala, cuántos] */
const DECO = [[['arbol', 0, .62, 15], ['arbusto', 0, .6, 9], ['flores', 0, .8, 13], ['setas', 0, .6, 4], ['valla', 0, .6, 3]], [['arbol', 0, .8, 17], ['junco', 0, .6, 10], ['arbusto', 0, .8, 12], ['setas', 0, .7, 7]], [['quemado', 0, .58, 12], ['roca', 0, .8, 13], ['barril', 0, .5, 3], ['vagoneta', 0, .55, 2]], [['pino', 0, .62, 20], ['cristal', 0, .6, 8], ['roca', 0, .6, 6]], [['cristal', 0, .7, 7], ['pino', 0, .6, 8], ['farola', 0, .55, 4]]];
let lienzo;

function volcan() { F('M-84 0L-34 -120Q-20 -128 -4 -122Q14 -130 32 -120L88 0Q0 14 -84 0Z', '#7d4a48', ['M10 -130H100V10H40Z', '#5f3640'], ['M-34 -124H36L28 -96L16 -104L8 -66L-4 -100L-16 -80L-22 -104L-32 -98Z', '#f4803a'], ['M-20 -126H14L8 -106L0 -84L-6 -108Z', '#ffd05a']); dot(-8, -140, 20, 14, '#8a7f86'); dot(14, -152, 24, 16, '#9c9298'); dot(-4, -168, 18, 13, '#b0a7ac'); }
function castillo() {
  const m = '#8c86b8', d = '#6a649a';
  for (const x of [-92, 66]) { F(`M${x} 0V-118H${x + 30}V0Z`, m, [`M${x + 18} -120H${x + 34}V2H${x + 18}Z`, d]); F(`M${x - 7} -116L${x + 15} -166L${x + 37} -116Z`, '#c5475a', [`M${x + 15} -170H${x + 40}V-112H${x + 18}Z`, '#98354e']); F(`M${x + 9} -88h12v20h-12Z`, '#ffd76a'); }
  F('M-64 0V-98H-50V-86H-32V-98H-14V-86H14V-98H32V-86H50V-98H68V0Z', m, ['M30 -100H72V2H40Z', d]); F('M-24 -84V-150H28V-84Z', m, ['M10 -152H30V-82H10Z', d]); F('M-34 -148L2 -206L38 -148Z', '#c5475a', ['M2 -210H42V-144H8Z', '#98354e']); F('M-6 -130h16v24h-16Z', '#ffd76a');
  F('M-24 0V-38Q-24 -62 2 -62Q28 -62 28 -38V0Z', '#2f2a4a'); ln('M2 -206V-226', 3, '#efe3c0'); F('M2 -226L26 -219L2 -211Z', '#ffce3d');
}
const puesto = (c, x, y, k) => g.drawImage(c.c, x - c.w * k / 2, y - (c.h - 10) * k, c.w * k, c.h * k);
const suelto = (w, h, f) => ({ c: one(w, h, f), w, h });
/* dibujo de cada casilla, pequeño y legible */
const ICO = { T: () => prop('cofre').c, $: () => pintaIcono('mo'), H: () => prop('fuego').c, F: () => prop('caballito').c, P: () => pintaIcono('pe'), M: () => pintaIcono('a01') };
const cortes = new WeakMap(), ajusta = img => cortes.get(img) || (cortes.set(img, mideAire(img)), cortes.get(img));
function mideAire(img) { // recorta el aire de alrededor
  const w = img.width, h = img.height, d = img.getContext('2d').getImageData(0, 0, w, h).data; let a = w, b = h, c = 0, e = 0;
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 40) { a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); e = Math.max(e, y); }
  return [a, b, Math.max(1, c - a), Math.max(1, e - b)];
}
function casilla(x, X, Y, c) {
  const G = c.t == 'G', a = G ? 40 : 25, b = G ? 27 : 18.5, el = (dy, k, f) => { x.fillStyle = f; x.beginPath(); x.ellipse(X, Y + dy, a * k, b * k, 0, 0, 7); x.fill(); };
  el(9, 1.1, 'rgba(25,15,40,.25)'); el(6, 1, osc(COLOR[c.t], .5)); el(0, 1, '#fff6e2'); el(0, .84, COLOR[c.t]); el(-1, .7, mix(COLOR[c.t], '#ffffff', .22));
  if (c.t == 'I') { x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.lineCap = 'round'; x.stroke(new Path2D(`M${X - 13} ${Y + 1}l9 -7M${X - 4} ${Y + 6}l14 -11M${X + 7} ${Y + 7}l7 -5`)); return; }
  if (c.t == 'L') { x.strokeStyle = '#fff6e2'; x.lineWidth = 3.5; x.lineCap = 'round'; x.stroke(new Path2D(c.li > C.indexOf(c) ? `M${X - 9} ${Y + 6}Q${X - 8} ${Y - 9} ${X + 9} ${Y - 6}M${X + 3} ${Y - 11}L${X + 10} ${Y - 6}L${X + 4} ${Y}` : `M${X + 9} ${Y - 7}Q${X + 8} ${Y + 7} ${X - 8} ${Y + 5}M${X - 3} ${Y - 1}L${X - 10} ${Y + 5}L${X - 2} ${Y + 10}`)); return; }
  if (c.t == 'S') { x.fillStyle = '#fff6e2'; x.font = '800 27px Grandstander, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', X, Y); return; }
  if (ICO[c.t]) { const i = ICO[c.t](), r = ajusta(i), k = Math.min(30 / r[2], 27 / r[3]); x.drawImage(i, ...r, X - r[2] * k / 2, Y - 2 - r[3] * k / 2, r[2] * k, r[3] * k); }
}
function construye() {
  const [z, x] = mk(AN, AL, K); g = x; sd = 4242;
  for (let b = 4; b >= 0; b--) {
    const techo = b == 4 ? -20 : AL - PIE - (b + 1) * ALTO - 6, base = AL - PIE - b * ALTO + (b ? 40 : PIE), [s, cl_, os] = SUELO[b];
    let d = `M-10 ${base + 60}V${techo}`; for (let i = 0; i <= AN + 20; i += 13) d += `L${i} ${(techo + Math.sin(i / 47 + b) * 11 + R(-3.5, 3.5)).toFixed(1)}`; d += `V${base + 60}Z`; const P = new Path2D(d);
    if (b < 4) { x.save(); x.shadowColor = 'rgba(20,10,40,.4)'; x.shadowBlur = 16 * K; x.shadowOffsetY = -3 * K; x.lineWidth = 11; x.lineJoin = 'round'; x.strokeStyle = '#fff6e2'; x.stroke(P); x.restore(); }
    x.fillStyle = s; x.fill(P); x.save(); x.clip(P);
    for (let i = 0; i < 34; i++) dot(R(0, AN), R(techo, base + 40), R(26, 86), R(12, 36), (i % 2 ? cl_ : os) + '66');
    if (b == 1) for (const [X, Y, r] of [[300, 250, 46], [620, 120, 60], [110, 420, 52]]) { const q = base - 40 - Y; dot(X, q, r * 1.18, r * .6, '#2a6a52'); dot(X, q, r, r * .5, '#57b3b0'); dot(X - r * .2, q - r * .1, r * .5, r * .16, '#8fd6cc'); }
    if (b == 2) for (const [X, Y, r] of [[300, 262, 42], [90, 300, 64], [640, 420, 62], [660, 130, 46]]) { const q = base - 40 - Y; dot(X, q, r * 1.2, r * .64, '#35242f'); dot(X, q, r, r * .5, '#ee6a30'); dot(X - r * .1, q - r * .05, r * .62, r * .26, '#ffbd48'); }
    if (b == 3) for (const [X, Y, r] of [[430, 230, 46], [110, 200, 62], [650, 330, 60]]) { const q = base - 40 - Y; dot(X, q, r * 1.15, r * .58, '#ffffff'); dot(X, q, r, r * .48, '#a5d4ea'); ln(`M${X - r * .5} ${q}l${r * .4} ${-r * .15}M${X} ${q + r * .2}l${r * .5} ${-r * .16}`, 2.4, '#e9f7fc'); }
    for (let i = 0; i < 260; i++) { const a = R(0, AN), e = R(techo, base + 40); ln(`M${a} ${e}l${R(1, 4)} ${-R(3, 8)}`, 1.3, i % 2 ? cl_ : os); }
    x.restore();
  }
  // camino
  const une = (a, b, w, f, r) => { const A = C[a], B = C[b]; x.strokeStyle = f; x.lineWidth = w; x.setLineDash(r || []); x.beginPath(); x.moveTo(px(A), py(A)); x.quadraticCurveTo((px(A) + px(B)) / 2 + (py(B) - py(A)) * .08, (py(A) + py(B)) / 2 + (px(A) - px(B)) * .08, px(B), py(B)); x.stroke(); };
  const pares = C.flatMap((c, i) => c.nx.map(n => [i, n])), ata = ([a, b]) => C[a].ata || C[b].ata;
  for (const p of pares) { une(...p, 25, osc(SENDA[C[p[0]].b], .4) + '77'); } for (const p of pares) une(...p, 18, ata(p) ? osc(SENDA[C[p[0]].b], .22) : SENDA[C[p[0]].b]);
  for (const p of pares) une(...p, 3, ata(p) ? '#d8483c' : '#fff6e2aa', ata(p) ? [7, 9] : [2, 11]); x.setLineDash([]);
  // decorado: nada pisa el camino ni tapa una casilla
  const L = [], hitos = [[88, 118, prop('casa'), .56], [305, 150 + ALTO, prop('cueva'), .8], [85, 112 + ALTO * 2, suelto(210, 220, volcan), .72], [305, 150 + ALTO * 3, prop('tienda'), .62], [215, 232 + ALTO * 4, suelto(260, 260, castillo), .84]];
  for (const [X, Y, c, k] of hitos) L.push({ x: X - X0, y: AL - PIE - Y, c, k });
  const libre = (X, Y, w, h) => { for (const c of C) { const a = px(c), b = py(c), m = c.t == 'G' ? 42 : 27; if (a > X - w / 2 - m && a < X + w / 2 + m && b > Y - h - 22 && b < Y + 24) return 0; }
    for (const [a, b] of pares) for (const t of [.25, .5, .75]) { const u = px(C[a]) + (px(C[b]) - px(C[a])) * t, v = py(C[a]) + (py(C[b]) - py(C[a])) * t; if (Math.abs(u - X) < w * .32 + 10 && v > Y - h * .6 && v < Y + 14) return 0; }
    for (const q of L) if (Math.abs(q.x - X) < (q.c.w * q.k + w) * .3 && Math.abs(q.y - Y) < 15 || hitos.some(h_ => h_[2] == q.c) && Math.abs(q.x - X) < q.c.w * q.k * .5 + w * .3 && Y < q.y + h && Y > q.y - q.c.h * q.k) return 0; return 1; };
  DECO.forEach((D_, b) => { for (const [id, v, k, n] of D_) { const c = prop(id, v); for (let i = 0, t = 0; i < n && t < n * 14; t++) { const X = R(14, AN - 14), Y = AL - PIE - b * ALTO - R(-50, b == 4 ? 330 : ALTO - 30), e = k * R(.85, 1.12); if (libre(X, Y, c.w * e * .75, c.h * e * .85)) { L.push({ x: X, y: Y, c, k: e }); i++; } } } });
  g = x; L.sort((a, b) => a.y - b.y); for (const q of L) { dot(q.x + 3, q.y, q.c.w * q.k * .27, 5, 'rgba(25,15,45,.2)'); puesto(q.c, q.x, q.y, q.k); }
  return z;
}

/* las casillas van aparte del fondo: el tablero se baraja en cada partida */
const sellos = {}; function sello(c) { const k = c.t == 'L' ? 'L' + c.i : c.t; if (sellos[k]) return sellos[k]; const [z, x] = mk(104, 90, 2); casilla(x, 52, 42, c); return sellos[k] = z; }
/* o.ini: cuándo empezó la partida (las casillas caen una a una) · o.lt, o.lv: cuándo cambió la lava y dónde estaba */
function casillas(x, la, t, o = {}) {
  const sale = i => { if (calm || !o.ini) return 1; const e = Math.max(0, Math.min(1, (t - o.ini - (C[i].y - (AL - PIE - cam.v - cam.h)) * 1.9) / 420)); return e == 1 ? 1 : e * (1 + Math.sin(e * Math.PI) * .45); };
  for (const c of C) if (c.li >= 0 && sale(C.indexOf(c)) == 1) { const a = C[c.li], X = px(c), Y = py(c), U = px(a), W = py(a); if (Math.max(Y, W) < cam.v - 60 || Math.min(Y, W) > cam.v + cam.h + 60) continue; const p = new Path2D(`M${X} ${Y}Q${(X + U) / 2 + (c.li > C.indexOf(c) ? -34 : 30)} ${(Y + W) / 2 + 12} ${U} ${W}`); x.lineCap = 'round'; x.strokeStyle = '#1f5230'; x.lineWidth = 9; x.stroke(p); x.strokeStyle = '#7fbf4a'; x.lineWidth = 4; x.setLineDash([11, 7]); x.lineDashOffset = -t / 45; x.stroke(p); x.setLineDash([]); }
  C.forEach((c, i) => { const X = px(c), Y = py(c); if (Y < cam.v - 50 || Y > cam.v + cam.h + 50) return; { const k = sale(i); if (!k) return; x.drawImage(sello(c), X - 52 * k, Y - 42 * k - (1 - Math.min(1, k)) * 90, 104 * k, 90 * k); }
    const pasado = calm ? 9 : (t - (o.lt || 0)) / 700; if (pasado < 1 && o.lv?.includes(i) && !la.includes(i)) for (let k = 0; k < 4; k++) { x.globalAlpha = (1 - pasado) * .7; x.fillStyle = '#b9aeb5'; x.beginPath(); x.arc(X - 15 + k * 10, Y - 6 - pasado * (26 + k % 2 * 14), 6 + pasado * 9, 0, 7); x.fill(); } x.globalAlpha = 1;
    if (la?.includes(i)) { const nu = !o.lv?.includes(i) && pasado < 1 ? pasado : 1, e = Math.sin(t / 260 + i) + (nu < 1 ? Math.sin(nu * Math.PI) * 13 : 0); if (nu < 1) { x.globalAlpha = 1 - nu; x.fillStyle = '#ffb04a'; x.beginPath(); x.ellipse(X, Y, 27 + nu * 24, 20 + nu * 17, 0, 0, 7); x.fill(); x.globalAlpha = 1; } x.lineWidth = 7; x.strokeStyle = '#ff5a1f'; x.beginPath(); x.ellipse(X, Y, 29 + e, 21.5 + e, 0, 0, 7); x.stroke(); x.lineWidth = 3; x.strokeStyle = '#ffd05a'; x.stroke(); for (let k = 0; k < 5; k++) { const q = (t / 900 + k * .2 + i * .13) % 1, a = k * 2.4 + i; x.globalAlpha = 1 - q; x.fillStyle = k % 2 ? '#ffd05a' : '#ff7a2f'; x.beginPath(); x.arc(X + Math.cos(a) * 26, Y + Math.sin(a) * 17 - q * 30, 4.5 * (1 - q) + 1, 0, 7); x.fill(); } x.globalAlpha = 1; } });
}
/* lo que flota en el aire de cada zona: pétalos, luciérnagas, pavesas, nieve y estrellas */
function aire(x, t) {
  if (calm) return; const w = cam.w, h = cam.h;
  for (let i = 0; i < 34; i++) { const s = i * 137.5, f = k => ((k % 1) + 1) % 1; const mundoY = cam.v + f(s / 91) * h, b = Math.max(0, Math.min(4, Math.floor((AL - PIE - mundoY) / ALTO))), T = t / 1000, baja = [16, 0, -30, 36, 0][b]; 
    const X = cam.u + f(s / 53 + Math.sin(T * .5 + i) * .025 + (b == 0 || b == 3 ? T * .012 : 0)) * w, Y = mundoY + (baja ? ((T * baja * (1 + i % 3 * .3) + s) % 90) - 45 : Math.sin(T + i) * 9); const pal = baja ? Math.sin(((((T * baja * (1 + i % 3 * .3) + s) % 90) + 90) % 90) / 90 * Math.PI) : .5 + .5 * Math.sin(T * 2.2 + i * 1.7); if (b == 0 && i % 3) continue;
    x.globalAlpha = Math.max(0, pal) * .9; x.fillStyle = ['#ffd9e6', '#e9ff8a', i % 2 ? '#ff8a3a' : '#ffd05a', '#ffffff', '#fff3b8'][b]; x.beginPath(); b == 0 ? x.ellipse(X, Y, 4.5, 2.4, T + i, 0, 7) : x.arc(X, Y, [0, 2.6, 2.3, 2.9, 1.9][b], 0, 7); x.fill(); } x.globalAlpha = 1;
}

/* ---------- Cámara ---------- */
const cam = { x: 380, y: AL - 260, tx: 380, ty: AL - 260, s: 1, w: 1, h: 1, mano: 0, base: 1, z: 1, tz: 1 };
const mira = (X, Y) => { cam.tx = X; cam.ty = Y; cam.mano = 0; cam.tz = 1; };
/* que se vean enteros todos estos puntos [x, arriba, abajo], sin que los tape la cabecera (ar) ni los botones de abajo (ab); si no caben, se aleja */
function encuadra(L, ar, ab) {
  const r = cv.parentNode, d = cv.width / r.clientWidth, b = cam.base / d, x0 = Math.min(...L.map(p => p[0])) - 36, x1 = Math.max(...L.map(p => p[0])) + 36, y0 = Math.min(...L.map(p => p[1])), y1 = Math.max(...L.map(p => p[2])), h = r.clientHeight - ar - ab;
  const z = Math.max(r.clientWidth / b / AN, Math.min(1, r.clientWidth / b / (x1 - x0), h / b / (y1 - y0))); mira((x0 + x1) / 2, (y0 + y1) / 2 - (ar - ab) / 2 / b / z); cam.tz = z;
}
function mide() {
  const r = cv.parentNode.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!r.width || !r.height) return; cv.width = r.width * d; cv.height = r.height * d;
  cam.base = Math.max(Math.min(r.width / 400, r.height / 430), r.width / 740) * d; cam.s = cam.base * cam.z; cam.w = cv.width / cam.s; cam.h = cv.height / cam.s;
}
const ten = (v, a, b) => a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v));
function pinta(dt, pone) {
  lienzo ||= construye(); const x = cv.getContext('2d'), e = 1 - Math.exp(-dt * 5);
  if (Math.abs(cam.tz - cam.z) > .002) { cam.z += (cam.tz - cam.z) * e; cam.s = cam.base * cam.z; cam.w = cv.width / cam.s; cam.h = cv.height / cam.s; }
  cam.tx = ten(cam.tx, cam.w / 2, AN - cam.w / 2); cam.ty = ten(cam.ty, cam.h / 2, AL - cam.h / 2); cam.x += (cam.tx - cam.x) * e; cam.y += (cam.ty - cam.y) * e;
  cam.sac = (cam.sac || 0) * Math.exp(-dt * 9); const sx = (Math.random() - .5) * cam.sac, sy = (Math.random() - .5) * cam.sac, u = ten(cam.x + sx, cam.w / 2, AN - cam.w / 2) - cam.w / 2, v = ten(cam.y + sy, cam.h / 2, AL - cam.h / 2) - cam.h / 2;
  x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(lienzo, u * K, v * K, cam.w * K, cam.h * K, 0, 0, cv.width, cv.height); x.setTransform(cam.s, 0, 0, cam.s, -u * cam.s, -v * cam.s); cam.u = u; cam.v = v; pone(x);
}
const enPantalla = (X, Y) => { const d = cv.width / cv.parentNode.clientWidth; return [(X - cam.u) * cam.s / d, (Y - cam.v) * cam.s / d]; };
const casillaEn = (ex, ey) => { const r = cv.getBoundingClientRect(), d = cv.width / r.width, X = (ex - r.left) * d / cam.s + cam.u, Y = (ey - r.top) * d / cam.s + cam.v; return C.find(c => Math.hypot(px(c) - X, (py(c) - Y) * 1.3) < 32); };
const ver = (X, Y) => X > cam.u && X < cam.u + cam.w && Y > cam.v && Y < cam.v + cam.h;
window.MAPA = { encuadra, casillas, aire, REGLA, ver, px, py, cam, mira, mide, pinta, enPantalla, casillaEn, COLOR, NOMBRE, SUELO, prepara: () => lienzo ||= construye(), ajusta };
})();
