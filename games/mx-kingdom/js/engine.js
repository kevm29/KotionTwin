// Kingdom (Muxxu) : moteur du jeu en solo. Portage JavaScript des règles du serveur d'origine
// (src/Rules.hx, src/db/*.hx de l'archive WebGamesArchives) ; les gestionnaires d'actions
// (handler/*.hx), absents de l'archive, sont reconstitués d'après les pages d'aide du site.
// Le temps est celui de l'horloge réelle, multiplié par la vitesse du monde (Map.getSpeed).
import { RES, RES_MAPGFX, PIECES, PEOPLE, UNITS, U, TITLES, titleOf, BUILDINGS, cityName, LORD_NAMES, GENERAL_NAMES } from './data.js';
import { generate, serialize as serializeMap } from './mapgen.js';

export const SAVE_VERSION = 1;
const MIN = 60000;
export const MAX_ACTIONS = 100;
const ACTION_MINUTES = 30;
const PROGRESS_MAX = 1000000;
const HEALTH_PROTECT = 50;
const SPRIO = 5;
const TRADE_PROTECT_FACTOR = 0.5;
const SIZE = 8;
const COMBOS = [0, 0, 0, 1, 1.25, 1.5, 2, 3, 4];
const PLAYER = 1;

// ---------------------------------------------------------------- hasard
// Générateur déterministe stocké dans la sauvegarde (mulberry32).
let S = null; // état courant (module à instance unique)
export function rnd(n) {
  let t = (S.seed = (S.seed + 0x6D2B79F5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const r = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return n > 0 ? Math.floor(r * n) : 0;
}
function randomProbas(a) {
  let tot = 0;
  for (const x of a) tot += x;
  tot = rnd(tot);
  for (let i = 0; i < a.length; i++) { tot -= a[i]; if (tot < 0) return i; }
  return -1;
}

// ---------------------------------------------------------------- accès
export const state = () => S;
export function setState(s) { S = s; assignColors(); }
export const P = id => (id == null ? null : S.places[id]);
export const LD = id => (id == null ? null : S.lords[id]);
export const UN = id => (id == null ? null : S.units[id]);
export const GN = id => (id == null ? null : S.generals[id]);
export const BT = id => (id == null ? null : S.battles[id]);
export const now = () => S.time;
export const speed = () => S.speed;
export const player = () => S.lords[PLAYER];
const nid = () => S.nextId++;
const lordsAlive = () => Object.values(S.lords).filter(l => l.city != null);
// Couleurs des seigneurs de l'ordinateur, vassaux compris : « map » = rotation de teinte des généraux dans
// mapview.swf (0 = joueur), « css » = vue d'ensemble (joueur en bleu). Choisies pour rester distinctes entre
// elles et de celle du joueur ; les premières, données d'abord, sont les plus éloignées.
export const LORD_COLORS = [
  { map: 205, css: [0, 165, 180] }, { map: 320, css: [216, 27, 96] }, { map: 275, css: [138, 63, 224] }, { map: 60, css: [224, 176, 0] },
  { map: 35, css: [196, 80, 10] }, { map: 180, css: [60, 140, 30] }, { map: 295, css: [224, 123, 224] }, { map: 250, css: [59, 26, 120] },
];
export const colorOf = l => LORD_COLORS[(l.color ?? l.id) % LORD_COLORS.length];
// donne une couleur libre aux seigneurs en jeu qui n'en ont pas (y compris ceux des anciennes sauvegardes)
function assignColors() {
  if (!S) return;
  const ais = lordsAlive().filter(l => l.ai);
  const used = new Set(ais.map(l => l.color));
  const todo = ais.filter(l => l.color == null);
  for (const l of todo) {
    const free = LORD_COLORS.findIndex((_, i) => !used.has(i));
    l.color = free < 0 ? l.id % LORD_COLORS.length : free;
    used.add(l.color);
  }
}
export const generalsOf = uid => Object.values(S.generals).filter(g => g.uid === uid);
export const placesOf = uid => S.places.filter(c => c.king === uid);

// ---------------------------------------------------------------- unités
function newUnits(uid) { const u = { id: nid(), uid, prevUid: null, bid: null, n: [0, 0, 0, 0, 0, 0, 0, 0, 0], free: 0 }; S.units[u.id] = u; return u; }
export const ucount = u => (u ? u.n.reduce((a, b) => a + b, 0) : 0);
function delUnits(u) { if (u) delete S.units[u.id]; }

// ---------------------------------------------------------------- journaux
const LOGMAX = 120;
function pushLog(arr, e) { e.t = S.time; arr.unshift(e); if (arr.length > LOGMAX) arr.length = LOGMAX; }
export function logCity(c, k, ...a) { if (c.log) pushLog(c.log, { k, a }); }
export function logUser(u, k, ...a) { if (u && u.log) pushLog(u.log, { k, a }); }
export function logMap(k, ...a) { pushLog(S.mapLog, { k, a }); }
const notices = [];
export const takeNotices = () => notices.splice(0);
function notice(u, html) { if (u && u.id === PLAYER) notices.push(html); }

// ---------------------------------------------------------------- lieux / villes
export const buildingLevel = (c, bid) => (c.buildings && c.buildings[bid]) || 0;
export const peopleCount = c => c.people ? PEOPLE.reduce((s, p) => s + c.people[p.f], 0) + c.people.pending : 0;
export const resourcesCount = c => RES.reduce((s, r) => s + (c.res[r] || 0), 0);
export const ownerOf = c => (c.user != null ? c.user : c.king);

export function maxStock(c, r) {
  if (!c.isCity) return 9999;
  switch (r) {
    case 'food': return [100, 250, 600, 1500, 3500, 9999][buildingLevel(c, 'store')];
    case 'wood': return [100, 300, 500, 2000, 5000, 9999][buildingLevel(c, 'hut')];
    case 'gold': return 9999;
    case 'horse': return [10, 50, 100, 150, 200, 500][buildingLevel(c, 'stable')];
    case 'lin': return [10, 50, 100, 150, 200, 500][buildingLevel(c, 'factry')];
    case 'metal': return [10, 50, 100, 150, 200, 500][buildingLevel(c, 'forge')];
  }
  return 9999;
}
function giveResource(c, r, v) {
  const max = maxStock(c, r);
  c.res[r] += v;
  if (c.res[r] > max) { const d = c.res[r] - max; c.res[r] = max; return d; }
  return 0;
}
const hasCost = (c, cost) => Object.entries(cost).every(([r, n]) => c.res[r] >= n);
function useCost(c, cost) { for (const [r, n] of Object.entries(cost)) c.res[r] -= n; }

function resetCity(c) {
  for (const r of RES) c.res[r] = 0;
  c.people = { farmers: 0, wooders: 0, workers: 0, merchants: 0, recruiters: 0, pending: 0 };
  c.build = null; c.buildValue = 0;
  c.cumulativeLoss = 0;
  if (c.defense != null) { delUnits(UN(c.defense)); c.defense = null; }
  c.puzzle = null;
  c.buildings = {};
  c.log = [];
  if (c.isCity) { c.res.food = 30; c.people.farmers = 1; }
}

export function initDefense(c) {
  let d = UN(c.defense);
  if (d) return d;
  d = newUnits(c.user);
  const b = battleAt(c);
  if (b && b.cid === c.id) d.bid = b.id;
  c.defense = d.id;
  return d;
}

// ---------------------------------------------------------------- relations / passage
export function rel(a, b) {
  const k = a + ':' + b;
  return S.rel[k] || { friendly: false, enemy: false, canCross: false, canRecolt: false, pendingGold: 0 };
}
export function relW(a, b) {
  const k = a + ':' + b;
  if (!S.rel[k]) S.rel[k] = { friendly: false, enemy: false, canCross: false, canRecolt: false, pendingGold: 0 };
  return S.rel[k];
}
export const kingOfLord = u => { const c = P(u.city); return c ? c.king : null; };
export const isKingOf = (k, v) => v != null && kingOfLord(LD(v)) === k;
function allowPassage(owner, u) {
  if (owner === u) return true;
  if (isKingOf(u, owner)) return true;
  // à l'origine un vassal passait d'office chez son suzerain ; le joueur, lui, décide (demande de Kevin, 30/12)
  if (isKingOf(owner, u) && owner !== PLAYER) return true;
  return rel(owner, u).canCross;
}
const friendly = (a, b) => a === b || isKingOf(a, b) || isKingOf(b, a) || rel(a, b).friendly;
function canPass(c, u) { const o = ownerOf(c); return o == null ? false : allowPassage(o, u); }
function enemiesFortified(c, u) { return Object.values(S.generals).filter(g => g.from === c.id && g.fortify && g.uid !== u).length; }
function canCross(c, u) {
  const owner = ownerOf(c);
  let right = true;
  if (owner != null) {
    if (buildingLevel(P(LD(owner).city), 'wall') > 0) right = false;
  } else right = !hasUnits(c);
  if (!right && !hasUnits(c) && enemiesFortified(c, u) === 0) right = true;
  if (!right && owner != null && allowPassage(owner, u)) right = true;
  return right;
}
// terre gardée d'un seigneur en paix avec u (son suzerain) mais qui ne lui accorde pas le passage :
// il ne peut ni l'attaquer ni la traverser, ses généraux n'ont donc rien à y faire
export function isClosed(c, u) {
  const o = ownerOf(c);
  return o != null && o !== u && friendly(u, o) && !canCross(c, u);
}
// historique du joueur : pourquoi un général étranger a pu traverser une de ses terres
function logCrossing(c, g) {
  if (ownerOf(c) !== PLAYER || g.uid === PLAYER || isKingOf(g.uid, PLAYER)) return;
  const empty = !hasUnits(c) && enemiesFortified(c, g.uid) === 0;
  const why = empty ? 'empty' : (rel(PLAYER, g.uid).canCross ? 'right' : 'wall');
  logUser(player(), 'crossed', c.id, g.uid, g.name, why);
}
const hasUnits = c => (c.defense != null && ucount(UN(c.defense)) > 0) || (c.garnison != null && ucount(UN(c.garnison)) > 0);

// distances en nombre de liens depuis une ville
export function distMap(from, closed) {
  const d = new Map([[from, 0]]);
  const q = [from];
  while (q.length) { const id = q.shift(); for (const l of S.places[id].links) if (!d.has(l) && !(closed && closed(S.places[l]))) { d.set(l, d.get(id) + 1); q.push(l); } }
  return d;
}

// ---------------------------------------------------------------- temps
function updateTime(v, k) {
  const minutes = Math.floor((S.time - v.lastUpdate) / MIN);
  const n = Math.floor(minutes / k);
  if (n <= 0) return 0;
  v.lastUpdate += Math.round(n * k * MIN);
  return n;
}
export const actionMinutes = () => ACTION_MINUTES / S.speed;

// ---------------------------------------------------------------- grille de production
function puzzleProbas(c) {
  const p = [30, 30, 30, 30, 1, 1, 0, 20];
  const people = peopleCount(c);
  const k = Math.ceil(people * people);
  if (c.res.gold >= (k >> 1)) p[4] = 15;
  if (c.res.food >= k) p[5] = 25 - (people >> 2);
  if (people >= 100) p[5] = 0;
  return p;
}
function fillCell(c, t, px, py) {
  const prob = puzzleProbas(c);
  const chk = (dx, dy) => {
    const c1 = t[px + dx] && t[px + dx][py + dy], c2 = t[px + dx * 2] && t[px + dx * 2][py + dy * 2];
    if (c1 === c2 && c1 != null) prob[c1] = 0;
  };
  if (px > 1) chk(-1, 0);
  if (py > 1) chk(0, -1);
  if (px < 6) chk(1, 0);
  if (py < 6) chk(0, 1);
  const i = randomProbas(prob);
  t[px][py] = i;
  return i;
}
function fullReset(c) {
  const p = c.puzzle, r = [];
  p.t = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  for (let x = 0; x < SIZE; x++) for (let y = 0; y < SIZE; y++) r.push(fillCell(c, p.t, x, y));
  return r;
}
function initPuzzle(c) {
  c.puzzle = { t: null, swaps: 0, turns: 0, actions: MAX_ACTIONS, lostActions: 0, lastUpdate: S.time };
  fullReset(c);
}
// Bouton « Nouvelle grille » du site : tire une grille neuve sans coûter de tour.
// swaps est incrémenté pour que le puzzle.swf déjà affiché ne puisse plus jouer sur l'ancienne grille.
export function newGrid(c) {
  if (!c.puzzle) { initPuzzle(c); return; }
  fullReset(c);
  c.puzzle.swaps++;
  logCity(c, 'gridNew');
}
export function updateActions(c) {
  const p = c.puzzle;
  p.actions += updateTime(p, actionMinutes());
  if (p.actions > MAX_ACTIONS) { p.lostActions += p.actions - MAX_ACTIONS; p.actions = MAX_ACTIONS; }
}
export const freeLostTurns = p => Math.max(0, 20 + Math.floor(p.turns / 20));

function explode(t) {
  const combos = [];
  for (let y = 0; y < SIZE; y++) {
    let count = 0, cur = null;
    for (let x = 0; x < SIZE; x++) {
      const v = t[x][y];
      if (v === cur) { count++; continue; }
      if (count >= 3 && cur != null) combos.push({ h: true, x: x - count, y, count, v: cur });
      count = 1; cur = v;
    }
    if (count >= 3 && cur != null) combos.push({ h: true, x: SIZE - count, y, count, v: cur });
  }
  const addV = c => {
    for (const c2 of combos.slice()) {
      if (!c2.h) break;
      if (c.x >= c2.x && c.x < c2.x + c2.count && c.y <= c2.y && c.y + c.count > c2.y) {
        if (c.count <= c2.count) return;
        combos.splice(combos.indexOf(c2), 1);
      }
    }
    combos.push(c);
  };
  for (let x = 0; x < SIZE; x++) {
    let count = 0, cur = null;
    for (let y = 0; y < SIZE; y++) {
      const v = t[x][y];
      if (v === cur) { count++; continue; }
      if (count >= 3 && cur != null) addV({ h: false, x, y: y - count, count, v: cur });
      count = 1; cur = v;
    }
    if (count >= 3 && cur != null) addV({ h: false, x, y: SIZE - count, count, v: cur });
  }
  for (const c of combos) for (let i = 0; i < c.count; i++) t[c.x + (c.h ? i : 0)][c.y + (c.h ? 0 : i)] = null;
  return combos;
}
function gravity(t) {
  for (let x = 0; x < SIZE; x++) {
    let dy = 0;
    for (let y = SIZE - 1; y >= 0; y--) {
      const v = t[x][y];
      if (v == null) dy++;
      else if (dy > 0) { t[x][y] = null; t[x][y + dy] = v; }
    }
  }
}
function refill(c) {
  const t = c.puzzle.t, fl = [];
  for (let x = 0; x < SIZE; x++) for (let y = 0; y < SIZE; y++) if (t[x][y] == null) fl.push(fillCell(c, t, x, y));
  return fl;
}
const same = (t, x, y, k) => t[x] != null && t[x][y] === k;
function checkSwapH(t, x, y, d) {
  const ak = t[x][y], a1 = same(t, x + d, y - 1, ak), a2 = same(t, x + d, y + 1, ak);
  return (a1 && a2) || (a1 && same(t, x + d, y - 2, ak)) || (a2 && same(t, x + d, y + 2, ak)) || (same(t, x + d * 2, y, ak) && same(t, x + d * 3, y, ak));
}
function checkSwapV(t, x, y, d) {
  const ak = t[x][y], a1 = same(t, x - 1, y + d, ak), a2 = same(t, x + 1, y + d, ak);
  return (a1 && a2) || (a1 && same(t, x - 2, y + d, ak)) || (a2 && same(t, x + 2, y + d, ak)) || (same(t, x, y + d * 2, ak) && same(t, x, y + d * 3, ak));
}
export function swapPossible(t) {
  for (let x = 0; x < SIZE; x++) for (let y = 0; y < SIZE; y++)
    if (checkSwapH(t, x, y, 1) || checkSwapH(t, x, y, -1) || checkSwapV(t, x, y, 1) || checkSwapV(t, x, y, -1)) return true;
  return false;
}

// Production d'un alignement (Rules.produce)
function produce(c, piece, combo) {
  let v = 0, f = COMBOS[Math.min(combo, 8)];
  const maximize = (r) => {
    const max = maxStock(c, r);
    const lost = (v + c.res[r]) - max;
    if (lost > 0) { v -= lost; if (v < 0) v = 0; }
    logCity(c, 'produce', r, v);
    if (lost > 0) logCity(c, 'lost', r, lost);
  };
  const B = [1, 1.3, 1.55, 1.75, 1.9, 2];
  const pp = c.people;
  switch (PIECES[piece]) {
    case 'food': f *= B[buildingLevel(c, 'farm')]; v = Math.floor(f * pp.farmers * 6) || 1; maximize('food'); c.res.food += v; break;
    case 'gold': f *= B[buildingLevel(c, 'market')]; v = Math.floor(f * pp.merchants * 6) || 1; maximize('gold'); c.res.gold += v; break;
    case 'wood': f *= B[buildingLevel(c, 'hut')]; v = Math.floor(f * pp.wooders * 5) || 1; maximize('wood'); c.res.wood += v; break;
    case 'build': {
      f *= B[buildingLevel(c, 'wshop')];
      v = Math.floor(f * pp.workers);
      if (c.build != null) {
        c.buildValue += v;
        logCity(c, 'buildProgress', v);
        checkBuildDone(c);
      } else {
        v *= [0, 1, 2, 3, 4, 5][buildingLevel(c, 'yard')];
        if (v === 0) logCity(c, 'buildWasted');
        else {
          const old = v;
          maximize('food'); c.res.food += v; v = old;
          maximize('gold'); c.res.gold += v; v = old;
        }
      }
      break;
    }
    case 'soldier': {
      const u = LD(c.user);
      if (buildingLevel(c, 'casern') === 0) { v = 0; logCity(c, 'noCasern'); }
      else if (u && !u.recruit) { v = 0; logCity(c, 'noRecruit'); }
      else {
        v = pp.recruiters + (combo - 2);
        initDefense(c).n[U.sold] += v;
        logCity(c, 'newSoldiers', v);
      }
      break;
    }
    case 'people': v = 1; pp.pending += 1; logCity(c, 'newPeople'); break;
    case 'again': {
      v = combo - 2;
      const p = c.puzzle;
      p.actions += v;
      if (p.actions > MAX_ACTIONS) { v -= p.actions - MAX_ACTIONS; p.actions = MAX_ACTIONS; }
      p.turns -= v;
      logCity(c, 'moreActions', v);
      break;
    }
  }
  return v;
}

function checkBuildDone(c) {
  const b = BUILDINGS[c.build];
  if (!b) return;
  const level = b.unit ? 0 : buildingLevel(c, c.build);
  const max = b.levels[b.unit ? 0 : level].turns;
  if (c.buildValue < max) return;
  if (b.unit) {
    initDefense(c).n[U[b.unit]] += 1;
    logCity(c, 'terminate', c.build, 1);
  } else {
    c.buildings[c.build] = level + 1;
    logCity(c, 'terminate', c.build, level + 1);
  }
  c.build = null; c.buildValue = 0;
}

// Un coup sur la grille : renvoie la réponse attendue par puzzle.swf (PuzzleAnswer)
export function puzzleAction(c, cmd) {
  const p = c.puzzle;
  updateActions(c);
  if (cmd._x < 0) {
    if (swapPossible(p.t)) return { _fill: [], _res: [], _url: null };
    const fill = fullReset(c);
    logCity(c, 'gridReset');
    return { _fill: [fill], _res: [], _url: null };
  }
  if (cmd._s !== p.swaps || p.actions <= 0) return { _fill: [], _res: [], _url: null };
  const dx = cmd._h ? 1 : 0, dy = cmd._h ? 0 : 1;
  const t = p.t;
  const tmp = t[cmd._x][cmd._y]; t[cmd._x][cmd._y] = t[cmd._x + dx][cmd._y + dy]; t[cmd._x + dx][cmd._y + dy] = tmp;
  p.swaps++; p.turns++; p.actions--;
  const fills = [], ress = [];
  let again = false;
  for (let guard = 0; guard < 50; guard++) {
    const combos = explode(t);
    if (!combos.length) break;
    const res = [];
    for (const cb of combos) {
      if (PIECES[cb.v] === 'again') again = true;
      res.push(produce(c, cb.v, cb.count));
    }
    ress.push(res);
    gravity(t);
    fills.push(refill(c));
  }
  if (!again) nextTurn(c);
  return { _fill: fills, _res: ress, _url: null };
}

// Tour joué automatiquement par un seigneur de l'ordinateur : même règle de production,
// l'alignement est tiré selon les probabilités de la grille (pas de vraie grille).
export function simulatedTurn(c, choose) {
  const p = c.puzzle;
  p.swaps++; p.turns++; p.actions--;
  const piece = choose(puzzleProbas(c));
  const combo = rnd(10) === 0 ? 4 : 3;
  produce(c, piece, combo);
  if (PIECES[piece] !== 'again') nextTurn(c);
}

// ---------------------------------------------------------------- fin de tour (Rules.nextTurn)
export function calculateTrade(c) {
  const neg = c.cumulativeLoss < 0 ? -1 : 1;
  const k = (Math.sqrt(1 + 8 * neg * c.cumulativeLoss / 10) - 1) * 0.5;
  return Math.floor(neg * k);
}
function inverseTrade(v) { if (v < 0) return -inverseTrade(-v); return v * (v + 1) * 5; }
export const taxesPercent = c => (!c.isConnected || c.king == null ? 0 : 20);

export function calculateSpent(c) {
  const uid = c.user;
  const units = Object.values(S.units).filter(u => u.uid === uid);
  let unitCount = 0;
  for (const u of units) { u.free = 0; unitCount += ucount(u); }
  let freeUnits = 0;
  const def = UN(c.defense);
  if (def) {
    const max = [0, 5, 10, 20, 50, 100][buildingLevel(c, 'casern')];
    def.free = Math.min(ucount(def), max);
    freeUnits += def.free;
  }
  for (const g of generalsOf(uid)) {
    const u = UN(g.units), n = ucount(u);
    if (u) { u.free = n >= g.reputation ? g.reputation : n; freeUnits += u.free; }
  }
  let trade = 0;
  for (const p of placesOf(uid)) {
    if (p.isCity) { p.trade = 0; continue; }
    p.trade = calculateTrade(p);
    const gar = UN(p.garnison);
    if (!gar) p.tradeUp = false;
    else { const dt = ucount(gar) - Math.ceil(p.trade * TRADE_PROTECT_FACTOR); if (dt !== 0) p.tradeUp = dt > 0; }
    if (p.isConnected || p.trade < 0) trade += p.trade;
  }
  const tpercent = taxesPercent(c);
  const taxes = trade <= 0 ? 0 : Math.ceil(trade * tpercent / 100);
  return { food: peopleCount(c), units, unitCount, freeUnits, unitGold: unitCount - freeUnits, tradeGold: trade, taxesGold: taxes, taxesPercent: tpercent, gold: (unitCount - freeUnits) - trade + taxes };
}

export const age = years => (years - 20) * 12 << 2;

export function nextTurn(c) {
  const u = LD(c.user);
  if (!u) return;
  let badHealth = false;
  for (const p of placesOf(u.id)) {
    if (p.isCity) continue;
    const g = UN(p.garnison);
    let dt = g == null ? -p.distanceToKing : ucount(g);
    if (p.cumulativeLoss > 0) dt -= Math.ceil(calculateTrade(p) * TRADE_PROTECT_FACTOR);
    p.cumulativeLoss += dt < 0 ? -dt * dt : dt;
    if (p.cumulativeLoss < 0) {
      const maxLoss = -inverseTrade(p.distanceToKing * p.distanceToKing * 2);
      if (p.cumulativeLoss < maxLoss) p.cumulativeLoss = maxLoss;
    }
  }
  const spent = calculateSpent(c);
  u.trade = spent.tradeGold;
  if (u.trade > u.maxTrade) u.maxTrade = u.trade;
  c.res.food -= spent.food;
  c.res.gold -= spent.gold;
  logCity(c, 'consume', spent.food, c.res.gold < 0 ? spent.gold + c.res.gold : spent.gold);
  if (spent.taxesGold > 0 && c.king != null) relW(c.king, u.id).pendingGold += spent.taxesGold;
  if (c.res.gold < 0) {
    const deficit = -c.res.gold;
    c.cumulativeLoss += 1 + rnd(Math.ceil(deficit / 3));
    c.res.gold = 0;
    const uprobas = [], units = [];
    for (const un of spent.units) {
      const special = ucount(un) - un.n[0];
      const p = special + un.n[0] * SPRIO - (special >= un.free ? un.free : special + (un.free - special) * SPRIO);
      if (p <= 0) continue;
      uprobas.push(p); units.push(un);
    }
    let ulost = rnd(c.cumulativeLoss);
    const umax = spent.unitCount - spent.freeUnits;
    if (ulost > umax) ulost = umax;
    for (let i = 0; i < ulost; i++) {
      const gid = randomProbas(uprobas);
      if (gid < 0) break;
      const g = units[gid];
      const probas = g.n.slice(); probas[0] *= SPRIO;
      const k = randomProbas(probas);
      if (k < 0) break;
      g.n[k]--;
      uprobas[gid] -= k === 0 ? SPRIO : 1;
    }
    for (const un of units) if (ucount(un) === 0) removeEmptyUnits(un);
    if (umax > 0) {
      logCity(c, 'desert', ulost);
      if (ulost === 0) notice(u, 'Vos soldats commencent à se plaindre de ne pas être payés !');
      else notice(u, ulost === 1 ? 'Un soldat a déserté faute de solde !' : `${ulost} soldats ont déserté faute de solde !`);
    } else if (deficit > 0) logCity(c, 'deficit', deficit);
    if ((umax === 0 && deficit > 0) || c.cumulativeLoss > 10 + u.curTerritory * 3) {
      const targets = placesOf(u.id).filter(p => !p.isCity);
      for (const p of targets) p.trade = calculateTrade(p);
      targets.sort((a, b) => (a.trade === b.trade ? b.distanceToKing - a.distanceToKing : a.trade - b.trade));
      const target = targets[0];
      if (target) {
        target.king = null;
        const g = UN(target.garnison);
        if (g) { g.prevUid = g.uid; g.uid = null; }
        logUser(u, 'lostDeficit', target.id);
        updateTerritory(u);
        c.cumulativeLoss = 0;
        lossAlert(u, 'deficit', target, null);
      }
    }
  } else {
    const lost = c.res.gold - maxStock(c, 'gold');
    if (lost > 0) { c.res.gold -= lost; logCity(c, 'lost', 'gold', lost); }
    c.cumulativeLoss -= Math.ceil(c.res.gold / 3);
    if (c.cumulativeLoss < 0) c.cumulativeLoss = 0;
  }
  if (c.res.food < 0) {
    c.res.food = 0;
    // un habitant meurt au hasard (on garde toujours un paysan)
    const pp = c.people;
    const list = [...PEOPLE.map(p => p.f), 'pending'];
    pp.farmers--;
    let tot = list.reduce((s, f) => s + pp[f], 0);
    tot = rnd(tot);
    for (const f of list) {
      tot -= pp[f];
      if (tot < 0) {
        pp[f]--; pp.farmers++;
        c.res.food = peopleCount(c);
        logCity(c, 'starve', f);
        notice(u, 'Un de vos habitants est mort de faim !');
        break;
      }
    }
    if (tot >= 0) pp.farmers++;
  }
  u.age++;
  if (u.age > age(30) && u.age > u.lastHealthIssue + HEALTH_PROTECT && rnd((age(150) - u.age) >> 4) === 0) badHealth = true;
  if (badHealth) {
    u.health++;
    u.lastHealthIssue = u.age;
    logUser(u, 'health', u.health);
    if (u.health >= 3) {
      logMap('kingDied', titleOf(u.maxTerritory).id, u.id, c.id, u.age);
      gameOver(u, 'age');
    }
  }
}

function removeEmptyUnits(un) {
  for (const c of S.places) {
    if (c.defense === un.id) c.defense = null;
    if (c.garnison === un.id) c.garnison = null;
  }
  for (const g of Object.values(S.generals)) if (g.units === un.id) { const n = newUnits(g.uid); g.units = n.id; }
  delUnits(un);
}

// ---------------------------------------------------------------- territoire
export function updateTerritory(u, recursive = true) {
  if (!u || u.city == null) return;
  const kingdom = placesOf(u.id);
  for (const c of kingdom) c.isConnected = false;
  const vassals = lordsAlive().filter(v => isKingOf(u.id, v.id));
  const vassalsTerritory = S.places.filter(c => vassals.some(v => c.king === v.id));
  u.curTerritory = kingdom.length + 1 + vassalsTerritory.length;
  if (u.curTerritory > u.maxTerritory) {
    const oldT = titleOf(u.maxTerritory);
    u.maxTerritory = u.curTerritory;
    const newT = titleOf(u.maxTerritory);
    if (newT !== oldT) {
      logMap('promote', u.id, newT.id);
      logUser(u, 'promote', newT.id);
      notice(u, `Suite à vos nombreuses conquêtes, vous avez été proclamé <b>${newT.name}</b> !`);
      if (newT.id === 'emper') S.lastEmperor = u.id;
    }
  }
  // lieux reliés à la capitale (directement ou par les terres des alliés)
  const allies = new Set(vassals.map(v => v.id));
  const king = kingOfLord(u);
  if (king != null) allies.add(king);
  for (const [k, r] of Object.entries(S.rel)) { const [a, b] = k.split(':').map(Number); if (b === u.id && r.canCross) allies.add(a); }
  const walk = new Set(S.places.filter(c => allies.has(c.user) || allies.has(c.king)).map(c => c.id));
  const kset = new Set(kingdom.map(c => c.id));
  const seen = new Set([u.city]);
  const q = [u.city];
  while (q.length) {
    const c = S.places[q.shift()];
    for (const l of c.links) {
      if (seen.has(l)) continue;
      if (kset.has(l)) { seen.add(l); S.places[l].isConnected = true; q.push(l); }
      else if (walk.has(l)) { seen.add(l); q.push(l); }
    }
  }
  if (recursive) {
    const impact = new Set();
    if (king != null) impact.add(king);
    for (const v of vassals) impact.add(v.id);
    for (const [k, r] of Object.entries(S.rel)) { const [a, b] = k.split(':').map(Number); if (a === u.id && r.canCross) impact.add(b); }
    for (const id of impact) updateTerritory(LD(id), false);
  }
}

// Terres perdues par le joueur : gardées dans la sauvegarde jusqu'à ce qu'il ferme l'alerte
// (les seigneurs IA avancent aussi page fermée, un message de quelques secondes serait manqué).
function lossAlert(u, why, c, by, extra) {
  if (!u || u.id !== PLAYER) return;
  (S.lossAlerts = S.lossAlerts || []).push({ t: S.time, why, c: c.id, by, ...extra });
  if (S.lossAlerts.length > 50) S.lossAlerts.shift();
}
export const lossAlerts = () => (S && S.lossAlerts) || [];
export function clearLossAlerts() { S.lossAlerts = []; }

function setKing(c, k, g, battle) {
  const K = LD(k);
  const oldKing = c.king;
  const d = distMap(K.city);
  c.king = k;
  c.distanceToKing = d.get(c.id) || 0;
  if (battle == null) { if (c.isCity) logMap('controlNoFight', k, c.id, g ? g.name : null); }
  else if (g == null) logMap('revoltStopped', k, c.id);
  else logMap('battleWon', k, c.id, g.name);
  if (c.user != null && c.user !== k) {
    // la capitale d'un seigneur est prise : son royaume est détruit, il devient vassal
    const V = LD(c.user);
    lossAlert(V, 'capital', c, k, { n: placesOf(V.id).length });
    for (const p of placesOf(V.id)) {
      if (p.user != null) logUser(LD(p.user), 'kingDefeat', V.id, k);
      p.king = null;
      const gar = UN(p.garnison);
      if (gar) {
        if (p.isCity) { delUnits(gar); p.garnison = null; }
        else { gar.prevUid = gar.uid; gar.uid = null; }
      }
    }
    for (const gg of generalsOf(V.id)) gg.fortify = false;
    logMap('kingdomDestroy', k, V.id, c.id);
    logUser(V, 'lostKingdom', k);
    updateTerritory(V);
    V.kingFear = S.time + 3 * 60 * MIN / S.speed;
  }
  if (oldKing != null) {
    logUser(LD(oldKing), 'lostPlace', c.id, k);
    if (oldKing !== k) lossAlert(LD(oldKing), battle ? 'battle' : 'noFight', c, k, { gens: generalsOf(oldKing).filter(x => x.from === c.id && !x.moving).map(x => x.name) });
  }
  logUser(K, 'winPlace', c.id, oldKing);
  for (const gg of Object.values(S.generals))
    if (gg.from === c.id && gg.fortify && gg.uid !== k && kingOfLord(LD(gg.uid)) !== k) gg.fortify = false;
  if (oldKing != null) updateTerritory(LD(oldKing));
  updateTerritory(K);
  if (!c.isCity) {
    const trade = -c.distanceToKing * c.distanceToKing;
    c.cumulativeLoss = inverseTrade(trade);
    K.trade += trade;
  }
}

export function lordName(id) {
  const u = LD(id);
  if (!u) return 'Barbares';
  return titleOf(u.maxTerritory).name + ' ' + u.name;
}

// ---------------------------------------------------------------- fin de partie
export function gameOver(u, reason) {
  const c = P(u.city);
  if (u.maxTerritory > 2 || u.id === PLAYER) {
    S.pantheon.push({ uid: u.id, name: u.name, city: c ? c.name : '?', start: u.joined, end: S.time, age: u.age, curTerritory: u.curTerritory, maxTerritory: u.maxTerritory, maxPower: u.maxPower, maxReputation: u.maxReputation, maxTrade: u.maxTrade, reason, player: u.id === PLAYER });
  }
  if (c) {
    const king = c.king;
    c.user = null;
    resetCity(c);
    if (king != null) logUser(LD(king), 'vassalDie', u.id, u.curTerritory);
  }
  for (const p of placesOf(u.id)) p.king = null;
  for (const g of generalsOf(u.id)) deleteGeneral(g);
  for (const un of Object.values(S.units).filter(x => x.uid === u.id)) {
    const bid = un.bid;
    for (const p of S.places) { if (p.defense === un.id) p.defense = null; if (p.garnison === un.id) p.garnison = null; }
    delUnits(un);
    if (bid != null && BT(bid)) syncBattle(BT(bid));
  }
  for (const k of Object.keys(S.rel)) { const [a, b] = k.split(':').map(Number); if (a === u.id || b === u.id) delete S.rel[k]; }
  u.city = null;
  u.dead = { reason, time: S.time };
  if (u.id === PLAYER) S.over = { reason, time: S.time };
}

function deleteGeneral(g) {
  const un = UN(g.units);
  if (un) delUnits(un);
  delete S.generals[g.id];
}

// ---------------------------------------------------------------- généraux
export function recruitGeneralCost(c) {
  if (c.user == null) return null;
  const n = generalsOf(c.user).length;
  if (n >= buildingLevel(c, 'hq')) return null;
  return Math.floor(50 * Math.pow(2, n));
}
export function recruitGeneral(u, name) {
  const c = P(u.city);
  const cost = recruitGeneralCost(c);
  if (cost == null) throw new Error('Votre Quartier Général ne permet pas de recruter un général supplémentaire.');
  if (c.res.gold < cost) throw new Error(`Il vous faut ${cost} pièces d'or pour recruter un général.`);
  c.res.gold -= cost;
  const un = newUnits(u.id);
  const g = { id: nid(), uid: u.id, name: (name || '').trim().slice(0, 30) || GENERAL_NAMES[rnd(GENERAL_NAMES.length)], units: un.id, from: c.id, to: c.id, moving: false, progress: 0, lastUpdate: S.time, reputation: 1, points: 0, fortify: false, nextMoves: [] };
  S.generals[g.id] = g;
  return g;
}
export const canAct = g => !g.moving && !g.fortify && UN(g.units).bid == null;
export function canFortify(g) {
  if (g.fortify) return true;
  if (g.moving || UN(g.units).bid != null || ucount(UN(g.units)) === 0) return false;
  const c = P(g.from);
  if (c.user === g.uid || c.king === g.uid) return true;
  const o = ownerOf(c);
  return o != null && kingOfLord(LD(o)) === g.uid;
}
export const canTransfer = g => { const c = P(g.from); return canAct(g) && (c.user === g.uid || c.king === g.uid); };
export const canAttack = g => { const c = P(g.from); return canAct(g) && c.user !== g.uid && c.king !== g.uid; };
// renfort d'une bataille qui se déroule sur un de nos lieux (ou celui d'un allié)
export const canDefend = g => { const c = P(g.from); const o = ownerOf(c); return !g.moving && UN(g.units).bid == null && ucount(UN(g.units)) > 0 && battleAt(c) != null && o != null && (o === g.uid || friendly(g.uid, o)); };
export function joinDefense(g) { if (!canDefend(g)) throw new Error('Impossible de rejoindre cette bataille.'); return startAttack(g, true); }
export function canRecolt(g) {
  const c = P(g.from);
  if (g.moving || c.isCity || resourcesCount(c) === 0 || UN(g.units).bid != null) return false;
  const plu = c.king;
  if (plu == null) return false;
  return plu === g.uid || kingOfLord(LD(plu)) === g.uid || rel(plu, g.uid).canRecolt;
}
export function provokeEnemies(g) { return Object.values(S.generals).filter(x => !x.moving && x.from === g.from && x.uid !== g.uid); }
export function canProvoke(g) {
  const c = P(g.from);
  return canAct(g) && (c.user === g.uid || (c.user == null && c.king === g.uid)) && battleAt(c) == null && provokeEnemies(g).length > 0;
}

function generalSpeed(g, from, to) {
  return 0.15 * S.speed * (canPass(to, g.uid) && canPass(from, g.uid) ? 3 : 1);
}
export function generalPos(g) {
  const a = P(g.from), b = P(g.to);
  if (!g.moving) return { x: a.x, y: a.y };
  const k = g.progress / PROGRESS_MAX;
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
}
export function generalETA(g) {
  if (!g.moving) return null;
  let a = P(g.from), b = P(g.to);
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  let t = g.lastUpdate + Math.ceil((d - d * g.progress / PROGRESS_MAX) / generalSpeed(g, a, b)) * MIN;
  let cur = b;
  for (const id of g.nextMoves) {
    const p = P(id);
    t += Math.ceil(Math.hypot(p.x - cur.x, p.y - cur.y) / generalSpeed(g, cur, p)) * MIN;
    cur = p;
  }
  return t;
}
function updateGeneral(g, minutes) {
  if (minutes == null) minutes = updateTime(g, 1);
  if (minutes <= 0) return;
  const from = P(g.from), to = P(g.to);
  const d = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const ratio = d / PROGRESS_MAX;
  const sp = generalSpeed(g, from, to);
  const cur = g.progress * ratio + minutes * sp;
  if (cur < d) { g.progress = Math.floor(cur / ratio); return; }
  // arrivée
  g.from = to.id; g.to = from.id; g.progress = 0; g.moving = false;
  const n = g.nextMoves[0];
  if (n != null) {
    if (canCross(to, g.uid)) {
      logCrossing(to, g);
      g.to = n; g.moving = true; g.nextMoves.shift();
      updateGeneral(g, Math.floor((cur - d) / sp));
      return;
    }
    g.nextMoves = [];
  }
  const owner = ownerOf(to);
  // attaque automatique : pour le joueur, seulement chez un seigneur déclaré « Ennemi » (Rules.updateGeneral,
  // friendly == false) ; les seigneurs de l'ordinateur ne vont que là où ils veulent se battre
  const hostile = g.uid !== PLAYER || rel(PLAYER, owner).enemy;
  if (owner != null && owner !== g.uid && !friendly(g.uid, owner) && hostile) {
    try { startAttack(g); } catch (e) { /* attaque impossible */ }
  }
  if (g.uid === PLAYER) notice(LD(g.uid), `Le général <b>${esc(g.name)}</b> est arrivé à <b>${esc(to.name)}</b>.`);
}
export function moveGeneral(g, path) {
  const un = UN(g.units);
  if (un.bid != null) throw new Error('Ce général est en pleine bataille : il doit d\'abord fuir.');
  if (!ucount(un)) throw new Error('Transférez des unités à votre général avant de le déplacer.');
  if (!path.length) return;
  g.fortify = false;
  if (!g.moving) {
    if (!P(g.from).links.includes(path[0])) throw new Error('Chemin invalide.');
    g.to = path[0]; g.moving = true; g.progress = 0; g.lastUpdate = S.time;
    g.nextMoves = path.slice(1);
  } else if (path[0] === g.from) {
    const o = g.from; g.from = g.to; g.to = o; g.progress = PROGRESS_MAX - g.progress;
    g.nextMoves = path.slice(1);
  } else if (path[0] === g.to) g.nextMoves = path.slice(1);
  else g.nextMoves = path;
}
export function cancelMove(g) {
  if (!g.moving) return;
  const o = g.from; g.from = g.to; g.to = o; g.progress = PROGRESS_MAX - g.progress; g.nextMoves = [];
}
// chemin le plus court (en distance) entre deux lieux, sans passer par ceux que refuse closed(lieu)
export function findPath(from, to, closed) {
  const dist = new Map([[from, 0]]), prev = new Map();
  const open = [from];
  while (open.length) {
    open.sort((a, b) => dist.get(a) - dist.get(b));
    const id = open.shift();
    if (id === to) break;
    const a = S.places[id];
    for (const l of a.links) {
      const b = S.places[l];
      if (closed && closed(b)) continue;
      const d = dist.get(id) + Math.hypot(b.x - a.x, b.y - a.y);
      if (!dist.has(l) || d < dist.get(l)) { dist.set(l, d); prev.set(l, id); if (!open.includes(l)) open.push(l); }
    }
  }
  if (!dist.has(to)) return null;
  const path = [];
  for (let c = to; c !== from; c = prev.get(c)) path.unshift(c);
  return path;
}
// Écart avec l'original (demande de Kevin, 02/01) : la garnison d'une de nos terres peut provoquer
// elle-même les généraux étrangers qui s'y trouvent, sans général à nous sur place.
export function garrisonOf(c, uid) { return [c.defense, c.garnison].map(UN).filter(un => un && un.uid === uid && ucount(un) > 0); }
export function garrisonTargets(c, uid) {
  if (ownerOf(c) !== uid || battleAt(c) != null) return [];
  return Object.values(S.generals).filter(x => !x.moving && x.from === c.id && x.uid !== uid && UN(x.units).bid == null && ucount(UN(x.units)) > 0);
}
export function provokeWithGarrison(c, uid, gid = null) {
  const enemies = garrisonTargets(c, uid).filter(x => gid == null || x.id === gid);
  if (!enemies.length) throw new Error("Il n'y a plus personne à provoquer ici.");
  const troops = garrisonOf(c, uid);
  if (!troops.length) throw new Error("Aucune garnison sur ce lieu : il faut des unités pour provoquer un général.");
  const b = provokeBattle(c, uid, enemies, null);
  for (const un of troops) { un.bid = b.id; addCamp(b, un, true, null, un.id === c.defense ? true : null); }
  logUser(LD(uid), 'provokeGarrison', b.id, c.id, enemies.length);
  syncBattle(b);
  return b;
}
export function setFortify(g, flag) {
  if (flag && !canFortify(g)) throw new Error('Ce général ne peut pas fortifier ce lieu.');
  g.fortify = !!flag;
}
// transfert d'unités entre un général et la défense / la garnison du lieu
export function transfer(g, counts, toGeneral) {
  if (!canTransfer(g)) throw new Error('Transfert impossible ici.');
  const c = P(g.from);
  const gu = UN(g.units);
  let other;
  if (c.user === g.uid) other = initDefense(c);
  else {
    other = UN(c.garnison);
    if (!other) { other = newUnits(g.uid); c.garnison = other.id; }
  }
  const src = toGeneral ? other : gu, dst = toGeneral ? gu : other;
  counts.forEach((n, i) => { n = Math.max(0, Math.min(n | 0, src.n[i])); src.n[i] -= n; dst.n[i] += n; });
  if (ucount(other) === 0 && other.bid == null) {
    if (c.defense === other.id) c.defense = null;
    if (c.garnison === other.id) c.garnison = null;
    delUnits(other);
  }
}
// unités barbares d'un lieu ayant appartenu au seigneur : elles reconnaissent leur roi
export function rallyBarbarians(g) {
  const c = P(g.from);
  const gar = UN(c.garnison);
  if (gar && gar.uid == null && gar.prevUid === g.uid && gar.bid == null) {
    const gu = UN(g.units);
    gar.n.forEach((n, i) => { gu.n[i] += n; });
    delUnits(gar); c.garnison = null;
    return true;
  }
  return false;
}
export function startAttack(g, provoke = false) {
  const c = P(g.from);
  const gu = UN(g.units);
  if (!provoke && !canAttack(g)) throw new Error('Ce général ne peut pas attaquer ce lieu.');
  if (!ucount(gu)) throw new Error("Ce général n'a aucune unité.");
  if (!provoke) breakAgreement(g.uid, ownerOf(c)); // pas quand on rejoint la défense d'un allié
  rallyBarbarians(g);
  let b = battleAt(c);
  if (b) {
    const o = ownerOf(c);
    const def = o != null && (o === g.uid || friendly(g.uid, o));
    gu.bid = b.id;
    g.fortify = false;
    addCamp(b, gu, def, g);
    logUser(LD(g.uid), 'attack', b.id, c.id, g.name, ownerOf(c));
    syncBattle(b);
    return b;
  }
  const owner = ownerOf(c);
  const defenders = [];
  const def = UN(c.defense), gar = UN(c.garnison);
  if (def && ucount(def) > 0 && def.uid !== g.uid) defenders.push([def, true]);
  if (gar && ucount(gar) > 0 && gar.uid !== g.uid) defenders.push([gar, null]);
  for (const g2 of Object.values(S.generals))
    if (g2 !== g && g2.from === c.id && !g2.moving && g2.fortify && g2.uid !== g.uid && ucount(UN(g2.units)) > 0) defenders.push([UN(g2.units), false, g2]);
  if (!defenders.length) {
    setKing(c, g.uid, g, null);
    // Écart avec l'original (accord de Kevin, 24/12) : là-bas seule une bataille gagnée fortifiait le général ;
    // sans cela il restait sur la terre conquise sans la défendre. Joueur seulement, l'IA gère les siens.
    if (g.uid === PLAYER) {
      g.fortify = canFortify(g);
      if (g.fortify) notice(LD(g.uid), `<b>${esc(c.name)}</b> est à vous : le général <b>${esc(g.name)}</b> s'y est fortifié pour défendre le lieu.`);
    }
    return null;
  }
  b = { id: nid(), cid: c.id, lastUpdate: S.time, ended: null, ids: {}, history: [], camps: [], pairs: [], provoke, start: S.time };
  S.battles[b.id] = b;
  gu.bid = b.id;
  addCamp(b, gu, false, g);
  for (const [un, k, g2] of defenders) { un.bid = b.id; addCamp(b, un, true, g2, k); }
  logUser(LD(g.uid), 'attack', b.id, c.id, g.name, owner);
  if (owner != null) {
    logUser(LD(owner), 'attacked', b.id, c.id, g.name, g.uid);
    if (owner === PLAYER) notice(LD(owner), `<b>${esc(c.name)}</b> est attaqué par le général ${esc(g.name)} de ${lordName(g.uid)} !`);
  }
  syncBattle(b);
  return b;
}
// bataille de provocation : les généraux visés sont les attaquants, le lieu ne change pas de mains
function provokeBattle(c, uid, enemies, name) {
  const b = { id: nid(), cid: c.id, lastUpdate: S.time, ended: null, ids: {}, history: [], camps: [], pairs: [], provoke: true, start: S.time };
  S.battles[b.id] = b;
  for (const e of enemies) { const un = UN(e.units); if (!ucount(un)) continue; e.fortify = false; un.bid = b.id; addCamp(b, un, false, e); breakAgreement(uid, e.uid); logUser(LD(e.uid), 'provoked', b.id, c.id, e.name, name, uid); }
  return b;
}
export function provoke(g) {
  if (!canProvoke(g)) throw new Error('Impossible de provoquer ici.');
  const c = P(g.from);
  const enemies = provokeEnemies(g);
  const b = provokeBattle(c, g.uid, enemies, g.name);
  const gu = UN(g.units); gu.bid = b.id; addCamp(b, gu, true, g);
  logUser(LD(g.uid), 'provoke', b.id, c.id, g.name, enemies.length);
  syncBattle(b);
  return b;
}
export function recolt(g) {
  if (!canRecolt(g)) throw new Error('Récolte impossible ici.');
  const c = P(g.from), u = LD(g.uid), cap = P(u.city);
  for (const r of RES) {
    const n = c.res[r];
    if (!n) continue;
    c.res[r] = 0;
    let taxes = 0, got = n;
    if (c.king !== g.uid) { taxes = Math.floor(n * 0.2); got -= taxes; giveResource(P(LD(c.king).city), r, taxes); }
    const lost = giveResource(cap, r, got);
    logCity(cap, 'gather', g.name, c.id, r, got - lost, taxes);
  }
  if (c.placeRes && c.placeValue <= 0) c.placeRes = null;
}
export function flee(g) {
  const un = UN(g.units);
  const b = BT(un.bid);
  if (!b) throw new Error("Ce général n'est pas en bataille.");
  const count = killBattleUnits(b, un, true);
  updateReputation(g, -count);
  g.fortify = false;
  syncBattle(b);
  return count;
}

// ---------------------------------------------------------------- batailles
export const battleAt = c => Object.values(S.battles).find(b => b.cid === c.id && b.ended == null) || null;
const campOf = (b, id) => b.camps.find(c => c.id === id);
function addCamp(b, un, def, g, k) {
  if (campOf(b, un.id)) return campOf(b, un.id);
  const camp = { id: un.id, gid: g ? g.id : null, def, kill: 0, units: null };
  b.camps.push(camp);
  b.ids[un.id] = { u: un.uid, g: g ? g.name : null, k: g ? false : (k === undefined ? true : k) };
  return camp;
}
function history(b, h) { b.history.push({ t: S.time, h }); if (b.history.length > 300) b.history.shift(); }

export function syncBattle(b) {
  if (b.ended != null) return [];
  const camps = b.camps.slice();
  const units = Object.values(S.units).filter(u => u.bid === b.id);
  for (const u of units) {
    let c = camps.find(cc => cc.id === u.id);
    if (c) camps.splice(camps.indexOf(c), 1);
    else c = addCamp(b, u, true);
    u.camp = c;
    if (c.units == null) {
      c.units = UNITS.map((d, i) => ({ f: 0, l: Array(u.n[i]).fill(d.life), k: 0 }));
      const g = Object.values(S.generals).find(x => x.units === u.id);
      const inf = b.ids[c.id];
      if (g) { c.gid = g.id; inf.g = g.name; inf.k = false; }
      history(b, ['join', c.id, ucount(u), c.def]);
    } else {
      UNITS.forEach((d, idx) => {
        const bu = c.units[idx];
        const delta = u.n[idx] - (bu.f + bu.l.length);
        if (delta === 0) return;
        if (delta > 0) { for (let i = 0; i < delta; i++) bu.l.push(d.life); history(b, ['add', c.id, delta]); return; }
        const l = bu.l.slice().sort((a, b2) => b2 - a);
        for (let i = 0; i < -delta; i++) {
          const v = l.shift();
          if (v != null) { bu.l.splice(bu.l.indexOf(v), 1); continue; }
          bu.f--;
          for (const p of b.pairs) {
            if (p.u1.cid === c.id && p.u1.kind === idx) { p.u1.life = 0; p.u1.cid = null; break; }
            if (p.u2.cid === c.id && p.u2.kind === idx) { p.u2.life = 0; p.u2.cid = null; break; }
          }
        }
        history(b, ['leave', c.id, -delta]);
      });
    }
  }
  for (const c of camps) removeCamp(b, c, units);
  updatePairs(b, units);
  checkBattleEnd(b, units);
  return units;
}
function removeCamp(b, c, units) {
  b.camps.splice(b.camps.indexOf(c), 1);
  let count = 0;
  if (c.units) for (const u of c.units) count += u.f + u.l.length;
  for (const p of b.pairs) {
    if (p.u1.cid === c.id) { p.u1.life = 0; p.u1.cid = null; }
    if (p.u2.cid === c.id) { p.u2.life = 0; p.u2.cid = null; }
  }
  if (count > 0) history(b, ['quit', c.id, count]);
}
function updatePairs(b, units) {
  let attCount = 0, defCount = 0;
  const umap = new Map();
  for (const u of units) { if (u.camp.def) defCount += ucount(u); else attCount += ucount(u); umap.set(u.id, u); }
  let kill = false;
  const killUnit = (bu0, c, cadv) => {
    const bu = c.camp.units[bu0.kind];
    bu.f--;
    if (bu0.life > 0) { bu.l.push(bu0.life); return; }
    kill = true;
    if (c.camp.def) defCount--; else attCount--;
    c.n[bu0.kind]--;
    history(b, ['kill', c.camp.id, bu0.kind]);
    bu.k++;
    if (cadv) cadv.camp.kill++;
    if (ucount(c) > 0) return;
    const g = GN(c.camp.gid);
    if (g) { logUser(LD(g.uid), 'lostGeneral', b.id, b.cid, g.name); notice(LD(g.uid), `Le général <b>${esc(g.name)}</b> a perdu toutes ses unités à la bataille de ${esc(P(b.cid).name)} et a disparu.`); delete S.generals[g.id]; }
    history(b, ['die', c.camp.id]);
    removeCamp(b, c.camp, units);
    for (const p of S.places) { if (p.defense === c.id) p.defense = null; if (p.garnison === c.id) p.garnison = null; }
    delUnits(c);
    units.splice(units.indexOf(c), 1);
    umap.delete(c.id);
  };
  for (const p of b.pairs.slice()) {
    const c1 = umap.get(p.u1.cid), c2 = umap.get(p.u2.cid);
    const end = p.u1.life === 0 || p.u2.life === 0 || !c1 || !c2;
    if (!end) continue;
    if (c1) killUnit(p.u1, c1, c2);
    if (c2 && umap.has(c2.id)) killUnit(p.u2, c2, c1);
    b.pairs.splice(b.pairs.indexOf(p), 1);
  }
  let npairs = Math.max(Math.ceil(attCount / 3), Math.ceil(defCount / 3));
  if (npairs > 7) npairs = 7;
  if (npairs > attCount) npairs = attCount;
  if (npairs > defCount) npairs = defCount;
  npairs -= buildingLevel(P(b.cid), 'wall');
  if (npairs <= 0) npairs = 1;
  while (b.pairs.length < npairs) {
    const catt = [], cdef = [], pa = [], pd = [];
    for (const u of units) {
      const c = u.camp.def ? cdef : catt, p = u.camp.def ? pd : pa;
      u.camp.units.forEach((un, uid) => { if (un.l.length > 0) { p.push(un.l.length); c.push({ id: uid, camp: u.camp, u: un }); } });
    }
    const ua = catt[randomProbas(pa)], ud = cdef[randomProbas(pd)];
    if (!ua || !ud) break;
    const ka = rnd(ua.u.l.length), kd = rnd(ud.u.l.length);
    b.pairs.push({ u1: { cid: ua.camp.id, life: ua.u.l[ka], kind: ua.id }, u2: { cid: ud.camp.id, life: ud.u.l[kd], kind: ud.id } });
    ua.u.l.splice(ka, 1); ud.u.l.splice(kd, 1);
    ua.u.f++; ud.u.f++;
  }
  return kill;
}
const isCheval = u => u === 2 || u === 5 || u === 6;
function pow(u1, u, attack) {
  if (u === 6) return 0;
  switch (u1) {
    case 2: return u === 1 ? 2 : 0;
    case 1: return u === 4 || u === 3 ? 2 : 0;
    case 4: return isCheval(u) ? 3 : 0;
    case 5: return u === 0 ? 2 : 0;
    case 7: return attack ? 0 : 4;
    case 8: return attack ? 4 : 0;
  }
  return 0;
}
function checkBattleEnd(b, units) {
  if (b.ended != null || b.pairs.length > 0) return;
  b.ended = S.time;
  const city = P(b.cid);
  const newKing = b.camps.find(c => !c.def) || null;
  const defWin = newKing == null;
  let futureKing = null;
  if (newKing == null) futureKing = ownerOf(city);
  else if (!b.provoke) futureKing = b.ids[newKing.id].u;
  const umap = new Map();
  for (const u of units) {
    u.bid = null;
    umap.set(u.id, u);
    if (u.camp.gid != null && u.camp.def === defWin) {
      const g = GN(u.camp.gid);
      if (g) { if (g.uid === futureKing) g.fortify = true; updateReputation(g, u.camp.kill); }
    }
    delete u.camp;
  }
  const uwin = new Map();
  for (const [cid, inf] of Object.entries(b.ids)) {
    const unit = umap.get(Number(cid));
    const camp = unit ? b.camps.find(c => c.id === unit.id) : null;
    uwin.set(inf.u, uwin.get(inf.u) || (camp != null && camp.def === defWin));
  }
  for (const [uid, won] of uwin) {
    const user = LD(uid);
    if (!user) continue;
    logUser(user, 'battleReport', b.id, b.cid, won);
    notice(user, `La bataille de <b>${esc(city.name)}</b> est terminée : ${won ? 'victoire !' : 'défaite...'}`);
  }
  b.winDef = defWin;
  history(b, ['win', defWin]);
  if (newKing != null && !b.provoke) {
    const un = umap.get(newKing.id);
    if (un && un.uid != null) {
      if (b.revolt) { city.king = null; logMap('revolt', un.uid, b.revolt); updateTerritory(LD(b.revolt)); updateTerritory(LD(un.uid)); }
      else setKing(city, un.uid, GN(newKing.gid), b);
    }
  }
}
export function updateBattle(b) {
  if (b.ended != null) return;
  const units = syncBattle(b);
  if (b.ended != null) return;
  const turns = updateTime(b, 2 / S.speed);
  for (let i = 0; i < turns; i++) {
    let die = false;
    for (const p of b.pairs) {
      const u1 = p.u1, u2 = p.u2;
      u1.life -= 1 + rnd(2) + pow(u2.kind, u1.kind, false);
      u2.life -= 1 + rnd(2) + pow(u1.kind, u2.kind, true);
      if (u1.life <= 0) { u1.life = 0; die = true; }
      if (u2.life <= 0) { u2.life = 0; die = true; }
    }
    if (die) updatePairs(b, units);
    if (!b.pairs.length) break;
  }
  checkBattleEnd(b, units);
}
export function estimateBattleEnd(b) {
  if (b.ended != null) return null;
  let att = 0, def = 0;
  for (const c of b.camps) if (c.units) for (const u of c.units) for (const l of u.l) { if (c.def) def += l; else att += l; }
  for (const p of b.pairs) { att += p.u1.life; def += p.u2.life; }
  const life = Math.min(att, def);
  return S.time + life / (0.75 * S.speed * Math.max(1, b.pairs.length)) * MIN;
}
function killBattleUnits(b, units, remove) {
  const c = campOf(b, units.id);
  if (!c || !c.units) return 0;
  let count = 0;
  UNITS.forEach((d, idx) => {
    const u = c.units[idx];
    let killed = u.f;
    for (const l of u.l) if (l < d.life) killed++;
    units.n[idx] -= killed;
    count += killed;
  });
  if (remove) {
    units.bid = null;
    // les unités en duel quittent la bataille
    for (const p of b.pairs) {
      if (p.u1.cid === c.id) { p.u1.life = 0; p.u1.cid = null; }
      if (p.u2.cid === c.id) { p.u2.life = 0; p.u2.cid = null; }
    }
    b.camps.splice(b.camps.indexOf(c), 1);
    history(b, ['flee', c.id, count]);
  }
  return count;
}
function updateReputation(g, count) {
  const old = g.reputation;
  if (count < 0) g.points -= Math.ceil((g.reputation * -count) / 2);
  else g.points += count;
  if (g.points < 0) g.points = 0;
  g.reputation = Math.max(1, Math.floor((Math.sqrt(1 + 8 * g.points) - 1) / 2));
  const u = LD(g.uid);
  if (u && g.reputation > u.maxReputation) u.maxReputation = g.reputation;
  if (g.reputation !== old) logUser(u, 'generalReput', g.name, g.reputation - old);
}
// unités en forme / blessées d'un camp (pour la fiche de bataille)
export function campStats(b, c) {
  const res = UNITS.map(() => ({ ok: 0, hurt: 0, hurtLife: 0, fight: 0, killed: 0 }));
  if (!c.units) return res;
  c.units.forEach((u, i) => {
    res[i].fight = u.f; res[i].killed = u.k;
    for (const l of u.l) { if (l >= UNITS[i].life) res[i].ok++; else { res[i].hurt++; res[i].hurtLife += l; } }
  });
  return res;
}

// ---------------------------------------------------------------- révolte des vassaux
export function canRevolt(u) {
  const c = P(u.city);
  if (!c || c.king == null || battleAt(c)) return false;
  return ucount(UN(c.defense)) > ucount(UN(c.garnison));
}
export function revolt(u) {
  const c = P(u.city);
  if (!canRevolt(u)) throw new Error('Vous ne pouvez pas vous révolter : la garnison de votre suzerain est trop forte.');
  const king = c.king;
  const gar = UN(c.garnison);
  if (!gar || !ucount(gar)) {
    c.king = null;
    logMap('revolt', u.id, king);
    logUser(LD(king), 'revolt', u.id, c.id, null);
    notice(LD(king), `Votre vassal ${lordName(u.id)} s'est révolté et a repris sa liberté !`);
    updateTerritory(LD(king)); updateTerritory(u);
    return null;
  }
  const def = UN(c.defense);
  const b = { id: nid(), cid: c.id, lastUpdate: S.time, ended: null, ids: {}, history: [], camps: [], pairs: [], provoke: false, revolt: king, start: S.time };
  S.battles[b.id] = b;
  def.bid = b.id; addCamp(b, def, false); b.ids[def.id].k = true;
  gar.bid = b.id; addCamp(b, gar, true, null, null);
  logUser(u, 'startRevolt', king, c.id, b.id);
  logUser(LD(king), 'revolt', u.id, c.id, b.id);
  notice(LD(king), `Votre vassal ${lordName(u.id)} se révolte contre votre garnison !`);
  syncBattle(b);
  return b;
}
export function collectTaxes(k, vid) {
  const r = relW(k.id, vid);
  const n = r.pendingGold;
  if (!n) return 0;
  const c = P(k.city);
  const lost = giveResource(c, 'gold', n);
  r.pendingGold = 0;
  logUser(k, 'taxCollected', vid, n - lost);
  return n - lost;
}

// ---------------------------------------------------------------- capitale : actions du joueur
export function assignPeople(c, f) {
  if (c.people.pending <= 0) throw new Error("Vous n'avez aucun citoyen en attente.");
  if (f === 'recruiters' && buildingLevel(c, 'casern') < 2) throw new Error('Il vous faut une Caserne de niveau 2 pour former des Recruteurs.');
  c.people.pending--;
  c.people[f]++;
  logCity(c, 'recruit', f);
}
export function buildStatus(c, bid) {
  const b = BUILDINGS[bid];
  const level = b.unit ? 0 : buildingLevel(c, bid);
  if (!b.unit && level >= 5) return { ok: false, max: true, why: 'Niveau maximum atteint' };
  const lv = b.levels[level];
  let cost = lv.cost, turns = lv.turns;
  if (b.unit) {
    const f = [1, 1, 0.8, 0.7, 0.6, 0.5][buildingLevel(c, 'wshop')];
    cost = Object.fromEntries(Object.entries(cost).map(([r, n]) => [r, Math.ceil(n * f)]));
    turns = Math.ceil(turns * f);
  }
  const res = { level: level + 1, cost, turns, ok: true };
  for (const r of b.requires || []) if (buildingLevel(c, r) === 0) return { ...res, ok: false, why: 'Nécessite ' + BUILDINGS[r].name, hide: true };
  if (bid === 'palace') {
    const t = b.titles[level];
    const u = LD(c.user);
    if (t && TITLES.findIndex(x => x.id === t) > TITLES.indexOf(titleOf(u ? u.maxTerritory : 0))) return { ...res, ok: false, why: 'Nécessite le titre ' + TITLES.find(x => x.id === t).name, title: t };
  } else if (!b.unit && buildingLevel(c, 'palace') < level + 1) return { ...res, ok: false, why: `Nécessite un Palais de niveau ${level + 1}`, palace: true, hide: buildingLevel(c, 'palace') === 0 };
  if (!hasCost(c, cost)) res.ok = false, res.why = 'Ressources insuffisantes', res.res = true;
  return res;
}
export function startBuild(c, bid) {
  if (c.build != null) throw new Error('Une construction est déjà en cours dans votre capitale.');
  const st = buildStatus(c, bid);
  if (!st.ok) throw new Error(st.why);
  useCost(c, st.cost);
  c.build = bid; c.buildValue = 0; c.buildCost = st.cost; c.buildTurns = st.turns;
  logCity(c, 'startBuild', bid, st.level);
}
export function cancelBuild(c) {
  if (c.build == null) return;
  logCity(c, 'cancelBuild', c.build, BUILDINGS[c.build].unit ? 1 : buildingLevel(c, c.build) + 1);
  c.build = null; c.buildValue = 0;
}
export function currentBuild(c) {
  if (c.build == null) return null;
  const b = BUILDINGS[c.build];
  const level = b.unit ? 1 : buildingLevel(c, c.build) + 1;
  return { id: c.build, b, level, progress: c.buildValue, max: c.buildTurns || b.levels[b.unit ? 0 : level - 1].turns };
}
export function soldierUpgrades(c) {
  const l = [];
  let lv;
  if ((lv = buildingLevel(c, 'forge'))) l.push({ u: 'piq', r: 'metal', r2: null, n: 7 - lv });
  if ((lv = buildingLevel(c, 'stable'))) l.push({ u: 'cav', r: 'horse', r2: null, n: 7 - lv });
  if ((lv = buildingLevel(c, 'archer'))) l.push({ u: 'arch', r: 'lin', r2: null, n: 7 - lv });
  if ((lv = buildingLevel(c, 'academ'))) { l.push({ u: 'chev', r: 'horse', r2: 'metal', n: 7 - lv }); l.push({ u: 'caa', r: 'horse', r2: 'lin', n: 7 - lv }); }
  if ((lv = buildingLevel(c, 'tour'))) l.push({ u: 'pal', r: 'metal', r2: null, n: (7 - lv) * 2 });
  return l;
}
export function upgradeSoldiers(c, uid, count) {
  const up = soldierUpgrades(c).find(x => x.u === uid);
  if (!up) throw new Error('Amélioration impossible.');
  const d = UN(c.defense);
  count = Math.max(0, count | 0);
  if (!d || d.n[0] < count) throw new Error("Vous n'avez pas assez de soldats en défense.");
  if (d.bid != null) throw new Error('Impossible pendant une bataille.');
  const need = up.n * count;
  if (c.res[up.r] < need || (up.r2 && c.res[up.r2] < need)) throw new Error('Ressources insuffisantes.');
  c.res[up.r] -= need; if (up.r2) c.res[up.r2] -= need;
  d.n[0] -= count; d.n[U[uid]] += count;
}
export function resourceConverts(c) {
  const PROD = [0, 5, 7, 10, 15, 20], COST = [0, 100, 80, 70, 60, 50];
  const l = [];
  let lv;
  if ((lv = buildingLevel(c, 'cauldr'))) l.push({ b: 'cauldr', r: 'wood', r2: 'metal', n: COST[lv], n2: 1 });
  if ((lv = buildingLevel(c, 'factry'))) l.push({ b: 'factry', r: 'lin', r2: 'gold', n: 1, n2: PROD[lv] });
  if ((lv = buildingLevel(c, 'butch'))) l.push({ b: 'butch', r: 'horse', r2: 'food', n: 1, n2: PROD[lv] });
  return l;
}
export function convert(c, b, times) {
  const cv = resourceConverts(c).find(x => x.b === b);
  times = Math.max(0, times | 0);
  if (!cv || !times) return;
  if (c.res[cv.r] < cv.n * times) throw new Error('Ressources insuffisantes.');
  c.res[cv.r] -= cv.n * times;
  const lost = giveResource(c, cv.r2, cv.n2 * times);
  logCity(c, 'convert', cv.r, cv.n * times, cv.r2, cv.n2 * times - lost);
}
export function potionPrice(u) { return u.health <= 0 ? null : (u.usedPotions + 2) * 50; }
export function drinkPotion(u) {
  const price = potionPrice(u);
  const c = P(u.city);
  if (price == null) throw new Error('Vous êtes en excellente santé.');
  if (c.res.gold < price) throw new Error(`Il vous faut ${price} pièces d'or.`);
  c.res.gold -= price; u.health--; u.usedPotions++;
}

// ---------------------------------------------------------------- monde
export function newWorld(opts) {
  const seed = (opts.seed ?? (Date.now() ^ (Math.random() * 1e9))) | 0;
  S = { v: SAVE_VERSION, seed, speed: opts.speed || 3, difficulty: opts.difficulty || 1, time: opts.time || Date.now(), nextId: 10, created: opts.time || Date.now(),
    places: [], lords: {}, units: {}, generals: {}, battles: {}, rel: {}, mapLog: [], pantheon: opts.pantheon || [], lastMap: 0, mapTurns: 0, lastEmperor: null, worldName: null, rivals: opts.rivals || 6 };
  S.lastMap = S.time;
  const sizes = { petit: [220, 150], moyen: [270, 180], grand: [330, 210] };
  const [w, h] = sizes[opts.size] || sizes.moyen;
  const map = generate(w, h, rnd);
  S.map = { width: map.width, height: map.height };
  S.mapStr = serializeMap(map);
  const names = new Set();
  for (const p of map.places) {
    let n; do n = cityName(rnd); while (names.has(n)); names.add(n);
    S.places.push({ id: p.id, x: p.x, y: p.y, isCity: p.city, links: p.links, name: n, user: null, king: null, defense: null, garnison: null,
      res: Object.fromEntries(RES.map(r => [r, 0])), placeRes: null, placeValue: 0, cumulativeLoss: 0, isConnected: false, distanceToKing: 0, trade: 0, tradeUp: false,
      people: null, buildings: {}, build: null, buildValue: 0, puzzle: null, log: null });
  }
  for (const c of S.places) if (c.isCity) { c.people = {}; c.log = []; resetCity(c); }
  S.worldName = cityName(rnd).replace(/-.*/, '');
  // capitales : le joueur au centre-ouest, les seigneurs de l'ordinateur répartis loin les uns des autres
  const cities = S.places.filter(c => c.isCity);
  const pick = [];
  const first = cities.slice().sort((a, b) => Math.hypot(a.x - w * 0.5, a.y - h * 0.5) - Math.hypot(b.x - w * 0.5, b.y - h * 0.5))[rnd(3)];
  pick.push(first);
  const nRivals = Math.min(opts.rivals || 6, cities.length - 4);
  while (pick.length < nRivals + 1) {
    let best = null, bd = -1;
    for (const c of cities) {
      if (pick.includes(c)) continue;
      const d = Math.min(...pick.map(p => Math.hypot(p.x - c.x, p.y - c.y))) + rnd(20);
      if (d > bd) { bd = d; best = c; }
    }
    pick.push(best);
  }
  const lnames = LORD_NAMES.slice();
  pick.forEach((c, i) => {
    const id = i === 0 ? PLAYER : nid();
    const name = i === 0 ? opts.name : lnames.splice(rnd(lnames.length), 1)[0];
    addLord(id, name, c, i !== 0);
  });
  // barbares : cités libres et quelques lieux gardés
  const capDist = pick.map(c => distMap(c.id));
  for (const c of S.places) {
    if (c.user != null) continue;
    const dmin = Math.min(...capDist.map(d => d.get(c.id) ?? 99));
    let n = 0;
    if (c.isCity) n = 6 + dmin * 3 + rnd(10);
    else if (dmin >= 2 && rnd(100) < 22 + 8 * S.difficulty) n = 2 + dmin + rnd(4 + dmin * 2);
    if (n > 0) {
      const un = newUnits(null);
      un.n[0] = n;
      if (dmin >= 4 && rnd(3) === 0) un.n[U.piq] = rnd(3) + 1;
      if (dmin >= 5 && rnd(3) === 0) un.n[U.arch] = rnd(3) + 1;
      if (c.isCity) c.defense = un.id; else c.garnison = un.id;
    }
  }
  // quelques ressources rares dès le départ
  for (let i = 0; i < 3; i++) newResourcePlace();
  logUser(player(), 'welcome', player().city);
  return S;
}
export function spawnLord(c, name) { return addLord(nid(), name, c, true); }
function addLord(id, name, c, ai) {
  const u = { id, name, ai, city: c.id, age: 0, health: 0, lastHealthIssue: 0, maxTerritory: 1, curTerritory: 1, trade: 0, maxTrade: 0, maxPower: 0, maxReputation: 1, recruit: true, kingFear: 0, usedPotions: 0, joined: S.time, log: [], mind: ai ? { aggr: 0.3 + rnd(70) / 100, plan: null } : null };
  S.lords[id] = u;
  if (ai) assignColors();
  c.user = id; c.king = null;
  if (c.defense != null) { delUnits(UN(c.defense)); c.defense = null; }
  resetCity(c);
  initPuzzle(c);
  if (ai) logMap('newUser', id, c.id);
  return u;
}
function newResourcePlace() {
  const possible = S.places.filter(c => !c.isCity && c.placeRes == null && !c.links.some(l => { const n = S.places[l]; return !n.isCity && n.placeRes != null; }));
  const p = possible[rnd(possible.length)];
  if (!p) return;
  const r = ['horse', 'lin', 'metal'][rnd(3)];
  p.placeRes = r;
  p.placeValue = (20 + rnd(20)) * 10;
  logMap('newPlace', p.id, r);
}
function updateMap() {
  const turns = updateTime({ get lastUpdate() { return S.lastMap; }, set lastUpdate(v) { S.lastMap = v; } }, 30 / S.speed);
  for (const g of Object.values(S.generals)) if (g.moving) updateGeneral(g);
  for (const b of Object.values(S.battles)) updateBattle(b);
  if (turns > 0) {
    const places = S.places.filter(c => !c.isCity && c.placeRes != null);
    for (const c of places) {
      const max = 50 - resourcesCount(c);
      if (max <= 0) continue;
      if (c.placeValue <= 0) { if (resourcesCount(c) === 0) c.placeRes = null; continue; }
      let k = Math.min(turns, c.placeValue, max);
      c.res[c.placeRes] += k;
      c.placeValue -= k;
    }
    for (let i = 0; i < turns; i++)
      if (places.length < rnd(S.places.filter(c => c.isCity).length) && rnd(5) === 0) newResourcePlace();
    S.mapTurns += turns;
  }
  // actions perdues (au-delà de 100) : simplement comptées, pas de tours automatiques en solo
  for (const u of lordsAlive()) updateActions(P(u.city));
  // les batailles terminées depuis longtemps sont oubliées
  for (const b of Object.values(S.battles)) if (b.ended != null && S.time - b.ended > 3 * 24 * 60 * MIN) delete S.battles[b.id];
}

// Avance le monde jusqu'à l'instant t (rattrapage minute par minute, plafonné)
export function advance(t, ai) {
  const MAXCATCH = 10 * 24 * 60 * MIN;
  if (t - S.time > MAXCATCH) { const d = t - S.time - MAXCATCH; shiftTime(d); }
  while (S.time < t) {
    const step = Math.min(MIN, t - S.time);
    S.time += step;
    updateMap();
    if (ai) ai();
  }
  if (S.time < t) S.time = t;
}
// décale toutes les dates (absence très longue : le monde reprend là où il était)
function shiftTime(d) {
  S.time += d; S.lastMap += d;
  for (const g of Object.values(S.generals)) g.lastUpdate += d;
  for (const b of Object.values(S.battles)) { b.lastUpdate += d; if (b.ended) b.ended += d; }
  for (const c of S.places) if (c.puzzle) c.puzzle.lastUpdate += d;
}

// ---------------------------------------------------------------- données des SWF
export function mapViewData(sel) {
  const u = player();
  const lordLabel = id => { const l = LD(id); return l ? titleOf(l.maxTerritory).name + ' ' + l.name : null; };
  const infos = S.places.map(c => {
    const o = c.user != null ? c.user : c.king;
    let s;
    if (c.isCity) s = c.user != null ? peopleCount(c) : 0;
    else s = c.placeRes ? RES_MAPGFX[c.placeRes] : 0;
    return { _u: o != null ? lordLabel(o) : null, _s: s };
  });
  const vassals = lordsAlive().filter(v => isKingOf(u.id, v.id)).map(v => v.id);
  const cross = [u.id, ...vassals];
  const king = u.city != null ? kingOfLord(u) : null;
  if (king != null) cross.push(king);
  for (const [k, r] of Object.entries(S.rel)) { const [a, b] = k.split(':').map(Number); if (b === u.id && r.canCross) cross.push(a); }
  const gen = Object.values(S.generals).map(g => {
    const un = UN(g.units);
    let s;
    if (g.moving) s = { e: 'data.GState', i: 3, a: [g.to, Math.floor(g.progress * 100 / PROGRESS_MAX)] };
    else if (un && un.bid != null) { const b = BT(un.bid); const c = b && campOf(b, un.id); s = { e: 'data.GState', i: 1, a: [!(c && c.def)] }; }
    else if (g.fortify) s = { e: 'data.GState', i: 2, a: [] };
    else s = { e: 'data.GState', i: 0, a: [] };
    const owner = LD(g.uid);
    return { _id: g.id, _p: g.from, _n: g.name, _u: lordLabel(g.uid), _s: s, _c: g.uid === u.id ? 0 : (owner ? colorOf(owner).map : 0) };
  });
  const c0 = sel != null ? P(sel) : P(u.city != null ? u.city : 0);
  return {
    _x: c0.x, _y: c0.y,
    _selectUrl: 'kt-kingdom/select?', _moveUrl: '#move/::gid::/', _infUrl: 'kt-kingdom/tip?',
    _infos: infos,
    _ter: { list: placesOf(u.id).map(c => c.id).concat(u.city != null ? [u.city] : []) },
    _vas: { list: S.places.filter(c => vassals.includes(c.king) || vassals.includes(c.user)).map(c => c.id) },
    _gen: gen,
    _move: 'Choisissez la destination pour déplacer le général ::name::',
    _moveto: 'Déplacer le général ici.',
    _nob: 'Territoire Barbare',
    _adm: false,
    _cross: cross.map(lordLabel).filter(Boolean),
  };
}
export const citiesParam = () => S.places.map(c => c.id + '#' + c.name.replace(/[#:]/g, ' ')).join(':');
export function battleData(b) {
  const lifes = UNITS.map(u => u.life);
  const camps = b.camps.filter(c => c.units).map(c => ({ _id: c.id, _def: c.def, _units: c.units.map(u => u.l.slice()) }));
  const pairs = b.pairs.filter(p => p.u1.cid != null && p.u2.cid != null).map(p => ({ _u1: { _c: p.u1.cid, _k: p.u1.kind, _l: p.u1.life }, _u2: { _c: p.u2.cid, _k: p.u2.kind, _l: p.u2.life } }));
  return { _campUrl: '#camp/::id::', _lifes: lifes, _camps: camps, _pairs: { list: pairs } };
}

export function esc(s) { return String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }

// puissance (plus grande armée) et score final
export function updatePower(u) {
  const n = Object.values(S.units).filter(x => x.uid === u.id).reduce((s, x) => s + ucount(x), 0);
  if (n > u.maxPower) u.maxPower = n;
  return n;
}
export function score(entry) {
  const base = [0, 100, 200, 300, 400, 500, 600, 700, 800, 900][TITLES.indexOf(titleOf(entry.maxTerritory))];
  return base + entry.maxTerritory * 2 + (entry.maxReputation || 1) * 3 + Math.floor((entry.maxPower || 0) / 10) * 3;
}

// ---------------------------------------------------------------- joueur : diplomatie, abandon, nouvelle vie
export function setRelation(other, field, value) {
  if (!['friendly', 'enemy', 'canCross', 'canRecolt'].includes(field)) return;
  const r = relW(PLAYER, other);
  r[field] = !!value;
  if (field === 'friendly' && value) r.enemy = false;
  if (field === 'enemy' && value) r.friendly = false;
  // le droit de passage relie des terres entre elles
  if (field === 'canCross') updateTerritory(LD(other), false);
}
// droits accordés au joueur par un seigneur de l'ordinateur
export function grantRights(lord, cross, recolt) {
  const r = relW(lord.id, PLAYER);
  if (r.canCross === cross && r.canRecolt === recolt) return;
  const names = [cross && 'le droit de passage', recolt && 'le droit de récolte'].filter(Boolean);
  const crossChanged = r.canCross !== cross;
  r.canCross = cross; r.canRecolt = recolt;
  logUser(player(), 'rights', lord.id, cross, recolt);
  notice(player(), names.length ? `Le ${esc(lordName(lord.id))} vous accorde ${names.join(' et ')} sur ses terres.` : `Le ${esc(lordName(lord.id))} vous retire ses droits de passage et de récolte.`);
  if (crossChanged) updateTerritory(player(), false);
}
// une attaque entre le joueur et un seigneur met fin aux droits que celui-ci lui accordait, pour un jour de jeu
function breakAgreement(attacker, owner) {
  const id = attacker === PLAYER ? owner : (owner === PLAYER ? attacker : null);
  const l = LD(id);
  if (!l || !l.ai || !l.mind) return;
  l.mind.grudge = S.time + 24 * 60 * MIN / S.speed;
  grantRights(l, false, false);
  // un seigneur qui attaque le joueur perd aussi les droits que celui-ci lui accordait :
  // sinon il continuerait à traverser ses terres gardées malgré le Mur
  const given = rel(PLAYER, l.id);
  if (attacker !== PLAYER && (given.canCross || given.canRecolt)) {
    setRelation(l.id, 'canRecolt', false);
    setRelation(l.id, 'canCross', false);
    logUser(player(), 'rightsLost', l.id);
    notice(player(), `Le ${esc(lordName(l.id))} vous attaque : il perd les droits de passage et de récolte que vous lui accordiez.`);
  }
}
export function abandon() {
  const u = player();
  if (u.city != null) { logMap('kingDied', titleOf(u.maxTerritory).id, u.id, u.city, u.age); gameOver(u, 'abandon'); }
}
// le joueur abandonne un de ses territoires (lieu, cité conquise ou capitale d'un vassal) :
// il redevient barbare (ou le vassal retrouve sa liberté) et la garnison qui s'y trouve est perdue
export function canAbandonPlace(c) {
  const u = player();
  return !!u && u.city != null && c.king === u.id && c.id !== u.city && !battleAt(c);
}
export function abandonPlace(c) {
  const u = player();
  if (!canAbandonPlace(c)) throw new Error(battleAt(c) ? 'Impossible d\'abandonner un lieu où se déroule une bataille.' : 'Ce lieu ne vous appartient pas.');
  const gar = UN(c.garnison);
  const lost = ucount(gar);
  if (gar) delUnits(gar);
  c.garnison = null;
  c.king = null;
  c.isConnected = false;
  c.cumulativeLoss = 0;
  for (const g of generalsOf(u.id)) if (g.from === c.id) g.fortify = false;
  logUser(u, 'abandonPlace', c.id, lost);
  if (c.user != null) {
    const V = LD(c.user);
    logUser(V, 'freed', u.id);
    notice(V, `Le ${lordName(u.id)} a renoncé à sa suzeraineté : vous êtes libre !`);
    updateTerritory(V);
  }
  updateTerritory(u);
  return lost;
}
// le joueur reprend une cité libre (barbare) du même monde
export function respawnPlayer(name) {
  const free = S.places.filter(c => c.isCity && c.user == null && c.king == null);
  if (!free.length) throw new Error('Aucune cité libre dans ce monde.');
  const last = S.pantheon.filter(p => p.player).slice(-1)[0];
  const others = free.filter(c => !last || c.name !== last.city);
  if (others.length) free.splice(0, free.length, ...others);
  free.sort((a, b) => ucount(UN(a.defense)) - ucount(UN(b.defense)));
  const c = free[rnd(Math.min(4, free.length))];
  delete S.lords[PLAYER];
  addLord(PLAYER, name || 'Seigneur', c, false);
  S.lords[PLAYER].joined = S.time;
  delete S.over;
  logUser(player(), 'welcome', c.id);
  return c;
}
