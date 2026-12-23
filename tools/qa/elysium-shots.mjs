// Scénarios de tools/qa/elysium.mjs : chacun ouvre une vue, agit, photographie, et renvoie ce qu'il a constaté.
const make = (page, chapter, more = '') => page.evaluate(`make(${chapter}, (p, life) => { ${more} })`), settle = (page, n) => page.evaluate(`settle(${n ?? 0})`), step = (page, n = 14, dt = 0.12) => page.evaluate(`step(${n}, ${dt})`);
const room = async (page, id) => { await page.evaluate(`hub.map(); hub.show('room', '${id}')`); await step(page, 12, 0.3); };
export const SHOTS = {
  debut: async (page, shot) => { await make(page, 1); const ms = await settle(page); await step(page, 14, 0.2); await shot(); return `moulage ${ms} ms, ${await page.evaluate(() => JSON.stringify(app.renderer.info.render))}`; },
  complet: async (page, shot) => { await make(page, 20, 'p.data.evening.moments = 1;'); const ms = await settle(page); await step(page, 14, 0.2); await shot(); return `moulage ${ms} ms, ${await page.evaluate(() => JSON.stringify(app.renderer.info.render))}`; },
  salles: async (page, shot) => { await make(page, 20); await settle(page); await page.evaluate(() => { hub.root.style.opacity = 0; }); for (let i = 1; i <= 36; i += 1) { const id = 'Q' + String(i).padStart(2, '0'); await page.evaluate(`hub.depot.room('${id}')`); await step(page, 5, 0.6); await shot('-' + id); } await page.evaluate(() => { hub.root.style.opacity = 1; }); }
};
