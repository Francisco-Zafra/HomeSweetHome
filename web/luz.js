// Reparte el calculo de luz de una sala entre varios trabajadores. Lo usan la web y fuente/hornear.mjs.
export const CALIDAD={borrador:{esc:.5,sol:8,M:10,Q:4,ps:2,sg:.6},final:{esc:1,sol:24,M:32,Q:6,ps:3,sg:.14}};
const dec64=t=>{const c=atob(t),u=new Uint8Array(c.length);for(let i=0;i<c.length;i++)u[i]=c.charCodeAt(i);return u.buffer};
// d: posicion de los muebles de este tema dentro de la lista comun
export const abreGeo=(g,d=0)=>{const b=g.b64 instanceof ArrayBuffer?g.b64:dec64(g.b64);return{...g,P:new Uint16Array(b,g.P,g.nv*3),N:new Int8Array(b,g.N,g.nv*3),L:new Uint16Array(b,g.L,g.nv*2),U:new Uint16Array(b,g.U,g.nv*2),b,b64:b,gs:g.gs.map(q=>d?[...q.slice(0,7),q[7].map(([o,a,c])=>[o+d,a,c])]:q)}};
// movimiento de un mueble: [dx,dz,giro en rad,oculto]
export const mueve=(o,t,x,z)=>{const c=Math.cos(t[2]||0),s=Math.sin(t[2]||0),a=x-o.p[0],b=z-o.p[1];return[o.p[0]+t[0]+a*c+b*s,o.p[1]+t[1]-a*s+b*c]};
// escena completa en arrays planos para el trazador
// usa: tema elegido en cada sala (por defecto, estandar)
export function escena(D,geos,dist0,usa={}){const dist={...dist0};D.objetos.forEach((o,i)=>{if(o.con>=0&&dist[o.con])dist[i]=dist[o.con]});// los cajones siguen a su mueble
  let nv=0,nt=0;for(const s of D.salas){nv+=geos[s].nv;for(const g of geos[s].gs)nt+=g[4]/3}
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),L=new Float32Array(nv*2),F=new Int32Array(nt*3),FM=new Int32Array(nt*2),hojas={};let v=0,f=0;
  D.salas.forEach((s,si)=>{const G=geos[s],e=G.hi.map((h,i)=>(h-G.lo[i])/65535);for(let i=0;i<G.nv;i++){for(let k=0;k<3;k++){P[3*(v+i)+k]=G.lo[k]+G.P[3*i+k]*e[k];N[3*(v+i)+k]=G.N[3*i+k]/127}L[2*(v+i)]=G.L[2*i]/65535;L[2*(v+i)+1]=G.L[2*i+1]/65535}
    for(const[mat,v0,n,o,ni,w,,rg]of G.gs){const m=D.mats.indexOf(mat),I=w===2?new Uint16Array(G.b,o,ni):new Uint32Array(G.b,o,ni);
      for(const[ob,a,c]of rg){const t=dist[ob];if(!t)continue;const O=D.objetos[ob],cs=Math.cos(t[2]||0),sn=Math.sin(t[2]||0);for(let i=v+v0+a;i<v+v0+a+c;i++){const q=mueve(O,t,P[3*i],P[3*i+2]);P[3*i]=q[0];P[3*i+2]=q[1];if(t[3])P[3*i+1]=-60;const nx=N[3*i],nz=N[3*i+2];N[3*i]=nx*cs+nz*sn;N[3*i+2]=-nx*sn+nz*cs}}
      for(let i=0;i<ni;i++)F[f*3+i]=I[i]+v0+v;for(let i=0;i<ni/3;i++){FM[2*(f+i)]=m;FM[2*(f+i)+1]=si}f+=ni/3}
    hojas[s]=new Float32Array(G.hojas.length*8);G.hojas.forEach(([a,c],h)=>{const q=[0,0,0,0,0,0];for(let i=a;i<a+c;i++)for(let k=0;k<3;k++){q[k]+=P[3*(v+i)+k]/c;q[3+k]+=N[3*(v+i)+k]}let l=Math.hypot(q[3],q[4],q[5])||1;if(l<c*.2&&FOCO[s]){/* pieza cerrada y diminuta: se ilumina por la cara que mira a la sala */let r=0;for(let i=a;i<a+c;i++)r=Math.max(r,Math.hypot(P[3*(v+i)]-q[0],P[3*(v+i)+1]-q[1],P[3*(v+i)+2]-q[2]));for(let k=0;k<3;k++)q[3+k]=FOCO[s][k]-q[k];l=Math.hypot(q[3],q[4],q[5]);for(let k=0;k<3;k++)q[k]+=q[3+k]/l*(r+.004)}for(let k=0;k<3;k++)q[k]+=.012*q[3+k]/l;hojas[s].set([q[0],q[1],q[2],q[3]/l,q[4]/l,q[5]/l,L[2*(v+a)],L[2*(v+a)+1]],8*h)});v+=G.nv});
  const lu=D.luces.map(l=>[...l.p,l.r,...l.c,l.pw,l.cone,l.day]);for(const k in dist){const O=D.objetos[k],t=dist[k];for(const i of O.luces){const q=mueve(O,t,lu[i][0],lu[i][2]);lu[i][0]=q[0];lu[i][2]=q[1];if(t[3])lu[i][7]=0}}
  for(let i=lu.length-1;i>=0;i--){const[s,t]=D.luzS[i].split('-');if((usa[s]||'estandar')!==(t||'estandar'))lu.splice(i,1)}
  return{P,N,L,F,FM,nt,hojas,mt:new Float32Array(D.mats.flatMap(m=>D.alb[m])),lz:new Float32Array(lu.flat()),nl:lu.length,wn:new Float32Array(D.win.flatMap(w=>[w.n==='x'?0:1,w.c,w.ext,...w.s,...w.y])),nw:D.win.length,ext:['terraza','patio'].map(s=>D.salas.indexOf(s))}}
