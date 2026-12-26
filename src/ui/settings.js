// Tous les réglages : valeurs de départ, bornes et rangement par page. L'écran d'options se construit d'ici.
import { lang } from './text.js';
export const LEVELS = ['Tactical', 'Glamour', 'Ecchi', 'Ecchi accentué'], OPEN_LEVELS = LEVELS.slice(0, 2); // les deux premiers sont ouverts à tous
export const GORE = ['reduced', 'standard', 'gore', 'extreme'];
// Image : un niveau global (auto, 0 basse, 1 moyenne, 2 haute, 3 ultra), puis des réglages séparés. 'auto' suit le niveau global.
export const TIERS = ['auto', 0, 1, 2, 3];
export const GRAPHICS = { gi: TIERS, reflections: TIERS, clouds: TIERS, shadows: TIERS, water: TIERS, volumes: TIERS, aa: ['auto', 'off', 'fxaa', 'taa'], tone: ['auto', 'agx', 'aces'], scale: ['auto', 50, 67, 85, 100, 125], fps: [30, 60, 120] };
const PRESET = [{ aa: 'fxaa', scale: 67 }, { aa: 'taa', scale: 100 }, { aa: 'taa', scale: 100 }, { aa: 'taa', scale: 100 }];
// Valeurs réelles, sans aucun 'auto', prêtes pour le rendu : { tier, gi, reflections, clouds, shadows, water, volumes, aa, scale, fps, adaptive }.
export function graphicsOf(o, tier) { const out = { tier, adaptive: o.quality === 'auto' }; for (const k in GRAPHICS) { const v = o.graphics?.[k] ?? 'auto'; out[k] = v !== 'auto' ? v : PRESET[tier][k] ?? (k === 'fps' ? 60 : k === 'tone' ? 'agx' : tier); } out.adaptive &&= (o.graphics?.scale ?? 'auto') === 'auto'; return out; }
export const THEMES = ['pink', 'tactical', 'gothic', 'cyber'];
export const CAMERAS = ['CAM001', 'CAM002', 'CAM003', 'CAM004', 'CAM005', 'CAM006'];
export const BUSES = ['master', 'music', 'sfx', 'weapons', 'foes', 'voice', 'ambience', 'ui'];

export const defaults = (reduced = false, touch = false) => ({
  seen: false, lang: 'fr', theme: 'pink', hud: 'full', text: 100, contrast: false, palette: 'standard', reticle: 'cross', reticleColor: '#ffffff', reticleSize: 100, outline: false, outlineColor: '#ffcc66',
  subtitles: true, subtitleSize: 100, subtitleBox: true, soundCaptions: true, soundRadar: false,
  gore: 1, adult: false, adultAsked: false, heldLevel: null, level: 'Tactical', physics: 2, wear: true, cardArt: 'symbols', phobiaInsects: false, phobiaRats: false,
  quality: 'auto', graphics: { gi: 'auto', reflections: 'auto', clouds: 'auto', shadows: 'auto', water: 'auto', volumes: 'auto', aa: 'auto', tone: 'auto', scale: 'auto', fps: 60 }, motion: reduced ? 0.35 : 1, shake: reduced ? 20 : 100, hitstop: 100, fov: 55, camera: 'CAM001', blur: !reduced, calm: false, clear: false, lens: true,
  speed: 100, autoFire: touch, aimAssist: touch ? 35 : 0, holdFire: 'hold', holdAim: 'hold', holdGuard: 'hold', oneHand: 'off', padSpeed: 100, touchSize: 62, touchOpacity: 70, layout: 'azerty', hints: true, bindings: {},
  master: 0.8, music: 0.5, sfx: 0.9, weapons: 0.9, foes: 1, voice: 0.8, ambience: 0.8, ui: 0.8, mono: false, night: false, speech: false, listen: 'speakers',
  hero: 'Ashley', partner: null, weapon: 'W001', evolution: null, secondaries: [], support: null, platform: 'T001', armor: 'ARM02', superweapon: 'SW01', superVariant: null, copy: null, profile: null, secondWeapon: null, secondEvolution: null, crisis: '0', map: 'M001', mode: 'MODE001', learned: {}
});

