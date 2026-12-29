// Medir: toca un mueble y salen sus medidas, toca el suelo y sale el hueco libre, o mide entre dos puntos. No cambia nada de la casa.
export function iniciaMedidas(c){const{T,D,$,st,cam,gl,mallas,espejos}=c,cv=$('cotas'),g=cv.getContext('2d');
  let modo='mueble',cosas=null,A=null,W=0,H=0,texto=['',''];const ray=new T.Raycaster(),V=(x,y,z)=>new T.Vector3(x,y,z),cm=m=>Math.round(m*100);
  const di=(t,x)=>{texto=[t,x];const p=$('mt'),b=document.createElement('b');b.textContent=t;p.replaceChildren(b,x)};
  const ayuda=()=>modo==='mueble'?di('Medir','Toca un mueble o una pared para ver sus medidas, o el suelo para ver el hueco libre.'):di('Dos puntos','Toca el primer punto. Cerca de una esquina o un borde, se ajusta solo.');
  const rango=(m,v)=>m.rg.find(([,a,n])=>v>=a&&v<a+n)?.[0]??-1;
  const golpes=e=>{const r=gl.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);ray.far=60;return ray.intersectObjects([...mallas,...espejos].filter(m=>m.visible),false).filter(h=>!st.maqueta||h.point.y<2.44)};

  // ---- mueble suelto: caja ajustada, aunque este girado, y altura de su superficie principal
  // de las mesas y comodas interesa el tablero, no el jarron que lleven encima
  const TABLERO=/^(Mesa|Mesilla|Mesita|Barra|Cómoda|Aparador|Mueble coral|Lavadora)/,ASIENTO=/^(Silla|Taburete [0-9])/;
  function mueble(i){let P=[],y0=9,y1=-9,canto=null;const Y=[];const alt=new Map(),nom=D.objetos[i].n;
    for(const m of[...mallas,...espejos]){const R=m.rg.filter(r=>r[0]===i);if(!R.length)continue;const p=m.geometry.attributes.position.array;
      for(const[,a,n]of R)for(let k=a;k<a+n;k++){P.push([p[3*k],p[3*k+2]]);Y.push(p[3*k+1]);y0=Math.min(y0,p[3*k+1]);y1=Math.max(y1,p[3*k+1])}
      const ix=m.geometry.index.array;for(let t=0;t<ix.length;t+=3){const q=ix[t];if(!R.some(([,a,n])=>q>=a&&q<a+n))continue;const[a,b,d]=[3*ix[t],3*ix[t+1],3*ix[t+2]],s=((p[b+2]-p[a+2])*(p[d]-p[a])-(p[b]-p[a])*(p[d+2]-p[a+2]))/2;if(s<=0||Math.max(p[a+1],p[b+1],p[d+1])-Math.min(p[a+1],p[b+1],p[d+1])>.006)continue;const y=Math.round(p[a+1]*100);const q2=alt.get(y)||[0,[]];q2[0]+=s;for(const k of[a,b,d])q2[1].push([p[k],p[k+2]]);alt.set(y,q2)}}
    if(!P.length||y1<-1)return null;let M=null,sup=0;const S=y=>alt.get(y)?.[0]||0,top=[...alt.keys()].filter(y=>y>8).sort((a,b)=>S(b)-S(a))[0];
    if(TABLERO.test(nom)&&top){sup=top;canto=P.filter((q,k)=>Y[k]>top/100-.035&&Y[k]<top/100+.006);P=[-1,0,1].flatMap(k=>S(top+k)>.25*S(top)?alt.get(top+k)[1]:[]);y1=top/100}
    for(let w=0;w<90;w++){const u=w*Math.PI/180,C=Math.cos(u),S=Math.sin(u);let a=1e9,b=1e9,d=-1e9,e=-1e9;for(const[x,z]of P){const p=x*C+z*S,q=z*C-x*S;if(p<a)a=p;if(p>d)d=p;if(q<b)b=q;if(q>e)e=q}const s=(d-a)*(e-b);if(!M||s<M.s*(M.w===0?.93:.999))M={w,s,C,S,a,b,d,e}}
    // el canto redondeado del tablero queda fuera de la cara de arriba: se suma
    if(canto){const{a,b,d,e}=M,h=.03;for(const[x,z]of canto){const p=x*M.C+z*M.S,q=z*M.C-x*M.S;if(p>a-h&&p<d+h&&q>b-h&&q<e+h){M.a=Math.min(M.a,p);M.d=Math.max(M.d,p);M.b=Math.min(M.b,q);M.e=Math.max(M.e,q)}}}
    const pt=(p,q)=>[p*M.C-q*M.S,p*M.S+q*M.C],q=[pt(M.a,M.b),pt(M.d,M.b),pt(M.d,M.e),pt(M.a,M.e)],l=M.d-M.a,f=M.e-M.b;
    if(ASIENTO.test(nom)&&!sup)for(const y of alt.keys())if(S(y)+S(y-1)+S(y+1)>.35*M.s&&y>sup)sup=y;
    return{q,l,f,y0:y0<.13?0:y0,y1,sup}}

  // ---- mueble fijo, pared o puerta: se busca toda la cara plana que contiene el punto
  function cara(h){const n=h.face.normal,o=h.point,hor=Math.abs(n.y)>.9;if(!hor&&Math.abs(n.y)>.1)return null;
    const u=hor?V(1,0,0):V(-n.z,0,n.x).normalize(),v=hor?V(0,0,1):V(0,1,0),N=801,m0=(N-1)/2,cr=!!D.M[h.object.id_]?.glass,B=new Uint8Array(N*N),a=V(),b=V(),d=V(),e1=V(),e2=V();
    for(const m of[...mallas,...espejos]){if(m.room!==h.object.room||!!D.M[m.id_]?.glass!==cr)continue;const p=m.geometry.attributes.position.array,ix=m.geometry.index.array;
      for(let t=0;t<ix.length;t+=3){a.fromArray(p,3*ix[t]).sub(o);if(Math.abs(a.dot(n))>.022)continue;b.fromArray(p,3*ix[t+1]).sub(o);if(Math.abs(b.dot(n))>.022)continue;d.fromArray(p,3*ix[t+2]).sub(o);if(Math.abs(d.dot(n))>.022)continue;
        e1.subVectors(b,a).cross(e2.subVectors(d,a)).normalize();if(e1.dot(n)<.95)continue;const w=rango(m,ix[t]);if(w>=0&&!D.objetos[w].puerta)continue;
        const U=[a.dot(u),b.dot(u),d.dot(u)],Q=[a.dot(v),b.dot(v),d.dot(v)],i0=Math.max(0,Math.round(Math.min(...U)*100+m0)),i1=Math.min(N-1,Math.round(Math.max(...U)*100+m0)-1),j0=Math.max(0,Math.round(Math.min(...Q)*100+m0)),j1=Math.min(N-1,Math.round(Math.max(...Q)*100+m0)-1);
        for(let j=j0;j<=j1;j++)B.fill(1,j*N+i0,j*N+i1+1)}}
    const J=[];let r=-1;for(let k=0;k<4&&r<0;k++)for(let y=-k;y<=k&&r<0;y++)for(let x=-k;x<=k;x++)if(B[(m0+y)*N+m0+x]){r=(m0+y)*N+m0+x;break}if(r<0)return null;
    let x0=N,x1=0,z0=N,z1=0;J.push(r);B[r]=2;while(J.length){const q=J.pop(),x=q%N,z=(q/N)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;for(const[k,t]of[[1,0],[-1,0],[0,1],[0,-1]])for(let s=1;s<=2;s++){const X=x+k*s,Z=z+t*s;if(X<0||Z<0||X>=N||Z>=N)break;const w=Z*N+X;if(B[w]===1){B[w]=2;J.push(w)}}}
    const U0=(x0-m0)/100,U1=(x1+1-m0)/100,Q0=(z0-m0)/100,Q1=(z1+1-m0)/100,at=(p,q)=>o.clone().addScaledVector(u,p).addScaledVector(v,q);
    return{n,hor,cr,l:U1-U0,f:Q1-Q0,e:[at(U0,Q0),at(U1,Q0),at(U1,Q1),at(U0,Q1)],b:hor?o.y:o.y+Q0,o}}
  const esPared=(p,n)=>D.walls.some(([a,b,d,e])=>{const x=Math.max(Math.min(a,d),Math.min(Math.max(a,d),p.x)),z=Math.max(Math.min(b,e),Math.min(Math.max(b,e),p.z));return Math.hypot(p.x-x,p.z-z)<.03&&(Math.abs(n.x)>.9?Math.abs(a-d)<.01:Math.abs(b-e)<.01)});

  // ---- hueco libre desde un punto del suelo, contra lo que hay de verdad a varias alturas
  const lanza=(o,d,k,L)=>{ray.set(o,d);ray.far=k;return ray.intersectObjects(L,false)[0]};
  function hueco(p,lz){const L=mallas.filter(m=>m.visible&&m.id_!=='foco'),mide=(x,z)=>{let k=20;for(const y of[.14,.35,.6,.85,1.2]){const h=lz(V(p.x,y,p.z),V(x,0,z),k,L);if(h)k=Math.min(k,h.distance)}
      // un vano de paso cuenta como final: se mide hasta la linea de la pared
      for(const o of D.O){if(o.y[0]>.01||(o.ax==='x')!==(x!==0))continue;const[q,w,s]=x?[p.x,p.z,x]:[p.z,p.x,z];if(w<o.s[0]||w>o.s[1])continue;const d=s>0?Math.min(...o.a)-q:q-Math.max(...o.a);if(d>.02)k=Math.min(k,d)}return k};
    const[a,b,d,e]=[mide(-1,0),mide(1,0),mide(0,-1),mide(0,1)];return[[V(p.x-a,.02,p.z),V(p.x+b,.02,p.z),a+b],[V(p.x,.02,p.z-d),V(p.x,.02,p.z+e),d+e]]}

  // ---- ajuste a esquinas y bordes rectos cercanos
  const pant=v=>{const q=v.clone().project(cam);return[(q.x+1)/2*W,(1-q.y)/2*H]};
  // lej: lo lejos que cae cada punto de donde se apunta (en la pantalla, pixeles; con gafas, angulo). R: hasta donde se ajusta
  const enPantalla=h=>{const o=pant(h.point);return ajusta(h,q=>{const s=pant(q);return Math.hypot(s[0]-o[0],s[1]-o[1])},c.movil?20:12)};
  function ajusta(h,lej,R){const p=h.object.geometry.attributes.position.array,v=[h.face.a,h.face.b,h.face.c].map(i=>V().fromArray(p,3*i));
    let m=v.map(q=>[lej(q),q]).sort((a,b)=>a[0]-b[0])[0];if(m[0]<R)return m[1];m=[R,null];
    for(const[i,j]of[[0,1],[1,2],[2,0]]){const d=v[j].clone().sub(v[i]),l=d.length();if(l<.03||Math.max(Math.abs(d.x),Math.abs(d.y),Math.abs(d.z))/l<.9995)continue;const q=v[i].clone().addScaledVector(d,Math.max(0,Math.min(1,h.point.clone().sub(v[i]).dot(d)/l/l))),s=lej(q);if(s<m[0])m=[s,q]}return m[1]||h.point.clone()}

  const toca=e=>resuelve(golpes(e),enPantalla,lanza);
  // L: lo que atraviesa el rayo, de cerca a lejos
  function resuelve(L,aj,lz){const h=L[0];if(!h){ayuda();limpia();return}
    if(modo==='puntos'){const p=aj(h);if(!A||cosas?.l.length){A=p;cosas={l:[],p:[p]};di('Dos puntos','Ahora toca el segundo punto.')}
      else{const d=p.clone().sub(A),t=d.length(),q=Math.hypot(d.x,d.z);cosas={l:[{a:A,b:p,t:cm(t)+' cm',f:1}],p:[A,p]};di(cm(t)+' cm',q>.02&&Math.abs(d.y)>.02?`En horizontal ${cm(q)} cm, en vertical ${cm(Math.abs(d.y))} cm. Toca para medir otra vez.`:'Toca para medir otra vez.')}
      c.pinta();return}
    const i=rango(h.object,h.face.a),O=D.objetos[i];
    if(O&&!O.puerta){const b=mueble(i);if(b){const al=b.y1-b.y0,plano=al<.05,lin=[],s=(k,y)=>V(b.q[k][0],y,b.q[k][1]);
        for(let k=0;k<4;k++){const j=(k+1)%4;lin.push({a:s(k,b.y0),b:s(j,b.y0),g:k%2?'f':'l'});if(!plano)lin.push({a:s(k,b.y1),b:s(j,b.y1),g:k%2?'f':'l'},{a:s(k,b.y0),b:s(k,b.y1),g:'h'})}
        rotula(lin,{l:cm(b.l),f:cm(b.f),h:cm(al)});const[M,N]=[Math.max(b.l,b.f),Math.min(b.l,b.f)];
        di(O.n,`${cm(M)} × ${cm(N)} cm`+(plano?'':`, ${cm(al)} de alto`)+(b.sup>8&&cm(b.y1)-b.sup>4?`. Asiento a ${b.sup} cm.`:'.'));cosas={l:lin,p:[]};c.pinta();return}}
    if(h.point.y<.03&&h.face.normal.y>.9){const l=hueco(h.point,lz);cosas={l:l.map(([a,b,d])=>({a,b,t:cm(d)+' cm',f:1})),p:[V(h.point.x,.02,h.point.z)]};const v=l.map(x=>cm(x[2])).sort((a,b)=>a-b);di('Hueco libre',`${v[0]} cm en un sentido y ${v[1]} cm en el otro, pasando por ese punto.`);c.pinta();return}
    // los tiradores y adornos pequenos no cuentan: se mira lo que hay justo detras
    let K=null;for(const q of L){if(q.distance>h.distance+.14)break;const w=rango(q.object,q.face.a);if(w>=0&&!D.objetos[w].puerta)continue;const k=cara(q);if(k&&(!K||K.l*K.f<.02))K=k;if(K&&K.l*K.f>=.02)break}
    if(!K||K.l<.02||K.f<.02){limpia();di('Sin medida','Esa pieza no tiene una cara plana. Prueba con «Dos puntos».');return}
    const lin=[0,1,2,3].map(k=>({a:K.e[k],b:K.e[(k+1)%4],g:k%2?'h':'l'}));rotula(lin,{l:cm(K.l),h:cm(K.f)});cosas={l:lin,p:[]};
    if(K.hor)di('Superficie',`${cm(Math.max(K.l,K.f))} × ${cm(Math.min(K.l,K.f))} cm, a ${cm(K.b)} cm del suelo.`);
    else{const P=!K.cr&&esPared(K.o,K.n);let f=0;if(!P&&!K.cr){f=9;const X=Math.abs(K.n.x)>.7,[q,w,s]=X?[K.o.x,K.o.z,K.n.x]:[K.o.z,K.o.x,K.n.z];for(const[a,b,d,e]of D.walls){const[p0,p1,t0,t1]=X?[a,d,b,e]:[b,e,a,d];if(Math.abs(p0-p1)>.01||w<Math.min(t0,t1)||w>Math.max(t0,t1))continue;const z=(q-p0)*Math.sign(s);if(z>.01)f=Math.min(f,z)}if(f>.9)f=0}
      di(K.cr?'Cristal':P?'Pared':'Frente',`${cm(K.l)} cm de ancho y ${cm(K.f)} de alto`+(f>.05?`, con ${cm(f)} de fondo`:'')+(!P&&K.b>.2?`. Empieza a ${cm(K.b)} cm del suelo.`:'.'))}c.pinta()}

  const rotula=(L,t)=>{for(const k in t){for(const l of L)if(l.g===k)l.v=t[k]+' cm'}};
  // ---- dibujo encima de la imagen
  function tam(){W=gl.clientWidth;H=gl.clientHeight;const d=Math.min(3,devicePixelRatio);cv.width=Math.round(W*d);cv.height=Math.round(H*d);g.setTransform(d,0,0,d,0,0)}
  function seg(a,b){const p=a.clone().applyMatrix4(cam.matrixWorldInverse),q=b.clone().applyMatrix4(cam.matrixWorldInverse),n=-.08;if(p.z>n&&q.z>n)return null;if(p.z>n)p.lerp(q,(n-p.z)/(q.z-p.z));else if(q.z>n)q.lerp(p,(n-q.z)/(p.z-q.z));
    const s=v=>{v.applyMatrix4(cam.projectionMatrix);return[(v.x+1)/2*W,(1-v.y)/2*H]};return[...s(p),...s(q)]}
  // parte del segmento que se ve en pantalla, para que el numero nunca quede fuera
  function dentro([x0,y0,x1,y1]){let a=0,b=1;const dx=x1-x0,dy=y1-y0,m=26;for(const[p,q]of[[-dx,x0-m],[dx,W-m-x0],[-dy,y0-m],[dy,H-m-y0]]){if(!p){if(q<0)return null;continue}const r=q/p;if(p<0)a=Math.max(a,r);else b=Math.min(b,r)}return a<b?[x0+dx*a,y0+dy*a,x0+dx*b,y0+dy*b]:null}
  function dibuja(){g.clearRect(0,0,W,H);if(!st.mide||!cosas)return;const R=cosas.l.map(l=>({...l,s:seg(l.a,l.b)})).filter(l=>l.s),mejor={};
    for(const l of R)if(l.v){const d=dentro(l.s);if(!d)continue;const n=l.a.clone().add(l.b).multiplyScalar(.5).distanceTo(cam.position)-Math.min(1.2,Math.hypot(d[2]-d[0],d[3]-d[1])/160);if(!mejor[l.g]||n<mejor[l.g].n)mejor[l.g]={n,l}}
    for(const k in mejor){mejor[k].l.f=1;mejor[k].l.t=mejor[k].l.v}
    const traza=(w,col,f)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();for(const l of R)if(!!l.f===f){g.moveTo(l.s[0],l.s[1]);g.lineTo(l.s[2],l.s[3])}g.stroke()};
    traza(3,'rgba(246,241,232,.7)',false);traza(1.2,'#7a2f3d',false);traza(6,'#fdfcfb',true);traza(2.6,'#7a2f3d',true);
    for(const p of cosas.p){const s=seg(p,p.clone().add(V(0,.0001,0)));if(!s)continue;g.beginPath();g.arc(s[0],s[1],6,0,7);g.fillStyle='#7a2f3d';g.fill();g.lineWidth=2.5;g.strokeStyle='#fdfcfb';g.stroke()}
    g.font='700 17px "Alegreya Sans",Calibri,sans-serif';g.textAlign='center';g.textBaseline='middle';const pu=[];
    for(const l of R){if(!l.t)continue;const d=dentro(l.s);if(!d)continue;const w=g.measureText(l.t).width+14,h=24;let b=null;for(const k of[.5,.35,.65,.2,.8,.05,.95]){const x=d[0]+(d[2]-d[0])*k,y=d[1]+(d[3]-d[1])*k,q=[Math.max(w/2,Math.min(W-w/2,x)),y];b??=q;if(!pu.some(r=>Math.abs(r[0]-q[0])<(r[2]+w)/2+3&&Math.abs(r[1]-q[1])<h+3)){b=q;break}}
      // si la pieza es pequena y no caben, se apartan hacia abajo
      for(let k=0;k<6&&pu.some(r=>Math.abs(r[0]-b[0])<(r[2]+w)/2+3&&Math.abs(r[1]-b[1])<h+3);k++)b=[b[0],Math.max(...pu.filter(r=>Math.abs(r[0]-b[0])<(r[2]+w)/2+3).map(r=>r[1]))+h+4];
      pu.push([...b,w]);g.fillStyle='#fdfcfb';g.fillRect(b[0]-w/2,b[1]-h/2,w,h);g.fillStyle='#7a2f3d';g.fillText(l.t,b[0],b[1]+.5)}}
  function limpia(){cosas=null;A=null;c.pinta()}
  function pon(m){modo=m;for(const b of $('mmodo').children)b.setAttribute('aria-pressed',b.dataset.v===m);limpia();ayuda()}
  function activa(si){if(st.mide===si)return;st.mide=si;$('app').classList.toggle('mide',si);$('medir').setAttribute('aria-pressed',si);c.cierraCuento();pon('mueble');c.tam();c.dibuja()}
  $('medir').onclick=()=>activa(!st.mide);$('mfin').onclick=()=>activa(false);$('mmodo').onclick=e=>{const b=e.target.closest('button');if(b)pon(b.dataset.v)};
  return{toca,tam,dibuja,activa,limpia:()=>{if(st.mide){limpia();ayuda()}},get cosas(){return cosas},
    // lo que usa el modo VR: mismo calculo, pero las cotas y el texto los dibuja vr.js
    vr:{resuelve,ajusta,pon,limpia,get cosas(){return cosas},get texto(){return texto},get modo(){return modo},get A(){return cosas?.l.length?null:A}}}}
