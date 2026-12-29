// Modo VR (WebXR): la misma casa a escala real, con las gafas puestas.
// casa.js sigue mandando (salas, luz, versiones); aqui van la sesion, los mandos, los reflejos por ojo y el menu.
// 1 unidad = 1 metro y el suelo de la casa es el suelo de verdad: la altura de los ojos es la de quien lleva las gafas.
import * as T from 'three';
import {ESTACIONES,salidaPuesta,textoHora} from './cielo.js';
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Y=V3(0,1,0),SENTADO=1.58,PASEO=1.35,PRISA=2.4,GIRO=Math.PI/6,LEJOS=9;
const COL={blanco:'#fdfcfb',azul:'#cbd9e1',azulc:'#e6edf1',tinta:'#26292e',gris:'#5d646c',linea:'#dfe2e4',bur:'#7a2f3d'};
// ---------- rayos rapidos: los triangulos de cada malla van en grupos con su caja y solo se miran los grupos que el rayo cruza.
// Da lo mismo que Raycaster, pero permite apuntar en cada fotograma. Se rehace solo si la malla cambia (puertas, muebles)
const TR=48;
function cajas(m){const g=m.geometry,p=g.attributes.position;if(m.cj?.v===p.version)return m.cj;const P=p.array,I=g.index.array,n=Math.ceil(I.length/3/TR),B=new Float32Array(n*6);
  for(let k=0;k<n;k++){let a=1e9,b=1e9,c=1e9,d=-1e9,e=-1e9,f=-1e9;for(let i=k*3*TR,z=Math.min(I.length,i+3*TR);i<z;i++){const q=3*I[i],x=P[q],y=P[q+1],w=P[q+2];if(x<a)a=x;if(x>d)d=x;if(y<b)b=y;if(y>e)e=y;if(w<c)c=w;if(w>f)f=w}B.set([a,b,c,d,e,f],6*k)}return m.cj={v:p.version,B,n}}
export function tiro(o,d,L,max=60,todos=false){const r=[],ix=1/(d.x||1e-12),iy=1/(d.y||1e-12),iz=1/(d.z||1e-12);
  for(const m of L){const s=m.geometry.boundingSphere,vx=s.center.x-o.x,vy=s.center.y-o.y,vz=s.center.z-o.z,h=vx*d.x+vy*d.y+vz*d.z,l=vx*vx+vy*vy+vz*vz,R=s.radius+.001;if(l-h*h>R*R||(h<0&&l>R*R)||h-R>max)continue;
    const{B,n}=cajas(m),P=m.geometry.attributes.position.array,I=m.geometry.index.array,dos=m.material.side===T.DoubleSide;
    for(let k=0;k<n;k++){const q=6*k;let a=(B[q]-.0005-o.x)*ix,b=(B[q+3]+.0005-o.x)*ix,t0=Math.min(a,b),t1=Math.max(a,b);a=(B[q+1]-.0005-o.y)*iy;b=(B[q+4]+.0005-o.y)*iy;t0=Math.max(t0,Math.min(a,b));t1=Math.min(t1,Math.max(a,b));a=(B[q+2]-.0005-o.z)*iz;b=(B[q+5]+.0005-o.z)*iz;t0=Math.max(t0,Math.min(a,b));t1=Math.min(t1,Math.max(a,b));if(t1<Math.max(t0,0)||t0>max)continue;
      for(let i=k*3*TR,z=Math.min(I.length,i+3*TR);i<z;i+=3){const A=3*I[i],C=3*I[i+1],D=3*I[i+2],e1x=P[C]-P[A],e1y=P[C+1]-P[A+1],e1z=P[C+2]-P[A+2],e2x=P[D]-P[A],e2y=P[D+1]-P[A+1],e2z=P[D+2]-P[A+2],nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x,dn=d.x*nx+d.y*ny+d.z*nz;if(!dn||(dn>0&&!dos))continue;
        const sx=o.x-P[A],sy=o.y-P[A+1],sz=o.z-P[A+2],t=-(sx*nx+sy*ny+sz*nz)/dn;if(t<0||t>max)continue;const cx=sy*d.z-sz*d.y,cy=sz*d.x-sx*d.z,cz=sx*d.y-sy*d.x,u=-(e2x*cx+e2y*cy+e2z*cz)/dn,v=(e1x*cx+e1y*cy+e1z*cz)/dn;if(u<-1e-7||v<-1e-7||u+v>1.0000002)continue;
        if(!todos){max=t;r.length=0}r.push({object:m,distance:t,i})}}}
  for(const h of r){const I=h.object.geometry.index.array,P=h.object.geometry.attributes.position.array,[a,b,c]=[I[h.i],I[h.i+1],I[h.i+2]],p=V3().fromArray(P,3*a);h.point=V3().copy(d).multiplyScalar(h.distance).add(o);h.face={a,b,c,normal:V3().fromArray(P,3*b).sub(p).cross(V3().fromArray(P,3*c).sub(p)).normalize()}}
  return todos?r.sort((a,b)=>a.distance-b.distance):r[0]||null}
