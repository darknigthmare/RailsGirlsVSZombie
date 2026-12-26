// Matières des machines. Un modèle nomme ses matières par rôle ('paint', 'steel', 'g:6fd8ff:3'…) ; la peinture choisie décide de la couleur réelle.
import { paintById, liveryById } from '../../meta/paints.js';
import * as T from 'three';
import { pbr as plainPbr, glow } from '../env.js';
import { matter } from '../matter/index.js';
import { EDGE_PARS, EDGE_ROUGH, EDGE_METAL, edgeColor, edgePatch } from './edges.js';

// Toute matière de machine connaît ses arêtes. wear : métal mis à nu sur les angles ; seam : liseré gravé.
const pbr = (opts, { wear = 0.45, seam = 0, bare, ...d } = {}) => plainPbr(opts, { ...d, pars: EDGE_PARS + (d.pars ?? ''), color: (d.color ?? '') + edgeColor(wear, seam, bare), rough: (d.rough ?? '') + EDGE_ROUGH, metal: EDGE_METAL + (d.metal ?? ''), patch: edgePatch, key: 'edge' + (d.key ?? '') });

const obj = { space: 'object', scale: 3.2, bump: 0.005, grime: 0.5, vary: 0.35 };
export const DEFAULT_PAINT = { base: 0x59604e, accent: 0xc2557f, metal: 0x7c8087, pattern: 'uni' };

// Motifs, dans l'ordre du shader. Les noms français et anglais mènent au même motif ; un nom inconnu reste uni.
const NAMES = [
  'uni solid plain matte brillant', 'camouflage camo militaire', 'rayures stripes bandes', 'damier checker checkers', 'coeurs hearts heart coeur', 'etoiles stars star etoile', 'danger hazard chevron-jaune', 'circuit circuits cyber',
  'dentelle lace', 'leopard animal', 'chevrons chevron zigzag', 'pois dots polka points', 'carbone carbon tresse', 'degrade gradient fondu', 'eclaboussures splatter peinture', 'flammes flames flame', 'filigrane damask baroque gothique', 'tartan ecossais plaid',
  'pixels digital digital-camo pixel', 'petales petals fleurs flowers sakura', 'toile web araignee', 'nacre pearl holographique iridescent', 'usure rust rouille', 'hexagones hex honeycomb',
  'eclats fragmente shards', 'vagues waves satin', 'veines marbre marble', 'brosse brushed', 'filets lignes pinstripe', 'coulures drips', 'ailes plumes wings', 'runes glyphes', 'losanges matelasse argyle'
].map(l => l.split(' '));
const plain = s => String(s ?? 'uni').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[ _]+/g, '-');
export const PATTERNS = NAMES.map(n => n[0]);
export const patternIndex = p => { if (typeof p === 'number') return p % NAMES.length; const k = plain(p); const i = NAMES.findIndex(n => n.includes(k)); return i >= 0 ? i : Math.max(0, NAMES.findIndex(n => n.some(w => k.includes(w)))); };

