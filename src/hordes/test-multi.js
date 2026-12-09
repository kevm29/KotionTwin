// Vérifications du multijoueur (games/hordes/js/multi-moteur.js) : node src/hordes/test-multi.js
// Rejoue un journal d'actions comme le feraient plusieurs navigateurs et vérifie qu'ils obtiennent la même ville.
global.window = global;
const G = '../../games/hordes/';
['data.js', 'data-ville.js', 'js/engine.js', 'js/ville.js', 'js/modes.js', 'js/social.js', 'js/perso-textes.js', 'js/perso.js',
  'desert-data.js', 'js/desert.js', 'js/registre.js', 'js/chantiers.js', 'js/fiche.js', 'js/petiteville.js', 'js/ia.js', 'js/horloge.js',
  'js/multi-moteur.js', 'js/multi-social.js'].forEach(f => require(G + f));
const H = window.Hordes, M = H.multi, assert = require('assert');
let n = 0;
function t(name, f) { f(); n++; console.log('ok', name); }

const PARTIE = { code: 'TEST42', hote: 'hote-0001', opts: { seed: 12345, habitants: 3, mode: 'rne', jour: 5 } };
const T0 = 1700000000000, MIN = 5 * 60000 / 1440; // 1 minute de jeu en ms (24 h = 5 min)
function journal() {
  let seq = 0; const L = [];
  const add = (joueur, nom, args, ms) => L.push({ seq: ++seq, joueur, nom, args, ms });
  add('hote-0001', 'join', [{ pseudo: 'Kevin', job: 'collec' }], T0);
  add('ami-00002', 'join', [{ pseudo: 'Ami', job: 'guardian' }], T0 + 1000);
  add('ami-00003', 'join', [{ pseudo: 'Pote', job: 'basic' }], T0 + 2000);
  add('intrus-04', 'join', [{ pseudo: 'Trop', job: 'basic' }], T0 + 2500); // ville pleine
  const S = T0 + 3000;
  add('hote-0001', 'start', [], S);
  let m = 5;
  const at = min => S + Math.round(min * MIN);
  add('hote-0001', 'act', ['door'], at(m++));
  add('hote-0001', 'act', ['goOut'], at(m++));
  add('ami-00002', 'act', ['takeWater'], at(m++));
  add('ami-00002', 'act', ['withdraw', 'wood'], at(m++));
  add('ami-00003', 'act', ['withdraw', 'wood'], at(m++));
  add('hote-0001', 'act', ['move', 1, 0], at(m)); m += 15;
  add('hote-0001', 'act', ['search'], at(m)); m += 30;
  add('ami-00003', 'act', ['goOut'], at(m++));
  add('ami-00003', 'act', ['endDay'], at(m++)); // interdit : minuit ne se déclenche pas à la main
  add('ami-00002', 'clock', [0], at(m++));      // pas le créateur : ignoré
  add('hote-0001', 'clock', [0], at(200));      // pause
  add('ami-00002', 'act', ['takeWater'], at(200) + 60000); // en pause : refusé
  add('hote-0001', 'clock', [4], at(200) + 120000);        // reprise en ×4
  add('hote-0001', 'act', ['move', -1, 0], at(200) + 120000 + 1000);
  add('ami-00002', 'act', ['takeWater'], at(200) + 120000 + Math.round(900 * MIN / 4)); // ×4 : 900 min de jeu plus tard, jour 2 (minuit est passé)
  return L;
}
function rejoue(L, upto) {
  const g = M.lobby(PARTIE);
  const res = [];
  L.forEach(e => { if (upto == null || e.seq <= upto) res.push(M.apply(g, e)); });
  return { g, res };
}
const sig = s => JSON.stringify(M.clone(s), (k, v) => (k === 'me' ? undefined : v));

