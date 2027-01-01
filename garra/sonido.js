/* ================= SONIDO: todo sintetizado, sin archivos ================= */
let AU = null, mudo = false, tema = null; try { mudo = localStorage.getItem('garra-mudo') == '1'; } catch (e) {}
const despierta = () => { if (!AU) try { AU = new (window.AudioContext || webkitAudioContext)(); } catch (e) {} AU?.resume?.(); };
addEventListener('pointerdown', despierta);
const nota = (f, d, tipo = 'triangle', v = .08, a = 0, w = 0) => { if (!AU || mudo || AU.state != 'running') return; const o = AU.createOscillator(), q = AU.createGain(), t = AU.currentTime + w; o.type = tipo; o.frequency.setValueAtTime(f, t); if (a) o.frequency.exponentialRampToValueAtTime(a, t + d); q.gain.setValueAtTime(v, t); q.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(q).connect(AU.destination); o.start(t); o.stop(t + d); };
const ruido = (d, v = .1, f = 1200, w = 0) => { if (!AU || mudo || AU.state != 'running') return; const n = AU.sampleRate * d | 0, b = AU.createBuffer(1, n, AU.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = AU.createBufferSource(), l = AU.createBiquadFilter(), g = AU.createGain(); l.type = 'bandpass'; l.frequency.value = f; g.gain.value = v; s.buffer = b; s.connect(l).connect(g).connect(AU.destination); s.start(AU.currentTime + w); };
const SON = {
  toca: () => nota(620, .06, 'triangle', .04), roba: () => ruido(.12, .22, 2600), pon: () => { ruido(.1, .35, 500); nota(150, .14, 'sine', .14, 70); },
  cadena: n => nota(440 * 2 ** ([0, 3, 5, 7, 10, 12, 15, 17][Math.min(n, 7)] / 12), .22, 'triangle', .08), esconde: () => { ruido(.2, .2, 900); nota(300, .18, 'sine', .05, 180); },
  hechizo: () => [523, 784, 1047, 1568].forEach((f, i) => nota(f, .3, 'sine', .06, 0, i * .05)), corre: () => ruido(.2, .25, 1500),
  golpe: () => { ruido(.16, .6, 320); nota(140, .22, 'square', .07, 45); }, dano: () => { nota(260, .3, 'sawtooth', .05, 70); ruido(.2, .4, 200); },
  trampa: () => { ruido(.12, .7, 2400); nota(880, .1, 'square', .05, 440); [196, 233, 277].forEach(f => nota(f, .7, 'sawtooth', .035, 0, .1)); }, farol: () => [392, 370, 349, 330].forEach((f, i) => nota(f, .2, 'square', .03, 0, i * .13)),
  muere: () => nota(480, .3, 'triangle', .07, 90), sube: () => nota(500, .2, 'triangle', .07, 900), baja: () => nota(500, .22, 'triangle', .06, 220),
  jefe: () => { [98, 147, 196, 294].forEach((f, i) => nota(f, 1.1, 'sawtooth', .04, 0, i * .08)); ruido(.5, .4, 160); }, turno: () => { nota(587, .12); nota(880, .2, 'triangle', .07, 0, .1); },
  gana: () => [523, 659, 784, 1047, 1319].forEach((f, i) => nota(f, .4, 'triangle', .1, 0, i * .11)), pierde: () => [392, 349, 311, 262].forEach((f, i) => nota(f, .45, 'triangle', .09, 0, i * .18)),
};
/* Música: un paseo nocturno de puntillas */
const BAJO = [0, 0, 5, 3, 0, 0, 7, 5], MELO = [12, null, 15, 19, null, 17, 15, null, 12, 10, null, 15, null, 14, 12, null];
let paso = 0, prox = 0;
function musica(si) { clearInterval(tema); tema = null; if (si) tema = setInterval(() => { if (!AU || mudo || AU.state != 'running' || document.hidden) { prox = 0; return; } if (prox < AU.currentTime) prox = AU.currentTime + .05; while (prox < AU.currentTime + .3) { const w = prox - AU.currentTime, b = BAJO[(paso >> 3) % 8]; if (paso % 4 == 0) nota(110 * 2 ** (b / 12), .3, 'triangle', .05, 0, w); if (paso % 4 == 2) nota(220 * 2 ** (b / 12), .08, 'triangle', .022, 0, w); const m = MELO[paso % 16]; if (m != null && (paso >> 5) % 2) nota(220 * 2 ** ((m + (b == 5 ? 0 : b == 7 ? -1 : 0)) / 12), .24, 'sine', .022, 0, w); prox += .2; paso++; } }, 120); }
Object.assign(SON, { fuego: () => { ruido(.5, .7, 700); nota(180, .4, 'sawtooth', .04, 420); }, agua: () => { ruido(.4, .5, 1900); [700, 560, 880].forEach((f, i) => nota(f, .16, 'sine', .07, f * .5, i * .07)); }, planta: () => { ruido(.3, .5, 2800); [330, 440, 554].forEach((f, i) => nota(f, .2, 'triangle', .07, 0, i * .06)); }, ficha: () => { nota(880, .1, 'triangle', .1); nota(1320, .2, 'triangle', .08, 0, .07); } });
