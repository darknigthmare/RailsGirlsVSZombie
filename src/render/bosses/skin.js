// Matière unique des boss : peau, tissu, métal, os, écaille, écorce, fourrure, lueur et point faible dans un seul programme.
// uState : givre, éclat des yeux, dissolution, graine. uFx : ouverture, rage, brûlé, camouflage. uBeat : battement de 0 à 1.
import * as T from 'three';
import { pbr } from '../env.js';

const PARS = /* glsl */`flat varying float vKind;varying vec4 vMat;varying float vBack;uniform vec4 uState,uFx;uniform vec3 uRage,uOpenC;uniform float uBeat;float gRim,gEmber,gCrack,gVein;
vec2 cell3(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int k=0;k<27;k++){vec3 g=vec3(float(k%3),float((k/3)%3),float(k/9))-1.;vec3 r=g+.15+.7*vec3(h31(i+g),h31(i+g+17.),h31(i+g+31.))-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(sqrt(a),sqrt(b)-sqrt(a));}`;
const COLOR = /* glsl */`
  // bg : 0 quand le gore est coupé. Plus de sang, et la chair à vif prend la teinte d'un vieux cuir ; l'ambre des points faibles reste.
  int K=int(vKind+.5);float ao=vColor.a,bg=step(.001,uGore);gRim=0.;
  if(bg<.5&&(K==0||K==8||K==12||K==14)){float bare=smoothstep(1.25,2.2,diffuseColor.r/max(max(diffuseColor.g,diffuseColor.b),.002))*(1.-smoothstep(2.5,4.,diffuseColor.g/max(diffuseColor.b,.002)));diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.42,.42,.16))*vec3(1.5,1.22,.98)+.012,bare*.94);}gEmber=0.;gCrack=0.;gVein=0.;diffuseColor.a=1.;
  if(uFx.w>0.&&h31(floor(vO*70.)+floor(uTime*6.))<uFx.w)discard;
  gL0=K==0?vec4(.8,0.,0.,.12):K==14?vec4(.95,0.,.1,.14):K==12?vec4(.65,0.,0.,.8):K==1?vec4(0.,0.,.7,0.):K==3?vec4(.3,0.,0.,.1):K==5?vec4(.12,0.,0.,.45):K==7?vec4(0.,.75,0.,0.):K==10?vec4(0.,0.,.15,.3):K==11?vec4(0.,0.,0.,.7):vec4(0.);
  gL1=K==7?vec4(1.,.92,.8,.3):K==1?vec4(.8,.8,.85,.4):K==5||K==11?vec4(1.,.5,.3,.16):K==12?vec4(1.,.24,.14,.14):K==10?vec4(.7,.6,.5,.34):vec4(1.,.32,.18,.3);
  float ridge=clamp(vWear.x,0.,1.),fold0=clamp(-vWear.x,0.,1.);gThin=1.-vWear.y;
  float big=fbm3(vO*1.3+uState.w*31.),fine=n3(vO*23.);
  if(K==0||K==12){
    float fib=n3(vec3(vO.x*17.,vO.y*3.2,vO.z*17.)+big*3.);float v=abs(n3(vO*5.2+big*2.)-.5);gVein=smoothstep(.035,.0,v);
    diffuseColor.rgb*=.72+.5*fib;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*mix(vec3(.8,.74,.68),vec3(1.25,.5,.42),bg),smoothstep(.45,.75,big)*.7);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.45,.34,.5),gVein*.65);gDetail+=gVein*.5+(fib-.5)*.9+(fine-.5)*.3;
    float gore=bg*smoothstep(.60,.70,fbm3(vO*2.1+uState.w*17.+5.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.006,.006)*(.5+gDetail),gore*.9);gWet=max(gWet,gore*.75);
    if(K==12){gWet=max(gWet,.75);diffuseColor.rgb*=1.15;}
  }else if(K==1){
    float fold=n3(vec3(vO.x*6.,vO.y*.9,vO.z*6.)+big*2.);vec3 q=vO*62.;float w=sin(q.x+q.z)*sin(q.y);diffuseColor.rgb*=(.55+.75*fold)*(.9+.1*w);gDetail+=(fold-.5)*1.7+w*.05;
    float mud=smoothstep(.45,.7,big);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.032,.024),mud*.6);float bl=bg*smoothstep(.63,.7,fbm3(vO*1.9+8.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.11,.006,.006),bl*.85);
  }else if(K==2){
    float rust=smoothstep(.40,.66,fbm3(vO*2.6+4.)+(1.-ao)*.22);float sc=smoothstep(.72,.95,n3(vec3(vO.x*4.,vO.y*70.,vO.z*4.)))+smoothstep(.75,.95,n3(vec3(vO.x*60.,vO.y*5.,vO.z*7.)));
    diffuseColor.rgb*=.75+.5*gDetail+.35*sc;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.10,.036,.014),vec3(.24,.095,.03),fine),rust*.85);gCrack=rust;gDetail+=rust*fine*.8-sc*.12;
    float edge=smoothstep(35.,130.,length(fwidth(vWN))/max(length(fwidth(vO)),1e-4))*(1.-rust*.6);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.42,.44),edge*.7);gDetail+=edge*.3;
    float bl=bg*smoothstep(.66,.72,fbm3(vO*1.7+21.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.005,.005),bl*.7);
  }else if(K==3){
    float cr=smoothstep(.03,.0,abs(n3(vec3(vO.x*9.,vO.y*4.,vO.z*9.))-.5));diffuseColor.rgb*=.65+.55*gDetail;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.05,.03),max(cr*.6,smoothstep(.75,.25,ao)*.7));gDetail-=cr*.5;
  }else if(K==5){
    vec2 c=cell3(vO*7.);float edge=smoothstep(.0,.22,c.y);diffuseColor.rgb*=mix(.28,1.05,edge)*(.75+.5*h31(floor(c.xxx*40.)));gDetail+=edge*1.05-c.x*.8;
  }else if(K==6){
    float r=abs(n3(vec3(vO.x*8.,vO.y*1.5,vO.z*8.)+big*2.)-.5)*2.;float g=smoothstep(.0,.35,r);diffuseColor.rgb*=mix(.25,1.15,g)*(.7+.6*fine);gDetail+=g*2.6;float moss=smoothstep(.5,.7,big)*clamp(wn.y+.4,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.085,.022)*(.6+fine),moss*.8);
  }else if(K==7){
    float nr=1.-smoothstep(.005,.018,length(fwidth(vO)));float h=mix(.5,n3(vec3(vO.x*44.,vO.y*8.,vO.z*44.)+big*4.),nr),h2=mix(.5,n3(vec3(vO.x*90.,vO.y*13.,vO.z*90.)),nr);diffuseColor.rgb*=.35+.85*h+.35*h2;gDetail+=(h-.5)*2.4+(h2-.5);gRim=.35;
  }else if(K==10){
    float cr=1.-smoothstep(.05,.0,abs(n3(vO*11.+big*3.)-.5))*.7;float fold=n3(vec3(vO.x*5.,vO.y*1.4,vO.z*5.)+big*2.);diffuseColor.rgb*=(.5+.5*cr)*(.6+.8*fold);gDetail+=cr*.35+(fold-.5)*1.5;float bl=bg*smoothstep(.56,.66,fbm3(vO*2.2+3.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.006,.005),bl*.8);
  }else if(K==11){
    float seam=smoothstep(.02,.0,abs(n3(vO*2.1)-.5));diffuseColor.rgb*=.92+.16*gDetail-seam*.35;float d=smoothstep(.55,.72,big);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.4,.36,.33),d*.7);gDetail=.5+(gDetail-.5)*.25-seam*.3;
  }else if(K==8){
    diffuseColor.rgb*=(.22+.4*gDetail)*(1.-.5*smoothstep(.04,.0,abs(n3(vO*6.)-.5)));gWet=max(gWet,.5);
  }else if(K==14){
    // Peau vivante : rougeurs légères, grain fin, un peu de saleté ; ni plaie ni veine.
    diffuseColor.rgb*=.92+.14*fine;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.1,.84,.78),smoothstep(.5,.75,big)*.6);diffuseColor.rgb*=1.-.35*smoothstep(.62,.8,fbm3(vO*2.7+9.));gDetail=.5+(gDetail-.5)*.25+(fine-.5)*.12;
  }else if(K==13){
    float cr=smoothstep(.04,.0,abs(fbm3(vO*1.7)-.5));diffuseColor.rgb*=(.6+.7*gDetail)*(1.-cr*.6);gDetail=gDetail*1.6-cr*1.2;
  }
  // Robe des bêtes : dos sombre, ventre pâle, taches entre les deux.
  if(K==0||K==5||K==7){float bk=smoothstep(-.35,.85,vBack+(big-.5)*.8);diffuseColor.rgb*=mix(vec3(1.22,1.16,1.05),vec3(.62,.64,.72),bk);}
  // Creux gorgés de sang noir, arêtes tendues et pâlies par l'usure.
  if(K!=4&&K!=8&&K!=9){vec3 deep=K==0||K==12||K==14?mix(vec3(.4,.32,.27),vec3(.4,.16,.12),bg):K==1||K==10?vec3(.3,.26,.23):vec3(.36,.3,.25);diffuseColor.rgb*=mix(vec3(1.),deep,smoothstep(.12,.7,fold0)*.75);diffuseColor.rgb*=1.+ridge*(K==0?.45:K==1?.5:K==3||K==13||K==6?.7:.3);gDetail+=ridge*.12;}
  diffuseColor.rgb*=mix(.42,1.,smoothstep(.0,.9,ao));
  if(K!=4&&K!=8&&K!=9&&K!=2){gCrack=0.;if(uFx.y>.01){vec2 c=cell3(vO*2.1+vec3(n3(vO*3.),n3(vO*3.+9.),n3(vO*3.+19.))*.9);gCrack=smoothstep(.052,.008,c.y)*smoothstep(.42,.66,n3(vO*1.6+4.));}}
  float rg=uFx.y*(K==0||K==12||K==13||K==6||K==5||K==3?1.:0.);if(K!=2)gCrack*=step(.001,rg);diffuseColor.rgb*=1.-gCrack*rg*.7;
  if(uFx.z>0.&&K!=4&&K!=9){float c=smoothstep(uFx.z*1.25,uFx.z*1.25-.3,gDetail*.6+big*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.010,.009)*(1.+fine),c*.93);gEmber=c*smoothstep(.055,.0,abs(n3(vO*6.+uTime*.12)-.5));}
  float ice=uState.x*smoothstep(.25,.6,gDetail+uState.x*.35);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.78,.95),ice*.75);
  if(uState.z>0.){float n=fbm3(vO*2.4)*1.15;if(n<uState.z*1.1)discard;gEmber=max(gEmber,smoothstep(.09,.0,n-uState.z*1.1)*3.);}`;
