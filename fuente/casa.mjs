// La casa: medidas, materiales y muebles. x = este, z = sur, y = arriba, en metros.
// Origen: esquina interior noroeste del Dormitorio 2. Tras cambiar algo: npm run generar
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import * as AM from './armarios.mjs';
let sd=12345;const rnd=(a=0,b=1)=>{sd=(sd*1664525+1013904223)>>>0;return a+(b-a)*sd/4294967296};
const pi=Math.PI,H=2.5;
// El mismo plano sirve para todos los temas: casa.mjs?tema=cuento amuebla con fuente/cuento.mjs
export const TEMA=new URL(import.meta.url).searchParams.get('tema')||'estandar';const STD=TEMA==='estandar',ELE=new URL(import.meta.url).searchParams.get('sofa')==='l';const MESA=!!new URL(import.meta.url).searchParams.get('mesa');// cocina con mesa redonda en vez de barra
const LAVP=new URL(import.meta.url).searchParams.get('lav')==='pared',VX=LAVP?10.60:10.50;// ELE: salon con un solo sofa en L. LAVP: lavadora y secadora en la pared de la puerta (por defecto, en el rincon junto al lavabo). VX: centro del lavabo
delete globalThis.WIN;
// ================= materiales
export const M={
 suelo:{tex:'suelo_natur',s:[2.57,1.552],n:'suelo_n',ns:.5,rough:.5,floor:1},
 marfil_p:{tex:'marfil_pared',s:[1.8,1.2],n:'pared_n',ns:.6,rough:.62},
 marfil_s:{tex:'marfil_suelo',s:[1.2,1.2],n:'loseta_n',ns:.6,rough:.5},
 relieve:{tex:'relieve',s:[.9,.6],n:'relieve_n',ns:.9,rough:.7},
 concrete:{tex:'concrete',s:[1.2,1.2],n:'loseta_n',ns:.6,rough:.8},
 azul:{col:'#c1cdd5',n:'yeso_n',nsz:1.2,ns:.25,rough:.93},
 crema:{col:'#f1ebe0',n:'yeso_n',nsz:1.2,ns:.25,rough:.93},
 salvia:{col:'#c9cbb7',n:'yeso_n',nsz:1.2,ns:.25,rough:.93},
 rubor:{col:'#ecd0bd',n:'yeso_n',nsz:1.2,ns:.25,rough:.93},
 techo:{col:'#f5f1ea',rough:.95},
 fachada:{col:'#f3f1ec',n:'yeso_n',nsz:1.2,ns:.6,rough:.95},
 patio:{col:'#e9e5dc',rough:.95},
 lacado:{col:'#f3efe7',rough:.45},          // puertas, rodapies
 armario:{col:'#ebe3d5',rough:.5},
 cocina:{col:'#dacdbb',rough:.5},            // mate crema del render de cocina del dossier
 encimera:{col:'#ece7de',rough:.35},
 visobath:{col:'#d3c9bc',rough:.5},          // BOX lacado mate
 porcelana:{col:'#f7f7f5',rough:.12},
 resina:{col:'#f6f6f4',rough:.55},
 inox:{col:'#dadad8',rough:.16,metal:1},
 negro:{col:'#25231f',rough:.5},
 carp:{col:'#35342f',rough:.45},             // carpinteria exterior oscura
 pantalla:{col:'#14150f',rough:.32},
 laton:{col:'#b08d57',rough:.38,metal:1},
 roble:{tex:'roble',s:[1.1,1.1],n:'suelo_n',nsz:0,rough:.55},
 piedra:{tex:'piedra',s:[1.9,1.58],n:'piedra_n',ns:.8,rough:.95},
 sofa:{col:'#f1e9da',tex:'lino',s:[.5,.5],n:'lino_n',ns:.9,rough:1},
 burdeos:{col:'#6b3f42',tex:'lino',s:[.4,.4],n:'lino_n',ns:1,rough:1},
 tazul:{col:'#a9b9c4',tex:'lino',s:[.4,.4],n:'lino_n',ns:1,rough:1},
 tcrema:{col:'#f4eddf',tex:'lino',s:[.45,.45],n:'lino_n',ns:.9,rough:1},
 tsalvia:{col:'#b1b49f',tex:'lino',s:[.45,.45],n:'lino_n',ns:.9,rough:1},
 tcoral:{col:'#d9a08c',tex:'lino',s:[.4,.4],n:'lino_n',ns:1,rough:1},
 blanco:{col:'#f8f4ec',tex:'lino',s:[.6,.6],n:'lino_n',ns:.5,rough:1},
 estampado:{tex:'estampado',s:[.36,.36],n:'lino_n',nsz:.4,ns:.8,rough:1},
 cortina:{tex:'cortina',s:[.7,.7],n:'lino_n',nsz:.5,ns:.8,rough:1,two:1},
 cortinas:{col:'#e9e6d6',tex:'lino',s:[.5,.5],n:'lino_n',ns:.8,rough:1,two:1},
 mantaB:{col:'#7d4a4c',tex:'yute',s:[.32,.32],n:'yute_n',ns:1.4,rough:1,two:1},
 mantaC:{col:'#eadcc2',tex:'yute',s:[.32,.32],n:'yute_n',ns:1.4,rough:1,two:1},
 mantaS:{col:'#a9ad93',tex:'yute',s:[.32,.32],n:'yute_n',ns:1.4,rough:1,two:1},
 pano:{col:'#d9a893',tex:'lino',s:[.4,.4],n:'lino_n',ns:1,rough:1,two:1},
 panoS:{col:'#b1b49f',tex:'lino',s:[.4,.4],n:'lino_n',ns:1,rough:1,two:1},
 lana:{col:'#8d8576',tex:'lino',s:[.3,.3],n:'lino_n',ns:1.3,rough:1,two:1},
 coral:{col:'#d8a792',rough:.6},
 cuero:{col:'#8a5f43',rough:.6},
 corcho:{col:'#c39a6b',rough:.95,n:'yeso_n',nsz:.2,ns:1},
 vela:{col:'#fff0d8',rough:1,emN:[1,.7,.4],eN:2.2,emD:[1,.75,.45],eD:1.2},
 juegos:{tex:'juegos',s:[1,1],rough:.85},
 pantJ:{tex:'juegos',s:[1,1],rough:.4,scr:1,emN:[1,1,1],eN:2.0,emD:[1,1,1],eD:1.5},
 ledV:{col:'#b98cf2',rough:1,emN:[.62,.32,1],eN:4,emD:[.62,.36,1],eD:2.4},
 ledT:{col:'#7fe0da',rough:1,emN:[.10,.85,.82],eN:3.4,emD:[.14,.85,.82],eD:2.0},
 noche:{col:'#5b6a86',n:'yeso_n',nsz:1.2,ns:.25,rough:.93},
 grafito:{col:'#33353d',rough:.6},
 cueroN:{col:'#2c2d34',rough:.5},violeta:{col:'#7a64a8',rough:.6},turquesa:{col:'#3b7f82',rough:.6},
 cortinag:{col:'#7f8aa3',tex:'lino',s:[.5,.5],n:'lino_n',ns:.8,rough:1,two:1},
 yutenoche:{col:'#6f7b94',tex:'yute',s:[.6,.6],n:'yute_n',ns:1.3,rough:1},
 hexB:{col:'#e9e6f0',rough:.6,emN:[.8,.75,1],eN:.5,emD:[.8,.78,1],eD:.35},perfil:{col:'#b7a489',rough:.45,metal:.4},frigo:{col:'#a3a8ab',rough:.42,metal:.35},nogalO:{col:'#6b4a30',rough:.8},tazulC:{col:'#9fb3c0',rough:.5},ledC:{col:'#fff1dc',rough:1,emN:[1,.76,.48],eN:4,emD:[1,.80,.56],eD:3.2},
 boucle:{col:'#efe6d7',tex:'boucle',s:[.35,.35],n:'boucle_n',ns:.5,rough:1},
 yute:{col:'#e3d3b8',tex:'yute',s:[.55,.55],n:'yute_n',ns:1.3,rough:1},
 yutecrema:{col:'#f1e8d8',tex:'yute',s:[.7,.7],n:'yute_n',ns:1.5,rough:1},
 yutecoral:{col:'#e0b8a4',tex:'yute',s:[.5,.5],n:'yute_n',ns:1.2,rough:1},
 yutesalvia:{col:'#c3c9ae',tex:'yute',s:[.6,.6],n:'yute_n',ns:1.3,rough:1},
 mimbre:{col:'#cfb48c',tex:'yute',s:[.25,.25],n:'yute_n',ns:1.6,rough:.9},
 ceramica:{col:'#e6dccb',rough:.7,n:'yeso_n',nsz:.4,ns:1},
 ceramicaS:{col:'#a1a48e',rough:.55,n:'yeso_n',nsz:.4,ns:1},
 terracota:{col:'#c98f76',rough:.85,n:'yeso_n',nsz:.4,ns:1},
 burdeosC:{col:'#7a3540',rough:.5},
 libroA:{col:'#e8dfce',rough:.8},libroB:{col:'#9fb2bf',rough:.8},libroC:{col:'#7f3f47',rough:.8},libroD:{col:'#a5a68b',rough:.8},
 hoja:{col:'#7d8f62',rough:.8,two:1},hojaO:{col:'#8f9d7c',rough:.8,two:1},flor:{col:'#d99a90',rough:.9,two:1},
 tierra:{col:'#4d3d30',rough:1},
 cuadros:{tex:'cuadros',s:[1,1],rough:.85},
 pantallaL:{col:'#f6ead5',rough:1,emN:[1.0,.72,.42],eN:1.6,two:1},
 foco:{col:'#ffffff',rough:1,emN:[1,.8,.55],eN:9,emD:[1,.85,.65],eD:2},
 bombilla:{col:'#fff6e6',rough:1,emN:[1,.78,.5],eN:3.2,emD:[1,.86,.66],eD:1.6},
 led:{col:'#fff6e6',rough:1,emN:[1,.74,.45],eN:4},
 cristal:{col:'#dfe9e6',rough:.05,glass:1},
 espejo:{col:'#ffffff',rough:.02,mirror:1},
};
// ================= utilidades
const out=[],lights=[],solids=[],solS=[],luzS=[],solM=[],luzM=[];let mu=null,room='hall',X=new T.Matrix4();const stk=[];
const at=(x,y,z,ry,f)=>{stk.push(X);X=X.clone().multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(1,1,1)));f();X=stk.pop()};
const atE=(x,y,z,rx,ry,rz,f)=>{stk.push(X);X=X.clone().multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(1,1,1)));f();X=stk.pop()};
const wp=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(X);
function solid(x0,z0,x1,z1){const p=[[x0,z0],[x1,z0],[x0,z1],[x1,z1]].map(([x,z])=>wp(x,0,z));solids.push([Math.min(...p.map(v=>v.x)),Math.min(...p.map(v=>v.z)),Math.max(...p.map(v=>v.x)),Math.max(...p.map(v=>v.z))].map(v=>+v.toFixed(3)));solS.push(room);solM.push(mu)}
// uv en metros, proyeccion por cara; grain: eje de la veta
// paleta cerrada por sala: lo que se sale de ella se sustituye
const VERDE={tazul:'tsalvia',burdeos:'tsalvia',burdeosC:'ceramicaS',mantaB:'mantaS',libroC:'libroD',libroB:'libroA',coral:'ceramica',tcoral:'tsalvia',pano:'panoS',terracota:'ceramica',estampado:'tcrema',yutecoral:'yute',flor:'hojaO'};
const PAL={salon:{yutesalvia:'yutecrema',tsalvia:'tazul',ceramicaS:'ceramica',terracota:'ceramica',mantaS:'mantaC',libroD:'libroA',coral:'burdeosC',flor:'burdeosC'},
 dormC:{coral:'violeta',terracota:'turquesa',burdeosC:'violeta',ceramicaS:'turquesa'},principal:VERDE,dormA:VERDE,estudio:VERDE,bano2:VERDE,banoP:VERDE,cocina:{...VERDE,terracota:'terracota',burdeosC:'terracota'},
 hall:{burdeosC:'coral',tcoral:'tcoral',libroB:'libroA',libroC:'libroA',panoS:'mantaC',terracota:'coral'},terraza:{terracota:'ceramica'}};
function add(g,mat,o={}){mat=PAL[o.room||room]?.[mat]||mat;
  g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=p.count,uv=new Float32Array(n*2);
  const m=M[mat];if(!m)throw mat;
  if(o.uv!=='keep'){g.computeBoundingBox();const sz=g.boundingBox.getSize(new T.Vector3());
    const gr=o.grain??(sz.x>=sz.y&&sz.x>=sz.z?0:sz.y>=sz.z?1:2);const ou=o.fix?0:rnd(0,3),ov=o.fix?0:rnd(0,3);
    const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
    for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);b.cross(c);
      const q=[Math.abs(b.x),Math.abs(b.y),Math.abs(b.z)];const d=q[0]>q[1]*1.01&&q[0]>q[2]*1.01?0:q[1]>q[2]*1.01?1:2;
      let ax=[0,1,2].filter(k=>k!==d);if(d===0)ax=[2,1];if(d===1)ax=[0,2];if(d===2)ax=[0,1];if((mat==='roble'||mat==='madera')&&ax[1]===gr)ax.reverse();
      for(let k=0;k<3;k++){const v=[p.getX(i+k),p.getY(i+k),p.getZ(i+k)];uv[2*(i+k)]=v[ax[0]]+ou;uv[2*(i+k)+1]=v[ax[1]]+ov}}
    const s=m.s||[1,1];for(let i=0;i<n;i++){uv[2*i]/=s[0];uv[2*i+1]/=s[1]}
    g.setAttribute('uv',new T.BufferAttribute(uv,2))}
  for(const k in g.attributes)if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
  if(!g.attributes.normal)g.computeVertexNormals();
  g=mergeVertices(g,1e-5);g.applyMatrix4(X);
  out.push({g,mat,room:o.room||room,dens:o.dens??1,pt:o.pt||0,mu});return g}
const box=(x0,y0,z0,x1,y1,z1,mat,o={})=>{const w=x1-x0,h=y1-y0,d=z1-z0,r=Math.min(o.r??.004,w*.45,h*.45,d*.45);
  const g=o.plain?new T.BoxGeometry(w,h,d):new RoundedBoxGeometry(w,h,d,o.seg||1,r);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);add(g,mat,o)};
const lathe=(x,y,z,pts,mat,o={})=>{const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),o.seg||28);g.translate(x,y,z);add(g,mat,{dens:.8,...o})};
const cyl=(x,y,z,r,h,mat,o={})=>{const b=Math.min(o.b??.004,r*.4,h*.4),r1=o.r1??r;lathe(x,y,z,[[0,0],[r-b,0],[r,b],[r1,h-b],[r1-b,h],[0,h]],mat,o)};
const tube=(pts,r,mat,o={})=>{const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),false,'catmullrom',o.t??.5);add(new T.TubeGeometry(c,o.n||Math.max(1,pts.length*4),r,o.seg||8),mat,{dens:.6,...o})};
const rod=(a,b,r,mat,o={})=>add(new T.TubeGeometry(new T.LineCurve3(new T.Vector3(...a),new T.Vector3(...b)),1,r,o.seg||8),mat,{dens:.6,...o});
const sph=(x,y,z,r,mat,o={})=>{const g=new T.SphereGeometry(r,o.seg||20,o.hs||14);g.scale(1,o.sy||1,1);g.translate(x,y,z);add(g,mat,{dens:.7,...o})};
// caja blanda (tapiceria): redondeada, abombada y con arrugas leves
function sbox(x0,y0,z0,x1,y1,z1,mat,o={}){const w=x1-x0,h=y1-y0,d=z1-z0,r=Math.min(o.r??.05,w/2-.001,h/2-.001,d/2-.001),pf=o.puff||[0,.02,0],wr=o.wr??.0015;
  const st=o.step||.07,q=v=>Math.max(4,Math.min(26,Math.ceil(v/st)));
  let g=new T.BoxGeometry(2,2,2,q(w),q(h),q(d));g.deleteAttribute('normal');g.deleteAttribute('uv');g=mergeVertices(g,1e-4);const p=g.attributes.position,c=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],hf=[w/2,h/2,d/2],ph=rnd(0,9);
  for(let i=0;i<p.count;i++){const s=[p.getX(i),p.getY(i),p.getZ(i)];
    // concentra vertices en los bordes
    const v=s.map((t,k)=>{const f=r/hf[k];const a=Math.abs(t),e=.72;return Math.sign(t)*(a<e?a/e*(1-f):(1-f)+(a-e)/(1-e)*f)*hf[k]});
    const inn=v.map((t,k)=>Math.max(-hf[k]+r,Math.min(hf[k]-r,t)));let dx=v.map((t,k)=>t-inn[k]);const L=Math.hypot(...dx);
    let q=L>1e-6?inn.map((t,k)=>t+dx[k]/L*r*Math.max(...dx.map(Math.abs))/r):v;
    const u=s;for(let k=0;k<3;k++){const a=(k+1)%3,b=(k+2)%3;q[k]+=(o.one&&k===1&&s[1]<0?0:1)*pf[k]*s[k]*(1-u[a]**2)*(1-u[b]**2)}
    const ww=wr*(Math.sin(q[0]*31+ph+q[2]*13)+Math.sin(q[2]*27-q[1]*19+ph*2)+.8*Math.sin((q[0]+q[1])*43+ph*3));
    const l2=Math.hypot(...s);p.setXYZ(i,c[0]+q[0]+ww*s[0]/l2,c[1]+q[1]+ww*s[1]/l2,c[2]+q[2]+ww*s[2]/l2)}
  g.computeVertexNormals();add(g,mat,{dens:.95,...o})}
function cushion(x,y,z,rx,ry,rz,w,h,t,mat,o={}){const N=o.N||14,g0=[],ix=[];for(const s of[1,-1])for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
    const u=Math.sin((i/N-.5)*pi),v=Math.sin((j/N-.5)*pi);const pu=1-.07*(1-v*v)*Math.abs(u)**3,pv=1-.07*(1-u*u)*Math.abs(v)**3;
    const e=Math.pow(Math.max(0,(1-u**4)*(1-v**4)),.55);const wr=.004*Math.sin(u*9+v*5)*e;g0.push(u*pu*w/2,v*pv*h/2,s*(t/2*e+wr))}
  const S=(N+1)*(N+1);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;ix.push(a,b,d,a,d,c,S+a,S+d,S+b,S+a,S+c,S+d)}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(g0),3));g.setIndex(ix);g=mergeVertices(g,1e-5);g.computeVertexNormals();atE(x,y,z,rx,ry,rz,()=>add(g,mat,{dens:1,...o}))}
// cortina: tela ondulada entre x0..x1 (local, z=0 pared)
function curtain(x0,x1,y0,y1,mat){const w=x1-x0,n=Math.round(w/.012),m=6,p=[],uv=[],ix=[];const f=Math.max(3,Math.round(w/.095)),ph=rnd(0,6);let L=0,px,pz;
  for(let i=0;i<=n;i++){const t=i/n;let xx,zz;for(let j=0;j<=m;j++){const k=j/m,am=.030+.008*k;zz=Math.sin(t*f*2*pi+ph+.35*Math.sin(k*2+t*7))*am+.012*Math.sin(t*11+k*2);xx=x0+w*t+.006*Math.sin(k*3+t*23);p.push(xx,y1+(y0-y1)*k,zz);if(j==0){if(i)L+=Math.hypot(xx-px,zz-pz);px=xx;pz=zz}uv.push(L/M[mat].s[0],(y1+(y0-y1)*k)/M[mat].s[1])}}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));g.setIndex(ix);g.computeVertexNormals();
  add(g,mat,{uv:'keep',dens:1})}
const rail=(x0,x1,y,mat='negro')=>{rod([x0,y,0],[x1,y,0],.011,mat);sph(x0,y,0,.019,mat,{seg:10,hs:8});sph(x1,y,0,.019,mat,{seg:10,hs:8})};
// hojas
function leafs(list,mat){for(const [p,d,l,w] of list){const D=new T.Vector3(...d).normalize(),up=new T.Vector3(rnd(-1,1),rnd(.2,1),rnd(-1,1)),s=new T.Vector3().crossVectors(D,up).normalize(),n=new T.Vector3().crossVectors(s,D);
    const q=(a,b,c)=>new T.Vector3(...p).addScaledVector(D,a*l).addScaledVector(s,b*w).addScaledVector(n,c*l);
    const v=[q(0,0,0),q(.4,-.5,.05),q(1,0,-.1),q(.4,.5,.05),q(.45,0,-.03)];
    const g=new T.BufferGeometry().setFromPoints([v[0],v[1],v[4],v[1],v[2],v[4],v[2],v[3],v[4],v[3],v[0],v[4]]);g.computeVertexNormals();add(g,mat,{pt:1})}}
