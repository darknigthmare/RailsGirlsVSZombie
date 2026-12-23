// Le ciel. Physique de l'air, nuages en volume, astres, reflets : tout sort d'ici et reste cohérent.
//
// CE QUE LES AUTRES PEUVENT LIRE (uniformes de G, src/render/env.js ; écrits par src/game/atmosphere.js une fois par image) :
//   uSunDir        vec3   direction unitaire de la lumière principale (soleil, lueur du couchant ou lune), celle des ombres. uSunCol vec3 : couleur × intensité, ombre des nuages non comprise.
//   uSunTrue       vec3   vraie direction du soleil, même sous l'horizon. uMoonDir vec3 : vraie direction de la lune.
//   uHour          float  heure affichée, de 0 à 24.   uNight  float 0 plein jour, 1 nuit noire.   uLamps  float 0 à 1, éclairage de la ville : s'allume au crépuscule, baisse avec le réseau.
//   uCover         float  part de ciel couverte, 0 à 1. uWind vec3 : vent commun (x, z, rafale).   uExposure float : exposition choisie pour l'heure et la météo.
//   uCloudMap      sampler2D + uCloudXf vec4 : ombre des nuages. cloudShade(vec3 monde) → 0 (ombre) à 1 (soleil), dans SKYLIGHT ci-dessous et dans les matières pbr().
//                  Le champ est le même que celui du ciel, resserré 9 fois : une ombre fait 60 à 200 m et glisse avec le vent.
//   uSH            vec3[9] luminance du ciel en harmoniques sphériques d'ordre 2, nuages, ville et sol compris. skyIrradiance(vec3 normale) → irradiance / π, à multiplier par l'albédo.
//   uAirRing       vec3[5] couleur de l'air à l'horizon selon l'azimut. airColor(vec3 direction) → couleur vers laquelle un lointain se fond. airFog() s'en sert.
// Le morceau GLSL SKYLIGHT (env.js) déclare ces uniformes et donne cloudShade, skyIrradiance et airColor. Côté JS : app.climate.light = { dir, color, force }, app.climate.hour.
//
// UTILISATION : new Sky(renderer, qualité 0 à 3) ; scene.add(sky.dome) ; sky.camera = caméra ; sky.render() une fois par image, après la caméra et avant les reflets.
//   sky.render(true)      image fixe : tout est recalculé et déjà net.       sky.environment()  texture d'éclairage, tout de suite. sky.breathe(dt) : la même, refaite par étapes.
//   sky.setGraphics({ clouds: 0..3 }) change la qualité à chaud.             sky.stats()        nombre de rayons et de lectures par image.
//
// COÛT (compté, pas mesuré : aucune carte graphique ici). En 1920 × 1080, qualité haute : 960 × 540 pour les nuages, un pixel sur quatre par image, soit 130 000 rayons dont environ la
// moitié touche le ciel ; 68 pas au plus par rayon, environ 35 utiles, 5 lectures d'ombre par pas plein. Panorama : 1/32 par image. Voir docs dans stats().
import * as T from 'three';
import { Pass, makeNoise } from './noise.js';
import { Atmosphere } from './atmosphere.js';
import { Clouds, LEVELS } from './clouds.js';
import { HEAVENS } from './heavens.js';
import { clamp, mix3, scale3, lum, smooth, skyState, lightColor, sunForce, glowForce, moonForce, nightOf, starsOf, starAxis, projectSH, projectRing, half } from './model.js';

const V = (x = 0, y = 0, z = 0) => ({ value: new T.Vector3(x, y, z) }), F = (n = 0) => ({ value: n }), V4 = (...a) => ({ value: new T.Vector4(...a) });
const SH_W = 48, SH_H = 16;

