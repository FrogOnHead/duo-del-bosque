/* Genera arte/*.webp. Uso, con un servidor en la raíz del repositorio:  node cartas/taller/hornea.js http://localhost:8123 */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), sal = path.join(__dirname, '../arte'); p.on('pageerror', e => console.log(e.message));
  await p.goto((process.argv[2] || 'http://localhost:8123') + '/cartas/taller/taller.html');
  for (const id of await p.evaluate(() => [...Object.keys(ESCENAS), ...Object.keys(ESPECIALES)])) {
    const u = await p.evaluate(id => (ESCENAS[id] ? pinta(id) : pintaEsp(id)).toDataURL(id == 'icono' ? 'image/png' : 'image/webp', .8), id);
    fs.writeFileSync(path.join(sal, id + (id == 'icono' ? '.png' : '.webp')), Buffer.from(u.split(',')[1], 'base64'));
  }
  await b.close();
})();
