/* ================= ANIMALES A MEDIDA =================
   Cada animal es un objeto pequeño de números: se guarda y se envía tal cual. */
const PELO=['#ee9440','#f2dfba','#fbf4e6','#b9bfcb','#7d8799','#4a4657','#9a6240','#6b4636','#d9a566','#e8b7a8','#8fb3c9','#b79ad0'];
const TELA=['#cf4f43','#4a78a8','#7466ab','#dda238','#4f9a6b','#e58aa0','#3f4a68','#58a9ad','#8a5a3c','#8fa0b4','#4a4f5e','#50704e'];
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

/* Armas por oficio: espada, escudo, báculo y lanza; t = mejora comprada (0,1,2) */
const ACERO=['#b9c3cf','#ccd6e2','#e6ecf4'],ORO=['#8a6243','#7f8ea2','#dda238'];
/* las primeras armas salen de la cocina de Croa */
const SARDINA=(P,t)=>{const a=['#5f86bd','#8a6fc4','#e0a03a'][t],d=osc(a);at(0,0,0,()=>{if(t)F('M-3 -62L0 -98L3 -62Z',['','#dcd3f3','#fff2c0'][t]);F('M-5 2L-12 15L0 11L12 15L5 2Q15 -14 14 -36Q12 -58 0 -68Q-12 -58 -14 -36Q-15 -14 -5 2Z',a,['M0 -80H20V20H3Z','#e4e6ee'],['M-14 -50Q0 -42 14 -50V-46Q0 -38 -14 -46Z',d],['M-12 -36h7v3h-7ZM-10 -28h7v3h-7ZM-11 -20h7v3h-7Z',d]);dot(-3,-55,3.6,3.6,'#fffaf0');dot(-3,-55,1.8,1.8,DK);F('M-6 -4H6V8H-6Z','#a93a3b');ln('M-6 -1L6 2M-6 4L6 7',1.6,'#f3d27a')})},TAPA=(P,t)=>{const a=['#c9774a','#8fa3ba','#e6b03e'][t],d=osc(a),l=mix(a,'#ffffff',.35);at(-29,24,0,()=>{dot(30,-23,23,23,osc(a,.45));dot(29,-24,21,21,a);F('M29 -24L48 -14A21 21 0 0 1 14 -9Z',d);g.lineWidth=2.5;g.strokeStyle=l;g.beginPath();g.arc(29,-24,14.5,0,7);g.stroke();dot(29,-24,6.5,6.5,'#a93a3b');dot(27.5,-26,2.4,2,'#ee8a78');hat(14,-36,8,7,l,3,.5,2)})},CUCHARON=P=>at(-31,24,0,()=>{F('M28 0L32 -62H37L33 0Z','#9aa8b8',['M34 -64H40V2H32Z','#75849a']);dot(35,-72,P.w==1?25:17,P.w==1?25:17,'rgba(255,200,110,.3)');F('M17 -76H53Q52 -56 35 -56Q18 -56 17 -76Z','#b9c3cf',['M37 -80H56V-52H34Z','#8796aa']);dot(35,-76,18,6,'#d3dbe6');dot(35,-76,14.500,4.200,'#ef9a4a');dot(30,-77,3,1.500,'#ffe0a0');ln('M28 -84q-4 -5 0 -9t0 -8M41 -84q-4 -5 0 -9t0 -8',2,'#fffaf0bb')});
const ARMAS=[(P,t)=>{if(!t)return SARDINA(P,0);const a=ACERO[t],d=osc(a,.3),o=ORO[t],w=[6,7.5,10][t],h=[60,76,86][t];F(`M${-w} -6L${-w+(t==1?-3:0)} ${-h+12}L${t==1?5:0} ${-h-4}L${w} ${-h+(t==1?20:12)}V-6Z`,a,[`M0 ${-h-8}H20V0H0Z`,d],[`M-1.6 ${-h+18}H1.6V-8H-1.6Z`,t==2?'#dda238':'#f6f9fc']);F(t==2?'M-19 -10L-15 -3H15L19 -10L16 1H-16Z':'M-14 -8H14V-1H-14Z',o,['M0 -14H22V4H0Z',osc(o)]);F('M-3.5 -1H3.5V13H-3.5Z','#5b3a30');ln('M-4 3L4 5M-4 7L4 9',1.6,'#c9a878');dot(0,15,4.4,4.4,o)},
 (P,t)=>{if(!t)return TAPA(P,0);const a=['#9a6a42','#8796aa','#d3dbe6'][t],d=osc(a),b=['#6f7d90','#5d6d86','#dda238'][t];at(-29,24,0,()=>{dot(30,-23,24,24,osc(b,.4));dot(29,-24,23,23,b);dot(29,-24,18.5,18.5,a);if(!t)ln('M20 -40V-8M29 -42V-6M38 -40V-8',1.8,d);else F('M29 -24L46 -16A18.500 18.500 0 0 1 15 -12Z',d);if(t==2){F('M26 -42H32V-27H46V-21H32V-6H26V-21H12V-27H26Z','#a93a3b')}dot(29,-24,6.5,6.5,b);dot(27.5,-26,2.4,2,'#f6f9fc');for(let i=0;i<6;i++)dot(29+Math.cos(i*1.047)*20.6,-24+Math.sin(i*1.047)*20.6,1.5,1.5,'#f6f9fc')})},
 (P,t)=>{if(!t)return CUCHARON(P);const a=['#9fd3dc','#5f8fd8','#d8433f'][t],d=osc(a,.3),o=ORO[t];at(-31,24,0,()=>{F('M27 0L31 -62H37L33 0Z','#6b4636',['M33 -64H40V2H31Z','#50332a']);F('M28 -34H38V-29H28ZM28 -22H37V-18H28Z',o);dot(35,-72,P.w==1?24:14,P.w==1?24:14,a+'44');F('M30 -56Q17 -64 22 -82L27 -80Q25 -68 34 -64Q45 -68 43 -80L48 -82Q53 -64 40 -56Z',o,['M35 -86H56V-50H35Z',osc(o)]);F('M35 -88L42 -78L35 -64L28 -78Z',a,['M35 -92H46V-60H35Z',d],['M31 -80H34V-74H31Z','#ffffff'])})},
 (P,t)=>{const a=ACERO[t],d=osc(a,.3),o=ORO[t];at(0,0,-.862,()=>{g.translate(-8,11);if(!t){/* zanahoria */const a='#ec7a35',d=osc(a);F('M-6 -5L30 -34L34 -29L-3 1Z','#7f5238');at(31,-32,-.68,()=>{F('M0 -14Q6 -17 12 -14L58 -3Q63 0 58 3L12 14Q6 17 0 14Q-4 0 0 -14Z',a,['M-4 1L62 0V20H-4Z',d],['M14 -14H17V-5H14ZM26 -12H29V-4H26ZM39 -9H42V-3H39Z',mix(a,'#ffffff',.4)]);F('M2 -5L-10 -20L-14 -10L-22 -8L-12 0L-20 9L-10 10L-6 19L2 6Z','#5fa653',['M-24 0H4V20H-24Z','#42834a'])});return}F('M-16 3L38 -41L42 -36L-12 8Z','#6b4636',['M-12 8L42 -36L40 -41L-14 6Z','#50332a']);at(38,-38,-.68,()=>{if(t==2)F('M2 3Q4 24 20 26Q30 14 20 2Z',a,['M10 14L30 10V30H6Z',d]);if(t)F('M0 -3L4 -13L12 -4Z',a);F('M0 -4H8V4H0Z',o);F(`M6 -4Q14 ${-10-t} 22 ${-7-t}L${40+t*5} 0L22 ${7+t}Q14 ${10+t} 6 4Z`,a,['M0 0H64V16H0Z',d]);})})}];

