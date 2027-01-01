/* ================= LAS CARTAS =================
   t: 'c' criatura, 'h' hechizo, 't' trampa.  f: Fuerza.  s: estrellas (1 a 3).
   obj: qué hay que elegir al jugar un hechizo ('mia', 'rival', 'cualquiera', 'hueco', 'escondida' o una lista). */
const VIDA = 30, MANO_INI = 4, MANO_MAX = 7, SITIOS = 3;

const CARTAS = {
  /* --- Comunes a las tres bandas --- */
  foso:      { n: 'Foso con hojas', c: 'bosque', t: 't', x: 'El atacante cae dentro y se va a los descartes.' },
  espejo:    { n: 'Charco espejo', c: 'bosque', t: 't', x: 'Anula el ataque y devuelve el golpe: el rival recibe tanto daño como Fuerza tenga su atacante.' },
  farolillo: { n: 'Farolillo', c: 'bosque', t: 'h', obj: 'escondida', x: 'Descubre una carta escondida del rival y la descarta. Después robas 1 carta.' },
  merienda:  { n: 'Merienda', c: 'bosque', t: 'h', x: 'Robas 2 cartas.' },

  /* --- Mapaches: esconder y robar --- */
  carterista: { n: 'Carterista', c: 'mapaches', t: 'c', s: 1, f: 3, x: 'Al llegar: robas 1 carta si tienes alguna carta escondida.' },
  trampera:   { n: 'Lola la Trampera', c: 'mapaches', t: 'c', s: 1, f: 2, x: 'Al llegar: busca una trampa en tu mazo y te la llevas a la mano.' },
  vigia:      { n: 'Vigía del tejado', c: 'mapaches', t: 'c', s: 1, f: 3, x: 'Tiene +2 de Fuerza mientras haya una carta escondida en su sitio.' },
  ladrona:    { n: 'Guante Blanco', c: 'mapaches', t: 'c', s: 2, f: 5, x: 'Al llegar: te llevas a la mano una carta escondida del rival. Mejor si es la de enfrente.' },
  rey:        { n: 'Rey de la Noche', c: 'mapaches', t: 'c', s: 3, f: 8, x: 'Al llegar: la criatura de enfrente se pasa a tu bando.' },
  humo:       { n: 'Bomba de humo', c: 'mapaches', t: 'h', obj: 'cualquiera', x: 'Devuelve una criatura, tuya o del rival, a la mano de su dueño.' },
  jaula:      { n: 'Jaula con cebo', c: 'mapaches', t: 't', x: 'Si el sitio está vacío, te quedas con el atacante. Si no, el atacante vuelve a la mano de su dueño.' },

  /* --- Zorros: encadenar cartas en el mismo turno --- */
  chispa:    { n: 'Chispa', c: 'zorros', t: 'c', s: 1, f: 2, x: 'Al llegar: puedes invocar otra criatura este turno.' },
  bailarina: { n: 'Bailarina de ascuas', c: 'zorros', t: 'c', s: 1, f: 2, x: 'En tu turno tiene +1 de Fuerza por cada carta que hayas jugado.' },
  mensajera: { n: 'Mensajera del humo', c: 'zorros', t: 'c', s: 1, f: 3, x: 'Al llegar: robas 1 carta si ya habías jugado otra este turno.' },
  duelista:  { n: 'Duelista de brasas', c: 'zorros', t: 'c', s: 2, f: 5, x: 'Cuando gana un combate en tu turno, puede atacar otra vez.' },
  colas:     { n: 'Nueve Colas', c: 'zorros', t: 'c', s: 3, f: 8, x: 'Al llegar: hace 1 de daño al rival por cada carta que hayas jugado este turno.' },
  llamarada: { n: 'Llamarada', c: 'zorros', t: 'h', obj: 'rival', max: 4, x: 'Destruye una criatura rival con Fuerza 4 o menos.' },
  grito:     { n: 'Grito de caza', c: 'zorros', t: 'h', obj: 'mia', x: 'Una criatura tuya tiene +3 de Fuerza este turno.' },
  cola:      { n: 'Cola en llamas', c: 'zorros', t: 't', x: 'Tu criatura de este sitio pelea con +5 de Fuerza. Si el sitio está vacío, el atacante pierde 3 de Fuerza.' },

  /* --- Sapos: retirar criaturas y traerlas de vuelta --- */
  renacuajo: { n: 'Renacuajo', c: 'sapos', t: 'c', s: 1, f: 2, x: 'Al irse: robas 2 cartas.' },
  seta:      { n: 'Seta explosiva', c: 'sapos', t: 'c', s: 1, f: 3, x: 'Al irse: la criatura de enfrente pierde 4 de Fuerza.' },
  tragon:    { n: 'Sapo tragón', c: 'sapos', t: 'c', s: 1, f: 4, x: 'Gana +2 de Fuerza cada vez que se va otra criatura tuya.' },
  bruja:     { n: 'Bruja de la charca', c: 'sapos', t: 'c', s: 2, f: 6, x: 'Al llegar: la última criatura de 1 estrella de tus descartes vuelve a un hueco tuyo.' },
  barro:     { n: 'El Viejo Barro', c: 'sapos', t: 'c', s: 3, f: 10, x: 'Al llegar: todas las criaturas rivales pierden 2 de Fuerza.' },
  fango:     { n: 'Llamada del fango', c: 'sapos', t: 'h', obj: 'hueco', x: 'La criatura con más Fuerza de tus descartes vuelve al hueco que elijas.' },
  trueque:   { n: 'Trueque del pantano', c: 'sapos', t: 'h', obj: ['mia', 'rival'], x: 'Retira una criatura tuya y destruye una del rival.' },
  arenas:    { n: 'Arenas movedizas', c: 'sapos', t: 't', x: 'El atacante pierde 4 de Fuerza antes de pelear.' },
};

