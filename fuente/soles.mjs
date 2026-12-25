// Calcula el rebote del sol dentro de casa para cada una de las posiciones de web/cielo.js.  npm run soles
// Resultado: web/data/sol.json (rejillas) y web/data/sol.bin (8 bits). Vale para todos los temas: el rebote es suave y apenas cambia con los muebles.
import fs from 'fs';import path from 'path';import os from 'os';import {Worker} from 'worker_threads';import {fileURLToPath} from 'url';
import {abreGeo,escena} from '../web/luz.js';import {SOLES} from '../web/cielo.js';
const WEB=path.join(path.dirname(fileURLToPath(import.meta.url)),'../web'),DAT=path.join(WEB,'data'),J=f=>JSON.parse(fs.readFileSync(path.join(DAT,f)));
const D=J('casa.json'),geos=Object.fromEntries(D.salas.map(s=>[s,abreGeo(J('geo/'+s+'.json'),0)])),E=escena(D,geos,{}),wasm=fs.readFileSync(path.join(WEB,'luz.wasm')),ns=SOLES.length,so=new Float32Array(SOLES.flatMap(s=>s.v)),N=+(process.argv[2]||700);
const cajas={};for(const k in D.rooms){const P=D.rooms[k].poly,x=P.map(p=>p[0]),z=P.map(p=>p[1]);cajas[k]=[Math.min(...x),.02,Math.min(...z),Math.max(...x),2.46,Math.max(...z)]}cajas.terraza=[16.45,.02,-1.1,19.42,2.58,8.0];
const PASO=.42,out=[],info={};let off=0;const ws=[...Array(Math.min(12,os.cpus().length))].map(()=>{const w=new Worker(new URL('../web/luz-worker.js',import.meta.url));w.pide=m=>new Promise((a,b)=>{w.once('message',r=>r?.error?b(Error(r.error)):a(r));w.postMessage(m)});return w});
await Promise.all(ws.map(w=>w.pide({op:'inicia',wasm,E:{...E,hojas:0},vecinas:[]})));
for(const k in cajas){const t=Date.now(),b=cajas[k],n=[0,1,2].map(i=>Math.max(3,Math.ceil((b[i+3]-b[i])/(i===1?.5:PASO))+1)),np=n[0]*n[1]*n[2],pts=new Float32Array(np*3);
  for(let y=0,q=0;y<n[1];y++)for(let z=0;z<n[2];z++)for(let x=0;x<n[0];x++,q++)[x,y,z].forEach((v,i)=>{const m=.06;pts[3*q+i]=b[i]+m+(b[i+3]-b[i]-2*m)*v/(n[i]-1)});
  const V=new Float32Array(np*ns*6),ok=new Uint8Array(np);let i=0;await Promise.all(ws.map(async w=>{while(i<np){const a=i,c=i=Math.min(np,i+24),r=await w.pide({op:'volumen',pts:pts.slice(3*a,3*c),soles:so,N});V.set(r.v,a*ns*6);ok.set(r.ok,a)}}));
  // los puntos que caen dentro de un muro o un mueble toman lo que tienen al lado; despues, un suavizado leve
  const id=(x,y,z)=>(y*n[2]+z)*n[0]+x,vuelta=(relleno)=>{const S=V.slice(),o2=ok.slice();for(let y=0;y<n[1];y++)for(let z=0;z<n[2];z++)for(let x=0;x<n[0];x++){const q=id(x,y,z);if(relleno&&ok[q]||!relleno&&!ok[q])continue;let w=relleno?0:4;const A=new Float64Array(ns*6);if(w)for(let j=0;j<ns*6;j++)A[j]=S[q*ns*6+j]*w;for(const[a,c,e]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const X=x+a,Y=y+c,Z=z+e;if(X<0||Y<0||Z<0||X>=n[0]||Y>=n[1]||Z>=n[2])continue;const p=id(X,Y,Z);if(!ok[p])continue;w++;for(let j=0;j<ns*6;j++)A[j]+=S[p*ns*6+j]}if(w){for(let j=0;j<ns*6;j++)V[q*ns*6+j]=A[j]/w;if(relleno)o2[q]=1}}if(relleno)ok.set(o2)};
  for(let r=0;r<8&&ok.some(v=>!v);r++)vuelta(true);vuelta(false);
  // 8 bits: color en raiz cubica con un maximo por sol; direccion relativa a la luminancia
  const mx=[],me=[],B=Buffer.alloc(np*ns*6);for(let s=0;s<ns;s++){let m=1e-6;const a=[0,0,0];for(let q=0;q<np;q++)for(let c=0;c<3;c++){const v=V[(q*ns+s)*6+c];m=Math.max(m,v);a[c]+=v/np}mx.push(+m.toPrecision(4));me.push(a.map(v=>+v.toPrecision(3)));
    for(let q=0;q<np;q++){const o=(q*ns+s)*6,l=.3*V[o]+.59*V[o+1]+.11*V[o+2]+1e-9,d=(s*np+q)*6;for(let c=0;c<3;c++){B[d+c]=Math.round(Math.cbrt(V[o+c]/m)*255);B[d+3+c]=Math.max(0,Math.min(255,Math.round(127.5+127.5*V[o+3+c]/l)))}}}
  info[k]={b:b.map((v,i)=>+(v+(i<3?.06:-.06)).toFixed(3)),n,off,mx,me};out.push(B);off+=B.length;console.log(`${k}: ${n.join('x')} = ${np} puntos, ${((Date.now()-t)/1000).toFixed(1)} s`)}
for(const w of ws)w.terminate();fs.writeFileSync(path.join(DAT,'sol.bin'),Buffer.concat(out));fs.writeFileSync(path.join(DAT,'sol.json'),JSON.stringify({ns,salas:info}));console.log((off/1024).toFixed(0)+' KB');
