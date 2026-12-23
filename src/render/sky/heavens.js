// Tout ce qu'on voit au ciel hors des nuages : air, soleil, lune et ses phases, étoiles, Voie lactée, aurore, étoiles filantes, arc-en-ciel, halo de la ville,
// rideaux de pluie au loin et mur qui approche. dome() assemble le tout derrière et devant les nuages.
// ENV : version sans disques ni étoiles, pour la lumière et les reflets.
import { CODEC, SKY_UV } from './atmosphere.js';
import { NOISE } from '../glsl.js';

export const HEAVENS = /* glsl */`precision highp float;precision highp int;${CODEC}${NOISE}${SKY_UV}
uniform highp sampler3D tShape,tDetail;uniform sampler2D tMap,tSky;uniform mat3 uStarRot;
uniform float uTime,uNight,uMilky,uFlash,uPhase,uMoonOn,uCurtain,uWall,uWallTop,uCity,uAurora,uGenesis,uGenesisSize,uRoom,uRainbow,uSunOn;
uniform vec3 uSun,uSunTrue,uSunDisc,uMoonDir,uMoonColor,uWallColor,uHorizon,uZenith,uSunColor,uTintH,uTintZ,uCityColor,uGenesisDir,uRoomUp,uRoomSide,uBolt;uniform vec2 uWallDir;uniform vec4 uHaze,uMeteor,uMeteorB;
// Épaule douce : le halo du soleil monte sans brûler ni virer de teinte. Sous l'horizon, le vide s'assombrit.
vec3 air(vec3 d){vec3 c=UNPACK(texture2D(tSky,skyUv(d)).rgb)*mix(uTintH,uTintZ,pow(max(d.y,0.),.5));float m=max(c.r,max(c.g,c.b));return c/(1.+max(0.,m-.5)*.85)*mix(.4,1.,smoothstep(-.22,0.,d.y));}
vec3 stars(vec3 d){
  // Trois éclats d'étoiles posées sur un cube qui tourne avec le ciel. La taille suit les pixels : ni fourmillement, ni pavés.
  vec3 r=uStarRot*d,a=abs(r),s=vec3(0.);float side=a.y>a.x&&a.y>a.z?(r.y>0.?0.:1.):a.x>a.z?(r.x>0.?2.:3.):(r.z>0.?4.:5.);vec2 q=side<2.?r.xz/a.y:side<4.?r.zy/a.x:r.xy/a.z;float px=max(length(fwidth(d))*.62,.0004);
  for(int i=0;i<3;i++){float k=i==0?22.:i==1?58.:130.;vec2 g=q*k+side*37.,c=floor(g),f=fract(g)-.5;float h=h21(c+float(i)*31.);if(h<(i==0?.84:i==1?.80:.72))continue;vec2 o=(vec2(h21(c+3.),h21(c+9.))-.5)*.62;float m=h21(c+5.),l=length(f-o)/k;
    float size=max(px,.00062+(i==0?.00075*m*m:0.)),power=min(1.,pow(.00085/size,2.)*1.4);float tw=1.-(.12+.5*smoothstep(.55,.04,d.y))*(.5+.5*sin(uTime*(3.+m*7.)+h*900.)*sin(uTime*(1.7+m*3.)+h*400.));
    vec3 tone=mix(vec3(.62,.76,1.25),vec3(1.25,.86,.58),smoothstep(.15,.95,h21(c+12.)));s+=tone*smoothstep(size*1.5,size*.25,l)*power*tw*(i==0?1.1+3.4*pow(m,5.):i==1?.62+.5*m:.26);}
  // Voie lactée : nuées d'étoiles, bras sombres, cœur plus chaud.
  float b=dot(r,vec3(.5636,.3454,.7504));vec3 w=r*1.9;float n=textureLod(tShape,w*.33,0.).g*.6+textureLod(tShape,w*.9+.3,0.).b*.4,v=textureLod(tShape,w*.55+.61,0.).r;float mw=exp(-b*b*22.)*(.25+1.15*n*n),lane=smoothstep(.38,.72,v+exp(-b*b*240.)*.34)*exp(-b*b*70.);
  vec3 core=mix(vec3(.30,.36,.56),vec3(.60,.46,.36),exp(-pow(distance(r,normalize(vec3(-.55,-.2,.505))),2.)*2.2));return s*(1.+uMilky*.7)+core*mw*(1.-.82*lane)*(.05+uMilky*.42);
}
// Rideaux de l'aurore : nappes ondulantes, vertes en bas, roses en haut, rayées dans le sens du champ magnétique.
vec3 aurora(vec3 d){
  if(d.y<.03)return vec3(0.);vec3 s=vec3(0.);float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
  for(int i=0;i<18;i++){float k=(float(i)+j)/18.,t=(1.+k*.85)/(d.y+.09);vec2 p=d.xz*t*.42+vec2(uTime*.0045,uTime*.0016);vec4 m=textureLod(tMap,p*.13+vec2(0.,uTime*.0011),1.);vec2 w=p+(m.ra-.5)*2.3;
    float f=abs(fract(w.y*.42+w.x*.11)-.5)*2.,band=pow(1.-f,9.)*smoothstep(.3,.7,m.g+.15);float ray=textureLod(tShape,vec3(w.x*1.15+uTime*.012,w.y*.16,.3+uTime*.006),0.).r;
    s+=mix(mix(vec3(.10,1.,.42),vec3(.12,.85,.75),smoothstep(0.,.45,k)),vec3(1.,.20,.42),smoothstep(.4,1.,k))*band*(.35+1.5*ray*ray)*exp(-k*2.3);}
  return s*.34*smoothstep(.03,.2,d.y);
}
vec4 moon(vec3 d){
  float c=dot(d,uMoonDir);if(c<.97||uMoonOn<.003)return vec4(0.);vec3 r=normalize(cross(vec3(0.,1.,0.),uMoonDir)),u=cross(uMoonDir,r);vec2 p=vec2(dot(d,r),dot(d,u))/.0215;float l=length(p);
  vec3 n=vec3(p,sqrt(max(0.,1.-l*l)));vec3 sl=vec3(sin(uPhase),.1,cos(uPhase));float e=dot(n,normalize(sl)),lit=smoothstep(-.03,.10,e)*(.72+.28*max(e,0.));
  // Mers, cratères et rayons ; l'ombre longue du terminateur creuse le relief.
  float sea=smoothstep(.40,.62,fbm2(p*1.35+vec2(4.2,1.1))*.8+n2(p*.9+7.)*.25);vec3 q=n*vec3(5.,5.,5.);float cr=textureLod(tDetail,n.xyz*.42+.2,0.).r-textureLod(tDetail,n.xyz*.42+.2+normalize(vec3(sl.xy,.0001))*.012,0.).r;
  float ray=pow(max(0.,1.-length(p-vec2(.12,-.62))*1.3),2.)*(.5+.5*n2(vec2(atan(p.y+.62,p.x-.12)*9.,1.)));float disk=smoothstep(1.,1.-max(fwidth(l)*1.5,.004),l);
  vec3 face=vec3(1.,.97,.92)*(.98-.40*sea+.22*ray+cr*2.6*(1.-.6*max(e,0.)));vec3 ash=vec3(.018,.024,.04)*(1.-.5*sea);return vec4(uMoonOn*uMoonColor*((lit*face*2.1+ash)*disk+(1.-disk)*(.085*exp(-(l-1.)*1.25)+.02*exp(-(l-1.)*.28))*(.25+.75*sin(clamp(abs(uPhase)*.5,0.,1.57)))),disk);
}
float streak(vec3 d,vec4 m,vec4 b){if(m.w<=0.)return 0.;vec3 e=b.xyz-m.xyz;float k=clamp(dot(d-m.xyz,e)/dot(e,e),0.,1.),l=distance(d,m.xyz+e*k),head=b.w;float tail=smoothstep(head-.42,head,k)*step(k,head);return m.w*tail*tail*smoothstep(.0028,.0002,l)*3.2;}
vec3 bow(vec3 d){float a=degrees(acos(clamp(-dot(d,uSunTrue),-1.,1.)));vec3 c=vec3(0.);float x=(a-40.2)/2.4;if(x>-.6&&x<1.6)c=vec3(smoothstep(.35,.8,x)*smoothstep(1.25,.95,x),smoothstep(.1,.5,x)*smoothstep(1.,.6,x),smoothstep(-.3,.15,x)*smoothstep(.65,.25,x));
  float y=(a-50.)/3.4;if(y>-.4&&y<1.4)c+=.32*vec3(smoothstep(.6,.1,y)*smoothstep(-.35,0.,y),smoothstep(.1,.45,y)*smoothstep(.95,.5,y),smoothstep(.45,.85,y)*smoothstep(1.35,1.,y));return c+.05*smoothstep(41.,34.,a);}
// p : nuages (couleur déjà pondérée, transmittance).
vec3 dome(vec3 d,vec4 p){
  float az=atan(d.x,-d.z),up=max(d.y,0.);vec3 room=mix(uRoomSide,uRoomUp,smoothstep(.1,.8,up));if(uRoom>.999)return room;
  vec3 c=air(d);c+=uCityColor*uCity*exp(-up*7.5)*(.65+.35*n2(vec2(az*3.,1.)));float gen=uGenesis*exp(-pow(length(d.xz-uGenesisDir.xz*.92)/max(uGenesisSize,.05),2.)*2.);c+=vec3(.42,.16,.95)*gen*.22*(1.-up*.6);
  #ifndef ENV
  vec4 m=moon(d);if(p.a>.004){if(uNight>.004)c+=stars(d)*uNight*smoothstep(.0,.22,d.y)*(1.-m.a);c+=m.rgb;
    if(uSunOn>.003){float s=dot(d,uSunTrue),r=acos(clamp(s,-1.,1.))/.0088;c+=uSunDisc*uSunOn*(smoothstep(1.,.93,r)*(1.-.45*(1.-sqrt(max(0.,1.-r*r))))*16.+.30*exp(-max(r-1.,0.)*.42)+.05*exp(-max(r-1.,0.)*.09));}
    c+=vec3(.8,.92,1.2)*streak(d,uMeteor,uMeteorB);}
  #endif
  if(uAurora>.01)c+=aurora(d)*uAurora;
  if(uRainbow>.005)c+=bow(d)*uRainbow*(.25+dot(c,vec3(.33)))*smoothstep(-.02,.1,d.y);
  c=c*p.a+p.rgb;c+=uFlash*vec3(.62,.74,1.2)*(.02+.13*(1.-p.a))*(.35+1.6*exp(-distance(d,normalize(uBolt))*5.));
  // Rideaux de pluie ou de neige au loin, penchés par le vent, sous la base des nuages.
  if(uCurtain>.01){float lean=az+d.y*.55,r=textureLod(tMap,vec2(lean*.16+uTime*.0006,.31),0.).r*.7+textureLod(tMap,vec2(lean*.47-uTime*.001,.73),0.).b*.3,f=n2(vec2(lean*26.,d.y*1.3+uTime*.18))*.6+n2(vec2(lean*61.,d.y*2.+uTime*.3))*.4;float a=uCurtain*smoothstep(.36,.02,d.y)*smoothstep(.28,.72,r)*(.80+.20*f);c=mix(c,(uHorizon*.62+uZenith*.55)*(1.+uFlash*2.),a*.82);}
  // Mur qui avance : bourgeons éclairés par l'astre, crête déchirée, pied dans l'ombre.
  if(uWall>.001){float k=dot(normalize(d.xz+1e-5),uWallDir),h=uWallTop*smoothstep(-.45,.6,k);if(d.y<h*1.7+.05){vec2 q=vec2(az*1.5,d.y*3.1/max(.35+h*1.6,.2));float t=uTime*.012;vec3 v=vec3(q.x*.42,q.y*.42-t,t*.6);vec4 s=textureLod(tShape,v,0.),s2=textureLod(tShape,v*2.7+vec3(0.,-t,.2),0.);float n=s.g*.55+s2.g*.30+textureLod(tDetail,v*5.,0.).r*.15;
    vec4 l=textureLod(tShape,v+vec3(uSun.x*.05,.045,.02),0.);float relief=clamp((s.g-l.g)*2.6+.5,0.,1.);float top=h*(.58+.85*n),a=smoothstep(top,top-.028-h*.10,d.y)*uWall;
    vec3 w=uWallColor*(.35+1.35*relief*smoothstep(-.1,.9,d.y/max(top,.02))+.35*n)*(.62+.38*smoothstep(0.,max(h,.01),d.y))+uSunColor*.11*pow(max(dot(d,uSun),0.),4.)*smoothstep(top-.09,top,d.y);c=mix(c,w*(1.+uFlash*2.5),a);}}
  // La brume épaisse avale aussi le ciel.
  c=mix(c,uHaze.rgb*(1.+uFlash*1.5),1.-exp(-uHaze.a/(max(d.y,0.)+.05)));return mix(c,room,uRoom);
}`;