function branches(x,y,z,n,h,sp,leafMat,o={}){const L=[];for(let i=0;i<n;i++){const a=i/n*2*pi+rnd(-.3,.3),s=sp*rnd(.45,1),hh=h*rnd(.7,1);const P=t=>[x+Math.cos(a)*s*t**1.5,y+hh*t*(1-.12*t),z+Math.sin(a)*s*t**1.5];
    tube([P(0),P(.35),P(.7),P(1)],o.r||.0025,o.stem||'roble',{seg:4,n:6,dens:.3});const k=o.k||13;
    for(let j=2;j<=k;j++){const t=j/k,q=P(t),b=rnd(0,2*pi);L.push([q,[Math.cos(b)*.8+Math.cos(a)*.3,rnd(.1,.9),Math.sin(b)*.8+Math.sin(a)*.3],(o.l||.05)*rnd(.7,1.15),(o.w||.016)])}}leafs(L,leafMat)}
const vase=(x,y,z,s,mat)=>{const c=new T.SplineCurve([[.05,0],[.085,.04],[.1,.1],[.085,.165],[.045,.2],[.04,.215],[.052,.235]].map(p=>new T.Vector2(...p))).getPoints(26).map(p=>[p.x,Math.max(0,p.y)]);lathe(x,y,z,[[0,0],...c,[.045,.235],[.034,.21],[0,.19]].map(p=>[p[0]*s,p[1]*s]),mat,{seg:40})};
const bowl=(x,y,z,r,h,mat)=>lathe(x,y,z,[[0,0],[r*.4,0],[r*.8,h*.45],[r,h],[r*.95,h],[r*.75,h*.5],[0,h*.12]],mat);
function books(x,y,z,n,o={}){let xx=x;for(let i=0;i<n;i++){const w=rnd(.018,.038),h=rnd(.17,.24),d=rnd(.12,.16);box(xx,y,z,xx+w,y+h,z+d,['libroA','libroB','libroA','libroC','libroD','libroA'][Math.floor(rnd(0,6))],{r:.002,plain:1,dens:.6});xx+=w+.001}return xx}
const stack=(x,y,z,n)=>{let yy=y;for(let i=0;i<n;i++){const h=rnd(.02,.035);at(x,yy,z,rnd(-.2,.2),()=>box(-.12,0,-.085,.12,h,.085,['libroA','libroB','libroD','libroA'][i%4],{r:.002,dens:.6}));yy+=h}return yy};
// cuadro en pared: local, mira a +z
function pic(x,y,w,h,i,fr='roble'){const f=.018,d=.022;box(x-w/2,y-h/2,0,x-w/2+f,y+h/2,d,fr,{dens:.6});box(x+w/2-f,y-h/2,0,x+w/2,y+h/2,d,fr,{dens:.6});box(x-w/2+f,y-h/2,0,x+w/2-f,y-h/2+f,d,fr,{dens:.6});box(x-w/2+f,y+h/2-f,0,x+w/2-f,y+h/2,d,fr,{dens:.6});
  const g=new T.PlaneGeometry(w-2*f,h-2*f);const u=g.attributes.uv,ar=(w-2*f)/(h-2*f)/.8;for(let k=0;k<4;k++){let a=u.getX(k)-.5,b=u.getY(k)-.5;if(ar<1)a*=ar;else b/=ar;u.setXY(k,(i+.5+a*.985)/8,.5+b*.985)}g.translate(x,y,.01);add(g,'cuadros',{uv:'keep',dens:.7})}
// luces: day=1 tambien encendida de dia
const L=(x,y,z,r,c,pw,o={})=>{const p=wp(x,y,z);lights.push({p:[p.x,p.y,p.z],r,c,pw,cone:o.cone||0,day:o.day||0});luzS.push(room);luzM.push(mu)};
const WARM=[1,.79,.56],WH=[1,.84,.66];
const spot=(x,z,o={})=>{cyl(x,H-.006,z,.045,.012,'lacado',{seg:20,dens:.5});cyl(x,H-.009,z,.032,.004,'foco',{seg:16,dens:.3});L(x,H-.02,z,.03,WH,o.pw||1.5,{cone:1,day:o.day})};
function lampT(x,y,z,s=1,base='ceramica',day=0){vase(x,y,z,s*.75,base);rod([x,y+.17*s,z],[x,y+.24*s,z],.006,'laton');lathe(x,y+.22*s,z,[[.13*s,0],[.085*s,.17*s]],'pantallaL');sph(x,y+.29*s,z,.022,'bombilla',{seg:10,hs:8});L(x,y+.30*s,z,.05,WARM,.75,{day})}
// ================= plano (metros; origen: esquina interior NO del dormitorio oeste)
const R={
 dormA:{n:'Dormitorio 2',poly:[[0,0],[3.36,0],[3.36,.95],[2.64,.95],[2.64,3.98],[0,3.98]],wall:'crema',feat:{5:'salvia'},floor:'suelo'},
 pasillo:{n:'Pasillo',poly:[[3.46,0],[7.59,0],[7.59,.95],[3.46,.95]],wall:'crema',floor:'suelo'},
 estudio:{n:'Dormitorio 3',poly:[[3.46,1.06],[6.06,1.06],[6.06,3.98],[3.46,3.98]],wall:'crema',feat:{3:'salvia'},floor:'suelo'},
 bano2:{n:'Baño 2',poly:[[6.21,1.10],[7.61,1.10],[7.61,3.98],[6.21,3.98]],wall:'marfil_p',floor:'marfil_s'},
 hall:{n:'Entrada',poly:[[7.73,0],[11.73,0],[11.73,4.45],[10.78,4.45],[10.78,1.35],[7.73,1.35]],wall:'crema',floor:'suelo'},
 cocina:{n:'Cocina',poly:[[8.23,1.51],[10.64,1.51],[10.64,6.12],[7.72,6.12],[7.72,4.07],[8.23,4.07]],wall:'marfil_p',floor:'marfil_s'},
 salon:{n:'Salón',poly:[[11.18,-1.45],[18.08,-1.45],[18.08,2.37],[11.85,2.37],[11.85,-.10],[11.18,-.10]],wall:'azul',floor:'suelo'},
 dormC:{n:'Oficina',poly:[[11.85,2.47],[16.09,2.47],[16.09,5.11],[12.48,5.11],[12.48,3.52],[11.85,3.52]],wall:'crema',feat:{2:'noche'},floor:'suelo'},
 principal:{n:'Dormitorio principal',poly:[[10.78,4.53],[11.73,4.53],[11.73,5.20],[16.09,5.20],[16.09,7.97],[12.52,7.97],[12.52,6.12],[10.78,6.12]],wall:'crema',feat:{4:'salvia'},floor:'suelo'},
 banoP:{n:'Baño principal',poly:[[7.72,6.27],[11.73,6.27],[11.73,8.01],[7.72,8.01]],wall:'marfil_p',floor:'marfil_s'},
};

const CU=STD?null:await import('./cuento.mjs');if(CU){CU.materiales(M);CU.paredes(R)}
// aberturas: eje normal, [cara a, cara b], [s0,s1], y0,y1
const D=2.06,O=[
 {id:'entrada',ax:'z',a:[-.33,0],s:[8.40,9.24],y:[0,D],t:'door',closed:1,hinge:0,side:1},
 {id:'pA',ax:'x',a:[3.36,3.46],s:[.08,.88],y:[0,D],t:'door',hinge:0,side:-1},
 {id:'pH',ax:'x',a:[7.59,7.73],s:[.08,.88],y:[0,D],t:'door',hinge:0,side:-1},
 {id:'pB',ax:'z',a:[.95,1.06],s:[5.17,5.93],y:[0,D],t:'door',hinge:1,side:1},
 {id:'pB2',ax:'z',a:[.95,1.10],s:[6.32,7.06],y:[0,D],t:'door',hinge:0,side:1},
 {id:'pS',ax:'x',a:[11.73,11.85],s:[.81,2.04],y:[0,D],t:'double',side:1},
 {id:'pK',ax:'x',a:[10.64,10.78],s:[1.62,2.43],y:[0,D],t:'door',hinge:0,side:-1},
 {id:'pC',ax:'x',a:[11.73,11.85],s:[2.56,3.38],y:[0,D],t:'door',hinge:0,side:1},
 {id:'pP',ax:'z',a:[4.45,4.53],s:[10.87,11.65],y:[0,D],t:'door',hinge:0,side:1},
 {id:'pBP',ax:'z',a:[6.12,6.27],s:[10.88,11.64],y:[0,D],t:'door',hinge:1,side:1},
 {ax:'z',a:[3.98,4.31],s:[.58,1.97],y:[.95,2.15],t:'win'},
 {ax:'z',a:[3.98,4.31],s:[4.15,5.56],y:[.95,2.15],t:'win'},
 {ax:'z',a:[3.98,4.31],s:[6.35,7.34],y:[1.25,2.15],t:'win'},
 {ax:'x',a:[7.40,7.72],s:[4.57,5.97],y:[1.12,2.15],t:'win',ext:-1},
 {ax:'x',a:[7.40,7.72],s:[6.36,6.92],y:[1.25,2.15],t:'win',ext:-1},
 {ax:'x',a:[18.08,18.4],s:[-.69,1.48],y:[0,2.2],t:'slide'},
 {ax:'z',a:[2.37,2.70],s:[16.77,17.65],y:[0,2.2],t:'slide1'},
 {ax:'x',a:[16.09,16.43],s:[2.96,4.35],y:[0,2.2],t:'slide'},
 {ax:'x',a:[16.09,16.43],s:[5.60,7.00],y:[0,2.2],t:'slide'},
];
function kit(){return{T,M,H,pi,add,box,lathe,cyl,tube,rod,sph,sbox,cushion,at,atE,solid,L,rnd,leafs,WARM,WH,wp,O,R,get room(){return room},set room(v){room=v},ELE,LAVP,MESA,VX,get sd(){return sd},set sd(v){sd=v},get mu(){return mu},set mu(v){mu=v}}}
const walls=[];// segmentos de colision
function face(p,q,mat,rm,y0=0,y1=H,off=0){// pared de p a q, interior a la derecha del avance (x,z)
  const dx=q[0]-p[0],dz=q[1]-p[1],len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len;
  const sh=new T.Shape();sh.moveTo(0,y0);sh.lineTo(len,y0);sh.lineTo(len,y1);sh.lineTo(0,y1);sh.closePath();const cuts=[];let bot=[];
  for(const o of O){const c=o.ax==='x'?p[0]:p[1],par=o.ax==='x'?Math.abs(dx)<1e-6:Math.abs(dz)<1e-6;if(!par||c<Math.min(...o.a)-.02||c>Math.max(...o.a)+.02)continue;
    const b=o.ax==='x'?p[1]:p[0],sg=o.ax==='x'?uz:ux;let s0=(o.s[0]-b)*sg,s1=(o.s[1]-b)*sg;if(s0>s1)[s0,s1]=[s1,s0];if(s0<-.001||s1>len+.001)continue;cuts.push([s0,s1,o])}
  cuts.sort((a,b)=>a[0]-b[0]);
  // contorno con huecos a ras de suelo; ventanas como agujeros
  const sh2=new T.Shape();sh2.moveTo(0,y0);for(const[s0,s1,o]of cuts)if(o.y[0]<=y0+.001){sh2.lineTo(s0,y0);sh2.lineTo(s0,o.y[1]);sh2.lineTo(s1,o.y[1]);sh2.lineTo(s1,y0)}sh2.lineTo(len,y0);sh2.lineTo(len,y1);sh2.lineTo(0,y1);sh2.closePath();
  for(const[s0,s1,o]of cuts)if(o.y[0]>y0+.001){const h=new T.Path();h.moveTo(s0,o.y[0]);h.lineTo(s0,o.y[1]);h.lineTo(s1,o.y[1]);h.lineTo(s1,o.y[0]);h.closePath();sh2.holes.push(h)}
  const g=new T.ShapeGeometry(sh2);// normal local +z
  // base: x->(ux,0,uz), y->y, z -> x cross y = (-uz,0,ux)
  const m=new T.Matrix4().makeBasis(new T.Vector3(ux,0,uz),new T.Vector3(0,1,0),new T.Vector3(-uz,0,ux));m.setPosition(p[0],0,p[1]);
  const S=X;X=m;add(g,mat,{room:rm,fix:1});X=S;
  // rodapie y colision
  let s=0;const segs=[];for(const[s0,s1,o]of cuts){if(o.y[0]<=.001&&!o.closed){segs.push([s,s0]);s=s1}}segs.push([s,len]);
  if(y0===0)for(const[a,b]of segs)if(b-a>.01)walls.push([p[0]+ux*a,p[1]+uz*a,p[0]+ux*b,p[1]+uz*b].map(v=>+v.toFixed(3)));
  if(rm&&R[rm]&&R[rm].wall!=='marfil_p'){let t=0;const ss=[];for(const[s0,s1,o]of cuts)if(o.y[0]<=.001){ss.push([t,s0-(o.t==='door'||o.t==='double'?.06:0)]);t=s1+(o.t==='door'||o.t==='double'?.06:0)}ss.push([t,len]);
    X=m;for(const[a,b]of ss)if(b-a>.02)if(STD)box(a,0,0,b,.08,.014,'lacado',{room:rm,r:.003,dens:.8});else CU.rodapie(kit(),a,b,rm);X=S}}
for(const id in R){const r=R[id];room=id;const P=r.poly,n=P.length;
  // recorrido horario visto desde arriba (x der, z abajo): interior a la derecha
  for(let i=0;i<n;i++)face(P[i],P[(i+1)%n],(r.feat&&r.feat[i])||r.wall,id);
  const sh=new T.Shape(P.map(p=>new T.Vector2(p[0],-p[1])));
  let g=new T.ShapeGeometry(sh);g.rotateX(-pi/2);add(g,r.floor,{fix:1,dens:1.15});
  g=new T.ShapeGeometry(sh);g.rotateX(-pi/2);const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.deleteAttribute('normal');g.translate(0,H,0);g.computeVertexNormals();add(g,'techo',{fix:1,dens:.6})}
// ---- puertas y ventanas (local: x a lo largo, z normal; 0..t espesor)
const near=(o,side)=>{const c=o.ax==='x'?[side<0?o.a[0]-.3:o.a[1]+.3,(o.s[0]+o.s[1])/2]:[(o.s[0]+o.s[1])/2,side<0?o.a[0]-.3:o.a[1]+.3];for(const id in R)if(inside(R[id].poly,c[0],c[1]))return id;return c[0]>15?'terraza':'fuera'};
function inside(P,x,z){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[d,e]=P[j];if(b>z!==e>z&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c}
function handle(x,z,s){cyl(x,1.02,z,.001,.001,'negro',{seg:4,dens:.1});box(x-.012,.98,z-(s<0?.05:0),x+.012,1.06,z+(s>0?.05:0),'negro',{dens:.3})}
function leafD(w,dirx){// hoja con bisagra en 0, se extiende en +x*dirx, espesor en z 0..-.04
  const x0=dirx>0?.004:-w,x1=dirx>0?w:-.004;box(x0,.008,-.04,x1,D-.012,0,'lacado',{r:.003});
  const hx=dirx>0?x1-.06:x0+.06;for(const s of[1,-1]){const z=s>0?0:-.04;rod([hx,1.02,z],[hx,1.02,z+s*.045],.009,'negro',{dens:.3});rod([hx+.008*dirx,1.02,z+s*.045],[hx-.12*dirx,1.02,z+s*.045],.009,'negro',{dens:.3})}
  // moldura recta sencilla
  if(!STD)CU.hoja(kit(),x0,x1,D);else for(const z of[.0005,-.0405])for(const y of[.35,1.72])box(x0+.02,y,z-.002,x1-.02,y+.004,z+.002,'armario',{plain:1,dens:.3})}
for(const o of O){const w=o.s[1]-o.s[0],t=Math.abs(o.a[1]-o.a[0]);const m=new T.Matrix4();
  if(o.ax==='z')m.setPosition(o.s[0],0,o.a[0]);else{m.makeBasis(new T.Vector3(0,0,1),new T.Vector3(0,1,0),new T.Vector3(1,0,0));}
  // para ax=x usamos una rotacion propia para no invertir caras
  const S=X;const loc=(x,z)=>o.ax==='z'?[o.s[0]+x,o.a[0]+z]:[o.a[0]+z,o.s[0]+x];
  const B=(x0,y0,z0,x1,y1,z1,mat,q)=>{const a=loc(x0,z0),b=loc(x1,z1);box(Math.min(a[0],b[0]),y0,Math.min(a[1],b[1]),Math.max(a[0],b[0]),y1,Math.max(a[1],b[1]),mat,q)};
  const h0=o.y[0],h1=o.y[1];
  if(o.t==='door'||o.t==='double'){room=near(o,o.side);
    if(o.id==='entrada')room='hall';
    B(-.001,0,-.002,.02,h1,t+.002,'lacado');B(w-.02,0,-.002,w+.001,h1,t+.002,'lacado');B(.02,h1-.02,-.002,w-.02,h1+.001,t+.002,'lacado');
    for(const s of[-1,1]){const rr=near(o,s);if(rr==='fuera')continue;room=rr;const z0=s<0?-.014:t,z1=s<0?0:t+.014;B(-.06,0,z0,.012,h1+.06,z1,'lacado');B(w-.012,0,z0,w+.06,h1+.06,z1,'lacado');B(.012,h1-.012,z0,w-.012,h1+.06,z1,'lacado')}
    // umbral
    const fl=R[near(o,o.side)==='fuera'?'hall':near(o,o.side)];room=near(o,o.side)==='fuera'?'hall':near(o,o.side);
    rnd();rnd();{const a=loc(0,0),c=loc(w,t),x0=Math.min(a[0],c[0]),x1=Math.max(a[0],c[0]),z0=Math.min(a[1],c[1]),z1=Math.max(a[1],c[1]);const g=new T.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-pi/2);g.translate((x0+x1)/2,0,(z0+z1)/2);add(g,'suelo',{fix:1,dens:1.15});
     // donde cambia a baldosa, perfil metalico fino
     for(const s of[-1,1]){const q=R[near(o,s)];if(q&&q.floor!=='suelo'){const e=s<0?0:t;const k=sd;B(0,-.01,e-.014,w,.003,e+.014,'perfil',{r:.002,dens:.5});sd=k}}}
    room=near(o,o.side);
    if(o.id==='entrada'){room='hall';B(.02,.005,t-.06,w-.02,h1-.02,t-.01,'roble',{r:.003,grain:1});B(w-.12,1.0,t-.01,w-.095,1.16,t+.03,'negro',{dens:.4});B(w-.114,1.45,t-.012,w-.1,1.464,t,'negro',{dens:.2})}
    else if(!STD&&o.t==='double')CU.pasoArco(kit(),B,w,t,h1);
    else{const ws=o.t==='double'?[[0,1],[1,-1]]:[[o.hinge,o.hinge?-1:1]];
      for(const[hg]of ws){const lw=o.t==='double'?w/2-.02:w-.04,sx=hg?w-.02:.02,sz=o.side>0?t:0;const[a,b]=loc(sx,sz);
        // hoja abierta 90: sale en la normal hacia side
        const dir=o.ax==='z'?[0,o.side]:[o.side,0];const ry=Math.atan2(-dir[1],dir[0]);
        // hoja extiende +x local -> dir ; espesor hacia -z local; el lado interior del hueco
        const nz=[Math.sin(ry),Math.cos(ry)];// +z local en mundo
        const toC=o.ax==='z'?[(hg?-1:1),0]:[0,(hg?-1:1)];const flip=(nz[0]*toC[0]+nz[1]*toC[1])>0?1:0;
        at(a,0,b,ry,()=>{if(flip)at(0,0,.0,0,()=>leafD(lw,1));else at(0,0,.04,0,()=>leafD(lw,1));solid(0,-.03,lw,.03)})}}
  }else{const ext=o.ext||1;room=near(o,-ext);const inn=ext>0?[0,t]:[t,0];const Z=v=>ext>0?v:t-v;const BB=(x0,y0,z0,x1,y1,z1,mt,q)=>B(x0,y0,Math.min(Z(z0),Z(z1)),x1,y1,Math.max(Z(z0),Z(z1)),mt,q);
    const fl=h0<.01,f=.05,c0=.14,c1=.20;
    // telares
    const e=.012;BB(-.001,h0,0,e,h1,t,'fachada',{r:.002});BB(w-e,h0,0,w+.001,h1,t,'fachada',{r:.002});BB(e,h1-e,0,w-e,h1+.001,t,'fachada',{r:.002});
    if(!fl)BB(-.02,h0-.02,-.025,w+.02,h0+.008,c0,'encimera',{r:.003});if(!fl)BB(0,h0-.001,c1,w,h0+.012,t+.03,'encimera');
    if(fl)BB(0,-.02,0,w,.004,t,'concrete',{plain:1});
    // marco
    const b0=h0+(fl?.004:.008),W0=e,W1=w-e,T1=h1-e;BB(W0,b0,c0,W0+f,T1,c1,'carp');BB(W1-f,b0,c0,W1,T1,c1,'carp');BB(W0+f,T1-f,c0,W1-f,T1,c1,'carp');BB(W0+f,b0,c0,W1-f,b0+(fl?.03:f),c1,'carp');
    const mid=(W0+W1)/2;if(o.t!=='slide1'&&w>.7){BB(mid-.035,b0+.03,c0+.005,mid+.035,T1-f,c1-.005,'carp')}
    BB(W0+f,b0+.03,(c0+c1)/2-.004,W1-f,T1-f,(c0+c1)/2+.004,'cristal',{plain:1});
    const win={n:o.ax,c:o.ax==='z'?o.a[ext>0?1:0]:o.a[ext>0?1:0],s:[o.s[0]+.05,o.s[1]-.05],y:[h0+.03,h1-.05],ext};(globalThis.WIN??=[]).push(win);
    if(fl){}// paso libre a la terraza
  }}
