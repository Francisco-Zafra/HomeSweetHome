# Ilustraciones del tema «Cuento de hadas». Dibujo propio, generado con SVG.   python3 fuente/texturas/cuento.py [nombre ...]
import random,math,sys,io,json,os
import numpy as np,cv2
from playwright.sync_api import sync_playwright
OUT='web/tex/';R=random.Random(7)
u=lambda a,b:R.uniform(a,b)
def mix(a,b,t):
    p=lambda h:[int(h[i:i+2],16) for i in(1,3,5)];x,y=p(a),p(b);return '#%02x%02x%02x'%tuple(round(x[i]+(y[i]-x[i])*t) for i in range(3))
def hoja(x,y,l,a,c,w=.36,nerv=True):
    c2=mix(c,'#2b3a3a',.28);s=f'<g transform="translate({x:.1f} {y:.1f}) rotate({a:.1f})"><path d="M0 0C{l*.25:.1f} {-l*w:.1f} {l*.7:.1f} {-l*w*.9:.1f} {l:.1f} 0C{l*.7:.1f} {l*w*.9:.1f} {l*.25:.1f} {l*w:.1f} 0 0Z" fill="{c}"/><path d="M0 0C{l*.25:.1f} {l*w:.1f} {l*.7:.1f} {l*w*.9:.1f} {l:.1f} 0Z" fill="{c2}" opacity=".45"/>'
    if nerv:s+=f'<path d="M0 0L{l*.93:.1f} 0" stroke="{mix(c,"#fff8e8",.55)}" stroke-width="{max(1,l*.022):.1f}" fill="none"/>'
    return s+'</g>'
def bez(p,t):
    a,b,c,d=p;k=1-t;q=[k**3*a[i]+3*k*k*t*b[i]+3*k*t*t*c[i]+t**3*d[i] for i in(0,1)];v=[3*k*k*(b[i]-a[i])+6*k*t*(c[i]-b[i])+3*t*t*(d[i]-c[i]) for i in(0,1)];return q[0],q[1],math.degrees(math.atan2(v[1],v[0]))
def rosa(x,y,r,c,giro=None):
    g=u(0,360) if giro is None else giro;s=f'<g transform="translate({x:.0f} {y:.0f}) rotate({g:.0f})">'
    for k,(q,n) in enumerate([(1,7),(.8,6),(.6,5),(.4,4),(.22,3)]):
        for i in range(n):
            a=360/n*i+k*31;col=mix(mix(c,'#fffaf0',.42),mix(c,'#5a2c34',.22),k/4*.9+u(-.08,.08) if k else .05)
            s+=f'<ellipse cx="{r*q*.52:.1f}" cy="0" rx="{r*q*.52:.1f}" ry="{r*q*.46:.1f}" fill="{col}" stroke="{mix(c,"#5a2c34",.35)}" stroke-width="{r*.018:.1f}" stroke-opacity=".5" transform="rotate({a:.0f})"/>'
    return s+'</g>'
def flor(x,y,r,c,n=5,cen='#d8b36a'):
    a0=u(0,72);return f'<g transform="translate({x:.0f} {y:.0f}) rotate({a0:.0f})">'+''.join(f'<path d="M0 0C{r*.3:.1f} {-r*.55:.1f} {r*.95:.1f} {-r*.45:.1f} {r:.1f} 0C{r*.95:.1f} {r*.45:.1f} {r*.3:.1f} {r*.55:.1f} 0 0Z" fill="{mix(c,"#ffffff",u(0,.25))}" stroke="{mix(c,"#6b5a50",.3)}" stroke-width="{r*.03:.1f}" transform="rotate({360/n*i})"/>' for i in range(n))+f'<circle r="{r*.2:.1f}" fill="{cen}"/></g>'
def rama(p,g,ct,ch,n,l,extra=None,d=.0,abre=48):
    s=f'<path d="M{p[0][0]} {p[0][1]}C{p[1][0]} {p[1][1]} {p[2][0]} {p[2][1]} {p[3][0]} {p[3][1]}" stroke="{ct}" stroke-width="{g}" fill="none" stroke-linecap="round"/><path d="M{p[0][0]} {p[0][1]-g*.2}C{p[1][0]} {p[1][1]-g*.2} {p[2][0]} {p[2][1]-g*.2} {p[3][0]} {p[3][1]}" stroke="{mix(ct,"#fff3dc",.35)}" stroke-width="{g*.25}" fill="none" stroke-linecap="round"/>'
    h=[]
    for i in range(n):
        t=d+(1-d)*(i+.6)/n;x,y,a=bez(p,t);h.append(hoja(x,y,l*u(.75,1.15),a+(abre if i%2 else -abre)+u(-16,16),R.choice(ch)))
        if extra and R.random()<extra[0]: h.append(extra[1](x+u(-l*.5,l*.5),y+u(-l*.4,l*.6)))
    return s+''.join(h)
def pajaro(x,y,s,c='#8fa9ba',pe='#efe3cf',fl=1,ramita=None):
    d=mix(c,'#26364a',.45);o=f'<g transform="translate({x} {y}) scale({s*fl} {s})"><path d="M-58 14L-128 44L-122 30L-138 24L-60 -6Z" fill="{d}"/><path d="M-70 10C-60 -34 -6 -52 34 -40C62 -58 92 -40 88 -14C84 26 30 50 -14 42C-44 38 -62 26 -70 10Z" fill="{c}"/><path d="M80 -2C66 34 20 48 -14 42C14 34 40 14 46 -8Z" fill="{pe}"/><path d="M-78 22C-56 -22 -8 -28 22 -14C6 16 -34 34 -78 22Z" fill="{d}"/><path d="M-60 16C-40 -8 -12 -14 8 -8M-52 21C-30 6 -10 0 2 0" stroke="{mix(c,"#ffffff",.45)}" stroke-width="3" fill="none"/><path d="M86 -26L110 -18L87 -12Z" fill="#c9995a"/><circle cx="68" cy="-24" r="5" fill="#241f1c"/><circle cx="70" cy="-26" r="1.6" fill="#fff"/>'
    if ramita:o+=f'<path d="M108 -18Q128 -8 150 -22" stroke="#8a6a48" stroke-width="3" fill="none"/>'+hoja(128,-12,30,40,ramita)+hoja(148,-22,34,-10,ramita)+hoja(136,-15,26,-50,ramita)
    return o+'</g>'
def maripo(x,y,s,c,a=0):
    d=mix(c,'#33404e',.4);return f'<g transform="translate({x} {y}) rotate({a}) scale({s})">'+''.join(f'<g transform="scale({q} 1)"><path d="M2 0C20 -46 62 -44 56 -14C52 6 22 8 2 4Z" fill="{c}" stroke="{d}" stroke-width="3"/><path d="M2 4C22 6 46 16 38 36C28 48 8 30 2 8Z" fill="{mix(c,"#ffffff",.3)}" stroke="{d}" stroke-width="3"/><circle cx="40" cy="-20" r="5" fill="#fff6e6"/></g>' for q in(1,-1))+f'<path d="M0 -10V22M0 -10Q8 -26 14 -28M0 -10Q-8 -26 -14 -28" stroke="{d}" stroke-width="4" fill="none" stroke-linecap="round"/></g>'
