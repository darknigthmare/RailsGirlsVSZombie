// Sol mouillable avec vrais reflets : flaques, ondes de pluie, brûlure de Judgment. La matière propre à chaque carte est un morceau de GLSL (surface).
import * as T from 'three';
import { G, pbr } from './env.js';
import { LENS, due } from './stream/layers.js';
import { SOIL, SPOT_PARS, SPOT_COLOR, TREAD, TREAD_PARS, TREAD_COLOR } from './soil.js';

// Asphalte usé, fissures, marquage et ballast de M001. Variables à remplir : diffuseColor, gDetail, ballast (0..1 : pas de flaque), big.
export const STREET = /* glsl */`
        float road=step(abs(vW.x),13.6);
        big=fbm2(vW.xz*.11+2.);float grain=mix(.5,h21(floor(vW.xz*90.)),smoothstep(.9,.25,fwidth(vW.x*90.)));
        diffuseColor.rgb*=.55+.5*big+.22*grain;gDetail=gDetail*.5+grain*.35;
        // Fissures et rustines.
        float cr=abs(fbm2(vW.xz*.55+fbm2(vW.xz*1.3)*1.6)-.47);float crack=smoothstep(.012,.0,cr);diffuseColor.rgb*=1.-.7*crack;gDetail-=crack*.45*smoothstep(26.,6.,distance(cameraPosition,vW));
        vec2 pc=floor(vW.xz/vec2(5.,7.));float patch_=step(.8,h21(pc))*step(abs(fract(vW.x/5.)-.5),.36)*step(abs(fract(vW.z/7.)-.5),.4);diffuseColor.rgb*=1.-.38*patch_;
        // Marquage usé.
        float worn=smoothstep(.34,.6,fbm2(vW.xz*2.6));
        float lane=step(abs(abs(vW.x)-4.6),.075)*step(.5,fract(vW.z/5.))+step(abs(vW.x-.14),.055)+step(abs(vW.x+.14),.055);
        float zebra=step(.5,fract(vW.x/1.15))*step(abs(vW.z+27.),1.6)*step(abs(vW.x),12.6);
        vec3 paint=mix(vec3(.62,.6,.55),vec3(.68,.42,.07),step(abs(vW.x),.3));
        diffuseColor.rgb=mix(diffuseColor.rgb,paint*(.5+.5*grain),clamp(lane+zebra,0.,1.)*worn*road*.8*step(vW.z,-3.));
        ballast=step(abs(vW.z),1.7);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.165,.155)*(.35+1.2*n2(vW.xz*17.)),ballast);gDetail+=ballast*n2(vW.xz*17.)*1.6;
`;

