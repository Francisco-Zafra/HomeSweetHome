// Recorrido 3D de la vivienda. La luz esta precalculada por sala (data/luz) y aqui solo se dibuja.
import * as T from 'three';
import {abreGeo,mueve,FOCO} from './luz.js';
import {iniciaMedidas} from './medir.js';
import {iniciaInterfaz} from './interfaz.js';
import {iniciaSol,SOLFRAG} from './sol.js';
import {ESTACIONES,salidaPuesta,textoHora,sol as posSol} from './cielo.js';
const $=i=>document.getElementById(i),SM=Math.min(1,matchMedia('(prefers-reduced-motion:reduce)').matches?1:0);
const SUELOS=[['miel','Roble Miel'],['natur','Roble Natur'],['lijado','Roble Lijado']];
const GC=.05,GX0=-.6,GZ0=-1.9,GW=412,GH=208;
const st={suelo:'natur',luz:'dia',est:'verano',hora:10,lamp:'auto',tele:'piedra',usa:null,maqueta:false,edita:false};
const movil=matchMedia('(pointer:coarse)').matches||/Quest|OculusBrowser|Pico|Wolvic/i.test(navigator.userAgent);let VR,gafas=false;// gafas: materiales con sombras mas ligeras mientras dura el modo VR (vr.js)
const cuadro=f=>VR?.activa?rd.xr.getSession().requestAnimationFrame(f):requestAnimationFrame(f);
const rd=new T.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'});
// curva suave: conserva los medios y dobla las altas luces sin quemar ni virar el color
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`
vec3 cv(vec3 x){return mix(x,.42+.55*(1.-exp(-(x-.42)/.55)),step(.42,x));}
vec3 CustomToneMapping( vec3 color ) { color*=toneMappingExposure; float l=max(dot(color,vec3(.2126,.7152,.0722)),1e-4); vec3 a=color*(cv(vec3(l)).x/l), b=cv(color); return clamp(mix(b,a,.35),0.,1.); }`);
rd.toneMapping=T.CustomToneMapping;rd.setClearColor(0xe4ddd0);
const sc=new T.Scene(),cam=new T.PerspectiveCamera(66,1,.05,12000);cam.rotation.order='YXZ';
let sucio=3;const pinta=()=>{sucio=Math.max(sucio,3)};
// ---------- carga con progreso real
let bajado=0,total=18e6;
async function baja(u){const r=await fetch(u);if(!r.ok)throw Error(u);const rr=r.body.getReader(),c=[];for(;;){const{done,value}=await rr.read();if(done)break;c.push(value);bajado+=value.length;if($('cb'))$('cb').style.setProperty('--p',Math.min(.97,bajado/total))}return new Blob(c)}
const NEGRO=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);NEGRO.needsUpdate=true;let SO;const TX={};function tex(n,srgb=true){const k=n;if(TX[k])return TX[k];const t=new T.Texture();t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=Math.min(8,rd.capabilities.getMaxAnisotropy());t.listo=new Promise((ok,no)=>{const im=new Image();im.onload=()=>{t.image=im;t.needsUpdate=true;pinta();ok()};im.onerror=no;im.src='tex/'+n+'.jpg'});return TX[k]=t}
const texDatos=im=>{const t=new T.Texture(im);t.flipY=false;t.colorSpace=T.NoColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t};
async function datoTex(n){const b=await baja('data/'+n+'.webp'),url=URL.createObjectURL(b),im=new Image();im.src=url;await im.decode();return texDatos(im)}
// ---------- material: irradiancia precalculada + direccion dominante + reflejo de la propia habitacion
// uCampo: exposicion y balance de blancos de cada punto de la casa, continuos de una sala a otra a traves de las puertas
const uTer={value:new T.Vector3(1,1,1)};const uni={uWB:{value:new T.Vector3(1,1,1)},uCampo:{value:null},uA:{value:.6},uTer};let LZ={dia:{},noche:{}},LD={};
const refl=T.ShaderChunk.envmap_physical_pars_fragment.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );',`reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
 { vec3 rv=reflectVec+vec3(1e-5); vec3 a=(uMax-vWP)/rv,b=(uMin-vWP)/rv; vec3 m=max(a,b); float k=min(min(m.x,m.y),m.z); reflectVec=normalize(vWP+rv*max(k,0.)-uProbe); }`);
function mat(id,room,D){const d=D.M[id],m=new T.MeshStandardMaterial({color:d.col||'#ffffff',roughness:d.rough??.8,metalness:d.metal||0,side:d.two?T.DoubleSide:T.FrontSide,envMapIntensity:1});
  if(d.glass){const g=new T.MeshBasicMaterial({color:'#dfeae6',transparent:true,opacity:.10,depthWrite:false});return g}
  const nm=d.floor?'suelo_'+st.suelo:d.tex;if(nm)m.map=tex(nm);
  if(d.n){m.normalMap=tex(d.n,false);const s=d.ns??.5;m.normalScale.set(s,s);if(d.nsz===0)m.normalMap=null}
  if(id==='pantallaL')m.color.multiplyScalar(.7);if(d.scr){m.emissiveMap=m.map;m.color.set('#333')}m.lightMap=LZ.dia[room].e;m.lightMap.channel=1;m.userData={id,room,d};if(gafas)m.defines.GAFAS='';
  const P=D.rooms[room]?.poly,b=P?[Math.min(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[0])),Math.max(...P.map(p=>p[1]))]:[16.4,-1.2,60,8.1];
  const u={uMin:{value:new T.Vector3(b[0]-.02,-.02,b[1]-.02)},uMax:{value:new T.Vector3(b[2]+.02,room in D.rooms?2.52:12,b[3]+.02)},uProbe:{value:new T.Vector3(...sonda(room))},uNs:{value:d.nsz&&d.s?d.s[0]/d.nsz:1},uRng:{value:4},uDir:{value:null},uExt:{value:room==='terraza'||room==='patio'?1:0},uLmN:{value:NEGRO},uDirN:{value:NEGRO},uRngN:{value:0},uLamp:{value:0},uMedC:{value:1},uVa:{value:null},uVb:{value:null},uVlo:{value:null},uVhi:{value:null},...(room==='cocina'?{uHall:hallCoc}:{})};{const v=SO.volumen(room==='patio'?'terraza':room);u.uVa.value=v.a;u.uVb.value=v.b;u.uVlo.value=v.lo;u.uVhi.value=v.hi}m.userData.u=u;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,uni,SO.uni,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP,vNW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=position;vNW=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP,vNW;uniform vec3 uMin,uMax,uProbe,uWB,uTer;uniform sampler2D uDir,uCampo;uniform float uRng,uA,uExt;\n'+SOLFRAG)
     .replace('#include <envmap_physical_pars_fragment>',refl)
     .replace('#include <lights_fragment_maps>',`
      vec3 lm=texture2D(lightMap,vLightMapUv).rgb; lm=lm*lm*lm*uRng; float cz=dot(lm,vec3(.3,.59,.11)); lm*=uCie;
      vec3 cp=texture2D(uCampo,(vWP.xz+normalize(vNW).xz*.07-vec2(${GX0},${GZ0}))/vec2(${(GW*GC).toFixed(3)},${(GH*GC).toFixed(3)})).rgb;
      vec3 kk=(uExt>.5?uTer:exp(uA*cp))*uWB;
      vec3 dd=(texture2D(uDir,vLightMapUv).xyz*2.-1.)*dot(lm,vec3(.33));
      float lamp=uRngN>0.?max(uLamp,uHall*enHall(vWP)):0.;
      if(lamp>0.){vec3 l2=texture2D(uLmN,vLightMapUv).rgb; l2=l2*l2*l2*uRngN*lamp; lm+=l2; dd+=(texture2D(uDirN,vLightMapUv).xyz*2.-1.)*dot(l2,vec3(.33));}
      vec3 nW=normalize(gl_FrontFacing?vNW:-vNW); vec3 pv=clamp((vWP-uVlo)/(uVhi-uVlo),0.,1.).xzy;
      if(uSolC.x>0.){vec3 a0=texture(uVa,pv).rgb,a1=texture(uVb,pv).rgb; vec3 rb=a0*max(0.,1.+2.*dot(a1,nW))*clamp(pow(cz/uMedC+.02,.30),.42,1.2); lm+=rb; dd+=a1*dot(rb,vec3(.33));}
      dd/=dot(lm,vec3(.33))+1e-5; float oc=clamp(dot(lm,vec3(.33))*(uExt>.5?.6:exp(cp.g)*.95),0.,1.); lm*=kk;
      float dl=length(dd); vec3 dv=normalize((viewMatrix*vec4(dd+1e-5,0.)).xyz);
      float ng=dot(nonPerturbedNormal,dv), np=dot(geometryNormal,dv);
      float fl=mix(1.,clamp((max(np,0.)+.35)/(max(ng,0.)+.35),.35,1.8),smoothstep(.1,.75,dl));
      if(uSolC.x>0.){float nl=dot(nW,uSolD); if(nl>.004){float sh=solEn(vWP,nW,nl); if(sh>0.){IncidentLight solL; solL.direction=normalize((viewMatrix*vec4(uSolD,0.)).xyz); solL.color=uSolC*kk*sh*.86*smoothstep(.004,.06,nl); solL.visible=true; RE_Direct(solL,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}}}
      irradiance+=lm*fl;
      #if defined(USE_ENVMAP) && defined(RE_IndirectSpecular)
       radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*mix(.25,1.,oc)*kk;
      #endif`)};
  m.customProgramCacheKey=()=>'casa';return m}
