// Morceaux de GLSL des matières : lecture des motifs cuits, usure, sang, décalcomanies et réponses à la lumière. Assemblés par pbr() dans env.js.
// MQ (0 à 3) est le niveau de qualité, MN le nombre de matières mélangées sur un même maillage.

// Lecture d'un motif par projection sur les axes (une face en Basse, deux au-dessus). Les pentes sont cumulées à l'écran dans gD, donc justes même sur un corps animé.
export const READ = /* glsl */`
uniform highp sampler2DArray tHgt,tMsk;uniform vec2 uUvS;varying vec2 vUvM;varying vec3 vON;
struct Tx{float h,r,t,m,c;};vec2 gD=vec2(0.),gUx,gUy;float gV=0.;int gAx;
int axis(vec3 n){vec3 a=abs(n);return a.x>a.y&&a.x>a.z?0:a.y>a.z?1:2;}
vec2 axUv(vec3 p,int i,float flow){vec2 u=i==0?p.zy:i==1?p.xz:p.xy;return flow>-.5&&abs(flow-(i==0?2.:0.))<.5?u.yx:u;}
void tap(vec2 uv,vec2 dx,vec2 dy,float l,float free,out vec4 a,out vec4 b){
#if MQ>1
  if(free>.5){float k=n2(uv*1.7)*8.,i=floor(k),f=k-i;vec2 oa=sin(vec2(3.,7.)*i),ob=sin(vec2(3.,7.)*(i+1.));vec4 a2=textureGrad(tHgt,vec3(uv+oa,l),dx,dy),b2=textureGrad(tHgt,vec3(uv+ob,l),dx,dy);
    float w=smoothstep(.2,.8,f-.35*(a2.z-b2.z));a=mix(a2,b2,w);b=mix(textureGrad(tMsk,vec3(uv+oa,l),dx,dy),textureGrad(tMsk,vec3(uv+ob,l),dx,dy),w);return;}
#endif
  a=textureGrad(tHgt,vec3(uv,l),dx,dy);b=textureGrad(tMsk,vec3(uv,l),dx,dy);}
// Les fils et les pores (carreau de moins de 17 cm) sont lus un peu plus flous : sinon ils moirent dès que le fil approche du pixel.
void add(inout Tx t,vec2 uv,vec2 dx,vec2 dy,vec4 T,float free,float w){vec4 a,b;float k=T.y>6.?1.6:1.;tap(uv,dx*k,dy*k,T.x,free,a,b);vec2 g=(a.xy*2.-1.)*T.w*T.z;gD+=w*vec2(dot(g,dx),dot(g,dy));float s=T.w*T.z*T.y;gV+=w*max(0.,a.w*2.-dot(a.xy*2.-1.,a.xy*2.-1.))*s*s;t.h+=w*a.z;t.r+=w*b.x;t.t+=w*b.y;t.m+=w*b.z;t.c+=w*b.w;}
// T : couche, fréquence (1/m), relief (m), pente codée. U : décalage libre, coordonnées du maillage, sens du fil (0 x, 1 y, 2 z, -1 aucun).
Tx tx(vec3 p,vec3 dx,vec3 dy,vec3 n,vec4 T,vec3 U){
  Tx t=Tx(0.,0.,0.,0.,0.);gAx=axis(n);
  if(U.y>.5){vec2 uv=vUvM*uUvS*T.y;gUx=dFdx(uv);gUy=dFdy(uv);add(t,uv,gUx,gUy,T,U.x,1.);return t;}
  gUx=axUv(dx,gAx,U.z)*T.y;gUy=axUv(dy,gAx,U.z)*T.y;
#if MQ==0
  add(t,axUv(p,gAx,U.z)*T.y,gUx,gUy,T,U.x,1.);
#else
  vec3 a=abs(n);int lo=a.x<=a.y&&a.x<=a.z?0:a.y<=a.z?1:2,me=3-gAx-lo;vec2 w=clamp((vec2(a[gAx],a[me])-.56)/.44,0.,1.);w=w*w*w;w/=max(w.x+w.y,1e-4);
  add(t,axUv(p,gAx,U.z)*T.y,gUx,gUy,T,U.x,w.x);if(w.y>.02)add(t,axUv(p,me,U.z)*T.y+.37,axUv(dx,me,U.z)*T.y,axUv(dy,me,U.z)*T.y,T,U.x,w.y);
#endif
  return t;}
// Parallaxe : le regard descend dans le relief. Seulement près de l'œil, sur les faces droites du monde.
vec3 dig(vec3 p,vec3 dx,vec3 dy,vec3 n,vec3 V,vec4 T,vec3 U,float k,float far){
#if MQ>1
  float fade=k*(1.-smoothstep(7.,13.,far));int i=axis(n);float nd=abs(V[i]);if(fade<.02||nd<.06||abs(n[i])<.9)return p;
  vec2 uv=axUv(p,i,U.z)*T.y,d=-axUv(V,i,U.z)/max(nd,.22)*T.z*T.y*fade,a=axUv(dx,i,U.z)*T.y,b=axUv(dy,i,U.z)*T.y;const int N=MQ>2?22:11;float s=1./float(N),h=1.,H=0.,pH=1.,ph=1.;
  for(int j=0;j<N;j++){H=textureGrad(tHgt,vec3(uv+d*(1.-h),T.x),a,b).z;if(H>=h)break;pH=H;ph=h;h-=s;}
  float u=clamp((ph-pH)/max((ph-pH)+(H-h),1e-4),0.,1.);h=mix(ph,h,u);vec2 o=d*(1.-h)/T.y;if(U.z>-.5&&abs(U.z-(i==0?2.:0.))<.5)o=o.yx;if(i==0)p.zy+=o;else if(i==1)p.xz+=o;else p.xy+=o;
#endif
  return p;}
vec3 tiltN(vec3 n,vec3 p,vec2 h){vec3 a=dFdx(p),b=dFdy(p);float f=gl_FrontFacing?1.:-1.;vec3 r1=cross(b,n),r2=cross(n,a);float det=dot(a,r1)*f;vec3 g=sign(det)*(h.x*r1+h.y*r2);return normalize(abs(det)*n-g);}`;

