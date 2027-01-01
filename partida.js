/* ================= PARTIDA, GUARDADO Y RED =================
   Quien crea la partida (host) decide el estado S_ y lo publica entero. La otra persona pide cambios con op(). */
const base=Date.now()-performance.now(),raw=()=>(base+performance.now())/1000;let off=0;const clk=()=>raw()+off;
const int=(v,a,b,d=a)=>Number.isInteger(v)&&v>=a&&v<=b?v:d,/* lo que se cuenta: si se pasa del tope, se queda en el tope */tope_=(v,b)=>Number.isInteger(v)?Math.min(b,Math.max(0,v)):0,M=i=>1<<i,rn=(a,b)=>a+Math.random()*(b-a),clon=o=>JSON.parse(JSON.stringify(o));
let room=null,lobby=null,me=0,host=true,solo=true,mode='lobby',my={},rem={},partner=null,lostAt=0,code='',espera=0,S_=null,L=null,cola=[],nrq=0,visto=0;
/* número de versión: los dos móviles tienen que llevar la misma */const VER=36;
const mio=i=>solo||i==me,nom=i=>S_?.A.h[i]?.n||'';

/* ---------- Héroes y guardado ---------- */
const nuevoH=(n,k,j)=>{const o=OFICIO[j];return{u:Math.random().toString(36).slice(2,10),n,k,j,lv:1,xp:0,hp:o.hp,mh:o.hp,pm:o.pm,mp:o.pm,at:o.at,df:o.df,e:['','','','',''],of:[null,null,null,null],up:0,ta:TA0,en:EN0}};
/* Oficios: cada uno guarda su nivel, sus mejoras y su arma (w) en h.of; el que se lleva puesto está en el propio héroe */
const OFK=['lv','xp','mh','mp','at','df','up'],nivelDe=(h,j)=>j==h.j?h.lv:h.of?.[j]?.lv||1,topeDe=h=>Math.max(...[0,1,2,3].map(j=>nivelDe(h,j)));
/* toda la experiencia de un héroe, sumando oficios */const vivido=h=>[h,...(h.of||[])].reduce((a,q)=>{if(q){a+=q.xp;for(let l=1;l<q.lv;l++)a+=falta(l)}return a},0);
function cambiaOficio(h,j,A){/* fr: proporción exacta de vida y magia, para que cambiar y volver no cure ni quite por redondeo */const f=h.fr,ig=f&&f[2]==h.hp&&f[3]==h.pm,v=ig?f[0]:h.hp/MH(h),m=ig?f[1]:h.pm/Math.max(1,MP(h)),armado=h.e[0]||A?.fl.q1,o=OFICIO[j];h.of=[0,1,2,3].map(i=>h.of?.[i]||null);h.of[h.j]={...Object.fromEntries(OFK.map(k=>[k,h[k]])),w:h.e[0],ta:h.ta};const n=h.of[j]||{lv:1,xp:0,mh:o.hp,mp:o.pm,at:o.at,df:o.df,w:''};h.of[j]=null;for(const k of OFK)h[k]=n[k]||0;h.ta=sanaTa(n.ta,n.lv);h.j=j;
 let w=n.w;if(!w&&A){w=[9,8,7,6,5,4,3,2,1,0].map(t=>'a'+j+t).find(id=>A.eq.includes(id))||'';if(w)A.eq.splice(A.eq.indexOf(w),1)}h.e[0]=w||(armado?'a'+j+0:'');h.hp=v>0?Math.max(1,Math.round(v*MH(h))):0;h.pm=Math.round(m*MP(h));h.fr=[v,m,h.hp,h.pm]}

