// Calcula la luz y la guarda en web/data/luz.  npm run luz -- [salon salon-cuento cuento ...] [--dia|--noche] [--borrador]
// Clave: sala (tema estandar), sala-tema, o sala-v1 para las versiones creadas en la web. Un tema suelto vale por todas sus salas.
import fs from 'fs';import path from 'path';import os from 'os';import {Worker} from 'worker_threads';import {fileURLToPath,pathToFileURL} from 'url';import sharp from 'sharp';
import {CALIDAD,abreGeo,escena,Equipo,reduce,FOCO} from '../web/luz.js';
const WEB=path.join(path.dirname(fileURLToPath(import.meta.url)),'../web'),DAT=path.join(WEB,'data'),J=f=>JSON.parse(fs.readFileSync(path.join(DAT,f)));
export async function hornea(claves,{borrador=false,luces=['dia','noche']}={}){const D=J('casa.json'),V=J('versiones.json');let luz={};try{luz=J('luz.json')}catch{}
  if(!claves?.length)claves=[...Object.keys(D.geo),...Object.entries(V.versiones).flatMap(([s,l])=>l.map(v=>s+'-'+v.id))];
  claves=claves.flatMap(k=>k!=='estandar'&&!D.temas.some(t=>t.id===k)?[k]:Object.keys(D.geo).filter(g=>(g.split('-')[1]||'estandar')===k));
  const grupos={};for(const k of claves){const[s,v='estandar']=k.split('-');if(!D.salas.includes(s))throw Error('Sala desconocida: '+s+'. Hay: '+D.salas.join(', '));(grupos[v]??=[]).push(s)}
  for(const v in grupos){if(D.temas.some(t=>t.id===v))await grupo(D,V,luz,v,v,grupos[v],{},{borrador,luces});else for(const s of grupos[v]){const q=V.versiones[s]?.find(q=>q.id===v);if(!q)throw Error('No existe la version '+s+'-'+v);await grupo(D,V,luz,v,q.tema,[s],{[s]:v},{borrador,luces})}}}
const cl=(s,v)=>v==='estandar'?s:s+'-'+v;
async function grupo(D,V,luz,ver,tema,salas,propia,{borrador,luces}){const usa=Object.fromEntries(D.salas.map(s=>[s,[tema,D.temas.find(t=>t.id===tema)?.de,'estandar'].find(t=>t&&D.geo[cl(s,t)])])),clave=s=>cl(s,propia[s]||usa[s]);
  const geos={},dist={};for(const s of D.salas){geos[s]=abreGeo(J('geo/'+cl(s,usa[s])+'.json'),D.des[usa[s]]);const nd=V.dist[clave(s)]||{};for(const k in nd){const i=D.objetos.findIndex(o=>o.sala===s&&(o.t||'estandar')===usa[s]&&o.n===k);if(i>=0)dist[i]=nd[k]}}
  const E=escena(D,geos,dist,usa),wasm=fs.readFileSync(path.join(WEB,'luz.wasm')),n=Math.max(1,Math.min(os.cpus().length,12));
  for(const l of luces){const t0=Date.now(),vec=await Promise.all(D.salas.map(async s=>{const c=luz[clave(s)]?.[l]?clave(s):s,q=luz[c]?.[l],f=path.join(DAT,'luz',c+'_'+l+'.webp');if(!q||!fs.existsSync(f))return null;const{data,info}=await sharp(f).ensureAlpha().raw().toBuffer({resolveWithObject:true});return{...reduce(data,info.width,info.height),rg:q.rg}}));
    const eq=new Equipo(n,()=>{const w=new Worker(new URL('../web/luz-worker.js',import.meta.url));return{envia:m=>w.postMessage(m),alRecibir:f=>w.on('message',f),cierra:()=>w.terminate()}});await eq.prepara(wasm,E,vec);
    // la primera vez, una vuelta rapida para que cada sala reciba la luz de sus vecinas
    const vueltas=vec.filter(Boolean).length<D.salas.length?[CALIDAD.borrador,CALIDAD[borrador?'borrador':'final']]:[CALIDAD[borrador?'borrador':'final']];
    for(const q of vueltas)for(const s of(q===vueltas.at(-1)?salas:D.salas)){const t=Date.now(),si=D.salas.indexOf(s),r=await eq.sala(E,si,geos[s].W,geos[s].H,l==='noche',E.hojas[s],q.esc===1&&l==='dia'?{...q,M:110,sg:.4}:q,FOCO[s]);// la luz del cielo es suave: mas muestras y mas filtro
      await eq.vecina(si,{...reduce(r.luz,r.w,r.h),rg:r.rg});if(q!==vueltas.at(-1))continue;
      const raw=(b,w,h)=>sharp(Buffer.from(b),{raw:{width:w,height:h,channels:4}}).removeAlpha();await raw(r.luz,r.w,r.h).webp({quality:95,effort:4}).toFile(path.join(DAT,'luz',clave(s)+'_'+l+'.webp'));await raw(r.dir,r.w>>1,r.h>>1).webp({quality:84}).toFile(path.join(DAT,'luz',clave(s)+'_'+l+'_dir.webp'));
      (luz[clave(s)]??={})[l]={rg:r.rg,ex:r.ex,med:+r.med.toFixed(4)};fs.writeFileSync(path.join(DAT,'luz.json'),JSON.stringify(luz));console.log(`luz ${l} · ${clave(s)}: ${((Date.now()-t)/1000).toFixed(1)} s`)}
    eq.cierra();console.log(`${ver}: luz ${l} lista en ${((Date.now()-t0)/1000).toFixed(0)} s (${n} hilos)`)}}
if(import.meta.url===pathToFileURL(process.argv[1]).href){const a=process.argv.slice(2);await hornea(a.filter(x=>!x.startsWith('-')),{borrador:a.includes('--borrador'),luces:a.includes('--dia')?['dia']:a.includes('--noche')?['noche']:undefined})}
