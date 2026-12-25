# Rehace web/data/mini/*.webp, las fotos pequenas de cada version (o solo las de las salas que se pasen: salon cocina). Hace falta: pip install playwright pillow; playwright install chromium
import subprocess,time,os,io,base64,sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
aqui=Path(__file__).resolve().parent;sal=aqui.parent/'web/data/mini';sal.mkdir(exist_ok=True)
VISTAS={'salon':[12.75,1.35,-1.42,-.2],'hall':[11.3,2.2,.2,-.1],'cocina':[9.7,3.35,2.55,-.3],'principal':[12.85,5.45,-2.2,-.18],'dormC':[12.35,2.98,-2.05,-.16],'dormA':[2.35,.5,2.7,-.2],'estudio':[5.5,1.5,2.3,-.18],'bano2':[6.65,1.4,-2.95,-.2],'banoP':[9.0,6.75,-2.0,-.16],'pasillo':[7.1,.5,1.57,-.12],'terraza':[17.2,3.3,-2.45,-.16]}
VISTAS_CLAVE={'banoP-pared':[8.7,7.6,-1.05,-.12],'banoP-cuentopared':[8.7,7.6,-1.05,-.12]}
sv=subprocess.Popen(['node',str(aqui/'servidor.mjs')],env={**os.environ,'SIN_ABRIR':'1','PUERTO':'8137'},stdout=subprocess.DEVNULL);time.sleep(1)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport=dict(width=1300,height=800))
  g.route('**/fonts.g*/**',lambda q:q.abort());g.goto('http://localhost:8137/');g.wait_for_function('window.casa&&!document.getElementById("carga")',timeout=300000);g.evaluate("casa.rd.setAnimationLoop(null);Object.assign(casa.st,{est:'verano',hora:10,lamp:'auto'})");g.evaluate('casa.cambiaLuz()');g.wait_for_timeout(1500)
  ks=[k for k in g.evaluate('Object.keys(casa.D.geo)') if k!='patio'];ks=[k for k in ks if not sys.argv[1:] or k.split('-')[0] in sys.argv[1:]];ks.sort(key=lambda k:'cuento' in k)
  for k in ks:
    s,_,t=k.partition('-');t=t or 'estandar';v=VISTAS_CLAVE.get(k,VISTAS[s])
    d=g.evaluate('''async([s,t,v])=>{const D=casa.D,b=t.startsWith('cuento')?'cuento':'estandar',u=Object.fromEntries(D.salas.map(q=>[q,D.geo[q+'-'+b]?b:'estandar']));u[s]=t;await casa.cambia(u);casa.rd.setAnimationLoop(null);[casa.yo.x,casa.yo.z,casa.yo.yaw,casa.yo.pitch]=v;casa.fijaSala(s,true);casa.capturaSonda(s);
      casa.rd.setPixelRatio(1);casa.rd.setSize(720,440,false);casa.cam.aspect=720/440;casa.cam.fov=64;casa.cam.updateProjectionMatrix();casa.dibuja();casa.dibuja();return casa.rd.domElement.toDataURL('image/jpeg',.95)}''',[s,t,v])
    Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).resize((360,220),Image.LANCZOS).save(sal/f'{k}.webp',quality=80,method=6);print(k,end=' ',flush=True)
  b.close()
finally: sv.kill()
