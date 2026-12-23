// Dead Downtown (M001) : l'avenue, ses façades, son bitume mouillé, ses épaves et son néon rose.
import * as T from 'three';
import { G, FOG, pbr, glow } from './env.js';
import { NOISE } from './glsl.js';
import { Kit, seeded } from './kit.js';

const FACADE = {
  pars: /* glsl */`
  vec3 roomCol;float gGlass,gFrame;
  void facade(inout vec3 col,vec3 w,vec3 n,vec3 cam,out float glass,out vec3 light,out float hgt){
    vec3 t=abs(n.x)>.5?vec3(0.,0.,sign(n.x)):vec3(-sign(n.z),0.,0.);
    float u=dot(w,t),v=w.y;vec2 cell=vec2(2.7,3.4);glass=0.;light=vec3(0.);hgt=0.;
    float bseed=floor(w.x/17.)*3.+floor(w.z/13.);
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
  emissive: 'totalEmissiveRadiance+=roomCol*1.5;'
};

function neon(text, color, w, h, { font = 'italic 900 150px Georgia,serif', power = 5, frame = true } = {}) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w);
  const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.font = font;
  const fit = Math.min(1, 900 / x.measureText(text).width); x.translate(c.width / 2, c.height / 2); x.scale(fit, fit);
  for (const [lw, a] of [[34, 0.05], [20, 0.12], [9, 1]]) { x.lineWidth = lw; x.strokeStyle = `rgba(255,255,255,${a})`; x.strokeText(text, 0, 0); }
  x.setTransform(1, 0, 0, 1, 0, 0);
  if (frame) for (const [lw, a] of [[22, 0.1], [7, 0.9]]) { x.lineWidth = lw; x.strokeStyle = `rgba(255,255,255,${a})`; x.strokeRect(26, 26, c.width - 52, c.height - 52); }
  const map = new T.CanvasTexture(c); map.anisotropy = 8;
  const m = new T.MeshBasicMaterial({ map, color: new T.Color(color).multiplyScalar(power), transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
  const mesh = new T.Mesh(new T.PlaneGeometry(w, h), m); mesh.userData.power = m.color.clone(); return mesh;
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

export function materials() {
  return {
    facade: pbr({ roughness: 0.86 }, { ...FACADE, key: 'facade', scale: 0.7, bump: 0.03, grime: 0.45, wet: 0.6 }),
    concrete: pbr({ color: 0x77736f, roughness: 0.9 }, { scale: 1.1, bump: 0.03, grime: 0.55 }),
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
    tail: glow(0xff1208, 1.6), warm: glow(0xffb469, 7), cold: glow(0xbfd8ff, 7), pink: glow(0xff3f9c, 7), mint: glow(0x4dffb8, 5)
  };
}

export class World {
  constructor(parent, renderer, quality) {
    // Tout le décor vit dans un groupe, pour pouvoir être libéré d'un coup.
    const scene = new T.Group(); parent.add(scene); this.root = scene;
    this.scene = parent; this.quality = quality; this.renderer = renderer;
    const M = this.M = materials(), R = seeded(4211), k = new Kit(), small = new Kit();
    this.flicker = [];

    // --- Immeubles ------------------------------------------------------------
    const roofs = [];
    const tower = (x, z, w, h, d) => { k.add(new T.BoxGeometry(w, h, d), M.facade, x, h / 2, z); roofs.push([x, z, w, h, d]); };
    for (const s of [-1, 1]) {
      let z = 12;
      for (const [d, h, gap] of [[15, 21, 0], [12, 28, 0], [13, 18, 10], [15, 33, 0], [12, 24, 0], [16, 38, 0], [16, 29, 0]]) {
        const hh = h + (s > 0 ? 5 : 0) - R() * 4; tower(s * (18 + 8), z - d / 2, 16, hh, d - 0.15); z -= d + gap;
      }
      for (let i = 0; i < 9; i++) tower(s * (44 + R() * 40), 5 - i * 20, 18 + R() * 9, 34 + R() * 50, 16);
    }
    for (let i = 0; i < 11; i++) tower(-90 + i * 18 + R() * 5, -165 - R() * 40, 15 + R() * 6, 38 + R() * 72, 15);
    for (const [x, z, w, h, d] of roofs) if (Math.abs(x) < 30) {
      const s = Math.sign(x), face = x - s * w / 2;
      small.box(M.concrete, 0.7, 0.55, d + 0.3, face - s * 0.12, h + 0.1, z); small.box(M.concrete, 0.35, 0.3, d, face - s * 0.1, 4.25, z);
      small.box(M.concrete, 0.45, 0.35, d, face - s * 0.12, h - 1.4, z);
      // Devantures.
      const n = Math.floor(d / 4.4);
      for (let i = 0; i < n; i++) {
        const cz = z - d / 2 + (i + 0.5) * d / n, open = R();
        small.box(M.dark, 0.3, 4.1, 0.35, face - s * 0.1, 2.05, cz - d / n / 2);
        if (open < 0.45) for (let j = 0; j < 15; j++) small.box(M.steel, 0.07, 0.2, d / n - 0.5, face - s * 0.06, 0.25 + j * 0.215, cz, 0, 0, 0, 0.03);
        else if (open < 0.75) { small.box(M.glass, 0.06, 2.9, d / n - 0.5, face - s * 0.03, 1.75, cz); for (let j = 0; j < 3; j++) small.box(M.wood, 0.05, 0.24, d / n - 0.3, face - s * 0.14, 0.9 + j * 0.8, cz, (R() - 0.5) * 0.35); }
        else { small.box(M.glass, 0.06, 2.9, d / n - 0.5, face - s * 0.03, 1.75, cz); }
        small.box(R() < 0.5 ? M.red : M.dark, 1.35, 0.09, d / n - 0.7, face - s * 0.7, 3.5, cz, 0, 0, s * 0.28);
      }
      // Escaliers de secours, climatiseurs, tuyaux.
      if (R() < 0.75) for (let y = 4.6; y < h - 4; y += 3.4) {
        small.box(M.rust, 1.1, 0.06, 3.4, face - s * 0.6, y, z); for (let j = 0; j <= 7; j++) small.rod(M.rust, 0.018, 1, face - s * 1.12, y + 0.5, z - 1.7 + j * 0.485, 0, 0, 0, 0.018, 5);
        small.rod(M.rust, 0.025, 3.4, face - s * 1.12, y + 1, z, Math.PI / 2, 0, 0, 0.025, 6); small.box(M.rust, 0.5, 0.05, 3.9, face - s * 0.55, y + 1.7, z + 0.1, 0.93);
      }
      for (let i = 0; i < 5; i++) { const y = 5 + Math.floor(R() * (h / 3.4 - 2)) * 3.4, cz = z + (R() - 0.5) * (d - 2); small.box(M.cream, 0.5, 0.45, 0.75, face - s * 0.3, y, cz); }
      small.rod(M.rust, 0.07, h - 1, face - s * 0.15, h / 2, z + d / 2 - 0.4, 0, 0, 0, 0.07, 8);
      if (R() < 0.6) { small.rod(M.wood, 1.3, 2.2, x, h + 2.6, z, 0, 0, 0, 1.3, 16); small.add(new T.ConeGeometry(1.45, 0.9, 16), M.dark, x, h + 4.1, z); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) small.rod(M.rust, 0.06, 1.6, x + a * 0.8, h + 0.8, z + b * 0.8, 0, 0, 0, 0.06, 5); }
      small.rod(M.dark, 0.04, 6, x + 2, h + 3, z + 3, 0, 0, 0, 0.02, 5);
    }

    // --- Trottoirs, bordures, rail -----------------------------------------------
    for (const s of [-1, 1]) for (const [z0, z1] of [[12, -28], [-38.4, -110]]) {
      const l = z0 - z1; k.box(M.concrete, 4.6, 0.22, l, s * 15.9, 0.08, (z0 + z1) / 2, 0, 0, 0, 0.04);
      for (let z = z0; z > z1; z -= 2) small.box(M.rubber, 4.5, 0.012, 0.025, s * 15.85, 0.193, z, 0, 0, 0, 0);
    }
    for (const z of [-0.72, 0.72]) { k.box(M.steel, 32, 0.05, 0.075, 0, 0.235, z); k.box(M.rust, 32, 0.12, 0.03, 0, 0.16, z); k.box(M.rust, 32, 0.03, 0.17, 0, 0.1, z); }
    for (let x = -15.6; x <= 15.6; x += 0.65) small.box(M.wood, 0.24, 0.12, 2.15, x + (R() - 0.5) * 0.05, 0.05, 0, 0, (R() - 0.5) * 0.05);
    for (const s of [-1, 1]) { small.box(M.hazard, 0.45, 0.85, 1.9, s * 15.9, 0.45, 0); small.rod(M.rust, 0.12, 0.3, s * 15.55, 0.55, 0.45, 0, 0, Math.PI / 2); small.rod(M.rust, 0.12, 0.3, s * 15.55, 0.55, -0.45, 0, 0, Math.PI / 2); }

    // --- Épaves et bus -------------------------------------------------------------
    const paints = [M.red, M.blue, M.cream];
    for (const [x, z, r, o] of [[-12.5, -16.5, 1.3, 0], [12.6, -17.5, 1.75, 0], [-8.6, -21.5, 0.35, { burnt: true }], [4.5, -23.5, 2.7, 0], [12.2, -25.5, 1.1, { roll: Math.PI }], [-12.4, -27, 1.6, 0], [-3.4, -29.5, 0.5, { burnt: true }], [10, -46, 1.2, 0], [-9, -48, 1.9, 0], [2, -52, 0.2, 0], [-13, -58, 1.5, 0], [7, -60, 2.2, { burnt: true }], [-4, -64, 1, 0], [12, -70, 1.6, 0]])
      carKit(k, M, x, z, r, paints[Math.floor(R() * 3)], o || {});
    const bus = this.bus = new Kit();
    bus.box(M.yellow, 9.6, 2.5, 2.4, 0, 1.75, 0, 0, 0, 0, 0.16); bus.box(M.rubber, 9.7, 0.14, 2.46, 0, 1.12, 0); bus.box(M.dark, 9.3, 0.35, 2.3, 0, 0.45, 0);
    for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) bus.box(M.glass, 0.92, 0.8, 0.03, -4 + i * 1.08, 2.25, s * 1.205); for (const x of [-3.2, 3]) { bus.add(new T.TorusGeometry(0.34, 0.15, 8, 20), M.rubber, x, 0.48, s * 1.05); bus.rod(M.steel, 0.24, 0.2, x, 0.48, s * 1.05, Math.PI / 2); } bus.box(M.tail, 0.03, 0.2, 0.3, 4.82, 1, s * 0.9); }
    bus.box(M.glass, 0.03, 1.05, 2, -4.81, 2.1, 0); bus.box(M.glass, 0.03, 0.8, 1.8, 4.81, 2.25, 0); bus.box(M.hazard, 0.06, 0.3, 2.42, -4.84, 0.75, 0);
    const bg = bus.build(); bg.position.set(9.5, -0.06, -33.6); bg.rotation.set(0, 0.24, 0.045); scene.add(bg);

    // --- Mobilier et gravats ----------------------------------------------------------
    const lamps = [];
    for (const [x, z, on] of [[-13.9, -5, 1], [13.9, -13, 0.8], [-13.9, -24, 0], [13.9, -42, 1], [-13.9, -52, 1], [13.9, -66, 1]]) {
      const s = Math.sign(x); small.rod(M.dark, 0.11, 7, x, 3.5, z, 0, 0, 0, 0.07); small.rod(M.dark, 0.18, 0.7, x, 0.45, z, 0, 0, 0, 0.13);
      small.tube(M.dark, [[x, 6.8, z], [x - s * 0.5, 7.5, z], [x - s * 1.9, 7.6, z]], 0.05); small.box(M.dark, 0.85, 0.14, 0.32, x - s * 2.1, 7.58, z); small.box(on ? M.warm : M.lampOff, 0.65, 0.04, 0.24, x - s * 2.1, 7.49, z);
      if (on) lamps.push([x - s * 2.1, 7.4, z, on]);
    }
    small.rod(M.dark, 0.12, 6.4, -13.4, 3.2, -29, 0, 0, 0, 0.09); small.rod(M.dark, 0.07, 12, -7.4, 6.2, -29, 0, 0, Math.PI / 2);
    for (const x of [-7, -2.4]) { small.box(M.yellow, 0.42, 1.15, 0.34, x, 5.5, -29); for (let i = 0; i < 3; i++) small.add(new T.CircleGeometry(0.12, 16), i === 0 ? M.tail : M.rubber, x, 5.86 - i * 0.36, -28.82); }
    for (const [x, z, r] of [[-11.6, -9.4, 0.1], [11.8, -9.6, -0.12], [-13, -12, 0.5], [13, -7, -0.4]]) {
      const p = new T.Shape(); p.moveTo(-0.3, 0); p.lineTo(-0.3, 0.12); p.lineTo(-0.12, 0.35); p.lineTo(-0.08, 0.85); p.lineTo(0.08, 0.85); p.lineTo(0.12, 0.35); p.lineTo(0.3, 0.12); p.lineTo(0.3, 0);
      small.add(new T.ExtrudeGeometry(p, { depth: 2.2, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 }), M.concrete, x, 0.01, z, 0, Math.PI / 2 + r, 0);
    }
    for (const [cx, cz] of [[-14.4, -3], [14.4, -3.4]]) for (let row = 0; row < 4; row++) for (let i = 0; i < 6 - row; i++) small.add(new T.SphereGeometry(0.3, 10, 6), M.cloth, cx + (R() - 0.5) * 0.12, 0.27 + row * 0.24, cz + (i - (5 - row) / 2) * 0.5, 0, R() * 0.4, 0, 0.7, 0.5, 1.02);
    for (let i = 0; i < 22; i++) { const s = R() < 0.5 ? -1 : 1; small.add(new T.IcosahedronGeometry(0.36, 2), M.plastic, s * (14.5 + R() * 2.6), 0.4, 8 - R() * 60, R(), R() * 6, R(), 1, 0.75 + R() * 0.3, 1); }
    for (let i = 0; i < 14; i++) small.box(R() < 0.5 ? M.wood : M.cloth, 0.6 + R() * 0.4, 0.5 + R() * 0.3, 0.6, (R() < 0.5 ? -1 : 1) * (14.3 + R() * 3), 0.45, 6 - R() * 50, 0, R() * 3, 0);
    for (const [y, z, sag] of [[13, -8, 1.6], [15, -20, 2], [12.4, -21, 1.3], [17, -47, 2.4], [14, -60, 2]]) small.tube(M.rubber, [[-18, y, z], [-6, y - sag, z + 0.6], [6, y - sag * 0.9, z - 0.4], [18, y + 1, z + 1]], 0.025, 40);
    k.build(scene); small.build(scene);

    // Débris instanciés.
    const rubble = new T.InstancedMesh(new T.DodecahedronGeometry(0.16, 0), M.concrete, 900), o = new T.Object3D();
    for (let i = 0; i < 900; i++) { const near = R() < 0.45, s = R() < 0.5 ? -1 : 1; o.position.set(near ? s * (10.5 + R() * 6.6) : (R() - 0.5) * 34, 0.02, 7 - R() * (near ? 60 : 85)); if (Math.abs(o.position.z) < 1.4) o.position.z -= 3; const q = Math.pow(R(), 3) * 2.2 + 0.14; o.scale.set(q * (0.6 + R()), q * 0.6, q); o.rotation.set(R() * 6, R() * 6, R() * 6); o.updateMatrix(); rubble.setMatrixAt(i, o.matrix); }
    rubble.castShadow = rubble.receiveShadow = true; scene.add(rubble);
    const paper = new T.InstancedMesh(new T.PlaneGeometry(0.21, 0.3, 2, 2), new T.MeshStandardMaterial({ color: 0x8f8a7c, roughness: 0.9, side: T.DoubleSide }), 260);
    for (let i = 0; i < 260; i++) { o.position.set((R() - 0.5) * 32, 0.022, 6 - R() * 60); o.scale.setScalar(0.6 + R()); o.rotation.set(-Math.PI / 2 + (R() - 0.5) * 0.2, (R() - 0.5) * 0.2, R() * 6); o.updateMatrix(); paper.setMatrixAt(i, o.matrix); }
    paper.receiveShadow = true; scene.add(paper);

    // --- Néons ---------------------------------------------------------------------------
    const sign = (t, c, w, h, x, y, z, ry, opt) => { const m = neon(t, c, w, h, opt); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); this.flicker.push({ m, rate: opt?.rate ?? 0.1 }); return m; };
    this.pinkSign = sign('Last Dance', 0xff3f9c, 7.4, 2.3, -17.2, 8.2, -17.6, Math.PI / 2 - 0.35, { power: 4.5, rate: 0.3 });
    sign('HOTEL', 0xff5a38, 1.5, 5.4, 17.1, 11, -21, -Math.PI / 2 + 0.5, { font: '900 120px Arial', power: 3 });
    sign('24H', 0x49d6ff, 2.6, 1.4, 17.4, 5.2, -10, -Math.PI / 2 + 0.4, { font: '900 220px Arial', power: 3.4, rate: 0.6 });
    sign('PHARMACY', 0x4dffb8, 4.4, 1.1, -17.4, 5.3, -4.5, Math.PI / 2 - 0.4, { font: '900 150px Arial', power: 2.6, frame: false });
    sign('LAST HOPE', 0xffc46b, 13, 3, 0, 30, -118, 0, { font: '900 170px Arial', power: 2.6, frame: false });
    sign('CINEMA', 0xff4fa8, 1.4, 6, -17.1, 13, -45, Math.PI / 2 - 0.5, { font: '900 120px Arial', power: 3 });

    // --- Lumières ponctuelles et cônes de brume ----------------------------------------------
    this.points = [];
    const point = (c, i, d, x, y, z) => { const l = new T.PointLight(c, i, d, 1.7); l.position.set(x, y, z); scene.add(l); this.points.push(l); return l; };
    this.pinkLight = point(0xff3f9c, 170, 26, -14.6, 7.6, -16.5);
    point(0xffa257, 95, 20, lamps[0][0], 7, lamps[0][2]); point(0xffa257, 70, 20, lamps[1][0], 7, lamps[1][2]);
    if (quality > 0) { point(0xff5a38, 70, 20, 14.5, 9, -21); point(0x49d6ff, 40, 14, 15.4, 5, -9.6); }
    const cone = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { ...G, uC: { value: new T.Color(1, 0.6, 0.32) } },
      vertexShader: 'varying vec3 vP,vN2,vV;void main(){vP=position;vec4 m=modelViewMatrix*vec4(position,1.);vV=-m.xyz;vN2=normalMatrix*normal;gl_Position=projectionMatrix*m;}',
      fragmentShader: 'varying vec3 vP,vN2,vV;uniform vec3 uC;uniform float uFog,uRain;void main(){float f=pow(abs(dot(normalize(vN2),normalize(vV))),2.2);float h=clamp((vP.y+3.6)/7.2,0.,1.);gl_FragColor=vec4(uC*f*h*h*(.05+uFog*2.2+uRain*.07),1.);}'
    });
    for (const [x, y, z, on] of lamps) { const c = new T.Mesh(new T.CylinderGeometry(0.2, 3, 7.2, 32, 1, true), cone); c.position.set(x, y - 3.6, z); c.renderOrder = 5; scene.add(c); }

    this.buildGround();
  }

  buildGround() {
    const q = this.quality, size = [384, 768, 1024][q];
    this.mirror = new T.WebGLRenderTarget(size, Math.round(size * 0.5625), { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
    this.mirrorCam = new T.PerspectiveCamera(); this.mirrorMatrix = new T.Matrix4();
    const u = { tMirror: { value: this.mirror.texture }, uMirror: { value: this.mirrorMatrix }, uMips: { value: Math.log2(size) - 3 } };
    this.ground = new T.Mesh(new T.PlaneGeometry(260, 260), pbr({ color: 0x3b3c40, roughness: 0.88 }, {
      key: 'ground', uniforms: { ...u, uScorch: G.uScorch }, scale: 0.9, bump: 0.014, grime: 0.3, wet: 1,
      pars: /* glsl */`uniform sampler2D tMirror;uniform mat4 uMirror;uniform float uMips;uniform vec4 uScorch;float gPud,gHot;vec2 gRip;
        vec2 ripple(vec2 p,float s){vec2 r=vec2(0.);for(int i=0;i<2;i++){vec2 q=p*s+float(i)*17.3,c=floor(q),f=fract(q)-.5;float h=h21(c+float(i)*31.);float t=fract(uTime*1.3+h);vec2 o=(vec2(h,fract(h*57.))-.5)*.5;vec2 d=f-o;float l=length(d),w=sin((l-t*.45)*46.)*smoothstep(.07,.0,abs(l-t*.45))*(1.-t);r+=d/max(l,.01)*w;}return r;}`,
      color: /* glsl */`
        float road=step(abs(vW.x),13.6);
        float big=fbm2(vW.xz*.11+2.),grain=mix(.5,h21(floor(vW.xz*90.)),smoothstep(.9,.25,fwidth(vW.x*90.)));
        diffuseColor.rgb*=.55+.5*big+.22*grain;gDetail=gDetail*.5+grain*.35;
        // Fissures et rustines.
        float cr=abs(fbm2(vW.xz*.55+fbm2(vW.xz*1.3)*1.6)-.47);float crack=smoothstep(.012,.0,cr);diffuseColor.rgb*=1.-.7*crack;gDetail-=crack*1.4;
        vec2 pc=floor(vW.xz/vec2(5.,7.));float patch_=step(.8,h21(pc))*step(abs(fract(vW.x/5.)-.5),.36)*step(abs(fract(vW.z/7.)-.5),.4);diffuseColor.rgb*=1.-.38*patch_;
        // Marquage usé.
        float worn=smoothstep(.34,.6,fbm2(vW.xz*2.6));
        float lane=step(abs(abs(vW.x)-4.6),.075)*step(.5,fract(vW.z/5.))+step(abs(vW.x-.14),.055)+step(abs(vW.x+.14),.055);
        float zebra=step(.5,fract(vW.x/1.15))*step(abs(vW.z+27.),1.6)*step(abs(vW.x),12.6);
        vec3 paint=mix(vec3(.62,.6,.55),vec3(.68,.42,.07),step(abs(vW.x),.3));
        diffuseColor.rgb=mix(diffuseColor.rgb,paint*(.5+.5*grain),clamp(lane+zebra,0.,1.)*worn*road*.8*step(vW.z,-3.));
        float ballast=step(abs(vW.z),1.7);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.165,.155)*(.35+1.2*n2(vW.xz*17.)),ballast);gDetail+=ballast*n2(vW.xz*17.)*1.6;
        // Flaques : elles grandissent avec la pluie.
        float pn=fbm2(vW.xz*.17+9.)*.75+big*.25;gPud=smoothstep(.60-.30*uWet,.66-.26*uWet,pn)*(1.-ballast)*smoothstep(.02,.2,uWet);
        gRip=uRain*gPud*(ripple(vW.xz,1.6)+ripple(vW.xz+5.,2.9))*smoothstep(26.,4.,distance(cameraPosition,vW));
        gRip+=.004*vec2(sin(vW.x*9.+uTime*2.),cos(vW.z*8.+uTime*1.7))*gPud;
        gDetail=mix(gDetail,.5,gPud);diffuseColor.rgb*=1.-.6*gPud;gWet=max(gWet,gPud);
        float sd=distance(vW.xz,uScorch.xy),sr=uScorch.z;gHot=0.;
        if(sr>0.){float sc=smoothstep(sr,sr*.35,sd+fbm2(vW.xz*1.5)*2.);diffuseColor.rgb*=1.-.88*sc;gHot=sc*uScorch.w*smoothstep(.5,.7,fbm2(vW.xz*1.1+4.));}`,
      rough: 'roughnessFactor=mix(roughnessFactor,.04,gPud);',
      emissive: 'totalEmissiveRadiance+=gHot*vec3(5.,1.1,.35);',
      patch: s => {
        s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', /* glsl */`
          {vec4 mp=uMirror*vec4(vW,1.);vec2 uv=mp.xy/mp.w;vec3 v=normalize(cameraPosition-vW);
          float fres=.03+.97*pow(1.-max(v.y,0.),5.);float film=gWet*(1.-gPud)*.55;
          uv+=gRip*.55+(gDetail-.5)*.05*film*vec2(.4,1.);
          float lod=mix(uMips*.62,.4,gPud);
          vec3 r=textureLod(tMirror,uv,lod).rgb;float amt=clamp(max(gPud*(fres*1.5+.10),film*(fres*1.7+.045)),0.,1.);
          outgoingLight=mix(outgoingLight,r,amt);}
          #include <opaque_fragment>`);
      }
    }));
    this.ground.rotation.x = -Math.PI / 2; this.ground.receiveShadow = true; this.root.add(this.ground);
  }

  // Seconde vue, symétrique par rapport au sol : la rue se reflète vraiment dans ses flaques.
  reflect(camera, hidden) {
    if (G.uWet.value < 0.03) return;
    const c = this.mirrorCam, r = this.renderer; camera.updateMatrixWorld();
    const p = new T.Vector3().setFromMatrixPosition(camera.matrixWorld), f = camera.getWorldDirection(new T.Vector3());
    c.position.set(p.x, -p.y, p.z); c.up.set(0, 1, 0);
    c.lookAt(p.x + f.x, -(p.y + f.y), p.z + f.z); c.projectionMatrix.copy(camera.projectionMatrix); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
    // Plan de coupe : rien de ce qui est sous la rue n'apparaît.
    const plane = new T.Plane(new T.Vector3(0, 1, 0), 0.0).applyMatrix4(c.matrixWorldInverse), v = new T.Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant), e = c.projectionMatrix.elements;
    const s = new T.Vector4((Math.sign(v.x) + e[8]) / e[0], (Math.sign(v.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); v.multiplyScalar(2 / v.dot(s));
    e[2] = v.x; e[6] = v.y; e[10] = v.z + 1; e[14] = v.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    this.mirrorMatrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(camera.projectionMatrix).multiply(c.matrixWorldInverse);
    const old = r.getRenderTarget(), auto = r.shadowMap.autoUpdate, vis = hidden.map(h => h.visible);
    this.ground.visible = false; hidden.forEach(h => { h.visible = false; }); r.shadowMap.autoUpdate = false;
    r.setRenderTarget(this.mirror); r.clear(); r.render(this.scene, c);
    r.setRenderTarget(old); r.shadowMap.autoUpdate = auto; this.ground.visible = true; hidden.forEach((h, i) => { h.visible = vis[i]; });
  }

  update(t, calm) {
    for (const { m, rate } of this.flicker) { const n = Math.sin(t * 13.7 + rate * 90) * Math.sin(t * 5.1 + rate * 20) * Math.sin(t * 31); const on = !calm && n > 0.62 ? 0.25 : 1; m.material.color.copy(m.userData.power).multiplyScalar(on); if (m === this.pinkSign) this.pinkLight.intensity = 170 * on; }
  }
  dispose() { this.scene.remove(this.root); this.mirror.dispose(); this.root.traverse(o => { o.geometry?.dispose(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose?.(); } }); }
}
