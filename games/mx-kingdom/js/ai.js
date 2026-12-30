// Kingdom (Muxxu) : seigneurs simulés par l'ordinateur (n'existaient pas dans le jeu d'origine,
// où tous les seigneurs étaient des joueurs). Ils suivent les mêmes règles que le joueur :
// tours de production, constructions, recrutement, généraux, conquêtes.
import * as E from './engine.js';
import { PIECES, BUILDINGS, U, LORD_NAMES } from './data.js';

const { P, LD, UN, rnd } = E;
const MIN = 60000;

// ordre de construction (bâtiment, niveau visé). Le Palais 2 demande le titre de Seigneur :
// tout le niveau 1 utile passe avant, pour pouvoir lever une armée et conquérir tôt.
const PLAN = [
  ['palace', 1], ['casern', 1], ['hq', 1], ['farm', 1], ['hut', 1], ['store', 1], ['market', 1], ['yard', 1],
  ['palace', 2], ['casern', 2], ['farm', 2], ['hut', 2], ['store', 2], ['hq', 2], ['market', 2], ['wall', 1],
  ['forge', 1], ['stable', 1], ['archer', 1], ['wshop', 1], ['academ', 1], ['farm', 3], ['hut', 3], ['store', 3], ['market', 3],
  ['palace', 3], ['casern', 3], ['hq', 3], ['yard', 2], ['tour', 1], ['factry', 1], ['cauldr', 1], ['butch', 1],
  ['farm', 4], ['store', 4], ['hut', 4], ['market', 4], ['casern', 4], ['hq', 4], ['palace', 4], ['wall', 2],
  ['forge', 2], ['stable', 2], ['archer', 2], ['academ', 2], ['farm', 5], ['store', 5], ['hut', 5], ['market', 5], ['casern', 5], ['hq', 5], ['palace', 5],
];
const PIECE_RES = { food: 0, gold: 1, wood: 2 };

// prochain bâtiment du plan pour lequel il manque des ressources
function savingFor(c) {
  for (const [bid, lvl] of PLAN) {
    if (E.buildingLevel(c, bid) >= lvl) continue;
    const st = E.buildStatus(c, bid);
    if (st.ok) return null;
    if (st.res) return st.cost;
  }
  return null;
}