// ================= mobiliario
const leg=(x,z,h,r0,r1,mat,dx=0,dz=0)=>{const g=new T.CylinderGeometry(r1,r0,h,12);const p=g.attributes.position;for(let i=0;i<p.count;i++){const k=.5-p.getY(i)/h;p.setX(i,p.getX(i)+dx*k);p.setZ(i,p.getZ(i)+dz*k)}g.translate(x,h/2,z);add(g,mat,{grain:1,dens:.7})};
function drawers(x0,y0,z,x1,y1,rows,mat,knob,gap=.004){const h=(y1-y0)/rows;for(let i=0;i<rows;i++){box(x0+gap/2,y0+i*h+gap/2,z,x1-gap/2,y0+(i+1)*h-gap/2,z+.018,mat,{r:.003});if(knob)sph((x0+x1)/2,y0+(i+.5)*h,z+.033,.013,knob,{seg:12,hs:8,dens:.4})}}
// frente de armario empotrado (local: x a lo largo, z hacia la habitacion)
function wardrobe(w,h=2.38,mat='armario'){box(0,0,0,w,h+.03,.012,mat);const n=Math.max(2,Math.round(w/.55)),d=w/n;for(let i=0;i<n;i++){box(i*d+.002,.04,.012,(i+1)*d-.002,h,.032,mat,{r:.003});const k=(i%2?i*d+.045:(i+1)*d-.045);const kk=(n%2&&i===n-1)?i*d+.045:k;sph(kk,1.05,.048,.014,'negro',{seg:12,hs:8,dens:.4});}solid(0,0,w,.05)}
function chair(x,z,ry,fab='sofa'){at(x,0,z,ry,()=>{leg(-.19,-.17,.45,.014,.018,'roble',-.02,-.02);leg(.19,-.17,.45,.014,.018,'roble',.02,-.02);leg(-.19,.18,.45,.014,.018,'roble',-.02,.03);leg(.19,.18,.45,.014,.018,'roble',.02,.03);
  sbox(-.235,.425,-.23,.235,.50,.23,fab,{r:.034,puff:[0,.012,0],step:.06});
  // respaldo curvo
  const g=new T.BoxGeometry(2,2,2,14,8,3);g.deleteAttribute('uv');g.deleteAttribute('normal');const q=mergeVertices(g,1e-4),p=q.attributes.position;for(let i=0;i<p.count;i++){let u=p.getX(i),v=p.getY(i),s=p.getZ(i);const e=Math.pow(Math.max(0,(1-u**6)*(1-v**6)),.5);const a=u*.95;const rr=.255+s*.026*(.35+.65*e);p.setXYZ(i,Math.sin(a)*rr*(1-.05*v*v),.67+v*.19,Math.cos(a)*rr-.04+.02*v)}q.computeVertexNormals();add(q,fab,{dens:.7});
  rod([-.17,.44,.17],[-.17,.55,.19],.011,'roble');rod([.17,.44,.17],[.17,.55,.19],.011,'roble');solid(-.24,-.22,.24,.26)})}
function bed(w,l,o){// cabecero en z=0, se extiende a +z ; o:{frame,duvet,thr,pil}
  const f=o.frame;box(-w/2-.03,.16,0,w/2+.03,.30,l+.05,f,{r:.012,seg:2});for(const s of[-1,1]){leg(s*(w/2-.05),.08,.16,.02,.026,f);leg(s*(w/2-.05),l-.05,.16,.02,.026,f)}
  box(-w/2-.05,.12,-.05,w/2+.05,o.hh||1.05,0,f,{r:.014,seg:2});if(o.panel){const n=Math.round((w+.02)/.17),d=(w-.02)/n;for(let i=1;i<n;i++)box(-w/2+.01+i*d-.004,.35,-.001,-w/2+.01+i*d+.004,(o.hh||1.05)-.06,.006,f,{dens:.4})}
  sbox(-w/2+.01,.28,.02,w/2-.01,.50,l-.0,'blanco',{r:.05,puff:[0,.005,0],step:.12});
  sbox(-w/2-.035,.29,.52,w/2+.035,.565,l+.045,o.duvet,{r:.055,puff:[0,.022,0],step:.06,wr:.0042});
  sbox(-w/2-.03,.47,.44,w/2+.03,.59,.80,'blanco',{r:.05,puff:[0,.012,0],step:.06,wr:.003});
  const n=w>1.2?2:1;for(let i=0;i<n;i++){const x=n==2?(i?1:-1)*w*.245:0;cushion(x,.66,.20,-1.0,0,0,Math.min(.68,w*.47+(n==1?.28:0)),.44,.17,'blanco');cushion(x*1.0,.70,.34,-.86,rnd(-.05,.05),0,Math.min(.6,w*.42+(n==1?.24:0)),.40,.15,o.pil)}
  if(o.cus)cushion(0,.70,.50,-.80,0,0,.5,.3,.13,o.cus);
  if(o.thr){sbox(-w/2-.05,.30,l*.70,w/2+.05,.60,l*.93,o.thr,{r:.05,puff:[0,.012,0],step:.05,wr:.005})}
  solid(-w/2-.05,-.05,w/2+.05,l+.05)}
function night(x,z,mat,knob='negro',w=.42){at(x,0,z,0,()=>{box(-w/2,.14,0,w/2,.50,.36,mat,{r:.005});drawers(-w/2+.012,.155,.36,w/2-.012,.485,2,mat,knob);for(const a of[-1,1])for(const b of[.04,.32])leg(a*(w/2-.04),b,.14,.012,.016,mat);solid(-w/2,0,w/2,.38)})}
const rug=(x0,z0,x1,z1,mat,h=.012)=>box(x0,0,z0,x1,h,z1,mat,{r:.005,grain:0});
const pend=(x,y,z,s)=>{rod([x,H,z],[x,y+.17*s,z],.003,'negro',{seg:5});cyl(x,H-.025,z,.05,.025,'negro',{seg:20,dens:.4});};
function organic(x,y,z,s,day){pend(x,y,z,s);const N=44,g=new T.LatheGeometry([[.02,.17],[.10,.165],[.17,.135],[.215,.08],[.235,.02],[.23,-.02]].map(p=>new T.Vector2(p[0]*s,p[1]*s)),N);const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),r=Math.hypot(p.getX(i),p.getZ(i)),k=1+.07*Math.cos(a*6)*(r/(.235*s));p.setXYZ(i,p.getX(i)*k,p.getY(i)+(r>.2*s?.012*s*Math.cos(a*6):0),p.getZ(i)*k)}g.translate(x,y,z);g.computeVertexNormals();add(g,'pantallaL',{dens:.7});sph(x,y+.05*s,z,.035,'bombilla',{seg:12,hs:8,dens:.3});L(x,y-.04*s,z,.10,WARM,3.4,{day})}
function plantPot(x,z,r,h,pot,n,ph,sp,mat,o={}){lathe(x,0,z,[[0,0],[r*.72,0],[r*.95,h*.4],[r,h*.8],[r*.93,h],[r*.85,h],[r*.85,h*.9],[0,h*.9]],pot);cyl(x,h*.86,z,r*.86,.02,'tierra',{dens:.4});if(o.tree){const P=t=>[x+.05*Math.sin(t*4),h*.88+ph*.5*t,z+.04*Math.cos(t*5)-.04];tube([P(0),P(.5),P(1)],.013,'roble',{seg:7});const q=P(1);for(let k=0;k<3;k++)branches(q[0],q[1]-ph*.13*k,q[2],n,ph*.5,sp,mat,o)}else branches(x,h*.88,z,n,ph,sp,mat,o);solid(x-r,z-r,x+r,z+r)}

const plaf=(x,z,o={})=>{cyl(x,H-.055,z,.17,.055,'pantallaL',{seg:36,b:.012});cyl(x,H-.012,z,.178,.012,'laton',{seg:36,dens:.4});L(x,H-.09,z,.13,WARM,o.pw||1.6,{day:o.day})};
const quadJ=(x0,y0,x1,y1,z,i,m='juegos')=>{const g=new T.PlaneGeometry(x1-x0,y1-y0),u=g.attributes.uv;for(let k=0;k<4;k++)u.setXY(k,(i+.5+(u.getX(k)-.5)*.985)/8,.5+(u.getY(k)-.5)*.985);g.translate((x0+x1)/2,(y0+y1)/2,z);add(g,m,{uv:'keep',dens:.8})};
const posterJ=(x,y,w,h,i)=>{box(x-w/2,y-h/2,0,x+w/2,y+h/2,.02,'negro',{r:.003});quadJ(x-w/2+.012,y-h/2+.012,x+w/2-.012,y+h/2-.012,.0215,i)};
function sofaF(w){for(const x of[-(w/2-.12),w/2-.12])for(const z2 of[.1,.88])leg(x,z2,.12,.018,.022,'roble');
  sbox(-w/2,.11,.02,w/2,.34,.95,'sofa',{r:.05,puff:[0,0,.004],step:.12});
  for(const s of[-1,1])sbox(s<0?-w/2:w/2-.18,.13,.0,s<0?-w/2+.18:w/2,.60,.96,'sofa',{r:.075,puff:[.008,.012,.008],step:.08});
  sbox(-w/2+.08,.16,.0,w/2-.08,.80,.22,'sofa',{r:.08,puff:[0,.004,0],step:.12});
  const n=w>1.9?3:2,q=(w-.36)/n;for(let i=0;i<n;i++){const a=-w/2+.18+i*q+.002,c=a+q-.004;sbox(a,.32,.16,c,.48,.98,'sofa',{r:.05,puff:[0,.028,.012],step:.06,wr:.004});atE((a+c)/2,.66,.27,-.18,0,(i%2?1:-1)*.012,()=>sbox(-q/2+.01,-.22,-.09,q/2-.01,.22,.09,'sofa',{r:.07,puff:[0,.02,.04],step:.06,wr:.005}))}
  solid(-w/2,0,w/2,.98)}
// sofa en L de una pieza: lado largo w (respaldo en z=0) y lado corto hasta l (respaldo en x=0)
function sofaL(w,l){const D=.96;for(const[x,z]of[[.12,.12],[w-.12,.12],[w-.12,.86],[w*.5,.86],[.12,l-.12],[.84,l-.12]])leg(x,z,.12,.018,.022,'roble');
  sbox(0,.11,.02,w,.34,.95,'sofa',{r:.05,puff:[0,0,.004],step:.12});sbox(.02,.11,.80,.95,.34,l,'sofa',{r:.05,puff:[.004,0,0],step:.12});
  sbox(w-.18,.13,0,w,.60,D,'sofa',{r:.075,puff:[.008,.012,.008],step:.08});sbox(0,.13,l-.18,D,.60,l,'sofa',{r:.075,puff:[.008,.012,.008],step:.08});
  sbox(0,.16,0,w-.08,.80,.22,'sofa',{r:.08,puff:[0,.004,0],step:.12});sbox(0,.16,.08,.22,.80,l-.08,'sofa',{r:.08,puff:[0,.004,0],step:.12});
  sbox(.16,.32,.16,D-.002,.48,D-.002,'sofa',{r:.05,puff:[0,.024,0],step:.06,wr:.004});
  const n=3,q=(w-.18-D)/n;for(let i=0;i<n;i++){const a=D+i*q+.002,c=a+q-.004;sbox(a,.32,.16,c,.48,.98,'sofa',{r:.05,puff:[0,.028,.012],step:.06,wr:.004});atE((a+c)/2,.66,.27,-.18,0,(i%2?1:-1)*.012,()=>sbox(-q/2+.01,-.22,-.09,q/2-.01,.22,.09,'sofa',{r:.07,puff:[0,.02,.04],step:.06,wr:.005}))}
  const m=2,p=(l-.18-D)/m;for(let i=0;i<m;i++){const a=D+i*p+.002,c=a+p-.004;sbox(.16,.32,a,.98,.48,c,'sofa',{r:.05,puff:[.012,.028,0],step:.06,wr:.004});at(.27,0,(a+c)/2,pi/2,()=>atE(0,.66,0,-.18,0,0,()=>sbox(-p/2+.01,-.22,-.09,p/2-.01,.22,.09,'sofa',{r:.07,puff:[0,.02,.04],step:.06,wr:.005})))}
  atE(.58,.66,.27,-.18,0,.01,()=>sbox(-.34,-.22,-.09,.36,.22,.09,'sofa',{r:.07,puff:[0,.02,.04],step:.06,wr:.005}));
  solid(0,0,w,.98);solid(0,0,.98,l)}
// cojines y mantas del sofa en L (mismas telas que los dos sofas)
function cojinesL(w,l){cushion(w-.32,.69,.45,-.30,-.35,-.08,.50,.50,.19,'tazul');cushion(w-.64,.655,.53,-.36,-.10,.12,.46,.46,.17,'estampado');cushion(.98,.69,.45,-.30,.10,.06,.50,.50,.19,'burdeos');cushion(1.32,.665,.51,-.36,.06,-.10,.45,.45,.18,'estampado');
  at(0,0,l,pi/2,()=>{cushion(.34,.69,.45,-.30,.3,.08,.48,.48,.18,'tazul');cushion(.70,.66,.53,-.36,.05,-.08,.44,.32,.15,'tcrema')});cushion(.44,.70,.46,-.32,.78,0,.50,.50,.19,'burdeos');
  at(w*.60,0,0,0,()=>drape(-.12,.24,[[-.03,.50],[.02,.80],[.12,.845],[.23,.80],[.36,.64],[.43,.535],[.62,.525],[.86,.515],[1.0,.49],[1.02,.30]],'mantaB',{wr:.009,skew:.08,fl:1}));
  drape(.32,.66,[[l+.02,.32],[l+.012,.58],[l-.03,.652],[l-.09,.658],[l-.15,.652],[l-.22,.55],[l-.34,.525],[l-.50,.52]].reverse(),'mantaC',{wr:.006})}
const stool=(x,z,ry)=>at(x,0,z,ry,()=>{for(const a of[-1,1])for(const c of[-1,1])rod([a*.17,0,c*.17],[a*.11,.62,c*.11],.010,'negro');for(const a of[-1,1])rod([a*.155,.2,-.155],[a*.155,.2,.155],.007,'negro');rod([-.155,.2,-.155],[.155,.2,-.155],.007,'negro');sbox(-.19,.61,-.17,.19,.665,.17,'cuero',{r:.026,puff:[0,-.006,0],wr:0,step:.05});sbox(-.18,.70,.13,.18,.86,.165,'cuero',{r:.017,wr:0,step:.05});for(const a of[-.12,.12])rod([a,.64,.14],[a,.72,.155],.007,'negro');solid(-.14,-.14,.14,.14)});
// ---- OBJETOS DE DIARIO
function drape(x0,x1,prof,mat,o={}){// tela que sigue un perfil [z,y]
  const n=Math.max(6,Math.round((x1-x0)/.03)),c=new T.CatmullRomCurve3(prof.map(p=>new T.Vector3(0,p[1],p[0])),false,'catmullrom',.3),m=o.m||34,P=c.getSpacedPoints(m),L=c.getLength(),p=[],uv=[],ix=[],ph=rnd(0,9);
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const t=i/n,k=j/m,w=(o.wr??.006)*(Math.sin(t*17+ph+k*4)+.6*Math.sin(t*31+k*9+ph));const sk=(o.skew||0)*k,pp=P[j];const q=P[Math.min(m,j+1)],q0=P[Math.max(0,j-1)],tz=q.z-q0.z,ty=q.y-q0.y,l=Math.hypot(tz,ty)||1;p.push(x0+(x1-x0)*t+sk+.008*Math.sin(k*11+ph),pp.y+Math.abs(w)*Math.abs(tz)/l,pp.z+w*-ty/l);uv.push((x1-x0)*t/M[mat].s[0],k*L/M[mat].s[1])}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));g.setIndex(ix);g.computeVertexNormals();add(g,mat,{uv:'keep',dens:1});
  if(o.fl)for(const j of[0,m])if(j===0?o.fl>1:1)for(let i=0;i<n;i+=1){const a=i*(m+1)+j;rod([p[a*3],p[a*3+1],p[a*3+2]],[p[a*3]+rnd(-.006,.006),p[a*3+1]-.045,p[a*3+2]+.004],.0025,mat,{seg:4,dens:.2})}}
