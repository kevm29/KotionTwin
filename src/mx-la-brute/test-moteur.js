// Vérifications rapides du moteur JS de La Brute : node src/mx-la-brute/test-moteur.js [combats]
// (la conformité au client Flash d'origine se vérifie avec src/mx-la-brute/test-flash.html)
'use strict';
const LB = require('../../games/mx-la-brute/js/moteur.js');
const N = Number(process.argv[2] || 3000);
const r = new LB.Rand(42);
let ecarts = {}, tours = 0, max = 0;
for (let i = 0; i < N; i++) {
  const l0 = 1 + r.random(80), d = r.random(7) - 3, l1 = Math.max(1, l0 + d);
  const a = new LB.Arena(r.random(1e9));
  a.addGladiator(1 + r.random(1e9), 0, '', l0, null, 'A');
  a.addGladiator(1 + r.random(1e9), 1, '', l1, null, 'B');
  if (i % 5 === 0) a.setTeamProperty(1, { _poi: true, _sab: true, _st: null });
  a.fight();
  if (a.teamWin == null) throw new Error('combat sans vainqueur ' + i);
  const k = l0 - l1; (ecarts[k] = ecarts[k] || [0, 0])[a.teamWin === 0 ? 0 : 1]++;
  tours += a.history.length; max = Math.max(max, a.history.length);
}
// déterminisme : même graine, même combat
const f = () => { const a = new LB.Arena(1234); a.addGladiator(77, 0, '', 20, [5, 9, 1], 'A'); a.addGladiator(88, 1, '', 20, null, 'B'); a.fight(); return JSON.stringify(a.history); };
if (f() !== f()) throw new Error('combat non déterministe');
// prévisualisation du niveau = ce que setLevels applique
for (let i = 0; i < 200; i++) {
  const id = 1 + r.random(1e9), n = 1 + r.random(60), bits = [r.random(256), r.random(256), r.random(256), r.random(256), r.random(256), r.random(256), r.random(256), r.random(256)];
  const ch = LB.Gladiator.preview(id, n, bits);
  const g = new LB.Gladiator(id); g.setLevels(n + 1, bits);
  const h = g.history[n]; if (JSON.stringify(h.choices) !== JSON.stringify(ch.slice(0, 2))) throw new Error('preview ' + id + ' ' + n);
  // 2e paire (4 choix) : avec le bit « alt » du niveau n, setLevels tire bien la paire ch[2], ch[3]
  const alt = []; alt[n >> 3] = 1 << (n & 7); LB.Gladiator.ALTS[id] = alt;
  const g2 = new LB.Gladiator(id); g2.setLevels(n + 1, bits); delete LB.Gladiator.ALTS[id];
  if (JSON.stringify(g2.history[n].choices) !== JSON.stringify(ch.slice(2))) throw new Error('preview alt ' + id + ' ' + n);
}
console.log(N + ' combats, ' + (tours / N).toFixed(1) + ' actions en moyenne (max ' + max + ')');
console.log('victoires de A selon l\'écart de niveau :', Object.keys(ecarts).sort((x, y) => x - y).map(k => k + ' : ' + Math.round(100 * ecarts[k][0] / (ecarts[k][0] + ecarts[k][1])) + ' %').join(', '));
console.log('OK');
