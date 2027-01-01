/* ================= COMBATE POR TURNOS =================
   Nota: [t, quién pulsa (1, 2, 3 = los dos, 0 = nadie), tipo, objetivo, fuerza, efectos]
   tipos: 1 golpe a enemigo · 2 curar · 3 golpe a héroe · 4 muralla · 5 objeto · 6 defender · 7 huir · 8 remate dúo · 9 celebración
         10 primer golpe · 11 apoyo · 12 estados al acabar la ronda · 13 un enemigo cura · 14 un enemigo anima a los suyos · 15 se cubre
   efectos: 1 ignora coraza · 2 aturde · 4 devuelve magia · 8 cura al equipo
   en los golpes a héroes (3): los cuatro primeros bits son el estado que causa (ESN) y además 16 ¡quieto! · 32 mantén · 64 rápido */
const QUIETO=16,MANTEN=32,RAPIDO=64,tipoN=b=>b&&b[2]==3?b[5]&QUIETO?'q':b[5]&MANTEN?'m':b[5]&RAPIDO?'r':'n':'n';
/* Ataques de los enemigos del norte. ty = una letra por golpe: n salta, r rápido, q quieto, m mantén · a = a quién (uno, mk todos, cada uno por turno, mismo)
   f = cómo se mueve · d = parte de la fuerza · e = estado · p = lo que lanza */
const ATQ={
 tajo:{n:'Tajo',f:'corre',ty:'n',d:1},doble:{n:'Doble tajo',f:'corre',ty:'nr',d:.75,a:'mismo'},finta:{n:'Finta',f:'corre',ty:'qn',d:1,a:'mismo'},cadena:{n:'Cadena',f:'corre',ty:'nrr',d:.7},
 red:{n:'Red',f:'tiro',ty:'q',d:.7,e:'red',p:'red'},redes:{n:'Lluvia de redes',f:'tiro',ty:'qnq',d:.7,e:'red',p:'red',a:'cada'},lanza:{n:'Lanzada baja',f:'corre',ty:'r',d:1.1},
 soplo:{n:'Soplo helado',f:'tiro',ty:'m',d:1,e:'fri',p:'nieve',a:'mk'},bola:{n:'Bola de nieve',f:'tiro',ty:'n',d:.9,e:'cie',p:'nieve'},bolas:{n:'Guerra de nieve',f:'tiro',ty:'nrn',d:.7,e:'cie',p:'nieve',a:'cada'},
 pico:{n:'Picado',f:'salto',ty:'r',d:1},picos:{n:'Doble picado',f:'salto',ty:'rn',d:.8},pluma:{n:'Plumas',f:'tiro',ty:'nr',d:.7,p:'virote'},
 mecha:{n:'¡Va a explotar!',f:'tiro',ty:'n',d:1.9,a:'mk',p:'bomba'},bombas:{n:'Bombas',f:'tiro',ty:'nn',d:.8,e:'que',p:'bomba'},
 pocion:{n:'Frasco verde',f:'tiro',ty:'n',d:.7,e:'ven',p:'veneno'},cura:{n:'Cura a los suyos',f:'apoyo',k:13},animo:{n:'Arenga',f:'apoyo',k:14},cubre:{n:'Se cubre',f:'apoyo',k:15},
 maza:{n:'Mazazo',f:'pisa',ty:'n',d:1.05,a:'mk'},mazas:{n:'Doble mazazo',f:'pisa',ty:'nr',d:.8,a:'mk'},chorro:{n:'Chorro de fuego',f:'tiro',ty:'m',d:1.05,e:'que',p:'llama',a:'mk'},fragua:{n:'Chispas',f:'tiro',ty:'nrnr',d:.55,e:'que',p:'llama',a:'cada'},carga:{n:'Embestida',f:'corre',ty:'n',d:1.35},
 vals:{n:'Paso a dos',f:'corre',ty:'nrnr',d:.62,a:'cada'},ventisca:{n:'Ventisca',f:'tiro',ty:'mn',d:.8,e:'cie',p:'nieve',a:'mk'},trampa:{n:'Tres tiempos',f:'corre',ty:'nqr',d:.8,a:'mismo'},lección:{n:'La lección',f:'corre',ty:'rqrn',d:.7,a:'cada'},
 sello:{n:'Firme aquí, aquí y aquí',f:'tiro',ty:'nrn',d:.7,e:'red',p:'papel',a:'cada'},letra:{n:'Letra pequeña',f:'tiro',ty:'qq',d:.9,e:'red',p:'papel',a:'cada'},tinta:{n:'Tinta',f:'tiro',ty:'m',d:.9,e:'cie',p:'tinta',a:'mk'},plazo:{n:'Fuera de plazo',f:'salto',ty:'rqr',d:.75,a:'cada'},
 barril:{n:'Barriles',f:'tiro',ty:'nqn',d:.8,e:'que',p:'bomba',a:'cada'},aullido:{n:'Aullido',f:'apoyo',k:14},
 pala:{n:'La pala',f:'pisa',ty:'n',d:1.2,a:'mk'},vapor:{n:'Vapor',f:'tiro',ty:'m',d:1,e:'que',p:'humo',a:'mk'},piedras:{n:'Derrumbe',f:'tiro',ty:'nrnr',d:.6,p:'piedra',a:'cada'},cepo:{n:'El gancho',f:'tiro',ty:'qr',d:.9,e:'red',p:'red'},
 baston:{n:'Bastonazo',f:'corre',ty:'rn',d:.8},estoque:{n:'Estoque',f:'corre',ty:'nqrr',d:.7,a:'mismo'},plata:{n:'Lluvia de plata',f:'tiro',ty:'rrqr',d:.6,p:'plata',a:'cada'},ultima:{n:'Todo o nada',f:'pisa',ty:'mrn',d:.75,a:'mk'},
 embargo:{n:'Embargo',f:'tiro',ty:'nn',d:1.35,a:'mismo',p:'papel'},reventon:{n:'¡Revienta la caldera!',f:'tiro',ty:'m',d:1.5,e:'que',p:'humo',a:'mk'},duelo:{n:'A los dos a la vez',f:'tiro',ty:'nqr',d:.8,p:'plata',a:'mk'},
 ensayo:{n:'Ensayo',f:'tiro',ty:'nqm',d:0,a:'mk',p:'paja'}};
let WIN=.24,PERF=.1;const facil=v=>{[WIN,PERF]=v?[.36,.16]:[.24,.1]},CASA=[[112,-12],[56,42]],PUESTOS=[[],[[292,14]],[[246,-12],[326,40]],[[232,-14],[290,42],[350,-6]]];
let G=[[],[]],ix=0,im_=0,zas=0,trk=[],prj=[],hop=[null,null],sil=-1;
const vivos=B=>B.e.map((e,i)=>i).filter(i=>B.e[i].hp>0),/* quien es más grande que el de delante pasa atrás, a la izquierda: así no tapa a los pequeños */
 atras_=B=>{let a=0;B.e.forEach((e,i)=>{if(i<2&&ENE[e.t].r>ENE[B.e[a].t].r+1)a=i});return a},pone=(B,i)=>{const a=atras_(B);return PUESTOS[B.e.length][i==a?0:i==0?a:i]};
