// La matière unique des infectés : chair, tissu, métal, os et lueurs dans un seul programme, réglé par sommet (aMat) et par individu (uniformes).
import * as T from 'three';
import { pbr } from '../env.js';

// Réglages communs à toute la horde : x = quantité de sang visible (0 en gore réduit), y = pulsations calmées.
export const shared = { uHorde: { value: new T.Vector4(1, 1, 0, 0) } };

export function uniforms() {
  return {
    uState: { value: new T.Vector4(0, 1, 0, 0) },   // givre, force des yeux, dissolution, graine
    uSign: { value: new T.Vector4(0, 0, 0, 0) },            // braises, veines Genesis, électricité, poison
    uMore: { value: new T.Vector4(0, 1, 1, 0) },    // camouflage, déchirures, plaies, coup reçu
    uStain: { value: new T.Vector4(0, 0, 1.4, 0) }, // sang sous la bouche, hauteur de la boue, hauteur du menton, sang aux mains
    uCloth: { value: new T.Color(1, 1, 1) }, uEdge: { value: new T.Color(3, 0.5, 0.08) }, uEye: { value: new T.Vector4(0, 0, 0, 0) }, uEyeC: { value: new T.Color(1, 0.4, 0.1) }
  };
}
const COLOR = /* glsl */`
  float seed=uState.w;float px=length(fwidth(vO)),near=1.-smoothstep(.0012,.0035,px);vec3 P=vO+seed*17.;
  float cloth=clamp(vM.y,0.,1.),hard=smoothstep(.05,.28,vM.z),metal=smoothstep(.6,.95,vM.z),lit=clamp(vM.x,0.,1.),fur=smoothstep(-.1,-.45,vM.z),skin=clamp(1.-cloth-hard-lit-fur,0.,1.);kMetal=metal;kGloss=vM.w;float hole=clamp(vH.y,0.,1.),ridge=clamp(vH.x,-1.,1.);
  #ifdef MLOBES
  gL0=vec4(skin*.75,0.,cloth*.5,vM.w*.35*(1.-metal));gL1=vec4(1.,.32,.18,.25);
  #endif
  // Gore coupé : la chair à vif prend la teinte terne d'une peau sale.
  if(uHorde.x<.5){float bare=skin*smoothstep(1.35,2.4,diffuseColor.r/max(max(diffuseColor.g,diffuseColor.b),.002));diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.42,.42,.16))*vec3(1.5,1.22,.98)+.012,bare*.92);}
  // Peau : marbrures, veines, plaies.
  float mott=n3(P*5.);diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.72,.66,.86),vec3(1.16,1.04,.86),mott),skin*.8);
  float vn=abs(n3(P*13.)-.5);diffuseColor.rgb*=1.-vec3(.34,.42,.24)*skin*smoothstep(.022,.0,vn)*smoothstep(.45,.7,n3(P*3.1+5.));
  float wound=fbm3(P*4.1);float gore=smoothstep(.6,.68,wound)*uMore.z*(skin+cloth*.75+hard*.3);
  // Ce qu'il a mangé coule du menton et colle aux doigts ; la route a sali les jambes.
  if(uStain.x+uStain.w>0.){float run=n3(vec3(P.x*46.,P.y*5.,P.z*46.)),low=uStain.z-vO.y;float bib=smoothstep(1.,.35,abs(vO.x)/(.045+.05*smoothstep(-.05,.12,low))+max(0.,low-.1)*(2.2+4.*run)+max(0.,-low-.055)*14.)*smoothstep(.02,.07,vO.z)*uStain.x;float paw=smoothstep(.19,.23,abs(vO.x))*smoothstep(1.02,.78,vO.y+(run-.5)*.2)*step(.55,vO.y)*uStain.w;gore=max(gore,max(bib,paw)*smoothstep(.12,.5,run+mott*.35)*(1.-hard*.6)*(1.-lit));}
  float mud=smoothstep(uStain.y,uStain.y*.12,vO.y+(n3(P*8.)-.5)*uStain.y*.9)*(1.-lit);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.066,.048)*(.6+.7*mott),mud*.72*step(.001,uStain.y));
  // Creux : crasse et sang noirci ; arêtes : peau tendue plus pâle, tissu usé, métal mis à nu. Cuit dans les sommets.
  diffuseColor.rgb*=mix(vec3(1.),mix(mix(vec3(.36,.29,.25),vec3(.30,.13,.11),uHorde.x),vec3(.34,.30,.27),cloth+hard),smoothstep(.25,.95,hole)*.85*(1.-lit));diffuseColor.rgb*=1.+max(ridge,0.)*mix(vec3(.32,.22,.14),vec3(.42),cloth)*(1.-hard)-max(-ridge,0.)*.35*(1.-lit);
  // Pores et rides fines, de près seulement.
  float pore=near*(n3(P*190.)*.6+n3(P*430.)*.4-.5);gDetail+=skin*(n3(vec3(P.x*34.,P.y*70.,P.z*34.))-.5)*.3*near;diffuseColor.rgb*=1.+skin*pore*.22;
  // Pelage : mèches couchées vers l'arrière et le bas, brins fins de près, sous-poil sombre entre elles.
  if(fur>.01){float al=dot(P,vec3(0.,-.55,-.83));vec3 ac=P-vec3(0.,-.55,-.83)*al,wb=vec3(n3(P*9.),n3(P*9.+31.),0.)*.03;float tuft=n3((ac+wb)*46.+vec3(0.,-.55,-.83)*al*9.),hair=mix(.5,n3((ac+wb)*230.+vec3(0.,-.55,-.83)*al*24.),near);diffuseColor.rgb*=mix(1.,(.34+.78*tuft+.62*hair)*(.8+.4*mott),fur);gDetail+=fur*((tuft-.5)*1.3+(hair-.5)*.9);}
  // Tissu : trame, plis, déchirures bordées de sang séché.
  vec3 wv=vO*900.;float weave=near*(sin(wv.x+wv.z)*sin(wv.y));
  float fold=n3(vec3(P.x*11.,P.y*4.5,P.z*11.)+n3(P*4.)*2.2);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*uCloth*(.62+.62*fold)*(1.+.22*weave),cloth);gDetail+=cloth*(fold-.5)*1.1;
  float rip=cloth*smoothstep(.0,.02,wound*.55+n3(vec3(P.x*7.,P.y*21.,P.z*7.))*.45-mix(.84,.63,uMore.y));
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.17,.15,.13),vec3(.23,.12,.085),uHorde.x)*(.5+mott),rip);gDetail-=rip*.7;
  // Objets durs : rayures et crasse.
  float scr=smoothstep(.62,.7,n3(vec3(P.x*40.,P.y*6.,P.z*40.)));diffuseColor.rgb*=mix(1.,.6+.9*scr*metal+.25*mott,hard);
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.028,.004,.004),vec3(.17,.011,.009),gDetail)*(1.-.3*cloth),clamp(gore,0.,1.)*uHorde.x);
  // Bosse d'œil peinte des corps simples.
  gEye=0.;if(uEye.w>0.){vec2 fd=vec2(abs(vO.x)-uEye.x,vO.y-uEye.y)/.021;float fr=smoothstep(uEye.z-.045,uEye.z-.01,vO.z);diffuseColor.rgb*=1.-.8*smoothstep(2.,.6,length(fd*vec2(.8,1.)))*fr;gEye=smoothstep(.5,.2,length(fd))*fr;
    vec2 mo=vec2(vO.x,vO.y-uEye.y+.083)/.032;float mouth=smoothstep(1.,.75,length(mo*vec2(1.,1.5)))*fr,teeth=step(.3,fract(vO.x*75.))*step(.22,abs(mo.y))*step(abs(mo.y),.6);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.05,.004,.004),vec3(.5,.44,.3),teeth),mouth);}
  // États : givre, poison, veines, brûlure.
  float ice=uState.x*smoothstep(.25,.6,gDetail+uState.x*.35);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.78,.95),ice*.8);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.34,.05)*(.5+mott),uSign.w*.55*smoothstep(.35,.7,mott+.2));
  gCrack=smoothstep(.055,.0,abs(fbm3(P*6.+3.)-.5));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.024,.022),uSign.x*(.55+.45*(1.-gCrack)));
  gVein=smoothstep(.05,.0,vn)*(.4+.6*step(.45,mott));
  if(uState.z>0.&&gDetail<uState.z*1.25)discard;
  if(uMore.x>0.){vec3 V=normalize(cameraPosition-vW);float rim=pow(1.-abs(dot(normalize(vWN),V)),2.6);float wave=.5+.5*sin(vW.y*34.+uTime*7.+n3(P*6.)*7.);float show=1.-uMore.x*(1.-rim*(.35+.5*wave)*.8);if(h21(floor(gl_FragCoord.xy))+.02>show)discard;}
  gWet=max(gWet*(1.-.6*cloth),clamp(gore,0.,1.)*.75*uHorde.x);gWet=max(gWet,skin*vM.w*.95);`;
