/* ================= DIBUJO DE MUNDO Y COMBATE ================= */
let fx=[],shake=0,flash=-9,dolor=[-9,-9],toque=[],estalla=null,camx=200,cerca=null,W=[],zk='';
const NOW=()=>clk()%1e5,fr=(s,o)=>{const t=NOW()+o;return calm?s.c:t%3.7<.13?s.pose('bl'):s.fr[Math.floor(t*s.fr.length/2.4)%s.fr.length]};
const shd=(x,y,a)=>{c.fillStyle='rgba(20,50,70,.28)';c.beginPath();c.ellipse(x+5,GY+y+1,Math.max(6,a),Math.max(2,a*.24),0,0,7);c.fill()};
function put(im,s,x,y,k,sx=1,sy=1,rot=0,py=0){c.save();c.translate(x,GY+y-py);c.rotate(rot);c.scale(sx,sy);const w=im.width/D;c.drawImage(im,-w*k/2,-(s.h-10)*k+py,w*k,s.h*k);c.restore()}
function txt(t,x,y,f,z,o='#17333f'){c.font=`700 ${z}px Mali,sans-serif`;c.textAlign='center';c.lineWidth=z*.28;c.lineJoin='round';c.strokeStyle=o;c.strokeText(t,x,y);c.fillStyle=f;c.fillText(t,x,y)}
function star(x,y,r,n,f,rot=0){c.fillStyle=f;c.beginPath();for(let i=0;i<n*2;i++){const a=i/n*Math.PI+rot,q=i%2?r*.5:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.fill()}
const pop=(t,x,y,f='#fff',big=0)=>{const n=clk();while(fx.some(o=>o.t!=null&&n-o.s<.6&&Math.abs(o.y-y)<24&&Math.abs(o.x-x)<70))y-=26;fx.push({t,x:cl(x,46-OX,354+OX),y,f,big,s:n,d:1.1})};
const bits=(x,y,cs,n=12,v=1)=>{for(let i=0;i<n;i++)fx.push({x,y,u:rn(-130,130)*v,v:rn(-160,40)*v,f:cs[i%cs.length],s:clk(),d:.75})};
const PAPEL=['#fff6e2','#ef7f5a','#f8e06a','#8fd06f','#7fb3e0'];

/* Expresiones pasajeras y pequeños efectos de golpe. Los gestos cambian a saltos, como recortes de papel */
let emo=[null,null],emoE=[],barra=[],golpeZ=0,fund=-9;const pas=(t,n=10)=>Math.floor(t*n)/n;
const cara=(i,p,d=.6)=>emo[i]={p,t:clk()+d},caraE=(i,p,d=.6)=>emoE[i]={p,t:clk()+d},de=e=>e&&e.t>clk()?e.p:'';
const puf=(x,y,n=5)=>{if(!calm)for(let i=0;i<n;i++)fx.push({x:x+rn(-8,8),y:y-3,u:rn(-46,46),v:rn(-34,-6),r:rn(5,10),f:i%2?'#fff6e2':'#e8dcb8',s:clk(),d:.42})};
const marcha=(s,t)=>s.pose('a'+Math.floor(t*9)%4);
/* Entrar o salir de un sitio: un fundido corto. Entre turnos no hay nada */
function fundido(){const a=1-(raw()-fund)/.3;if(a<=0)return;c.setTransform(1,0,0,1,0,0);c.fillStyle=`rgba(255,246,226,${Math.min(1,a)})`;c.fillRect(0,0,cv.width,cv.height)}
/* El arma llega: se ve el golpe en ese mismo instante. El número sale al resolver la pulsación */
function contactos(p){const P_=S_.p;while(zas<P_.length&&p>=P_[zas][0]-.09){if([1,8,10].includes(P_[zas][2]))sfx.zas();zas++}
 while(im_<P_.length&&p>=P_[im_][0]){const[,,k,g]=P_[im_++];if(![1,8,10].includes(k))continue;const v=vivos(L.B);for(const e of g<0?v:v.includes(g)?[g]:[]){const q=POS(e+2),H=ENE[L.B.e[e].t].alt||44;toque[e]={t:clk(),c:0};caraE(e,'dolor',.55);estalla={t:clk(),x:q.x-20,y:q.y-H*.6,g:.26};puf(q.x+10,q.y,3)}sfx.hit();golpeZ=clk();shake=Math.max(shake,3)}}

function base_(z,cam){const f=fondo(z),V=400+2*OX,Z=ZONAS[z];c.setTransform(S,0,0,S,0,0);const fxo=(cam-V/2)*(f.wf-V)/Math.max(1,Z.w-V);c.drawImage(f.far,fxo*f.k,0,V*f.k,f.far.height,0,0,V,GY+4);c.drawImage(f.gr,(cam-V/2)*f.k,0,V*f.k,f.gr.height,0,GY-70,V,HH-GY+70);c.setTransform(S,0,0,S,(OX+200-cam+(calm?0:rn(-shake,shake)*.4))*S,0)}
const pr1=(t,v,x,y,l,o=0)=>{const q=prop(t,v);l.push([y+o,()=>c.drawImage(q.c,x-q.w/2,GY+y-(q.h-10),q.w,q.h)])};
const eX=e=>e.x+Math.sin(clk()*.55+e.x)*e.r,camZ=(x,z)=>{const h=200+OX;return cl(x,h,Math.max(h,ZONAS[z].w-h))};

/* Lo que cae: nieve, ascuas o lluvia, con el reloj y sin guardar nada */
function clima(Z,cx){const k=Z.cae;if(!k||calm)return;const t=NOW(),A_=440+2*OX,x0=cx-220-OX;c.lineCap='round';for(let i=0;i<(k=='lluvia'?46:26);i++){const s=(i*73.13)%1,v=k=='lluvia'?620:k=='nieve'?34+i%5*9:-(22+i%6*8),y=(((i*97.3+t*v)%HH)+HH)%HH,x=x0+((((i*131.7+t*(k=='lluvia'?-90:k=='nieve'?-16:12)-cx*(.3+i%4*.12))%A_)+A_)%A_)+(k=='lluvia'?0:Math.sin(t*1.4+i)*9);if(k=='lluvia'){c.strokeStyle='rgba(225,238,246,.42)';c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y+17);c.stroke()}else{c.fillStyle=k=='nieve'?'rgba(255,255,255,.82)':i%2?'rgba(255,176,74,.85)':'rgba(255,110,60,.75)';c.beginPath();c.arc(x,y,k=='nieve'?1.8+i%3:1.3+i%3*.7,0,7);c.fill()}}}
function dibMundo(){const A=S_.A,Z=ZONAS[A.z],w=W[lider]||{x:0};camx+=(camZ(w.x+(w.f||0)*26,A.z)-camx)*.12;if(Math.abs(camx-w.x)>500)camx=camZ(w.x,A.z);const cam=camZ(camx,A.z);base_(A.z,cam);const l=[],ve=(x,m=140)=>Math.abs(x-cam)<200+OX+m,now=clk();
 for(const[t,x,y,v]of Z.pr)if(ve(x))pr1(t,v||0,x,y,l);
 Z.mo.forEach(([x,y],i)=>{if(!(A.cg>>i&1)&&!cogidas.has(i)&&ve(x,20)){const q=prop('moneda'),s=Math.abs(Math.cos(now*3+i*.5))*.8+.2;l.push([y,()=>{shd(x,y,8);c.drawImage(q.c,x-q.w/2*s,GY+y-q.h-Math.sin(now*4+i)*2,q.w*s,q.h)}])}});
 for(const[x,y]of Z.pl||[])pr1('placa',W.some(h=>sobre(h,x,y))||A.fl[Z.plf||'puerta']?1:0,x,y,l,-60);
 if(Z.gt&&!A.fl[Z.gt[1]])for(const y of[-10,24,62])pr1(Z.gt[2],0,Z.gt[0]+(y==24?14:0),y,l);
 if(A.z=='colina'&&ve(250)){const q=prop('aspas');l.push([-39.500,()=>{c.save();c.translate(250,GY-232);c.rotate(calm?0:pas(now,12)*(A.fl.c1?.5:1.4));c.drawImage(q.c,-q.w/2,-(q.h-10)+110,q.w,q.h);c.restore()}])}
 for(const o of Z.ob){if(!esta(o,A)||!ve(o.x))continue;if(o.t=='n'){const s=bicho(o.s),d=Math.abs(w.x-o.x)<150&&w.x<o.x?-1:1;l.push([o.y,()=>{shd(o.x,o.y,24);const ha=dl?.o==o&&!calm?pas(now,8)*8%2:0;put(ha?s.pose('feliz'):fr(s,o.x),s,o.x,o.y,.85,d,1+ha*.04,ha*.03)}])}else pr1(o.t=='k'?'cofre':o.s,o.t=='k'?A.fl[o.id]?1:0:o.t=='p'?o.v0&&!A.fl[o.si]?1:0:o.v||0,o.x,o.y,l,o.t=='p'?-8:0);if(o.t=='i'||o.t=='r'||o.t=='b'&&(A.sec||0)>o.i){const Y=GY+o.y-(o.t=='b'?92:66);l.push([o.y+1,()=>star(o.x,Y+Math.sin(now*4)*3,9,5,'#f8e06a',now)])}
  if(o==cerca)l.push([500,()=>{const y=GY+o.y-(o.t=='n'?Math.max(112,cima_(o.s)*.85+26):80)+Math.sin(now*5)*3;c.fillStyle='#fff6e2';c.beginPath();c.arc(o.x,y,15,0,7);c.fill();c.beginPath();c.moveTo(o.x-6,y+12);c.lineTo(o.x+6,y+12);c.lineTo(o.x,y+22);c.fill();for(const d of[-6,0,6]){c.fillStyle='#b8483c';c.beginPath();c.arc(o.x+d,y,2.4,0,7);c.fill()}}])}
 for(const e of Z.en){if(A.dead.includes(e.id)||e.no&&A.fl[e.no]||e.si&&!A.fl[e.si]||e.fl&&A.fl[e.fl]||e.id=='pr'&&A.fl.c1)continue;const x=eX(e),d=Math.cos(now*.55+e.x)>0&&e.r?-1:1;if(ve(x,200))e.g.forEach((t,i)=>{const s=bicho(t),X=x+i*36*d,y=e.y-i*7;l.push([y,()=>{shd(X,y,s.w*.24);put(fr(s,i),s,X,y-(e.r?Math.abs(Math.sin(now*6+i))*5:0),.84,d)}]);})}
 W.forEach((h,i)=>{if(!h.ok)return;const H=A.h[i],s=figura(H),tm=now+i*.17,b=h.mv?Math.floor(tm*9)%2:0,air=h.z>4,qi=now-(h.cae||-9),ap=qi<.16?1-qi/.16:0,ocio=!h.mv&&(now+i*2.6)%6<.7,E=de(emo[i]),im=E?s.pose(E):air?s.pose('salto'):h.mv&&!calm?marcha(s,tm):H.hp<=MH(H)*.3?s.pose('debil'):ocio&&!calm?s.pose('feliz'):fr(s,i*1.3);if(gracia>now&&now*10%2<.7)return;l.push([h.y+(i==lider?.1:0),()=>{shd(h.x,h.y,23-h.z*.08);if(!solo&&i==me||solo&&i==lider){c.strokeStyle='#f8e06a';c.lineWidth=2.500;c.beginPath();c.ellipse(h.x,GY+h.y,26,7,0,0,7);c.stroke()}put(im,s,h.x,h.y-h.z-b*4,.85,(Math.abs(h.fx)<.08?.08:h.fx)*(1+ap*.16-(air?.05:0)),1-ap*.2+(air?.06:0),h.mv&&!calm?(b?.05:-.04)*h.f:0);if(!solo&&i!=me)txt(H.n,h.x,GY+h.y-h.z-104,'#fff6e2',13)}])});
 if(!solo&&W[1-me]?.ok){const o=W[1-me];if(!ve(o.x,-20))l.push([501,()=>{const d=o.x>cam?1:-1,X=cam+d*(176+OX);star(X,GY-20,17,3,'#f8e06a',d>0?0:Math.PI);txt(A.h[1-me].n,X-d*22,GY-46,'#fff6e2',13)}])}
 l.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]());
 if(Z.osc){const X=w.x,Y=GY+w.y-50,q=c.createRadialGradient(X,Y,60,X,Y,250);q.addColorStop(0,'rgba(20,12,46,0)');q.addColorStop(.55,'rgba(20,12,46,.42)');q.addColorStop(1,'rgba(20,12,46,.86)');c.fillStyle=q;c.fillRect(cam-220-OX,-10,440+2*OX,HH+20)}
 clima(Z,cam);particulas()}

