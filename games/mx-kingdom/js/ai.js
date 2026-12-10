// Kingdom (Muxxu) : seigneurs simulés par l'ordinateur (n'existaient pas dans le jeu d'origine,
// où tous les seigneurs étaient des joueurs). Ils suivent les mêmes règles que le joueur :
// tours de production, constructions, recrutement, généraux, conquêtes.
import * as E from './engine.js';
import { PIECES, BUILDINGS, U, LORD_NAMES } from './data.js';

const { P, LD, UN, rnd } = E;
const MIN = 60000;

// ordre de construction (bâtiment, niveau visé)
const PLAN = [
  ['palace', 1], ['farm', 1], ['hut', 1], ['casern', 1], ['store', 1], ['market', 1], ['yard', 1], ['hq', 1],
  ['palace', 2], ['farm', 2], ['hut', 2], ['store', 2], ['casern', 2], ['market', 2], ['hq', 2], ['wall', 1],
  ['forge', 1], ['stable', 1], ['archer', 1], ['wshop', 1], ['academ', 1], ['farm', 3], ['hut', 3], ['store', 3], ['market', 3],
  ['palace', 3], ['casern', 3], ['hq', 3], ['yard', 2], ['tour', 1], ['factry', 1], ['cauldr', 1], ['butch', 1],
  ['farm', 4], ['store', 4], ['hut', 4], ['market', 4], ['casern', 4], ['hq', 4], ['palace', 4], ['wall', 2],
  ['forge', 2], ['stable', 2], ['archer', 2], ['academ', 2], ['farm', 5], ['store', 5], ['hut', 5], ['market', 5], ['casern', 5], ['hq', 5], ['palace', 5],
];

function choosePiece(c, u) {
  // un joueur choisit ses alignements : l'IA vise la ressource dont elle a le plus besoin
  return probas => {
    const pop = E.peopleCount(c);
    const need = [0, 0, 0, 0, 0, 0, 0, 0];
    const fmax = E.maxStock(c, 'food'), gmax = E.maxStock(c, 'gold'), wmax = E.maxStock(c, 'wood');
    need[0] = c.res.food < pop * 6 ? 10 : (fmax - c.res.food) / fmax * 3;
    need[1] = c.res.gold < 30 ? 6 : (gmax - c.res.gold) / gmax * 3;
    need[2] = c.res.wood < wmax * 0.8 ? (wmax - c.res.wood) / wmax * 2.5 : 0;
    need[3] = c.build != null ? 5 : (E.buildingLevel(c, 'yard') ? 1 : 0);
    need[4] = probas[4] > 0 && E.buildingLevel(c, 'casern') && u.recruit ? 2 + u.mind.aggr * 2 : 0;
    need[5] = probas[5] > 0 && pop < 100 ? 7 : 0;
    need[7] = 1.5;
    if (rnd(100) < 65) {
      let best = 0;
      for (let i = 1; i < need.length; i++) if (need[i] > need[best]) best = i;
      if (probas[best] > 0) return best;
    }
    return pickWeighted(probas);
  };
}
function pickWeighted(p) {
  let tot = 0;
  for (const x of p) tot += x;
  let k = rnd(Math.max(1, Math.round(tot * 100))) / 100;
  for (let i = 0; i < p.length; i++) { k -= p[i]; if (k < 0) return i; }
  return 0;
}

function assignPeople(c) {
  const pp = c.people;
  while (pp.pending > 0) {
    const pop = E.peopleCount(c);
    const units = E.ucount(UN(c.defense));
    let f;
    if (pp.farmers < Math.ceil(pop * 0.38)) f = 'farmers';
    else if (pp.merchants < Math.ceil(pop * 0.2) + Math.floor(units / 10)) f = 'merchants';
    else if (pp.workers < Math.ceil(pop * 0.18)) f = 'workers';
    else if (pp.wooders < Math.ceil(pop * 0.14)) f = 'wooders';
    else if (E.buildingLevel(c, 'casern') >= 2 && pp.recruiters < Math.floor(pop / 7)) f = 'recruiters';
    else f = ['farmers', 'merchants', 'merchants', 'workers'][rnd(4)];
    E.assignPeople(c, f);
  }
}

