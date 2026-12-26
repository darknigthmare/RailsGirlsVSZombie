// B001, le modèle des autres boss. Il vient éteindre les générateurs, un par un.
export const B001 = {
  setup(s, b) { Object.assign(b, { x: 0, z: -34, state: 'enter', shield: 0, blows: 0 }); s.waves = []; },
  hit(s, b, c) {
    if (b.shield > 0) {
      b.shield -= c.value; c.zone = 'plate'; s.emit('hit', { ...c, foe: b }); c.value = 0; c.silent = true;
      if (b.shield <= 0) { b.shield = 0; b.state = 'kneel'; b.t = 0; b.open = true; s.emit('bossState', { state: 'kneel' }); }
    } else if (b.open && b.stage === 2 && c.zone === 'head') c.value *= 1.25;
  },
  step(s, b, dt) {
    const limits = [0.6, 0.25, 0], random = s.hordeRandom;
    if (b.stage < 2 && b.hp / b.max <= limits[b.stage]) {
      b.stage++; b.state = 'roar'; b.t = 0; b.open = false; s.healPilot(34);
      if (b.stage === 1) { b.shield = 3000; for (const x of [-6, -2, 2, 6]) s.spawn('Z001', x, -32); }
      s.emit('bossStage', { stage: b.stage });
    }
    const pace = (b.stage === 2 ? 1.5 : 1) * (b.slow > 0 ? 0.85 : 1), alive = s.gens.filter(g => g.hp > 0);
    const set = state => { b.state = state; b.t = 0; b.open = state === 'stuck' || state === 'kneel'; s.emit('bossState', { state, side: b.side }); };
    if (b.state === 'enter') { b.z += 1.6 * dt; if (b.z >= -24) set('pick'); }
    else if (b.state === 'roar') { if (b.t > 1.8) set('pick'); }
    else if (b.state === 'pick') { b.blows = 0; b.goal = alive.length && random() < 0.6 ? alive[Math.floor(random() * alive.length)] : null; set(b.goal ? 'drag' : 'raise'); b.side = s.pilot.x >= 0 ? 1 : -1; }
    else if (b.state === 'drag') { if (b.t > 1.5 / pace) set('charge'); }
    else if (b.state === 'charge') {
      const dx = b.goal.x - b.x, dz = b.goal.z - 1.8 - b.z, l = Math.hypot(dx, dz), move = 7 * pace * dt; b.heading = Math.atan2(dx, dz);
      if (l > move) { b.x += dx / l * move; b.z += dz / l * move; } else { s.hurtGen(b.goal, 70); s.emit('slam', { x: b.goal.x, z: b.goal.z }); set('stuck'); }
    } else if (b.state === 'stuck') { if (b.t > (b.stage === 2 ? 2.4 : 3)) set('back'); }
    else if (b.state === 'kneel') { if (b.t > 5) set('back'); }
    else if (b.state === 'back') { b.z -= 3 * dt; if (b.z < -20 || b.t > 3) set('pick'); }
    else if (b.state === 'raise' && b.t > 1.4 / pace) {
      // Le côté visé est annoncé au sol pendant toute l'armée du coup.
      s.emit('slam', { x: b.x, z: b.z + 2 }); s.waves.push({ side: b.side, z: b.z + 2 }); b.blows++; b.side = -b.side; set(b.stage === 2 && b.blows < 3 ? 'raise' : 'stuck');
    }
    if (b.state !== 'charge') b.heading += (Math.atan2(s.pilot.x - b.x, -b.z) - b.heading) * Math.min(1, dt * 4);
    for (const w of s.waves) {
      w.z += 16 * dt;
      if (!w.done && w.z >= -0.6) { w.done = true; (s.eachSeat ?? (f => f()))(() => { if (Math.sign(s.pilot.x || 1) === w.side && Math.abs(s.pilot.x) > 0.6) s.hurtPilot(34); }); s.emit('waveEnd', { side: w.side }); }
    }
    s.waves = s.waves.filter(w => !w.done);
  }
};
