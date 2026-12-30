/* ================= CONEXIÓN ENTRE DOS MÓVILES (Firebase Realtime Database) =================
   Da al juego lo que espera: una sala donde cada móvil publica su estado y lee el de los demás.
   salas/<código de 12 letras>/<móvil> = JSON en texto. Al cerrar la página, Firebase borra lo de ese móvil. */
(()=>{const URL_BASE='https://duo-del-bosque-default-rtdb.europe-west1.firebasedatabase.app';
const local=new URLSearchParams(location.search).get('emulador');// solo para pruebas en localhost
if(!window.firebase)return;
const db=firebase.initializeApp({databaseURL:local&&location.hostname=='localhost'?`http://localhost:${+local}?ns=duo`:URL_BASE}).database();db.goOffline();
const LETRAS='abcdefghjkmnpqrstuvwxyz',nueva=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>LETRAS[n%23]).join(''),esSala=c=>/^[a-z]{12}$/.test(c||'');
let mia='';try{mia=localStorage.getItem('duo-sala')||''}catch(e){}if(!esSala(mia))mia='';
const RED=window.RED={sala(){if(!mia){mia=nueva();try{localStorage.setItem('duo-sala',mia)}catch(e){}}return mia},// siempre la misma: el enlace sirve para otros días
 invitado(){const c=location.hash.slice(1);return esSala(c)&&c!=mia?c:''},ultima(){let c='';try{c=localStorage.getItem('duo-pareja')||''}catch(e){}return esSala(c)&&c!=mia?c:''},enlace:()=>location.origin+location.pathname+'#'+RED.sala()};
const RAPIDO=['w','pi','po'];// lo que cambia sin parar va aparte, para gastar menos datos
async function join(nombre){const cod=nombre.replace(/^duo-/,'');if(cod!=mia)try{localStorage.setItem('duo-pareja',cod)}catch(e){}const sala=db.ref('salas/'+nombre.replace(/^duo-/,'')),n=Date.now(),id=n.toString(36)+Math.random().toString(36).slice(2,8),yo={peer:id,n,sameTab:true,presence:{}},otros=new Map(),oyen=[];let viva=true,sucio=new Set(),tm=0,lista=[yo];
 const avisa=()=>{lista=[...[...otros.values()].filter(p=>p.presence).sort((a,b)=>b.n-a.n),yo];for(const h of oyen)h({peers:lista})};
 const nodo=q=>sala.child(q?id+'_r':id),parte=q=>JSON.stringify(Object.fromEntries(Object.entries(yo.presence).filter(([k])=>RAPIDO.includes(k)==q)));
 const envia=()=>{tm=0;if(!viva)return;for(const q of sucio)nodo(q).set(parte(q)).catch(e=>console.warn('red',e.code||e.message));sucio.clear()};
 const lee=s=>{const[k,r]=s.key.split('_');if(k==id)return;let v;try{v=JSON.parse(s.val())}catch(e){return}if(!v||typeof v!='object')return;const o=otros.get(k)||{peer:k,n:parseInt(k.slice(0,8),36)||1,sameTab:false,a:null,b:{}};if(r)o.b=v;else o.a=v;/* objeto nuevo: el juego guarda el anterior */otros.set(k,{...o,presence:o.a&&{...o.a,...o.b}});avisa()};
 const quita=s=>{const[k,r]=s.key.split('_');if(!r&&otros.delete(k))avisa()};
 const con=db.ref('.info/connected');let abre;const abierta=new Promise((ok,mal)=>{abre=ok;setTimeout(()=>mal(new Error('sin conexión')),12000)});
 const alCon=s=>{if(!s.val()||!viva)return;for(const q of[false,true])nodo(q).onDisconnect().remove();sucio=new Set([false,true]);envia();abre()};
 const sal=async()=>{viva=false;clearTimeout(tm);con.off('value',alCon);sala.off();await Promise.allSettled([nodo(false).remove(),nodo(true).remove()]);if(!abiertas.size)db.goOffline()};
 const sala_={presence:async o=>{for(const k in o){if(o[k]===null)delete yo.presence[k];else yo.presence[k]=JSON.parse(JSON.stringify(o[k]));sucio.add(RAPIDO.includes(k))}if(!tm)tm=setTimeout(envia,35)},peers:()=>lista,onPeers:h=>{oyen.push(h);setTimeout(avisa)},leave:()=>{abiertas.delete(sala_);return sal()}};
 abiertas.add(sala_);db.goOnline();con.on('value',alCon);
 try{await abierta;await new Promise((ok,mal)=>{sala.once('value',ok,mal)})}catch(e){abiertas.delete(sala_);sal();throw e}
 sala.on('child_added',lee);sala.on('child_changed',lee);sala.on('child_removed',quita);return sala_}
const abiertas=new Set();
const vestibulo={onPeers(){},presence:async()=>{},join};window.claude={use:async n=>n=='room'?vestibulo:null};
document.addEventListener('DOMContentLoaded',()=>{const t=()=>`¿Jugamos a Dúo del bosque? Haz tu animal y entra en mi partida: ${RED.enlace()}`,b=document.getElementById('ic'),w=document.getElementById('iw');w.href='#';w.addEventListener('click',()=>{w.href='https://wa.me/?text='+encodeURIComponent(t())});
 b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(RED.enlace());b.textContent='Copiado'}catch(e){b.textContent=RED.enlace()}setTimeout(()=>b.textContent='Copiar enlace',4000)});addEventListener('hashchange',()=>portada())})})();
