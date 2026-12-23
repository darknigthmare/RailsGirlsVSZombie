// Coques d'énergie : boucliers, dômes, sphères de gravité. Un seul shader, un motif par genre.
import * as T from 'three';
import { G } from '../env.js';
import { NOISE } from '../glsl.js';

// genre : [couleur, motif]. Motifs : 0 hexagones, 1 nappe, 2 givre, 3 arcs, 4 halo doré, 5 trou noir, 6 onde sonore, 7 bulle de savon.
export const SHELLS = { shield: [[0.5, 1.2, 2.6], 0], guard: [[2.2, 1.6, 0.6], 4], frost: [[0.7, 1.7, 2.4], 2], electric: [[0.9, 1.7, 3.4], 3], plasma: [[2.6, 1.2, 0.5], 1], heal: [[0.6, 2.2, 1.0], 1], gravity: [[0.6, 0.8, 1.3], 5], sonic: [[0.5, 1.9, 2.2], 6], toxic: [[0.8, 1.9, 0.3], 1], fire: [[3, 0.9, 0.2], 1], bubble: [[1.4, 1.5, 1.7], 7], omega: [[1.6, 1.9, 2.8], 0], genesis: [[1.3, 0.7, 2.6], 1], red: [[2.6, 0.35, 0.4], 0], smoke: [[0.6, 0.65, 0.75], 1] };
export function shell(kind = 'shield') {
  const [c, k] = SHELLS[kind] ?? SHELLS.shield;
  return new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uTime: G.uTime, uC: { value: new T.Color(...c) }, uA: { value: 1 }, uK: { value: k }, uHit: { value: new T.Vector4(0, 1, 0, 0) } },
    vertexShader: 'varying vec3 p,n,v;void main(){p=position;n=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);v=-m.xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec3 p,n,v;uniform float uTime,uA,uK;uniform vec3 uC;uniform vec4 uHit;${NOISE}
    float hexa(vec2 u){u*=vec2(1.,1.155);u.x+=.5*mod(floor(u.y),2.);vec2 f=abs(fract(u)-.5);return smoothstep(.36,.47,max(f.x*.87+f.y*.5,f.y));}
    void main(){vec3 d=normalize(p);float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.4);vec2 u=vec2(atan(d.z,d.x)*2.546,d.y*3.6);float g=0.;
    if(uK<.5)g=hexa(u*2.)*(.16+.4*step(.7,sin(uTime*1.5+floor(u.x*2.)*2.1+floor(u.y*2.)*3.7)));
    else if(uK<1.5)g=.42*smoothstep(.35,.8,fbm3(d*2.6+vec3(0.,-uTime*.6,uTime*.2)));
    else if(uK<2.5){float c=n3(d*7.);g=.5*smoothstep(.1,.0,abs(c-.5))+.18*step(.7,n3(d*22.));}
    else if(uK<3.5){float s=fbm3(d*3.+uTime*vec3(1.1,.4,-.8));g=1.6*smoothstep(.035,.0,abs(s-.47));}
    else if(uK<4.5)g=.35*step(.9,fract(d.y*5.-uTime*.5))+.3*pow(abs(cos(u.x*1.57)),18.);
    else if(uK<5.5)g=.5*smoothstep(.2,.0,abs(fract(d.y*4.+u.x*.4-uTime*1.4)-.5));
    else if(uK<6.5)g=.9*smoothstep(.12,.0,abs(fract(length(d.xz)*5.-uTime*3.)-.5));
    else{g=.12;gl_FragColor=vec4((.5+.5*cos(vec3(0.,2.1,4.2)+f*7.+d.y*4.+uTime))*(f*1.6+.05)*uA,1.);return;}
    float h=uHit.w>0.?smoothstep(.25,.0,abs(distance(d,normalize(uHit.xyz))-(1.-uHit.w)*1.3))*uHit.w*3.:0.;
    gl_FragColor=vec4(uC*(f*1.1+g+h)*uA,1.);}` });
}
