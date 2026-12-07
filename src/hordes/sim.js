// Simulation sans interface, avec tous les modules du jeu (mêmes fichiers que games/hordes/index.html, sauf l'interface).
//   node src/hordes/sim.js [parties] [stratégie passif|actif] [mode rne|re|pande|tous]
// Exemple d'équilibrage : node src/hordes/sim.js 60 actif tous
// Variables : TRACE=1 (détail de la 1re partie), SEED=base des graines, DETAIL=1 (une ligne par partie).
global.window = global;
const G = '../../games/hordes/';
['data.js', 'data-ville.js', 'js/engine.js', 'js/ville.js', 'js/modes.js', 'js/social.js', 'js/perso-textes.js', 'js/perso.js',
  'desert-data.js', 'js/desert.js', 'js/fiche.js'].forEach(f => require(G + f));
const H = window.Hordes;
const N = +process.argv[2] || 20, strat = process.argv[3] || 'passif', arg = process.argv[4] || 'rne';
const types = arg === 'tous' ? ['rne', 're', 'pande'] : [arg];
const base = +process.env.SEED || 1000;

function playDay(s) {
  if (strat !== 'actif') return;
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

function run(type) {
  const res = [];
  for (let g = 0; g < N; g++) {
    const s = H.newGame({ pseudo: 'Test', job: 'basic', seed: base + g, mode: type });
    let guard = 0;
    while (!s.over && guard++ < 60) {
      playDay(s);
      H.act(s, 'endDay');
      if (process.env.TRACE && g === 0) { const n = s.news[s.news.length - 1]; console.log(type, 'J' + s.day, 'eau', s.town.water, 'att', n.zombies, 'def', n.def, 'morts', n.deads.length, 'vivants', s.citizens.filter(c => c.alive).length, 'chantiers', Object.keys(s.town.built).length); }
    }
    const last = s.news[s.news.length - 1] || {};
    res.push({ day: s.day, cause: s.me.cause, alive: s.citizens.filter(c => c.alive).length, built: Object.keys(s.town.built).length, water: s.town.water, z: last.zombies, def: last.def });
  }
  if (process.env.DETAIL) console.log(res.map(r => `J${r.day} survivants:${r.alive} chantiers:${r.built} eau:${r.water} att:${r.z}/def:${r.def} — ${r.cause}`).join('\n'));
  const d = res.map(r => r.day).sort((a, b) => a - b), m = d.reduce((a, x) => a + x, 0) / d.length;
  const sd = Math.sqrt(d.reduce((a, x) => a + (x - m) * (x - m), 0) / d.length), q = p => d[Math.min(d.length - 1, Math.floor(p * d.length))];
  const hist = {}; d.forEach(x => { hist[x] = (hist[x] || 0) + 1; });
  const causes = {}; res.forEach(r => { const c = (r.cause || '?').replace(/<[^>]+>/g, '').replace(/\d+/g, 'N').replace(/ pendant.*/, ''); causes[c] = (causes[c] || 0) + 1; });
  console.log(`${type.padEnd(5)} moyenne ${m.toFixed(1)} j · écart-type ${sd.toFixed(1)} · min ${d[0]} · q1 ${q(0.25)} · médiane ${q(0.5)} · q3 ${q(0.75)} · max ${d[d.length - 1]}`);
  console.log('      jours : ' + Object.keys(hist).map(k => `J${k}×${hist[k]}`).join(' '));
  console.log('      causes : ' + Object.keys(causes).map(k => `${k} ×${causes[k]}`).join(' ; '));
}
types.forEach(run);