function empieza(id,fs,x,quien=0){const E=ZONAS[S_.A.z].en.find(e=>e.id==id);if(!E||S_.A.dead.includes(id))return;const B={id,x:Math.round(x)||E.x,e:E.g.map(t=>({t,hp:vidaE(t,S_.A.z),mh:vidaE(t,S_.A.z),at:danoE(t,S_.A.z),x:0,st:{},es:ENE[t].ra=='escudo'?3:0})),jf:E.g.some(t=>ENE[t].jf)?1:0,q:[],en:0,r:1,gd:[0,0],sh:0,lh:[-1,-1],hu:0,fs:fs?1:0,hs:[{},{}],cd:[{},{}],fi:[0,0],im:[0,0],an:0,ci:-1,ob:[null,null]};if(!fs)return next(S_,{ph:'cmd',B});/* el salto encima se ve: es una acción más */next(S_,{ph:'do',B,ac:[quien,'fs',0,0],p:[[.5,0,10,-1,2,1]],end:1.35})}
// Órdenes de los dos -> cola de acciones
function ordena(c){const s=clon(S_),B=s.B;B.q=c[0]?.[0]=='duo'?[[0,'duo',c[0][1],c[0][2]]]:[0,1].filter(i=>c[i]).map(i=>[i,...c[i]]).sort((a,b)=>(b[1]=='def')-(a[1]=='def'));B.en=0;/* a quién ataca cada uno: -1 = a todos */B.ob=[0,1].map(i=>{const o=c[i],k=o&&['at','hab'].includes(o[0])&&habil(s.A.h[i],o[0],o[1]);return k&&(k.k||1)==1?k.all?-1:o[2]:null});sigue(s)}
/* dos ataques al mismo enemigo en la misma ronda */const juntos=B=>{const[a,b]=B.ob||[];return a!=null&&b!=null&&(a==b||a<0||b<0)};
/* Lo que piden los jefes del capítulo 4, una ronda de cada tres: romperle la guardia entre los dos · que uno tape al otro · enfriar la caldera a golpes · esquivar los dos */
function reto(s){const B=s.B,A=s.A,v=[0,1].filter(i=>A.h[i].hp>0);for(const e of B.e){const k=ENE[e.t].re;e.gh=0;if(!k||e.hp<=0||B.r%3!=2)continue;if(k=='gu')e.gu=1;if(k=='ci')B.ci=v.length>1?(B.r/3|0)%2:-1;if(k=='ca')e.ca=Math.round(v.reduce((a,i)=>a+AT(A.h[i]),0)*1.5);if(k=='du')e.du=1}}
const avisoR=s=>{const B=s.B,n=i=>s.A.h[i].n,uno=s.A.h.some(h=>h.hp<=0);for(const e of B.e){if(e.hp<=0)continue;if(e.gu)return uno?'En guardia: un golpe se la rompe':'En guardia: pegadle los dos en la misma ronda para rompérsela';if(e.ca>0)return`La caldera sube: quitadle ${e.ca} de vida esta ronda o revienta`;if(e.du)return uno?'Va con todo. Si lo esquivas entero, pierde el equilibrio':'Va a por los dos a la vez. Si esquiváis los dos, pierde el equilibrio';if(B.ci>=0&&!uno&&ENE[e.t].re=='ci')return`Va a por ${n(B.ci)}. Si ${n(1-B.ci)} se defiende, se pone delante`}return''};
const hayTic=(A,B)=>B.e.some(e=>e.hp>0&&(e.st.ven||e.st.que))||A.h.some((h,i)=>h.hp>0&&(B.hs[i].ven||B.hs[i].que||B.hs[i].reg||tiene(h,'mana')&&h.pm<MP(h)));
/* una ronda menos en cada estado; a quien cae se le quitan todos */
const gasta=o=>{for(const k in o)if(--o[k]<=0)delete o[k]};
/* lo que sueltan los vencidos */
const botin=B=>{const o={};for(const e of B.e)for(const[k,p,n]of ENE[e.t].bo||[])if(Math.random()<p)o[k]=(o[k]||0)+(n||1);return o};
function sigue(s){const B=s.B,A=s.A,al=vivos(B);if(B.hu){for(const h of A.h)h.hp=Math.max(1,h.hp);return next(s,{ph:'w',gr:1})}
 if(!al.length){const xp=B.e.reduce((a,e)=>a+ENE[e.t].xp,0),co=B.e.reduce((a,e)=>a+ENE[e.t].co,0),jefe=B.id=='jefe',Zf=ZONAS[A.z].en.find(e=>e.id==B.id)?.fl,bot=botin(B);if(Zf)A.fl[Zf]=1;if(!/^pr/.test(B.id))A.dead.push(B.id);A.co+=co;for(const k in bot)A.it[k]=(A.it[k]||0)+bot[k];if(jefe)A.fl.jefe=1;const sub=[0,0],/* un oficio que va por detrás del mejor aprende el doble de rápido */dob=A.h.map(h=>h.lv<topeDe(h)?2:1);A.h.forEach((h,i)=>{h.hp=Math.max(1,h.hp);h.xp+=xp*dob[i];while(h.lv<TOPE&&h.xp>=falta(h.lv)){h.xp-=falta(h.lv);h.lv++;h.up++;sub[i]++;h.hp=MH(h);h.pm=MP(h)}if(h.lv>=TOPE)h.xp=0});return next(s,{ph:'win',p:[[2,3,9,0,0,0]],end:3,gan:[xp,co,...sub,...dob],bot,fin:jefe?1:({olv:2,m9:4,mz:5})[B.id]||0,casc:Zf||0})}
 if(A.h.every(h=>h.hp<=0))return next(s,{ph:'lose'});
 if(s.ac?.[1]=='fs')return next(s,{ph:'cmd'});
 while(B.q.length){const a=B.q.shift(),i=a[0];if(i<2){if(A.h[i].hp<=0)continue;if(a[1]=='duo'&&A.h.some(h=>h.hp<=0))continue;if(a[1]!='obj'&&!(B.e[a[3]]?.hp>0))a[3]=al[0]}else{const e=B.e[i-2];if(e.hp<=0)continue;if(e.x){e.x=0;continue}if(e.st.hel){delete e.st.hel;continue}}const pl=planea(s,a);if(pl)return next(s,{ph:'do',ac:a,...pl})}
 if(!B.en){B.en=1;B.q=[];for(let v=0;v<2;v++)for(const i of al)if(v<(ENE[B.e[i].t].ac||1))B.q.push([i+2,'e',0,0]);return sigue(s)}
 if(B.en==1){B.en=2;if(hayTic(A,B))return next(s,{ph:'do',ac:[0,'tic',0,0],p:[[.35,0,12,-1,0,0]],end:1.35})}
 B.en=0;B.gd=[0,0];B.sh=Math.max(0,B.sh-1);B.lh=[-1,-1];B.r++;for(const e of B.e)gasta(e.st);B.hs.forEach((o,i)=>A.h[i].hp>0?gasta(o):B.hs[i]={});B.cd.forEach(gasta);reto(s);next(s,{ph:'cmd'})}
