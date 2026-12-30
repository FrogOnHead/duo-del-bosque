/* Pinceles de cera, vecinos, enemigos base y claro del combate */
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),D=2.5;
let sd=7,g;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,R=(a,b)=>a+rnd()*(b-a);
const mk=(w,h,k=D)=>{const c=document.createElement('canvas');c.width=w*k;c.height=h*k;const x=c.getContext('2d');x.scale(k,k);x.lineCap='round';x.lineJoin='round';return[c,x]};
/* Pincel del fondo: color plano con un degradado leve y pocos trazos */
function paint(p,f,[x,y,w,h],k=1){g.fillStyle=f;g.fill(p);g.save();g.clip(p);g.shadowColor='transparent';const q=g.createLinearGradient(x+w*.2,y,x+w*.8,y+h);q.addColorStop(0,`rgba(255,250,190,${.2*k})`);q.addColorStop(.5,'rgba(120,150,150,0)');q.addColorStop(1,`rgba(20,30,90,${.2*k})`);g.fillStyle=q;g.fillRect(x-5,y-5,w+10,h+10);
 const n=cl(w*h/420,2,160);for(let i=0;i<n;i++){const a=R(x,x+w),b=R(y,y+h),l=R(2,8);g.strokeStyle=i%2?'rgba(255,255,225,.11)':'rgba(40,25,80,.08)';g.lineWidth=R(.6,1.6);g.beginPath();g.moveTo(a,b);g.lineTo(a+l*.4,b+l);g.stroke()}g.restore()}
function blob(x,y,a,b,f,r=0,k=1){const p=new Path2D();p.ellipse(x,y,a,b,r,0,7);const c=Math.cos(r),s=Math.sin(r),w=Math.hypot(a*c,b*s),h=Math.hypot(a*s,b*c);paint(p,f,[x-w,y-h,w*2,h*2],k)}
const sh=(d,f,b,k)=>paint(new Path2D(d),f,b,k);
const ln=(d,w,f)=>{g.strokeStyle=f;g.lineWidth=w;g.stroke(new Path2D(d))};
const dot=(x,y,a,b=a,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
const at=(x,y,r,f)=>{g.save();g.translate(x,y);g.rotate(r);f();g.restore()};
/* ---------- Personajes: formas planas, sombras de corte duro ---------- */
const DK='#40313c';
// F(forma, color, [sombra, color]...) : las sombras quedan recortadas dentro de la forma
const F=(d,f,...s)=>{const p=new Path2D(d);g.fillStyle=f;g.fill(p);if(s.length){g.save();g.clip(p);for(const[e,c]of s){g.fillStyle=c;g.fill(new Path2D(e))}g.restore()}};
// Rubor y rayitas de cera
const hat=(x,y,w,h,c,n=5,k=.35,t=1.7)=>{for(let i=0;i<n;i++){const a=x+w*i/(n-1);ln(`M${a} ${y+h}L${a+h*k} ${y}`,t,c)}};
const blush=(x,y,c='#e8705f')=>{dot(x,y,6,4,c+'66');hat(x-5,y-3,8,6,c+'aa',4,.4,1.2)};
// Ojo de disco: r tamaño, l párpado (0..1), skin color del párpado
// b: 0 abierto, 1 parpadeo, 2 dolor (><), 3 feliz (^^), 4 susto (pupila pequeña), 5 fuera de combate (x)
const E=(x,y,r,b,skin,l=0,o={})=>{if(b==2||b==3||b==5){dot(x,y,r,r*1.03,skin);const q=r*.62,s=x<(o.cx??5)?1:-1,w=Math.max(2.4,r*.3);ln(b==2?`M${x-q*s} ${y-q}L${x+q*s} ${y}L${x-q*s} ${y+q}`:b==3?`M${x-q} ${y+q*.45}Q${x} ${y-q*1.35} ${x+q} ${y+q*.45}`:`M${x-q} ${y-q}L${x+q} ${y+q}M${x+q} ${y-q}L${x-q} ${y+q}`,w,DK);return}
 if(b==4){dot(x,y,r*1.08,r*1.14,'#fffaf0');dot(x+(o.dx??1.5),y,r*.27,r*.3,DK);return}dot(x,y,r,r*1.03,o.w||'#fffaf0');const px=x+(o.dx??1.5),py=y+(o.dy??.8);
 if(o.flat)dot(px,py,r*.68,r*.46,DK);else dot(px,py,r*.57,r*.62,o.p||DK);
 dot(px-r*(o.flat?.3:.2),py-r*(o.flat?.14:.27),r*.17,r*.17,'#fffaf0');
 if(b||l){g.save();g.beginPath();g.ellipse(x,y,r+.4,r*1.03+.4,0,0,7);g.clip();g.fillStyle=skin;g.fillRect(x-r-1,y-r*1.1,r*2+2,r*2.2*(b?1:l));g.restore();const yy=y-r*1.1+r*2.2*(b?.72:l),q=Math.sqrt(Math.max(0,1-((yy-y)/(r*1.03))**2))*r;ln(`M${x-q} ${yy}H${x+q}`,2,DK)}};
const foot=(x,leg,shoe,w=9)=>{F(`M${x} -16H${x+w}V-3H${x}Z`,leg,[`M${x+w*.6} -16H${x+w}V-3H${x+w*.6}Z`,'#0000001c']);F(`M${x-1} -5H${x+w+1}L${x+w+6} 0H${x-1}Z`,shoe)};

/* Cera: bordes rotos y grano sobre todo el dibujo, contornos interiores incluidos */
const NS=256,NA=new Float32Array(NS*NS).map(()=>rnd()-.5),NB=new Float32Array(NS*NS).map(()=>rnd()-.5);
function wax(cv,amp,grain){const w=cv.width,h=cv.height,x=cv.getContext('2d'),I=x.getImageData(0,0,w,h),s=new Uint32Array(I.data.buffer.slice(0)),O=new Uint32Array(I.data.buffer),d=I.data;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=((j>>1)%NS)*NS+((i>>1)%NS),m=((j>>3)%NS)*NS+((i>>3)%NS),u=i+Math.round((NA[n]*1.3+NB[m]*.7)*amp),v=j+Math.round((NB[n]*1.3+NA[m]*.7)*amp),k=j*w+i;O[k]=s[cl(v,0,h-1)*w+cl(u,0,w-1)];
  const q=k*4;if(d[q+3]){const t=(NA[n]+NB[(j%NS)*NS+i%NS]*.6)*grain;d[q]+=t;d[q+1]+=t;d[q+2]+=t}}x.putImageData(I,0,0)}
