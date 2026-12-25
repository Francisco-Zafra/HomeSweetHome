// Armarios de la cocina por dentro: carcasas huecas, puertas, cajones y lo que se guarda en cada uno.
// Cada puerta o cajon es un objeto con nombre propio; al tocarlo se abre y sale su texto. Las cosas de los cajones se mueven con el.
// Coordenadas locales de cada frente: x a lo largo, z hacia fuera, 0 en la pared. d = fondo total con la puerta.
let k,F;// F: tir (tirador), frente (moldura del tema), mug, bowl
export const FRENTES=[];
const G=.016,P=.019,CO='cocina',BL='lacado';
export function ini(q,f){k=q;F=f;FRENTES.length=0}
const box=(...a)=>k.box(...a),rod=(a,b,r,m,o={})=>k.rod(a,b,r,m,{...o,seg:Math.min(o.seg||6,r>.012?12:6)}),tube=(...a)=>k.tube(...a),sph=(...a)=>k.sph(...a);
// piezas pequenas: pocas caras, que hay muchas
const lathe=(x,y,z,p,m,o={})=>k.lathe(x,y,z,p,m,{...o,seg:Math.max(4,Math.round((o.seg||24)*(Math.max(...p.map(q=>q[0]))>.08?1:.62)))});
const cyl=(x,y,z,r,h,m,o={})=>{const g=new k.T.CylinderGeometry(r,r,h,Math.max(9,Math.round((o.seg||20)*.62)),1);g.translate(x,y+h/2,z);k.add(g,m,{dens:.6,...o})};
const D4={dens:.45},D3={dens:.35};
function con(n,f){const m=k.mu;k.mu=n;f();k.mu=m}
// ---- carcasa con baldas y su luz de relleno
export function carcasa(x0,x1,y0,y1,d,baldas=[],o={}){const z=d-P,q={plain:1};box(x0,y0,0,x0+G,y1,z,CO,q);box(x1-G,y0,0,x1,y1,z,CO,q);box(x0+G,y0,.004,x1-G,y1,.012,CO,q);box(x0+G,y0,.012,x1-G,y0+G,z,CO,q);box(x0+G,y1-G,.012,x1-G,y1,z,CO,q);
  for(const y of baldas)box(x0+G,y,.012,x1-G,y+G,z-(o.mete??.02),CO,q);const Y=[y0,...baldas,y1];for(let i=0;i+1<Y.length;i++){const h=Y[i+1]-Y[i],n=Math.max(1,Math.round(h/.5));for(let j=0;j<n;j++)for(const u of x1-x0>.5?[.25,.75]:[.5])k.L(x0+(x1-x0)*u,Y[i]+h*(j+.62)/n,z-.022,.02,k.WH,(o.luz??.075)*(x1-x0>.5?.8:1.3),{day:2})}}
// ---- puerta: lado de la bisagra 0 izquierda, 1 derecha
export function puerta(n,txt,x0,x1,y0,y1,d,lado,o={}){con(n,()=>{box(x0+.0015,y0+.002,d-P,x1-.0015,y1-.002,d,CO,{r:.002});F.frente?.(x0,y0,x1,y1,d);if(o.t)F.tir((x0+x1)/2,o.t,d,o.l);if(o.junta)box(x0+G+.003,y0+G+.003,d-P-.008,x1-G-.003,y1-G-.003,d-P+.001,CO,{plain:1})});const v=k.wp(lado?x1:x0,0,d),a=(o.a??95)*Math.PI/180;FRENTES.push({n,txt,puerta:[v.x,v.z,lado?a:-a]})}
// ---- cajon: frente, caja y contenido
export function cajon(n,txt,x0,x1,y0,y1,d,llena,o={}){const z=d-P,g=.012,a=x0+.028,b=x1-.028,y=y0+.018,h=Math.min(o.h??.7*(y1-y0),y1-y0-.05),z0=.035;
  con(n,()=>{box(x0+.0015,y0,z,x1-.0015,y1,d,CO,{r:.002});if(o.frente!==false)F.frente?.(x0,y0,x1,y1,d);F.tir((x0+x1)/2,o.t??y1-.055,d,o.l);
    if(!o.reja){box(a,y,z0,b,y+.010,z,BL,{plain:1});box(a,y,z0,a+g,y+h,z,BL,{plain:1});box(b-g,y,z0,b,y+h,z,BL,{plain:1});box(a+g,y,z0,b-g,y+h,z0+g,BL,{plain:1})}
    for(const t of[.3,.75])k.L((a+b)/2,y1-.022,z0+(z-z0)*t,.02,k.WH,(o.luz??.03)*Math.max(.6,(x1-x0)/.6),{day:2});llena(a+g+.004,b-g-.004,y+.0105,z0+g+.004,z-.006,y1)});
  const p=k.wp(0,0,0),q=k.wp(0,0,o.sale??.40);FRENTES.push({n,txt,puerta:[p.x,p.z,1],cajon:[q.x-p.x,q.z-p.z],con:o.con,todo:o.todo})}