// { k, kind, ... } : pick (choix), range (min, max, step, unité), flag (oui/non), color, gate (contenu adulte, avec confirmation). Les libellés sont dans text.js sous 'set.<clé>'.
const pick = (k, list) => ({ k, kind: 'pick', list }), range = (k, min, max, step, unit = '%') => ({ k, kind: 'range', min, max, step, unit }), flag = k => ({ k, kind: 'flag' }), color = k => ({ k, kind: 'color' });
export const PAGES = {
  game: [pick('lang', ['fr', 'en']), pick('theme', THEMES), pick('hud', ['full', 'reduced', 'minimal']), pick('camera', CAMERAS), flag('hints'), range('speed', 70, 100, 5)],
  content: [pick('gore', [0, 1, 2, 3]), { k: 'adult', kind: 'gate' }, pick('level', LEVELS), pick('physics', [0, 1, 2]), flag('wear'), pick('cardArt', ['symbols', 'pilot']), flag('phobiaInsects'), flag('phobiaRats')],
  view: [range('text', 100, 200, 10), flag('contrast'), pick('palette', ['standard', 'redgreen', 'blueyellow']), flag('outline'), color('outlineColor'), pick('reticle', ['cross', 'dot', 'circle', 'chevron']), color('reticleColor'), range('reticleSize', 60, 200, 10)],
  hearing: [flag('subtitles'), range('subtitleSize', 80, 200, 10), flag('subtitleBox'), flag('soundCaptions'), flag('soundRadar'), ...BUSES.map(k => ({ ...range(k, 0, 100, 5), scale: 100 })), pick('listen', ['speakers', 'headphones']), flag('night'), flag('mono'), flag('speech')],
  motion: [pick('motion', [1, 0.35, 0]), range('shake', 0, 100, 5), range('hitstop', 0, 100, 10), range('fov', 40, 80, 1, '°'), flag('blur'), flag('calm'), flag('clear'), flag('lens')],
  controls: [pick('layout', ['azerty', 'qwerty']), pick('oneHand', ['off', 'mouse', 'keys']), flag('autoFire'), range('aimAssist', 0, 100, 5), pick('holdFire', ['hold', 'toggle']), pick('holdAim', ['hold', 'toggle']), pick('holdGuard', ['hold', 'toggle']), range('padSpeed', 30, 200, 10), range('touchSize', 52, 96, 2, 'px'), range('touchOpacity', 20, 100, 5)],
  image: [pick('quality', TIERS), ...Object.entries(GRAPHICS).map(([k, list]) => ({ ...pick('graphics.' + k, list), sub: k }))]
};
export const valueOf = (o, f) => (f.sub ? o.graphics[f.sub] : o[f.k]);
export const FIELDS = Object.fromEntries(Object.values(PAGES).flat().map(f => [f.k, f]));