export class Sky {
  constructor(renderer, quality = 0, ldr = false) {
    this.renderer = renderer; const gl = renderer.getContext(); this.floats = !ldr && !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); this.type = this.floats ? T.HalfFloatType : T.UnsignedByteType; const defines = this.floats ? {} : { LDR: 1 };
    this.level = clamp(quality | 0, 0, 3); this.camera = null; this.still = 0;
    this.uniforms = {
      uTime: F(), uCover: F(0.5), uDense: F(1), uFlash: F(), uHole: F(), uGenesis: F(0.15), uGenesisSize: F(0.8), uNight: F(), uLow: F(), uVeil: F(0.3), uAurora: F(), uCity: F(0), uRoom: F(0), uDrift: { value: new T.Vector2() }, uShear: { value: new T.Vector2(0.2, 0.1) },
      uSun: V(0, 0.2, -1), uSunTrue: V(0, 0.2, -1), uSunColor: V(), uSunDisc: V(1, 1, 1), uSunOn: F(1), uZenith: V(), uHorizon: V(), uCityColor: V(0.3, 0.16, 0.12), uHoleDir: V(0, 0, -1), uGenesisDir: V(0.5, 0, -0.85), uRoomUp: V(), uRoomSide: V(), uBolt: V(0, 1500, -4000),
      uTintH: V(1, 1, 1), uTintZ: V(1, 1, 1), uGain: F(1), uMoonE: F(0), uNightDir: V(0, 0.4, -1), uLightDir: V(0, 0.2, -1), uLightCol: V(1, 1, 1), uCirrusCol: V(1, 1, 1), uAmbUp: V(), uAmbLow: V(), uFar: F(24000), uTop: F(3000),
      uSkyA: V4(0.5, 0.5, 1, 0), uSkyB: V4(0.5, 0.5, 1, 0), uFrontSky: V4(0, -1, 9000, 0), uHoleC: V4(0, -2600, 0, 0),
      uMilky: F(), uPhase: F(0.8), uMoonOn: F(), uMoonDir: V(0, 0.4, -1), uMoonColor: V(0.8, 0.9, 1.2), uStarRot: { value: new T.Matrix3() }, uMeteor: V4(0, 1, 0, 0), uMeteorB: V4(0, 1, 0, 0), uRainbow: F(),
      uCurtain: F(), uWall: F(), uWallTop: F(0.1), uWallColor: V(0.4, 0.25, 0.12), uWallDir: { value: new T.Vector2(0, -1) }, uHaze: V4(0, 0, 0, 0), tShape: { value: null }, tDetail: { value: null }, tMap: { value: null }, tSky: { value: null }
    };
    const u = this.uniforms; this.noise = makeNoise(renderer, this.level); u.tShape.value = this.noise.shape.texture; u.tDetail.value = this.noise.detail.texture; u.tMap.value = this.noise.map.texture;
    this.atmosphere = new Atmosphere(renderer, this.type, u); u.tSky.value = this.atmosphere.view.texture; this.haze = 1; this.clouds = new Clouds(renderer, this.type, u, this.level); this.pano = { value: this.clouds.pano.texture }; this.near = { value: this.clouds.pano.texture }; this.wide = F(1);
    this.dome = new T.Mesh(new T.SphereGeometry(400, 32, 16), new T.ShaderMaterial({
      uniforms: { ...u, tPano: this.pano, tView: this.near, uWide: this.wide }, defines, side: T.BackSide, depthWrite: false, fog: false, blending: T.NoBlending,
      vertexShader: 'varying vec3 vD;varying vec4 vC;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);vC=p;gl_Position=p.xyww;}',
      // Dernière mise à l'échelle : quatre lectures décalées d'un demi-point, le bord des nuages reste souple sans marches d'escalier. Un grain d'un demi-niveau casse les bandes.
      fragmentShader: `varying vec3 vD;varying vec4 vC;uniform sampler2D tPano,tView;uniform float uWide;${HEAVENS}
        // Spline cubique en quatre lectures : aucun carreau visible, même quand un texel du ciel couvre plusieurs pixels.
        vec4 soft(sampler2D t,vec2 uv){vec2 s=vec2(textureSize(t,0)),p=uv*s-.5,i=floor(p),f=p-i,g=1.-f,a=g*g*g/6.,d=f*f*f/6.,b=2./3.-.5*f*f*(2.-f),c=1.-a-b-d,u=a+b,v=c+d;vec4 q=vec4(i-.5+b/u,i+1.5+d/v)/s.xyxy;return (texture2D(t,q.xy)*u.x+texture2D(t,q.zy)*v.x)*u.y+(texture2D(t,q.xw)*u.x+texture2D(t,q.zw)*v.x)*v.y;}
        void main(){vec3 d=normalize(vD);vec4 p=uWide>.5?soft(tPano,skyUv(d)):soft(tView,vC.xy/vC.w*.5+.5);p.rgb=UNPACK(p.rgb);vec3 c=dome(d,p);float g=h21(gl_FragCoord.xy+fract(uTime)*61.)-.5;c+=g*(.004*c+.0006);gl_FragColor=vec4(max(c,0.),0.);}`
    }));
    this.dome.frustumCulled = false; this.dome.renderOrder = -10;
    // La caméra du jeu lit les nuages tracés pour elle ; un miroir, une carte d'ombre ou toute autre caméra lit le panorama.
    this.dome.onBeforeRender = (r, s, c) => { this.wide.value = this.fresh && c === this.camera ? 0 : 1; this.dome.material.uniformsNeedUpdate = true; };
    this.pmrem = new T.PMREMGenerator(renderer); this.envScene = new T.Scene(); const all = { ...u, tPano: this.pano }, env = `uniform sampler2D tPano;${HEAVENS}`;
    this.envDome = new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.ShaderMaterial({ uniforms: all, defines: { ...defines, ENV: 1 }, side: T.BackSide, depthWrite: false, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 vD;${env}void main(){vec3 d=normalize(vD);vec4 p=texture2D(tPano,skyUv(d));p.rgb=UNPACK(p.rgb);gl_FragColor=vec4(dome(d,p),1.);}` })); this.envScene.add(this.envDome);
    // Le sol sombre évite que l'environnement éclaire par en dessous. Sa couleur suit la carte (map.sky.floor).
    this.floor = new T.Mesh(new T.CircleGeometry(49, 24), new T.MeshBasicMaterial({ color: 0x0b0b10 })); this.floor.rotation.x = -Math.PI / 2; this.floor.position.y = -1; this.envScene.add(this.floor);
    this.sheet = new T.WebGLRenderTarget(SH_W, SH_H, { type: this.type, depthBuffer: false }); this.sheetPass = new Pass(renderer, `varying vec2 vUv;${env}void main(){float az=(vUv.x-.5)*6.2831853,el=vUv.y*vUv.y*1.5707963;vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el)),s=vec3(0.);for(int i=0;i<4;i++){vec3 q=normalize(d+vec3(float(i&1)-.5,(float(i>>1)-.5)*.3*max(d.y,.06)*2.,float(i&1)-.5)*.05);vec4 p=texture2D(tPano,skyUv(q));p.rgb=UNPACK(p.rgb);s+=dome(q,p);}gl_FragColor=vec4(PACK(s*.25),1.);}`, all, { ...defines, ENV: 1 });
    this.buffer = this.floats ? new Uint16Array(SH_W * SH_H * 4) : new Uint8Array(SH_W * SH_H * 4); this.sh = null; this.ring = null; this.envs = []; this.stage = 0; this.wait = 0;
  }

  // Place les astres et règle les couleurs. sun, moon : résultats de sunAt et moonAt. haze : aérosols. palette : signature de la carte. air(couleur) : teinte de la météo.
  // Renvoie la lumière principale { dir, color, force, moonlit } et l'état du ciel.
  pose({ sun, moon, haze = 1, palette = null, pull, air = c => c, lat = 46, hour = 12, sunlight = 1, stars = 1, showMoon = true }) {
    const u = this.uniforms, e = sun.elevation, s = skyState({ sun, moon, haze, palette, pull }), h = air(s.horizon), z = air(s.zenith), ratio = (a, b) => a.map((v, i) => v / Math.max(b[i], 1e-6)), put = (k, a) => u[k].value.set(a[0], a[1], a[2]); this.haze = haze;
    put('uTintH', s.tintH.map((v, i) => v * ratio(h, s.horizon)[i])); put('uTintZ', s.tintZ.map((v, i) => v * ratio(z, s.zenith)[i])); put('uZenith', z); put('uHorizon', h); u.uGain.value = s.gain; u.uMoonE.value = s.night; put('uSunTrue', sun.dir); put('uMoonDir', moon.dir); put('uNightDir', s.nightDir ?? moon.dir);
    u.uNight.value = starsOf(e) * stars; u.uSunOn.value = smooth(-2.5, 0.5, e); u.uMoonOn.value = showMoon ? smooth(-2, 3, moon.elevation) * (0.10 + 0.9 * nightOf(e)) : 0; u.uPhase.value = (moon.age * 2 - 1) * Math.PI;
    // Couleurs des astres : transmittance réelle, tirée à moitié vers la signature de la carte.
    const own = palette?.sunColor, pullTo = (c, k) => { if (!own) return c; const a = lum(c), b = lum(own); return c.map((v, i) => v * clamp((own[i] / b) / Math.max(0.05, v / a), 0.3, 4) ** k); }, sunC = pullTo(lightColor(e, 0.2, haze), 0.55), moonC = [0.74, 0.86, 1.22], glow = mix3(h, scale3([1, 0.62, 0.5], lum(h)), 0.35), glowC = scale3(glow, 1 / Math.max(...glow));
    const a = sunForce(e), b = glowForce(e), m = moonForce(moon.elevation, moon.lit) * (showMoon ? 1 : 0.85), day = Math.max(a, b), moonlit = m * 0.82 > day; const dayC = mix3(glowC, sunC, a / Math.max(1e-4, a + b)), force = Math.max(0.55, moonlit ? m : a + b * (1 - clamp(a)));
    // Nuages : le soleil les éclaire encore quand la rue est déjà dans l'ombre.
    const high = pullTo(lightColor(e, 2.4, haze), 0.4), cloudSun = smooth(-3.2, 5, e) * 0.86 + 0.12 * smooth(5, 40, e), cloudMoon = 0.088 * moonForce(moon.elevation, moon.lit) * (1 - smooth(-6, -2.5, e)), byMoon = cloudMoon > cloudSun, cl = byMoon ? scale3([0.8, 0.92, 1.2], cloudMoon) : scale3(high, cloudSun);
    put('uLightDir', byMoon ? moon.dir : [sun.dir[0], Math.max(sun.dir[1], 0.02), sun.dir[2]]); u.uLightDir.value.normalize(); put('uLightCol', air(cl).map(v => v * (0.28 + 0.72 * sunlight))); put('uCirrusCol', air(e > -7 ? scale3(pullTo(lightColor(e + 2, 8, haze), 0.4), 0.62 * smooth(-6.5, 3, e)) : scale3(moonC, 0.03)));
    put('uAmbUp', mix3(scale3(z, 1.55), h, 0.3)); put('uAmbLow', mix3(scale3(z, 0.55), h, 0.42)); put('uSunDisc', sunC); put('uMoonColor', mix3([1.0, 0.62, 0.36], [0.82, 0.92, 1.12], smooth(1, 16, moon.elevation)));
    // Les étoiles tournent autour du pôle, une fois par jour.
    const ax = starAxis(lat), q = new T.Quaternion().setFromAxisAngle(new T.Vector3(...ax), -hour / 24 * Math.PI * 2), M = new T.Matrix4().makeRotationFromQuaternion(q); u.uStarRot.value.setFromMatrix4(M);
    return { state: s, zenith: z, horizon: h, light: { dir: moonlit ? moon.dir : sun.dir, color: moonlit ? moonC : dayC, force, moonlit }, night: nightOf(e) };
  }
  // Ancienne entrée, gardée pour l'atelier : une palette { sun, sunColor, zenith, horizon, night } suffit.
  set(p) {
    const n = Math.hypot(...p.sun), d = p.sun.map(v => v / n), el = Math.asin(d[1]) * 180 / Math.PI, dark = p.night > 0.6, at = { dir: d, elevation: el, azimuth: 0 }, off = { dir: [0.3, -0.35, 0.88], elevation: -20, azimuth: 0 }; const r = this.pose({ sun: dark ? off : at, moon: { ...(dark ? at : off), lit: 0.95, age: 0.47 }, palette: p }), u = this.uniforms; u.uSun.value.set(...d); u.uSunColor.value.set(...p.sunColor); return r;
  }
  // Réunit les réglages simples (couverture, densité, trou de Judgment) en ce que lit le champ de nuages.
  gather() {
    const u = this.uniforms, h = u.uHole.value, d = u.uHoleDir.value, k = Math.hypot(d.x, d.z) || 1; if (!this.driven) { u.uSkyA.value.set(clamp(u.uCover.value + u.uLow.value * 0.3), 0.5 - u.uLow.value * 0.35, u.uDense.value, 0); u.uFrontSky.value.w = 0; }
    this.holeWas = (this.holeWas ?? 0) + (h - (this.holeWas ?? 0)) * 0.2; const opening = clamp((h - this.holeWas) * 14); u.uHoleC.value.set(d.x / k * 2900, d.z / k * 2900, h > 0.002 ? h * 1750 : 0, clamp(h * 1.4) * (0.35 + opening));
  }
  // wideOnly : sans l'image de la caméra, pour préparer lumière et reflets.
  render(force, wideOnly) {
    // Après un arrêt ou une image très longue, l'historique ne vaut plus rien : on retrace les quatre points d'un coup.
    const now = this.uniforms.uTime.value, late = Math.abs(now - (this.drawn ?? now)) > 0.2; this.drawn = now;
    this.gather(); const r = this.renderer, info = r.info.autoReset; r.info.autoReset = false; const u = this.uniforms, s = u.uSunTrue.value, m = u.uNightDir.value; this.atmosphere.update(this.haze, [s.x, s.y, s.z, m.x * u.uMoonE.value * 9, m.y * u.uMoonE.value * 9, Math.log2(u.uGain.value + 1e-3) * 0.2], force);
    if (u.uRoom.value < 0.999) { const round = this.clouds.panorama(!!force); if (round) this.rounds = (this.rounds ?? 0) + 1; if (wideOnly) { r.info.autoReset = info; return; } if (this.camera?.isPerspectiveCamera && this.clouds.L.view) { const size = r.getDrawingBufferSize(this.sizeOf ??= new T.Vector2()), old = this.near.value; this.near.value = this.clouds.view(this.camera, size.x, size.y, force ? 16 : late ? 8 : 1) ?? old; this.fresh = true; } else this.fresh = false; }
    r.info.autoReset = info;
  }
  setGraphics(g) { const l = clamp((g?.clouds ?? this.level) | 0, 0, 3); if (l === this.level) return; this.level = l; this.clouds.set(l); this.pano.value = this.clouds.pano.texture; this.near.value = this.pano.value; this.fresh = false; this.clouds.panorama(true); }
  // Éclairage d'environnement en une fois : chargement, changement de carte, image fixe.
  environment() { const next = this.pmrem.fromScene(this.envScene, 0.02, 0.1, 100, { size: 128 }); this.envs.forEach(e => e?.dispose()); this.envs = [next, null]; this.stage = 0; this.env = next; return next.texture; }
  // Le même, une petite étape par image : six faces, puis un flou par niveau. La nouvelle lumière ne remplace l'ancienne qu'une fois terminée. Renvoie la texture quand elle est prête.
  breathe() {
    const p = this.pmrem, r = this.renderer; if (!this.env) return this.environment(); if (!p._sceneToCubeUV || !p._blur) { if (this.stage++ < 90) return null; return this.environment(); }
    if (this.stage === 0) p._setSize(128); const spare = this.envs[1] ??= p._allocateTargets(), n = p._lodPlanes.length, old = r.getRenderTarget(), auto = r.autoClear, sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; let done = null; spare.depthBuffer = true;
    if (this.stage === 0) { p._sceneToCubeUV(this.envScene, 0.1, 100, spare, new T.Vector3()); r.autoClear = false; p._blur(spare, 0, 0, 0.02); } else { r.autoClear = false; const i = this.stage; p._blur(spare, i - 1, i, Math.sqrt(p._sigmas[i] ** 2 - p._sigmas[i - 1] ** 2), new T.Vector3(...[[1, 1.618, 0], [-1, 1.618, 0], [0, 1, 1.618], [1.618, 0, 1], [1, 1, 1]][(n - i - 1) % 5]).normalize()); }
    if (++this.stage >= n) { this.stage = 0; spare.scissorTest = false; this.envs.reverse(); this.env = spare; done = spare.texture; } r.setRenderTarget(old); r.autoClear = auto; r.shadowMap.autoUpdate = sh; return done;
  }
  // Relit une image de 48 × 16 points et en tire harmoniques et anneau d'air. now : sans attendre ; sinon le résultat arrive une ou deux images plus tard, sans bloquer.
  sense(now) {
    if (this.reading && !now) return; this.sheetPass.render(this.sheet); const r = this.renderer, b = this.buffer, f = this.floor.material.color, use = () => { const px = new Float32Array(b.length); for (let i = 0; i < b.length; i++) px[i] = this.floats ? half(b[i]) : (b[i] / 255) ** 2 * 12; const l = lum([this.uniforms.uHorizon.value.x, this.uniforms.uHorizon.value.y, this.uniforms.uHorizon.value.z]); this.sh = projectSH(px, SH_W, SH_H, [f.r + l * 0.05, f.g + l * 0.05, f.b + l * 0.052]); this.ring = projectRing(px, SH_W, SH_H); this.sensed = (this.sensed ?? 0) + 1; };
    if (now || !r.readRenderTargetPixelsAsync) { r.readRenderTargetPixels(this.sheet, 0, 0, SH_W, SH_H, b); use(); return; } this.reading = true;
    // three laisse le tampon de lecture branché pendant l'attente : on le débranche, sinon la prochaine lecture directe échoue, chez nous comme ailleurs.
    r.readRenderTargetPixelsAsync(this.sheet, 0, 0, SH_W, SH_H, b).then(use, () => {}).finally(() => { this.reading = false; }); const gl = r.getContext(); if (gl.PIXEL_PACK_BUFFER) gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
  }
  // Compte honnête du travail par image : rayons tracés, pas au plus, lectures de texture au plus.
  stats() { const L = LEVELS[this.level], c = this.clouds, view = L.view ? c.traced : 0, pano = c.pano.width * c.pano.height / L.bands, per = (steps, cone) => steps * 5 + steps * 0.45 * cone * 4; return { level: this.level, rays: Math.round(view + pano), steps: L.steps, readsMax: Math.round((view * per(L.steps, L.cone) + pano * per(L.panoSteps, 3)) / 1e6), shadow: Math.round(L.shade * L.shade / L.shadeEvery) }; }
  dispose() { this.noise.dispose(); this.atmosphere.dispose(); this.clouds.free(); this.envs.forEach(e => e?.dispose()); this.pmrem.dispose(); this.sheet.dispose(); this.sheetPass.dispose(); for (const m of [this.dome, this.envDome, this.floor]) { m.geometry.dispose(); m.material.dispose(); } this.dome.removeFromParent(); }
}