// ================= cosas
const platos=(x,y,z,n,r=.13,m='ceramica')=>{for(let i=0;i<n;i++)lathe(x,y+i*.013,z,[[0,0],[r*.62,0],[r,.014],[r*.985,.019],[r*.6,.006],[0,.006]],m,{seg:28,...D3})};
const cuencos=(x,y,z,n,r,m)=>{for(let i=0;i<n;i++)lathe(x,y+i*.022,z,[[0,0],[r*.45,0],[r*.85,r*.42],[r,r*.85],[r*.95,r*.85],[r*.78,r*.45],[0,r*.10]],m,{seg:26,...D4})};
const vaso=(x,y,z,r=.034,h=.115)=>lathe(x,y,z,[[0,0],[r*.82,0],[r,h],[r*.93,h],[r*.76,.008],[0,.008]],'cristal',{seg:20});
const copa=(x,y,z)=>lathe(x,y,z,[[0,0],[.034,0],[.033,.004],[.005,.010],[.004,.085],[.022,.100],[.038,.135],[.034,.195],[.031,.195],[.035,.135],[.018,.104],[0,.098]],'cristal',{seg:22});
const bote=(x,y,z,r,h,m='ceramica',t='roble')=>{cyl(x,y,z,r,h,m,{seg:20,...D4});cyl(x,y+h,z,r*1.03,.014,t,{seg:20,...D3})};
const lata=(x,y,z,r,h,m)=>{cyl(x,y,z,r,h,'inox',{seg:20,b:.002,...D3});cyl(x,y+h*.1,z,r+.0008,h*.8,m,{seg:20,b:.0005,...D3})};
const paquete=(x,y,z,w,h,d,m)=>{box(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,m,{r:.004,...D4});box(x-w*.32,y+h*.52,z+d/2-.0005,x+w*.32,y+h*.82,z+d/2+.0008,'lacado',{plain:1,...D3})};
const botella=(x,y,z,r,h,m,t='negro')=>{lathe(x,y,z,[[0,0],[r,0],[r,h*.62],[r*.9,h*.70],[r*.36,h*.82],[r*.34,h],[0,h]],m,{seg:18,...D4});cyl(x,y+h*.97,z,r*.42,h*.07,t,{seg:12,...D3})};
const spray=(x,y,z,m,ry=0)=>k.at(x,y,z,ry,()=>{lathe(0,0,0,[[0,0],[.040,0],[.042,.10],[.036,.15],[.015,.185],[.014,.205],[0,.205]],m,{seg:18,...D4});box(-.014,.205,-.028,.014,.238,.040,'lacado',{r:.004,...D3});tube([[0,.21,.030],[0,.195,.045],[0,.175,.042]],.004,'lacado',{seg:6,n:6,...D3})});
const olla=(x,y,z,r,h,m='inox',tapa=1)=>{lathe(x,y,z,[[0,0],[r-.006,0],[r,.008],[r,h],[r+.004,h+.003],[r-.004,h],[r-.005,.010],[0,.008]],m,{seg:36,...D4});for(const s of[-1,1])tube([[x+s*r,y+h*.72,z-.030],[x+s*(r+.028),y+h*.74,z-.022],[x+s*(r+.028),y+h*.74,z+.022],[x+s*r,y+h*.72,z+.030]],.005,m,{seg:6,n:10,...D3});
  if(tapa){lathe(x,y+h+.001,z,[[0,0],[r+.003,0],[r+.003,.004],[r*.5,.020],[0,.024]],m,{seg:32,...D4});cyl(x,y+h+.024,z,.014,.018,'negro',{seg:14,...D3})}};