const EMISSIVE = /* glsl */`{int K=int(vKind+.5);float nv=clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),rim=pow(1.-nv,3.);vec3 base=vColor.rgb;
  if(K==0||K==12)totalEmissiveRadiance+=base*mix(vec3(.2,.17,.14),vec3(.5,.12,.08),step(.001,uGore))*rim*.35;
  if(K==4){float pu=.7+.3*sin(uTime*3.+vO.y*3.)+uBeat*.9;totalEmissiveRadiance+=base*vMat.z*4.5*pu*(.45+.55*nv)*uState.y;}
  if(K==9)totalEmissiveRadiance+=base*vMat.z*9.*uState.y*(.4+.6*nv);
  if(K==8){float pu=.75+.25*sin(uTime*11.);totalEmissiveRadiance+=base*.07*(.6+uBeat)*step(.01,uState.y)+(base*.5+uOpenC)*uFx.x*vMat.z*4.2*pu*(.35+.65*nv);}
  // Gore coupé : les braises rouges passent à l'ambre et les veines s'éteignent, pour ne pas se lire comme du sang.
  float bg=step(.001,uGore);vec3 heat=bg<.5&&uRage.b<uRage.r*.3?vec3(uRage.r*.75,max(uRage.g,uRage.r*.34),uRage.b):uRage;
  totalEmissiveRadiance+=heat*gCrack*float(K!=2)*uFx.y*1.9*(.6+.4*sin(uTime*4.+vO.y*2.)+uBeat);
  totalEmissiveRadiance+=heat*gVein*uFx.y*1.2*mix(.0,1.,bg);
  totalEmissiveRadiance+=vec3(3.4,.62,.09)*gEmber;totalEmissiveRadiance+=vec3(.03,.12,.2)*uState.x*.6;
  totalEmissiveRadiance+=uOpenC*pow(1.-nv,2.4)*uFx.x*(.62-.25*uFx.y);totalEmissiveRadiance+=vec3(.35,.42,.6)*gRim*rim*.25;
  if(uFx.w>0.)totalEmissiveRadiance+=vec3(.10,.16,.2)*pow(1.-nv,2.)*uFx.w;}`;

