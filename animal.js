/* ================= ANIMALES A MEDIDA =================
   Cada animal es un objeto pequeño de números: se guarda y se envía tal cual. */
const PELO=['#ee9440','#f2dfba','#fbf4e6','#b9bfcb','#7d8799','#4a4657','#9a6240','#6b4636','#d9a566','#e8b7a8','#8fb3c9','#b79ad0'];
const TELA=['#cf4f43','#4a78a8','#7466ab','#dda238','#4f9a6b','#e58aa0','#3f4a68','#58a9ad'];
const IRIS=['#40313c','#5d9a4a','#3f86b8','#d79a2c','#a8653c','#9367c0'];
const PATRON=['Liso','Atigrado','Antifaz','Bicolor','Manchas','Parche','Carey'],OREJA=['Punta','Grandes','Caídas','Largas','Dobladas','Redondas'],COLA=['Larga','Corta','Rizada','Pompón','Anillada'],PELAJE=['Corto','Mullido','Rizado'],GESTO=['Tranquilo','Dormilón','Decidido','Preocupado'],ESPECIE=['Gato','Perro','Mapache'];
// [nombre, patrón, orejas, cola, pelo, color, color del dibujo, morro y barriga, iris]
const RAZAS=[[['Atigrado',1,0,0,0,0,7,2,0],['Siamés',2,1,0,0,1,7,2,2],['Esmoquin',3,0,0,0,5,5,2,3],['Carey',6,0,0,0,5,0,2,1],['Azul ruso',0,1,0,0,4,5,3,1],['Persa',0,0,3,1,2,1,2,3],['Escocés',1,4,0,0,3,4,2,3]],
 [['Mestizo',5,2,1,0,1,6,2,0],['Dálmata',4,2,0,0,2,5,2,0],['Husky',3,1,2,1,4,5,2,2],['Beagle',5,3,0,0,6,5,2,4],['Caniche',0,3,3,2,9,9,2,0],['Corgi',3,1,1,0,0,0,2,0],['Labrador',0,2,0,0,8,8,1,4]],
 [['Boreal',0,5,4,1,3,5,2,0],['Ceniza',0,5,4,0,4,5,1,3],['Canela',0,5,4,1,6,7,1,4],['Miel',0,5,4,0,8,7,2,1],['Nieve',0,5,4,1,2,4,2,2],['Nocturno',0,5,4,0,5,5,3,5],['Rojizo',0,0,4,1,0,7,2,1]]];