const sarten=(x,y,z,r,ry,m='negro')=>k.at(x,y,z,ry,()=>{lathe(0,0,0,[[0,0],[r*.80,0],[r,.042],[r-.004,.044],[r*.78,.005],[0,.005]],m,{seg:36,...D4});box(-.012,.032,-r-.17,.012,.046,-r+.006,'negro',{r:.005,...D3})});
const cubierto=(x,y,z,l,t)=>{rod([x,y,z-l/2],[x,y,z+l*.12],.0036,'inox',{seg:6,...D3});if(t===0)box(x-.006,y-.002,z+l*.12,x+.007,y+.002,z+l/2,'inox',{r:.0015,...D3});else if(t===1)sph(x,y,z+l*.36,.016,'inox',{seg:10,hs:6,sy:.22,...D3});else for(const s of[-1,0,1])rod([x+s*.006,y,z+l*.16],[x+s*.006,y,z+l/2],.0016,'inox',{seg:4,...D3})};
const pano=(x0,y,z0,x1,z1,n,ms)=>{for(let i=0;i<n;i++)k.sbox(x0,y+i*.022,z0,x1,y+.024+i*.022,z1,ms[i%ms.length],{r:.010,puff:[0,.002,0],step:.07,...D4})};
const rollo=(x0,x1,y,z,r,m)=>{rod([x0,y+r,z],[x1,y+r,z],r,m,{seg:18,...D4});for(const x of[x0,x1])k.atE(x,y+r,z,0,0,Math.PI/2,()=>cyl(0,-.001,0,r,.002,m,{seg:18,b:.0003,...D3}))};
const taper=(x,y,z,w,h,d,m='cristal',t='panoS')=>{box(x-w/2,y,z-d/2,x+w/2,y+h-.012,z+d/2,m==='cristal'?'ceramica':m,{r:.012,seg:2,...D4});box(x-w/2-.003,y+h-.012,z-d/2-.003,x+w/2+.003,y+h,z+d/2+.003,t,{r:.004,...D3})};
const cesto=(x0,y,z0,x1,h,z1,m='mimbre')=>{const g=.008;box(x0,y,z0,x1,y+.008,z1,m,{plain:1,...D4});box(x0,y,z0,x0+g,y+h,z1,m,{r:.003,...D4});box(x1-g,y,z0,x1,y+h,z1,m,{r:.003,...D4});box(x0,y,z0,x1,y+h,z0+g,m,{r:.003,...D4});box(x0,y,z1-g,x1,y+h,z1,m,{r:.003,...D4})};
// ---- aparatos
const airfryer=(x,y,z)=>{const g=.14;box(x-g,y+.008,z-.15,x+g,y+.32,z+.15,'negro',{r:.05,seg:4,...D4});box(x-.105,y+.055,z+.146,x+.105,y+.19,z+.156,'grafito',{r:.006,...D4});box(x-.018,y+.10,z+.150,x+.018,y+.14,z+.205,'inox',{r:.008,seg:2,...D3});box(x-.07,y+.225,z+.146,x+.07,y+.27,z+.153,'pantalla',{r:.003,...D3})};
const arrocera=(x,y,z)=>{lathe(x,y,z,[[0,0],[.105,0],[.122,.02],[.126,.15],[.116,.165],[0,.165]],'lacado',{seg:36,...D4});lathe(x,y+.165,z,[[0,0],[.118,0],[.112,.018],[.06,.040],[0,.046]],'inox',{seg:32,...D4});cyl(x,y+.21,z,.016,.02,'negro',{seg:14,...D3});box(x-.035,y+.035,z+.112,x+.035,y+.10,z+.130,'negro',{r:.006,...D3});for(const s of[-1,1])box(x+s*.133-.012,y+.12,z-.03,x+s*.133+.012,y+.137,z+.03,'negro',{r:.005,...D3})};
const amasadora=(x,y,z)=>{box(x-.10,y,z-.17,x+.10,y+.035,z+.17,'burdeosC',{r:.018,seg:3,...D4});box(x-.05,y+.03,z-.165,x+.05,y+.25,z-.055,'burdeosC',{r:.03,seg:3,...D4});box(x-.058,y+.225,z-.17,x+.058,y+.345,z+.15,'burdeosC',{r:.052,seg:4,...D4});cyl(x,y+.19,z+.055,.012,.05,'inox',{seg:12,...D3});lathe(x,y+.036,z+.055,[[0,0],[.055,0],[.09,.05],[.105,.13],[.108,.15],[.102,.15],[.085,.05],[0,.012]],'inox',{seg:34,...D4});cyl(x+.055,y+.285,z-.02,.014,.006,'inox',{seg:12,...D3})};
// de pie, apoyadas en su bisagra
const sandwichera=(x,y,z)=>{box(x-.046,y,z-.13,x-.002,y+.235,z+.13,'negro',{r:.012,seg:2,...D4});box(x+.002,y,z-.13,x+.046,y+.235,z+.13,'grafito',{r:.012,seg:2,...D4});box(x-.018,y+.06,z+.128,x+.018,y+.18,z+.165,'inox',{r:.008,seg:2,...D3})};
const gofrera=(x,y,z)=>{for(const[s,m]of[[-1,'inox'],[1,'inox']])k.atE(x+s*.024,y+.115,z,0,0,s*Math.PI/2,()=>cyl(0,-.021,0,.115,.042,m,{seg:36,b:.008,...D4}));k.box(x-.03,y,z-.06,x+.03,y+.03,z+.06,'negro',{r:.006,...D3});box(x-.016,y+.09,z+.108,x+.016,y+.14,z+.19,'negro',{r:.008,seg:2,...D3})};
const batidoraMano=(x,y,z)=>{lathe(x,y,z,[[0,0],[.034,0],[.026,.03],[.011,.05],[.012,.19],[.027,.205],[.030,.33],[.022,.36],[0,.365]],'negro',{seg:18,...D4})};
// ================= frentes
// pared de la nevera, de sur a norte: limpieza, encima de la nevera, calentador y aparatos con despensa
export function torres(mesa){// junta: sin la barra al lado, la ventana metia luz por el canto de esta puerta
  const j=mesa?{junta:1}:{};const h=2.15,d=.60,y=1.82;
  carcasa(0,.40,.08,y,d,[],{luz:.06});limpieza(.016,.384,.096);
  puerta('Armario de la limpieza','Escoba, fregona, aspiradora, cubo y tabla de planchar. Mide 40 cm y queda lejos de la comida.',0,.40,.08,y,d,0,{t:1.22,...j});
  carcasa(0,.40,y+.004,h,d,[]);{const Y=y+.0205;[['ceramicaS',.08],['terracota',.17],['hoja',.26]].forEach(([m,x])=>spray(.02+x,Y,.46,m,.2));for(const x of[.10,.20,.30])botella(x,Y,.33,.036,.23,'lacado',['tsalvia','terracota','negro'][Math.round(x*10)-1]);cesto(.05,Y,.06,.35,.14,.25)}
  puerta('Productos de limpieza','Los productos, arriba y fuera del alcance de los niños.',0,.40,y+.004,h,d,0,{t:1.875,...j});
  // encima de la nevera
  carcasa(.40,1.36,y+.004,h,d,[]);{const Y=y+.0205;platos(.60,Y,.40,6,.155);k.at(.90,Y,.36,0,()=>{lathe(0,0,0,[[0,0],[.08,0],[.17,.10],[.175,.105],[.165,.105],[.075,.012],[0,.010]],'ceramicaS',{seg:34,...D4})});F.bowl(.90,Y+.045,.36,.13,.09,'ceramica');box(1.09,Y,.12,1.32,Y+.07,.50,'roble',{r:.01,seg:2,...D4});box(1.10,Y+.072,.14,1.31,Y+.13,.48,'ceramica',{r:.02,seg:2,...D4});cyl(1.20,Y+.131,.31,.075,.075,'ceramicaS',{seg:26,...D4})}
  const T='Fuentes, bandejas y la vajilla de las visitas: lo que se usa poco puede ir en alto.';puerta('Armario sobre la nevera (izquierda)',T,.40,.88,y+.004,h,d,0,{t:1.875});puerta('Armario sobre la nevera (derecha)',T,.88,1.36,y+.004,h,d,1,{t:1.875});
  // calentador, colgado a 55 cm; debajo, las tuberias
  carcasa(1.36,1.96,.08,h,d,[],{luz:.07});calentador(1.66,.56);
  puerta('Calentador','El calentador, colgado de la pared y con su armario para él solo.',1.36,1.96,.524,h,d,1,{t:1.22});puerta('Tomas del calentador','Tuberías y llaves de paso. Mejor no guardar nada aquí.',1.36,1.96,.08,.52,d,1,{t:.45});
  // aparatos y despensa
  const a=1.96,b=2.56,x=q=>a+q;carcasa(a,b,.08,.52,d);{const Y=.0965;amasadora(x(.145),Y,.33);sandwichera(x(.335),Y,.33);gofrera(x(.475),Y,.33)}
  puerta('Batidora, sandwichera y gofrera','Lo que más pesa, abajo: la batidora grande, con la sandwichera y la gofrera de pie a su lado.',a,b,.08,.52,d,1,{t:.45,a:88});
  carcasa(a,b,.524,1.30,d,[.955]);airfryer(x(.17),.5405,.36);arrocera(x(.445),.5405,.36);{const Y=.9715;batidoraMano(x(.09),Y,.40);box(x(.17),Y,.24,x(.37),Y+.035,.46,'inox',{r:.01,seg:2,...D4});box(x(.19),Y+.036,.25,x(.35),Y+.042,.42,'negro',{r:.003,...D3});F.bowl(x(.27),Y+.043,.34,.085,.075,'ceramica');lathe(x(.47),Y,.36,[[0,0],[.075,0],[.078,.10],[.05,.12],[.066,.27],[.064,.275],[0,.275]],'grafito',{seg:26,...D4});cyl(x(.47),Y+.275,.36,.04,.02,'negro',{seg:18,...D3})}
  puerta('Air fryer y arrocera','A la altura de la cintura, para sacarlas sin agacharse. Encima, la batidora de mano, la báscula y el vaso de triturar.',a,b,.524,1.30,d,1,{t:1.22,a:88});
  carcasa(a,b,1.304,h,d,[1.60,1.88]);despensa(a);
  puerta('Despensa','Pasta, arroz, legumbres, harina y conservas. Lo de diario, en la balda de abajo.',a,b,1.304,h,d,1,{t:1.38,a:88})}
