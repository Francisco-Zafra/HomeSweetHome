// Mover muebles: se arrastran en la maqueta vista desde arriba y la luz de esa sala se recalcula sola.
import {CALIDAD,escena,Equipo,reduce,FOCO} from './luz.js';
export function iniciaEditor(c){const{T,D,$,st,cam,gl,sc,LZ,LD}=c;let sel=-1,arr=null,hist=[],local=c.local,eq=null,E=null,tanda=0,pend=new Set(),corre=null,reloj=0,puede=true,guardando=false;
  const linea=new T.LineLoop(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(12),3)),new T.LineBasicMaterial({color:'#7a2f3d',depthTest:false,toneMapped:false}));linea.renderOrder=20;linea.frustumCulled=false;linea.visible=false;sc.add(linea);
  const ray=new T.Raycaster();const apunta=e=>{const r=gl.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam)};
  const suelo=()=>{const o=ray.ray.origin,d=ray.ray.direction,k=-o.y/d.y;return[o.x+d.x*k,o.z+d.z*k]};
  const caja=i=>{const q=c.contorno(i);return[Math.min(...q.map(v=>v[0])),Math.min(...q.map(v=>v[1])),Math.max(...q.map(v=>v[0])),Math.max(...q.map(v=>v[1]))]};
  const salaDe=(x,z)=>Object.keys(D.rooms).find(k=>c.dentroDe(D.rooms[k].poly,x,z))||(x>16.4?'terraza':null);
  // hueco libre hasta la pared o el mueble mas cercano en cada direccion
  function huecos(i){const b=caja(i),r=[9,9,9,9],O=D.objetos[i];const mira=(x0,z0,x1,z1)=>{if(z1>b[1]+.02&&z0<b[3]-.02){if(x1<=b[0]+.03)r[0]=Math.min(r[0],b[0]-x1);if(x0>=b[2]-.03)r[1]=Math.min(r[1],x0-b[2])}if(x1>b[0]+.02&&x0<b[2]-.02){if(z1<=b[1]+.03)r[2]=Math.min(r[2],b[1]-z1);if(z0>=b[3]-.03)r[3]=Math.min(r[3],z0-b[3])}};
    for(const[a,q,e,f]of D.walls)mira(Math.min(a,e),Math.min(q,f),Math.max(a,e),Math.max(q,f));D.solids.forEach((s,k)=>{if(!O.solidos.includes(k))mira(...s)});return r.map(v=>Math.max(0,Math.round(v*100)))}
  function texto(){const p=$('einfo'),b=document.createElement('b');p.textContent='';if(sel<0){b.textContent='Mover muebles';p.append(b,movil?'Toca un mueble y arrástralo. Con dos dedos mueves la vista.':'Pincha un mueble y arrástralo. Arrastra el suelo para girar la vista.')}else{const h=huecos(sel),t=c.dist[sel];b.textContent=D.objetos[sel].n;p.append(b,t?.[3]?'Quitado':`Hueco libre: izquierda ${h[0]}, derecha ${h[1]}, arriba ${h[2]}, abajo ${h[3]} cm`)}
    for(const k of['eg1','eg2','equita'])$(k).disabled=sel<0;$('equita').textContent=sel>=0&&c.dist[sel]?.[3]?'Volver a poner':'Quitar';$('edes').disabled=!hist.length;$('etodo').disabled=!Object.keys(c.dist).some(k=>D.objetos[k].sala===c.donde());$('ok').textContent=local?'Guardar y salir':'Listo'}
  const movil=c.movil;
  function marco(){linea.visible=st.edita&&sel>=0&&!c.dist[sel]?.[3];if(linea.visible){const a=linea.geometry.attributes.position;c.contorno(sel).forEach((q,i)=>a.setXYZ(i,q[0],.04,q[1]));a.needsUpdate=true}c.pinta()}
  const anota=()=>{hist.push([sel,c.dist[sel]?.slice()]);if(hist.length>60)hist.shift()};
  function pon(i,t){const antes=caja(i),s0=salaDe((antes[0]+antes[2])/2,(antes[1]+antes[3])/2);if(t&&(Math.abs(t[0])>.0005||Math.abs(t[1])>.0005||Math.abs(t[2])>.0005||t[3]))c.dist[i]=t;else delete c.dist[i];c.coloca(i);const b=caja(i),s1=salaDe((b[0]+b[2])/2,(b[1]+b[3])/2);for(const s of[D.objetos[i].sala,s0,s1])if(s)pend.add(s);marco();texto()}
  function suelta(){c.hazRejilla();recuerda();clearTimeout(reloj);reloj=setTimeout(()=>calcula('borrador'),350)}
  // anota en la version de cada sala lo que se ha movido
  function recuerda(){for(const s of D.salas){const k=c.clave(s),q={};for(const i in c.dist)if(D.objetos[i].sala===s)q[D.objetos[i].n]=c.dist[i].map(x=>+(+x||0).toFixed(4));if(Object.keys(q).length)c.V.dist[k]=q;else delete c.V.dist[k]}if(!local)c.guardaV()}
  const barra=v=>{$('avance').style.visibility=v==null?'hidden':'visible';$('avance').firstChild.style.width=(v||0)*100+'%'};
  // ---- luz
  function crea(){return new Equipo(Math.max(1,Math.min(movil?3:10,(navigator.hardwareConcurrency||4)-1)),()=>{const w=new Worker(new URL('luz-worker.js',import.meta.url),{type:'module'});return{envia:m=>w.postMessage(m),alRecibir:f=>{w.onmessage=e=>f(e.data);w.onerror=e=>f({error:e.message||'trabajador'})},cierra:()=>w.terminate()}})}
  const pix=(im,w=im.width,h=im.height)=>{const k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);return x.getImageData(0,0,w,h).data};
  let wasm;
  async function calcula(cal,luces=[st.luz],todas){const yo=++tanda;await corre?.catch(()=>{});if(yo!==tanda||!puede)return false;const salas=[...(todas||pend)];if(!salas.length)return true;
    corre=(async()=>{try{barra(.01);wasm??=await fetch('luz.wasm').then(r=>r.arrayBuffer());eq??=crea();E=escena(D,c.geos,c.dist,c.usaTemas());const tot=salas.length*luces.length;let n=0;
      for(const l of luces){await c.faltaLuz(l);const vec=D.salas.map(s=>{const im=LZ[l][s].e.image,p=im.data||pix(im);return{...reduce(p,im.width,im.height),rg:LD[s][l].rg}});await eq.prepara(wasm.slice(0),E,vec);
        for(const s of salas){if(yo!==tanda)return false;const si=D.salas.indexOf(s),G=c.geos[s],r=await eq.sala(E,si,G.W,G.H,l==='noche',E.hojas[s],CALIDAD[cal],FOCO[s],v=>barra((n+v)/tot));n++;
          const im=(d,w,h)=>{const t=new T.DataTexture(d,w,h,T.RGBAFormat,T.UnsignedByteType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t};LZ[l][s].e.dispose();LZ[l][s].d.dispose();(c.HE[c.clave(s)]??={})[l]=LZ[l][s]={e:im(r.luz,r.w,r.h),d:im(r.dir,r.w>>1,r.h>>1),nuevo:cal};LD[s][l]={rg:r.rg,ex:r.ex,med:r.med};
          await eq.vecina(si,{...reduce(r.luz,r.w,r.h),rg:r.rg});if(l===st.luz){c.ponLuz(l);c.fijaSala(null,true)}}}
      return true}catch(e){console.error(e);puede=false;eq?.cierra();eq=null;c.pista('La luz no se puede recalcular en este navegador; el mueble sí queda movido.');return false}finally{if(yo===tanda)barra(null)}})();return corre}
  const webp=(d,w,h,q)=>new Promise(ok=>{const k=document.createElement('canvas');k.width=w;k.height=h;k.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer,d.byteOffset,d.byteLength),w,h),0,0);k.toBlob(ok,'image/webp',q)});
  const manda=async(f,b)=>{const r=await fetch('api/guardar/'+f,{method:'PUT',body:b});if(!r.ok)throw Error(f)};
  async function mandaLuz(salas){for(const s of salas)for(const l of['dia','noche']){const z=LZ[l][s];if(!z?.nuevo)continue;for(const[t,x,q]of[[z.e,'',.95],[z.d,'_dir',.84]]){const im=t.image;await manda('luz/'+c.clave(s)+'_'+l+x+'.webp',await webp(im.data,im.width,im.height,q))}}for(const s of salas)delete LD[s].copia;await manda('luz.json',luzJson())}
  const luzJson=()=>JSON.stringify(Object.fromEntries(Object.entries(c.LDT).filter(([,v])=>!v.copia)));
  // la colocacion se guarda al momento; la luz buena se termina de calcular mientras se sigue paseando
  async function guarda(){const salas=[...pend];hist=[];if(!salas.length)return;clearTimeout(reloj);guardando=true;try{recuerda();if(local)await manda('versiones.json',JSON.stringify(c.V,null,1));if(puede)c.pista('Muebles guardados. Afinando la luz…');const ok=await calcula('final',[st.luz,st.luz==='dia'?'noche':'dia'],salas);if(st.edita)return;
      if(ok){if(local)await mandaLuz(salas);salas.forEach(s=>pend.delete(s))}if(!puede)c.pista('Los muebles quedan movidos, pero este navegador no puede recalcular la luz.');else if(ok)c.pista(local?'Todo guardado en tu carpeta.':'Los muebles quedan así solo en este navegador.')}catch(e){console.error(e);c.pista('No se ha podido guardar en la carpeta. ¿Sigue abierta la ventana del servidor?')}finally{guardando=false;if(!st.edita){eq?.cierra();eq=null}}}
  addEventListener('beforeunload',e=>{if(guardando&&local)e.preventDefault()});
  function entra(){st.edita=true;document.body.classList.add('edita');const s=c.donde();c.maqueta(true);const P=D.rooms[s]?.poly||[[16.4,-1.2],[19.5,8.1]],x=P.map(p=>p[0]),z=P.map(p=>p[1]),w=Math.max(...x)-Math.min(...x),h=Math.max(...z)-Math.min(...z);Object.assign(c.orb,{a:0,b:.12,x:(Math.max(...x)+Math.min(...x))/2,z:(Math.max(...z)+Math.min(...z))/2,r:Math.max(h+2.2,(w+1.4)/cam.aspect)*1.5+1.2});sel=-1;marco();texto();c.pista('');requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')))}
  function sale(){st.edita=false;document.body.classList.remove('edita');sel=-1;marco();c.maqueta(false);guarda()}
  $('mueve').onclick=entra;$('ok').onclick=sale;$('eg1').onclick=()=>gira(15);$('eg2').onclick=()=>gira(-15);
  function gira(g){if(sel<0)return;anota();const t=(c.dist[sel]||[0,0,0,0]).slice();t[2]=Math.round((t[2]*180/Math.PI+g)/15)*15*Math.PI/180;pon(sel,t);suelta()}
  $('equita').onclick=()=>{if(sel<0)return;anota();const t=(c.dist[sel]||[0,0,0,0]).slice();t[3]=t[3]?0:1;pon(sel,t);suelta()};
  $('edes').onclick=()=>{const h=hist.pop();if(!h)return;sel=h[0];pon(sel,h[1]);suelta()};
  $('etodo').onclick=()=>{for(const k of Object.keys(c.dist)){if(D.objetos[k].sala!==c.donde())continue;sel=+k;anota();pon(sel,null)}sel=-1;marco();texto();suelta()};
  return{baja(e){if(arr)return !!arr;apunta(e);const vis=ray.intersectObjects([...c.mallas,...c.espejos].filter(m=>m.visible&&m.rg.length&&!['pantallaL'].includes(m.id_)),false).filter(q=>q.point.y<2.44);let o=-1;if(vis.length){const v=vis[0].face.a,m=vis[0].object;o=m.rg.find(([,a,n])=>v>=a&&v<a+n)?.[0]??-1;if(D.objetos[o]?.puerta)o=-1;const muro=ray.intersectObjects(c.mallas.filter(m=>m.visible),false).find(q=>q.point.y<2.44);if(muro&&muro.distance<vis[0].distance-.02)o=-1}
      if(o<0){if(sel>=0){sel=-1;marco();texto()}return false}sel=o;const p=suelo(),t=c.dist[o]||[0,0,0,0];arr={id:e.pointerId,p,t:t.slice(),movido:false};gl.style.cursor='move';marco();texto();return true},
    mueve(e){if(!arr||arr.id!==e.pointerId)return false;apunta(e);const p=suelo(),dx=p[0]-arr.p[0],dz=p[1]-arr.p[1];if(!arr.movido){if(Math.hypot(dx,dz)<.03)return true;arr.movido=true;anota()}const t=arr.t.slice();t[0]+=dx;t[1]+=dz;t[0]=Math.round(t[0]*100)/100;t[1]=Math.round(t[1]*100)/100;pon(sel,t);return true},
    sube(e){if(!arr||arr.id!==e.pointerId)return false;const m=arr.movido;arr=null;gl.style.cursor='';if(m)suelta();return true},
    tecla(e){const f={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}[e.key.toLowerCase()];if(e.key==='Escape'){sel=-1;marco();texto()}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$('edes').click()}else if(sel>=0&&f){e.preventDefault();anota();const t=(c.dist[sel]||[0,0,0,0]).slice(),k=e.shiftKey?.1:.01;t[0]+=f[0]*k;t[1]+=f[1]*k;pon(sel,t);suelta()}else if(sel>=0&&e.key.toLowerCase()==='r')gira(e.shiftKey?-15:15);else if(sel>=0&&e.key==='Delete')$('equita').click()},
    ocupado:()=>!!arr,calcula,entra,sale,elige(i){sel=i;marco();texto()},prueba(i,t){sel=i;anota();pon(i,t);suelta()},get corre(){return corre},pend,get guardando(){return guardando},
    luzJson,para(){tanda++;clearTimeout(reloj)},
    // sin servidor no hay luz guardada para lo que se haya movido: se recalcula al abrir
    pendientes(){if(local)return;for(const s of D.salas){const k=c.clave(s),n=JSON.stringify(c.V.dist[k]||{});if(!c.HE[k]&&n!==JSON.stringify(c.V0.dist[k]||{}))pend.add(s)}if(pend.size)calcula('borrador').then(ok=>{if(ok)pend.clear()})}}}