// Relit des réglages enregistrés, y compris ceux de la version 0.70, et jette toute valeur hors bornes.
export function restore(saved, base) {
  const o = { ...base }; if (!saved || typeof saved !== 'object') return o;
  for (const [k, v] of Object.entries(saved)) {
    if (!(k in base)) continue; if (k === 'graphics') { o.graphics = { ...base.graphics }; for (const g in GRAPHICS) if (GRAPHICS[g].includes(v?.[g])) o.graphics[g] = v[g]; continue; } const f = FIELDS[k];
    if (k === 'gore' && typeof v === 'boolean') { o.gore = v ? 1 : 0; continue; }
    if (f?.kind === 'range') { const n = Number(v), s = f.scale ?? 1; if (Number.isFinite(n)) o[k] = Math.min(f.max / s, Math.max(f.min / s, n)); } else if (f?.kind === 'pick') { if (f.list.includes(v)) o[k] = v; }
    else if (f?.kind === 'flag') o[k] = !!v; else if (f?.kind === 'color') { if (/^#[0-9a-f]{6}$/i.test(v)) o[k] = v; } else if (base[k] === null || v === null || typeof v === typeof base[k]) o[k] = v;
  }
  if (saved.outfit && !saved.level) o.level = saved.outfit === 'Tactical' ? 'Tactical' : 'Glamour'; if (typeof saved.sfx === 'number' && saved.weapons === undefined) o.weapons = o.foes = saved.sfx; if (typeof saved.enemies === 'number') o.foes = saved.enemies;
  // Seule une confirmation enregistrée par le jeu ouvre le contenu adulte ; sinon, un ancien niveau Ecchi retombe à Glamour.
  o.adult = saved.adult === true && saved.adultAsked === true; if (!LEVELS.includes(o.heldLevel)) o.heldLevel = null; if (!o.adult && !OPEN_LEVELS.includes(o.level)) { o.heldLevel = o.level; o.level = OPEN_LEVELS.at(-1); }
  if (!Array.isArray(o.secondaries)) o.secondaries = []; if (!o.bindings || typeof o.bindings !== 'object') o.bindings = {}; if (!o.learned || typeof o.learned !== 'object') o.learned = {}; return o;
}
// Contenu adulte : rend les réglages à poser. Couper garde en mémoire le niveau choisi, confirmer le rend.
export const adultOn = o => ({ adult: true, adultAsked: true, level: LEVELS.includes(o.heldLevel) ? o.heldLevel : o.level, heldLevel: null });
export const adultOff = o => ({ adult: false, adultAsked: true, heldLevel: OPEN_LEVELS.includes(o.level) ? null : o.level, level: OPEN_LEVELS.includes(o.level) ? o.level : OPEN_LEVELS.at(-1) });
// La vitesse réduite et l'assistance forte séparent les classements, rien d'autre.
export const assisted = o => o.speed < 100 || o.aimAssist > 50 || o.oneHand !== 'off';

// Actions de jeu et touches de départ. Les codes désignent la position physique : KeyA est Q sur un clavier français, A sur un clavier américain.
export const ACTIONS = {
  left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], brake: ['Space', 'Pad4'], fire: ['Mouse0', 'Pad7'], precise: ['Mouse2', 'Pad6'], reload: ['KeyR', 'Pad2'],
  skill: ['KeyE', 'Pad5'], defend: ['KeyV', 'Pad1'], signature: ['KeyX', 'Pad10+11'], super: ['KeyF', 'Pad0'], duo: ['KeyC', 'Pad3'], swap: ['KeyQ', 'Pad14'], dash: ['ShiftLeft', 'Pad15'], order: ['KeyG', 'Pad8'], pause: ['Escape', 'Pad9']
};
export const PAD_NAMES = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Back', 'Start', 'L3', 'R3', '↑', '↓', '←', '→'];
const ENGLISH = { Space: 'Space', Mouse0: 'Left click', Mouse1: 'Wheel', Mouse2: 'Right click', Mouse3: 'Mouse 4', Mouse4: 'Mouse 5', ShiftLeft: 'Shift', ShiftRight: 'Right Shift', Escape: 'Esc', Enter: 'Enter' };
const FRENCH = { KeyA: 'Q', KeyQ: 'A', KeyW: 'Z', KeyZ: 'W', Semicolon: 'M', KeyM: ',' };
export function keyName(code, layout = 'azerty') {
  if (!code) return '–'; if (layout === 'azerty' && FRENCH[code]) return FRENCH[code]; if (/^Key/.test(code)) return code.slice(3); if (/^Digit/.test(code)) return code.slice(5);
  if (/^Pad/.test(code)) return code.slice(3).split('+').map(n => PAD_NAMES[n] ?? n).join('+');
  const en = lang() === 'en'; if (en && ENGLISH[code]) return ENGLISH[code];
  return { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: layout === 'azerty' ? 'Espace' : 'Space', Mouse0: 'Clic G', Mouse1: 'Molette', Mouse2: 'Clic D', Mouse3: 'Souris 4', Mouse4: 'Souris 5', ShiftLeft: 'Maj', ShiftRight: 'Maj D', ControlLeft: 'Ctrl', Escape: 'Échap', Enter: 'Entrée' }[code] ?? code;
}
export const bindingsOf = o => Object.fromEntries(Object.entries(ACTIONS).map(([a, d]) => [a, o.bindings[a] ?? d]));
