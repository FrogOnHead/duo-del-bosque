# Dúo del bosque: la aventura

Pequeño RPG de papel para dos personas, cada una en su móvil, o en solitario.

- Es una web estática: basta con servir esta carpeta (por ejemplo, con GitHub Pages).
- `red.js` conecta los dos móviles con Firebase Realtime Database. Las reglas están en `reglas-firebase.json`.
- La partida se guarda en el navegador de cada móvil.
- `cartas/` es otro juego, **Zarpa y Trampa**: un duelo de cartas para dos móviles o contra la máquina. Usa la misma base de datos y las mismas reglas.
  - `cartas.js` tiene todas las cartas y los mazos; `reglas.js`, lo que hace cada una; `maquina.js`, el rival automático.
  - `node cartas/taller/pruebas.js` comprueba las cartas. `cartas/taller/hornea.js` vuelve a dibujar las imágenes de `cartas/arte/`.
- `firebase-*-compat.js` son de Google (licencia Apache 2.0).