function limpieza(a,b,y){// escoba, fregona, aspiradora de palo, tabla de planchar y cubo
  box(a+.012,y,.10,a+.055,y+1.42,.46,'tcrema',{r:.018,seg:2,...D4});box(a+.056,y+.05,.24,a+.066,y+1.30,.32,'inox',{r:.003,...D3});
  rod([a+.12,y+.09,.09],[a+.12,y+1.36,.05],.011,'roble',{dens:.4});box(a+.085,y+.055,.03,a+.155,y+.10,.30,'terracota',{r:.01,...D4});box(a+.09,y,.035,a+.15,y+.06,.295,'mimbre',{r:.006,...D4});
  rod([a+.20,y+.14,.10],[a+.20,y+1.36,.05],.011,'lacado',{dens:.4});lathe(a+.20,y,.105,[[0,0],[.045,0],[.050,.03],[.028,.13],[.014,.16],[0,.16]],'blanco',{seg:18,...D4});
  box(a+.215,y,.24,b-.012,y+.045,.44,'grafito',{r:.015,seg:2,...D4});rod([a+.285,y+.04,.33],[a+.285,y+.74,.33],.016,'inox',{seg:12,dens:.4});rod([a+.285,y+.72,.33],[a+.285,y+1.10,.33],.038,'grafito',{seg:20,dens:.5});cyl(a+.285,y+1.09,.33,.040,.012,'ceramicaS',{seg:20,...D3});box(a+.265,y+.86,.36,a+.305,y+1.02,.42,'negro',{r:.012,seg:2,...D4});
  lathe(a+.135,y,.44,[[0,0],[.085,0],[.108,.21],[.112,.215],[.103,.215],[.080,.008],[0,.008]],'hoja',{seg:26,...D4})}
function calentador(c,y){const w=.27;box(c-w,y,.02,c+w,y+1.50,.555,'lacado',{r:.05,seg:4,dens:.6});box(c-.09,y+1.16,.553,c+.09,y+1.25,.559,'pantalla',{r:.004,...D3});box(c-.05,y+1.32,.553,c+.05,y+1.335,.557,'inox',{plain:1,...D3});
  for(const[x,m]of[[-.12,'laton'],[-.04,'laton'],[.12,'lacado']]){rod([c+x,y+.004,.20],[c+x,.10,.20],m==='lacado'?.016:.010,m,{seg:10,dens:.5});if(m==='laton'){cyl(c+x,.30,.20,.017,.04,'inox',{seg:12,...D3});box(c+x-.006,.31,.215,c+x+.006,.33,.262,x<-.1?'terracota':'hoja',{r:.003,...D3})}}}
function despensa(a){const x=q=>a+q;let Y=1.3205;['ceramica','roble','terracota'].forEach((m,i)=>{});
  for(const[i,m]of['ceramica','ceramica','ceramicaS'].entries())bote(x(.09+i*.12),Y,.40,.050,.17-.02*i,m);for(let i=0;i<3;i++)botella(x(.46),Y,.18+.11*i,.036,.25,['hojaO','laton','hoja'][i]);for(let i=0;i<3;i++)paquete(x(.10+i*.125),Y,.20,.10,.20,.07,['terracota','tsalvia','libroD'][i]);
  Y=1.6165;const ms=['terracota','hoja','laton','ceramica'];for(let i=0;i<5;i++)for(let j=0;j<(i<3?2:1);j++)lata(x(.08+i*.095),Y+j*.111,.43,.038,.11,ms[(i+j)%4]);for(let i=0;i<4;i++)lata(x(.10+i*.11),Y,.30,.045,.10,ms[(i+2)%4]);for(let i=0;i<4;i++)paquete(x(.10+i*.125),Y,.15,.10,.19,.07,['libroA','mimbre','hojaO','terracota'][i]);
  Y=1.8965;cesto(x(.035),Y,.10,x(.29),.13,.50);cesto(x(.31),Y,.10,x(.565),.13,.50);for(let i=0;i<4;i++)paquete(x(.07+i*.056),Y+.009,.30,.05,.17,.13,['tsalvia','terracota','laton','libroA'][i]);for(let i=0;i<5;i++)sph(x(.36+.075*(i%3)),Y+.05+.035*(i>2),.24+.13*(i%2),.042,['mimbre','terracota'][i%2],{seg:14,hs:10,...D4})}
// ---- cajonera junto al fregadero
export function cajonera(mesa){const d=.60;carcasa(0,.60,.08,.86,d,[],{luz:.03});
  cajon('Cajón de cubiertos','Cuchillos, tenedores y cucharas en su bandeja. Al fondo, los de cocinar.',0,.60,.643,.858,d,(a,b,y,z0,z1)=>{const w=(b-a)/5,z=z0+.17;box(a,y,z0,b,y+.004,z1,'roble',{plain:1,...D4});for(let i=0;i<=5;i++)box(a+i*w-.003,y+.004,z,a+i*w+.003,y+.045,z1,'roble',{plain:1,...D3});box(a,y+.004,z-.003,b,y+.045,z+.003,'roble',{plain:1,...D3});
    for(let c=0;c<5;c++)for(let i=0;i<7;i++)cubierto(a+(c+.2+.1*(i%7))*w,y+.010+.005*(i%2),(z+z1)/2,c===4?.16:c===3?.24:.21,[0,2,1,0,1][c]);for(let i=0;i<3;i++){rod([a+.02,y+.014,z0+.04+i*.045],[a+.17,y+.014,z0+.04+i*.045],.009,'negro',{...D3});box(a+.17,y+.010,z0+.025+i*.045,a+.36,y+.016,z0+.053+i*.045,'inox',{r:.002,...D3})}rod([a+.40,y+.014,z0+.08],[b-.02,y+.014,z0+.08],.010,'roble',{...D3})},{h:.075,t:.798,todo:.36});
  cajon('Cajón de trapos y utensilios',mesa?'Trapos y paños a un lado, cucharones y film al otro.':'Trapos y paños a un lado; cucharones, espátulas y pinzas al otro.',0,.60,.403,.64,d,(a,b,y,z0,z1)=>{pano(a+.01,y,z0+.02,a+.21,z0+.24,4,['panoS','blanco','tcoral']);pano(a+.01,y,z0+.26,a+.21,z1-.02,4,['blanco','tsalvia','blanco']);box(a+.225,y,z0,a+.233,y+.08,z1,'roble',{plain:1,...D3});
    for(let i=0;i<5;i++){const x=a+.262+i*.032;rod([x,y+.014,z0+.03],[x,y+.014,z0+.30],.0065,i%2?'inox':'roble',{...D3});if(i%2)k.atE(x,y+.02,z0+.35,0,0,0,()=>sph(0,0,0,.034,'inox',{seg:14,hs:8,sy:.45,...D3}));else box(x-.022,y+.010,z0+.29,x+.022,y+.017,z0+.38,i?'negro':'roble',{r:.003,...D3})}
    if(mesa){rollo(a+.26,b-.02,y,z1-.05,.024,'tsalvia');rollo(a+.26,b-.02,y,z1-.105,.024,'laton')}else for(let i=0;i<2;i++)rod([a+.27+i*.09,y+.014,z1-.09],[b-.04,y+.014,z1-.03-.05*i],.007,'inox',{...D3})},{t:.58,h:.15,todo:.68});
  const T=mesa?['Cajón de táperes','Táperes con sus tapas, y las bolsas para congelar.']:['Cajón de boles y ralladores','Boles de mezclar, escurridor, rallador y medidores.'];
  cajon(...T,0,.60,.082,.40,d,(a,b,y,z0,z1)=>{if(mesa)tapers(a,b,y,z0,z1);else{cuencos(a+.135,y,z0+.36,3,.125,'inox');lathe(a+.375,y,z0+.36,[[0,0],[.06,0],[.10,.05],[.122,.12],[.128,.122],[.118,.122],[.095,.05],[0,.006]],'ceramicaS',{seg:30,...D4});k.at(a+.09,y,z0+.11,.1,()=>{lathe(0,0,0,[[.058,0],[.034,.20],[.032,.20],[.055,0]],'inox',{seg:4,...D4});box(-.03,.20,-.012,.03,.225,.012,'negro',{r:.006,...D3})});for(let i=0;i<3;i++)lathe(a+.24+i*.095,y,z0+.11,[[0,0],[.030,0],[.042-.004*i,.09-.015*i],[.039-.004*i,.09-.015*i],[.027,.004],[0,.004]],['cristal','terracota','ceramica'][i],{seg:20,...D4})}},{t:.34})}
