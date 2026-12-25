// El sol de verdad: donde esta a cada hora del ano, de que color llega y como cambia el cielo. Lo usan la web y fuente/soles.mjs.
// GIRO: hacia donde mira el eje x de la casa (la terraza), en grados desde el norte. Sale de la flecha del plano electrico.
export const GIRO=42.3,LAT=36.6,DESFASE=-.30;
const R=Math.PI/180,DEC=23.44;
// 21 de cada mes; la hora es la oficial (en verano, una hora mas)
export const ESTACIONES={invierno:{n:'Invierno',dec:-1,eot:2,utc:1,dia:'21 de diciembre'},primavera:{n:'Primavera',dec:0,eot:-7.5,utc:1,dia:'21 de marzo'},verano:{n:'Verano',dec:1,eot:-1.8,utc:2,dia:'21 de junio'},otono:{n:'Otoño',dec:0,eot:7,utc:2,dia:'21 de septiembre'}};
// vector hacia el sol en ejes de la casa, a partir de la declinacion (-1,0,1) y el angulo horario
export function haciaElSol(dec,H){const d=dec*DEC*R,h=H*R,l=LAT*R,y=Math.sin(l)*Math.sin(d)+Math.cos(l)*Math.cos(d)*Math.cos(h),n=Math.cos(l)*Math.sin(d)-Math.sin(l)*Math.cos(d)*Math.cos(h),e=-Math.cos(d)*Math.sin(h),g=GIRO*R;return[n*Math.cos(g)+e*Math.sin(g),y,e*Math.cos(g)-n*Math.sin(g)]}
export const angulo=(est,hora)=>{const e=ESTACIONES[est];return(hora-e.utc+DESFASE+e.eot/60-12)*15};
export function sol(est,hora){const e=ESTACIONES[est],H=angulo(est,hora),v=haciaElSol(e.dec,H),az=(Math.atan2(v[2],v[0])/R+GIRO+360)%360;return{v,H,dec:e.dec,alt:Math.asin(v[1])/R,az}}
export function salidaPuesta(est){const e=ESTACIONES[est],d=e.dec*DEC*R,l=LAT*R,h=Math.acos((Math.sin(-.833*R)-Math.sin(l)*Math.sin(d))/(Math.cos(l)*Math.cos(d)))/R/15,m=12+e.utc-DESFASE-e.eot/60;return[m-h,m+h]}
// posiciones para las que se calcula el rebote: cada 15 grados de angulo horario
export const SOLES=[-1,0,1].flatMap(dec=>{const r=[];for(let H=-120;H<=120;H+=15){const v=haciaElSol(dec,H);if(v[1]>.01)r.push({dec,H,v})}return r});
// las dos posiciones entre las que cae el sol, con sus pesos
export function vecinos(dec,H){const L=SOLES.map((s,i)=>({...s,i})).filter(s=>s.dec===dec),a=L.filter(s=>s.H<=H).at(-1),b=L.find(s=>s.H>H);if(!a)return[[b.i,1]];if(!b)return[[a.i,1]];const t=(H-a.H)/(b.H-a.H);return[[a.i,1-t],[b.i,t]]}
const mez=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),su=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// color e intensidad del sol segun lo que atraviesa de atmosfera
export function colorSol(alt){if(alt<-.9)return[0,0,0];const m=1/(Math.sin(Math.max(alt,.1)*R)+.50572*Math.pow(Math.max(alt,.1)+6.07995,-1.6364)),k=su(-.9,1.2,alt);return[[23,.085],[21.8,.118],[20.4,.205]].map(([i,t])=>i*Math.exp(-t*m)*k)}
// luz del cielo respecto a la que se horneo (cielo despejado con el sol alto)
export function colorCielo(alt){const d=su(-1,34,alt),dia=mez([.42,.40,.42],[1,1,1],Math.pow(d,.7)),cr=mez([.012,.020,.045],[.20,.20,.27],su(-9,-.5,alt));return alt>4?dia:mez(cr,dia,su(-.5,4,alt))}
export const lamparas=alt=>1-su(-3.5,2.5,alt);
export const textoHora=h=>{const m=Math.round(h*60/5)*5;return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
