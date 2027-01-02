/* ================= MALA PATA · MINIJUEGOS =================
   Cada uno recibe un hueco vacío (z) y devuelve una promesa con los puntos, de 0 a 100. */
(() => {
const esp = ms => new Promise(r => setTimeout(r, ms)), ele = (c, t) => { const d = document.createElement('div'); d.className = c; if (t) d.textContent = t; return d; };
const toca = (z, f) => { const h = e => { e.preventDefault(); f(e); }, t = e => { if (!e.repeat && (e.key == ' ' || e.key == 'Enter')) h(e); }; z.addEventListener('pointerdown', h); addEventListener('keydown', t); return () => { z.removeEventListener('pointerdown', h); removeEventListener('keydown', t); }; };
window.MINI = {
  pendulo: { n: 'Clava el centro', d: 'Toca cuando la aguja pase por la franja verde. Tienes tres intentos.', async juega(z) {
    const b = ele('barra'), a = ele('aguja'), m = ele('marca', 'Intento 1 de 3'); b.append(ele('diana'), a); z.append(m, b); let tot = 0;
    for (let i = 0; i < 3; i++) { m.textContent = `Intento ${i + 1} de 3`; const v = 1.5 + i * .55, t0 = performance.now(); let x = 0, vivo = 1;
      const pt = await new Promise(ok => { const q = toca(z, () => { if (performance.now() - t0 < 250) return; vivo = 0; q(); ok(Math.max(0, 100 - Math.abs(x - 50) * 2.6)); }); const f = t => { if (!vivo) return; x = 50 - Math.cos((t - t0) / 1000 * v * 2) * 49; a.style.left = x + '%'; if (t - t0 > 9000) { vivo = 0; q(); return ok(0); } requestAnimationFrame(f); }; requestAnimationFrame(f); });
      tot += pt; m.textContent = pt > 88 ? '¡Clavado!' : pt > 55 ? 'Cerca' : 'Uy'; pt > 55 ? sfx.good() : sfx.hurt(); await esp(650); }
    return tot / 3; } },
  machaca: { n: 'Machaca el botón', d: 'Toca lo más rápido que puedas durante 5 segundos.', async juega(z) {
    const m = ele('marca', '0'), b = ele('gordo', '¡Dale!'), l = ele('tiempo'); l.append(ele('')); z.append(m, b, l); let n = 0; const q = toca(z, () => { m.textContent = ++n; b.style.transform = `scale(${n % 2 ? .93 : 1.04})`; sfx.paso(); });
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
      const ida = setTimeout(() => c.remove(), 950); c.addEventListener('pointerdown', e => { e.preventDefault(); if (c.dataset.ya) return; c.dataset.ya = 1; clearTimeout(ida); n += malo ? 1 : -2; n = Math.max(0, n); m.textContent = n; malo ? sfx.hit() : sfx.hurt(); c.className = malo ? 'pum' : 'mal'; setTimeout(() => c.remove(), 180); }); await esp(430); }
    await esp(700); return n * 6; } },
};
})();
