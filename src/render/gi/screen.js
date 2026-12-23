// Passes d'écran : image réduite, pyramide de profondeur, rebond et occlusion à bits d'horizon, reflets hiérarchiques, ombres de contact, accumulation et lissage.
// Le résultat est rangé dans une texture à trois couches que les matières relisent à l'image suivante, au bon endroit grâce à la vitesse.
import * as T from 'three';
import { U } from './inject.js';
import { PACK, NOISE1 } from './glsl.js';
import { pass, draw, rt } from './pass.js';

const VIEW = /* glsl */`uniform vec2 uTan;uniform vec2 uClip;
float linZ(float d){return 2.*uClip.x*uClip.y/(uClip.y+uClip.x-(d*2.-1.)*(uClip.y-uClip.x));}
vec3 posAt(vec2 uv,float z){return vec3((uv*2.-1.)*uTan*z,-z);}
vec2 uvOf(vec3 p){return p.xy/(-p.z*uTan)*.5+.5;}`;
const near = { minFilter: T.NearestFilter, magFilter: T.NearestFilter };

export class Screen {
  constructor(renderer, cfg) {
    this.renderer = renderer; this.cfg = cfg; const V = this.view = { uTan: { value: new T.Vector2(1, 1) }, uClip: { value: new T.Vector2(0.1, 500) }, uGiFrame: U.uGiFrame, uTexel: { value: new T.Vector2() }, uCam: { value: new T.Matrix4() }, uWorld: { value: new T.Matrix4() }, uOldCam: { value: new T.Matrix4() }, uSunV: { value: new T.Vector3(0, 1, 0) } };
    const src = this.src = { tDepth: { value: null }, tG0: { value: null }, tG1: { value: null } }, half = this.halfU = { value: null }, old = this.oldU = { value: null };
    this.taps = { value: 1 };
    // Couleur moyenne des quatre points et profondeur du plus proche : une seule lecture par pas ensuite.
    this.reduce = pass({ tColor: { value: null }, ...src, ...V }, `${VIEW}uniform sampler2D tColor,tDepth;void main(){ivec2 p=ivec2(gl_FragCoord.xy)*2,m=textureSize(tDepth,0)-1;vec3 c=vec3(0.);float w=0.,z=1e9;for(int i=0;i<4;i++){ivec2 q=min(p+ivec2(i&1,i>>1),m);vec3 s=min(texelFetch(tColor,q,0).rgb,vec3(12.));if(any(isnan(s)))s=vec3(0.);float k=1./(1.+max(s.r,max(s.g,s.b)));c+=s*k;w+=k;z=min(z,texelFetch(tDepth,q,0).r);}o=vec4(c/w,linZ(z));}`);
    // Pyramide de profondeur minimale : quatre niveaux côte à côte, chacun calculé depuis la profondeur réduite.
    this.pyramid = pass({ tHalf: half }, `uniform sampler2D tHalf;void main(){ivec2 p=ivec2(gl_FragCoord.xy),s=textureSize(tHalf,0);int x=0,w=(s.x+1)/2;float z=1e9;for(int l=1;l<=4;l++){w=(s.x+(1<<l)-1)>>l;if(p.x<x+w){int k=1<<l;ivec2 b=ivec2(p.x-x,p.y)*k;if(b.y>=s.y){o=vec4(1e4);return;}int e=max(1,k>>2);for(int j=0;j<k;j+=e)for(int i=0;i<k;i+=e)z=min(z,texelFetch(tHalf,min(b+ivec2(i,j),s-1),0).a);o=vec4(z);return;}x+=w;}o=vec4(1e4);}`);
    const [S, N] = cfg.ssgi ?? [1, 4];
    // Trente-deux secteurs par plan : un obstacle mince ne bouche que les secteurs qu'il couvre, et chaque secteur neuf apporte la couleur de ce qui le bouche.
    this.bounce = pass({ tHalf: half, tG0: src.tG0, ...V, uReach: { value: 3.6 }, uThick: { value: 0.45 } }, `${VIEW}${PACK}${NOISE1}uniform sampler2D tHalf,tG0;uniform mat4 uCam;uniform float uReach,uThick;
      uint span(float a,float b){a=clamp(a,0.,1.);b=clamp(b,0.,1.);uint s=uint(a*31.99),n=uint(floor((b-a)*32.+.5));return n==0u?0u:n>=32u?4294967295u:((1u<<n)-1u)<<s;}
      float bits(uint v){v=v-((v>>1u)&0x55555555u);v=(v&0x33333333u)+((v>>2u)&0x33333333u);return float((((v+(v>>4u))&0xF0F0F0Fu)*0x1010101u)>>24u);}
      void main(){vec4 c=texelFetch(tHalf,ivec2(gl_FragCoord.xy),0);if(c.a>180.){o=vec4(0.,0.,0.,1.);return;}vec2 res=vec2(textureSize(tHalf,0));vec3 P=posAt(vUv,c.a),V=normalize(-P),n=normalize(mat3(uCam)*giNormal(texture(tG0,vUv)));P+=n*(.01+c.a*.002);
        float r0=giIgn(gl_FragCoord.xy),r1=giIgn(gl_FragCoord.yx+41.),rad=min(uReach/(c.a*uTan.y*2.),.45);vec3 gi=vec3(0.);float open=0.;
        for(int i=0;i<${S};i++){float a=(float(i)+r0)*3.14159265/${S}.;vec2 w=vec2(cos(a),sin(a));vec3 d=vec3(w,0.),t=d-dot(d,V)*V,ax=normalize(cross(d,V)),pn=n-ax*dot(n,ax);float pl=max(length(pn),1e-4),ang=sign(dot(t,pn))*acos(clamp(dot(pn,V)/pl,-1.,1.));uint seen=0u;
          for(int k=0;k<2;k++){float sd=k==0?1.:-1.;for(int j=0;j<${N};j++){float q=(float(j)+r1)/${N}.;q=q*q+.6/(rad*res.y);vec2 uv=vUv+w*vec2(res.y/res.x,1.)*sd*q*rad;if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))break;
            vec4 h=textureLod(tHalf,uv,0.);if(h.a>180.)continue;vec3 D=posAt(uv,h.a)-P;float L=length(D);if(L<.01)continue;vec3 l=D/L,b=normalize(D-V*uThick*(1.+c.a*.04));
            vec2 f=vec2(acos(clamp(dot(l,V),-1.,1.)),acos(clamp(dot(b,V),-1.,1.)));f=(-sd*f+ang+1.5707963)/3.14159265;f=vec2(min(f.x,f.y),max(f.x,f.y));float fade=smoothstep(uReach*1.6,uReach*.7,L);uint m=span(f.x,mix(f.x,f.y,fade)),fresh=m&~seen;seen|=m;
            if(fresh!=0u)gi+=min(h.rgb,vec3(8.))*bits(fresh)*.03125*max(dot(n,l),0.);}}
          open+=1.-bits(seen)*.03125;}
        o=vec4(gi*4.4/${S}.,open/${S}.);}`);
    // Reflets : la rugosité écarte le rayon, la pyramide saute le vide, une dichotomie précise le point touché.
    this.mirror = pass({ tHalf: half, tHiz: { value: null }, tG0: src.tG0, tDepth: src.tDepth, ...V }, `${VIEW}${PACK}${NOISE1}uniform sampler2D tHalf,tHiz,tG0,tDepth;uniform mat4 uCam;
      float zMin(vec2 uv,int l){ivec2 s=textureSize(tHalf,0);if(l==0)return texelFetch(tHalf,min(ivec2(uv*vec2(s)),s-1),0).a;int x=0;for(int i=1;i<l;i++)x+=(s.x+(1<<i)-1)>>i;ivec2 p=ivec2(uv*vec2(s))>>l;return texelFetch(tHiz,ivec2(x+p.x,p.y),0).r;}
      void main(){o=vec4(0.);vec4 g=texture(tG0,vUv);float rough=giRough(g),z=linZ(texture(tDepth,vUv).r);if(rough>.58||z>120.)return;vec3 P=posAt(vUv,z),V=normalize(-P),n=normalize(mat3(uCam)*giNormal(g));vec2 res=vec2(textureSize(tHalf,0));
        // Direction : lobe GGX réduit, tiré vers son centre pour limiter le bruit.
        float r0=giIgn(gl_FragCoord.xy),r1=giIgn(gl_FragCoord.yx+73.),a=rough*rough,th=atan(a*sqrt(r1*.7/(1.-r1*.7))),ph=6.2831853*r0;vec3 up=abs(n.z)<.9?vec3(0.,0.,1.):vec3(1.,0.,0.),tx=normalize(cross(up,n)),ty=cross(n,tx),h=normalize(tx*cos(ph)*sin(th)+ty*sin(ph)*sin(th)+n*cos(th));
        vec3 d=reflect(-V,h);if(dot(d,n)<.02)return;float back=smoothstep(.75,.35,d.z);if(back<=0.)return;P+=n*(.02+z*.003);
        float far=min(60.,d.z>0.?(z-.3)/d.z:60.);vec3 E=P+d*far;vec2 a0=uvOf(P),a1=uvOf(E);float k0=1./-P.z,k1=1./-E.z;vec2 dl=a1-a0;float len=max(abs(dl.x)*res.x,abs(dl.y)*res.y);if(len<1.)return;
        float t=(1.+r1)/len,hit=-1.,last=0.;int l=1;
        for(int i=0;i<${Math.max(1, cfg.ssr)};i++){if(t>=1.)break;vec2 uv=a0+dl*t;if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))break;float rz=1./mix(k0,k1,t),sz=zMin(uv,l);
          if(rz>sz*1.002+.01){if(l==0){float th2=.25+sz*.035;if(rz-sz<th2+abs(rz-1./mix(k0,k1,last))){hit=t;break;}last=t;t+=1.5/len;}else l--;}else{last=t;t+=float(1<<l)*.95/len;l=min(l+1,4);}}
        if(hit<0.)return;float lo=last,hi=hit;for(int i=0;i<4;i++){float m=.5*(lo+hi);if(1./mix(k0,k1,m)>zMin(a0+dl*m,0)+.01)hi=m;else lo=m;}
        vec2 uv=a0+dl*hi;vec4 s=textureLod(tHalf,uv,0.);if(s.a>180.)return;vec3 hn=normalize(mat3(uCam)*giNormal(texture(tG0,uv)));if(dot(hn,d)>.15)return;vec2 e=min(uv,1.-uv);float fade=smoothstep(0.,.09,e.x)*smoothstep(0.,.09,e.y)*back*smoothstep(.58,.42,rough);
        o=vec4(min(s.rgb,vec3(8.))*fade,fade);}`);
    // Contact : quelques pas vers la lumière principale, dans la profondeur réelle.
    this.touch = pass({ tDepth: src.tDepth, tG0: src.tG0, ...V }, `${VIEW}${PACK}${NOISE1}uniform sampler2D tDepth,tG0;uniform mat4 uCam;uniform vec3 uSunV;void main(){float z=linZ(texture(tDepth,vUv).r);o=vec4(1.);if(z>45.)return;vec3 n=normalize(mat3(uCam)*giNormal(texture(tG0,vUv)));if(dot(n,uSunV)<.05)return;
      vec3 P=posAt(vUv,z)+n*(.006+z*.0018);float r=giIgn(gl_FragCoord.xy+9.),L=.14+z*.022,s=0.;for(int i=0;i<${Math.max(1, cfg.contact)};i++){vec3 q=P+uSunV*L*(float(i)+r)/${Math.max(1, cfg.contact)}.;vec2 uv=uvOf(q);if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))break;float d=-q.z-linZ(textureLod(tDepth,uv,0.).r);if(d>.004+z*.0006&&d<.12+z*.015){s=1.-float(i)/${Math.max(1, cfg.contact)}.*.4;break;}}o=vec4(1.-s*smoothstep(45.,25.,z));}`);
    // Accumulation : relit l'image d'avant au bon endroit ; oublie ce qui vient d'apparaître et borne le passé par le voisinage présent.
    this.blend = pass({ tNow: { value: null }, tPast: { value: null }, tHalf: half, tOld: old, tG1: src.tG1, uKeep: { value: 0.9 }, uTight: { value: 1.6 }, ...V }, `${VIEW}uniform sampler2D tNow,tPast,tHalf,tOld,tG1;uniform mat4 uWorld,uOldCam;uniform float uKeep,uTight;
      void main(){ivec2 p=ivec2(gl_FragCoord.xy),m=textureSize(tNow,0)-1;vec4 n=texelFetch(tNow,p,0),a=vec4(0.),b=vec4(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec4 s=texelFetch(tNow,clamp(p+ivec2(i,j)*2,ivec2(0),m),0);a+=s;b+=s*s;}a/=9.;b=sqrt(max(b/9.-a*a,0.));
        vec2 v=texture(tG1,vUv).xy,q=vUv-v;float z=texelFetch(tHalf,p,0).a,k=uKeep;vec3 w=(uOldCam*uWorld*vec4(posAt(vUv,z),1.)).xyz;float was=texture(tOld,q).a;
        if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.)))||abs(was+w.z)>.08*z+.12)k=0.;vec4 h=texture(tPast,q),h2=clamp(h,a-b*uTight-.01,a+b*uTight+.01);k*=1.-.35*smoothstep(.002,.03,length(v));o=mix(k>0.?n:mix(a,n,.3),h2,k);if(any(isnan(o))||any(isinf(o)))o=vec4(0.);}`);
    // Lissage guidé par la profondeur et la normale, en montant à la taille de l'image interne.
    this.smooth = pass({ tIn: { value: null }, tHalf: half, tG0: src.tG0, tDepth: src.tDepth, uWide: { value: 2.2 }, uRoughen: { value: 0 }, uTaps: this.taps, ...V }, `${VIEW}${PACK}${NOISE1}uniform sampler2D tIn,tHalf,tG0,tDepth;uniform float uWide,uRoughen;
      void main(){float z=linZ(texture(tDepth,vUv).r);if(z>180.){o=vec4(0.,0.,0.,1.-uRoughen);return;}vec4 g=texture(tG0,vUv);vec3 n=giNormal(g);vec2 px=1./vec2(textureSize(tIn,0));float r=giIgn(gl_FragCoord.xy+3.)*6.2831853,wide=mix(uWide,.4+giRough(g)*7.,uRoughen);vec4 s=vec4(0.);float w=0.;
        for(int i=0;i<8;i++){float d=sqrt((float(i)+.35)/8.)*wide,a=r+2.39996*float(i);vec2 q=vUv+vec2(cos(a),sin(a))*d*px;float qz=textureLod(tHalf,q,0.).a;vec3 qn=giNormal(texture(tG0,q));float k=exp(-abs(qz-z)/(.02*z+.03))*pow(max(dot(n,qn),0.),12.)+1e-5;s+=textureLod(tIn,q,0.)*k;w+=k;}o=s/w;}`);
    this.passes = [this.reduce, this.pyramid, this.bounce, this.mirror, this.touch, this.blend, this.smooth]; this.ready = false;
  }
  resize(w, h) {
    this.free(); const a = this.w = Math.ceil(w / 2), b = this.h = Math.ceil(h / 2), c = this.cfg; this.half = [0, 1].map(() => rt(a, b, near)); this.layers = new T.WebGLArrayRenderTarget(w, h, 3, { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
    if (c.ssgi) { this.giNow = rt(a, b, near); this.giPast = [0, 1].map(() => rt(a, b)); } if (c.ssr) { this.hiz = rt(a + 8, Math.ceil(b / 2), { ...near, format: T.RedFormat }); this.srNow = rt(a, b, near); this.srPast = [0, 1].map(() => rt(a, b)); } this.ready = false; this.fresh = true;
  }
  // gb : { color, depth, g0, g1 }. À appeler juste après le dessin de la scène.
  render(gb, camera, sunDir) {
    const r = this.renderer, c = this.cfg, v = this.view, tan = Math.tan(camera.fov * Math.PI / 360) / camera.zoom; v.uTan.value.set(tan * camera.aspect, tan); v.uClip.value.set(camera.near, camera.far); v.uOldCam.value.copy(v.uCam.value); v.uCam.value.copy(camera.matrixWorldInverse); v.uWorld.value.copy(camera.matrixWorld); v.uSunV.value.copy(sunDir).transformDirection(camera.matrixWorldInverse); if (this.fresh) v.uOldCam.value.copy(v.uCam.value);
    this.src.tDepth.value = gb.depth; this.src.tG0.value = gb.g0; this.src.tG1.value = gb.g1; this.half.reverse(); this.reduce.uniforms.tColor.value = gb.color; draw(r, this.reduce, this.half[0]); this.halfU.value = this.half[0].texture; this.oldU.value = this.half[this.fresh ? 0 : 1].texture;
    const b = this.blend.uniforms, s = this.smooth.uniforms, run = (now, past, layer, keep, tight, rough) => { b.tNow.value = now.texture; b.tPast.value = past[0].texture; b.uKeep.value = this.fresh ? 0 : keep; b.uTight.value = tight; draw(r, this.blend, past[1]); past.reverse(); s.tIn.value = past[0].texture; s.uRoughen.value = rough; draw(r, this.smooth, this.layers, layer); };
    if (c.ssgi) { draw(r, this.bounce, this.giNow); run(this.giNow, this.giPast, 0, 0.93, 1.5, 0); }
    if (c.ssr) { draw(r, this.pyramid, this.hiz); this.mirror.uniforms.tHiz.value = this.hiz.texture; draw(r, this.mirror, this.srNow); run(this.srNow, this.srPast, 1, 0.88, 1.3, 1); }
    if (c.contact) draw(r, this.touch, this.layers, 2);
    U.tGiScreen.value = this.layers.texture; this.fresh = false; this.ready = true;
  }
  free() { for (const o of [...(this.half ?? []), this.layers, this.giNow, ...(this.giPast ?? []), this.hiz, this.srNow, ...(this.srPast ?? [])]) o?.dispose(); }
  dispose() { this.free(); this.passes.forEach(p => p.dispose()); U.tGiScreen.value = null; U.uGiOn.value.y = U.uGiOn.value.z = U.uGiOn.value.w = 0; }
}
