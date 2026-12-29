// Servidor de la casa. Sirve web/ y guarda los cambios de «Mover muebles» y de las versiones.
//   node fuente/servidor.mjs         solo este ordenador (127.0.0.1:5173)
//   node fuente/servidor.mjs --red   tambien la red local (puerto 5174): ver es libre, guardar pide el PIN de la ventana
import http from 'http';import fs from 'fs';import path from 'path';import os from 'os';import dgram from 'dgram';import {randomInt,randomBytes} from 'crypto';import {fileURLToPath} from 'url';import {exec} from 'child_process';
const RED=process.argv.includes('--red'),WEB=path.join(path.dirname(fileURLToPath(import.meta.url)),'../web'),PTO=+process.env.PUERTO||(RED?5174:5173);
const TIPO={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.wasm':'application/wasm','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const VALE=/^(luz\/[A-Za-z0-9]+(-[a-z0-9]+)?_(dia|noche)(_dir)?\.webp|luz\.json|versiones\.json)$/;
const PIN=RED?String(randomInt(0,1e6)).padStart(6,'0'):null,LLAVE=randomBytes(24).toString('hex');let fallos=0,cerrado=0;
const privada=a=>/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a),propias=()=>Object.entries(os.networkInterfaces()).flatMap(([n,l])=>l.filter(i=>i.family==='IPv4'&&!i.internal&&privada(i.address)).map(i=>[i.address,n]));
const quien=q=>(q.socket.remoteAddress||'').replace(/^::ffff:/,''),deAqui=q=>/^(127\.|::1$)/.test(quien(q));
const puede=q=>deAqui(q)||(q.headers.cookie||'').split(/;\s*/).includes('casa='+LLAVE);
const json=(r,c,o,h={})=>r.writeHead(c,{'content-type':'application/json','cache-control':'no-store',...h}).end(JSON.stringify(o));
const cuerpo=(q,max,f)=>{const t=[];let n=0;q.on('data',d=>{n+=d.length;if(n>max)q.destroy();else t.push(d)});q.on('end',()=>f(Buffer.concat(t)))};
const mismo=q=>{const o=q.headers.origin;if(!o)return true;try{return new URL(o).host===q.headers.host}catch{return false}};
http.createServer((q,r)=>{const host=(q.headers.host||'').split(':')[0];
  // solo direcciones de este equipo: evita que otra web llegue aqui con un nombre inventado
  if(!(['localhost','127.0.0.1'].includes(host)||(RED&&propias().some(([a])=>a===host)))||!(deAqui(q)||(RED&&privada(quien(q))))){r.writeHead(403).end();return}
  let u;try{u=decodeURIComponent(new URL(q.url,'http://x').pathname)}catch{r.writeHead(400).end();return}
  if(u==='/api/hola'){json(r,200,puede(q)?{ok:true}:{ok:false,pin:true});return}
  if(u==='/api/pin'){if(q.method!=='POST'||!RED||!mismo(q)){r.writeHead(400).end();return}cuerpo(q,100,b=>{if(Date.now()<cerrado){json(r,429,{});return}
      if(b.toString().trim()===PIN){fallos=0;console.log('PIN correcto desde',quien(q));json(r,200,{ok:true},{'set-cookie':`casa=${LLAVE}; HttpOnly; SameSite=Strict; Path=/`});return}
      if(++fallos>=5){fallos=0;cerrado=Date.now()+60000;console.log('Cinco PIN incorrectos: se bloquea un minuto. Ultimo intento desde',quien(q))}json(r,403,{})});return}
  if(u.startsWith('/api/guardar/')){const f=u.slice(13);if(q.method!=='PUT'||!VALE.test(f)||!mismo(q)){r.writeHead(400).end();return}if(!puede(q)){r.writeHead(403).end();return}
    cuerpo(q,4e7,b=>{const d=path.join(WEB,'data',f);try{if(f.endsWith('.json'))JSON.parse(b);fs.writeFileSync(d+'.tmp',b);fs.renameSync(d+'.tmp',d);console.log('Guardado',f);r.writeHead(204).end()}catch(e){console.log('No se ha podido guardar',f,e.message);r.writeHead(500).end()}});return}
  if(q.method!=='GET'&&q.method!=='HEAD'){r.writeHead(405).end();return}
  const f=path.join(WEB,u==='/'?'index.html':u);if(!f.startsWith(WEB+path.sep)){r.writeHead(403).end();return}
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404).end('No existe');return}r.writeHead(200,{'content-type':TIPO[path.extname(f)]||'application/octet-stream','cache-control':'no-cache'}).end(d)})
}).on('error',e=>{if(e.code==='EADDRINUSE'){console.log(RED?'La casa ya estaba abierta en la red: mira la otra ventana.':'La casa ya estaba abierta.');abre();setTimeout(()=>process.exit(RED?1:0),800)}else throw e}).listen(PTO,RED?'0.0.0.0':'127.0.0.1',async()=>{
  if(!RED)console.log(`Casa abierta en http://localhost:${PTO}`);
  else{const p=await principal(),l=propias().sort((a,b)=>(b[0]===p)-(a[0]===p));if(!l.length)console.log('Este ordenador no parece estar conectado a una red local.');else{console.log(`\n  Desde otros dispositivos de tu red:   http://${l[0][0]}:${PTO}\n  PIN para guardar cambios desde ellos:  ${PIN}\n`);if(l.length>1)console.log('  Si esa no abre, prueba: '+l.slice(1).map(([a,n])=>`http://${a}:${PTO} (${n})`).join(', ')+'\n')}}
  console.log('Deja esta ventana abierta mientras la uses. Para cerrar: Ctrl+C.');abre()});
// direccion por la que este equipo sale a la red (no llega a enviar nada)
function principal(){return new Promise(ok=>{const s=dgram.createSocket('udp4'),fin=a=>{try{s.close()}catch{}ok(a)};s.on('error',()=>fin(null));s.connect(9,'192.0.2.1',()=>{let a=null;try{a=s.address().address}catch{}fin(a)})})}
function abre(){if(process.env.SIN_ABRIR)return;const u=`http://localhost:${PTO}`;exec(process.platform==='win32'?`start "" "${u}"`:process.platform==='darwin'?`open "${u}"`:`xdg-open "${u}"`,()=>{})}