// Décalcomanies du monde : une grille de cases de 2 m dit lesquelles regarder. Elles épousent toute surface et reçoivent la même lumière qu'elle.
export const DECALS = /* glsl */`
uniform highp sampler2D tDec;uniform highp usampler2D tDecGrid;uniform highp sampler2DArray tMark;uniform float uDecOn;
void stamps(vec3 w,vec3 wn,inout vec3 col,inout float rough,inout float metal,inout float wetK){
  if(uDecOn<.5)return;ivec2 c=ivec2(mod(floor(w.xz*.5),64.));vec3 dx=dFdx(w),dy=dFdy(w);
  for(int k=0;k<(MQ>1?8:4);k++){int id=int(texelFetch(tDecGrid,ivec2(c.x+64*(k/4),c.y),0)[k%4]);if(id==0)break;
    vec4 A=texelFetch(tDec,ivec2(0,id),0),B=texelFetch(tDec,ivec2(1,id),0),C=texelFetch(tDec,ivec2(2,id),0);vec3 d=w-A.xyz;vec2 u=vec2(dot(d,B.xyz),dot(d,C.xyz));if(abs(u.x)>1.||abs(u.y)>1.)continue;
    vec3 n=normalize(cross(B.xyz,C.xyz));if(abs(dot(d,n))>A.w||dot(wn,n)<.3)continue;
    vec4 D=texelFetch(tDec,ivec2(3,id),0),E=texelFetch(tDec,ivec2(4,id),0);vec2 ux=vec2(dot(dx,B.xyz),dot(dx,C.xyz))*.5,uy=vec2(dot(dy,B.xyz),dot(dy,C.xyz))*.5;vec4 s=textureGrad(tMark,vec3(u*.5+.5,D.x),ux,uy);float a=s.x*D.y;int mode=int(D.w+.5);
    if(mode==2){a*=uGore;float dry=smoothstep(12.,80.,uTime-E.w);col=mix(col,mix(E.rgb*(.55+.9*s.z),E.rgb*vec3(.34,.5,.6),dry),a);rough=mix(rough,mix(.24,.66,dry),a);metal*=1.-a;}
    else if(mode==1){col=mix(col,mix(vec3(.46,.43,.36)*(.55+.7*s.z),E.rgb*(.5+.7*s.z),s.w),a);rough=mix(rough,.82,a);metal*=1.-a;}
    else if(mode==3){col=mix(col,mix(col*(.35+1.1*s.z),vec3(.56,.55,.53),s.w),a);rough=mix(rough,mix(rough,.34,s.w),a);metal=mix(metal,max(metal,s.w),a);}
    else{col=mix(col,E.rgb*(.2+1.6*s.z),a);rough=mix(rough,D.z,a);metal*=1.-a;}
    vec2 e=vec2(.0,.006);float hx=textureGrad(tMark,vec3(u*.5+.5+e.yx,D.x),ux,uy).y-s.y,hy=textureGrad(tMark,vec3(u*.5+.5+e.xy,D.x),ux,uy).y-s.y;float amp=C.w*D.y*(mode==2?uGore:1.)/.006;gD+=amp*vec2(hx*ux.x+hy*ux.y,hx*uy.x+hy*uy.y);}
}`;

