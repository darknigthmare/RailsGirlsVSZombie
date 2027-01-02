// Vieillissement commun des décors : ce que le temps laisse sur un mur, une tôle ou une dalle. Même appel que pbr() de env.js, à importer à sa place dans les cartes.
// Coulures sous les hauteurs, humidité et mousse au pied, enduit écaillé, grain profond et grandes taches de teinte : rien à dessiner en plus, aucune texture à charger.
// Au-dessus de Basse, tout vient des motifs déjà cuits (matter/patterns.js). En Basse, deux bruits suffisent : la silhouette des taches reste, le grain disparaît.
// detail.age : de 0 (neuf) à 1,5 ; false pour s'en passer. detail.flake : part d'enduit tombé. detail.grain : motif du relief. detail.spare : valeur GLSL qui vaut 1 là où la matière est épargnée (une vitre).
import { pbr as base } from '../env.js';
import { layerOf } from '../matter/bake.js';
import { PATTERNS } from '../matter/patterns.js';
import { crevices, ruts, scorch, shards, trodden } from './marks.js';

const n = v => Number(v).toFixed(3);
// Relief d'un motif cuit, posé dans une matière déjà écrite : à ajouter à sa chaîne `color` (ou à la surface d'un sol). size : côté du carreau en mètres, k : force du relief,
// tone : part du motif dans la couleur. mask : GLSL de 0 à 1. Rien en Basse, où les motifs ne sont pas lus.
export const relief = (name, { size = PATTERNS[name].size, k = 1, tone = 0.4, mask = '1.' } = {}) => {
  const p = PATTERNS[name], L = layerOf(name).toFixed(1), s = n(size), q = p.amp * p.g * k;
  return `\n#if MQ>0\n{vec3 ra=abs(wn);vec3 X=dFdx(vW),Y=dFdy(vW);bool ta=ra.y>ra.x&&ra.y>ra.z,tb=ra.x>ra.z;vec2 ru=ta?vW.xz:tb?vW.zy:vW.xy,dx=ta?X.xz:tb?X.zy:X.xy,dy=ta?Y.xz:tb?Y.zy:Y.xy;float rk=${mask};vec4 hh=textureGrad(tHgt,vec3(ru/${s},${L}),dx/${s},dy/${s}),hk=textureGrad(tMsk,vec3(ru/${s},${L}),dx/${s},dy/${s});
    vec2 sl=(hh.xy*2.-1.)*${n(q)}*rk;gD+=vec2(dot(sl,dx),dot(sl,dy));diffuseColor.rgb*=1.+(hk.y-.5)*${n(tone * 2)}*rk;gDetail+=(hh.z-.5)*.3*rk;gOcc*=1.-.4*hk.w*rk;gMicro+=(hk.x-.5)*.3*rk;}\n#endif\n`;
};
// Relief du sol de chaque carte : motif, côté du carreau, force, part dans la couleur. Un sol lisse (hôpital, galerie, laboratoire) ne garde qu'un voile d'usure.
const FLOORS = {
  M001: ['asphalt', 1.3, 1, 0.45], M002: ['concrete', 2.4, 0.3, 0.2], M003: ['concrete', 3, 0.15, 0.15], M004: ['asphalt', 1.3, 1, 0.4], M005: ['concrete', 2.6, 1.3, 0.45], M006: ['concrete', 3.2, 1.1, 0.4],
  M007: ['concrete', 2, 0.5, 0.3], M008: ['concrete', 2.6, 0.5, 0.3], M009: ['concrete', 2.6, 1.2, 0.45], M010: ['concrete', 2.6, 1.4, 0.5], M011: ['concrete', 2.6, 0.8, 0.35], M012: ['concrete', 3, 0.15, 0.12], M013: ['concrete', 2.6, 1.4, 0.5], M014: ['concrete', 2.6, 1.2, 0.45], M015: ['rock', 1.9, 0.5, 0.4]
};
// Ce qui s'est passé là : une ou deux grandes marques par sol, lisibles au premier regard. Une place éclatée (x, z, rayon), des traces, une crevasse.
const place = (...at) => at.map(([x, z, r]) => `smoothstep(${n(r)},${n(r * 0.6)},length(vW.xz-vec2(${n(x)},${n(z)}))+n2(vW.xz*1.2)*1.2)`).reduce((a, b) => `max(${a},${b})`), skid = (u, w = 0.14, mask = '1.') => ruts(u, { gauge: 0.78, w, dark: [0.3, 0.3, 0.31], deep: 0, mask: `step(1.9,abs(vW.z))*${mask}` });
const SCARS = {
  M001: crevices({ f: 0.17, w: 0.013 }) + shards(place([-6, -12.5, 3.6], [8.6, -9.5, 2.8]), { size: 0.75, gap: 0.08, tilt: 0.13 }) + skid('length(vW.xz-vec2(-13.,-3.))-15.'),
  M002: shards(place([-5.6, -8.2, 4.2], [7.4, -13, 4]), { size: 0.75, gap: 0.11, tilt: 0.12, vary: 0.6, c: [0.035, 0.03, 0.028] }) + ruts('vW.x-2.4-sin(vW.z*.19)*2.6', { gauge: 0.34, w: 0.13, cleat: 5, dark: [0.3, 0.13, 0.1], deep: 0.002, mask: 'step(vW.z,-6.6)' }) + trodden('vW.x-2.4-sin(vW.z*.19)*2.6', { w: 1.3, dark: [0.42, 0.24, 0.2], deep: 0.003, mask: 'step(vW.z,-6.6)' }),
  M004: crevices({ f: 0.16, w: 0.013 }) + shards(place([5.6, -11, 3.4]), { size: 0.8, gap: 0.08, tilt: 0.13 }) + skid('length(vW.xz-vec2(12.,-2.))-16.'),
  M006: crevices({ f: 0.12, w: 0.012 }) + skid('vW.x+6.-sin(vW.z*.07)*3.', 0.3) + skid('length(vW.xz-vec2(26.,-8.))-20.', 0.2),
  M010: crevices({ f: 0.17, w: 0.013 }) + shards(place([-7, -10.5, 3.2], [9, -14, 3.4]), { size: 0.85, gap: 0.12, tilt: 0.16, vary: 0.55 }) + scorch([[-3.6, -6.2, 3.4], [6.4, -11.4, 4], [-9.6, -14.5, 3.6]], { ember: 1 }) + skid('vW.x-3.-sin(vW.z*.1)*3.', 0.1),
  M013: shards(place([-7.4, -5.6, 3.2], [8.6, -13.5, 3.4]), { size: 0.85, gap: 0.12, tilt: 0.16, vary: 0.6 }) + ruts('vW.x-2.6-(vW.z+4.)*.42', { gauge: 1.25, w: 0.44, cleat: 0.5, dark: [0.16, 0.13, 0.11], deep: 0.05, mask: 'step(vW.z,-2.)' }) + scorch([[-6.6, -11.4, 3.8], [8.4, -7.4, 3]])
};
export const floorRelief = id => { const f = FLOORS[id]; return (SCARS[id] ?? '') + (f ? relief(f[0], { size: f[1], k: f[2], tone: f[3] }) : ''); };