/* Dónde va la mano que lleva el arma y cuánto gira esta: [reposo, golpe, impulso, remate, en alto] */
const MANO=[[[33,-23,.66],[45,-31,1.42],[-37,-38,-.72],[43,-25,1.72],[57,-58,.24]],
 [[33,-22,0],[47,-31,.12],[6,-23,-.1],[43,-28,.2],[57,-58,0]],
 [[41,-23,.46],[45,-33,.85],[-39,-38,-.3],[42,-29,1.05],[58,-54,.14]],
 [[27,-21,.8],[42,-29,1.5],[-1,-22,1.38],[45,-26,1.54],[57,-54,.22]]],
 PUNO=[[25,-20],[49,-32],[-35,-35],[45,-29],[56,-64]];
/* Brazo de papel: sale del hombro por debajo de la cabeza, sin reborde; solo una sombra suave por abajo. man = color de la manga corta */
const brazo=(x,y,u,v,q,f,piel,gr=0,man=0)=>{const n=Math.hypot(u-x,v-y)||1,mx=(x+u)/2-(v-y)/n*q,my=(y+v)/2+(u-x)/n*q,d=`M${x} ${y}Q${mx} ${my} ${u} ${v}`,sua=c=>osc(c,.13);
 g.save();g.translate(.2,1.3);ln(d,9.4,sua(f));g.restore();ln(d,9.2,f);
 const h=k=>[(1-k)*(1-k)*x+2*k*(1-k)*mx+k*k*u,(1-k)*(1-k)*y+2*k*(1-k)*my+k*k*v].join(' '),pata=()=>{if(piel!=f)ln(`M${h(.8)}L${u} ${v}`,9.2,piel)};/* la pata acaba en su color, sin bola */pata();if(gr>6)dot(u,v,gr,gr,piel);
 if(man){const k=.5,ax=x+(mx-x)*k,ay=y+(my-y)*k,bx=mx+(u-mx)*k,by=my+(v-my)*k,e=`M${x} ${y}Q${ax} ${ay} ${(ax+bx)/2} ${(ay+by)/2}`;g.save();g.lineCap='butt';g.translate(.2,1.2);ln(e,11.4,sua(man));g.translate(-.2,-1.2);ln(e,11,man);g.restore();dot(x,y,5.5,5.5,man)}
 /* para cerrar la mano por encima del mango, una vez puesta el arma */return()=>{ln(`M${h(.72)}L${h(.86)}L${u} ${v}`,9.2,f);pata()}};
