# Dúo del bosque: la aventura

Pequeño RPG de papel para dos personas, cada una en su móvil, o en solitario.

- Es una web estática: basta con servir esta carpeta (por ejemplo, con GitHub Pages).
- `red.js` conecta los dos móviles con Firebase Realtime Database. Las reglas están en `reglas-firebase.json`.
- La partida se guarda en el navegador de cada móvil.
- `firebase-*-compat.js` son de Google (licencia Apache 2.0).

## Mala Pata

En `mala-pata/` hay otro juego: un tablero de aventuras para dos que compiten, a distancia, en el mismo aparato o contra la máquina. Comparte los dibujos y la base de datos de Dúo del bosque.

- `motor.js`: reglas y tablas (cartas, monstruos, equipo, mapa), sin pantalla ni red.
- `simula.js`: juega miles de partidas solas para vigilar el equilibrio. Se usa con `node mala-pata/simula.js`.
- `mapa.js`, `minijuegos.js`, `juego.js` y `red.js`: tablero, minijuegos, partida y conexión.
