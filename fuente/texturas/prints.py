import math,random,cv2,numpy as np
from playwright.sync_api import sync_playwright
O='web/tex/'
R=random.Random(5)
def leaf(x,y,a,l,w,c,o=1): return f'<path transform="translate({x:.1f},{y:.1f}) rotate({a:.1f})" d="M0 0Q{l*.45:.1f} {-w:.1f} {l:.1f} 0Q{l*.45:.1f} {w:.1f} 0 0Z" fill="{c}" opacity="{o}"/>'
def sprig(x,y,a,s,stem,lf,fl,fl2):
    g=f'<g transform="translate({x},{y}) rotate({a}) scale({s})">'
    g+=f'<path d="M0 40C-6 15 8 -5 0 -38M0 12C12 4 18 -4 22 -16M-1 -4C-12 -10 -18 -18 -20 -28" stroke="{stem}" stroke-width="1.7" fill="none" stroke-linecap="round"/>'
    for (lx,ly,la) in [(-2,28,200),(0,26,-20),(1,14,205),(7,6,20),(16,-3,-10),(-9,-8,150),(3,-14,-35),(3,-22,215),(-17,-17,190)]: g+=leaf(lx,ly,la,14,4,lf)
    for fx,fy,r in [(0,-44,7.5),(24,-21,5.5),(-21,-33,5.5)]:
        for k in range(5):
            t=k*72+18;g+=f'<ellipse cx="{fx+math.cos(math.radians(t))*r*.62:.1f}" cy="{fy+math.sin(math.radians(t))*r*.62:.1f}" rx="{r*.62:.1f}" ry="{r*.45:.1f}" transform="rotate({t} {fx+math.cos(math.radians(t))*r*.62:.1f} {fy+math.sin(math.radians(t))*r*.62:.1f})" fill="{fl}"/>'
        g+=f'<circle cx="{fx}" cy="{fy}" r="{r*.26:.1f}" fill="{fl2}"/>'
    return g+'</g>'
def bird(x,y,s,b,w,flip=1):
    return f'''<g transform="translate({x},{y}) scale({s*flip},{s})"><path d="M-24 6C-14 -10 2 -14 14 -10C17 -18 28 -18 31 -10L38 -7L31 -5C30 8 16 16 2 14C-8 13 -14 12 -22 14L-44 20L-30 9Z" fill="{b}"/><path d="M-16 5C-6 -8 8 -6 14 0C6 8 -6 10 -16 5Z" fill="{w}"/><circle cx="25" cy="-10" r="1.6" fill="#2b2622"/><path d="M4 14l-2 9M10 13l1 9" stroke="#6d5a48" stroke-width="1.3"/></g>'''
def tile(bg,items):
    s=f'<rect width="640" height="640" fill="{bg}"/>'
    for f,x,y in items:
        for dx in(-640,0,640):
            for dy in(-640,0,640): s+=f'<g transform="translate({dx},{dy})">{f(x,y)}</g>'
    return s
bur,bl,sg,cr='#7c2f3a','#8ea9ba','#93a184','#efe6d6'
est=tile(cr,[(lambda x,y:sprig(x,y,-12,1.35,sg,sg,bur,'#d8b98a'),130,140),(lambda x,y:sprig(x,y,25,1.2,sg,sg,'#a9616a','#e2c79c'),470,120),
 (lambda x,y:bird(x,y,1.5,bl,'#6f8ea2'),300,330),(lambda x,y:sprig(x,y,190,1.15,sg,sg,bur,'#d8b98a'),110,480),(lambda x,y:sprig(x,y,-35,1.35,sg,sg,'#a9616a','#e2c79c'),510,500)])