// Paramètres d'une matière, dans l'ordre des uniformes (voir pack() dans surface.js).
export const PARAMS = /* glsl */`
uniform vec4 uTx[MN],uTy[MN],uC0[MN],uC1[MN],uC2[MN],uC3[MN],uC4[MN],uM0[MN],uM1[MN],uM2[MN],uL0[MN],uL1[MN];uniform vec2 uMac;
#if MN>1
varying vec3 vBlend;
#endif
float gRough=.7,gMetal=0.,gEdge=0.;`;
// Couleur, rugosité et métal d'une matière du catalogue. q est la position dans l'espace choisi, déjà creusée par la parallaxe.
export const COLOR = /* glsl */`
  int mi=0;
#if MN>1
  {float n=(n3(vO*uMac.y)-.5)*.35;vec4 w=vec4(1.-vBlend.x-vBlend.y-vBlend.z,vBlend)+vec4(n,-n,n*.5,-n*.5);mi=w.y>w.x?1:0;if(w.z>w[mi])mi=2;if(MN>3&&w.w>w[mi])mi=3;mi=min(mi,MN-1);}
#endif
  vec4 T=uTx[mi],U=uTy[mi],c0=uC0[mi],c1=uC1[mi],c2=uC2[mi],c3=uC3[mi],c4=uC4[mi],m0=uM0[mi],m1=uM1[mi],m2=uM2[mi];vec3 sn=normalize(vSN);
#ifdef RELIEF
  q=dig(q,qx,qy,sn,normalize(cameraPosition-vW),T,vec3(0.,U.y,U.z),m2.w,distance(cameraPosition,vW));
#endif
  Tx t=tx(q,qx,qy,sn,T,vec3(U.x,U.y,U.z));vec4 mac=texture(tMsk,vec3(axUv(q,gAx,-1.)*uMac.x,LGRIME));
  a=mac.x;b=t.t;gDetail=t.h;float up=abs(vWN.y),cav=clamp(vWear.y*.9+max(-vWear.x,0.)*.7+t.c*.55,0.,1.);gOcc=(1.-.72*vWear.y)*(1.-.6*t.c);
  vec3 base=diffuseColor.rgb*c0.rgb;base=mix(base,diffuseColor.rgb*c1.rgb,c1.a*smoothstep(.3,.75,mac.y));base*=1.+U.w*(t.t-.5)*2.;base*=1.+c4.a*(mac.x-.5)*2.4;
  gRough=c0.a+(t.r-.5)*m2.z+(mac.x-.5)*.18;gMetal=m0.x;
  gEdge=smoothstep(.3,.62,vWear.x+(t.h-.5)*.55+(mac.y-.5)*.5)*m0.w;
  float k=smoothstep(.42,.58,t.m+m2.x+gEdge*step(.0001,abs(m2.x)));base=mix(base,c2.rgb*(.7+.6*t.t),k);gMetal=mix(gMetal,c2.a,k);gRough=mix(gRough,m0.y+(t.r-.5)*.3,k);
  float ed=gEdge*(1.-k*step(.0001,abs(m2.x)));base=mix(base,c3.rgb*(.75+.5*t.t),ed);gMetal=mix(gMetal,c3.a,ed);gRough=mix(gRough,m0.z,ed);
  // Crasse dans les creux, puis coulures sous le métal nu.
  float gr=m1.x*smoothstep(.18,.85,cav+(mac.y-.45)*.7);base=mix(base,base*vec3(.4,.35,.29)+vec3(.012,.01,.007),gr);gRough=mix(gRough,.86,gr*.8);gMetal*=1.-gr*.7;
  float dr=m1.y*smoothstep(.35,.85,mac.z*(1.25-up)+k*.2)*(1.-up*.75);base=mix(base,c4.rgb*(.6+.8*mac.x),dr);gRough=mix(gRough,.88,dr);gMetal*=1.-dr;
  // Sang : épais et brillant quand il est frais, brun et mat quand il a séché. Suit le réglage de gore.
  if(m1.z*uGore>.004){float bl=smoothstep(.74-.55*m1.z,.82-.52*m1.z,mac.x*.72+t.h*.16+vWear.y*.3)*uGore;vec3 bc=mix(vec3(.17,.004,.003),vec3(.052,.012,.007),m1.w)*(.6+.7*mac.y);base=mix(base,bc,bl*.96);gRough=mix(gRough,mix(.13,.66,m1.w),bl);gMetal*=1.-bl;gD*=1.-.6*bl*(1.-m1.w);}
  diffuseColor.rgb=base;gMetal=clamp(gMetal,0.,1.);gL0=uL0[mi]*vec4(1.-dr,1.,1.-gr,1.-k*step(.0001,abs(m2.x)));gL1=uL1[mi];gShift=t.t-.5;gThin=1.-vWear.y;gGlint=m2.y;
`;
// Matières simples de pbr() : grain fin et arêtes éclaircies, sans changer leur couleur.
export const MICRO = /* glsl */`
  {Tx t=tx(q0,qx,qy,normalize(vSN),uTx[0],vec3(1.,0.,-1.));gMicro=(t.r-.5)*.3;diffuseColor.rgb*=1.+(t.t-.5)*uTy[0].x;gOcc=(1.-.72*vWear.y)*(1.-.45*t.c);
  float ed=smoothstep(.3,.62,vWear.x+(t.h-.5)*.6+(gDetail-.5)*.7)*uTy[0].y;diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*1.7+.03,vec3(.52,.5,.47),uTy[0].z),ed);gMicro-=ed*.22*uTy[0].z;gEdge=ed*uTy[0].z;float gr=uTy[0].w*smoothstep(.2,.9,vWear.y+max(-vWear.x,0.)*.6+(gDetail-.5)*.5);diffuseColor.rgb*=mix(vec3(1.),vec3(.36,.3,.25),gr);gMicro+=gr*.2;}`;