/* Recorta un dibujo como figura de papel. o.n = fotogramas de reposo, o.hit / o.up = poses extra */
const FR=8;const one=(w,h,f,P)=>{const[a,x]=mk(w,h);g=x;g.translate(w/2,h-10);f(P);wax(a,1.7,17);
  const[z,y]=mk(w,h);y.setTransform(1,0,0,1,0,0);for(const[u,v]of[[-1.5,-.5],[-1.2,-1.2],[-.6,-1.5]])y.drawImage(a,u*D,v*D);y.globalCompositeOperation='source-in';y.fillStyle='#fff6e2';y.fillRect(0,0,z.width,z.height);y.globalCompositeOperation='source-over';y.drawImage(a,0,0);return z};
/* Poses: se dibujan la primera vez que hacen falta, o antes si hay un rato libre (POR_HACER) */
const POSES={bl:{s:0,c:1,b:1,w:0},carga:{s:-1,c:0,b:0,w:2,x:1},golpe:{s:1,c:0,b:0,w:1,x:2},sigue:{s:.6,c:-1,b:0,w:3,x:2},arriba:{s:0,c:1,b:3,w:0,n:1,x:3},dolor:{s:1,c:-1,b:2,w:0,x:4},feliz:{s:0,c:1,b:3,w:0,x:3},susto:{s:-1,c:1,b:4,w:0,x:4},ko:{s:0,c:0,b:5,w:0,x:5},salto:{s:1,c:1,b:0,w:0,l:5,x:3},debil:{s:0,c:0,b:0,w:0,x:6},a0:{s:.5,c:1,b:0,w:0,l:1},a1:{s:1,c:0,b:0,w:0,l:2},a2:{s:-.5,c:-1,b:0,w:0,l:3},a3:{s:-1,c:0,b:0,w:0,l:4}};
const POR_HACER=[];
function cut(w,h,f,o={}){const n=o.n||4,fr=[],q={};for(let i=0;i<n;i++)fr.push(one(w,h,f,{s:Math.sin(i/n*6.283),c:Math.cos(i/n*6.283),b:0,w:0,x:0}));
 const pose=k=>q[k]||=one(o.W?.[k]||w,h,f,POSES[k]);for(const k of o.p||['bl'])POR_HACER.push(()=>pose(k));return{c:fr[0],fr,pose,w,h}}

