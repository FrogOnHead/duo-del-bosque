/* TAJO · datos: equipo, objetos misteriosos, yokais y zonas. Todo lo ajustable vive aquí. */
'use strict';
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const uno = l => l[Math.floor(Math.random() * l.length)];
const baraja = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = ri(0, i); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const lim = (x, a, b) => Math.max(a, Math.min(b, x));

const HUECOS = 8, VIDA = 100, LUZ = 100, HUECOS_ARCON = 18;

/* ---------- Zonas: cada tres pisos ---------- */
const ZONAS = [
  { n: 'Las criptas', tex: 'ladrillo', acc: '#e0261b', frase: 'Huele a papel mojado. Algo ha oído tus pasos.' },
  { n: 'El jardín hundido', tex: 'bambu', acc: '#0c8f7c', frase: 'El bambú cruje sin que sople el viento.' },
  { n: 'El palacio de tinta', tex: 'shoji', acc: '#dd8a00', frase: 'Tras el papel de las puertas hay siluetas.' },
  { n: 'El abismo', tex: 'abismo', acc: '#6a3be0', frase: 'Aquí ya nadie dibuja las paredes.' }
];
const zona = p => ZONAS[Math.min(3, Math.floor((p - 1) / 3))];

/* ---------- Armas ----------
   d daño · cd pausa entre tajos · al alcance · crit golpe en la marca */
const ARMAS = {
  katana: { n: 'Katana', d: 10, cd: .15, al: 1, crit: 2.4, t: 'Equilibrada. Nunca sobra, nunca falta.' },
  tanto: { n: 'Tanto', d: 7.5, cd: .09, al: .85, crit: 3.3, par: .025, t: 'Corto y rápido. Busca las marcas.' },
  nodachi: { n: 'Nodachi', d: 17, cd: .3, al: 1.25, crit: 2.1, t: 'Enorme. Pocos tajos, pero qué tajos.' },
  naginata: { n: 'Naginata', d: 11, cd: .2, al: 1.7, crit: 2.2, t: 'Corta de lejos: difícil fallar.' },
  hoz: { n: 'Kusarigama', d: 9, cd: .12, al: 1.35, crit: 2.3, t: 'Hoz y cadena. Ideal para lluvias de proyectiles.' },
  pincel: { n: 'Pincel-espada', d: 9, cd: .15, al: 1.1, crit: 2.4, ultm: 1, t: 'El iaido se carga el doble de rápido.' }
};
const ROPAS = {
  kimono: { n: 'Kimono de viaje', hp: 0, def: 0, t: 'Tela remendada.' },
  bambu: { n: 'Peto de bambú', hp: 15, def: .08, t: 'Ligero y honrado.' },
  laminas: { n: 'Armadura de láminas', hp: 32, def: .16, luz: .15, t: 'Pesa: gasta más luz al andar.' },
  cuervo: { n: 'Capa de cuervo', hp: 10, def: .04, luz: -.22, t: 'Andas sin ruido y gastas menos luz.' },
  monje: { n: 'Hábito de monje', hp: 18, def: .05, cura: 5, t: 'Recuperas vida tras cada combate.' }
};
const TALIS = {
  luciernaga: { n: 'Jaula de luciérnagas', lmax: 35, t: '+35 de luz máxima.' },
  cascabel: { n: 'Cascabel de gato', oido: 1, t: 'Los enemigos aparecen en el mapa.' },
  ojo: { n: 'Ojo de papel', ojo: 1, t: 'Ves las trampas antes de pisarlas.' },
  espejo: { n: 'Espejo pulido', par: .05, t: 'Más margen para la parada perfecta.' },
  moneda: { n: 'Moneda partida', mon: .6, t: '+60 % de monedas.' },
  hilo: { n: 'Hilo rojo', hilo: 1, t: 'Te salva de morir una vez. Después se rompe.' },
  piedra: { n: 'Piedra de afilar', crit: .8, t: 'Las marcas duelen mucho más.' },
  rana: { n: 'Rana de jade', cura: 7, t: 'Recuperas 7 de vida tras cada combate.' }
};
const AFIJOS = {
  sed: { t: 'Cada tajo en la marca te cura 2', vamp: 2, en: 'arma' },
  brasa: { t: 'El filo prende: quema al enemigo', quema: 4, en: 'arma' },
  ligera: { t: 'Tajos más seguidos', cdm: -.22, en: 'arma' },
  certera: { t: 'Más daño en las marcas', crit: .6, en: 'arma' },
  calma: { t: 'Más margen para la parada', par: .03, en: 'x' },
  farol: { t: 'Gastas un 15 % menos de luz', luz: -.15, en: 'x' },
  vital: { t: '+12 de vida máxima', hp: 12, en: 'x' },
  trance: { t: 'El iaido se carga antes', ultm: .5, en: 'x' }
};
const MALES = {
  hambre: { t: 'MALDITA: te muerde 1 de vida cada 7 pasos', hambre: 7 },
  torpe: { t: 'MALDITA: menos margen para la parada', par: -.035 },
  sombra: { t: 'MALDITA: gastas un 30 % más de luz', luz: .3 },
  fragil: { t: 'MALDITA: recibes más daño', def: -.15 }
};
const CALIDAD = ['gastada', 'buena', 'fina', 'maestra'];
const MULT = [1, 1.16, 1.34, 1.55];
const TABLA = { arma: ARMAS, ropa: ROPAS, talis: TALIS };