function choosePiece(c, u) {
  // un joueur choisit ses alignements : l'IA vise ce dont elle a le plus besoin
  return probas0 => {
    // « rejouer » ne sert à rien à l'IA (elle ne joue jamais plus de coups que le joueur)
    const probas = probas0.slice(); probas[7] = 0;
    const pop = E.peopleCount(c);
    const need = [0, 0, 0, 0, 0, 0, 0, 0];
    const fmax = E.maxStock(c, 'food'), gmax = E.maxStock(c, 'gold'), wmax = E.maxStock(c, 'wood');
    need[0] = c.res.food < pop * 4 ? 10 : (fmax - c.res.food) / fmax * 3;
    need[1] = c.res.gold < 30 ? 6 : (gmax - c.res.gold) / gmax * 3;
    need[2] = (wmax - c.res.wood) / wmax * 3;
    const cost = c.build == null && savingFor(c);
    if (cost) for (const [r, n] of Object.entries(cost)) if (r in PIECE_RES && c.res[r] < n) need[PIECE_RES[r]] += 4;
    need[3] = c.build != null ? 6 : (E.buildingLevel(c, 'yard') ? 1 : 0);
    const army = E.ucount(UN(c.defense)) + E.generalsOf(u.id).reduce((a, g) => a + E.ucount(UN(g.units)), 0);
    if (probas[4] > 0 && E.buildingLevel(c, 'casern') && u.recruit)
      // l'armée est à la mesure du royaume : au-delà, la solde ruinerait la capitale pour rien
      need[4] = army < armyGoal(u) ? 7 + u.mind.aggr * 3 : 0;
    need[5] = probas[5] > 0 && pop < 100 ? (pop < 25 ? 9 : 5.5) : 0;
    if (rnd(100) < 75) {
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
    else if (pp.merchants < Math.ceil(pop * (c.res.gold < 50 ? 0.3 : 0.2)) + Math.floor(units / 8)) f = 'merchants';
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

// Garnison qui rend un lieu rentable : le commerce tend vers 2 × garnison − 1, mais un lieu éloigné
// part de −d² et ne remonte que d'un point de garnison par tour.
const garrisonWanted = c => Math.min(8, 2 + (c.distanceToKing || 1));
const garrisonLack = c => Math.max(0, garrisonWanted(c) - E.ucount(UN(c.garnison)));
const ownLands = u => E.placesOf(u.id).filter(p => !p.isCity);
const armyGoal = u => 25 + Math.round(u.mind.aggr * 10) + ownLands(u).reduce((n, p) => n + garrisonWanted(p), 0);
const destination = g => (g.nextMoves.length ? g.nextMoves[g.nextMoves.length - 1] : (g.moving ? g.to : g.from));

// un vassal ne passe pas par les terres gardées du joueur sans son accord
const closedTo = u => c => E.isClosed(c, u.id);
const pathFor = (u, from, to) => E.findPath(from, to, closedTo(u));

// terre du seigneur la plus proche qui manque de garnison et vers laquelle aucun autre général ne va
function landToGuard(u, g) {
  const taken = new Set(E.generalsOf(u.id).filter(x => x !== g && x.moving).map(destination));
  const dist = E.distMap(g.from, closedTo(u));
  let best = null, bd = 1e9;
  for (const c of ownLands(u)) {
    if (c.id === g.from || taken.has(c.id) || E.battleAt(c) || !garrisonLack(c)) continue;
    const d = dist.get(c.id) ?? 99;
    if (d < bd) { bd = d; best = c; }
  }
  return best;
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
  // un lieu loin de la capitale coûte d² d'or par tour : on s'étend de proche en proche
  const capDist = E.distMap(u.city);
  const reach = 3 + Math.floor(u.curTerritory / 4);
  // on ne s'étend que si les terres déjà prises sont gardées
  const canHoldMore = !ownLands(u).some(p => garrisonLack(p) > 0);
  while (q.length) {
    const id = q.shift();
    const d = dist.get(id);
    if (d >= 12) continue;
    for (const l of P(id).links) {
      if (dist.has(l) || E.isClosed(P(l), u.id)) continue;
      dist.set(l, d + 1);
      q.push(l);
      const c = P(l);
      const owner = E.ownerOf(c);
      if (owner === u.id) continue;
      if (owner != null && (E.isKingOf(u.id, owner) || E.isKingOf(owner, u.id))) continue;
      if (owner === 1 && playerGrace) continue;
      // la capitale d'un seigneur déjà vassal n'est plus une cible (sinon elle passe de main en main chaque minute)
      if (c.isCity && c.user != null && c.king != null) continue;
      const def = strength(c, u.id);
      if (army < def * 1.4 + 2) continue;
      const dk = capDist.get(c.id) ?? 99;
      if (!c.isCity && (dk > reach + (owner === 1 ? 2 + 2 * S.difficulty : owner != null ? 3 : 0) || (!canHoldMore && !c.placeRes && owner == null) || army < 3)) continue;
      let score = -d * (d > 6 ? 4 : 3) - def - dk * 2;
      // campagne contre la capitale d'un seigneur (joueur compris) : la distance compte moins
      if (c.isCity && c.user != null) {
        score = -d - def * 2 + 6 * u.mind.aggr + (army >= 8 ? 6 : -10);
        if (owner === 1 || c.user === 1) score += (S.difficulty - 2) * 4;
      }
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

// guerre : chaque seigneur choisit de temps en temps un ennemi (le joueur plus souvent en difficulté élevée)
// et ses généraux assez forts partent en campagne contre ses terres, même lointaines.
function chooseWar(u) {
  const S = E.state();
  const sinceStart = (S.time - u.joined) * S.speed / MIN;
  const grace = sinceStart < 60 * 24 / Math.max(1, S.difficulty);
  const foes = Object.values(S.lords).filter(l => l.id !== u.id && l.city != null && !E.isKingOf(u.id, l.id) && !E.isKingOf(l.id, u.id) && !(l.id === 1 && grace));
  if (!foes.length) return null;
  const pl = foes.find(l => l.id === 1);
  if (pl && rnd(100) < [0, 25, 45, 65][S.difficulty]) return pl.id;
  return foes[rnd(foes.length)].id;
}
function campaignTarget(u, g, army) {
  const S = E.state();
  if (u.mind.war == null || u.mind.warUntil == null || S.time > u.mind.warUntil || !LD(u.mind.war) || LD(u.mind.war).city == null) {
    u.mind.war = chooseWar(u);
    u.mind.warUntil = S.time + (12 + rnd(24)) * 60 * MIN / S.speed;
  }
  const w = u.mind.war;
  if (w == null || E.isKingOf(u.id, w) || E.isKingOf(w, u.id)) return null;
  const dist = E.distMap(g.from, closedTo(u));
  let best = null, bs = -1e9;
  for (const c of S.places) {
    if (E.ownerOf(c) !== w) continue;
    if (c.isCity && c.king != null) continue;
    const d = dist.get(c.id);
    if (d == null) continue;
    const def = strength(c, u.id);
    if (army < def * 1.3 + 1) continue;
    const sc = -d * 2 - def + (c.isCity ? 8 : 0) + rnd(4);
    if (sc > bs) { bs = sc; best = c; }
  }
  return best;
}

// rien à prendre : le général part en reconnaissance vers un lieu proche qu'il ne tient pas encore
function wanderTarget(u, g) {
  if (rnd(2)) return null;
  const opts = [];
  const seen = new Set([g.from]);
  let ring = [g.from];
  for (let d = 1; d <= 3; d++) {
    const next = [];
    for (const id of ring) for (const l of P(id).links) if (!seen.has(l) && !E.isClosed(P(l), u.id)) { seen.add(l); next.push(l); }
    for (const l of next) { const c = P(l); if (E.ownerOf(c) !== u.id && !(c.isCity && c.user != null)) opts.push(c); }
    ring = next;
  }
  return opts.length ? opts[rnd(opts.length)] : null;
}

// général sur une terre fermée (passage retiré, garnison posée pendant le trajet, ancienne partie) :
// il repart d'où il vient, ou à défaut vers le lieu ouvert le plus proche
function leaveClosed(u, g) {
  const open = id => !E.isClosed(P(id), u.id);
  if (g.to !== g.from && P(g.from).links.includes(g.to) && open(g.to)) return E.moveGeneral(g, [g.to]);
  for (const id of E.distMap(g.from).keys()) if (open(id)) return E.moveGeneral(g, E.findPath(g.from, id));
}

function manageGenerals(u, c) {
  const S = E.state();
  const cost = E.recruitGeneralCost(c);
  if (cost != null && c.res.gold >= cost + 30 && E.generalsOf(u.id).length < 4) E.recruitGeneral(u, null);
  const def = UN(c.defense);
  for (const g of E.generalsOf(u.id)) {
    const gu = UN(g.units);
    if (gu.bid != null) continue;
    const here = P(g.from);
    if (g.moving) {
      // demi-tour avant d'entrer sur une terre fermée
      if (E.isClosed(P(g.to), u.id) && !E.isClosed(here, u.id)) E.moveGeneral(g, [g.from]);
      continue;
    }
    if (E.isClosed(here, u.id)) { if (E.ucount(gu)) leaveClosed(u, g); continue; }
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
    // sur ses terres : laisser une garnison, sans quoi le lieu coûte de l'or à chaque tour.
    // Une victoire fortifie le général, et un général fortifié ne peut pas transférer de troupes.
    if (here.king === u.id && !here.isCity && !E.battleAt(here) && garrisonLack(here) > 0 && army > 1) {
      g.fortify = false;
      if (E.canTransfer(g)) {
        const counts = gu.n.map(() => 0);
        let left = Math.min(garrisonLack(here), army - 1);
        gu.n.forEach((n, i) => { const t = Math.min(n, left); counts[i] = t; left -= t; });
        E.transfer(g, counts, false);
      }
    }
    const army2 = E.ucount(UN(g.units));
    if (g.fortify && army2 < 6 && g.from !== u.city) g.fortify = false;
    if (g.fortify && rnd(20) !== 0) continue;
    // attaque du lieu où l'on se trouve
    const ho = E.ownerOf(here);
    const peaceful = ho != null && (E.isKingOf(u.id, ho) || E.isKingOf(ho, u.id) || (here.isCity && here.user != null && here.king != null)
      || (ho === 1 && (S.time - u.joined) * S.speed / MIN < 60 * 24 / Math.max(1, S.difficulty)));
    if (!peaceful && E.canAttack(g) && army2 >= strength(here, u.id) * 1.2) { try { E.startAttack(g); } catch (e) { /* */ } continue; }
    // les terres mal gardées passent avant les conquêtes
    const guard = army2 > 2 && landToGuard(u, g);
    if (guard) {
      const path = pathFor(u, g.from, guard.id);
      if (path) { try { E.moveGeneral(g, path); } catch (e) { /* */ } continue; }
    }
    const minArmy = 6 + Math.floor(u.maxTerritory / 3);
    if (army2 < minArmy) {
      if (g.from !== u.city) { const path = pathFor(u, g.from, u.city); if (path) try { E.moveGeneral(g, path); } catch (e) { /* */ } }
      continue;
    }
    if (rnd(3) !== 0) continue; // un peu d'hésitation
    const target = (army2 >= 8 && rnd(2) === 0 && campaignTarget(u, g, army2)) || chooseTarget(u, g) || wanderTarget(u, g);
    if (!target) continue;
    const path = pathFor(u, g.from, target.id);
    if (path) try { E.moveGeneral(g, path); g.fortify = false; } catch (e) { /* */ }
  }
}

// Diplomatie : un seigneur rend au joueur les droits que celui-ci lui accorde, sauf s'il est trop
// belliqueux, en guerre contre lui, déclaré ennemi ou attaqué récemment (engine.breakAgreement).
function manageRights(u) {
  const S = E.state(), pl = LD(1);
  if (!pl || pl.city == null || E.isKingOf(1, u.id) || E.isKingOf(u.id, 1)) return;
  const given = E.rel(1, u.id);
  const ok = u.mind.aggr <= 0.8 && !given.enemy && u.mind.war !== 1 && !(u.mind.grudge > S.time);
  E.grantRights(u, ok && given.canCross, ok && given.canRecolt);
}

function manageCity(u, c) {
  manageRights(u);
  // la santé passe avant les autres dépenses : au troisième problème de santé, le seigneur meurt
  const price = E.potionPrice(u);
  if (price != null && c.res.gold >= price) try { E.drinkPotion(u); } catch (e) { /* */ }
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
  E.updatePower(u);
}

// Les seigneurs jouent sur la grille au même rythme que le joueur (demande de Kevin, 14/12) :
// chaque coup du joueur donne un coup à chaque seigneur, le nombre de coups reste à égalité.
export function aiFollow(maxMoves = 500) {
  const S = E.state();
  S.playerMoves = S.playerMoves || 0;
  for (const u of Object.values(S.lords)) {
    if (!u.ai || u.city == null) continue;
    if (u.mind.moves == null) u.mind.moves = S.playerMoves;
    let n = Math.min(maxMoves, S.playerMoves - u.mind.moves);
    u.mind.moves = S.playerMoves;
    if (n <= 0) continue;
    const c = P(u.city);
    const choose = choosePiece(c, u);
    while (n-- > 0 && u.city != null) {
      c.puzzle.actions++; // la réserve de tours de l'IA ne sert pas : elle suit le joueur
      E.simulatedTurn(c, choose);
      if (n % 10 === 0) manageCity(u, c);
    }
    if (u.city != null) manageCity(u, c);
  }
}
// appelé quand le joueur a joué un coup sur sa grille
export function playerMoved(n = 1) {
  const S = E.state();
  S.playerMoves = (S.playerMoves || 0) + n;
  aiFollow();
}

export function aiTick() {
  const S = E.state();
  // numéro de la minute : l'horloge du monde part de Date.now(), elle n'est pas alignée sur la minute.
  // (Avant ce correctif, « S.time / MIN % 3 » n'était jamais entier : les généraux de l'IA ne bougeaient jamais.)
  const minute = Math.floor(S.time / MIN);
  for (const u of Object.values(S.lords)) {
    if (!u.ai || u.city == null) continue;
    const c = P(u.city);
    if (u.mind.moves == null) u.mind.moves = S.playerMoves || 0;
    if ((minute + u.id) % 5 === 0) manageCity(u, c);
    if (u.city != null && (minute + u.id) % 3 === 0) manageGenerals(u, c);
  }
  // de nouveaux seigneurs s'installent dans les cités libres
  if (minute % 30 === 0) {
    const alive = Object.values(S.lords).filter(l => l.ai && l.city != null).length;
    if (alive < S.rivals && rnd(6) === 0) {
      const free = S.places.filter(c => c.isCity && c.user == null && c.king == null);
      const c = free[rnd(free.length)];
      if (c) {
        const used = new Set(Object.values(S.lords).map(l => l.name));
        const names = LORD_NAMES.filter(n => !used.has(n));
        const nl = E.spawnLord(c, names.length ? names[rnd(names.length)] : 'Inconnu ' + rnd(1000));
        nl.mind.moves = S.playerMoves || 0;
      }
    }
  }
}
