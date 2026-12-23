// Traduit les événements de la simulation en effets, sons, secousses et messages. Aucun calcul de règle ici.
export function consume(app) {
    const { game: g, fx, horde, sound, ui, options } = app; let shots = 0;
    for (const e of g.drain()) switch (e.type) {
      case 'spawn': horde.spawn(e.foe); break;
      case 'warn': ui.arrow(app.project(e.x, 2, -38), e.kind === 'Z021' ? '⬢ Brute' : '▲ Spitter'); sound.play(e.kind === 'Z021' ? 'brute' : 'spitter', e.x); break;
      case 'fire': app.shot = true; app.aimPoint = e.end; fx.muzzle(app.turret.muzzle, e.end, e.weapon, g.signature > 0); if (shots++ < 2) sound.shot(e.weapon, g.pilot.x * 0.4, g.gun.heat); app.bump(e.weapon === 'W017' ? 0.16 : 0.07); if (e.end.miss && e.end.ground) fx.ground(e.end, app.ray.d, e.weapon === 'W017'); break;
      case 'hit': if (e.zone === 'plate' || (e.foe.boss && !e.foe.open)) { fx.sparks(e.p.x, e.p.y, e.p.z, 7, 6, e.d); sound.play('plate', e.foe.x); ui.mark('plate'); } else { fx.blood(e.p, e.d, e.zone === 'head' ? 14 : 7); if (g.weapon === 'W017') fx.ice(e.p, 8); sound.play(e.zone === 'head' ? 'head' : 'flesh', e.foe.x); ui.mark(e.zone); } horde.flinch(e.foe, e.d, e.zone, e.p); break;
      case 'limb': horde.sever(e.foe, e.limb, e.d); fx.blood(e.p, e.d, 22, 1.3); break;
      case 'death': { const f = e.foe, big = f.max > 500; horde.die(f, e.dir, e.zone, e.burn); if (e.silent) break; fx.blood({ x: f.x, y: f.h * 0.6, z: f.z }, e.dir, big ? 40 : 18, big ? 1.8 : 1.15); if (fx.gore) fx.stain(f.x, f.z, big ? 3.6 : 1.6 + Math.random()); ui.mark('kill'); sound.play('death', f.x); if (e.credits) ui.fly(app.project(f.x, f.h, f.z), '+' + e.credits); app.stop = Math.max(app.stop, (big ? 0.06 : 0.018) * options.motion); if (big) { app.bump(0.6); fx.dust(f.x, f.z, 16, 1.4); sound.play('slam', f.x); } break; }
      case 'overheat': case 'reload': case 'reloaded': sound.play(e.type); if (e.type === 'overheat') for (let i = 0; i < 5; i++) { const m = app.turret.muzzle; fx.smoke(m.x, m.y, m.z + i * 0.25, 0.4, 0.5, 0.5); } break;
      case 'spit': case 'splash': sound.play(e.type, e.x ?? e.foe.x); if (e.type === 'splash') fx.splash(e); break;
      case 'critical': sound.play('critical', e.gen.x); ui.say('Générateur critique', e.gen.x < -2 ? 'à gauche' : e.gen.x > 2 ? 'à droite' : 'au centre', 1.2); break;
      case 'genDown': fx.explosion(e.gen.x, 1, e.gen.z, 1.2); sound.play('boom', e.gen.x); app.bump(1.1); break;
      case 'day': app.setSky(e.day, e.weather); ui.say('Jour ' + e.day, { 1: 'Visez. Rechargez avec R.', 2: 'Les Runners courent plus vite que la peur.', 3: 'Ils arrivent aussi par les rues latérales.', 4: 'Une Brute approche. Tenez le tir, surveillez la chaleur.', 6: 'Les Spitters frappent de loin.', 10: 'Dernière nuit.' }[e.day] ?? '', 3); break;
      case 'pulse': for (const o of g.gens) if (o.hp > 0) fx.ring(o.x, o.z, 34, [0.4, 1.9, 1.3], 1.1, 2.4); sound.play('pulse'); app.bump(0.5); break;
      case 'shop': app.later = { t: 1.7, run: () => { app.setMode('shop'); ui.shop(); } }; break;
      case 'skill': case 'signature': ui.say(e.name, '', 1.3); sound.play('skill'); fx.ring(g.pilot.x, 0, 7, e.type === 'signature' ? [3, 0.7, 1.7] : [1.6, 1.2, 0.5], 0.5); break;
      case 'judgment': ui.say('Judgment', 'Guidez le rayon', 2); sound.play('judgment'); app.white = options.calm ? 0.12 : 0.85; break;
      case 'boss': horde.spawn(e.foe); ui.say('Executioner', 'Il vient éteindre les générateurs, un par un.', 3); sound.play('roar'); app.bump(1); fx.explosion(0, 0.4, -34, 1.6); break;
      case 'bossStage': ui.say(['', 'Les barreaux', 'La rage'][e.stage], '', 1.8); sound.play('roar'); app.bump(1); break;
      case 'bossState': if (['drag', 'raise'].includes(e.state)) sound.play(e.state, g.boss.x); if (e.state === 'kneel') { sound.play('boom'); fx.explosion(g.boss.x, 1.6, g.boss.z + 0.5, 0.8); } break;
      case 'slam': fx.dust(e.x, e.z, 22, 1.4); fx.sparks(e.x, 0.3, e.z, 26, 9); fx.ring(e.x, e.z, 8, [2.2, 0.8, 0.4], 0.5); fx.stain(e.x, e.z, 3.2, [0.01, 0.009, 0.009], 0.8); sound.play('slam', e.x); app.bump(1); break;
      case 'waveEnd': fx.dust(e.side * 7, -0.4, 26, 1.5); app.bump(0.6); break;
      case 'pilotHit': app.hurt = 1; sound.play('slam'); app.bump(1.2); break;
      case 'victory': case 'defeat': sound.play(e.type === 'victory' ? 'win' : 'lose'); try { localStorage.setItem('dead-siege-last-result', JSON.stringify({ phase: g.phase, reason: g.reason, day: g.day, charge: g.charge, ...g.stats })); } catch { /* stockage indisponible */ } app.later = { t: e.type === 'victory' ? 3.4 : 1.8, run: () => { app.setMode('end'); ui.result(); } }; break;
    }
  }
