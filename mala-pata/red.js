/* ================= MALA PATA · RED =================
   Usa la misma base de datos y las mismas reglas que Dúo del bosque: salas/<12 letras>/<móvil> = JSON en texto.
   Cada móvil publica la partida entera y vale la versión más alta: si alguien se cae, al volver la recupera. */
(() => {
if (!window.firebase) return;
const URL_BASE = 'https://duo-del-bosque-default-rtdb.europe-west1.firebasedatabase.app', LETRAS = 'abcdefghjkmnpqrstuvwxyz';
const letras = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), c => LETRAS[c % 23]).join(''), esSala = c => /^[a-z]{12}$/.test(c || '');
const fijo = (k, n) => { let v = ''; try { v = localStorage.getItem(k) || ''; } catch (e) {} if (!/^[a-z]+$/.test(v) || v.length != n) { v = letras(n); try { localStorage.setItem(k, v); } catch (e) {} } return v; };
const mia = fijo('mp-sala', 12), yo = fijo('mp-movil', 12); let db, sala, con, datos = {}, tm = 0;
window.RED = {
  mia, yo, enlace: () => location.origin + location.pathname + '#' + mia, invitado() { const c = location.hash.slice(1); return esSala(c) && c != mia ? c : ''; },
  /* alCambiar(mapa de los demás), alConectar(sí o no) */
  entra(cod, alCambiar, alConectar) {
    RED.sal(); db ||= firebase.initializeApp({ databaseURL: URL_BASE }).database(); db.goOnline(); sala = db.ref('salas/' + cod); const otros = new Map(), nodo = sala.child(yo);
    const lee = s => { if (s.key == yo) return; let v; try { v = JSON.parse(s.val()); } catch (e) { return; } if (v && typeof v == 'object') { otros.set(s.key, v); alCambiar(otros); } };
    con = db.ref('.info/connected'); con.on('value', s => { const ok = !!s.val(); if (ok) { nodo.onDisconnect().remove(); if (Object.keys(datos).length) nodo.set(JSON.stringify(datos)); } alConectar(ok); });
    const mal = e => { console.warn('red', e.code || e.message); alConectar(false); };
    sala.on('child_added', lee, mal); sala.on('child_changed', lee); sala.on('child_removed', s => { if (otros.delete(s.key)) alCambiar(otros); });
  },
  pub(o) { Object.assign(datos, o); clearTimeout(tm); tm = setTimeout(() => sala?.child(yo).set(JSON.stringify(datos)).catch(e => console.warn('red', e.code || e.message)), 30); },
  sal() { clearTimeout(tm); if (!sala) return; con.off(); sala.off(); sala.child(yo).remove().catch(() => {}); datos = {}; sala = null; },
};
})();
