import cv2,numpy as np,os,json
from scipy.ndimage import gaussian_filter as G, map_coordinates
P='/tmp/dossier/';O='web/tex/';os.makedirs(O,exist_ok=True)
S=220/72/1.0
rng=np.random.default_rng(4)
def crop(p,x0,y0,x1,y1): # coords of the 60dpi montage page (px at 60dpi)
    k=220/60; im=cv2.imread(P+'h-%02d.png'%p); return im[int(y0*k):int(y1*k),int(x0*k):int(x1*k)]
def save(n,im,q=88): cv2.imwrite(O+n+'.jpg',np.clip(im,0,255).astype(np.uint8),[1,q])
avg={}
def lin(c): c=c/255.;return np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4)
def reg(n,im): avg[n]=[float(v) for v in lin(im.astype(float)).reshape(-1,3).mean(0)[::-1]]
def noise(h,w,s,seed=0):
    r=np.random.default_rng(seed).standard_normal((h,w)); g=G(r,s,mode='wrap'); return g/g.std()
def normal(hm,strength,n,q=90,wrap=True):
    dx=(np.roll(hm,-1,1)-np.roll(hm,1,1))*strength; dy=(np.roll(hm,-1,0)-np.roll(hm,1,0))*strength
    l=np.sqrt(dx*dx+dy*dy+1); nn=np.stack([1/l,dy/l,-dx/l],-1) # BGR: z,y,x  (y up => +dy since image down)
    save(n,(nn*.5+.5)*255,q)
# ---- wood floors
planks={'miel':(38,122,287,194),'natur':(38,231,287,303),'lijado':(38,340,287,412)}
W,H=2048,1236;ph=H//8;pw=W//2
for n,b in planks.items():
    s=crop(4,b[0]+6,b[1]+6,b[2]+2,b[3]-1)
    rg=np.random.default_rng(7); out=np.zeros((H,W,3),np.float32); hm=np.zeros((H,W),np.float32)
    s=cv2.resize(s,(int(s.shape[1]*ph/s.shape[0]*1.12),ph+8),interpolation=cv2.INTER_AREA).astype(np.float32)
    # remove low-frequency tone so that repeats do not show, keep the mean exact
    m=s.mean((0,1)); lf=cv2.GaussianBlur(s,(0,0),60); s=s-lf*.6+m*.6
    ext=np.concatenate([s,s[:,::-1],s,s[:,::-1]],1)
    offs=[0,.33,.66,.15,.5,.82,.28,.6]
    for r in range(8):
        for c in range(2):
            o=rg.integers(0,ext.shape[1]-pw); p=ext[4:4+ph,o:o+pw].copy()
            if rg.random()<.5:p=p[::-1]
            if rg.random()<.5:p=p[:,::-1]
            p=(p-m)*1.0+m*(1+rg.normal(0,.035))
            e=np.ones((ph,pw),np.float32); e[0]=.62;e[1]=.88;e[-1]=.72;e[:,0]=.62;e[:,1]=.85;e[:,-1]=.72
            x=(np.arange(pw)+int((c+offs[r])*pw))%W
            out[r*ph:(r+1)*ph][:,x]=p*e[...,None]; hm[r*ph:(r+1)*ph][:,x]=e
    out=out[:ph*8];out*=m/out.mean((0,1))
    save('suelo_'+n,out,86);reg('suelo_'+n,out)
    if n=='natur':
        g=out.mean(2);normal(G(hm[:ph*8]*1.5+(g-G(g,6))/90,.6),1.2,'suelo_n')
    if n=='natur': natur=ext;mn=m
# furniture oak: same natural oak, boards with no joints
f=natur[:, :1100]; f=cv2.resize(f,(1024,256)); f=np.concatenate([f,f[::-1],f[:,::-1],f[::-1,::-1]],0)
f=(f-mn)*.8+np.array([112,150,184])   # warm mid oak (BGR), one tone for all furniture
save('roble',f);reg('roble',f)
# ---- tiles
def tiles(n,s,tw,th,nx,ny,px,joint,relief=False,offset=0):
    w,h=int(tw*px),int(th*px); rg=np.random.default_rng(3); out=np.zeros((h*ny,w*nx,3),np.float32);hm=np.zeros((h*ny,w*nx),np.float32)
    s=s.astype(np.float32);m=s.mean((0,1))
    for r in range(ny):
        for c in range(nx):
            t=cv2.resize(s,(w,h),interpolation=cv2.INTER_AREA if s.shape[1]>w else cv2.INTER_CUBIC)
            if rg.random()<.5:t=t[:,::-1]
            if not relief and rg.random()<.5:t=t[::-1]
            t=(t-m)+m*(1+rg.normal(0,.006))
            e=np.ones((h,w));j=max(1,int(round(joint*px)));e[:j]=0;e[:,:j]=0
            t=np.where(e[...,None]>0,t,m*.80)
            out[r*h:(r+1)*h,c*w:(c+1)*w]=t;hm[r*h:(r+1)*h,c*w:(c+1)*w]=e
    save(n,out);reg(n,out);return out,hm