const mug=(x,y,z,m='ceramica',a=0)=>{lathe(x,y,z,[[0,0],[.034,0],[.04,.006],[.041,.088],[.037,.088],[.035,.012],[0,.01]],m,{seg:22});cyl(x,y+.062,z,.036,.004,'cuero',{seg:16,dens:.3});tube([[x+.04*Math.cos(a),y+.07,z+.04*Math.sin(a)],[x+.068*Math.cos(a),y+.06,z+.068*Math.sin(a)],[x+.066*Math.cos(a),y+.03,z+.066*Math.sin(a)],[x+.039*Math.cos(a),y+.02,z+.039*Math.sin(a)]],.005,m,{seg:6,n:12})};
const candle=(x,y,z,r=.035,h=.08,m='ceramica')=>{cyl(x,y,z,r,h,m,{seg:22});cyl(x,y+h,z,r*.82,.004,'vela',{seg:16,dens:.3});sph(x,y+h+.018,z,.006,'vela',{sy:2,seg:8,hs:6,dens:.3})};
const openBook=(x,y,z,ry,c='libroC')=>at(x,y,z,ry,()=>{box(-.155,0,-.105,.155,.006,.105,c,{plain:1,dens:.6});for(const s of[-1,1])sbox(s<0?-.148:.002,.006,-.098,s<0?-.002:.148,.024,.098,'libroA',{r:.007,puff:[0,.004,0],wr:0,step:.05})});
const foto=(x,y,z,w,h,i,ry=0,fr='roble')=>at(x,y,z,ry,()=>atE(0,0,0,-.16,0,0,()=>pic(0,h/2,w,h,i,fr)));
const basket=(x,z,r,h,fill)=>{lathe(x,0,z,[[0,0],[r*.82,0],[r*.98,h*.4],[r,h*.9],[r*1.03,h],[r*.96,h],[r*.92,h*.85],[r*.8,.02],[0,.02]],'mimbre',{seg:30,dens:1});if(fill){sbox(x-r*.72,h*.55,z-r*.7,x+r*.7,h*1.12,z+r*.72,fill,{r:r*.3,puff:[.01,.03,.01],step:.05,wr:.006});cushion(x+r*.2,h*1.1,z,-1.1,.5,.1,r*1.3,r*1.1,.09,fill)}solid(x-r,z-r,x+r,z+r)};
const shoes=(x,z,ry,m,s=1)=>at(x,0,z,ry,()=>{for(const a of[-.055,.06])at(a,0,a*.4,a*1.5,()=>{sbox(-.042*s,0,-.13*s,.042*s,.022,.13*s,'lacado',{r:.01,wr:0,step:.05});sbox(-.04*s,.018,-.125*s,.04*s,.085,.0,m,{r:.03,puff:[.004,.006,0],wr:0,step:.04});sbox(-.04*s,.018,-.03,.04*s,.062,.125*s,m,{r:.028,puff:[.004,.008,0],wr:0,step:.04})})});
const slippers=(x,z,ry,m)=>at(x,0,z,ry,()=>{for(const a of[-.055,.06])at(a,0,a*.5,a*2,()=>{sbox(-.045,0,-.125,.045,.022,.125,'mantaC',{r:.01,wr:0,step:.05});sbox(-.046,.012,-.005,.046,.07,.122,m,{r:.03,puff:[.003,.01,0],wr:0,step:.04})})});
const coat=(x,y,z,m,h=.85,w=.40)=>{sbox(x-w/2,y-h,z-.0,x+w/2,y-.02,z+.13,m,{r:.05,puff:[.015,0,.02],step:.045,wr:.0035});for(const s of[-1,1])sbox(x+s*w/2-.05,y-h*.78,z+.02,x+s*w/2+.05,y-.08,z+.12,m,{r:.045,step:.05,wr:.003});sbox(x-.08,y-.07,z+.01,x+.08,y+.02,z+.1,m,{r:.03,step:.05})};
const laptop=(x,y,z,ry)=>at(x,y,z,ry,()=>{box(-.155,0,-.11,.155,.014,.11,'lacado',{r:.005});box(-.13,.0145,-.085,.13,.0155,.02,'negro',{plain:1});atE(0,.012,-.108,-.25,0,0,()=>{box(-.155,0,-.008,.155,.205,0,'lacado',{r:.003});box(-.147,.008,.0,.147,.197,.001,'pantalla',{plain:1})})});
const herb=(x,y,z,m='terracota',h=.16)=>{lathe(x,y,z,[[0,0],[.04,0],[.052,.085],[.047,.085],[.044,.075],[0,.075]],m,{seg:22});branches(x,y+.07,z,8,h,.09,'hoja',{l:.035,w:.022,k:9,r:.0015})};
function vines(x,y,z,n,len,dx=0,dz=.07){const L=[];for(let i=0;i<n;i++){const a=rnd(-.09,.09),l=len*rnd(.45,1);const P=t=>[x+a*(1+t)+.02*Math.sin(t*9+i)+dx*Math.min(1,t*4),y+.03-(t<.12?-t*.3:(t-.12)*l),z+dz*Math.min(1,t*5)+.012*Math.sin(t*7+i)];tube([P(0),P(.12),P(.4),P(.7),P(1)],.0018,'hoja',{seg:4,n:10,dens:.3});for(let j=1;j<13;j++){const t=j/13;L.push([P(t),[rnd(-1,1),rnd(-.5,.2),rnd(.1,.8)],rnd(.045,.065),.042])}}leafs(L,'hoja')}
const pot=(x,y,z,r,h,m)=>{lathe(x,y,z,[[0,0],[r*.75,0],[r,h],[r*.9,h],[r*.88,h*.88],[0,h*.88]],m,{seg:26})};
const paper=(x,y,z,ry,m='libroA')=>at(x,y,z,ry,()=>box(-.105,0,-.148,.105,.0025,.148,m,{plain:1,dens:.5}));
const lampF=(x,z,day)=>{cyl(x,0,z,.13,.02,'negro');rod([x,.02,z],[x,1.45,z],.009,'negro');lathe(x,1.36,z,[[.19,0],[.13,.24]],'pantallaL');sph(x,1.46,z,.03,'bombilla',{seg:10,hs:8});L(x,1.48,z,.07,WARM,1.5,{day});solid(x-.13,z-.13,x+.13,z+.13)};
function chairD(x,z,ry,cj){chair(x,z,ry,'sofa');if(cj)at(x,0,z,ry,()=>cushion(0,.53,-.02,-pi/2,0,0,.40,.40,.05,cj))}
function officeChair(x,z,ry,m){at(x,0,z,ry,()=>{for(let i=0;i<5;i++){const a=i*2*pi/5;rod([0,.09,0],[Math.sin(a)*.27,.06,Math.cos(a)*.27],.014,'negro');sph(Math.sin(a)*.27,.03,Math.cos(a)*.27,.028,'negro',{seg:12,hs:8,dens:.4})}cyl(0,.09,0,.025,.33,'negro',{seg:16});sbox(-.24,.42,-.24,.24,.50,.22,m,{r:.035,puff:[0,.01,0],step:.06});rod([0,.44,.18],[0,.62,.27],.016,'negro');atE(0,.78,.26,-.10,0,0,()=>sbox(-.215,-.23,-.035,.215,.24,.035,m,{r:.033,puff:[0,0,.012],step:.06}));for(const s of[-1,1]){rod([s*.25,.46,.05],[s*.29,.64,.05],.011,'negro');box(s*.29-.025,.64,-.12,s*.29+.025,.665,.14,'negro',{r:.01})}solid(-.24,-.22,.24,.28)})}
const basketLow=(x,y,z)=>box(x-.18,y,z-.13,x+.18,y+.13,z+.13,'mimbre',{r:.02,seg:2});
function armchair(manta){for(const a of[-.27,.27])for(const b of[-.24,.28])leg(a,b,.16,.016,.02,'roble');sbox(-.36,.14,-.34,.36,.33,.36,'boucle',{r:.06,step:.08});for(const s of[-1,1])sbox(s*.38-.08,.15,-.32,s*.38+.08,.60,.36,'boucle',{r:.07,puff:[.01,.01,.005],step:.07});sbox(-.31,.31,-.37,.31,.46,.24,'boucle',{r:.055,puff:[0,.025,.01],step:.06});atE(0,.62,.29,-.18,0,0,()=>sbox(-.40,-.40,-.09,.40,.32,.09,'boucle',{r:.08,puff:[0,.02,.02],step:.06}));cushion(-.02,.63,.10,-.30,0,.06,.42,.42,.16,'burdeos');drape(.10,.40,[[.45,.40],[.44,.80],[.38,.985],[.29,.98],[.21,.80],[.14,.55],[.0,.505],[-.30,.50],[-.40,.44],[-.41,.22]],manta,{wr:.007,fl:1});solid(-.42,-.34,.42,.40)}
// ---- SALON segun el plano electrico: comedor en el hueco junto a la puerta, sofas en L a la pared norte, tele enfrente
room='salon';
if(STD){ at(15.65,0,2.37,pi,()=>{const A=-1.0,B=2.10;// x local crece hacia la puerta
  box(A,.17,0,B,.50,.40,'roble',{r:.005});const nw=(B-A-.024)/4;for(let i=0;i<4;i++)box(A+.012+i*nw+.003,.182,.40,A+.012+(i+1)*nw-.003,.488,.416,'roble',{r:.003});
  box(-1.0,.50,0,1.0,2.5,.045,'piedra',{fix:1,plain:1});
  {const a=1.03,b=B;box(a,.50,0,b,2.32,.018,'crema',{r:.002});for(const x of[a,b-.028])box(x,.50,0,x+.028,2.32,.29,'roble',{r:.003,grain:1});for(const y of[.86,1.22,1.58,1.94,2.292])box(a+.028,y,.018,b-.028,y+.028,.288,'roble',{r:.003});for(const y of[1.4,2.1])L((a+b)/2,y,.24,.03,WARM,.10)}
  for(const s of[-1,1]){box(s*1.006-.005,.52,.046,s*1.006+.005,2.46,.054,'led',{plain:1,dens:.2});for(const y of[.8,1.3,1.8,2.2])L(s*.99,y,.10,.03,WARM,.16)}
  /*tele de 75 pulgadas*/box(-.836,.75,.062,.836,1.706,.090,'negro',{r:.006});box(-.830,.761,.0895,.830,1.695,.0915,'pantalla',{plain:1});
  books(1.10,.89,.06,13);candle(1.82,.89,.17,.04,.07,'burdeosC');candle(1.94,.89,.14,.03,.11);foto(1.28,1.25,.12,.20,.25,6);foto(1.52,1.25,.15,.15,.19,4,-.15,'negro');vase(1.85,1.25,.14,.95,'ceramica');books(1.12,1.61,.06,9);vase(1.62,1.61,.15,1.0,'burdeosC');stack(1.86,1.61,.15,3);stack(1.32,1.97,.15,4);bowl(1.60,1.97,.15,.1,.07,'ceramica');pot(1.90,1.97,.16,.07,.11,'ceramica');vines(1.90,2.06,.16,7,.95,0,.13);
  box(1.08,.53,.03,1.55,.80,.27,'mimbre',{r:.02,seg:2});box(1.58,.53,.03,2.05,.80,.27,'mimbre',{r:.02,seg:2});
  candle(-.86,.50,.25,.045,.13);candle(-.75,.50,.30,.04,.08,'burdeosC');box(.42,.50,.12,.72,.555,.32,'negro',{r:.01});box(.20,.50,.28,.35,.525,.36,'negro',{r:.012});box(-.30,.545,.11,.30,.60,.17,'negro',{r:.02,seg:2});solid(A,0,B,.42)});
 if(ELE){mu='Sofá en L';at(14.10,0,-1.41,0,()=>{sofaL(3.17,2.17);cojinesL(3.17,2.17)});mu=null}
 if(!ELE)at(16.17,0,-1.41,0,()=>{sofaF(2.2);cushion(-.78,.69,.45,-.30,.35,.10,.50,.50,.19,'burdeos');cushion(-.44,.665,.51,-.36,.12,-.10,.45,.45,.18,'estampado');cushion(.80,.69,.45,-.30,-.35,-.08,.50,.50,.19,'tazul');cushion(.48,.655,.53,-.36,-.10,.12,.46,.46,.17,'estampado');
  drape(-.12,.24,[[-.03,.50],[.02,.80],[.12,.845],[.23,.80],[.36,.64],[.43,.535],[.62,.525],[.86,.515],[1.0,.49],[1.02,.30]],'mantaB',{wr:.009,skew:.08,fl:1})});
 if(!ELE)at(14.10,0,.05,pi/2,()=>{sofaF(1.42);cushion(.42,.69,.45,-.30,-.3,-.08,.48,.48,.18,'burdeos');cushion(.14,.66,.53,-.36,-.05,.10,.44,.32,.15,'tcrema');cushion(-.42,.69,.45,-.30,.3,.08,.48,.48,.18,'tazul');
  drape(-.78,-.46,[[.35,.34],[.37,.56],[.42,.652],[.55,.658],[.72,.658],[.86,.652],[1.0,.60],[1.005,.32]],'mantaC',{wr:.006,fl:1})});
 // mesita con lampara en el rincon
 mu='Mesita del rincón';at(ELE?17.52:14.60,0,ELE?-1.18:-1.10,0,()=>{box(-.22,.46,-.22,.22,.49,.22,'roble',{r:.006});box(-.20,.16,-.20,.20,.18,.20,'roble',{r:.004});for(const a of[-.18,.18])for(const c of[-.18,.18])box(a-.018,0,c-.018,a+.018,.46,c+.018,'roble',{r:.004,grain:1});lampT(0,.49,-.05,1.1,'burdeosC',1);mug(.14,.49,.13,'ceramica',1);stack(0,.18,0,4);solid(-.22,-.22,.22,.22)});mu=null;
 rug(14.85,-.80,17.65,1.50,'yutecrema',.016);
 at(16.20,.016,.33,0,()=>{box(-.62,.30,-.35,.62,.36,.35,'roble',{r:.012,seg:2,grain:0});for(const x of[-.54,.54])for(const y of[-.27,.27])box(x-.045,0,y-.045,x+.045,.30,y+.045,'roble',{r:.008,grain:1});box(-.54,.09,-.27,.54,.115,.27,'roble',{r:.005});stack(-.3,.115,0,4);basketLow(.22,.115,0);
  box(-.52,.36,-.22,-.12,.385,.10,'roble',{r:.012,seg:2});candle(-.42,.385,-.12,.045,.09);vase(-.24,.385,-.10,.75,'ceramica');branches(-.24,.545,-.10,7,.24,.15,'hojaO',{l:.04});mug(-.32,.385,.03,'burdeosC',2);openBook(.16,.36,.08,.35,'libroB');mug(.44,.36,-.16,'ceramica',.5);box(.32,.36,.18,.365,.378,.33,'negro',{r:.006});candle(.06,.36,-.2,.03,.06,'ceramica');solid(-.62,-.35,.62,.35)});
 sbox(17.24,.02,.62,17.70,.40,1.08,'boucle',{r:.15,puff:[.03,.02,.03],step:.06});solid(17.24,.62,17.70,1.08);mu='Cesta de mantas';basket(17.62,ELE?-.70:-1.12,.20,.34,'mantaC');mu=null;
 mu='Planta del salón';plantPot(ELE?13.86:14.12,-1.16,.15,.30,'mimbre',8,1.05,.24,'hojaO',{tree:1,k:15,l:.06,w:.02});mu=null;
 // comedor: 80 cm libres detras de las sillas, hasta el aparador por un lado y hasta el sofa por el otro
 at(12.83,0,-.60,0,()=>{box(-.41,.715,-.74,.41,.755,.74,'roble',{r:.008,seg:2,grain:2});box(-.34,.64,-.65,.34,.715,.65,'roble',{r:.004});for(const x of[-.34,.34])for(const y of[-.66,.66])box(x-.032,0,y-.032,x+.032,.715,y+.032,'roble',{r:.006,grain:1});
  drape(-.17,.17,[[-.78,.62],[-.75,.755],[-.67,.762],[0,.762],[.67,.762],[.75,.755],[.78,.62]],'mantaC',{wr:.0015,m:44,fl:2});
  bowl(0,.768,.12,.15,.08,'roble');for(let i=0;i<6;i++)sph(rnd(-.07,.07),.825+rnd(0,.03),.12+rnd(-.07,.07),.037,'burdeosC',{seg:14,hs:10,dens:.5});
  vase(0,.768,-.22,1.05,'ceramica');branches(0,.98,-.22,8,.32,.18,'hoja',{l:.05});for(let i=0;i<8;i++)sph(rnd(-.11,.11),1.16+rnd(0,.14),-.22+rnd(-.11,.11),rnd(.018,.028),'flor',{seg:8,hs:6,dens:.4});candle(.06,.768,-.46,.03,.12);candle(-.05,.768,-.50,.03,.08,'burdeosC');mug(.27,.755,.38,'ceramica',2.5);
  for(const x of[-1,1])for(const y of[-.32,.32])chairD(x*(x<0?.55:.57)+(x>0&&y>0?.03:0),y,x<0?-pi/2:pi/2-(y>0?.16:0),'burdeos');solid(-.41,-.74,.41,.74);organic(0,1.72,0,1.25,1)});
 // aparador en el hueco del comedor
 at(11.18,0,-.775,pi/2,()=>{const w=.655;box(-w,.06,0,w,.86,.40,'roble',{r:.005});box(-w+.02,0,.02,w-.02,.06,.37,'roble',{plain:1});for(let i=0;i<3;i++){const a=-w+.01+i*(2*w-.02)/3,c=a+(2*w-.02)/3;box(a+.003,.655,.40,c-.003,.85,.418,'roble',{r:.003});box(a+.003,.075,.40,c-.003,.648,.418,'roble',{r:.003});sph((a+c)/2,.752,.432,.013,'negro',{seg:12,hs:8,dens:.4});sph(c-.04,.50,.432,.013,'negro',{seg:12,hs:8,dens:.4})}box(-w,.86,0,w,.885,.42,'roble',{r:.004});
  for(const y of[1.36,1.72,2.08])box(-w,y,0,w,y+.028,.25,'roble',{r:.003});for(const x of[-w,w-.028])box(x,1.36,0,x+.028,2.108,.25,'roble',{r:.003,grain:1});
  for(let i=0;i<7;i++)atE(-.52+i*.045,1.49,.10,0,pi/2,.14,()=>{const g=new T.CylinderGeometry(.095,.08,.012,26);g.rotateX(pi/2);add(g,i%3?'ceramica':'tazulC',{dens:.6})});for(let i=0;i<4;i++)mug(.02+i*.13,1.388,.12,i%2?'burdeosC':'ceramica',1);vase(-.45,1.748,.12,.8,'ceramica');bowl(-.18,1.748,.12,.10,.07,'burdeosC');for(let i=0;i<5;i++)cyl(.10,1.748+i*.014,.12,.09,.012,'ceramica',{seg:28,dens:.5});books(.30,1.748,.04,7);pot(.42,2.108,.12,.07,.11,'ceramica');vines(.42,2.2,.12,6,.55,0,.15);box(-.55,2.108,.03,-.15,2.30,.22,'mimbre',{r:.02,seg:2});
  lampT(-.45,.885,.18,1.0,'ceramica',1);candle(-.18,.885,.2,.045,.12);candle(-.07,.885,.24,.035,.08,'burdeosC');box(.12,.885,.10,.42,1.06,.24,'roble',{r:.02,seg:2});box(.14,.905,.24,.40,1.04,.245,'libroA',{plain:1});foto(.55,.885,.14,.15,.19,6,-.2);solid(-w,0,w,.43)});
 // galeria sobre el sofa
 at(0,0,-1.45,0,()=>{pic(15.55,1.60,.44,.56,4);pic(16.10,1.68,.46,.58,1);pic(16.62,1.62,.36,.46,7);pic(16.10,1.22,.30,.24,5);pic(15.58,1.18,.22,.22,6);pic(16.60,1.24,.24,.20,6)});
 at(0,0,2.37,pi,()=>pic(-12.95,1.55,.44,.56,7));basket(12.95,2.12,.20,.36,'mantaC');
 at(18.0,0,0,-pi/2,()=>{rail(-1.12,1.96,2.36);curtain(-1.10,-.72,.015,2.35,'cortina');curtain(1.49,1.93,.015,2.35,'cortina')});
 at(0,0,2.29,pi,()=>{rail(-17.90,-16.70,2.36);curtain(-17.90,-17.60,.015,2.35,'cortina')});
 box(17.93,0,2.06,18.09,H,2.38,'azul',{plain:1});
 for(const[x,z]of[[16.5,-.5],[13.39,1.41],[16.5,1.39]])plaf(x,z,{pw:1.5});
}
// ---- ENTRADA: banco con perchero de lamas bajo arco y mueble con espejo iluminado (como la foto), en el hueco antes del salon
if(STD)sd=3196269986;const PZ={};room='hall';
const nicho=()=>at(10.80,0,0,0,()=>{const w=.92,d=.42,t=.035,h=2.5;
  for(const x of[0,w-t])box(x,0,0,x+t,h,d,'roble',{r:.003,grain:1});
  // frente con arco
  const s=new T.Shape(),R0=(w-2*t)/2,cx=w/2,sp=1.62,ht=2.075;s.moveTo(t,sp);s.lineTo(t,ht);s.lineTo(w-t,ht);s.lineTo(w-t,sp);s.absarc(cx,sp,R0,0,pi,false);s.closePath();
  let g=new T.ExtrudeGeometry(s,{depth:d-.004,bevelEnabled:false,curveSegments:40});g.translate(0,0,.0);add(g,'roble',{grain:0});
  // fondo de lamas
  box(t,.46,0,w-t,ht-.02,.012,'nogalO',{plain:1});const n=22;for(let i=0;i<n;i++){const x=t+.006+(i+.5)*(w-2*t-.012)/n;box(x-.0105,.50,.010,x+.0105,ht-.03,.034,'roble',{r:.004,grain:1,dens:.8})}
  // banco con puertas de rejilla
  box(t,.05,0,w-t,.42,d-.02,'roble',{r:.003});box(t-.0,.0,.03,w-t,.05,d-.05,'roble',{plain:1});for(const k of[0,1]){const a=t+.004+k*(w-2*t)/2,c=a+(w-2*t)/2-.008,z=d-.02;for(const q of[[a,.06,a+.045,.41],[c-.045,.06,c,.41],[a+.045,.06,c-.045,.105],[a+.045,.365,c-.045,.41]])box(q[0],q[1],z,q[2],q[3],z+.018,'roble',{r:.002});box(a+.045,.105,z,c-.045,.365,z+.006,'mimbre',{plain:1});sph(k?a+.022:c-.022,.24,z+.03,.010,'laton',{seg:12,hs:8,dens:.4})}
  sbox(t+.004,.42,.035,w-t-.004,.495,d+.01,'tsalvia',{r:.03,puff:[0,.008,0],step:.05});
  cushion(.24,.70,.13,-.24,.14,.06,.40,.40,.15,'lana');cushion(.44,.655,.22,-.32,-.05,-.08,.42,.30,.13,'tcrema');
  // aplique y percheros de laton
  atE(cx,1.84,.034,pi/2,0,0,()=>cyl(0,0,0,.045,.014,'laton',{seg:26}));tube([[cx,1.84,.045],[cx,1.87,.09],[cx,1.84,.125],[cx,1.805,.13]],.008,'laton',{n:14});lathe(cx,1.695,.13,[[.072,0],[.068,.03],[.045,.075],[.018,.10],[0,.105]],'laton',{seg:30});lathe(cx,1.692,.13,[[0,.06],[.04,.05],[.066,.015]],'laton',{seg:30});sph(cx,1.72,.13,.02,'bombilla',{seg:12,hs:8,dens:.3});L(cx,1.682,.13,.045,WARM,.8,{day:1});
  for(let i=0;i<4;i++){const x=.16+i*.20;cyl(x,1.515,.034,.001,.001,'laton',{seg:4,dens:.1});rod([x,1.530,.034],[x,1.530,.065],.009,'laton');tube([[x,1.590,.075],[x,1.540,.066],[x,1.505,.072],[x,1.500,.095],[x,1.520,.105]],.006,'laton',{n:12});sph(x,1.595,.076,.010,'laton',{seg:10,hs:8,dens:.3})}
  coat(.72,1.53,.055,'tcoral',.78,.26);drape(.30,.42,[[.07,1.03],[.075,1.38],[.095,1.515],[.125,1.38],[.13,.91]],'mantaC',{wr:.006,fl:2});
  // armarito alto para gorros y guantes: dos puertas de rejilla como las del banco
  {const y0=ht,y1=h-.012;box(t,y0,0,w-t,y0+.022,d-.02,'roble',{r:.002});box(t,y0+.022,0,w-t,y1,d-.024,'roble',{plain:1});for(const k of[0,1]){const a=t+.004+k*(w-2*t)/2,c=a+(w-2*t)/2-.008,z=d-.022,b0=y0+.026,b1=y1-.004;for(const q of[[a,b0,a+.045,b1],[c-.045,b0,c,b1],[a+.045,b0,c-.045,b0+.045],[a+.045,b1-.045,c-.045,b1]])box(q[0],q[1],z,q[2],q[3],z+.018,'roble',{r:.002});box(a+.045,b0+.045,z,c-.045,b1-.045,z+.006,'mimbre',{plain:1});sph(k?a+.022:c-.022,b0+.10,z+.03,.010,'laton',{seg:12,hs:8,dens:.4})}}
  solid(0,0,w,d)});