const heroe=h=>{const j=int(h?.j,0,3),o={u:String(h?.u||'').slice(0,12),n:String(h?.n||'Amigo').slice(0,12),k:sano(h?.k),j,lv:int(h?.lv,1,TOPE),xp:int(h?.xp,0,999),mh:int(h?.mh,1,199,OFICIO[j].hp),mp:int(h?.mp,0,199,OFICIO[j].pm),at:int(h?.at,1,40,2),df:int(h?.df,0,9),up:tope_(h?.up,TOPE),en:sanaEn(h?.en)};o.ta=sanaTa(h?.ta,o.lv);if(Array.isArray(h?.e))o.e=[0,1,2,3,4].map(s=>vaCon(o,h.e[s],s)?h.e[s]:'');else{o.at=Math.max(1,o.at-1);o.e=['a'+j+int(h?.wt,0,2),'','',h?.bf?'buf':'','']}/* partidas de antes del equipo */o.of=[0,1,2,3].map(i=>{const q=i!=j&&Array.isArray(h?.of)&&h.of[i];return q?{lv:int(q.lv,1,TOPE),xp:int(q.xp,0,999),mh:int(q.mh,1,199,OFICIO[i].hp),mp:int(q.mp,0,199,OFICIO[i].pm),at:int(q.at,1,40,2),df:int(q.df,0,9),up:tope_(q.up,TOPE),w:vaCon({j:i},q.w,0)?q.w:'',ta:sanaTa(q.ta,int(q.lv,1,TOPE))}:null});/* t: última vez que su dueño lo tocó fuera de una partida ajena */o.t=int(h?.t,0,9e15);o.hp=int(h?.hp,0,MH(o),MH(o));o.pm=int(h?.pm,0,MP(o),MP(o));return o};
const A0=()=>({z:'pueblo',sx:150,dead:[],cg:0,co:0,du:0,it:{...Object.fromEntries([...OBK,...Object.keys(MAT)].map(k=>[k,0])),ga:1},eq:[],fl:{},h:[],m:[0,''],cap:2,sec:0});
const bolsaEq=q=>Array.isArray(q)?q.filter(id=>typeof id=='string'&&Object.hasOwn(EQ,id)).slice(0,90):[];
const aven=a=>{const o=A0();if(!a)return o;o.z=ZONAS[a.z]?a.z:'pueblo';o.sx={sendero:70,hondo:70,claro:70,ladera:70,cenizal:70,sala:70,paso:70,plata:70,fundicion:70,casona:70,tunel:70,asedio:70,presa:70,charca:70,cueva:70,colina:1430}[o.z]||150;o.co=tope_(a.co,9999);o.du=int(a.du,0,100);for(const i in o.it)o.it[i]=tope_(a.it?.[i],99);/* otra versión de la historia: se conservan héroes, monedas y cosas, y la aventura empieza de nuevo */if(a.cap===2)for(const f in a.fl)if(FLG.test(f)&&a.fl[f])o.fl[f]=1;if(o.fl.verdad)delete o.fl.secreto;if(o.fl.juicio)delete o.fl.ceniza;if(a.cap!==2)o.z='pueblo';o.eq=bolsaEq(a.eq);return o};
const LLAVE='duo-bosque-rpg-1';/* pa: los animales de quien juega conmigo, el último primero. Así puede entrar desde cualquier móvil sin tener nada guardado */const parejas=p=>Array.isArray(p)?p.filter(h=>h&&typeof h=='object').slice(0,3).map(heroe):[];let SAV={yo:null,co:null,A:null,t:0,pa:[]},nube=null,tg=0,prestado=false,ajena=false;/* ajena: sigo la aventura de otra persona, la mía no se pisa */// prestado: llevo al héroe de otra persona
try{const s=JSON.parse(localStorage.getItem(LLAVE));if(s)SAV={yo:s.yo&&heroe(s.yo),co:s.co&&heroe(s.co),A:s.A&&aven(s.A),t:+s.t||0,pa:parejas(s.pa)}}catch(e){}
function guarda(){if(S_){const A=S_.A;/* si el invitado vuelve con cambios hechos fuera, no se pisan hasta que la partida los recoja */if(host||!((A.h[me].t||0)<(SAV.yo?.t||0)))SAV.yo=clon(A.h[me]);if(host)SAV.yo.t=Date.now();if(solo&&!prestado)SAV.co=clon(A.h[1-me]);else if(host&&!ajena)SAV.pa=[clon(A.h[1]),...SAV.pa.filter(p=>p.u!=A.h[1].u)].slice(0,3);const inv=!host||ajena,v=inv&&SAV.A,mx=(a,b)=>v?Math.max(a||0,b):b;SAV.A={cap:2,z:A.z,co:mx(v&&v.co,A.co),du:A.du,it:Object.fromEntries(Object.keys(A.it).map(q=>[q,mx(v&&v.it[q],A.it[q])])),eq:inv?SAV.A?.eq||[]:[...A.eq],fl:{...(inv?SAV.A?.fl:{}),...A.fl}};if(A.fl.secreto)delete SAV.A.fl.verdad;else if(A.fl.verdad)delete SAV.A.fl.secreto;if(A.fl.ceniza)delete SAV.A.fl.juicio;else if(A.fl.juicio)delete SAV.A.fl.ceniza}
 SAV.t=Date.now();try{localStorage.setItem(LLAVE,JSON.stringify(SAV))}catch(e){}if(nube&&!tg)tg=setTimeout(()=>{tg=0;nube.set(clon(SAV)).catch(()=>{})},4000)}
/* el invitado guarda y tiene su héroe al día en la red: si quien creó la partida recarga, lo recupera tal como está */
const alDia=()=>{if(host||!S_)return;guarda();if(room&&JSON.stringify(my.h)!=JSON.stringify(SAV.yo))pub({h:SAV.yo})};
const listo=new Promise(r=>addEventListener('DOMContentLoaded',r));
(async()=>{await listo;try{const[db,us]=await Promise.all([window.claude?.use?.('db'),window.claude?.use?.('user')]),id=us&&await us.id();if(!db||!id)return;const d=db.doc('data/users/'+id+'/duo'),s=await d.get();
 if(s.exists){const v=s.data();if((+v.t||0)>SAV.t&&!S_&&$('cr').hidden){SAV={yo:v.yo&&heroe(v.yo),co:v.co&&heroe(v.co),A:v.A&&aven(v.A),t:+v.t,pa:parejas(v.pa)};try{localStorage.setItem(LLAVE,JSON.stringify(SAV))}catch(e){}portada()}nube=d}else if(!s.metadata?.fromCache)nube=d;if(nube&&SAV.yo&&SAV.t>(+s.data?.()?.t||0))guarda()}catch(e){}})();

