// Prepara la copia que se publica: apunta en sw.js que archivos hay y la huella de cada uno.
//   node fuente/cache.mjs _site
import fs from 'fs';import path from 'path';import {createHash} from 'crypto';
const S=process.argv[2];if(!S||!fs.existsSync(path.join(S,'sw.js'))){console.error('Uso: node fuente/cache.mjs <carpeta publicada>');process.exit(1)}
const F={},anda=d=>{for(const n of fs.readdirSync(path.join(S,d)).sort()){const r=d?d+'/'+n:n,q=path.join(S,r);if(fs.statSync(q).isDirectory())anda(r);else if(r!=='sw.js')F[r]=createHash('sha256').update(fs.readFileSync(q)).digest('hex').slice(0,12)}};anda('');
const p=path.join(S,'sw.js'),t=fs.readFileSync(p,'utf8'),v='const ARCHIVOS={};';if(!t.includes(v))throw Error('No encuentro ARCHIVOS en sw.js');fs.writeFileSync(p,t.replace(v,'const ARCHIVOS='+JSON.stringify(F)+';'));console.log(Object.keys(F).length+' archivos apuntados en sw.js');
