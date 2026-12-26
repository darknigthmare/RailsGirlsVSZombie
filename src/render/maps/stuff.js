// Matières et objets que tous les décors partagent : façades, voitures, enseignes, palette de matières.
import * as T from 'three';
import { glow } from '../env.js';
import { pbr } from './aged.js';
import { dims } from '../soil.js';
import { Kit } from '../kit.js';
import { Textures } from '../stream/textures.js';
import { matter, bakery } from '../matter/index.js';

const FACADE = {
  patch: s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vFace;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvFace=uv;'); },
  pars: /* glsl */`
  varying vec2 vFace;vec3 roomCol;float gGlass,gFrame;
  void facade(inout vec3 col,vec3 w,vec3 n,vec3 cam,out float glass,out vec3 light,out float hgt){
    vec3 t=abs(n.x)>.5?vec3(0.,0.,sign(n.x)):vec3(-sign(n.z),0.,0.);
    float u=vFace.x,v=w.y;vec2 cell=vec2(2.7,3.4);float tag=floor(vFace.y/1000.+.0005),half_w=vFace.y-tag*1000.,cols=floor((half_w*2.-.7)/cell.x);u+=cols*cell.x*.5;glass=0.;light=vec3(0.);hgt=0.;
    float bseed=tag*3.;
    // Briques ou panneaux selon l'immeuble.
    float kind=h11(bseed+4.);
    vec2 bq=vec2(u/.42,v/.14);bq.x+=.5*mod(floor(bq.y),2.);vec2 bf=abs(fract(bq)-.5);
    float mortar=max(smoothstep(.40,.48,bf.y),smoothstep(.45,.49,bf.x));
    vec3 brick=mix(vec3(.30,.13,.10),vec3(.20,.13,.115),h21(floor(bq)));brick=mix(brick,vec3(.23,.21,.20),mortar*.8);
    vec2 pq=vec2(u/2.7,v/3.4);vec2 pf=abs(fract(pq)-.5);float seam=max(smoothstep(.485,.495,pf.x),smoothstep(.485,.495,pf.y));
    vec3 panel=mix(vec3(.25,.25,.27),vec3(.32,.28,.25),h11(bseed+9.))*(1.-seam*.6);
    col=kind<.55?brick:panel;hgt=kind<.55?-mortar*.012:-seam*.03;
    // Coulures sous les appuis.
    float streak=n2(vec2(u*3.,v*.18))*n2(vec2(u*11.,v*.4));col*=1.-smoothstep(.25,.6,streak)*.55;
    col*=.55+.45*smoothstep(0.,5.,v);
    if(v<4.4||abs(n.y)>.5)return;
    // Trumeau plein aux angles : aucune fenêtre coupée.
    if(u<0.||u>cols*cell.x)return;
    vec2 id=floor(vec2(u,v-4.4)/cell),f=(fract(vec2(u,v-4.4)/cell)-.5)*cell;
    float r=h21(id+bseed*7.);vec2 half_=vec2(.82,1.12);vec2 a=abs(f)-half_;float in_=max(a.x,a.y);
    if(in_>0.){float fr=smoothstep(.17,.13,in_);col=mix(col,vec3(.17,.165,.17),fr);hgt+=fr*.05;return;}
    float bar=min(abs(f.x),abs(f.y-.25));
    if(bar<.035||in_>-.06){col=vec3(.07,.065,.07);hgt+=.03;return;}
    if(r>.86){float pl=step(.06,fract((f.y+f.x*.12)*2.4));col=vec3(.24,.15,.085)*(.45+.6*n2(vec2(f.x*3.,f.y*26.)))*pl;hgt+=pl*.05;return;}
    // Pièce en fausse profondeur : on suit le regard derrière la vitre.
    glass=1.;
    vec3 rd=normalize(w-cam);vec3 rl=vec3(dot(rd,t),rd.y,-dot(rd,n));
    vec3 ro=vec3(f.x,f.y,0.),bx=vec3(1.3,1.6,3.2);
    vec3 inv=1./(rl+vec3(1e-4));vec3 t2=max((-vec3(bx.xy,0.)-ro)*inv,(bx-ro)*inv);float tt=min(t2.x,min(t2.y,t2.z));
    vec3 hp=ro+rl*tt;float depth=hp.z/bx.z;
    vec3 wall=mix(vec3(.30,.24,.20),vec3(.2,.24,.27),h11(r*91.));
    if(tt==t2.z){float pic=step(abs(hp.x-.3),.35)*step(abs(hp.y-.2),.28);wall=mix(wall,vec3(.12,.1,.14),pic);}
    if(tt==t2.y)wall*=hp.y<0.?.35:1.15;
    float shelf=step(hp.y,-.35)*step(.55,n2(vec2(hp.x*2.+r*40.,hp.z*2.)));wall*=1.-.7*shelf;
    float on=step(.72,h11(r*37.));float flick=h11(r*57.)>.8?step(.35,n2(vec2(uTime*9.,r*80.))):1.;
    vec3 lamp=mix(vec3(1.,.62,.3),vec3(.55,.8,1.),step(.75,h11(r*13.)));
    if(h11(r*71.)>.93)lamp=vec3(1.,.1,.08);
    float fall=1./(1.+2.2*dot(hp-vec3(0.,1.3,1.4),hp-vec3(0.,1.3,1.4)));
    light=wall*(lamp*on*flick*(fall*5.+.3)+vec3(.012,.014,.02));
    float cur=step(.55,h11(r*23.))*step(half_.x*(.35+.5*h11(r*3.)),abs(f.x));light=mix(light,lamp*on*flick*.16*(.6+.4*sin(f.x*60.)),cur);
    float crack=step(.8,h11(r*19.))*smoothstep(.03,.0,abs(n2(f*3.+r*9.)-.5));light+=crack*.02;col=vec3(.02)+crack*.2;
  }`,
  color: 'vec3 fLight;float fH;facade(diffuseColor.rgb,vW,normalize(vWN),cameraPosition,gGlass,fLight,fH);roomCol=fLight;gDetail+=fH*26.;',
  rough: 'roughnessFactor=mix(roughnessFactor,.15,gGlass);', metal: 'metalnessFactor=mix(metalnessFactor,.55,gGlass);',
  emissive: 'totalEmissiveRadiance+=roomCol*1.5*(.22+.78*uLamps);'
};