cor=tile('#efe7da',[(lambda x,y:sprig(x,y,8,1.1,'#cfc4ad','#cdc6ae','#b98d8a','#ddc9a4'),160,170),(lambda x,y:sprig(x,y,-22,1.1,'#cfc4ad','#cdc6ae','#b98d8a','#ddc9a4'),480,490)])
def art():
    W=''
    # 1 landscape
    W+='<g><rect width="512" height="640" fill="#f1ebdf"/><g transform="translate(56,110)"><clipPath id="c"><rect width="400" height="420"/></clipPath><g clip-path="url(#c)"><rect width="400" height="420" fill="#e6e6da"/><circle cx="285" cy="110" r="34" fill="#f3e6cf"/><path d="M0 210Q90 150 190 200T400 170V420H0Z" fill="#c3cbb8"/><path d="M0 260Q120 205 230 255T400 235V420H0Z" fill="#a5b094"/><path d="M0 330Q130 270 260 315T400 300V420H0Z" fill="#d5c7a6"/><path d="M0 385Q140 340 400 375V420H0Z" fill="#7f8b6d"/></g></g></g>'
    # 2 bird on branch
    W+='<g transform="translate(512,0)"><rect width="512" height="640" fill="#f3ede2"/><path d="M90 430C190 390 280 400 430 320M250 402C300 440 340 440 380 470" stroke="#85694f" stroke-width="6" fill="none" stroke-linecap="round"/>'
    for i in range(15):
        t=i/14;x=100+t*320;y=427-t*100-14*math.sin(t*3);W+=leaf(x,y,-70 if i%2 else 60,46,11,'#8f9d80')
    W+=bird(250,352,3.1,'#7f9db1','#5f7f95')+'<circle cx="395" cy="452" r="11" fill="#7c2f3a"/><circle cx="372" cy="478" r="11" fill="#7c2f3a"/></g>'
    # 3 sage botanical
    W+='<g transform="translate(1024,0)"><rect width="512" height="640" fill="#f1ecdf"/><path d="M256 540C250 400 262 260 256 120" stroke="#6f7d60" stroke-width="4" fill="none"/>'
    for i in range(10):
        y=500-i*40;l=120-i*7;W+=leaf(256,y,-38,l,17,'#8e9d7f')+leaf(256,y-14,-142,l,17,'#a3b094')
    W+='</g>'
    # 4 abstract blush
    W+='<g transform="translate(1536,0)"><rect width="512" height="640" fill="#f3ebdf"/><path d="M110 420V300a146 146 0 0 1 292 0V420Z" fill="#dba995"/><path d="M165 420V320a91 91 0 0 1 182 0V420Z" fill="#f0dccb"/><path d="M80 420H432V470Q250 500 80 470Z" fill="#a3ad8f"/><circle cx="330" cy="170" r="34" fill="#c98c72"/></g>'
    # 5 playa, 6 sierra, 7 pareja de espaldas en la playa, 8 ramo burdeos
    W+='<g transform="translate(2048,0)"><rect width="512" height="640" fill="#ece6da"/><rect y="300" width="512" height="130" fill="#9fb3be"/><path d="M0 430Q160 400 512 440V640H0Z" fill="#dccdb2"/><path d="M0 432Q160 402 512 442" stroke="#fff" stroke-width="9" fill="none"/><circle cx="350" cy="235" r="42" fill="#f8f2e6"/><path d="M80 520l70-120 70 120Z" fill="#7c2f3a"/><path d="M150 400v170" stroke="#6b5442" stroke-width="6"/></g>'
    W+='<g transform="translate(2560,0)"><rect width="512" height="640" fill="#dfe3e2"/><path d="M0 380L130 220L230 330L340 180L512 390V640H0Z" fill="#a3b0b5"/><path d="M0 450Q140 380 280 430T512 420V640H0Z" fill="#8b9a9b"/><path d="M0 540Q200 470 512 530V640H0Z" fill="#cfc7b3"/><path d="M340 180l40 48-34 12-34-16Z" fill="#f4f1ea"/></g>'
    W+='<g transform="translate(3072,0)"><rect width="512" height="640" fill="#e6dccb"/><rect y="0" width="512" height="230" fill="#ede6d8"/><rect y="330" width="512" height="90" fill="#a9bac2"/><rect y="420" width="512" height="220" fill="#d6c6aa"/><g fill="#4b3d38"><circle cx="215" cy="262" r="27"/><path d="M180 300q35-22 70 0l8 130h-20l-6 120h-34l-6-120h-20Z"/><circle cx="295" cy="285" r="25"/><path d="M262 318q33-20 66 0l16 140h-24l-6 92h-32l-6-92h-22Z" fill="#7c2f3a"/></g></g>'
    W+='<g transform="translate(3584,0)"><rect width="512" height="640" fill="#efe6d8"/><path d="M256 560V330M256 430L170 270M256 420L350 260M256 380L250 190" stroke="#77835f" stroke-width="6" fill="none"/>'
    for x,y,r in((165,255,52),(352,248,56),(250,175,50),(262,310,44)):
        for k in range(8):
            t=math.radians(k*45);W+=f'<ellipse cx="{x+math.cos(t)*r*.5:.0f}" cy="{y+math.sin(t)*r*.5:.0f}" rx="{r*.5:.0f}" ry="{r*.32:.0f}" transform="rotate({k*45} {x+math.cos(t)*r*.5:.0f} {y+math.sin(t)*r*.5:.0f})" fill="{"#8c4a54" if k%2 else "#74323d"}"/>'
        W+=f'<circle cx="{x}" cy="{y}" r="{r*.2:.0f}" fill="#d8b98a"/>'
    for a,x,y in((-150,256,470),(-30,256,480),(200,256,520)): W+=leaf(x,y,a,90,17,'#8e9a75')
    W+='</g>'
    return W