/* La ropa va aparte del animal: así cada prenda se puede dibujar también como icono */
const ropaDetras=(k,T,Td)=>{if(k.ro==2)F('M-15 -44H19Q29 -26 33 -8Q18 -3 2 -5Q-14 -3 -29 -8Q-25 -26 -15 -44Z',T,['M-34 -12Q2 -6 38 -12V2H-34Z',Td],['M12 -46H40V2H20Z',SM]);};
const ropa=(k,T,Td,Tl,a,m)=>{const cinto=()=>{F('M-20 -25H25V-19H-20Z','#4d352b');F('M-2.5 -26.500H6.5V-17.500H-2.5Z','#d9b45c',['M0 -24H4V-20H0Z','#4d352b'])};
 if(k.ro==0){F('M-13 -46H17L24 -11H-20Z',T,['M9 -46H30V-8H13Z',Td],['M-20 -19H28V-8H-20Z',osc(T,.14)],['M-9 -20H-7V-8H-9ZM10 -20H12V-8H10Z',osc(T,.42)],['M-13 -47H-6L2 -36L10 -47H18V-41H12L2 -31L-7 -41H-14Z',Tl]);ln('M-.5 -33L4.5 -30M4.5 -33L-.5 -30',1.6,'#f0d9ae');cinto()}
 if(k.ro==1){F('M-14 -46H18L21 -13H-17Z',T,['M10 -48H28V-10H12Z',Td],['M-14 -47H18V-42H-14Z',Tl]);ln('M-15 -36L-4 -26M-15 -29L-9 -24M-8 -41L8 -27M2 -41L17 -28M12 -41L19 -35M-4 -41L-15 -31M8 -41L-8 -26M18 -40L2 -26M19 -32L12 -26',1.2,osc(T,.4));cinto()}
 if(k.ro==3){F('M-14 -46H18L23 -11H-19Z','#565c6c',['M8 -46H30V-8H12Z','#434856']);ln('M-14 -17H20M-14 -13.500H21',1.4,'#8792a4');F('M-15 -46H19L20 -30Q12 -23 2 -22Q-9 -23 -16 -30Z',T,['M2 -48H26V-18H2Z',Td],['M-10 -43H-6V-30H-10Z',mix(T,'#ffffff',.55)],['M-16 -47H20V-43H-16Z',mix(T,'#ffffff',.3)]);cinto()}
 if(k.ro==2)F('M-14 -46H18L21 -13H-17Z',a,['M-6 -46H12L14 -10H-8Z',m],['M9 -48H28V-10H12Z',SM]);
 /* abrigo largo y túnica */
 if(k.ro==4){F('M-14 -46H18L28 -5H-24Z',T,['M10 -48H32V0H15Z',Td],['M-1 -46H5L7 -4H0Z',osc(T,.35)],['M-26 -10H30V-4H-26Z',mix(T,'#ffffff',.18)]);for(const y of[-37,-31,-14])dot(-4,y,1.7,1.7,'#d9b45c');cinto()}
 if(k.ro==5){F('M-13 -46H17L29 -3H-26Z',T,['M9 -48H32V0H14Z',Td],['M-2 -46H6L9 -2H-3Z',Tl],['M-28 -9H32V-3H-28Z','#d9b45c']);for(const[x,y]of[[-13,-17],[-9,-33],[17,-16],[14,-32]])F(`M${x} ${y-4}L${x+1.2} ${y-1.2}L${x+4} ${y}L${x+1.2} ${y+1.2}L${x} ${y+4}L${x-1.2} ${y+1.2}L${x-4} ${y}L${x-1.2} ${y-1.2}Z`,'#f6dc8a');ln('M-19 -23H23',3,'#d9b45c')}
 if(k.lu)ln('M-14 -29Q3 -20 20 -29M2 -45V-24',2,'#d9b45c')};
const ropaCuello=(k,T,Td)=>{if(k.ro==2){F('M-17 -47H21V-38H-17Z',T,['M10 -48H22V-36H10Z',Td]);dot(2,-40,4,4,'#f3cf57')}
 if(k.ro==4)for(const[x,y,r]of[[-15,-43,7],[-7,-40,7],[2,-38,7],[11,-40,7],[19,-43,7]]){dot(x+1,y+1.4,r,r*.8,'#c9b79a');dot(x,y,r,r*.8,'#f3ead8')}};
