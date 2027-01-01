/* TAJO · sonido: todo sintetizado, sin archivos. */
'use strict';
let AC = null, MASTER = null, RUIDO = null;
function despiertaAudio() {
  if (AC) { if (AC.state === 'suspended') AC.resume().catch(() => {}); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)(); MASTER = AC.createGain(); MASTER.gain.value = S.mudo ? 0 : .55; MASTER.connect(AC.destination);
    RUIDO = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = RUIDO.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { AC = null; }
}
function tono(f, f2, dur, v = .3, tipo = 'sine', en = 0) {
  if (!AC) return; const t = AC.currentTime + en, o = AC.createOscillator(), g = AC.createGain(); o.type = tipo;
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(MASTER); o.start(t); o.stop(t + dur + .02);
}
function soplo(f, f2, dur, v = .3, q = 1, en = 0, tipo = 'bandpass') {
  if (!AC) return; const t = AC.currentTime + en, s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = RUIDO; b.type = tipo; b.Q.value = q;
  b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(b).connect(g).connect(MASTER); s.start(t, Math.random() * .5, dur + .02);
}
const SON = {
  paso: () => { tono(95, 55, .09, .22); soplo(700, 300, .06, .07); }, giro: () => soplo(900, 1500, .07, .05), pared: () => tono(80, 45, .14, .35, 'triangle'),
  tajo: () => soplo(2600, 7000, .11, .2, 1.4), corta: () => { soplo(5200, 1200, .13, .45, .8); tono(420, 130, .1, .16, 'triangle'); },
  carne: () => { soplo(1900, 300, .14, .5, .7); tono(170, 60, .13, .35); }, clanc: () => { tono(1500, 1150, .1, .09, 'square'); soplo(5000, 3000, .05, .12); },
  critico: () => { soplo(6500, 500, .22, .6, .7); tono(240, 50, .22, .5); tono(1900, 2500, .12, .1, 'triangle'); },
  perfecta: () => { [1760, 2637, 3520].forEach((f, i) => tono(f, f * .985, .6 - i * .1, .16, 'triangle')); soplo(7500, 4000, .09, .5); tono(110, 50, .25, .5); },
  bloqueo: () => { tono(620, 480, .16, .2, 'square'); tono(130, 70, .14, .35); }, golpe: () => { tono(150, 35, .28, .7); soplo(600, 120, .2, .5, .6); },
  aviso: () => tono(880, 1320, .13, .13, 'square'), bomba: () => { soplo(900, 70, .5, .9, .4, 0, 'lowpass'); tono(110, 28, .45, .7); },
  moneda: () => { tono(1320, 1320, .07, .12, 'square'); tono(1980, 1980, .16, .12, 'square', .06); }, hallazgo: () => [523, 659, 784, 1047].forEach((f, i) => tono(f, f, .2, .15, 'triangle', i * .08)),
  cura: () => [392, 523, 659].forEach((f, i) => tono(f, f * 1.01, .28, .15, 'sine', i * .09)), mal: () => { tono(220, 110, .4, .2, 'sawtooth'); tono(233, 104, .4, .16, 'sawtooth'); },
  cofre: () => { tono(180, 320, .2, .14, 'sawtooth'); soplo(500, 1500, .2, .14); }, baja: () => [330, 262, 196, 131].forEach((f, i) => tono(f, f * .9, .35, .2, 'triangle', i * .16)),
  muere: () => { tono(300, 30, 1.5, .4, 'sawtooth'); tono(75, 30, 1.6, .6); }, gong: () => { [98, 147, 233, 311].forEach((f, i) => tono(f, f * .97, 2.2 - i * .3, .25)); }, iaido: () => { soplo(300, 9000, .5, .4, 2); tono(60, 30, .9, .6); }
};
const suena = k => { if (AC && !S.mudo) try { SON[k](); } catch (e) {} };
const vibra = p => { try { navigator.vibrate && !S.mudo && navigator.vibrate(p); } catch (e) {} };
/* Taiko de combate y goteo de mazmorra */
let _pul = 0, _prox = 0;
function musica(modo, tenso) {
  if (!AC || S.mudo) return; const t = AC.currentTime; if (t < _prox) return;
  if (modo === 'combate') { const p = 'X..xX.x.X..xXxxx'[_pul++ % 16], q = tenso ? .125 : .15; if (p === 'X') { tono(88, 42, .22, .36); soplo(400, 150, .08, .1); } if (p === 'x') tono(190, 120, .07, .1, 'triangle'); _prox = t + q; }
  else if (modo === 'explora') { if (Math.random() < .5) { const f = uno([1100, 1400, 1750]); tono(f, f * .7, .09, .03); tono(f, f * .7, .09, .012, 'sine', .22); } else tono(uno([73, 82, 65]), 60, 2.6, .07, 'triangle'); _prox = t + 1.6 + Math.random() * 2.5; }
  else _prox = t + .3;
}
