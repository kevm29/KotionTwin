// Vérifications de l'horloge en temps réel (games/hordes/js/engine.js, « horloge ») : node src/hordes/test-horloge.js
// Charge tous les modules du jeu, comme sim.js.
global.window = global;
const G = '../../games/hordes/';
['data.js', 'data-ville.js', 'js/engine.js', 'js/ville.js', 'js/modes.js', 'js/social.js', 'js/perso-textes.js', 'js/perso.js',
  'desert-data.js', 'js/desert.js', 'js/fiche.js', 'js/registre.js'].forEach(f => require(G + f));
const H = window.Hordes, assert = require('assert');
let n = 0;
function t(name, f) { f(); n++; console.log('ok', name); }
// une partie dehors, sur une zone voisine sans zombie et encore riche
function dehors(opts) {
  const s = H.newGame(Object.assign({ pseudo: 'Test', job: 'basic', seed: 7, mode: 'rne' }, opts));
  s.me.pa = 30; s.town.door = 'open'; H.act(s, 'goOut');
  const z = H.zone(s, s.me.x + 1, s.me.y); z.z = 0; z.drop = 5;
  return s;
}
function tickJusque(s, max) { let r; for (let i = 0; i < max && s.me.busy; i++) r = H.act(s, 'tick', 1); return r; }

t('conversion : 24 h de jeu = 5 min réelles, une fouille de 2 h = 25 s', () => {
  const s = H.newGame({ seed: 1, jour: 5 });
  assert(H.temps.realtime(s));
  assert.strictEqual(H.temps.realMs(s, 24 * 60), 5 * 60000);
  assert.strictEqual(H.temps.realMs(s, H.temps.searchTime(s)), 25000);
  assert.strictEqual(H.temps.realMs(s, H.temps.MOVE_TIME), Math.round(10 * 5 * 60000 / 1440));
  const l = H.newGame({ seed: 1, jour: 20 });
  assert.strictEqual(H.temps.realMs(l, 120), 100000, '24 h = 20 min : fouille de 1 min 40');
  assert(!H.temps.realtime(H.newGame({ seed: 1 })), 'sans réglage : temps classique (simulateur)');
});

t('déplacement en temps réel : 10 min d\'attente, puis arrivée', () => {
  const s = dehors({ jour: 5 }), x = s.me.x, t0 = s.time;
  const r = H.act(s, 'move', 1, 0);
  assert(r.ok && r.busy && s.me.busy, 'en chemin');
  assert.strictEqual(s.me.x, x, 'pas encore arrivé'); assert.strictEqual(s.time, t0, 'l\'heure n\'a pas sauté');
  assert(!H.act(s, 'move', 1, 0).ok, 'pas deux actions à la fois');
  H.act(s, 'tick', 9); assert(s.me.busy && s.me.x === x);
  const fin = H.act(s, 'tick', 1);
  assert(!s.me.busy && s.me.x === x + 1 && s.time === t0 + 10 && fin.done === 'move' && fin.refresh);
});

t('fouille : même résultat en classique et en temps réel (déterminisme)', () => {
  const a = dehors({}), b = dehors({ jour: 5 });
  H.act(a, 'move', 1, 0); H.act(b, 'move', 1, 0); tickJusque(b, 20);
  assert.strictEqual(a.time, b.time);
  const ra = H.act(a, 'search');
  const rb = H.act(b, 'search'); assert(rb.busy);
  H.act(b, 'tick', 119); assert(b.me.busy, 'encore 1 min');
  const fin = H.act(b, 'tick', 1);
  assert.strictEqual(fin.done, 'search'); assert.strictEqual(fin.msg, ra.msg);
  assert.deepStrictEqual(b.me.bag, a.me.bag); assert.strictEqual(a.time, b.time); assert.strictEqual(a.rng, b.rng);
});