const sonda=room=>FOCO[room];
// ---------- montaje
let D,mallas=[],espejos=[],tapa;let dist={};
// ---------- versiones: cada sala tiene las de los temas (estandar, cuento...) y las que se creen en la web
// V: {versiones:{salon:[{id:'v1',n,tema}]}, dist:{'salon-v1':{Puf:[dx,dz,giro,quitado]}}, temas:[{id,n,usa}]}   LDT: datos de luz por clave
// LIBRE: copia privada sin servidor (la pagina define CASA_LIBRE): se edita y se guarda en ese navegador
const LIBRE=!!window.CASA_LIBRE;let V,V0,LDT,local=false;const cl=(s,v)=>v==='estandar'?s:s+'-'+v,geosC={},geos={},puesta={},HE={};
const versiones=s=>[...D.temas.filter(t=>D.geo[cl(s,t.id)]).map(t=>({...t,tema:t.id})),...(V.versiones[s]||[])];
const ver=s=>versiones(s).find(v=>v.id===st.usa[s])||versiones(s)[0],clave=s=>cl(s,ver(s).id),temaDe=s=>ver(s).tema,base=s=>cl(s,temaDe(s));
const usaTemas=()=>Object.fromEntries(D.salas.map(s=>[s,temaDe(s)]));
async function traeGeo(k,t){return geosC[k]??=abreGeo(JSON.parse(await(await baja('data/geo/'+k+'.json')).text()),D.des[t])}
async function traeLuz(s,n){const k=clave(s);if(HE[k]?.[n])return HE[k][n];const f=LDT[k]?.[n]&&!LDT[k].copia?k:base(s);const[e,d]=await Promise.all([datoTex('luz/'+f+'_'+n),datoTex('luz/'+f+'_'+n+'_dir')]);return{e,d}}
async function faltaLuz(n,ss=D.salas){await Promise.all(ss.filter(q=>!LZ[n][q]).map(async q=>{LZ[n][q]=await traeLuz(q,n)}))}
// pone el sol, el cielo y las lamparas para la estacion y la hora elegidas
async function luz(ya){SO.pon(st.est,st.hora,st.lamp);const L=lampDe('hall');st.luz=SO.est.lamp>.5?'noche':'dia';if(ya)return;await faltaLuz('dia');if(SO.est.lamp>0)await faltaLuz('noche');else if(L>0){await faltaLuz('noche',['hall','pasillo']);if(listo&&D.salas.some(q=>!LZ.noche[q]))faltaLuz('noche').then(ponLuz)}if(LD.terraza)ponLuz();mira();marcaHora()}
const sueltaLuz=(s,k)=>{for(const n of['dia','noche']){const z=LZ[n][s];if(z&&HE[k]?.[n]!==z){z.e.dispose();z.d.dispose()}delete LZ[n][s]}};
// coloca en cada sala la version elegida en st.usa; solo rehace las que cambian
async function viste(salas=D.salas){const cam=salas.filter(s=>puesta[s]!==clave(s));if(!cam.length)return;const G={},Z={},n='dia',lam=SO.est.lamp>0||listo;
  await Promise.all(cam.map(async s=>{G[s]=await traeGeo(base(s),temaDe(s));Z[s]=await traeLuz(s,n);if(lam)Z[s].n=await traeLuz(s,'noche')}));
  for(const s of cam){sueltaLuz(s,puesta[s]);LZ[n][s]=Z[s];if(Z[s].n)LZ.noche[s]=Z[s].n;const k=clave(s);if(!LDT[k])LDT[k]={...structuredClone(LDT[base(s)]),copia:1};LD[s]=LDT[k]}
  const nuevas=cam.map(s=>[s,geos[s]===G[s]?null:mallasDe(s,G[s])]);await Promise.all(Object.values(TX).map(t=>t.listo));
  for(const[s,l]of nuevas){if(l){for(const L of[mallas,espejos])for(let i=L.length-1;i>=0;i--)if(L[i].room===s){const m=L[i];L.splice(i,1);sc.remove(m);m.geometry.dispose();m.material.dispose();m.tira?.()}
      for(const m of l){sc.add(m);(m.tira?espejos:mallas).push(m);if(st.maqueta&&(m.id_==='foco'||s==='patio'))m.visible=false}geos[s]=G[s]}
    for(const i in abierta)if(D.objetos[i].sala===s){delete abierta[i];delete ab[i]}puesta[s]=clave(s);const t=temaDe(s),nd=V.dist[clave(s)]||{};D.solS.forEach((q,i)=>{const[a,b='estandar']=q.split('-');if(a===s)D.solids[i]=b===t?D.solids0[i].slice():[0,-90,0,-90]});
    D.objetos.forEach((o,i)=>{if(o.sala!==s)return;const mio=(o.t||'estandar')===t,q=mio&&nd[o.n];if(q){dist[i]=q.slice();coloca(i)}else if(dist[i]){delete dist[i];if(mio)coloca(i)}})}
  for(const s of cam)if(sondas[s]){sondas[s].rt?.dispose();delete sondas[s]}ponTele();hazRejilla();ME?.limpia();botonAbre();SO.sombras();ponLuz()}
const hallCoc={value:0};// a la cocina solo le llega un poco de la luz de la entrada
function ponLuz(){const N=st.luz==='noche';SO.uni.uHall.value=st.lamp==='auto'?lampDe('hall'):0;hallCoc.value=SO.uni.uHall.value*.14;for(const m of mallas)if(m.material.lightMap){const q=lampDe(m.room);m.material.userData.u.uLamp.value=LZ.noche[m.room]?q:0;const M=m.material,u=M.userData.u,z=LZ.dia[m.room],w=LZ.noche[m.room],L=LD[m.room];if(!z)continue;M.lightMap=z.e;z.e.channel=1;u.uDir.value=z.d;u.uRng.value=L.dia.rg;u.uMedC.value=L.dia.ex[0];if(w&&(q>0||SO.uni.uHall.value>0)){u.uLmN.value=w.e;u.uDirN.value=w.d;u.uRngN.value=L.noche.rg}const d=M.userData.d,c=N||q>.3&&st.lamp==='auto'?d.emN:d.emD||(m.id_==='pantallaL'?[1,.86,.68]:0);M.emissive.setRGB(...(c||[0,0,0]));M.userData.em=c?[N?d.eN:d.eD||.5]:null;M.emissiveIntensity=0}
  hazCampo();for(const k in sondas)sondas[k].mal=true;pinta()}
function mallasDe(room,G){const l=[],s=G.hi.map((h,i)=>(h-G.lo[i])/65535);
  for(const[id,v,nv,o,ni,w,[ux,uy,sx,sy],rg]of G.gs){const p=new Float32Array(nv*3),n=new Int8Array(nv*4),u=new Float32Array(nv*2);
    for(let i=0;i<nv;i++){for(let k=0;k<3;k++){p[3*i+k]=G.lo[k]+G.P[3*(v+i)+k]*s[k];n[4*i+k]=G.N[3*(v+i)+k]}u[2*i]=ux+G.U[2*(v+i)]*sx/65535;u[2*i+1]=uy+G.U[2*(v+i)+1]*sy/65535}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,4,true));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setAttribute('uv1',new T.BufferAttribute(G.L.slice(v*2,(v+nv)*2),2,true));
    g.setIndex(new T.BufferAttribute(w===2?new Uint16Array(G.b,o,ni).slice():new Uint32Array(G.b,o,ni).slice(),1));g.computeBoundingSphere();
    const m=D.M[id].mirror?espejo(g,room):new T.Mesh(g,mat(id,room,D));m.room=room;m.id_=id;m.rg=rg;m.matrixAutoUpdate=false;if(D.M[id].glass)m.renderOrder=5;l.push(m)}
  return l}
function decorado(){
  // tapa de muros, solo en la maqueta
  const out=[[-.33,-.3],[11.05,-.3],[11.05,-1.65],[18.4,-1.65],[18.4,2.7],[16.43,2.7],[16.43,8.3],[7.4,8.3],[7.4,4.31],[-.33,4.31]],sh=new T.Shape(out.map(p=>new T.Vector2(p[0],-p[1])));
  for(const k in D.rooms)sh.holes.push(new T.Path(D.rooms[k].poly.map(p=>new T.Vector2(p[0],-p[1]))));
  const tg=new T.ShapeGeometry(sh);tg.rotateX(-Math.PI/2);tg.translate(0,2.449,0);tapa=new T.Mesh(tg,new T.MeshBasicMaterial({color:'#5b544c',toneMapped:false}));tapa.visible=false;sc.add(tapa);}