const COLP={rayo:'#ffe98a',espora:'#c9a5ee',moco:'#c4d45c',paja:'#e8c25a',burbuja:'#a9dcec',piedra:'#a9a2b8',humo:'#d9d4dc',nieve:'#e8f4fb',llama:'#ff9a4a',veneno:'#8fd06f',tinta:'#3a3560',plata:'#dfe6ee',mascara:'#f4eee2'};
const E_t=e=>e.t;
/* altura de verdad de un dibujo, con su gorro y todo: la flecha va siempre por encima */
const cimaB={},cima_=t=>{if(cimaB[t])return cimaB[t];const s=bicho(t),q=s.fr[0],d=q.getContext('2d').getImageData(0,0,q.width,q.height).data;let i=3;while(i<d.length&&d[i]<150)i+=4;return cimaB[t]=s.h-10-(i/4/q.width|0)*s.h/q.height};
function dibCombate(){const s=S_,A=L.A,B=L.B,now=clk(),p=now-s.t0,cam=camZ(B.x+60,A.z),l=[],X0=cam-200,m=calm?0:1;base_(A.z,cam);for(const[t,x,y,v]of ZONAS[A.z].pr)if(y<0&&Math.abs(x-cam)<330+OX)pr1(t,v||0,x,y,l,-200);l.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]());l.length=0;
 c.fillStyle='rgba(255,250,215,.16)';c.fillRect(X0-OX,0,400+2*OX,HH);c.translate(X0,0);
 // enemigos
 B.e.forEach((e,i)=>{const E=ENE[e.t],q=POS(i+2),cae=e.hp<=0?now-(toque[i]?.c||now-9):0;if(e.hp<=0&&cae>.7)return;const t=now-(toque[i]?.t??-9),j=t<.3?Math.sin(now*70)*5*m:0,s=bicho(e.t),act=s_ac(i+2),gp=t<.34?1-pas(t,14)/.34:0,at_=s.pose&&S_.ph=='do'&&S_.ac[0]<2?S_.p.find(b=>[1,8].includes(b[2])&&(b[3]==i||b[3]<0)&&b[0]>p&&b[0]-p<.55):0,ce=e.hp<=0?'dolor':de(emoE[i])||(at_?'susto':'');barra[i]=barra[i]==null||barra[i]<e.hp?e.hp:t>.45?Math.max(e.hp,barra[i]-e.mh*.012):barra[i];l.push([q.y,()=>{shd(q.x,q.y,E.r*1.05-q.z*.05);const pre=q.w==3&&act,rot=q.w==4?-(now*12)%6.28:cae?cae*2.2:0;c.globalAlpha=cae?1-cae/.7:1;put(ce?s.pose(ce):fr(s,i*1.7),s,q.x+j+gp*(E.jf?8:20)*m+(cae?cae*90:0)+(pre?(Math.floor(now*20)%2?2:-2)*m:0),q.y-q.z-(cae?170*cae*(1-cae*1.2):0),E.k,pre?1.1:1-gp*.16,pre?.86:1+gp*.1,rot,q.w==4?26:0);c.globalAlpha=1;
   if(e.x)for(let k=0;k<3;k++)star(q.x+Math.cos(now*3+k*2.1)*24,GY+q.y-s.h*.8+Math.sin(now*3+k*2.1)*6,6,5,'#f8e06a',now);
   if(e.hp>0){const y=GY+q.y+13,w=E.jf?96:46;c.fillStyle='#143743d0';c.beginPath();c.roundRect(q.x-w/2-2,y-2,w+4,10,5);c.fill();c.fillStyle='#fff6e2';c.beginPath();c.roundRect(q.x-w/2,y,Math.max(4,w*barra[i]/e.mh),6,3);c.fill();c.fillStyle='#ef6a5a';c.beginPath();c.roundRect(q.x-w/2,y,Math.max(4,w*e.hp/e.mh),6,3);c.fill()}
   if(e.hp>0){const L_=[...Object.keys(e.st),...(e.es>0?['escudo']:[])];estados(L_,q.x,GY+q.y+31,e.es>0?e.es:0);if(ENE[E_t(e)].ra=='polvora'&&(e.ro||0)>1)star(q.x-20,GY+q.y-q.z-s.h*.62,7+Math.sin(now*24)*3,5,'#ffb04a',now*8)}
   if(e.hp>0&&S_.ph!='win'){/* lo que pide el jefe */const t_=e.gu?'EN GUARDIA':e.ca>0?`Caldera: ${Math.ceil(e.ca)}`:e.du?S_.A.h.some(h=>h.hp<=0)?'¡Va con todo!':'¡A por los dos!':'',Y=GY+q.y+66;if(t_&&S_.ph=='cmd'||e.ca>0&&S_.ph=='do')txt(t_,Math.min(q.x,330+OX),Y,e.gu?'#9fd4f5':'#ffb04a',19);if(e.gu){c.strokeStyle='#9fd4f5';c.lineWidth=5;c.globalAlpha=.55+Math.sin(now*5)*.2;c.beginPath();c.arc(q.x-6,GY+q.y-E.r*.9,E.r+12,1.9,4.4);c.stroke();c.globalAlpha=1}}
   if(apunta(i)){const y=Math.max(8,GY+q.y-Math.max(82,cima_(e.t)*E.k+26))+Math.sin(now*6)*4;c.fillStyle='#17333f';c.beginPath();c.moveTo(q.x-16,y-4);c.lineTo(q.x+16,y-4);c.lineTo(q.x,y+18);c.fill();c.fillStyle='#f8e06a';c.beginPath();c.moveTo(q.x-10,y);c.lineTo(q.x+10,y);c.lineTo(q.x,y+13);c.fill()}}])});
 // héroes
 for(const i of[0,1]){const H=A.h[i],a=figura(H),q=POS(i),ko=H.hp<=0,ow=now-dolor[i]<.45,b=s.p[mia()],mio_=mio(i),fz=q.w==5?-1:s.ph=='win'?(i?1:-1)*-1:q.at&&!q.w?-1:1;
  l.push([q.y+(q.z>40?50:0)+(i==me?.1:0),()=>{shd(q.x,q.y,25-q.z*.05);if((solo?turno==i:i==me)&&s.ph=='cmd'){c.strokeStyle='#f8e06a';c.lineWidth=3;c.beginPath();c.ellipse(q.x,GY+q.y,33,9,0,0,7);c.stroke()}
   if(ko){put(a.pose('ko'),a,q.x-34,q.y-6,.95,1,1,-1.45);return}
   /* gesto: primero lo que hace, luego lo que siente */
   const td=now-dolor[i],w=q.w==7?q.k<.62?0:1:q.w,pre=w==3,corre=q.an||w==5,av=s.ph=='do'&&s.ac[0]>1&&s.p.some(b=>b[2]==3&&b[1]&M(i)&&b[0]>p&&b[0]-p<.8),win=s.ph=='win'&&p>.8,
    P_=ow?'dolor':pre?'carga':w==1||w==4?'golpe':w==6?'sigue':w==2||win?'arriba':q.z>14?'salto':corre&&!calm?'a'+Math.floor(now*13)%4:de(emo[i])||(av?man?'carga':'susto':H.hp<=MH(H)*.3?'debil':B.gd[i]?'carga':''),
    im=P_?a.pose(P_):fr(a,i*1.1),im2=w==1&&q.k>=1,f=w==4?Math.cos(pas(now,20)*24):s.ph=='win'?(i?1:-1):fz,rot=w==4?Math.sin(now*22)*.1:pre?-.12:w==1?.12:w==6?.05:ow?-.16:corre&&!calm?(Math.floor(now*13)%2?.07:.01):0;
   put(im,a,q.x-(ow?(1-td/.45)*18*m:0)+(pre&&!calm?(Math.floor(now*18)%2?1.5:-1.5):0),q.y-q.z,1,(f||.1)*(pre?1.07:im2?1.12:w==1?1.08:ow?.9:1),pre?.9:im2?.93:w==1?1.04:ow?.94:1,rot);
   if(w==1&&H.j==0&&q.k>.2&&m){c.strokeStyle='#fffaf0';c.lineCap='round';for(const[r,l]of[[62,9],[50,5]]){c.lineWidth=l;c.globalAlpha=.85;c.beginPath();c.arc(q.x+12,GY+q.y-42,r,-1.25,.75);c.stroke()}c.globalAlpha=1}
   if(B.ci==i&&s.ph=='cmd'){const y=GY+q.y-128+Math.sin(now*6)*4;c.fillStyle='#17333f';c.beginPath();c.moveTo(q.x-14,y-4);c.lineTo(q.x+14,y-4);c.lineTo(q.x,y+17);c.fill();c.fillStyle='#ef5a4a';c.beginPath();c.moveTo(q.x-9,y);c.lineTo(q.x+9,y);c.lineTo(q.x,y+12);c.fill();txt('¡A por ti!',Math.max(q.x,44-OX),y-10,'#ffb0a0',15)}
   if(B.gd[i]&&s.ph!='win'){c.strokeStyle='#bfe0f3';c.lineWidth=4;c.globalAlpha=.7;c.beginPath();c.arc(q.x+6,GY+q.y-q.z-46,54,-1.1,1.1);c.stroke();c.globalAlpha=1}
   if(B.sh&&s.ph!='win'){c.globalAlpha=.22+Math.sin(now*4)*.06;c.fillStyle='#f8e06a';c.beginPath();c.ellipse(q.x,GY+q.y-q.z-46,50,58,0,0,7);c.fill();c.globalAlpha=1}
   const o_=B.hs[i];if(s.ph!='win')estados(Object.keys(o_),q.x,GY+q.y+17);if(o_.red){c.strokeStyle='#d6c9a8';c.lineWidth=2;for(let u=-2;u<3;u++){c.beginPath();c.moveTo(q.x+u*13-14,GY+q.y-q.z-84);c.lineTo(q.x+u*13+14,GY+q.y-q.z-2);c.moveTo(q.x+u*13+14,GY+q.y-q.z-84);c.lineTo(q.x+u*13-14,GY+q.y-q.z-2);c.stroke()}}
   if(man&&mio_&&s.p[man.i]?.[1]&M(i)){c.strokeStyle='#7fc4ff';c.lineWidth=7;c.globalAlpha=.85;c.beginPath();c.arc(q.x+8,GY+q.y-q.z-44,56,-1.2,1.2);c.stroke();c.globalAlpha=1}}])}
 /* Miga se une al último dúo */if(s.ph=='do'&&s.ac[1]=='duo'&&s.ac[2]==5){const im=bicho('miga'),t=p<2.7?Math.abs(Math.sin(p*7))*10:p<3.6?(p-2.7)*180:0,x=p<2.7?20:lerp(20,230,Math.min(1,(p-2.7)/.9));l.push([70,()=>{shd(x,30,20);put(im.pose('feliz'),im,x,30-t,.9)}])}
 // proyectiles
 for(const o of prj){const u=(p-o.a)/(o.b-o.a);if(u<0||u>1)continue;const x=lerp(o.x0,o.x1,u),y=lerp(o.y0,o.y1,u),z=lerp(o.z0,o.z1,u)+4*o.k*u*(1-u);l.push([y+30,()=>{shd(x,y,9);const Y=GY+y-z;if(o.t=='rayo'){star(x,Y,19,5,'#ef9f4a',now*6);star(x,Y,14,5,COLP.rayo,now*6);star(x,Y,6,5,'#fff',now*6)}else if(o.t=='cuchillo'||o.t=='virote'){const v=o.t=='virote',dz=(o.z1-o.z0)+4*o.k*(1-2*u);c.save();c.translate(x,Y);c.rotate(v?Math.atan2(o.y1-o.y0-dz,o.x1-o.x0):now*16);c.fillStyle='#6b4636';c.fillRect(v?-20:-17,-2.5,v?32:14,5);c.fillStyle=v?'#d3dbe6':'#a93a3b';if(!v)c.fillRect(-4,-6,4,12);c.fillStyle='#e6ecf4';c.beginPath();c.moveTo(v?10:0,-6);c.lineTo(v?24:22,0);c.lineTo(v?10:0,6);c.fill();if(v){c.fillStyle='#a93a3b';c.fillRect(-20,-5,8,10)}c.restore()}else if(o.t=='red'){c.save();c.translate(x,Y);c.rotate(now*5);c.strokeStyle='#e8dcb8';c.lineWidth=3;c.beginPath();c.arc(0,0,22,0,7);for(const u of[-11,0,11]){const v=Math.sqrt(484-u*u);c.moveTo(u,-v);c.lineTo(u,v);c.moveTo(-v,u);c.lineTo(v,u)}c.stroke();c.restore()}else if(o.t=='papel'){c.save();c.translate(x,Y);c.rotate(Math.sin(now*9+o.x0)*.5);c.fillStyle='#c9b893';c.fillRect(-12,-15,26,32);c.fillStyle='#fffaf0';c.fillRect(-14,-17,26,32);c.fillStyle='#8a7f96';for(let u=0;u<4;u++)c.fillRect(-10,-12+u*6,18,2);c.fillStyle='#c4453f';c.beginPath();c.arc(5,10,4,0,7);c.fill();c.restore()}else if(o.t=='nieve'||o.t=='llama'||o.t=='humo'||o.t=='tinta'){const q=o.t=='llama'?['#ef6a3a','#ffb04a','#ffe98a']:o.t=='tinta'?['#2a2648','#3a3560','#5d5690']:o.t=='humo'?['#a9a2b8','#d9d4dc','#fff']:['#a9cfe4','#e8f4fb','#fff'];q.forEach((f,u)=>{c.fillStyle=f;c.beginPath();c.arc(x+u*3,Y-u*2,15-u*4,0,7);c.fill()})}else if(o.t=='bomba'){c.fillStyle='#2f2a36';c.beginPath();c.arc(x,Y,14,0,7);c.fill();c.fillStyle='#6b6478';c.beginPath();c.arc(x-5,Y-5,4,0,7);c.fill();c.strokeStyle='#d9b45c';c.lineWidth=3;c.beginPath();c.moveTo(x+6,Y-12);c.lineTo(x+12,Y-20);c.stroke();star(x+13,Y-22,8+Math.sin(now*30)*2,5,'#ffb04a',now*8)}else{c.fillStyle=osc(COLP[o.t],.35);c.beginPath();c.ellipse(x,Y,17,15,0,0,7);c.fill();c.fillStyle=COLP[o.t];c.beginPath();c.ellipse(x-2,Y-2,13,11,0,0,7);c.fill();c.fillStyle='#fff9';c.beginPath();c.arc(x-6,Y-6,3.500,0,7);c.fill()}}])}
 l.sort((a,b)=>a[0]-b[0]).forEach(a=>a[1]());
 if(estalla&&now-estalla.t<.5){const a=(now-estalla.t)/.5,{x,y,g}=estalla,Y=GY+y;c.globalAlpha=1-a;star(x,Y,(44+60*a)*g,10,'#ef7f5a',a);star(x,Y,(32+44*a)*g,10,'#f8e06a',-a);star(x,Y,(16+22*a)*g,8,'#fff',a*2);c.globalAlpha=1}
 const zk_=now-golpeZ,z_=m&&zk_>=0&&zk_<.2?1+.045*(1-zk_/.2):1;if(cv.dataset.z!=z_){cv.dataset.z=z_;cv.style.transform=z_>1?`scale(${z_.toFixed(3)})`:''}
 clima(ZONAS[A.z],200);aro(p);particulas();if(now-flash<.11&&m){c.setTransform(1,0,0,1,0,0);c.fillStyle='rgba(255,252,230,.5)';c.fillRect(0,0,cv.width,cv.height)}}