def cipres(x,y,h,c):
    w=h*.13;s=f'<path d="M{x} {y-h}C{x+w} {y-h*.6} {x+w*1.15} {y-h*.2} {x+w*.5} {y}H{x-w*.5}C{x-w*1.15} {y-h*.2} {x-w} {y-h*.6} {x} {y-h}Z" fill="{c}"/>'
    for i in range(14):
        k=u(.08,.95);q=w*.8*math.sin(k*2.6);s+=f'<path d="M{x+u(-q,q):.0f} {y-h*(1-k):.0f}q{u(-6,6):.0f} {-h*.05:.0f} 0 {-h*.09:.0f}" stroke="{mix(c,"#fff6dc" if i%2 else "#1c2a2c",.25)}" stroke-width="{h*.012:.1f}" fill="none"/>'
    return s
def colina(W,y,am,c,h,seed,det=5):
    q=random.Random(seed);f=[(q.uniform(.6,2.2)*k,q.uniform(0,6),am/k) for k in range(1,det)];P=[(x,y+sum(a*math.sin(x/W*6.28*w+p) for w,p,a in f)) for x in range(0,W+20,20)];return '<path d="M'+'L'.join(f'{x} {v:.0f}' for x,v in P)+f'L{W} {h}L0 {h}Z" fill="{c}"/>',lambda x:P[min(len(P)-1,int(x/20))][1]
def torre(x,y,w,h,c,te,ban=None,vent=1,luz='#f4d9a2'):
    o=mix(c,'#3c4652',.28);r=h*.36 if te else 0;s=f'<rect x="{x-w/2}" y="{y-h}" width="{w}" height="{h}" fill="{c}"/><rect x="{x+w*.12}" y="{y-h}" width="{w*.38}" height="{h}" fill="{o}" opacity=".55"/><rect x="{x-w*.6}" y="{y-h-w*.12}" width="{w*1.2}" height="{w*.22}" fill="{mix(c,"#ffffff",.25)}"/>'
    for i in range(int(h/ (w*.32))):
        if R.random()<.6:s+=f'<rect x="{x+u(-w*.42,w*.2):.0f}" y="{y-h+i*w*.32+w*.16:.0f}" width="{w*.18:.0f}" height="{w*.07:.0f}" fill="{o}" opacity=".5"/>'
    if te:
        s+=f'<path d="M{x-w*.72} {y-h-w*.08}Q{x-w*.12} {y-h-r*.42} {x} {y-h-r*1.25}Q{x+w*.12} {y-h-r*.42} {x+w*.72} {y-h-w*.08}Z" fill="{te}"/><path d="M{x} {y-h-r*1.25}Q{x+w*.12} {y-h-r*.42} {x+w*.72} {y-h-w*.08}H{x+w*.14}Z" fill="{mix(te,"#1f2630",.3)}" opacity=".6"/>'
        for k in(.3,.55,.8):s+=f'<path d="M{x-w*.72*k**1.6} {y-h-w*.08-r*1.17*(1-k)}Q{x} {y-h-r*1.17*(1-k)+w*.05} {x+w*.72*k**1.6} {y-h-w*.08-r*1.17*(1-k)}" stroke="{mix(te,"#ffffff",.3)}" stroke-width="{w*.03}" fill="none" opacity=".7"/>'
        if ban:s+=f'<path d="M{x} {y-h-r*1.25}v{-w*.6}" stroke="#5b4a3a" stroke-width="{w*.045}"/><path d="M{x} {y-h-r*1.25-w*.6}q{w*.3} {w*.12} {w*.62} {w*.02}q{-w*.14} {w*.14} {w*.03} {w*.27}q{-w*.34} {w*.08} {-w*.65} {w*.03}Z" fill="{ban}"/>'
    else:
        for i in range(4):s+=f'<rect x="{x-w*.6+i*w*.32}" y="{y-h-w*.32}" width="{w*.22}" height="{w*.22}" fill="{mix(c,"#ffffff",.2)}"/>'
    for i in range(vent):
        vy=y-h+h*(.16+.3*i);s+=f'<path d="M{x-w*.12} {vy+w*.42}V{vy+w*.1}a{w*.12} {w*.14} 0 0 1 {w*.24} 0V{vy+w*.42}Z" fill="{luz}" stroke="{o}" stroke-width="{w*.035}"/>'
    return s
def castillo(x,y,s,c,te,ban,luz='#f4d9a2'):
    t=lambda dx,w,h,tt=te,b=None,v=2:torre(x+dx*s,y,w*s,h*s,c,tt,b,v,luz)
    o=t(-150,46,300,te,ban)+t(150,46,330,te,None)+t(-60,56,400,te,None,3)+t(75,50,440,te,ban,3)+t(8,74,520,te,ban,3)
    o+=f'<rect x="{x-200*s}" y="{y-190*s}" width="{400*s}" height="{190*s}" fill="{mix(c,"#ffffff",.08)}"/>'+''.join(f'<rect x="{x+(-200+i*34)*s}" y="{y-212*s}" width="{22*s}" height="{24*s}" fill="{mix(c,"#ffffff",.08)}"/>' for i in range(12))
    for i in range(26):o+=f'<rect x="{x+u(-190,170)*s:.0f}" y="{y-u(12,180)*s:.0f}" width="{u(14,24)*s:.0f}" height="{8*s:.0f}" fill="{mix(c,"#3c4652",.25)}" opacity=".45"/>'
    o+=t(-205,58,240,te,None,1)+t(205,58,260,te,ban,1)
    o+=f'<path d="M{x-34*s} {y}V{y-66*s}a{34*s} {40*s} 0 0 1 {68*s} 0V{y}Z" fill="#6e4c34" stroke="{mix(c,"#3c4652",.4)}" stroke-width="{7*s}"/><path d="M{x} {y}V{y-104*s}M{x-17*s} {y}V{y-96*s}M{x+17*s} {y}V{y-96*s}" stroke="#4c3324" stroke-width="{3*s}"/>'
    for dx in(-110,110):o+=f'<path d="M{x+(dx-13)*s} {y-70*s}V{y-110*s}a{13*s} {16*s} 0 0 1 {26*s} 0V{y-70*s}Z" fill="{luz}" stroke="{mix(c,"#3c4652",.35)}" stroke-width="{4*s}"/>'
    return o
