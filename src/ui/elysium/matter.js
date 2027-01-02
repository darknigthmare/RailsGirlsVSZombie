// Le shader du dépôt : une seule écriture pour les murs, les meubles et les habitants. Trois lampes par salle, ombres cuites, reflets de sol calculés dans la boîte de la salle.
import * as T from 'three';
import { NOISE } from '../../render/glsl.js';

export const SHARED = { uTime: { value: 0 }, uBeat: { value: 0 }, uSkyC: { value: new T.Color(0.05, 0.06, 0.12) }, uCalm: { value: 0 }, uFine: { value: 0 }, tMir: { value: null }, uMir: { value: new T.Matrix4() } };
export const lightSet = () => ({ uL: { value: [0, 1, 2].map(() => new T.Vector4()) }, uLC: { value: [0, 1, 2].map(() => new T.Color(0, 0, 0)) }, uAmb: { value: new T.Color(0.06, 0.05, 0.06) }, uBox: { value: new T.Vector4(4, 3.6, 3, 0) }, uWall: { value: new T.Color(0.3, 0.3, 0.3) }, uOn: { value: 1 }, uMirK: { value: 0 }, uPick: { value: 0 } });

const VERT = /* glsl */`
#include <common>
#include <skinning_pars_vertex>
attribute vec3 aCol;attribute vec4 aMat,aLit;varying vec3 vP,vN,vC,vQ,vV,vW;varying vec4 vM,vA;uniform float uTime;
#ifdef ACTOR
uniform vec3 uHome;uniform float uYaw;
#endif
void main(){
  #include <skinbase_vertex>
  vec3 objectNormal=normal;
  #include <skinnormal_vertex>
  vec3 transformed=position;
  if(abs(aMat.x-9.)<.5){float k=clamp(position.y,0.,3.)*.02;transformed+=vec3(sin(uTime*1.1+position.x*3.+position.y*2.),0.,cos(uTime*.9+position.z*4.))*k;}
  if(abs(aMat.x-8.)<.5&&normal.y>.5)transformed.y+=sin(position.x*3.1+uTime*1.3)*.018+sin(position.z*4.3-uTime*1.7)*.014;
  #include <skinning_vertex>
  #ifdef ACTOR
  vA=vec4(1.,1.,1.,smoothstep(-.1,.7,transformed.y)*.5+.5);vQ=position;
  float c=cos(uYaw),s=sin(uYaw);mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);vP=R*transformed+uHome;vN=R*objectNormal;
  #else
  vA=aLit;vQ=position;vP=(modelMatrix*vec4(transformed,1.)).xyz-vec3(modelMatrix[3].xyz)*ROOM;vN=mat3(modelMatrix)*objectNormal;
  #endif
  vC=aCol*2.;vM=aMat;vec4 w=modelMatrix*vec4(transformed,1.);vV=cameraPosition-w.xyz;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
}`;
const FRAG = /* glsl */`
#include <common>
#ifndef WEAVE
#define WEAVE 620.
#endif
varying vec3 vP,vN,vC,vQ,vV,vW;varying vec4 vM,vA;uniform float uTime,uBeat,uOn,uPick,uCalm;uniform vec4 uL[3],uBox;uniform vec3 uLC[3],uAmb,uWall,uSkyC;uniform sampler2D tMir;uniform mat4 uMir;uniform float uMirK,uFine;
#ifdef ACTOR
uniform float uBlush;uniform vec3 uRim;
#endif
${NOISE}
float line(float x,float w){float f=abs(fract(x)-.5);return smoothstep(.5-w,.5,f);}
vec3 glyphs(vec2 u,vec3 c,float t){vec2 g=floor(u*vec2(26.,18.));float row=h11(g.y+floor(t*.7+g.y*.13)*7.);float on=step(g.x,row*24.)*step(.35,h21(g+floor(t*.5)));vec2 f=fract(u*vec2(26.,18.));return c*(on*step(.2,f.y)*step(.15,f.x)+.10+.06*sin(u.y*220.));}
void main(){
  vec3 N=normalize(vN),V=normalize(vV);if(!gl_FrontFacing)N=-N;float kind=floor(vM.x+.5),rough=vM.y,metal=vM.z,glowK=vM.w;vec3 col=vC;float h=0.;
  vec3 an=abs(N);vec2 uv=an.y>.6?vP.xz:an.x>.6?vP.zy:vP.xy;float gr=fbm3(vP*3.1),fine=n3(vP*38.);
  #ifdef ACTOR
  uv=vQ.xy;gr=fbm3(vQ*5.);fine=n3(vQ*60.);
  #endif
  vec3 emi=vec3(0.);
  if(kind<.5){col*=.88+.24*gr;h=fine*.10;rough=clamp(rough+(gr-.5)*.25,.05,1.);
    #ifndef ACTOR
    // Murs peints : enduit taloché, papier peint ou lés selon la salle, cimaise, suie en haut, humidité au pied.
    if(an.y<.5&&rough>.5&&(abs(vP.x)>uBox.x-.015||vP.z<.015-uBox.z)){vec2 w=vec2(an.x>.6?vP.z:vP.x,vP.y);float id=fract(dot(uWall,vec3(91.7,47.3,13.9))),px=length(fwidth(w)),see=clamp(1.4-px*28.,0.,1.),tr=n2(w*vec2(5.,3.)+n2(w*2.)*4.);h+=tr*.5+n2(w*17.)*.2;col*=.93+.14*tr;
      if(id<.34){vec2 q=w/vec2(.52,.74);q.x+=.5*mod(floor(q.y),2.);vec2 c=fract(q)-.5;c.x*=.72;float a=atan(c.x,c.y),l=length(c),pet=smoothstep(.02,-.02,l-.17-.10*cos(a*4.)*cos(a*2.)),core=smoothstep(.055,.035,l),ring=smoothstep(.016,.004,abs(l-.315+.03*cos(a*8.)));float m=max(max(pet-core,ring*.7),0.);col*=1.+see*(m*.34-.07);rough-=m*.28*see;h+=m*.5;}
      else if(id<.67){float b=fract(w.x/.46),st=smoothstep(.5+px,.5-px,abs(b-.5)*2.),ln=smoothstep(.012+px,.004,abs(abs(b-.5)*.46-.145));col*=1.+see*(st*.16-.08+ln*.22);rough-=st*.2;}
      else{vec2 q=vec2(w.x/1.32,(w.y-1.96)/1.46);vec2 c=abs(vec2(fract(q.x)-.5,q.y))*vec2(1.32,1.46),e=vec2(.56,.62)-c;float d=min(e.x,e.y),mo=smoothstep(.055,.04,abs(d-.02));h+=mo*sin(clamp((d-.02)/.05,-1.,1.)*3.14)*2.2*see;col*=1.+see*(.10*step(0.,d)+.18*mo*(e.x<e.y?sign(-(fract(q.x)-.5)):sign(-q.y)));}
      float rail=w.y-2.98;col*=1.-.5*smoothstep(.05+px,.0,abs(rail+.055))*see;if(abs(rail)<.035){col=mix(col,uWall*.55+.10,.75)*(.75+.5*smoothstep(-.03,.03,rail));h=0.;}
      float damp=smoothstep(.55,.0,w.y-.35*n2(vec2(w.x*1.9,3.))),soot=smoothstep(2.7,3.7,w.y+.5*n2(vec2(w.x*1.2,8.)));col*=1.-.30*damp-.34*soot;float cr=abs(n2(w*1.35+n2(w*4.)*.55)-.5);col*=1.-.32*see*smoothstep(.004+px*.6,.0,cr)*smoothstep(.70,.80,n2(w*.8+id*40.));}
    #endif
  }
  else if(kind<1.5){vec2 w=an.x>.6?vP.zy:an.y>.6?vP.xz:vP.xy;float rings=n2(vec2(w.x*2.2,w.y*26.)+gr*2.);col*=.72+.5*rings;h=rings*.35;rough+=(.5-rings)*.2;}
  else if(kind<2.5){float s=n2(uv*vec2(3.,90.));col*=.8+.35*s;float wear=smoothstep(.62,.8,gr);col=mix(col,col*vec3(.55,.42,.34),wear*.5);rough=clamp(rough+(s-.5)*.22+wear*.3,.08,1.);h=s*.12;}
  else if(kind<3.5){vec2 w=uv*WEAVE;float t=sin(w.x)*sin(w.y)*clamp(1.3-length(fwidth(w))*(WEAVE>1000.?1.:.55),0.,1.);
    #ifdef ACTOR
    vec2 wz=vQ.zy*WEAVE;t=mix(t,sin(wz.x)*sin(wz.y)*clamp(1.3-length(fwidth(wz))*(WEAVE>1000.?1.:.55),0.,1.),smoothstep(.35,.8,an.x));
    #endif
    float pli=n2(uv*vec2(7.,2.6));col*=.80+.10*t+.12*gr+.16*pli;h=t*.12+pli*.5;
    #ifdef ACTOR
    // Plis aux coudes, à la taille et aux genoux ; ombre entre les jambes et sous les bras ; ourlets.
    float jo=exp(-abs(vQ.y-1.12)*17.)*smoothstep(.13,.20,abs(vQ.x))+exp(-abs(vQ.y-.49)*13.)+.9*exp(-abs(vQ.y-.90)*15.)+.7*exp(-abs(vQ.y-1.09)*20.),fo=n2(vec2(vQ.y*44.+vQ.x*22.,vQ.z*16.+vQ.x*9.));h+=fo*jo*2.4;col*=1.-.34*min(jo,1.)*(1.-fo);
    col*=mix(1.,smoothstep(-.01,.075,abs(vQ.x)),.62*smoothstep(.88,.80,vQ.y));col*=1.-.4*smoothstep(.155,.135,abs(vQ.x))*smoothstep(.1,.17,abs(vQ.x))*step(1.1,vQ.y)*step(vQ.y,1.3)*step(vQ.z,.05);
    #endif
  }
  else if(kind<4.5){vec2 q=uv*vec2(3.3);float g=max(line(q.x,.03),line(q.y,.03));float v=h21(floor(q));col*=.86+.24*v;N=normalize(N+vec3(h21(floor(q)+7.)-.5,h21(floor(q)+13.)-.5,0.)*.035);col*=1.-.35*smoothstep(.55,.9,gr)*smoothstep(.75,.45,abs(fract(q.y)-.5)+.25);col=mix(col,col*.45,g);h=-g*.8;rough=mix(rough,.8,g);}
  else if(kind<5.5){float s=n3(vP*13.);col*=.72+.5*gr;float holes=smoothstep(.80,.86,s);col*=1.-.3*holes;float form=line(uv.x*.8,.012);col*=1.-.25*form;h=gr*.8-holes*.5;}
  else if(kind<6.5){vec2 q=an.x>.6?vP.zy:vP.xy;float v=h21(floor(vC.xy*50.));float mode=floor(v*4.);vec3 k=vC;if(mode<1.)emi=glyphs(fract(q*1.3),k,uTime);else if(mode<2.){float y=.5+.28*sin(q.x*9.+uTime*2.)*n2(vec2(q.x*4.+uTime,1.));emi=k*(smoothstep(.05,.0,abs(fract(q.y*1.4)-y))+.12+.12*line(q.x*6.,.04)+.12*line(q.y*6.,.04));}
    else if(mode<3.){float b=h21(vec2(floor(q.x*14.),floor(uTime*3.)));emi=k*(step(fract(q.y*1.4),b*.8)*step(.2,fract(q.x*14.))+.1);}else emi=mix(k,k.zxy,.5+.5*sin(q.y*3.+uTime*.6))*(.45+.35*n2(q*5.+uTime*.3));emi*=glowK*(.92+.08*sin(vP.y*190.));col=vec3(.01);}
  else if(kind<7.5){float f=.96+.04*sin(uTime*37.+vC.x*40.)*step(.93,n2(vec2(uTime*2.,vC.y*9.)));emi=vC*glowK*f*mix(.12,1.,uOn);}
  else if(kind<8.5){vec2 w=vP.xz;float a=n2(w*3.+uTime*.35),b=n2(w*6.3-uTime*.5);float c=pow(1.-abs(a-b)*1.6,9.);emi=vC*(.16+.5*c)*uOn;h=(a+b)*1.6;rough=.03;col=vC*.35;}
  else if(kind<9.5){float l=n3(vP*21.),m=n3(vP*9.+3.);col*=mix(vec3(.34,.42,.36),vec3(1.12,1.05,.8),smoothstep(.25,.75,l*.6+m*.4));h=l*1.6+gr*.4;}
  else if(kind<10.5){vec2 q=vP.xz*1.35,i=floor(q);float g=max(line(q.x,.035),line(q.y,.035));float t=floor(uTime*2.);float on=h21(i+t*3.7);vec3 k=mix(vec3(1.,.18,.5),mix(vec3(.1,.8,1.),vec3(1.,.65,.12),step(.66,h21(i+t))),step(.36,h21(i*3.+t)));emi=k*pow(on,3.)*(1.-g)*glowK*(.5+uBeat)*mix(1.,.45,uCalm);col=vec3(.04);h=-g*.5;}
  else if(kind<11.5){vec2 q=uv*vec2(4.2,9.);q.x+=step(1.,mod(q.y,2.))*.5;float g=max(line(q.x,.05),line(q.y,.1));float v=h21(floor(q));col*=.62+.6*v+.3*(gr-.5);col=mix(col,col.grb*.55+.02,step(.93,v)*.6);col=mix(col,vec3(.20,.185,.17)*(.6+.8*fine),g);h=(1.-g)*(1.1+.6*v)+gr*.5+fine*.35;float salt=smoothstep(.60,.80,fbm3(vP*1.3+4.))*smoothstep(1.7,.1,vP.y);col=mix(col,vec3(.34,.32,.30),salt*.35);col*=1.-.4*smoothstep(2.4,3.7,vP.y+gr*.6);}
  else if(kind<12.5){vec2 q=vP.xz*2.6;float d=abs(fract(q.x)-.5)+abs(fract(q.y)-.5);col*=mix(.62,1.18,smoothstep(.30,.36,d)*(1.-smoothstep(.62,.68,d)))*(.85+.3*fine);h=fine*.6;}
  else if(kind<13.5){if(mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<1.)discard;float f=pow(1.-abs(dot(N,V)),3.);emi=vC*(.05+f*.4+glowK*.8);}
  else if(kind<14.5){float f=n3(vec3(vP.x*7.,vP.y*5.-uTime*2.6,vP.z*7.));emi=mix(vec3(1.,.22,.03),vec3(1.,.82,.35),f)*glowK*(.6+.7*f);}
  else if(kind<15.5){float s=fbm3(vec3(vP.x*.35,vP.y*1.6+fbm3(vP*.3)*2.4,1.));float st=n3(vec3(vP.x*1.8,vP.y*2.4,2.));col*=.45+1.05*s;float stone=smoothstep(.55,.85,st)*(.6+.4*gr);col=mix(col,col*1.35+.006,stone);h=s*2.4+stone*1.2+gr*.5;}
  else if(kind<16.5){vec2 q=an.y>.6?vP.xz:uv.yx;float b=floor(q.y*5.2);float off=h11(b)*3.;float g=max(line(q.y*5.2,.03),line(q.x*.55+off,.006));float ring=n2(vec2(q.x*2.+off*9.,q.y*42.));col*=(.70+.42*h21(vec2(b,floor(q.x*.55+off))))*(.8+.35*ring);col=mix(col,col*.25,g);h=-g+ring*.15;rough=clamp(rough+(ring-.5)*.2,.1,1.);}
  else if(kind<17.5){col*=.97+.06*gr;
    #ifdef ACTOR
    col*=1.-.42*smoothstep(1.475,1.445,vQ.y)*step(1.38,vQ.y);col*=mix(vec3(1.),vec3(1.10,.86,.84),exp(-dot(vec2(abs(vQ.x)-.045,vQ.y-1.547),vec2(abs(vQ.x)-.045,vQ.y-1.547))*2600.)*step(0.,vQ.z));
    #endif
  }
  else if(kind<18.5){float ha=atan(vQ.x,vQ.z),hk=clamp(1.25-(length(dFdx(vQ.xz))+length(dFdy(vQ.xz)))/max(length(vQ.xz),.02)*36.,0.,1.),s=mix(.5,n2(vec2(ha*30.,vQ.y*2.6)),hk),lo=n2(vec2(ha*9.,vQ.y*1.7));col*=.68+.28*s+.24*lo;h=s*.12;}
  else if(kind<19.5){vec3 r=reflect(-V,N);emi=mix(uWall,uLC[0]*.05,.5+.5*r.y)*(.18+.35*smoothstep(-.2,.9,sin(uv.x*3.+uv.y*5.)))*uOn;}
  else if(kind<20.5){float s=n3(vP*9.);col*=.55+.9*gr;h=s*1.2+gr;}
  else if(kind>21.5){vec2 q=vec2(an.x>.6?vP.z:vP.x,vP.y);float x=q.x/.155,b=floor(x),e=abs(fract(x)-.5),gv=smoothstep(.40,.5,e);float ring=n2(vec2(q.x*46.+h11(b)*30.,q.y*2.6+h11(b+4.)*9.));col*=(.74+.40*h11(b+1.))*(.80+.34*ring);h=-gv*2.2+ring*.18;col=mix(col,col*.22,smoothstep(.44,.5,e));col*=1.-.35*smoothstep(.45,.05,q.y+.2*gr);rough=clamp(rough+(ring-.5)*.22,.1,1.);}
  else{float a=fbm3(vec3(vP.xy*1.6,uTime*.5)+vP.z),b=pow(1.-abs(a-.5)*2.,6.);emi=(vC*(.35+a)+vec3(.8,1.,1.)*b)*glowK*(.8+.2*sin(uTime*1.7));}
  #ifndef ACTOR
  // Arêtes polies par l'usage : là où la normale tourne vite, le bois et la peinture s'éclaircissent, le métal brille.
  if(kind<2.5||(kind>15.5&&kind<16.5)){float cv=length(fwidth(N))/max(length(fwidth(vP)),1e-4),w=smoothstep(26.,80.,cv)*(.35+.9*gr);if(kind>1.5&&kind<2.5){col=mix(col,vec3(.62,.58,.52),w*.55);rough=mix(rough,.24,w*.6);}else col=mix(col,col*1.7+.035,w*.6);}
  #endif
  vec3 dx=dFdx(vP),dy=dFdy(vP);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1);vec3 g3=sign(det)*(hx*r1+hy*r2);float fade=clamp(1.4-length(fwidth(vP))*24.,0.,1.);N=normalize(abs(det)*N-g3*.012*fade+N*1e-7);
  vec3 F0=mix(vec3(.04),col,metal),dif=col*(1.-metal*.8),sum=vec3(0.);float a2=max(rough*rough,.004);a2*=a2;float nv=max(dot(N,V),.02);
  float vis[3];vis[0]=vA.x;vis[1]=vA.y;vis[2]=vA.z;
  for(int i=0;i<3;i++){vec3 L=uL[i].xyz-vP;float d2=dot(L,L);L/=sqrt(d2);float nl=dot(N,L);
    #ifdef ACTOR
    float w=kind>16.5&&kind<17.5?.42:.22;float dl=clamp((nl+w)/(1.+w),0.,1.);
    #else
    float dl=kind>8.5&&kind<9.5?abs(nl)*.7+.3:max(nl,0.);
    #endif
    vec3 li=uLC[i]*vis[i]*uL[i].w/(.55+d2*.42);vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),q=nh*nh*(a2-1.)+1.;float D=a2/(3.1416*q*q),k=(rough+1.)*(rough+1.)*.125,G1=1./((nv*(1.-k)+k)*(max(nl,0.)*(1.-k)+k));vec3 F=F0+(1.-F0)*pow(1.-max(dot(H,V),0.),5.);
    if(kind>2.5&&kind<3.5)sum+=li*col*pow(1.-nv,3.)*.45*dl;sum+=li*(dif*dl+min(D*G1*.25,24.)*F*max(nl,0.));}
  float ao=vA.w;ao=mix(ao,ao*ao,.45);
  vec3 amb=uAmb*(.75+.35*N.y)+uLC[0]*uL[0].w*.030*(.65+.35*uWall/max(max(uWall.r,max(uWall.g,uWall.b)),.05));sum+=(dif+F0*.3)*amb*ao;
  // Reflet dans la boîte de la salle : murs, plafond et tache de lampe.
  if(rough<.62){vec3 R=reflect(-V,N),ir=1./(R+sign(R)*1e-4+1e-6),b=vec3(uBox.x,uBox.y,uBox.z),t1=(vec3(b.x,b.y,b.z)-vP)*ir,t2=(vec3(-b.x,0.,-b.z)-vP)*ir;vec3 tm=max(t1,t2);float t=min(tm.x,min(tm.y,tm.z));vec3 q=vP+R*max(t,0.);vec3 room=uWall*uLC[0]*uL[0].w*.22/(1.+.22*dot(q-uL[0].xyz,q-uL[0].xyz));
    for(int i=0;i<3;i++){vec3 l=uL[i].xyz-vP;float a=max(dot(normalize(l),R),0.);room+=uLC[i]*uL[i].w*pow(a,mix(260.,18.,rough))*.5*vis[i];}
    vec3 F=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);sum+=room*F*(1.-rough*.9)*ao*1.4;}
  #ifndef ACTOR
  // Sol ciré ou mouillé : la salle vue de dessous, brouillée par la matière. Le béton ne brille que par plaques.
  if(uMirK>0.&&vP.y<.06&&vN.y>.9&&(kind<.5||kind>1.5&&kind<2.5||kind>3.5&&kind<5.5||kind>15.5&&kind<16.5||kind>18.5&&kind<20.)){vec4 mq=uMir*vec4(vW,1.);vec2 mu=mq.xy/mq.w+N.xz*vec2(.05,.10);float wet=kind>4.5&&kind<5.5?smoothstep(.44,.60,fbm3(vec3(vP.xz*.75,4.))):1.;float mr=kind>4.5&&kind<5.5?mix(.7,.12,wet):min(rough,.6);
    vec3 mc=textureLod(tMir,mu,mr*4.5).rgb*.5+textureLod(tMir,mu+vec2(0.,.012*mr),mr*4.5+1.).rgb*.3+textureLod(tMir,mu-vec2(0.,.02*mr),mr*4.5+1.6).rgb*.2;sum+=min(mc,vec3(3.))*mix(vec3(1.),col*2.2+.25,.45)*(.26+.95*pow(1.-nv,2.2))*(1.-.7*mr)*mix(.12,1.,wet)*uMirK;}
  #endif
  sum*=mix(.05,1.,uOn);
  // Profondeur : le bord avant de la coupe s'assombrit, le fond baigne dans l'air de la salle.
  sum*=1.-.34*smoothstep(uBox.z-1.5,uBox.z+.1,vP.z)*DEEP;
  #ifdef ACTOR
  sum+=dif*(uLC[0]*uL[0].w*.05+vec3(.05,.045,.05))*(.45+.55*max(dot(N,normalize(vec3(-.35,.55,.8))),0.));sum+=uRim*pow(1.-nv,2.6)*(.35+.65*max(N.y,0.))*(col*.7+.12);if(kind>16.5&&kind<17.5)sum+=vec3(.5,.10,.12)*uBlush*col;
  #endif
  sum+=emi;
  // Air éclairé : la lumière que chaque lampe disperse entre la coupe et ce qu'on voit, intégrée le long du regard. Les objets proches découpent les halos.
  if(uFine>0.){float full=length(vV),s0=max(0.,V.z>.02?full-(uBox.z-vP.z)/V.z:0.),s1=max(full-s0,0.);vec3 ro=vP+V*s1,rd=-V,air=vec3(0.);for(int i=0;i<3;i++){vec3 q=ro-uL[i].xyz;float b=dot(rd,q),c=1./sqrt(max(dot(q,q)-b*b,.03));air+=uLC[i]*uL[i].w*c*(atan((s1+b)*c)-atan(b*c));}sum+=air*.0125*uFine*uOn;}
  sum*=1.+uPick*.28;sum+=uPick*vec3(.02,.012,.016);gl_FragColor=vec4(sum,1.);
}`;
const make = (defines, extra) => new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, defines, uniforms: { ...SHARED, ...extra }, side: T.DoubleSide });
// Une matière par salle ; toutes partagent le même programme.
export const roomMatter = lights => make({ ROOM: '1.', DEEP: '1.' }, lights);
export const actorMatter = lights => make({ ROOM: '1.', DEEP: '.5', ACTOR: '', WEAVE: '1500.' }, { ...lights, uHome: { value: new T.Vector3() }, uYaw: { value: 0 }, uBlush: { value: 0 }, uRim: { value: new T.Color(0.5, 0.42, 0.5) } });