const LIGHT = /* glsl */`
  float beat=.55+.45*sin(uTime*5.5+uState.w*31.)*uHorde.y,drum=.25+1.5*uBeat.y*pow(.5+.5*cos(6.2832*(uBeat.x-vO.y*.22)),4.),hot=clamp(vM.x-1.,0.,1.);
  vec3 vd=normalize(vViewPosition);float edge=pow(1.-abs(dot(normal,vd)),3.);
  totalEmissiveRadiance+=vColor.rgb*clamp(vM.x,0.,1.)*mix(1.9*uState.y,2.6*beat*max(.3,uState.y),hot)*mix(vec3(1.),vColor.rgb/max(max(vColor.r,max(vColor.g,vColor.b)),.01),.55);
  totalEmissiveRadiance+=uEyeC*gEye*7.*uState.y;
  // Chair translucide au bord, et liseré de ciel qui découpe la silhouette.
  float sk=clamp(1.-vM.y-abs(vM.z)*4.-vM.x,0.,1.);totalEmissiveRadiance+=diffuseColor.rgb*edge*smoothstep(-.1,-.45,vM.z)*.55;totalEmissiveRadiance+=diffuseColor.rgb*vec3(.3,.07,.04)*edge*sk+(uFogTint*.5+uFogSun*.2)*edge*.2;
  // Peau traversée par la lumière de derrière : oreilles, doigts, membranes, bord des membres. Reçue, donc hors du halo.
  {float thin=1.-abs(dot(normal,vd));thin=thin*thin*(.55+.9*max(vH.x,0.));gLitBy+=sqrt(max(diffuseColor.rgb,vec3(0.)))*vec3(1.,.27,.13)*(mix(uFogTint,airColor(normalize(vW-cameraPosition)),uAirMix)*1.5+uFogSun*.5)*thin*sk*uLook.w*.42;}
  totalEmissiveRadiance+=vec3(.03,.12,.2)*uState.x*.6+vec3(2.6,.55,.06)*gCrack*uSign.x*(.55+.45*sin(uTime*3.+vO.y*9.))+vec3(.9,.25,2.6)*gVein*uSign.y*drum+vec3(.1,.3,.02)*uSign.w*edge;
  if(uSign.z>0.){float z=abs(n3(vec3(vO*7.)+vec3(0.,uTime*9.,floor(uTime*14.)*3.7))-.5);totalEmissiveRadiance+=vec3(2.8,2.3,.5)*smoothstep(.025,.0,z)*uSign.z;}
  if(uState.z>0.)totalEmissiveRadiance+=uEdge*smoothstep(.1,.0,gDetail-uState.z*1.25);
  if(uMore.x>0.)totalEmissiveRadiance+=(uFogTint+vec3(.02,.05,.07))*edge*uMore.x*1.4;
  totalEmissiveRadiance+=vec3(.5,.16,.1)*uMore.w;`;

export function skinMaterial(u = uniforms()) {
  const m = pbr({ vertexColors: true, roughness: 0.7, side: T.DoubleSide }, {
    space: 'object', scale: 3.4, bump: 0.02, vary: 0.5, grime: 0.4, lobes: true, wet: 0.7, key: 'horde', uniforms: { ...shared, ...u },
    pars: 'uniform vec4 uState,uSign,uMore,uStain,uEye,uHorde;uniform vec2 uBeat;uniform vec3 uCloth,uEdge,uEyeC;varying vec4 vM;varying vec2 vH;float gEye,gCrack,gVein,kMetal,kGloss;',
    color: COLOR, emissive: LIGHT, rough: 'roughnessFactor=mix(mix(roughnessFactor,.45,kMetal),.1,kGloss*.8);', metal: 'metalnessFactor=kMetal;',
    patch: s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aMat;varying vec4 vM;varying vec2 vH;uniform vec4 uEye;' + (s.vertexShader.includes('attribute vec3 aWear') ? '' : 'attribute vec3 aWear;')).replace('vO=position;', 'vO=uEye.w>0.?position/uEye.w:position;vM=aMat;vH=aWear.xy;'); }
  });
  m.userData.u = u; return m;
}
