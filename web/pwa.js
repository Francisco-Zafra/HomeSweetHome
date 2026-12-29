// Instala el guardado en el dispositivo (sw.js) y cambia a la version nueva cuando se publica una.
// En el ordenador, con el servidor de fuente/, no se usa: ahi siempre se ve lo ultimo.
if('serviceWorker'in navigator&&isSecureContext&&!window.CASA_LIBRE&&!/^(localhost|127\.)/.test(location.hostname)){
  const S=navigator.serviceWorker,habia=!!S.controller,cargando=()=>!!document.getElementById('carga');let hecho=false;
  S.addEventListener('controllerchange',()=>{if(habia){if(!hecho){hecho=true;location.reload()}return}
    // primera visita: se guarda tambien lo que ya se ha bajado
    setTimeout(()=>{const b=new URL('./',location.href).href;S.controller?.postMessage({guarda:[...new Set(performance.getEntriesByType('resource').map(r=>r.name.split('?')[0]).filter(n=>n.startsWith(b)).map(n=>decodeURIComponent(n.slice(b.length))))]})},12000)});
  // si la casa aun esta cargando se cambia sin mas; si ya se esta paseando por ella, se pregunta
  const cambia=w=>{if(cargando()){w.postMessage('ya');return}const n=document.getElementById('nueva');n.hidden=false;n.onclick=()=>{n.hidden=true;w.postMessage('ya')}};
  S.register('sw.js',{updateViaCache:'none'}).then(r=>{if(!habia)return;if(r.waiting)cambia(r.waiting);r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed')cambia(w)})});r.update().catch(()=>{})}).catch(e=>console.warn(e));
}