const consola=()=>at(9.66,0,1.35,pi,()=>{const w=1.2;box(-w/2,.34,0,w/2,.80,.27,'coral',{r:.01});const n=33;for(let i=0;i<n;i++){const x=-w/2+.02+(i+.5)*(w-.04)/n;const g=new T.CylinderGeometry(.0165,.0165,.43,8,1,true,-pi/2,pi);g.translate(x,.57,.27);add(g,'coral',{grain:1,dens:.7})}
  box(-w/2-.01,.80,0,w/2+.01,.83,.30,'roble',{r:.004});for(const x of[-.34,.10])box(x-.19,.0,.02,x+.19,.24,.27,'mimbre',{r:.03,seg:2});solid(-w/2,0,w/2,.3);
  foto(-.30,.83,.09,.15,.19,6,.1);candle(-.02,.83,.13,.03,.09);herb(.32,.83,.14,'ceramica',.17);if(STD){pic(-.30,1.66,.34,.44,3);pic(.14,1.66,.34,.44,2)}});
if(STD){ nicho();sd=3889342356;
 shoes(11.02,.56,.12,'lacado');shoes(11.44,.55,-.1,'cuero');
 // mueble bajo y espejo capsula retroiluminado
 at(10.42,0,0,0,()=>{const w=.36;box(-w,.10,0,w,.84,.34,'roble',{r:.004});box(-w+.02,0,.02,w-.02,.10,.28,'roble',{plain:1});for(const s of[0,1]){const a=s?.002:-w+.002,c=s?w-.002:-.002;box(a,.66,.34,c,.835,.358,'roble',{r:.003});box(a,.105,.34,c,.654,.358,'roble',{r:.003})}box(-w-.01,.84,0,w+.01,.868,.36,'roble',{r:.004});box(-w+.02,.085,.29,w-.02,.095,.30,'led',{plain:1,dens:.2});L(0,.07,.34,.02,WARM,.10,{day:1});
  const mw=.44,mh=1.16,rr=mw/2,cy=1.60;const cap=(e)=>{const sh=new T.Shape(),R=rr+e,h2=mh/2-rr;sh.absarc(0,h2,R,0,pi);sh.absarc(0,-h2,R,pi,2*pi);sh.closePath();return sh};
  let g=new T.ExtrudeGeometry(cap(-.03),{depth:.022,bevelEnabled:false,curveSegments:28});g.translate(0,cy,.002);add(g,'ledC',{dens:.3});g=new T.ExtrudeGeometry(cap(0),{depth:.014,bevelEnabled:false,curveSegments:28});g.translate(0,cy,.024);add(g,'laton',{dens:.5});g=new T.ShapeGeometry(cap(-.012),28);g.translate(0,cy,.0395);add(g,'espejo',{dens:.2});
  for(const[x,y]of[[-.26,1.2],[.26,1.2],[-.26,1.6],[.26,1.6],[-.26,2.0],[.26,2.0],[0,2.24],[0,.97]])L(x,y,.035,.02,WARM,.055,{day:1});
  vase(-.22,.868,.17,1.05,'ceramicaS');branches(-.22,1.08,.17,7,.26,.14,'flor',{l:.035,w:.026,k:16});branches(-.22,1.08,.17,4,.22,.16,'hoja');bowl(.06,.868,.20,.08,.04,'ceramica');box(.03,.895,.18,.09,.901,.20,'laton',{plain:1,dens:.4});candle(.26,.868,.18,.035,.08,'coral');solid(-w,0,w,.37)});
 // videoportero y cuadro electrico del plano
 at(0,0,0,0,()=>{box(9.50,1.55,0,9.80,1.95,.012,'crema',{r:.004});box(9.83,1.62,0,10.03,1.88,.012,'crema',{r:.004})});
 // mueble coral acanalado, volado, con cestas debajo
 consola();sd=1910331871;
 rug(8.35,.50,10.95,1.08,'yutecrema');rug(8.45,.57,10.85,1.01,'yutecoral',.018);rug(10.86,2.35,11.62,4.05,'yutecrema');
 plantPot(8.0,.28,.13,.30,'mimbre',9,.6,.2,'hoja',{l:.1,w:.05,k:9});
 at(11.73,0,0,-pi/2,()=>{});at(10.78,0,0,pi/2,()=>{pic(-3.15,1.58,.38,.48,2);pic(-3.62,1.62,.30,.38,0,'negro');pic(-3.62,1.26,.26,.20,5)});
 organic(8.95,2.05,.72,.9,1);plaf(11.24,.86,{day:1,pw:.8});plaf(11.24,2.89,{day:1,pw:.8});
}
room='pasillo';if(STD){plaf(4.67,.47,{day:1,pw:1.0});plaf(6.53,.47,{day:1,pw:1.0});at(0,0,0,0,()=>{pic(4.25,1.5,.36,.45,2);pic(4.72,1.5,.36,.45,0);pic(5.19,1.5,.36,.45,5);pic(6.4,1.56,.30,.38,4,'negro');pic(6.78,1.56,.30,.38,6)});rug(3.9,.2,7.1,.75,'yute')}
// ---- PRINCIPAL
room='principal';
if(STD){ at(14.5,0,7.92,pi,()=>bed(1.5,2.0,{frame:'negro',duvet:'tcrema',thr:'tsalvia',pil:'tsalvia',cus:'tcrema',hh:1.08,panel:1}));
  at(0,0,7.97,pi,()=>{night(-15.58,.0,'roble');night(-13.42,.13,'roble')});lampT(15.62,.50,7.74,1,'negro',1);lampT(13.42,.50,7.72,1,'negro',1);
  box(13.17,0,7.86,13.69,H,7.98,'salvia',{plain:1});
  rug(13.35,5.85,15.65,7.15,'yutesalvia',.014);at(0,0,7.97,pi,()=>pic(-14.5,1.62,.86,.6,2,'negro'));
  at(12.52,0,7.97,pi/2,()=>wardrobe(1.76));
  at(16.02,0,0,-pi/2,()=>{rail(5.3,7.42,2.36);curtain(5.32,5.62,.015,2.35,'cortinas');curtain(6.98,7.40,.015,2.35,'cortinas')});
  organic(14.32,2.02,6.45,1.1,0);plaf(11.24,5.45,{day:1,pw:.8});plaf(12.88,7.0,{pw:.8});
  at(0,0,5.20,0,()=>pic(13.6,1.5,.5,.62,0,'negro'));
  plantPot(15.86,7.74,.12,.26,'mimbre',8,.55,.18,'hojaO',{l:.06,k:14});
  at(14.5,0,7.92,pi,()=>{drape(-.62,.02,[[1.32,.632],[1.55,.638],[1.80,.638],[2.0,.628],[2.085,.56],[2.09,.24]],'mantaC',{wr:.011,skew:.12,fl:1});openBook(.38,.60,1.12,.5,'libroC');cushion(-.36,.735,.50,-.75,.1,.05,.42,.42,.14,'estampado')});
  mug(13.30,.50,7.48,'ceramica',1);openBook(13.42,.50,7.52+.0,.15,'libroB');candle(15.46,.50,7.62,.035,.08);foto(15.46,.50,7.80,.13,.17,6,pi+.2,'negro');slippers(13.62,6.7,pi*.5,'panoS');slippers(15.52,6.6,-pi*.5,'pano');
  at(12.52,0,6.12,0,()=>{});at(0,0,5.20,0,()=>{box(14.35,1.62,0,15.15,1.70,.018,'roble');for(let i=0;i<4;i++)rod([14.45+i*.2,1.66,.018],[14.45+i*.2,1.672,.07],.009,'negro');coat(14.55,1.66,.02,'tcrema',1.0,.38);coat(14.95,1.65,.02,'panoS',.75,.34)});
  basket(15.86,5.42,.17,.38,'tcrema');at(0,0,7.97,pi,()=>{pic(-13.62,1.46,.26,.33,4,'negro');pic(-15.40,1.46,.26,.33,6,'negro')});
  // espejo de cuerpo entero (72 x 190) en la pared del fondo del paso, en el tramo que deja libre la hoja de la puerta
  {const q=sd,w=.36,a=.16,b=2.06;mu='Espejo de cuerpo entero';at(10.78,0,5.70,pi/2,()=>{for(const s of[-1,1])box(s>0?w-.018:-w,a,.001,s>0?w:-w+.018,b,.032,'negro',{r:.003});for(const y of[a,b-.018])box(-w+.018,y,.001,w-.018,y+.018,.032,'negro',{r:.003});const g=new T.PlaneGeometry(2*w-.034,b-a-.034);g.translate(0,(a+b)/2,.020);add(g,'espejo',{dens:.2})});mu=null;sd=q}
}
// ---- OFICINA GAMER, dos puestos
room='dormC';
const V=[.50,.30,.80],TQ=[.17,.58,.62];
function gchair(x,z,ry,m){at(x,0,z,ry,()=>{for(let i=0;i<5;i++){const a=i*2*pi/5;rod([0,.09,0],[Math.sin(a)*.30,.065,Math.cos(a)*.30],.017,'negro');sph(Math.sin(a)*.30,.03,Math.cos(a)*.30,.03,m,{seg:12,hs:8,dens:.4})}cyl(0,.09,0,.028,.32,'negro',{seg:16});
  sbox(-.25,.41,-.25,.25,.50,.22,'cueroN',{r:.04,puff:[0,.008,0],step:.06});for(const s of[-1,1])sbox(s*.255-.045,.43,-.24,s*.255+.045,.555,.20,m,{r:.04,step:.06});
  atE(0,.52,.23,-.13,0,0,()=>{sbox(-.20,-.02,-.035,.20,.78,.045,'cueroN',{r:.036,puff:[0,0,.010],step:.06});for(const s of[-1,1]){atE(s*.225,.18,-.02,0,-s*.35,0,()=>sbox(-.05,-.16,-.035,.05,.18,.04,m,{r:.034,step:.05}));atE(s*.215,.56,-.02,0,-s*.35,0,()=>sbox(-.055,-.15,-.035,.055,.17,.04,m,{r:.034,step:.05}));box(s*.12-.006,.02,-.047,s*.12+.006,.74,-.040,m,{r:.002,dens:.5})}sbox(-.13,.60,-.085,.13,.73,-.03,m,{r:.026,puff:[.004,0,.006],step:.05});sbox(-.15,.06,-.09,.15,.20,-.03,m,{r:.028,puff:[.004,0,.006],step:.05})});
  for(const s of[-1,1]){rod([s*.27,.46,.05],[s*.32,.66,.05],.013,'negro');box(s*.32-.03,.66,-.13,s*.32+.03,.69,.14,'negro',{r:.012})}solid(-.26,-.24,.26,.30)})}
{ const S=5.11;at(0,0,S,pi,()=>{
   for(const [k,cx,led,Lc,acc]of[[0,-13.88,'ledT',TQ,'turquesa'],[1,-15.32,'ledV',V,'violeta']]){
    box(cx-.70,.715,.02,cx+.70,.75,.70,'roble',{r:.006});for(const a of[-.64,.64]){box(cx+a-.03,0,.12,cx+a+.03,.715,.18,'negro',{r:.004});box(cx+a-.03,0,.06,cx+a+.03,.03,.66,'negro',{r:.004});box(cx+a-.03,.685,.06,cx+a+.03,.715,.64,'negro',{r:.004})}solid(cx-.70,0,cx+.70,.70);
    box(cx-.68,.70,.012,cx+.68,.712,.022,led,{plain:1,dens:.3});for(const a of[-.45,0,.45]){L(cx+a,.66,.05,.02,Lc,.16,{day:1});L(cx+a,.80,.035,.02,Lc,.13,{day:1})}
    // monitor ancho con luz detras
    box(cx-.42,.90,.17,cx+.42,1.27,.20,'negro',{r:.008});quadJ(cx-.41,.91,cx+.41,1.26,.2015,k,'pantJ');rod([cx,.76,.16],[cx,1.02,.16],.014,'negro');box(cx-.14,.75,.08,cx+.14,.758,.27,'negro');L(cx,1.08,.14,.05,Lc,.14,{day:1});L(cx,1.08,.24,.10,k?[.55,.65,1]:[.9,.55,.9],.05,{day:1});
    // alfombrilla larga, teclado y raton con luz
    box(cx-.42,.7505,.33,cx+.42,.754,.66,'grafito',{plain:1});for(const z of[.329,.6605])box(cx-.42,.7505,z,cx+.42,.7545,z+.003,led,{plain:1,dens:.2});box(cx-.26,.754,.42,cx+.12,.772,.55,'negro',{r:.005});for(let i=0;i<14;i++)for(let j=0;j<4;j++)box(cx-.252+i*.0262,.772,.427+j*.030,cx-.252+i*.0262+.021,.780,.427+j*.030+.024,(i+j)%5===0?led:(i*3+j)%7===0?acc:'grafito',{plain:1,dens:.3});sbox(cx+.22,.754,.44,cx+.285,.790,.55,'negro',{r:.016,wr:0,step:.03});box(cx+.249,.789,.47,cx+.256,.792,.50,led,{plain:1,dens:.2});
    // barra de sonido
    box(cx-.20,.75,.29,cx+.20,.79,.32,'negro',{r:.012,seg:2})}
   // torre con lateral de cristal y ventiladores
   const tower=(x,led,Lc)=>{box(x-.11,.03,.16,x+.11,.50,.62,'negro',{r:.006});for(const y of[.14,.27,.40]){const g=new T.TorusGeometry(.048,.007,8,28);g.translate(x,y,.624);add(g,led,{dens:.4});cyl(x,y,.62,.001,.001,'negro',{seg:4,dens:.1})}const g=new T.TorusGeometry(.05,.007,8,28);g.rotateY(pi/2);g.translate(x+.112,.32,.40);add(g,led,{dens:.4});box(x+.1105,.12,.24,x+.1125,.135,.54,led,{plain:1,dens:.2});L(x,.27,.68,.05,Lc,.12,{day:1});L(x+.17,.3,.4,.04,Lc,.08,{day:1})};tower(-13.42,'ledT',TQ);tower(-15.82,'ledV',V);
   // cascos en su soporte, mandos, tazas
   for(const[x,m]of[[-13.32,'turquesa'],[-15.86,'violeta']]){cyl(x,.75,.20,.05,.012,'negro',{seg:24});rod([x,.76,.20],[x,.99,.20],.008,'negro');const g=new T.TorusGeometry(.078,.012,10,30,pi);g.translate(x,.945,.20);add(g,'negro',{dens:.6});for(const s of[-1,1])atE(x+s*.082,.925,.20,0,0,pi/2,()=>cyl(0,-.02,0,.042,.04,s>0?m:'negro',{seg:24,b:.01}))}
   const pad=(x,y,z,ry,m)=>at(x,y,z,ry,()=>{sbox(-.05,0,-.03,.05,.032,.03,m,{r:.014,wr:0,step:.03});for(const s of[-1,1])atE(s*.058,.012,.018,0,-s*.35,0,()=>sbox(-.024,-.01,-.03,.024,.024,.05,m,{r:.018,wr:0,step:.03}));for(const s of[-1,1])cyl(s*.022,.030,.014,.009,.012,'negro',{seg:12,dens:.4})});
   pad(-14.40,.754,.52,.4,'lacado');mug(-14.46,.75,.30,'turquesa',2);mug(-14.76,.75,.44,'violeta',1);pad(-14.80,.754,.60,-.5,'grafito');
   // paneles hexagonales de luz
   const hx=.105,hex=(q,p,m)=>{const x=-14.60+hx*1.5*q*1.04,y=1.80+hx*Math.sqrt(3)*(p+q/2)*1.04;const s=new T.Shape();for(let i=0;i<6;i++){const a=i*pi/3;s[i?'lineTo':'moveTo'](Math.cos(a)*hx,Math.sin(a)*hx)}s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.014,bevelEnabled:true,bevelSize:-.004,bevelThickness:.004,bevelSegments:1});g.translate(x,y,.006);add(g,m,{dens:.5});if(m!=='hexB')L(x,y,.07,.04,m==='ledV'?V:TQ,.05,{day:1})};
   if(STD)for(const[q,p,m]of[[-3,1,'ledV'],[-2,1,'ledV'],[-2,0,'hexB'],[-1,0,'ledV'],[0,0,'hexB'],[0,-1,'ledT'],[1,-1,'ledT'],[2,-1,'hexB'],[2,-2,'ledT'],[3,-2,'ledV'],[1,0,'hexB'],[3,-1,'ledT']])hex(q,p,m);
   // baldas a los lados: figuras, juegos y consola
   for(const[x0,x1]of[[-13.86+.02,-13.18],[-16.00,-15.36]])for(const y of[1.45,1.86]){box(x0,y,0,x1,y+.028,.22,'roble',{r:.003});box(x0+.01,y-.006,.01,x1-.01,y,.018,x0>-14?'ledT':'ledV',{plain:1,dens:.3});L((x0+x1)/2,y-.03,.05,.02,x0>-14?TQ:V,.07,{day:1})}
   const bot=(x,y,z,m,s=1)=>{box(x-.03*s,y+.05*s,z-.022*s,x+.03*s,y+.11*s,z+.022*s,m,{r:.008,seg:2});box(x-.026*s,y+.115*s,z-.024*s,x+.026*s,y+.16*s,z+.024*s,'lacado',{r:.008,seg:2});box(x-.018*s,y+.132*s,z+.024*s,x+.018*s,y+.145*s,z+.026*s,'ledT',{plain:1,dens:.3});for(const a of[-1,1]){box(x+a*.017*s-.010*s,y,z-.014*s,x+a*.017*s+.010*s,y+.052*s,z+.02*s,'grafito',{r:.004});box(x+a*.041*s-.008*s,y+.045*s,z-.010*s,x+a*.041*s+.008*s,y+.105*s,z+.012*s,m,{r:.004})}rod([x,y+.16*s,z],[x,y+.185*s,z],.0025,'negro',{seg:5})};
   const cajas=(x,y,z,n,seed=0)=>{let xx=x;for(let i=0;i<n;i++){const w=.016;box(xx,y,z,xx+w,y+.17,z+.125,['turquesa','violeta','grafito','libroA','libroB'][(i*2+seed)%5],{plain:1,dens:.6});xx+=w+.001}};
   cajas(-13.80,1.478,.03,15);bot(-13.45,1.478,.11,'violeta',1.1);bot(-13.30,1.478,.11,'turquesa',.9);cajas(-13.50,1.888,.03,14,2);bot(-13.72,1.888,.11,'turquesa',1.2);{const g=new T.IcosahedronGeometry(.045,0);g.translate(-13.60,1.93,.14);add(g,'violeta',{dens:.7})}
   cajas(-15.96,1.478,.03,12,1);pad(-15.60,1.478,.12,.2,'violeta');pot(-15.44,1.478,.11,.05,.08,'grafito');vines(-15.44,1.54,.11,5,.40,0,.13);bot(-15.88,1.888,.11,'grafito',1.3);cajas(-15.75,1.888,.03,13,3);{const g=new T.IcosahedronGeometry(.04,0);g.translate(-15.44,1.925,.12);add(g,'turquesa',{dens:.7})}});
  gchair(13.90,4.02,.14,'turquesa');gchair(15.28,3.98,-.24,'violeta');
  if(STD)rug(12.95,2.98,15.9,4.35,'yutenoche',.014);
  // pared norte: mueble de juegos, posters y recreativa
  at(14.42,0,2.47,0,()=>{const w=.72;for(const x of[-w,-.012,w-.025])box(x,0,0,x+.025,.84,.32,'roble',{r:.003,grain:1});for(const y of[.04,.42,.82])box(-w,y,0,w,y+.025,.32,'roble',{r:.003});box(-w,0,0,w,.84,.012,'grafito',{plain:1});
   for(const x of[-.36,.36])box(x-.31,.07,.03,x+.31,.34,.30,'mimbre',{r:.02,seg:2});let xx=-.68;for(let i=0;i<26;i++){box(xx,.445,.05,xx+.016,.62,.18,['turquesa','violeta','grafito','libroA','libroB'][(i*3)%5],{plain:1,dens:.6});xx+=.0175}
   for(let i=0;i<4;i++)box(.06+i*.01,.445+i*.055,.04,.40+i*.005,.497+i*.055,.29,['violeta','libroA','turquesa','libroB'][i],{r:.003});box(.46,.445,.06,.68,.52,.28,'negro',{r:.01});box(.48,.475,.281,.52,.485,.283,'ledT',{plain:1,dens:.3});
   box(-.60,.845,.06,-.26,.89,.28,'lacado',{r:.01});box(-.45,.89,.10,-.41,.892,.24,'grafito',{plain:1});for(const s of[-1,1])box(-.43+s*.20-.03,.845,.20,-.43+s*.20+.03,.87,.30,s<0?'turquesa':'violeta',{r:.012,seg:2});
   pot(.05,.845,.17,.075,.12,'grafito');branches(.05,.95,.17,9,.34,.19,'hoja',{l:.08,w:.04,k:9});candle(.30,.845,.17,.04,.08,'ceramica');mug(.52,.845,.18,'lacado',1);solid(-w,0,w,.34);
   if(STD){posterJ(-.48,1.60,.40,.52,6);posterJ(.0,1.60,.40,.52,5);posterJ(.48,1.60,.40,.52,4)}});
  at(15.52,0,2.47,0,()=>{// recreativa
   const s=new T.Shape([[.02,0],[.60,0],[.60,.78],[.66,.86],[.64,.96],[.44,1.00],[.34,1.42],[.50,1.50],[.50,1.68],[.40,1.74],[.02,1.74]].map(p=>new T.Vector2(...p)));
   for(const x of[-.30,.27]){const g=new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false});g.rotateY(-pi/2);g.translate(x+.03,0,0);add(g,'grafito',{dens:.9});const e=[[.605,.02],[.605,.78],[.665,.86],[.645,.965],[.445,1.005],[.345,1.42],[.505,1.50],[.505,1.68]];tube(e.map(p=>[x+.015,p[1],p[0]]),.007,'ledT',{n:60,t:.02});}
   box(-.27,0,.05,.27,.78,.57,'grafito',{plain:1});box(-.27,.78,.05,.27,.88,.60,'grafito',{plain:1});box(-.27,.88,.02,.27,1.72,.33,'negro',{plain:1});box(-.27,1.50,.05,.27,1.72,.44,'negro',{plain:1});
   atE(0,.90,.60,.12,0,0,()=>{box(-.27,-.02,-.20,.27,.015,.03,'negro',{r:.004});for(const x of[-.14,.10]){rod([x,.015,-.08],[x,.075,-.08],.006,'inox');sph(x,.085,-.08,.018,x<0?'violeta':'turquesa',{seg:14,hs:10,dens:.5})}for(let i=0;i<6;i++)cyl(-.07+(i%3)*.035+(i>2?.24:0),.015,-.10+.0*(i%2)+(i%3)*.012,.012,.008,i%2?'ledV':'ledT',{seg:16,dens:.3})});
   atE(0,1.21,.395,-.235,0,0,()=>{box(-.27,-.21,-.02,.27,.22,-.005,'negro',{plain:1});quadJ(-.22,-.17,.22,.18,.0,2,'pantJ')});
   box(-.26,1.52,.44,.26,1.67,.448,'ledV',{plain:1,dens:.4});quadJ(-.25,1.53,.25,1.66,.450,7,'pantJ');quadJ(-.24,.12,.24,.68,.572,3);L(0,1.2,.52,.08,[.5,.55,1],.10,{day:1});L(0,1.60,.52,.04,V,.10,{day:1});solid(-.30,0,.30,.64)});
  // mando de neon sobre la puerta del armario
  if(STD)at(12.48,0,5.11,pi/2,()=>wardrobe(1.55));box(13.15,0,2.46,13.70,H,2.77,'crema',{plain:1});solid(13.15,2.46,13.7,2.77);
  at(13.425,0,2.77,0,()=>{const y=1.62,P=[[-.10,.07],[.10,.07],[.17,.03],[.20,-.08],[.165,-.12],[.10,-.05],[-.10,-.05],[-.165,-.12],[-.20,-.08],[-.17,.03],[-.10,.07]];tube(P.map(p=>[p[0],y+p[1],.022]),.006,'ledV',{n:90,t:.5});rod([-.11,y-.008,.022],[-.11,y+.042,.022],.005,'ledT');rod([-.135,y+.017,.022],[-.085,y+.017,.022],.005,'ledT');for(const[a,c]of[[.09,.0],[.13,.034]])sph(a,y+c,.022,.010,'ledT',{seg:10,hs:8,dens:.3});for(const a of[-.12,.12])L(a,y,.06,.03,V,.10,{day:1})});
  at(16.02,0,0,-pi/2,()=>{rail(2.58,4.90,2.36);curtain(2.60,2.93,.015,2.35,'cortinag');curtain(4.38,4.86,.015,2.35,'cortinag')});
  plaf(14.28,3.55,{day:1,pw:.9});plaf(12.25,3.0,{day:1,pw:.4});
}
// ---- DORMITORIO A
room='dormA';
if(STD){ for(const z of[1.46,2.80]){at(.05,0,z,pi/2,()=>{bed(.9,1.9,{frame:'negro',duvet:'tsalvia',thr:'tcrema',pil:'tcrema',hh:.98,panel:1})});at(0,0,z,pi/2,()=>pic(0,1.5,.42,.54,z<2?0:2,'negro'))}
  at(0,0,2.13,pi/2,()=>night(0,0,'roble','negro',.34));lampT(.15,.50,2.13,.95,'ceramica',1);mug(.29,.50,2.05,'ceramica',1);
  at(.05,0,2.80,pi/2,()=>drape(-.50,.50,[[1.33,.632],[1.5,.638],[1.72,.638],[1.90,.628],[1.99,.56],[1.995,.30]],'mantaC',{wr:.010,fl:1}));at(.05,0,1.46,pi/2,()=>openBook(.05,.60,1.0,.4,'libroD'));plantPot(.22,3.74,.13,.28,'mimbre',9,.6,.2,'hoja',{l:.1,w:.05,k:9});slippers(1.15,2.13,pi*.5,'pano');rug(.55,1.88,2.05,2.36,'yute');
  at(2.64,0,1.06,-pi/2,()=>wardrobe(1.21));
  at(0,0,3.90,pi,()=>{rail(-2.35,-.2,2.36);curtain(-.6,-.24,.015,2.35,'cortinas');curtain(-2.32,-1.94,.015,2.35,'cortinas')});
  organic(1.31,2.05,1.99,1.0,0);plaf(2.30,1.65,{pw:1.0});
  at(1.05,0,0,0,()=>{box(-.6,.42,.02,.6,.46,.38,'roble',{r:.005});for(const a of[-.55,.55])for(const b of[.06,.34])leg(a,b,.42,.015,.019,'roble');sbox(-.58,.455,.03,.58,.51,.37,'tcrema',{r:.025,step:.09});drape(.12,.46,[[.0,.52],[.18,.52],[.36,.515],[.395,.48],[.40,.24]],'mantaB',{wr:.007,fl:1});stack(-.02,.51,.2,2);basketLow(-.3,.02,.2);basketLow(.3,.02,.2);pic(-.2,1.5,.36,.45,5,'negro');pic(.25,1.5,.36,.45,0,'negro');cushion(-.3,.66,.13,-.25,.1,0,.4,.34,.13,'tsalvia');solid(-.6,0,.6,.4)});
}
// ---- ESTUDIO
room='estudio';
if(STD){ at(3.46,0,2.02,pi/2,()=>{const w=.62;box(-w,.10,0,w,.82,.38,'roble',{r:.005});drawers(-w+.012,.115,.38,-.002,.805,3,'roble','negro');drawers(.002,.115,.38,w-.012,.805,3,'roble','negro');for(const a of[-.55,.55])for(const c of[.05,.33])leg(a,c,.10,.014,.018,'roble');solid(-w,0,w,.40);
   lampT(-.44,.82,.18,1,'ceramicaS',1);foto(-.12,.82,.10,.2,.25,5);foto(.12,.82,.14,.14,.18,6,-.2,'negro');stack(.42,.82,.18,3);candle(.42,.93,.18,.035,.07);box(-.7,1.56,0,.7,1.585,.22,'roble');books(-.62,1.585,.03,15);vase(.12,1.585,.1,.8,'terracota');pot(.5,1.585,.11,.06,.1,'ceramica');vines(.5,1.66,.11,7,.5,0,.14)});
  at(6.01,0,3.30,-pi/2,()=>{bed(.9,1.9,{frame:'negro',duvet:'tcrema',thr:'tsalvia',pil:'tsalvia',hh:.98,panel:1});openBook(.1,.60,1.0,.4,'libroD')});
  at(6.06,0,2.62,-pi/2,()=>night(0,0,'roble','negro',.34));lampT(5.90,.50,2.62,.95,'ceramica',1);
  rug(4.05,1.45,5.45,2.65,'yutesalvia');at(3.46,0,3.98,pi/2,()=>wardrobe(1.09));
  at(0,0,3.90,pi,()=>{rail(-5.98,-3.72,2.36);curtain(-4.12,-3.76,.015,2.35,'cortinas');curtain(-5.95,-5.56,.65,2.35,'cortinas')});
  organic(4.73,2.05,2.3,1.0,0);at(6.06,0,3.30,-pi/2,()=>pic(0,1.5,.42,.54,2));
}
// ---- BANOS
function vanity(w){// local, contra pared z=0
  box(-w/2,.32,0,w/2,.80,.45,'visobath',{r:.004});for(const y of[.325,.565])box(-w/2,y,.45,w/2,y+.215,.469,'visobath',{r:.004});
  // lavabo ceramico
  const d=.47,g=(x0,y0,z0,x1,y1,z1)=>box(x0,y0,z0,x1,y1,z1,'porcelana',{r:.005,seg:2});const a=w*.30;g(-w/2-.005,.80,0,w/2+.005,.812,d+.005);g(-w/2-.005,.812,0,-a,.86,d+.005);g(a,.812,0,w/2+.005,.86,d+.005);g(-a,.812,0,a,.86,.12);g(-a,.812,d-.07,a,.86,d+.005);
  cyl(0,.812,.26,.022,.004,'inox',{seg:16,dens:.3});
  // monomando Mamma Mia
  cyl(0,.86,.07,.026,.006,'inox',{seg:22});cyl(0,.866,.07,.021,.115,'inox',{seg:24});cyl(0,.984,.07,.021,.03,'inox',{seg:24});atE(0,.955,.07,.30,0,0,()=>{rod([0,0,0],[0,0,.135],.0145,'inox',{seg:16});cyl(0,-.028,.125,.011,.02,'inox',{seg:14})});rod([0,1.0,.07],[.012,1.012,.15],.0045,'inox');
  cyl(-w*.38,.86,.16,.03,.13,'negro',{seg:20});cyl(-w*.38,.99,.16,.01,.04,'negro',{seg:10,dens:.3});lathe(w*.40,.86,.12,[[0,0],[.03,0],[.033,.09],[.029,.09],[.027,.01],[0,.01]],'coral',{seg:20});rod([w*.40,.875,.12],[w*.40+.03,1.04,.13],.004,'burdeosC');rod([w*.40,.875,.12],[w*.40-.028,1.05,.10],.004,'libroB');candle(w*.40,.86,.36,.03,.06,'ceramicaS');
  // espejo capsula
  if(STD){const mw=.46,mh=.86,r=mw/2;const sh=new T.Shape();sh.absarc(0,mh/2-r,r,0,pi);sh.absarc(0,-mh/2+r,r,pi,2*pi);sh.closePath();const f=new T.ExtrudeGeometry(sh,{depth:.016,bevelEnabled:false,curveSegments:24});f.translate(0,1.55,.004);add(f,'negro',{dens:.4});const sh2=new T.ShapeGeometry(sh,24);sh2.scale(.975,.985,1);sh2.translate(0,1.55,.0215);add(sh2,'espejo',{dens:.2})}L(0,2.08,.12,.05,WH,.9,{day:1});box(-.2,2.055,0,.2,2.085,.05,'negro',{dens:.4});box(-.19,2.05,.012,.19,2.056,.045,'bombilla',{plain:1,dens:.2});
  solid(-w/2,0,w/2,.48)}
