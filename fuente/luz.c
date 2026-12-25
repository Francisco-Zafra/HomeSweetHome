// Trazador de rayos que precalcula la luz, sala a sala. Se compila a WebAssembly (web/luz.wasm) y lo usan
// tanto el navegador (web/luz-worker.js) como Node (fuente/hornear.mjs). Compilar: npm run compilar-luz
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <wasm_simd128.h>
#define EX(n) __attribute__((export_name(#n)))
typedef struct{float x,y,z;}V;
#define v(a,b,c) ((V){a,b,c})
#define IN static inline __attribute__((always_inline))
IN V ad(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}IN V sb(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}IN V ml(V a,float s){return v(a.x*s,a.y*s,a.z*s);}
IN V mm(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);}IN float dt(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}IN V cr(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
IN float mi(float a,float b){return a<b?a:b;}IN float ma(float a,float b){return a>b?a:b;}
IN V nz(V a){return ml(a,1/sqrtf(dt(a,a)+1e-20f));}IN float lum(V a){return .3f*a.x+.59f*a.y+.11f*a.z;}
IN V mn(V a,V b){return v(mi(a.x,b.x),mi(a.y,b.y),mi(a.z,b.z));}IN V mx(V a,V b){return v(ma(a.x,b.x),ma(a.y,b.y),ma(a.z,b.z));}
typedef struct{V a,e1,e2;int id;}Tri;typedef struct{V lo,hi;int l,n;}Nd;
// ---- escena
static Tri*T;static Nd*B;static int nb,nt,m,nl,nw,nr;static V*P,*Nn;static float*Lu;static int*F,*Fm;static float(*Mt)[6],(*li)[10],(*wi)[7];static int ro0,ro1;
static V*ce,*tl,*th;static int*ord;
typedef struct{unsigned char*d;int w,h;float rg;}Lk;static Lk lk[32];static float cub[256];
static float ar(V l,V h){V d=sb(h,l);return d.x*d.y+d.y*d.z+d.z*d.x;}
static void bld(int nd,int s,int n){V l=v(1e9,1e9,1e9),h=v(-1e9,-1e9,-1e9),cl=l,ch=h;for(int i=s;i<s+n;i++){int k=ord[i];l=mn(l,tl[k]);h=mx(h,th[k]);cl=mn(cl,ce[k]);ch=mx(ch,ce[k]);}
 B[nd].lo=l;B[nd].hi=h;B[nd].l=s;B[nd].n=n;if(n<=4)return;float best=n*ar(l,h);int ba=-1,bs=0;enum{K=16};
 for(int a=0;a<3;a++){float c0=((float*)&cl)[a],c1=((float*)&ch)[a];if(c1-c0<1e-6f)continue;int ct[K]={0};V bl[K],bh[K];for(int i=0;i<K;i++){bl[i]=v(1e9,1e9,1e9);bh[i]=v(-1e9,-1e9,-1e9);}
  for(int i=s;i<s+n;i++){int k=ord[i];int b=(((float*)&ce[k])[a]-c0)/(c1-c0)*K;if(b>=K)b=K-1;ct[b]++;bl[b]=mn(bl[b],tl[k]);bh[b]=mx(bh[b],th[k]);}
  float ra[K];int rc[K];V q=v(1e9,1e9,1e9),w=v(-1e9,-1e9,-1e9);int c=0;for(int i=K-1;i>0;i--){q=mn(q,bl[i]);w=mx(w,bh[i]);c+=ct[i];ra[i]=c?ar(q,w):0;rc[i]=c;}
  q=v(1e9,1e9,1e9);w=v(-1e9,-1e9,-1e9);c=0;for(int i=0;i<K-1;i++){q=mn(q,bl[i]);w=mx(w,bh[i]);c+=ct[i];if(!c||!rc[i+1])continue;float co=ar(l,h)*.8f+c*ar(q,w)+rc[i+1]*ra[i+1];if(co<best){best=co;ba=a;bs=i+1;}}}
 if(ba<0)return;float c0=((float*)&cl)[ba],c1=((float*)&ch)[ba];int i=s,j=s+n-1;while(i<=j){int b=(((float*)&ce[ord[i]])[ba]-c0)/(c1-c0)*K;if(b>K-1)b=K-1;if(b<bs)i++;else{int t=ord[i];ord[i]=ord[j];ord[j]=t;j--;}}
 int L=nb;nb+=2;B[nd].l=L;B[nd].n=0;bld(L,s,i-s);bld(L+1,i,s+n-i);}
typedef struct{float t,u,v;int id;float det;}Hit;
IN unsigned rn(unsigned*s){*s^=*s<<13;*s^=*s>>17;*s^=*s<<5;return *s;}IN float rf(unsigned*s){return (rn(s)>>8)*(1.f/16777216);}
// arbol de 4 ramas y hojas de 4 triangulos, para probarlos de golpe con SIMD
typedef v128_t F4;
#define S4(x) wasm_f32x4_splat(x)
#define AD wasm_f32x4_add
#define SU wasm_f32x4_sub
#define MU wasm_f32x4_mul
#define MIN wasm_f32x4_pmin
#define MAX wasm_f32x4_pmax
typedef struct{F4 b[6];int c[4];}N4;typedef struct{F4 a[3],e[3],f[3];int id[4];float tp[4];}T4;
static N4*Q;static T4*LF;static int nq,nlf;
static int hoja(int nd){Nd*n=&B[nd];T4*t=&LF[nlf];float g[9][4]={0};for(int k=0;k<4;k++){t->id[k]=-1;t->tp[k]=0;if(k>=n->n)continue;Tri*q=&T[n->l+k];float*u=(float*)q;for(int i=0;i<9;i++)g[i][k]=u[i];t->id[k]=q->id;t->tp[k]=Mt[Fm[2*q->id]][3];}
 for(int i=0;i<3;i++){t->a[i]=wasm_v128_load(g[i]);t->e[i]=wasm_v128_load(g[3+i]);t->f[i]=wasm_v128_load(g[6+i]);}return ~(nlf++);}
static int junta(int nd){int k[4],n=0;if(B[nd].n)return hoja(nd);k[n++]=B[nd].l;k[n++]=B[nd].l+1;
 while(n<4){int b=-1;float ba=0;for(int i=0;i<n;i++)if(!B[k[i]].n){float a=ar(B[k[i]].lo,B[k[i]].hi);if(a>ba){ba=a;b=i;}}if(b<0)break;int l=B[k[b]].l;k[b]=l;k[n++]=l+1;}
 int id=nq++;float g[6][4];int c[4];for(int i=0;i<4;i++){if(i<n){V l=B[k[i]].lo,h=B[k[i]].hi;g[0][i]=l.x;g[1][i]=l.y;g[2][i]=l.z;g[3][i]=h.x;g[4][i]=h.y;g[5][i]=h.z;c[i]=junta(k[i]);}else{for(int j=0;j<3;j++){g[j][i]=1e9f;g[3+j][i]=-1e9f;}c[i]=0;}}
 for(int j=0;j<6;j++)Q[id].b[j]=wasm_v128_load(g[j]);memcpy(Q[id].c,c,16);return id;}
// sin hit: transmitancia hasta tm. con hit: el mas cercano
static float trace(V o,V d,float tm,Hit*h,unsigned*sd){float ix=1/(fabsf(d.x)<1e-9f?1e-9f:d.x),iy=1/(fabsf(d.y)<1e-9f?1e-9f:d.y),iz=1/(fabsf(d.z)<1e-9f?1e-9f:d.z);int sx=ix<0?3:0,sy=iy<0?3:0,sz=iz<0?3:0;
 F4 IX=S4(ix),IY=S4(iy),IZ=S4(iz),OX=S4(o.x),OY=S4(o.y),OZ=S4(o.z),DX=S4(d.x),DY=S4(d.y),DZ=S4(d.z),Z0=S4(0),U1=S4(1);int st[96],sp=0;float ts[96];int cur=0;float tr=1;if(h)h->id=-1;
 for(;;){
  if(cur>=0){const N4*n=&Q[cur];F4 a=MAX(MAX(MU(SU(n->b[0+sx],OX),IX),MU(SU(n->b[1+sy],OY),IY)),MAX(MU(SU(n->b[2+sz],OZ),IZ),Z0)),b=MIN(MIN(MU(SU(n->b[3-sx],OX),IX),MU(SU(n->b[4-sy],OY),IY)),MIN(MU(SU(n->b[5-sz],OZ),IZ),S4(tm)));
   int mk=wasm_i32x4_bitmask(wasm_f32x4_le(a,b));if(mk){float t[4];wasm_v128_store(t,a);int p0=sp;while(mk){int i=__builtin_ctz(mk);mk&=mk-1;int j=sp++;float ti=t[i];if(h)while(j>p0&&ts[j-1]<ti){ts[j]=ts[j-1];st[j]=st[j-1];j--;}ts[j]=ti;st[j]=n->c[i];}}}
  else{const T4*t=&LF[~cur];F4 ex=t->e[0],ey=t->e[1],ez=t->e[2],fx=t->f[0],fy=t->f[1],fz=t->f[2];
   F4 px=SU(MU(DY,fz),MU(DZ,fy)),py=SU(MU(DZ,fx),MU(DX,fz)),pz=SU(MU(DX,fy),MU(DY,fx));F4 de=AD(AD(MU(ex,px),MU(ey,py)),MU(ez,pz)),iv=wasm_f32x4_div(U1,de);
   F4 qx=SU(OX,t->a[0]),qy=SU(OY,t->a[1]),qz=SU(OZ,t->a[2]);F4 u=MU(AD(AD(MU(qx,px),MU(qy,py)),MU(qz,pz)),iv);
   F4 rx=SU(MU(qy,ez),MU(qz,ey)),ry=SU(MU(qz,ex),MU(qx,ez)),rz=SU(MU(qx,ey),MU(qy,ex));F4 w=MU(AD(AD(MU(DX,rx),MU(DY,ry)),MU(DZ,rz)),iv),tt=MU(AD(AD(MU(fx,rx),MU(fy,ry)),MU(fz,rz)),iv);
   F4 ok=wasm_v128_and(wasm_v128_and(wasm_f32x4_ge(u,Z0),wasm_f32x4_ge(w,Z0)),wasm_v128_and(wasm_f32x4_le(AD(u,w),U1),wasm_v128_and(wasm_f32x4_gt(tt,S4(1e-4f)),wasm_f32x4_lt(tt,S4(tm)))));ok=wasm_v128_and(ok,wasm_f32x4_gt(wasm_f32x4_abs(de),S4(1e-12f)));
   int mk=wasm_i32x4_bitmask(ok);if(mk){float T1[4],U2[4],W2[4],D2[4];wasm_v128_store(T1,tt);if(h){wasm_v128_store(U2,u);wasm_v128_store(W2,w);wasm_v128_store(D2,de);}while(mk){int i=__builtin_ctz(mk);mk&=mk-1;float tp=t->tp[i];if(h){if(T1[i]>=tm||(tp>0&&rf(sd)<tp))continue;tm=T1[i];*h=(Hit){T1[i],U2[i],W2[i],t->id[i],D2[i]};}else{if(tp<=0)return 0;tr*=tp;}}}}
  do{if(!sp)return tr;cur=st[--sp];}while(ts[sp]>=tm);}}
static int night;static V SD,SE;
static V sky(V d){if(night){if(d.y<0)return v(.030,.030,.036);float k=1-d.y;k*=k;k*=k;return ad(v(.09,.13,.24),ml(v(.36,.20,.13),k*(d.x<0?1.f:.6f)));}
 // de dia solo cuenta el cielo: el sol va aparte (volumen y sombras en vivo) y el suelo de fuera esta en sombra
 if(d.y<0)return v(.45,.45,.42);float k=1-d.y;k=k*k*k;return ml(ad(ml(v(.72,1.0,1.45),1-k*.6f),ml(v(1.7,1.65,1.5),k*.75f)),2.1f);}
IN void onb(V n,V*a,V*b){*a=fabsf(n.x)>.6f?v(0,1,0):v(1,0,0);*a=nz(cr(*a,n));*b=cr(n,*a);}
EX(mem) void*mem(int n){return malloc(n);}EX(lib) void lib(void*p){free(p);}
EX(escena) void escena(V*p,V*n,float*l,int*f,int*fm,int ntr,float*mt,float*lz,int nlz,float*wn,int nwn,int e0,int e1){P=p;Nn=n;Lu=l;F=f;Fm=fm;nt=ntr;Mt=(void*)mt;li=(void*)lz;nl=nlz;wi=(void*)wn;nw=nwn;ro0=e0;ro1=e1;
 for(int i=0;i<256;i++){float c=i/255.f;cub[i]=c*c*c;}
 free(T);free(B);T=malloc(nt*sizeof(Tri));ce=malloc(nt*12);tl=malloc(nt*12);th=malloc(nt*12);ord=malloc(nt*4);m=0;
 for(int i=0;i<nt;i++){if(Mt[Fm[2*i]][4]>0)continue;V a=P[F[3*i]],b=P[F[3*i+1]],d=P[F[3*i+2]];tl[i]=mn(a,mn(b,d));th[i]=mx(a,mx(b,d));ce[i]=ml(ad(tl[i],th[i]),.5f);ord[m++]=i;}
 B=malloc(2*m*sizeof(Nd));nb=1;bld(0,0,m);for(int i=0;i<m;i++){int k=ord[i];V a=P[F[3*k]];T[i]=(Tri){a,sb(P[F[3*k+1]],a),sb(P[F[3*k+2]],a),k};}
 free(Q);free(LF);Q=malloc(nb*sizeof(N4));LF=malloc(((nb+1)/2+1)*sizeof(T4));nq=nlf=0;junta(0);free(T);free(B);T=0;B=0;free(ce);free(tl);free(th);free(ord);}
// luz ya calculada de cada sala (raiz cubica, 8 bits), para los rebotes entre salas
EX(vecina) void vecina(int r,unsigned char*d,int w,int h,float rg){free(lk[r].d);lk[r]=(Lk){d,w,h,rg};}
// ---- sala activa
static int W,H,RM;static long NN;static V*tp,*tn,*Ed,*Ei,*Dr,*E2;static int*ti;static unsigned char*bad;
EX(ptr) void*ptr(int k){return k==0?(void*)Ed:k==1?(void*)Ei:k==2?(void*)Dr:k==3?(void*)bad:k==4?(void*)E2:0;}
EX(sala) int sala(int r,int w,int h,int noche,float*pt,int np){RM=r;W=w;H=h;night=noche;NN=(long)W*H;free(tp);free(tn);free(ti);free(Ed);free(Ei);free(E2);free(Dr);free(bad);
 tp=calloc(NN,12);tn=calloc(NN,12);ti=malloc(NN*4);Ed=calloc(NN,12);Ei=calloc(NN,12);E2=calloc(NN,12);Dr=calloc(NN,12);bad=calloc(NN,1);float*td=malloc(NN*4);for(long i=0;i<NN;i++){ti[i]=-1;td[i]=9;}
 SD=nz(v(.80f,.50f,.36f));SE=v(0,0,0);
 for(int i=0;i<nt;i++){if(Fm[2*i+1]!=r)continue;int*f=F+3*i;if(Lu[2*f[0]]==0&&Lu[2*f[0]+1]==0&&Lu[2*f[1]]==0)continue;float a[2]={Lu[2*f[0]]*W,Lu[2*f[0]+1]*H},b[2]={Lu[2*f[1]]*W,Lu[2*f[1]+1]*H},d[2]={Lu[2*f[2]]*W,Lu[2*f[2]+1]*H};
  float x0=mi(a[0],mi(b[0],d[0])),x1=ma(a[0],ma(b[0],d[0])),y0=mi(a[1],mi(b[1],d[1])),y1=ma(a[1],ma(b[1],d[1]));float D=(b[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(b[1]-a[1]);if(fabsf(D)<1e-9f)continue;
  for(int y=ma(0,floorf(y0-1.2f));y<=y1+1.2f&&y<H;y++)for(int x=ma(0,floorf(x0-1.2f));x<=x1+1.2f&&x<W;x++){float px=x+.5f,py=y+.5f;float w1=((px-a[0])*(d[1]-a[1])-(d[0]-a[0])*(py-a[1]))/D,w2=((b[0]-a[0])*(py-a[1])-(px-a[0])*(b[1]-a[1]))/D,w0=1-w1-w2,ds=0;
   if(w0<0||w1<0||w2<0){float bd=1e9,bw[3]={0};float*q[3]={a,b,d};for(int e=0;e<3;e++){float*s=q[e],*t=q[(e+1)%3];float ex=t[0]-s[0],ey=t[1]-s[1],k=((px-s[0])*ex+(py-s[1])*ey)/(ex*ex+ey*ey+1e-12f);k=ma(0,mi(1,k));float qx=s[0]+k*ex-px,qy=s[1]+k*ey-py,dd=qx*qx+qy*qy;if(dd<bd){bd=dd;bw[0]=bw[1]=bw[2]=0;bw[e]=1-k;bw[(e+1)%3]=k;}}ds=sqrtf(bd);if(ds>1.45f)continue;w0=bw[0];w1=bw[1];w2=bw[2];}
   long k=(long)y*W+x;if(ds<td[k]){td[k]=ds;ti[k]=i;V p=ad(ad(ml(P[f[0]],w0),ml(P[f[1]],w1)),ml(P[f[2]],w2));V c3=ml(ad(ad(P[f[0]],P[f[1]]),P[f[2]]),1.f/3),dc=sb(c3,p);float dl=sqrtf(dt(dc,dc))+1e-9f;tp[k]=ad(p,ml(dc,mi(.005f,dl*.3f)/dl));tn[k]=nz(ad(ad(ml(Nn[f[0]],w0),ml(Nn[f[1]],w1)),ml(Nn[f[2]],w2)));}}}
 free(td);// hojas: un solo valor por hoja. pt: x y z nx ny nz u v (0..1)
 for(int i=0;i<np;i++){float*q=pt+8*i;int cx=q[6]*W,cy=q[7]*H;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){if(cx+x<0||cy+y<0||cx+x>=W||cy+y>=H)continue;long k=(long)(cy+y)*W+cx+x;ti[k]=-2;tp[k]=v(q[0],q[1],q[2]);tn[k]=v(q[3],q[4],q[5]);}}
 int c=0;for(long i=0;i<NN;i++)c+=ti[i]!=-1;return c;}
EX(directa) void directa(int ya,int yb,int nsol,int M){int outd=RM==ro0||RM==ro1;
 for(int y=ya;y<yb;y++)for(int x=0;x<W;x++){long k=(long)y*W+x;Ed[k]=Dr[k]=v(0,0,0);if(ti[k]==-1)continue;unsigned s=(k*2654435761u)^0x9e3779b9u;s|=1;for(int i=0;i<4;i++)rn(&s);
  int two=ti[k]==-2||Mt[Fm[2*ti[k]]][5]>0;for(int sd=0;sd<=two;sd++){V n=sd?ml(tn[k],-1):tn[k];V p=ad(tp[k],ml(n,.0025f));V E=v(0,0,0),Q=v(0,0,0);
   float cs=dt(n,SD);if(SE.x>0&&cs>0){V a,b;onb(SD,&a,&b);float vis=0;float h0=6.283f*rf(&s);for(int i=0;i<nsol;i++){float r=.011f*sqrtf((i+rf(&s))/nsol),h=h0+2.39996f*i;V d=nz(ad(SD,ad(ml(a,r*cosf(h)),ml(b,r*sinf(h)))));vis+=trace(p,d,1e9,0,&s);if(i==5&&(vis==0||vis==6)){vis*=nsol/6.f;break;}}vis/=nsol;if(vis>0){V e=ml(SE,cs*vis);E=ad(E,e);Q=ad(Q,ml(SD,lum(e)));}}
   // las jambas quedan fuera del cristal: ven el cielo directamente
   int jam=0;if(!outd&&!night)for(int i=0;i<nw&&!jam;i++){float*q=wi[i];float a=q[0]==0?p.z:p.x,g=((q[0]==0?p.x:p.z)-q[1])*q[2];jam=a>q[3]-.12f&&a<q[4]+.12f&&p.y>q[5]-.12f&&p.y<q[6]+.12f&&g>-.32f&&g<.12f;}
   if(jam){V a,b;onb(n,&a,&b);for(int i=0;i<2*M;i++){float u=(i+rf(&s))/(2*M),h=6.2831853f*rf(&s),r=sqrtf(u);V d=nz(ad(ad(ml(a,r*cosf(h)),ml(b,r*sinf(h))),ml(n,sqrtf(1-u))));float t=trace(p,d,1e9,0,&s);if(t<=0)continue;V e=ml(sky(d),t*3.14159f*.9f/(2*M));E=ad(E,e);Q=ad(Q,ml(d,lum(e)));}}
   if(!outd&&!jam){float w[32],sum=0;for(int i=0;i<nw;i++){float*q=wi[i];float cx=q[0]==0?q[1]:(q[3]+q[4])/2,cz=q[0]==0?(q[3]+q[4])/2:q[1],cy=(q[5]+q[6])/2;V d=sb(v(cx,cy,cz),p);float dn=(q[0]==0?d.x:d.z)*q[2];if(dn<=0){w[i]=0;continue;}float r2=dt(d,d)+.3f,A=(q[4]-q[3])*(q[6]-q[5]);w[i]=A*(dn+.05f)/(r2*sqrtf(r2))*(ma(0,dt(n,d))/sqrtf(r2)+.25f);if(r2>90)w[i]*=.3f;sum+=w[i];}
    if(sum>1e-5f){for(int i=0;i<M;i++){float u=(i+rf(&s))/M*sum;int j=0;while(j<nw-1&&u>=w[j]){u-=w[j];j++;}if(w[j]<=0)continue;float*q=wi[j];float s1=q[3]+(q[4]-q[3])*rf(&s),y1=q[5]+(q[6]-q[5])*rf(&s);V d=sb(q[0]==0?v(q[1],y1,s1):v(s1,y1,q[1]),p);float r2=dt(d,d),r=sqrtf(r2);d=ml(d,1/r);float cn=dt(n,d),cw=(q[0]==0?d.x:d.z)*q[2];if(cn<=0||cw<=0)continue;float t=trace(p,d,1e9,0,&s);if(t<=0)continue;V e=ml(sky(d),t*cn*cw/ma(r2,.02f)*(q[4]-q[3])*(q[6]-q[5])*sum/w[j]/M*.88f);float l=lum(e);if(l>1.2f)e=ml(e,1.2f/l);E=ad(E,e);Q=ad(Q,ml(d,lum(e)));}}}
   {float w[400],sum=0;for(int i=0;i<nl;i++){float*q=li[i];w[i]=0;if(!night&&q[9]<2)continue;V d=sb(v(q[0],q[1],q[2]),p);float r2=dt(d,d)+.02f,cn=dt(n,d)/sqrtf(r2);if(r2>50||cn<-.05f)continue;w[i]=q[7]*(cn+.12f)/r2;/* day=2: interior de los armarios, tambien de dia y flojo */if(q[8]>0)w[i]*=ma(.06f,d.y/sqrtf(r2));sum+=w[i];}
    if(sum>1e-4f){for(int i=0;i<M;i++){float u=(i+rf(&s))/M*sum;int j=0;while(j<nl-1&&u>=w[j]){u-=w[j];j++;}if(w[j]<=0)continue;float*q=li[j];V o;float rr=q[3];V rv;do{rv=v(2*rf(&s)-1,2*rf(&s)-1,2*rf(&s)-1);}while(dt(rv,rv)>1);if(q[8]>0)rv.y=0;o=ad(v(q[0],q[1],q[2]),ml(rv,rr));V d=sb(o,p);float r2=dt(d,d),r=sqrtf(r2);d=ml(d,1/r);float cn=dt(n,d);if(cn<=0)continue;float I=q[7]*(night||q[9]>2?1.f:.12f);if(q[8]>0){float t=(d.y-.30f)/.62f;t=ma(0,mi(1,t));I*=1.7f*t*t*(3-2*t)+.02f;}float t=trace(p,d,r-.045f,0,&s);if(t<=0)continue;V e=ml(night||q[6]>q[4]*.9f?v(q[4],q[5],q[6]):v(1.f,.94f,.86f),I*t*cn/ma(r2,.012f)*sum/w[j]/M);float l=lum(e);if(l>2)e=ml(e,2/l);E=ad(E,e);Q=ad(Q,ml(d,lum(e)));}}}
   float wt=two?(ti[k]==-2?.5f:(sd?.3f:.7f)):1;Ed[k]=ad(Ed[k],ml(E,wt));Dr[k]=ad(Dr[k],ml(Q,wt));}}}
IN V luzEn(const Hit*H1){int*f=F+3*H1->id,rm=Fm[2*H1->id+1];float w1=H1->u,w2=H1->v,w0=1-w1-w2,a=w0*Lu[2*f[0]]+w1*Lu[2*f[1]]+w2*Lu[2*f[2]],b=w0*Lu[2*f[0]+1]+w1*Lu[2*f[1]+1]+w2*Lu[2*f[2]+1];
 if(rm==RM){int x=a*W,y=b*H;if(x<0||y<0||x>=W||y>=H)return v(0,0,0);long q=(long)y*W+x;return ad(Ed[q],Ei[q]);}
 Lk*L=&lk[rm];if(!L->d)return v(0,0,0);int x=a*L->w,y=b*L->h;if(x<0||y<0||x>=L->w||y>=L->h)return v(0,0,0);unsigned char*c=L->d+3*((long)y*L->w+x);return ml(v(cub[c[0]],cub[c[1]],cub[c[2]]),L->rg);}
// rebote: resultado en E2 (y direccion acumulada en Dr si es el ultimo)
EX(rebote) void rebote(int ya,int yb,int ps,int last,int Q){int outd=RM==ro0||RM==ro1;
 for(int y=ya;y<yb;y++)for(int x=0;x<W;x++){long k=(long)y*W+x;E2[k]=v(0,0,0);if(ti[k]==-1)continue;unsigned s=((k+77777*(ps+1))*2654435761u)^0x5bd1e995u;s|=1;for(int i=0;i<4;i++)rn(&s);int two=ti[k]==-2||Mt[Fm[2*ti[k]]][5]>0;V S=v(0,0,0),Dq=S;int bk=0,tot=Q*Q;V a,b;onb(tn[k],&a,&b);
   for(int i=0;i<Q;i++)for(int j=0;j<Q;j++){float u=(i+rf(&s))/Q,h=6.2831853f*(j+rf(&s))/Q,r=sqrtf(u);V n=tn[k];if(two&&((i+j)&1))n=ml(n,-1);V d=nz(ad(ad(ml(a,r*cosf(h)),ml(b,r*sinf(h))),ml(n,sqrtf(1-u))));V p=ad(tp[k],ml(n,.0025f));Hit h1;trace(p,d,1e9,&h1,&s);V e;
    if(h1.id<0){if(!outd)continue;e=ml(sky(d),3.14159f);}else{int mt=Fm[2*h1.id];if(h1.det<0&&Mt[mt][5]==0){if(h1.t<.6f)bk++;continue;}e=mm(luzEn(&h1),v(Mt[mt][0],Mt[mt][1],Mt[mt][2]));}
    S=ad(S,e);if(last)Dq=ad(Dq,ml(d,lum(e)));}
   E2[k]=ml(S,1.f/tot);if(last)Dr[k]=ad(Dr[k],ml(Dq,1.f/tot));if(ps==0)bad[k]=(bk>tot*.28f||(tp[k].y<-.001f&&!outd));}}
// filtro a-trous de un campo (0 Ed,1 Ei,2 Dr) para las filas ya..yb; cada trozo recalcula su margen. Resultado en E2
EX(filtro) void filtro(int w,int ya,int yb,float sg){V*S0=w==0?Ed:w==1?Ei:Dr;int its=w==0&&sg<.3f?3:4;static const float kk[3]={.375f,.25f,.0625f};int ap=2*((1<<its)-1),a0=ya-ap<0?0:ya-ap,b0=yb+ap>H?H:yb+ap;long n=(long)(b0-a0)*W;V*A=malloc(n*12),*C=malloc(n*12);memcpy(A,S0+(long)a0*W,n*12);
 for(int it=0;it<its;it++){int st=1<<it;ap-=2*st;int a1=ya-ap<0?0:ya-ap,b1=yb+ap>H?H:yb+ap;
  for(int y=a1;y<b1;y++)for(int x=0;x<W;x++){long k=(long)y*W+x,kl=k-(long)a0*W;C[kl]=A[kl];if(ti[k]<0)continue;V ac=v(0,0,0);float ww=0,l0=lum(A[kl]);
   for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){int xx=x+i*st,yy=y+j*st;if(xx<0||yy<a0||xx>=W||yy>=b0)continue;long q=(long)yy*W+xx;if(ti[q]<0||(bad[q]&&!bad[k]))continue;V dp=sb(tp[q],tp[k]);float d2=dt(dp,dp),mxd=(abs(i)+abs(j))*st*.05f+.004f;if(d2>mxd*mxd)continue;float nn=dt(tn[k],tn[q]);if(nn<.75f)continue;float pn=dt(dp,tn[k]);float g=pn*pn*1.5e4f;V Aq=A[q-(long)a0*W];
     if(w==0){float dl=(lum(Aq)-l0)/(sg*l0+.03f+(sg>.3f?.05f:0));g+=dl*dl*.5f;}float n2=nn*nn,n4=n2*n2;float wt=kk[abs(i)]*kk[abs(j)]*n4*n4*n2;if(g>1e-4f)wt*=expf(-g);ac=ad(ac,ml(Aq,wt));ww+=wt;}
   if(ww>1e-6f)C[kl]=ml(ac,1/ww);}
  V*t=A;A=C;C=t;}
 memcpy(E2+(long)ya*W,A+(long)(ya-a0)*W,(long)(yb-ya)*W*12);free(A);free(C);}
// acabado: suma, rellena margenes y codifica a 8 bits. out: rgba WxH, dir: rgba (W/2)x(H/2), st: [geo, r,g,b, rango]
EX(acaba) void acaba(unsigned char*out,unsigned char*dir,float*st){double g[4]={0};long c=0;for(long k=0;k<NN;k++){Ed[k]=ad(Ed[k],Ei[k]);if(ti[k]>=0){g[0]+=logf(lum(Ed[k])+.004f);g[1]+=logf(Ed[k].x+.004f);g[2]+=logf(Ed[k].y+.004f);g[3]+=logf(Ed[k].z+.004f);c++;}}
 for(int i=0;i<4;i++)st[i]=expf(g[i]/(c?c:1));int outd=RM==ro0||RM==ro1;float rg=ma(outd?3.f:1.f,mi(12.f,st[0]*(night?36.f:20.f)));st[4]=rg;float um=.17f*st[0]*(outd?.5f:1.f);
 unsigned char*ok=calloc(NN,1);for(long k=0;k<NN;k++)ok[k]=ti[k]!=-1&&!bad[k]&&(ti[k]<0||lum(Ed[k])>=um);
 for(int it=0;it<7;it++){for(int y=1;y<H-1;y++)for(int x=1;x<W-1;x++){long k=(long)y*W+x;if(ok[k]==1||(it>=4&&ti[k]>=0&&!bad[k]))continue;V a=v(0,0,0),d=a;float n=0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){long q=k+j*W+i;if(ok[q]==1){float w=i&&j?.7f:1;a=ad(a,ml(Ed[q],w));d=ad(d,ml(Dr[q],w));n+=w;}}if(n>0){E2[k]=ml(a,1/n);Ei[k]=ml(d,1/n);ok[k]=2;}}
  for(long k=0;k<NN;k++)if(ok[k]==2){Ed[k]=E2[k];Dr[k]=Ei[k];ok[k]=1;}}
 unsigned s=12345;for(long k=0;k<NN;k++){V e=ml(Ed[k],1/rg);float mxv=ma(e.x,ma(e.y,e.z));if(mxv>1)e=ml(e,1/mxv);float*q=(float*)&e;for(int i=0;i<3;i++){float t=cbrtf(ma(0,q[i]))*255+(rf(&s)-.5f)*.9f+.5f;out[4*k+i]=t<0?0:t>255?255:t;}out[4*k+3]=255;}
 int w2=W/2,h2=H/2;for(int y=0;y<h2;y++)for(int x=0;x<w2;x++){V d=v(0,0,0);float n=0;for(int j=0;j<2;j++)for(int i=0;i<2;i++){long k=(long)(2*y+j)*W+2*x+i;float l=lum(Ed[k]);if(l<=0)continue;V q=ml(Dr[k],1/ma(l,1e-4f));float ln=sqrtf(dt(q,q));if(ln>1)q=ml(q,1/ln);d=ad(d,q);n++;}if(n>0)d=ml(d,1/n);unsigned char*o=dir+4*((long)y*w2+x);o[0]=d.x*127.5f+127.5f;o[1]=d.y*127.5f+127.5f;o[2]=d.z*127.5f+127.5f;o[3]=255;}
 free(ok);}