const tapers=(a,b,y,z0,z1)=>{const w=(b-a)/3,m=['panoS','terracota','lacado'];for(let i=0;i<3;i++)for(let j=0;j<2;j++)for(let l=0;l<(j?2:3);l++)taper(a+w*(i+.5),y+l*.062,z0+(z1-z0)*(j?.76:.27),w-.018,.058,(z1-z0)*.44,l%2?'lacado':'ceramica',m[(i+j)%3])};
// ---- fregadero: reciclaje y jabones
export function fregadero(){const d=.60;carcasa(.60,1.20,.08,.655,d,[],{luz:.08});for(const[i,m]of['grafito','laton','hoja'].entries()){const x=.71+i*.135;box(x-.062,.10,.20,x+.062,.42,.54,'ceramica',{r:.012,seg:2,...D4});box(x-.063,.42,.198,x+.063,.445,.542,m,{r:.008,seg:2,...D3});box(x-.02,.30,.5395,x+.02,.34,.5415,m,{plain:1,...D3})}
  spray(1.13,.0965,.42,'ceramicaS');botella(1.13,.0965,.30,.034,.22,'hoja','lacado');botella(1.13,.0965,.19,.034,.20,'terracota','lacado');tube([[.90,.655,.12],[.90,.52,.12],[.90,.46,.09],[.96,.46,.07],[.98,.54,.05],[1.0,.55,.02]],.018,'lacado',{seg:12,n:20,dens:.5});
  puerta('Bajo el fregadero','Tres cubos para separar: restos, envases y vidrio. Al lado, los jabones de diario y las pastillas del lavavajillas.',.60,1.20,.08,.655,d,0,{t:.60,a:90})}
// ---- cajon bajo el horno
export function bandejero(){const d=.60;carcasa(1.80,2.40,.08,.237,d,[],{luz:.02});cajon('Cajón bajo el horno','Bandejas y rejilla del horno, tumbadas, y los moldes bajos.',1.80,2.40,.082,.235,d,(a,b,y,z0,z1)=>{for(let i=0;i<2;i++){const Y=y+i*.022;box(a+.015,Y,z0+.02,b-.015,Y+.004,z1-.03,i?'inox':'negro',{plain:1,...D4});for(const s of[0,1]){box(a+.015,Y,s?z1-.036:z0+.02,b-.015,Y+.018,s?z1-.03:z0+.026,i?'inox':'negro',{plain:1,...D3});box(s?b-.021:a+.015,Y,z0+.02,s?b-.015:a+.021,Y+.018,z1-.03,i?'inox':'negro',{plain:1,...D3})}}
    for(let i=0;i<13;i++)rod([a+.03+i*(b-a-.06)/12,y+.046,z0+.03],[a+.03+i*(b-a-.06)/12,y+.046,z1-.04],.0022,'inox',{seg:5,...D3});for(const z of[z0+.03,z1-.04])rod([a+.025,y+.046,z],[b-.025,y+.046,z],.003,'inox',{seg:6,...D3});box(a+.05,y+.050,z0+.12,a+.33,y+.090,z0+.34,'ceramica',{r:.014,seg:2,...D4});box(a+.062,y+.089,z0+.132,a+.318,y+.0915,z0+.328,'terracota',{r:.001,...D3})},{t:.19,h:.06,luz:.025})}
