// Logo de la casa: una habitacion abierta con el sol entrando por la ventana. Sale de aqui en todos los tamanos.
//   node fuente/logo.mjs
import sharp from 'sharp';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const S=path.join(path.dirname(fileURLToPath(import.meta.url)),'../web/iconos'),BUR='#7a2f3d',C=Math.cos(Math.PI/6);
// s: tamano de la habitacion en un lienzo de 512. fino: con tablas, parteluz y canto de los muros
function icono(s,fino=true){const i=(x,y,z)=>`${(256+(x-z)*C*s).toFixed(1)} ${(256+(x+z)*.5*s-y*s).toFixed(1)}`,p=(f,...l)=>`<path fill="${f}" d="M${l.map(q=>i(...q)).join('L')}Z"/>`,e=.075;
  let o=p('#b9ccd7',[0,0,1],[0,1,1],[0,1,0],[0,0,0])+p('#dfe9ee',[0,0,0],[0,1,0],[1,1,0],[1,0,0]);
  if(fino)o+=p('#fdfcfb',[0,1,1],[-e,1,1],[-e,1,-e],[1,1,-e],[1,1,0],[0,1,0]);
  o+=p('#c79a66',[0,0,0],[1,0,0],[1,0,1],[0,0,1]);if(fino)for(const k of[.25,.5,.75])o+=p('#b78957',[k-.006,0,0],[k+.006,0,0],[k+.006,0,1],[k-.006,0,1]);
  const luz=(x,z)=>[x,0,z+.02+x*.12],[a,b,y0,y1]=fino?[.80,.24,.36,.80]:[.82,.22,.34,.82];
  for(const[u,v]of fino?[[a,.542],[.498,b]]:[[a,b]])o+=p('#fdfcfb',[0,y0,u],[0,y1,u],[0,y1,v],[0,y0,v])+p('#f8e3b4',luz(.24,u),luz(.24,v),luz(.76,v),luz(.76,u));
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="${BUR}" d="M0 0h512v512H0z"/>${o}${p(BUR,[.36,0,0],[.36,.70,0],[.72,.70,0],[.72,0,0])}</svg>\n`}
fs.mkdirSync(S,{recursive:true});
// el recortable deja sitio para que Android le de la forma que quiera; el pequeno es el de la pestana
const logo=icono(206),recorte=icono(186),mini=icono(238,false),png=(svg,n,f)=>sharp(Buffer.from(svg),{density:72*Math.max(1,n/512)}).resize(n,n).flatten({background:BUR}).removeAlpha().png({compressionLevel:9}).toFile(path.join(S,f));
fs.writeFileSync(path.join(S,'pestana.svg'),mini);fs.writeFileSync(path.join(S,'logo.svg'),logo);
await Promise.all([png(mini,32,'pestana-32.png'),png(logo,180,'apple-180.png'),png(logo,192,'logo-192.png'),png(logo,512,'logo-512.png'),png(recorte,192,'recortable-192.png'),png(recorte,512,'recortable-512.png')]);