const PATTERN = /* glsl */`uniform vec3 uAcc,uLum;uniform float uPat,uDmg,uZoom,uNacre;
vec2 paintUv(){vec3 n=abs(normalize(cross(dFdx(vO),dFdy(vO))));return (n.x>max(n.y,n.z)?vO.zy:n.y>n.z?vO.zx:vO.xy)/uZoom;}
float sdHeart(vec2 p){p.x=abs(p.x);p.y+=.55;return p.x+p.y>1.?length(p-vec2(.25,.75))-.354:min(length(p-vec2(0.,1.)),length(p-.5*max(p.x+p.y,0.)))*sign(p.x-p.y);}
float pat(vec2 u,float k){
if(k<.5)return 0.;
if(k<1.5){float a=n2(u*7.),b=n2(u*7.+31.);return a>.6?1.:b>.62?.5:0.;}
if(k<2.5)return step(.55,fract(u.x*4.+u.y*2.));
if(k<3.5)return mod(floor(u.x*14.)+floor(u.y*14.),2.);
if(k<4.5){vec2 g=u*9.;g.x+=.5*mod(floor(g.y),2.);vec2 f=(fract(g)-.5)*2.6;return smoothstep(.04,-.04,sdHeart(f));}
if(k<5.5){vec2 g=u*8.;g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g)-.5;float a=atan(f.x,f.y),r=length(f);return smoothstep(.02,-.02,r-.2-.13*cos(a*5.));}
if(k<6.5)return step(.5,fract((u.x+u.y)*5.));
if(k<7.5){vec2 g=u*12.,i=floor(g),f=fract(g);float h=h21(i);float l=h<.5?abs(f.x-.5):abs(f.y-.5);return max(step(l,.07),step(length(f-.5),.17)*step(.7,h));}
if(k<8.5){vec2 f=fract(u*8.)-.5;float r=length(f),a=atan(f.y,f.x);return max(step(abs(r-.33-.05*cos(a*8.)),.035),max(step(abs(r-.16),.03),step(.86,cos(a*8.))*step(r,.4)*step(.2,r)));}
if(k<9.5){vec2 g=u*13.,i=floor(g);float d=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 c=i+vec2(x,y);d=min(d,length(g-c-.2-.6*vec2(h21(c),h21(c+9.))));}return step(.2,d)*step(d,.4)*step(.35,n2(g*2.));}
if(k<10.5)return step(.5,fract(u.x*5.+abs(fract(u.y*5.)-.5)));
if(k<11.5){vec2 g=u*11.;g.x+=.5*mod(floor(g.y),2.);return step(length(fract(g)-.5),.25);}
if(k<12.5){vec2 g=u*46.;return mod(floor(g.x)+floor(g.y*.5),2.)*.3+.1*fract(g.y);}
if(k<13.5)return smoothstep(.5,-1.4,u.x);
if(k<14.5)return smoothstep(.6,.63,fbm2(u*6.));
if(k<15.5){float f=u.y*3.+.45-u.x*.4+n2(vec2(u.x*9.,u.y*3.))*.7;return smoothstep(.75,.7,f);}
if(k<16.5){vec2 f=fract(u*5.)*2.-1.;f=abs(f);float r=length(f-vec2(.5));return max(step(abs(r-.3),.05),max(step(abs(length(f)-.55-.12*sin(atan(f.y,f.x)*6.)),.05),step(length(f-1.),.18)));}
if(k<17.5){vec2 f=fract(u*5.);return .35*step(f.x,.4)+.35*step(f.y,.4)+.6*step(abs(f.x-.7),.03)+.6*step(abs(f.y-.7),.03);}
if(k<18.5){float a=n2(floor(u*26.)*.32);return a>.6?1.:a>.47?.5:0.;}
if(k<19.5){vec2 g=u*8.,i=floor(g);vec2 f=fract(g)-.35-.3*vec2(h21(i),h21(i+5.));float a=atan(f.y,f.x)+h21(i)*6.,r=length(f);return step(r,.15+.1*abs(cos(a*2.5)))*step(.25,h21(i+2.));}
if(k<20.5){vec2 f=u*2.4-vec2(-.4,.1);float r=length(f),a=atan(f.y,f.x);float s=step(abs(fract(a/6.283*12.)-.5),.03/max(r,.1));return max(s,step(abs(fract(r*5.+.12*cos(a*12.))-.5),.05));}
if(k<21.5)return .5+.5*sin(n2(u*3.)*8.+u.x*5.);
if(k<22.5)return smoothstep(.5,.62,fbm2(u*4.));
if(k<23.5){vec2 h=u*12.*vec2(1.,1.155);h.x+=.5*mod(floor(h.y),2.);vec2 f=abs(fract(h)-.5);return step(.43,max(f.x*.87+f.y*.5,f.y));}
if(k<24.5){vec2 g=u*4.;float d=9.,e=9.,q=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 c=floor(g)+vec2(x,y);float l=abs(g.x-c.x-h21(c))*.8+abs(g.y-c.y-h21(c+9.));if(l<d){e=d;d=l;q=h21(c+4.);}else e=min(e,l);}return e-d<.05?0.:q>.55?1.:q>.3?.45:0.;}
if(k<25.5){float w=fract(u.y*6.+.22*sin(u.x*15.)+.1*sin(u.x*37.+u.y*9.));return smoothstep(.0,.05,w)*(1.-w*.85)*step(w,.96);}
if(k<26.5){float m=abs(fbm2(u*3.4)-.5),s=abs(fbm2(u*8.+7.)-.5);return max(smoothstep(.035,.0,m),.55*smoothstep(.02,.0,s));}
if(k<27.5)return .55*n2(vec2(u.x*2.5,u.y*150.))+.1*n2(vec2(u.x*9.,u.y*420.));
if(k<28.5){float a=fract(u.y*5.2+u.x*.25);return max(step(abs(a-.5),.035),step(abs(a-.62),.014));}
if(k<29.5){float c=u.x*13.,i=floor(c),l=.12+.55*h21(vec2(i,3.))*h21(vec2(i,8.));float y=fract(u.y*1.25+.35),x=abs(fract(c)-.5);return max(step(1.-l*.55,y)*step(x,.34+.2*step(.93,y)),step(length(vec2(x*.077,(y-1.+l*.55)*.8)),.027));}
if(k<30.5){vec2 g=vec2(u.x*7.,u.y*9.);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g)-vec2(.5,1.);float r=length(f*vec2(1.25,1.));return max(smoothstep(.07,.0,abs(r-.72)),.8*step(abs(f.x),.025)*step(r,.68)+.35*step(r,.6)*step(.5,fract((abs(f.x)*2.+f.y)*6.)));}
if(k<31.5){vec2 g=u*vec2(11.,8.),i=floor(g),f=fract(g)-.5;float a=h21(i),b=h21(i+5.),l=step(abs(f.x+.14),.045)*step(abs(f.y),.36);l=max(l,step(abs(f.y-.32+(f.x+.14)*(a>.5?1.:-.6)),.05)*step(abs(f.x),.18));if(b>.4)l=max(l,step(abs(f.y+(f.x+.14)*(a>.3?-1.1:.9)),.05)*step(abs(f.x),.18));if(b>.75)l=max(l,step(abs(f.x-.16),.045)*step(abs(f.y),.36));return l*step(.12,a);}
vec2 g=vec2(u.x+u.y*.62,u.x-u.y*.62)*6.,f=abs(fract(g)-.5);return max(step(.465,max(f.x,f.y)),step(length(f-.5),.075));}`;