// ---------- espejos planos (solo se calculan si se ven)
function espejo(g,room){const n=new T.Vector3(),c=new T.Vector3(),fija=()=>{n.fromBufferAttribute(g.attributes.normal,0).normalize();c.copy(g.boundingSphere.center)};fija();const rt=new T.WebGLRenderTarget(512,768,{samples:movil?0:4,type:T.HalfFloatType}),mx=new T.Matrix4(),vc=new T.PerspectiveCamera();
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{t:{value:rt.texture},m:{value:mx}},vertexShader:'uniform mat4 m;varying vec4 u;void main(){u=m*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D t;varying vec4 u;void main(){gl_FragColor=vec4(texture2DProj(t,u).rgb*.93,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
  m.fija=fija;m.n=n;m.c=c;m.ojos=null;m.tira=()=>{rt.dispose();m.ojos?.forEach(o=>o.rt.dispose())};let dentro=false;
  // en VR vr.js calcula antes un reflejo por ojo y aqui solo se elige el que toca
  m.onBeforeRender=(r,s,k)=>{if(dentro||st.maqueta)return;if(VR?.activa){const i=r.xr.enabled?r.xr.getCamera().cameras.indexOf(k):-1,o=m.ojos?.[i],U=m.material.uniforms;if(o){U.t.value=o.rt.texture;U.m.value=o.mx;m.material.uniformsNeedUpdate=true}return}if(!r.getRenderTarget()){m.material.uniforms.t.value=rt.texture;m.material.uniforms.m.value=mx;m.refleja(r,s,k,rt,mx)}};
  m.refleja=(r,s,k,rt,mx)=>{const cp=new T.Vector3().setFromMatrixPosition(k.matrixWorld),kq=new T.Quaternion().setFromRotationMatrix(k.matrixWorld),v=c.clone().sub(cp);if(v.dot(n)>0||v.length()>9)return false;
    const e=new T.Vector3(0,0,-1).applyQuaternion(kq).add(cp),pr=p=>p.clone().addScaledVector(n,-2*p.clone().sub(c).dot(n));vc.position.copy(pr(cp));vc.up.copy(new T.Vector3(0,1,0).applyQuaternion(kq).reflect(n));vc.lookAt(pr(e));vc.near=k.near;vc.far=k.far;vc.updateMatrixWorld();vc.projectionMatrix.copy(k.projectionMatrix);vc.projectionMatrix.elements[8]*=-1;
    mx.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    const pl=new T.Plane().setFromNormalAndCoplanarPoint(n,c).applyMatrix4(vc.matrixWorldInverse),cl=new T.Vector4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant),pm=vc.projectionMatrix,q=new T.Vector4((Math.sign(cl.x)+pm.elements[8])/pm.elements[0],(Math.sign(cl.y)+pm.elements[9])/pm.elements[5],-1,(1+pm.elements[10])/pm.elements[14]);cl.multiplyScalar(2/cl.dot(q));pm.elements[2]=cl.x;pm.elements[6]=cl.y;pm.elements[10]=cl.z+1-.003;pm.elements[14]=cl.w;
    dentro=true;m.visible=false;const t0=r.getRenderTarget(),xr=r.xr.enabled;r.xr.enabled=false;r.setRenderTarget(rt);r.clear();r.render(s,vc);r.setRenderTarget(t0);r.xr.enabled=xr;m.visible=true;dentro=false;return true};return m}
// ---------- muebles: cada uno es un tramo de vertices que se desplaza y gira. dist[i]=[dx,dz,giro,quitado]
// puertas y cajones: ab[i] va de 0 (cerrado) a 1 (abierto). Un cajon con dueno (con) sigue a su mueble
const ab={};const donde=i=>{const O=D.objetos[i],f=ab[i]||0;if(!O.puerta)return dist[i]||[0,0,0,0];if(!O.cajon)return[0,0,O.puerta*f,0];const m=dist[O.con]||[0,0,0,0],c=Math.cos(m[2]),s=Math.sin(m[2]),[x,z]=O.cajon;return[m[0]+(x*c+z*s)*f,m[1]+(-x*s+z*c)*f,m[2],m[3]]};
function coloca(i,tt,rapido){const O=D.objetos[i],t=tt||donde(i),c=Math.cos(t[2]),s=Math.sin(t[2]);for(const m of[...mallas,...espejos]){let hay=false;for(const[o,a,n]of m.rg){if(o!==i)continue;hay=true;const P=m.geometry.attributes.position,N=m.geometry.attributes.normal;m.b0??={};const b=m.b0[a]??={p:P.array.slice(a*3,(a+n)*3),n:N.array.slice(a*4,(a+n)*4)};
     for(let k=0;k<n;k++){const q=mueve(O,t,b.p[3*k],b.p[3*k+2]);P.array[3*(a+k)]=q[0];P.array[3*(a+k)+1]=t[3]?-60:b.p[3*k+1];P.array[3*(a+k)+2]=q[1];const x=b.n[4*k],z=b.n[4*k+2];N.array[4*(a+k)]=Math.round(x*c+z*s);N.array[4*(a+k)+2]=Math.round(-x*s+z*c)}P.needsUpdate=N.needsUpdate=true}
    if(hay&&!rapido){m.geometry.computeBoundingSphere();m.fija?.()}}
  if(rapido)return;if(!tt)D.objetos.forEach((o,j)=>{if(o.con===i)coloca(j)});somMal=true;for(const k of O.solidos){const b=D.solids0[k];if(t[3]){D.solids[k]=[0,-90,0,-90];continue}const q=[[0,1],[2,1],[0,3],[2,3]].map(([x,z])=>mueve(O,t,b[x],b[z]));D.solids[k]=[Math.min(...q.map(v=>v[0])),Math.min(...q.map(v=>v[1])),Math.max(...q.map(v=>v[0])),Math.max(...q.map(v=>v[1]))]}pinta()}
const contorno=i=>{const O=D.objetos[i],t=dist[i]||[0,0,0,0],b=O.cb;return[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]].map(([x,z])=>mueve(O,t,x,z))};
// ---------- sondas de reflejo por habitacion
const sondas={};let pm;
function capturaSonda(room){const s=sondas[room]??={};s.mal=false;pm??=new T.PMREMGenerator(rd);const rt=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType}),cc=new T.CubeCamera(.05,12000,rt);cc.position.set(...sonda(room));
  const wb=uni.uWB.value.clone();uni.uWB.value.set(1,1,1);const ka=uni.uA.value;uni.uA.value=0;const kt=uTer.value.clone();uTer.value.set(1,1,1);const vis=tapa.visible;tapa.visible=false;SO.cielo.position.copy(cc.position);const uv=SO.ub.uV.value;SO.ub.uV.value=SO.ojo;cc.update(rd,sc);tapa.visible=vis;SO.ub.uV.value=uv;
  const t=pm.fromCubemap(rt.texture);rt.dispose();s.rt?.dispose();s.rt=t;for(const m of mallas)if(m.room===room&&m.material.lightMap){const nuevo=!m.material.envMap;m.material.envMap=t.texture;if(nuevo)m.material.needsUpdate=true}uni.uWB.value.copy(wb);uni.uA.value=ka;uTer.value.copy(kt);pinta()}
// ---------- estado del visitante
const yo={x:12.6,z:.98,yaw:-1.5,pitch:-.05,vx:0,vz:0,meta:null};const ALT=1.58,RAD=.17;let sala='salon';
const dentroDe=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[d,e]=P[j];if(b>z!==e>z&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c};
function dondeEstoy(x,z){for(const k in D.rooms)if(dentroDe(D.rooms[k].poly,x,z))return k;if((x>16.43&&z>2.7&&z<8.1)||(x>18.4&&z>-1.2))return'terraza';return null}
function choca(x,z){for(let it=0;it<3;it++){for(const[a,b,c,d]of D.walls){const dx=c-a,dz=d-b,k=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz))),ex=x-a-k*dx,ez=z-b-k*dz,l=Math.hypot(ex,ez);if(l<RAD&&l>1e-6){x+=ex/l*(RAD-l);z+=ez/l*(RAD-l)}}
    for(const[a,b,c,d]of D.solids){const qx=Math.max(a,Math.min(c,x)),qz=Math.max(b,Math.min(d,z)),ex=x-qx,ez=z-qz,l=Math.hypot(ex,ez),r=RAD*.8;if(l>1e-6){if(l<r){x+=ex/l*(r-l);z+=ez/l*(r-l)}}else{const o=[x-a,c-x,z-b,d-z],m=Math.min(...o),i=o.indexOf(m);if(i==0)x=a-r;else if(i==1)x=c+r;else if(i==2)z=b-r;else z=d+r}}}return[x,z]}
