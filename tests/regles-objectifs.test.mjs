// Les objectifs s'écrivent dans src/sim : en anglais, aucun ne doit rester en français, ni en combat, ni en pause, ni au bilan.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, bible } from '../src/sim/siege.js';
import { setLang, english, say, pct, colon } from '../src/ui/text.js';
import { aim, count } from '../src/ui/goals.js';
import { keyName } from '../src/ui/settings.js';
import { MISSIONS, FESTIVAL_MISSIONS, FACTION_MISSIONS } from '../src/meta/missions.js';
import { missionConfig } from '../src/meta/campaign.js';

const FR = /[éèêàçùîôœ]|\b(le|la|les|des|du|une?|jours|avec|sans|pour|Abattre|Vague|Rapporter)\b/i;
const goals = s => [s.mode.objective?.(s)].flatMap(o => (o ? [typeof o === 'string' ? { text: o } : o, o.secondary, ...(o.list ?? [])] : [])).concat(s.task ? { text: s.task.text } : [], s.mission?.line ? { text: s.mission.line } : []).filter(Boolean);
test('tous les objectifs des modes, chapitres et missions se lisent en anglais', async () => {
  const cases = [...Object.keys(bible.modes).map(mode => ({ mode })), ...bible.chapters.map((c, i) => ({ mode: 'MODE002', chapter: i + 1, map: c.map })), ...[...MISSIONS, ...FESTIVAL_MISSIONS, ...FACTION_MISSIONS].flatMap(m => [missionConfig(m.id), { mode: 'MODE002', map: m.map, mission: { id: m.id, name: m.name, type: m.type } }])];
  setLang('en'); await english(); await new Promise(r => setTimeout(r)); try {
    const bad = new Set(), look = (s, tag) => { for (const o of goals(s)) { const text = aim(o); assert.ok(text, tag); if (FR.test(text)) bad.add(`${tag} ${text}`); if (o.unit && FR.test(say(o.unit))) bad.add(o.unit); } };
    for (const c of cases) { const s = new Siege({ seed: 3, ...c }), tag = `${c.mode} ${c.chapter ?? c.mission?.id ?? ''}`; s.startDay(); look(s, tag); if (!s.rules.noCharge || s.rules.boss) { s.startBoss(); look(s, tag + ' boss'); } }
    for (const [fr, en] of [['Bande 2 / 4', 'Bande 2 / 4'], ['Bus : un groupe perdu', 'Bus: one group lost'], ['12 / 54 à l’abri', '12 / 54 safe'], ['1 générateur debout, 1 à garder', '1 generator standing, 1 to keep'], ['Couvrir les ambulances : 1 / 2', 'Cover the ambulances: 1 / 2'], ['Vague 12 : secteur Nord-Est', 'Wave 12: North-East sector'], ['Rapporter : Souvenir', 'Bring back: Keepsake'], ['Détruire le barrage', 'Destroy the roadblock']]) assert.equal(say(fr), en);
    assert.deepEqual([...bad], []); assert.equal(count({ value: 6, goal: 60, unit: '%' }), '6 / 60%'); assert.equal(pct(1), '1%'); assert.equal(colon(), ': '); assert.equal(keyName('Mouse0'), 'Left click'); assert.equal(keyName('Escape'), 'Esc');
  } finally { setLang('fr'); }
  assert.equal(count({ value: 6, goal: 60, unit: '%' }), '6 / 60 %'); assert.equal(keyName('Mouse0'), 'Clic G'); assert.equal(aim('Charger Judgment'), 'Charger Judgment');
});