t('fouineur : 1 h 30 ; une fouille s\'arrête avec cancel', () => {
  const s = dehors({ jour: 5, job: 'collec' }); H.act(s, 'move', 1, 0); tickJusque(s, 20);
  const t0 = s.time; H.act(s, 'search');
  assert.strictEqual(s.me.busy.until - t0, 90);
  H.act(s, 'tick', 30); assert(H.act(s, 'cancel').ok && !s.me.busy);
  assert.strictEqual(s.time, t0 + 30, 'le temps passé est perdu');
});

t('répit : une seule action sur une case trop forte, quelle que soit l\'heure', () => {
  const s = dehors({ jour: 5 }); H.zone(s, s.me.x + 1, s.me.y).z = 50; H.zone(s, s.me.x + 2, s.me.y).z = 0;
  H.act(s, 'move', 1, 0); tickJusque(s, 20);
  assert(H.outnumbered(s) && !H.zoneLost(s), 'répit en cours');
  H.act(s, 'tick', 300); assert(!H.zoneLost(s), 'le temps ne compte pas');
  const w = s.me.bag.length; assert(H.act(s, 'drop', 0).ok, 'une action');
  assert(H.zoneLost(s), 'répit utilisé : case perdue');
  assert(!H.act(s, 'move', 1, 0).ok, 'bloqué : il faut fuir');
});
t('répit : repartir tout de suite est permis', () => {
  const s = dehors({}); H.zone(s, s.me.x + 1, s.me.y).z = 50; H.zone(s, s.me.x + 2, s.me.y).z = 0;
  H.act(s, 'move', 1, 0); assert(!H.zoneLost(s));
  assert(H.act(s, 'move', 1, 0).ok, 'le pas pour repartir passe');
});
t('fouille en fond : on agit pendant qu\'elle avance, un pas l\'arrête', () => {
  const s = dehors({ jour: 5 }); H.act(s, 'move', 1, 0); tickJusque(s, 20);
  s.me.bag.push({ k: 'water' });
  assert(H.act(s, 'search').busy);
  H.act(s, 'tick', 30);
  assert(H.act(s, 'use', 'bag', s.me.bag.findIndex(i => i.k === 'water')).ok, 'boire pendant la fouille');
  assert(s.me.busy && s.me.busy.a === 'search', 'la fouille continue');
  assert(!H.act(s, 'search').ok, 'pas deux fouilles');
  const r = H.act(s, 'move', -1, 0); assert(r.ok && /arrêtez de fouiller/.test(r.msg));
  tickJusque(s, 20); assert(!s.me.busy);
});

t('minuit arrive tout seul : attaque, puis jour 2 à 7 h', () => {
  const s = H.newGame({ seed: 3, jour: 5, mode: 'rne' });
  s.me.drank = true;
  const r = H.act(s, 'tick', 24 * 60);
  assert(r.night && r.nightResult, 'minuit sonne');
  assert.strictEqual(s.day, 2); assert.strictEqual(s.time, H.DAY_START);
});

t('minuit, c\'est minuit : l\'attaque part même pendant une action', () => {
  const s = dehors({ jour: 5 }); s.time = 23 * 60 + 55;
  H.act(s, 'move', 1, 0); assert(s.me.busy);
  const r = H.act(s, 'tick', 10);
  assert(r.night && s.day === 2 && !s.me.busy, 'attaque à minuit, attente effacée');
});

t('l\'horloge s\'arrête dans une ruine (sans oxygène)', () => {
  const s = H.newGame({ seed: 5, jour: 5 }); s.me.out = true; s.me.explo = { r: 0, x: 8, y: 0 };
  const t0 = s.time; H.act(s, 'tick', 60); assert.strictEqual(s.time, t0);
});

t('frapper aux portes : 10 min d\'attente', () => {
  const s = H.newGame({ seed: 6, jour: 5 }); s.me.out = true; s.town.door = 'closed'; const t0 = s.time;
  assert(H.act(s, 'knock').busy); H.act(s, 'tick', 10);
  assert(!s.me.busy && s.time === t0 + 10);
});

console.log(n + ' vérifications réussies');
