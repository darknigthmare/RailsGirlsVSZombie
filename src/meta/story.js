// Scènes de campagne : { briefing: [{ who, text }], radio: [{ day, who, text }], outro: [{ who, text }] }.
export const STORY = {};
export const storyOf = n => STORY[n] ?? { briefing: [], radio: [], outro: [] };
