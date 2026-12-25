// Convierte fuente/casa.mjs en los datos de la web. Solo rehace las salas que han cambiado.
//   npm run generar              geometria + luz de lo que haya cambiado
//   npm run generar -- salon     fuerza una sala        --borrador  luz rapida para probar      --sin-luz
import fs from 'fs';import path from 'path';import {createHash} from 'crypto';import {fileURLToPath} from 'url';
import createXAtlas from 'xatlas-wasm';import * as C0 from './casa.mjs';import {hornea} from './hornear.mjs';
const AQ=path.dirname(fileURLToPath(import.meta.url)),WEB=path.join(AQ,'../web'),DAT=path.join(WEB,'data');
// un tema = otra forma de amueblar el mismo plano. Para crear uno: fuente/<id>.mjs y una linea aqui
const TEMAS=[{id:'estandar',n:'Estándar',C:C0},{id:'cuento',n:'Cuento de hadas',C:await import('./casa.mjs?tema=cuento')},
 // versiones de una sola sala: parten de un tema (de) y solo generan esas salas
 {id:'ele',n:'Sofá en L',de:'estandar',salas:['salon'],C:await import('./casa.mjs?sofa=l')},{id:'cuentoele',n:'Cuento, sofá en L',de:'cuento',salas:['salon'],C:await import('./casa.mjs?tema=cuento&sofa=l')},
 {id:'pared',n:'Lavadora enfrente',de:'estandar',salas:['banoP'],C:await import('./casa.mjs?lav=pared')},{id:'cuentopared',n:'Cuento, lavadora enfrente',de:'cuento',salas:['banoP'],C:await import('./casa.mjs?tema=cuento&lav=pared')},
 {id:'mesa',n:'Con mesa redonda',de:'estandar',salas:['cocina'],C:await import('./casa.mjs?mesa=1')},{id:'cuentomesa',n:'Cuento, con mesa',de:'cuento',salas:['cocina'],C:await import('./casa.mjs?tema=cuento&mesa=1')}];
const arg=process.argv.slice(2),forzar=arg.filter(a=>!a.startsWith('-')),borrador=arg.includes('--borrador'),sinLuz=arg.includes('--sin-luz');
const DENS=78;// texeles de luz por metro
const medias=JSON.parse(fs.readFileSync(path.join(AQ,'medias-texturas.json')));
const mats=[...new Set(TEMAS.flatMap(t=>Object.keys(t.C.M)))],MM=Object.assign({},...[...TEMAS].reverse().map(t=>t.C.M)),salas=[...new Set(C0.out.map(o=>o.room))];
// albedo medio de cada material para los rebotes
const lin=h=>[1,3,5].map(i=>{const c=parseInt(h.slice(i,i+2),16)/255;return c<.04045?c/12.92:((c+.055)/1.055)**2.4});
const alb={};for(const m of mats){const d=MM[m],t=d.tex?['estampado','cortina','cuadros','juegos'].includes(d.tex)?[.75,.7,.6]:medias[d.tex]||[.7,.7,.7]:[1,1,1];let a=lin(d.col||'#ffffff').map((c,i)=>c*t[i]*(d.metal||d.mirror?.6:1));const l=a[0]*.3+a[1]*.59+a[2]*.11;a=a.map(c=>c*.62+l*.38);
  alb[m]=[...a.map(v=>+v.toFixed(4)),{pantallaL:.5,cortina:.22,cortinas:.22}[m]||0,d.glass||['bombilla','foco','led','ledC','ledV','ledT'].includes(m)?1:0,d.two?1:0]}