/* Ayuda para acertar: un aro se cierra sobre el blanco y tres luces se encienden. Verde = ¡ya! */
let sello=null;function lugar(b){if(b[2]==9)return[122,-86,30];if(b[2]==3){const v=[0,1].filter(j=>b[1]&M(j)),j=solo?v:v.filter(j=>j==me),q=(j.length?j:v).map(j=>CASA[j]);return[q.reduce((a,h)=>a+h[0],0)/q.length,q.reduce((a,h)=>a+h[1],0)/q.length-48,q.length>1?46:34]}
 /* apoyo: el aro va sobre quien lo hace */if(b[2]==8&&S_.ac[1]=='duo'&&(S_.ac[2]==1||S_.ac[2]==3))return[122,-52,42];if(b[2]==2||b[2]==4||b[2]==11){const h=CASA[b[1]==2?1:0];return[h[0],h[1]-48,34]}const v=vivos(L.B),g=b[3]>=0?[b[3]]:v,q=g.map(e=>pone(L.B,e));if(!q.length)return[290,-30,30];const H=b[3]>=0?alto(L.B.e[g[0]].t):40;return[q.reduce((a,h)=>a+h[0],0)/q.length,q.reduce((a,h)=>a+h[1],0)/q.length-Math.max(26,H*.6),b[3]>=0&&H>50?40:28]}
