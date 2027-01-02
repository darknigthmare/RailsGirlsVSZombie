// Illustration d'une carte, dessinée en code : un motif de famille, un grand symbole pour ce qu'elle fait, un petit pour sa condition.
// La paire est propre à chaque carte. Aucune information ne vit seulement ici : l'écran l'écrit toujours en toutes lettres.
import { h, raw } from './dom.js';
import { PATHS } from './icons.js';

// Tracés dans un carré de 24 × 24, en plus de ceux de icons.js.
export const GLYPHS = {
  bullet: 'M9 22V9q0-5 3-7 3 2 3 7v13zM9 18h6M9 14h6', mag: 'M8 2h8l2 19-9 1zM9 7h7M9 11h7M10 15h7', sight: 'M12 4a8 8 0 1 0 .01 0M12 1v6M12 17v6M1 12h6M17 12h6', skull: 'M5 13q-3-11 7-11t7 11l-2 3v4H7v-4zM9 11v2M15 11v2M10 20v-3M14 20v-3',
  bone: 'M6 8a3 3 0 1 1 3-3l10 10a3 3 0 1 1-1 4 3 3 0 1 1-4-1L5 9', shield: 'M12 2 20 5v7q0 7-8 10-8-3-8-10V5z', wrench: 'M15 3a6 6 0 0 0-6 8L2 18l4 4 7-7a6 6 0 0 0 8-6l-4 3-4-1-1-4z', drone: 'M8 10h8v6H8zM3 7h6M15 7h6M6 7l3 3M18 7l-3 3M12 16v4M9 20h6',
  rail: 'M7 2v20M17 2v20M4 6h16M4 12h16M4 18h16', wheel: 'M12 2a10 10 0 1 0 .01 0M12 8a4 4 0 1 0 .01 0M12 2v6M12 16v6M2 12h6M16 12h6', up: 'M12 22V3M4 11l8-8 8 8', twice: 'M4 12l8-8 8 8M4 20l8-8 8 8', clock: 'M12 2a10 10 0 1 0 .01 0M12 6v6l5 3', barrel: 'M2 9h15v6H2zM17 7h5v10h-5zM6 9v6M11 9v6',
  wall: 'M2 5h20v14H2zM2 12h20M9 5v7M15 12v7M16 5v7M8 12v7', turret: 'M5 20h14l-3-6H8zM8 14v-4h8v4M12 10V2M10 2h4', battery: 'M2 7h17v10H2zM19 10h3v4h-3M6 10v4M10 10v4M14 10v4', sun: 'M12 7a5 5 0 1 0 .01 0M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2',
  tag: 'M2 12 12 2h10v10L12 22zM17 6v2', dice: 'M4 4h16v16H4zM8 8v1M16 8v1M12 12v1M8 16v1M16 16v1', crown: 'M3 20V7l5 5 4-8 4 8 5-5v13zM3 16h18', duo: 'M8 3a4 4 0 1 0 .01 0M16 3a4 4 0 1 0 .01 0M2 21q0-9 6-9 4 0 4 4 0-4 4-4 6 0 6 9', link: 'M10 8 6 8a4 4 0 0 0 0 8h4M14 8h4a4 4 0 0 1 0 8h-4M8 12h8',
  hole: 'M12 3a9 9 0 1 1-9 9M12 7a5 5 0 1 0 5 5M12 11v2', eye: 'M1 12q11-14 22 0-11 14-22 0zM12 9a3 3 0 1 0 .01 0', fist: 'M5 10h14v7l-4 5H8l-3-5zM5 10V6h4v4M9 6h4v4M13 6h4v4', bell: 'M4 18q3-3 3-9 0-6 5-6t5 6q0 6 3 9zM10 21h4', fan: 'M12 12Q4 10 8 3q6 1 4 9 8-2 10 4-5 4-10-4-2 9-9 6 0-6 9-6',
  temp: 'M9 3h6v11a5 5 0 1 1-6 0zM12 8v9', stall: 'M3 9 5 3h14l2 6zM4 9v12h16V9M9 21v-7h6v7', helmet: 'M3 16q-1-12 9-12t9 12zM3 16v4h18v-4M9 16v-5h11', loop: 'M4 12a8 8 0 0 1 14-5l3 3M20 12a8 8 0 0 1-14 5l-3-3M21 4v6h-6M3 20v-6h6', dash: 'M9 4l8 8-8 8M2 8h6M1 12h9M2 16h6', wing: 'M2 6q12-6 20 1-5 0-8 3-1 4-5 5 0 4-4 6-4-7-3-15z',
  book: 'M3 4q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1zM12 5v15', coins: 'M3 7q6-5 12 0-6 5-12 0v5q6 5 12 0V7M9 15v3q6 5 12 0v-6q-3-3-6-2', cloud: 'M6 18a4 4 0 0 1 0-8 6 6 0 0 1 11 1 4 4 0 0 1 1 7z', magnet: 'M4 3h5v9a3 3 0 0 0 6 0V3h5v9a8 8 0 0 1-16 0zM4 7h5M15 7h5', scan: 'M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5M6 12h12'
};
export const pathOf = n => GLYPHS[n] ?? PATHS[n];
// Grand symbole, petit symbole : vingt-cinq paires par famille, dans l'ordre du catalogue.
const PAIRS = {
  Offensive: 'bullet up,sight star,skull sight,bone fist,skull bullet,bullet dash,bullet wall,bullet twice,boss up,elite sight,skull cross,sight up,bullet cross,shield cross,blast skull,skull clock,blast up,gear sight,sight wall,sight rail,fist clock,sight eye,star twice,skull elite,blast crown',
  Cadence: 'barrel twice,mag loop,mag up,loop turret,barrel Glace,fan barrel,mag bullet,bullet dice,clock star,mag gear,wheel barrel,sight barrel,blast sight,clock barrel,mag bell,mag star,turret loop,bullet clock,barrel temp,Glace clock,bullet star,gear turret,mag elite,noise bullet,loop crown',
  Éléments: 'Feu dice,Feu loop,Feu twice,Glace dice,Glace lock,Glace blast,Électricité dice,Électricité link,weather Électricité,Corrosion dice,cloud skull,weather Corrosion,Plasma Feu,Plasma star,shield Électricité,magnet skull,hole twice,hole crown,Sonique loop,Sonique screamer,temp Glace,Glace Électricité,cloud Feu,Genesis clock,Genesis crown',
  Défense: 'helmet up,shield twice,shield bell,shield Sonique,helmet wrench,drone wrench,drone heart,gen skull,gen loop,wall brute,helmet Feu,helmet Glace,helmet Électricité,helmet Corrosion,shield clock,bell eye,Sonique fist,wall clock,rail heart,shield loop,helmet gear,gear clock,heart star,eye up,wall crown',
  Mobilité: 'rail dash,dash twice,rail lock,rail sight,rail link,dash clock,dash loop,dash star,wing rail,magnet turret,dash bullet,wheel star,wheel up,helmet dash,rail wrench,rail up,wheel loop,fan dash,dash shot,rail eye,wheel skull,mag dash,sight wheel,wheel crown,wing crown',
  Énergie: 'gen helmet,gen up,battery bell,gen star,gen link,gen shield,gen wrench,sun battery,wheel battery,temp battery,gen twice,battery cross,skull battery,gen duo,gen crown,battery up,chip battery,battery coin,gen Glace,shield link,gen clock,blast battery,gen battery,battery lock,blast gen',
  Économie: 'coins up,gear star,coin dice,tag stall,wrench tag,mag tag,gen tag,drone coin,chest coin,stall up,loop star,dice up,chest twice,coin clock,boss coin,coin star,magnet coin,bell coin,lock stall,gear tag,Genesis book,chest eye,coins clock,crown stall,crown coin',
  Synergies: 'star clock,star up,star loop,clock up,duo up,heart gen,star sight,star Genesis,drone up,heart clock,skull star,noise star,wing up,shield Feu,chip drone,Glace crown,Feu crown,Électricité crown,Corrosion heart,Sonique clock,gear up,shield crown,duo star,up cross,star crown'
};
const HUE = { Offensive: '#ff8d7e', Cadence: '#ffcc66', Éléments: '#86bdf0', Défense: '#7fd1b2', Mobilité: '#cdd3da', Énergie: '#c6e36a', Économie: '#e6b45e', Synergies: '#e8afd0' };
export const FAMILIES = Object.keys(PAIRS);
const TABLE = Object.fromEntries(FAMILIES.flatMap((f, n) => PAIRS[f].split(',').map((p, i) => ['U' + String(n * 25 + i + 1).padStart(3, '0'), p.split(' ')])));
export const emblem = id => TABLE[id];
export const hue = family => HUE[family] ?? HUE.Mobilité;
const line = (d, tf, w, extra = '') => `<path d="${d}" transform="${tf}" stroke-width="${w}" ${extra}/>`, seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
// Un fond par famille : lignes de tir, douilles, facettes, plaques, voies, ondes, pièces, cercles liés.
const GROUND = {
  Offensive: () => seq(9, i => line(`M120 60 L${-20 + i * 35} ${i % 2 ? 130 : -10}`, '', 1)), Cadence: () => seq(14, i => line('M0 0v26', `translate(${8 + i * 17} ${i % 2 ? 6 : 88})`, 4)), Éléments: () => seq(7, i => line('M0 0 34 20 34 60 0 80-34 60-34 20z', `translate(${i * 40} ${i % 2 ? 38 : -22})`, 1)),
  Défense: () => seq(5, i => line('M-10 0H260', `translate(${i % 2 * 20} ${i * 28 + 4})`, 1)) + seq(16, i => line('M0 0v28', `translate(${(i % 4) * 62 + (Math.floor(i / 4) % 2) * 31} ${Math.floor(i / 4) * 28 + 4})`, 1)), Mobilité: () => seq(5, i => line('M-20 130 L110 -10', `translate(${i * 48 - 20} 0)`, i === 2 ? 1 : 3)),
  Énergie: () => seq(5, i => `<circle cx="120" cy="60" r="${22 + i * 22}" stroke-width="1"/>`), Économie: () => seq(12, i => `<circle cx="${(i % 6) * 46 + (i > 5 ? 23 : 0)}" cy="${i > 5 ? 92 : 28}" r="15" stroke-width="1"/>`), Synergies: () => seq(6, i => `<circle cx="${120 + Math.cos(i * Math.PI / 3) * 44}" cy="${60 + Math.sin(i * Math.PI / 3) * 44}" r="34" stroke-width="1"/>`)
};
// size : 'big' pour l'écran de choix, sinon une vignette carrée.
export function art(card, size = 'big') {
  const [a, b] = TABLE[card.id], big = pathOf(a), small = pathOf(b), c = hue(card.family);
  if (size !== 'big') return h`<svg class="emblem" viewBox="0 0 24 24" aria-hidden="true" style="color:${c}"><path d="${raw(big)}"/></svg>`;
  return h`<svg class="art" aria-hidden="true" style="color:${c}">${raw(`<svg class="ground" viewBox="0 0 240 120" preserveAspectRatio="xMidYMid slice">${GROUND[card.family]()}</svg><svg viewBox="0 0 240 120"><path class="halo" d="M120 8 172 60 120 112 68 60z"/>${line(big, 'translate(82 22) scale(3.17)', 1.1, 'class="main"')}<path class="chip" d="M176 74h36v36h-36z"/>${line(small, 'translate(182 80)', 1.8)}</svg>`)}</svg>`;
}
// Fusion : les symboles de ses ingrédients, reliés.
export const fusionArt = (needs, cards) => h`<span class="blend" aria-hidden="true">${needs.map(id => art(cards[id], 'small'))}</span>`;