function wc(){// Laufen LUA BTW 650x360x420, contra pared z=0
  sbox(-.18,.40,.0,.18,.80,.165,'porcelana',{r:.028,puff:[.002,.002,.004],wr:0,step:.06});sbox(-.185,.795,-.0,.185,.825,.172,'porcelana',{r:.012,puff:[0,.002,0],wr:0,step:.08});cyl(0,.825,.085,.018,.004,'inox',{seg:14,dens:.3});
  const ring=(y,w,l,z0)=>{const q=[];for(let i=0;i<40;i++){const a=i/40*2*pi;const s=Math.sin(a),c=Math.cos(a);const lz=c>0?l*.62:l*.38;q.push([w*Math.sign(s)*Math.abs(s)**(c>0?.92:.55),y,z0+c*lz*(c<0?Math.abs(c)**-.35:1)])}return q};
  const loft=(rs,mat)=>{const p=[],ix=[],n=40;rs.forEach(r=>r.forEach(v=>p.push(...v)));for(let j=0;j<rs.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}const e=(rs.length-1)*n;const c=p.length/3;const last=rs.at(-1);p.push(0,last[0][1],last.reduce((s,v)=>s+v[2],0)/n);for(let i=0;i<n;i++)ix.push(e+i,e+(i+1)%n,c);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.setIndex(ix);g.computeVertexNormals();add(g,mat,{dens:.9})};
  loft([ring(0,.115,.40,.22),ring(.08,.112,.40,.22),ring(.20,.125,.44,.23),ring(.31,.165,.53,.225),ring(.375,.178,.62,.235),ring(.40,.18,.64,.24),ring(.405,.175,.63,.24)],'porcelana');
  loft([ring(.408,.180,.52,.33),ring(.412,.184,.53,.33),ring(.432,.184,.53,.33),ring(.440,.178,.515,.33)],'porcelana');
  solid(-.19,0,.19,.66)}
function shower(){// columna Blautherm, pared z=0
  cyl(-.075,1.02,.035,.022,.03,'inox',{seg:14,dens:.4});rod([-.15,1.05,.06],[.15,1.05,.06],.019,'inox',{seg:16});for(const s of[-1,1]){rod([s*.15,1.05,.06],[s*.19,1.05,.06],.022,'inox',{seg:16});rod([s*.075,1.05,0],[s*.075,1.05,.06],.013,'inox')}
  tube([[0,1.06,.06],[0,1.6,.06],[0,2.08,.06],[0,2.19,.10],[0,2.21,.2],[0,2.21,.36],[0,2.18,.40]],.0105,'inox',{seg:10,n:40,t:.3});cyl(0,2.165,.40,.125,.01,'inox',{seg:40});cyl(0,2.175,.40,.03,.012,'inox',{seg:16,dens:.4});
  rod([0,1.72,.06],[.05,1.74,.10],.008,'inox');atE(.055,1.72,.115,.5,0,0,()=>{rod([0,-.16,0],[0,.04,0],.011,'inox');cyl(0,.03,.0,.045,.018,'inox',{seg:24})});tube([[.055,1.58,.05],[.09,1.2,.06],[.05,.72,.08],[-.03,.70,.08],[-.05,.95,.07],[-.02,1.03,.06]],.006,'inox',{seg:7,n:30})}
function towels(x,y,z,n=3){for(let i=0;i<n;i++)sbox(x-.15,y+i*.05,z-.1,x+.15,y+.05+i*.05,z+.1,i%2?'tsalvia':'blanco',{r:.022,puff:[0,.004,0],step:.06})}
room='bano2';
{ // ducha al fondo, bajo la ventana
  box(6.21,.0,3.21,7.61,.03,3.98,'resina',{r:.004});box(6.75,.0305,3.88,7.07,.0315,3.91,'inox',{plain:1,dens:.3});
  at(6.22,0,3.60,pi/2,()=>shower());box(6.212,0,3.21,6.216,H,3.98,'relieve',{plain:1,fix:1});box(7.604,0,3.21,7.609,H,3.98,'relieve',{plain:1,fix:1});
  box(6.80,.03,3.21,7.60,2.0,3.218,'cristal',{plain:1});box(6.78,.03,3.205,6.80,2.0,3.223,'inox',{dens:.4});solid(6.80,3.18,7.61,3.24);
  at(7.61,0,1.76,-pi/2,()=>vanity(.8));at(7.61,0,2.70,-pi/2,()=>wc());
  at(6.21,0,2.35,pi/2,()=>{rod([-.3,1.2,.06],[.3,1.2,.06],.009,'negro');for(const a of[-.3,.3])rod([a,1.2,0],[a,1.2,.06],.009,'negro');sbox(-.2,.72,.045,.12,1.215,.08,'tsalvia',{r:.016,step:.05,wr:.003})});
  plaf(6.88,2.21,{day:1,pw:1.6});box(6.50,.0,2.2,6.98,.018,2.95,'tcoral',{r:.007});basket(6.37,2.98,.13,.38,'blanco');at(7.61,0,2.70,-pi/2,()=>{herb(0,.825,.09,'terracota',.16)});
}
// lavadora y secadora de 60x60 apiladas, a la vista. Local: contra la pared z=0, 4 cm separadas para los tubos
function lavado(){const maq=(y,sec)=>{const x0=0,x1=.60,X=.30,F=.64;box(x0,y+.012,.04,x1,y+.85,F,'lacado',{r:.012,seg:2});box(x0+.02,y+.74,F-.002,x1-.02,y+.835,F+.004,'armario',{r:.002});box(x0+.03,y+.755,F+.003,x0+.17,y+.82,F+.007,'lacado',{r:.002});box(X+.05,y+.768,F+.003,X+.17,y+.808,F+.007,'pantalla',{plain:1,dens:.4});atE(X-.03,y+.788,F+.003,pi/2,0,0,()=>cyl(0,0,0,.024,.016,'inox',{seg:24}));
    const g=new T.TorusGeometry(.185,.020,10,44);g.translate(X,y+.40,F+.004);add(g,sec?'lacado':'inox',{dens:.8});atE(X,y+.40,F-.004,pi/2,0,0,()=>lathe(0,0,0,[[0,.004],[.10,.012],[.168,.018],[.172,0]].reverse(),'pantalla',{seg:40}));box(X+.182,y+.36,F+.004,X+.215,y+.44,F+.025,sec?'lacado':'inox',{r:.006});
    for(const x of[.06,.54])for(const z of[.10,.58])cyl(x,y,z,.02,.014,'negro',{seg:12,dens:.3})};
  maq(0,0);maq(.862,1);box(.06,1.712,.12,.40,1.86,.40,'mimbre',{r:.02,seg:2});cyl(.50,1.712,.24,.038,.20,'ceramicaS',{seg:20});cyl(.50,1.912,.24,.02,.03,'negro',{seg:14,dens:.4});solid(0,0,.60,.66)}