fs.mkdirSync(path.join(DAT,'geo'),{recursive:true});fs.mkdirSync(path.join(DAT,'luz'),{recursive:true});
const todo={solids:[],solS:[],luces:[],luzS:[],objetos:[],relatos:{}};
let prev={};try{prev=JSON.parse(fs.readFileSync(path.join(DAT,'casa.json')))}catch{}
const X=await createXAtlas(),geo={},cambiadas=[];
for(const{id:tm,C,salas:solo}of TEMAS){const suf=tm==='estandar'?'':'-'+tm,d0=[todo.objetos.length,todo.solids.length,todo.luces.length];(todo.des??={})[tm]=d0[0];
 todo.solids.push(...C.solids);todo.solS.push(...C.solS.map(q=>q+suf));todo.luces.push(...C.lights);todo.luzS.push(...C.luzS.map(q=>q+suf));for(const[k,v]of Object.entries(C.relatos))if(!solo||solo.includes(k))todo.relatos[k+suf]=v;
 todo.objetos.push(...C.objetos.map(o=>({n:o.n,sala:o.sala,...(suf?{t:tm}:{}),p:[+o.px.toFixed(3),+o.pz.toFixed(3)],cb:(o.cb||o.c).map(v=>+v.toFixed(3)),luces:o.luces.map(i=>i+d0[2]),solidos:o.solidos.map(i=>i+d0[1]),...(o.o.puerta?{puerta:o.o.puerta[2]}:{}),...(o.o.cajon?{cajon:o.o.cajon.map(v=>+v.toFixed(3))}:{}),...(o.o.txt?{txt:o.o.txt}:{}),...(o.o.par?{par:o.o.par}:{}),...(o.o.todo?{todo:o.o.todo}:{}),...(o.con>=0?{con:o.con+d0[0]}:{})})));
for(const sala of salas){if((suf&&sala==='patio')||(solo&&!solo.includes(sala)))continue;const s=sala+suf,es=C.out.filter(o=>o.room===sala).sort((a,b)=>mats.indexOf(a.mat)-mats.indexOf(b.mat)||a.obj-b.obj);
  const h=createHash('sha1');h.update('v3'+DENS);for(const e of es){h.update(e.mat+e.dens+e.pt+e.obj);const a=e.g.attributes;for(const k of['position','uv'])h.update(new Uint8Array(a[k].array.buffer,a[k].array.byteOffset,a[k].count*a[k].itemSize*4))}
  h.update(JSON.stringify(C.lights.filter(l=>C.rooms[sala]?dentro(C.rooms[sala].poly,l.p):l.p[0]>16.4)));
  const hash=h.digest('hex').slice(0,16);if(prev.geo?.[s]?.hash===hash&&!forzar.includes(s)&&!forzar.includes(tm)&&fs.existsSync(path.join(DAT,'geo',s+'.json'))){geo[s]=prev.geo[s];continue}
  const t0=Date.now(),A=X.createAtlas(),ch=es.filter(e=>!e.pt&&!C.M[e.mat].glass),hojas=es.filter(e=>e.pt);
  for(const e of ch){const p=e.g.attributes.position,q=new Float32Array(p.count*3);for(let i=0;i<q.length;i++)q[i]=p.array[i]*e.dens;const er=A.addMesh({positions:q,indices:new Uint32Array(e.g.index.array),normals:new Float32Array(e.g.attributes.normal.array.subarray(0,p.count*3))});if(er)throw Error(s+' '+e.mat+' '+er)}
  A.generate({maxIterations:1,normalDeviationWeight:1.2,maxCost:2.5},{padding:2,bilinear:true,texelsPerUnit:DENS,resolution:0,maxChartSize:0});
  if(A.atlasCount!==1)throw Error('atlas partido en '+s);
  let W=Math.ceil((A.width+2)/8)*8;const y0=A.height+2,por=Math.floor(W/4);let H=y0+(hojas.length?Math.ceil(hojas.length/por)*4+2:0);H=Math.ceil(H/8)*8;
  // junta por material, con rangos por objeto
  const g=[],P=[],N=[],U=[],L=[],I=[];let nv=0,ci=0,hi=0,cur=null;const hj=[];
  for(const e of es){const a=e.g.attributes,ix=e.g.index.array;let vm,id,uv;
    if(e.pt){const x=(hi%por)*4+1.5,y=y0+Math.floor(hi/por)*4+1.5;hi++;vm=[...Array(a.position.count).keys()];id=ix;uv=vm.map(()=>[x/W,y/H]);}
    else if(C.M[e.mat].glass){vm=[...Array(a.position.count).keys()];id=ix;uv=vm.map(()=>[0,0])}
    else{const m=A.getMesh(ci++);vm=m.vertices.map(v=>v.xref);uv=m.vertices.map(v=>[v.uv[0]/W,v.uv[1]/H]);id=m.indices}
    if(!cur||cur.mat!==e.mat){cur={mat:e.mat,v0:nv,nv:0,i0:I.length,ni:0,rg:[]};g.push(cur)}
    if(e.obj>=0){const r=cur.rg.at(-1);if(r&&r[0]===e.obj&&r[1]+r[2]===cur.nv)r[2]+=vm.length;else cur.rg.push([e.obj,cur.nv,vm.length])}
    if(e.pt)hj.push([nv,vm.length]);
    vm.forEach((v,i)=>{for(let k=0;k<3;k++){P.push(a.position.array[3*v+k]);N.push(a.normal.array[3*v+k])}U.push(a.uv.array[2*v],a.uv.array[2*v+1]);L.push(uv[i][0],uv[i][1])});
    for(const i of id)I.push(i+cur.nv);cur.nv+=vm.length;cur.ni+=id.length;nv+=vm.length}
  A.destroy();
  // cuantiza y empaqueta
  const lo=[1e9,1e9,1e9],hiB=[-1e9,-1e9,-1e9];for(let i=0;i<P.length;i++){lo[i%3]=Math.min(lo[i%3],P[i]);hiB[i%3]=Math.max(hiB[i%3],P[i])}
  const tr=[];let off=0;const put=a=>{while(off%4){tr.push(Buffer.alloc(1));off++}const o=off,b=Buffer.from(a.buffer,a.byteOffset,a.byteLength);tr.push(b);off+=b.length;return o};
  const oP=put(Uint16Array.from(P,(v,i)=>Math.round((v-lo[i%3])/(hiB[i%3]-lo[i%3])*65535))),oN=put(Int8Array.from(N,v=>Math.round(Math.max(-1,Math.min(1,v))*127))),oL=put(Uint16Array.from(L,v=>Math.round(v*65535)));
  const uq=new Uint16Array(U.length);for(const q of g){const m=[1e9,1e9],x=[-1e9,-1e9];for(let i=q.v0;i<q.v0+q.nv;i++)for(let k=0;k<2;k++){m[k]=Math.min(m[k],U[2*i+k]);x[k]=Math.max(x[k],U[2*i+k])}const e=x.map((v,k)=>Math.max(1e-6,v-m[k]));for(let i=q.v0;i<q.v0+q.nv;i++)for(let k=0;k<2;k++)uq[2*i+k]=Math.round((U[2*i+k]-m[k])/e[k]*65535);q.uv=[...m,...e].map(v=>+v.toFixed(6))}
  const oU=put(uq);const gs=g.map(q=>{const ix=I.slice(q.i0,q.i0+q.ni),w=q.nv<65536?2:4,o=put(w===2?Uint16Array.from(ix):Uint32Array.from(ix));return[q.mat,q.v0,q.nv,o,q.ni,w,q.uv,q.rg]});
  fs.writeFileSync(path.join(DAT,'geo',s+'.json'),JSON.stringify({lo,hi:hiB,nv,P:oP,N:oN,L:oL,U:oU,W,H,gs,hojas:hj,b64:Buffer.concat(tr).toString('base64')}));
  geo[s]={hash,W,H,bytes:Math.round(off*4/3)};cambiadas.push(s);console.log(`${s}: ${W}x${H}, ${nv} vertices, ${((Date.now()-t0)/1000).toFixed(1)} s`)}}
function dentro(P,p){let c=false;const x=p[0],z=p[2];for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[d,e]=P[j];if(b>z!==e>z&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c}
fs.writeFileSync(path.join(DAT,'casa.json'),JSON.stringify({temas:TEMAS.map(({id,n,de,salas})=>({id,n,de,salas})),M:MM,mats,alb,salas,geo,rooms:C0.rooms,walls:C0.walls,O:C0.huecos,win:C0.ventanas,...todo}));
if(!fs.existsSync(path.join(DAT,'versiones.json')))fs.writeFileSync(path.join(DAT,'versiones.json'),'{"versiones":{},"dist":{},"temas":[]}');
console.log(cambiadas.length?'Han cambiado: '+cambiadas.join(', '):'La geometria no ha cambiado');
if(!sinLuz&&cambiadas.length)await hornea(cambiadas,{borrador});