// ruta por rejilla para caminar tocando el suelo
let rej;const PASO=.1,RX=-.5,RZ=-1.7,RW=202,RH=100;
function hazRejilla(){rej=new Uint8Array(RW*RH);for(let j=0;j<RH;j++)for(let i=0;i<RW;i++){const x=RX+i*PASO,z=RZ+j*PASO;let ok=1;for(const[a,b,c,d]of D.walls){const dx=c-a,dz=d-b,k=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));if(Math.hypot(x-a-k*dx,z-b-k*dz)<RAD+.02){ok=0;break}}if(ok)for(const[a,b,c,d]of D.solids)if(x>a-.15&&x<c+.15&&z>b-.15&&z<d+.15){ok=0;break}
    if(ok&&!dondeEstoy(x,z)&&!D.O.some(o=>o.y[0]<.01&&(o.ax==='x'?x>o.a[0]-.05&&x<o.a[1]+.05&&z>o.s[0]&&z<o.s[1]:z>o.a[0]-.05&&z<o.a[1]+.05&&x>o.s[0]&&x<o.s[1])))ok=0;rej[j*RW+i]=ok}}
const cel=(x,z)=>{const i=Math.round((x-RX)/PASO),j=Math.round((z-RZ)/PASO);let b=-1,bd=99;for(let r=0;r<9&&b<0;r++)for(let q=-r;q<=r;q++)for(let p=-r;p<=r;p++){const u=i+p,v=j+q;if(u<0||v<0||u>=RW||v>=RH||!rej[v*RW+u])continue;const d=p*p+q*q;if(d<bd){bd=d;b=v*RW+u}}return b};
function ruta(x,z){const a=cel(yo.x,yo.z),b=cel(x,z);if(a<0||b<0)return null;const pr=new Int32Array(RW*RH).fill(-1),co=new Float32Array(RW*RH).fill(1e9),q=[[0,b]];co[b]=0;pr[b]=b;while(q.length){let m=0;for(let i=1;i<q.length;i++)if(q[i][0]<q[m][0])m=i;const[,c]=q.splice(m,1)[0];if(c===a)break;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const n=c+dx+dz*RW;if(!rej[n]||(dx&&dz&&(!rej[c+dx]||!rej[c+dz*RW])))continue;const w=co[c]+(dx&&dz?1.414:1);if(w<co[n]){co[n]=w;pr[n]=c;q.push([w+Math.hypot(n%RW-a%RW,(n/RW|0)-(a/RW|0)),n])}}}
  if(pr[a]<0)return null;const r=[];let c=a;while(c!==b){c=pr[c];r.push([RX+c%RW*PASO,RZ+(c/RW|0)*PASO])}return r}
const PUNTOS={salon:[12.6,.98,-1.5],hall:[11.3,2.2,.2],cocina:[9.75,2.0,2.95],principal:[12.85,5.45,-2.2],dormC:[12.35,2.98,-2.05],dormA:[2.35,.5,2.7],estudio:[5.5,1.5,2.3],bano2:[6.65,1.4,-2.95],banoP:[11.15,6.96,1.2],pasillo:[7.1,.5,1.57],terraza:[17.2,3.3,-2.45]};
const NOM={terraza:'Terraza'};
let fundT;function ve(k){const p=PUNTOS[k];if(!p)return;$('fund').style.opacity=1;clearTimeout(fundT);fundT=setTimeout(()=>{if(st.maqueta)maqueta(false,true);[yo.x,yo.z,yo.yaw]=p;yo.pitch=-.09;yo.meta=null;fijaSala(k,true);pinta();setTimeout(()=>$('fund').style.opacity=0,60)},SM?0:230)}
// ---------- exposicion que se adapta, como el ojo
let ex=1,exM=1;const wbM=new T.Vector3(1,1,1);
const lumi=c=>.3*c[0]+.59*c[1]+.11*c[2];
// la entrada y el pasillo no tienen ventanas: en automatico, su luz va siempre encendida
const lampDe=k=>st.lamp==='auto'&&(k==='hall'||k==='pasillo')?Math.max(.55,SO.est.lamp):SO.est.lamp;
// cuanta luz hay en la sala ahora: cielo + rebote del sol + lamparas
function mezcla(k){const a=LD[k].dia,b=LD[k].noche||a,q=lampDe(k),C=SO.est.cielo,m=SO.media(k),e=[0,1,2].map(i=>a.ex[i+1]*C[i]+m[i]*.8+q*b.ex[i+1]),mn=q*b.med,med=a.med*lumi(C)+lumi(m)*.5+mn;return{e,med,ref:a.med,l:mn/(med+1e-6)}}
function expo(k){const z=mezcla(k),N=z.l,X=(a,b)=>a+(b-a)*N,l=lumi(z.e),f=X(k==='dormC'?.35:.80,.55),te=k==='terraza',med=Math.max(z.med,te?.02:.0009);return{e:X(te?.34:.48,te?.16:.235)/med*Math.pow(med/(te?.5:.06),(te?.13:.34)*(1-N)),w:z.e.map((c,i)=>Math.pow(l/c,f)*X([1.035,1,.925][i],[1.03,1,.93][i]))}}
const lg=k=>{const x=expo(k);return x.w.map(w=>Math.log(w*x.e))};
// rejilla de 5 cm: cada sala tira hacia su exposicion y las puertas dejan que se mezclen poco a poco; los muros no
let celda,campo;function hazCampo(){const n=GW*GH;if(!celda){celda=new Int8Array(n).fill(-1);const ks=Object.keys(D.rooms);for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=GX0+(i+.5)*GC,z=GZ0+(j+.5)*GC;let c=ks.findIndex(k=>dentroDe(D.rooms[k].poly,x,z));if(c<0&&D.O.some(o=>/^do/.test(o.t)&&(o.ax==='x'?x>o.a[0]-.01&&x<o.a[1]+.01&&z>o.s[0]&&z<o.s[1]:z>o.a[0]-.01&&z<o.a[1]+.01&&x>o.s[0]&&x<o.s[1])))c=100;celda[j*GW+i]=c}}
  const v=Object.keys(D.rooms).map(lg),K=1/(15*15);campo=[0,1,2].map(ch=>{const u=new Float32Array(n);for(let i=0;i<n;i++)if(celda[i]>=0)u[i]=celda[i]===100?-1e3:v[celda[i]][ch];for(let i=0;i<n;i++)if(u[i]===-1e3){let a=0,c=0;for(let r=1;r<9&&!c;r++)for(const d of[-r,r,-r*GW,r*GW])if(celda[i+d]>=0&&celda[i+d]<100){a+=v[celda[i+d]][ch];c++}u[i]=a/(c||1)}
    for(let it=0;it<140;it++)for(let par=0;par<2;par++)for(let j=1;j<GH-1;j++)for(let i=1+((j+par)&1);i<GW-1;i+=2){const q=j*GW+i,c=celda[q];if(c<0)continue;let a=0,m=0;if(celda[q-1]>=0){a+=u[q-1];m++}if(celda[q+1]>=0){a+=u[q+1];m++}if(celda[q-GW]>=0){a+=u[q-GW];m++}if(celda[q+GW]>=0){a+=u[q+GW];m++}const k=c<100?K:0,t=(a+(c<100?k*v[c][ch]:0))/(m+k||1);u[q]+=1.75*(t-u[q])}
    // rellena los muros con lo que tienen al lado
    const ok=Uint8Array.from(celda,c=>c>=0?1:0);for(let it=0;it<9;it++){const nv=[];for(let q=GW+1;q<n-GW-1;q++)if(!ok[q]){let a=0,m=0;for(const d of[-1,1,-GW,GW])if(ok[q+d]){a+=u[q+d];m++}if(m)nv.push(q,a/m)}for(let i=0;i<nv.length;i+=2){u[nv[i]]=nv[i+1];ok[nv[i]]=1}}return u});
  const h=new Uint16Array(n*4);for(let i=0;i<n;i++){for(let k=0;k<3;k++)h[4*i+k]=T.DataUtils.toHalfFloat(campo[k][i]);h[4*i+3]=15360}
  uni.uCampo.value?.dispose();const t=uni.uCampo.value=new T.DataTexture(h,GW,GH,T.RGBAFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true}
