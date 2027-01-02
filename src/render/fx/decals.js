// Traces au sol persistantes : sang, suie encore rouge, givre, acide, fissure, impact, brûlure vitrifiée, flaque.
import * as T from 'three';
import { G, FOG } from '../env.js';
import { NOISE } from '../glsl.js';

export const STAIN = { blood: 0, soot: 1, frost: 2, acid: 3, crack: 4, hole: 5, glassed: 6, wet: 7, ichor: 8, gerbe: 9 };
export class Decals {
  constructor(scene, quality) {
    this.max = [110, 220, 360][quality]; this.n = 0; const g = this.g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)); this.arr = ['aPos', 'aCol', 'aInfo'].map(n => { const a = new T.InstancedBufferAttribute(new Float32Array(this.max * 4), 4); g.setAttribute(n, a); return a; }); g.instanceCount = 0;
    this.mesh = new T.Mesh(g, new T.ShaderMaterial({ uniforms: G, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
      vertexShader: 'attribute vec4 aPos,aCol,aInfo;varying vec2 q;varying vec4 c,i;varying vec3 w;void main(){q=position.xz*2.;c=aCol;i=aInfo;float a=aInfo.y;mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a));vec2 p=m*position.xz*aPos.w;w=vec3(aPos.x+p.x,aPos.y,aPos.z+p.y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      fragmentShader: `varying vec2 q;varying vec4 c,i;varying vec3 w;uniform float uTime;${NOISE}${FOG}
      void main(){float k=i.x,n=fbm2(q*2.6+i.y*7.),l=length(q),r=l+n*.95-.42,a,g=0.;vec3 col=c.rgb*(.7+.5*n),v=normalize(cameraPosition-w);float f=pow(1.-max(v.y,0.),4.),age=uTime-i.z;
      if(k>8.5){float u01=q.x*.5+.5;a=0.;for(int j=0;j<3;j++){float o=float(j);vec2 g=vec2(q.x*(2.2+o*1.7),q.y*(4.+o*3.1))+vec2(i.y*3.+o*7.3,o*2.1),id=floor(g);float h=h21(id+i.y),e=length((fract(g)-.5-vec2(0.,(h-.5)*.4))*vec2(1.05,2.1-u01*.9));a=max(a,smoothstep(.1+.36*h,.02+.3*h,e)*step(.38+u01*.22,h));}
        a*=smoothstep(.16+.62*u01,.06+.4*u01,abs(q.y)+(n-.5)*.22)*smoothstep(1.,.7,abs(q.x));g=a*(.3+.7*exp(-age*.08));}
      else if(k<.5||k>7.5){a=smoothstep(.62,.5,r);float dr=step(.93,h21(floor(q*13.+i.y*9.)))*smoothstep(1.,.7,l);a=max(a,dr*.8);g=smoothstep(.6,.2,r)*(.35+.65*exp(-age*.08));}
      else if(k<1.5){a=smoothstep(1.,.15,l+n*.7-.25);float rays=pow(abs(sin(atan(q.y,q.x)*9.+n*5.)),3.)*smoothstep(1.,.4,l)*.5;a=max(a,rays);float hot=smoothstep(.5,.1,l+n*.5)*exp(-age*.7)*step(.45,n2(q*9.+i.y));col+=vec3(2.4,.45,.05)*hot;}
      else if(k<2.5){float cr=abs(fbm2(q*4.+i.y*3.)-.45);a=smoothstep(1.,.35,l+n*.5-.1)*(.45+smoothstep(.06,.0,cr)*.55);g=.5;}
      else if(k<3.5){a=smoothstep(.7,.55,r);float b=smoothstep(.22,.12,length(fract(q*5.+i.y)-.5))*step(.7,h21(floor(q*5.+i.y)+floor(uTime*2.)));col*=1.+b*1.4;col+=c.rgb*smoothstep(.45,.62,r)*.8;g=.6;}
      else if(k<4.5){float an=atan(q.y,q.x),s=abs(fract(an*1.115+n*.35)-.5)*l;float cr=smoothstep(.05,.012,s*(1.+l))+smoothstep(.03,.0,abs(l-.45-n*.25))*.7;a=cr*smoothstep(1.,.5,l)+smoothstep(.35,.05,l+n*.3)*.8;}
      else if(k<5.5){a=smoothstep(.5,.25,l)+smoothstep(.9,.2,l+n*.5)*.35;col*=smoothstep(.0,.5,l)+.2;}
      else if(k<6.5){a=smoothstep(1.,.4,l+n*.5-.1);float cr=smoothstep(.05,.0,abs(fbm2(q*3.+i.y)-.46));col+=vec3(3.,.9,.35)*cr*exp(-age*.22);g=.9;}
      else{a=smoothstep(.72,.5,r)*.6;g=1.2;}
      a*=c.a;if(a<.01)discard;gl_FragColor=vec4(airFog(col+uFogSun*f*.3*g+uFogTint*g*.12,w,cameraPosition),min(a,1.));}` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 2; scene.add(this.mesh);
  }
  // yaw : sens de la trace, pour une gerbe couchée dans la direction du tir.
  add(kind, x, y, z, size, color, alpha = 0.9, yaw = Math.random() * 6.28) { const i = this.n++ % this.max, [P, C, I] = this.arr; P.setXYZW(i, x, y + 0.015 + (i % 40) * 0.0004, z, size); C.setXYZW(i, color[0], color[1], color[2], alpha); I.setXYZW(i, STAIN[kind] ?? 0, yaw, G.uTime.value, 0); for (const a of this.arr) a.needsUpdate = true; this.g.instanceCount = Math.min(this.n, this.max); }
  // L'option de violence règle le sang à la source ; la suie, le givre et l'acide restent toujours visibles.
  set visible(v) { this.mesh.visible = true; }
  get visible() { return this.mesh.visible; }
  clear() { this.n = 0; this.g.instanceCount = 0; }
  dispose() { this.mesh.removeFromParent(); this.g.dispose(); this.mesh.material.dispose(); }
}