const anillo=(x,y,r,f,w)=>{c.lineWidth=w+5;c.strokeStyle='#17333f';c.beginPath();c.arc(x,GY+y,r,0,7);c.stroke();c.lineWidth=w;c.strokeStyle=f;c.stroke()};
function aro(p){const n=raw();if(sello&&n-sello.t<.4){const u=(n-sello.t)/.4,q=sello;c.globalAlpha=1-u;anillo(q.x,q.y,q.r*(1+u*.9),q.g==2?'#8fe06f':q.g?'#f8e06a':'#ff8f7a',q.g==2?8:5);c.globalAlpha=1}
 const i=mia(),b=S_.p[i];if(!b||b[2]==10||b[2]==12)return;const av=avisoN(b),d=b[0]-p,y_=tipoN(b),W_=WIN*margen();if(d>av||d<-W_)return;const[x,y,r0]=lugar(b),ya=Math.abs(d)<=W_,u=Math.max(0,d)/av,malo=b[2]==3;c.globalAlpha=Math.min(1,(av-d)*6);
 /* ¡Quieto!: una señal roja que no se cierra. Mantén: el aro azul se va llenando mientras se aguanta */
 if(y_=='q'){const r=r0+4+Math.sin(p*22)*3;c.fillStyle='rgba(216,60,50,.3)';c.beginPath();c.arc(x,GY+y,r,0,7);c.fill();anillo(x,y,r,'#e8453c',8);c.lineCap='round';for(const[w,f]of[[17,'#17333f'],[10,'#fff6e2']]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(x-r*.5,GY+y);c.lineTo(x+r*.5,GY+y);c.stroke()}c.globalAlpha=1;return}
 if(y_=='m'){const on=man?.i==i;c.fillStyle=on?'rgba(110,190,255,.4)':'rgba(110,190,255,.18)';c.beginPath();c.arc(x,GY+y,r0+6,0,7);c.fill();anillo(x,y,r0+6,'#d9efff',4);c.lineWidth=12;c.lineCap='round';c.strokeStyle=on?'#4fb0ff':'#8fc4e8';c.beginPath();c.arc(x,GY+y,r0+18,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-u));c.stroke();c.globalAlpha=1;return}
 c.fillStyle=ya?'rgba(143,224,111,.38)':'rgba(255,250,226,.2)';c.beginPath();c.arc(x,GY+y,r0,0,7);c.fill();anillo(x,y,r0,'#fff6e2',4);
 anillo(x,y,r0+u*74,ya?'#8fe06f':malo?y_=='r'?'#ff5a8a':'#ff8f7a':'#f8e06a',7);
 const lu=luces(d,av),Y=GY+y-r0-96+(malo?18:0);if(d>-.02||ya)for(let k=0;k<3;k++){const on=lu>k,X=x+(k-1)*30;star(X,Y,on?14:11,5,'#17333f',-Math.PI/2);star(X,Y,on?11:8,5,ya?'#8fe06f':on?'#f8e06a':'#7d93a0',-Math.PI/2)}c.globalAlpha=1}