export function iniciaVR(c){
  const{$,rd,sc,cam,D,st,yo,mallas,espejos,ray}=c,xr=navigator.xr,boton=$('vr');
  let ses=null,falta=true,ocupado=false,sentado=false,midiendo=false,moviendo=false;const enMano=()=>midiendo||moviendo;
  // con el movil en un visor de carton no hay mandos: se senala con la mirada y se toca la pantalla
  let movil=/Android|iPhone/i.test(navigator.userAgent)&&!/Quest|OculusBrowser|Pico|Wolvic/i.test(navigator.userAgent);const ojo={ojo:true,src:{targetRayMode:'gaze',handedness:'none'},antes:{}},conMandos=()=>manos.some(m=>m.src&&!/gaze|screen/.test(m.src.targetRayMode)),porOjo=()=>!conMandos()&&(movil||manos.some(m=>m.src));

  // ---------- el visitante: gafas y mandos cuelgan de aqui; moverse es mover este grupo
  const rig=new T.Group();rig.visible=false;sc.add(rig);
  const local=V3(),lq=new T.Quaternion(),cabeza=V3(),frente=V3();
  const situa=()=>{cabeza.copy(local).applyAxisAngle(Y,rig.rotation.y).add(rig.position);frente.set(0,0,-1).applyQuaternion(lq).applyAxisAngle(Y,rig.rotation.y)};
  // deja la cabeza sobre el punto x,z; con giro, mirando hacia alli
  function ponte(x,z,giro){if(giro!=null){const f=V3(0,0,-1).applyQuaternion(lq);rig.rotation.y=giro-Math.atan2(-f.x,-f.z)}
    const h=local.clone().applyAxisAngle(Y,rig.rotation.y);rig.position.x=x-h.x;rig.position.z=z-h.z;rig.updateMatrixWorld(true);situa()}
  const altura=()=>{rig.position.y=sentado?SENTADO-local.y:0;rig.updateMatrixWorld(true);situa()};

  // ---------- velo: funde a negro en los saltos y estrecha la vista al caminar, para no marearse
  const velo=new T.Mesh(new T.SphereGeometry(4,32,20),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthTest:false,depthWrite:false,uniforms:{n:{value:0},v:{value:0}},
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 d;uniform float n,v;void main(){float a=acos(clamp(-normalize(d).z,-1.,1.));gl_FragColor=vec4(0.,0.,0.,max(n,step(.001,v)*smoothstep(mix(1.25,.62,v),mix(1.45,.92,v),a)));}'}));
  velo.renderOrder=1000;velo.frustumCulled=false;velo.visible=false;
  let nMeta=0,vMeta=0,esperaVelo=null;
  function mueveVelo(dt){const U=velo.material.uniforms,k=dt*9;U.n.value+=Math.max(-k,Math.min(k,nMeta-U.n.value));U.v.value+=(vMeta-U.v.value)*(1-Math.exp(-dt*9));velo.visible=U.n.value>.002||U.v.value>.02;if(esperaVelo&&U.n.value===nMeta){const f=esperaVelo;esperaVelo=null;f()}}
  // hace el cambio con la vista a oscuras: asi no se ve el tiron
  async function aOscuras(f){if(ocupado)return;ocupado=true;nMeta=1;await new Promise(ok=>esperaVelo=ok);try{await f();if(ses)llega();if(midiendo){c.medidas().limpia();ficha.sucio=true}}catch(e){console.error(e)}nMeta=0;ocupado=false;menu.sucio=true}

  // ---------- mandos y manos
  const sombreado=col=>new T.ShaderMaterial({uniforms:{c:{value:new T.Color(col)}},vertexShader:'varying vec3 n;void main(){vec4 p=vec4(position,1.);vec3 q=normal;\n#ifdef USE_INSTANCING\np=instanceMatrix*p;q=mat3(instanceMatrix)*q;\n#endif\nn=normalize(mat3(modelMatrix)*q);gl_Position=projectionMatrix*modelViewMatrix*p;}',fragmentShader:'varying vec3 n;uniform vec3 c;void main(){float l=.55+.45*normalize(n).y;gl_FragColor=vec4(c*(.45+.75*l),1.);\n#include <colorspace_fragment>\n}'});
  const mangoG=new T.CapsuleGeometry(.017,.085,4,12).rotateX(-1.05).translate(0,-.012,.03),puntaG=new T.SphereGeometry(.021,16,12).translate(0,.018,-.022);
  const rayoG=new T.CylinderGeometry(.0011,.0018,1,6).rotateX(-Math.PI/2).translate(0,0,-.5),rayoM=new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.75,toneMapped:false});
  const manos=[0,1].map(i=>{const g=rd.xr.getController(i),a=rd.xr.getControllerGrip(i),h=rd.xr.getHand(i),m={i,g,h,agarre:a,src:null,antes:{},giro:0};
    a.add(new T.Mesh(mangoG,sombreado('#34383e')),new T.Mesh(puntaG,sombreado(COL.bur)));
    m.rayo=new T.Mesh(rayoG,rayoM);m.rayo.visible=false;g.add(m.rayo);
    m.bolas=new T.InstancedMesh(new T.SphereGeometry(1,10,8),sombreado('#e9d9c6'),25);m.bolas.frustumCulled=false;m.bolas.visible=false;rig.add(g,a,h,m.bolas);
    g.addEventListener('connected',e=>{m.src=e.data;m.antes={};a.visible=!e.data.hand;if(menu.modo==='ayuda')menu.sucio=true});g.addEventListener('disconnected',()=>{m.src=null;m.bolas.visible=false;menu.sucio=true;if(arr?.m===m)suelta()});
    g.addEventListener('select',()=>{if(!porOjo())pulsa(m)});g.addEventListener('selectstart',()=>{if(!porOjo()&&moviendo)agarra(m)});g.addEventListener('selectend',()=>{if(arr?.m===m)suelta()});return m});
  const marcaS=new T.Mesh(new T.RingGeometry(.15,.19,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.95,toneMapped:false,depthWrite:false})),puntoS=new T.Mesh(new T.CircleGeometry(.045,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:COL.bur,transparent:true,toneMapped:false,depthWrite:false}));
  marcaS.add(puntoS);marcaS.visible=false;marcaS.renderOrder=6;puntoS.renderOrder=7;sc.add(marcaS);
  // puntero de la mirada
  const punto=new T.Mesh(new T.RingGeometry(.55,1,32),new T.MeshBasicMaterial({color:'#fff',transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));punto.add(new T.Mesh(new T.CircleGeometry(.55,24),new T.MeshBasicMaterial({color:COL.bur,transparent:true,depthTest:false,depthWrite:false,toneMapped:false})));punto.renderOrder=950;punto.children[0].renderOrder=951;punto.visible=false;sc.add(punto);
  const pulso=m=>{try{m.src?.gamepad?.hapticActuators?.[0]?.pulse?.(.25,18)}catch{}};

  // ---------- que se ve desde cada punto: se lanzan rayos en planta que cruzan puertas y ventanas; lo demas no se dibuja
  const opacos=[];for(const[a,b,x,z]of D.walls){let T0=[[0,1]];for(const o of D.O){const r=o.ax==='x'?[o.a[0],o.s[0],o.a[1],o.s[1]]:[o.s[0],o.a[0],o.s[1],o.a[1]];let u=0,v=1;for(const[p,d,l,h]of[[a,x-a,r[0]-.05,r[2]+.05],[b,z-b,r[1]-.05,r[3]+.05]]){if(Math.abs(d)<1e-9){if(p<l||p>h)u=2;continue}const q=(l-p)/d,w=(h-p)/d;u=Math.max(u,Math.min(q,w));v=Math.min(v,Math.max(q,w))}
      if(u<v)T0=T0.flatMap(([m,n])=>[[m,Math.min(n,u)],[Math.max(m,v),n]].filter(([m,n])=>n-m>1e-4))}for(const[m,n]of T0)opacos.push([a+(x-a)*m,b+(z-b)*m,a+(x-a)*n,b+(z-b)*n])}
  const CP=.1,CX=-.6,CZ=-1.9,CW=206,CH=104,NS=[...Object.keys(D.rooms),'terraza'],suelo=new Int8Array(CW*CH).fill(-1);for(let j=0;j<CH;j++)for(let i=0;i<CW;i++)suelo[j*CW+i]=NS.indexOf(c.dondeEstoy(CX+(i+.5)*CP,CZ+(j+.5)*CP));
  function choque(x,z,dx,dz,L=opacos,max=24){let t=max;for(const[a,b,p,q]of L){const ex=p-a,ez=q-b,k=dx*ez-dz*ex;if(Math.abs(k)<1e-9)continue;const u=((a-x)*ez-(b-z)*ex)/k,v=((a-x)*dz-(b-z)*dx)/k;if(u>1e-4&&u<t&&v>=-1e-3&&v<=1.001)t=u}return t}
  function vistas(x,z){const r=new Set(['patio']),n=300;for(let i=0;i<n;i++){const a=i/n*2*Math.PI,dx=Math.cos(a),dz=Math.sin(a),t=choque(x,z,dx,dz);for(let q=0;q<t;q+=.1){const u=(x+dx*q-CX)/CP|0,v=(z+dz*q-CZ)/CP|0;if(u<0||v<0||u>=CW||v>=CH)break;const s=suelo[v*CW+u];if(s>=0)r.add(NS[s])}}return r}
  let vistoEn=null,ahora=[],seVe=new Set(),hasta={},reloj=0;
  function recorta(){if(!vistoEn||Math.hypot(vistoEn[0]-cabeza.x,vistoEn[1]-cabeza.z)>.06){vistoEn=[cabeza.x,cabeza.z];ahora=[...vistas(cabeza.x,cabeza.z)]}for(const s of ahora)hasta[s]=reloj+.8;
    seVe=new Set(Object.keys(hasta).filter(s=>hasta[s]>reloj));muestra(seVe)}
  const muestra=q=>{for(const L of[mallas,espejos])for(const m of L)m.visible=!q||q.has(m.room)};

  // ---------- espejos: un reflejo por ojo, solo el del espejo mas cercano que se tenga delante
  const pir=new T.Frustum(),mp=new T.Matrix4();
  function reflejos(){if(!espejos.length)return;const C=rd.xr.getCamera();mp.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse);pir.setFromProjectionMatrix(mp);let e=null,d=6;
    for(const m of espejos){if(!seVe.has(m.room)||!pir.intersectsSphere(m.geometry.boundingSphere))continue;const v=m.c.clone().sub(cabeza),l=v.length();if(v.dot(m.n)<0&&l<d){d=l;e=m}}
    if(!e)return;e.ojos??=[0,1].map(()=>({rt:new T.WebGLRenderTarget(512,768,{samples:2,type:T.HalfFloatType}),mx:new T.Matrix4()}));e.salas??=vistas(e.c.x+e.n.x*.12,e.c.z+e.n.z*.12);
    muestra(e.salas);const O=[rig,menu.m,ficha.m,fichaM.m,cotas,marcaS,punto],v=O.map(x=>x.visible);O.forEach(x=>x.visible=false);C.cameras.forEach((k,i)=>{if(e.ojos[i])e.refleja(rd,sc,k,e.ojos[i].rt,e.ojos[i].mx)});O.forEach((x,i)=>x.visible=v[i]);muestra(seVe)}

  // ---------- senalar y pulsar
  const o=V3(),d=V3(),q=new T.Quaternion(),pl=new T.Plane(),pt=V3();
  const rayoDe=m=>{if(m.ojo){o.copy(cabeza);d.copy(frente);return}m.g.matrixWorld.decompose(o,q,pt);d.set(0,0,-1).applyQuaternion(q)};
  // a que apunta un mando: {t: distancia, menu:[x,y]} o {t, suelo:[x,z]}
  function apunta(m){if(!m.ojo&&(!m.src||!m.g.visible||/gaze|screen/.test(m.src.targetRayMode)||enMano()&&m===porta&&!m.src.hand))return null;rayoDe(m);
    for(const M of[menu,ficha,fichaM])if(M.m.visible){pl.setFromNormalAndCoplanarPoint(V3(0,0,1).applyQuaternion(M.m.quaternion),M.m.position);const p=ray.ray.set(o,d).intersectPlane(pl,V3());if(p){const l=M.m.worldToLocal(p.clone()),u=(l.x/M.w+.5)*M.W,v=(.5-l.y/M.h)*M.H;if(u>=0&&v>=0&&u<=M.W&&v<=M.H&&(M===menu||M.zona(u,v)))return{t:p.distanceTo(o),menu:[u,v],hoja:M}}}
    // el rayo acaba en lo primero que toca
    if(midiendo){const g=tiro(o,d,[...mallas,...espejos].filter(m=>m.visible),30);return{t:g?.distance??LEJOS,golpe:g}}
    const g=tiro(o,d,mallas.filter(m=>m.visible&&!D.M[m.id_].glass),LEJOS);if(moviendo)return{t:g?.distance??LEJOS};const fin=g?.distance??LEJOS;if(g&&!(g.point.y<.06&&g.face.normal.y>.9))return{t:fin};
    const h=Math.hypot(d.x,d.z),lim=h>1e-4?choque(o.x,o.z,d.x/h,d.z/h,D.walls,LEJOS)/h:LEJOS;
    if(d.y<-.03){const t=(.012-o.y)/d.y;if(t>0&&t<lim){const x=o.x+d.x*t,z=o.z+d.z*t,s=c.cel(x,z);if(s>=0){const X=-.5+s%202*.1,Z=-1.7+(s/202|0)*.1,l=Math.hypot(X-x,Z-z);if(l<.07)return{t,suelo:[x,z]};if(l<.6&&choque(x,z,(X-x)/l,(Z-z)/l,D.walls,l)>=l)return{t,suelo:[X,Z]}}return{t}}}
    return{t:fin}}
  function puerta(m){rayoDe(m);const h=tiro(o,d,mallas.filter(x=>x.visible&&!D.M[x.id_].glass),4);if(!h)return-1;const k=h.object.rg.find(([,a,n])=>h.face.a>=a&&h.face.a<a+n)?.[0];return D.objetos[k]?.puerta?k:-1}
  let ultima=null;// el mando con el que se ha pulsado por ultima vez
  function pulsa(m){if(!ses||ocupado||falta)return;if(arr&&!m.ojo)return;ultima=m;if(enMano()&&m===porta&&!m.src.hand){porta=manos.find(x=>x!==m);return}// se cambia la ficha de mano
    const a=apunta(m);if(!a)return;
    if(menu.m.visible&&menu.modo==='ayuda'){menu.cierra();pulso(m);return}
    if(a.menu){const z=a.hoja.zona(...a.menu);if(z){pulso(m);z.f(a.menu[0]-z.x)}return}
    if(m.src.hand&&m.src.handedness==='left'){menu.alterna();return}
    if(moviendo){if(m.ojo)arr?suelta():agarra(m)||menu.alterna();return}
    if(midiendo){rayoDe(m);const L=tiro(o,d,[...mallas,...espejos].filter(x=>x.visible),30,true);if(L.length){pulso(m);c.medidas().resuelve(L,ajuste,(o,d,k,L)=>tiro(o,d,L,k));ficha.sucio=true}return}
    const p=puerta(m);if(p>=0){pulso(m);c.abrePuerta(p);return}
    if(a.suelo){pulso(m);const[x,z]=a.suelo;aOscuras(()=>ponte(x,z));return}
    // con la mirada, tocar sin apuntar al suelo ni a una puerta abre el menu
    if(m.ojo)menu.alterna()}

  // ---------- hojas planas, con los mismos colores y letra que la web
  function hoja(W,H,w,orden){const h=w*H/W,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,toneMapped:false,depthTest:false,depthWrite:false,transparent:true}));m.renderOrder=orden;m.visible=false;sc.add(m);
    let zonas=[],encima=null;const L=(n,p)=>`${p} ${n}px "Alegreya Sans",Calibri,sans-serif`;
    for(const p of[500,700,800])document.fonts?.load(L(30,p)).then(()=>{M.sucio=true}).catch(()=>{});
    const txt=(s,x,y,n=30,p=500,col=COL.tinta,al='left')=>{g.font=L(n,p);g.fillStyle=col;g.textAlign=al;g.textBaseline='alphabetic';g.fillText(s,x,y)};
    const caja=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(x,y,a,b)},zona=(id,x,y,w,h,f)=>{zonas.push({id,x,y,w,h,f});return encima===id};
    const parte=(s,ancho,n,p)=>{g.font=L(n,p);const r=[''];for(const q of s.split(' ')){const u=r.at(-1)?r.at(-1)+' '+q:q;if(g.measureText(u).width>ancho&&r.at(-1))r.push(q);else r[r.length-1]=u}return r};
    // fila de opciones excluyentes, como .dos en la web
    function fila(id,x,y,an,ops,act,f){caja(x,y,an,58,COL.azulc);g.font=L(28,700);const me=ops.map(([,n])=>g.measureText(n).width+24),su=me.reduce((a,b)=>a+b),ex=(an-su)/ops.length;let u=x;ops.forEach(([v,n],i)=>{const w=me[i]+ex,s=v===act,e=zona(id+v,u,y,w,58,()=>f(v));if(s)caja(u,y,w,58,COL.bur);else if(e)caja(u,y,w,58,COL.azul);txt(n,u+w/2,y+39,28,s?700:500,s?'#fff':COL.tinta,'center');u+=w})}
    const boton=(id,x,y,an,t,f,vivo=true)=>{const e=zona(id,x,y,an,58,f);caja(x,y,an,58,vivo?(e?'#5f2430':COL.bur):e?COL.azul:COL.azulc);txt(t,x+an/2,y+40,30,700,vivo?'#fff':COL.tinta,'center')};
    // dib repinta la hoja entera; solo se llama si cambia algo
    const M={m,w,h,W,H,g,txt,caja,area:zona,parte,fila,boton,sucio:true,encima:()=>encima,suelta(){encima=null},zona:(u,v)=>zonas.find(z=>u>=z.x&&v>=z.y&&u<=z.x+z.w&&v<=z.y+z.h),
      pinta(sobre,dib){if(!m.visible)return;if(sobre!==encima){encima=sobre;M.sucio=true}if(!M.sucio)return;M.sucio=false;zonas=[];dib();t.needsUpdate=true}};return M}
  // ---------- menu
  const menu=(()=>{const M=hoja(1360,930,.86,900),{m,W,H,g,txt,caja,area:zona,parte,fila,boton}=M,fotos={},foto=u=>fotos[u]??=(()=>{const i=new Image();i.onload=()=>{M.sucio=true};i.src=u;return i})();
    function plano(x,y,an){const k=an/20.2,X=v=>x+(v+.4)*k,Z=v=>y+(v+1.8)*k,poli=(P,col)=>{g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](X(p[0]),Z(p[1])));g.closePath();g.fillStyle=col;g.fill()};
      poli([[-.33,-.3],[11.05,-.3],[11.05,-1.65],[18.4,-1.65],[18.4,2.7],[16.43,2.7],[16.43,8.3],[7.4,8.3],[7.4,4.31],[-.33,4.31]],'#5b544c');poli([[16.43,2.7],[18.4,2.7],[18.4,-1.13],[19.45,-1.13],[19.45,7.25],[18.42,7.25],[18.42,8.05],[16.43,8.05]],'#e6dccb');
      for(const s in D.rooms)poli(D.rooms[s].poly,s===c.sala()?'#fff':M.encima()==='sala'+s?'#f3e6e8':'#dfe5e9');for(const o of D.O)if(o.y[0]<.01){const a=o.ax==='x'?[o.a[0],o.s[0],o.a[1],o.s[1]]:[o.s[0],o.a[0],o.s[1],o.a[1]];caja(X(a[0])-1,Z(a[1])-1,(a[2]-a[0])*k+2,(a[3]-a[1])*k+2,'#efe9de')}
      g.fillStyle='rgba(46,42,38,.20)';for(const[a,b,p,q]of D.solids)if(b>-50)g.fillRect(X(a),Z(b),(p-a)*k,(q-b)*k);
      g.save();g.translate(X(cabeza.x),Z(cabeza.z));g.rotate(Math.atan2(frente.x,-frente.z));g.fillStyle='rgba(122,47,61,.3)';g.beginPath();g.moveTo(0,0);g.arc(0,0,46,-Math.PI/2-.5,-Math.PI/2+.5);g.fill();g.fillStyle=COL.bur;g.beginPath();g.arc(0,0,9,0,7);g.fill();g.restore()}
    function ayuda(){caja(0,0,W,H,COL.blanco);caja(0,0,W,190,COL.azul);txt('Nuestra casa',70,122,84,800);const mano=manos.some(x=>x.src?.hand),mira=porOjo();let y=300;
      for(const[a,b]of mira?[['Señalar','El punto del centro va donde miras.'],['Ir a un sitio','Mira al suelo y toca la pantalla.'],['Abrir armarios y cajones','Míralos y toca.'],['Menú','Mira a una pared o al techo y toca.'],['Girar','Gira sobre ti mismo.']]:mano?[['Ir a un sitio','Señala el suelo con la mano derecha y pellizca.'],['Abrir armarios y cajones','Señálalos y pellizca.'],['Menú','Pellizca con la mano izquierda.'],['Escala','Todo está a tamaño real y a la altura de tus ojos.']]
        :[['Ir a un sitio','Señala el suelo y aprieta el gatillo.'],['Caminar','Palanca izquierda. Apriétala para ir más deprisa.'],['Girar','Palanca derecha, a los lados.'],['Abrir armarios y cajones','Señálalos y aprieta el gatillo.'],['Menú','A, B, X o Y: habitaciones, hora, suelos, medir y más.'],['Escala','Todo está a tamaño real y a la altura de tus ojos.']]){txt(a,70,y,40,800,COL.bur);txt(b,500,y,38);y+=88}
      txt(mira?'Toca la pantalla para empezar.':mano?'Pellizca para empezar.':'Aprieta el gatillo para empezar.',70,H-50,38,700,COL.gris)}
    function opciones(){const s=c.sala(),nom=k=>D.rooms[k]?.n||c.NOM[k];caja(0,0,W,H,COL.blanco);caja(0,0,600,H,COL.azul);
      txt(nom(s),36,74,54,800);plano(36,100,528);
      const S=['hall','salon','cocina','principal','banoP','dormC','dormA','estudio','bano2','pasillo','terraza'];S.forEach((k,i)=>{const x=i<6?36:330,y=396+(i<6?i:i-6)*62,an=i<6?282:234,yo_=k===s,e=zona('sala'+k,x,y,an,62,()=>{M.cierra();aOscuras(()=>{const p=c.PUNTOS[k];ponte(p[0],p[1],p[2])})});if(e)caja(x,y+3,an,56,'#dbe5ea');if(yo_)caja(x,y+15,6,32,COL.bur);txt(nom(k),x+20,y+42,32,yo_?800:500,yo_||e?COL.bur:COL.tinta)});
      txt('Altura',36,836,30,800);fila('alt',150,798,414,[['0','De pie'],['1','Sentado']],sentado?'1':'0',v=>{sentado=v==='1';altura();M.sucio=true});txt(ips?`${ips} imágenes por segundo`:'',36,900,24,500,COL.gris);
      const x0=640,an=684,x1=x0+190,a1=an-190;let y=36;
      const V=c.versiones(s),va=c.ver(s).id,n=Math.max(3,V.length),fw=(an-16*(n-1))/n,fh=fw*.61;txt('Versión de esta habitación',x0,y+26,30,800);y+=44;
      V.forEach((v,i)=>{const x=x0+i*(fw+16),e=zona('ver'+v.id,x,y,fw,fh+66,()=>{if(v.id!==va)aOscuras(()=>{devuelve();return c.cambia({[s]:v.id})})}),im=foto('data/mini/'+c.foto(s,v.id)+'.webp');caja(x,y,fw,fh,COL.azulc);if(im.complete&&im.naturalWidth)g.drawImage(im,x,y,fw,fh);if(v.id===va){g.strokeStyle=COL.bur;g.lineWidth=6;g.strokeRect(x+3,y+3,fw-6,fh-6)}parte(v.n,fw,25,v.id===va?800:500).slice(0,2).forEach((l,j)=>txt(l,x,y+fh+28+j*26,25,v.id===va?800:500,v.id===va||e?COL.bur:COL.tinta))});y+=fh+82;
      const tema=D.temas.filter(t=>!t.salas),act=tema.find(t=>D.salas.every(k=>st.usa[k]===(D.geo[c.cl(k,t.id)]?t.id:'estandar')))?.id;txt('Toda la casa',x0,y+39,30,800);fila('tema',x1,y,a1,tema.map(t=>[t.id,t.n]),act,v=>{if(v!==act)aOscuras(()=>{devuelve();return c.cambia(Object.fromEntries(D.salas.map(k=>[k,D.geo[c.cl(k,v)]?v:'estandar'])))})});y+=80;
      txt('Suelo',x0,y+39,30,800);const sw=(a1-32)/3;c.SUELOS.forEach(([k,nm],i)=>{const x=x1+i*(sw+16),e=zona('suelo'+k,x,y,sw,96,async()=>{st.suelo=k;c.marca();c.guarda();M.sucio=true;await c.ponSuelo()}),im=foto('tex/suelo_'+k+'.jpg');caja(x,y,sw,60,COL.azulc);if(im.complete&&im.naturalWidth)g.drawImage(im,0,0,im.naturalWidth,im.naturalWidth*60/sw,x,y,sw,60);const a=st.suelo===k;if(a){g.strokeStyle=COL.bur;g.lineWidth=6;g.strokeRect(x+3,y+3,sw-6,54)}txt(nm,x,y+88,25,a?800:500,a||e?COL.bur:COL.tinta)});y+=118;
      if(s==='salon'){txt('Pared de la tele',x0,y+39,26,800);fila('tele',x1,y,a1,[['piedra','Piedra'],['lisa','Lisa']],st.tele,v=>{st.tele=v;c.marca();c.guarda();M.sucio=true;c.ponTele()});y+=80}
      // la hora: el tramo claro es de dia
      const pon=f=>aOscuras(async()=>{f();c.marca();await c.cambiaLuz();M.sucio=true}),H0=5,H1=23.5,[am,an2]=salidaPuesta(st.est),px=v=>x1+(v-H0)/(H1-H0)*a1;txt(textoHora(st.hora),x0,y+45,54,800);
      zona('hora',x1,y-6,a1,72,u=>pon(()=>{st.hora=Math.round((H0+u/a1*(H1-H0))*4)/4}));caja(x1,y+24,a1,12,'#4d6a86');caja(px(am),y+24,px(an2)-px(am),12,'#e0992f');g.beginPath();g.arc(px(st.hora),y+30,17,0,7);g.fillStyle=COL.bur;g.fill();g.strokeStyle='#fff';g.lineWidth=4;g.stroke();y+=76;
      fila('est',x0,y,an,Object.entries(ESTACIONES).map(([k,v])=>[k,v.n]),st.est,v=>pon(()=>{st.est=v}));y+=74;
      txt('Luces',x0,y+39,30,800);fila('lamp',x1,y,a1,[['auto','Automáticas'],['si','Encendidas'],['no','Apagadas']],st.lamp,v=>pon(()=>{st.lamp=v}));
      boton('medir',x0,H-86,170,midiendo?'Terminar':'Medir',()=>{M.cierra();mide(!midiendo)},false);boton('mover',x0+186,H-86,250,moviendo?'Terminar':'Mover muebles',()=>{M.cierra();mueve(!moviendo)},false);boton('sal',x1+a1-220,H-86,220,'Salir de VR',()=>ses?.end())}
    const pinta=M.pinta;return Object.assign(M,{modo:'ayuda',
      abre(modo='opciones'){M.modo=modo;const f=V3(frente.x,0,frente.z);if(f.lengthSq()<1e-4)f.set(0,0,-1);f.normalize();m.position.copy(cabeza).addScaledVector(f,.95);m.position.y=cabeza.y-.10;m.lookAt(cabeza);m.visible=true;M.sucio=true},
      cierra(){m.visible=false;M.suelta()},alterna(){if(ocupado)return;m.visible?M.cierra():M.abre()},
      pinta:sobre=>pinta(sobre,()=>M.modo==='ayuda'?ayuda():opciones())})})();

  // ---------- medir: el calculo es el de medir.js; aqui van las cotas en su sitio, a tamano real, y la ficha con el resultado
  const ajuste=h=>c.medidas().ajusta(h,q=>q.distanceTo(h.point)/Math.max(.8,h.distance),.022);
  const ficha=hoja(900,296,.56,850);let gira=0,sigue=true,porta=null;const fp=V3();
  function mide(si){if(si&&moviendo)mueve(false);midiendo=si;const Q=c.medidas();Q.pon('mueble');Q.limpia();ficha.m.visible=si;ficha.sucio=true;sigue=true;cotas.visible=false;if(si){gira=Math.atan2(-frente.x,-frente.z);fp.copy(cabeza)}}
  const gesto=()=>porOjo()?'toca la pantalla':manos.some(x=>x.src?.hand)?'pellizca':'aprieta el gatillo';
  function pintaFicha(){const F=ficha,Q=c.medidas(),p=gesto();let[t,x]=Q.texto;if(!Q.cosas&&t!=='Sin medida')[t,x]=Q.modo==='mueble'?['Medir',`Señala un mueble, una pared o el suelo y ${p}.`]:['Dos puntos',`Señala el primer punto y ${p}. En esquinas y bordes se ajusta solo.`];else if(Q.A)[t,x]=[vivo||'Dos puntos','Señala el segundo punto y '+p+'.'];x=x.replace(/ ?Toca para medir otra vez\./,'');
    F.caja(0,0,F.W,F.H,COL.blanco);F.txt(t,32,62,50,800,COL.bur);F.parte(x,836,31,500).slice(0,2).forEach((l,i)=>F.txt(l,32,110+i*38,31));F.fila('modo',32,206,540,[['mueble','Mueble o hueco'],['puntos','Dos puntos']],Q.modo,v=>{Q.pon(v);F.sucio=true});F.boton('fin',668,206,200,'Terminar',()=>mide(false))}
  // la ficha se lleva en la mano que no senala, como una libreta; con un solo mando, delante y por debajo de la vista
  const donde=V3();function llevaFicha(dt){if(!enMano())return;if(!porta?.src||porta===ultima&&!porta.src.hand)porta=manos.find(x=>x.src&&x!==ultima&&(ultima||x.src.handedness==='left'))||manos.find(x=>x.src?.handedness==='left')||null;if(porta?.src?.hand&&porta.src.handedness!=='left')porta=manos.find(x=>x.src?.handedness==='left')||null;
    const n=manos.filter(x=>x.src).length>1&&porta?.src?(porta.src.hand?porta.h.visible&&porta.h.joints?.wrist:porta.agarre.visible&&porta.agarre):null,m=(moviendo?fichaM:ficha).m;
    if(n){donde.setFromMatrixPosition(n.matrixWorld);donde.y+=.13;m.scale.setScalar(.57);if(m.position.distanceTo(donde)>.6)m.position.copy(donde);else m.position.lerp(donde,1-Math.exp(-dt*18));m.lookAt(cabeza);return}
    m.scale.setScalar(1);const a=Math.atan2(-frente.x,-frente.z);let e=Math.atan2(Math.sin(a-gira),Math.cos(a-gira));if(Math.abs(e)>.6||fp.distanceTo(cabeza)>.25)sigue=true;const k=sigue?1-Math.exp(-dt*6):0;gira+=e*k;fp.lerp(cabeza,k);if(Math.abs(e)<.03&&fp.distanceTo(cabeza)<.02)sigue=false;
    m.position.set(fp.x-Math.sin(gira)*.86,fp.y-(porOjo()?.8:.6),fp.z-Math.cos(gira)*.86);m.lookAt(fp)}
  const cotas=new T.Group();cotas.visible=false;sc.add(cotas);
  const palo=new T.CylinderGeometry(1,1,1,8,1,true).rotateX(Math.PI/2),bola=new T.SphereGeometry(1,16,12),mat=(col,o={})=>new T.MeshBasicMaterial({color:col,toneMapped:false,...o}),mNuc=mat(COL.bur),mFun=mat(COL.blanco,{side:T.BackSide}),mTras=mat(COL.blanco,{transparent:true,opacity:.4,depthTest:false,depthWrite:false});
  const lineas=[],bolas=[],rotulos=[],nueva=(L,i,f)=>L[i]??=(x=>{cotas.add(x);return x})(f()),grupo=g=>()=>{const x=new T.Group();x.add(new T.Mesh(g,mTras),new T.Mesh(g,mFun),new T.Mesh(g,mNuc));x.children[0].renderOrder=780;return x};
  function rotulo(){const cv=document.createElement('canvas');cv.width=320;cv.height=88;const g=cv.getContext('2d'),t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:t,toneMapped:false,depthTest:false,depthWrite:false,transparent:true}));m.renderOrder=800;let ya='';
    m.pon=s=>{if(s===ya)return;ya=s;g.font='700 58px "Alegreya Sans",Calibri,sans-serif';const w=Math.min(320,Math.ceil(g.measureText(s).width)+36);g.fillStyle=COL.blanco;g.fillRect(0,0,320,88);g.fillStyle=COL.bur;g.textAlign='center';g.textBaseline='middle';g.fillText(s,w/2,46);const u=m.geometry.attributes.uv;u.setX(1,w/320);u.setX(3,w/320);u.needsUpdate=true;m.an=w/88;t.needsUpdate=true};return m}
  let vivo='',mejor={},de=null,suyas=null;const enLinea=(a,b)=>{const v=b.clone().sub(a),l=v.length();if(l<1.6)return a.clone().lerp(b,.5);// de las largas se rotula el trozo que se mira
    v.divideScalar(l);const w=a.clone().sub(cabeza),k=v.dot(frente),n=1-k*k,t=n<.05?l/2:(k*w.dot(frente)-w.dot(v))/n;return a.clone().addScaledVector(v,Math.max(.3,Math.min(l-.3,t)))};
  function dibujaCotas(golpe){const Q=c.medidas(),K=moviendo?suyas:Q.cosas,L=(K?.l||[]).map(l=>({...l,t:l.f?l.t:''})),P=[...(K?.p||[])];if(K!==de){de=K;mejor={}}
    // de cada medida se rotula la arista mas cercana
    for(const g of new Set(L.map(l=>l.g).filter(Boolean))){let i=mejor[g]??-1;const dis=l=>enLinea(l.a,l.b).distanceTo(cabeza);L.forEach((l,j)=>{if(l.g===g&&l.v&&(i<0||dis(l)<dis(L[i])-.2))i=j});if(i>=0){mejor[g]=i;L[i].f=1;L[i].t=L[i].v}}
    let v='';if(midiendo&&Q.modo==='puntos'&&golpe){const p=ajuste(golpe);P.push(p);if(Q.A){v=Math.round(p.distanceTo(Q.A)*100)+' cm';L.push({a:Q.A,b:p,t:v,f:1})}}if(v!==vivo){vivo=v;ficha.sucio=true}
    cotas.visible=L.length+P.length>0;let n=0;for(const l of L){const x=nueva(lineas,n++,grupo(palo)),len=l.a.distanceTo(l.b);x.visible=len>.002;if(!x.visible)continue;x.position.copy(l.a).lerp(l.b,.5);x.lookAt(l.b);const r=Math.max(.0012,Math.min(.009,x.position.distanceTo(cabeza)*.0014))*(l.f?1.5:.75);x.children.forEach((q,i)=>q.scale.set(r*[1,2,1][i],r*[1,2,1][i],len))}for(;n<lineas.length;n++)lineas[n].visible=false;
    n=0;for(const p of P){const x=nueva(bolas,n++,grupo(bola)),r=Math.max(.004,p.distanceTo(cabeza)*.0042);x.visible=true;x.position.copy(p);x.children.forEach((q,i)=>q.scale.setScalar(r*[1,1.4,1][i]))}for(;n<bolas.length;n++)bolas[n].visible=false;
    n=0;const puestos=[];for(const l of L){if(!l.t)continue;const x=nueva(rotulos,n++,rotulo),p=enLinea(l.a,l.b),s=p.distanceTo(cabeza),h=Math.max(.022,s*.036);x.visible=true;x.pon(l.t);x.scale.set(h*x.an,h,1);
      // si dos quedan encima, el segundo sube
      const dir=p.clone().sub(cabeza).divideScalar(s);for(let k=0;k<6;k++){const z=puestos.find(q=>Math.abs(q.y-dir.y)<.043&&Math.hypot(q.x-dir.x,q.z-dir.z)<.036*(q.an+x.an)/2+.006);if(!z)break;dir.y=z.y+.045}dir.an=x.an;puestos.push(dir);x.position.copy(cabeza).addScaledVector(dir,s);x.lookAt(cabeza)}for(;n<rotulos.length;n++)rotulos[n].visible=false}

  // ---------- mover muebles, solo para probar: no se guarda nada y al salir de VR (o al cambiar de version) todo vuelve a su sitio.
  // Mismo movimiento que en editor.js (coloca y dist de casa.js); la luz de las lamparas no se recalcula, el sol si
  const fichaM=hoja(900,372,.56,850),antes=new Map();let sel=-1,arr=null,aviso='';const DE=c.dist,redondo=v=>Math.round(v*100)/100;
  function mueve(si){if(si&&midiendo)mide(false);if(arr)suelta();moviendo=si;sel=-1;aviso='';suyas=null;fichaM.m.visible=si;fichaM.sucio=true;sigue=true;cotas.visible=false;if(si){gira=Math.atan2(-frente.x,-frente.z);fp.copy(cabeza)}}
  function pon(i,t,rapido){if(!antes.has(i))antes.set(i,DE[i]?.slice());if(t)DE[i]=t;else delete DE[i];if(rapido){c.coloca(i,t,true);D.objetos.forEach((x,j)=>{if(x.con===i)c.coloca(j,c.donde(j),true)})}else{c.coloca(i);c.hazRejilla()}marca(i);fichaM.sucio=true}
  const original=i=>{pon(i,antes.get(i)?.slice());antes.delete(i)};function devuelve(){if(arr)arr=null;for(const i of[...antes.keys()])original(i);suyas=null;sel=-1;fichaM.sucio=true}
  // hueco hasta la pared o el mueble mas cercano por los cuatro lados, dibujado en el suelo
  function marca(i){if(DE[i]?.[3]){suyas=null;return}const O=D.objetos[i],K=c.contorno(i),X=K.map(p=>p[0]),Z=K.map(p=>p[1]),a=Math.min(...X),b=Math.min(...Z),e=Math.max(...X),f=Math.max(...Z),r=[9,9,9,9],P=(x,z)=>V3(x,.02,z);
    const ve=(x0,z0,x1,z1)=>{if(z1>b+.02&&z0<f-.02){if(x1<=a+.03)r[0]=Math.min(r[0],a-x1);if(x0>=e-.03)r[1]=Math.min(r[1],x0-e)}if(x1>a+.02&&x0<e-.02){if(z1<=b+.03)r[2]=Math.min(r[2],b-z1);if(z0>=f-.03)r[3]=Math.min(r[3],z0-f)}};
    for(const[x,z,u,v]of D.walls)ve(Math.min(x,u),Math.min(z,v),Math.max(x,u),Math.max(z,v));D.solids.forEach((s,k)=>{if(!O.solidos.includes(k)&&s[1]>-50)ve(...s)});
    const mx=(a+e)/2,mz=(b+f)/2,l=K.map((p,k)=>({a:P(...p),b:P(...K[(k+1)%4])}));[[a,mz,-1,0],[e,mz,1,0],[mx,b,0,-1],[mx,f,0,1]].forEach(([x,z,u,v],k)=>{const g=Math.max(0,r[k]);if(g<5&&g>.015)l.push({a:P(x,z),b:P(x+u*g,z+v*g),t:Math.round(g*100)+' cm',f:1})});suyas={l,p:[]}}
  function agarra(m){if(!ses||ocupado||falta||arr||m===porta&&!m.ojo||m.src.hand&&m.src.handedness==='left')return false;if(apunta(m)?.menu)return false;rayoDe(m);const h=tiro(o,d,[...mallas,...espejos].filter(x=>x.visible&&!D.M[x.id_].glass),LEJOS);if(!h)return false;
    let i=h.object.rg.find(([,a,n])=>h.face.a>=a&&h.face.a<a+n)?.[0]??-1;if(D.objetos[i]?.puerta)i=D.objetos[i].con??-1;if(i<0){sel=-1;suyas=null;aviso='Eso es fijo.';fichaM.sucio=true;return false}
    aviso='';sel=i;pulso(m);const p=V3().copy(d).multiplyScalar(h.distance).add(o),t=(DE[i]||[0,0,0,0]).slice();
    // desde arriba se arrastra por el suelo; a la altura de la mano, se lleva a la misma distancia
    arr={m,i,t,p,y:p.y,plano:o.y-p.y>.3&&d.y<-.15,l:h.distance};ultima=m;marca(i);fichaM.sucio=true;return true}
  function arrastra(dt){if(!arr)return;const{m}=arr;if(!m.ojo&&!m.g.visible)return;rayoDe(m);const e=arr.ejes||[0,0];if(Math.abs(e[1])>.2)arr.l=Math.max(.5,Math.min(7,arr.l-e[1]*dt*1.6));if(Math.abs(e[1])>.2&&arr.plano){arr.plano=false;arr.l=V3().copy(arr.p).distanceTo(o)}
    const l=arr.plano?(d.y<-.03?Math.min(7,(arr.y-o.y)/d.y):7):arr.l,x=o.x+d.x*l,z=o.z+d.z*l,t=[redondo(arr.t[0]+x-arr.p.x),redondo(arr.t[1]+z-arr.p.z),arr.t[2],0],v=DE[arr.i]||[0,0,0,0];if(t.some((q,k)=>Math.abs(q-v[k])>1e-4))pon(arr.i,t,true)}
  function suelta(){const i=arr.i;arr=null;if(DE[i])pon(i,DE[i]);fichaM.sucio=true}
  function rota(g){if(sel<0)return;const v=(arr?arr.t:DE[sel]||[0,0,0,0]).slice();v[2]=Math.round((v[2]*180/Math.PI+g)/15)*15*Math.PI/180;if(arr){arr.t=v;const n=DE[sel]?.slice()||v.slice();n[2]=v[2];pon(sel,n,true)}else pon(sel,v)}
  function pintaMueve(){const F=fichaM,t=DE[sel],v0=antes.get(sel)||[0,0,0,0],fuera=t?.[3];let a='Mover muebles',b=aviso?aviso+' Prueba con otro mueble.':porOjo()?'Mira un mueble y toca para cogerlo; toca otra vez para soltarlo.':`Señala un mueble, ${gesto()} sin soltar y llévalo.`;
    if(sel>=0){a=D.objetos[sel].n;const m=t?Math.round(Math.hypot(t[0]-v0[0],t[1]-v0[1])*100):0,g=t?Math.round((t[2]-v0[2])*180/Math.PI):0;b=fuera?'Quitado.':arr&&!arr.m.ojo&&!arr.m.src.hand?'Palanca de esa mano: girar, acercar y alejar.':[m&&`Movido ${m} cm.`,g&&`Girado ${Math.abs(g)}°.`].filter(Boolean).join(' ')||'En su sitio.'}
    F.caja(0,0,F.W,F.H,COL.blanco);F.txt(a,32,62,50,800,COL.bur);F.parte(b,836,31,500).slice(0,2).forEach((l,i)=>F.txt(l,32,110+i*38,31));const hay=sel>=0;
    if(hay){F.boton('gir',32,206,180,'Girar 15°',()=>rota(15),false);F.boton('qui',228,206,180,fuera?'Poner':'Quitar',()=>{const v=(DE[sel]||[0,0,0,0]).slice();v[3]=fuera?0:1;pon(sel,v)},false);if(antes.has(sel))F.boton('ori',424,206,250,'A su sitio',()=>original(sel),false)}
    if(antes.size)F.boton('todo',32,282,300,'Todo a su sitio',devuelve,false);F.boton('fin',668,282,200,'Terminar',()=>mueve(false))}

  // ---------- caminar
  let ips=0,nC=0,tC=0,vx=0,vz=0,cuentaSonda=0;
  function llega(){vx=vz=0;vistoEn=null;enSala(true)}
  function enSala(ya){yo.x=cabeza.x;yo.z=cabeza.z;yo.yaw=Math.atan2(-frente.x,-frente.z);const k=c.dondeEstoy(cabeza.x,cabeza.z);if(k&&(ya||k!==c.sala()))c.fijaSala(k,ya);else c.mira()}
  function anda(dt){let f=0,l=0,gira=0,prisa=false;
    for(const m of manos){const g=m.src?.gamepad;if(!g||m.src.hand)continue;const n=g.axes.length>=4?2:0,x=g.axes[n]||0,y=g.axes[n+1]||0,A=m.antes;
      if(arr?.m===m){arr.ejes=[x,y];if(Math.abs(x)>.7&&!A.x)rota(x>0?-15:15);A.x=Math.abs(x)>(A.x?.35:.7)}else if(m.src.handedness==='right'){if(Math.abs(x)>.7&&!A.x)gira=x>0?-1:1;A.x=Math.abs(x)>(A.x?.35:.7)}else{const r=Math.hypot(x,y),k=r>.15?(r-.15)/.85/r:0;l+=x*k;f-=y*k;prisa||=!!g.buttons[3]?.pressed}
      const b=!!(g.buttons[4]?.pressed||g.buttons[5]?.pressed);if(b&&!A.b)menu.alterna();A.b=b}
    if(gira&&!ocupado){const x=cabeza.x,z=cabeza.z,f=Math.atan2(-frente.x,-frente.z);ponte(x,z,f+gira*GIRO);menu.cierra()}
    const a=Math.atan2(-frente.x,-frente.z),v=(prisa?PRISA:PASEO)*(ocupado?0:1),tx=(-Math.sin(a)*f+Math.cos(a)*l)*v,tz=(-Math.cos(a)*f-Math.sin(a)*l)*v,s=1-Math.exp(-dt*12);vx+=(tx-vx)*s;vz+=(tz-vz)*s;const r=Math.hypot(vx,vz);vMeta=Math.min(1,r/PASEO)*.8;
    if(r>.4)menu.cierra();
    if(r>.02){const[x,z]=c.choca(cabeza.x+vx*dt,cabeza.z+vz*dt);rig.position.x+=x-cabeza.x;rig.position.z+=z-cabeza.z;rig.updateMatrixWorld(true);situa()}}
  function pintaManos(){for(const m of manos){const J=m.h.joints;if(!m.src?.hand||!m.h.visible||!J?.wrist){m.bolas.visible=false;continue}let i=0;const p=V3(),q=new T.Quaternion(),e=V3(),k=new T.Matrix4();for(const n in J){const j=J[n];if(i>24)break;j.matrix.decompose(p,q,e);e.setScalar(j.visible?Math.min(.011,j.jointRadius||.008):0);m.bolas.setMatrixAt(i++,k.compose(p,q,e))}m.bolas.instanceMatrix.needsUpdate=true;m.bolas.visible=true}}

  // ---------- un fotograma con las gafas puestas
  function cuadro(dt,marco){const rs=rd.xr.getReferenceSpace(),p=rs&&marco.getViewerPose(rs);if(!p)return;reloj+=dt;
    local.copy(p.transform.position);lq.copy(p.transform.orientation);
    if(falta){falta=false;rig.position.set(0,0,0);if(sentado)altura();else if(local.y<.6)rig.position.y=SENTADO-local.y;// sin suelo de referencia (movil): altura de ojos normal
      ponte(yo.x,yo.z,yo.yaw);llega();if(primera){primera=false;menu.abre('ayuda')}rig.visible=true}
    rig.updateMatrixWorld(true);situa();
    anda(dt);enSala(false);c.adapta(dt);mueveVelo(dt);
    // a que se apunta
    let sobre=null,enFicha=null,suelo_=null,golpe=null;const mirando=porOjo();if(mirando){for(const m of manos)m.rayo.visible=false;const a=ocupado?null:apunta(ojo);punto.visible=!!a&&!falta;if(a){const l=a.menu?a.t:Math.min(a.t,6);punto.position.copy(cabeza).addScaledVector(frente,l*.98);punto.lookAt(cabeza);punto.scale.setScalar(l*.0085);if(a.menu){const z=a.hoja.zona(...a.menu)?.id;if(a.hoja===menu)sobre=z??null;else enFicha=z??null}else if(a.golpe)golpe=a.golpe;else if(a.suelo)suelo_=a.suelo}}else punto.visible=false;
    for(const m of mirando?[]:manos){const a=ocupado?null:apunta(m),soloMenu=m.src?.hand&&m.src.handedness==='left'&&!a?.menu;m.rayo.visible=!!a&&!soloMenu;if(!m.rayo.visible)continue;m.rayo.scale.z=Math.max(.05,a.t);if(a.menu){const z=a.hoja.zona(...a.menu)?.id;if(a.hoja===menu)sobre=z??sobre;else enFicha=z??enFicha}else if(a.golpe&&(m===ultima||!golpe))golpe=a.golpe;else if(a.suelo)suelo_=a.suelo}
    menu.pinta(sobre);if(enMano()){llevaFicha(dt);if(moviendo)arrastra(dt);dibujaCotas(golpe);moviendo?fichaM.pinta(enFicha,pintaMueve):ficha.pinta(enFicha,pintaFicha)}
    marcaS.visible=!!suelo_&&!(menu.m.visible&&menu.modo==='ayuda');if(suelo_)marcaS.position.set(suelo_[0],.014,suelo_[1]);marcaS.updateMatrixWorld();pintaManos();
    // sombras y reflejos de sala pendientes, de uno en uno
    if(++cuentaSonda%5===0){const s=c.sondaMala();if(s){const O=[rig,menu.m,ficha.m,fichaM.m,cotas,marcaS,punto],v=O.map(x=>x.visible);O.forEach(x=>x.visible=false);muestra(null);rd.xr.enabled=false;c.capturaSonda(s);rd.xr.enabled=true;O.forEach((x,i)=>x.visible=v[i])}}
    c.sombras();c.entorno(cabeza);recorta();rd.xr.updateCamera(cam);reflejos();rd.render(sc,cam);
    nC++;tC+=dt;if(tC>=2){const v=Math.round(nC/tC);nC=tC=0;if(v!==ips){ips=v;if(menu.m.visible)menu.sucio=true}}}

  // ---------- entrar y salir
  let primera=true;
  async function entra(){if(ses||!c.listo())return;let s;try{s=await xr.requestSession('immersive-vr',{requiredFeatures:['local-floor'],optionalFeatures:['hand-tracking','layers']})}catch(e){console.error(e);c.pista('No se ha podido entrar en VR. Comprueba que las gafas están encendidas y conectadas.');return}
    c.prepara();ses=s;falta=true;hasta={};vistoEn=null;nMeta=0;velo.material.uniforms.n.value=1;c.calidad(true);rd.xr.enabled=true;rd.xr.setReferenceSpaceType('local-floor');rd.xr.setFoveation(.7);s.addEventListener('select',()=>{if(porOjo())pulsa(ojo)});rig.add(cam);cam.add(velo);
    try{await rd.xr.setSession(s)}catch(e){console.error(e);s.end().catch(()=>{});if(ses)sale();return}
    // si se recoloca la vista desde las gafas, se sigue en el mismo sitio de la casa
    rd.xr.getReferenceSpace()?.addEventListener?.('reset',()=>{falta=true});
    try{if(s.supportedFrameRates?.includes?.(72))await s.updateTargetFrameRate(72)}catch{}}
  function sale(){if(!ses)return;ses=null;ocupado=false;esperaVelo=null;rd.xr.enabled=false;velo.removeFromParent();cam.removeFromParent();cam.scale.set(1,1,1);rig.visible=marcaS.visible=false;menu.cierra();mide(false);mueve(false);devuelve();punto.visible=false;muestra(null);yo.pitch=-.05;yo.vx=yo.vz=0;yo.meta=null;c.calidad(false);c.tam();c.fijaSala(c.sala(),true);c.marca()}
  rd.xr.addEventListener('sessionend',sale);boton.onclick=entra;
  // el boton sale si el navegador puede: con gafas, o con un movil Android para meterlo en un visor
  const mira=()=>xr.isSessionSupported('immersive-vr').then(b=>{boton.hidden=!b}).catch(()=>{boton.hidden=true});mira();xr.addEventListener?.('devicechange',mira);
  return{get activa(){return!!ses&&rd.xr.isPresenting},cuadro,entra,ponte,llega,menu,manos,cabeza,rig,vistas,get seVe(){return seVe},opacos,reflejos,aOscuras,mide,ficha,ray,cotas,get midiendo(){return midiendo},mueve,fichaM,devuelve,antes,get sel(){return sel},get arr(){return !!arr},get moviendo(){return moviendo},set movil(b){movil=b},get ocupado(){return ocupado}}}
