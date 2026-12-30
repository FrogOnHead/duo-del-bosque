/* ================= COMBATE POR TURNOS =================
   Nota: [t, quién pulsa (1, 2, 3 = los dos, 0 = nadie), tipo, objetivo, fuerza, efectos]
   tipos: 1 golpe a enemigo · 2 curar · 3 golpe a héroe · 4 muralla · 5 objeto · 6 defender · 7 huir · 8 remate dúo · 9 celebración
   efectos: 1 ignora coraza · 2 aturde · 4 devuelve magia · 8 cura al equipo */
let WIN=.24,PERF=.1;const facil=v=>{[WIN,PERF]=v?[.36,.16]:[.24,.1]},CASA=[[112,-12],[56,42]],PUESTOS=[[],[[292,14]],[[246,-12],[326,40]],[[232,-14],[290,42],[350,-6]]];
let G=[[],[]],ix=0,im_=0,zas=0,trk=[],prj=[],hop=[null,null],sil=-1;
const vivos=B=>B.e.map((e,i)=>i).filter(i=>B.e[i].hp>0),pone=(B,i)=>PUESTOS[B.e.length][i];
function empieza(id,fs,x,quien=0){const E=ZONAS[S_.A.z].en.find(e=>e.id==id);if(!E||S_.A.dead.includes(id))return;const B={id,x:Math.round(x)||E.x,e:E.g.map(t=>({t,hp:vidaE(t,S_.A.z),mh:vidaE(t,S_.A.z),at:danoE(t,S_.A.z),x:0})),jf:E.g.some(t=>ENE[t].jf)?1:0,q:[],en:0,r:1,gd:[0,0],sh:0,lh:[-1,-1],hu:0,fs:fs?1:0};if(!fs)return next(S_,{ph:'cmd',B});/* el salto encima se ve: es una acción más */next(S_,{ph:'do',B,ac:[quien,'fs',0,0],p:[[.5,0,10,-1,2,1]],end:1.35})}
// Órdenes de los dos -> cola de acciones
function ordena(c){const s=clon(S_),B=s.B;B.q=c[0]?.[0]=='duo'?[[0,'duo',0,c[0][2]]]:[0,1].filter(i=>c[i]).map(i=>[i,...c[i]]).sort((a,b)=>(b[1]=='def')-(a[1]=='def'));B.en=0;sigue(s)}
function sigue(s){const B=s.B,A=s.A,al=vivos(B);if(B.hu){for(const h of A.h)h.hp=Math.max(1,h.hp);return next(s,{ph:'w',gr:1})}
 if(!al.length){const xp=B.e.reduce((a,e)=>a+ENE[e.t].xp,0),co=B.e.reduce((a,e)=>a+ENE[e.t].co,0),jefe=B.id=='jefe',Zf=ZONAS[A.z].en.find(e=>e.id==B.id)?.fl;if(Zf)A.fl[Zf]=1;if(B.id!='pr')A.dead.push(B.id);A.co+=co;if(jefe)A.fl.jefe=1;const sub=[0,0],/* un oficio que va por detrás del mejor aprende el doble de rápido */dob=A.h.map(h=>h.lv<topeDe(h)?2:1);A.h.forEach((h,i)=>{h.hp=Math.max(1,h.hp);h.xp+=xp*dob[i];while(h.lv<TOPE&&h.xp>=falta(h.lv)){h.xp-=falta(h.lv);h.lv++;h.up++;sub[i]++;h.hp=MH(h);h.pm=MP(h)}if(h.lv>=TOPE)h.xp=0});return next(s,{ph:'win',p:[[2,3,9,0,0,0]],end:3,gan:[xp,co,...sub,...dob],fin:jefe?1:B.id=='olv'?2:0,casc:Zf||0})}
 if(A.h.every(h=>h.hp<=0))return next(s,{ph:'lose'});
 if(s.ac?.[1]=='fs')return next(s,{ph:'cmd'});
 while(B.q.length){const a=B.q.shift(),i=a[0];if(i<2){if(A.h[i].hp<=0)continue;if(a[1]=='duo'&&A.h.some(h=>h.hp<=0))continue;if(a[1]!='obj'&&!(B.e[a[3]]?.hp>0))a[3]=al[0]}else{const e=B.e[i-2];if(e.hp<=0)continue;if(e.x){e.x=0;continue}}const pl=planea(s,a);if(pl)return next(s,{ph:'do',ac:a,...pl})}
 if(!B.en){B.en=1;B.q=al.map(i=>[i+2,'e',0,0]);return sigue(s)}
 B.en=0;B.gd=[0,0];B.sh=Math.max(0,B.sh-1);B.lh=[-1,-1];B.r++;next(s,{ph:'cmd'})}