// Réponses à la lumière : diffusion sous la peau, fibres, velours, vernis. Passe par RE_Direct, donc par toutes les lampes, y compris celles d'un éclairage en grappes.
export const LOBES = /* glsl */`
vec4 gL0=vec4(0.),gL1=vec4(0.);vec3 gTan=vec3(0.,1.,0.),gSmooth=vec3(0.,0.,1.);float gShift=0.,gThin=1.,gGlint=0.,gGloss=1.;`;
export const LIGHT = /* glsl */`
vec3 strand(vec3 T,vec3 N,vec3 L,vec3 V,vec3 tint){vec3 H=normalize(L+V);vec3 t1=normalize(T+N*(gShift*.55-.12)),t2=normalize(T+N*(gShift*.8+.16));float a=dot(t1,H),b=dot(t2,H);float s1=pow(max(1.-a*a,0.),90.)*smoothstep(-1.,0.,a),s2=pow(max(1.-b*b,0.),16.)*smoothstep(-1.,0.,b);return vec3(.11)*s1+tint*s2*.45;}
void RE_Direct_Matter(const in IncidentLight l,const in vec3 P,const in vec3 N,const in vec3 V,const in vec3 Nc,const in PhysicalMaterial m,inout ReflectedLight r){
  vec3 L=l.direction;float nl=dot(N,L),nv=saturate(dot(N,V));
  if(gL0.y>.01){float w=saturate(nl*.65+.35);w*=w;ReflectedLight z=r;RE_Direct_Physical(l,P,N,V,Nc,m,z);vec3 hd=l.color*w*BRDF_Lambert(m.diffuseColor),hs=l.color*saturate(nl*1.4+.25)*strand(gTan,N,L,V,sqrt(max(m.diffuseColor,vec3(0.)))*gL1.rgb*.6)*gGloss;r.directDiffuse=mix(z.directDiffuse,r.directDiffuse+hd,gL0.y);r.directSpecular=mix(z.directSpecular,r.directSpecular+hs,gL0.y);return;}
  RE_Direct_Physical(l,P,N,V,Nc,m,r);
  if(gL0.x>.01){float c=min(gL0.x*(uLook.w*1.4),1.),w=saturate((dot(mix(N,gSmooth,.6),L)+.42*c)/(1.+.42*c)),d=max(w*w-saturate(nl)*.92,0.),b=pow(saturate(dot(V,-normalize(L+N*.35))),3.)*gThin*.95*(uLook.w*1.4);r.directDiffuse+=l.color*gL1.rgb*(d*.85*(uLook.w*1.4)+b)*c*BRDF_Lambert(sqrt(max(m.diffuseColor,vec3(0.))));}
  // Contre-jour : une lampe derrière un corps en dessine le contour.
  {float f=1.-nv;f*=f*f*saturate(.3-dot(L,V))*uLook.z*.34;r.directSpecular+=l.color*f*(.25+sqrt(max(m.diffuseColor,vec3(0.))));}
  if(gL0.z>.01){float f=pow(1.-nv,3.2);r.directDiffuse+=l.color*gL1.rgb*gL0.z*f*saturate(nl*.7+.3)*.32;}
  if(gL0.w>.01){vec3 H=normalize(L+V);float n=saturate(dot(gSmooth,L)),a=gL1.w*gL1.w,f=.04+.96*pow(1.-saturate(dot(V,H)),5.);r.directSpecular+=l.color*gL0.w*n*f*D_GGX(a,saturate(dot(gSmooth,H)))*V_GGX_SmithCorrelated(a,n,saturate(dot(gSmooth,V)));}
}
#undef RE_Direct
#define RE_Direct RE_Direct_Matter`;
// Vernis dans l'environnement, lueur interne et occlusion, après toutes les lampes.
export const AFTER = /* glsl */`
#ifdef MLOBES
  {float nv=saturate(dot(gSmooth,geometryViewDir));
  #ifdef USE_ENVMAP
  if(gL0.w>.01){float f=.04+.96*pow(1.-nv,5.);reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,getIBLRadiance(geometryViewDir,gSmooth,gL1.w),0.)+getIBLRadiance(geometryViewDir,gSmooth,gL1.w)*f*gL0.w;}
  #endif
  if(gL0.x>.01)reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(1.)+gL1.rgb*.5*(uLook.w*1.4),gL0.x);
  if(gL0.z>.01)reflectedLight.indirectDiffuse*=1.+gL0.z*gL1.rgb*pow(1.-nv,3.)*1.2;}
#endif
  gOcc=pow(clamp(gOcc,0.,1.),uLook.y);reflectedLight.indirectDiffuse*=gOcc;reflectedLight.directDiffuse*=mix(1.,gOcc,.7);{float so=saturate(pow(saturate(dot(normal,geometryViewDir))+gOcc,exp2(-16.*material.roughness-1.))-1.+gOcc);reflectedLight.indirectSpecular*=so;reflectedLight.directSpecular*=mix(1.,so,.5);}`;

