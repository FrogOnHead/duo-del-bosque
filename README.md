# Dúo del bosque: la aventura

Pequeño RPG de papel para dos personas, cada una en su móvil, o en solitario.

- Es una web estática: basta con servir esta carpeta (por ejemplo, con GitHub Pages).
- `red.js` conecta los dos móviles con Firebase Realtime Database. Las reglas están en `reglas-firebase.json`.
- La partida se guarda en el navegador de cada móvil.
- `firebase-*-compat.js` son de Google (licencia Apache 2.0).

## TAJO (carpeta `tajo/`)

Juego aparte, para una persona: mazmorra en primera persona dibujada como un manga, con combate táctil.

- Se abre en `tajo/index.html`. No comparte código ni partida guardada con la aventura.
- `datos.js` tiene todo lo ajustable: armas, objetos, yokais y sus patrones. `arte.js` dibuja, `mazmorra.js` genera y pinta los pisos, `combate.js` lleva los tajos y las paradas, y `juego.js` el resto.
