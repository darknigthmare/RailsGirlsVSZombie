// Lumière sous la peau, commune à toutes les matières écrites hors de pbr() (héroïnes en style anime, portraits). À insérer avant la fonction qui l'appelle :
//   shader.uniforms.uLook = G.uLook ;  fragmentShader = SKIN_LIGHT + …
//   vec3 giSkin(N, L, V, ton, finesse) : lumière rouge qui déborde de l'ombre, plus celle qui traverse une partie fine (oreille, doigt, aile du nez). À multiplier par la couleur de la lampe et celle de la peau.
//   finesse : 0 partie épaisse, 1 partie fine. Sur un dessin à tons francs, à ajouter après les tons : la frontière reste nette, elle prend seulement une bordure chaude.
// La force vient de G.uLook.w (gi/quality.js) : 0 éteint l'effet partout d'un coup.
export const SKIN_TONE = [1, 0.36, 0.22];
export const SKIN_LIGHT = /* glsl */`
uniform vec4 uLook;
vec3 giSkin(vec3 N,vec3 L,vec3 V,vec3 tone,float thin){float k=dot(N,L),w=clamp((k+.45)/1.45,0.,1.),d=max(w*w-max(k,0.)*.92,0.),b=pow(clamp(dot(V,-normalize(L+N*.35)),0.,1.),3.)*thin*.6;return tone*(d*.8+b)*uLook.w;}`;
// La même formule en JavaScript, pour les tests : k = N·L, dos = V·−(L + N·0,35) normalisé.
export const skinLight = (k, back = 0, thin = 0, force = 1) => { const w = Math.min(1, Math.max(0, (k + 0.45) / 1.45)); return (Math.max(0, w * w - Math.max(k, 0) * 0.92) * 0.8 + Math.max(0, back) ** 3 * thin * 0.6) * force; };