// Sommets : volume gardé aux articulations. La distance à l'os est conservée pendant le pliage, au lieu de s'écraser.
export const JOINT_PARS = 'attribute vec3 aWear;\n#ifdef USE_SKINNING\nattribute vec3 aJoint;\n#endif\n';
export const JOINT_FIX = /* glsl */`
#ifdef USE_SKINNING
  if(aWear.z>0.){vec4 j=bindMatrix*vec4(aJoint,1.);vec3 r0=skinVertex.xyz-j.xyz;vec4 J=boneMatX*j*skinWeight.x+boneMatY*j*skinWeight.y+boneMatZ*j*skinWeight.z+boneMatW*j*skinWeight.w;vec3 r=skinned.xyz-J.xyz;float a=length(r0),b=length(r);r*=mix(1.,clamp(a/max(b,1e-4),1.,1.6),aWear.z*.8);transformed=(bindMatrixInverse*vec4(J.xyz+r,1.)).xyz;}
#endif`;
// Pour une matière écrite ailleurs (style anime, contour…) : à appeler dans son onBeforeCompile. Les géométries sans articulation ne changent pas.
export function keepVolume(shader) { shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\n${JOINT_PARS}`).replace('#include <skinning_vertex>', `#include <skinning_vertex>\n${JOINT_FIX}`); return shader; }