let _gid = Date.now() % 1e9;
/* Crea una pieza de equipo. niv = piso donde aparece: no hay niveles de personaje, solo hallazgos. */
function creaEquipo(niv, extra = 0, tipo) {
  tipo = tipo || uno(['arma', 'arma', 'arma', 'ropa', 'ropa', 'talis', 'talis']);
  const bases = Object.keys(TABLA[tipo]).filter(k => k !== 'kimono');
  const g = { g: ++_gid, tipo, base: uno(bases), niv, cal: 0, af: [], mal: null, vis: true };
  if (tipo === 'talis') return g;
  const r = Math.random() + niv * .025 + extra;
  g.cal = r > 1.12 ? 3 : r > .85 ? 2 : r > .5 ? 1 : 0;
  const pos = Object.keys(AFIJOS).filter(k => AFIJOS[k].en === 'x' || AFIJOS[k].en === tipo);
  g.af = baraja(pos).slice(0, g.cal >= 3 ? 2 : g.cal >= 1 ? 1 : 0);
  if (Math.random() < .17) { g.mal = uno(Object.keys(MALES)); g.cal = Math.max(g.cal, 2); }
  g.vis = !(g.af.length || g.mal);
  return g;
}
const baseDe = g => TABLA[g.tipo][g.base];
const danoDe = g => Math.round(baseDe(g).d * (1 + .2 * (g.niv - 1)) * MULT[g.cal] * (g.mal ? 1.25 : 1) * 10) / 10;
const hpDe = g => Math.round(baseDe(g).hp * (1 + .12 * (g.niv - 1)) * MULT[g.cal] * (g.mal ? 1.25 : 1));
const defDe = g => Math.min(.45, baseDe(g).def * (1 + .08 * (g.niv - 1)) * MULT[g.cal] * (g.mal ? 1.25 : 1));
const nombreEq = g => g.tipo === 'talis' ? baseDe(g).n : baseDe(g).n + (g.base === 'kimono' ? '' : ' · ' + (['tanto', 'nodachi', 'pincel', 'bambu', 'monje'].includes(g.base) ? CALIDAD[g.cal].replace(/a$/, 'o') : CALIDAD[g.cal]));
const EQ_INICIAL = () => ({
  arma: { g: 1, tipo: 'arma', base: 'katana', niv: 1, cal: 0, af: [], vis: true },
  ropa: { g: 2, tipo: 'ropa', base: 'kimono', niv: 1, cal: 0, af: [], vis: true }, talis: null
});

/* ---------- Objetos misteriosos ----------
   Cada partida reparte las apariencias al azar: hay que descubrir qué hace cada uno. */