const BLANK = new T.DataTexture(new Uint8Array(4), 1, 1); BLANK.needsUpdate = true;
export class Ground {
  // polish (0 à 1) : sol ciré qui reflète même à sec. puddles (0 à 1) : place laissée aux flaques. crack : fissures avec l'usure du décor.
  constructor({ parent, root, renderer, quality, surface = '', color = 0x3b3c40, roughness = 0.88, size: span = 260, y = 0, key = 'ground', polish = 0, puddles = 1, crack = 0 }) {
    this.scene = parent; this.root = root; this.renderer = renderer; this.quality = quality; this.polish = polish; this.room = puddles; const q = quality, size = [320, 576, 1024][q];
    this.mirror = new T.WebGLRenderTarget(size, Math.round(size * 0.5625), { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
    this.mirrorCam = new T.PerspectiveCamera(); this.mirrorMatrix = new T.Matrix4();
    this.sharers = [];
    const u = { tMirror: { value: this.mirror.texture }, uMirror: { value: this.mirrorMatrix }, uMips: { value: Math.log2(size) - 3 }, tFoot: { value: BLANK }, uFoot: { value: new T.Vector4(0, 0, 1, 0) } }; this.u = u;
    this.mesh = new T.Mesh(new T.PlaneGeometry(span, span), pbr({ color, roughness }, {
      crack, meso: false, key: key + surface.length + polish + puddles, uniforms: { ...u, ...SOIL, ...TREAD, uScorch: G.uScorch }, scale: 0.9, bump: 0.014, grime: 0.3, wet: 1,
      pars: /* glsl */`uniform sampler2D tMirror;uniform mat4 uMirror;uniform float uMips;uniform vec4 uScorch,uFoot;uniform sampler2D tFoot;float gFoot=0.,gPud,gHot,gPol=0.,gBig=0.,gFlow=0.,gStone=0.;vec2 gRip;${SPOT_PARS}${TREAD_PARS}
        vec2 ripple(vec2 p,float s){vec2 r=vec2(0.);for(int i=0;i<2;i++){vec2 q=p*s+float(i)*17.3,c=floor(q),f=fract(q)-.5;float h=h21(c+float(i)*31.);float t=fract(uTime*1.3+h);vec2 o=(vec2(h,fract(h*57.))-.5)*.5;vec2 d=f-o;float l=length(d),w=sin((l-t*.45)*46.)*smoothstep(.07,.0,abs(l-t*.45))*(1.-t);r+=d/max(l,.01)*w;}return r;}`,
      color: /* glsl */`
        float ballast=0.,big=fbm2(vW.xz*.11+2.);
        {${surface}}
        // Pied des murs et des objets : ombre de contact serrée, puis bas-côté où la crasse et les feuilles s'amassent.
        vec2 fu=(vW.xz-uFoot.xy)/uFoot.z+.5;if(uFoot.w>0.&&max(abs(fu.x-.5),abs(fu.y-.5))<.49){float c1=textureLod(tFoot,fu,1.2).r,c2=textureLod(tFoot,fu,2.6).r,c3=textureLod(tFoot,fu,4.2).r;gFoot=clamp(c1*.25+c2*.45+c3*.5,0.,1.);
          float rag=smoothstep(.12,.5,c3+(fbm2(vW.xz*1.3)-.5)*.5)*(1.-c1);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.095,.08,.058)*(.6+.9*n2(vW.xz*7.)),rag*.55*(1.-ballast)*uFoot.w);gDetail=mix(gDetail,n2(vW.xz*11.),rag*.4*uFoot.w);diffuseColor.rgb*=1.-min(.9,.36*uLook.y)*pow(gFoot,.75)*uFoot.w;}
        // Flaques : elles grandissent avec la pluie.
        float pn=fbm2(vW.xz*.17+9.)*.75+big*.25;gPud=smoothstep(.60-.30*uWet,.66-.26*uWet,pn)*(1.-ballast)*smoothstep(.02,.2,uWet)*gOut*${puddles.toFixed(2)};
        // Rigoles : l'eau file en minces filets sinueux vers les bas-côtés tant qu'il pleut.
        if(uRain>.05){float rz=vW.z/3.7+(fbm2(vW.xz*vec2(.22,.13)+3.)-.5)*1.5,rc=floor(rz),ro=abs(fract(rz)-.5-(h11(rc+7.)-.5)*.5)*3.7,rw=.05+.11*n2(vec2(vW.x*.5,rc*9.));float rill=smoothstep(rw+max(fwidth(ro),.015),rw*.4,ro)*step(.35,h11(rc+2.))*smoothstep(3.,8.,abs(vW.x))*smoothstep(.05,.5,uRain)*(1.-ballast)*gOut*step(.9,${puddles.toFixed(2)});
          gFlow=rill*(1.-gPud);gPud=max(gPud,rill*.8);}
        gRip=uRain*gPud*(ripple(vW.xz,1.6)+ripple(vW.xz+5.,2.9))*smoothstep(26.,4.,distance(cameraPosition,vW))*smoothstep(.08,.02,max(fwidth(vW.x),fwidth(vW.z)));
        gRip+=.004*vec2(sin(vW.x*9.+uTime*2.),cos(vW.z*8.+uTime*1.7))*gPud+gFlow*.05*(vec2(n2(vec2(vW.x*7.-sign(vW.x)*uTime*5.,vW.z*16.)),n2(vec2(vW.x*7.-sign(vW.x)*uTime*5.+9.,vW.z*16.)))-.5);${SPOT_COLOR}
        gDetail=mix(gDetail,.5,gPud);diffuseColor.rgb*=1.-.6*gPud;gWet=max(gWet,gPud);gBig=big;gStone=ballast;gPol=${polish.toFixed(2)}*(1.-ballast);
        float sd=distance(vW.xz,uScorch.xy),sr=uScorch.z;gHot=0.;
        if(sr>0.){float sc=smoothstep(sr,sr*.35,sd+fbm2(vW.xz*1.5)*2.);diffuseColor.rgb*=1.-.88*sc;gHot=sc*uScorch.w*smoothstep(.5,.7,fbm2(vW.xz*1.1+4.));}`,
      rough: 'roughnessFactor=mix(roughnessFactor,.04,gPud);gD*=1.-gPud;gV*=1.-gPud;gWet*=1.-.85*gStone;roughnessFactor=max(roughnessFactor,.8*gStone);' + TREAD_COLOR,
      emissive: 'totalEmissiveRadiance+=gHot*vec3(5.,1.1,.35)+gArc*(1.-.8*gCov);',
      patch: s => {
        s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', /* glsl */`
          {vec4 mp=uMirror*vec4(vW,1.);vec2 uv=mp.xy/mp.w;vec3 v=normalize(cameraPosition-vW);
          float fres=.03+.97*pow(1.-max(v.y,0.),5.);float film=gWet*(1.-gPud)*.55*(1.-.9*gStone); // le ballast mouillé brille par éclats, il n'est pas un miroir
          float wax=gPol*(1.-gPud)*(1.-gCov)*(1.-uDamage*.45*smoothstep(.4,.7,gBig));uv+=gRip*.18+clamp(gDetail-.5,-.5,.5)*.05*max(film,wax*.35)*vec2(.4,1.);
          float lod=mix(uMips*mix(.62,.34,wax),.4,gPud);
          // Le reflet est lu à la finesse que le pixel peut montrer : une ride plus petite que lui étale le reflet, elle ne le crible pas de points colorés.
          vec2 rx=dFdx(uv),ry=dFdy(uv);lod=clamp(.5*log2(max(max(dot(rx,rx),dot(ry,ry)),1e-12))+uMips+3.,lod,max(lod,uMips*.62));
          vec3 r=textureLod(tMirror,uv,lod).rgb;float amt=clamp(max(gPud*(1.-gCov)*(fres*1.5+.10),max(film*(fres*1.7+.045),wax*(fres*1.6+.07))),0.,1.);r=mix(r,vec3(1.,.09,.08)*(dot(r,vec3(.35,.5,.3))+.02),gDye*.85); // le sang teinte le reflet : c'est lui qu'on voit la nuit
          outgoingLight=mix(outgoingLight,r,amt);}
          #include <opaque_fragment>`);
      }
    }));
    this.mesh.rotation.x = -Math.PI / 2; this.mesh.receiveShadow = true; this.mesh.position.y = y; this.root.add(this.mesh);
  }

  // Carte de contact : la carte vue d'en dessous, sur 1,3 m de haut. Appelée une fois quand le décor est prêt. area : côté couvert en mètres, dirt : force du bas-côté.
  contact(area = 100, x = 0, z = -14, dirt = 1) {
    const r = this.renderer, y = this.mesh.position.y, cam = new T.OrthographicCamera(-area / 2, area / 2, area / 2, -area / 2, 0, 1.3), size = [512, 1024, 1024][this.quality], rt = this.foot ??= new T.WebGLRenderTarget(size, size, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), white = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, fog: false });
    cam.position.set(x, y + 0.03, z); cam.up.set(0, 0, 1); cam.lookAt(x, y + 2, z); cam.updateMatrixWorld(); const off = [], bg = this.scene.background, old = r.getRenderTarget(), auto = r.shadowMap.autoUpdate, tone = r.getClearColor(new T.Color()), alpha = r.getClearAlpha();
    this.scene.traverse(o => { if (o.visible && ((o.isMesh && (!o.material?.isMeshStandardMaterial || o.material.transparent)) || o === this.mesh || o.isPoints || o.isLine)) { off.push(o); o.visible = false; } }); for (const c of this.scene.children) if (c !== this.root && c.visible && !c.isLight) { off.push(c); c.visible = false; }
    this.scene.overrideMaterial = white; this.scene.background = null; r.shadowMap.autoUpdate = false; r.setClearColor(0, 1); r.setRenderTarget(rt); r.clear(); r.render(this.scene, cam);
    r.setRenderTarget(old); r.setClearColor(tone, alpha); r.shadowMap.autoUpdate = auto; this.scene.overrideMaterial = null; this.scene.background = bg; for (const o of off) o.visible = true; white.dispose(); this.u.tFoot.value = rt.texture; this.u.uFoot.value.set(x, z, area, dirt);
  }