function manageBuild(c) {
  if (c.build != null) return;
  for (const [bid, lvl] of PLAN) {
    if (E.buildingLevel(c, bid) >= lvl) continue;
    const st = E.buildStatus(c, bid);
    if (st.ok) { E.startBuild(c, bid); return; }
    if (st.res) return; // on économise pour ce bâtiment
  }
  // machines de guerre quand tout est fait
  if (E.buildingLevel(c, 'wshop') && rnd(3) === 0) {
    const bid = rnd(2) ? 'cat' : 'bal';
    if (E.buildStatus(c, bid).ok) E.startBuild(c, bid);
  }
}

function strength(c, uid) {
  let n = 0;
  const d = UN(c.defense), g = UN(c.garnison);
  if (d && d.uid !== uid) n += E.ucount(d);
  if (g && g.uid !== uid) n += E.ucount(g) * (g.uid == null && g.prevUid === uid ? 0 : 1);
  for (const x of Object.values(E.state().generals)) if (x.from === c.id && !x.moving && x.fortify && x.uid !== uid) n += E.ucount(UN(x.units));
  const b = E.battleAt(c);
  if (b) n += 5;
  return n;
}

function chooseTarget(u, g) {
  const S = E.state();
  const from = g.from;
  const army = E.ucount(UN(g.units));
  const dist = new Map([[from, 0]]);
  const q = [from];
  let best = null, bestScore = -1e9;
  const sinceStart = (S.time - u.joined) * S.speed / MIN; // minutes « de jeu »
  const playerGrace = sinceStart < 60 * 24 / Math.max(1, S.difficulty);
  while (q.length) {
    const id = q.shift();
    const d = dist.get(id);
    if (d >= 7) continue;
    for (const l of P(id).links) {
      if (dist.has(l)) continue;
      dist.set(l, d + 1);
      q.push(l);
      const c = P(l);
      const owner = E.ownerOf(c);
      if (owner === u.id) continue;
      if (owner != null && (E.isKingOf(u.id, owner) || E.isKingOf(owner, u.id))) continue;
      if (owner === 1 && playerGrace) continue;
      const def = strength(c, u.id);
      if (army < def * 1.4 + 2) continue;
      let score = -d * 3 - def;
      if (owner == null) score += 4;
      if (c.placeRes) score += 4;
      if (c.isCity && c.user != null) score += 12 * u.mind.aggr;
      if (owner === 1) score += (S.difficulty - 1) * 4 * u.mind.aggr - 2;
      else if (owner != null) score += 2 * u.mind.aggr;
      score += rnd(4);
      if (score > bestScore) { bestScore = score; best = c; }
    }
  }
  return best;
}

function manageGenerals(u, c) {
  const S = E.state();
  const cost = E.recruitGeneralCost(c);
  if (cost != null && c.res.gold >= cost + 30 && E.generalsOf(u.id).length < 4) E.recruitGeneral(u, null);
  const def = UN(c.defense);
  for (const g of E.generalsOf(u.id)) {
    const gu = UN(g.units);
    if (g.moving || gu.bid != null) continue;
    const here = P(g.from);
    const army = E.ucount(gu);
    // à la capitale : on prend des troupes
    if (g.from === u.city && E.canTransfer(g) && def && def.bid == null) {
      const keep = Math.max(3, Math.ceil(E.ucount(def) * 0.3));
      const avail = E.ucount(def) - keep;
      if (avail > 0) {
        const counts = def.n.map(() => 0);
        let left = avail;
        def.n.forEach((n, i) => { if (i === U.bal) return; const t = Math.min(n, left); counts[i] = t; left -= t; });
        E.transfer(g, counts, true);
      }
    }
    if (E.canRecolt(g)) E.recolt(g);
    // sur un lieu conquis : laisser une petite garnison
    if (here.king === u.id && !here.isCity && E.canTransfer(g) && E.ucount(UN(here.garnison)) < 2 && army > 5) {
      const counts = gu.n.map(() => 0); counts[0] = Math.min(gu.n[0], 2);
      if (counts[0]) E.transfer(g, counts, false);
    }
    const army2 = E.ucount(UN(g.units));
    if (g.fortify && army2 < 6 && g.from !== u.city) g.fortify = false;
    if (g.fortify && rnd(20) !== 0) continue;
    // attaque du lieu où l'on se trouve
    if (E.canAttack(g) && army2 >= strength(here, u.id) * 1.2) { try { E.startAttack(g); } catch (e) { /* */ } continue; }
    const minArmy = 6 + Math.floor(u.maxTerritory / 3);
    if (army2 < minArmy) {
      if (g.from !== u.city) { const path = E.findPath(g.from, u.city); if (path) try { E.moveGeneral(g, path); } catch (e) { /* */ } }
      continue;
    }
    if (rnd(3) !== 0) continue; // un peu d'hésitation
    const target = chooseTarget(u, g);
    if (!target) continue;
    const path = E.findPath(g.from, target.id);
    if (path) try { E.moveGeneral(g, path); g.fortify = false; } catch (e) { /* */ }
  }
}

