// Tourelle sur rail, trois armes et générateurs.
import * as T from 'three';
import { G, pbr, glow } from './env.js';
import { Kit } from './kit.js';
import { SLOTS } from '../sim/siege.js';

const obj = { space: 'object', scale: 3.2, bump: 0.005, grime: 0.55, vary: 0.35 };
export class Turret {
  constructor(scene) {
    this.root = new T.Group(); scene.add(this.root); this.gun = new T.Group(); this.gun.position.set(0, 1.62, -0.1); this.root.add(this.gun); this.recoil = 0; this.spin = 0; this.heat = { value: 0 };
    const armor = this.armor = pbr({ color: 0x59604e, roughness: 0.5, metalness: 0.55 }, { ...obj, color: 'float chip=smoothstep(.66,.7,fbm3(vO*5.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.32,.31),chip);', key: 'armor' });
    const steel = this.steel = pbr({ color: 0x7c8087, roughness: 0.32, metalness: 0.95 }, obj), dark = this.dark = pbr({ color: 0x1f2126, roughness: 0.48, metalness: 0.7 }, obj);
    const pink = pbr({ color: 0xc2557f, roughness: 0.42, metalness: 0.3 }, obj), haz = pbr({ color: 0xffffff, roughness: 0.55 }, { ...obj, color: 'diffuseColor.rgb=mix(vec3(.025),vec3(.72,.4,.02),step(.5,fract((vO.x+vO.y)*3.4)));', key: 'hzo' });
    this.hot = pbr({ color: 0x53565c, roughness: 0.35, metalness: 0.95 }, { ...obj, uniforms: { uHeat: this.heat }, pars: 'uniform float uHeat;', emissive: 'float hh=uHeat*smoothstep(-.7,-1.75,vO.z);totalEmissiveRadiance+=vec3(3.6,.55,.08)*pow(hh,2.4);', key: 'hot' });
    const k = new Kit();
    k.box(armor, 2.5, 0.2, 2.0, 0, 0.62, 0.15, 0, 0, 0, 0.05); k.box(dark, 2.3, 0.22, 1.5, 0, 0.44, 0.1);
    for (const x of [-0.85, 0.85]) for (const z of [-0.72, 0.72]) { k.rod(steel, 0.25, 0.09, x, 0.5, z, Math.PI / 2, 0, 0, 0.25, 28); k.rod(steel, 0.3, 0.03, x, 0.5, z * 0.93, Math.PI / 2, 0, 0, 0.3, 28); k.rod(dark, 0.08, 0.14, x, 0.5, z * 1.02, Math.PI / 2); k.box(dark, 0.34, 0.24, 0.12, x, 0.6, z * 1.12); }
    // Tôles avant inclinées, garde-corps, caisses, câbles.
    for (const s of [-1, 1]) {
      k.box(armor, 0.82, 0.8, 0.055, s * 0.86, 1.05, -0.86, -0.22, s * -0.16, 0, 0.02); k.box(haz, 0.82, 0.1, 0.062, s * 0.86, 0.72, -0.8, -0.22, s * -0.16, 0);
      for (let i = 0; i < 4; i++) k.add(new T.SphereGeometry(0.018, 8, 5), steel, s * (0.55 + i * 0.2), 1.38, -0.96 + i * 0.032 );
      k.rod(steel, 0.022, 0.62, s * 1.18, 1.03, 0.95); k.rod(steel, 0.022, 0.62, s * 1.18, 1.03, 0.1); k.rod(steel, 0.022, 0.9, s * 1.18, 1.33, 0.52, Math.PI / 2); k.rod(steel, 0.016, 0.85, s * 1.18, 1.05, 0.52, Math.PI / 2);
      k.box(dark, 0.18, 0.18, 0.12, s * 1.14, 1.42, -0.72); k.add(new T.CircleGeometry(0.066, 20), glow(0xffe1b8, 5), s * 1.14, 1.42, -0.785, 0, Math.PI, 0);
    }
    k.box(pink, 0.36, 0.3, 0.6, -0.98, 0.88, 0.45, 0, 0, 0, 0.03); k.box(dark, 0.38, 0.05, 0.62, -0.98, 0.95, 0.45); k.box(armor, 0.32, 0.36, 0.5, 0.98, 0.9, 0.5, 0, 0.06, 0, 0.03); k.box(dark, 0.2, 0.12, 0.2, 0.98, 1.13, 0.5);
    k.rod(dark, 0.24, 0.12, 0, 0.78, -0.12, 0, 0, 0, 0.21, 28); k.rod(steel, 0.105, 0.72, 0, 1.13, -0.12, 0, 0, 0, 0.09, 20);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.rod(steel, 0.016, 0.03, Math.cos(a) * 0.2, 0.85, -0.12 + Math.sin(a) * 0.2, 0, 0, 0, 0.016, 6); }
    k.tube(dark, [[0.3, 0.74, 0.3], [0.45, 0.8, 0], [0.25, 1.1, -0.1], [0.12, 1.4, -0.05]], 0.022); k.tube(pink, [[-0.3, 0.74, 0.35], [-0.42, 0.79, 0.05], [-0.2, 1.05, -0.08], [-0.1, 1.38, -0.02]], 0.016);
    for (let i = 0; i < 9; i++) k.box(dark, 1.5, 0.012, 0.03, 0, 0.726, 0.15 + i * 0.1);
    k.build(this.root); this.weapons = {};
    this.lamp = new T.SpotLight(0xffe2bd, 210, 46, 0.42, 0.75, 1.45); this.lamp.position.set(0, 1.9, -0.9); this.root.add(this.lamp, this.lamp.target); this.lamp.target.position.set(0, 0.6, -18);
  }
  weapon(id) {
    if (this.current) this.gun.remove(this.weapons[this.current].g); this.current = id;
    if (!this.weapons[id]) this.weapons[id] = this.create(id); this.gun.add(this.weapons[id].g);
  }
  create(id) {
    const g = new T.Group(), k = new Kit(), { steel, dark, armor, hot } = this, R = Math.PI / 2; let rotor = null, muzzle = -1.8;
    k.box(dark, 0.3, 0.12, 0.32, 0, -0.13, -0.02); for (const s of [-1, 1]) { k.box(steel, 0.03, 0.26, 0.2, s * 0.17, -0.02, -0.04); k.rod(dark, 0.045, 0.03, s * 0.19, 0.03, -0.04, 0, 0, R); }
    // Poignées arrière.
    for (const s of [-1, 1]) { k.rod(dark, 0.02, 0.2, s * 0.215, -0.19, 0.5, 0.25, 0, 0, 0.02); k.tube(steel, [[s * 0.07, -0.02, 0.36], [s * 0.18, -0.02, 0.44], [s * 0.215, -0.08, 0.49]], 0.014, 10); }
    if (id === 'W001') {
      k.box(armor, 0.19, 0.2, 0.85, 0, 0.03, -0.05, 0, 0, 0, 0.025); k.box(dark, 0.17, 0.06, 0.56, 0, 0.155, -0.05); k.box(steel, 0.05, 0.05, 0.3, 0.11, 0.05, 0.1); k.rod(hot, 0.034, 1.35, 0, 0.05, -1.12, R, 0, 0, 0.03, 18); k.rod(dark, 0.021, 0.9, 0, -0.03, -0.9, R);
      for (let i = 0; i < 11; i++) k.rod(steel, 0.057, 0.014, 0, 0.05, -0.56 - i * 0.052, R, 0, 0, 0.057, 18); k.rod(dark, 0.047, 0.17, 0, 0.05, -1.82, R, 0, 0, 0.041, 14); for (let i = 0; i < 4; i++) k.box(steel, 0.1, 0.014, 0.012, 0, 0.05, -1.77 - i * 0.034);
      k.box(armor, 0.24, 0.26, 0.34, -0.27, -0.12, -0.12, 0, 0, 0, 0.02); const brass = pbr({ color: 0xb98638, roughness: 0.28, metalness: 1 }, obj); for (let i = 0; i < 13; i++) { const q = i / 12, a = q * 2.1; k.rod(brass, 0.011, 0.125, -0.27 + 0.18 * q, 0.03 + Math.sin(a) * 0.07, -0.12, R, 0, 0, 0.009, 8); }
      k.rod(steel, 0.008, 0.13, 0, 0.23, 0.12, 0, 0, 0, 0.008, 6); k.add(new T.TorusGeometry(0.03, 0.004, 6, 20), steel, 0, 0.29, 0.12); k.rod(steel, 0.006, 0.09, 0, 0.13, -1.62); k.tube(dark, [[-0.06, 0.18, -0.25], [0, 0.26, -0.2], [0, 0.26, 0], [0.0, 0.19, 0.03]], 0.013, 12); muzzle = -1.95;
    } else if (id === 'W009') {
      k.rod(armor, 0.17, 0.5, 0, 0.03, 0.02, R, 0, 0, 0.17, 24); k.rod(dark, 0.185, 0.07, 0, 0.03, -0.24, R, 0, 0, 0.185, 24); k.rod(steel, 0.1, 0.16, 0, 0.03, 0.33, R, 0, 0, 0.13, 20); k.box(dark, 0.17, 0.17, 0.32, 0.2, -0.05, 0.05); k.rod(armor, 0.2, 0.3, -0.4, -0.15, 0.05, R, 0, 0, 0.2, 26);
      for (let i = 0; i < 12; i++) k.box(steel, 0.095, 0.02, 0.05, -0.2 + i * 0.002, -0.17 + i * 0.016, -0.03 - i * 0.002, 0, 0, 0.7);
      rotor = new T.Group(); rotor.position.set(0, 0.03, 0); const r = new Kit(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; r.rod(hot, 0.027, 1.55, Math.cos(a) * 0.092, Math.sin(a) * 0.092, -1.05, R, 0, 0, 0.027, 14); }
      for (const z of [-0.42, -0.95, -1.5]) r.rod(steel, 0.135, 0.045, 0, 0, z, R, 0, 0, 0.135, 26); r.rod(dark, 0.03, 1.3, 0, 0, -1, R); r.build(rotor); g.add(rotor); muzzle = -1.88;
    } else {
      const ice = glow(0x6fd8ff, 3.2); k.box(armor, 0.3, 0.3, 0.75, 0, 0.03, 0, 0, 0, 0, 0.05); k.rod(hot, 0.1, 1.05, 0, 0.04, -0.85, R, 0, 0, 0.13, 26); k.rod(dark, 0.17, 0.22, 0, 0.04, -1.42, R, 0, 0, 0.12, 26); k.rod(ice, 0.075, 0.02, 0, 0.04, -1.535, R, 0, 0, 0.075, 22);
      for (let i = 0; i < 5; i++) k.add(new T.TorusGeometry(0.135, 0.016, 8, 30), i % 2 ? steel : ice, 0, 0.04, -0.5 - i * 0.16);
      for (const s of [-1, 1]) { k.add(new T.CapsuleGeometry(0.1, 0.5, 6, 18), steel, s * 0.27, 0.08, 0.02, R); k.rod(ice, 0.103, 0.09, s * 0.27, 0.08, 0.06, R, 0, 0, 0.103, 22); k.tube(dark, [[s * 0.27, 0.08, -0.32], [s * 0.25, 0.14, -0.5], [s * 0.12, 0.13, -0.62]], 0.018, 12); } muzzle = -1.6;
    }
    k.build(g); return { g, rotor, muzzle };
  }
  get muzzle() { this.gun.updateWorldMatrix(true, false); return new T.Vector3(0, 0.04, this.weapons[this.current].muzzle).applyMatrix4(this.gun.matrixWorld); }
  update(dt, x, aim, firing, heat, shot) {
    this.root.position.x = x; const w = this.weapons[this.current]; if (shot) this.recoil = Math.min(1, this.recoil + 0.7); this.recoil *= Math.exp(-dt * 18);
    this.spin += ((firing ? 32 : 0) - this.spin) * Math.min(1, dt * (firing ? 7 : 2.4)); if (w.rotor) w.rotor.rotation.z += this.spin * dt; w.g.position.z = this.recoil * 0.07; this.heat.value = heat;
    if (aim) { const o = new T.Vector3(x, 1.62, -0.1), yaw = Math.atan2(-(aim.x - o.x), -(aim.z - o.z)), pitch = Math.atan2(aim.y - o.y, Math.hypot(aim.x - o.x, aim.z - o.z)), q = Math.min(1, dt * 24); this.gun.rotation.order = 'YXZ'; this.gun.rotation.y += (yaw - this.gun.rotation.y) * q; this.gun.rotation.x += (pitch - this.gun.rotation.x) * q; this.lamp.target.position.set((aim.x - x) * 0.8, 0.6, Math.min(-8, aim.z)); }
  }
}

