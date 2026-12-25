// Lo que se ve por las ventanas: calle, naves, casas, sierra y mar, modelados a mano a partir de una foto aerea. Todo aproximado.
// Ejes de la casa: +x mira a la calle (noreste), +z al sureste. La calle queda 9,6 m por debajo del suelo de casa.
import * as T from 'three';import {GIRO} from './cielo.js';
const S0=-9.6,ALT0=70,CG=Math.cos(GIRO*Math.PI/180),SG=Math.sin(GIRO*Math.PI/180),aEN=(x,z)=>[x*SG+z*CG,x*CG-z*SG],deEN=(e,n)=>[n*CG+e*SG,e*CG-n*SG];
let sd=20260625;const rn=(a=0,b=1)=>{sd=(sd*1664525+1013904223)>>>0;return a+(b-a)*sd/4294967296};
const lin=h=>new T.Color(h).toArray();
const COSTA=[[4200,150],[2937,505],[1420,800],[457,961],[-510,1454],[-2500,2300],[-6000,3400]];
function aCosta(x,z){let m=1e9,s=1;for(let i=0;i<COSTA.length-1;i++){const[a,b]=COSTA[i],[c,d]=COSTA[i+1],k=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2))),px=x-a-k*(c-a),pz=z-b-k*(d-b),l=Math.hypot(px,pz);if(l<m){m=l;s=(c-a)*(z-b)-(d-b)*(x-a)<0?-1:1}}return m*s}
// cumbres: este, norte (m), altura, anchura
const CUMBRES=[[-3800,250,770,1250],[-2700,1750,570,900],[-1750,2000,350,620],[-4700,2600,800,1300],[-5600,-900,680,1500],[-1500,3400,270,800],[-8600,-2400,1050,2000],[-1150,1150,215,360],[2200,8800,330,1900],[4600,8300,300,1700],[6800,7200,260,1500]];
const ruido=(x,z)=>Math.sin(x*.0061+Math.sin(z*.0043)*2)*Math.cos(z*.0057+x*.0021)+.5*Math.sin(x*.0153+1.3)*Math.sin(z*.0171)+.25*Math.sin(x*.041)*Math.sin(z*.037+2);
// el terreno sube hacia las naves de detras
const SUBE=x=>Math.min(4.5,Math.max(0,x-66)*.026);
function altura(x,z){const d=aCosta(x,z);if(d<0)return-30;const[e,n]=aEN(x,z);let h=Math.min(78,d*.054)+Math.max(0,-z-120)*.035;let m=0;for(const[a,b,k,s]of CUMBRES){const q=((e-a)**2+(n-b)**2)/(2*s*s);m=Math.max(m,k*Math.exp(-q))}m+=ruido(x,z)*Math.min(70,m*.16);const c=Math.min(1,Math.max(0,(Math.hypot(x,z)-160)/300));return(ALT0+SUBE(x))*(1-c)+Math.max(h,m)*c}
const suelo=(x,z)=>altura(x,z)-ALT0+S0;
export function creaBarrio(uni,movil){
  const P=[],N=[],C=[],F=[],I=[];let nv=0;// F: u, v (metros), tipo, semilla
  const cara=(q,n,col,t,uv,s=0)=>{for(let i=0;i<4;i++){P.push(...q[i]);N.push(...n);C.push(...col);F.push(uv[i][0],uv[i][1],t,s)}I.push(nv,nv+1,nv+2,nv,nv+2,nv+3);nv+=4};
  // caja: paredes de un tipo y tapa de otro
  function caja(x0,z0,x1,z1,y0,y1,col,t=0,tapa=col,tt=0,s=rn()){const a=x1-x0,b=z1-z0,h=y1-y0;cara([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1],col,t,[[0,0],[a,0],[a,h],[0,h]],s);cara([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],[0,0,-1],col,t,[[0,0],[a,0],[a,h],[0,h]],s);cara([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[1,0,0],col,t,[[0,0],[b,0],[b,h],[0,h]],s);cara([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0],col,t,[[0,0],[b,0],[b,h],[0,h]],s);if(tapa)cara([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[0,1,0],tapa,tt,[[0,0],[a,0],[a,b],[0,b]],s)}
  // tejado a dos aguas con la cumbrera a lo largo de x (e=0) o de z (e=1)
  function tejado(x0,z0,x1,z1,y,h,e,col,t=3,pin=col){const s=rn(),o=.35;if(e){const m=(x0+x1)/2,l=Math.hypot(m-x0,h),k=h/l,c=(m-x0)/l;cara([[x0-o,y-o*h/(m-x0),z0-o],[x0-o,y-o*h/(m-x0),z1+o],[m,y+h,z1+o],[m,y+h,z0-o]],[-k,c,0],col,t,[[0,0],[z1-z0,0],[z1-z0,l],[0,l]],s);cara([[x1+o,y-o*h/(m-x0),z1+o],[x1+o,y-o*h/(m-x0),z0-o],[m,y+h,z0-o],[m,y+h,z1+o]],[k,c,0],col,t,[[0,0],[z1-z0,0],[z1-z0,l],[0,l]],s);for(const[z,n]of[[z0,-1],[z1,1]]){const q=[[x0,y,z],[x1,y,z],[m,y+h,z],[m,y+h,z]];if(n<0)q.reverse();cara(q,[0,0,n],pin,0,[[0,0],[1,0],[1,1],[0,1]],s)}}
    else{const m=(z0+z1)/2,l=Math.hypot(m-z0,h),k=h/l,c=(m-z0)/l,b=y-o*h/(m-z0);cara([[x1+o,b,z0-o],[x0-o,b,z0-o],[x0-o,y+h,m],[x1+o,y+h,m]],[0,c,-k],col,t,[[0,0],[x1-x0,0],[x1-x0,l],[0,l]],s);cara([[x0-o,b,z1+o],[x1+o,b,z1+o],[x1+o,y+h,m],[x0-o,y+h,m]],[0,c,k],col,t,[[0,0],[x1-x0,0],[x1-x0,l],[0,l]],s);for(const[x,n]of[[x0,-1],[x1,1]]){const q=[[x,y,z1],[x,y,z0],[x,y+h,m],[x,y+h,m]];if(n<0)q.reverse();cara(q,[n,0,0],pin,0,[[0,0],[1,0],[1,1],[0,1]],s)}}}
  const BL=lin('#efe9dd'),CREMA=lin('#e8dcc4'),OCRE=lin('#d9b070'),OCRE2=lin('#cfa56a'),TEJA=lin('#b0563a'),TEJA2=lin('#a8604a'),GR=lin('#a9adb0'),CHAPA=lin('#c9ccca'),ASF=lin('#6b6b6c'),ACERA=lin('#cfc4b2'),TIERRA=lin('#b39a78'),VERDE=lin('#6f7f49'),BLANCO=lin('#f3f1ec'),HORM=lin('#b7b1a6');
  const llano=(x0,z0,x1,z1,y,col,t)=>cara([[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]],[0,1,0],col,t,[[x0,z1],[x1,z1],[x1,z0],[x0,z0]]);
  // ---- terreno: abanico alrededor de la casa, cada vez mas grueso
  {const rad=[0,60,120,180,260,360,480,620,780,960,1150,1350,1600,1900,2250,2650,3100,3600,4200,4900,5700,6700,7900,9300],na=movil?120:180,b=nv;
   rad.forEach((r,i)=>{for(let j=0;j<=na;j++){const a=j/na*2*Math.PI,x=r*Math.cos(a),z=r*Math.sin(a),h=altura(x,z),e=8,nx=altura(x-e,z)-altura(x+e,z),nz=altura(x,z-e)-altura(x,z+e),l=Math.hypot(nx,2*e,nz),[E,Nn]=aEN(x,z);P.push(x,h-ALT0+S0-(r<330?.45:0),z);N.push(nx/l,2*e/l,nz/l);
     const m=Math.max(0,Math.min(1,(h-95)/70)),v=ruido(x*3,z*3)*.5+.5,can=Math.exp(-((E+1080)**2+(Nn-1130)**2)/(2*210**2));let c=[.30+.10*v,.27+.05*v,.19+.02*v].map((q,k)=>q*(1-m)+[.16+.10*v,.17+.07*v,.10+.03*v][k]*m);c=c.map((q,k)=>q*(1-can)+[.72,.69,.62][k]*can);C.push(...c);F.push(x,z,10,m);if(i&&j){const q=b+i*(na+1)+j;I.push(q,q-1,q-na-2,q,q-na-2,q-na-1)}nv++}})}
  // ---- mar
  {const b=nv,L=11500;for(const[x,z]of[[-L,-600],[L,-600],[L,L],[-L,L]]){P.push(x,-ALT0+S0,z);N.push(0,1,0);C.push(.05,.16,.24);F.push(x,z,9,0);nv++}I.push(b,b+2,b+1,b,b+3,b+2)}
  // ---- nuestra calle: aceras, calzada, coches aparcados
  llano(19.7,-24,23.1,330,S0+.13,ACERA,8);llano(23.1,-24,32.4,330,S0+.02,ASF,7);llano(32.4,-24,34.2,330,S0+.13,ACERA,8);
  llano(70,-24,83,330,S0+SUBE(76)+.03,ASF,7);llano(-130,-34,66,-24,S0+.03,ASF,7);for(let x=66;x<330;x+=24)cara([[x,S0+SUBE(x)+.03,-24],[x+24,S0+SUBE(x+24)+.03,-24],[x+24,S0+SUBE(x+24)+.03,-34],[x,S0+SUBE(x)+.03,-34]],[0,1,0],ASF,7,[[x,-24],[x+24,-24],[x+24,-34],[x,-34]]);llano(156,-24,171,240,S0+SUBE(163)+.03,ASF,7);llano(-130,-22,5,-14,S0+.02,ASF,7);
  const COCHE=['#e9e9e7','#2c2f33','#8f9397','#7c2a2a','#30455f','#f2f2f0','#1c1d20','#b9bcbf','#5a6a55'].map(lin),VID=lin('#1a2126');
  function coche(x,z,g){const c=COCHE[Math.floor(rn(0,9))],l=rn(3.9,4.6)/2,a=.87,y=S0+SUBE(x)+.05,B=(u0,w0,u1,w1,y0,y1,q,t)=>g?caja(x+u0,z+w0,x+u1,z+w1,y0,y1,q,0,t||q):caja(x+w0,z+u0,x+w1,z+u1,y0,y1,q,0,t||q);B(-l,-a,l,a,y+.28,y+.82,c);B(-l*.62,-a*.86,l*.42,a*.86,y+.82,y+1.38,VID,c);B(-l*.8,-a-.01,-l*.45,a+.01,y,y+.5,VID);B(l*.45,-a-.01,l*.8,a+.01,y,y+.5,VID)}
  for(let z=-16;z<150;z+=5.3){if(rn()<.86)coche(24.2,z,0);if(rn()<.7)coche(31.3,z+1.2,0)}for(let z=-10;z<120;z+=5.6){if(rn()<.8)coche(71.6,z,0);if(rn()<.75)coche(81.4,z,0)}for(let x=-60;x<150;x+=3)if(rn()<.75)coche(x,-32,0);
  // ---- enfrente: gimnasio blanco (8 m en total, comparado con su puerta), solar con muro y naves
  {const t=S0+7.5,b=S0+8;caja(34.2,-11,66,16,S0,t,CREMA,2,BLANCO,4,.31);caja(34.2,-11,66,-10.8,t,b,BLANCO);caja(34.2,15.8,66,16,t,b,BLANCO);caja(34.2,-11,34.4,16,t,b,BLANCO);caja(65.8,-11,66,16,t,b,BLANCO);for(const[x,z]of[[44,-4],[44,-1.6],[50,9],[57,2]])caja(x,z,x+1.3,z+1,t,t+.95,GR,0)}caja(52,12,64,20,S0,S0+4.6,lin('#8c3f45'),0,lin('#8c3f45'),4);
  llano(34.4,16,67,42,S0+.05,TIERRA,8.5);caja(34.2,16,34.45,42,S0,S0+2.7,HORM,0);for(const[x,z]of[[41,24],[44,30],[52,27],[58,34]])coche(x,z,1);
  const nave=(x0,z0,x1,z1,h0,c,te,e)=>{const h=h0+SUBE((x0+x1)/2);caja(x0,z0,x1,z1,S0,S0+h,c,rn()<.5?11:0,null);const n=Math.max(1,Math.round((e?x1-x0:z1-z0)/18));for(let i=0;i<n;i++){if(e){const w=(x1-x0)/n;tejado(x0+i*w+.4,z0,x0+(i+1)*w-.4,z1,S0+h,1.2,1,te,4,c)}else{const w=(z1-z0)/n;tejado(x0,z0+i*w+.4,x1,z0+(i+1)*w-.4,S0+h,1.2,0,te,4,c)}}};
  nave(36,42,69,78,6.2,GR,CHAPA,0);for(let z=80;z<330;){const w=rn(22,38);nave(35.5,z,69,z+w-1,rn(5.6,6.9),[BL,GR,CREMA][Math.floor(rn(0,3))],[CHAPA,GR,BLANCO][Math.floor(rn(0,3))],0);z+=w}
  for(let z=-17;z<330;){const w=rn(24,42);for(const[a,b]of[[84,119],[120,155]]){nave(a,z,b,z+w-1,rn(5.8,7.3),[BL,GR,CREMA,BLANCO][Math.floor(rn(0,4))],[CHAPA,GR,BLANCO,TEJA2][Math.floor(rn(0,3.3))],rn()<.4?1:0)}z+=w}
  for(let z=-14;z<230;){const w=rn(26,44);nave(172,z,207,z+w-1,rn(6,7.6),[BL,GR,BLANCO][Math.floor(rn(0,3))],[CHAPA,BLANCO,TEJA2][Math.floor(rn(0,3))],0);z+=w}
  // ---- casas ocres pegadas a nuestro edificio por el sureste: dos plantas, azoteas y tejas
  for(let j=0;j<4;j++)for(let i=0;i<10;i++){const x1=18.2-i*5.75,x0=x1-5.65,z0=9+j*14.2,z1=z0+10.6,h=S0+6.3+rn(-.15,.15),c=rn()<.7?OCRE:OCRE2;caja(x0,z0,x1,z1,S0,h,c,1,lin('#b9694c'),12);caja(x0,z0,x1,z0+.15,h,h+.95,c,0);caja(x0,z1-.15,x1,z1,h,h+.95,c,0);caja(x0,z0,x0+.12,z1,h,h+.95,c,0);
    const a=rn()<.5;caja(x0+.3,a?z0+.5:z1-4.3,x0+3.4,a?z0+4.3:z1-.5,h,h+2.35,c,0,null);tejado(x0+.3,a?z0+.5:z1-4.3,x0+3.4,a?z0+4.3:z1-.5,h+2.35,.75,rn()<.5?1:0,TEJA,3,c);if(rn()<.4)caja(x0+3.7,z0+3,x1-.4,z0+6,h+2.0,h+2.08,lin(rn()<.5?'#c9713f':'#e6ddca'),0)}
  // ---- nuestro edificio, lo que asoma por los extremos de la terraza: fachada en curva y terrazas del vecino
  {const cur=[[18.4,-1.66],[18.38,-3],[18.05,-4.6],[17.4,-6.2],[16.35,-7.8],[14.9,-9.3],[13,-10.6],[10.8,-11.4],[8,-11.8],[-24,-11.8]],FA=lin('#f1eee7'),V=lin('#20262b'),nor=cur.map((_,i)=>{const a=cur[Math.max(0,i-1)],b=cur[Math.min(cur.length-1,i+1)],x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);return[-z/l,x/l]}),fu=(i,o)=>[cur[i][0]+nor[i][0]*o,cur[i][1]+nor[i][1]*o];
   const tira=(i,o0,y0,o1,y1,col,t=0)=>{const a=fu(i,o0),b=fu(i+1,o0),c=fu(i+1,o1),d=fu(i,o1),n=o0===o1?[(nor[i][0]+nor[i+1][0])/2,0,(nor[i][1]+nor[i+1][1])/2]:[0,y0<0&&0||1,0];cara([[a[0],y0,a[1]],[b[0],y0,b[1]],[c[0],y1,c[1]],[d[0],y1,d[1]]],n,col,t,[[0,0],[3,0],[3,1],[0,1]],.4)};
   for(let i=0;i<cur.length-1;i++)tira(i,0,S0,0,S0+22,FA);
   for(let f=-2;f<=3;f++){const y=f*3;for(let i=1;i<8;i++){tira(i,1.35,y-.38,1.35,y+1.02,FA);tira(i,1.2,y,1.2,y+1.02,FA);tira(i,1.2,y+1.02,1.35,y+1.02,FA);tira(i,0,y,1.35,y,HORM);tira(i,0,y-.38,1.35,y-.38,FA);if(i%2)tira(i,.02,y+.05,.02,y+2.2,V)}for(const i of[1,8]){const a=fu(i,0),b=fu(i,1.35),dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);for(const s of[0,.1]){const ox=-dz/l*s,oz=dx/l*s;cara([[a[0]+ox,y-.38,a[1]+oz],[b[0]+ox,y-.38,b[1]+oz],[b[0]+ox,y+1.02,b[1]+oz],[a[0]+ox,y+1.02,a[1]+oz]],[-dz/l*(s?1:-1),0,dx/l*(s?1:-1)],FA,0,[[0,0],[1,0],[1,1],[0,1]],.4)}}
    if(f)for(const[z0,z1]of[[-1.25,7.4]]){caja(18.4,z0,19.62,z1,y-.38,y,FA);caja(19.47,z0,19.62,z1,y,y+1.02,FA);caja(18.4,z0,19.47,z0+.12,y,y+1.02,FA);caja(18.4,z1-.12,19.47,z1,y,y+1.02,FA)}}
   caja(16.43,8.3,18.42,8.42,S0,S0+22,FA)}
  // patios traseros junto a nuestra medianera
  llano(-60,8.4,-39.5,64,S0+.02,TIERRA,8.5);
  // ---- alrededores: chales, bloques de pisos y hoteles de la costa, repartidos al azar por zonas
  const libre=(x,z)=>!(x>-42&&x<212&&z>-26&&z<66)&&!(x>17&&x<212&&z>-40&&z<332)&&!(x>-140&&x<212&&z>-82&&z<-22)&&!(x>212&&x<335&&z>-95&&z<95)&&!(x>-32&&x<20&&z>-30&&z<70);
  function chale(x,z){const y=suelo(x,z)-1,w=rn(8,12),d=rn(8,12),h=rn(4.2,7),c=[BL,BLANCO,CREMA][Math.floor(rn(0,3))];caja(x,z,x+w,z+d,y,y+h+1,c,1,null);tejado(x,z,x+w,z+d,y+h+1,rn(1.3,2),rn()<.5?1:0,rn()<.6?TEJA:TEJA2,3,c)}
  function bloque(x,z,w,d,pl,c=[BL,CREMA,BLANCO,OCRE][Math.floor(rn(0,3.4))],te){const y=suelo(x+w/2,z+d/2)-3,h=pl*3+3.6;caja(x,z,x+w,z+d,y,y+h,c,1,te?null:HORM,0);if(te)tejado(x,z,x+w,z+d,y+h,2.4,w>d?0:1,TEJA,3,c);else caja(x+w*.35,z+d*.35,x+w*.6,z+d*.65,y+h,y+h+2.6,c,0)}
  for(const[x,z,w,d]of[[-75,146,60,13],[-75,195,60,13],[-75,159,13,36],[-28,159,13,36]])bloque(x,z,w,d,4,OCRE,1);bloque(-75,240,62,14,8,CREMA);for(const[x,z,w,d,p]of[[120,-150,70,16,4],[120,-118,70,16,4],[30,-140,60,15,4],[215,-150,80,16,5]])bloque(x,z,w,d,p,CREMA,1);for(const[x,z,w,d]of[[-30,500,16,70],[-14,500,60,16],[-14,554,60,16],[60,500,16,70]])bloque(x,z,w,d,9,OCRE2);
  const paso=movil?40:31;for(let x=-1900;x<3000;x+=paso)for(let z=-420;z<1500;z+=paso){const r=Math.hypot(x,z);if(r<70||!libre(x,z)||!libre(x+14,z+14))continue;const d=aCosta(x,z);if(d<60)continue;const h=altura(x,z);if(h>140)continue;const q=rn(),X=x+rn(0,12),Z=z+rn(0,12),lej=r>900;if(lej&&q<.45)continue;if(d<330){if(q<.72)bloque(X,Z,rn(16,34),rn(14,20),Math.floor(rn(6,15)))}else if(d<900&&x>500){if(q<.8)bloque(X,Z,rn(16,28),rn(13,18),Math.floor(rn(4,12)))}else if(q<.72)chale(X,Z);else if(q<.80)bloque(X,Z,rn(18,30),rn(12,16),Math.floor(rn(3,7)))}
  // ---- arboles: copas de hojas sueltas. s>=2: jacaranda (cambia con la estacion)
  const HO=lin('#5f7a35'),HO2=lin('#46602c'),TR=lin('#6b5842');
  function arbol(x,z,h,r,jac,n){const y=suelo(x,z);const yb=Math.hypot(x,z)<160?S0:y;caja(x-.13,z-.13,x+.13,z+.13,yb,yb+h*.55,TR);const c0=rn()<.5?HO:HO2;for(let i=0;i<n;i++){const u=rn(-1,1),a=rn(0,6.283),q=Math.cbrt(rn(.25,1)),s=Math.sqrt(1-u*u),px=x+r*q*s*Math.cos(a),py=yb+h-r*.8+r*.72*q*u,pz=z+r*q*s*Math.sin(a),t=r*rn(.30,.46),w=rn(0,6.283),e=rn(-.7,.7),A=[Math.cos(w)*t,Math.sin(e)*t*.6,Math.sin(w)*t],B=[-Math.sin(w)*t*Math.cos(e),Math.cos(e)*t*.55,Math.cos(w)*t*Math.cos(e)],nn=[s*Math.cos(a)*.75,.55+u*.5,s*Math.sin(a)*.75],l=Math.hypot(...nn),k=.72+.5*(u*.5+.5)*q;cara([[-1,-1],[1,-1],[1,1],[-1,1]].map(([m,o])=>[px+A[0]*m+B[0]*o,py+A[1]*m+B[1]*o,pz+A[2]*m+B[2]*o]),nn.map(v=>v/l),c0.map(v=>v*k),6,[[0,0],[1,0],[1,1],[0,1]],(jac?2:0)+rn(0,.99))}}
  const nh=movil?46:90;for(let z=-13;z<170;z+=8.6){arbol(22.3+rn(-.2,.2),z+rn(-.5,.5),rn(6.6,8.2),rn(2.1,2.7),1,z<60?nh:26);arbol(33.2,z+3+rn(-.6,.6),rn(6.4,8.6),rn(2.1,2.8),1,z<60?nh:26)}
  for(let i=0;i<(movil?70:130);i++){const x=rn(-125,205),z=rn(-78,-38);arbol(x,z,rn(6,11),rn(2.4,4),0,24)}for(let i=0;i<60;i++)arbol(rn(214,330),rn(-90,90),rn(5,9),rn(2,3.4),0,14);for(let i=0;i<(movil?120:260);i++){const x=rn(-500,500),z=rn(-250,700);if(libre(x,z)&&Math.hypot(x,z)>90)arbol(x,z,rn(5,9),rn(2,3.5),0,12)}
  llano(-130,-80,210,-34,S0+.01,VERDE,8.5);llano(212,-95,335,95,S0+.01,VERDE,8.5);
  // farolas
  for(let z=-8;z<160;z+=26){caja(22.85,z-.05,22.95,z+.05,S0,S0+8,GR);caja(22.9,z-.12,24.6,z+.12,S0+7.92,S0+8.04,GR,13);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('aF',new T.Float32BufferAttribute(F,4));g.setIndex(I);
  const m=new T.ShaderMaterial({uniforms:uni,vertexColors:true,side:T.DoubleSide,vertexShader:`attribute vec4 aF;varying vec3 vP,vN,vC;varying vec4 vF;varying float vD;void main(){vP=position;vN=normal;vC=color;vF=aF;vec4 q=modelViewMatrix*vec4(position,1.);vD=length(q.xyz);gl_Position=projectionMatrix*q;}`,
  fragmentShader:`precision highp float;varying vec3 vP,vN,vC;varying vec4 vF;varying float vD;uniform vec3 uSol,uSolB,uCieB,uNie,uNieS;uniform float uNoc,uV,uEst;uniform sampler2D uSomB;uniform mat4 uMatB;
  float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
  float caja(vec2 p,vec2 a,vec2 b,vec2 w){vec2 q=smoothstep(a-w,a+w,p)*(1.-smoothstep(b-w,b+w,p));return q.x*q.y;}
  void main(){float t=floor(vF.z+.25);vec2 u=vF.xy;float s=floor(vF.w*512.+.5)/512.;vec3 c=vC,n=normalize(vN),em=vec3(0.);if(!gl_FrontFacing&&t!=6.)n=-n;vec2 w=fwidth(u)*.7+.004;float lej=clamp(1.6-max(w.x,w.y)*1.6,0.,1.),vid=0.,esp=0.;vec3 V=normalize(cameraPosition-vP);
   if(t==1.){vec2 k=vec2(3.1,3.),q=mod(u,k),id=floor(u/k)+floor(s*97.);float a=caja(q,vec2(.95,.95),vec2(2.2,2.25),w),pe=step(.55,h1(id));vid=a*lej;vec3 g=mix(vec3(.05,.06,.08),vec3(.55,.52,.46),pe*step(1.25+.9*h1(id+7.),q.y));c=mix(c,g,vid);c*=1.-.25*caja(q,vec2(.8,.80),vec2(2.35,.90),w)*lej;c=mix(c,c*.86,(1.-lej)*.6);em=vec3(1.,.70,.38)*vid*(1.-pe*.8)*step(.62,h1(id+3.))*(.5+.8*h1(id+5.));if(lej<.6)em+=vec3(1.,.72,.42)*(1.-lej)*.12;}
   else if(t==2.){float y=u.y*1.373;c=mix(c,vec3(.10,.105,.12),smoothstep(6.55,6.6,y+.28*sin(u.x*.5)));float x=mod(u.x,4.6),b=max(caja(vec2(x,y),vec2(.35,4.0),vec2(4.35,5.25),w),caja(vec2(x,y),vec2(.35,7.7),vec2(4.35,9.1),w)),r=caja(vec2(x,y),vec2(.8,1.3),vec2(3.2,1.95),w);c=mix(c,vec3(.93,.90,.84),(1.-smoothstep(.12,.16,abs(x-.0)))*.6);float ma=1.-smoothstep(.025,.05,abs(mod(x-.35,1.)-.0));vid=b*(1.-ma*.0);c=mix(c,vec3(.055,.075,.10),vid);c=mix(c,vec3(.62,.63,.62),b*ma);c=mix(c,vec3(.12),r*(.4+.6*step(.5,fract(x*5.))));em=vec3(1.,.93,.80)*vid*step(.72,h1(floor(vec2(u.x/4.6,y/3.6))+s))*.10*(.6+.5*fract(y*.55));}
   else if(t==3.){float f=abs(fract(u.x*3.6)-.5)*2.,l=clamp(1.-w.x*4.,0.,1.);c*=mix(.92,.70+.42*f,l);c*=.86+.28*vn(floor(vec2(u.x*3.6,u.y*2.6))*.73+s*50.);c*=1.-.25*l*smoothstep(.86,1.,fract(u.y*2.6));}
   else if(t==4.){float l=clamp(1.-w.x*2.4,0.,1.);c*=mix(.95,.86+.2*abs(fract(u.x*1.6)-.5)*2.,l);c*=.90+.16*vn(u*.35+s*30.);c=mix(c,vec3(.55,.62,.66),step(.965,fract(u.x/7.+s))*lej*.6);}
   else if(t==7.){c*=.84+.22*vn(u*.9)+.08*vn(u*7.);float m=(1.-smoothstep(.05,.09,abs(u.x-27.75)))*step(.5,fract(u.y/6.));c=mix(c,vec3(.75),m*.8*step(u.x,60.));}
   else if(t==8.){if(vF.z>8.3){c*=.78+.4*vn(u*.35)*vn(u*1.7+4.);}else{vec2 q=floor(u/2.4);float r=step(.5,h1(q));c=mix(c,vec3(.62,.36,.29),r*step(.78,h1(q+3.))*.8);c*=.9+.14*vn(u*2.);vec2 j=abs(fract(u*2.5)-.5);c*=1.-.14*smoothstep(.46,.5,max(j.x,j.y))*clamp(1.-w.x*3.,0.,1.);}}
   else if(t==6.){vec2 q=vF.xy*2.-1.;float r=dot(q,q),k=vn(vF.xy*9.+s*71.),k2=vn(vF.xy*21.+s*13.);float inv=step(uEst,.5)*step(2.,s);if(r>.95||k*.62+k2*.38<.40+.22*r+inv*.17)discard;float fl=step(2.,s)*step(1.5,uEst)*(1.-step(2.5,uEst))*step(.52,vn(vF.xy*5.+s*31.));c=mix(c,vec3(.33,.27,.62),fl*.85);c=mix(c,vec3(.42,.34,.12),inv*.55);if(step(2.5,uEst)*step(2.,s)>.5)c=mix(c,vec3(.36,.34,.12),.25);c*=.75+.5*k2;}
   else if(t==9.){float d=vn(u*.012)*.5+vn(u*.05)*.5;vec2 r=vec2(vn(u*.35),vn(u*.35+9.))-.5;n=normalize(vec3(r.x*.05,1.,r.y*.05));float f=pow(1.-max(dot(V,vec3(0,1,0)),0.),4.);c=mix(c*(.8+.4*d),uNie*.62,f*.75);vec3 H=normalize(V+uSol);esp=pow(max(dot(normalize(n+vec3(r.y,0.,r.x)*.10),H),0.),260.)*3.;}
   else if(t==10.){c*=.72+.42*vn(u*.021)+.22*vn(u*.09);c=mix(c,c*vec3(.62,.72,.55),smoothstep(.42,.62,vn(u*.05+3.))*s*.7);}
   else if(t==11.){vec2 q=mod(u,vec2(6.,30.));float p=caja(q,vec2(.8,.0),vec2(4.4,3.6),w)*lej*step(.4,h1(floor(u/6.)+s*9.));c=mix(c,vec3(.32,.36,.42)*(1.-.15*step(.5,fract(u.y*5.))),p);}
   else if(t==12.){c*=.82+.3*vn(u*1.2+s*9.);vec2 j=abs(fract(u*3.3)-.5);c*=1.-.16*smoothstep(.44,.5,max(j.x,j.y))*lej;}
   else if(t==13.){em=vec3(1.,.74,.42)*3.*step(n.y,-.5);}
   else{c*=.93+.12*vn(u*.8+s*20.);}
   if(vid>0.&&uNoc<1.){vec3 r=reflect(-V,n);c=mix(c,uNie*(.25+.4*max(r.y,0.)),vid*(.18+.5*pow(1.-max(dot(V,n),0.),3.)));}
   float nl=dot(n,uSol),so=1.;if(t==6.)nl=.35+.65*max(nl,0.);
   if(nl>0.){vec4 q=uMatB*vec4(vP+normalize(vN)*.12,1.);vec3 p=q.xyz/q.w*.5+.5;if(all(greaterThan(p,vec3(.005)))&&all(lessThan(p,vec3(.995)))){so=0.;for(int i=0;i<4;i++)so+=step(p.z-.0009,texture2D(uSomB,p.xy+vec2(float(i&1),float(i/2))*(1./2048.)-.5/2048.).r)*.25;}}
   vec3 L=uSolB*max(nl,0.)*so+uCieB*(.62+.38*n.y)+uSolB*(.13+.05*uSol.y)*(.62-.38*n.y);
   float fa=0.;if(uNoc>0.){float z=mod(vP.z+8.+13.,26.)-13.;vec3 q=vec3(vP.x-24.4,vP.y-(${(S0+7.9).toFixed(2)}),z);fa=vP.x<60.&&vP.z<160.&&vP.z>-30.?14./(6.+dot(q,q))*(.4+.6*max(0.,dot(n,normalize(-q)))):0.;L+=vec3(1.,.70,.40)*uNoc*(fa+.018);}
   vec3 o=c*L+em*uNoc*.9+uSolB*esp*so;
   float f=1.-exp(-pow(vD/7200.,1.15));vec3 D=normalize(vP-cameraPosition);o=mix(o,uNie+uNieS*pow(max(dot(D,uSol),0.),8.),f);
   gl_FragColor=vec4(o*uV,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
  const M=new T.Mesh(g,m);M.frustumCulled=false;M.matrixAutoUpdate=false;
  // nuestro propio edificio, solo para que de sombra a la calle
  const e=new T.Mesh(new T.BoxGeometry(42.4,19,18.5).translate(-2.8,S0+9.5+.0,-4.8));return{malla:M,mat:m,propio:e,tri:I.length/3}}