/* ic = como icono: puestas en un maniquí de tela, para que se entienda qué son */const hombros=(k,ic)=>{if(ic)F('M-5 -50H9V-44L20 -40L17 -8H-13L-16 -40L-5 -44Z','#d9c4a0',['M5 -54H26V-4H7Z','#bfa682'],['M-18 -13H22V-4H-18Z','#a58a66']);if(k.hm==3){for(const[x,y,r]of[[-19,-38,7.5],[23,-38,7.5],[-12,-35,7.5],[16,-35,7.5],[-4.500,-33,7.5],[8.500,-33,7.5]]){dot(x+1,y+2,r,r*.85,'#b9a68c');dot(x,y,r,r*.85,'#efe3cd');ln(`M${x-3} ${y}q2 -4 5 -2`,1.4,'#cdbb9e')}return}
if(k.hm)for(const[x,q]of[[-20,1],[24,-1]])at(x,-34,-.22*q,()=>{g.scale(.74,1.1);const u=k.hm==1?'#7a4f35':k.hm==4?'#e2e9f1':'#aab7c6',v=osc(u,.3);F('M-13 6Q-13 -8 0 -8Q13 -8 13 6Z',u,['M2 -10H16V8H4Z',v],['M-14 2H14V7H-14Z',k.hm==1?'#4d352b':k.hm==4?'#d9b45c':'#7f8ea2']);dot(-7,4.500,1.3,1.3,'#f3e6c8');dot(0,4.500,1.3,1.3,'#f3e6c8');dot(7,4.500,1.3,1.3,'#f3e6c8')});};
const ADORNO=[,'#b98a5a','#f4eee2','#5d6d86','#d3dbe6','#d98a4a','#f3cf57','#3a3560'],colgante=k=>{if(!k.am)return;ln('M-8 -41Q3 -30 14 -41',1.6,'#5b3a30');dot(3,-33,4.6,5,osc(ADORNO[k.am],.4));dot(2.6,-33.6,3.6,4,ADORNO[k.am]);dot(1.6,-35,1.1,1.1,'#ffffffcc')};
const gorro=(k,P)=>{if(k.go==1){F('M-38 -36Q-40 -75 4 -77Q45 -75 43 -36Z','#9aa8b8',['M12 -80H50V-30H22Q30 -58 12 -80Z','#75849a'],['M-28 -56Q-24 -68 -12 -71V-66Q-20 -62 -22 -52Z','#e6ecf4']);F('M-1 -80H7V-40H-1Z','#c9d3de',['M3 -82H9V-38H3Z','#8796aa']);F('M-41 -42Q4 -52 46 -42V-33Q4 -43 -41 -33Z','#66758b',['M24 -50H50V-28H24Z','#4f5c72']);for(const x of[-32,-16,20,36])dot(x,-40+(Math.abs(x-2)<20?-2:0),1.7,1.7,'#e6ecf4')}
  if(k.go==6){F('M-41 -40H-54V-47H-38Z','#4b5a70');F('M-36 -42V-54Q-34 -70 -14 -71H18Q39 -70 41 -54V-42Z','#8296ad',['M22 -75H45V-38H25Z','#64788f'],['M-26 -64H-21V-48H-26ZM-17 -66H-14V-54H-17Z','#c3d0da']);F('M-41 -45H46V-37H-41Z','#a9b9c8',['M24 -46H50V-36H24Z','#8296ad'])}
  if(k.go==2){F('M-43 2Q-54 -62 2 -76Q12 -84 22 -80Q18 -76 20 -72Q58 -56 48 2L38 -4Q44 -46 4 -47Q-36 -46 -33 -4Z','#50704e',['M20 -90H62V8H38Q48 -50 20 -90Z','#3b5641'],['M-33 -4Q-36 -46 4 -47Q44 -46 38 -4L41 -2Q48 -52 4 -53Q-40 -52 -36 -2Z','#7c9a6e'])}
  if(k.go==3){at(-36,-35,P.s*.12,()=>F('M2 -4L-24 -10L-18 -2L-26 6L-14 6L-16 14L4 4Z','#a93a3b',['M-28 2H4V16H-28Z','#832c35']));F('M-39 -40Q4 -51 44 -40V-31Q4 -42 -39 -31Z','#c4453f',['M24 -50H50V-28H24Z','#9a333a']);F('M-3 -48H11V-37H-3Z','#c9d3de',['M4 -50H13V-35H4Z','#8796aa'])}
  if(k.go==4){F('M-22 -44Q-22 -78 -6 -77L4 -72L16 -78Q34 -76 34 -44Z','#6b4636',['M14 -82H40V-40H20Z','#50332a'],['M-26 -56Q4 -62 38 -56V-46Q4 -52 -26 -46Z','#a93a3b']);F('M26 -54Q46 -66 44 -90Q30 -84 24 -62Z','#e6ecf4',['M30 -58L46 -88V-54Z','#b3becb']);F('M-58 -44Q-30 -58 4 -56Q40 -58 66 -46Q46 -34 4 -42Q-36 -34 -58 -44Z','#7d5440',['M6 -40L70 -54V-30H0Z','#5e3d30'])}
  if(k.go==5){F('M-37 -39Q4 -50 42 -39V-34Q4 -45 -37 -34Z','#d3dbe6',['M22 -48H50V-30H22Z','#9aa8b8']);F('M4 -58L13 -45L4 -36L-5 -45Z','#d3dbe6');F('M4 -54L10 -45L4 -39L-2 -45Z','#3f86d8',['M4 -56H12V-36H4Z','#2f62a8'])}
  if(k.go==7){F('M-39 -38Q-40 -76 4 -77Q46 -75 44 -38Z','#cf5b4a',['M16 -80H50V-34H26Q34 -58 16 -80Z','#a8443c'],['M-42 -58H48V-52H-42Z','#f6e2b8'],['M-42 -68H48V-65H-42Z','#4a78a8']);F('M-42 -46H47Q50 -40 47 -34H-42Q-45 -40 -42 -46Z','#f3ead8',['M24 -48H52V-32H26Z','#d6c6a8']);hat(-38,-44,80,8,'#cdbb9e',14,0,1.6);dot(4,-80,10,9,'#d6c6a8');dot(3,-81,8.500,8,'#fff6e2')}
  if(k.go==8){F('M4 -74Q12 -96 -20 -95Q-10 -88 -14 -80Q-8 -84 -4 -74Z','#c4453f',['M2 -98H14V-70H-2Q6 -84 2 -98Z','#9a333a']);F('M-38 -34L-43 -18Q-33 -22 -29 -36ZM42 -34L47 -18Q37 -22 33 -36Z','#8fa4bd',['M20 -40H56V-10H20Z','#6a7f9a']);F('M-40 -34Q-44 -76 4 -78Q48 -76 45 -34Z','#8fa4bd',['M14 -82H56V-16H26Q34 -58 14 -82Z','#6a7f9a'],['M-28 -56Q-24 -68 -12 -71V-66Q-20 -62 -22 -52Z','#eef3f8']);F('M-43 -46Q4 -58 48 -46V-35Q4 -46 -43 -35Z','#5b6e8a',['M24 -56H52V-30H24Z','#475874']);dot(3,-78,4.500,4,'#d9b45c')}
  if(k.go==9){F('M-46 -48Q-56 -74 -10 -76Q46 -80 50 -54Q46 -42 4 -45Q-32 -42 -46 -48Z','#8a3f58',['M14 -82H56V-38H22Q36 -60 14 -82Z','#6b2f46']);F('M-36 -46Q4 -54 42 -45V-39Q4 -47 -36 -39Z','#5b2a3c');ln('M-6 -76q-2 -6 2 -9',3.4,'#5b2a3c')}
  if(k.go==10){for(const q of[-1,1])at(q<0?-38:42,-46,q*(-.18+(P?.s||0)*.05),()=>{g.scale(q,1);F('M-4 6Q16 0 34 -34Q20 -28 14 -30Q18 -22 8 -22Q10 -14 0 -14Z','#fffaf0',['M-6 -8L36 -24V10H-6Z','#cdd9e6'])});F('M-38 -36Q-40 -75 4 -77Q45 -75 43 -36Z','#e2e9f1',['M12 -80H50V-30H22Q30 -58 12 -80Z','#b3c0d0'],['M-28 -56Q-24 -68 -12 -71V-66Q-20 -62 -22 -52Z','#ffffff']);F('M-1 -82H8V-40H-1Z','#d9b45c',['M4 -84H10V-38H4Z','#b8923f']);F('M-41 -43Q4 -53 46 -43V-33Q4 -43 -41 -33Z','#d9b45c',['M24 -52H50V-28H24Z','#b8923f'])}
  if(k.go==12){F('M-17 -46L-20 -88Q3 -95 26 -88L23 -46Z','#3a3a4c',['M8 -96H32V-40H10Q16 -66 8 -96Z','#292838'],['M-14 -82H-10L-8 -60H-12Z','#6a6a82'],['M-22 -61Q3 -55 28 -61V-50H-22Z','#d3dbe6'],['M8 -62H30V-48H10Z','#9aa8b8']);F('M-36 -47Q3 -57 42 -47Q40 -37 3 -40Q-34 -37 -36 -47Z','#3a3a4c',['M10 -58H46V-34H12Z','#292838'])}
  if(k.go==11){F('M-38 -39Q4 -51 43 -39V-33Q4 -45 -38 -33Z','#f3cf57',['M22 -50H52V-28H22Z','#cf9c3a']);F('M-10 -66Q-17 -42 3 -40Q23 -42 16 -66Q13 -51 3 -51Q-7 -51 -10 -66Z','#fff2c0',['M3 -70H24V-36H3Z','#f0cf6a']);dot(3,-59,4.500,4.500,'#8fd4f0');dot(2,-60.500,1.500,1.500,'#fff');for(const x of[-24,29])dot(x,-41,3,3,'#8fd4f0')}};