const TINT = { GEN01: 0x4dffb8, GEN02: 0x8fd0ff, GEN04: 0xffb347, GEN05: 0x7fb4ff, GEN06: 0xc6ff7a };
export class Generators {
  constructor(scene, fx) {
    this.scene = scene; this.fx = fx; this.items = new Map(); this.shared = { steel: pbr({ color: 0x757a80, roughness: 0.4, metalness: 0.9 }, obj), dark: pbr({ color: 0x24262b, roughness: 0.5, metalness: 0.6 }, obj), armor: pbr({ color: 0x5c6a5f, roughness: 0.55, metalness: 0.45 }, { ...obj, color: 'float chip=smoothstep(.64,.68,fbm3(vO*4.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.33,.3),chip);', key: 'gen' }) };
    this.lights = SLOTS.slice(0, 5).map(() => { const l = new T.PointLight(0x4dffb8, 0, 9, 1.8); scene.add(l); return l; });
  }
  create(g) {
    const group = new T.Group(), { steel, dark, armor } = this.shared, k = new Kit(), big = g.id === 'GEN02' ? 1.2 : 1, tall = g.id === 'GEN04' ? 1.2 : 1;
    k.box(dark, 1.75, 0.16, 1.55, 0, 0.09, 0, 0, 0, 0, 0.04); k.rod(armor, 0.72, 0.32, 0, 0.32, 0, 0, 0, 0, 0.62, 8); k.rod(armor, 0.5, 0.22, 0, 1.62 * tall, 0, 0, 0, 0, 0.36, 8); k.rod(steel, 0.2, 0.16, 0, 1.78 * tall, 0, 0, 0, 0, 0.12, 16);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a); k.box(armor, 0.17 * big, 1.18 * tall, 0.2, c * 0.58, 1.0 * tall, s * 0.58, 0, -a, 0, 0.03); k.rod(steel, 0.028, 1.15 * tall, c * 0.47, 1.0 * tall, s * 0.47); k.box(dark, 0.3, 0.2, 0.3, c * 0.88, 0.2, s * 0.8, 0, -a, 0); k.tube(dark, [[c * 0.6, 0.3, s * 0.6], [c * 0.98, 0.42, s * 0.7], [c * 1.08, 0.08, s * 0.9]], 0.04, 12); }
    if (g.id === 'GEN02') for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) k.box(armor, 0.95, 0.85, 0.09, Math.sin(a) * 0.82, 0.62, Math.cos(a) * 0.82, -0.12, a, 0, 0.03);
    if (g.id === 'GEN05') k.add(new T.SphereGeometry(0.3, 20, 10, 0, 6.3, 0, 1.6), steel, 0, 1.8, 0, Math.PI, 0, 0);
    if (g.id === 'GEN06') for (const s of [-1, 1]) k.tube(steel, [[s * 0.4, 1.6, 0], [s * 0.85, 1.95, 0], [s * 1.05, 1.5, 0.15]], 0.045, 14);
    k.build(group);
    const u = { uTime: G.uTime, uC: { value: new T.Color(TINT[g.id]) }, uL: { value: 1 }, uHit: { value: 0 } };
    const core = new T.Mesh(new T.CylinderGeometry(0.36, 0.36, 1.12 * tall, 32, 1, true), new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 p,n,v;varying vec2 q;void main(){p=position;q=uv;n=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);v=-m.xyz;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec3 p,n,v;varying vec2 q;uniform float uTime,uL,uHit;uniform vec3 uC;float h(float x){return fract(sin(x*91.7)*4371.3);}void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),1.6);float a=atan(p.z,p.x);float s=sin(a*3.+p.y*9.-uTime*5.)+sin(a*5.-p.y*13.+uTime*7.);float arc=smoothstep(.12,.0,abs(s-.6*sin(uTime*9.+p.y*7.)));float ring=smoothstep(.06,.0,abs(fract(q.y*3.-uTime*.7)-.5)-.02);float cut=mix(1.,step(.4,h(floor(uTime*14.))),step(uL,.25));gl_FragColor=vec4((uC*(.45+f*1.5+arc*2.6+ring*1.2)*(.25+uL)*cut+uHit*vec3(3.,.5,.3))*1.15,1.);}' }));
    core.position.y = 1.0 * tall; group.add(core);
    // Barre d'état lisible sans interface : elle baisse et rougit.
    const bar = new T.Mesh(new T.PlaneGeometry(1.3, 0.085), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 q;void main(){q=uv;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec2 q;uniform float uL;uniform vec3 uC;void main(){float f=step(q.x,uL);float e=step(.03,q.x)*step(q.x,.97)*step(.2,q.y)*step(q.y,.8);gl_FragColor=vec4(mix(vec3(.02),uC*2.2,f*e),.85);}' })); bar.position.y = 2.25 * tall; bar.renderOrder = 6; group.add(bar);
    group.position.set(g.x, 0, g.z); group.rotation.y = 0.12 * (g.slot % 3 - 1); group.traverse(o => { if (o === core || o === bar) o.castShadow = false; }); this.scene.add(group);
    return { group, core, bar, u, id: g.id, tint: new T.Color(TINT[g.id]), last: g.hp, smoke: 0 };
  }
  // Une partie nouvelle refait ses générateurs : les anciens rendent leurs tampons. Les matières communes restent.
  drop(i) { this.scene.remove(i.group); i.group.traverse(o => o.geometry?.dispose()); i.core.material.dispose(); i.bar.material.dispose(); }
  update(gens, dt, t, active) {
    const seen = new Set();
    for (const g of gens) {
      seen.add(g.slot); let i = this.items.get(g.slot); if (i && i.gen !== g) { this.drop(i); i = null; } if (!i) { i = this.create(g); i.gen = g; this.items.set(g.slot, i); }
      const l = g.hp / g.max; if (g.hp < i.last) i.u.uHit.value = Math.min(0.5, i.u.uHit.value + dt * 6); i.last = g.hp; i.u.uHit.value *= Math.exp(-dt * 6); i.u.uL.value = l * (active ? 1 : 0.55);
      i.u.uC.value.copy(l > 0.5 ? i.tint : new T.Color(l > 0.25 ? 0xffb02e : 0xff2a1c)); i.core.visible = l > 0; i.bar.visible = l > 0 && l < 0.999; i.group.rotation.z = l > 0 ? 0 : 0.09;
      if (l < 0.5 && (i.smoke -= dt) < 0) { i.smoke = l > 0 ? 0.16 : 0.09; this.fx.smoke(g.x + (Math.random() - 0.5) * 0.6, 1.5, g.z, l > 0 ? 0.5 : 0.85); if (l < 0.25) this.fx.sparks(g.x, 1.3, g.z, 2, 2.4); if (l === 0) this.fx.fire(g.x, 0.7, g.z, 1); }
    }
    for (const [slot, i] of this.items) if (!seen.has(slot)) { this.drop(i); this.items.delete(slot); }
    const lit = [...this.items.values()].filter(i => i.gen.hp > 0).slice(0, 5); this.lights.forEach((l, n) => { const i = lit[n]; if (!i) { l.intensity = 0; return; } l.position.set(i.gen.x, 1.5, i.gen.z + 0.9); l.color.copy(i.u.uC.value); l.intensity = 16 * (0.3 + i.u.uL.value) * (1 + 0.08 * Math.sin(t * 9 + n)); });
  }
}