/* ---------- Red ---------- */
const pub=o=>{Object.assign(my,o);if(room)room.presence(o).catch(()=>{})};
(async()=>{await listo;lobby=await window.claude?.use?.('room').catch(()=>null)??null;portada();if(!lobby)return;
 lobby.onPeers(({peers})=>{if(mode!='lobby')return;$('wl').replaceChildren(...peers.filter(p=>!p.sameTab&&/^[a-z]{4}$/.test(p.presence.wait||'')).slice(0,5).map(p=>{const b=document.createElement('button');b.textContent=`Unirme a ${String(p.presence.nm||'alguien').slice(0,12)}`;b.onclick=()=>join(p.presence.wait,false);return b}))},()=>{lobby=null;portada()})})();
let pn=0,best=9,probes=0;
/* el animal con el que entra la pareja: el que trae o el que tengo guardado, el que vaya más adelantado */
function elige(x){const v=x?SAV.pa.find(p=>p.u===x.u):SAV.pa[0];if(!x)return clon(v);const n=heroe(x);if(!v)return n;if(vivido(n)>vivido(v)||n.t>v.t&&vivido(n)==vivido(v))return n;const o=clon(v);if(n.t>v.t){o.n=n.n;o.k=n.k;o.t=n.t;if(n.j!=o.j)cambiaOficio(o,n.j,SAV.A&&clon(SAV.A))}return o}
/* la pareja vuelve con cambios hechos por su cuenta (aspecto, oficio, niveles): se incorporan, sin perder lo que ganó aquí */
function recoge(x){if(!S_||S_.ph!='w'&&S_.ph!='cmd'||x?.u!==S_.A.h[1].u||!((x.t||0)>(S_.A.h[1].t||0)))return;const n=heroe(x),co=S_.ph=='cmd';muta(A=>{const v=A.h[1];if(vivido(n)>=vivido(v)){if(co){n.hp=Math.min(v.hp,MH(n));n.pm=Math.min(v.pm,MP(n))}A.h[1]=n}else{v.n=n.n;v.k=n.k;v.t=n.t;if(n.j!=v.j)cambiaOficio(v,n.j,A)}});if(!co&&S_.A.h[1].up>0)next(S_,{ph:'lvl'})}
function look(){if(!room)return;const ps=room.peers().filter(p=>!p.sameTab&&p.presence.role==(host?'g':'h'));
 if(ps[0]&&ps[0].presence.ver!==VER&&(!partner||ps[0].peer==partner||host&&S_&&ps[0].presence.h?.u===S_.A.h[1].u)){leave(ps[0].presence.ver>VER?'Hay una versión nueva del juego. Recarga la página y entra otra vez.':'Tu pareja tiene una versión anterior del juego. Que recargue la página, y entrad los dos otra vez.');return}
 /* en la web llega primero quien ha entrado más tarde: si alguien recarga, se cambia a su conexión nueva sin esperar a que caduque la vieja */
 if(partner&&S_&&ps[0]?.n&&ps[0].peer!=partner){if(host){if(ps[0].presence.h?.u===S_.A.h[1].u){partner=ps[0].peer;visto=0;pub({to:partner,ak:null,po:null})}}
  else{guarda();S_.q=-1;/* obliga a entrar de nuevo en su estado */partner=ps[0].peer;best=9;probes=pn;cola=[];/* nrq sigue subiendo */pub({to:partner,h:SAV.yo,rq:null,c:null,res:null})}}
 if(host&&!partner&&ps.length&&(ps[0].presence.h||ps[0].presence.sin&&SAV.pa.length)){partner=ps[0].peer;pub({to:partner});lobby.presence({wait:null}).catch(()=>{});rem=ps[0].presence;const A=aven(SAV.A);A.h=[clon(SAV.yo),elige(rem.h)];nueva(A);return}
 if(!host&&!partner&&ps.length){if(my.sin&&!ps[0].presence.hay){leave('En esa partida todavía no está guardado tu animal. Créalo una vez y ya se queda.');return}partner=ps[0].peer;pub({to:partner})}
 let p=ps.find(p=>p.peer==partner);
 if(!p){if(partner&&!lostAt)lostAt=raw();
  /* la pareja puede haber recargado: se vuelve a anunciar la partida y entra quien lleve a ese mismo animal */
  if(host&&S_&&lostAt&&raw()-lostAt>4){if(my.to){pub({to:null});lobby?.presence({wait:code,nm:S_.A.h[0].n}).catch(()=>{})}p=ps.find(p=>p.presence.h?.u===S_.A.h[1].u||p.presence.sin&&!p.presence.h);if(p){partner=p.peer;visto=0;pub({ak:null,po:null})}}
  if(!p)return}
 lostAt=0;rem=p.presence;if(host&&S_&&!my.to){pub({to:partner});lobby?.presence({wait:null}).catch(()=>{})}
 if(host){recoge(rem.h);const a=rem.pi;if(a&&typeof a.t=='number'&&a.n!==my.po?.n)pub({po:{n:a.n,t:a.t,m:raw()}});
  /* solo valen las órdenes dirigidas a esta conexión, no las que quedaron de antes de recargar */const r=rem.to===room.peers().find(p=>p.sameTab)?.peer&&rem.rq;if(Array.isArray(r)&&r[0]>visto){visto=r[0];corre(1,r[1],r.slice(2));pub({ak:visto})}}
 else{const mia_=rem.to===room.peers().find(p=>p.sameTab)?.peer,o=mia_&&rem.po;if(o&&o.n===pn&&my.pi?.n===o.n&&probes<o.n){probes=o.n;const n=raw(),rt=n-o.t;const of_=o.m-(o.t+n)/2,d=of_-off;/* si no cuadra con lo medido es que un móvil ha estado bloqueado y su reloj se paró: se vuelve a medir */if(rt<best||Math.abs(d)>(rt+best)/2+.03){best=rt;off=of_;if(S_&&Math.abs(d)>1)reajusta()}}
  if(rem.to&&rem.to!==room.peers().find(p=>p.sameTab)?.peer&&mode=='wait'&&raw()-espera>7){leave('Esa partida ya está completa.');return}
  if(cola.length&&rem.ak>=cola[0][0]){cola.shift();if(cola.length)pub({rq:cola[0]})}
  const s=rem.st;if(mia_&&best<9&&s&&valido(s)){// sin reloj común todavía no se entra
   if(!S_||s.q!==S_.q)enter(clon(s));else if(s.v!==S_.v){S_=clon(s);if(L.ph!='do')L=clon(S_);cambio()}}}}
