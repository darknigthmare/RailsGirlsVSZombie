// Vieillissement commun des décors : ce que le temps laisse sur un mur, une tôle ou une dalle. Même appel que pbr() de env.js, à importer à sa place dans les cartes.
// Coulures sous les hauteurs, humidité et mousse au pied, enduit écaillé, grain profond et grandes taches de teinte : rien à dessiner en plus, aucune texture à charger.
// Au-dessus de Basse, tout vient des motifs déjà cuits (matter/patterns.js). En Basse, deux bruits suffisent : la silhouette des taches reste, le grain disparaît.
// detail.age : de 0 (neuf) à 1,5 ; false pour s'en passer. detail.flake : part d'enduit tombé.
import { pbr as base } from '../env.js';
import { layerOf } from '../matter/bake.js';

const n = v => Number(v).toFixed(3);
const chunk = (age, flake, metal, grain) => {
  const G = layerOf('grime').toFixed(1), C = layerOf(grain).toFixed(1);
  return `{vec3 ag=abs(wn);float gs=1.-smoothstep(.35,.7,ag.y),K=${n(age)};vec2 gu=ag.y>.7?vW.xz:ag.x>ag.z?vW.zy:vW.xy;float gm,gt,gl,gc=0.;
  #if MQ>0
    {vec2 dx=dFdx(gu),dy=dFdy(gu);vec4 k1=textureGrad(tMsk,vec3(gu/3.1,${G}),dx/3.1,dy/3.1),k2=textureGrad(tMsk,vec3(gu/11.3+.37,${G}),dx/11.3,dy/11.3),hh=textureGrad(tHgt,vec3(gu/1.7,${C}),dx/1.7,dy/1.7),hk=textureGrad(tMsk,vec3(gu/1.7,${C}),dx/1.7,dy/1.7);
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
  const { age = 1, flake, grain = 'concrete', ...rest } = detail, metal = (opts.metalness ?? 0) > 0.3;
  // Seulement les matières posées dans le monde : une feuille, un tissu, une pièce mobile ou une vitre garde la sienne.
  if (!age || (detail.space ?? 'world') !== 'world' || opts.transparent || opts.side === 2 || detail.micro === false || detail.matter || (detail.scale ?? 1.4) > 3.5) return base(opts, rest);
  return base(opts, { ...rest, color: (detail.color ?? '') + chunk(age, flake ?? (metal ? 0.1 : 0.12), metal, grain) });
}