const shared = new Map(), hex = c => new T.Color(c);
const keep = (key, make) => { if (!shared.has(key)) shared.set(key, make()); return shared.get(key); };
// Finitions : mat, satin, brillant, chrome, nacre. [rugosité, métal, éclats de peinture, irisation].
const FINISH = { mat: [0.78, 0.08, 0.5, 0], satin: [0.46, 0.42, 0.5, 0], brillant: [0.2, 0.12, 0.3, 0], chrome: [0.17, 0.88, 0.2, 0], nacre: [0.26, 0.3, 0.15, 1] };
const paintable = (base, accent, pattern, { chip, finish, scale = 1, lum, damage } = {}) => { const F = FINISH[finish] ?? FINISH.satin; return pbr({ color: hex(base), roughness: F[0], metalness: F[1] }, { ...obj, grime: finish && finish !== 'mat' ? 0.24 : 0.4, vary: 0.22, wear: 0.95, seam: 1,
  uniforms: { uAcc: { value: hex(accent) }, uPat: { value: patternIndex(pattern) }, uDmg: damage ?? { value: 0 }, uZoom: { value: scale }, uNacre: { value: F[3] }, uLum: { value: lum ? hex(lum) : new T.Color(0) } }, pars: PATTERN,
  color: `float pp=pat(paintUv(),uPat);if(uPat>20.5&&uPat<21.5)diffuseColor.rgb=mix(diffuseColor.rgb,uAcc,pp)*(.8+.5*pp);else diffuseColor.rgb=mix(diffuseColor.rgb,uAcc*(.7+.5*a),pp);
    float chip=smoothstep(.69,.73,fbm3(vO*5.))*${(chip ?? F[2]).toFixed(2)};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.29,.28),chip);
    vec3 nn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));float fr=1.-abs(dot(nn,normalize(vViewPosition)));diffuseColor.rgb*=mix(vec3(1.),1.+.32*cos(vec3(0.,2.1,4.2)+fr*7.+vO.y*3.),uNacre);
    float burn=smoothstep(1.02-uDmg*.85,1.12-uDmg*.8,fbm3(vO*2.3+4.)+.28);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.015,.014),burn*step(.01,uDmg));`, emissive: 'if(uLum.r+uLum.g+uLum.b>.01)totalEmissiveRadiance+=uLum*pat(paintUv(),uPat)*.6*(1.-uDmg);', key: 'paint' + Math.round((chip ?? F[2]) * 100) }); };
// Peinture complète : celle de la machine, recouverte par une peinture du catalogue (« P123 »), une fiche { colors, pattern, finish, scale } ou { base, accent, metal, pattern }.
export function paintOf(own, p) {
  const q = typeof p === 'string' ? paintById[p] ?? liveryById[p] : p; if (!q) return { ...DEFAULT_PAINT, ...own }; if (!q.colors) return { ...DEFAULT_PAINT, ...own, ...q };
  const [base, second, accent, lum] = q.colors; return { ...DEFAULT_PAINT, ...own, base, second, accent, lum, pattern: q.pattern, finish: q.finish, scale: q.scale ?? 1 };
}