const habil=(h,cmd,arg)=>cmd=='at'?OFICIO[h.j].b:habMej(h,arg);
function planea(s,a){const[i,cmd,arg,g]=a,A=s.A,B=s.B,fin=p=>({p,end:p.at(-1)[0]+1.05});
 if(i<2){const h=A.h[i];
  if(cmd=='tic')return null;if(cmd=='def')return fin([[.4,0,6,i,0,0]]);if(cmd=='huir')return B.jf?null:fin([[.8,0,7,i,0,0]]);
  if(cmd=='obj'){const q=OBK[arg];if(!q||!(A.it[q]>0)||!A.h[g])return null;A.it[q]--;return fin([[.8,0,5,g,arg,0]])}
  if(cmd=='duo'){const D_=DUO[arg];if(!D_||A.du<D_.c||!sabeDuo(A.fl).includes(arg)||B.hs.some(o=>o.red))return null;A.du-=D_.c;if(arg==1||arg==3)return fin([[1.35,3,8,-1,0,0]]);if(arg==2)return fin([1.3,1.7,2.1,2.5,2.9,3.3].map((t,u)=>[t,1<<u%2,1,-1,u>3?1:-1,1]));if(arg==4)return fin([[1.2,1,1,g,0,0],[1.75,2,1,g,0,0],[2.8,3,8,-1,0,1]]);if(arg==5)return fin([[1.1,1,1,-1,1,1],[1.5,2,1,-1,1,1],[1.9,1,1,-1,1,1],[2.3,2,1,-1,1,1],[3.6,3,8,-1,10,1]]);const J=A.h.map(h=>h.j),n=j=>J.filter(x=>x==j).length,to=n(3)?-1:g;return fin([[1.2,1,1,g,1,1],[1.75,2,1,g,1,1],[2.3,1,1,g,1,1],[3.6,3,8,to,4+n(0)*3,1|(n(1)?2:0)|(n(2)?8:0)]])}
  const k=habil(h,cmd,arg);if(!k||cmd=='hab'&&(h.pm<k.c||h.lv<k.lv||B.hs[i].red||B.cd[i][arg]))return null;if(cmd=='hab'){h.pm-=k.c;if(k.rc)B.cd[i][arg]=k.rc+1}return fin(k.ts.map(t=>[t,M(i),k.k||1,k.all||k.tg?-1:g,k.p,k.fl||0]))}
 const e=B.e[i-2],E=ENE[e.t],hv=[0,1].filter(j=>A.h[j].hp>0),pv=hv.filter(j=>B.hs[j].pro),uno=()=>{const v=pv.length?pv:hv;return v[Math.random()*v.length|0]},mk=hv.reduce((m,j)=>m|M(j),0);
 if(E.pa){const pl=planLista(B,e,E,a,uno,hv,mk,pv);return pl&&fin(pl)}
 if(E.mv=='navaja'){const p=[[1.6,0,3,uno(),e.at,0]];if(Math.random()<.3)p.push([2.5,0,3,uno(),Math.max(1,e.at-1),0]);a[2]=0;return fin(p.map(b=>(b[1]=M(b[3]),b)))}
 if(E.mv=='rueda'){const p=[[1.5,0,3,uno(),e.at,0]];if(hv.length>1&&Math.random()<.35)p.push([2.7,0,3,1-p[0][3],e.at,0]);a[2]=0;return fin(p.map(b=>(b[1]=M(b[3]),b)))}
 if(E.mv=='espora'){a[2]=Math.random()<.4?1:0;const j=uno();return fin([[a[2]?2.3:1.7,M(j),3,j,e.at,0]])}
 if(E.mv=='pica'){const p=[[+rn(1.5,2.1).toFixed(2),0,3,uno(),e.at,0]];if(Math.random()<.3)p.push([+(p[0][0]+1.35).toFixed(2),0,3,uno(),e.at,0]);return fin(p.map(b=>(b[1]=M(b[3]),b)))}
 if(E.mv=='espantajo'||E.mv=='reina'){a[2]=B.r%2;if(a[2]){let t=1.6;const p=[],n=E.mv=='reina'&&e.hp<e.mh/2?3:2;for(let k=0;k<n;k++){const j=uno();p.push([+t.toFixed(2),M(j),3,j,e.at-1,0]);t+=rn(.75,1.1)}return fin(p)}if(E.mv=='reina')return fin([[2.2,mk,3,-1,e.at,0]])}
 if(E.mv=='cangrejo'){const j=uno();a[2]=B.r%3==0?1:0;return fin(a[2]?[[2.1,mk,3,-1,e.at,0]]:[[1.6,M(j),3,j,e.at-1,0],[2.4,M(j),3,j,e.at,0]])}
 if(E.mv=='ceniza'){a[2]=B.r%3==0?1:0;if(a[2])return fin([[2,mk,3,-1,e.at,0]]);let t=1.6;const p=[];for(let k=0;k<3;k++){const j=uno();p.push([+t.toFixed(2),M(j),3,j,e.at-1,0]);t+=rn(.8,1.1)}return fin(p)}
 if(E.mv=='olvido'){a[2]=B.r%3;if(a[2]==2)return fin([[2.2,mk,3,-1,e.at,0]]);if(!a[2])return fin([[1.8,mk,3,-1,e.at-3,0],[2.8,mk,3,-1,e.at-3,0]]);let t=1.6;const p=[];for(let k=0;k<(e.hp<e.mh/2?4:3);k++){const j=uno();p.push([+t.toFixed(2),M(j),3,j,e.at-2,0]);t+=rn(.75,1.05)}return fin(p)}
 if(E.mv=='embiste'||E.mv=='espantajo'){const j=uno();return fin([[+rn(1.6,2.5).toFixed(2),M(j),3,j,e.at,0]])}
 const br=e.hp<(e.mh||E.hp)/2;if((B.r+(br?1:0))%3==0){a[2]=1;return fin([[2.4,mk,3,-1,e.at+1,0]])}
 a[2]=0;let t=1.5;const p=[];for(let n=0;n<(br?4:3);n++){const j=uno();p.push([+t.toFixed(2),M(j),3,j,e.at-1,0]);t+=rn(.62,1)}return fin(p)}
/* Enemigos con lista de ataques: pa = [siempre, por debajo de media vida]. Los jefes la siguen en orden; los demás, al azar */
function planLista(B,e,E,a,uno,hv,mk,pv){const L_=E.pa[1]&&e.hp<e.mh/2?E.pa[1]:E.pa[0];let id;if(E.jf||E.or){e.n=(e.n||0)+1;id=L_[(e.n-1)%L_.length]}else id=L_[Math.random()*L_.length|0];
 if(E.re=='ci'&&B.ci>=0){id='embargo';if(hv.includes(B.ci)){const o=B.ci;uno=()=>o;pv=[]}B.ci=-1}if(e.ca>0){id='reventon';e.ca=0}if(e.du){id='duelo';e.du=0}
 if(E.ra=='polvora'&&(e.ro=(e.ro||0)+1)>=3)id='mecha';
 if(id=='cura'&&!B.e.some(x=>x.hp>0&&x.hp<x.mh*.7))id=L_.find(x=>ATQ[x].ty)||id;if(id=='animo'&&vivos(B).length<2)id=L_.find(x=>ATQ[x].ty)||id;if(id=='cubre'&&e.es>0)id=L_.find(x=>ATQ[x].ty)||id;
 const Q=ATQ[id];a[2]=Object.keys(ATQ).indexOf(id);if(Q.k)return[[.9,0,Q.k,Q.k==13?B.e.map((x,i)=>[x.hp>0?x.hp/x.mh:9,i]).sort((a,b)=>a[0]-b[0])[0][1]:B.e.indexOf(e),0,0]];
 let t=rn(1.5,1.9)+(Q.ty[0]=='m'?.3:0),j=uno(),p=[];const es=ESN.indexOf(Q.e||'');for(let u=0;u<Q.ty.length;u++){const y=Q.ty[u];if(u){t+=y=='r'?.62:y=='m'?1.35:y=='q'?.95:rn(.85,1.15);if(Q.ty[u-1]=='m')t+=.25;if(Q.ty[u-1]=='q')t+=.15;if(Q.a=='cada'&&!pv.length&&hv.length>1)j=1-j;else if(Q.a!='mismo')j=uno()}
  p.push([+t.toFixed(2),Q.a=='mk'?mk:M(j),3,Q.a=='mk'?-1:j,Math.max(Q.d?1:0,Math.round(e.at*Q.d)),es|({q:QUIETO,m:MANTEN,r:RAPIDO})[y]])}return p}
