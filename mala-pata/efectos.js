/* ================= MALA PATA · EFECTOS =================
   Partículas en un lienzo por encima de todo el tablero, sacudidas, golpes de escala y vibración.
   Con «reducir movimiento» activado no hace nada de esto. Medidas en píxeles de pantalla dentro de #tab. */
(() => {
const c = $('fx'), x = c.getContext('2d'); let P = [], sucio = false;
const mide = () => { const r = c.parentNode.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); c.width = r.width * d; c.height = r.height * d; };
const FIESTA = ['#ffce3d', '#e4513f', '#2f86c9', '#3da36a', '#8a5cc2', '#fff6e2'];
const EF = window.EFECTOS_V = {
  mide,
  /* n partículas desde (X, Y). o: c colores, v velocidad, g gravedad, t segundos, r tamaño, f forma (0 círculo, 1 papel, 2 estrella), a apertura, d dirección */
  chispas(X, Y, n, o = {}) {
    if (calm) return; const C_ = o.c || FIESTA; for (let i = 0; i < n && P.length < 320; i++) { const a = (o.d ?? -Math.PI / 2) + (Math.random() - .5) * (o.a ?? Math.PI * 2), v = (o.v ?? 220) * (.35 + Math.random() * .75), t = (o.t ?? .7) * (.6 + Math.random() * .6);
      P.push({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? 500, t, T: t, r: (o.r ?? 5) * (.6 + Math.random() * .7), c: C_[Math.random() * C_.length | 0], f: o.f ?? 0, w: Math.random() * 6, vw: (Math.random() - .5) * 14 }); }
  },
  confeti(n = 110) { if (calm) return; const W = c.parentNode.clientWidth, H = c.parentNode.clientHeight; for (const s of [0, 1]) EF.chispas(s ? W + 5 : -5, H * .62, n / 2, { f: 1, v: 640, g: 520, t: 2.1, r: 7, a: .9, d: s ? -2.15 : -1 }); },
  sacude(e, k = 8, ms = 280) { if (calm || !e?.animate) return; const L = []; for (let i = 0; i < 7; i++) { const f = k * (1 - i / 6); L.push({ transform: `translate(${(Math.random() - .5) * 2 * f}px,${(Math.random() - .5) * 2 * f}px)` }); } L.push({ transform: 'none' }); e.animate(L, ms); },
  bota(e, k = 1.16, ms = 300) { if (calm || !e?.animate) return; e.animate([{ transform: 'scale(1)' }, { transform: `scale(${k})`, offset: .3 }, { transform: `scale(${2 - k ** .5})`, offset: .65 }, { transform: 'scale(1)' }], ms); },
  vibra(p) { if (!calm) try { navigator.vibrate?.(p); } catch (e) {} },
  centro(e) { const a = e.getBoundingClientRect(), b = c.parentNode.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2]; },
  /* n monedas que viajan de un sitio a otro; al llegar avisa */
  vuela([a, b], [X, Y], n, o = {}) { if (calm) return o.fin?.(); for (let i = 0; i < n; i++) P.push({ x: a, y: b, x0: a, y0: b, X, Y, u: -i * .06, T: 1, t: 1, r: o.r || 7, c: o.c || '#ffce3d', cx: (Math.random() - .5) * 130, cy: -50 - Math.random() * 70, w: 0, vw: 0, fin: i == n - 1 && o.fin }); },
  limpia() { P = []; },
  pinta(dt) {
    if (!P.length && !sucio) return; const d = c.width / (c.parentNode.clientWidth || 1); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); sucio = P.length > 0; x.scale(d, d);
    for (const p of P) { if (p.X != null) { p.u += dt * 1.9; if (p.u >= 1) { p.t = 0; if (p.fin) p.fin(); continue; } if (p.u < 0) continue; const e = p.u * p.u * (3 - 2 * p.u), k = Math.sin(e * Math.PI), q = Math.abs(Math.cos(p.u * 13)); x.fillStyle = '#a8690a'; x.beginPath(); x.ellipse(p.x0 + (p.X - p.x0) * e + p.cx * k, p.y0 + (p.Y - p.y0) * e + p.cy * k, p.r * Math.max(.3, q) + 1.5, p.r + 1.5, 0, 0, 7); x.fill(); x.fillStyle = p.c; x.beginPath(); x.ellipse(p.x0 + (p.X - p.x0) * e + p.cx * k, p.y0 + (p.Y - p.y0) * e + p.cy * k, p.r * Math.max(.3, q), p.r, 0, 0, 7); x.fill(); continue; } p.t -= dt; p.vy += p.g * dt; p.vx *= 1 - dt * 1.4; p.x += p.vx * dt; p.y += p.vy * dt; p.w += p.vw * dt; const e = Math.max(0, p.t / p.T), r = p.f == 1 ? p.r : p.r * Math.min(1, e * 1.6); if (e <= 0) continue; x.globalAlpha = Math.min(1, e * 3); x.fillStyle = p.c; x.save(); x.translate(p.x, p.y); x.rotate(p.w);
      if (p.f == 1) { x.scale(1, Math.cos(p.w * 1.7)); x.fillRect(-r * .6, -r, r * 1.2, r * 2); } else { x.beginPath(); if (p.f == 2) for (let i = 0; i < 10; i++) { const a = i * .6283, q = i % 2 ? r * .5 : r * 1.2; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } else x.arc(0, 0, r, 0, 7); x.fill(); } x.restore(); }
    x.globalAlpha = 1; P = P.filter(p => p.t > 0);
  },
};
})();