// armario alto de 45 cm de fondo con dos hojas, para toallas y cosas de aseo. Las puertas se abren al tocarlas
const AR=LAVP?{x:10.10,z:6.27,ry:0}:{x:9.97,z:8.01,ry:pi};Object.assign(AR,{w:.55,h:2.12,d:.43});
function armarioB(){const{w,h,d}=AR,X=w/2,m='visobath';at(AR.x,0,AR.z,AR.ry,()=>{for(const x of[0,w-.018])box(x,0,0,x+.018,h,d,m,{r:.002});box(0,0,0,w,h,.010,m,{plain:1});box(0,h-.018,0,w,h,d,m,{r:.002});box(.018,0,.03,w-.018,.07,d-.02,m,{plain:1});for(const y of[.07,.50,.86,1.22,1.58])box(.018,y,.01,w-.018,y+.018,d-.03,m,{r:.002});
  box(.05,.09,.05,w-.05,.40,.36,'mimbre',{r:.03,seg:2});towels(.18,.518,.22,4);towels(.38,.518,.22,3);towels(.18,.878,.22,3);sbox(.30,.878,.06,.50,1.04,.36,'tcrema',{r:.03,step:.06});
  for(const[x,q,a]of[[.09,.22,'ceramica'],[.18,.22,'ceramicaS'],[.27,.17,'lacado']]){cyl(x,1.238,.22,.036,q,a,{seg:20});cyl(x,1.238+q,.22,.018,.03,'negro',{seg:14,dens:.4})}box(.33,1.238,.08,.50,1.40,.32,'mimbre',{r:.02,seg:2});box(.05,1.598,.06,w-.05,1.86,.34,'mimbre',{r:.02,seg:2});
  for(let i=0;i<11;i++)for(const x of[.06,X,w-.06])L(x,.18+i*.18,d-.022,.03,WH,.035,{day:1});solid(0,0,w,d+.02)});
 const M0=mu;for(const s of[0,1]){mu='Puerta del armario '+(s+1);at(AR.x,0,AR.z,AR.ry,()=>{const a=(s?X:0)+.002,b=(s?w:X)-.002,q=s?a+.03:b-.03;box(a,.075,d+.001,b,h-.002,d+.020,'visobath',{r:.003});const y0=STD?1.00:.66;rod([q,y0,d+.044],[q,y0+.24,d+.044],.007,STD?'negro':'laton');for(const y of[y0+.03,y0+.21])rod([q,y,d+.020],[q,y,d+.044],.006,STD?'negro':'laton',{seg:6});if(!STD)CU.puertaLav(kit(),a,b,d+.020,s)})}mu=M0}
room='banoP';
{ box(7.72,0,6.27,8.49,.03,8.01,'resina',{r:.004});box(7.76,.0305,7.0,7.79,.0315,7.3,'inox',{plain:1,dens:.3});
  at(8.12,0,8.005,pi,()=>shower());box(7.72,0,8.003,8.49,H,8.008,'relieve',{plain:1,fix:1});box(7.72,0,6.272,8.49,H,6.277,'relieve',{plain:1,fix:1});
  box(8.49,.03,6.95,8.498,2.0,8.0,'cristal',{plain:1});box(8.485,.03,6.93,8.503,2.0,6.95,'inox',{dens:.4});solid(8.46,6.95,8.53,8.01);
  at(8.99,0,8.01,pi,()=>wc());at(VX,0,8.01,pi,()=>vanity(.8));
  // taburete con toallas
  at(!LAVP?9.95:9.27,0,!LAVP?6.55:6.46,0,()=>{cyl(0,.42,0,.17,.03,'roble',{seg:32,grain:0});for(let i=0;i<4;i++){const a=i*pi/2+.78;leg(Math.cos(a)*.11,Math.sin(a)*.11,.42,.013,.016,'roble',Math.cos(a)*.05,Math.sin(a)*.05)}towels(0,.45,0,3);solid(-.17,-.17,.17,.17)});
  at(!LAVP?9.3:11.73,!LAVP&&!STD?-.36:0,!LAVP?6.27:7.36,!LAVP?0:-pi/2,()=>{rod([-.3,1.25,.06],[.3,1.25,.06],.009,'negro');for(const a of[-.3,.3])rod([a,1.25,0],[a,1.25,.06],.009,'negro');sbox(-.22,.70,.045,.16,1.265,.08,'tcrema',{r:.016,step:.05,wr:.003})});
  plaf(10.10,7.13,{day:1,pw:2.0});spot(8.1,7.1,{day:1,pw:.7});if(!LAVP)box(9.9,0,6.88,11.0,.018,7.50,'mantaS',{r:.007});else box(10.02,0,6.98,11.12,.018,7.50,'mantaS',{r:.007});basket(!LAVP?9.55:11.48,!LAVP?6.50:7.44,.17,.44,'blanco');at(8.99,0,8.01,pi,()=>{herb(-.05,.825,.09,'ceramica',.18);candle(.09,.825,.09,.028,.06)});at(11.0,0,6.27,0,()=>{});slippers(!LAVP?10.2:11.18,!LAVP?7.2:7.2,.2,'pano');plantPot(!LAVP?10.58:11.5,!LAVP?6.46:7.8,.12,.26,'ceramica',8,.5,.2,'hoja',{l:.09,w:.04,k:9});
  {const M0=mu;mu='Lavadora y secadora';at(LAVP?9.46:11.72,0,LAVP?6.27:8.01,LAVP?0:pi,lavado);mu=M0}armarioB();
}
// ---- COCINA: distribucion de la propuesta (columna, frigorifico americano y armarios; barra bajo la ventana; frente corrido con campana)
room='cocina';sd=272021793;
{ const cab=(x0,x1,y0,y1,d,n,mat='cocina')=>{box(x0,y0,0,x1,y1,d-.019,mat,{r:.002});const w=(x1-x0)/n;for(let i=0;i<n;i++)box(x0+i*w+.0015,y0+.002,d-.019,x0+(i+1)*w-.0015,y1-.002,d,mat,{r:.002});if(!STD)for(let i=0;i<n;i++)CU.frente(kit(),x0+i*w,y0,x0+(i+1)*w,y1,d)};
  const tir=(x,y,d,l=.14)=>{rod([x-l/2,y,d+.026],[x+l/2,y,d+.026],.0055,'laton',{dens:.4});for(const s of[-1,1])rod([x+s*l*.4,y,d],[x+s*l*.4,y,d+.026],.004,'laton',{seg:6,dens:.2})};
  // los armarios que se abren y lo que guardan estan en armarios.mjs. semilla(): deja el azar como estaba para no mover el resto de la decoracion
  const semilla=(...v)=>{sd=v[(STD?0:2)+(MESA?1:0)]};AM.ini(kit(),{tir,mug,bowl,frente:STD?null:(...a)=>CU.frente(kit(),...a)});
  // OESTE, de sur a norte: limpieza (40 cm), frigorifico americano, calentador y aparatos con despensa
  at(8.23,0,4.07,pi/2,()=>{for(const[a,b]of[[0,.40],[1.36,2.56]])box(a,0,0,b,.08,.55,'cocina',{plain:1});AM.torres(MESA);if(!STD)box(.41,2.15,0,1.35,2.185,.63,'cocina',{r:.008,seg:2});
    // el modulo pegado al frigorifico (z 2.10-2.70) es del calentador, 60x60x150: no poner nada mas ahi
    semilla(1423507897,1423507897,3612925283,3612925283);
    // frigorifico: dos puertas arriba y dos cajones
    {const a=.415,b=1.345,c=(a+b)/2,D2=.66;box(a,.02,.02,b,1.79,D2-.05,'frigo',{r:.006});box(a+.002,.66,D2-.05,c-.002,1.785,D2,'frigo',{r:.010,seg:2});box(c+.002,.66,D2-.05,b-.002,1.785,D2,'frigo',{r:.010,seg:2});box(a+.002,.355,D2-.05,b-.002,.655,D2,'frigo',{r:.010,seg:2});box(a+.002,.045,D2-.05,b-.002,.35,D2,'frigo',{r:.010,seg:2});
     for(const s of[-1,1]){rod([c+s*.045,.82,D2+.04],[c+s*.045,1.66,D2+.04],.011,'inox',{seg:12});for(const y of[.86,1.62])rod([c+s*.045,y,D2],[c+s*.045,y,D2+.04],.008,'inox')}for(const y of[.60,.295]){rod([a+.08,y,D2+.04],[b-.08,y,D2+.04],.011,'inox',{seg:12});for(const x of[a+.12,b-.12])rod([x,y,D2],[x,y,D2+.04],.008,'inox')}
     box(a+.11,.98,D2-.002,a+.33,1.27,D2+.004,'negro',{r:.006});box(a+.14,1.20,D2+.003,a+.30,1.245,D2+.006,'pantalla',{plain:1});
     for(const[x,y,i]of[[b-.20,1.50,4],[b-.12,1.31,6],[b-.27,1.29,5]])atE(x,y,D2+.002,0,0,rnd(-.06,.06),()=>{const g=new T.PlaneGeometry(.10,.125);const u=g.attributes.uv;for(let k=0;k<4;k++)u.setXY(k,(i+.5+(u.getX(k)-.5)*.98)/8,u.getY(k));add(g,'cuadros',{uv:'keep',dens:1})})}
    solid(0,0,2.56,.64)});
  // BARRA bajo la ventana: tres taburetes y cajonera al extremo derecho
  if(!MESA)at(7.72,0,6.12,pi/2,()=>{const w=2.05;box(0,.86,0,w,.90,.60,'encimera',{r:.004,seg:2,grain:0});box(0,0,0,.04,.86,.57,'cocina',{r:.003});box(.04,.76,0,1.50,.86,.05,'cocina',{r:.003});
    box(1.52,0,.02,w-.01,.08,.52,'cocina',{plain:1});AM.cajoneraBarra(w);semilla(1169126054,0,2468382488,0);
    // microondas, tostadora, hervidor
    at(0,-.04,0,0,()=>{box(1.57,.945,.10,2.03,1.215,.45,'lacado',{r:.008,seg:2});box(1.60,.975,.449,1.88,1.185,.454,'pantalla',{r:.004});for(const y of[1.14,1.05])atE(1.955,y,.45,pi/2,0,0,()=>cyl(0,0,0,.020,.014,'inox',{seg:18,dens:.4}));
    box(.07,.95,.12,.21,1.13,.40,'inox',{r:.03,seg:3});for(const x of[.105,.155])box(x,1.128,.16,x+.022,1.1325,.36,'negro',{plain:1,dens:.3});
    lathe(.36,.94,.24,[[0,0],[.075,0],[.078,.02],[.062,.15],[.05,.17],[0,.17]],'inox',{seg:30});sph(.36,1.122,.24,.014,'negro',{seg:12,hs:8,dens:.4});tube([[.36,1.10,.30],[.36,1.13,.345],[.36,1.05,.36],[.36,.98,.325]],.010,'negro',{n:16});
    bowl(.92,.94,.20,.14,.09,'mimbre');for(let i=0;i<7;i++)sph(.92+rnd(-.07,.07),1.01+rnd(0,.03),.20+rnd(-.07,.07),.036,['terracota','hoja','terracota'][i%3],{seg:12,hs:9,dens:.5});openBook(.72,.94,.40,pi+.1,'libroD');mug(1.12,.94,.40,'ceramica',1);vase(1.36,.94,.17,.75,'ceramicaS');branches(1.36,1.10,.17,7,.24,.15,'hojaO',{l:.045})});
    for(const[x,a]of[[.34,.06],[.79,-.10],[1.22,.08]])(STD?stool:CU.taburete)(x,.74,a);solid(0,0,w,.60);
    for(const x of[.52,1.18]){rod([x,H,.30],[x,1.74,.30],.0035,'laton',{seg:5});lathe(x,1.60,.30,[[.15,0],[.145,.012],[.09,.055],[.03,.075],[.012,.12],[.0,.125]],'laton',{seg:36});lathe(x,1.595,.30,[[.0,.07],[.03,.068],[.09,.048],[.143,.006]],'laton',{seg:36});sph(x,1.64,.30,.026,'bombilla',{seg:12,hs:8,dens:.3});L(x,1.55,.30,.045,WARM,.75,{day:1})}});
  // MESA redonda de 90 cm con cuatro sillas en diagonal: 80 cm libres hasta la encimera con las sillas recogidas
  if(MESA&&STD){const mx=8.50,mz=5.10,M0=mu;mu='Mesa de cocina';at(mx,0,mz,0,()=>{cyl(0,.725,0,.45,.03,'roble',{seg:56,b:.008,grain:0});lathe(0,0,0,[[0,0],[.24,0],[.24,.014],[.05,.035],[.032,.07],[.03,.68],[.10,.725],[0,.725]],'negro',{seg:32});bowl(-.02,.755,-.04,.14,.08,'mimbre');for(let i=0;i<6;i++)sph(-.02+rnd(-.065,.065),.815+rnd(0,.03),-.04+rnd(-.065,.065),.034,['terracota','hoja','terracota'][i%3],{seg:12,hs:9,dens:.5});mug(.24,.755,.14,'ceramica',1);mug(-.22,.755,.22,'terracota',3);vase(.16,.755,-.22,.6,'ceramicaS');branches(.16,.88,-.22,6,.20,.12,'hojaO',{l:.04});solid(-.30,-.30,.30,.30)});
   for(let i=0;i<4;i++){const a=pi/4+i*pi/2;mu='Silla de cocina '+(i+1);chair(mx+Math.sin(a)*.57,mz+Math.cos(a)*.57,a,'cuero')}mu=M0;
   rod([mx,H,mz],[mx,1.80,mz],.004,'laton',{seg:5});cyl(mx,H-.02,mz,.05,.02,'laton',{seg:20});lathe(mx,1.61,mz,[[.215,0],[.208,.016],[.13,.075],[.045,.105],[.016,.17],[0,.175]],'laton',{seg:40});lathe(mx,1.605,mz,[[0,.10],[.045,.097],[.13,.068],[.206,.008]],'laton',{seg:40});sph(mx,1.665,mz,.032,'bombilla',{seg:12,hs:8,dens:.3});L(mx,1.55,mz,.055,WARM,1.5,{day:1})}
  if(MESA)at(10.64,0,2.50,-pi/2,()=>{// tostadora y hervidor pasan a la encimera
   box(.44,.91,.10,.58,1.09,.38,'inox',{r:.03,seg:3});for(const x of[.475,.525])box(x,1.088,.14,x+.022,1.0925,.34,'negro',{plain:1,dens:.3});lathe(3.43,.90,.20,[[0,0],[.075,0],[.078,.02],[.062,.15],[.05,.17],[0,.17]],'inox',{seg:30});sph(3.43,1.082,.20,.014,'negro',{seg:12,hs:8,dens:.4});tube([[3.43,1.06,.26],[3.43,1.09,.305],[3.43,1.01,.32],[3.43,.94,.285]],.010,'negro',{n:16})});
  // balda de la pared del fondo
  if(STD)at(9.64,0,6.12,pi,()=>{box(.10,1.52,0,1.82,1.55,.20,'roble',{r:.004});for(let i=0;i<5;i++)mug(.22+i*.14,1.55,.10,['ceramica','terracota','ceramicaS','ceramica','terracota'][i],1);for(let i=0;i<5;i++)cyl(1.05,1.55+i*.014,.10,.09,.012,'ceramica',{seg:28,dens:.5});pot(1.62,1.55,.10,.06,.1,'ceramica');vines(1.62,1.64,.10,6,.30,0,.14);candle(1.35,1.55,.1);pic(.62,2.0,.34,.42,2);pic(1.10,2.0,.34,.42,5)});
  // ESTE, de norte a sur: cajones, fregadero, lavavajillas, horno, armarios; placa y campana al fondo
  at(10.64,0,2.50,-pi/2,()=>{const E=3.62;box(0,0,0,E,.08,.55,'cocina',{plain:1});
    AM.cajonera(MESA);AM.fregadero();cab(1.20,1.80,.08,.86,.60,1);box(1.2015,.80,.5995,1.7985,.8585,.602,'encimera',{plain:1});box(1.46,.822,.6015,1.54,.836,.603,'pantalla',{plain:1,dens:.3});tir(1.50,.74,.60,.30);
    AM.bandejero();box(1.80,.237,0,2.40,.86,.58,'cocina',{plain:1});box(1.8015,.24,.58,2.3985,.858,.602,'pantalla',{r:.003});rod([1.85,.73,.632],[2.35,.73,.632],.007,'inox');for(const x of[1.88,2.32])rod([x,.73,.60],[x,.73,.632],.005,'inox',{seg:6});for(const x of[1.92,2.28])atE(x,.80,.602,pi/2,0,0,()=>cyl(0,0,0,.016,.014,'inox',{seg:16,dens:.4}));
    AM.bajoPlaca(E);semilla(3563730498,1086149902,919129213,3193035290);
    // encimera con el fregadero de frente visto
    const s0=.64,s1=1.16;box(0,.86,0,s0,.90,.62,'encimera',{r:.004});box(s1,.86,0,E,.90,.62,'encimera',{r:.004});box(s0,.86,0,s1,.90,.11,'encimera',{r:.004});
    box(s0,.66,.11,s1,.68,.60,'porcelana',{plain:1});box(s0,.66,.585,s1,.903,.635,'porcelana',{r:.010,seg:2});box(s0,.68,.10,s1,.903,.125,'porcelana',{r:.006});for(const x of[s0,s1-.022])box(x,.68,.12,x+.022,.903,.59,'porcelana',{r:.006});cyl(.90,.68,.35,.035,.003,'inox',{seg:22,dens:.3});
    const fx=.90;tube([[fx,.90,.06],[fx,1.12,.06],[fx,1.23,.09],[fx,1.26,.17],[fx,1.22,.245],[fx,1.16,.255]],.011,'inox',{seg:12,n:36});cyl(fx,.90,.06,.022,.05,'inox',{seg:18});rod([fx+.02,.935,.06],[fx+.08,.955,.06],.006,'inox');cyl(1.24,.90,.10,.026,.15,'ceramicaS');
    // placa y olla
    box(2.66,.90,.06,3.24,.905,.56,'pantalla',{r:.002});cyl(3.06,.905,.22,.10,.12,'ceramicaS',{seg:32});cyl(3.06,1.025,.22,.103,.012,'ceramicaS',{seg:32});sph(3.06,1.05,.22,.014,'laton',{seg:10,hs:8});
    // campana de pared con chimenea
    if(!STD)CU.campana(kit());else{box(2.50,1.56,0,3.40,1.61,.48,'inox',{r:.004});box(2.52,1.556,.02,3.38,1.561,.46,'negro',{plain:1,dens:.4});{const g=new T.CylinderGeometry(.15*Math.SQRT2,.44*Math.SQRT2,.13,4,1,true);g.rotateY(pi/4);g.scale(1,1,.52);g.translate(2.95,1.675,.24);const q=g.toNonIndexed();q.computeVertexNormals();add(q,'inox',{dens:.8})}box(2.81,1.72,.10,3.09,H,.38,'inox',{r:.004,grain:1})}box(2.86,1.575,.4795,3.04,1.595,.482,'pantalla',{plain:1,dens:.3});L(2.95,1.54,.24,.04,WH,.16,{day:1});
    // altos
    AM.altos(MESA);if(MESA){// microondas integrado en el alto pegado a la campana
     box(1.8015,1.482,0,2.3985,1.870,.336,'lacado',{r:.004});box(1.835,1.515,.334,2.235,1.838,.342,'pantalla',{r:.004});rod([2.222,1.555,.366],[2.222,1.80,.366],.006,'inox');for(const y of[1.58,1.775])rod([2.222,y,.340],[2.222,y,.366],.005,'inox',{seg:6});box(2.262,1.775,.335,2.375,1.815,.339,'pantalla',{plain:1,dens:.4});for(const y of[1.68,1.585])atE(2.318,y,.336,pi/2,0,0,()=>cyl(0,0,0,.020,.014,'inox',{seg:18,dens:.4}))}
    semilla(771694244,2919123690,197976847,865523388);box(.04,1.472,.10,2.36,1.479,.12,'led',{plain:1,dens:.2});for(const x of[.3,.9,1.5,2.1])L(x,1.45,.13,.03,WH,.18,{day:1});
    // cosas de diario
    box(.18,.90,.08,.36,1.20,.22,'negro',{r:.02,seg:2});box(.17,1.09,.08,.37,1.21,.38,'negro',{r:.02,seg:2});box(.18,.90,.22,.36,.915,.40,'inox',{r:.004});cyl(.27,1.05,.32,.03,.04,'inox',{seg:18});mug(.27,.915,.32,'ceramica',0);if(!MESA)mug(.46,.90,.20,'terracota',1);
    for(let i=0;i<3;i++){cyl(1.40+i*.10,.90,.12,.042,.13+.03*i,'ceramica',{seg:24});cyl(1.40+i*.10,1.03+.03*i,.12,.043,.012,'roble',{seg:24,dens:.4})}herb(1.42,.90,.36,'terracota',.17);
    box(1.78,.90,.03,2.06,1.28,.05,'roble',{r:.01,seg:2,grain:1});box(1.86,.90,.24,2.24,.92,.48,'roble',{r:.008,seg:2});sph(1.98,.955,.34,.035,'terracota',{seg:14,hs:10});sph(2.07,.952,.38,.032,'hoja',{seg:14,hs:10});rod([2.10,.925,.42],[2.21,.925,.30],.006,'inox');
    lathe(2.46,.90,.16,[[0,0],[.05,0],[.055,.14],[.05,.14],[.046,.01],[0,.01]],'ceramica');for(let i=0;i<6;i++)rod([2.46+rnd(-.02,.02),.92,.16+rnd(-.02,.02)],[2.46+rnd(-.05,.05),1.16+rnd(-.03,.03),.16+rnd(-.05,.05)],.007,i%3?'roble':'inox');
    if(!MESA)for(let i=0;i<4;i++)cyl(3.43,.90+i*.014,.28,.11,.012,'ceramica',{seg:30,dens:.6});
    drape(1.96,2.22,[[.625,.55],[.628,.71],[.634,.74],[.645,.71],[.648,.45]],'pano',{wr:.004});solid(0,0,E,.64)});
  herb(7.62,1.13,5.75,'terracota',.17);herb(7.62,1.13,4.85,'ceramica',.15);
  if(STD)rug(9.14,2.75,9.78,4.45,'yutecoral',.012);
  plaf(9.42,2.75,{day:1,pw:1.6});plaf(9.42,4.80,{day:1,pw:1.5});
}
sd=2813684744;
// ================= terraza y exterior
room='terraza';
{ const tp=[[16.43,2.70],[18.40,2.70],[18.40,-1.13],[19.45,-1.13],[19.45,7.25],[18.42,7.25],[18.42,8.05],[16.43,8.05]];
  const sh=new T.Shape(tp.map(p=>new T.Vector2(p[0],-p[1])));let g=new T.ShapeGeometry(sh);g.rotateX(-pi/2);add(g,'concrete',{fix:1});
  g=new T.ShapeGeometry(sh);g.rotateX(-pi/2);{const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}}g.deleteAttribute('normal');g.translate(0,2.62,0);g.computeVertexNormals();add(g,'fachada',{fix:1,dens:.6});
  const F=(p,q,y0=-.0,y1=2.62)=>face(p,q,'fachada','terraza',y0,y1);
  F([18.40,2.70],[18.40,-1.13]);F([16.43,2.70],[18.40,2.70]);F([16.43,8.05],[16.43,2.70]);F([18.42,8.05],[16.43,8.05]);F([18.42,7.25],[18.42,8.05]);walls.push([18.40,-1.13,19.45,-1.13]);// los dos extremos del saliente son antepecho, no muro
  // antepecho blanco macizo, como en la fachada
  box(19.45,-.3,-1.25,19.62,1.02,7.37,'fachada',{plain:1});box(19.42,1.02,-1.25,19.65,1.05,7.37,'fachada');walls.push([19.45,-1.13,19.45,7.25]);box(18.42,-.3,7.25,19.45,1.02,7.40,'fachada',{plain:1});walls.push([18.42,7.25,19.45,7.25]);
  box(18.40,-.3,-1.25,19.45,1.02,-1.13,'fachada',{plain:1});box(18.38,1.02,-1.28,19.65,1.05,-1.10,'fachada');box(18.40,1.02,7.22,19.65,1.05,7.43,'fachada');
  box(19.45,2.62,-1.25,19.62,3.6,7.40,'fachada',{plain:1});for(const[a,b]of[[-1.25,-1.13],[7.25,7.40]])box(18.40,2.62,a,19.45,3.6,b,'fachada',{plain:1});
  const sofaT=()=>at(16.68,0,5.88,pi/2,()=>{const w=2.0;box(-w/2,.20,.02,w/2,.27,.84,'roble',{r:.008});for(const a of[-w/2+.05,w/2-.05])for(const c of[.06,.80])box(a-.03,0,c-.03,a+.03,.27,c+.03,'roble',{r:.005,grain:1});for(const s of[-1,1]){box(s*(w/2-.03)-.03,.27,.02,s*(w/2-.03)+.03,.58,.08,'roble',{r:.005,grain:1});box(s*(w/2-.03)-.03,.27,.78,s*(w/2-.03)+.03,.58,.84,'roble',{r:.005,grain:1});box(s*(w/2-.03)-.045,.58,.0,s*(w/2-.03)+.045,.61,.86,'roble',{r:.008})}box(-w/2+.06,.27,.02,w/2-.06,.72,.05,'roble',{r:.006});
   for(let i=0;i<3;i++){const a=-w/2+.08+i*(w-.16)/3,c=a+(w-.16)/3-.006;sbox(a,.27,.08,c,.42,.84,'tcrema',{r:.05,puff:[0,.018,0],step:.07});atE((a+c)/2,.62,.15,-.16,0,0,()=>sbox(-(c-a)/2+.01,-.20,-.06,(c-a)/2-.01,.20,.06,'tcrema',{r:.05,puff:[0,0,.02],step:.07}))}cushion(-.70,.63,.32,-.3,.3,.05,.42,.42,.15,'burdeos');cushion(.68,.63,.32,-.3,-.3,-.05,.42,.42,.15,'tazul');drape(.12,.46,[[.02,.45],[.03,.76],[.10,.80],[.22,.62],[.32,.46],[.60,.455],[.86,.43],[.87,.24]],'mantaC',{wr:.007,fl:1});solid(-w/2,0,w/2,.86)});
  const mesaT=()=>at(18.12,0,5.88,0,()=>{box(-.28,.34,-.56,.28,.38,.56,'roble',{r:.008});for(const a of[-.22,.22])for(const c of[-.5,.5])box(a-.025,0,c-.025,a+.025,.34,c+.025,'roble',{r:.005,grain:1});candle(0,.38,-.28,.05,.12);bowl(.02,.38,.05,.12,.07,'ceramica');stack(0,.38,.36,2);solid(-.28,-.56,.28,.56)});
  Object.assign(PZ,{sofaT,mesaT});
  // muebles donde los marca el plano
  if(STD){
  at(17.87,0,3.75,0,()=>{cyl(0,.71,0,.47,.03,'roble',{seg:48,b:.008,grain:0});lathe(0,0,0,[[0,0],[.22,0],[.22,.015],[.035,.04],[.03,.69],[.09,.71],[0,.71]],'negro',{seg:28});vase(0,.74,0,.8,'ceramica');branches(0,.91,0,6,.24,.15,'hoja',{l:.05});candle(.18,.74,.1,.04,.07);solid(-.42,-.42,.42,.42);for(let i=0;i<4;i++)chair(Math.sin(pi/4+i*pi/2)*.58,Math.cos(pi/4+i*pi/2)*.58,pi/4+i*pi/2,'tcrema')});
  sofaT();mesaT();
  // jardinera, junto al antepecho y enfrente del sofa (el hueco del fondo es del armario)
  at(19.21,0,5.88,pi/2,()=>at(-17.19,0,-7.52,0,()=>{
  box(16.66,0,7.32,17.72,.42,7.72,'ceramica',{r:.015,seg:2});box(16.69,.40,7.35,17.69,.41,7.69,'tierra',{plain:1,dens:.4});for(const[x,h,n,m]of[[16.88,.75,9,'hoja'],[17.18,1.05,10,'hojaO'],[17.50,.7,9,'hoja']])branches(x,.40,7.52,n,h,.24,m,m==='hoja'?{l:.11,w:.045,k:9}:{l:.06,w:.018,k:18});solid(16.66,7.32,17.72,7.72)}));
  plantPot(19.18,-.85,.18,.36,'ceramica',10,.6,.28,'hoja',{l:.12,w:.05,k:9});plantPot(19.15,6.95,.16,.34,'terracota',10,.55,.26,'hoja',{l:.12,w:.05,k:8});
  }
  sph(16.0+.7,0.9,-5,.01,'fachada',{seg:4,hs:3,dens:.1});cyl(17.4,2.585,4.2,.09,.035,'lacado',{dens:.5});cyl(17.4,2.58,4.2,.07,.006,'foco',{dens:.3});L(17.4,2.55,4.2,.06,WARM,1.6,{cone:1});cyl(17.4,2.585,6.6,.09,.035,'lacado',{dens:.5});cyl(17.4,2.58,6.6,.07,.006,'foco',{dens:.3});L(17.4,2.55,6.6,.06,WARM,1.6,{cone:1});
  {const s=sd;at(18.42,0,8.05,pi,()=>AM.terraza(!STD));sd=s}
}
room='patio';
// lado de atras: la fachada baja hasta el patio del edificio y por delante esta abierto (calle de los vecinos, tejados y mar)
{ const F=(p,q)=>{const w=walls.length;face(p,q,'patio','patio',-9.5,9.3);walls.length=w};const S=out.length;
  F([-24,4.31],[-3.9,4.31]);F([-3.9,4.31],[-3.9,2.93]);F([-3.9,2.93],[-.33,2.93]);F([-.33,2.93],[-.33,4.31]);F([-.33,4.31],[7.40,4.31]);F([7.40,4.31],[7.40,8.2]);for(let i=S;i<out.length;i++)out[i].dens=.16;
  box(-24,-9.7,2.93,7.4,-9.5,8.2,'concrete',{plain:1,dens:.12});box(-24,-9.5,8.2,7.4,-7.0,8.4,'patio',{plain:1,dens:.12});
  box(-.33,-.16,-1.7,18.4,-.035,4.31,'negro',{plain:1,dens:.05});box(7.4,-.16,4.31,18.4,-.035,8.3,'negro',{plain:1,dens:.05})}
