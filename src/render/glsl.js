export const NOISE = /* glsl */`
float h11(float p){p=fract(p*.1031);p*=p+33.33;return fract(p*(p+p));}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+1.),f.x),f.y),f.z);}
float fbm2(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float fbm3(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}
`;

// Filet de lumière que l'eau renvoie : sur son fond (water.js), sur les murs et les plafonds proches (env.js).
export const CAUSTIC = /* glsl */`
// Filet franc, mailles claires et creux noirs, pour les murs et les plafonds : lisible à quinze mètres, huit sinus, aucune boucle.
float causticNet(vec2 p,float t){vec2 a=p+vec2(.35*sin(p.y*1.7+t)+.2*sin(p.y*3.1-t*1.3),.35*sin(p.x*1.5-t*.9)+.2*sin(p.x*2.9+t*1.1));
  vec2 v=1.-abs(sin(a*vec2(1.9,2.1)+.9*sin(a.yx*vec2(1.3,1.6)+t*vec2(.6,-.5))));vec2 q=v*v*v;q*=q;return q.x*.7+q.y*.7+v.x*v.x*v.y*v.y*.9;}
float caustic(vec2 p,float t){p=mod(p*1.15,6.28318)-250.;vec2 i=p;float c=1.,k=.0055;for(int n=0;n<4;n++){float s=t*(1.-3.5/float(n+2));i=p+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));c+=1./length(vec2(p.x/(sin(i.x+s)/k),p.y/(cos(i.y+s)/k)));}c=1.17-pow(c/4.,1.4);return min(pow(abs(c),8.),4.);}`;
