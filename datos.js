/* ================= REGLAS Y CONTENIDO ================= */
/* Forma de cada golpe: f = coreografía (tajo, salto, rayo, carga, cielo, conjuro, lluvia); ts = instantes en que hay que pulsar */
const OFICIO=[
 {n:'Espadachín',d:'Rápido y equilibrado. Sus tajos encadenan golpes.',hp:11,pm:6,at:2,df:0,am:['Espada corta','Sable de acero','Mandoble'],duo:'más daño',
  b:{n:'Espadazo',f:'tajo',ts:[1.25],p:0},h:[{n:'Doble tajo',c:3,lv:1,f:'tajo',ts:[1.2,1.75],p:0,d:'Dos golpes al mismo enemigo.'},{n:'Remolino',c:4,lv:2,f:'giro',ts:[1.5],p:1,all:1,d:'Golpea a todos.'},{n:'Corte estelar',c:6,lv:4,f:'cielo',ts:[2],p:7,d:'Un tajo tremendo desde el cielo.'}]},
 {n:'Guardián',d:'Aguanta mucho y protege al equipo.',hp:15,pm:6,at:1,df:1,am:['Rodela de roble','Escudo de hierro','Escudo de la guardia'],duo:'aturde',
  b:{n:'Escudazo',f:'salto',ts:[1.3],p:0},h:[{n:'Placaje',c:3,lv:1,f:'carga',ts:[1.3],p:1,fl:2,d:'Golpea y deja al enemigo sin su próximo turno.'},{n:'Muralla',c:3,lv:2,f:'conjuro',ts:[1.1],k:4,p:0,tg:'H',d:'El equipo recibe la mitad de daño varias rondas.'},{n:'Terremoto',c:6,lv:4,f:'cielo',ts:[2],p:3,all:1,d:'Sacude a todos los enemigos.'}]},
 {n:'Mago',d:'Cura al equipo y su magia atraviesa corazas.',hp:10,pm:10,at:1,df:0,am:['Báculo de cuarzo','Báculo de zafiro','Báculo de rubí'],duo:'cura al equipo',
  b:{n:'Destello',f:'rayo',ts:[1.35],p:0},h:[{n:'Curar',c:3,lv:1,f:'conjuro',ts:[1.1],k:2,p:4,tg:'H',d:'Recupera vida a los dos.'},{n:'Chispa',c:3,lv:2,f:'rayo',ts:[1.35],p:4,fl:1,d:'Rayo fuerte que ignora la coraza.'},{n:'Lluvia de luz',c:6,lv:4,f:'lluvia',ts:[1.3,1.8,2.3],p:0,all:1,fl:1,d:'Tres oleadas sobre todos.'}]},
 {n:'Lancero',d:'Golpes fuertes desde lejos con su lanza. Empieza con una zanahoria.',hp:11,pm:6,at:2,df:0,am:['Zanahoria','Lanza de acero','Alabarda'],duo:'golpea a todos',
  b:{n:'Lanzada',f:'carga',ts:[1.3],p:0},h:[{n:'Estocada',c:3,lv:1,f:'carga',ts:[1.3],p:3,fl:1,d:'Atraviesa cualquier coraza.'},{n:'Primeros auxilios',c:4,lv:2,f:'conjuro',ts:[1.1],k:2,p:3,fl:4,tg:'H',d:'Recupera algo de vida y de magia a los dos.'},{n:'Salto dragón',c:5,lv:4,f:'cielo',ts:[2.1],p:7,fl:1,d:'Salta fuera de la vista y cae en picado.'}]}];