const KIT=Object.assign(kit(),{walls,lights,out,pic,vase,bowl,books,stack,branches,vines,curtain,rail,leg,drawers,chair,bed,night,rug,organic,plantPot,plaf,quadJ,sofaF,sofaL,cojinesL,lampT,drape,mug,candle,openBook,foto,basket,shoes,slippers,coat,herb,pot,gchair,vanity,wc,shower,towels,basketLow,spot,V,TQ,nicho,consola,...PZ,mat:(m)=>M[m]});
if(CU)CU.amuebla(KIT);
// ================= muebles que se pueden mover en la web: nombre, sala, caja [x0,z0,x1,z1], altura maxima/minima
const SM=[];for(let i=0;i<4;i++){const x=i%2?13.41:12.28,z=i<2?-.92:-.28;SM.push(['Silla de comedor '+(i+1),'salon',[x-.34,z-.31,x+.36,z+.31],{y1:.95}])}
const LISTA=[...SM,
 ['Mesa de comedor','salon',[12.33,-1.46,13.46,.33],{y1:1.55}],['Aparador','salon',[11.15,-1.47,11.72,-.09]],['Mesita del rincón','salon',[14.30,-1.40,14.90,-.80]],
 ['Sofá grande','salon',[15.0,-1.44,17.36,-.30],{y1:1.05}],['Sofá pequeño','salon',[14.05,-.78,15.20,.86],{y1:1.05}],['Mesa de centro','salon',[15.52,-.08,16.88,.74],{y0:.018}],['Puf','salon',[17.15,.55,17.80,1.15]],
 ['Cesta de mantas','salon',[17.35,-1.40,17.92,-.85]],['Planta del salón','salon',[13.4,-1.45,14.55,-.70]],['Mueble de la tele','salon',[13.50,1.85,16.68,2.38]],['Cesta de la pared','salon',[12.68,1.85,13.22,2.36],{y1:.8}],['Alfombra del salón','salon',[14.8,-.85,17.7,1.55],{y1:.03}],
 ['Mueble banco y perchero','hall',[10.78,-.02,11.74,.46]],['Mueble del espejo','hall',[10.03,-.02,10.80,.40]],['Mueble coral','hall',[9.0,1.02,10.32,1.36],{y1:1.3}],['Planta de la entrada','hall',[7.73,.02,8.34,.62]],
 ['Barra','cocina',[7.70,4.05,8.35,6.13],{y1:1.45}],['Taburete 1','cocina',[8.22,5.53,8.72,6.03]],['Taburete 2','cocina',[8.22,5.08,8.72,5.57]],['Taburete 3','cocina',[8.22,4.64,8.72,5.14]],['Alfombra de cocina','cocina',[9.1,2.7,9.8,4.5],{y1:.03}],
 ['Mesilla izquierda','principal',[13.12,7.45,13.72,7.98],{y1:1.1}],['Mesilla derecha','principal',[15.33,7.52,15.85,7.98],{y1:1.1}],['Cama','principal',[13.6,5.75,15.4,7.99],{y0:.016,y1:1.3}],['Cesta del dormitorio','principal',[15.6,5.2,16.09,5.7]],['Planta del dormitorio','principal',[15.6,7.4,16.1,7.98]],['Alfombra del dormitorio','principal',[13.3,5.8,15.7,7.2],{y1:.03}],
 ['Silla gaming turquesa','dormC',[13.50,3.60,14.30,4.42]],['Silla gaming violeta','dormC',[14.88,3.56,15.68,4.42]],['Mesa gaming turquesa','dormC',[13.12,4.38,14.62,5.10],{y1:1.33}],['Mesa gaming violeta','dormC',[14.58,4.38,16.06,5.10],{y1:1.33}],['Mueble de juegos','dormC',[13.68,2.46,15.16,2.98],{y1:1.33}],['Recreativa','dormC',[15.18,2.46,15.86,3.18]],['Alfombra de la oficina','dormC',[12.9,2.9,15.95,4.4],{y1:.03}],
 ['Cama 1','dormA',[-.02,.92,2.05,1.98],{y0:.0,y1:1.1}],['Cama 2','dormA',[-.02,2.27,2.10,3.34],{y0:.0,y1:1.1}],['Mesilla','dormA',[-.02,1.90,.45,2.36],{y1:1.1}],['Banco','dormA',[.40,-.02,1.70,.48],{y1:1.1}],['Planta','dormA',[-.05,3.40,.60,3.98]],['Alfombra','dormA',[.5,1.8,2.1,2.4],{y1:.03}],
 ['Cómoda','estudio',[3.44,1.35,3.92,2.68],{y1:1.4}],['Cama individual','estudio',[4.0,2.78,6.08,3.82],{y1:1.1}],['Mesilla','estudio',[5.62,2.38,6.08,2.85],{y1:1.1}],['Alfombra','estudio',[4.0,1.4,5.5,2.7],{y1:.03}],
 ['Taburete con toallas','banoP',!LAVP?[9.74,6.30,10.18,6.78]:[9.04,6.26,9.455,6.70]],['Cesta','banoP',!LAVP?[9.3,6.27,9.76,6.72]:[11.25,7.2,11.73,7.67],{y1:.68}],['Cesta de la ropa','bano2',[6.21,2.82,6.55,3.14]],
 ['Mesa de la terraza','terraza',[17.35,3.23,18.39,4.27],{y1:1.4}],['Sofá de la terraza','terraza',[16.62,4.80,17.66,6.96]],['Mesa baja de la terraza','terraza',[17.80,5.28,18.44,6.48]],['Jardinera','terraza',[18.74,5.10,19.75,6.66]],['Planta 1','terraza',[18.6,-1.13,19.45,-.35]],['Planta 2','terraza',[18.6,6.5,19.45,7.25]]];
for(let i=0;i<4;i++){const a=pi/4+i*pi/2,x=17.87+Math.sin(a)*.58,z=3.75+Math.cos(a)*.58;LISTA.unshift(['Silla de terraza '+(i+1),'terraza',[x-.31,z-.31,x+.31,z+.31],{y1:.95}])}
// puertas que se abren al tocarlas: bisagra y angulo
for(const s of[0,1])LISTA.push(['Puerta del armario '+(s+1),'banoP',[0,0,0,0],{puerta:[AR.x+(s?AR.w:0)*Math.cos(AR.ry),AR.z+AR.d*Math.cos(AR.ry),s?1.72:-1.72]}]);
if(ELE&&STD){LISTA.push(['Sofá en L','salon',[0,0,0,0],{}]);for(const n of['Sofá grande','Sofá pequeño'])LISTA.splice(LISTA.findIndex(m=>m[0]===n),1)}
LISTA.push(['Lavadora y secadora','banoP',[0,0,0,0],{}]);
if(MESA){for(const n of['Barra','Taburete 1','Taburete 2','Taburete 3'])LISTA.splice(LISTA.findIndex(m=>m[0]===n),1);if(STD)for(const n of['Mesa de cocina',...[1,2,3,4].map(i=>'Silla de cocina '+i)])LISTA.push([n,'cocina',[0,0,0,0],{}])}
for(const f of AM.FRENTES)LISTA.push([f.n,f.sala||'cocina',[0,0,0,0],{puerta:f.puerta,cajon:f.cajon,par:f.par,txt:f.txt,con:f.con,todo:f.todo,tarde:1}]);
if(STD)LISTA.push(['Espejo de cuerpo entero','principal',[0,0,0,0],{}]);
// en los demas temas cada mueble se nombra al crearlo; la oficina, la cocina y los banos heredan los de aqui
export const MUEBLES=STD?LISTA:[...KIT.muebles,...LISTA.filter(m=>(m[3]?.tarde||CU.HEREDA.includes(m[1]))&&!CU.SIN.includes(m[1]+'/'+m[0]))];
// los anadidos mas tarde van al final para no cambiar el numero de los demas
const tarde=m=>m[3]?.tarde?2:m[0]==='Espejo de cuerpo entero'?1:0;MUEBLES.sort((a,b)=>tarde(a)-tarde(b));
export const objetos=MUEBLES.map(([n,sala,c,o])=>({n,sala,c,o:o||{},px:(c[0]+c[2])/2,pz:(c[1]+c[3])/2,cb:null,luces:[],solidos:[]}));
const E=.012,suyo=(n,sala)=>n==='-'?-1:objetos.findIndex(m=>m.n===n&&m.sala===sala);for(const q of out){q.g.computeBoundingBox();const b=q.g.boundingBox;q.obj=q.mu?suyo(q.mu,q.room):objetos.findIndex(m=>m.sala===q.room&&b.min.x>=m.c[0]-E&&b.max.x<=m.c[2]+E&&b.min.z>=m.c[1]-E&&b.max.z<=m.c[3]+E&&b.max.y<=(m.o.y1??2.6)&&b.min.y>=(m.o.y0??-1));if(['suelo','marfil_s','marfil_p','techo','lacado','crema','salvia'].includes(q.mat)&&b.min.y<.001&&(b.max.y<.0001||b.max.y===.08))q.obj=-1;
 if(q.obj>=0){const m=objetos[q.obj],h=m.cb??=[1e9,1e9,-1e9,-1e9];h[0]=Math.min(h[0],b.min.x);h[1]=Math.min(h[1],b.min.z);h[2]=Math.max(h[2],b.max.x);h[3]=Math.max(h[3],b.max.z)}}
lights.forEach((l,i)=>{const[x,y,z]=l.p,k=luzM[i]?suyo(luzM[i],luzS[i]):objetos.findIndex(m=>x>m.c[0]&&x<m.c[2]&&z>m.c[1]&&z<m.c[3]&&y<(m.o.y1??2.45)&&(m.o.y1??9)>.1);if(k>=0)objetos[k].luces.push(i)});
solids.forEach((s,i)=>{const x=(s[0]+s[2])/2,z=(s[1]+s[3])/2,k=solM[i]?suyo(solM[i],solS[i]):objetos.findIndex(m=>x>m.c[0]&&x<m.c[2]&&z>m.c[1]&&z<m.c[3]&&(m.o.y1??9)>.1&&s[2]-s[0]<=m.c[2]-m.c[0]+.1&&s[3]-s[1]<=m.c[3]-m.c[1]+.1);if(k>=0)objetos[k].solidos.push(i)});
for(const m of objetos)if(m.o.puerta)[m.px,m.pz]=m.o.puerta;else if(m.cb&&m.cb[0]<1e8){m.px=(m.cb[0]+m.cb[2])/2;m.pz=(m.cb[1]+m.cb[3])/2}
// un cajon que va dentro de otro mueble (la barra) se mueve con el
for(const m of objetos)if(m.o.con){const i=objetos.findIndex(q=>q.n===m.o.con&&q.sala===m.sala);if(i>=0){m.con=i;m.px=objetos[i].px;m.pz=objetos[i].pz}}
const rooms={};for(const k in R)rooms[k]={n:R[k].n,poly:R[k].poly};
export{out,lights,solids,walls,rooms,solS,luzS};export const relatos=CU?structuredClone(CU.RELATOS):{};export const ventanas=globalThis.WIN,huecos=O.map(o=>({ax:o.ax,a:o.a,s:o.s,y:o.y,t:o.t}));
