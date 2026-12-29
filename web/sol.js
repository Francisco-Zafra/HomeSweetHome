// Sol y cielo en vivo: sombras del sol dentro de casa, rebote precalculado, barrio y cielo para cualquier hora y estacion.
import * as T from 'three';import {sol,colorSol,colorCielo,lamparas,vecinos,SOLES,ESTACIONES} from './cielo.js';import {creaBarrio} from './barrio.js';
const lum=c=>.3*c[0]+.59*c[1]+.11*c[2],su=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},V3=()=>new T.Vector3();
export function iniciaSol(c){const{rd,sc,mallas,espejos,movil}=c;
  const TS=movil?2048:4096,rt=(n)=>{const r=new T.WebGLRenderTarget(n,n,{depthTexture:new T.DepthTexture(n,n,T.UnsignedIntType),generateMipmaps:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});r.depthTexture.minFilter=r.depthTexture.magFilter=T.NearestFilter;return r},RS=rt(TS),RB=rt(2048);
  const uni={uSolC:{value:V3()},uSolD:{value:V3()},uSolV:{value:V3()},uMatS:{value:new T.Matrix4()},uSomS:{value:RS.depthTexture},uEsc:{value:new T.Vector3()},uCie:{value:V3()},uHall:{value:0}};
  const ub={uSol:uni.uSolD,uSolB:{value:V3()},uCieB:{value:V3()},uNie:{value:V3()},uNieS:{value:V3()},uCen:{value:V3()},uNoc:{value:0},uEstr:{value:0},uV:{value:1},uEst:{value:1},uSomB:{value:RB.depthTexture},uMatB:{value:new T.Matrix4()}};
  const B=creaBarrio(ub,movil);sc.add(B.malla);
  const cielo=new T.Mesh(new T.SphereGeometry(10500,32,20),new T.ShaderMaterial({uniforms:ub,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`precision highp float;varying vec3 d;uniform vec3 uSol,uSolB,uNie,uNieS,uCen;uniform float uEstr,uV;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   void main(){vec3 D=normalize(d);float y=max(D.y,0.),s=max(dot(D,uSol),0.);vec3 o=mix(uNie,uCen,pow(y,.42));o+=uNieS*pow(s,8.)*exp(-y*5.)+uSolB*(.10*pow(s,60.)+.05*pow(s,9.));
    if(D.y>.01){vec2 p=D.xz/(D.y+.12)*1.4;float n=vn(p*1.3+3.)*.5+vn(p*3.1)*.27+vn(p*7.3)*.15+vn(p*15.)*.08;float k=smoothstep(.56,.86,n)*smoothstep(.02,.18,D.y)*.55;o=mix(o,uNie*.85+uSolB*(.18+.3*s*s)+uNieS*.5,k);}
    o+=uSolB*22.*smoothstep(.99986,.99993,dot(D,uSol));if(uEstr>0.){vec2 q=vec2(atan(D.z,D.x)*140.,D.y*170.),i=floor(q);float r=h(i);o+=vec3(.16)*uEstr*step(.988,r)*smoothstep(.45,.1,length(fract(q)-.5))*smoothstep(.03,.25,D.y)*(.4+r*8.-7.6);}
    gl_FragColor=vec4(o*uV,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}));cielo.renderOrder=-5;cielo.frustumCulled=false;sc.add(cielo);
  // ---- sombras: camara ortografica desde el sol, ajustada a la caja que interesa
  const cs=new T.OrthographicCamera(),prof=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false}),s2=new T.Scene(),caja2=new T.Mesh(new T.BoxGeometry(11,19,4.2).translate(12.9,-.1,6.2));for(const m of[B.propio,caja2])s2.add(m);
  const mB=new T.Mesh(B.malla.geometry,prof);mB.frustumCulled=false;s2.add(mB);s2.overrideMaterial=prof;
  function encuadra(v,b,fondo){const u=Math.abs(v.y)>.98?new T.Vector3(1,0,0):new T.Vector3(0,1,0),C=new T.Vector3((b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2);cs.up.copy(u);cs.position.copy(C).addScaledVector(v,fondo);cs.lookAt(C);cs.updateMatrixWorld();cs.matrixWorldInverse.copy(cs.matrixWorld).invert();let x=0,y=0;const p=V3();for(let i=0;i<8;i++){p.set(b[i&1?3:0],b[i&2?4:1],b[i&4?5:2]).applyMatrix4(cs.matrixWorldInverse);x=Math.max(x,Math.abs(p.x));y=Math.max(y,Math.abs(p.y))}Object.assign(cs,{left:-x,right:x,top:y,bottom:-y,near:.1,far:fondo*2});cs.updateProjectionMatrix();return[2*x,2*y,fondo*2]}
  // forjado macizo sobre los techos: sin el, el sol se colaria por la junta con las paredes
  const forj=new T.Group();for(const[a,b,x,z,y]of[[-.33,-.3,18.4,4.31,2.535],[7.4,4.3,16.43,8.3,2.535],[11.05,-1.65,18.4,-.3,2.535],[16.43,2.7,19.6,8.1,2.655],[18.4,-1.3,19.6,2.7,2.655]])forj.add(new T.Mesh(new T.BoxGeometry(x-a,.10,z-b).translate((a+x)/2,y+.05,(b+z)/2)));// y postes en las esquinas de cada sala, por la misma razon
  for(const P of[...Object.values(c.D.rooms).map(r=>r.poly),[[16.43,8.05],[16.43,2.7]],[[18.4,-1.41]]])for(const[x,z]of P)for(const a of[-1,1])for(const b of[-1,1])if(!c.dentro(x+a*.055,z+b*.055)&&!c.D.O.some(o=>{const[u,v]=o.ax==='x'?[x+a*.055,z+b*.055]:[z+b*.055,x+a*.055];return u>o.a[0]-.02&&u<o.a[1]+.02&&v>o.s[0]-.05&&v<o.s[1]+.05}))forj.add(new T.Mesh(new T.BoxGeometry(.10,2.6,.10).translate(x+a*.055,1.3,z+b*.055)));
  forj.visible=false;sc.add(forj);
  const FUERA=new Set(['foco','cristal','tul','bombilla','led','ledC','ledV','ledT']);
  function sombras(){const v=uni.uSolD.value;if(uni.uSolC.value.x<=0)return;const t0=rd.getRenderTarget(),cl=rd.clippingPlanes,xr=rd.xr.enabled;rd.clippingPlanes=[];rd.xr.enabled=false;
    const e=encuadra(v,[-.5,-.25,-1.75,19.75,3.0,8.45],45);uni.uEsc.value.set(...e);uni.uMatS.value.multiplyMatrices(cs.projectionMatrix,cs.matrixWorldInverse);
    const vis=[],todo=new Set([...mallas,...espejos]);for(const o of sc.children){vis.push([o,o.visible]);o.visible=o===forj||todo.has(o)&&!FUERA.has(o.id_)&&!o.material.userData?.d?.glass}const om=sc.overrideMaterial;sc.overrideMaterial=prof;rd.setRenderTarget(RS);rd.clear();rd.render(sc,cs);sc.overrideMaterial=om;for(const[o,q]of vis)o.visible=q;
    encuadra(v,[5,-9.6,-45,85,2,85],160);ub.uMatB.value.multiplyMatrices(cs.projectionMatrix,cs.matrixWorldInverse);rd.setRenderTarget(RB);rd.clear();rd.render(s2,cs);rd.setRenderTarget(t0);rd.clippingPlanes=cl;rd.xr.enabled=xr}
  // ---- rebote: una rejilla 3D por sala que se remezcla para la hora elegida
  const vol={},vacio=()=>{const t=new T.Data3DTexture(new Uint16Array(4),1,1,1);t.format=T.RGBAFormat;t.type=T.HalfFloatType;t.needsUpdate=true;return t};let info=null,bin=null;const H=T.DataUtils.toHalfFloat;
  function volumen(k){if(vol[k])return vol[k];const q=info?.salas[k];if(!q)return vol[k]={a:vacio(),b:vacio(),lo:V3(),hi:new T.Vector3(1,1,1),n:0};const[nx,ny,nz]=q.n,mk=()=>{const t=new T.Data3DTexture(new Uint16Array(nx*ny*nz*4),nx,nz,ny);t.format=T.RGBAFormat;t.type=T.HalfFloatType;t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;return t};return vol[k]={a:mk(),b:mk(),lo:new T.Vector3(q.b[0],q.b[1],q.b[2]),hi:new T.Vector3(q.b[3],q.b[4],q.b[5]),n:nx*ny*nz,q}}
  let est={},media={};
  function rebote(){const C=est.sol;for(const k in info.salas){const v=volumen(k),q=v.q,n=v.n,A=v.a.image.data,D=v.b.image.data,W=est.vec,m=[0,0,0];if(C[0]>0)for(const[i,w]of W)for(let c=0;c<3;c++)m[c]+=q.me[i][c]*w*C[c];media[k]=m.map(x=>x*Math.PI);
      for(let p=0;p<n;p++){const r=[0,0,0],d=[0,0,0];if(C[0]>0)for(const[i,w]of W){const o=q.off+(i*n+p)*6,g=q.mx[i]*w;let l=0;for(let c=0;c<3;c++){const t=bin[o+c]/255,e=t*t*t*g;r[c]+=e*C[c];l+=e*[.3,.59,.11][c]}for(let c=0;c<3;c++)d[c]+=l*(bin[o+3+c]-127.5)/127.5}
        let l=1e-6;for(const[,w]of W)l+=0;const L=lum([r[0]/(C[0]||1),r[1]/(C[1]||1),r[2]/(C[2]||1)])+1e-6;for(let c=0;c<3;c++){A[4*p+c]=H(r[c]*Math.PI);D[4*p+c]=H(d[c]/L)}}v.a.needsUpdate=v.b.needsUpdate=true}}
  const api={uni,ub,cielo,barrio:B.malla,volumen,get est(){return est},media:k=>media[k]||[0,0,0],
    async carga(J,baja){info=await J('data/sol.json');bin=new Uint8Array(await(await baja('data/sol.bin')).arrayBuffer())},
    // calcula todo lo que depende de la hora. lamp: auto, si o no
    pon(e,hora,lamp){const s=sol(e,hora),C=colorSol(s.alt),K=colorCielo(s.alt),L=lamp==='si'?1:lamp==='no'?0:lamparas(s.alt);est={...s,sol:C,cielo:K,lamp:L,vec:vecinos(s.dec,s.H)};uni.uSolD.value.set(...s.v);uni.uSolC.value.set(...C);uni.uCie.value.set(...K);
      const d=su(-1,20,s.alt),cre=su(-14,-1,s.alt)*(1-su(3,16,s.alt)),n=lamparas(s.alt),k=su(-9,2,s.alt),m=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
      ub.uSolB.value.set(...C.map(v=>v/20*1.25));ub.uCieB.value.set(...m([.010,.016,.034],[.60,.66,.76],Math.pow(d,.8)).map((v,i)=>v+[.055,.06,.095][i]*k*(1-d)));
      ub.uCen.value.set(...m([.0035,.006,.018],[.135,.30,.66],Math.pow(d,.7)).map((v,i)=>v+[.035,.055,.13][i]*k*(1-d)));ub.uNie.value.set(...m([.016,.021,.036],[.60,.74,.92],Math.pow(d,.75)).map((v,i)=>v+[.20,.17,.19][i]*k*(1-d)));ub.uNieS.value.set(...[1.05,.42,.13].map(v=>v*cre));ub.uNoc.value=n;ub.uEstr.value=1-su(-15,-7,s.alt);ub.uEst.value=Object.keys(ESTACIONES).indexOf(e);
      // el ojo se acostumbra a la luz de fuera
      const l=lum(ub.uSolB.value.toArray())*Math.max(0,s.v[1])*.8+lum(ub.uCieB.value.toArray());api.ojo=.74*Math.pow(Math.max(l,.016)/1.35,-.40);rebote();sombras()},
    sombras,volumenes:vol};
  return api}
// trozos de shader para los materiales de la casa
export const SOLFRAG=`uniform vec3 uSolC,uSolD,uEsc,uCie;uniform mat4 uMatS;uniform highp sampler2D uSomS;uniform float uLamp,uHall,uRngN,uMedC;uniform sampler2D uLmN,uDirN;uniform highp sampler3D uVa,uVb;uniform vec3 uVlo,uVhi;
// la entrada y el pasillo, que no tienen ventanas
float enHall(vec3 p){vec2 q=p.xz;vec2 a=max(max(vec2(7.73,0.)-q,q-vec2(11.73,1.35)),0.),b=max(max(vec2(10.78,1.35)-q,q-vec2(11.73,4.45)),0.),c=max(max(vec2(3.46,0.)-q,q-vec2(7.59,.95)),0.);return 1.-smoothstep(.10,1.25,min(length(a),min(length(b),length(c))));}
float solEn(vec3 p,vec3 n,float nl){vec4 q=uMatS*vec4(p+n*(.006+.016*(1.-nl)),1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s.xy,vec2(.001)))||any(greaterThan(s.xy,vec2(.999))))return 1.;
 float z=s.z-.00016-.0003*(1.-nl);
#ifdef GAFAS
 // con gafas: ocho muestras fijas, sin grano (un grano distinto en cada ojo molesta)
 float g=0.;vec2 k=.016/uEsc.xy;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.),h=2.39996*float(i);g+=step(z,texture2D(uSomS,s.xy+vec2(cos(h),sin(h))*r*k).r);}return g/8.;
#else
 float a=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),zb=0.,c=0.;vec2 e=1./uEsc.xy;
 for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*.055,h=a+2.39996*float(i);float d=texture2D(uSomS,s.xy+vec2(cos(h),sin(h))*r*e).r;if(d<z){zb+=d;c+=1.;}}
 if(c<.5)return 1.;float w=clamp((z-zb/c)*uEsc.z*.0048,.004,.06),o=0.;for(int i=0;i<16;i++){float r=sqrt((float(i)+.5)/16.)*w,h=a+2.39996*float(i);o+=step(z,texture2D(uSomS,s.xy+vec2(cos(h),sin(h))*r*e).r);}return o/16.;
#endif
}
`;