const DUOS={'00':'Danza de aceros','01':'Yunque y filo','02':'Filo de luz','03':'Tijera de acero','11':'Doble portazo','12':'Muro de luz','13':'Catapulta','22':'Aurora doble','23':'Cometa de acero','33':'Bosque de lanzas'};
const nDuo=h=>DUOS[[h[0].j,h[1].j].sort().join('')];
/* mv = cómo ataca · alt = altura de los grandes · jf = jefe (no se puede huir) */
const ENE={rata:{n:'Ratero',hp:10,at:3,df:0,xp:4,co:3,r:24,k:.8,mv:'navaja',alt:56},erizo:{n:'Erizo tirador',hp:13,at:4,df:0,xp:5,co:4,r:26,k:.8,mv:'espora',alt:56},jabato:{n:'Jabalí',hp:13,at:4,df:2,xp:8,co:6,r:36,k:.95,mv:'embiste',alt:60},
 cuervo:{n:'Cuervo ladrón',hp:10,at:3,df:0,xp:5,co:5,r:24,k:.95,mv:'pica'},zancudo:{n:'Zancudo',hp:11,at:3,df:0,xp:6,co:5,r:26,k:.95,mv:'pica'},murcielago:{n:'Murciélago',hp:10,at:3,df:0,xp:6,co:5,r:26,k:.95,mv:'pica'},
 muneco:{n:'Muñeco de Pip',hp:26,at:1,df:0,xp:0,co:0,r:30,k:.85,mv:'embiste',alt:66},zorro:{n:'Rufo',hp:56,at:4,df:0,xp:18,co:20,r:36,k:1,mv:'espantajo',alt:66,jf:1},cangrejo:{n:'Pinzón',hp:105,at:5,df:1,xp:30,co:25,r:50,k:1,mv:'cangrejo',alt:52,jf:1},tejona:{n:'La Tejona',hp:165,at:7,df:0,xp:40,co:30,r:44,k:1,mv:'reina',alt:84,jf:1},
 lobo:{n:'Lobo mercenario',hp:12,at:3,df:0,xp:10,co:7,r:30,k:.88,mv:'navaja',alt:60},comadreja:{n:'Lancera',hp:14,at:3,df:1,xp:12,co:8,r:30,k:.86,mv:'espora',alt:56},tocho:{n:'Tocho',hp:240,at:8,df:2,xp:60,co:40,r:58,k:.95,mv:'cangrejo',alt:104,jf:1},ceniza:{n:'Ceniza',hp:300,at:9,df:0,xp:70,co:0,r:38,k:1,mv:'ceniza',alt:62,jf:1},colmillo:{n:'Capitán Colmillo',hp:430,at:10,df:1,xp:100,co:60,r:66,k:.95,mv:'olvido',alt:116,jf:1},
 oso:{n:'Bardo',hp:270,at:8,df:1,xp:50,co:40,r:62,k:.95,mv:'caracol',alt:104,jf:1}};
const alto=t=>ENE[t].alt||34,vidaE=(t,z)=>Math.round(ENE[t].hp*(ENE[t].jf?1:ZONAS[z].nv)),danoE=(t,z)=>ENE[t].at+(ENE[t].jf?0:Math.round((ZONAS[z].nv-1)*3));
const OBJ={ga:{n:'Vendas',d:'Recuperan 8 de vida.',pr:4},zu:{n:'Tónico',d:'Recupera 6 de magia.',pr:6},pl:{n:'Sales',d:'Levantan a un compañero caído.',pr:10}};
/* Equipo: s = sitio (0 arma, 1 cuerpo, 2 cabeza, 3 cuello), lo que suma y v = cómo se ve puesto */
const SITIO=['Arma','Cuerpo','Cabeza','Hombros'],SUMA={at:'fuerza',df:'defensa',mh:'vida',mp:'magia'};
const EQ={tun:{s:1,n:'Jubón de cuero',df:1,pr:14,v:{ro:0,te:8}},pet:{s:1,n:'Chaleco acolchado',mh:4,pr:14,v:{ro:1,te:1}},cap:{s:1,n:'Capa de explorador',mh:2,mp:4,pr:24,v:{ro:2,te:11}},tu2:{s:1,n:'Coraza de acero',df:2,pr:40,v:{ro:3,te:9}},
 caz:{s:2,n:'Cazuela',df:1,pr:18,v:{go:6}},yel:{s:2,n:'Yelmo de hierro',df:1,mh:4,pr:32,v:{go:1}},set:{s:2,n:'Capucha de cazador',mh:5,pr:18,v:{go:2}},laz:{s:2,n:'Cinta de combate',at:1,pr:26,v:{go:3}},mag:{s:2,n:'Sombrero de ala ancha',mp:5,pr:18,v:{go:4}},flo:{s:2,n:'Diadema de plata',mh:2,mp:2,pr:14,v:{go:5}},buf:{s:3,n:'Hombreras de cuero',df:1,pr:20,v:{hm:1}},cac:{s:1,n:'Capa de la banda',df:2,mp:4,pr:60,v:{ro:2,te:10}},bu2:{s:3,n:'Hombreras de acero',df:1,mh:5,pr:60,v:{hm:2}}};
OFICIO.forEach((o,j)=>o.am.forEach((n,t)=>EQ['a'+j+t]={s:0,j,t,n,at:t+1,pr:[8,20,45][t],v:{}}));
const VENTA=['tun','pet','cap','tu2','caz','yel','set','mag','laz','flo','buf'],leeEq=q=>Object.keys(SUMA).filter(k=>q[k]).map(k=>`+${q[k]} ${SUMA[k]}`).join(', ');
const su=(h,k)=>(h.e||[]).reduce((a,id)=>a+(EQ[id]?.[k]||0),0),AT=h=>h.at+su(h,'at'),DF=h=>h.df+su(h,'df'),MH=h=>h.mh+su(h,'mh'),MP=h=>h.mp+su(h,'mp'),vaCon=(h,id,s)=>EQ[id]&&EQ[id].s==s&&(s||EQ[id].j==h.j);
const sinArma=A=>A.h.filter(h=>!h.e[0]&&!A.eq.some(id=>vaCon(h,id,0)));
const falta=l=>5+6*l+l*l,TOPE=12;// experiencia por nivel