const EFECTOS = {
  cura: { c: 'f', n: 'Bálsamo de sauce', t: 'Recuperas 45 de vida.', p: 'huele a hierba fresca' },
  aceite: { c: 'f', n: 'Aceite de ballena', t: '+40 de luz.', p: 'es espeso y arde' },
  veneno: { c: 'f', n: 'Veneno de araña', t: 'Bebido quita 20 de vida. En combate se lo lanzas al enemigo: le quita un tercio.', p: 'te duerme la lengua', lanza: 1 },
  furia: { c: 'f', n: 'Sake de oni', t: 'El próximo combate pegas un 60 % más fuerte.', p: 'quema en la garganta' },
  hierro: { c: 'f', n: 'Laca de hierro', t: 'Los 4 próximos golpes te hacen la mitad.', p: 'sabe a metal' },
  humo: { c: 'f', n: 'Tinta de calamar', t: 'En combate escapas sin castigo. Fuera, pierdes 15 de luz.', p: 'mancha todo de negro' },
  mapa: { c: 's', n: 'Sello del cartógrafo', t: 'Revela el piso entero.', p: 'tiene líneas que se cruzan' },
  salto: { c: 's', n: 'Sello del salto', t: 'Te lleva a un rincón sin explorar. En combate, escapas.', p: 'vibra cuando andas' },
  vuelta: { c: 's', n: 'Sello del regreso', t: 'Vuelves al refugio al instante con todo lo que llevas.', p: 'huele a casa' },
  gong: { c: 's', n: 'Sello del gong', t: 'Despierta a todo el piso… y te llueven monedas.', p: 'retumba al tocarlo' },
  fuego: { c: 's', n: 'Sello de fuego', t: 'En combate, una explosión enorme. Fuera, te quemas 10.', p: 'está caliente', lanza: 1 },
  tiempo: { c: 's', n: 'Sello del reloj', t: 'El próximo combate va más lento.', p: 'tu pulso se frena al tocarlo' }
};
const APAR = {
  f: ['Frasco panzudo', 'Frasco alargado', 'Frasco lacrado', 'Frasco de dos bocas', 'Calabaza atada', 'Tintero agrietado'],
  s: ['Sello del ojo', 'Sello de la espiral', 'Sello de la luna', 'Sello de las olas', 'Sello del colmillo', 'Sello roto']
};

/* ---------- Yokais ----------
   Pasos de un patrón: [v, cuántos, cada, mezcla]  lanza (s normal, h doble corte, b bomba que NO se corta)
                       [t] golpe que se para tocando · [f] igual, con amago · [d] golpe que se desvía cortando en su dirección */