const FASES=['w','cmd','do','win','lvl','lose','fin'];
function valido(s){try{if(!Number.isInteger(s.q)||!Number.isFinite(s.t0)||!FASES.includes(s.ph)||!ZONAS[s.A.z]||s.A.h.length!=2)return false;s.A.h=s.A.h.map(heroe);s.A.eq=bolsaEq(s.A.eq);for(const k in A0().it)s.A.it[k]=tope_(s.A.it[k],99);if(s.ph!='w'&&s.ph!='lvl'&&s.ph!='fin'&&!(s.B.e.length>0&&s.B.e.length<4&&s.B.hs?.length==2&&s.B.cd?.length==2&&s.B.fi?.length==2&&s.B.e.every(e=>ENE[e.t]&&e.st&&Number.isFinite(e.hp))))return false;return(s.p||[]).length<20&&(s.p||[]).every(b=>b.length==6&&b.every(Number.isFinite))}catch(e){return false}}
/* que ninguna espera en marcha se quede larga al corregir el reloj */const reajusta=()=>{const m=clk()+1.5;irT=Math.min(irT,m);luchaT=Math.min(luchaT,m);gracia=Math.min(gracia,m);if(msgT)msgT=Math.min(msgT,m+1.5);hop=[null,null];man=null};
setInterval(()=>{if(room&&!host&&partner){pn++;pub({pi:{n:pn,t:raw()}})}},900);
async function join(c,h){if(mode!='lobby'||!lobby)return;wake();mode='wait';espera=raw();host=h;me=h?0:1;solo=false;code=c;aviso('Conectando…');portada();
 let r;try{r=await lobby.join('duo-'+c)}catch(e){if(mode!='wait'||code!=c)return;leave('No se ha podido conectar. Prueba otra vez.');return}
 if(mode!='wait'||code!=c){r.leave().catch(()=>{});return}/* se canceló mientras conectaba */room=r;
 off=0;ajena=false;best=9;probes=pn;partner=null;S_=null;rem={};lostAt=0;cola=[];nrq=visto=0;pub({ver:VER,role:h?'h':'g',h:h?null:SAV.yo,sin:!h&&!SAV.yo?1:null,hay:h&&SAV.pa[0]?.n||null,st:null,w:null,c:null,rq:null,ak:null,res:null,to:null,pi:null,po:null});
 room.onPeers(()=>{try{look()}catch(e){console.error(e)}});
 if(h){lobby.presence({wait:c,nm:SAV.yo.n}).catch(()=>{});aviso(window.RED?'Mándale el enlace a tu pareja. Siempre es el mismo: guardadlo para otras veces.':'Partida creada. Que tu pareja abra esta página, se haga su animal y toque «Unirme».')}else aviso(window.RED?'Esperando a tu pareja. Tiene que abrir el juego y tocar «Jugar con otra persona».':'Entrando en la partida…');portada()}