// ---- bajo la placa: sartenes y ollas; al lado, especias
export function bajoPlaca(E){const d=.60;carcasa(2.40,3.30,.08,.86,d,[],{luz:.03});
  cajon('Cajón de sartenes','Sartenes y tapas, justo bajo la placa. Con un separador entre una y otra se rayan menos.',2.40,3.30,.54,.857,d,(a,b,y,z0,z1)=>{sarten(a+.165,y,z1-.17,.145,.12);k.at(0,.032,0,0,()=>sarten(a+.165,y,z1-.17,.125,.12,'grafito'));sarten(a+.49,y,z1-.15,.125,-.15,'ceramicaS');k.at(0,.030,0,0,()=>sarten(a+.49,y,z1-.15,.105,-.15));
    for(let i=0;i<4;i++)k.atE(b-.05-i*.040,y+.125,z0+.28,0,0,Math.PI/2+.08,()=>lathe(0,0,0,[[0,0],[.12-.012*i,0],[.12-.012*i,.004],[.05,.014],[0,.016]],'inox',{seg:32,...D4}))},{l:.30,h:.13,t:.80,luz:.035,todo:.5});
  cajon('Cajón de ollas','Ollas y cazos con su tapa. Es un cajón de 90 cm y casi medio metro de alto: se ve todo desde arriba.',2.40,3.30,.082,.536,d,(a,b,y,z0,z1)=>{olla(a+.165,y,z1-.165,.125,.20);olla(a+.475,y,z1-.15,.105,.15,'ceramicaS');olla(b-.115,y,z1-.13,.085,.11);k.at(a+.15,y,z0+.10,Math.PI/2,()=>{lathe(0,0,0,[[0,0],[.075,0],[.08,.085],[.076,.085],[.071,.005],[0,.005]],'inox',{seg:28,...D4});box(-.010,.062,.078,.010,.074,.24,'negro',{r:.004,...D3})});olla(b-.17,y,z0+.13,.115,.25,'inox')},{l:.30,h:.17,t:.478,luz:.05});
  carcasa(3.30,E,.08,.86,d,[],{luz:.03});cajon('Especias y aceites','Un extraíble junto a la placa: especias arriba, aceites, vinagre y sal abajo.',3.30,E,.082,.857,d,(a,b,y,z0,z1)=>{const c=(a+b)/2;for(const x of[a-.008,b+.008])for(const z of[z0,z1-.01])box(x-.004,y-.008,z-.004,x+.004,y+.70,z+.006,'inox',{plain:1,...D3});const N=[y,y+.30,y+.50];for(const Y of N){box(a-.008,Y-.010,z0,b+.008,Y,z1,'roble',{plain:1,...D4});for(const x of[a-.008,b+.008])rod([x,Y+.055,z0],[x,Y+.055,z1],.003,'inox',{seg:6,...D3})}
     const e=['terracota','laton','hojaO','burdeosC','mimbre','hoja'];for(const[j,Y]of[N[1],N[2]].entries())for(let i=0;i<7;i++)for(const s of[-1,1])bote(c+s*.050,Y,z0+.038+i*.066,.026,.085+.01*((i+j)%2),e[(i+s+j*2+7)%6],i%3?'inox':'negro');
     for(let i=0;i<5;i++)botella(c-.045,y,z0+.05+i*.10,.034,.26-.02*(i%2),['hojaO','laton','hoja','terracota','hojaO'][i]);for(let i=0;i<4;i++)bote(c+.052,y,z0+.06+i*.12,.038,.13,['ceramica','ceramicaS'][i%2])},{l:.10,t:.80,reja:1,luz:.05})}
// ---- altos
export function altos(mesa){const d=.34,b=(y,l)=>carcasa(...l,...y,d,[],{});
  carcasa(0,.60,1.48,2.20,d,[1.75,1.98]);for(const x of[.155,.445]){platos(x,1.4965,.165,x<.3?8:7,.13);platos(x,1.7665,.165,8,x<.3?.10:.118,x<.3?'ceramicaS':'ceramica')}cuencos(.14,1.9965,.165,3,.085,'ceramicaS');cuencos(.33,1.9965,.165,3,.085,'ceramica');cuencos(.50,1.9965,.165,2,.075,'terracota');
  puerta('Platos','Llanos abajo, hondos y de postre en medio, cuencos arriba. Quedan sobre el lavavajillas y el fregadero.',0,.60,1.48,2.20,d,0,{t:1.53});
  carcasa(.60,1.20,1.48,2.20,d,[1.72,1.94]);const m=['ceramica','terracota','ceramicaS'];for(let i=0;i<5;i++){F.mug(.67+i*.108,1.4965,.24,m[i%3],.9);F.mug(.67+i*.108,1.4965,.10,m[(i+1)%3],.9)}for(let j=0;j<2;j++)for(let i=0;i<6;i++)vaso(.67+i*.090,1.7365,.12+j*.10);for(let j=0;j<2;j++)for(let i=0;i<5;i++)copa(.68+i*.108,1.9565,.10+j*.12);
  puerta('Vasos y tazas','Tazas en la balda de abajo, vasos en la de en medio y copas arriba.',.60,1.20,1.48,2.20,d,1,{t:1.53});
  const y1=1.838,y2=1.842,h=2.20,Yb=1.4965,Ya=1.8585,desay=x=>{for(let i=0;i<3;i++)paquete(x+.10+i*.075,Yb,.19,.065,[.29,.27,.28][i],.19,['terracota','laton','tsalvia'][i]);for(let i=0;i<2;i++)bote(x+.36+i*.10,Yb,.23,.040,.12,['burdeosC','laton'][i],'inox');bote(x+.42,Yb,.10,.055,.18,'ceramica')},
   boles=x=>{cuencos(x+.13,Yb,.17,3,.105,'ceramicaS');lathe(x+.33,Yb,.17,[[0,0],[.05,0],[.062,.06],[.045,.16],[.05,.20],[.046,.20],[.040,.16],[.055,.06],[0,.006]],'cristal',{seg:26});lathe(x+.48,Yb,.17,[[0,0],[.05,0],[.065,.07],[.045,.17],[.052,.22],[.048,.22],[.040,.17],[0,.02]],'ceramica',{seg:26,...D4})},
   repos=x=>{for(let i=0;i<3;i++)paquete(x+.09+i*.10,Ya,.20,.085,.16,.07,['libroA','mimbre','lacado'][i]);lathe(x+.46,Ya,.17,[[0,0],[.095,0],[.10,.06],[.096,.06],[.09,.004],[0,.004]],'negro',{seg:30,...D4});lathe(x+.46,Ya+.062,.17,[[0,0],[.07,0],[.09,.07],[.086,.07],[.066,.004],[0,.004]],'terracota',{seg:12,...D4})},
   visita=x=>{for(let i=0;i<4;i++)for(let j=0;j<2;j++)copa(x+.09+i*.10,Ya,.10+.12*j);cuencos(x+.51,Ya,.17,2,.062,'ceramica')};
  if(!mesa){carcasa(1.20,1.80,1.48,y1,d);desay(1.20);puerta('Desayuno','Cereales, galletas, mermelada y miel.',1.20,1.80,1.48,y1,d,0,{t:1.53});carcasa(1.80,2.40,1.48,y1,d);boles(1.80);puerta('Boles y jarras','Ensaladeras y jarras, al lado de la campana.',1.80,2.40,1.48,y1,d,1,{t:1.53});
   carcasa(1.20,1.80,y2,h,d);visita(1.20);puerta('Copas de las visitas','Las copas y los cuencos de aperitivo.',1.20,1.80,y2,h,d,0,{t:1.89});carcasa(1.80,2.40,y2,h,d);repos(1.80);puerta('Repostería','Azúcar, levadura, harina de repostería y moldes.',1.80,2.40,y2,h,d,1,{t:1.89})}
  else{carcasa(1.20,1.80,1.48,y1,d);desay(1.20);puerta('Desayuno','Cereales, galletas, café, té y mermelada.',1.20,1.80,1.48,y1,d,0,{t:1.53});carcasa(1.20,1.80,y2,h,d);k.at(0,Ya-Yb,0,0,()=>boles(1.20));puerta('Boles y jarras','Ensaladeras y jarras.',1.20,1.80,y2,h,d,0,{t:1.89});
   carcasa(1.80,2.40,1.874,h,d);k.at(0,.032,0,0,()=>repos(1.80));puerta('Repostería','Azúcar, levadura, harina de repostería y moldes, encima del microondas.',1.80,2.40,1.874,h,d,1,{t:1.92})}}