const enCampo=(x,z)=>{const i=Math.max(0,Math.min(GW-2,(x-GX0)/GC-.5)),j=Math.max(0,Math.min(GH-2,(z-GZ0)/GC-.5)),a=i|0,b=j|0,p=i-a,q=j-b,o=b*GW+a;return campo.map(u=>(u[o]*(1-p)+u[o+1]*p)*(1-q)+(u[o+GW]*(1-p)+u[o+GW+1]*p)*q)};
let Fc=[0,0,0],aM=.6;
function mira(){if(st.maqueta){exM=1;wbM.set(1,1,1);aM=1;Fc=[0,0,0];return}Fc=sala==='terraza'?lg('terraza'):enCampo(yo.x,yo.z);aM=sala==='terraza'?.35:.6;exM=Math.exp(Fc[1]);wbM.set(...Fc.map(f=>Math.exp((1-aM)*f)/exM))}
function fijaSala(k,ya){if(k&&k!==sala){sala=k;ponVersiones();if(!st.maqueta)alEntrar()}$('tele').parentElement.hidden=!(st.maqueta||sala==='salon');$('sala').value=st.maqueta?'':sala;UI?.pinta();botonAbre();mira();if(ya){ex=exM;uni.uWB.value.copy(wbM);uni.uA.value=aM}pinta()}
// ---------- maqueta
const orb={a:0,b:.6,r:21,x:9.5,z:3.4};const corte=new T.Plane(new T.Vector3(0,-1,0),2.45);
function maqueta(si,callado){if(si){const v=cam.aspect<.9;Object.assign(orb,{a:v?Math.PI/2:0,b:.5,r:v?Math.max(30,15/cam.aspect):Math.max(19,29/cam.aspect),x:9.5,z:3.4})}st.maqueta=si;cierraCuento();$('joy').style.visibility=si?'hidden':'';tapa.visible=si;SO.barrio.visible=SO.cielo.visible=!si;rd.clippingPlanes=si?[corte]:[];for(const m of mallas)if(m.room==='patio'||m.id_==='foco')m.visible=!si;tam();if(!callado){fijaSala(null,true);pista(si?'Arrastra para girar. Toca una habitación para entrar.':'')}pinta()}
// ---------- controles
const gl=$('gl'),pts=new Map();let mov=0,t0=0,pz=0;const tecl=new Set();const jo={x:0,y:0};
gl.addEventListener('pointerdown',e=>{gl.setPointerCapture(e.pointerId);if(st.edita&&ED.baja(e))return;pts.set(e.pointerId,[e.clientX,e.clientY]);mov=0;t0=performance.now();gl.style.cursor='grabbing';gl.focus({preventScroll:true})});
gl.addEventListener('pointermove',e=>{if(st.edita&&ED.mueve(e))return;const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;mov+=Math.abs(dx)+Math.abs(dy);
  if(st.maqueta){if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pz)orb.r=Math.max(5,Math.min(45,orb.r*pz/d));pz=d;const k=orb.r*.0006,s=Math.sin(orb.a),c=Math.cos(orb.a);orb.x-=(dx*c+dy*s)*k;orb.z-=(-dx*s+dy*c)*k}else{orb.a-=dx*.006;orb.b=Math.max(.05,Math.min(1.35,orb.b-dy*.005))}}
  else{const k=cam.fov/gl.clientHeight*Math.PI/180*1.15;yo.yaw+=dx*k;yo.pitch=Math.max(-1.3,Math.min(1.2,yo.pitch+dy*k))}pinta()});
const fin=e=>{if(st.edita&&ED.sube(e))return;if(!pts.delete(e.pointerId))return;pz=0;gl.style.cursor='';if(e.type==='pointerup'&&mov<9&&performance.now()-t0<450&&!st.edita)toca(e)};gl.addEventListener('pointerup',fin);gl.addEventListener('pointercancel',fin);
gl.addEventListener('wheel',e=>{e.preventDefault();if(st.maqueta){orb.r=Math.max(5,Math.min(45,orb.r*(1+e.deltaY*.001)))}else{cam.fov=Math.max(38,Math.min(80,cam.fov+e.deltaY*.02));cam.updateProjectionMatrix()}pinta()},{passive:false});
const ray=new T.Raycaster();
// puertas y cajones: se abren y cierran al tocarlos, o todos a la vez con el boton
const abierta={},hojas=()=>st.maqueta||!D?[]:D.objetos.map((o,i)=>i).filter(i=>D.objetos[i].puerta&&D.objetos[i].sala===sala&&(D.objetos[i].t||'estandar')===temaDe(sala));
// al abrir todo, los cajones de arriba salen menos para que se vea lo que hay en los de abajo
function abre(l,b,todos){const hasta=i=>b&&todos?D.objetos[i].todo||1:b;const t0=performance.now(),k0=base(sala),de={};for(const i of l){de[i]=ab[i]||0;abierta[i]=b}const f=()=>{l=l.filter(i=>abierta[i]===b);if(base(D.objetos[l[0]]?.sala||'')!==k0)return;const k=SM?1:Math.min(1,(performance.now()-t0)/450),e=k*k*(3-2*k);for(const i of l){ab[i]=de[i]+(hasta(i)-de[i])*e;coloca(i,donde(i),k<1)}pinta();if(k<1)cuadro(f)};f();botonAbre()}
function abrePuerta(i){const b=abierta[i]?0:1,O=D.objetos[i];if(b&&O.par){const j=D.objetos.findIndex(o=>o.n===O.par&&o.sala===O.sala&&o.t===O.t);if(abierta[j])abre([j],0)}/* correderas: solo se abre una hoja a la vez */abre([i],b);return b}
function botonAbre(){const l=hojas(),q=$('abre');q.hidden=l.length<3;q.textContent=l.some(i=>abierta[i])?'Cerrar todo':'Abrir todo'}
$('abre').onclick=()=>{const l=hojas(),b=l.some(i=>abierta[i])?0:1;cierraCuento();quitaPista();abre(b?l:l.filter(i=>abierta[i]||ab[i]),b,1)};
function toca(e){if(st.mide){ME.toca(e);return}const r=gl.getBoundingClientRect();if(!st.maqueta){ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);const h=ray.intersectObjects(mallas.filter(m=>m.visible&&!D.M[m.id_].glass),false)[0];if(h&&h.distance<9&&h.point.y>.02){const o=h.object.rg.find(([,a,n])=>h.face.a>=a&&h.face.a<a+n)?.[0];if(D.objetos[o]?.puerta){const b=abrePuerta(o),O=D.objetos[o],c=O.txt?O:relato(sala)?.cosas.find(c=>c.n.startsWith('El armario'));quitaPista();if(b&&c)cuenta(c.n,c.txt);else cierraCuento();return}const c=busca(h);if(c){cuenta(c.n,c.txt);return}}}
  cierraCuento();const v=new T.Vector3((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2,.5).unproject(cam).sub(cam.position).normalize();if(v.y>-.03)return;const k=((st.maqueta?.4:0)-cam.position.y)/v.y;if(st.maqueta){const q=dondeEstoy(cam.position.x+v.x*k,cam.position.z+v.z*k);if(q){quitaPista();ve(q)}return}if(k>14)return;const p=ruta(cam.position.x+v.x*k,cam.position.z+v.z*k);if(p){yo.meta=p;quitaPista();pinta()}}
addEventListener('keydown',e=>{if(st.edita){ED.tecla(e);return}const k=e.key.toLowerCase();if(/^(w|a|s|d|q|e|arrow.*|shift)$/.test(k)&&!e.ctrlKey&&!e.metaKey){if(document.activeElement===gl||document.activeElement===document.body){tecl.add(k);if(k!=='shift')e.preventDefault();yo.meta=null;quitaPista();pinta()}}});addEventListener('keyup',e=>tecl.delete(e.key.toLowerCase()));addEventListener('blur',()=>tecl.clear());
const J=$('joy'),Ji=J.firstChild;let jid=null;const jm=e=>{const r=J.getBoundingClientRect();let x=(e.clientX-r.left-52)/40,y=(e.clientY-r.top-52)/40;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}jo.x=x;jo.y=y;Ji.style.transform=`translate(${x*33}px,${y*33}px)`;yo.meta=null;quitaPista();pinta()};
J.addEventListener('pointerdown',e=>{jid=e.pointerId;J.setPointerCapture(jid);jm(e)});J.addEventListener('pointermove',e=>{if(e.pointerId===jid)jm(e)});for(const t of['pointerup','pointercancel'])J.addEventListener(t,()=>{jid=null;jo.x=jo.y=0;Ji.style.transform=''});
let pT;function pista(t){const p=$('pista');if(t)p.textContent=t;p.style.opacity=t?1:0;clearTimeout(pT);if(t)pT=setTimeout(quitaPista,7000)}function quitaPista(){$('pista').style.opacity=0}
// ---------- plano
// el mismo plano sale en el panel y, en el movil, en pequeno sobre la casa
let px,pk,plx,plz;const dibujaPlano=()=>{for(const id of['mini','plano'])if($(id).clientWidth)planoEn($(id))};
function planoEn(pl){px=pl.getContext('2d');const w=pl.clientWidth,dp=Math.min(3,devicePixelRatio),x0=-.4,x1=19.8,z0=-1.8,z1=8.4;pk=(w-16)/(x1-x0);const h=Math.round((z1-z0)*pk+16);pl.style.height=h+'px';if(pl.width!==Math.round(w*dp)){pl.width=Math.round(w*dp);pl.height=Math.round(h*dp)}px.setTransform(dp,0,0,dp,0,0);px.clearRect(0,0,w,h);plx=8-x0*pk;plz=8-z0*pk;const X=x=>plx+x*pk,Z=z=>plz+z*pk;
  const poly=(P,c)=>{px.beginPath();P.forEach((p,i)=>px[i?'lineTo':'moveTo'](X(p[0]),Z(p[1])));px.closePath();px.fillStyle=c;px.fill()};
  poly([[-.33,-.3],[11.05,-.3],[11.05,-1.65],[18.4,-1.65],[18.4,2.7],[16.43,2.7],[16.43,8.3],[7.4,8.3],[7.4,4.31],[-.33,4.31]],'#5b544c');poly([[16.43,2.7],[18.4,2.7],[18.4,-1.13],[19.45,-1.13],[19.45,7.25],[18.42,7.25],[18.42,8.05],[16.43,8.05]],'#e6dccb');
  for(const k in D.rooms)poly(D.rooms[k].poly,k===sala&&!st.maqueta?'#fff':'#e3e8eb');
  for(const o of D.O)if(o.y[0]<.01){const a=o.ax==='x'?[o.a[0],o.s[0],o.a[1],o.s[1]]:[o.s[0],o.a[0],o.s[1],o.a[1]];px.fillStyle='#efe9de';px.fillRect(X(a[0])-.5,Z(a[1]),(a[2]-a[0])*pk+1,(a[3]-a[1])*pk)}
  px.fillStyle='rgba(46,42,38,.20)';for(const[a,b,c,d]of D.solids)px.fillRect(X(a),Z(b),(c-a)*pk,(d-b)*pk);
  if(!st.maqueta){px.save();px.translate(X(yo.x),Z(yo.z));px.rotate(-yo.yaw);px.fillStyle='rgba(122,47,61,.28)';px.beginPath();px.moveTo(0,0);px.arc(0,0,Math.min(26,pk*2),-Math.PI/2-.5,-Math.PI/2+.5);px.fill();px.fillStyle='#7a2f3d';px.beginPath();px.arc(0,0,Math.max(3.5,Math.min(6,pk*.36)),0,7);px.fill();px.restore()}}