def nube(x,y,s,c,op=.8):return f'<g transform="translate({x} {y}) scale({s})" fill="{c}" opacity="{op}"><ellipse rx="120" ry="26"/><ellipse cx="-40" cy="-22" rx="52" ry="34"/><ellipse cx="28" cy="-32" rx="64" ry="44"/><ellipse cx="80" cy="-12" rx="42" ry="26"/></g>'
def hierba(W,y,n,cs,h=60,x0=0):return ''.join(f'<path d="M{(x:=u(x0,W)):.0f} {y+u(-8,20):.0f}q{u(-14,14):.0f} {-h*u(.4,.9):.0f} {u(-26,26):.0f} {-h*u(.7,1.3):.0f}" stroke="{R.choice(cs)}" stroke-width="{u(2,5):.1f}" fill="none" stroke-linecap="round"/>' for _ in range(n))
def degr(i,cs,x2=0,y2=1):return f'<defs><linearGradient id="{i}" x1="0" y1="0" x2="{x2}" y2="{y2}">'+''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in cs)+'</linearGradient></defs>'
def seta(x,y,s,c):return f'<g transform="translate({x} {y}) scale({s})"><path d="M-14 0C-10 -30 -10 -50 -12 -64H12C10 -50 10 -30 16 0Z" fill="#efe3cd"/><path d="M-58 -58C-52 -112 52 -112 58 -58C30 -48 -30 -48 -58 -58Z" fill="{c}"/><path d="M-58 -58C-30 -48 30 -48 58 -58C30 -64 -30 -64 -58 -58Z" fill="#e2d2b6"/>'+''.join(f'<ellipse cx="{a}" cy="{b}" rx="{q}" ry="{q*.7}" fill="#fff6e4"/>' for a,b,q in[(-26,-78,8),(4,-90,10),(30,-74,7),(-6,-70,5)])+'</g>'
def gato(x,y,s,c,d):return f'''<g transform="translate({x} {y}) scale({s})"><path d="M60 -8C120 -4 128 -60 96 -72C86 -76 80 -62 90 -58C104 -46 92 -26 58 -30Z" fill="{d}"/><path d="M-62 0C-74 -60 -44 -120 -22 -146C6 -160 34 -140 44 -110C66 -70 78 -30 66 0Z" fill="{c}"/><path d="M-50 -30C-20 -42 -30 -16 -58 -14ZM44 -100C24 -92 22 -78 52 -82ZM56 -66C34 -62 30 -46 63 -48ZM64 -34C44 -32 40 -16 68 -16Z" fill="{d}"/><path d="M-52 -150C-60 -190 -56 -206 -48 -216L-22 -196C-12 -200 2 -200 12 -196L36 -216C46 -200 46 -176 40 -156C34 -126 -44 -124 -52 -150Z" fill="{c}"/><path d="M-14 -198L-8 -176L-2 -198L4 -176L10 -197Z" fill="{d}"/><path d="M-32 -166q8 -8 16 0M6 -166q8 -8 16 0" stroke="#3a3029" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-10 -152L0 -152L-5 -146Z" fill="#c98f76"/><path d="M-5 -146q-8 8 -14 2M-5 -146q8 8 14 2" stroke="#3a3029" stroke-width="3" fill="none"/><path d="M-20 0C-24 -30 -20 -60 -14 -76M14 0C16 -28 14 -56 10 -76" stroke="{mix(c,"#5b4a3a",.35)}" stroke-width="4" fill="none"/><path d="M-40 -126Q-4 -108 34 -128L36 -118Q-4 -98 -42 -116Z" fill="#c98f76"/><circle cx="-4" cy="-103" r="8" fill="#d9b25f"/></g>'''
def cisne(x,y,s,fl=1,cor=0):return f'<g transform="translate({x} {y}) scale({s*fl} {s})"><path d="M-120 0C-150 -50 -120 -70 -96 -40C-60 -90 30 -90 70 -30C84 -40 76 -70 60 -100C30 -160 90 -210 122 -176C134 -164 134 -150 128 -142C112 -158 86 -150 96 -116C108 -80 124 -30 90 0C40 26 -80 26 -120 0Z" fill="#fbf7ee"/><path d="M-96 -40C-50 -60 0 -56 40 -20C0 6 -60 6 -104 -14C-60 -10 -20 -14 6 -24C-30 -24 -60 -28 -96 -40Z" fill="#d9d7c9"/><path d="M-118 -30C-70 -76 -10 -80 30 -44" stroke="#c9c8b8" stroke-width="4" fill="none"/><path d="M126 -164L154 -146L122 -146Z" fill="#c98f5c"/><path d="M114 -170L128 -160L116 -154Z" fill="#2c2723"/><circle cx="112" cy="-166" r="3" fill="#2c2723"/>'+(f'<path d="M84 -186L82 -214L96 -200L106 -220L114 -198L128 -208L122 -182Z" fill="#c9a35c"/>' if cor else '')+f'<path d="M-130 14H110" stroke="#fff" stroke-width="6" opacity=".6"/></g>'
def dragon(x,y,s,c,d,al):return f'''<g transform="translate({x} {y}) scale({s})"><path d="M20 -10C60 -170 190 -230 330 -210C290 -180 290 -150 310 -120C270 -130 240 -110 236 -76C196 -90 160 -70 150 -30C110 -40 70 -30 20 -10Z" fill="{mix(al,"#0c1230",.25)}"/><path d="M-330 60C-250 110 -190 20 -100 10C-40 -30 60 -40 120 -10C170 14 200 -40 226 -82C240 -112 290 -120 318 -96L372 -84C384 -74 376 -62 360 -60L306 -56C280 -54 274 -30 256 4C230 56 160 76 90 60C20 72 -50 60 -110 60C-190 70 -240 150 -340 104L-376 120L-364 82L-388 56Z" fill="{c}"/><path d="M306 -58C282 -52 270 -24 250 8C226 50 160 72 90 58C20 70 -30 60 -80 56C0 40 80 40 140 30C200 20 230 -40 250 -66Z" fill="{mix(c,"#f4e6c8",.55)}"/><path d="M-10 0C-30 -190 80 -300 250 -320C216 -280 222 -240 254 -206C204 -214 170 -190 172 -146C126 -156 96 -128 98 -84C66 -84 30 -50 -10 0Z" fill="{al}"/><path d="M-6 -6C20 -150 110 -260 246 -318M20 -44C60 -150 130 -210 250 -208M44 -56C80 -120 120 -146 170 -146" stroke="{d}" stroke-width="7" fill="none"/><path d="M274 -112L262 -150L294 -118M250 -100L232 -134L268 -110" fill="{d}"/><circle cx="318" cy="-88" r="7" fill="#ffe3a0"/><path d="M150 50L160 104L184 108M-60 54L-70 106L-46 112" stroke="{c}" stroke-width="22" fill="none" stroke-linecap="round"/>'''+''.join(f'<path d="M{-250+i*34} {[62,36,14,0,-8,-16,-24,-30,-32,-28][i]}l12 -26l16 22Z" fill="{d}"/>' for i in range(7))+'</g>'
FIL='<defs><filter id="ac" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9"/></filter><filter id="suave"><feGaussianBlur stdDeviation="26"/></filter><filter id="fino"><feGaussianBlur stdDeviation="7"/></filter></defs>'
S={}
def lienzo(n,W,H,post=None,q=86,acu=True):
    def d(f):S[n]=(W,H,f,post,q,acu);return f
    return d