// ---- cajonera de la barra, bajo el microondas
export function cajoneraBarra(w){const d=.589,x=1.50,o={con:'Barra',l:.13};carcasa(x,w,.08,.86,d,[],{luz:.03});
  cajon('Cajón del café y el té','Café, té, infusiones, azúcar y filtros, bajo el microondas.',x,w,.719,.857,d,(a,b,y,z0,z1)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++)box(a+.012+i*.058,y,z0+.02+j*.12,a+.064+i*.058,y+.055,z0+.13+j*.12,['hoja','terracota','laton','tsalvia'][(i+j)%4],{r:.003,...D3});for(let j=0;j<5;j++)for(let i=0;i<3;i++)lathe(b-.045-i*.062,y,z0+.05+j*.092,[[0,0],[.020,0],[.026,.026],[.029,.028],[0,.029]],['laton','burdeosC','negro'][(i+j)%3],{seg:16,...D3})},{...o,h:.07,t:.812,luz:.02,todo:.28});
  cajon('Cajón de manteles y papel','Manteles y servilletas, film, papel de aluminio, papel de horno y bolsas.',x,w,.574,.715,d,(a,b,y,z0,z1)=>{pano(a+.01,y,z0+.02,a+.22,z0+.26,3,['blanco','tsalvia']);pano(a+.01,y,z0+.28,a+.22,z1-.02,3,['tcoral','blanco']);for(let i=0;i<4;i++)k.at(b-.04-i*.054,y,(z0+z1)/2,Math.PI/2,()=>rollo(-.17,.17,0,0,.023,['tsalvia','inox','mimbre','laton'][i]))},{...o,h:.08,t:.67,luz:.02,todo:.52});
  cajon('Cajón de táperes','Táperes con sus tapas, y las bolsas para congelar.',x,w,.344,.57,d,(a,b,y,z0,z1)=>tapers(a,b,y,z0,z1),{...o,t:.525,todo:.76});
  cajon('Cajón de patatas y cebollas','Patatas, cebollas y ajos, en cestos y a oscuras. Mejor separadas: juntas brotan antes.',x,w,.083,.34,d,(a,b,y,z0,z1)=>{const m=(a+b)/2;cesto(a+.005,y,z0+.01,m-.005,.12,z1-.01);cesto(m+.005,y,z0+.01,b-.005,.12,z1-.01);for(let i=0;i<14;i++){const u=i%3,v=Math.floor(i/3)%4,e=i>11;sph(a+.05+u*.060,y+.05+(e?.05:0),z0+.07+v*.105+(u%2)*.03,.036,'mimbre',{seg:12,hs:8,sy:.85,...D4});sph(m+.05+u*.060,y+.05+(e?.05:0),z0+.07+v*.105+(u%2)*.03,.033,i%4?'laton':'burdeosC',{seg:12,hs:8,...D4})}},{...o,t:.295})}