// Aplica una nota: igual en los dos móviles
function aplica(L,b,gr){const[t,w,k,g,pw,fl]=b,A=L.A,B=L.B,ev=[],i=L.ac?.[0],cmd=L.ac?.[1],hs=[0,1].filter(j=>w&M(j)),n=hs.length?Math.min(...hs.map(j=>gr[j])):1,K=i<2&&(cmd=='at'||cmd=='hab')?habil(A.h[i],cmd,L.ac[2]):null,hae=(h,ef)=>tiene(A.h[h],ef);
 const ult=b==L.p.at(-1),quita=(e,d)=>{const E=B.e[e];E.hp=Math.max(0,E.hp-d);if(E.ca>0&&E.hp>0&&(E.ca-=d)<=0){E.ca=0;E.x=1;E.st.rot=Math.max(E.st.rot||0,2);ev.push(['rompe',e,'¡Caldera apagada!'])}if(E.hp<=0){E.st={};for(const o of B.e)if(o!=E&&o.hp>0&&ENE[o.t].ra=='venga'){o.st.fur=9;ev.push(['est',B.e.indexOf(o)+2,'fur'])}}};
 /* daño a un enemigo, con sus rasgos. suelo = golpe a ras de tierra, mag = magia */
 const da=(e,d,o={})=>{const E=B.e[e],T=ENE[E.t],R=T.ra;if(E.hp<=0)return;const gu=E.gu&&o.q;if(gu){E.gh|=o.q;const v=[0,1].reduce((m,j)=>m|(A.h[j].hp>0?M(j):0),0);if((E.gh&v)==v){E.gu=E.gh=0;E.x=1;E.st.rot=Math.max(E.st.rot||0,2);ev.push(['rompe',e,'¡Guardia rota!'])}}d=Math.max(1,d-(fl&1||E.st.rot?0:T.df));let m='';
  if(R=='vuela'&&o.suelo&&!E.st.sue){d=Math.ceil(d/2);m='Vuela'}if(R=='plata'&&o.mag&&!E.st.rot){d=Math.ceil(d/2);m='Plata'}if(E.st.rot)d=Math.ceil(d*1.3);if(E.es>0&&!E.st.rot){E.es--;d=Math.max(1,Math.round(d*.25));m=E.es?'Escudo':'¡Escudo roto!'}
  if(gu&&E.gu){d=Math.max(1,Math.round(d*.4));m='En guardia'}quita(e,d);ev.push(['dano',e,d,n,m]);if(fl&2&&n&&!T.jf&&E.hp>0){E.x=1;ev.push(['atur',e])}},
 pone_=(e,k,r)=>{const E=B.e[e],J=ENE[E.t].jf;if(E.hp<=0)return;if(k=='hel'&&J){k='fri';r=3}if(k=='rot')E.es=0;E.st[k]=Math.max(E.st[k]||0,r);if(k=='mar')E.ma=i;ev.push(['est',e+2,k])},
 sube=(j,v)=>{const h=A.h[j];if(h.hp<=0)return;const q=Math.min(MH(h)-h.hp,v);h.hp+=q;ev.push(['cura',j,q])},mg=(j,v)=>{const h=A.h[j];if(h.hp>0)h.pm=Math.min(MP(h),h.pm+v)},
 bien=(j,k,r)=>{if(A.h[j].hp<=0)return;B.hs[j][k]=Math.max(B.hs[j][k]||0,r);ev.push(['est',j,k])},limpia=j=>{for(const k in B.hs[j])if(EST[k].m)delete B.hs[j][k]},
 fz=j=>{const h=A.h[j],o=B.hs[j];return Math.max(1,Math.round(AT(h)*(o.fur?1.35:1)*(o.fri||o.que?.75:1)))},En=v=>A.du=Math.min(100,A.du+Math.round(v*((hae(0,'duo')||hae(1,'duo')?1.5:1)+.15*(runa(A.h[0],'laz')+runa(A.h[1],'laz')))));
 /* la pólvora: un golpe a todos la hace estallar, y daña a todo el mundo */const estallan=T=>{for(const e of T){const E=B.e[e];if(ENE[E.t].ra!='polvora'||E.bu)continue;E.bu=1;const v=E.at;quita(e,999);ev.push(['pum',e]);for(const x of vivos(B)){quita(x,v*2);ev.push(['dano',x,v*2,1,''])}for(const x of[0,1]){const h=A.h[x];if(h.hp<=0)continue;const q=Math.max(1,v-DF(h));h.hp=Math.max(1,h.hp-q);ev.push(['golpe',x,q,0])}}};
 if(k==1){const j=w==2?1:0,h=A.h[j],lej=K&&(K.f=='rayo'||K.f=='lluvia'),o={mag:lej&&h.j==2,suelo:K&&!lej&&K.f!='cielo'&&h.j!=3&&K.e?.[0]!='sue',q:w&3};let d=(fz(j)+pw+n)*(K?.m||1);const J_=juntos(B)&&cmd!='duo';if(J_)d+=(hae(j,'uni')?5:0)+2*rpas(h,'eco');if(B.im?.[j]){d+=B.im[j];B.im[j]=0}if(n==2)d*=1+.08*rpas(h,'fil');if(B.hs[j].car&&cmd!='duo'){d*=1.7;if(ult)delete B.hs[j].car}d=Math.round(d);if(cmd!='duo'){En([3,8,13][n]);if(g>=0&&B.lh[1-i]==g){d+=2+(A.h[i].lv>9?2:0);ev.push(['equipo',g])}if(g>=0&&b==L.p.at(-1))B.lh[i]=g}if(n==2&&hae(j,'filo'))d=Math.round(d*1.5);const salta_=n==2&&hae(j,'rayo'),otro=salta_&&g>=0?vivos(B).find(e=>e!=g):null;if(salta_&&otro==null)d=Math.round(d*1.15);
  const T=g<0?vivos(B):[g];for(const e of T){if(K?.e?.[0]=='rot'&&n)pone_(e,'rot',K.e[1]);const E=B.e[e];let de_=d;if(rpas(h,'opo')&&Object.keys(E.st).some(k=>EST[k].m))de_=Math.round(de_*(1+.08*rpas(h,'opo')));if(E.st.mar&&E.ma!=j&&cmd!='duo'){de_=Math.round(de_*1.8);if(ult)delete E.st.mar}da(e,de_,o);if(n&&K?.e&&K.e[0]!='rot'&&b==L.p.at(-1))pone_(e,K.e[0],K.e[1]+(n==2&&K.e[0]!='hel'?1:0));if(n==2&&hae(j,'quema'))pone_(e,'que',2);if(n==2&&hae(j,'hiela'))pone_(e,'fri',2)}
  if(n==2&&hae(j,'vida'))sube(j,3);if(n==2&&hae(j,'sabia'))mg(j,1);if(otro!=null){da(otro,Math.round(d/2),o);ev.push(['chis',otro])}if(n==2&&ult&&cmd!='duo'){const r=runa(h,'sed'),c=rpas(h,'cha');if(r)sube(j,4*r);if(c&&A.h[1-j].hp>0){mg(1-j,c);ev.push(['magia',1-j,c])}if(rpas(h,'ani'))En(2*rpas(h,'ani'))}ev.push(['nota',n,j]);
  if(g<0&&(b==L.p.at(-1)||K))estallan(T)}
 if(k==8){const q=L.ac[2]||0;if(q==1){for(const j of[0,1]){limpia(j);sube(j,10+n*5+Math.round(MH(A.h[j])*.15))}B.sh=2+(n?1:0);ev.push(['muro'])}else if(q==3)for(const j of[0,1]){bien(j,'fur',3);bien(j,'reg',3);mg(j,4+n*3);ev.push(['magia',j,4+n*3])}
  else if(q==4)for(const e of vivos(B)){da(e,fz(0)+n*2,{q:3});if(ENE[B.e[e].t].jf)pone_(e,'rot',2);else if(B.e[e].hp>0){B.e[e].x=1;ev.push(['atur',e])}}
  else{const d=fz(0)+fz(1)+pw+n*2,T=g<0?vivos(B):[g];for(const e of T)da(e,d,{q:3});if(g<0)estallan(T);if(fl&8)for(const j of[0,1])sube(j,5+Math.round(A.h[j].lv/2));if(q==5)for(const j of[0,1]){limpia(j);sube(j,20)}}ev.push(['boom',n],['nota',n,0])}
 if(k==2){for(const j of[0,1]){sube(j,Math.round((pw+n*2+(cmd=='hab'?Math.round(A.h[i].lv*.6):0)+(hae(i,'sabia')?5:0))*(K?.m||1)*(1+.15*rpas(A.h[i],'man'))));if(fl&4&&A.h[j].hp>0)A.h[j].pm=Math.min(MP(A.h[j]),A.h[j].pm+2)}if(n==2&&rpas(A.h[i],'cha')&&A.h[1-i].hp>0)mg(1-i,rpas(A.h[i],'cha'));En(4+n*3);ev.push(['nota',n,i])}
 if((k==4||k==11)&&K?.r)for(const j of[0,1])sube(j,8);
 if(k==4){B.sh=2+n+(K?.r?1:0);ev.push(['muro'],['nota',n,i])}
 if(k==11){if(K.rel){B.cd[1-i]={};mg(1-i,4+n*2);ev.push(['magia',1-i,4+n*2])}for(const j of K.bu?.[2]==2||K.rel?[1-i]:K.bu?.[2]||K.rev||K.pur?[0,1]:[i]){const h=A.h[j];if(K.rev){if(h.hp<=0){h.hp=Math.ceil(MH(h)*(.35+n*.15));B.hs[j]={};ev.push(['revive',j])}else sube(j,Math.round((14+n*5+(hae(i,'sabia')?5:0))*(1+.15*rpas(A.h[i],'man'))))}if(K.pur)limpia(j);if(K.bu)bien(j,K.bu[0],K.bu[1]+(n==2?1:0))}En(4+n*3);ev.push(['nota',n,i])}
 if(k==5){const h=A.h[g];if(pw==0)sube(g,8);if(pw==1){mg(g,6);ev.push(['magia',g,6])}if(pw==2){if(h.hp<=0){h.hp=Math.ceil(MH(h)/2);B.hs[g]={};ev.push(['revive',g])}else sube(g,8)}if(pw==3)sube(g,24);if(pw==4){mg(g,16);ev.push(['magia',g,16])}if(pw==5){limpia(g);ev.push(['limpio',g])}if(pw==6)bien(g,'fur',4);if(pw==7){const T=vivos(B);for(const e of T){quita(e,14);ev.push(['dano',e,14,1,''])}estallan(T)}}
 if(k==6){B.gd[g]=1;const h=A.h[g];h.pm=Math.min(MP(h),h.pm+(h.lv>9?2:1));delete B.hs[g].red;En(8);ev.push(['guardia',g])}
 if(k==7){B.hu=1;ev.push(['huye'])}
 if(k==3){const X=B.e[i-2],st=ESN[fl&15];/* si ya ha caído, pinchado o por un contraataque, no sigue pegando */if(X.hp>0){const at_=ENE[X.t].pa?Object.keys(ATQ)[L.ac[2]]:'';if(at_=='duelo'){if(b==L.p[0])X.dk=1;if(hs.some(j=>A.h[j].hp>0&&!gr[j]))X.dk=0}const tap=at_=='embargo'&&g>=0&&B.gd[1-g]&&A.h[1-g].hp>0;for(const j of g<0?hs:[g]){const h=A.h[j],q=gr[j],o=B.hs[j];let par=0;if(h.hp<=0)continue;let d=pw&&Math.max(1,Math.round(pw*(X.st.fri||X.st.que?.7:1)*(X.st.fur?1.3:1))-DF(h));if(q==2)d=0;else{if(q)d=Math.floor(d/2);if(B.sh)d=Math.ceil(d/2);if(B.gd[j])d=Math.floor(d/2);if(o.pro)d=Math.ceil(d*.6);if(B.gd[1-j]&&A.h[1-j].hp>0)d=Math.ceil(d*(1-.15*rpas(A.h[1-j],'cub')));if(d)d=Math.max(1,d-runa(h,'abr')-(A.h[1-j].hp>0?runa(A.h[1-j],'abr'):0));if(tap)d=Math.ceil(d*.25);if(o.gua&&d){d=0;par=1;delete o.gua;ev.push(['tapa',j])}}
  if(d>=h.hp&&h.hp>1&&!B.fi[j]&&hae(j,'firme')){d=h.hp-1;B.fi[j]=1;ev.push(['firme',j])}{const r=A.h[1-j].hp>0&&!B.an?rpas(A.h[1-j],'ang'):0;if(r&&d>=h.hp){B.an=1;h.hp=d+Math.ceil(MH(h)*.1*r);ev.push(['firme',j])}}h.hp=Math.max(0,h.hp-d);if(h.hp<=0)B.hs[j]={};En([2,6,11][q]);ev.push(['golpe',j,d,q,par?'g':tipoN(b)]);
  if(q==2){if(rpas(h,'imp')&&B.im)B.im[j]=5*rpas(h,'imp');if(hae(j,'ala'))sube(1-j,3)}const du_=(st=='red'||st=='cie'?2:3)-runa(h,'cal');if(!q&&!par&&du_>0&&st&&h.hp>0&&pw&&!(hae(j,'inm')&&(st=='ven'||st=='que'))&&!(hae(j,'lib')&&(st=='red'||st=='cie'))){o[st]=du_;ev.push(['est',j,st])}
  const pin=(d>0?(o.pua?7:0)+(hae(j,'puas')?6:0)+4*rpas(h,'pin'):0)+(q==2&&o.con?Math.round(fz(j)*.8):0);if(pin&&X.hp>0){quita(i-2,pin);ev.push(['dano',i-2,pin,1,q==2?'¡Contra!':''])}}
  if(ult&&X.hp>0&&(tap||at_=='duelo'&&X.dk)){X.st.rot=Math.max(X.st.rot||0,2);X.x=1;En(12);ev.push(['rompe',i-2,tap?'¡Embargo parado!':'¡Pierde el equilibrio!'])}}
  /* el de la pólvora se va con su bomba */if(X.hp>0&&b==L.p.at(-1)&&ENE[X.t].pa&&Object.keys(ATQ)[L.ac[2]]=='mecha'){X.bu=1;quita(i-2,999);ev.push(['pum',i-2])}}
 if(k==12){B.e.forEach((e,x)=>{if(e.hp<=0)return;const J=ENE[e.t].jf,d=(e.st.ven?J?12:Math.ceil(e.mh*.12):0)+(e.st.que?J?9:Math.ceil(e.mh*.08):0);if(d){quita(x,d);ev.push(['dano',x,d,0,e.st.ven?'Veneno':'Quemado'])}});
  A.h.forEach((h,j)=>{if(h.hp<=0)return;const o=B.hs[j],d=(o.ven?Math.ceil(MH(h)*.08):0)+(o.que?Math.ceil(MH(h)*.06):0);if(d){h.hp=Math.max(1,h.hp-d);ev.push(['golpe',j,d,0])}if(o.reg)sube(j,4+Math.round(h.lv/3));if(hae(j,'mana'))mg(j,1)})}
 if(k==13){const E=B.e[g],v=Math.round(E.mh*.35);if(E.hp>0){E.hp=Math.min(E.mh,E.hp+v);ev.push(['curaE',g,v])}}
 if(k==14)for(const e of vivos(B)){B.e[e].st.fur=3;ev.push(['est',e+2,'fur'])}
 if(k==15){B.e[g].es=3;ev.push(['cubreE',g])}
 if(k==10)for(const e of vivos(B)){const d=pw+Math.round(A.h[i].lv/2);quita(e,d);ev.push(['dano',e,d,1,''])}
 if(k==9)ev.push(['choca',n]);
 return ev}