function leave(t){if(S_)guarda();room?.leave().catch(()=>{});room=null;partner=null;lobby?.presence({wait:null}).catch(()=>{});mode='lobby';solo=host=true;prestado=ajena=false;me=0;S_=L=null;off=0;my={};rem={};lostAt=0;cierra();aviso(t||'');portada()}
function jugarSolo(){wake();prestado=ajena=false;off=0;solo=host=true;me=0;mode='play';const A=aven(SAV.A);A.h=[clon(SAV.yo),clon(SAV.co)];nueva(A)}
function nueva(A){for(const h of A.h)if(h.hp<1)h.hp=1;S_=null;mVisto=0;/* si se cerró el juego sin elegir la mejora o sin ver el final, se retoma ahí */const f=A.fl.jefe&&!A.fl.fin?1:A.fl.olv&&!A.fl.fin2?2:(A.fl.verdad||A.fl.secreto)&&!A.fl.fin3?3:A.fl.m9&&!A.fl.fin4?4:(A.fl.juicio||A.fl.ceniza)&&!A.fl.fin6?6:A.fl.mz&&!A.fl.fin5?5:0;next({q:0,v:0,A},{ph:A.h.some(h=>h.up>0)?'lvl':f?'fin':'w',fin:f})}

/* ---------- Estado ---------- */
const next=(s,o)=>{const n={q:s.q,v:0,A:clon(s.A),B:s.B&&clon(s.B),p:[],end:0,ac:null,...o};n.q++;n.t0=clk()+(n.ph=='do'?.35:.2);if(n.ph=='w'||n.ph=='fin')delete n.B;enter(n);pub({st:S_});if(n.ph!='do'&&n.ph!='cmd')guarda()};
const muta=f=>{f(S_.A,S_);S_.v++;if(L.ph!='do')L=clon(S_);pub({st:S_});guarda();cambio()};
const dice=(A,t)=>{A.m=[A.m[0]+1,t]};
function op(n,...a){if(host)return corre(me,n,a);cola.push([++nrq,n,...a]);if(cola.length==1)pub({rq:cola[0]})}
const cura=(A,k=1)=>{for(const h of A.h){h.hp=k?MH(h):Math.max(1,h.hp);h.pm=MP(h)}};
/* lo que se compra se puede poner al momento: i = para quién */
const viste=(A,i,id,w)=>{const h=A.h[i],o=EQ[id];if(!Number.isInteger(i)||!h||!(solo||i==w)||!vaCon(h,id,o.s))return;const k=A.eq.lastIndexOf(id);A.eq.splice(k,1);if(h.e[o.s])A.eq.push(h.e[o.s]);h.e[o.s]=id;h.hp=Math.min(h.hp,MH(h));h.pm=Math.min(h.pm,MP(h))};
/* lo que se gana al subir: vida y magia, algo más a partir del nivel 10 */const mejora=h=>h.lv-Math.max(1,h.up)+1>9?[7,5]:[4,4];
/* a dónde se vuelve al caer */
const refugio=(z,f={})=>f.cap4&&!f.fin6&&['pueblo','colina','sendero','charca','hondo','cueva','claro'].includes(z)?['paso',300,'Tocho os ha traído en el carro. No ha hecho preguntas']:['ladera'].includes(z)?['ladera',150,'Hollín os ha arrastrado hasta la hoguera']:['cenizal','sala'].includes(z)?['cenizal',270,'Hollín os ha arrastrado hasta la hoguera']:['paso','plata','fundicion','casona'].includes(z)?['paso',300,'Tocho os ha traído en el carro. No ha hecho preguntas']:z=='tunel'?['tunel',150,'La cabra os ha despertado a lametones']:z=='asedio'?['asedio',150,'Bostezo os ha arrastrado detrás de la barricada']:z=='presa'?['presa',150,'Ceniza os ha sacado de ahí a cuestas']:['pueblo',300,'Bostezo os ha traído a la villa'];
/* zonas con parada del carro de Tocho */
const viajes=A=>{const f=A.fl;return[['pueblo',1],['ladera',1],['cenizal',1],['paso',1],['plata',f.n2],['fundicion',f.m8],['tunel',f.cap4],['presa',f.ma]].filter(q=>q[1]&&!(f.cap4&&!f.fin6&&q[0]=='pueblo')).map(q=>q[0])};
/* un animal nuevo entra en una aventura avanzada: se le puede poner al nivel de quien la lleva */
const atrasado=()=>host&&!solo&&S_.ph=='w'&&topeDe(S_.A.h[0])-topeDe(S_.A.h[1])>=3&&vivido(S_.A.h[1])<vivido(S_.A.h[0])/2;
const deAntes=()=>host&&!solo&&S_.ph=='w'&&SAV.pa.find(p=>p.u!=S_.A.h[1].u&&topeDe(p)-topeDe(S_.A.h[1])>=3&&vivido(p)>vivido(S_.A.h[1])*2)||null;
const OPS={
 /* la misma persona, con un animal nuevo por haber perdido el suyo: vuelve el de antes */recupera(w){const p=w?null:deAntes();if(!p)return;const A=clon(S_.A),u=A.h[1].u;A.h[1]={...clon(p),t:Date.now()};SAV.pa=SAV.pa.filter(q=>q.u!=u);dice(A,`¡Ha vuelto ${p.n}!`);next({...S_,A},{ph:p.up>0?'lvl':'w'})},
 /* sube de nivel (elige sus mejoras) y recibe un arma como la del otro, de su oficio, y la misma ropa si le mejora */igualar(w){if(w||!atrasado())return;const A=clon(S_.A),[a,b]=A.h,l=topeDe(a),pon=id=>{const o=EQ[id],v=b.e[o.s];if(v&&!/^a.0$/.test(v))A.eq.push(v);b.e[o.s]=id};b.up+=l-b.lv;b.lv=l;b.xp=0;
  const t=Math.max(0,...[a.e[0],...(a.of||[]).map(q=>q?.w)].filter(Boolean).map(id=>+id[2])),ar='a'+b.j+t;if(!b.e[0]||EQ[ar].at>EQ[b.e[0]].at)pon(ar);for(const s of[1,2,3])if(a.e[s]&&flecha(b,a.e[s])=='▲')pon(a.e[s]);b.hp=MH(b);b.pm=MP(b);dice(A,`${b.n} ya es de nivel ${l}`);next({...S_,A},{ph:'lvl'})},
 moneda(w,i,z){if(z==S_.A.z&&i<30&&!(S_.A.cg>>i&1))muta(A=>{A.cg|=1<<i;A.co++})},
 cofre(w,id){const o=ZONAS[S_.A.z].ob.find(o=>o.id==id&&o.t=='k');if(o&&!S_.A.fl[id])muta(A=>{A.fl[id]=1;if(o.eq){A.eq.push(...o.eq);dice(A,`${o.tx} Míralo en la mochila`);return}if(o.it=='mo')A.co+=o.c;else A.it[o.it]=(A.it[o.it]||0)+o.c;dice(A,o.it=='mo'?`¡${o.c} monedas!`:`¡${(OBJ[o.it]||MAT[o.it]).n}${o.c>1?' ×'+o.c:''}!`)})},
 mision(){const f=sinArma(S_.A);if(!S_.A.fl.q1||f.length)muta(A=>{if(!A.fl.q1)A.it.ga+=2;A.fl.q1=1;for(const h of sinArma(A))A.eq.push('a'+h.j+0);dice(A,'Recibís: '+(f.map(h=>OFICIO[h.j].am[0]).join(' y ')||'2 vendas'))})},
 premio(){if(S_.A.fl.miga&&!S_.A.fl.pr)muta(A=>{A.fl.pr=1;A.co+=30;dice(A,'Recibís 30 monedas')})},
 marca(w,f){if(!MARCA.test(f)||S_.A.fl[f]||f=='puente'&&!S_.A.fl.c1||f=='farol'&&!S_.A.fl.c2)return;muta(A=>{A.fl[f]=1;REGALO[f]?.(A);if(f=='puente')dice(A,'El puente ya aguanta');if(f=='farol')dice(A,'Recibís el farol de Berta')})},
 manza(){if(S_.A.fl.man&&!S_.A.fl.manR)muta(A=>{A.fl.manR=1;A.eq.push('buf');cura(A);dice(A,'Recibís unas hombreras de cuero')})},
 ovillo(){if(S_.A.fl.ovi&&!S_.A.fl.ovR)muta(A=>{A.fl.ovR=1;A.eq.push('laz');dice(A,'Recibís una cinta de combate')})},
 coge(w,id){const o=ZONAS[S_.A.z].ob.find(o=>o.id==id&&o.t=='i');if(o&&!S_.A.fl[o.no])muta(A=>{A.fl[o.no]=1;dice(A,o.tx||(id=='ovi'?'¡El ovillo de la abuela Lana!':'¡Manzanilla para Bostezo!'))})},
 recuerdo(w,r){if((/^r[1-3]$/.test(r)&&S_.A.z=='ladera'||r=='r4'&&S_.A.z=='tunel')&&!S_.A.fl[r])muta(A=>{A.fl[r]=1;dice(A,r=='r4'?'Lleváis la carta de Aurora':`Prueba guardada: ${recs(A.fl)} de 3`)})},
 porton(w,n){const f=S_.A.fl;if(S_.A.z!='ladera'||f.porton||!f.m4||recs(f)<3)return;muta(A=>{if(n===1){A.fl.porton=1;dice(A,'Al otro lado quitan la tranca. El portón se abre')}else dice(A,'La mirilla se cierra. Esa no era la respuesta')})},
 /* las escenas importantes se abren también en el otro móvil */escena(w,id){if(!solo&&typeof id=='string'&&id.length<8)muta(A=>{A.es=[(A.es?.[0]||0)+1,id,w]})},
 /* la gran decisión: en pareja hacen falta los dos votos y que coincidan */decidir(w,v){const f=S_.A.fl;const fi=/^(verdad|secreto)$/.test(v)?3:/^(juicio|ceniza)$/.test(v)?6:0;if(!fi||(fi==3?!f.fin2||f.verdad||f.secreto:!f.fin5||f.juicio||f.ceniza))return;const o=solo?v:S_.A.vo?.[1-w];if(o===v){const A=clon(S_.A);delete A.vo;A.fl[v]=1;return next({...S_,A},{ph:'fin',fin:fi})}muta(A=>{if(o){A.vo=null;dice(A,'No estáis de acuerdo. Habladlo y volved a intentarlo')}else{A.vo={[w]:v};dice(A,`${nom(w)} ya ha decidido. Falta ${nom(1-w)}`)}})},
 flor(w,i){if(S_.A.fl.comp||S_.A.z!='charca')return;muta(A=>{if(i===(A.sec||0))A.sec=i+1;else{A.sec=i===0?1:0;if(!A.sec)dice(A,'Ese no era el orden. Probad otra vez')}if(A.sec==3){A.fl.comp=1;dice(A,'¡La compuerta se abre!')}})},
 practica(){if(S_.ph!='w'||S_.A.z!='pueblo')return;S_.A.dead=S_.A.dead.filter(d=>d!='pr');empieza('pr',0,1255)},
 ensayo(){if(S_.ph!='w'||S_.A.z!='paso')return;S_.A.dead=S_.A.dead.filter(d=>d!='pr2');empieza('pr2',0,560)},
 miga(){if(!S_.A.fl.miga)muta(A=>{A.fl.miga=1;dice(A,'Miga vuelve a la villa')})},
 dormir(){muta(A=>{A.co-=A.fl.manR||A.co<5?0:5;cura(A);dice(A,'Zzz… ¡Como nuevos!')})},
 hoguera(){muta(A=>{cura(A);dice(A,'Vida y magia al máximo')})},
 placas(){const k=ZONAS[S_.A.z].pl&&(ZONAS[S_.A.z].plf||'puerta');if(k&&!S_.A.fl[k])muta(A=>{A.fl[k]=1;dice(A,'¡La verja se abre!')})},
 comprar(w,q,i){const A=S_.A;if(Object.hasOwn(OBJ,q)){if(A.co>=OBJ[q].pr&&A.it[q]<99)muta(A=>{A.co-=OBJ[q].pr;A.it[q]++;dice(A,OBJ[q].n+' a la mochila')});return}
  const o=typeof q=='string'&&Object.hasOwn(EQ,q)&&EQ[q];if(o&&A.co>=o.pr&&A.eq.length<85&&Object.values(TIENDA).some(t=>t.eq(A.fl).includes(q)))muta(A=>{A.co-=o.pr;A.eq.push(q);dice(A,`${o.n}: ya está en la mochila`);viste(A,i,q,w)})},
 vender(w,q){const k=S_.A.eq.indexOf(q),v=venta_(q);if(S_.ph!='w'||k<0||!v||/^a.0$/.test(q))return;muta(A=>{A.eq.splice(k,1);A.co+=v;dice(A,`${EQ[q].n}: vendido por ${v}`)})},
 forjar(w,q,i){const F_=Object.hasOwn(FRAGUA,q)&&FRAGUA[q],A=S_.A;if(!F_||!['paso','asedio'].includes(A.z)||F_.si&&!A.fl[F_.si]||A.co<F_.co||A.eq.length>85||Object.entries(F_.m).some(([k,n])=>!(A.it[k]>=n)))return;muta(A=>{A.co-=F_.co;for(const k in F_.m)A.it[k]-=F_.m[k];A.eq.push(q);dice(A,`¡${EQ[q].n}, recién salido del yunque!`);viste(A,i,q,w)})},
 /* talentos: un punto cada vez; se pueden volver a repartir cuando se quiera */talento(w,i,x){const h=S_.A.h[i];if(S_.ph!='w'||!h||!(solo||i==w)||!Number.isInteger(x)||x<0||x>12||libres(h)<1)return;const t=h.ta,v=+t[x];if(v>=(x<4?3:2)||x>3&&h.lv<OFICIO[h.j].h[x-4].lv)return;muta(A=>{A.h[i].ta=t.slice(0,x)+(v+1)+t.slice(x+1)})},
 olvida(w,i){const h=S_.A.h[i];if(S_.ph!='w'||!h||!(solo||i==w)||!cuentaTa(h.ta))return;muta(A=>{const h=A.h[i];h.ta=TA0;h.hp=Math.min(h.hp,MH(h));h.pm=Math.min(h.pm,MP(h));dice(A,`${h.n} tiene todos sus puntos otra vez`)})},
 runa(w,i,s,t){const A=S_.A,h=A.h[i];if(S_.ph!='w'||!['paso','asedio'].includes(A.z)||!h||!(solo||i==w)||![0,1,2,3].includes(s)||![0,1].includes(t))return;const q=enR(h,s),r=q&&q[0]==t?q[1]+1:1;if(r>3)return;const c=costeR(s,r);if(A.co<c.co||Object.entries(c.m).some(([k,n])=>!(A.it[k]>=n)))return;
  muta(A=>{const h=A.h[i];A.co-=c.co;for(const k in c.m)A.it[k]-=c.m[k];h.en=h.en.slice(0,s)+(t*3+r)+h.en.slice(s+1);h.hp=Math.min(h.hp,MH(h));h.pm=Math.min(h.pm,MP(h));dice(A,`${h.n}: ${RUNA[s][t].n.toLowerCase()}, nivel ${r}`)})},
 viajar(w,z){const A0_=S_.A;if(S_.ph!='w'||!A0_.fl.carro||!viajes(A0_).includes(z)||z==A0_.z)return;const A=clon(A0_);A.z=z;A.sx=ZONAS[z].lle||150;A.sec=0;A.dead=[];A.cg=0;next({...S_,A},{ph:'w'})},
 // poner (id) o quitar ('') algo en un sitio; lo que llevaba vuelve a la bolsa
 equipar(w,i,s,id){const h=S_.A.h[i],k=S_.A.eq.indexOf(id);if(S_.ph!='w'||!h||!(solo||i==w)||!(s>=0&&s<5)||id&&(k<0||!vaCon(h,id,s))||!id&&!h.e[s])return;muta(A=>{const h=A.h[i];if(id)A.eq.splice(k,1);if(h.e[s])A.eq.push(h.e[s]);h.e[s]=id||'';h.hp=Math.min(h.hp,MH(h));h.pm=Math.min(h.pm,MP(h))})},
 oficio(w,i,j){const h=S_.A.h[i];if(S_.ph!='w'||!h||!(solo||i==w)||![0,1,2,3].includes(j)||j==h.j)return;muta(A=>{const h=A.h[i];cambiaOficio(h,j,A);dice(A,`${h.n}: ${OFICIO[j].n.toLowerCase()} de nivel ${h.lv}`)});if(S_.A.h[i].up>0)next(S_,{ph:'lvl'})},
 usar(w,q,i){const X={ga:8,un:24,zu:6,to:16}[q];if(S_.ph!='w'||!(S_.A.it[q]>0)||!X||!S_.A.h[i])return;const vi=q=='ga'||q=='un';{const h=S_.A.h[i];if(vi?h.hp>=MH(h):h.pm>=MP(h))return}muta(A=>{const h=A.h[i];A.it[q]--;if(vi)h.hp=Math.min(MH(h),h.hp+X);else h.pm=Math.min(MP(h),h.pm+X);dice(A,`${h.n} toma: ${OBJ[q].n}`)})},
 ir(w,z){if(S_.ph!='w')return;const de=ZONAS[S_.A.z],s=de.sa.find(s=>s.to==z)||de.ob.find(o=>o.t=='p'&&o.to==z&&{sx:70}),f=S_.A.fl;if(!s||s.si&&!f[s.si]||s.ab&&!s.ab(f))return;const A=clon(S_.A);if(z=='asedio'&&f.fin6){z='pueblo';A.sx=850}else A.sx=s.sx||70;A.z=z;A.sec=0;A.dead=[];A.cg=0;next({...S_,A},{ph:'w'})},
 lucha(w,id,fs,x){if(S_.ph=='w')empieza(id,fs,x,solo?lider:w)},
 subir(w,i,q){if(S_.ph!='lvl'||!(S_.A.h[i]?.up>0)||!(solo||i==w))return;muta(A=>{const h=A.h[i],v=mejora(h);h.up--;if(q=='hp'){h.mh+=v[0];h.hp+=v[0]}else if(q=='pm'){h.mp+=v[1];h.pm+=v[1]}else h.at++});if(!S_.A.h.some(h=>h.up>0))next(S_,{ph:S_.fin?'fin':'w',fin:S_.fin||0})},
 seguir(w,q){if(q!==S_.q)return;if(S_.ph=='win')next(S_,S_.A.h.some(h=>h.up>0)?{ph:'lvl',fin:S_.fin}:{ph:S_.fin?'fin':'w',fin:S_.fin||0});else if(S_.ph=='lose'){const A=clon(S_.A);cura(A);const[z,x,t]=refugio(A.z,A.fl);A.z=z;A.sx=x;A.dead=[];A.cg=0;dice(A,t);next({...S_,A},{ph:'w'})}else if(S_.ph=='fin'){/* en pareja se espera a que los dos terminen de leer */if(!solo){const v=(S_.vi||0)|M(w);if(v!=3){muta((A,s)=>{s.vi=v});return}}const A=clon(S_.A),n=S_.fin||1;A.fl['fin'+(n>1?n:'')]=1;if(n==2){A.z='cenizal';A.sx=880}if(n==3){A.z='pueblo';A.sx=850}if(n==4){A.z='paso';A.sx=300}if(n==5){A.z='presa';A.sx=1130;A.fl.n15=1}if(n==6){A.z='pueblo';A.sx=850}if(n>1){A.dead=[];A.cg=0;cura(A)}next({...S_,A},{ph:'w'})}}};
/* fuera del paseo solo valen las órdenes de su fase */
function corre(w,n,a){try{if(S_&&(S_.ph=='w'||n=='subir'||n=='seguir')&&Object.hasOwn(OPS,n))OPS[n](w,...a)}catch(e){console.error(e)}}
