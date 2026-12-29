// Guarda la casa en el dispositivo para que abra al momento y sin internet.
// ARCHIVOS lo rellena fuente/cache.mjs al publicar: {ruta: huella del contenido}. Cada archivo se guarda con su huella, asi que
// al publicar solo se vuelve a bajar lo que ha cambiado y nunca se mezclan muebles de una version con luz de otra.
const ARCHIVOS={};
const CAJA='casa',llave=f=>new URL(f+'?h='+ARCHIVOS[f],registration.scope).href;
// lo imprescindible se guarda al instalar; habitaciones, luces y texturas, segun se usan
const BASE=Object.keys(ARCHIVOS).filter(f=>!/^(data\/(geo|luz|mini)|tex|iconos)\//.test(f));
async function trae(f,op){const c=await caches.open(CAJA),k=llave(f),ya=await c.match(k);if(ya)return ya;const r=await fetch(op?new URL(f,registration.scope).href:k,op);if(!r.ok)throw Error(f+' '+r.status);await c.put(k,r.clone());return r}
addEventListener('install',e=>e.waitUntil(Promise.all(BASE.map(f=>trae(f)))));
addEventListener('activate',e=>e.waitUntil((async()=>{const c=await caches.open(CAJA),vale=new Set(Object.keys(ARCHIVOS).map(llave));await Promise.all((await c.keys()).filter(q=>!vale.has(q.url)).map(q=>c.delete(q)));await clients.claim()})()));
// 'ya': pasar a la version nueva. {guarda:[...]}: en la primera visita, lo que la pagina bajo antes de que esto existiera
addEventListener('message',e=>{if(e.data==='ya')skipWaiting();else if(e.data?.guarda)e.waitUntil(Promise.all(e.data.guarda.filter(f=>f in ARCHIVOS).map(f=>trae(f,{cache:'force-cache'}).catch(()=>{}))))});
addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url),b=new URL(registration.scope);if(q.method!=='GET'||u.origin!==b.origin||!u.pathname.startsWith(b.pathname))return;const f=decodeURIComponent(u.pathname.slice(b.pathname.length))||'index.html';if(!(f in ARCHIVOS))return;
  e.respondWith(trae(f).catch(()=>fetch(q)))});