/* ---------- Coreografías: posiciones en función del reloj ---------- */
function coreo(s){const B=s.B,n=2+B.e.length,T=[...CASA,...B.e.map((e,i)=>pone(B,i))].map(([x,y])=>[{a:-9,b:-9,x,y,z:0,k:0}]);prj=[];
 const go=(i,a,b,x,y,z=0,k=0,w=0)=>{const l=T[i].at(-1);if(a<l.b)a=l.b;T[i].push({a,b:Math.max(b,a+.04),x,y,z,k,w})},P=i=>i<2?CASA[i]:pone(B,i-2),vuelve=(i,t)=>go(i,t,t+.42,...P(i));
 if(s.ph=='win'){for(const i of[0,1]){const d=i?-1:1;go(i,.2,.8,122+d*82,18);go(i,1.5,2,122+d*51,18,34,24,2);go(i,2.1,2.5,122+d*58,18,0,16)}return T}
 if(s.ph!='do')return T;const[i,cmd,arg,g]=s.ac,p=s.p,t0=p[0][0],tu=p.at(-1)[0],R=e=>ENE[B.e[e].t].r+26;
 const golpe=(i,k,g)=>{const[x,y]=P(i),[ex,ey]=pone(B,g),fx=ex-R(g),H=alto(B.e[g].t);
  if(k.f=='tajo'){go(i,.1,.6,fx-26,ey+1);k.ts.forEach(t=>{go(i,t-.55,t-.38,fx-50,ey+1,0,0,3);go(i,t-.07,t,fx-24,ey+1,0,0,1);go(i,t+.13,t+.19,fx-24,ey+1,0,0,6)});vuelve(i,tu+.5)}
  if(k.f=='giro'){go(i,.1,.7,190,12);go(i,.75,1.25,176,12,0,0,3);go(i,1.3,tu+.15,300,14,0,0,4);vuelve(i,tu+.45)}
  if(k.f=='carga'){go(i,.1,.5,x-30,y,0,0,3);go(i,.55,t0-.3,x-36,y,0,0,3);go(i,t0-.2,t0,fx-10,ey+1,0,0,1);go(i,t0+.14,t0+.2,fx-10,ey+1,0,0,6);vuelve(i,t0+.5)}
  if(k.f=='salto'){go(i,.1,.5,fx-34,ey+1);go(i,.52,.6,fx-38,ey+1,0,0,3);go(i,.78,t0,ex-4,ey+2,H,90,7);go(i,t0+.1,t0+.45,fx-16,ey+1,0,34);vuelve(i,t0+.55)}
  if(k.f=='cielo'){const X=k.all?288:ex-4;go(i,.1,.5,170,12);go(i,.52,.6,170,12,0,0,3);go(i,.75,1,190,12,470);go(i,1.02,t0-.42,X,ey+2,470);go(i,t0-.4,t0,X,ey+2,k.all?0:H,0,1);go(i,t0,t0+.4,k.all?230:fx-16,ey+1,0,40);vuelve(i,t0+.55)}
  if(k.f=='rayo'){go(i,.1,.8,x,y,10,0,3);go(i,.83,.9,x+8,y,0,0,1);go(i,t0+.3,t0+.4,x,y);prj.push({t:'rayo',a:.9,b:t0,x0:x+34,y0:y,z0:52,x1:ex-10,y1:ey,z1:H*.8,k:0})}
  if(k.f=='lluvia'){go(i,.1,.8,x,y,12,0,3);go(i,.85,tu+.2,x,y,14,0,1);go(i,tu+.3,tu+.5,x,y);for(const t of k.ts)for(let j=0;j<5;j++)prj.push({t:'rayo',a:t-.5,b:t,x0:190+j*34,y0:j%2?34:-6,z0:380,x1:218+j*34,y1:j%2?40:0,z1:8,k:0})}
  if(k.f=='conjuro'){go(i,.1,.7,x,y,8,0,3);go(i,t0-.12,t0,x,y,18,0,2);go(i,t0+.3,t0+.5,x,y)}};
 if(cmd=='tic')return T;if(cmd=='fs'){const[ex,ey]=pone(B,0),H=alto(B.e[0].t);T[i]=[{a:-9,b:-9,x:ex-86,y:ey+2,z:84,k:0}];go(i,-.1,.5,ex-4,ey+2,H,26,7);go(i,.6,1,P(i)[0],P(i)[1],0,44);return T}
 if(i<2){if(cmd=='at'||cmd=='hab')golpe(i,habil(s.A.h[i],cmd,arg),g);if(cmd=='def'){go(i,.1,.4,P(i)[0]-8,P(i)[1])}if(cmd=='obj'){go(i,.1,.5,P(i)[0],P(i)[1],0,20,2);go(i,.55,1.2,P(i)[0],P(i)[1],0,0,2)}if(cmd=='huir')for(const j of[0,1])go(j,.5,1.3,-140,P(j)[1],0,0,5);
  if(cmd=='duo'&&arg&&arg<4){for(const j of[0,1]){const[x,y]=P(j);if(arg==2){go(j,.1+j*.15,.8,x+6,y,34,0,3);p.forEach((b,u)=>{if(b[1]&M(j)){go(j,b[0]-.3,b[0]-.1,x+6,y,30,0,3);go(j,b[0]-.05,b[0]+.12,x+16,y,44,0,1);for(let q=0;q<4;q++)prj.push({t:'papel',a:b[0]-.42,b:b[0],x0:170+q*50,y0:q%2?30:-6,z0:360,x1:214+q*42,y1:q%2?40:0,z1:14,k:0})}});go(j,tu+.35,tu+.7,x,y)}else{go(j,.1,.7,122+(j?-34:34),20,8,0,3);go(j,t0-.12,t0,122+(j?-30:30),20,22,0,2);go(j,t0+.3,t0+.8,x,y)}}return T}
  if(cmd=='duo'&&arg){const v=vivos(B),G_=v.includes(g)?g:v[0]??0,[ex,ey]=pone(B,G_),fx=ex-R(G_);for(const[t,m]of p){for(const j of[0,1]){if(!(m&M(j)))continue;if(m==3){go(j,t-.7,t-.4,200+j*30,ey+2,arg==5?170:90,0,2);go(j,t-.2,t,fx+20+j*26,ey+2,20,0,1);go(j,t+.05,t+.4,fx-40-j*30,ey+j*14,0,40);vuelve(j,t+.5)}else{go(j,t-.5,t-.16,fx-30-j*20,ey+(j?16:-8));go(j,t-.14,t,fx-4,ey+(j?8:0),0,14,1);go(j,t+.16,t+.36,fx-60-j*24,ey+(j?16:-8),0,18)}}}return T}
  if(cmd=='duo'){const[ex,ey]=pone(B,g),fx=ex-R(g),H=alto(B.e[g].t);for(const[j,t]of[[0,1.2],[1,1.75],[0,2.3]]){go(j,t-.7,t-.16,fx-26-j*26,ey+(j?16:-8));go(j,t-.14,t,fx-8,ey+(j?8:0),0,14,1);go(j,t+.08,t+.14,fx-8,ey+(j?8:0),0,0,6);go(j,t+.16,t+.4,fx-30-j*24,ey+(j?16:-8),0,18)}for(const j of[0,1]){go(j,2.7,3.05,ex-70+j*34,ey+2,175,0,2);go(j,3.1,3.3,ex-34+j*30,ey+2,185,0,2);go(j,3.34,3.6,ex-20+j*26,ey+2,H,0,1);go(j,3.62,4,fx-20-j*30,ey+j*14,0,44);vuelve(j,4.05)}}return T}
 const e=B.e[i-2],[x,y]=P(i);
 if(ENE[e.t].pa){const Q=ATQ[Object.keys(ATQ)[arg]]||ATQ.tajo,jt=p[0][3];/* quien se defiende se pone delante */if(Q==ATQ.embargo&&jt>=0&&B.gd[1-jt]&&s.A.h[1-jt].hp>0){go(1-jt,.1,.6,CASA[jt][0]+38,CASA[jt][1]+6);vuelve(1-jt,tu+.45)}const X=ENE[e.t].jf?62:52;if(Q.f=='apoyo'){go(i,.2,.55,x,y,0,26);go(i,.75,.9,x-6,y,0,0,1);go(i,1.2,1.4,x,y);return T}
  for(const b of p){const[t,m,,j]=b,y_=tipoN(b),hv=j<0?[0,1].filter(q=>m&M(q)):[j],rp=y_=='r';
   if(y_=='m'){go(i,t-1.1,t-.75,x+10,y,0,0,3);go(i,t-.7,t-.6,x-10,y,0,0,1);for(const q of hv){const[hx,hy]=P(q);for(let u=0;u<7;u++)prj.push({t:Q.p||'nieve',a:t-.75+u*.11,b:t-.3+u*.11,x0:x-36,y0:y,z0:50,x1:hx+4,y1:hy+(u%3-1)*7,z1:26+(u%2)*26,k:12})}go(i,t+.45,t+.6,x,y);continue}
   if(Q.f=='tiro'){const vz=rp?.5:.85;go(i,t-vz-.25,t-vz-.05,x+6,y,0,0,3);go(i,t-vz,t-vz+.1,x-10,y,0,0,1);for(const q of hv){const[hx,hy]=P(q),al=y_=='q';prj.push({t:Q.p||'piedra',a:t-vz,b:al?t+.22:t,x0:x-34,y0:y,z0:54,x1:al?hx-90:hx,y1:hy,z1:al?120:30,k:al?56:rp?16:52})}go(i,t-vz+.2,t-vz+.3,x,y);continue}
   if(Q.f=='pisa'){go(i,t-(rp?.5:.95),t-(rp?.4:.6),rp?170:x,y,0,0,3);go(i,t-(rp?.36:.5),t-.14,176,18,rp?70:130,0,3);go(i,t-.12,t,166,18,0,0,1);if(b==p.at(-1))go(i,t+.4,t+.95,x,y,0,40);continue}
   const[hx,hy]=P(hv[0]);if(Q.f=='salto'){go(i,t-(rp?.6:1.1),t-(rp?.4:.7),hx+70,hy+2,y_=='q'?120:92);go(i,t-.3,t,y_=='q'?hx-60:hx+12,hy+2,y_=='q'?100:34,0,1);go(i,t+.04,t+.24,hx+60,hy+2,86);if(b==p.at(-1))go(i,t+.3,t+.85,x,y);continue}
   /* corre */go(i,t-(rp?.42:.8),t-(rp?.26:.5),hx+X+50,hy+2,0,rp?0:10);go(i,t-(rp?.25:.46),t-.15,hx+X+(rp?52:60),hy+2,y_=='q'?26:0,0,3);if(y_=='q'){go(i,t-.12,t+.2,hx-66,hy+2,104,20,1);go(i,t+.24,t+.5,hx+X+60,hy+2,0,60)}else{go(i,t-.13,t,hx+X,hy+2,0,0,1);go(i,t+.08,t+.16,hx+X+18,hy+2)}if(b==p.at(-1))go(i,t+(y_=='q'?.55:.35),t+.95,x,y,0,50)}return T}
 const mv=ENE[e.t].mv;if(mv=='rueda'){let u=0;for(const[t,,,j]of p){const[hx,hy]=P(j);go(i,t-1.25+u*.1,t-.85,x+(u?0:12),y,0,0,3);go(i,t-.75,t+.3,hx-70,hy+2,0,0,4);go(i,t+.32,t+.75,x,y,0,120);u++}}
 if(mv=='espora'){const[hx,hy]=P(p[0][3]);go(i,.2,.55,x,y,0,30);go(i,.6,.7,x-6,y,0,0,3);prj.push({t:'virote',a:.7,b:t0,x0:x-16,y0:y,z0:44,x1:hx,y1:hy,z1:30,k:arg?210:110});go(i,.9,1.1,x,y)}

 if(mv=='pica')p.forEach(([t,,,j],u)=>{const[hx,hy]=P(j);go(i,t-1.15,t-.75,x-(u?60:24),y,96);go(i,t-.7,t-.45,x-(u?64:30),y,108,0,3);go(i,t-.36,t,hx+10,hy+2,34,0,1);go(i,t+.04,t+.26,hx-54,hy+2,86);if(u==p.length-1)go(i,t+.32,t+.85,x,y)});
 if((mv=='espantajo'||mv=='reina')&&arg){go(i,.3,.8,x,y,0,0,3);for(const[t,,,j]of p){const[hx,hy]=P(j);go(i,t-.95,t-.85,x-8,y,0,0,1);prj.push({t:mv=='reina'?'bomba':'cuchillo',a:t-.85,b:t,x0:x-30,y0:y,z0:60,x1:hx,y1:hy,z1:30,k:60});go(i,t-.5,t-.4,x,y)}}
 if(mv=='reina'&&!arg){go(i,.4,1.1,x,y,0,0,3);go(i,1.2,1.7,x,y,150);go(i,1.8,2.2,x-60,y,0,0,1);go(i,2.6,3,x,y,0,40)}
 if(mv=='cangrejo'){if(arg){go(i,.3,1.1,x+10,y,0,0,3);for(const j of[0,1]){const[hx,hy]=P(j);if(p[0][1]&M(j))prj.push({t:e.t=='tocho'?'piedra':'burbuja',a:1.2,b:t0,x0:x-40,y0:y,z0:50,x1:hx,y1:hy,z1:34,k:46})}}else{const[hx,hy]=P(p[0][3]);go(i,.2,.9,hx+96,hy+2);for(const[t]of p){go(i,t-.5,t-.3,hx+112,hy+2,0,0,3);go(i,t-.16,t,hx+58,hy+2,0,0,1);go(i,t+.1,t+.22,hx+92,hy+2)}go(i,tu+.4,tu+.95,x,y)}}
 if(mv=='ceniza'||mv=='navaja'){if(arg){go(i,.3,1,x+8,y,0,0,3);go(i,1.05,1.2,x-6,y,30,0,1);for(const j of[0,1])if(p[0][1]&M(j)){const[hx,hy]=P(j);prj.push({t:'cuchillo',a:1.2,b:t0,x0:x-30,y0:y,z0:60,x1:hx,y1:hy,z1:30,k:70})}go(i,1.5,1.7,x,y)}else{for(const[t,,,j]of p){const[hx,hy]=P(j);go(i,t-.56,t-.34,hx+112,hy+2,0,10);go(i,t-.32,t-.18,hx+118,hy+2,0,0,3);go(i,t-.13,t,hx+52,hy+2,0,0,1);go(i,t+.08,t+.16,hx+70,hy+2)}go(i,tu+.35,tu+.9,x,y,0,50)}}
 if(mv=='olvido'){if(arg==2){go(i,.4,1.1,x,y,0,0,3);go(i,1.2,1.7,x,y,120);go(i,1.85,2.2,x-70,y,0,0,1);go(i,2.7,3.1,x,y,0,30)}else for(const[t,,m,j]of p)for(const q of j<0?[0,1].filter(q=>p[0][1]&M(q)):[j]){const[hx,hy]=P(q);prj.push({t:arg?'bomba':'cuchillo',a:t-(arg?.9:1.05),b:t,x0:x-40,y0:y,z0:arg?100:150,x1:hx,y1:hy,z1:32,k:arg?50:120})}}
 if(mv=='embiste'||mv=='espantajo'&&!arg){const[hx,hy]=P(p[0][3]);go(i,.2,.5,hx+130,hy+2);go(i,.6,t0-.42,hx+146,hy+2,0,0,3);go(i,t0-.38,t0+.14,hx-14,hy+2,0,0,1);go(i,t0+.2,t0+.9,x,y,0,60)}
 if(mv=='caracol'){if(arg){go(i,.3,1.6,x+26,y,0,0,3);go(i,1.66,2.4,170,y);go(i,2.45,3.2,x,y)}else for(const[t,,,j]of p){const[hx,hy]=P(j);prj.push({t:'piedra',a:t-.95,b:t,x0:x-64,y0:y,z0:34,x1:hx,y1:hy,z1:18,k:26})}}
 return T}