def pano(night):
    r=random.Random(9);W,H=4096,1024;hz=500
    if night: sky='<stop offset="0" stop-color="#25344f"/><stop offset=".3" stop-color="#4e5f7e"/><stop offset=".43" stop-color="#b58a86"/><stop offset=".49" stop-color="#e9b48a"/>'
    else: sky='<stop offset="0" stop-color="#5f97cf"/><stop offset=".3" stop-color="#9cc3e4"/><stop offset=".46" stop-color="#dbe9f0"/><stop offset=".49" stop-color="#eef1ec"/>'
    s=f'<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1">{sky}</linearGradient><filter id="b"><feGaussianBlur stdDeviation="1.6"/></filter><filter id="b2"><feGaussianBlur stdDeviation="26 8"/></filter></defs><rect width="{W}" height="{H}" fill="url(#s)"/>'
    for i in range(16):
        x=r.uniform(0,W);y=r.uniform(120,430);s+=f'<g filter="url(#b2)" opacity=".5">'+''.join(f'<ellipse cx="{x+r.uniform(-120,120)}" cy="{y+r.uniform(-10,10)}" rx="{r.uniform(50,150)}" ry="{r.uniform(8,20)}" fill="{"#c99a94" if night else "#fff"}"/>' for _ in range(5))+'</g>'
    sea='#5a6a86' if night else '#5d97b8'
    s+=f'<rect y="{hz}" width="{W}" height="40" fill="{sea}"/>'
    def ridge(base,amp,c,seed,xs=(0,W)):
        ph=[random.Random(seed+k).uniform(0,6.28) for k in range(9)];pts=[]
        for x in range(0,W+1,16):
            t=x/W*2*math.pi;v=sum(math.sin(t*(k+1)*2+ph[k])/(k+1)**.8 for k in range(9))
            m=.5-.5*math.cos(t-1.2) # mountains on one side, sea on the other
            pts.append(f'{x},{base-amp*max(0,(.75+v*.35))*m**1.6:.0f}')
        return f'<polygon points="0,{hz+60} '+' '.join(pts)+f' {W},{hz+60}" fill="{c}"/>'
    s+=ridge(hz+14,120,'#77809a' if night else '#a3b7c6',1)+ridge(hz+22,70,'#5b6377' if night else '#8ba094',40)
    s+='<g filter="url(#b)">'
    for layer in range(4):
        y=hz+26+layer*34;x=-40;n=0
        while x<W:
            w=r.uniform(40,120)*(1+layer*.35);h=r.uniform(20,62)*(1+layer*.45)
            if r.random()<.72:
                c=r.choice(['#7d7b85','#8a848b','#746f7c','#928a8e'] if night else ['#f0ece4','#e6dfd3','#f6f4ef','#e2d3c1','#dcd9d3'])
                s+=f'<rect x="{x:.0f}" y="{y-h:.0f}" width="{w:.0f}" height="{h+90:.0f}" fill="{c}"/>'
                yy=y-h+8
                while yy<y+20:
                    xx=x+6
                    while xx<x+w-9:
                        col=('#ffd79a' if r.random()<.4 else '#4d5164') if night else '#a9b3b8'
                        s+=f'<rect x="{xx:.0f}" y="{yy:.0f}" width="6" height="7" fill="{col}"/>';xx+=13
                    yy+=14
            else:
                for k in range(5): s+=f'<circle cx="{x+k*w/5:.0f}" cy="{y-8+r.uniform(-8,8):.0f}" r="{r.uniform(14,26):.0f}" fill="{"#39443f" if night else r.choice(["#6f8a5c","#7f9a68","#5f7a52"])}"/>'
            x+=w+r.uniform(2,16)
    s+='</g>'
    y0=hz+120
    s+=f'<rect y="{y0+20}" width="{W}" height="{H}" fill="{"#38423f" if night else "#7b9366"}"/>'
    for i in range(900):
        y=r.uniform(y0,H);k=(y-y0)/(H-y0);s+=f'<circle cx="{r.uniform(0,W):.0f}" cy="{y:.0f}" r="{18+k*50:.0f}" fill="{r.choice(["#2f3a36","#36423b","#3d4a41"] if night else ["#6c8757","#7f9b66","#5c774a","#8aa56f"])}" opacity=".8"/>'
    return s
with sync_playwright() as p:
    b=p.chromium.launch();
    for n,w,h,vb,sv in [('estampado',1024,1024,'0 0 640 640',est),('cortina',1024,1024,'0 0 640 640',cor),('cuadros',4096,640,'0 0 4096 640',art()),('vista_dia',4096,1024,'0 0 4096 1024',pano(0)),('vista_noche',4096,1024,'0 0 4096 1024',pano(1))]:
        pg=b.new_page(viewport={'width':w,'height':h});pg.set_content(f'<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb}" style="display:block">{sv}</svg>');pg.screenshot(path=O+n+'.jpg',type='jpeg',quality=88);pg.close()
