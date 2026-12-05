// Vérifications du module ville (games/hordes/js/ville.js) : node src/hordes/test-ville.js
global.window = global;
require('../../games/hordes/data.js');
require('../../games/hordes/data-ville.js');
require('../../games/hordes/js/engine.js');
require('../../games/hordes/js/ville.js');
const H = window.Hordes, assert = require('assert');
let n = 0;
function t(name, f) { f(); n++; console.log('ok', name); }
function game(job) { const s = H.newGame({ pseudo: 'Test', job: job || 'basic', seed: 42 }); s.me.pa = 30; return s; }
function build(s, k) { s.town.built[k] = s.day; H.fire('finishBuilding', s, H.BUILD[k]); }

t('vote et évolution de la Pompe', () => {
  const s = game(); build(s, 'pump'); const w = s.town.water;
  assert(H.act(s, 'voteUp', 'pump').ok);
  assert(!H.act(s, 'voteUp', 'pump').ok, 'un seul vote par jour');
  s.citizens.forEach(c => c.alive = false); // personne d'autre ne vote
  H.act(s, 'takeWater'); H.act(s, 'use', 'bag', s.me.bag.findIndex(i => i.k === 'water'));
  H.act(s, 'endDay');
  assert.strictEqual(H.ville.upLevel(s, 'pump'), 1);
  assert(s.town.water >= w + 20 - 2, 'pompe niveau 1 : +20 rations');
  assert(!s.me.upVoted, 'vote remis à zéro');
});
t('Muraille évolutive : la défense de l\'évolution remplace la base', () => {
  const s = game(); build(s, 'wallEvo'); const d0 = H.cityDefense(s).buildings;
  s.town.up.wallEvo = 2; assert.strictEqual(H.cityDefense(s).buildings - d0, 120 - 55);
});
t('Atelier : réduction du coût en PA', () => {
  const s = game(); build(s, 'command'); s.town.up.command = 3;
  assert.strictEqual(H.buildCost(s, H.BUILD.wall1), Math.ceil(30 * 0.82));
});
t('Supports défensifs, Fixations, Cimetière', () => {
  const s = game(); s.town.bank.plate = 4;
  const d0 = H.cityDefense(s);
  build(s, 'defOptim'); const d1 = H.cityDefense(s); assert.strictEqual(d1.items, Math.floor(d0.items * 1.5));
  build(s, 'lockedGrave'); s.citizens[0].alive = false; s.citizens[1].alive = false;
  assert.strictEqual(H.cityDefense(s).ville.cadavers, 20);
  build(s, 'support'); const d2 = H.cityDefense(s); assert(d2.ville.support > 0 && d2.ville.bonus === 10);
});
t('Potager, pommier, poulailler, architectoire à la banque', () => {
  const s = game(); ['pump', 'garden', 'appletree', 'command', 'henhouse', 'buildingRegistry', 'architectoire'].forEach(k => build(s, k));
  H.act(s, 'takeWater'); H.act(s, 'use', 'bag', 0); H.act(s, 'endDay');
  ['vegetable', 'apple', 'egg', 'bplan_c'].forEach(k => assert(s.town.bank[k] > 0, k));
});
t('Réacteur : dégâts, réparation, explosion', () => {
  const s = game('tech'); build(s, 'reactor');
  H.act(s, 'takeWater'); H.act(s, 'use', 'bag', s.me.bag.findIndex(i => i.k === 'water')); H.act(s, 'endDay');
  assert(s.town.dmg.reactor > 0); s.me.pa = 30;
  const before = s.town.dmg.reactor; assert(H.act(s, 'repair', 'reactor', 5).ok); assert.strictEqual(s.town.dmg.reactor, Math.max(0, before - 10));
  s.town.dmg.reactor = 249; H.act(s, 'endDay');
  assert(s.over && /Réacteur/.test(s.me.cause));
});
t('Feux d\'artifice constructibles et explosion', () => {
  const s = game(); build(s, 'fondations');
  assert(H.available(s, H.BUILD.fireworks), 'option FIREWORK active');
  build(s, 'fireworks'); s.town.dmg.fireworks = 80;
  H.act(s, 'takeWater'); H.act(s, 'use', 'bag', s.me.bag.findIndex(i => i.k === 'water')); H.act(s, 'endDay');
  assert(!s.town.built.fireworks && s.town.tempDef === 700 && s.town.attackPercent === 85);
});
t('Boucherie, crémato, douche, cinéma, infirmerie', () => {
  const s = game(); build(s, 'butcher'); s.me.bag.push({ k: 'pig' });
  assert(H.act(s, 'butcher', 'bag', s.me.bag.length - 1).ok);
  assert.strictEqual(s.me.chest.filter(i => i.k === 'undef').length, 2 + (H.ITEM.pig.heavy ? 2 : 0));
  build(s, 'crema'); s.citizens[3].alive = false; s.citizens[3].diedInTown = true;
  assert(H.act(s, 'crema', s.citizens[3].name).ok); assert.strictEqual(s.town.bank.huMeat, 4);
  build(s, 'showers'); assert(H.act(s, 'shower').ok); assert(!H.act(s, 'shower').ok);
  build(s, 'cinema'); s.me.terror = true; assert(H.act(s, 'cinema').ok && !s.me.terror);
  build(s, 'infirmary'); s.me.wounded = true; assert(H.act(s, 'infirmary').ok && !s.me.wounded);
});
t('Terreur : décoration et ménage', () => {
  const s = game(); s.me.chest.push({ k: 'carpet' }, { k: 'chair' }); // 10 + 5
  H.act(s, 'homeClean');
  assert.strictEqual(H.reduce('terrorChance', 60, s), 60 - 15 - 5 - 3); // uniforme du citoyen dans le sac
});
t('Améliorations de maison des héros', () => {
  const s = game(); assert(!H.act(s, 'homeUpgrade', 'nap').ok, 'réservé aux héros');
  const g = game('collec'); const cap = H.chestCapacity(g);
  assert(H.act(g, 'homeUpgrade', 'trunk').ok); assert.strictEqual(H.chestCapacity(g), cap + 1);
  const d = H.myHomeDef(g); assert(H.act(g, 'homeUpgrade', 'iron').ok); assert.strictEqual(H.myHomeDef(g), d + 1);
  assert(H.act(g, 'homeUpgrade', 'nap').ok); g.me.pa = 1; assert(H.act(g, 'homeNap').ok); assert(!H.act(g, 'homeNap').ok, 'une sieste par jour');
  g.me.pa = 30; assert(H.act(g, 'homeUpgrade', 'cook').ok); g.me.chest.push({ k: 'vegetable' });
  assert(H.act(g, 'homeCook').ok); assert(g.me.chest.some(i => /^dish/.test(i.k)));
});
t('Stratégies citoyennes requises au-delà de la Maison', () => {
  const s = game(); s.me.home = 4; s.me.bag.push({ k: 'wood' }, { k: 'wood' }, { k: 'wood' }, { k: 'metal' }, { k: 'metal' });
  assert(!H.act(s, 'homeUp').ok); build(s, 'citizen'); assert(H.act(s, 'homeUp').ok);
});
t('Décharge publique', () => {
  const s = game(); build(s, 'publicDump'); s.town.bank.plate = 3;
  assert(H.act(s, 'dump', 'plate', 2).ok); assert.strictEqual(s.town.tempDef, 8); assert.strictEqual(s.me.pa, 28);
  assert(!H.act(s, 'dump', 'wood', 1).ok, 'bois refusé sans Déchardes de bois');
});
t('Piston verrou, Labyrinthe, Conduite d\'aération', () => {
  const s = game(); build(s, 'doorLock'); build(s, 'bigDoor');
  s.town.door = 'open'; s.time = 23 * 60 + 35; H.act(s, 'takeWater');
  assert.strictEqual(s.town.door, 'closed'); assert(!H.act(s, 'door').ok);
  const h = game('eclair'); build(h, 'doorLock'); build(h, 'airing'); build(h, 'maze');
  assert(H.act(h, 'goOut').ok && h.me.out, 'héros sort par la conduite');
  assert(H.act(h, 'enterTown').ok && !h.me.out);
  h.town.door = 'open'; H.act(h, 'goOut'); const pa = h.me.pa; assert(H.act(h, 'enterTown').ok); assert.strictEqual(h.me.pa, pa - 1, 'labyrinthe : 1 PA');
});
t('Catapulte', () => {
  const s = game(); build(s, 'tower'); build(s, 'catapult'); s.me.bag.push({ k: 'wood' });
  assert(H.act(s, 'catapultPick', 'bag', s.me.bag.length - 1).ok);
  assert(H.act(s, 'catapultLaunch', 1, 1).ok); assert.strictEqual(s.me.pa, 26);
  assert(s.map.z.some(z => z.items.some(i => i.k === 'wood')));
});
t('Montgolfière et Roquettes', () => {
  const s = game(); build(s, 'balooning'); assert(s.map.z.every(z => z.seen >= 0));
  build(s, 'rockets'); assert(s.map.z.filter(z => z.x === s.map.cx && !H.isCity(s, z)).every(z => z.z === 0));
});
console.log(n + ' vérifications réussies');
