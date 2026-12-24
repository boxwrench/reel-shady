// node test/balance.js   A bot fishes set-ups many times and prints how they do.
// Run it before and after changing data.js or sim.js. Numbers are averages for a 5 minute trip.
const g = require('./load');

function fish(S, E, spot, o) {
  const G = g.mkTrip(S, E, spot), l = g.LURES[S.lure], dt = 1 / 30, out = { bites: 0, landed: 0, hung: 0, refused: {} };
  let twitch = 0, lastCast = -1, sinceCast = 0, phase = '', reactAt = 0, seen = '', rest = 0, over = 0;
  if (o.speed !== undefined) S.speed = o.speed;
  for (let t = 0; t < 300; t += dt) {
    const inp = { reel: false, lean: 0, twitch: false, tap: false };
    if (G.mode === 'idle') { g.doCast(G, o.power || .95); G.rl = 0; }
    else if (G.mode === 'work') {
      if (G.bare) inp.reel = true;
      else if (l.bait || g.rigOf(S) === 'bobber') { if (G.soak > 45) G.rl = 1; inp.reel = !!G.rl; }
      else {
        if (G.casts !== lastCast) { lastCast = G.casts; sinceCast = 0; }
        if ((sinceCast += dt) > (o.sink || 0)) {
          inp.reel = (sinceCast % 2) / 2 < l.do.rf[0] * 1.02;
          if ((twitch += dt * l.do.tw[0]) >= 1) { twitch--; inp.twitch = true; }
        }
      }
    }
    else if (G.mode === 'bite') inp.tap = G.bite.t >= G.bite.nib + .35;
    else if (G.mode === 'snag') inp.twitch = Math.random() < .15;
    else if (G.mode === 'fight') {              // a person: slow to notice each change, reels a bit too long
      const F = G.f, now = F.ph + F.dir;
      if (phase !== now) { phase = now; reactAt = t + g.rand(.3, .75); }
      if (t >= reactAt) seen = now;
      if (F.ph === 'sulk') inp.lean = Math.floor(t / .45) % 2 ? 1 : -1;
      else if (seen.startsWith('run')) inp.lean = seen.endsWith('-1') ? 1 : -1;
      else if (seen.startsWith('rest')) { over = F.T > .88 ? over + dt : 0; if (over > .4) { rest = .5; over = 0; } inp.reel = (rest -= dt) <= 0; }
    }
    else if (G.mode === 'land') { out.landed++; g.finish(G, true); }
    g.tick(G, dt, inp);
    for (const e of G.ev) {
      if (e.k === 'hit' || e.k === 'nibble') out.bites++;
      if (e.k === 'snag') out.hung++;
      if (e.k === 'refuse') out.refused[e.why] = (out.refused[e.why] || 0) + 1;
    }
    G.ev.length = 0;
  }
  return out;
}

function run(name, gear, month, tod, spot, o = {}, n = 30) {
  const sum = { bites: 0, landed: 0, hung: 0, refused: {} };
  for (let i = 0; i < n; i++) {
    const S = Object.assign(g.newSave(), { lvl: o.lvl || 3, trips: 1 }, gear), E = g.mkEnv(month, tod);
    Object.assign(E, o.env);
    const r = fish(S, E, spot, o);
    for (const k of ['bites', 'landed', 'hung']) sum[k] += r[k];
    for (const k in r.refused) sum.refused[k] = (sum.refused[k] || 0) + r.refused[k];
  }
  const why = Object.entries(sum.refused).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0]).join(', ');
  console.log(name.padEnd(44), 'bites', (sum.bites / n).toFixed(1).padStart(4), ' landed', (sum.landed / n).toFixed(1).padStart(4), ' hung up', (sum.hung / n).toFixed(1).padStart(4), '  refused for:', why || '-');
}

function present(id, spot, months, tods, n = 6000) {
  let k = 0;
  for (let i = 0; i < n; i++) if (g.LEGENDS[id].ok(g.mkEnv(months[i % months.length], tods[i % tods.length]), spot)) k++;
  return Math.round(k / n * 100) + '%';
}

const plant = { plant: 'trout', days: 1 }, dough = { lure: 'dough', leader: 24 };
run('Trout, dough, 2nd dock, Jan, day after plant', dough, 0, 1, 'dock2', { env: plant });
run('Dough, 2nd dock, Aug midday (few trout)', dough, 7, 2, 'dock2');
run('Trout, mini jig on 4 lb, ramp, Dec', { lure: 'mini' }, 11, 1, 'ramp', { speed: 0, env: plant });
run('Trout, mini jig on 30 lb braid (wrong line)', { lure: 'mini', line: 'b30' }, 11, 1, 'ramp', { speed: 0, env: plant });
run('Catfish, liver, 1st dock, Jul evening', { lure: 'liver', rod: 'med', line: 'f12' }, 6, 4, 'dock1');
run('Bass, stick worm, Lake Boris, May', { lure: 'stick', rod: 'med', line: 'm8' }, 4, 1, 'arroyo', { speed: 0, sink: 3, power: .55 });
run('Bass, creature, Island Pond bank, May', { lure: 'hog', rod: 'mh', line: 'f12' }, 4, 1, 'bank', { speed: 0, sink: 3, power: .42 });
console.log('\nHow often a legend is in the water at all');
console.log('  Old Kaiser, 1st dock, Jul to Sep evenings   ', present('kaiser', 'dock1', [6, 7, 8], [4]));
console.log('  Island Ghost, bank, right months and light  ', present('ghost', 'bank', [3, 4, 5, 8, 9, 10], [0, 4]));
console.log('  Bolt, ramp, Nov and Dec                     ', present('bolt', 'ramp', [10, 11], [0, 1, 2, 3, 4]));