const s_ac=i=>S_.ph=='do'&&S_.ac[0]==i;
function particulas(){const now=clk();fx=fx.filter(f=>now-f.s<f.d);for(const f of fx){const a=now-f.s;c.globalAlpha=cl((f.d-a)*4,0,1);if(f.t!=null)txt(f.t,f.x,GY+f.y-Math.min(1,a*4)*14,f.f,f.big?28:19);else if(f.r){c.fillStyle=f.f;c.beginPath();c.arc(f.x+f.u*a,GY+f.y+f.v*a,f.r*(1-a/f.d*.6),0,7);c.fill()}else{c.fillStyle=f.f;c.fillRect(f.x+f.u*a-4,GY+f.y+f.v*a+140*a*a,8,6)}}c.globalAlpha=1}

/* Qué se ve cuando cae cada nota */
function muestra(ev,b){for(const[e,a,d,n,m]of ev){const cab=i=>{const h=POS(i);return[h.x,h.y-h.z]};
 if(e=='dano'){const q=POS(a+2),E=L.B.e[a],H=ENE[E.t].alt||44;if(!toque[a]||clk()-toque[a].t>.3)toque[a]={t:clk(),c:0};if(E.hp<=0){toque[a].c=clk();sfx.adios()}pop(d,q.x+rn(-8,14),q.y-H-26,m=='Veneno'?'#c8f5a0':m=='Quemado'?'#ffc08a':'#fff',1);if(m)pop(m,q.x,q.y-H-52,m[0]=='¡'?'#f8e06a':'#d9efff');bits(q.x,q.y-H*.7,PAPEL,8+n*5);estalla={t:clk(),x:q.x-20,y:q.y-H*.6,g:.22+n*.13};if(n==2){sfx.fuerte();golpeZ=clk()}shake=Math.max(shake,3+n*2)}
 if(e=='atur')pop('Aturdido',POS(a+2).x,POS(a+2).y-100,'#f8e06a');
 if(e=='equipo')pop('¡En equipo! +2',POS(a+2).x-30,POS(a+2).y-104,'#f8e06a');
 if(e=='nota'&&a){cara(d,'feliz',.7);if(a==2)cara(1-d,'feliz',.9)}
 if(e=='nota'&&a==2){const[x,y]=cab(d);pop('¡Perfecto!',x,y-122,'#f8e06a')}
 if(e=='cura'&&d){cara(a,'feliz',.9);const[x,y]=cab(a);pop('+'+d,x,y-104,'#b7f08a',1);bits(x,y-50,['#b7f08a','#fff'],8);sfx.heal()}
 if(e=='est'){const k=EST[d],h=a<2,q=POS(a);if(a==0||a==1||L.B.e[a-2]){pop(k.n,q.x+(h?0:-6),q.y-q.z-(h?122:(ENE[L.B.e[a-2].t].alt||44)+44),h?k.m?'#ffb0a0':'#b7f08a':k.m?'#f8e06a':'#ffb0a0');k.m==h?sfx.hurt():sfx.good()}}
 if(e=='pum'){const q=POS(a+2);estalla={t:clk(),x:q.x,y:q.y-30,g:1.1};flash=clk();shake=14;sfx.boom();pop('¡BUM!',q.x,q.y-90,'#ffb04a',1);bits(q.x,q.y-30,['#ef7f3a','#ffe079','#5b4a48'],26,1.6);toque[a]={t:clk(),c:clk()}}
 if(e=='curaE'){const q=POS(a+2);pop('+'+d,q.x,q.y-70,'#b7f08a',1);sfx.heal()}
 if(e=='cubreE'){pop('Escudo arriba',POS(a+2).x,POS(a+2).y-90,'#d9efff');sfx.good()}
 if(e=='firme'){const[x,y]=cab(a);pop('¡Aguanta!',x,y-126,'#f8e06a',1);sfx.save()}
 if(e=='limpio'){const[x,y]=cab(a);pop('Limpio',x,y-110,'#b7f08a');sfx.heal()}
 if(e=='magia'){const[x,y]=cab(a);pop(`+${d||6} magia`,x,y-104,'#9fd4f5');sfx.heal()}
 if(e=='revive'){cara(a,'arriba',.9);const[x,y]=cab(a);pop('¡En pie!',x,y-104,'#f8e06a',1);sfx.save()}
 if(e=='muro'){sfx.save();for(const i of[0,1]){const[x,y]=cab(i);bits(x,y-50,['#f8e06a','#fff'],10)}}
 if(e=='guardia')sfx.good();
 if(e=='rompe'){const q=POS(a+2),y=q.y-Math.min(150,(ENE[L.B.e[a].t].alt||44)+50);pop(d,q.x-14,y,'#f8e06a',1);estalla={t:clk(),x:q.x-10,y:q.y-60,g:1};flash=clk();shake=14;sfx.boom();caraE(a,'dolor',1);bits(q.x,q.y-60,['#f8e06a','#fff','#ef7f5a'],24,1.5);for(const i of[0,1])cara(i,'feliz',1.2);navigator.vibrate?.(60)}
 if(e=='tapa'){const[x,y]=cab(a);pop('¡Protegido!',x,y-126,'#9fd4f5',1);sfx.good()}
 if(e=='chis'){const q=POS(a+2);star(q.x,GY+q.y-50,26,6,'#9fd4ff');bits(q.x,q.y-50,['#9fd4ff','#fff6b0'],10)}
 if(e=='huye')pop('¡A correr!',120,-120,'#fff',1);
 if(e=='golpe'){const[x,y]=cab(a),q=S_.ac[0]-2;if(q>=0)if(!d)caraE(q,'susto',.7);else{caraE(q,'feliz',.9);cara(1-a,'susto',.6)}if(!d)cara(a,'feliz',.8);if(!d&&m=='g');else if(!d)pop(n==2?m=='q'?'¡Bien visto!':m=='m'?'¡Aguantado!':'¡Esquivado!':n?'Bloqueado':'¡Eso daba!',x+10,y-112,n?'#b7f08a':'#ffd3c4');else{pop('-'+d,x+10,y-104,'#ff9a88',1);dolor[a]=clk();bits(x,y-46,['#ef6a5a','#ffb0a0'],9);sfx.hurt();shake=n?4:8;navigator.vibrate?.(40)}}
 if(e=='boom'){shake=15;flash=clk();sfx.boom();sfx.clap(a+1);navigator.vibrate?.(60)}
 if(e=='choca'){estalla={t:clk(),x:122,y:-86,g:1};flash=clk();sfx.clap(a);bits(122,-86,PAPEL,30,1.4);pop(a==2?'¡Choque perfecto!':a?'¡Choca!':'¡Uy, casi!',150,-160,'#f8e06a',1);navigator.vibrate?.(40)}}hud()}