mar=crop(7,41,214,199,305); marf=crop(7,213,214,304,305); rel=crop(8,60,182,262,266); con=crop(5,60,183,179,300)
def orig(f,c,m):
    i=cv2.imread(P+f).astype(np.float32)[m:-m,m:-m];hh,ww=c.shape[:2];c=c[hh//4:3*hh//4,ww//4:3*ww//4].astype(np.float32)
    return i+c.mean((0,1))-i.mean((0,1))
mar=orig('i-021.jpg',mar,6);marf=orig('i-022.jpg',marf,6);con=orig('i-013.jpg',con,4);rel=orig('i-027.jpg',rel,2)
def flat(s): # even out photo vignetting
    s=s.astype(np.float32);return s-cv2.GaussianBlur(s,(0,0),40)+s.mean((0,1))
o,h=tiles('marfil_pared',flat(mar),.9,.3,2,4,560,.002); normal(G(h*2,.8),1.0,'pared_n',88)
o,h=tiles('marfil_suelo',flat(marf),.6,.6,2,2,850,.002); normal(G(h*2,.8),1.0,'loseta_n',88)
o,h=tiles('concrete',con,.6,.6,2,2,850,.003)
o,h=tiles('relieve',flat(rel),.9,.3,1,2,1000,.002,True)
g=o.mean(2); y=np.arange(o.shape[0])/ (300/9.)*2*np.pi
normal(G(h*2,.8)+np.sin(y)[:,None]*5,.35,'relieve_n')
# ---- plaster / linen / boucle / jute normals
normal(noise(512,512,1.5,1)*.35+noise(512,512,6,2)*.8,.12,'yeso_n')
def weave(n,k,s,amp=1.):
    y,x=np.mgrid[0:512,0:512]/512*2*np.pi*k
    a=np.sin(x)*(np.sign(np.sin(y/2+0))*.5+.5)+np.sin(y)*(.5-.5*np.sign(np.sin(x/2)))
    a+=noise(512,512,1.2,5)*.4+noise(512,512,8,6)*.25; a=G(a,.7,mode='wrap'); normal(a*amp,s,n); return a
a=weave('lino_n',64,.35)
c=235+a*5+noise(512,512,(1,14),8)*2.5+noise(512,512,(14,1),9)*2.5; t=np.repeat(c[...,None],3,2);save('lino',t);reg('lino',t)
b=noise(512,512,4,11)+noise(512,512,2,12)*.6;normal(b,.5,'boucle_n');t=np.repeat((230+b*3)[...,None],3,2);save('boucle',t);reg('boucle',t)
y,x=np.mgrid[0:768,0:768]/768.
br=np.sin(y*2*np.pi*32); tw=np.sin((x*48+np.floor(y*32)%2*.5)*2*np.pi+br*1.2); j=br*.0+np.abs(br)**.7*1.6+tw*.55+noise(768,768,1.3,14)*.35
normal(j,.55,'yute_n');t=(215+G(j,.8)*16+noise(768,768,(2,20),15)*5)[...,None]*np.array([.93,.975,1.0]);save('yute',t);reg('yute',t)
# ---- stone veneer, irregular courses
Wm,Hm,px=2.4,2.0,480;w,h=int(Wm*px),int(Hm*px);rg=np.random.default_rng(21)
yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
wx=(xx+noise(h,w,9,31)*2.4+noise(h,w,3,32)*1.1)%w; wy=(yy+noise(h,w,16,33)*1.7+noise(h,w,3,34)*.9)%h
idm=np.zeros((h,w),np.int32);d=np.full((h,w),0,np.float32);y0=0;k=1
ys=[0]
while ys[-1]<h-60: ys.append(ys[-1]+int(rg.choice([30,38,48,58,70])))
ys[-1]=h
cols=[None];lev=[0.];til=[(0,0)]
for a0,a1 in zip(ys[:-1],ys[1:]):
    xs=[0]
    while xs[-1]<w-190: xs.append(xs[-1]+int(rg.integers(70,230)))
    xs.append(w); off=rg.integers(0,w)
    X=(wx+off)%w
    for b0,b1 in zip(xs[:-1],xs[1:]):
        parts=[(a0,a1)]
        if a1-a0>50 and rg.random()<.45: mid=int(a0+(a1-a0)*rg.uniform(.4,.6));parts=[(a0,mid),(mid,a1)]
        for p0,p1 in parts:
            mk=(X>=b0)&(X<b1)&(wy>=p0)&(wy<p1)
            idm[mk]=k; d[mk]=np.minimum(np.minimum(X[mk]-b0,b1-X[mk]),np.minimum(wy[mk]-p0,p1-wy[mk]))
            base=np.array([[219,208,190],[225,216,201],[211,199,180],[229,222,209],[215,203,184],[206,194,176]][rg.integers(6)],float)
            cols.append(base*rg.uniform(.94,1.04)*np.array([1.012,1,.965]));lev.append(rg.uniform(0,1));til.append(rg.normal(0,.5,2));k+=1
cols[0]=np.array([196.,184,166]);cols=np.array(cols);lev=np.array(lev)
edge=np.clip(d/5,0,1)**.7
r1=noise(h,w,(3,7),41);r2=noise(h,w,1.2,42);r3=noise(h,w,(9,22),43)
hm=edge*(2.2+lev[idm]*1.8)+edge*(r1*.42+r2*.16+r3*.5)
t=cols[idm]*(1+.035*r1+.03*r2+.045*r3)[...,None]; t=t*(edge*.30+.70)[...,None]
save('piedra',t[...,::-1]);reg('piedra',t[...,::-1]);normal(G(hm,.7),1.1,'piedra_n')
json.dump(avg,open('fuente/medias-texturas.json','w'));print(avg)