const lerp=(a,b,k)=>a+(b-a)*k;
function POS(i){const T=trk[i];if(!T)return{x:0,y:0,z:0};const p=clk()-S_.t0;let j=T.length-1;while(j>0&&T[j].a>p)j--;const s=T[j],q=T[j-1]||s,k=s.b>s.a?cl((p-s.a)/(s.b-s.a),0,1):1;let x=lerp(q.x,s.x,k),y=lerp(q.y,s.y,k),z=lerp(q.z,s.z,k)+4*s.k*k*(1-k);const an=k<1&&!s.k&&!s.w&&Math.abs(q.x-s.x)>20;if(an)z+=Math.abs(Math.sin(p*18))*6;
 const h=hop[i];if(h){const u=(clk()-h)/.58;if(u>=1)hop[i]=null;else z+=4*62*u*(1-u)}return{x,y,z,w:s.w,k,an,at:x<q.x-1&&k<1}}

/* ---------- Ritmo de cada acción ---------- */
/* cuánto antes se ve venir: los rápidos avisan menos, y a quien está cegado, menos todavía */
const ciego=b=>b[2]==3&&!!S_?.B?.hs?.some((o,j)=>o.cie&&b[1]&M(j)&&mio(j)),avisoN=b=>(tipoN(b)=='r'?.6:tipoN(b)=='m'?1.25:.95)*(ciego(b)?.55:1);
const luces=(d,a=.95)=>d>.76*a?0:d>.5*a?1:d>.25*a?2:3;// tres luces que se encienden antes del momento de pulsar
const pulsa=b=>solo?b[1]:b[1]&M(me),mia=()=>S_?.p?S_.p.findIndex((b,i)=>pulsa(b)&&[0,1].some(j=>pulsa(b)&M(j)&&G[j][i]==null)):-1;
function pon(i,g){for(const j of[0,1])if(pulsa(S_.p[i])&M(j))G[j][i]=g;if(!solo)pub({res:{q:S_.q,g:Array.from({length:S_.p.length},(_,j)=>G[me][j]??null)}})}
function juzga(i,g,tarde){const b=S_.p[i],lg=lugar(b);sello={x:lg[0],y:lg[1],r:lg[2],g,t:raw()};pon(i,g);const h=POS(b[1]==2?1:0),y=h.y-h.z-118;if(b[2]==3){if(g==2)sfx.perf();else if(g)sfx.good();return}if(g==2)sfx.perf();else if(g){sfx.good();pop('Bien',h.x,y,'#fff6e2')}else pop(tarde?'Tarde':'Pronto',h.x,y,'#ffd3c4')}
/* Margen propio: cada cual tiene el de su amuleto */
const margen=()=>S_?.A.h.some((h,i)=>mio(i)&&tiene(h,'vista'))?1.35:1;
let man=null;/* {i, t}: se está manteniendo pulsado para aguantar el golpe i */
function press(){wake();if(!S_||S_.ph!='do'&&S_.ph!='win')return;const p=clk()-S_.t0,i=mia(),b=S_.p[i],d=b?p-b[0]:-9,y=tipoN(b),mg=margen();
 if(y=='m'&&d>-1.6){man={i,t:p};sfx.good();return}
 if(y=='q'){if(d>-.62){for(const j of[0,1])if(pulsa(b)&M(j)&&!hop[j]){hop[j]=clk();sfx.jump()}const h=POS(b[1]==2?1:0);pop('¡Quieto!',h.x,h.y-118,'#ffd3c4');juzga(i,0)}return}
 if(b?.[2]==3&&d>-.7)for(const j of[0,1])if(pulsa(b)&M(j)&&!hop[j]){hop[j]=clk();sfx.jump()}
 if(!b||d<-.36*mg)return;/* demasiado pronto: no cuenta como fallo */juzga(i,Math.abs(d)<=PERF*mg?2:Math.abs(d)<=WIN*mg?1:0)}