const habil=(h,cmd,arg)=>cmd=='at'?OFICIO[h.j].b:OFICIO[h.j].h[arg];
function planea(s,a){const[i,cmd,arg,g]=a,A=s.A,B=s.B,fin=p=>({p,end:p.at(-1)[0]+1.05});
 if(i<2){const h=A.h[i];
  if(cmd=='def')return fin([[.4,0,6,i,0,0]]);if(cmd=='huir')return B.jf?null:fin([[.8,0,7,i,0,0]]);
  if(cmd=='obj'){const q=['ga','zu','pl'][arg];if(!(A.it[q]>0)||!A.h[g])return null;A.it[q]--;return fin([[.8,0,5,g,arg,0]])}
  if(cmd=='duo'){if(A.du<100)return null;A.du=0;const J=A.h.map(h=>h.j),n=j=>J.filter(x=>x==j).length,to=n(3)?-1:g;return fin([[1.2,1,1,g,1,1],[1.75,2,1,g,1,1],[2.3,1,1,g,1,1],[3.6,3,8,to,4+n(0)*3,1|(n(1)?2:0)|(n(2)?8:0)]])}
  const k=habil(h,cmd,arg);if(!k||cmd=='hab'&&(h.pm<k.c||h.lv<k.lv))return null;if(cmd=='hab')h.pm-=k.c;return fin(k.ts.map(t=>[t,M(i),k.k||1,k.all||k.tg?-1:g,k.p,k.fl||0]))}
 const e=B.e[i-2],E=ENE[e.t],hv=[0,1].filter(j=>A.h[j].hp>0),uno=()=>hv[Math.random()*hv.length|0],mk=hv.reduce((m,j)=>m|M(j),0);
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
// Aplica una nota: igual en los dos móviles
function aplica(L,b,gr){const[t,w,k,g,pw,fl]=b,A=L.A,B=L.B,ev=[],i=L.ac?.[0],hs=[0,1].filter(j=>w&M(j)),n=hs.length?Math.min(...hs.map(j=>gr[j])):1;
 const da=(e,d)=>{const E=B.e[e];if(E.hp<=0)return;d=Math.max(1,d-(fl&1?0:ENE[E.t].df));E.hp=Math.max(0,E.hp-d);ev.push(['dano',e,d,n]);if(fl&2&&n&&!ENE[E.t].jf&&E.hp>0){E.x=1;ev.push(['atur',e])}},sube=(j,v)=>{const h=A.h[j];if(h.hp<=0)return;const q=Math.min(MH(h)-h.hp,v);h.hp+=q;ev.push(['cura',j,q])};
 const En=v=>A.du=Math.min(100,A.du+v);
 if(k==1){const h=A.h[w==2?1:0];let d=AT(h)+pw+n;if(L.ac[1]!='duo'){En([3,8,13][n]);if(g>=0&&B.lh[1-i]==g){d+=2;ev.push(['equipo',g])}if(g>=0&&b==L.p.at(-1))B.lh[i]=g}for(const e of g<0?vivos(B):[g])da(e,d);ev.push(['nota',n,i])}
 if(k==8){const d=AT(A.h[0])+AT(A.h[1])+pw+n*2;for(const e of g<0?vivos(B):[g])da(e,d);if(fl&8)for(const j of[0,1])sube(j,5);ev.push(['boom',n],['nota',n,0])}
 if(k==2){for(const j of[0,1]){sube(j,pw+n*2);if(fl&4&&A.h[j].hp>0)A.h[j].pm=Math.min(MP(A.h[j]),A.h[j].pm+2)}En(4+n*3);ev.push(['nota',n,i])}
 if(k==4){B.sh=2+n;ev.push(['muro'],['nota',n,i])}
 if(k==5){const h=A.h[g];if(pw==0)sube(g,8);if(pw==1){h.pm=Math.min(MP(h),h.pm+6);ev.push(['magia',g])}if(pw==2){if(h.hp<=0){h.hp=Math.ceil(MH(h)/2);ev.push(['revive',g])}else sube(g,8)}}
 if(k==6){B.gd[g]=1;const h=A.h[g];h.pm=Math.min(MP(h),h.pm+1);En(8);ev.push(['guardia',g])}
 if(k==7){B.hu=1;ev.push(['huye'])}
 if(k==3)for(const j of g<0?hs:[g]){const h=A.h[j],q=gr[j];if(h.hp<=0)continue;let d=Math.max(1,pw-DF(h));if(q==2)d=0;else{if(q)d=Math.floor(d/2);if(B.sh)d=Math.ceil(d/2);if(B.gd[j])d=Math.max(0,d-2)}h.hp=Math.max(0,h.hp-d);En([2,6,11][q]);ev.push(['golpe',j,d,q])}
 if(k==10)for(const e of vivos(B))da(e,pw);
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
 if(cmd=='fs'){const[ex,ey]=pone(B,0),H=alto(B.e[0].t);T[i]=[{a:-9,b:-9,x:ex-86,y:ey+2,z:84,k:0}];go(i,-.1,.5,ex-4,ey+2,H,26,7);go(i,.6,1,P(i)[0],P(i)[1],0,44);return T}
 if(i<2){if(cmd=='at'||cmd=='hab')golpe(i,habil(s.A.h[i],cmd,arg),g);if(cmd=='def'){go(i,.1,.4,P(i)[0]-8,P(i)[1])}if(cmd=='obj'){go(i,.1,.5,P(i)[0],P(i)[1],0,20,2);go(i,.55,1.2,P(i)[0],P(i)[1],0,0,2)}if(cmd=='huir')for(const j of[0,1])go(j,.5,1.3,-140,P(j)[1],0,0,5);
  if(cmd=='duo'){const[ex,ey]=pone(B,g),fx=ex-R(g),H=alto(B.e[g].t);for(const[j,t]of[[0,1.2],[1,1.75],[0,2.3]]){go(j,t-.7,t-.16,fx-26-j*26,ey+(j?16:-8));go(j,t-.14,t,fx-8,ey+(j?8:0),0,14,1);go(j,t+.08,t+.14,fx-8,ey+(j?8:0),0,0,6);go(j,t+.16,t+.4,fx-30-j*24,ey+(j?16:-8),0,18)}for(const j of[0,1]){go(j,2.7,3.05,ex-70+j*34,ey+2,175,0,2);go(j,3.1,3.3,ex-34+j*30,ey+2,185,0,2);go(j,3.34,3.6,ex-20+j*26,ey+2,H,0,1);go(j,3.62,4,fx-20-j*30,ey+j*14,0,44);vuelve(j,4.05)}}return T}
 const e=B.e[i-2],[x,y]=P(i);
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
const luces=d=>d>.72?0:d>.48?1:d>.24?2:3;// tres luces que se encienden antes del momento de pulsar
const pulsa=b=>solo?b[1]:b[1]&M(me),mia=()=>S_?.p?S_.p.findIndex((b,i)=>pulsa(b)&&[0,1].some(j=>pulsa(b)&M(j)&&G[j][i]==null)):-1;
function pon(i,g){for(const j of[0,1])if(pulsa(S_.p[i])&M(j))G[j][i]=g;if(!solo)pub({res:{q:S_.q,g:Array.from({length:S_.p.length},(_,j)=>G[me][j]??null)}})}
function juzga(i,g,tarde){const b=S_.p[i],lg=lugar(b);sello={x:lg[0],y:lg[1],r:lg[2],g,t:raw()};pon(i,g);const h=POS(b[1]==2?1:0),y=h.y-h.z-118;if(b[2]==3){if(g==2)sfx.perf();else if(g)sfx.good();return}if(g==2)sfx.perf();else if(g){sfx.good();pop('Bien',h.x,y,'#fff6e2')}else pop(tarde?'Tarde':'Pronto',h.x,y,'#ffd3c4')}
function press(){wake();if(!S_||S_.ph!='do'&&S_.ph!='win')return;const p=clk()-S_.t0,i=mia(),b=S_.p[i],d=b?p-b[0]:-9;
 if(b?.[2]==3&&d>-.7)for(const j of[0,1])if(pulsa(b)&M(j)&&!hop[j]){hop[j]=clk();sfx.jump()}
 if(!b||d<-.36)return;/* demasiado pronto: no cuenta como fallo */juzga(i,Math.abs(d)<=PERF?2:Math.abs(d)<=WIN?1:0)}
function ritmo(p){const o=1-me;if(!solo&&rem.res?.q===S_.q&&Array.isArray(rem.res.g))rem.res.g.slice(0,20).forEach((g,i)=>{const b=S_.p[i];if(b&&b[1]&M(o)&&G[o][i]==null&&g!=null){G[o][i]=int(g,0,2,0);if(b[2]==3&&g)hop[o]=clk()}});
 const i=mia(),b=S_.p[i];if(b){if(p>b[0]+WIN)juzga(i,0,1);const lu=luces(b[0]-p);if(sil!=i*10+lu&&lu){sil=i*10+lu;tone([0,392,494,587][lu],.09,'triangle',.07)}}
 if(p>S_.end+4)S_.p.forEach((b,i)=>{if(b[1]&M(o)&&G[o][i]==null)G[o][i]=0});
 contactos(p);
 while(ix<S_.p.length){const b=S_.p[ix];if(p<b[0]||[0,1].some(j=>b[1]&M(j)&&G[j][ix]==null))break;muestra(aplica(L,L.p[ix],[G[0][ix]??0,G[1][ix]??0]),b);ix++}
 return p>S_.end&&ix>=S_.p.length}
