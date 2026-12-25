// La cara de la aplicacion. Las listas de casa.js (habitacion, version y tema) siguen siendo las que mandan; aqui se pintan como planos, fotos y botones.
export function iniciaInterfaz(c){const{$,st,D}=c,app=$('app'),el=(t,k,x)=>{const e=document.createElement(t);if(k)e.className=k;if(x!=null)e.textContent=x;return e};
  const elige=(id,v)=>{const q=$(id);q.value=v;q.dispatchEvent(new Event('change',{bubbles:true}))};
  function hoja(h){if(h&&st.mide)$('mfin').click();app.dataset.hoja=h||'';for(const b of document.querySelectorAll('[data-hoja-de]'))b.setAttribute('aria-expanded',b.dataset.hojaDe===h);if(h)$('panel').scrollTop=0;c.pinta()}
  for(const b of document.querySelectorAll('[data-hoja-de]'))b.onclick=()=>hoja(app.dataset.hoja===b.dataset.hojaDe?'':b.dataset.hojaDe);
  $('cierra').onclick=$('cierrasol').onclick=()=>hoja('');addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))hoja('')});
  // en el ordenador el panel se puede cerrar para ver la casa entera
  $('lado').onclick=()=>{const x=app.classList.toggle('cerrado'),b=$('lado'),t=x?'Abrir el panel':'Cerrar el panel';b.setAttribute('aria-expanded',!x);b.setAttribute('aria-label',t);b.title=t};
  const sal=$('salas');for(const o of $('sala').options){if(!o.value)continue;const b=el('button','',o.textContent);b.dataset.v=o.value;b.onclick=()=>{hoja('');elige('sala',o.value)};sal.append(b)}
  // fotos con nombre a partir de una lista; lo que va en un grupo aparte (crear, cambiar nombre, eliminar) son acciones
  function fotos(id,caja,foto){const q=$(id),f=[],a=[];for(const o of q.options){if(!o.value)continue;if(o.parentElement.tagName==='OPTGROUP'){const b=el('button','',o.textContent.replace('…',''));b.onclick=()=>elige(id,o.value);a.push(b);continue}
      const b=el('button','foto'),i=el('img');i.alt='';i.width=360;i.height=220;i.loading='lazy';i.src='data/mini/'+foto(o.value)+'.webp';b.append(i,el('span','',o.textContent));b.setAttribute('aria-pressed',o.value===q.value);b.onclick=()=>{if(o.value!==q.value)elige(id,o.value)};f.push(b)}
    $(caja).replaceChildren(...f);$(caja+'A').replaceChildren(...a)}
  let antes='';
  function pinta(){const s=c.sala(),n=[...$('sala').options].find(o=>o.value===s)?.textContent||'',vs=$('version'),v=[...vs.options].find(o=>o.value===vs.value)?.textContent||'';
    $('tsala').textContent=st.maqueta?'Toda la casa':n;$('tver').textContent=st.maqueta?'Toca una habitación para entrar':v;$('pver').textContent=n;app.classList.toggle('maqueta',st.maqueta);$('mas').setAttribute('aria-pressed',st.maqueta);
    for(const b of sal.children)b.setAttribute('aria-current',!st.maqueta&&b.dataset.v===s);
    const k=JSON.stringify([s,vs.innerHTML,vs.value,$('tema').innerHTML,$('tema').value]);if(k===antes)return;antes=k;
    fotos('version','versiones',id=>c.foto(s,id));fotos('tema','temas',id=>c.fotoTema(id));$('mezcla').hidden=$('tema').value!==''}
  // recorrido del sol en el dia: altura (y) segun la hora (x)
  let dA='';function arco(est,h,sol,a,b){const X=t=>(t-5)/18.5*320,Y=v=>70-v*.80;if(dA!==est){dA=est;let d='';for(let t=5;t<=23.5;t+=.25)d+=(d?'L':'M')+X(t).toFixed(1)+' '+Math.min(91,Y(sol(est,t).alt)).toFixed(1);$('arcop').setAttribute('d',d)}
    const v=sol(est,h).alt;$('arcod').setAttribute('cx',X(h));$('arcod').setAttribute('cy',Math.min(88,Y(v)));$('arcod').style.fill=v>8?'#e0992f':v>-1?'#d9622b':'#4d6a86';$('arcoc').style.fill=v>8?'#a9c6d8':v>-1?'#e3b79a':v>-10?'#8593ab':'#3c4a60'}
  return{pinta,hoja,arco}}