/* Vecinos: rana y conejo */
const NPC_RANA=()=>cut(200,170,RANA),NPC_CONEJO=()=>cut(210,185,CONEJO);

const RANA=P=>{const o='#77b255',d='#558c4a',m='#dcebc0';
 for(const x of[-14,4]){F(`M${x} -14H${x+8}V-3H${x}Z`,d);F(`M${x-5} 0L${x} -6H${x+9}L${x+15} 0Z`,o)}
 F('M-10 -46H15L30 -10H-26Z','#7466ab',['M8 -46H20L34 -8H15Z','#584c8c'],['M-30 -15H34V-10H-30Z','#efc65a'],['M-14 -32l6 -5l6 5l-6 5ZM-19 -20l5 -4l5 4l-5 4ZM2 -23l5 -4l5 4l-5 4Z','#a99bd6']);
 F('M-9 -42Q-25 -36 -26 -21H-17Q-16 -29 -6 -34Z','#7466ab');dot(-21,-20,4.6,4.6,o);
 F('M-14 -46H20V-39H-14Z','#efc65a',['M9 -47H21V-38H9Z','#cf9c3a']);
 at(2,P.s*1.1-43,P.s*.018,()=>{
  F('M-25 -47Q-23 -84 6 -85Q36 -84 38 -47Q6 -58 -25 -47Z','#d2524a',['M18 -90H45V-40H24Q30 -66 18 -90Z','#ab3b40']);for(const[x,y,a,b]of[[-7,-66,7,6],[12,-75,6,5],[25,-60,5,6]])dot(x,y,a,b,'#fff2d6');F('M-18 -51Q6 -60 31 -51V-42H-18Z','#f3dcb0');hat(-14,-51,42,8,'#cfa777',9,0,1.4);
  dot(-17,-37,17,17,o);dot(25,-37,17,17,o);F('M-42 -20Q-42 -36 -26 -37H32Q48 -36 48 -20Q48 1 28 1H-22Q-42 1 -42 -20Z',o,['M34 -40H52V5H36Q42 -18 34 -40Z',d],['M-46 -15H52V4H-46Z',m],['M34 -15H52V5H31Z','#b9cf9c']);
  E(-17,-38,13.500,P.b,o,.0,{flat:1,dy:1.500});E(25,-38,13.500,P.b,o,.0,{flat:1,dy:1.500});F('M1 -27H4V-24H1ZM8 -27H11V-24H8Z',DK);ln('M-41 -15H47',2,'#40603a');F('M-37 -32h6v4h-6ZM-34 -25h5v3h-5ZM38 -30h5v4h-5Z',d);blush(-29,-20,'#d8804a');blush(37,-20,'#c96f45')});
 P.n||at(P.w?22:17,P.w?-4:3,P.w?.5:.1+P.s*.02,()=>{F('M27 0L30 -58H37L33 0Z','#7f5238',['M32 -60H40V2H31Z','#643d2d']);F('M31 -40L20 -48L23 -52L33 -45Z','#7f5238');dot(35,-68,P.w?26:18,P.w?26:18,'rgba(255,236,130,.33)');F('M35 -84L48 -76V-61L35 -53L22 -61V-76Z','#ffe079',['M35 -90H52V-50H35Z','#efb94e'],['M27 -74H32V-63H27Z','#fffbe0']);F('M-1 -40L29 -30L27 -23L-5 -33Z','#584c8c');dot(30,-27,5.500,5.500,o)})};