export function skin({ rage = 0xff5a14, open = 0xffb040, seed = 0.5 } = {}) {
  const u = { uState: { value: new T.Vector4(0, 1, 0, seed) }, uFx: { value: new T.Vector4(0, 0, 0, 0) }, uRage: { value: new T.Color(rage) }, uOpenC: { value: new T.Color(open) }, uBeat: { value: 0 } };
  const m = pbr({ vertexColors: true, roughness: 0.6, side: T.DoubleSide }, {
    space: 'object', lobes: true, decals: false, cover: 0.6, wear: 0.12, micro: 'grain', scale: 2.2, bump: 0.034, vary: 0.35, grime: 0.35, wet: 0.7, key: 'boss-skin', uniforms: u, pars: PARS, color: COLOR, emissive: EMISSIVE,
    rough: 'roughnessFactor=clamp(vMat.y+(gDetail-.5)*(int(vKind+.5)==5||int(vKind+.5)==6?-.35:.3)+(int(vKind+.5)==2?gCrack*.45:0.),.05,1.);', metal: 'metalnessFactor=vMat.x*(int(vKind+.5)==2?1.-gCrack*.8:1.);',
    patch: s => { s.vertexShader = 'attribute vec4 aMat;flat varying float vKind;varying vec4 vMat;varying float vBack;\n' + s.vertexShader.replace('vO=position;', 'vO=position;vKind=aMat.w;vMat=aMat;vBack=normal.y;'); }
  });
  return { material: m, u };
}