function animal(P,k,job,wt){const a=PELO[k.a],b=k.b==k.a?osc(PELO[k.b],.35):PELO[k.b],m=PELO[k.m],d=osc(a),ves=k.ro!=null,T=k.lu&&k.ro==3?'#e2e9f1':TELA[ves?k.te||0:0],bota=ves?osc(T,.45):0,man=ves&&k.ro!=2?osc(T,.1):0,Td=osc(T),Tl=mix(T,'#fff3c4',.6),dog=k.sp==1,coon=k.sp==2,mask=k.pt==2&&!coon,fin=mask?b:a,osco=coon?b:fin,mano_=osco==a?a:mix(osco,a,.18),an5=k.co==4;
 const con=wt!=null&&wt>=0,pw=P.n?4:P.w||0,an=[0,-4,0,4,0,5][P.l||0],[hx,hy,ang]=con?MANO[job][pw]:[...PUNO[pw],0],atras=pw==2&&hx<-9,ux=hx+(pw?0:P.l==5?7:an),uy=hy+(pw?0:(P.l==5?-13:0)+P.s*.6),
  arma=()=>at(ux,uy,ang+(pw?0:P.s*.03+(P.l==5?-.15:0)),()=>ARMAS[job](P,wt));
 /* al coger impulso, el arma y su brazo quedan detrás del cuerpo: no tapan la cara */
 if(atras){if(con)arma();brazo(-9,-37,ux,uy,-5,a,mano_,con?0:7.5,man)}
 /* capa por detrás */
 ropaDetras(k,T,Td);
 /* cola */
 at(-14,-20,P.s*(k.co==1?.25:.1),()=>{if(an5){const q=k.b==k.a?osc(a,.5):b;F('M4 7L-12 8Q-40 4 -42 -22Q-44 -46 -29 -52Q-14 -50 -14 -32Q-14 -14 4 -9Z',a,['M-50 -60H-8V-43H-50Z',q],['M-50 -35L-8 -38V-29L-50 -26Z',q],['M-50 -17L-10 -22L-6 -13L-44 -6Z',q],['M-32 12L-18 -6L-10 -4L-20 14Z',q],['M-20 -54H-8V-20L-20 -26Z',SM])}
  if(k.co==0)F('M4 8L-18 6Q-34 0 -32 -22L-34 -40Q-28 -47 -20 -41L-19 -20Q-18 -8 4 -8Z',fin,...(k.pt==1?[['M-40 -30H-16V-23H-40Z',b],['M-40 -17L-14 -14V-8L-40 -10Z',b]]:[]),['M-40 -50H-14V-36H-40Z',k.pt==1||k.pt==3||k.pt==5?m:fin]);
  if(k.co==1)F('M6 6L-10 4L-24 -14L-20 -26L-10 -20L-4 -8L6 -8Z',mask||k.pt==5?b:a,['M-30 -30H-6V-17H-30Z',m]);
  if(k.co==2)F('M4 6Q-26 10 -34 -10Q-38 -32 -18 -36Q0 -36 0 -20Q-2 -10 -14 -12Q-10 -20 -16 -22Q-24 -20 -20 -8Q-14 0 4 -6Z',fin,['M-26 -40H4V-22H-20Z',m]);
  if(k.co==5)F('M4 8Q-26 14 -40 -6Q-52 -30 -38 -50Q-20 -44 -18 -26Q-14 -10 4 -8Z',fin,['M-56 -56H-12L-22 -36L-30 -40L-38 -30L-56 -32Z',m],['M-30 14L-14 -10L6 -8V14Z',SM]);if(k.co==6)ln('M2 0Q-20 6 -28 -8T-46 -20',4.500,'#d99a94');
  if(k.co==3){F('M4 4L-14 -2L-16 -10L4 -6Z',fin);for(const[x,y,r]of[[-20,-12,10],[-14,-19,9],[-25,-20,9]])dot(x,y,r,r,k.pe==1?a:fin)}});
 /* patas: P.l = paso de la marcha a trompicones */
 const pie=[[0,0,0,0],[-7,0,8,-4],[0,-5,0,0],[8,-4,-7,0],[0,0,0,-5],[-6,-5,7,-2]][P.l||0];g.save();g.translate(pie[0],pie[1]);foot(-12,osco,bota||osc(osco,.3));g.restore();g.save();g.translate(pie[2],pie[3]);foot(3,osco,bota||osc(osco,.3));g.restore();
 /* cuerpo y ropa */
 if(!ves)F('M-12 -46H16Q26 -26 19 -13H-15Q-22 -26 -12 -46Z',a,['M-4 -46H12Q19 -26 13 -12H-6Q-12 -28 -4 -46Z',m],['M10 -48H30V-10H13Q19 -28 10 -48Z',SM]);
 ropa(k,T,Td,Tl,a,m);
 if(!atras)brazo(-12,-37,P.l==5?-31:pw==1||pw==3?-27:-22-an,P.l==5?-33:pw==1||pw==3?-27:-21,P.l==5?-3:3,a,mano_,0,man);
 /* brazo de delante: por debajo de la cabeza; la mano y el arma van después */
 const cod=pw==4?12:pw==1||pw==3?2:pw==2?-4:4,x0=pw==2?-7:pw==4?16:14;const cierra_=atras?brazo(13,-36,31,-29,5,a,mano_,0,man):brazo(x0,-36,ux,uy,cod,a,mano_,con?0:pw==1?8:pw==3?7:pw==4?11:0,man);
 ropaCuello(k,T,Td);
 if(k.bf){F('M-19 -48H23V-37H-19Z','#eab542',['M9 -50H26V-35H9Z','#c9912d'],['M-14 -50h5v16h-5ZM4 -50h5v16h-5Z','#fff0b8']);F('M-15 -40L-27 -20L-16 -22L-7 -39Z','#eab542',['M-28 -26L-10 -29V-24L-28 -20Z','#fff0b8'])}
 hombros(k);colgante(k);
 /* cabeza */
 at(2,P.s*1.1-44,P.s*.015,()=>{const oc=mask?b:a,oi=mix(oc,'#f0a090',.45);
  /* orejas redondas */const redonda=()=>{for(const[x,q]of[[-25,oc],[30,osc(oc,.18)]]){dot(x,-47,13.5,14,q);dot(x+(x<0?1:-1),-45,8,9,coon?mix(m,'#ffffff',.35):oi);dot(x+(x<0?1.5:-1.5),-42,5,6,osc(oc,.5))}};
  const punta=(q)=>{const s=k.or==1?1.28:1;for(const[x,f]of[[-22,1],[26,-1]]){g.save();g.translate(x,-40);g.scale(f*s,s);F('M-15 6L-14 -24Q-11 -28 -7 -25L13 -2L14 10Z',f>0?oc:osc(oc,.18),['M-10 -18L2 -4L-10 2Z',oi]);g.restore()}};
  const pelos=k.pe==1&&(()=>{F('M-34 -34L-46 -26L-39 -23L-49 -13L-40 -11L-44 0L-30 2L-20 -30Z',k.pt==3||mask?m:a);F('M38 -34L50 -26L43 -23L53 -13L44 -11L48 0L34 2L24 -30Z',osc(k.pt==3||mask?m:a,.16))});if(pelos&&k.go!=2)pelos();
  /* un casco, un gorro o una capucha las tapa del todo: que no asomen trozos sueltos */const tapa=[1,2,6,7,8,9,10].includes(k.go);if(k.or<2&&!tapa)punta();if(k.or==5&&!tapa)redonda();
  if(k.or==4&&!tapa){F('M-34 -34Q-38 -54 -26 -56L-8 -46Z',a);F('M38 -34Q42 -54 30 -56L12 -46Z',d)}
  /* carrillos de mapache */if(coon&&!pelos&&k.go!=2){F('M-32 -30L-44 -16L-36 -14L-42 -3L-24 1L-20 -26Z',m);F('M36 -30L48 -16L40 -14L46 -3L28 1L24 -26Z',osc(m,.16))}
  const dib=[];if(k.pt==1)dib.push(['M-7 -54H-1L-3 -36ZM2 -54H9L6 -33ZM12 -54H18L14 -37Z',b],['M-42 -26L-27 -23L-42 -19ZM-42 -14L-28 -12L-42 -7Z',b],['M46 -26L34 -23L46 -19ZM46 -14L35 -12L46 -7Z',b]);
  if(mask)dib.push(['M-10 -40Q6 -48 22 -40Q40 -24 32 4H-18Q-28 -24 -10 -40Z',b]);if(k.pt==3)dib.push(['M3 -52H10Q11 -32 26 -20Q42 -8 38 6H-24Q-30 -8 -14 -20Q2 -32 3 -52Z',m]);
  if(k.pt==4)dib.push(['M-32 -42a5 5 0 1 0 .1 0ZM-22 -8a4 4 0 1 0 .1 0ZM6 -48a5 4 0 1 0 .1 0ZM30 -44a4 5 0 1 0 .1 0ZM36 -14a4 4 0 1 0 .1 0ZM-36 -22a3 4 0 1 0 .1 0Z',b]);
  if(k.pt==5)dib.push(['M-40 -54H-1L3 -24Q0 -6 -16 -5L-40 -8Z',b]);if(k.pt==6)dib.push(['M-42 -54H4L-4 -34L-20 -28L-42 -30Z',b],['M22 -54H46V-26L30 -30Z',m],['M20 -12L46 -20V6H26Z',b]);
  if(k.sp==3)dib.push(['M-27 -56H-6Q-1 -30 -5 -8H-25Q-31 -30 -27 -56ZM18 -56H37Q42 -30 36 -8H18Q12 -30 18 -56Z',b]);
  if(coon){const cl_=mix(m,'#ffffff',.45);dib.push(['M-44 -34L-12 -39L2 -31H12L26 -39L48 -34V-26H-44Z',cl_],['M1 -54H13L11 -30L9 -14H5L3 -30Z',k.b==k.a?osc(a,.4):b],['M-44 -27Q-30 -37 -12 -36Q2 -34 4 -20Q1 -9 -14 -8Q-30 -4 -44 -9ZM50 -27Q42 -37 26 -36Q12 -34 10 -20Q13 -9 28 -8Q40 -4 50 -9Z',k.b==k.a?osc(a,.4):b])}const morro=coon?'M-14 5Q-14 -9 0 -14H14Q28 -9 28 5Z':dog?'M-5 4Q-6 -14 10 -15Q26 -14 29 4Z':'M-12 4L-8 -11Q6 -20 20 -11L25 4Z';if(!(mask&&!dog))dib.push([morro,m]);
  F(dog?'M-26 -46H30Q39 -46 39 -34V-10Q39 1 26 1H-20Q-34 1 -34 -10V-34Q-34 -46 -26 -46Z':'M-37 -36Q-36 -50 -18 -50H22Q41 -50 41 -36Q43 -8 34 -2Q28 1 0 1Q-26 1 -32 -2Q-40 -8 -37 -36Z',a,...dib,['M26 -54H50V8H31Q38 -20 26 -54Z',SM]);
  if(k.pe==2){for(const[x,y,r]of[[-18,-50,11],[-4,-55,12],[11,-55,12],[25,-49,11]])dot(x,y,r,r,x>15?d:a);for(const[x,y]of[[-18,-51],[-3,-56],[12,-56],[25,-50]])ln(`M${x-5} ${y}q3 -6 7 -2q2 4 -2 5`,1.8,osc(a,.3))}
  /* ojos */
  for(const[x,s]of[[-11,1],[24,-1]]){const y=-22;E(x,y,11,P.b,x>0?osc(coon?b:a,.18):coon||k.pt==5||mask?b:a,P.x==6?.45:k.ge==1&&!P.x?.42:0,k.ge==1?{dy:2.5}:{});const dor=k.ge==1&&!P.x;if(k.ir&&!P.b){dot(x+1.5,y+(dor?3:.8),6.6,7,IRIS[k.ir]);dot(x+1.5,y+(dor?3.4:1),3.6,4.2,DK);dot(x-1,y-(dor?.2:2.4),2,2,'#fffaf0');if(dor){g.fillStyle=x>0?osc(coon?b:a,.18):coon||k.pt==5||mask?b:a;g.beginPath();g.arc(x,y,11.3,Math.PI*1.05,Math.PI*1.95);g.fill();ln(`M${x-11} ${y-1.8}H${x+11}`,2,DK)}}
   const c=coon?osc(b,.35):PELO[k.a]==PELO[5]&&k.pt!=3?'#8d86a0':osc(a,.6);const ce=P.x==1||P.x==2?2:P.x==4||P.x==6?3:P.b>1?0:k.ge;if(ce==2)ln(`M${x-8*s} ${y-17}L${x+7*s} ${y-11.5}`,3.2,c);if(ce==3)ln(`M${x-8*s} ${y-12.5}L${x+4*s} ${y-16}`,3,c)}
  if(dog){F('M3 -16H18Q19 -7 10.5 -6Q2 -7 3 -16Z',DK,['M5 -15H10V-13H5Z','#8b7580']);if(k.rz!=2&&!P.x)F('M7 -1H15V4Q11 8 7 4Z','#e36c68');ln('M10.5 -7V-2H4M10.5 -2H17',1.9,DK)}else if(coon){F('M1 -14Q7 -17 13 -14Q13 -7 7 -6Q1 -7 1 -14Z',DK,['M3 -14H7V-11H3Z','#8b7580']);ln('M7 -6V-2M2 -3Q7 1 12 -3',2,DK)}else{F('M3 -13H11L7 -8Z','#d8574f');ln('M3 -4Q7 -7 11 -4',2,DK);ln('M-14 -8L-24 -10M-14 -5L-24 -4M28 -8L38 -10M28 -5L38 -4',1,'#fffaf088')}
  if(P.x)at(dog?10.5:7,dog?-1:-4,0,()=>{const x=P.x;if(x==2)F('M-9 -5H9Q10 6 0 6Q-10 6 -9 -5Z','#7a2f3c',['M-10 -6H10V-2H-10Z','#fffaf0'],['M-5 3H5V8H-5Z','#e36c68']);if(x==3)F('M-9 -4H9Q8 6 0 6Q-8 6 -9 -4Z','#7a2f3c',['M-6 2H6V8H-6Z','#e36c68']);if(x==4)dot(0,1,4.5,5.5,'#7a2f3c');if(x==1){F('M-8 -2H8V4H-8Z','#fffaf0');ln('M-8 -2H8V4H-8ZM-3 -2V4M3 -2V4',1.6,DK)}if(x==5||x==6){dot(0,-1,10,4,k.pt==2&&!dog?b:m);ln('M-8 1q4 -5 8 0t8 0',2.2,DK)}});
  if(k.pn){F('M-37 -13Q4 -21 41 -13Q42 -4 36 0Q24 3 5 13Q-16 3 -32 0Q-39 -5 -37 -13Z',k.pn,['M20 -20H48V16H8Q24 0 20 -20Z',osc(k.pn)],['M-24 -7h4v4h-4ZM-10 -10h4v4h-4ZM4 -8h4v4h-4ZM-4 0h4v4h-4ZM12 0h4v4h-4ZM20 -10h4v4h-4Z',mix(k.pn,'#ffffff',.5)])}
  if(k.oj){ln('M-34 -37L38 -21',2.6,DK);dot(24,-23,11.500,11.500,DK);dot(21,-26,3,2.4,'#6b5a68')}if(k.ct&&!k.mk)ln('M-20 -37L-5 -9M-18 -27L-11 -30M-13 -17L-6 -20',2.2,'#c25f5a');if(k.mk){F('M-37 -42Q0 -52 38 -42L35 -19Q18 -5 3 -15Q-13 -5 -35 -18Z','#dfe6ee',['M6 -54H44V0H10Q16 -24 6 -54Z','#aebccd']);for(const x of[-17,17]){F(`M${x-10} -27Q${x} -38 ${x+10} -27Q${x} -17 ${x-10} -27Z`,'#2a2338');dot(x+(x<0?1:-1),-27,3.4,4.4,P.b?'#2a2338':'#8fd4f0')}ln('M0 -46V-22',2,'#8d9db2')};
  if(!k.pn)blush(-24,-8);if(!k.pn)blush(34,-8,'#d2503f');if(P.x==6){F('M36 -40Q29 -28 36 -26Q43 -28 36 -40Z','#9fd8f5')}
  /* orejas que cuelgan */
  if((k.or==2||k.or==3)&&k.go!=2){const q=k.pt==5||mask||k.pt==4?b:osc(a,.16),l=k.or==3?1.35:1,z=k.pe==2;at(-31,-38,P.c*.05,()=>{g.scale(1,l);F('M4 -4L-10 2Q-19 20 -14 34Q-6 38 1 31Q6 18 6 0Z',q,['M-20 22L6 16V44H-20Z',osc(q)]);if(z)for(const[x,y]of[[-9,26],[-2,30],[-12,17]])dot(x,y,8,7,q)});at(37,-38,-P.c*.05,()=>{g.scale(1,l);F('M-3 -4L9 2Q17 18 13 32Q6 36 0 30Q-4 16 -4 0Z',osc(q));if(z)for(const[x,y]of[[8,26],[3,30],[11,17]])dot(x,y,8,7,osc(q))})}
  /* yelmo, capucha, cinta, sombrero de ala y diadema; 6 = cazuela */
  gorro(k,P);});
 if(atras)return;
 if(!con){if(pw==1||pw==3)ln(`M${ux+4} ${uy-5}v3M${ux+6} ${uy}v3`,1.6,osc(mano_,.25));
  if(pw==4){const q=mix(m,'#f0a090',.4);dot(ux,uy,11,11,mano_);for(const[x,y]of[[-9,-10],[0,-14],[9,-10]]){dot(ux+x,uy+y,4.6,5,mano_);dot(ux+x,uy+y+1,2.4,2.6,q)}dot(ux+1,uy+2,6,5.6,q)}return}
 /* el arma, y los dedos por encima del mango */arma();if(job!=1)cierra_()}

/* Aspecto = animal + lo que lleva puesto (h.e: arma, cuerpo, cabeza, cuello) */
const aspecto=h=>{const k=sano(h.k),e=h.e||[];for(const id of e){const q=EQ[id];if(q)Object.assign(k,q.v)}return k},armaDe=h=>EQ[h.e?.[0]]?.t??-1;
const cacheA=new Map(),clave=h=>JSON.stringify([h.k,h.j,h.e]);
const DE_HEROE=['bl','a0','a1','a2','a3','salto','carga','golpe','sigue','arriba','dolor','feliz','susto','debil','ko'];
function figura(h){const c=clave(h);if(!cacheA.has(c)){if(cacheA.size>5)cacheA.delete(cacheA.keys().next().value);const k=aspecto(h),t=armaDe(h);cacheA.set(c,cut(244,175,P=>animal(P,k,h.j,t),{n:6,p:DE_HEROE,W:{golpe:310,sigue:310,carga:270,arriba:240}}))}return cacheA.get(c)}
const retrato=(h,P)=>one(200,175,P=>animal(P,aspecto(h),h.j,armaDe(h)),P||{s:0,c:1,b:0,w:0});
