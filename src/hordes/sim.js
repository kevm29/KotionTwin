// Simulation sans interface : node src/hordes/sim.js [parties] [stratégie passif|actif] [mode rne|re|pande]
// Sert à équilibrer le moteur (games/hordes/js/engine.js).
global.window = global;
require('../../games/hordes/data.js');
require('../../games/hordes/js/engine.js');
require('../../games/hordes/js/modes.js');
const H = window.Hordes;
const N = +process.argv[2] || 20, mode = process.argv[3] || 'passif', type = process.argv[4] || 'rne';
const res = [];
for (let g = 0; g < N; g++) {
  const s = H.newGame({ pseudo: 'Test', job: 'basic', seed: 1000 + g, mode: type });
  let guard = 0;
  while (!s.over && guard++ < 60) {
    if (mode === 'actif') {
      H.act(s, 'takeWater');
      const w = s.me.bag.findIndex(i => i.k === 'water'); if (w >= 0) H.act(s, 'use', 'bag', w);
      // améliore sa maison si possible, puis met ses PA dans le chantier recommandé
      const nx = H.D.home[s.me.home + 1];
      if (nx) nx.req.forEach(r => { for (let n = 0; n < r.n; n++) H.act(s, 'withdraw', r.key); });
      H.act(s, 'homeUp');
      s.me.bag.forEach((it, i) => { if (it.k !== 'water' && !H.hasType(it.k, 'JobTool') && !H.hasType(it.k, 'SoulLocked')) H.act(s, 'deposit', 'bag', i); });
      const b = H.D.buildings.find(b => H.available(s, b) && (s.town.progress[b.key] != null || !H.missingRes(s, b).length));
      if (b) H.act(s, 'build', b.key, s.me.pa);
    }
    H.act(s, 'endDay');
    if (process.env.TRACE && g === 0) { const n = s.news[s.news.length - 1]; console.log('J' + s.day, 'eau', s.town.water, 'att', n.zombies, 'def', n.def, 'morts', n.deads.length, 'maison', s.me.home, 'chantiers', Object.keys(s.town.built).join(',')); }
  }
  const last = s.news[s.news.length - 1];
  res.push({ day: s.day, cause: s.me.cause, alive: s.citizens.filter(c => c.alive).length, built: Object.keys(s.town.built).length, water: s.town.water, z: last.zombies, def: last.def });
}
console.log(res.map(r => `J${r.day} survivants:${r.alive} chantiers:${r.built} eau:${r.water} att:${r.z}/def:${r.def} — ${r.cause}`).join('\n'));
console.log('moyenne jour atteint :', (res.reduce((a, r) => a + r.day, 0) / res.length).toFixed(1));