const BICHOS = {
  kasa: { n: 'Kasa', s: 'el paraguas olvidado', hp: 78, d: 8, pr: 'geta', p: [1, 4], mon: 5, y: -125, rx: 46, ry: 62, ojo: -128,
    pats: [[['v', 3, .5, 's']], [['v', 2, .45, 's'], ['t']], [['t']]], pista: 'Avisa mucho antes de saltar. Perfecto para aprender la parada.' },
  farol: { n: 'Farol', s: 'la linterna hambrienta', hp: 70, d: 8, pr: 'fuego', p: [1, 5], mon: 6, y: -118, rx: 50, ry: 60, ojo: -140,
    pats: [[['v', 5, .32, 's']], [['v', 4, .36, 'ssb']], [['v', 3, .2, 's'], ['d']]], pista: 'Escupe brasas y tarros de pólvora. Los tarros no se cortan. Suele soltar aceite.' },
  ronin: { n: 'Ronin de hueso', s: 'nadie le dijo que murió', hp: 105, d: 12, pr: 'shuriken', p: [2, 7], mon: 9, y: -118, rx: 42, ry: 72, ojo: -172,
    pats: [[['t'], ['t']], [['d'], ['t']], [['v', 3, .22, 's'], ['d']], [['t'], ['d'], ['t']]], pista: 'Encadena golpes. Si los paras todos, queda vendido.' },
  hannya: { n: 'Hannya', s: 'la que sonríe', hp: 110, d: 12, pr: 'mascara', p: [3, 9], mon: 11, y: -125, rx: 46, ry: 66, ojo: -165,
    pats: [[['f']], [['v', 4, .3, 's'], ['f']], [['f'], ['t']], [['v', 5, .26, 'ssb']]], pista: 'Amaga. Espera a que los círculos se junten de verdad.' },
  arana: { n: 'Jorogumo', s: 'la tejedora', hp: 130, d: 11, pr: 'veneno', p: [4, 9], mon: 12, y: -92, rx: 62, ry: 50, ojo: -84,
    pats: [[['v', 3, .5, 'h']], [['v', 5, .3, 'sshb']], [['d'], ['d']], [['v', 3, .4, 'hs'], ['t']]], pista: 'Sus capullos necesitan dos cortes. Empieza pronto.' },
  tengu: { n: 'Tengu', s: 'el orgullo con alas', hp: 125, d: 13, pr: 'pluma', p: [5, 99], mon: 14, y: -128, rx: 44, ry: 62, ojo: -165,
    pats: [[['v', 7, .17, 's']], [['d'], ['d'], ['d']], [['v', 5, .18, 's'], ['d']], [['v', 4, .2, 's'], ['t']]], pista: 'Plumas muy rápidas: un solo tajo largo puede llevarse varias.' },
  monje: { n: 'Noppera-bo', s: 'el monje sin cara', hp: 150, d: 14, pr: 'cuenta', p: [6, 99], mon: 16, y: -118, rx: 48, ry: 70, ojo: -172,
    pats: [[['v', 6, .28, 'sbsb']], [['f'], ['f']], [['v', 4, .3, 'hs'], ['f']], [['t'], ['f'], ['d']]], pista: 'Mezcla bombas con cuentas. Mira antes de cortar.' },
  cofre: { n: 'Cofre vivo', s: '¡no era un tesoro!', hp: 95, d: 12, pr: 'moneda', p: [99, 99], mon: 24, y: -55, rx: 62, ry: 46, ojo: -75,
    pats: [[['v', 6, .22, 'ssb']], [['t'], ['t']], [['v', 4, .25, 's'], ['f']]], pista: 'Algunos cofres muerden. Dentro hay buen botín.' },
  sombra: { n: 'La Sombra', s: 'vive donde no llega la luz', hp: 190, d: 17, pr: 'ojo', p: [99, 99], mon: 20, y: -120, rx: 64, ry: 80, ojo: -130,
    pats: [[['f'], ['t'], ['d']], [['v', 7, .2, 'sssb']], [['d'], ['f']], [['v', 4, .3, 'h'], ['t']]], pista: 'Solo viene si te quedas sin luz.' },
  oni: { n: 'Gran Oni', s: 'guardián de las criptas', jefe: 1, hp: 330, d: 16, pr: 'roca', p: [3, 3], mon: 45, y: -125, rx: 62, ry: 72, ojo: -172, esc: 1.22,
    pats: [[['t'], ['t']], [['v', 3, .5, 'h'], ['t']], [['v', 5, .28, 's']], [['d'], ['t']]], pista: 'Golpes lentos y brutales. Cada parada perfecta vale oro.' },
  gasha: { n: 'Gashadokuro', s: 'mil huesos con hambre', jefe: 1, hp: 430, d: 17, pr: 'hueso', p: [6, 6], mon: 70, y: -128, rx: 72, ry: 74, ojo: -140, esc: 1.25,
    pats: [[['v', 8, .2, 'sssh']], [['d'], ['d'], ['t']], [['f'], ['t']], [['v', 5, .24, 'shb'], ['d']]], pista: 'Cuando abre la boca lanza huesos sin parar.' },
  caligrafa: { n: 'La Calígrafa', s: 'quien dibujó todo esto', jefe: 1, hp: 540, d: 18, pr: 'tinta', p: [9, 9], mon: 120, y: -125, rx: 48, ry: 78, ojo: -172, esc: 1.18,
    pats: [[['d'], ['d'], ['d'], ['d']], [['v', 8, .18, 'ssbs'], ['f']], [['f'], ['d'], ['t']], [['v', 4, .26, 'hhb'], ['d'], ['d']]], pista: 'Ataca con trazos: sigue cada uno en su dirección.' }
};
const jefeDe = p => p % 3 ? null : ['oni', 'gasha', 'caligrafa'][(p / 3 - 1) % 3];
const comunes = p => Object.keys(BICHOS).filter(k => !BICHOS[k].jefe && p >= BICHOS[k].p[0] && p <= BICHOS[k].p[1]);