# ---- SALON: el castillo del lago
@lienzo('mural_salon',3072,1024)
def _(W,H):
    s=degr('c',[(0,'#b9c8d2'),(.55,'#dfe3e0'),(.8,'#efe6d6')])+f'<rect width="{W}" height="{H}" fill="url(#c)"/><circle cx="1130" cy="330" r="120" fill="#f8efdc" filter="url(#fino)"/>'
    for x,y,k in[(420,230,1.5),(900,170,1.1),(2230,200,1.7),(2760,300,1.2),(1560,120,.9)]:s+=nube(x,y,k,'#f4efe4',.75)
    for y,a,c,q in[(560,70,'#a9bac6',3),(620,60,'#97abb8',8),(690,46,'#869dac',12)]:s+=colina(W,y,a,c,H,q)[0]
    s+=f'<path d="M1190 760C1260 640 1330 560 1420 552H1840C1930 566 2010 660 2080 770Z" fill="#8a9296"/><path d="M1190 760C1290 690 1370 640 1430 556L1500 760ZM1700 556L1640 760H1900Z" fill="#747f86" opacity=".7"/>'
    s+=castillo(1630,566,.74,'#eee6d6','#6f8ca1','#7a3540')
    s+=f'<rect y="752" width="{W}" height="272" fill="#a7bac5"/>'+''.join(f'<path d="M{(x:=u(0,W)):.0f} {(y:=u(764,960)):.0f}h{u(40,190):.0f}" stroke="{R.choice(["#dfe6e6","#8fa6b4","#c4d1d6"])}" stroke-width="{u(2,6):.1f}" opacity=".7" stroke-linecap="round"/>' for _ in range(150))
    s+=f'<g opacity=".28" transform="matrix(1 0 0 -.42 0 1000)">{castillo(1630,566,.74,"#eee6d6","#6f8ca1","#7a3540")}</g>'
    s+=f'<path d="M1610 800q60 34 130 0l-14 26h-100Z" fill="#6e4c34"/><path d="M1674 800V700q58 34 48 92Z" fill="#f6efe0"/><path d="M1670 800V690q-40 40 -44 96Z" fill="#7a3540"/>'
    a,fa=colina(W,900,40,'#8f9f8f',H,21);s+=a
    for x,h in[(250,420),(350,330),(470,250),(2570,380),(2690,470),(2830,300),(990,190),(1060,150),(2270,180)]:s+=cipres(x,fa(x)+20,h,R.choice(['#5d7476','#6a8080','#526a70']))
    a,_f=colina(W,966,18,'#77897c',H,33);s+=a+hierba(W,980,420,['#8ea08f','#6d8077','#a9b39c'],70)
    for i in range(46):s+=flor(u(0,W),u(930,1010),u(12,24),R.choice(['#f3ead9','#8b4650','#c9d3d8','#f3ead9']))
    az=['#6f8a96','#8aa2ac','#5f7a80','#9db0b2'];nudo=(.42,lambda x,y:R.choice([lambda:rosa(x,y,u(26,44),'#8b4650'),lambda:flor(x,y,u(22,32),'#f6eee0'),lambda:flor(x,y,u(20,28),'#d5dee2')])())
    for p,g,n in[([(-20,60),(260,40),(520,200),(860,90)],22,22),([(-20,60),(120,220),(190,360),(330,470)],15,14),([(3092,50),(2800,20),(2560,220),(2200,96)],22,22),([(3092,50),(2960,240),(2900,360),(2760,480)],15,13),([(520,140),(600,210),(640,250),(700,330)],9,8),([(2540,150),(2480,220),(2430,260),(2380,330)],9,8)]:s+=rama(p,g,'#7a5b43',az,n,74,nudo)
    s+=pajaro(700,64,.95,'#8fa9ba',ramita='#7d8f7c')+pajaro(2420,96,.8,'#7f9bad',fl=-1)
    for x,y,k,a in[(960,300,.6,20),(2130,330,.7,-20),(1090,470,.4,30),(2320,560,.5,10)]:s+=maripo(x,y,k,R.choice(['#93adbd','#b9c9d0','#a56069']),a)
    return s