/* Veinte cartas por banda */
const COMUNES = { foso: 1, espejo: 1, farolillo: 1, merienda: 1 };
const BANDAS = {
  mapaches: { n: 'Mapaches', lema: 'Esconder y robar', x: 'Llenan la mesa de cartas boca abajo y se quedan con lo que no es suyo.',
    plan: 'Esconde una trampa detrás del Vigía para que pegue más, y guarda al Rey de la Noche para llevarte la mejor criatura del rival.',
    m: { carterista: 2, trampera: 3, vigia: 3, ladrona: 2, rey: 2, humo: 2, jaula: 2 } },
  zorros: { n: 'Zorros', lema: 'Encadenar cartas', x: 'Guardan cartas y las sueltan todas en un mismo turno.',
    plan: 'Empieza el turno con Chispa, invoca a la Bailarina y juega el resto después: cada carta la hace más fuerte antes de atacar.',
    m: { chispa: 3, bailarina: 2, mensajera: 2, duelista: 2, colas: 2, llamarada: 2, grito: 2, cola: 1 } },
  sapos: { n: 'Sapos', lema: 'Retirar y revivir', x: 'Sus criaturas son más útiles cuando se van que cuando se quedan.',
    plan: 'Pon a la Bruja encima de la Seta: la Seta explota al irse, la Bruja la trae de vuelta y el Tragón engorda por el camino.',
    m: { renacuajo: 2, seta: 3, tragon: 3, bruja: 2, barro: 2, fango: 1, trueque: 1, arenas: 2 } },
};
const mazoDe = b => Object.entries({ ...COMUNES, ...BANDAS[b].m }).flatMap(([id, n]) => Array(n).fill(id));
if (typeof module != 'undefined') module.exports = { VIDA, MANO_INI, MANO_MAX, SITIOS, CARTAS, BANDAS, COMUNES, mazoDe };