t('places : 3 joueurs au plus, le 4e attend dehors', () => {
  const { g } = rejoue(journal(), 4);
  assert.strictEqual(g.seats.length, 3);
  assert.deepStrictEqual(g.seats.map(x => x.pseudo), ['Kevin', 'Ami', 'Pote']);
});
t('lancement : une ville de 3 joueurs sans citoyen simulé', () => {
  const { g } = rejoue(journal(), 5);
  const s = g.state;
  assert(s && s.players.length === 3 && s.citizens.length === 0 && s.habitants === 3);
  assert.strictEqual(s.players[1].job, 'guardian');
  assert.strictEqual(s.players[0].name, 'Kevin');
});
t('banque commune : deux joueurs prennent du bois, la banque baisse de 2', () => {
  const avant = rejoue(journal(), 8).g.state.town.bank.wood || 0;
  const { g, res } = rejoue(journal(), 10);
  assert.strictEqual((g.state.town.bank.wood || 0), avant - 2);
  assert(res[9].res.ok && res[9].who === 'ami-00003');
  assert(M.player(g.state, 'ami-00002').bag.some(i => i.k === 'wood'));
});
t('fouille de l\'hôte : en cours 30 min après, finie par l\'horloge commune 2 h après', () => {
  let k = M.player(rejoue(journal(), 13).g.state, 'hote-0001');
  assert(k.out && k.busy && k.busy.a === 'search', 'Kevin fouille encore');
  const { g } = rejoue(journal(), 16);
  k = M.player(g.state, 'hote-0001');
  assert(!k.busy, 'fouille terminée');
  assert(g.state.log.some(l => l.w === 'hote-0001'), 'le journal de Kevin a ses lignes personnelles');
});
t('minuit à la main interdit, horloge réservée au créateur, actions refusées en pause', () => {
  const { g, res } = rejoue(journal(), 16);
  assert.strictEqual(res[13], null, 'endDay ignoré');
  assert.strictEqual(res[14], null, 'horloge d\'un ami ignorée');
  assert.strictEqual(g.state.day, 1);
  assert.strictEqual(g.state.net.speed, 0, 'pause du créateur');
  const r2 = rejoue(journal(), 17);
  assert(!r2.res[16].res.ok && /pause/.test(r2.res[16].res.msg));
  const t1 = r2.g.state.time;
  const r3 = rejoue(journal(), 18);
  assert.strictEqual(r3.g.state.net.speed, 4);
  assert(r3.g.state.time - t1 <= 1, 'l\'heure n\'a pas bougé pendant la pause');
});
t('minuit c\'est minuit : l\'attaque part toute seule, jour 2', () => {
  const { g } = rejoue(journal());
  const s = g.state;
  
  assert(s.news.length >= 2);
  s.players.forEach(p => assert(Array.isArray(p.nightNews), 'Gazette personnelle de ' + p.name));
  // Pote, sorti puis silencieux, a été ramené en ville par l'IA avant minuit
  const pote = M.player(s, 'ami-00003');
  assert(pote.alive && !pote.out && pote.ai, 'Pote sauvé par l\'IA : ' + pote.cause);
  assert(M.player(s, 'ami-00002').alive && !s.over, 'Ami, resté en ville, est vivant');
  assert.strictEqual(s.day, 2);
  assert.strictEqual(M.player(s, 'ami-00002').wellTaken, 1, 'Ami a repris sa ration au jour 2');
});
t('même ville pour tous : rejouer d\'un coup ou avancer seconde par seconde donne le même état', () => {
  const L = journal();
  const a = rejoue(L).g.state;
  // navigateur « affichage » : état confirmé + copie avancée à l'heure courante, recopiée à chaque nouvelle action
  const g = M.lobby(PARTIE); let view = null;
  L.forEach(e => {
    if (g.state && view) { // avance la vue jusqu'à juste avant l'action, par pas de 3 s
      const last = e.ms; for (let ms = g._ms || last; ms < last; ms += 3000) M.advanceTo(view, Math.floor(M.clockAt(view, ms)));
    }
    M.apply(g, e); g._ms = e.ms;
    if (g.state) view = M.clone(g.state, 'ami-00002');
  });
  assert.strictEqual(sig(view), sig(a));
  assert.strictEqual(view.me.id, 'ami-00002');
});
t('copie : s.me reste un des joueurs', () => {
  const s = rejoue(journal(), 10).g.state;
  const c = M.clone(s, 'ami-00003');
  assert(c.players.indexOf(c.me) === 2);
  c.me.pa = 0;
  assert.notStrictEqual(M.player(s, 'ami-00003').pa, 0);
});
t('joueur absent : une IA le ramène en ville ; de retour, il reprend la main au lever du jour', () => {
  let seq = 0; const L = [];
  const add = (joueur, nom, args, ms) => L.push({ seq: ++seq, joueur, nom, args, ms });
  add('hote-0001', 'join', [{ pseudo: 'Kevin', job: 'basic' }], T0);
  add('ami-00002', 'join', [{ pseudo: 'Ami', job: 'basic' }], T0);
  const S = T0 + 1000, at = min => S + Math.round(min * MIN);
  add('hote-0001', 'start', [], S);
  add('hote-0001', 'act', ['door'], at(2));
  add('ami-00002', 'act', ['goOut'], at(3));
  add('ami-00002', 'act', ['move', 1, 0], at(4));
  add('ami-00002', 'act', ['move', 1, 0], at(20));
  // Kevin reste là (signe de vie toutes les 30 s), Ami disparaît
  for (let ms = at(30); ms < at(1000); ms += 30000) add('hote-0001', 'act', ['noop'], ms);
  const g = M.lobby(PARTIE); let res = [];
  L.forEach(e => res.push(M.apply(g, e)));
  M.advanceTo(g.state, 1000);
  const s = g.state, ami = M.player(s, 'ami-00002'), kev = M.player(s, 'hote-0001');
  assert(ami.ai && !kev.ai, 'Ami passe à l\'IA, pas Kevin');
  assert(ami.alive && !ami.out, 'l\'IA a ramené Ami en ville');
  assert(ami.drank, 'l\'IA a fait boire Ami');
  assert(ami.pa < 3, 'l\'IA a dépensé les PA d\'Ami (' + ami.pa + ')');
  assert(s.log.some(l => /ne répond plus/.test(l.h) && !l.w), 'tout le monde est prévenu');
  // Ami revient au jour 1 : ses actions sont refusées jusqu'au lever du jour
  const back = { seq: ++seq, joueur: 'ami-00002', nom: 'act', args: ['noop'], ms: at(1001) };
  M.apply(g, back);
  assert(ami.back && ami.ai);
  const r = M.apply(g, { seq: ++seq, joueur: 'ami-00002', nom: 'act', args: ['takeWater'], ms: at(1002) });
  assert(!r.res.ok && /IA/.test(r.res.msg));
  M.advanceTo(s, 1030); // après minuit
  assert.strictEqual(s.day, 2);
  assert(!ami.ai && ami.alive, 'Ami reprend son personnage au jour 2');
  assert(M.apply(g, { seq: ++seq, joueur: 'ami-00002', nom: 'act', args: ['takeWater'], ms: msAtAbs(s, 1035) }).res.ok);
});
t('entre joueurs : don, vol chez un absent, plaintes et bannissement, discussion', () => {
  const s = H.newGame({ seed: 3, jour: 5, habitants: 3, mode: 'rne', joueurs: [{ id: 'aaaa1111', pseudo: 'A' }, { id: 'bbbb2222', pseudo: 'B' }, { id: 'cccc3333', pseudo: 'C' }] });
  s.net = { host: 'aaaa1111', ref: 0, base: 0, speed: 1, seen: {} };
  const [a, b, c] = s.players, as = (p, ...x) => H._.withMe(s, p, () => H.act(s, ...x));
  // don en ville
  const k = a.bag[0].k;
  assert(as(a, 'pvGive', 'bbbb2222', 0).ok);
  assert(b.bag.some(i => i.k === k) && !a.bag.some(i => i.k === k));
  // vol : impossible quand B est chez lui, possible quand il est dehors, un seul par jour
  b.chest.push({ k: 'wood' }, { k: 'metal' });
  assert(!as(a, 'pvSteal', 'bbbb2222', 0).ok, 'B est en ville');
  b.out = true;
  const r = as(a, 'pvSteal', 'bbbb2222', 0);
  assert(r.ok && a.bag.some(i => i.k === 'wood'), r.msg);
  assert(!as(a, 'pvSteal', 'bbbb2222', 0).ok, 'un vol par jour');
  assert(b.log === undefined && (s.log.some(l => /volant/.test(l.h) && !l.w) || s.log.some(l => l.w === 'bbbb2222' && /volé/.test(l.h))), 'vol repéré (public) ou signalé à la victime');
  b.out = false;
  // plaintes : il faut la majorité des autres joueurs vivants (2 sur 2)
  assert(as(a, 'pvComplain', 'cccc3333').ok && !c.banned);
  assert(!as(a, 'pvComplain', 'cccc3333').ok, 'une seule plainte par joueur');
  assert(as(b, 'pvComplain', 'cccc3333').ok && c.banned, 'banni à la majorité');
  const r2 = as(c, 'withdraw', Object.keys(s.town.bank)[0]);
  assert(!r2.ok && /banni/.test(r2.msg), 'un banni ne prend plus à la banque');
  assert(!as(c, 'takeWater').ok);
  // discussion : même mort
  assert(as(a, 'pvSay', '  Salut   la ville  ').ok);
  c.alive = false;
  assert(as(c, 'pvSay', 'Je hante la banque').ok);
  assert.deepStrictEqual(s.chat.map(m => m.n + ':' + m.m), ['A:Salut la ville', 'C:Je hante la banque']);
});
function msAtAbs(s, A) { return s.net.ref + (A - s.net.base) * MIN / s.net.speed; }
console.log(n + ' vérifications réussies');
