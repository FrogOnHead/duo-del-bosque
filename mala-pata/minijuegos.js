/* ================= MALA PATA · MINIJUEGOS =================
   Cada uno recibe un hueco vacío (z) y devuelve una promesa con los puntos, de 0 a 100. */
(() => {
const esp = ms => new Promise(r => setTimeout(r, ms)), ele = (c, t) => { const d = document.createElement('div'); d.className = c; if (t) d.textContent = t; return d; };
const toca = (z, f) => { const h = e => { e.preventDefault(); f(e); }, t = e => { if (!e.repeat && (e.key == ' ' || e.key == 'Enter')) h(e); }; z.addEventListener('pointerdown', h); addEventListener('keydown', t); return () => { z.removeEventListener('pointerdown', h); removeEventListener('keydown', t); }; };
const pinta = s => { const r = MAPA.ajusta(s), c = document.createElement('canvas'); c.width = r[2]; c.height = r[3]; c.getContext('2d').drawImage(s, ...r, 0, 0, r[2], r[3]); return c; };
window.MINI = {
  pendulo: { n: 'Clava el centro', d: 'Toca cuando la aguja pase por la franja verde. Tienes tres intentos.', async juega(z) {
    const b = ele('barra'), a = ele('aguja'), m = ele('marca', 'Intento 1 de 3'); b.append(ele('diana'), a); z.append(m, b); let tot = 0;
    for (let i = 0; i < 3; i++) { m.textContent = `Intento ${i + 1} de 3`; const v = 1.5 + i * .55, t0 = performance.now(); let x = 0, vivo = 1;
      const pt = await new Promise(ok => { const q = toca(z, () => { if (performance.now() - t0 < 250) return; vivo = 0; q(); ok(Math.max(0, 100 - Math.abs(x - 50) * 2.6)); }); const f = t => { if (!vivo) return; x = 50 - Math.cos((t - t0) / 1000 * v * 2) * 49; a.style.left = x + '%'; if (t - t0 > 9000) { vivo = 0; q(); return ok(0); } requestAnimationFrame(f); }; requestAnimationFrame(f); });
      tot += pt; m.textContent = pt > 88 ? '¡Clavado!' : pt > 55 ? 'Cerca' : 'Uy'; pt > 55 ? sfx.good() : sfx.hurt(); if (pt > 88) EFECTOS_V.chispas(...EFECTOS_V.centro(a), 18, { f: 2 }); else if (pt <= 55) EFECTOS_V.sacude(b, 7); await esp(650); }
    return tot / 3; } },
  machaca: { n: 'Machaca el botón', d: 'Toca lo más rápido que puedas durante 5 segundos.', async juega(z) {
    const m = ele('marca', '0'), b = ele('gordo', '¡Dale!'), l = ele('tiempo'); l.append(ele('')); z.append(m, b, l); let n = 0; const q = toca(z, () => { m.textContent = ++n; if (n % 4 == 0) EFECTOS_V.chispas(...EFECTOS_V.centro(b), 5, { c: ['#fff6e2', '#ffce3d'] }); b.style.transform = `scale(${n % 2 ? .93 : 1.04})`; sfx.paso(); });
    l.firstChild.style.cssText = 'transition:width 5s linear;width:100%'; await esp(40); l.firstChild.style.width = 0; await esp(5000); q(); sfx.save(); m.textContent = n + ' toques'; await esp(900); return n * 1.7; } },
  reflejos: { n: 'Tres, dos, uno…', d: 'Toca en cuanto la pantalla se ponga verde. Si te adelantas, cero patatero. Dos rondas.', async juega(z) {
    const m = ele('marca', ''), b = ele('luz'); z.append(m, b); let tot = 0;
    for (let i = 0; i < 2; i++) { b.className = 'luz'; b.textContent = 'Espera…'; m.textContent = `Ronda ${i + 1} de 2`; await esp(300); let ya = 0;
      const pt = await new Promise(ok => { const t1 = setTimeout(() => { ya = performance.now(); b.className = 'luz ya'; b.textContent = '¡Ya!'; }, 1100 + Math.random() * 2300), t2 = setTimeout(() => { q(); ok(0); }, 6000), q = toca(z, () => { clearTimeout(t1); clearTimeout(t2); q(); if (!ya) { b.textContent = '¡Te has adelantado!'; return ok(0); } const ms = performance.now() - ya; b.textContent = Math.round(ms) + ' ms'; ok(Math.max(5, Math.min(100, 100 - (ms - 180) / 5))); }); });
      tot += pt; pt ? sfx.good() : sfx.hurt(); await esp(900); }
    return tot / 2; } },
  topos: { n: 'Topos fuera', d: 'Dale a los topos. A los vecinos ni tocarlos, que restan.', async juega(z) {
    const m = ele('marca', '0'), r = ele('hoyos'), H = [...Array(9)].map(() => { const h = ele('hoyo'); r.append(h); return h; }); z.append(m, r); let n = 0, fin = performance.now() + 9000;
    const T = bicho('zapador').c, V = bicho('rana').c;
    while (performance.now() < fin) { const h = H[Math.random() * 9 | 0]; if (h.firstChild) { await esp(20); continue; } const malo = Math.random() < .78, s = malo ? T : V, c = document.createElement('canvas'); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); h.append(c);
      const ida = setTimeout(() => c.remove(), 950); c.addEventListener('pointerdown', e => { e.preventDefault(); if (c.dataset.ya) return; c.dataset.ya = 1; clearTimeout(ida); n += malo ? 1 : -2; n = Math.max(0, n); m.textContent = n; malo ? sfx.hit() : sfx.hurt(); EFECTOS_V.chispas(...EFECTOS_V.centro(h), malo ? 9 : 3); EFECTOS_V.vibra(malo ? 12 : 50); c.className = malo ? 'pum' : 'mal'; setTimeout(() => c.remove(), 180); }); await esp(430); }
    await esp(700); return n * 6; } },
  memoria: { n: 'Sigue el ritmo', d: 'Mira qué vecinos saltan y repite el orden. Cada vez salta uno más.', async juega(z) {
    const m = ele('marca', 'Mira…'), r = ele('coro'), Q = ['rana', 'conejo', 'rata', 'cuervo'], B = Q.map((q, i) => { const b = ele('voz v' + i); b.append(pinta(bicho(q).c)); r.append(b); return b; }); z.append(m, r);
    const salta = i => { B[i].classList.remove('on'); void B[i].offsetWidth; B[i].classList.add('on'); tone([392, 494, 587, 784][i], .22, 'triangle', .1); }, L = []; let pt = 0;
    for (let n = 0; n < 7; n++) { let k; do k = Math.random() * 4 | 0; while (L.length > 1 && k == L.at(-1) && k == L.at(-2)); L.push(k); if (!n) { L.push(Math.random() * 4 | 0); } m.textContent = 'Mira…'; await esp(600); for (const i of L) { salta(i); await esp(Math.max(270, 480 - n * 35)); } m.textContent = 'Ahora tú'; let i = 0;
      const bien = await new Promise(ok => { const t = setTimeout(() => fin(false), 3500 + L.length * 1100), h = e => { const k = B.indexOf(e.target.closest('.voz')); if (k < 0) return; e.preventDefault(); salta(k); if (k != L[i]) return fin(false); if (++i == L.length) fin(true); }, fin = v => { clearTimeout(t); r.removeEventListener('pointerdown', h); ok(v); }; r.addEventListener('pointerdown', h); });
      await esp(280); if (!bien) { m.textContent = 'Uy, no era'; sfx.hurt(); pt += Math.round(i / L.length * 8); break; } pt += 14; m.textContent = '¡Bien!'; sfx.good(); }
    await esp(700); return pt; } },
  monedas: { n: 'Llueven monedas', d: 'Mueve la cesta con el dedo. Las monedas suman y los petardos restan.', async juega(z) {
    const m = ele('marca', '0'), c = document.createElement('canvas'); c.className = 'lluvia'; z.append(m, c); const W = 320, H = 300; c.width = W * 2; c.height = H * 2; const x = c.getContext('2d'); let px_ = W / 2, n = 0, L = [], pr = 0, cae_ = 0, luz = 0;
    const MO = pintaIcono('mo'), PE = pintaIcono('pe'), CE = one(120, 90, () => { F('M-48 -52H48L36 0H-36Z', '#c58a4c', ['M8 -56H52V4H14Z', '#a06a3a']); ln('M-42 -36H42M-39 -18H39M-22 -50L-16 -2M0 -50V-2M22 -50L16 -2', 3, '#7f5238'); F('M-54 -62H54V-48H-54Z', '#e0aa63', ['M14 -66H58V-44H18Z', '#c58a4c']); }), mu = e => { const r = c.getBoundingClientRect(); px_ = Math.max(26, Math.min(W - 26, (e.clientX - r.left) / r.width * W)); }, te = e => { if (e.key == 'ArrowLeft') px_ = Math.max(26, px_ - 34); if (e.key == 'ArrowRight') px_ = Math.min(W - 26, px_ + 34); };
    z.addEventListener('pointermove', mu); z.addEventListener('pointerdown', mu); addEventListener('keydown', te);
    await new Promise(ok => { const t0 = performance.now(); let u = t0; const f = t => { const s = (t - t0) / 1000, dt = Math.min(.05, (t - u) / 1000); u = t; if (!z.isConnected) return ok(); if (s > 11) return ok();
      if (s < 9.4 && s > cae_) { cae_ = s + .42 - s * .018; const mal = Math.random() < .27; L.push({ x: 24 + Math.random() * (W - 48), y: -20, v: 120 + s * 13 + Math.random() * 50, mal }); }
      x.setTransform(2, 0, 0, 2, 0, 0); x.fillStyle = luz > 0 ? '#c23a50' : '#7c2450'; luz -= dt; x.fillRect(0, 0, W, H); x.fillStyle = '#5b1a3a'; x.fillRect(0, H - 14, W, 14);
      L = L.filter(o => { o.y += o.v * dt; if (o.y > H - 62 && o.y < H - 24 && Math.abs(o.x - px_) < 34) { n = Math.max(0, n + (o.mal ? -3 : 1)); m.textContent = n; o.mal ? (luz = .2, sfx.hurt(), EFECTOS_V.sacude(c, 7)) : sfx.mon(); pr = .12; return false; } x.drawImage(o.mal ? PE : MO, o.x - 16, o.y - 16, 32, 32); return o.y < H + 20; }); pr -= dt; const e = pr > 0 ? 1.15 : 1; x.drawImage(CE, px_ - 40 * e, H - 64 - (e - 1) * 40, 80 * e, 60 * e); requestAnimationFrame(f); }; requestAnimationFrame(f); });
    removeEventListener('keydown', te); m.textContent = n + (n == 1 ? ' moneda' : ' monedas'); await esp(800); return n * 5.5; } },
  reloj: { n: 'Cinco segundos', d: 'Toca cuando creas que han pasado 5 segundos justos. El reloj se esconde enseguida.', async juega(z) {
    const m = ele('marca', 'Atento…'), b = ele('cifra', '0,0'); z.append(m, b); await esp(900); m.textContent = '¡Ya corre!'; sfx.good(); const t0 = performance.now(); let vivo = 1;
    const s = await new Promise(ok => { const q = toca(z, () => { const s = (performance.now() - t0) / 1000; if (s < .4) return; vivo = 0; q(); ok(s); }), f = () => { if (!vivo) return; const s = (performance.now() - t0) / 1000; if (s > 12) { vivo = 0; q(); return ok(12); } b.textContent = s < 1.8 ? s.toFixed(1).replace('.', ',') : '?'; requestAnimationFrame(f); }; f(); });
    const d = Math.abs(s - 5); b.textContent = s.toFixed(2).replace('.', ','); m.textContent = d < .12 ? '¡Como un reloj!' : d < .5 ? 'Muy cerca' : s < 5 ? 'Te has adelantado' : 'Te has dormido'; EFECTOS_V.bota(b); d < .5 ? sfx.perf() : sfx.hurt(); await esp(1300); return 100 - d * 45; } },
  intruso: { n: 'El intruso', d: 'Uno no es como los demás. Encuéntralo cinco veces, cuanto antes.', async juega(z) {
    const m = ele('marca', ''), r = ele('corro'); z.append(m, r); let pt = 0; const D_ = [['lobon', 'lobo'], ['ceniza', 'hollin'], ['cuervo', 'halcon'], ['zapador', 'barrilero'], ['lana', 'perla'], ['lia', 'rufoN']].sort(() => Math.random() - .5);
    for (let i = 0; i < 5; i++) { const n = [9, 9, 12, 16, 16][i], k = Math.random() * n | 0, [a, b] = Math.random() < .5 ? D_[i] : [...D_[i]].reverse(); m.textContent = `${i + 1} de 5`; r.style.gridTemplateColumns = `repeat(${n == 9 ? 3 : 4},1fr)`; r.replaceChildren(...[...Array(n)].map((_, j) => { const c = ele('cara'); c.append(pinta(bicho(j == k ? b : a).c)); return c; })); const t0 = performance.now(); let fallos = 0;
      const ms = await new Promise(ok => { const t = setTimeout(() => fin(9999), 6000), h = e => { const c = e.target.closest('.cara'); if (!c) return; e.preventDefault(); if ([...r.children].indexOf(c) == k) return fin(performance.now() - t0); fallos++; c.classList.add('no'); EFECTOS_V.sacude(r, 6); sfx.hurt(); }, fin = v => { clearTimeout(t); r.removeEventListener('pointerdown', h); ok(v); }; r.addEventListener('pointerdown', h); });
      r.children[k].classList.add('si'); if (ms < 9999) sfx.good(); pt += Math.max(0, 20 - Math.max(0, ms - 500) / 220 - fallos * 6); await esp(420); }
    return pt; } },
  globo: { n: 'Que no explote', d: 'Mantén pulsado para inflar y suelta cuando te atrevas. Si explota, cero. Tienes dos globos.', async juega(z) {
    const m = ele('marca', ''), b = ele('globo'), h_ = ele('hueco'); h_.append(b); z.append(m, h_); let tot = 0;
    for (let i = 0; i < 2; i++) { m.textContent = `Globo ${i + 1} de 2`; b.className = 'globo g' + i; const lim = 45 + Math.random() * 55; let n = 0, on = 0, vivo = 1, u = performance.now(), ini = u; b.style.transform = 'scale(.25)';
      const pt = await new Promise(ok => { const fin = v => { vivo = 0; for (const [e, f] of H) removeEventListener(e, f); ok(v); }, ab = e => { if (e.type == 'keydown' && e.key != ' ') return; if (!on) { on = 1; u = performance.now(); } }, arr = () => { if (on && n > 4) fin(n); on = 0; }, H = [['pointerdown', ab], ['pointerup', arr], ['pointercancel', arr], ['keydown', ab], ['keyup', arr]]; for (const [e, f] of H) addEventListener(e, f);
        const f = t => { if (!vivo) return; const dt = Math.min(.05, (t - u) / 1000); u = t; if (on) { n += dt * 24; const k = .25 + n / 100 * .85; b.style.transform = `scale(${k + (n > 40 ? Math.sin(t / 25) * .012 : 0)})`; m.textContent = Math.round(n); if (n >= lim) return fin(0); } else if (t - ini > 9000) return fin(0); requestAnimationFrame(f); }; requestAnimationFrame(f); });
      if (pt) { sfx.perf(); m.textContent = `¡${Math.round(pt)}!`; EFECTOS_V.bota(h_); } else { b.className = 'globo pumba'; sfx.boom(); EFECTOS_V.vibra(60); EFECTOS_V.sacude(z, 12); EFECTOS_V.chispas(...EFECTOS_V.centro(h_), 26, { v: 380 }); m.textContent = '¡Pum!'; } tot += pt; await esp(1000); }
    return tot / 2 * 1.25; } },
};
})();
