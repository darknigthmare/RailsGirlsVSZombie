// Outils communs aux cartes M009, M014 et M016 à M020. État de la carte : s.site. Annonces : événement « map » { map, what, text, x, z }.
export const say = (s, what, text = '', more = {}) => s.emit('map', { map: s.map.id, what, title: text || undefined, text: '', ...more });
// Objet interactif dessiné par le décor (drawn). back : secondes avant son retour.
export const prop = (id, kind, x, y, z, r, hp, label, on, more = {}) => ({ id, kind, x, y, z, r, hp, label, on, drawn: true, map: true, ...more });
export function after(s, seconds, run) { s.site.later.push({ at: s.time + seconds, run }); }
export function stepLater(s) { const due = s.site.later.filter(o => o.at <= s.time); if (due.length) { s.site.later = s.site.later.filter(o => o.at > s.time); for (const o of due) o.run(s); } }
export const restore = (s, p) => { if (!s.props.some(o => o.id === p.id)) s.addProp(p); };
// Une carte dont les emplacements ou les obstacles bougent travaille sur sa propre copie.
export function own(s, more = {}) { s.map = { ...s.map, slots: s.map.slots.map(o => ({ ...o })), obstacles: (s.map.obstacles ?? []).map(o => ({ ...o })), ...more }; return s.map; }
export const places = list => list.map(([x, z]) => ({ x, z }));
export const polar = (degrees, r) => { const a = degrees * Math.PI / 180; return { x: Math.sin(a) * r, z: -Math.cos(a) * r }; };
export const near = (v, goal, step) => (v < goal ? Math.min(goal, v + step) : Math.max(goal, v - step));
// Arc vu du dedans : la voie longe le bassin, tous les tirs convergent.
export const bowl = (radius, half, y = 0) => ({ min: -half * radius, max: half * radius, at: u => { const a = u / radius; return { x: Math.sin(a) * radius, y, z: Math.cos(a) * radius - radius, yaw: a }; } });
// Au sol seulement : ni volant, ni géant volant.
export const walks = f => (f.y ?? 0) < 0.9;
// Ils sortent de l'eau, du sable ou de la terre : l'altitude négative remonte d'elle-même.
export function climb(s, dt, rate = 1.3) { for (const f of s.foes) if (f.y < 0 && !f.boss) f.y = Math.min(0, f.y + rate * dt); }