function manageCity(u, c) {
  assignPeople(c);
  manageBuild(c);
  // améliorations de soldats
  const d = UN(c.defense);
  if (d && d.bid == null && d.n[0] > 4) {
    for (const up of E.soldierUpgrades(c)) {
      const n = Math.min(d.n[0] - 3, Math.floor(c.res[up.r] / up.n), up.r2 ? Math.floor(c.res[up.r2] / up.n) : 99);
      if (n > 0) { try { E.upgradeSoldiers(c, up.u, n); } catch (e) { /* */ } }
    }
  }
  for (const cv of E.resourceConverts(c)) {
    const max = E.maxStock(c, cv.r);
    if (c.res[cv.r] > max * 0.6 || (cv.b === 'butch' && c.res.food < E.peopleCount(c) * 3)) {
      const times = Math.floor((c.res[cv.r] - max * 0.3) / cv.n);
      if (times > 0) try { E.convert(c, cv.b, times); } catch (e) { /* */ }
    }
  }
  // vassaux : collecte des taxes ; révolte si possible
  for (const v of Object.values(E.state().lords)) if (v.city != null && E.isKingOf(u.id, v.id)) E.collectTaxes(u, v.id);
  if (c.king != null && E.canRevolt(u) && rnd(10) === 0) try { E.revolt(u); } catch (e) { /* */ }
  const price = E.potionPrice(u);
  if (price != null && c.res.gold > price + 150) try { E.drinkPotion(u); } catch (e) { /* */ }
  E.updatePower(u);
}

export function aiTick() {
  const S = E.state();
  for (const u of Object.values(S.lords)) {
    if (!u.ai || u.city == null) continue;
    const c = P(u.city);
    E.updateActions(c);
    const p = c.puzzle;
    if (u.mind.reserve == null || rnd(30) === 0) u.mind.reserve = rnd(25);
    let played = 0;
    const choose = choosePiece(c, u);
    // selon la difficulté, l'IA « oublie » une partie de ses actions, comme un joueur peu assidu
    const activity = [0, 0.45, 0.7, 0.95][S.difficulty] || 0.7;
    while (p.actions > u.mind.reserve && played < 3 && u.city != null) {
      if (rnd(1000) >= activity * 1000) { p.actions--; p.lostActions++; continue; }
      E.simulatedTurn(c, choose); played++;
    }
    if (u.city == null) continue;
    if (played || (S.time / MIN + u.id) % 5 === 0) manageCity(u, c);
    if ((S.time / MIN + u.id) % 3 === 0) manageGenerals(u, c);
  }
  // de nouveaux seigneurs s'installent dans les cités libres
  if ((S.time / MIN) % 30 === 0) {
    const alive = Object.values(S.lords).filter(l => l.ai && l.city != null).length;
    if (alive < S.rivals && rnd(6) === 0) {
      const free = S.places.filter(c => c.isCity && c.user == null && c.king == null);
      const c = free[rnd(free.length)];
      if (c) {
        const used = new Set(Object.values(S.lords).map(l => l.name));
        const names = LORD_NAMES.filter(n => !used.has(n));
        E.spawnLord(c, names.length ? names[rnd(names.length)] : 'Inconnu ' + rnd(1000));
      }
    }
  }
}