// trabajadores: crea(i) devuelve {envia(msg,transfer), alRecibir(fn), cierra()}
export class Equipo{constructor(n,crea){this.w=[];for(let i=0;i<n;i++){const w=crea(i);w.cola=[];w.alRecibir(m=>{const r=w.cola.shift();m?.error?r[1](Error(m.error)):r[0](m)});this.w.push(w)}}
  uno(w,m){return new Promise((a,b)=>{w.cola.push([a,b]);w.envia(m)})}
  todos(m){return Promise.all(this.w.map(w=>this.uno(w,m)))}
  // reparte filas en bloques segun van quedando libres
  async filas(H,bl,hace,recoge){let y=0;await Promise.all(this.w.map(async w=>{while(y<H){const a=y,b=y=Math.min(H,y+bl);recoge(a,b,await this.uno(w,hace(a,b)))}}))}
  cierra(){for(const w of this.w)w.cierra()}
  async prepara(wasm,E,vecinas){await this.todos({op:'inicia',wasm,E:{...E,hojas:0},vecinas})}
  async vecina(r,v){await this.todos({op:'vecina',r,v})}
  // calcula una sala. Devuelve {w,h,luz,dir,rg,ex,med}
  async sala(E,si,W,H,noche,hojas,q,foco,av=()=>{}){W=Math.round(W*q.esc);H=Math.round(H*q.esc);const pasos=[1,...Array(q.ps-1).fill(.4),1.1,.6],tot=pasos.reduce((a,b)=>a+b);let hecho=0;const pr=p=>(a,b)=>{hecho+=p*(b-a)/H;av(hecho/tot)};
    await this.todos({op:'sala',r:si,W,H,noche,hojas});const Ed=new Float32Array(W*H*3),Dr=new Float32Array(W*H*3),Ei=new Float32Array(W*H*3),bad=new Uint8Array(W*H);let p=pr(1);
    await this.filas(H,16,(a,b)=>({op:'directa',a,b,sol:q.sol,M:q.M}),(a,b,r)=>{Ed.set(r.Ed,a*W*3);Dr.set(r.Dr,a*W*3);p(a,b)});await this.todos({op:'pon',c:0,d:Ed});
    for(let s=0;s<q.ps;s++){const last=s===q.ps-1;p=pr(last?1.1:.4);const n=new Float32Array(W*H*3);await this.filas(H,16,(a,b)=>({op:'rebote',a,b,s,last,Q:last?q.Q:4}),(a,b,r)=>{n.set(r.E,a*W*3);if(last)for(let i=0,o=a*W*3;i<r.D.length;i++)Dr[o+i]+=r.D[i];if(s===0)bad.set(r.bad,a*W);p(a,b)});Ei.set(n);await this.todos({op:'pon',c:1,d:Ei});if(s===0)await this.todos({op:'pon',c:3,d:bad})}
    await this.todos({op:'pon',c:2,d:Dr});p=pr(.2);const bl=Math.max(64,Math.ceil(H/this.w.length/2));for(const[c,A]of[[0,Ed],[1,Ei],[2,Dr]]){await this.filas(H,bl,(a,b)=>({op:'filtro',c,a,b,sg:q.sg}),(a,b,r)=>{A.set(r.E,a*W*3);p(a,b)})}
    const w=this.w[0];for(const[c,d]of[[0,Ed],[1,Ei],[2,Dr]])await this.uno(w,{op:'pon',c,d});const med=foco?await this.uno(w,{op:'mide',p:foco}):0;const r=await this.uno(w,{op:'acaba'});return{...r,w:W,h:H,med}}}
export const reduce=(px,w,h)=>{const W=w>>1,H=h>>1,d=new Uint8Array(W*H*3);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const s=4*(2*y*w+2*x),o=3*(y*W+x);d[o]=px[s];d[o+1]=px[s+1];d[o+2]=px[s+2]}return{d,w:W,h:H}};
export const FOCO={salon:[15.4,1.35,.7],hall:[10.6,1.3,.75],principal:[14.3,1.3,6.1],dormC:[14.3,1.3,3.6],dormA:[1.5,1.3,2.2],estudio:[4.9,1.3,2.3],bano2:[6.9,1.3,2.4],banoP:[10,1.3,7.2],cocina:[9.4,1.3,3.7],pasillo:[5.5,1.3,.5],terraza:[18.9,1.3,3.5],patio:[2,1.3,6]};