// ================= armario de la terraza: ocupa el hueco del fondo de lado a lado, con dos hojas correderas en dos carriles
// x: 0 junto al antepecho, 1.99 junto a la fachada (detras del sofa). Las lamparas de dentro van con day:3 (fuera hay mucha mas luz de dia)
export function terraza(cuento){const W=1.99,D=.72,H=2.62,T=2.50,M=cuento?'madera':'carp',C=.985,q={plain:1},lz=(x,y,z,p=.07)=>k.L(x,y,z,.03,k.WH,p,{day:3});
  box(0,0,.63,W,.035,D,M,q);box(0,T,.63,W,H,D,M,q);for(const x of[0,W-.04])box(x,.035,.63,x+.04,T,D,M,q);box(C,.0,.004,C+.02,T,.63,BL,q);
  const hoja=(n,txt,par,x0,x1,z,mano,va)=>{con(n,()=>{const y0=.04,y1=T-.005,s=.055;box(x0,y0,z,x1,y1,z+.012,BL,q);for(const x of[x0,x1-s])box(x,y0,z+.012,x+s,y1,z+.025,M==='carp'?BL:M,{r:.002});for(const y of[y0,y1-s])box(x0+s,y,z+.012,x1-s,y+s,z+.025,M==='carp'?BL:M,{r:.002});
      const a=y0+s,b=y1-s,N=32,p=(b-a)/N;for(let i=0;i<N;i++)box(x0+s,a+i*p+.005,z+.012,x1-s,a+(i+1)*p-.005,z+.021,BL,q);for(let i=0;i<=N;i++)box(x0+s,Math.max(a,a+i*p-.005),z+.0121,x1-s,Math.min(b,a+i*p+.005),z+.0128,'ceramica',{...q,dens:.4});box(mano-.012,.98,z+.0245,mano+.012,1.30,z+.031,'negro',{r:.002,...D3})});
    const u=k.wp(0,0,0),v=k.wp(va,0,0);FRENTES.push({n,txt,sala:'terraza',puerta:[u.x,u.z,1],cajon:[v.x-u.x,v.z-u.z],par})};
  const A='Armario de la terraza (lo de diario)',B='Armario de la terraza (lo de temporada)';
  hoja(A,'Escoba, fregona, tendedero, escalera y productos. Es el lado al que se llega sin rodear el sofá.',B,.035,1.012,.690,.062,.943);
  hoja(B,'Lo que se usa por temporadas: sillas plegables, sombrilla, cojines, macetas y las cajas de Navidad. Este lado queda detrás del sofá.',A,.978,1.955,.645,1.928,-.943);
  // --- lo de diario
  box(.555,0,.004,.571,1.93,.60,BL,q);box(.004,1.93,.004,C,1.948,.60,BL,q);for(const y of[.46,.92,1.40])box(.571,y,.004,C,y+.016,.58,BL,q);
  lz(.28,1.3,.60);lz(.28,.6,.60);lz(.28,2.35,.60);lz(.75,2.35,.60);for(const y of[.25,.72,1.20,1.68])lz(.78,y,.605,.05);
  // tendedero y escalera, plegados contra el fondo
  for(const x of[.03,.53])rod([x,.01,.03],[x,1.34,.03],.009,BL,{dens:.4});for(let i=0;i<13;i++)rod([.03,.10+i*.10,.03],[.53,.10+i*.10,.03],.0035,'inox',D3);
  for(const x of[.07,.47]){rod([x,.01,.11],[x,1.30,.09],.013,'inox',{dens:.4});rod([x,.01,.17],[x,1.22,.12],.010,'inox',{dens:.4})}for(let i=0;i<4;i++)box(.075,.24+i*.27,.095,.465,.262+i*.27,.175,'grafito',{r:.004,...D4});
  // escoba, recogedor, cubo y fregona
  rod([.10,.10,.43],[.10,1.42,.30],.011,'roble',{dens:.4});box(.045,.055,.30,.155,.10,.58,'terracota',{r:.01,...D4});box(.055,0,.305,.145,.06,.575,'mimbre',{r:.006,...D4});
  lathe(.38,0,.42,[[0,0],[.115,0],[.145,.27],[.15,.275],[.138,.275],[.108,.008],[0,.008]],'hoja',{seg:28,...D4});rod([.36,.16,.40],[.33,1.44,.26],.011,BL,{dens:.4});lathe(.36,.05,.40,[[0,0],[.045,0],[.05,.03],[.028,.12],[.014,.15],[0,.15]],'blanco',{seg:18,...D4});
  // baldas: pintura, herramientas, productos y bombillas
  for(const[i,m]of['inox','inox','ceramicaS'].entries()){const x=.66+i*.118;lata(x,.001,.44-.02*i,.055,.13,['ceramica','hojaO','terracota'][i])}box(.60,.001,.05,.94,.24,.30,'ceramica',{r:.012,...D4});box(.595,.24,.045,.945,.262,.305,'hoja',{r:.008,...D3});
  box(.605,.477,.16,.945,.62,.46,'grafito',{r:.014,seg:2,...D4});box(.60,.62,.155,.95,.665,.465,'laton',{r:.012,seg:2,...D4});tube([[.68,.665,.31],[.68,.725,.31],[.87,.725,.31],[.87,.665,.31]],.009,'negro',{n:14,...D3});
  for(const[i,m]of['ceramicaS','laton','hoja'].entries())spray(.65+i*.12,.937,.44,m,.2);for(let i=0;i<3;i++)botella(.65+i*.12,.937,.27,.042,.27,['lacado','hoja','lacado'][i],['terracota','lacado','negro'][i]);for(let i=0;i<3;i++)botella(.66+i*.11,.937,.12,.04,.24,'lacado','laton');
  cesto(.60,1.417,.10,.955,.16,.50);pano(.625,1.428,.14,.93,.46,5,['panoS','blanco','tsalvia']);
  cesto(.05,1.949,.08,.47,.24,.52);cesto(.52,1.949,.08,.94,.24,.52);
  // --- lo de temporada
  const a=C+.02,b=W-.03;for(const y of[1.02,1.48,1.93])box(a,y,.004,b,y+.018,.58,BL,q);for(const x of[1.25,1.72]){lz(x,2.35,.60);for(const y of[.75,.30,1.33,1.78])lz(x,y,.605,.05)}
  for(let i=0;i<2;i++){const x=1.045+i*.075;for(const z of[.10,.52])rod([x,.01,z],[x,.86,z],.010,'roble',{dens:.4});for(let j=0;j<4;j++)box(x-.008,.40+j*.115,.10,x+.008,.47+j*.115,.52,'roble',{r:.003,...D4});box(x+.012,.08,.13,x+.028,.36,.49,'tcrema',{r:.006,...D4})}
  rod([1.90,.02,.10],[1.90,.99,.10],.014,'roble',{dens:.4});lathe(1.90,.24,.10,[[.022,0],[.040,.02],[.048,.40],[.026,.70],[0,.71]],'tcrema',{seg:16,...D4});
  for(let i=0;i<4;i++)lathe(1.32,.001+i*.045,.40,[[0,0],[.075,0],[.105,.15],[.115,.15],[.115,.18],[.104,.18],[.070,.01],[0,.01]],'mimbre',{seg:26,...D4});for(let i=0;i<3;i++)lathe(1.32,.001+i*.035,.15,[[0,0],[.055,0],[.078,.11],[.086,.11],[.086,.135],[.077,.135],[.05,.01],[0,.01]],'ceramica',{seg:22,...D4});
  k.sbox(1.47,.001,.06,1.80,.17,.34,'libroD',{r:.05,puff:[0,.02,0],step:.07,...D4});k.sbox(1.49,.16,.07,1.79,.31,.33,'hojaO',{r:.05,puff:[0,.02,0],step:.07,...D4});
  lathe(1.62,.001,.47,[[0,0],[.075,0],[.08,.02],[.075,.17],[.05,.185],[.046,.185],[0,.17]],'hoja',{seg:26,...D4});tube([[1.69,.05,.47],[1.77,.13,.47],[1.83,.24,.47]],.010,'hoja',{n:10,...D3});cyl(1.835,.235,.47,.022,.014,'hoja',{...D3});tube([[1.55,.05,.47],[1.49,.12,.47],[1.51,.22,.47],[1.60,.20,.47]],.008,'hoja',{n:14,...D3});
  for(let i=0;i<3;i++)k.sbox(1.05,1.039+i*.115,.08,1.48,1.15+i*.115,.52,['tcrema','tazulC','tcrema'][i],{r:.045,puff:[0,.012,0],step:.07,...D4});for(let i=0;i<3;i++)k.sbox(1.50,1.039+i*.115,.08,1.93,1.15+i*.115,.52,['tcrema','tcrema','tazulC'][i],{r:.045,puff:[0,.012,0],step:.07,...D4});
  const caja=(x0,y,x1,h,m,t)=>{box(x0,y,.10,x1,y+h-.035,.50,m,{r:.012,...D4});box(x0-.006,y+h-.035,.094,x1+.006,y+h,.506,t,{r:.008,...D3});box((x0+x1)/2-.06,y+h*.35,.4995,(x0+x1)/2+.06,y+h*.62,.5015,BL,{...q,...D3})};
  caja(1.05,1.499,1.46,.27,'burdeosC','hoja');caja(1.51,1.499,1.92,.27,'hoja','burdeosC');caja(1.05,1.949,1.46,.30,'ceramica','grafito');caja(1.51,1.949,1.92,.30,'ceramica','grafito');
  k.solid(0,0,W,D)}
