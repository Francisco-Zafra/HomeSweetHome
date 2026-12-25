// Trabajador: una instancia del trazador WebAssembly. Vale para navegador (Worker) y Node (worker_threads).
const nodo=typeof process!=='undefined'&&process.versions?.node;const puerto=nodo?(await import('worker_threads')).parentPort:self;
let X,m,W=0,H=0;const U8=()=>new Uint8Array(m.buffer);
const sube=a=>{const p=X.mem(a.byteLength)>>>0;U8().set(new Uint8Array(a.buffer,a.byteOffset,a.byteLength),p);return p};
const lee=(c,a,b,n=3)=>{const p=X.ptr(c)>>>0;return n===1?new Uint8Array(m.buffer,p+a*W,(b-a)*W).slice():new Float32Array(m.buffer,p+a*W*12,(b-a)*W*3).slice()};
const vec=(r,v)=>{if(v)X.vecina(r,sube(v.d),v.w,v.h,v.rg)};
const OP={
 async inicia({wasm,E,vecinas}){const i=await WebAssembly.instantiate(wasm,{});X=(i.instance||i).exports;m=X.memory;X._initialize?.();X.escena(sube(E.P),sube(E.N),sube(E.L),sube(E.F),sube(E.FM),E.nt,sube(E.mt),sube(E.lz),E.nl,sube(E.wn),E.nw,E.ext[0],E.ext[1]);vecinas.forEach((v,r)=>vec(r,v));return{}},
 vecina({r,v}){vec(r,v);return{}},
 sala(o){W=o.W;H=o.H;const p=o.hojas.length?sube(o.hojas):0;const n=X.sala(o.r,W,H,o.noche?1:0,p,o.hojas.length/8);if(p)X.lib(p);return{n}},
 directa({a,b,sol,M}){X.directa(a,b,sol,M);return{Ed:lee(0,a,b),Dr:lee(2,a,b)}},
 rebote({a,b,s,last,Q}){if(last)new Float32Array(m.buffer,(X.ptr(2)>>>0)+a*W*12,(b-a)*W*3).fill(0);X.rebote(a,b,s,last?1:0,Q);return{E:lee(4,a,b),D:last?lee(2,a,b):null,bad:s===0?lee(3,a,b,1):null}},
 filtro({c,a,b,sg}){X.filtro(c,a,b,sg);return{E:lee(4,a,b)}},
 pon({c,d}){U8().set(new Uint8Array(d.buffer,d.byteOffset,d.byteLength),X.ptr(c)>>>0);return{}},
 mide({p}){return X.mide(...p)},
 volumen({pts,soles,N}){const np=pts.length/3,ns=soles.length/3,a=sube(pts),b=sube(soles),o=X.mem(np*ns*24)>>>0,k=X.mem(np)>>>0;X.volumen(a,np,b,ns,N,o,k);const r={v:new Float32Array(m.buffer,o,np*ns*6).slice(),ok:U8().slice(k,k+np)};for(const q of[a,b,o,k])X.lib(q);return r},
 acaba(){const a=X.mem(W*H*4)>>>0,b=X.mem((W>>1)*(H>>1)*4)>>>0,s=X.mem(20)>>>0;X.acaba(a,b,s);const r={luz:U8().slice(a,a+W*H*4),dir:U8().slice(b,b+(W>>1)*(H>>1)*4)};const f=new Float32Array(m.buffer,s,5);r.ex=[f[0],f[1],f[2],f[3]].map(v=>+v.toFixed(4));r.rg=+f[4].toFixed(4);X.lib(a);X.lib(b);X.lib(s);return r}};
const trata=async d=>{try{puerto.postMessage(await OP[d.op](d))}catch(e){puerto.postMessage({error:String(e?.message||e)})}};
let cad=Promise.resolve();const llega=d=>{cad=cad.then(()=>trata(d))};if(nodo)puerto.on('message',llega);else self.onmessage=e=>llega(e.data);