const CONEJO=P=>{const o='#eee6ee',d='#cbbfd4',p='#eea39c';
 dot(-20,-19,8,8,'#fffaf0');foot(-12,o,'#5b3a45');foot(3,o,'#5b3a45');
 F('M-14 -46H17L22 -12H-19Z','#dda238',['M8 -46H30V-10H11Z','#b97f2b'],['M-1 -46H4V-10H-1Z','#fff3d6'],['M-13 -25H-4V-22H-13ZM8 -25H17V-22H8Z','#8a5a28']);F('M-14 -40Q-25 -34 -25 -22H-17Q-16 -30 -9 -34Z','#dda238');dot(-21,-20,4.800,4.800,o);
 F('M-16 -47H20V-39H-16Z','#3f5f94',['M9 -48H21V-38H9Z','#2f4a79']);F('M-10 -41L-17 -27L-9 -25L-3 -40Z','#3f5f94');
 at(2,P.s*1.1-44,P.s*.015,()=>{
  at(-15,-42,P.c*.04,()=>F('M-9 4L-13 -38Q-10 -48 0 -48Q9 -46 9 -36L9 4Z',o,['M-6 2L-8 -34Q-5 -41 0 -40Q4 -38 4 -32V2Z',p]));at(17,-42,-P.c*.04,()=>{F('M-8 4L-6 -34L8 -42L10 4Z',o,['M3 -45H12V5H4Z',d]);F('M-6 -34L8 -46L28 -34L26 -16L14 -20L8 -28Z',d,['M8 -40L23 -32L22 -23L14 -28Z',p])});
  F('M-26 -45H30Q41 -44 41 -32V-12Q40 1 26 1H-20Q-35 1 -36 -12V-32Q-36 -44 -26 -45Z',o,['M27 -50H48V6H31Q37 -20 27 -50Z',d],['M-6 4Q-4 -13 8 -14Q22 -13 25 4Z','#fffaf0']);
  E(-11,-22,11,P.b,'#d9cddd',.4,{dy:2.500});E(25,-22,11,P.b,'#b9acc6',.4,{dy:2.500});F('M4 -13H12L8 -8Z','#d8574f');ln('M8 -8V-4M3 -4H13',1.900,DK);F('M4 -3H12V4H4Z','#fff');ln('M8 -3V4',1.200,'#cbbfd4');blush(-25,-8);blush(34,-8,'#d2605f')});
 P.n||at(P.w?18:0,P.w?-8:0,P.w?.42:P.s*.03,()=>{F('M-6 -5L30 -34L34 -29L-3 1Z','#7f5238');at(31,-32,-.68,()=>{F('M0 -14Q6 -17 12 -14L58 -3Q63 0 58 3L12 14Q6 17 0 14Q-4 0 0 -14Z','#ec7a35',['M-4 1L62 0V20H-4Z','#c9582a'],['M14 -14H17V-5H14ZM26 -12H29V-4H26ZM39 -9H42V-3H39Z','#ffb070']);F('M2 -5L-10 -20L-14 -10L-22 -8L-12 0L-20 9L-10 10L-6 19L2 6Z','#5fa653',['M-24 0H4V20H-24Z','#42834a'])});F('M10 -38L20 -26L14 -18L3 -30Z','#b97f2b');dot(15,-20,5.600,5.600,o)})};
const CARACOL=P=>{const o='#d9bd7c',d='#b89858';
 F('M-108 0L-104 -50Q-102 -64 -86 -65H-62Q-48 -64 -46 -46L-42 -30H76L120 0Z',o,['M-112 -9H124V4H-112Z',d],['M-60 -70H-40V-9H-54Z',d],['M-34 -22h12v3h-12ZM86 -18h10v3h-10Z','#a07f45']);hat(-30,-9,120,6,'#8f7140',14,.2,1.500);
 at(0,P.s*.9,0,()=>{F('M-48 -20Q-58 -124 22 -126Q100 -124 94 -20Q22 -10 -48 -20Z','#93603f',['M50 -130H104V-8H60Q74 -70 50 -130Z','#6f4433']);F('M22 -98Q66 -98 66 -58Q64 -24 26 -24Q-10 -26 -10 -56Q-8 -82 20 -82Q44 -80 44 -58Q42 -42 26 -42Q12 -43 12 -56H22Q22 -51 27 -51Q34 -52 34 -59Q33 -71 20 -72Q0 -71 0 -55Q2 -35 26 -34Q55 -35 56 -59Q55 -88 22 -88Z','#d09a63');hat(-40,-60,14,18,'#6f4433',4,.3,2);hat(74,-54,10,18,'#4f3029',3,.3,2);
 F('M-52 -74Q-46 -138 22 -139Q92 -137 96 -72L84 -84L74 -70L62 -88L48 -74L36 -92L22 -80L10 -94L-4 -78L-16 -90L-28 -72L-40 -86Z','#5a9e58',['M52 -145H104V-60H62Q74 -100 52 -145Z','#3f7f54'],['M-30 -108h12v3h-12ZM-6 -122h12v3h-12ZM24 -112h12v3h-12ZM-14 -98h9v3h-9Z','#8cc473']);
 for(const[x,y,s,c,e]of[[-16,-132,1.050,'#d2607f','#a9425f'],[14,-138,1.500,'#d2524a','#a93a3b'],[64,-126,1.050,'#efc65a','#cf9c3a']]){g.save();g.translate(x,y);g.scale(s,s);F('M-3 5L-4 -10H4L3 5Z','#fff2d6');F('M-14 -8Q-12 -25 0 -25Q13 -25 14 -8Z',c,['M4 -30H18V-5H6Z',e],['M-8 -18h5v4h-5ZM0 -21h4v4h-4Z','#fff2d6']);g.restore()}});
 at(-78,-60,P.s*.045,()=>{F('M-20 -34H-11L-4 6H-14Z',o);F('M14 -34H23L12 6H2Z',d);for(const[x,c]of[[-17,o],[19,d]]){dot(x,-42,17,17,c);E(x,-42,14.500,P.b,c,.42,{w:'#fff6c8',dx:-3,dy:3})}ln('M-34 -56L-6 -50M36 -56L8 -50',5,'#6f4433')});
 ln('M-98 -30Q-86 -40 -70 -32',3,DK);F('M-91 -34H-83V-26H-91Z','#fffaf0');blush(-60,-38,'#d8704a')};