// luminancia media que se ve desde un punto (para la exposicion)
EX(mide) float mide(float x,float y,float z){V o=v(x,y,z);double g=0;int c=0;unsigned s=77;for(int i=0;i<6000;i++){float h=6.2831853f*rf(&s),e=(rf(&s)*2-1)*.62f;float r=sqrtf(1-e*e);Hit h1;trace(o,v(r*cosf(h),e,r*sinf(h)),1e9,&h1,&s);if(h1.id<0)continue;int mt=Fm[2*h1.id];V l=mm(luzEn(&h1),v(Mt[mt][0],Mt[mt][1],Mt[mt][2]));g+=logf(1e-4f+(.2126f*l.x+.7152f*l.y+.0722f*l.z)/3.14159f);c++;}return c?expf(g/c):.1f;}

// ---- rebote del sol. Desde cada punto se lanzan N caminos de hasta 4 choques y en cada choque se mira si le da cada uno de los soles.
// so: x y z por sol. out: por punto y sol, [r g b] radiancia media y [x y z] su direccion dominante (en luminancia). ok: 0 si el punto cae dentro de algo
EX(volumen) void volumen(float*pt,int np,float*so,int ns,int N,float*out,unsigned char*ok){
 for(int q=0;q<np;q++){V p=v(pt[3*q],pt[3*q+1],pt[3*q+2]);float*o=out+6*ns*q;for(int i=0;i<6*ns;i++)o[i]=0;unsigned s=(q*2654435761u)^0x7f4a7c15u;s|=1;for(int i=0;i<4;i++)rn(&s);int bk=0;float g0=rf(&s);
  for(int i=0;i<N;i++){float y=1-2*(i+rf(&s))/N,r=sqrtf(ma(0,1-y*y)),h=6.2831853f*(i*.61803399f+g0);V d0=v(r*cosf(h),y,r*sinf(h)),d=d0,x=p,th=v(1,1,1);
   for(int b=0;b<4;b++){Hit h1;trace(x,d,1e9,&h1,&s);if(h1.id<0){if(d.y<0)for(int k=0;k<ns;k++){float e=ma(0,so[3*k+1])*.24f/3.14159f;V c=ml(th,e);float*w=o+6*k;w[0]+=c.x;w[1]+=c.y;w[2]+=c.z;float l=lum(c);w[3]+=l*d0.x;w[4]+=l*d0.y;w[5]+=l*d0.z;}break;}
    int mt=Fm[2*h1.id],*f=F+3*h1.id;if(h1.det<0&&Mt[mt][5]==0){if(b==0)bk++;break;}
    float w1=h1.u,w2=h1.v,w0=1-w1-w2;V n=nz(ad(ad(ml(Nn[f[0]],w0),ml(Nn[f[1]],w1)),ml(Nn[f[2]],w2)));if(dt(n,d)>0)n=ml(n,-1);x=ad(ad(x,ml(d,h1.t)),ml(n,.004f));th=mm(th,v(Mt[mt][0],Mt[mt][1],Mt[mt][2]));
    for(int k=0;k<ns;k++){V S=v(so[3*k],so[3*k+1],so[3*k+2]);float cs=dt(n,S);if(cs<=.01f)continue;float t=trace(x,S,1e9,0,&s);if(t<=0)continue;V c=ml(th,cs*t/3.14159f);float*w=o+6*k;w[0]+=c.x;w[1]+=c.y;w[2]+=c.z;float l=lum(c);w[3]+=l*d0.x;w[4]+=l*d0.y;w[5]+=l*d0.z;}
    if(b==3)break;V a,c;onb(n,&a,&c);float u=rf(&s),z=6.2831853f*rf(&s),rr=sqrtf(u);d=nz(ad(ad(ml(a,rr*cosf(z)),ml(c,rr*sinf(z))),ml(n,sqrtf(1-u))));}}
  ok[q]=bk<N*.22f;for(int i=0;i<6*ns;i++)o[i]/=N;}}