// Aura additive : boucliers, champs, membranes. Un seul programme, des couleurs par uniforme.
export function aura(color, { power = 1.6, fill = 0.12, hex = 0, side = T.DoubleSide } = {}) {
  const u = { uC: { value: new T.Color(color) }, uA: { value: 1 }, uT: { value: 0 }, uP: { value: new T.Vector4(power, fill, hex, 0) } };
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side, uniforms: u,
    vertexShader: 'varying vec3 vN2,vV,vO;void main(){vO=position;vec4 m=modelViewMatrix*vec4(position,1.);vV=-m.xyz;vN2=normalMatrix*normal;gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec3 vN2,vV,vO;uniform vec3 uC;uniform float uA,uT;uniform vec4 uP;
    float hexa(vec2 p){p*=vec2(1.,1.1547);p.y+=.5*mod(floor(p.x),2.);p=abs(fract(p)-.5);return abs(max(p.x*1.5+p.y,p.y*2.)-1.);}
    void main(){float f=pow(1.-abs(dot(normalize(vN2),normalize(vV))),2.);float h=uP.z>0.?smoothstep(.12,.0,hexa(vec2(atan(vO.x,vO.z)*2.2,vO.y*1.4)*uP.z)):0.;float s=.7+.3*sin(vO.y*9.-uT*5.);gl_FragColor=vec4(uC*(f*uP.x+uP.y*s+h*.5*uP.x)*uA,1.);}`
  });
}
// Spectre : une silhouette de lumière sur un corps à os. Bandes qui montent, bords brûlants, effacement par le bas.
export function specter(color) {
  const u = { uC: { value: new T.Color(color) }, uA: { value: 1 }, uT: { value: 0 } };
  return new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: u,
    vertexShader: `varying vec3 vN2,vV,vP;
      #include <common>
      #include <skinning_pars_vertex>
      void main(){vec3 transformed=position,objectNormal=normal;
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <skinning_vertex>
      vP=transformed;vec4 m=modelViewMatrix*vec4(transformed,1.);vV=-m.xyz;vN2=normalMatrix*objectNormal;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `varying vec3 vN2,vV,vP;uniform vec3 uC;uniform float uA,uT;
      float h(float n){return fract(sin(n*91.7)*4375.5);}
      void main(){float f=pow(1.-abs(dot(normalize(vN2),normalize(vV))),2.2),band=.55+.45*sin(vP.y*26.-uT*7.),tear=step(.06,h(floor(vP.y*9.)+floor(uT*9.)));gl_FragColor=vec4(uC*(f*1.1+.05*band)*tear*smoothstep(.2,2.,vP.y)*uA,1.);}` });
}
// Halo toujours face à la caméra : signale de loin un point faible ouvert ou un œil.
let haloGeo;
export function halo(color, size = 1) {
  haloGeo ??= new T.PlaneGeometry(1, 1); const u = { uC: { value: new T.Color(color) }, uA: { value: 0 }, uS: { value: size } };
  const m = new T.Mesh(haloGeo, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: u,
    vertexShader: 'varying vec2 q;uniform float uS;void main(){q=position.xy*2.;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy*uS;m.z+=uS*.12;gl_Position=projectionMatrix*m;}',
    fragmentShader: 'varying vec2 q;uniform vec3 uC;uniform float uA;void main(){float r=length(q);float a=pow(max(0.,1.-r),2.4)+.35*smoothstep(.06,.0,abs(r-.62));gl_FragColor=vec4(uC*a*uA,1.);}' }));
  m.frustumCulled = false; m.renderOrder = 6; m.u = u; return m;
}
