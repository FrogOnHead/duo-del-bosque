/* ================= DOS MÓVILES (Firebase Realtime Database) =================
   Usa las mismas reglas que Dúo del bosque: salas/<12 letras>/<nombre> = texto.
   Cada jugador solo escribe lo suyo:  h (quien invita) y g (quien entra): { id, nom, v, n, b, sem, a, r }
     n = número de partida, b = banda, sem = semilla (solo h), a = jugadas, r = se rinde
   h_p y g_p dicen quién está conectado; h_e y g_e llevan los gestos.
   Como el juego es determinista, basta con mandar las jugadas: al recargar se vuelven a leer y la partida sigue. */
const RED = (() => {
  const URL_BASE = 'https://duo-del-bosque-default-rtdb.europe-west1.firebasedatabase.app', LETRAS = 'abcdefghjkmnpqrstuvwxyz';
  const lee = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, graba = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const nuevo = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), n => LETRAS[n % 23]).join(''), es = c => /^[a-z]{12}$/.test(c || '');
  const fija = k => { let c = lee(k); if (!es(c)) graba(k, c = nuevo()); return c; };
  const mia = fija('zarpa-sala'), id = fija('zarpa-yo'); let db = null;
  const local = location.hostname == 'localhost' && +new URLSearchParams(location.search).get('emulador');// solo para pruebas
  if (window.firebase) try { db = firebase.initializeApp({ databaseURL: local ? `http://localhost:${local}?ns=duo` : URL_BASE }).database(); db.goOffline(); } catch (e) { console.warn(e); }
  const abre = t => { try { const o = JSON.parse(t); return o && typeof o == 'object' && Number.isInteger(o.n) && Array.isArray(o.a) ? o : null; } catch (e) { return null; } };
  async function entra(cod, oye) {
    const rol = cod == mia ? 'h' : 'g', otro = rol == 'h' ? 'g' : 'h', sala = db.ref('salas/' + cod), est = { rol, mio: null, suyo: null, esta: false }; let viva = true;
    db.goOnline();
    const plazo = new Promise((_, mal) => setTimeout(() => mal(new Error('sin conexión')), 12000));
    let foto; try { foto = (await Promise.race([sala.once('value'), plazo])).val() || {}; } catch (e) { db.goOffline(); throw e; }
    if (rol == 'g' && foto.g_p && foto.g_p != id) { db.goOffline(); throw new Error('llena'); }
    if (rol == 'g') graba('zarpa-pareja', cod);
    est.mio = abre(foto[rol]); est.suyo = abre(foto[otro]); est.esta = !!foto[otro + '_p'];
    const con = db.ref('.info/connected'), alCon = s => { if (s.val() && viva) { const p = sala.child(rol + '_p'); p.onDisconnect().remove(); p.set(id); if (est.mio && est.pub) sala.child(rol).set(JSON.stringify(est.mio)); } est.red = !!s.val(); oye('red'); };
    con.on('value', alCon);
    sala.child(otro).on('value', s => { const o = abre(s.val()); if (o) { est.suyo = o; oye('suyo'); } });
    sala.child(otro + '_p').on('value', s => { est.esta = !!s.val(); oye('esta'); });
    let prim = true; sala.child(otro + '_e').on('value', s => { if (!prim && s.val()) oye('gesto', +String(s.val()).split('|')[0]); prim = false; });
    return Object.assign(est, {
      publica(o) { est.mio = { id, ...o }; est.pub = true; return sala.child(rol).set(JSON.stringify(est.mio)).catch(e => console.warn('red', e.message)); },
      gesto: n => sala.child(rol + '_e').set(n + '|' + Date.now()).catch(() => {}),
      sal() { viva = false; con.off('value', alCon); sala.child(otro).off(); sala.child(otro + '_p').off(); sala.child(otro + '_e').off(); const p = sala.child(rol + '_p'); p.onDisconnect().cancel(); p.remove().catch(() => {}).finally(() => { if (!RED.sala) db.goOffline(); }); },
    });
  }
  return { hay: !!db, mia, entra, sala: null, lee, graba, invitado() { const c = location.hash.slice(1); return es(c) && c != mia ? c : ''; }, pareja() { const c = lee('zarpa-pareja'); return es(c) && c != mia ? c : ''; }, enlace: () => location.origin + location.pathname + (local ? location.search : '') + '#' + mia };
})();