const deRaza=(sp,r)=>{const[,pt,or,co,pe,a,b,m,ir]=RAZAS[sp][r];return{sp,rz:r,pt,or,co,pe,a,b,m,ir}};
const alAzar=()=>{const r=n=>Math.random()*n|0,sp=r(3);return{...deRaza(sp,r(7)),ge:r(4)}};
const LIM={sp:3,rz:7,pt:7,or:6,co:5,pe:3,a:12,b:12,m:12,ir:6,ge:4};
const sano=k=>{const o={};for(const i in LIM)o[i]=Number.isInteger(k?.[i])&&k[i]>=0&&k[i]<LIM[i]?k[i]:0;return o};
const mix=(h,t,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*(1-k)+parseInt(t.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join(''),osc=(h,k=.24)=>mix(h,'#4a2350',k);
const SM='rgba(66,24,60,.2)';// sombra translúcida: vale encima de cualquier dibujo

/* Armas por oficio; t = mejora comprada (0,1,2) */
const ARMAS=[(P,t)=>{const a=['#5f86bd','#8a6fc4','#e0a03a'][t],d=osc(a);at(0,0,0,()=>{if(t)F('M-3 -62L0 -98L3 -62Z',['','#dcd3f3','#fff2c0'][t]);F('M-5 2L-12 15L0 11L12 15L5 2Q15 -14 14 -36Q12 -58 0 -68Q-12 -58 -14 -36Q-15 -14 -5 2Z',a,['M0 -80H20V20H3Z','#e4e6ee'],['M-14 -50Q0 -42 14 -50V-46Q0 -38 -14 -46Z',d],['M-12 -36h7v3h-7ZM-10 -28h7v3h-7ZM-11 -20h7v3h-7Z',d]);dot(-3,-55,3.6,3.6,'#fffaf0');dot(-3,-55,1.8,1.8,DK);F('M-6 -4H6V8H-6Z','#a93a3b');ln('M-6 -1L6 2M-6 4L6 7',1.6,'#f3d27a')})},
 (P,t)=>{const a=['#c9774a','#8fa3ba','#e6b03e'][t],d=osc(a),l=mix(a,'#ffffff',.35);at(-29,24,0,()=>{dot(30,-23,23,23,osc(a,.45));dot(29,-24,21,21,a);F('M29 -24L48 -14A21 21 0 0 1 14 -9Z',d);g.lineWidth=2.5;g.strokeStyle=l;g.beginPath();g.arc(29,-24,14.5,0,7);g.stroke();dot(29,-24,6.5,6.5,'#a93a3b');dot(27.5,-26,2.4,2,'#ee8a78');hat(14,-36,8,7,l,3,.5,2)})},
 (P,t)=>{const a=['#ffe079','#8fe0e6','#f29ac0'][t],d=osc(a,.2);at(-31,24,0,()=>{F('M27 0L30 -58H37L33 0Z','#7f5238',['M32 -60H40V2H31Z','#643d2d']);F('M31 -40L20 -48L23 -52L33 -45Z','#7f5238');dot(35,-68,P.w==1?26:18,P.w==1?26:18,a+'55');F('M35 -84L48 -76V-61L35 -53L22 -61V-76Z',a,['M35 -90H52V-50H35Z',d],['M27 -74H32V-63H27Z','#fffbe0'])})},
 (P,t)=>{const a=['#ec7a35','#e25a78','#8a6fc4'][t],d=osc(a);at(0,0,-.862,()=>{g.translate(-8,11);F('M-6 -5L30 -34L34 -29L-3 1Z','#7f5238');at(31,-32,-.68,()=>{F('M0 -14Q6 -17 12 -14L58 -3Q63 0 58 3L12 14Q6 17 0 14Q-4 0 0 -14Z',a,['M-4 1L62 0V20H-4Z',d],['M14 -14H17V-5H14ZM26 -12H29V-4H26ZM39 -9H42V-3H39Z',mix(a,'#ffffff',.4)]);F('M2 -5L-10 -20L-14 -10L-22 -8L-12 0L-20 9L-10 10L-6 19L2 6Z','#5fa653',['M-24 0H4V20H-24Z','#42834a'])})})}];

/* Dónde va la mano que lleva el arma y cuánto gira esta: [reposo, golpe, impulso, remate, en alto] */
const MANO=[[[33,-23,.66],[45,-31,1.42],[-37,-38,-.72],[43,-25,1.72],[57,-58,.24]],
 [[29,-24,0],[47,-31,.12],[6,-23,-.1],[43,-28,.2],[57,-58,0]],
 [[37,-24,.34],[45,-33,.85],[-39,-38,-.3],[42,-29,1.05],[58,-54,.14]],
 [[27,-21,.8],[42,-29,1.5],[-1,-22,1.38],[45,-26,1.54],[57,-54,.22]]],
 PUNO=[[25,-20],[49,-32],[-35,-35],[45,-29],[56,-64]];
/* Brazo de papel: del hombro a la mano con un codo suave; q = cuánto se dobla */
const brazo=(x,y,u,v,q,f,piel,gr=0)=>{const n=Math.hypot(u-x,v-y)||1,mx=(x+u)/2-(v-y)/n*q,my=(y+v)/2+(u-x)/n*q,d=`M${x} ${y}Q${mx} ${my} ${u} ${v}`;g.save();g.translate(.6,1.6);ln(d,11.5,osc(f,.3));g.restore();ln(d,9.5,f);dot(u,v,gr||6.2,gr||6.2,piel)};
function animal(P,k,job,wt){const a=PELO[k.a],b=k.b==k.a?osc(PELO[k.b],.35):PELO[k.b],m=PELO[k.m],d=osc(a),ves=k.ro!=null,T=TELA[ves?k.te||0:0],bota=ves?osc(T,.45):0,manga=k.ro==1?mix(T,'#fff6e2',.72):a,Td=osc(T),Tl=mix(T,'#fff3c4',.6),dog=k.sp==1,coon=k.sp==2,mask=k.pt==2&&!coon,fin=mask?b:a,osco=coon?b:fin,an5=k.co==4;
 const con=wt!=null&&wt>=0,pw=P.n?4:P.w||0,an=[0,-4,0,4,0,5][P.l||0],[hx,hy,ang]=con?MANO[job][pw]:[...PUNO[pw],0],atras=pw==2&&hx<-9,ux=hx+(pw?0:P.l==5?7:an),uy=hy+(pw?0:(P.l==5?-13:0)+P.s*.6),
  arma=()=>at(ux,uy,ang+(pw?0:P.s*.03+(P.l==5?-.15:0)),()=>ARMAS[job](P,wt));
 /* al coger impulso, el arma y su brazo quedan detrás del cuerpo: no tapan la cara */
 if(atras){if(con)arma();brazo(-9,-37,ux,uy,-5,manga,osco,con?6.2:8)}
 /* capa por detrás */
 if(k.ro==2)F('M-16 -42L18 -42L16 -10Q-4 -4 -34 -9Q-26 -26 -16 -42Z',T,['M-40 -14H20V0H-40Z',Td],['M4 -46H24V0H8Z',SM]);
 /* cola */
 at(-14,-20,P.s*(k.co==1?.25:.1),()=>{if(an5){const q=k.b==k.a?osc(a,.5):b;F('M4 7L-12 8Q-40 4 -42 -22Q-44 -46 -29 -52Q-14 -50 -14 -32Q-14 -14 4 -9Z',a,['M-50 -60H-8V-43H-50Z',q],['M-50 -35L-8 -38V-29L-50 -26Z',q],['M-50 -17L-10 -22L-6 -13L-44 -6Z',q],['M-32 12L-18 -6L-10 -4L-20 14Z',q],['M-20 -54H-8V-20L-20 -26Z',SM])}
  if(k.co==0)F('M4 8L-18 6Q-34 0 -32 -22L-34 -40Q-28 -47 -20 -41L-19 -20Q-18 -8 4 -8Z',fin,...(k.pt==1?[['M-40 -30H-16V-23H-40Z',b],['M-40 -17L-14 -14V-8L-40 -10Z',b]]:[]),['M-40 -50H-14V-36H-40Z',k.pt==1||k.pt==3||k.pt==5?m:fin]);
  if(k.co==1)F('M6 6L-10 4L-24 -14L-20 -26L-10 -20L-4 -8L6 -8Z',mask||k.pt==5?b:a,['M-30 -30H-6V-17H-30Z',m]);
  if(k.co==2)F('M4 6Q-26 10 -34 -10Q-38 -32 -18 -36Q0 -36 0 -20Q-2 -10 -14 -12Q-10 -20 -16 -22Q-24 -20 -20 -8Q-14 0 4 -6Z',fin,['M-26 -40H4V-22H-20Z',m]);
  if(k.co==3){F('M4 4L-14 -2L-16 -10L4 -6Z',fin);for(const[x,y,r]of[[-20,-12,10],[-14,-19,9],[-25,-20,9]])dot(x,y,r,r,k.pe==1?a:fin)}});
 /* patas: P.l = paso de la marcha a trompicones */
 const pie=[[0,0,0,0],[-7,0,8,-4],[0,-5,0,0],[8,-4,-7,0],[0,0,0,-5],[-6,-5,7,-2]][P.l||0];g.save();g.translate(pie[0],pie[1]);foot(-12,osco,bota||osc(osco,.3));g.restore();g.save();g.translate(pie[2],pie[3]);foot(3,osco,bota||osc(osco,.3));g.restore();
 /* cuerpo y ropa */
 if(!ves)F('M-12 -46H16Q26 -26 19 -13H-15Q-22 -26 -12 -46Z',a,['M-4 -46H12Q19 -26 13 -12H-6Q-12 -28 -4 -46Z',m],['M10 -48H30V-10H13Q19 -28 10 -48Z',SM]);
 if(k.ro==0)F('M-13 -46H17L24 -13H-20Z',T,['M8 -46H30V-10H12Z',Td],['M-24 -21H28V-16H-24Z',Tl],['M-20 -16l4 -9l5 9l5 -9l5 9l5 -9l5 9l5 -9l5 9Z',Tl]);
 if(k.ro==1)F('M-14 -46H18L21 -13H-17Z',mix(T,'#fff6e2',.72),['M-18 -26H24V-10H-18Z',T],['M-8 -36H12V-24H-8Z',T],['M-9 -48H-5V-34H-9ZM8 -48H12V-34H8Z',T],['M10 -48H28V-10H12Z',SM],['M-3 -32H7V-26H-3Z',Td]);
 if(k.ro==2)F('M-14 -46H18L21 -13H-17Z',a,['M-6 -46H12L14 -10H-8Z',m],['M-20 -20H26V-14H-20Z',Td],['M9 -48H28V-10H12Z',SM]);
 if(!atras)brazo(-12,-37,P.l==5?-31:pw==1||pw==3?-27:-22-an,P.l==5?-33:pw==1||pw==3?-27:-21,P.l==5?-3:3,manga,osco,5.4);
 if(k.ro==2){F('M-17 -47H21V-38H-17Z',T,['M10 -48H22V-36H10Z',Td]);dot(6,-39,4,4,'#f3cf57')}
 if(k.bf){F('M-19 -48H23V-37H-19Z','#eab542',['M9 -50H26V-35H9Z','#c9912d'],['M-14 -50h5v16h-5ZM4 -50h5v16h-5Z','#fff0b8']);F('M-15 -40L-27 -20L-16 -22L-7 -39Z','#eab542',['M-28 -26L-10 -29V-24L-28 -20Z','#fff0b8'])}
 /* cabeza */
 at(2,P.s*1.1-44,P.s*.015,()=>{const oc=mask?b:a,oi=mix(oc,'#f0a090',.45);
  /* orejas redondas */const redonda=()=>{for(const[x,q]of[[-25,oc],[30,osc(oc,.18)]]){dot(x,-47,13.5,14,q);dot(x+(x<0?1:-1),-45,8,9,coon?mix(m,'#ffffff',.35):oi);dot(x+(x<0?1.5:-1.5),-42,5,6,osc(oc,.5))}};
  const punta=(q)=>{const s=k.or==1?1.28:1;for(const[x,f]of[[-22,1],[26,-1]]){g.save();g.translate(x,-40);g.scale(f*s,s);F('M-15 6L-14 -24Q-11 -28 -7 -25L13 -2L14 10Z',f>0?oc:osc(oc,.18),['M-10 -18L2 -4L-10 2Z',oi]);g.restore()}};
  const pelos=k.pe==1&&(()=>{F('M-34 -34L-46 -26L-39 -23L-49 -13L-40 -11L-44 0L-30 2L-20 -30Z',k.pt==3||mask?m:a);F('M38 -34L50 -26L43 -23L53 -13L44 -11L48 0L34 2L24 -30Z',osc(k.pt==3||mask?m:a,.16))});if(pelos)pelos();
  if(k.or<2)punta();if(k.or==5)redonda();
  if(k.or==4){F('M-34 -34Q-38 -54 -26 -56L-8 -46Z',a);F('M38 -34Q42 -54 30 -56L12 -46Z',d)}
  /* carrillos de mapache */if(coon&&!pelos){F('M-32 -30L-44 -16L-36 -14L-42 -3L-24 1L-20 -26Z',m);F('M36 -30L48 -16L40 -14L46 -3L28 1L24 -26Z',osc(m,.16))}
  const dib=[];if(k.pt==1)dib.push(['M-7 -54H-1L-3 -36ZM2 -54H9L6 -33ZM12 -54H18L14 -37Z',b],['M-42 -26L-27 -23L-42 -19ZM-42 -14L-28 -12L-42 -7Z',b],['M46 -26L34 -23L46 -19ZM46 -14L35 -12L46 -7Z',b]);
  if(mask)dib.push(['M-10 -40Q6 -48 22 -40Q40 -24 32 4H-18Q-28 -24 -10 -40Z',b]);if(k.pt==3)dib.push(['M3 -52H10Q11 -32 26 -20Q42 -8 38 6H-24Q-30 -8 -14 -20Q2 -32 3 -52Z',m]);
  if(k.pt==4)dib.push(['M-32 -42a5 5 0 1 0 .1 0ZM-22 -8a4 4 0 1 0 .1 0ZM6 -48a5 4 0 1 0 .1 0ZM30 -44a4 5 0 1 0 .1 0ZM36 -14a4 4 0 1 0 .1 0ZM-36 -22a3 4 0 1 0 .1 0Z',b]);
  if(k.pt==5)dib.push(['M-40 -54H-1L3 -24Q0 -6 -16 -5L-40 -8Z',b]);if(k.pt==6)dib.push(['M-42 -54H4L-4 -34L-20 -28L-42 -30Z',b],['M22 -54H46V-26L30 -30Z',m],['M20 -12L46 -20V6H26Z',b]);
  if(coon){const cl_=mix(m,'#ffffff',.45);dib.push(['M-44 -34L-12 -39L2 -31H12L26 -39L48 -34V-26H-44Z',cl_],['M1 -54H13L11 -30L9 -14H5L3 -30Z',k.b==k.a?osc(a,.4):b],['M-44 -27Q-30 -37 -12 -36Q2 -34 4 -20Q1 -9 -14 -8Q-30 -4 -44 -9ZM50 -27Q42 -37 26 -36Q12 -34 10 -20Q13 -9 28 -8Q40 -4 50 -9Z',k.b==k.a?osc(a,.4):b])}const morro=coon?'M-14 5Q-14 -9 0 -14H14Q28 -9 28 5Z':dog?'M-5 4Q-6 -14 10 -15Q26 -14 29 4Z':'M-12 4L-8 -11Q6 -20 20 -11L25 4Z';if(!(mask&&!dog))dib.push([morro,m]);
  F(dog?'M-26 -46H30Q39 -46 39 -34V-10Q39 1 26 1H-20Q-34 1 -34 -10V-34Q-34 -46 -26 -46Z':'M-37 -36Q-36 -50 -18 -50H22Q41 -50 41 -36Q43 -8 34 -2Q28 1 0 1Q-26 1 -32 -2Q-40 -8 -37 -36Z',a,...dib,['M26 -54H50V8H31Q38 -20 26 -54Z',SM]);
  if(k.pe==2){for(const[x,y,r]of[[-18,-50,11],[-4,-55,12],[11,-55,12],[25,-49,11]])dot(x,y,r,r,x>15?d:a);for(const[x,y]of[[-18,-51],[-3,-56],[12,-56],[25,-50]])ln(`M${x-5} ${y}q3 -6 7 -2q2 4 -2 5`,1.8,osc(a,.3))}
  /* ojos */
  for(const[x,s]of[[-11,1],[24,-1]]){const y=-22;E(x,y,11,P.b,x>0?osc(coon?b:a,.18):coon||k.pt==5||mask?b:a,P.x==6?.45:k.ge==1&&!P.x?.42:0,k.ge==1?{dy:2.5}:{});const dor=k.ge==1&&!P.x;if(k.ir&&!P.b){dot(x+1.5,y+(dor?3:.8),6.6,7,IRIS[k.ir]);dot(x+1.5,y+(dor?3.4:1),3.6,4.2,DK);dot(x-1,y-(dor?.2:2.4),2,2,'#fffaf0');if(dor){g.fillStyle=x>0?osc(coon?b:a,.18):coon||k.pt==5||mask?b:a;g.beginPath();g.arc(x,y,11.3,Math.PI*1.05,Math.PI*1.95);g.fill();ln(`M${x-11} ${y-1.8}H${x+11}`,2,DK)}}
   const c=coon?osc(b,.35):PELO[k.a]==PELO[5]&&k.pt!=3?'#8d86a0':osc(a,.6);const ce=P.x==1||P.x==2?2:P.x==4||P.x==6?3:P.b>1?0:k.ge;if(ce==2)ln(`M${x-8*s} ${y-17}L${x+7*s} ${y-11.5}`,3.2,c);if(ce==3)ln(`M${x-8*s} ${y-12.5}L${x+4*s} ${y-16}`,3,c)}
  if(dog){F('M3 -16H18Q19 -7 10.5 -6Q2 -7 3 -16Z',DK,['M5 -15H10V-13H5Z','#8b7580']);if(k.rz!=2&&!P.x)F('M7 -1H15V4Q11 8 7 4Z','#e36c68');ln('M10.5 -7V-2H4M10.5 -2H17',1.9,DK)}else if(coon){F('M1 -14Q7 -17 13 -14Q13 -7 7 -6Q1 -7 1 -14Z',DK,['M3 -14H7V-11H3Z','#8b7580']);ln('M7 -6V-2M2 -3Q7 1 12 -3',2,DK)}else{F('M3 -13H11L7 -8Z','#d8574f');ln('M3 -4Q7 -7 11 -4',2,DK);ln('M-14 -8L-24 -10M-14 -5L-24 -4M28 -8L38 -10M28 -5L38 -4',1,'#fffaf088')}
  if(P.x)at(dog?10.5:7,dog?-1:-4,0,()=>{const x=P.x;if(x==2)F('M-9 -5H9Q10 6 0 6Q-10 6 -9 -5Z','#7a2f3c',['M-10 -6H10V-2H-10Z','#fffaf0'],['M-5 3H5V8H-5Z','#e36c68']);if(x==3)F('M-9 -4H9Q8 6 0 6Q-8 6 -9 -4Z','#7a2f3c',['M-6 2H6V8H-6Z','#e36c68']);if(x==4)dot(0,1,4.5,5.5,'#7a2f3c');if(x==1){F('M-8 -2H8V4H-8Z','#fffaf0');ln('M-8 -2H8V4H-8ZM-3 -2V4M3 -2V4',1.6,DK)}if(x==5||x==6){dot(0,-1,10,4,k.pt==2&&!dog?b:m);ln('M-8 1q4 -5 8 0t8 0',2.2,DK)}});
  blush(-24,-8);blush(34,-8,'#d2503f');if(P.x==6){F('M36 -40Q29 -28 36 -26Q43 -28 36 -40Z','#9fd8f5')}
  /* orejas que cuelgan */
  if(k.or==2||k.or==3){const q=k.pt==5||mask||k.pt==4?b:osc(a,.16),l=k.or==3?1.35:1,z=k.pe==2;at(-31,-38,P.c*.05,()=>{g.scale(1,l);F('M4 -4L-10 2Q-19 20 -14 34Q-6 38 1 31Q6 18 6 0Z',q,['M-20 22L6 16V44H-20Z',osc(q)]);if(z)for(const[x,y]of[[-9,26],[-2,30],[-12,17]])dot(x,y,8,7,q)});at(37,-38,-P.c*.05,()=>{g.scale(1,l);F('M-3 -4L9 2Q17 18 13 32Q6 36 0 30Q-4 16 -4 0Z',osc(q));if(z)for(const[x,y]of[[8,26],[3,30],[11,17]])dot(x,y,8,7,osc(q))})}
  /* gorros */
  if(k.go==1){F('M-41 -40H-54V-47H-38Z','#4b5a70');F('M-36 -42V-54Q-34 -70 -14 -71H18Q39 -70 41 -54V-42Z','#8296ad',['M22 -75H45V-38H25Z','#64788f'],['M-26 -64H-21V-48H-26ZM-17 -66H-14V-54H-17Z','#c3d0da']);F('M-41 -45H46V-37H-41Z','#a9b9c8',['M24 -46H50V-36H24Z','#8296ad'])}
  if(k.go==2){F('M-25 -44Q-23 -78 6 -79Q34 -78 36 -44Q6 -54 -25 -44Z','#d2524a',['M18 -84H45V-36H24Q30 -62 18 -84Z','#ab3b40']);for(const[x,y,p,q]of[[-8,-62,6,5],[11,-70,6,4.500],[24,-56,4.500,5]])dot(x,y,p,q,'#fff2d6')}
  if(k.go==3){F('M20 -50L4 -62Q0 -50 6 -40Z','#e0566f',['M4 -50H22V-38H4Z','#b83d58']);F('M22 -50L38 -62Q43 -50 36 -40Z','#e0566f',['M22 -50H44V-38H22Z','#b83d58']);dot(21,-50,5.500,6,'#f3a0ae')}
  if(k.go==4){F('M-20 -44L-2 -88Q4 -96 16 -90L10 -82L32 -44Z','#584c8c',['M8 -96H40V-40H16Z','#443a72'],['M-24 -56H40V-48H-24Z','#efc65a'],['M-2 -70l4 -4l4 4l-4 4Z','#f3d27a']);F('M-36 -46Q4 -58 42 -46Q44 -40 38 -39Q4 -50 -32 -39Q-38 -40 -36 -46Z','#6d60a6')}
  if(k.go==5)for(const[x,y,q]of[[-22,-47,'#e58aa0'],[-8,-51,'#fff6e2'],[6,-53,'#f3cf57'],[20,-51,'#c9a0ee'],[32,-46,'#ef7f5a']]){for(let i=0;i<5;i++)dot(x+Math.cos(i*1.26)*4.4,y+Math.sin(i*1.26)*4.4,3.600,3.600,q);dot(x,y,2.500,2.500,q=='#f3cf57'?'#a8653c':'#efb94e')}
  if(k.go==4&&k.or<2)punta()});
 /* brazo de delante, con el arma agarrada */
 if(atras){brazo(13,-36,31,-29,5,manga,fin,5.8);return}
 const cod=pw==4?12:pw==1||pw==3?2:pw==2?-4:4,x0=pw==2?-7:pw==4?16:14;
 if(!con){brazo(x0,-37,ux,uy,cod,manga,fin,pw==1?9:pw==3?8:pw==4?11.5:6);if(pw==1||pw==3)ln(`M${ux+4} ${uy-5}v3M${ux+6} ${uy}v3`,1.6,osc(fin,.4));
  if(pw==4){const q=mix(m,'#f0a090',.4);for(const[x,y]of[[-9,-10],[0,-14],[9,-10]]){dot(ux+x,uy+y,4.6,5,fin);dot(ux+x,uy+y+1,2.4,2.6,q)}dot(ux+1,uy+2,6,5.6,q)}return}
 if(job==1){brazo(x0,-37,ux,uy,cod,manga,osco);arma()}else{arma();brazo(x0,-37,ux,uy,cod,manga,osco)}}

/* Aspecto = animal + lo que lleva puesto (h.e: arma, cuerpo, cabeza, cuello) */
const aspecto=h=>{const k=sano(h.k),e=h.e||[];for(const id of e){const q=EQ[id];if(q)Object.assign(k,q.v)}return k},armaDe=h=>EQ[h.e?.[0]]?.t??-1;
const cacheA=new Map(),clave=h=>JSON.stringify([h.k,h.j,h.e]);
const DE_HEROE=['bl','a0','a1','a2','a3','salto','carga','golpe','sigue','arriba','dolor','feliz','susto','debil','ko'];
function figura(h){const c=clave(h);if(!cacheA.has(c)){if(cacheA.size>5)cacheA.delete(cacheA.keys().next().value);const k=aspecto(h),t=armaDe(h);cacheA.set(c,cut(200,175,P=>animal(P,k,h.j,t),{n:6,p:DE_HEROE,W:{golpe:310,sigue:310,carga:270,arriba:240}}))}return cacheA.get(c)}
const retrato=(h,P)=>one(200,175,P=>animal(P,aspecto(h),h.j,armaDe(h)),P||{s:0,c:1,b:0,w:0});