  // Seconde vue, symétrique par rapport au sol : la rue se reflète vraiment dans ses flaques.
  reflect(camera, hidden) {
    if ((G.uWet.value < 0.03 && !this.polish) || !due(this)) return;
    const c = this.mirrorCam, r = this.renderer; camera.updateMatrixWorld();
    const p = new T.Vector3().setFromMatrixPosition(camera.matrixWorld), f = camera.getWorldDirection(new T.Vector3());
    c.position.set(p.x, 2 * this.mesh.position.y - p.y, p.z); c.up.set(0, 1, 0);
    c.lookAt(p.x + f.x, 2 * this.mesh.position.y - (p.y + f.y), p.z + f.z); c.projectionMatrix.copy(camera.projectionMatrix); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
    // Plan de coupe : rien de ce qui est sous la rue n'apparaît.
    const plane = new T.Plane(new T.Vector3(0, 1, 0), -this.mesh.position.y).applyMatrix4(c.matrixWorldInverse), v = new T.Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant), e = c.projectionMatrix.elements;
    const s = new T.Vector4((Math.sign(v.x) + e[8]) / e[0], (Math.sign(v.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); v.multiplyScalar(2 / v.dot(s));
    e[2] = v.x; e[6] = v.y; e[10] = v.z + 1; e[14] = v.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    this.mirrorMatrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(camera.projectionMatrix).multiply(c.matrixWorldInverse);
    hidden = [...hidden, ...this.sharers]; // Une eau qui emprunte ce reflet ne peut pas s'y dessiner.
    const old = r.getRenderTarget(), auto = r.shadowMap.autoUpdate, need = r.shadowMap.needsUpdate, vis = hidden.map(h => h.visible); c.layers.mask = LENS.mirror;
    this.mesh.visible = false; hidden.forEach(h => { h.visible = false; }); r.shadowMap.autoUpdate = r.shadowMap.needsUpdate = false;
    r.setRenderTarget(this.mirror); r.clear(); r.render(this.scene, c);
    r.setRenderTarget(old); r.shadowMap.autoUpdate = auto; r.shadowMap.needsUpdate = need; this.mesh.visible = true; hidden.forEach((h, i) => { h.visible = vis[i]; });
  }
  dispose() { this.mirror.dispose(); this.foot?.dispose(); }
}
