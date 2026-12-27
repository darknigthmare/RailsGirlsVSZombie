// Kits des pilotes, clé = prénom. Noms, recharges et textes viennent de la bible ; les effets sont dans heroes/.
// active / signature : { name, text, cooldown?, seconds, effect?, start(s, input), step(s, dt, input) } ; defense : { name, text, cooldown, damage }. État de l'outil : s.tool = { cooldown, haste, power, alert }.
import { bible } from './core.js';
import { gap, isMain, strike, targetable } from './cards/tools.js';
import guns from './heroes/guns.js';
import guards from './heroes/guards.js';
import blades from './heroes/blades.js';
import machines from './heroes/machines.js';
const KITS = { ...guns, ...guards, ...blades, ...machines };
const REACH = 7;

// Un effet de compétence vit exactement le temps de la compétence.
const skill = (id, def, text, left) => ({ name: text.name, text: text.text, cooldown: text.cooldown, seconds: 0, ...def, start(s, input) { if (def.effect) s.buff(id, left(s), { id, ...def.effect }); def.start?.(s, input); } });
export const toolCooldown = s => s.kit.defense.cooldown * 0.8 ** (s.tool?.haste ?? 0);
// Défense personnelle : contre un envahisseur, ou contre le plus proche à moins de 7 m. Sans outil chargé, la pilote repousse à mains nues.
function defense(def) {
  const use = (s, foe, input) => { const t = s.tool, power = 1 + 0.4 * (t.power ?? 0); t.cooldown = toolCooldown(s); s.emit('tool', { name: s.kit.defense.name, hero: s.hero, x: foe.x, z: foe.z, foe }); def.use?.(s, foe, power, input); return def.damage * power; };
  return { id: 'defense', on: {
    defend: (s, c) => { s.tool ??= { cooldown: 0 }; c.damage = s.tool.cooldown > 0 ? 150 : use(s, c.foe, {}); },
    step: (s, { dt, input }) => {
      const t = s.tool ??= { cooldown: 0 }; t.cooldown = Math.max(0, (t.cooldown ?? 0) - dt); if (!input.defend || t.cooldown > 0) return;
      const f = targetable(s).filter(o => gap(o, s.pilot) < REACH + o.r).sort((a, b) => gap(a, s.pilot) - gap(b, s.pilot))[0]; if (!f) return; input.defend = false; const v = use(s, f, input); if (v && f.hp > 0) strike(s, f, v, { source: 'defend' });
    }
  } };
}
// Réglage fin (D68). Une arme qui chauffe vite est limitée par son canon : les kits qui refroidissent ou soutiennent y gagnent, ceux qui frappent à part y perdent.
// Dégâts de l'arme principale, à pleine valeur dès 46 de chaleur par seconde, à moitié à 37 (W009), nuls jusqu’à 27 (W001). Mesuré par tools/balance/heroes.mjs.
export const HOT = { Nyx: 0.11, Bianca: 0.04, Freya: 0.13, Morgan: 0.12, Rebecca: 0.11, Victoria: 0.06, Scarlet: 0.08, Roxanne: 0.04, Yuki: 0.01, Raven: 0.05, Sasha: 0.07, Iris: 0.05, Mei: -0.01, Aurora: -0.05, Elena: -0.07, Carmen: -0.2, Akira: -0.16 };
const hot = s => Math.max(0, Math.min(1, (s.base.heat / s.base.interval - 27.5) / 18));
export const heroTuning = name => (HOT[name] ? [{ id: name + '-chaud', stats: { damage: (s, c) => (c && isMain(c) ? HOT[name] * hot(s) : 0) } }] : []);
export const HEROES = Object.fromEntries(Object.values(bible.heroes).map(h => {
  const k = KITS[h.name], tool = h.defense.match(/^([^,(]+?)(?:, ([^(]+?))? \((?:recharge )?(\d+) s\)/);
  return [h.name, {
    id: h.id, name: h.name, passive: h.passive, active: skill(h.id + '-A', k.active, h.active, s => s.active.left), signature: skill(h.id + '-S', k.signature, h.signature, s => s.signature),
    defense: { name: tool[1].trim(), text: tool[2] ?? k.defense.text, cooldown: Number(tool[3]), damage: k.defense.damage }, effects: [{ id: h.id, ...k.passive }, defense(k.defense)]
  }];
}));
// Aurora joue la signature d'une autre : config.copy (prénom), choisie avant la partie.
export const copied = s => HEROES[s.config.copy] && s.config.copy !== 'Aurora' ? HEROES[s.config.copy] : HEROES.Ashley;
Object.assign(HEROES.Aurora.signature, {
  start(s, input) { const g = copied(s).signature; s.signature = Math.max(0.1, g.seconds) * (1 + s.sum('signatureDuration')); s.copying = copied(s).name; s.emit('copy', { hero: s.copying, name: g.name }); g.start(s, input); KITS.Aurora.signature.start(s, input); },
  step(s, dt, input) { copied(s).signature.step?.(s, dt, input); }
});