# ---- COCINA: el limonar del gato, en mosaico
def mosaico(im):
    H,W=im.shape[:2];o=np.full_like(im,0);o[:]=(205,216,224);r=np.random.RandomState(3);t=9
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY);g=cv2.GaussianBlur(g,(0,0),5);gx,gy=cv2.Sobel(g,cv2.CV_32F,1,0),cv2.Sobel(g,cv2.CV_32F,0,1);sm=cv2.bilateralFilter(im,9,30,7)
    for j in range(0,H+t,t):
        for i in range(0,W+t,t):
            x=i+(j//t%2)*t/2+r.uniform(-1,1);y=j+r.uniform(-1,1);a,b=min(W-1,max(0,int(x))),min(H-1,max(0,int(y)));m=math.hypot(gx[b,a],gy[b,a]);an=math.degrees(math.atan2(gy[b,a],gx[b,a])) if m>14 else r.uniform(-7,7)
            q=cv2.boxPoints(((x,y),(t*.9*r.uniform(.88,1.05),t*.9*r.uniform(.88,1.05)),an));c=sm[b,a].astype(float)*r.uniform(.93,1.06)+r.uniform(-4,4,3);cv2.fillConvexPoly(o,(q*16).astype(np.int32),tuple(float(np.clip(v,0,255)) for v in c),cv2.LINE_AA,4)
    return o
@lienzo('mural_cocina',2048,1024,mosaico,84)
def _(W,H):
    s=degr('c',[(0,'#efe4cf'),(.7,'#f0dfc4')])+f'<rect width="{W}" height="{H}" fill="url(#c)"/>'
    for y,a,c,q in[(500,60,'#c3c7b1',4),(560,46,'#a9b199',9)]:s+=colina(W,y,a,c,H,q)[0]
    s+=f'<rect y="640" width="{W}" height="390" fill="#b9c4b2"/>'+''.join(f'<path d="M{u(0,W):.0f} {u(652,820):.0f}h{u(50,150):.0f}" stroke="{R.choice(["#dfe0cd","#9dab98"])}" stroke-width="7"/>' for _ in range(70))
    s+='<path d="M1010 660C1090 560 1200 540 1330 548C1460 540 1570 590 1640 664Z" fill="#a3a985"/>'
    for x,y,w,h,c in[(1120,640,90,80,'#f3e4c8'),(1210,618,80,110,'#ecd3b2'),(1290,628,110,90,'#f6ead4'),(1400,600,80,130,'#e9c9a8'),(1480,640,100,80,'#f3e4c8'),(1240,540,74,70,'#f6ead4'),(1330,520,60,90,'#ecd3b2')]:
        s+=f'<rect x="{x}" y="{y-h}" width="{w}" height="{h}" fill="{c}"/><path d="M{x-8} {y-h}L{x+w/2} {y-h-34}L{x+w+8} {y-h}Z" fill="#c98f76"/>'+''.join(f'<rect x="{x+14+k*32}" y="{y-h+22}" width="15" height="24" fill="#8a7a5c"/>' for k in range(int((w-10)/32)))
    s+=torre(1366,470,46,150,'#f6ead4','#c98f76',None,1)
    for x,y in((830,740),(1760,720)):s+=f'<path d="M{x-50} {y}h110l-20 26h-70Z" fill="#a5694f"/><path d="M{x} {y-6}V{y-120}q66 50 50 112Z" fill="#fbf3e2"/><path d="M{x-6} {y-6}V{y-100}q-44 40 -40 92Z" fill="#dcb48f"/>'
    for x,h in[(960,300),(1040,360),(1690,320),(1790,240)]:s+=cipres(x,700,h,R.choice(['#76835f','#687553']))
    s+=f'<path d="M0 {H}V812C300 780 700 800 1000 838S1700 822 {W} 800V{H}Z" fill="#e2cfae"/>'+''.join(f'<path d="M{i*128+u(-8,8):.0f} 826V{H}" stroke="#c7b08a" stroke-width="7"/>' for i in range(17))+f'<path d="M0 846H{W}" stroke="#f3e6cb" stroke-width="22"/>'
    s+=gato(560,838,1.22,'#f4ead6','#b98d66')+''.join(seta(x,y,k,'#c98f76') for x,y,k in[])
    s+='<path d="M170 846C130 760 140 690 190 670H330C380 690 390 760 350 846Z" fill="#a1a48e"/><path d="M176 720H344M160 770H360" stroke="#efe6d2" stroke-width="10"/>'
    for i in range(26):s+=flor(260+u(-130,130),600+u(-90,70),u(26,38),R.choice(['#f6eedd','#e3b9a4','#f6eedd']))+hoja(260+u(-150,150),620+u(-90,80),70,u(0,360),'#8b9a6c')
    ho=['#7d8f62','#93a077','#6c7f58','#a3ad84']
    def limon(x,y):return f'<g transform="translate({x:.0f} {y+44:.0f}) rotate({u(-24,24):.0f})"><path d="M0 -58C40 -52 54 -10 40 26C30 50 10 54 0 70C-10 54 -30 50 -40 26C-54 -10 -40 -52 0 -58Z" fill="#dcae4c"/><path d="M-20 -34C-34 -14 -32 10 -22 28" stroke="#f4dc97" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M22 -44C42 -14 36 24 6 52" stroke="#bb8a35" stroke-width="8" fill="none" opacity=".6"/></g>'
    e=(.34,lambda x,y:limon(x,y) if R.random()<.62 else flor(x,y,34,'#fbf4e4'))
    for p,g,n in[([(-20,40),(400,20),(700,220),(1100,110)],26,22),([(2068,30),(1760,10),(1560,190),(1180,70)],26,18),([(2068,30),(1980,200),(1960,320),(1860,430)],17,10),([(640,130),(740,230),(780,260),(840,350)],12,7)]:s+=rama(p,g,'#8a6a48',ho,n,96,e)
    return s+pajaro(1320,250,1.0,'#9fb3b4',fl=-1,ramita='#7d8f62')
# ---- DORMITORIO PRINCIPAL: el bosque dormido
@lienzo('mural_bosque',2816,1024)
def _(W,H):
    s=degr('c',[(0,'#dcdcc6'),(.6,'#ebe5d2'),(1,'#d2d3b8')])+f'<rect width="{W}" height="{H}" fill="url(#c)"/><ellipse cx="1408" cy="430" rx="560" ry="420" fill="#f8f1dd" filter="url(#suave)"/>'
    for k,(c,n,g) in enumerate([('#c9ccb3',26,30),('#b2b89b',18,44),('#98a182',12,64)]):
        for i in range(n):
            x=W*(i+.5)/n+u(-40,40)
            if abs(x-1408)<360-k*30:continue
            y=700+k*90;gg=g*u(.6,1.2);s+=f'<path d="M{x-gg/2-14:.0f} {y+80}C{x-gg/2:.0f} {y-200} {x-gg*.4+u(-20,20):.0f} 200 {x-gg*.3+u(-40,40):.0f} -10H{x+gg*.35:.0f}C{x+gg*.4:.0f} 200 {x+gg/2:.0f} {y-200} {x+gg/2+16:.0f} {y+80}Z" fill="{c}"/>'
            for q in range(3):s+=f'<path d="M{x:.0f} {u(60,420):.0f}q{u(30,90)*R.choice([-1,1]):.0f} -30 {u(80,190)*R.choice([-1,1]):.0f} {u(-130,-60):.0f}" stroke="{c}" stroke-width="{gg*.22:.0f}" fill="none" stroke-linecap="round"/>'
            for q in range(16):s+=f'<ellipse cx="{x+u(-150,150):.0f}" cy="{u(-20,250):.0f}" rx="{u(30,70):.0f}" ry="{u(20,42):.0f}" fill="{mix(c,"#eef0da",u(0,.4))}" opacity=".6"/>'
    s+=f'<path d="M1250 {H}C1330 900 1500 850 1400 760C1370 720 1420 690 1430 668C1480 700 1470 720 1500 770C1580 860 1500 920 1620 {H}Z" fill="#efe5cd"/>'
    s+=castillo(1418,672,.34,'#e9e3cf','#8c9678','#a9ad93')
    a,_f=colina(W,850,26,'#a0a98a',H,5);s+=f'<g opacity=".0">{a}</g>'
    for x0,x1 in((0,1270),(1580,W)):s+=hierba(x1,960,300,['#8d9a75','#a5ae8c','#76855f'],120,x0)
    ho=['#8a9872','#a3ad8a','#74845f','#b7bd9f']
    for p,g,n in[([(-20,H),(120,700),(30,340),(420,60)],38,20),([(W+20,H),(W-120,700),(W-30,340),(W-420,60)],38,20),([(300,130),(560,40),(800,170),(1080,60)],20,18),([(W-300,130),(W-560,40),(W-800,170),(W-1080,60)],20,18),([(110,560),(260,470),(330,480),(460,380)],14,9),([(W-110,560),(W-260,470),(W-330,480),(W-460,380)],14,9)]:s+=rama(p,g,'#5b5042',ho,n,84,(.36,lambda x,y:flor(x,y,u(20,34),'#f8f1df')))
    s+=f'<g transform="translate(900 880) scale(1.05)"><path d="M-110 0C-120 -50 -60 -80 -4 -74C30 -100 60 -110 78 -96L110 -84C114 -74 104 -66 88 -66C80 -40 70 -14 40 0Z" fill="#8f7d62"/><path d="M-100 -2C-90 -40 -40 -50 0 -20C-20 0 -60 4 -100 -2Z" fill="#a8967a"/><path d="M62 -100L52 -142L80 -106M78 -100L84 -140L94 -98" fill="#8f7d62"/><path d="M84 -84q7 5 13 1" stroke="#3a3029" stroke-width="4" fill="none"/>'+''.join(f'<circle cx="{a}" cy="{b}" r="5" fill="#efe5cd"/>' for a,b in[(-70,-52),(-46,-60),(-20,-58),(-58,-34),(-30,-38),(6,-52)])+'</g>'
    for x,y,k in[(300,980,.9),(380,1000,.6),(2440,985,.9),(2360,1005,.6),(1010,975,.5)]:s+=seta(x,y,k,'#a9ad8f')
    s+=pajaro(620,96,.75,'#8fa3a8',ramita='#8a9872')+''.join(f'<circle cx="{u(200,W-200):.0f}" cy="{u(200,820):.0f}" r="{u(3,7):.1f}" fill="#fff8de" opacity=".95"/>' for _ in range(70))
    return s+maripo(1850,520,.55,'#c3c9ae',20)+maripo(1010,380,.45,'#e9e2c8',-20)
# ---- DORMITORIO 2: la luna de las dos camas
@lienzo('mural_luna',2816,1024)
def _(W,H):
    s=degr('c',[(0,'#aab099'),(.6,'#ccd0ba'),(1,'#ece5d3')])+f'<rect width="{W}" height="{H}" fill="url(#c)"/>'
    for i in range(130):
        x,y,r=u(0,W),u(0,620),u(4,14);s+=f'<path d="M{x:.0f} {y-r:.0f}Q{x:.0f} {y:.0f} {x+r:.0f} {y:.0f}Q{x:.0f} {y:.0f} {x:.0f} {y+r:.0f}Q{x:.0f} {y:.0f} {x-r:.0f} {y:.0f}Q{x:.0f} {y:.0f} {x:.0f} {y-r:.0f}Z" fill="#fbf4de"/>'
    s+='<circle cx="1408" cy="380" r="330" fill="#f6eed6" opacity=".35" filter="url(#suave)"/><path d="M1520 130A270 270 0 1 0 1660 500A230 230 0 1 1 1520 130Z" fill="#f8efd3"/><path d="M1290 330q16 14 34 2" stroke="#b9a77e" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M1352 420q-6 26 -34 28" stroke="#b9a77e" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="1268" cy="410" r="24" fill="#e9c9a8" opacity=".7"/>'
    for x,y,k in[(300,300,1.6),(760,200,1.1),(2150,240,1.5),(2560,380,1.3),(1090,640,1.4),(1880,660,1.7),(420,620,1.9),(2420,700,2.0)]:s+=nube(x,y,k,'#f5f0e1',.92)
    def globo(x,y,k,c,d):return f'<g transform="translate({x} {y}) scale({k})"><path d="M-90 -40C-90 -190 90 -190 90 -40C90 10 40 50 26 84H-26C-40 50 -90 10 -90 -40Z" fill="{c}"/><path d="M-34 78C-60 20 -58 -110 0 -152C58 -110 60 20 34 78" fill="{d}"/><path d="M-10 82C-20 20 -20 -100 0 -152C20 -100 20 20 10 82" fill="{c}"/><path d="M-26 88L-22 124M26 88L22 124" stroke="#7d6a52" stroke-width="4"/><path d="M-28 122H28L22 158H-22Z" fill="#a98660"/><path d="M-88 -30q22 26 44 0q22 26 44 0q22 26 44 0q22 26 44 0" stroke="#8b957a" stroke-width="6" fill="none"/></g>'
    s+=globo(620,470,1.25,'#f3ead4','#9aa286')+globo(2130,500,1.05,'#b1b797','#f3ead4')
    s+=castillo(1408,960,.62,'#e6dfcb','#8b957a','#f3ead4','#fbe7b0')
    for x,y,k in[(1100,960,1.8),(1720,970,1.9),(1400,1010,2.4),(600,1000,2.6),(2200,1010,2.7),(60,960,2),(2760,980,2)]:s+=nube(x,y,k,'#faf6ea',.96)
    return s+pajaro(1700,560,.62,'#93a8ad',ramita='#8b957a')
# ---- DORMITORIO 3: el jardin gigante del hada
@lienzo('mural_jardin',2048,1024)
def _(W,H):
    s=degr('c',[(0,'#eee8d6'),(1,'#d8dac3')])+f'<rect width="{W}" height="{H}" fill="url(#c)"/>'
    for i in range(20):s+=f'<ellipse cx="{u(0,W):.0f}" cy="{u(300,900):.0f}" rx="{u(90,200):.0f}" ry="{u(60,150):.0f}" fill="#cdd1b6" opacity=".35" filter="url(#fino)"/>'
    ho=['#8a9872','#a3ad8a','#74845f','#b7bd9f']
    T=[(130,300,120,'#f2e6cf'),(330,520,86,'#e3d6b4'),(520,210,138,'#f7efdd'),(760,470,80,'#e9dcc0'),(1290,440,84,'#e3d6b4'),(1500,220,140,'#f7efdd'),(1730,480,92,'#f2e6cf'),(1920,260,120,'#e9dcc0')]
    for x,y,r,c in T:
        p=[(x+u(-60,60),H+10),(x+u(-70,70),H*.7),(x+u(-40,40),y+200),(x,y)];s+=rama(p,15,'#76855f',ho,8,150,None,.1)
    for x,y,r,c in T:s+=rosa(x,y,r,c) if r>100 else flor(x,y,r,c,8,'#c9a86a')
    s+=''.join(hoja(u(0,W),H+20,u(180,330),-90+u(-38,38),R.choice(ho),.22) for _ in range(44))
    for x,y,k in[(860,1000,2.0),(1010,1010,2.7),(1165,1000,1.7)]:s+=seta(x,y,k,'#a9ad8f' if k<2.5 else '#b98f76')
    s+='<path d="M985 1000V930a26 30 0 0 1 52 0V1000Z" fill="#7a5b43"/><circle cx="1026" cy="962" r="4" fill="#e8c878"/><circle cx="1010" cy="880" r="14" fill="#fbe7b0" stroke="#7a5b43" stroke-width="5"/>'
    s+=f'<g transform="translate(1010 610) scale(1.5)"><path d="M-6 -20C-70 -100 -110 -70 -84 -24C-70 0 -30 4 -6 -4ZM6 -20C70 -100 110 -70 84 -24C70 0 30 4 6 -4Z" fill="#fbf6e6" stroke="#a9ad8f" stroke-width="3" opacity=".92"/><path d="M-6 0C-50 10 -56 44 -34 48C-16 48 -8 20 -4 6ZM6 0C50 10 56 44 34 48C16 48 8 20 4 6Z" fill="#eef0dc" stroke="#a9ad8f" stroke-width="3" opacity=".92"/><path d="M-11 -14Q0 -22 11 -14L30 60Q0 76 -30 60Z" fill="#9aa684"/><circle cy="-34" r="17" fill="#e9c6a4"/><path d="M-19 -32C-20 -62 20 -62 19 -32C10 -46 -8 -48 -19 -32Z" fill="#8a5f43"/><circle cy="-60" r="9" fill="#8a5f43"/><path d="M8 -4L50 -30" stroke="#e9c6a4" stroke-width="6" stroke-linecap="round"/><path d="M50 -30L66 -52" stroke="#8a6a48" stroke-width="3"/><path d="M68 -66l4 9 10 1 -8 7 3 10 -9 -5 -9 5 3 -10 -8 -7 10 -1Z" fill="#dcb65c"/><path d="M-8 64V96M8 64V96" stroke="#e9c6a4" stroke-width="5"/></g>'
    for x,y,k,a in[(700,300,.9,-20),(1230,250,.7,25),(930,240,.5,10),(1640,640,.6,-14),(400,760,.6,20)]:s+=maripo(x,y,k,R.choice(['#c3c9ae','#e6d6b2','#a9b79a']),a)
    return s+pajaro(1300,700,.7,'#93a8ad',fl=-1,ramita='#74845f')
# ---- OFICINA: el dragon de las dos lunas
@lienzo('mural_dragon',2816,1024)
def _(W,H):
    s=degr('c',[(0,'#27304f'),(.5,'#465680'),(.85,'#7c6ba6'),(1,'#8f86bd')])+f'<rect width="{W}" height="{H}" fill="url(#c)"/>'
    for i in range(260):s+=f'<circle cx="{u(0,W):.0f}" cy="{u(0,700):.0f}" r="{u(1,4):.1f}" fill="{R.choice(["#f4f0ff","#9fe0dc","#cdb6f0"])}" opacity="{u(.4,1):.2f}"/>'
    s+='<circle cx="560" cy="300" r="190" fill="#9fe0dc" opacity=".25" filter="url(#suave)"/><circle cx="560" cy="300" r="112" fill="#bfe9e2"/><circle cx="530" cy="270" r="22" fill="#94cfca"/><circle cx="600" cy="330" r="30" fill="#94cfca"/><circle cx="590" cy="250" r="12" fill="#94cfca"/><circle cx="790" cy="190" r="52" fill="#d3bdf2"/><circle cx="776" cy="180" r="10" fill="#b498df"/>'
    for y,a,c,q in[(640,90,'#4b4f86',3),(730,70,'#3a4272',8),(820,50,'#2e3860',11)]:s+=colina(W,y,a,c,H,q)[0]
    s+='<path d="M2060 830C2120 700 2180 650 2230 640H2560C2620 660 2680 740 2740 840Z" fill="#2b3357"/>'+castillo(2400,650,.70,'#56608f','#7a64a8','#4fb0ae','#9ff0e6')
    s+=dragon(1420,470,1.2,'#3b8f90','#245a68','#6e5aa6')
    for x in range(0,W,46):
        h=u(60,190);s+=f'<path d="M{x} {H}L{x+26} {H-h:.0f}L{x+54} {H}Z" fill="{R.choice(["#1f294a","#253158","#1b2443"])}"/>'
    s+=''.join(f'<circle cx="{u(0,W):.0f}" cy="{u(640,960):.0f}" r="{u(3,7):.1f}" fill="#8ff0e4"/>' for _ in range(50))
    return s+pajaro(960,560,.55,'#9fb6d6',ramita='#4fb0ae')
# ---- BANO PRINCIPAL: la laguna de los cisnes
@lienzo('mural_cisnes',2048,1024)
def _(W,H):
    s=degr('c',[(0,'#e9e6d6'),(.55,'#d9dcc8'),(1,'#b9c1a9')])+f'<rect width="{W}" height="{H}" fill="url(#c)"/>'
    for y,a,c,q in[(430,50,'#c9ceb6',2),(500,40,'#b3bb9f',7)]:s+=colina(W,y,a,c,H,q)[0]
    s+=f'<rect y="560" width="{W}" height="470" fill="#bcc7b6"/>'+''.join(f'<path d="M{u(0,W):.0f} {u(576,1010):.0f}h{u(50,220):.0f}" stroke="{R.choice(["#e6e8d8","#a3b09c","#d3d9c6"])}" stroke-width="{u(3,8):.0f}" stroke-linecap="round" opacity=".8"/>' for _ in range(130))
    s+=cisne(900,790,1.35)+cisne(1370,770,1.15,-1)+cisne(1150,900,.42)
    for x0,x1 in((-20,330),(1740,2070)):
        for i in range(34):
            x=u(x0,x1);h=u(330,680);b=u(-50,50);s+=f'<path d="M{x:.0f} {H}q{b*.3:.0f} {-h*.6:.0f} {b:.0f} {-h:.0f}" stroke="{R.choice(["#7f8e68","#94a07b","#6d7c58"])}" stroke-width="{u(6,13):.0f}" fill="none" stroke-linecap="round"/>'
            if i%4==0:s+=f'<ellipse cx="{x+b:.0f}" cy="{H-h-36:.0f}" rx="13" ry="46" fill="#9a7552"/>'
    for i in range(13):
        x,y=u(260,1800),u(850,1000);k=u(60,110);s+=f'<path d="M{x} {y}L{x+k} {y-k*.12}A{k} {k*.34} 0 1 1 {x+k*.9} {y+k*.14}Z" fill="{R.choice(["#8b9a72","#9ca985"])}"/>'
        if i%2:s+=''.join(f'<path d="M{x} {y-6}q{a-10} {-k*.35} {a} {-k*.72}q{10} {k*.3} {-a} {k*.72}Z" fill="{mix("#fbf5e6","#e6d3bb",abs(a)/60)}"/>' for a in(-54,54,-34,34,-14,14))
    ho=['#8a9872','#a3ad8a','#74845f']
    for f in(1,-1):
        X=lambda v:v if f>0 else W-v;s+=rama([(X(-20),30),(X(300),10),(X(560),180),(X(860),70)],18,'#6e5a44',ho,18,80,(.4,lambda x,y:flor(x,y,28,'#fbf4e2')))
    return s+pajaro(560,96,.75,'#93a8ad',ramita='#8a9872')
# ---- Alfombras
def alfombra(W,H,f,b,a,c,e,sem):
    q=random.Random(sem);s=f'<rect width="{W}" height="{H}" fill="{b}"/><rect x="26" y="26" width="{W-52}" height="{H-52}" fill="{c}"/>'
    def floro(x,y,r,c1,c2):return f'<g transform="translate({x:.0f} {y:.0f})">'+''.join(f'<path d="M0 0C{r*.5} {-r*.5} {r*.8} {-r*.35} {r} 0C{r*.8} {r*.35} {r*.5} {r*.5} 0 0Z" fill="{c1}" transform="rotate({45*i})"/>' for i in range(8))+f'<circle r="{r*.42}" fill="{c2}"/><circle r="{r*.2}" fill="{c1}"/></g>'
    n=round((W-140)/110)
    for lado in(0,1):
        L=[W,H][lado];n=round((L-110)/104)
        for i in range(n+1):
            t=55+(L-110)*i/n
            for o in(0,1):
                x,y=(t,55 if o==0 else H-55) if lado==0 else (55 if o==0 else W-55,t);s+=floro(x,y,30,a if i%2 else e,b)
                if i<n:
                    m=t+(L-110)/n/2;xx,yy=(m,y) if lado==0 else (x,m);s+=hoja(xx-15,yy,30,0 if lado==0 else 90,f)+hoja(xx,yy,22,-60 if lado==0 else 30,f)
    s+=f'<rect x="92" y="92" width="{W-184}" height="{H-184}" fill="{f}" stroke="{b}" stroke-width="10"/>'
    s+=f'<defs><pattern id="p{sem}" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 4H8" stroke="#000" stroke-opacity=".05" stroke-width="3"/></pattern></defs>'
    cx,cy=W/2,H/2
    def cuarto():
        o='';P=[[(cx,cy-60),(cx+W*.16,cy-H*.36),(cx+W*.24,cy-H*.05),(cx+W*.38,cy-H*.32)],[(cx+60,cy),(cx+W*.18,cy-H*.02),(cx+W*.3,cy-H*.16),(cx+W*.40,cy-H*.04)]]
        for p in P:
            o+=f'<path d="M{p[0][0]} {p[0][1]}C{p[1][0]} {p[1][1]} {p[2][0]} {p[2][1]} {p[3][0]} {p[3][1]}" stroke="{c}" stroke-width="7" fill="none"/>'
            for i in range(9):
                x,y,g=bez(p,(i+.7)/9.4)
                o+=hoja(x,y,46,g+(52 if i%2 else -52),[e,c,b][i%3],.34,False)
                if i in(2,5,8):o+=floro(x,y,40 if i<8 else 50,a,b)
        return o
    qz=cuarto()
    for sx in(1,-1):
        for sy in(1,-1):s+=f'<g transform="translate({cx} {cy}) scale({sx} {sy}) translate({-cx} {-cy})">{qz}</g>'
    for i in range(int(W*H/16000)):
        x,y=q.uniform(130,W/2),q.uniform(130,H/2);k=q.uniform(14,24);g=q.uniform(0,360)
        for X,Y,G in((x,y,g),(W-x,y,180-g),(x,H-y,-g),(W-x,H-y,180+g)):s+=hoja(X,Y,k*1.7,G,mix(f,c,.45),.34,False)+(floro(X,Y,k*.6,mix(f,c,.75),mix(f,a,.5)) if i%2 else '')
    s+=floro(cx,cy,130,c,a)+floro(cx,cy,92,a,b)+floro(cx,cy,50,c,e)
    return s+f'<rect width="{W}" height="{H}" fill="url(#p{sem})"/>'
S['alfombra_salon']=(1536,1186,lambda W,H:alfombra(W,H,'#8ea3b1','#ece2d0','#7a3f49','#c9d3d6','#5f7787',1),None,84,True)
S['alfombra_hall']=(2048,410,lambda W,H:alfombra(W,H,'#dcae9a','#f1e8d8','#b97a66','#ece0cc','#9ba383',2),None,84,True)
S['alfombra_bosque']=(1536,868,lambda W,H:alfombra(W,H,'#a9b092','#efe8d6','#76835f','#d9dcc6','#8b7d62',3),None,84,True)
# ---- Ocho laminas: los personajes de la casa
@lienzo('laminas',4096,512,None,86)
def _(W,H):
    ho=['#8a9872','#a3ad8a','#74845f'];o='';F=['#efe6d3','#e4e4d2','#e9ddc9','#dfe5e3','#efe6d3','#e6e2cf','#e4dccb','#e9e4d6']
    def marco(i,f):return f'<svg x="{i*512}" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" fill="{F[i]}"/>{f}</svg>'
    guir=lambda:''.join(rama([(256+k*4,480),(256+k*150,480),(256+k*230,400),(256+k*216,230)],7,'#7a6a50',ho,11,38,(.3,lambda x,y:flor(x,y,13,'#fbf4e2'))) for k in(1,-1))
    corona=lambda x,y,k:f'<path transform="translate({x} {y}) scale({k})" d="M-40 0L-46 -40L-22 -18L0 -52L22 -18L46 -40L40 0Z" fill="#c9a35c" stroke="#8f713c" stroke-width="4"/>'
    raton='<g transform="translate(256 330) scale(1.15)"><path d="M58 60C120 70 140 20 110 0" stroke="#b59a80" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-60 90C-70 0 -40 -50 0 -50C40 -50 70 0 60 90Z" fill="#a9937c"/><path d="M-62 92C-66 20 -30 0 0 8C30 0 66 20 62 92Z" fill="#7a3f49"/><path d="M-6 8L0 92L6 8" stroke="#dcc08a" stroke-width="5"/><circle cx="-44" cy="-104" r="30" fill="#a9937c"/><circle cx="44" cy="-104" r="30" fill="#a9937c"/><circle cx="-44" cy="-104" r="18" fill="#dcb6a2"/><circle cx="44" cy="-104" r="18" fill="#dcb6a2"/><path d="M-46 -70C-46 -120 46 -120 46 -70C44 -40 14 -28 0 -26C-14 -28 -44 -40 -46 -70Z" fill="#b7a089"/><circle cx="-17" cy="-72" r="6" fill="#241f1c"/><circle cx="17" cy="-72" r="6" fill="#241f1c"/><circle cy="-36" r="7" fill="#8b4650"/><path d="M-12 -40L-60 -50M-12 -36L-60 -32M12 -40L60 -50M12 -36L60 -32" stroke="#6d5a48" stroke-width="2"/></g>'
    o+=marco(0,guir()+raton+corona(256,196,.62))
    o+=marco(1,guir()+pajaro(240,250,1.35,'#8fa9ba',ramita='#74845f')+corona(338,186,.5))
    rana='<g transform="translate(256 320) scale(1.2)"><path d="M-110 60C-130 10 -90 -10 -60 20ZM110 60C130 10 90 -10 60 20Z" fill="#74845f"/><path d="M-76 66C-90 0 -50 -50 0 -50C50 -50 90 0 76 66Z" fill="#8a9872"/><path d="M-46 66C-52 20 -26 0 0 0C26 0 52 20 46 66Z" fill="#dfe0c4"/><circle cx="-36" cy="-60" r="24" fill="#8a9872"/><circle cx="36" cy="-60" r="24" fill="#8a9872"/><circle cx="-36" cy="-62" r="14" fill="#fbf4e2"/><circle cx="36" cy="-62" r="14" fill="#fbf4e2"/><circle cx="-34" cy="-60" r="7" fill="#241f1c"/><circle cx="34" cy="-60" r="7" fill="#241f1c"/><path d="M-40 -22Q0 6 40 -22" stroke="#4e5b3f" stroke-width="5" fill="none" stroke-linecap="round"/></g>'
    o+=marco(2,'<ellipse cx="256" cy="410" rx="200" ry="40" fill="#a3ad8a"/>'+rana+corona(256,222,.6)+''.join(rama([(256+k*30,500),(256+k*160,500),(256+k*230,380),(256+k*200,200)],7,'#7a6a50',ho,9,40) for k in(1,-1)))
    o+=marco(3,nube(130,130,.6,'#fbf7ec')+nube(400,90,.5,'#fbf7ec')+colina(512,400,24,'#a9b8a0',512,3)[0]+castillo(256,420,.62,'#efe6d3','#7f98a8','#8b4650')+hierba(512,500,90,['#8a9872','#a3ad8a'],50))
    o+=marco(4,guir()+gato(262,430,1.35,'#f4ead6','#b98d66')+corona(256,136,.55))
    o+=marco(5,''.join(rama([(256,500),(256+k,380),(256+k*1.6,300),(256+k*2.2,y)],8,'#76855f',ho,7,54,None,.1) for k,y in((-60,190),(0,130),(62,210)))+rosa(124,180,60,'#d9a893')+rosa(256,126,70,'#e6bfa9')+rosa(392,200,58,'#d9a893')+maripo(390,92,.6,'#93adbd',20))
    llave='<g transform="translate(256 256) rotate(35)" fill="none" stroke="#b08d57" stroke-width="16"><circle cy="-104" r="48"/><circle cy="-104" r="16" stroke-width="10"/><path d="M0 -56V150M0 118H44V146M0 78H34V100" stroke-linecap="round"/></g>'
    o+=marco(6,rama([(110,470),(60,300),(120,120),(300,60)],8,'#7a6a50',ho,14,42,(.3,lambda x,y:flor(x,y,14,'#fbf4e2')))+rama([(402,40),(460,220),(400,390),(220,460)],8,'#7a6a50',ho,14,42)+llave)
    o+=marco(7,'<rect width="512" height="512" fill="#7f8f9c"/>'+''.join(f'<circle cx="{u(0,512):.0f}" cy="{u(0,360):.0f}" r="{u(2,5):.1f}" fill="#fbf4de"/>' for _ in range(50))+'<path d="M300 70A120 120 0 1 0 372 230A104 104 0 1 1 300 70Z" fill="#f8efd3"/>'+colina(512,400,30,'#5f7278',512,6)[0]+cipres(110,430,170,'#46585c')+cipres(400,440,210,'#46585c')+pajaro(250,330,.6,'#cfdae0'))
    return o
if __name__=='__main__':
    qs=sys.argv[1:] or list(S);med=json.load(open('fuente/medias-texturas.json'))
    with sync_playwright() as p:
        b=p.chromium.launch()
        for n in qs:
            W,H,f,post,q,acu=S[n];R.seed(sum(map(ord,n)));c=f(W,H);g=b.new_page(viewport={'width':W,'height':H});g.set_content(f'<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" style="display:block">{FIL}<g{" filter=\"url(#ac)\"" if acu and "lam" not in n and "alf" not in n else ""}><g transform="{"" if "alf" in n or "lam" in n else f"translate({-W*.012} {-H*.03}) scale(1.024 1.06)"}">{c}</g></g></svg>')
            im=cv2.imdecode(np.frombuffer(g.screenshot(type='png'),np.uint8),1);g.close()
            if post:im=post(im)
            elif 'alf' not in n:# grano de pigmento sobre yeso
                r=np.random.RandomState(1);z=cv2.resize(r.normal(0,1,(H//3,W//3)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)*3+cv2.resize(r.normal(0,1,(H//60+2,W//60+2)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)*4;im=cv2.add(im,cv2.merge([z]*3),dtype=cv2.CV_8U)
            else:
                r=np.random.RandomState(1);z=cv2.GaussianBlur(r.normal(0,1,(H,W)).astype(np.float32),(0,0),1.1)*22;im=cv2.add(im,cv2.merge([z]*3),dtype=cv2.CV_8U)
            cv2.imwrite(OUT+n+'.jpg',im,[cv2.IMWRITE_JPEG_QUALITY,q]);m=((cv2.resize(im,(1,1),interpolation=cv2.INTER_AREA)[0,0][::-1]/255.)**2.2);med[n]=[round(float(v),4) for v in m];print(n,os.path.getsize(OUT+n+'.jpg')//1024,'KB')
        b.close()
    json.dump(med,open('fuente/medias-texturas.json','w'))