$('mini').onclick=()=>UI?.hoja('casa');const pl=$('plano');pl.addEventListener('click',e=>{planoEn(pl);const r=pl.getBoundingClientRect(),x=(e.clientX-r.left-plx)/pk,z=(e.clientY-r.top-plz)/pk;let k=dondeEstoy(x,z);if(!k){let b=.7;for(const q in D.rooms){for(const p of D.rooms[q].poly){const d=Math.hypot(p[0]-x,p[1]-z);if(d<b){b=d;k=q}}}}if(k){quitaPista();UI?.hoja('');ve(k)}});
$('mas').onclick=()=>maqueta(!st.maqueta);
$('sala').addEventListener('change',e=>{if(e.target.value){quitaPista();ve(e.target.value);gl.focus({preventScroll:true})}});
// ---------- opciones
$('suelo').innerHTML=SUELOS.map(([k,n])=>`<button data-v="${k}"><b style="background-image:url(tex/suelo_${k}.jpg)"></b>${n}</button>`).join('');
const guarda=()=>{if(local||LIBRE)try{localStorage.setItem('casa-e',JSON.stringify({suelo:st.suelo,est:st.est,hora:st.hora,lamp:st.lamp,tele:st.tele,usa:st.usa,ini:V.inicio}))}catch{}};
const marca=()=>{for(const[g,k]of[['suelo','suelo'],['tele','tele'],['estacion','est'],['lamparas','lamp']])for(const b of $(g).children)b.setAttribute('aria-pressed',b.dataset.v===st[k])};
async function ponSuelo(){const t=tex('suelo_'+st.suelo);await t.listo;for(const m of mallas)if(m.material.userData.d?.floor)m.material.map=t;for(const k in sondas)sondas[k].mal=true;pinta()}
function ponTele(){for(const m of mallas)if(m.id_==='piedra'){const M=m.material,p=st.tele==='piedra',a=D.M.azul,d=D.M.piedra;const h=!!M.map;M.map=p?tex('piedra'):null;M.normalMap=tex(p?'piedra_n':'yeso_n',false);M.normalScale.setScalar(p?d.ns:a.ns);M.color.set(p?'#ffffff':a.col);if(h!==p)M.needsUpdate=true}pinta()}
for(const g of['suelo','tele'])$(g).addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!D)return;st[g]=b.dataset.v;marca();guarda();g==='suelo'?ponSuelo():ponTele()});
// ---------- hora y estacion
let hT,hC=0;function marcaHora(){const s=SO.est,[a,b]=salidaPuesta(st.est);$('hora').value=st.hora;$('thora').textContent=$('bhora').textContent=textoHora(st.hora);$('dhora').textContent=ESTACIONES[st.est].dia+'. El sol sale a las '+textoHora(a)+' y se pone a las '+textoHora(b)+'.';$('luz').classList.toggle('denoche',s.alt<-1);UI?.arco(st.est,st.hora,posSol,a,b)}
// mientras se arrastra solo cambia la luz; al soltar se rehacen los reflejos
async function cambiaLuz(){const yo=++hC,falta=SO&&!LZ.noche.salon&&st.lamp!=='no';await luz();if(yo!==hC)return;fijaSala(null);clearTimeout(hT);hT=setTimeout(()=>{for(const k in sondas)sondas[k].mal=true;guarda();if(!VR?.activa)daElSol();pinta()},260);pinta()}
let hP=0;$('hora').addEventListener('input',e=>{st.hora=+e.target.value;$('thora').textContent=$('bhora').textContent=textoHora(st.hora);if(!hP)hP=requestAnimationFrame(()=>{hP=0;cambiaLuz()})});
for(const[g,k]of[['estacion','est'],['lamparas','lamp']])$(g).addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!D)return;st[k]=b.dataset.v;marca();cambiaLuz()});
// en que habitaciones entra el sol ahora: rayos desde cada ventana
const NV={salon:'el salón',principal:'el dormitorio principal',dormC:'la oficina',dormA:'el dormitorio 2',estudio:'el dormitorio 3',cocina:'la cocina',banoP:'el baño principal',bano2:'el baño 2',terraza:'la terraza'};
function daElSol(){const S=SO.est.v,q=$('dasol');if(SO.est.alt<.5){q.textContent=SO.est.alt>-8?'El sol está bajo el horizonte; queda la claridad del cielo.':'Es de noche.';return}const L=mallas.filter(m=>m.id_!=='foco'&&!D.M[m.id_].glass),d=new T.Vector3(...S),h=new Set(),libre=(x,y,z)=>{ray.set(new T.Vector3(x,y,z),d);ray.far=60;return!ray.intersectObjects(L,false).length};
  for(const w of D.win){const n=w.ext,m=(w.n==='x'?S[0]:S[2])*n;if(m<.03)continue;let k=0;for(const u of[.2,.5,.8])for(const t of[.25,.6,.92]){const a=w.s[0]+(w.s[1]-w.s[0])*u,y=w.y[0]+(w.y[1]-w.y[0])*t,c=w.c-n*.45;if(libre(w.n==='x'?c:a,y,w.n==='x'?a:c))k++}if(k){const c=w.c-n*.6,a=(w.s[0]+w.s[1])/2,s=dondeEstoy(w.n==='x'?c:a,w.n==='x'?a:c);if(NV[s])h.add(s)}}
  for(const[x,z]of[[17.2,3.6],[18.9,1],[18.9,5],[17.4,6.5]])if(libre(x,.5,z)){h.add('terraza');break}
  const l=[...h].map(k=>NV[k]);q.textContent=l.length?'Ahora entra el sol en '+(l.length>1?l.slice(0,-1).join(', ')+' y '+l.at(-1):l[0])+'.':'Ahora no entra sol directo en ninguna habitación.'}
// ---------- cuentos: cada sala del tema tiene su historia y algunos objetos tambien
const relato=s=>D.relatos[base(s)],leidos=new Set();
function busca(h){const L=relato(h.object.room)?.cosas;if(!L)return null;const o=h.object.rg.find(([,a,n])=>h.face.a>=a&&h.face.a<a+n);if(o){const c=L.find(c=>c.n===D.objetos[o[0]].n);if(c)return c;if(dist[o[0]])return null}const p=h.point,e=.04;return L.filter(({c})=>p.x>c[0]-e&&p.y>c[1]-e&&p.z>c[2]-e&&p.x<c[3]+e&&p.y<c[4]+e&&p.z<c[5]+e).sort((a,b)=>vol(a.c)-vol(b.c))[0]}
const vol=c=>(c[3]-c[0]+.05)*(c[4]-c[1]+.05)*(c[5]-c[2]+.05);let cT;
function cuenta(t,x,extra){const q=$('cuento');q.replaceChildren();const b=document.createElement('b'),p=document.createElement('p');b.textContent=t;p.textContent=x;q.append(b,p);if(extra){const i=document.createElement('i');i.textContent=extra;q.append(i)}q.hidden=false;quitaPista();$('joy').style.bottom=$('abre').style.bottom=q.offsetHeight+14+'px';UI?.hoja('');clearTimeout(cT);cT=setTimeout(cierraCuento,20000)}
function cierraCuento(){$('cuento').hidden=true;$('joy').style.bottom=$('abre').style.bottom='';clearTimeout(cT)}$('cuento').onclick=cierraCuento;
function alEntrar(){if(st.mide||$('app').dataset.hoja)return;const k=base(sala),r=relato(sala);cierraCuento();if(leidos.has(k)||!listo)return;const p=D.objetos.some(o=>o.puerta&&o.sala===sala),aviso=sala==='cocina'?'Toca las puertas y los cajones para ver qué guardan.':'Toca las puertas del armario para abrirlas.';if(!r){if(p){leidos.add(k);pista(aviso)}return}leidos.add(k);cuenta(r.titulo,r.intro,p?aviso:leidos.size<3?'Toca los objetos: algunos guardan su propia historia.':'')}
// ---------- elegir version de la sala y tema de la casa
const op=(v,n,d)=>{const o=document.createElement('option');o.value=v;o.textContent=n;if(d)o.disabled=true;return o};
function ponVersiones(){if(!D)return;const q=$('version'),v=ver(sala),L=versiones(sala);q.replaceChildren(...L.map(x=>op(x.id,x.n)));const g=document.createElement('optgroup');g.label='—';g.append(op('+','Nueva versión a partir de esta…'));if(!D.temas.some(t=>t.id===v.id))g.append(op('n','Cambiar nombre…'),op('-','Eliminar esta versión…'));if(local||LIBRE)q.append(g);q.value=v.id;
  const t=$('tema'),todos=[...D.temas.filter(t=>!t.salas).map(t=>({...t,usa:null})),...V.temas],w=todos.find(x=>D.salas.every(s=>st.usa[s]===(x.usa?x.usa[s]:D.geo[cl(s,x.id)]?x.id:'estandar')));t.replaceChildren(...(w?[]:[op('','Mezcla propia')]),...todos.map(x=>op(x.id,x.n)));if(!w){const g=document.createElement('optgroup');g.label='—';g.append(op('+','Guardar esta combinación…'));if(local||LIBRE)t.append(g)}else if(w.usa){const g=document.createElement('optgroup');g.label='—';g.append(op('-','Eliminar este tema…'));if(local||LIBRE)t.append(g)}t.value=w?w.id:'';UI?.pinta()}