/* soltar antes de tiempo deshace el bloqueo */
function suelta(){if(man&&S_?.p&&clk()-S_.t0<(S_.p[man.i]?.[0]??0))man=null}
function ritmo(p){const o=1-me;if(!solo&&rem.res?.q===S_.q&&Array.isArray(rem.res.g))rem.res.g.slice(0,20).forEach((g,i)=>{const b=S_.p[i];if(b&&b[1]&M(o)&&G[o][i]==null&&g!=null){G[o][i]=int(g,0,2,0);if(b[2]==3&&g)hop[o]=clk()}});
 const i=mia(),b=S_.p[i],y=tipoN(b);if(b&&y=='q'){if(p>b[0]+.06)juzga(i,2)}else if(b&&y=='m'){if(man?.i==i&&p>=b[0]){const v=b[0]-man.t;man=null;juzga(i,v>=.22&&v<=1.5?2:1)}else if(p>b[0]+.14)juzga(i,0,1)}else if(b){if(p>b[0]+WIN*margen())juzga(i,0,1);const lu=luces(b[0]-p,avisoN(b));if(sil!=i*10+lu&&lu){sil=i*10+lu;tone([0,392,494,587][lu],.09,'triangle',.07)}}
 if(p>S_.end+4)S_.p.forEach((b,i)=>{if(b[1]&M(o)&&G[o][i]==null)G[o][i]=0});
 contactos(p);
 while(ix<S_.p.length){const b=S_.p[ix];if(p<b[0]||[0,1].some(j=>b[1]&M(j)&&G[j][ix]==null))break;muestra(aplica(L,L.p[ix],[G[0][ix]??0,G[1][ix]??0]),b);ix++}
 return p>S_.end&&ix>=S_.p.length}
