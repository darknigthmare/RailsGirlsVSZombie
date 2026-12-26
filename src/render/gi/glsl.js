// Morceaux de GLSL partagés par les matières (inject.js) et par les passes d'image. Tout est préfixé « gi » pour ne croiser le nom de personne.

// Lampes locales. Une grille de cases du monde (pas de l'écran : les reflets et la brume s'en servent aussi) donne seize lampes au plus par case.
export const LIGHTS = /* glsl */`
uniform highp usampler2D tGiLights;uniform vec4 uGiGrid;uniform vec4 uGiLevels;
uvec4 giFetch(int i){return texelFetch(tGiLights,ivec2(i&63,i>>6),0);}
uvec4 giCell(vec3 w){vec2 c=floor((w.xz-uGiGrid.xy)/uGiGrid.z);if(c.x<0.||c.y<0.||c.x>=uGiGrid.w||c.y>=uGiGrid.w)return uvec4(0u);
  int l=w.y<uGiLevels.x?0:w.y<uGiLevels.y?1:w.y<uGiLevels.z?2:3;return giFetch(int(c.x)+int(uGiGrid.w)*(int(c.y)+int(uGiGrid.w)*l));}
uint giId(uvec4 ids,int k){return (ids[k>>2]>>(8u*uint(k&3)))&255u;}
// Lumière d'une lampe en un point : couleur déjà atténuée, direction vers la lampe, distance, numéro d'ombre (-1 : aucune).
vec3 giLamp(uint id,vec3 w,out vec3 dir,out float dist,out int shade){
  int b=int(uGiGrid.w*uGiGrid.w)*4+int(id)*4;vec4 p=uintBitsToFloat(giFetch(b)),c=uintBitsToFloat(giFetch(b+1)),s=uintBitsToFloat(giFetch(b+2)),e=uintBitsToFloat(giFetch(b+3));
  dir=p.xyz-w;dist=length(dir);dir/=max(dist,1e-4);shade=int(e.y);if(dist>p.w)return vec3(0.);
  float q=dist/p.w;q*=q;q=clamp(1.-q*q,0.,1.);float a=q*q/max(pow(max(dist,e.z),c.w),.02);
  if(s.w>-1.5)a*=smoothstep(s.w,e.x,dot(-dir,s.xyz));return c.rgb*a;}`;

// Harmoniques sphériques du premier ordre : trois blocs (rouge, vert, bleu) dans une seule texture 3D.
export const PROBES = /* glsl */`
uniform highp sampler3D tGiSH;uniform vec3 uGiVol,uGiStep,uGiNum;
vec3 giSH(vec3 p,vec3 n,float k){float z=clamp(p.z,.5,uGiNum.z-.5),d=1./(uGiNum.z*3.);vec2 q=p.xy/uGiNum.xy;
  vec4 r=texture(tGiSH,vec3(q,z*d)),g=texture(tGiSH,vec3(q,(z+uGiNum.z)*d)),b=texture(tGiSH,vec3(q,(z+uGiNum.z*2.)*d));
  return max(vec3(0.),vec3(r.w,g.w,b.w)+k*vec3(dot(r.xyz,n),dot(g.xyz,n),dot(b.xyz,n)));}
// Éclairement indirect d'une surface (même unité que les lampes de three.js) ; renvoie la confiance, nulle hors de la grille.
float giProbe(vec3 w,vec3 n,out vec3 e){vec3 p=(w+n*uGiStep*.45-uGiVol)/uGiStep+.5;vec3 a=min(p,uGiNum-p);
  e=giSH(p,n,2.)*3.14159265;return clamp(min(a.x,min(a.z,uGiNum.y-p.y+.5))*.7,0.,1.);}`;

export const NOISE1 = /* glsl */`
uniform float uGiFrame;float giIgn(vec2 p){return fract(52.9829189*fract(dot(p+5.588238*uGiFrame,vec2(.06711056,.00583715))));}`;