const BELLOTA=P=>{F('M-12 -10H-6V0H-15V-3H-12ZM6 -10H12V-3H15V0H6Z','#5f3a2b');F('M-22 -36H22Q23 -8 0 -4Q-23 -8 -22 -36Z','#d6995a',['M8 -40H26V0H8Q16 -16 8 -40Z','#b57842']);E(-8,-24,8.500,P.b,'#d6995a',0,{dx:-1.500});E(10,-24,8.500,P.b,'#b57842',0,{dx:-1.500});F('M-28 -34Q-28 -58 0 -58Q28 -58 28 -34L20 -31L10 -34L0 -31L-10 -34L-20 -31Z','#80533a',['M9 -62H32V-28H12Z','#633c2d'],['M-20 -46h6v3h-6ZM-9 -51h6v3h-6ZM-8 -41h6v3h-6ZM2 -46h6v3h-6Z','#a9764f']);F('M-3 -56L0 -69L9 -71L10 -66L5 -64L4 -56Z','#5f3a2b');ln('M-17 -34L-2 -29M20 -34L5 -29',4.500,'#4a2c25');ln('M-3 -11Q1 -14 5 -11',2,DK)};

/* ---------- Escenario ---------- */
let S=1,OX=0,HH=500,GY=330;const c=$('cv').getContext('2d');
const blade=(x,y,l,a,w,f)=>{const tx=x+Math.cos(a)*l,ty=y+Math.sin(a)*l,b=Math.cos(a)*l*.45,mx=x+(tx-x)*.35,my=y+(ty-y)*.95-l*.12,p=`M${x-w/2} ${y}Q${mx-w*.7} ${my} ${tx+b} ${ty+Math.abs(b)*.7}Q${mx+w*.8} ${my+w*.5} ${x+w/2} ${y}Z`;sh(p,f,[Math.min(x,tx+b)-w,Math.min(ty,my),Math.abs(tx+b-x)+w*2,Math.max(l,1)],1.1);ln(`M${x} ${y}Q${mx} ${my+w*.2} ${tx+b*.8} ${ty+Math.abs(b)*.5}`,1.2,'rgba(170,225,220,.35)')};
const tuft=(x,y,l,w,cs,n=7)=>{for(let i=0;i<n;i++)blade(x+(i-n/2)*w*.5,y,l*R(.75,1.1),-Math.PI*(.88-.76*((i*3)%n)/(n-1)),w,cs[i%cs.length])};
const pad=(x,y,r,f)=>{blob(x,y,r,r*.62,f,R(-.25,.25));for(let i=0;i<5;i++){const a=.5+i*.55;ln(`M${x} ${y-r*.1}L${x+Math.cos(a)*r*.75} ${y+Math.sin(a)*r*.45}`,1,'rgba(255,255,200,.3)')}};
const cv=$('cv');
