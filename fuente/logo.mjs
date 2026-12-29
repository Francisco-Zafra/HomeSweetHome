// Logo de la casa: su planta, con el salon encendido. Sale de aqui en todos los tamanos (web/iconos).
//   node fuente/logo.mjs
import sharp from 'sharp';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const S=path.join(path.dirname(fileURLToPath(import.meta.url)),'../web/iconos'),BUR='#7a2f3d',CRE='#f6eddc',SOL='#f4c463';
// metros del plano, como en casa.mjs: x hacia la terraza, z hacia el sur
const FUERA=[[-.33,-.3],[11.05,-.3],[11.05,-1.65],[18.4,-1.65],[18.4,2.7],[16.43,2.7],[16.43,8.3],[7.4,8.3],[7.4,4.31],[-.33,4.31]],SALON=[[11.05,-1.65],[18.4,-1.65],[18.4,2.42],[11.79,2.42],[11.79,-.3],[11.05,-.3]];
const TABIQUES=[[[3.41,-.3],[3.41,4.31]],[[3.41,1],[7.6,1],[7.6,4.31]],[[6.13,1],[6.13,4.31]],[[7.6,1.43],[10.71,1.43],[10.71,6.2]],[[11.05,-.3],[11.79,-.3],[11.79,3.5]],[[11.79,2.42],[16.43,2.42]],[[10.71,4.49],[11.79,4.49],[11.79,5.15],[16.43,5.15]],[[7.4,6.2],[12.1,6.2],[12.1,8.3]]];
// k: pixeles por metro en un lienzo de 512. muro y tabique: grosor de las lineas; sin tabique solo queda la silueta y el salon
function icono(k,muro,tabique,dz=3.05){const p=([x,z])=>`${(256+(x-9.03)*k).toFixed(1)} ${(256+(z-dz)*k).toFixed(1)}`,l=q=>'M'+q.map(p).join('L');
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill="${BUR}" d="M0 0h512v512H0z"/><path fill="${SOL}" d="${l(SALON)}Z"/><g fill="none" stroke="${CRE}" stroke-linejoin="miter">${tabique?`<path stroke-width="${tabique}" d="${TABIQUES.map(l).join('')}"/>`:`<path stroke-width="${muro}" d="${l([[11.05,-.3],[11.79,-.3],[11.79,2.7],[18.4,2.7]])}"/>`}<path stroke-width="${muro}" d="${l(FUERA)}Z"/></g></svg>\n`}
fs.mkdirSync(S,{recursive:true});
// el recortable deja sitio para que Android le de la forma que quiera; el pequeno es el de la pestana
const logo=icono(23,17,8),recorte=icono(18.2,15,7.5,2.95),mini=icono(25,30,0),png=(svg,n,f)=>sharp(Buffer.from(svg),{density:72*Math.max(1,n/512)}).resize(n,n).flatten({background:BUR}).removeAlpha().png({compressionLevel:9}).toFile(path.join(S,f));
fs.writeFileSync(path.join(S,'pestana.svg'),mini);fs.writeFileSync(path.join(S,'logo.svg'),logo);
await Promise.all([png(mini,32,'pestana-32.png'),png(logo,180,'apple-180.png'),png(logo,192,'logo-192.png'),png(logo,512,'logo-512.png'),png(recorte,192,'recortable-192.png'),png(recorte,512,'recortable-512.png')]);
