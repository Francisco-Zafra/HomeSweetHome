import random,math
from playwright.sync_api import sync_playwright
R=random.Random(3)
def px(grid,pal,x,y,s): return ''.join(f'<rect x="{x+i*s}" y="{y+j*s}" width="{s+.6}" height="{s+.6}" fill="{pal[c]}"/>' for j,l in enumerate(grid) for i,c in enumerate(l) if c in pal)
C=512;W=''
def cell(i,s):
    global W;W+=f'<svg x="{i*C}" y="0" width="{C}" height="{C}" viewBox="0 0 512 512" preserveAspectRatio="none">{s}</svg>'
# 0 paisaje nocturno (monitor), 1 espacio (monitor)
s='<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#1b1f45"/><stop offset=".55" stop-color="#7b4fa6"/><stop offset=".75" stop-color="#e58aa0"/></linearGradient></defs><rect width="512" height="512" fill="url(#a)"/>'+''.join(f'<circle cx="{R.uniform(0,512):.0f}" cy="{R.uniform(0,220):.0f}" r="{R.uniform(.8,2.2):.1f}" fill="#fff"/>' for _ in range(70))
s+='<ellipse cx="360" cy="250" rx="42" ry="74" fill="#ffd9b0"/><path d="M0 380L90 270L170 350L270 230L380 360L450 300L512 350V512H0Z" fill="#3a2f6b"/><path d="M0 430L120 350L230 430L340 370L512 440V512H0Z" fill="#231f4b"/><path d="M0 480Q250 430 512 490V512H0Z" fill="#12b5b0"/><rect x="20" y="20" width="110" height="12" fill="#2ad1c4"/><rect x="20" y="40" width="70" height="12" fill="#c46bf0"/><rect x="410" y="24" width="80" height="80" fill="#141637" opacity=".7"/>'
cell(0,s)
s='<rect width="512" height="512" fill="#0c1230"/>'+''.join(f'<circle cx="{R.uniform(0,512):.0f}" cy="{R.uniform(0,512):.0f}" r="{R.uniform(.8,2.4):.1f}" fill="#cfe"/>' for _ in range(150))
s+='<ellipse cx="370" cy="330" rx="120" ry="210" fill="#2b7f9e"/><ellipse cx="350" cy="300" rx="90" ry="150" fill="#49b7c0" opacity=".55"/><ellipse cx="370" cy="330" rx="200" ry="34" fill="none" stroke="#d6a8f5" stroke-width="10" transform="rotate(-14 370 330)"/><path d="M80 270L170 235L200 262L170 290Z" fill="#e9ecff"/><path d="M80 270L40 262L40 280Z" fill="#ff9d5c"/><rect x="24" y="470" width="180" height="14" fill="#c46bf0"/>'
cell(1,s)
# 2 pantalla de la recreativa: nave y meteoritos pixelados
ship=['...a...','..aba..','..aba..','.aabaa.','aabbbaa','a.aba.a','..c.c..'];roc=['.dd..','ddded','deddd','.dddd','..dd.']
s='<rect width="512" height="512" fill="#0d0a24"/>'+''.join(f'<rect x="{R.uniform(0,512):.0f}" y="{R.uniform(0,512):.0f}" width="4" height="4" fill="#9ad"/>' for _ in range(60))+px(ship,{'a':'#35d6cc','b':'#f2f5ff','c':'#ff9d5c'},200,370,16)
for x,y,k in((60,80,16),(300,60,20),(390,220,14),(120,230,13)): s+=px(roc,{'d':'#a06be0','e':'#d6b3ff'},x,y,k)
s+='<rect x="250" y="250" width="10" height="70" fill="#ffd25c"/><rect x="24" y="24" width="150" height="16" fill="#35d6cc"/>'
cell(2,s)
# 3 corazones pixel, 4 dado de 20, 5 mando, 6 dragon pixel propio, 7 montana retro
he=['.aa.aa.','abaaaaa','aaaaaaa','.aaaaa.','..aaa..','...a...']
s='<rect width="512" height="512" fill="#232a42"/>'+px(he,{'a':'#c46bf0','b':'#f4e6ff'},86,90,48)+px(he,{'a':'#35d6cc','b':'#eaffff'},120,410,10)+px(he,{'a':'#35d6cc','b':'#eaffff'},220,410,10)+px(he,{'a':'#4a5470','b':'#59658a'},320,410,10)
cell(3,s)
pt=lambda r,a:(256+r*math.cos(math.radians(a)),250+r*math.sin(math.radians(a)))
o=[pt(190,-90+60*i) for i in range(6)];t=[pt(105,-90+120*i) for i in range(3)]
s='<rect width="512" height="512" fill="#efe8da"/><g stroke="#2a3350" stroke-width="7" fill="#7f8fc0" stroke-linejoin="round"><polygon points="'+' '.join(f'{x:.0f},{y:.0f}' for x,y in o)+'"/><polygon points="'+' '.join(f'{x:.0f},{y:.0f}' for x,y in t)+'" fill="#b9a4e8"/>'
for i in range(3):
    for j in(-1,0,1):
        a=t[i];b=o[(2*i+j)%6];s+=f'<path d="M{a[0]:.0f} {a[1]:.0f}L{b[0]:.0f} {b[1]:.0f}"/>'
s+='</g><text x="256" y="285" font-family="sans-serif" font-weight="700" font-size="74" text-anchor="middle" fill="#232a42">20</text>'
cell(4,s)
s='<rect width="512" height="512" fill="#1f5f68"/><path d="M150 170H362Q440 170 460 300Q474 390 420 392Q388 392 350 330H162Q124 392 92 392Q38 390 52 300Q72 170 150 170Z" fill="#efe8da"/><path d="M150 222v72M114 258h72" stroke="#1f5f68" stroke-width="24"/><circle cx="352" cy="230" r="15" fill="#c46bf0"/><circle cx="388" cy="262" r="15" fill="#35a6a6"/><circle cx="316" cy="262" r="15" fill="#e58aa0"/><circle cx="352" cy="294" r="15" fill="#e6b85c"/>'
cell(5,s)
dr=['......aa....','.....aaba...','.....aaaaa..','..c..aaa....','.ccc.aaaa...','cccccaaa....','.cccaaaaa...','..caaaada.a.','...aaaadaaa.','...aaaaaaa..','...aa..aa...']
s='<rect width="512" height="512" fill="#d8dcea"/>'+px(dr,{'a':'#2f8f8c','b':'#1b1f35','c':'#a06be0','d':'#9ad6c8'},64,90,32)+'<rect x="40" y="450" width="432" height="22" fill="#8fa06f"/>'
cell(6,s)
s='<rect width="512" height="512" fill="#2b2450"/><circle cx="256" cy="230" r="130" fill="#ef9f8a"/>'+''.join(f'<rect x="110" y="{230+i*22}" width="292" height="{3+i*2}" fill="#2b2450"/>' for i in range(6))+'<path d="M0 360L110 270L190 340L300 250L400 345L512 280V512H0Z" fill="#45397d"/>'+''.join(f'<path d="M256 360L{-300+i*110} 512" stroke="#35d6cc" stroke-width="3"/>' for i in range(11))+''.join(f'<path d="M0 {372+i*i*7}H512" stroke="#35d6cc" stroke-width="3"/>' for i in range(5))
cell(7,s)
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':4096,'height':512});g.set_content(f'<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="4096" height="512" style="display:block">{W}</svg>');g.screenshot(path='web/tex/juegos.jpg',type='jpeg',quality=90)