// Ombres : une seule texture de profondeur, découpée en tuiles (cascades puis lampes proches). Pénombre : on cherche l'obstacle, puis on élargit le filtre avec sa distance.
export const SHADOWS = /* glsl */`
uniform highp sampler2D tGiShadow;uniform mat4 uGiCsm[4],uGiSpot[3];uniform vec4 uGiCsmRect[4],uGiCsmInfo[4],uGiSpotRect[3],uGiSpotInfo[3];uniform ivec4 uGiShadows;uniform float uGiSoft;
vec2 giDisk(int i,float n,float r){float a=2.39996323*float(i)+r*6.2831853,d=sqrt((float(i)+.5)/n);return vec2(cos(a),sin(a))*d;}
float giLit(vec2 p,vec4 rect,float z){vec2 m=vec2(.6)/vec2(textureSize(tGiShadow,0));return step(z,textureLod(tGiShadow,clamp(rect.xy+p*rect.zw,rect.xy+m,rect.xy+rect.zw-m),0.).r);}
float giDepth(vec2 p,vec4 rect){vec2 m=vec2(.6)/vec2(textureSize(tGiShadow,0));return textureLod(tGiShadow,clamp(rect.xy+p*rect.zw,rect.xy+m,rect.xy+rect.zw-m),0.).r;}
// info : taille d'un point en mètres, profondeur couverte en mètres, largeur en mètres.
// Sans recherche d'obstacle (Basse) : neuf points pesés en cloche. Un bord doux et stable, sans la trame de points qu'un tirage au hasard laisse quand rien ne se lisse dans le temps.
float giTent(vec2 p,vec4 rect,float z){vec2 s=vec2(textureSize(tGiShadow,0)),c=(rect.xy+p*rect.zw)*s,b=floor(c),f=c-b;ivec2 lo=ivec2(rect.xy*s),hi=ivec2((rect.xy+rect.zw)*s)-1;vec2 w0=.5*(1.-f)*(1.-f),w2=.5*f*f,w1=1.-w0-w2;float o=0.;
  for(int y=0;y<3;y++)for(int x=0;x<3;x++)o+=(x==0?w0.x:x==1?w1.x:w2.x)*(y==0?w0.y:y==1?w1.y:w2.y)*step(z,texelFetch(tGiShadow,clamp(ivec2(b)+ivec2(x,y)-1,lo,hi),0).r);return o;}
float giSun(vec3 w,vec3 n,vec2 fc){float r=giIgn(fc);
  for(int i=0;i<4;i++){if(i>=uGiShadows.x)break;vec4 f=uGiCsmInfo[i];vec3 p=(uGiCsm[i]*vec4(w+n*f.x*1.6,1.)).xyz;vec2 a=abs(p.xy-.5);float m=max(a.x,a.y);
    if(m>.49-.05*r||p.z>=1.||p.z<=0.)continue;float z=p.z-(.012+f.x*.6)/f.y,pen=f.x*1.3;if(uGiShadows.w==0)return giTent(p.xy,uGiCsmRect[i],z);
    if(uGiShadows.w>0){float s=max(uGiSoft*7.,f.x*2.)/f.z,q=0.,c=0.;for(int j=0;j<uGiShadows.w;j++){float d=giDepth(p.xy+giDisk(j,float(uGiShadows.w),r)*s,uGiCsmRect[i]);if(d<z){q+=d;c+=1.;}}
    if(c<.5)return 1.;pen=clamp((z-q/c)*f.y*uGiSoft,f.x*1.3,uGiSoft*9.);}
    float o=0.;for(int j=0;j<uGiShadows.z;j++)o+=giLit(p.xy+giDisk(j,float(uGiShadows.z),r+.37)*pen/f.z,uGiCsmRect[i],z);return o/float(uGiShadows.z);}
  return 1.;}
// info : profondeurs proche et lointaine, tangente du demi-angle, rayon de la source.
float giNear(int i,vec3 w,vec3 n,vec2 fc){vec4 q=uGiSpot[i]*vec4(w+n*.05,1.);if(q.w<=.05)return 1.;vec3 p=q.xyz/q.w;vec2 a=abs(p.xy-.5);float m=max(a.x,a.y);if(m>.5)return 1.;
  vec4 f=uGiSpotInfo[i];float z=p.z-f.x*f.y/(q.w*q.w*(f.y-f.x))*(.03+.006*q.w),r=giIgn(fc+17.),k=f.w*(.4+q.w*.12)/(q.w*f.z*2.),o=0.;
  for(int j=0;j<6;j++)o+=giLit(p.xy+giDisk(j,6.,r)*k,uGiSpotRect[i],z);return mix(o/6.,1.,smoothstep(.42,.5,m));}`;

// Normale sur 24 bits, rugosité sur 7 bits, métal sur 1 bit.
export const PACK = /* glsl */`
vec4 giPack(vec3 n,float rough,float metal){n/=abs(n.x)+abs(n.y)+abs(n.z);vec2 e=n.y>=0.?n.xz:(1.-abs(n.zx))*vec2(n.x>=0.?1.:-1.,n.z>=0.?1.:-1.);
  vec2 q=floor((e*.5+.5)*4095.+.5);float hx=floor(q.x/16.),hy=floor(q.y/256.);return vec4(hx,(q.x-hx*16.)*16.+hy,q.y-hy*256.,floor(clamp(rough,0.,1.)*127.)*2.+step(.5,metal))/255.;}
vec3 giNormal(vec4 t){vec3 b=floor(t.rgb*255.+.5);float hy=mod(b.y,16.);vec2 e=vec2(b.x*16.+floor(b.y/16.),hy*256.+b.z)/4095.*2.-1.;vec3 n=vec3(e.x,1.-abs(e.x)-abs(e.y),e.y);
  float k=max(-n.y,0.);n.x+=n.x>=0.?-k:k;n.z+=n.z>=0.?-k:k;return normalize(n);}
float giRough(vec4 t){return floor((t.a*255.+.5)*.5)/127.;}`;

// Scène simplifiée : couleur de surface dans des voxels, distance à la surface la plus proche.
export const FIELD = /* glsl */`
uniform highp sampler3D tGiVox,tGiSdf;uniform vec3 uGiBox;uniform vec4 uGiBoxN;
float giSdf(vec3 w){vec3 p=(w-uGiBox)/(uGiBoxN.xyz*uGiBoxN.w);if(any(lessThan(p,vec3(0.)))||any(greaterThan(p,vec3(1.))))return 1e3;return texture(tGiSdf,p).r*17.*uGiBoxN.w;}
// Avance de surface en surface. Renvoie la distance touchée, ou -1 si le rayon sort.
float giMarch(vec3 o,vec3 d,float far,int steps){float t=uGiBoxN.w*.9;for(int i=0;i<steps;i++){float s=giSdf(o+d*t);if(s>900.||t>far)return -1.;if(s<uGiBoxN.w*.32)return t;t+=max(s*.88,uGiBoxN.w*.3);}return -1.;}
vec3 giGrad(vec3 w){vec2 e=vec2(uGiBoxN.w*.75,0.);return normalize(vec3(giSdf(w+e.xyy)-giSdf(w-e.xyy),giSdf(w+e.yxy)-giSdf(w-e.yxy),giSdf(w+e.yyx)-giSdf(w-e.yyx))+1e-5);}`;
