// Un volume meublé et éclairé : salle, appartement, décor extérieur ou morceau de dépôt.
import * as T from 'three';
import { geometryOf } from './mold.js';
import { roomMatter, lightSet, SHARED } from './matter.js';
import { H, D } from './plans.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const PIXELS = { value: 800 };
const HAZE_V = `attribute vec3 aC;attribute vec4 aK;uniform float uTime,uPx,uOn;varying vec3 vC;varying float vT;
void main(){vec3 p=position;float a=1.,s=aK.y;vT=aK.x;
  if(aK.x>.5&&aK.x<1.5){float u=fract(aK.w+uTime*.13*(.6+aK.z));p.y+=u*(.5+aK.z*1.6);p.x+=sin(u*5.+aK.w*30.)*.12*u*aK.y+(fract(aK.w*7.3)-.5)*aK.y*.9;p.z+=(fract(aK.w*3.7)-.5)*aK.y*.7;a=sin(u*3.1416);s*=.5+u*.9;}
  else if(aK.x>1.5){p.x+=sin(uTime*.2+aK.w*40.)*.35;p.y+=sin(uTime*.13+aK.w*70.)*.3;p.z+=cos(uTime*.17+aK.w*50.)*.3;a=.4+.6*sin(uTime*.6+aK.w*90.);}
  vC=aC*max(a,0.)*uOn;vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(s*uPx/-v.z,1.,700.);}`;
const HAZE_F = 'varying vec3 vC;varying float vT;void main(){float r=length(gl_PointCoord-.5)*2.;float a=vT<.5?pow(max(1.-r,0.),2.6):exp(-r*r*4.)-.018;if(a<=0.)discard;gl_FragColor=vec4(vC*a,1.);}';

export class Volume {
  constructor(scene, plan, wall = '#5a5450') {
    this.plan = plan; this.group = new T.Group(); this.group.position.set(plan.x, plan.y, 0); scene.add(this.group); this.lights = lightSet();
    this.lights.uBox.value.set(plan.w / 2, H, D / 2, 0); this.lights.uWall.value.set(wall); this.lights.uOn.value = 0; this.on = 0; this.want = 1; this.spots = []; this.spins = []; this.lamps = []; this.mat = roomMatter(this.lights); this.ready = false;
  }
  fill(d) {
    this.clear(); this.mesh = new T.Mesh(geometryOf(d), this.mat); this.group.add(this.mesh); this.spots = d.spots; this.lamps = d.lamps.filter(l => l.power);
    const { uL, uLC, uAmb } = this.lights, c = new T.Color(); uAmb.value.setRGB(0.02, 0.018, 0.026);
    this.lamps.slice(0, 3).forEach((l, i) => { uL.value[i].set(l.x, l.y, l.z, l.power * 0.42); uLC.value[i].setRGB(...l.color); uAmb.value.add(c.setRGB(...l.color).multiplyScalar(0.012 * l.power / (1 + 0.09 * this.plan.w))); });
    for (const s of d.spins) { const h = new T.Group(); h.position.set(s.x, s.y, s.z); h.add(new T.Mesh(geometryOf(s.data), this.mat)); this.group.add(h); this.spins.push({ h, axis: s.axis, speed: s.speed }); }
    this.haze(d); this.ready = true;
  }
  // Halos de lampes, vapeur et poussière : un seul nuage de points.
  haze(d) {
    const p = [], c = [], k = [], o = new T.Color();
    for (const l of this.lamps) { p.push(l.x, l.y, l.z); c.push(...l.color.map(v => v * Math.min(0.5, 0.034 * l.power + 0.03))); k.push(0, 1.5 + Math.min(2.6, l.power * 0.24), 0, Math.random()); }
    for (const q of d.puffs) for (let i = 0; i < q.n; i++) { o.set(q.color); p.push(q.x, q.y, q.z); c.push(o.r * 0.055, o.g * 0.055, o.b * 0.055); k.push(1, q.size * 1.7, q.rise, (i + Math.random()) / q.n); }
    for (let i = 0; i < 26 && this.lamps.length; i++) { const l = this.lamps[i % this.lamps.length]; p.push((Math.random() - 0.5) * this.plan.w * 0.9, 0.4 + Math.random() * 2.8, (Math.random() - 0.5) * 5); c.push(...l.color.map(v => v * 0.35)); k.push(2, 0.022 + 0.02 * Math.random(), 0.1, Math.random()); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aC', new T.Float32BufferAttribute(c, 3)); g.setAttribute('aK', new T.Float32BufferAttribute(k, 4));
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uTime: SHARED.uTime, uOn: this.lights.uOn, uPx: PIXELS }, vertexShader: HAZE_V, fragmentShader: HAZE_F });
    this.fog = new T.Points(g, m); this.fog.renderOrder = 4; this.fog.frustumCulled = false; this.group.add(this.fog);
  }
  // L'allumage hésite un instant, comme de vieux tubes.
  update(dt, t) {
    if (this.on !== this.want) this.on += clamp(this.want - this.on, -dt * 1.6, dt * 0.9); const f = this.on > 0.02 && this.on < 0.95 && Math.sin(t * 60 + this.plan.x * 9) < 0.2 ? 0.35 : 1;
    this.lights.uOn.value = this.on * f; if (this.fog) this.fog.visible = this.on > 0.3; for (const s of this.spins) s.h.rotation[s.axis] += dt * s.speed;
  }
  clear() {
    if (this.mesh) { this.mesh.geometry.dispose(); this.mesh.removeFromParent(); this.mesh = null; } for (const s of this.spins) { s.h.children[0].geometry.dispose(); s.h.removeFromParent(); } this.spins = [];
    if (this.fog) { this.fog.geometry.dispose(); this.fog.material.dispose(); this.fog.removeFromParent(); this.fog = null; } this.ready = false;
  }
  dispose() { this.clear(); this.mat.dispose(); this.group.removeFromParent(); }
}