const FIXED = {
  dark: () => pbr({ color: 0x1f2126, roughness: 0.48, metalness: 0.7 }, { ...obj, wear: 0.8, seam: 0.7 }), black: () => pbr({ color: 0x0b0c0f, roughness: 0.34, metalness: 0.35 }, { ...obj, grime: 0.2, wear: 0.55, seam: 0.6 }), rubber: () => matter('rubber'),
  brass: () => pbr({ color: 0xb98638, roughness: 0.28, metalness: 1 }, { ...obj, grime: 0.15 }), gold: () => pbr({ color: 0xe0a63e, roughness: 0.2, metalness: 1 }, { ...obj, grime: 0.12, vary: 0.15 }), copper: () => pbr({ color: 0xb8623a, roughness: 0.3, metalness: 1 }, { ...obj, grime: 0.25 }),
  chrome: () => matter('chrome'), white: () => pbr({ color: 0xdfe2e6, roughness: 0.34, metalness: 0.08 }, { ...obj, grime: 0.22, vary: 0.12, wear: 0.6, seam: 0.9 }), wood: () => matter('wood'),
  leather: () => matter('leather'), bone: () => matter('bone', { blood: [0, 0] }), canvas: () => matter('canvas'), stone: () => pbr({ color: 0x4a4542, roughness: 0.92 }, { ...obj, wear: 0, bump: 0.03, vary: 0.7 }),
  magma: () => pbr({ color: 0x191312, roughness: 0.85 }, { ...obj, wear: 0, bump: 0.02, emissive: 'float mg=fbm3(vO*7.+vec3(0.,uTime*.05,0.));totalEmissiveRadiance+=vec3(4.2,.9,.1)*smoothstep(.06,.0,abs(mg-.48))*(1.+.4*sin(uTime*3.));', key: 'magma' }),
  hazard: () => pbr({ color: 0xffffff, roughness: 0.55 }, { ...obj, color: 'diffuseColor.rgb=mix(vec3(.025),vec3(.72,.4,.02),step(.5,fract((vO.x+vO.y)*3.4)));', key: 'hzo' }),
  glass: () => new T.MeshPhysicalMaterial({ color: 0xbfe6f2, roughness: 0.06, metalness: 0, transparent: true, opacity: 0.26, depthWrite: false, side: T.DoubleSide }), ice: () => pbr({ color: 0x9fdcf5, roughness: 0.12, metalness: 0.1 }, { ...obj, wear: 0, grime: 0, bump: 0.01, emissive: 'totalEmissiveRadiance+=vec3(.02,.1,.17)*(.3+gDetail);', key: 'ice' }),
  ghost: () => new T.MeshPhysicalMaterial({ color: 0xcfe9f2, roughness: 0.2, metalness: 0.2, transparent: true, opacity: 0.42, depthWrite: false })
};
// 'g:couleur:puissance' brille ; 'c:couleur:rugosité:métal' est une couleur fixe ; le reste est un nom du tableau ou de la peinture.
export function material(role, paint = DEFAULT_PAINT, own = {}) {
  if (own[role]) return own[role];
  if (role === 'paint' || role === 'accent' || role === 'steel') {
    const p = { ...DEFAULT_PAINT, ...paint }, c = role === 'steel' ? p.metal : role === 'accent' ? p.accent : p.base;
    return keep([role, p.base, p.accent, p.second, p.metal, p.pattern, p.finish, p.scale, p.lum].join('|'), () => (role === 'steel' ? pbr({ color: hex(c), roughness: 0.32, metalness: 0.95 }, { ...obj, wear: 0.6, bare: 'vec3(.72)' }) : role === 'accent' ? paintable(p.accent, p.base, 'uni', { chip: 0.35, finish: p.finish }) : paintable(p.base, p.second ?? p.accent, p.pattern, p)));
  }
  const [k, a, b, c] = role.split(':');
  if (k === 'g') return keep(role, () => { const m = glow('#' + a, Number(b ?? 3)); m.side = T.DoubleSide; return m; });
  if (k === 'c') return keep(role, () => pbr({ color: hex('#' + a), roughness: Number(b ?? 0.5), metalness: Number(c ?? 0.2) }, { ...obj, grime: 0.25, vary: 0.2 }));
  return keep(k, FIXED[k] ?? FIXED.dark);
}
// Métal du canon : rougit depuis la bouche (z = tip) jusqu'à start. heat est un uniforme partagé par l'arme.
export const hotMetal = (heat, start, tip, color = 0x53565c) => pbr({ color: hex(color), roughness: 0.35, metalness: 0.95 }, { ...obj, uniforms: { uHeat: heat, uTip: { value: new T.Vector2(start, tip) } }, pars: 'uniform float uHeat;uniform vec2 uTip;', emissive: 'float hh=clamp(uHeat*1.12,0.,1.)*smoothstep(uTip.x,uTip.y,vO.z);totalEmissiveRadiance+=mix(vec3(2.6,.18,.02),vec3(2.7,.62,.1),hh)*pow(hh,2.4);', key: 'hot2' });
export const damagePaint = (paint, damage) => paintable(paint.base, paint.second ?? paint.accent, paint.pattern, { ...paint, damage });
export function disposeMaterials() { for (const m of shared.values()) if (!m.userData.matter) m.dispose(); shared.clear(); }