// Enseigne au néon dessinée dans un canevas. opt : { font, power, frame }.
export function neon(text, color, w, h, { font = 'italic 900 150px Georgia,serif', power = 5, frame = true } = {}) {
  const W = 1024, H = Math.round(1024 * h / w), mesh = new T.Mesh(new T.PlaneGeometry(w, h)); let map;
  const draw = x => {
    x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.font = font;
    const fit = Math.min(1, 900 / x.measureText(text).width); x.translate(W / 2, H / 2); x.scale(fit, fit);
    for (const [lw, a] of [[34, 0.05], [20, 0.12], [9, 1]]) { x.lineWidth = lw; x.strokeStyle = `rgba(255,255,255,${a})`; x.strokeText(text, 0, 0); }
    x.restore(); x.lineJoin = 'round';
    if (frame) for (const [lw, a] of [[22, 0.1], [7, 0.9]]) { x.lineWidth = lw; x.strokeStyle = `rgba(255,255,255,${a})`; x.strokeRect(26, 26, W - 52, H - 52); }
  };
  // En jeu, l'enseigne se précise quand on s'en approche ; en atelier, elle est peinte d'un coup.
  if (Textures.current) map = Textures.current.progressive(draw, { width: W, height: H, host: mesh, reach: Math.max(w, h) / 2 }); else { const c = document.createElement('canvas'); c.width = W; c.height = H; draw(c.getContext('2d')); map = new T.CanvasTexture(c); } map.anisotropy = 8;
  const m = new T.MeshBasicMaterial({ map, color: new T.Color(color).multiplyScalar(power), transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
  mesh.material = m; mesh.userData.power = m.color.clone(); return mesh;
}

export function carKit(k, M, x, z, ry, paint, { roll = 0, burnt = false } = {}) {
  const g = new Kit(), body = burnt ? M.burnt : paint, dark = M.rubber;
  const side = new T.Shape(); side.moveTo(-2.15, 0.32); side.lineTo(-2.2, 0.72); side.quadraticCurveTo(-2.1, 0.9, -1.55, 0.95); side.lineTo(-0.95, 1.0); side.quadraticCurveTo(-0.55, 1.42, -0.2, 1.46); side.lineTo(0.75, 1.45); side.quadraticCurveTo(1.25, 1.36, 1.55, 1.03); side.lineTo(2.1, 0.96); side.quadraticCurveTo(2.25, 0.8, 2.2, 0.34); side.lineTo(1.78, 0.3); side.absarc(1.38, 0.32, 0.4, 0, Math.PI, false); side.lineTo(-0.98, 0.28); side.absarc(-1.38, 0.32, 0.4, 0, Math.PI, false); side.closePath();
  g.add(new T.ExtrudeGeometry(side, { depth: 1.58, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.09, bevelSegments: 3, curveSegments: 10 }), body, 0, 0, -0.79);
  const glass = new T.Shape(); glass.moveTo(-0.86, 1.03); glass.quadraticCurveTo(-0.5, 1.37, -0.2, 1.4); glass.lineTo(0.72, 1.39); glass.quadraticCurveTo(1.15, 1.31, 1.42, 1.04); glass.closePath();
  g.add(new T.ExtrudeGeometry(glass, { depth: 1.74, bevelEnabled: false }), M.glass, 0, 0, -0.87);
  g.box(M.glass, 0.5, 0.02, 1.36, -0.77, 1.235, 0, 0, 0, 0.78); g.box(M.glass, 0.52, 0.02, 1.36, 1.27, 1.25, 0, 0, 0, -0.68);
  for (const [wx, wz] of [[-1.38, 0.8], [1.38, 0.8], [-1.38, -0.8], [1.38, -0.8]]) { g.add(new T.TorusGeometry(0.24, 0.1, 8, 20), dark, wx, 0.32, wz); g.rod(M.steel, 0.17, 0.1, wx, 0.32, wz, Math.PI / 2); }
  g.box(M.steel, 0.1, 0.16, 1.66, -2.26, 0.45, 0); g.box(M.steel, 0.1, 0.16, 1.66, 2.26, 0.45, 0);
  for (const s of [-0.6, 0.6]) { g.box(burnt ? dark : M.lampOff, 0.06, 0.13, 0.3, -2.21, 0.72, s); g.box(burnt ? dark : M.tail, 0.06, 0.12, 0.34, 2.23, 0.76, s); }
  for (const s of [-1, 1]) { g.box(dark, 0.02, 0.58, 0.012, 0.12, 0.72, s * 0.885); g.box(M.steel, 0.16, 0.03, 0.03, 0.42, 0.88, s * 0.89); g.box(body, 0.1, 0.12, 0.2, -0.62, 1.05, s * 0.98); }
  const at = new T.Matrix4().compose(new T.Vector3(x, roll ? 0.75 : 0, z), new T.Quaternion().setFromEuler(new T.Euler(roll, ry, 0, 'YXZ')), new T.Vector3(1, 1, 1));
  for (const [m, list] of g.sets) { for (const geo of list) geo.applyMatrix4(at); k.sets.set(m, [...(k.sets.get(m) ?? []), ...list]); }
}

const metric = m => { m.userData.metres = true; return m; };
// Palette commune. En Basse, les matières simples de pbr() ; au-dessus, celles du catalogue, aux mêmes teintes.
export function materials() {
  const P = palette(); if (bakery.quality < 1) return P; const w = (name, color, more) => matter(name, { space: 'world', color, ...more }), sheet = (color, more) => w('carPaint', color, { cover: 1, ...more });
  return { ...P, concrete: w('concrete', 0x77736f), dark: w('gunmetal', 0x27282d, { cover: 1 }), steel: w('steel', 0x8d9096, { cover: 1 }), rust: w('rust', 0x6d3b22, { cover: 1 }), rubber: w('rubber', 0x101113, { cover: 1 }), glass: w('darkGlass', 0x0a0d12), burnt: w('rust', 0x211d1b, { tint: [0x3c2013, 0.5], cover: 1 }),
    red: sheet(0x6b1718), blue: sheet(0x1d3850), cream: sheet(0x9a9284), yellow: w('painted', 0xb97b14, { cover: 1 }), wood: w('wood', 0x5a3d26), cloth: w('canvas', 0x6a6048, { cover: 1 }), plastic: w('plastic', 0x111216, { cover: 1 }), olive: matter('painted', { color: 0x4a5040 }) };
}
function palette() {
  return {
    facade: metric(pbr({ roughness: 0.86 }, { ...FACADE, key: 'facade', age: 0.7, flake: 0, spare: 'gGlass', scale: 0.7, bump: 0.03, grime: 0.45, wet: 0.6, crack: 1 })),
    concrete: pbr({ color: 0x77736f, roughness: 0.9 }, { scale: 1.1, bump: 0.03, grime: 0.55, crack: 1 }),
    dark: pbr({ color: 0x27282d, roughness: 0.6, metalness: 0.6 }, { scale: 3, bump: 0.006 }),
    steel: pbr({ color: 0x8d9096, roughness: 0.38, metalness: 0.95 }, { scale: 4, bump: 0.004, grime: 0.6 }),
    rust: pbr({ color: 0x6d3b22, roughness: 0.85, metalness: 0.35 }, { scale: 3, bump: 0.02, vary: 0.8, grime: 0.8 }),
    rubber: pbr({ color: 0x101113, roughness: 0.92 }, { scale: 5, bump: 0.01 }),
    glass: pbr({ color: 0x0a0d12, roughness: 0.08, metalness: 0.7 }, { bump: 0.001, vary: 0.1, grime: 0.5 }),
    burnt: pbr({ color: 0x211d1b, roughness: 0.95, metalness: 0.3 }, { scale: 2.4, bump: 0.03, vary: 0.9, grime: 0.9 }),
    red: pbr({ color: 0x6b1718, roughness: 0.32, metalness: 0.35 }, { grime: 0.75, vary: 0.4 }),
    blue: pbr({ color: 0x1d3850, roughness: 0.32, metalness: 0.35 }, { grime: 0.75, vary: 0.4 }),
    cream: pbr({ color: 0x9a9284, roughness: 0.35, metalness: 0.2 }, { grime: 0.8, vary: 0.4 }),
    yellow: pbr({ color: 0xb97b14, roughness: 0.5, metalness: 0.2 }, { grime: 0.8, vary: 0.5 }),
    wood: pbr({ color: 0x5a3d26, roughness: 0.92 }, { scale: 2.5, bump: 0.02, vary: 0.8 }),
    cloth: pbr({ color: 0x6a6048, roughness: 1 }, { scale: 6, bump: 0.02 }),
    plastic: pbr({ color: 0x111216, roughness: 0.38 }, { scale: 3, bump: 0.05 }),
    olive: pbr({ color: 0x4a5040, roughness: 0.6, metalness: 0.4 }, { space: 'object', scale: 3, bump: 0.006, grime: 0.6 }),
    hazard: pbr({ color: 0xffffff, roughness: 0.6, metalness: 0.2 }, { space: 'world', color: 'diffuseColor.rgb=mix(vec3(.025),vec3(.75,.42,.02),step(.5,fract((vW.x+vW.y+vW.z)*2.2)))*(.55+.5*gDetail);', key: 'hz' }),
    lampOff: pbr({ color: 0xb9b4a8, roughness: 0.15, metalness: 0.2 }, {}),
    tail: glow(0xff1208, 1.6), warm: dims(glow(0xffb469, 7)), cold: dims(glow(0xbfd8ff, 7)), pink: dims(glow(0xff3f9c, 7)), mint: glow(0x4dffb8, 5)
  };
}