const chunk = (age, flake, metal, grain, spare) => {
  const G = layerOf('grime').toFixed(1), C = layerOf(grain).toFixed(1);
  return `{vec3 ag=abs(wn);float gs=1.-smoothstep(.35,.7,ag.y),K=${n(age)}${spare ? `*(1.-${spare})` : ''};vec2 gu=ag.y>.7?vW.xz:ag.x>ag.z?vW.zy:vW.xy;float gm,gt,gl,gc=0.;
  #if MQ>0
    {vec3 X=dFdx(vW),Y=dFdy(vW);vec2 dx=ag.y>.7?X.xz:ag.x>ag.z?X.zy:X.xy,dy=ag.y>.7?Y.xz:ag.x>ag.z?Y.zy:Y.xy; /* dérivées prises avant le choix du plan : sinon, un liseré clair court là où le plan change */ vec4 k1=textureGrad(tMsk,vec3(gu/3.1,${G}),dx/3.1,dy/3.1),k2=textureGrad(tMsk,vec3(gu/11.3+.37,${G}),dx/11.3,dy/11.3),hh=textureGrad(tHgt,vec3(gu/1.7,${C}),dx/1.7,dy/1.7),hk=textureGrad(tMsk,vec3(gu/1.7,${C}),dx/1.7,dy/1.7);
    gm=k2.x;gt=k2.y;gl=k1.z*.65+k2.z*.6;gc=hk.w;vec2 sl=(hh.xy*2.-1.)*${metal ? '.05' : '.15'}*K;gD+=vec2(dot(sl,dx),dot(sl,dy));diffuseColor.rgb*=1.+(hk.y-.5)*${metal ? '.25' : '.55'}*K;gDetail+=(hh.z-.6)*.35*K;gOcc*=1.-.35*gc*K;}
  #else
    gm=n2(gu*.42);gt=n2(gu*.17+9.);gl=n2(vec2(gu.x*5.,gu.y*.35))*.7+n2(vec2(gu.x*13.,gu.y*.6))*.4;
  #endif
  // Grandes taches : une façade n'a jamais une seule teinte.
  diffuseColor.rgb*=1.+(gt-.5)*.5*K;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*${metal ? 'vec3(1.1,.92,.8)' : 'vec3(1.12,1.,.84)'},clamp((gm-.4)*2.*K,0.,1.));
  ${flake > 0 ? `{float fk=smoothstep(.0,.05,gt*.55+gm*.5+gc*.05-${n(0.86 - flake * 0.3)})*gs,lip=fk*(1.-fk)*4.;vec3 raw=${metal ? 'vec3(.13,.055,.028)' : 'mix(vec3(dot(diffuseColor.rgb,vec3(.33))),vec3(.21,.185,.155),.7)'};diffuseColor.rgb=mix(diffuseColor.rgb,raw*(.6+.8*gm),fk*.85);diffuseColor.rgb*=1.-.45*lip;gDetail-=fk*.7;gMicro+=fk*.15;}` : ''}
  // Coulures : elles partent des hauteurs, se cassent, et tournent à la rouille sur le métal.
  {float dr=smoothstep(.48,.92,gl+(gm-.5)*.5)*gs*K;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*${metal ? 'vec3(.62,.36,.22)' : 'vec3(.36,.33,.29)'},min(dr*.85,.9));gMicro+=dr*.08;}
  // Pied de mur : remontée d'eau au bord irrégulier, verte par endroits, et une ligne claire de salpêtre au-dessus.
  {float hi=vW.y-uP2.w,ed=.55+1.1*gm+.5*gl,wetf=(1.-smoothstep(ed-.35,ed,hi))*step(-.3,hi)*gs*K,sal=smoothstep(ed-.1,ed,hi)*(1.-smoothstep(ed,ed+.16,hi))*step(-.3,hi)*gs*K;diffuseColor.rgb*=1.-.5*min(wetf,1.);diffuseColor.rgb=mix(diffuseColor.rgb,${metal ? 'vec3(.1,.05,.03)' : 'vec3(.05,.062,.03)'},min(wetf,1.)*smoothstep(.45,.7,gt)*.55);${metal ? '' : 'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.5+.03,sal*.45);'}gMicro-=wetf*.12;}
  // Dessus : poussière claire et feuilles mortes dans les creux.
  {float tp=smoothstep(.6,.95,wn.y)*K;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.75+vec3(.05,.045,.037),tp*smoothstep(.4,.7,gm)*.6);}}`;
};

export function pbr(opts = {}, detail = {}) {
  const { age = 1, flake, grain = 'concrete', spare = '', ...rest } = detail, metal = (opts.metalness ?? 0) > 0.3;
  // Seulement les matières posées dans le monde : une feuille, un tissu, une pièce mobile ou une vitre garde la sienne.
  if (!age || (detail.space ?? 'world') !== 'world' || opts.transparent || opts.side === 2 || detail.micro === false || detail.matter || (detail.scale ?? 1.4) > 3.5) return base(opts, rest);
  return base(opts, { ...rest, color: (detail.color ?? '') + chunk(age, flake ?? (metal ? 0.1 : 0.12), metal, grain, spare) });
}