const guardaV=()=>{if(local)return fetch('api/guardar/versiones.json',{method:'PUT',body:JSON.stringify(V,null,1)}).then(r=>{if(!r.ok)throw 0}).catch(()=>pista('No se ha podido guardar en la carpeta. ¿Sigue abierta la ventana del servidor?'));if(LIBRE)try{localStorage.setItem('casa-versiones',JSON.stringify(V))}catch{}};
// desde otro dispositivo de la red se puede mirar sin mas; para guardar en la carpeta hace falta el PIN de la ventana del servidor
let conPin=false;async function pidePin(){if(!conPin)return true;const d=$('dn');d.inputMode='numeric';const t=await pide('PIN para guardar','Está en la ventana del ordenador donde se abrió la casa. Si cancelas, los cambios se quedan solo en este navegador.','','Continuar');d.inputMode='';if(!t){conPin=false;return true}
  const r=await fetch('api/pin',{method:'POST',body:t}).catch(()=>null);if(r?.ok){location.reload();return false}pista(r?.status===429?'Demasiados intentos. Espera un minuto.':'Ese PIN no es correcto.');return false}
let mudando=false;
async function cambia(usa,txt){if(mudando)return false;if(ED?.guardando){pista('Espera un momento: se está terminando de calcular la luz.');ponVersiones();return false}mudando=true;ED?.para();const antes={...st.usa};Object.assign(st.usa,usa);pista(txt||'Cambiando la decoración…');
  try{await viste();guarda();ED?.pendientes();fijaSala(null,true);quitaPista();alEntrar()}catch(e){console.error(e);Object.assign(st.usa,antes);pista('No se ha podido cargar esa versión.')}finally{mudando=false;ponVersiones()}return true}
function pide(t,x,valor,boton){const d=$('dialogo');$('dt').textContent=t;$('dx').textContent=x;$('dn').hidden=valor==null;$('dn').value=valor||'';$('dok').textContent=boton;return new Promise(ok=>{d.onclose=()=>ok(d.returnValue==='si'?(valor==null?true:$('dn').value.trim()||valor):null);d.returnValue='';d.showModal();if(valor!=null)$('dn').select()})}
$('version').addEventListener('change',async e=>{const q=e.target.value,s=sala,v=ver(s),nom=$('sala').selectedOptions[0]?.textContent||'';ponVersiones();if(['+','n','-'].includes(q)&&!await pidePin())return;
  if(q==='+'){const L=V.versiones[s]??=[],n=1+Math.max(0,...L.map(x=>+x.id.slice(1)));const t=await pide('Nueva versión de '+nom,'Parte de «'+v.n+'», que se queda como está.','Alternativa '+(L.length+2),'Crear y mover muebles');if(!t)return;if(ED.guardando){pista('Espera un momento: se está terminando de calcular la luz.');return}
    const a=clave(s),id='v'+n,b=cl(s,id);if(V.dist[a])V.dist[b]=structuredClone(V.dist[a]);const propia=LDT[a]&&!LDT[a].copia?a:base(s);LDT[b]=structuredClone(LDT[a]);if(HE[a])HE[b]={...HE[a]};
    if(local)try{for(const l of['dia','noche'])for(const x of['','_dir']){const z=await fetch('data/luz/'+propia+'_'+l+x+'.webp');await fetch('api/guardar/luz/'+b+'_'+l+x+'.webp',{method:'PUT',body:await z.blob()})}delete LDT[b].copia;await fetch('api/guardar/luz.json',{method:'PUT',body:ED.luzJson()})}catch{LDT[b].copia=1}else LDT[b].copia=1;
    L.push({id,n:t.slice(0,40),tema:v.tema});await guardaV();if(await cambia({[s]:id}))ED.entra()}
  else if(q==='n'){const t=await pide('Cambiar nombre','',v.n,'Guardar');if(t){V.versiones[s].find(x=>x.id===v.id).n=t.slice(0,40);guardaV();ponVersiones()}}
  else if(q==='-'){if(await pide('Eliminar «'+v.n+'»','Se borra esta versión de '+nom+'. Las demás no cambian.',null,'Eliminar')){const k=clave(s);if(!await cambia({[s]:v.tema}))return;V.versiones[s]=V.versiones[s].filter(x=>x.id!==v.id);delete V.dist[k];for(const t of V.temas)if(t.usa[s]===v.id)t.usa[s]=v.tema;guardaV();ponVersiones()}}
  else cambia({[s]:q})});
$('tema').addEventListener('change',async e=>{const q=e.target.value;const w=[...D.temas.filter(t=>!t.salas),...V.temas].find(t=>t.id===q),act=V.temas.find(x=>D.salas.every(s=>st.usa[s]===x.usa[s]));ponVersiones();if(['+','-'].includes(q)&&!await pidePin())return;
  if(q==='+'){const t=await pide('Guardar combinación','Guarda qué versión tiene ahora cada habitación.','Mi tema '+(V.temas.length+1),'Guardar');if(t){V.temas.push({id:'t'+Date.now().toString(36),n:t.slice(0,40),usa:{...st.usa}});guardaV();ponVersiones()}}
  else if(q==='-'){if(act&&await pide('Eliminar «'+act.n+'»','Solo se borra la combinación; las versiones de cada habitación siguen ahí.',null,'Eliminar')){V.temas=V.temas.filter(t=>t!==act);guardaV();ponVersiones()}}
  else if(w)cambia(Object.fromEntries(D.salas.map(s=>[s,w.usa?w.usa[s]:D.geo[cl(s,w.id)]?w.id:'estandar'])),'Preparando «'+w.n+'»…')});
// ---------- bucle
let W=0,H=0,ME,UI;function tam(){if(VR?.activa)return;W=gl.parentElement.clientWidth;H=gl.parentElement.clientHeight;rd.setPixelRatio(Math.min(devicePixelRatio,movil?1.75:2));rd.setSize(W,H,false);cam.aspect=W/H;cam.fov=st.maqueta?38:(W/H<.8?76:62);cam.updateProjectionMatrix();if(D)dibujaPlano();ME?.tam();pinta()}
const ro=new ResizeObserver(()=>{if(!VR?.activa&&(gl.parentElement.clientWidth!==W||gl.parentElement.clientHeight!==H)){tam();if(listo){sucio=0;dibuja()}}});ro.observe($('ver'));
// los ojos se van haciendo a la luz de cada sala
function adapta(dt){const k=1-Math.exp(-dt*3.2);if(Math.abs(ex-exM)>.004*exM||uni.uWB.value.distanceTo(wbM)>.004*wbM.length()||Math.abs(uni.uA.value-aM)>.003){ex+=(exM-ex)*k;uni.uWB.value.lerp(wbM,k);uni.uA.value+=(aM-uni.uA.value)*k;pinta()}}
let ant=0;function paso(t,marco){const dt=Math.max(0,Math.min(.05,(t-ant)/1000||.016));ant=t;if(!D||!listo)return;if(marco&&VR?.activa){VR.cuadro(dt,marco);return}
  if(!st.maqueta){const K=k=>tecl.has(k)?1:0;let f=K('w')+K('arrowup')-K('s')-K('arrowdown')-jo.y,l=K('d')-K('a')+jo.x;const g=K('arrowleft')+K('q')-K('arrowright')-K('e');if(g){yo.yaw+=g*1.7*dt;pinta()}
    const v=K('shift')?2.6:1.55;let tx=(-Math.sin(yo.yaw)*f+Math.cos(yo.yaw)*l)*v,tz=(-Math.cos(yo.yaw)*f-Math.sin(yo.yaw)*l)*v;
    if(yo.meta){while(yo.meta.length&&Math.hypot(yo.meta[0][0]-yo.x,yo.meta[0][1]-yo.z)<.16)yo.meta.shift();if(!yo.meta.length)yo.meta=null;else{const q=yo.meta[Math.min(2,yo.meta.length-1)],dx=q[0]-yo.x,dz=q[1]-yo.z,d=Math.hypot(dx,dz);tx=dx/d*1.7;tz=dz/d*1.7;yo.atasco=Math.hypot(yo.vx,yo.vz)<.05?(yo.atasco||0)+dt:0;if(yo.meta.length>4&&!pts.size){let w=Math.atan2(-(yo.meta[4][0]-yo.x),-(yo.meta[4][1]-yo.z))-yo.yaw;w=Math.atan2(Math.sin(w),Math.cos(w));yo.yaw+=w*Math.min(1,dt*2.2)}}}
    const s=1-Math.exp(-dt*11);yo.vx+=(tx-yo.vx)*s;yo.vz+=(tz-yo.vz)*s;if(Math.hypot(yo.vx,yo.vz)>.01){const[a,b]=choca(yo.x+yo.vx*dt,yo.z+yo.vz*dt);if(yo.meta&&Math.hypot(a-yo.x,b-yo.z)<.0004)yo.meta=null;yo.x=a;yo.z=b;const k=dondeEstoy(a,b);if(k&&k!==sala)fijaSala(k);else mira();pinta()}}
  adapta(dt);
  if(sucio<=0)return;sucio--;dibuja()}
let somMal=false;function dibuja(){if(somMal&&SO){somMal=false;SO.sombras()}if(st.maqueta){const s=Math.sin(orb.b),r=orb.r;cam.position.set(orb.x+Math.sin(orb.a)*s*r,Math.cos(orb.b)*r,orb.z+Math.cos(orb.a)*s*r);cam.lookAt(orb.x,.4,orb.z)}else{cam.position.set(yo.x,ALT,yo.z);cam.rotation.set(yo.pitch,yo.yaw,0)}
  cam.updateMatrixWorld();const cerca=st.maqueta?null:sala;const mal=st.edita&&ED.ocupado()?null:[cerca,'salon','hall',...Object.keys(D.rooms),'terraza'].find(q=>q&&(!sondas[q]||sondas[q].mal));if(mal){capturaSonda(mal);sucio=Math.max(sucio,1)}
  entorno(cam.position);rd.render(sc,cam);dibujaPlano();ME?.dibuja()}
// cielo, exposicion y lamparas, vistos desde donde estan los ojos
function entorno(ojos){SO.cielo.position.copy(ojos);{const N=st.luz==='noche',K=Math.min(1,.42/mezcla('terraza').med/ex*(N?.6:1));uTer.value.set(...(st.maqueta?lg('terraza').map(f=>Math.exp(f)*.8):Fc.map(f=>K*Math.exp(uni.uA.value*f))));SO.ub.uV.value=SO.ojo/Math.max(ex,.05)}for(const m of mallas){const q=m.material.userData.em;if(q)m.material.emissiveIntensity=Math.min(1.3,q[0]*(st.luz==='noche'?.42:.30))/ex}rd.toneMappingExposure=ex}
let listo=false,ED;
window.casa={get SO(){return SO},cambiaLuz,yo,st,orb,ve,dibuja,maqueta,rd,cam,luz,fijaSala,ponSuelo,ponTele,capturaSonda,ruta,coloca,abre,hojas,donde,ab,cambia,viste,clave,mallas,sondas,toca,get V(){return V},get D(){return D},get dist(){return dist},get ED(){return ED},get VR(){return VR},get ME(){return ME},stop(){listo=false}};
try{marca();const J=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(u);return r.json()});let api;[D,LDT,V,api]=await Promise.all([J('data/casa.json'),J('data/luz.json'),J('data/versiones.json').catch(()=>({versiones:{},dist:{},temas:[]})),J('api/hola').catch(()=>null)]);local=!!api?.ok;conPin=!!api?.pin;V0=structuredClone(V);
  // solo se edita con el servidor de fuente/ delante; publicada en internet, la casa es de solo lectura y no guarda nada
  if(LIBRE&&!local)try{const g=JSON.parse(localStorage.getItem('casa-versiones'));if(g?.versiones&&g.inicio===V.inicio)V=g}catch{}
  if(local||LIBRE)try{Object.assign(st,JSON.parse(localStorage.getItem('casa-e')||'{}'),{maqueta:false,edita:false})}catch{}marca();
  D.solids0=D.solids.map(v=>v.slice());if(st.ini!==V.inicio)st.usa=null;st.usa={...Object.fromEntries(D.salas.map(s=>[s,D.geo[cl(s,V.inicio)]?V.inicio:'estandar'])),...st.usa};for(const s of D.salas)st.usa[s]=ver(s).id;
  $('sala').innerHTML='<option value="" hidden>Maqueta</option>'+['hall','salon','cocina','principal','banoP','dormC','dormA','estudio','bano2','pasillo','terraza'].map(k=>`<option value="${k}">${D.rooms[k]?.n||NOM[k]}</option>`).join('');
  SO=iniciaSol({rd,sc,mallas,espejos,movil,D,dentro:(x,z)=>!!dondeEstoy(x,z)});await SO.carga(J,baja);decorado();ED=!(local||LIBRE)?{guardando:false,para(){},pendientes(){},ocupado:()=>false}:(await import('./editor.js')).iniciaEditor({T,D,$,st,cam,gl,sc,mallas,espejos,geos,LZ,LD,get LDT(){return LDT},get V(){return V},V0,local,clave,usaTemas,guardaV,faltaLuz,HE,ponLuz,coloca,contorno,pinta,pista,maqueta,orb,fijaSala,hazRejilla,dentroDe,donde:()=>sala,get dist(){return dist},movil});
  if(local||LIBRE)$('mueve').onclick=async()=>{if(await pidePin())ED.entra()};else $('app').classList.add('solover');
  UI=iniciaInterfaz({$,st,D,pinta,sala:()=>sala,foto:(s,id)=>cl(s,versiones(s).find(v=>v.id===id)?.tema||'estandar'),fotoTema:id=>{const u=V.temas.find(t=>t.id===id)?.usa.salon;return cl('salon',u?versiones('salon').find(v=>v.id===u)?.tema||'estandar':id)}});
  ME=iniciaMedidas({T,D,$,st,cam,gl,mallas,espejos,movil,pinta,tam,dibuja,cierraCuento});
  // el modo VR solo se carga en navegadores que lo admiten
  if(navigator.xr)import('./vr.js').then(m=>{VR=m.iniciaVR({$,rd,sc,cam,D,st,yo,mallas,espejos,ray,uni,PUNTOS,NOM,SUELOS,choca,cel,dondeEstoy,fijaSala,mira,adapta,entorno,pista,marca,guarda,ponSuelo,ponTele,cambiaLuz,cambia,versiones,ver,abrePuerta,tam,cl,sala:()=>sala,listo:()=>listo,temaDe,
    foto:(s,id)=>cl(s,versiones(s).find(v=>v.id===id)?.tema||'estandar'),sondaMala:()=>[sala,'salon','hall',...Object.keys(D.rooms),'terraza'].find(q=>!sondas[q]||sondas[q].mal),capturaSonda,sombras:()=>{if(somMal){somMal=false;SO.sombras()}},
    // sale de la maqueta, de medir y de mover antes de ponerse las gafas, y cambia la calidad de las sombras
    medidas:()=>ME.vr,coloca,donde,contorno,hazRejilla,dist,prepara(){if(st.mide)$('mfin').click();ED.para();if(st.maqueta)maqueta(false,true);UI.hoja('');cierraCuento();quitaPista()},calidad(b){gafas=b;for(const m of mallas)if(m.material.lightMap){if(b)m.material.defines.GAFAS='';else delete m.material.defines.GAFAS;m.material.needsUpdate=true}}})}).catch(e=>console.error(e));
  await luz(true);await viste();await luz();$('ct').textContent='Colocando los muebles…';await Promise.all(Object.values(TX).map(t=>t.listo));$('cb').style.setProperty('--p',1);fijaSala('salon',true);ponVersiones();tam();ED.pendientes();setTimeout(daElSol,1200);setTimeout(()=>{if(st.lamp==='auto')faltaLuz('noche').then(ponLuz)},2500);
  sucio=20;listo=true;rd.setAnimationLoop(paso);$('carga').style.opacity=0;setTimeout(()=>$('carga').remove(),750);if(relato(sala))alEntrar();else pista(movil?'Toca el suelo para caminar y arrastra para mirar. Toca el plano para cambiar de habitación.':'Flechas o WASD para caminar, arrastra para mirar. Toca el plano para cambiar de habitación.')
}catch(e){console.error(e);$('ct').textContent='No se ha podido cargar la casa. Recarga la página; si sigue igual, prueba con otro navegador.'}
