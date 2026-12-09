/*
 * Hordes solo : moteur de jeu (sans DOM).
 *
 * Portage en JavaScript d'une partie des règles serveur de Hordes (Motion Twin, 2008),
 * d'après les sources ouvertes de WebGamesArchives/Hordes : src/Horde.hx (force de l'attaque),
 * src/HordeAttack.hx (résolution de l'attaque), src/db/Map.hx (défenses), src/MapGenerator.hx et
 * src/Cron.hx (carte, zombies), src/handler/OutsideActions.hx et ToolActions.hx (actions).
 *
 * Tout l'état de la partie tient dans un objet JSON (sauvegardable tel quel). Le moteur ne touche
 * ni au DOM ni au stockage : l'interface (ui.js) appelle Hordes.act(state, action, ...args).
 */
(function (root) {
  'use strict';
  var D = root.HORDES_DATA;
  var C = D.const;
  var ITEM = {}, BUILD = {}, OUT = {};
  D.items.forEach(function (i) { ITEM[i.key] = i; });
  D.buildings.forEach(function (b) { BUILD[b.key] = b; });
  D.outside.forEach(function (o) { OUT[o.id] = o; });

  var DAY_START = 7 * 60, DAY_END = 24 * 60;
  // durées du jeu, toutes en minutes de jeu (voir « Horloge » plus bas pour la conversion en temps réel)
  var MOVE_TIME = 10, KNOCK_TIME = 10;
  var MAP_W = 13, CITIZENS = 39;
  var JOBS = ['basic', 'collec', 'eclair', 'guardian', 'tech'];
  // effets des chantiers sur le puits à leur achèvement (rations)
  var WATER_BUILD = { pump: 15, wellBoost: 40, eden: 70, waterNetwork: 15 };
  var PSEUDOS = ['Zorglub', 'Kalimero', 'Moumoute', 'Grizou', 'Tartiflette', 'Pépin', 'Baltazar', 'Nounours', 'Chipolata',
    'Rantanplan', 'Zébulon', 'Pistache', 'Gribouille', 'Ratatouille', 'Fripouille', 'Cornichon', 'Bidule', 'Truffe',
    'Biscotte', 'Gaston', 'Mirabelle', 'Croquette', 'Patator', 'Brindille', 'Clafoutis', 'Ziggy', 'Grabuge', 'Moustache',
    'Saucisse', 'Bretzel', 'Caramel', 'Pignouf', 'Choucroute', 'Gargouille', 'Tagada', 'Pruneau', 'Boulgour', 'Crapoto',
    'Pétouille', 'Raclette', 'Sardine', 'Barnabé', 'Cassoulet', 'Kiwi', 'Mangouste', 'Bigoudi', 'Frimousse', 'Galopin'];

  // ------------------------------------------------------------------ extensions (js/desert.js, etc.)
  // Hordes.on(nom, fn) branche une règle sur un point du moteur.
  // fire(nom, ...args) appelle chaque fonction et renvoie la dernière valeur non undefined ;
  // reduce(nom, valeur, ...args) fait passer une valeur modifiable par chaque fonction fn(valeur, ...args).
  // Hordes.onUI(zone, fn) enregistre un morceau d'interface, lu par ui.js (Hordes.ui[zone]).
  // Liste complète des points d'appel et des zones : src/hordes/README.md, section « Ajouter un module ».
  var HOOKS = {}, UI = {};
  function on(name, fn) { (HOOKS[name] = HOOKS[name] || []).push(fn); }
  function fire(name) {
    var args = [].slice.call(arguments, 1), r;
    (HOOKS[name] || []).forEach(function (f) { var v = f.apply(null, args); if (v !== undefined) r = v; });
    return r;
  }
  function reduce(name, v) {
    var args = [].slice.call(arguments, 2);
    (HOOKS[name] || []).forEach(function (f) { var r = f.apply(null, [v].concat(args)); if (r !== undefined) v = r; });
    return v;
  }
  function onUI(zone, fn) { (UI[zone] = UI[zone] || []).push(fn); }

  // ------------------------------------------------------------------ aléatoire déterministe
  function rnd(s, n) { // entier dans [0, n[
    var t = (s.rng = (s.rng + 0x6D2B79F5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    var f = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return n > 0 ? Math.floor(f * n) : 0;
  }
  function pick(s, arr) { return arr[rnd(s, arr.length)]; }
  function weighted(s, list) { // [{key,p}]
    var tot = 0; list.forEach(function (x) { tot += x.p; });
    var r = rnd(s, tot);
    for (var i = 0; i < list.length; i++) { r -= list[i].p; if (r < 0) return list[i].key; }
    return list[list.length - 1].key;
  }
  function shuffle(s, a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(s, i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // mt.deepnight.Lib.randomSpread : répartit n en k parts aléatoires
  function randomSpread(s, n, k) {
    var a = []; for (var i = 0; i < k; i++) a.push(0);
    if (k <= 0) return a;
    for (var j = 0; j < n; j++) a[rnd(s, k)]++;
    return a;
  }

  // ------------------------------------------------------------------ textes
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function fmt(t) { return esc(t).replace(/\*([^*]+)\*/g, '<strong>$1</strong>').replace(/~([^~]+)~/g, '<em>$1</em>'); }
  function T(id, p, fallback) {
    var t = D.texts[id] || fallback || id;
    t = fmt(t);
    if (p) Object.keys(p).forEach(function (k) { t = t.split('::' + k + '::').join(p[k]); });
    return t;
  }
  function iname(k) { return '<strong>' + esc(ITEM[k] ? ITEM[k].name : k) + '</strong>'; }
  function zz(n) { return n + ' zombie' + (n > 1 ? 's' : ''); }
  function clock(m) { var h = Math.floor(m / 60), mn = m % 60; return (h < 10 ? '0' : '') + h + 'h' + (mn < 10 ? '0' : '') + mn; }
  // une durée en minutes de jeu : « 2 h », « 1 h 30 », « 10 min »
  function duration(m) { m = Math.max(0, Math.round(m)); var h = Math.floor(m / 60), mn = m % 60; return h ? h + ' h' + (mn ? ' ' + (mn < 10 ? '0' : '') + mn : '') : mn + ' min'; }

  // ------------------------------------------------------------------ carte
  function zoneLevel(x1, y1, x2, y2) { var ax = x1 - x2, ay = y1 - y2; return Math.round(Math.sqrt(ax * ax + ay * ay)); }
  function zone(s, x, y) { return (x < 0 || y < 0 || x >= s.map.w || y >= s.map.w) ? null : s.map.z[y * s.map.w + x]; }
  function isCity(s, z) { return z.x === s.map.cx && z.y === s.map.cy; }
  function isBuilding(z) { return z.b != null; }

  function generateMap(s) {
    // taille, rayon d'apparition de la ville et bâtiments : modifiables par js/modes.js (grandes cartes)
    var P = reduce('mapParams', { w: MAP_W, radius: C.CityMinSpawnRadius, buildings: C.MaxOutsideBuildingsRNE, buildMinLevel: 3, fountainMinLevel: 2, iter: 200 }, s);
    var w = P.w, r = P.radius, zones = [];
    var cx = r + rnd(s, w - 2 * r), cy = r + rnd(s, w - 2 * r);
    for (var y = 0; y < w; y++) for (var x = 0; x < w; x++) {
      var dc = Math.ceil(C.DropCount * 0.7), bdc = Math.ceil(C.BDropCount * 0.7);
      zones.push({ x: x, y: y, lvl: Math.max(1, zoneLevel(cx, cy, x, y)), z: 0, kills: 0,
        drop: dc + rnd(s, dc), bdrop: bdc + rnd(s, bdc), items: [], seen: -1, seenZ: 0 });
    }
    s.map = { w: w, cx: cx, cy: cy, z: zones, fml: P.fountainMinLevel };
    var city = zone(s, cx, cy); city.lvl = 0; city.seen = 1;
    // bâtiments de l'Outre-Monde (MapGenerator.addOutsideBuildings)
    var all = D.outside.filter(function (b) { return b.probaMap > 0 && b.level < 999; });
    var cand = zones.filter(function (z) { return z.lvl >= P.buildMinLevel; });
    var count = P.buildings, iter = P.iter;
    while (count > 0 && iter-- > 0) {
      var z = pick(s, cand);
      if (isBuilding(z) || isCity(s, z)) continue;
      var lbase = z.lvl + 1, poss = [];
      do { lbase--; poss = all.filter(function (b) { return b.level >= lbase - 3 && b.level < lbase + 1; }); } while (!poss.length && lbase > 0);
      var draw = [];
      poss.forEach(function (b) { draw.push({ key: b.id, p: b.probaMap * (b.level === lbase ? 6 : b.level < lbase ? 2 : 1) }); });
      if (!draw.length) continue;
      z.b = weighted(s, draw);
      z.dig = rnd(s, 100) < C.BuriedChance ? rnd(s, C.Diggers) : 0;
      count--;
    }
    // fontaines à zombies (createZombieFountains + itérations de départ)
    createFountains(s);
    for (var i = 0; i < C.ZombieStartIterations; i++) spreadZombies(s);
  }

  function createFountains(s) {
    var zi = s.map.z.filter(function (z) { return !isBuilding(z) && !isCity(s, z) && z.lvl > (s.map.fml != null ? s.map.fml : 2); });
    for (var i = 0; i < C.ZombieSeeds; i++) { var z = pick(s, zi); z.z = rnd(s, 3); }
    s.map.z.forEach(function (z) { if (isBuilding(z)) z.z = Math.max(0, z.lvl + 1); });
  }

  // Cron.zombieFountainsInAction
  function spreadZombies(s) {
    var zones = shuffle(s, s.map.z.filter(function (z) { return !isCity(s, z) && z.z > 0; }));
    zones.forEach(function (z) {
      if (z.z >= C.ZombieGrowThreshold) {
        var adj = s.map.z.filter(function (a) {
          return !isCity(s, a) && a.z < C.ZombieGrowThreshold && !(a === z) && zoneLevel(z.x, z.y, a.x, a.y) === 1;
        });
        if (!adj.length) { z.z++; return; }
        var left = C.ZombieSpreaded;
        while (left > 0) { var sp = pick(s, adj), n = rnd(s, left) + 1; sp.z += n; left -= n; }
        if (rnd(s, 100) < C.OverThresholdGrowChance) z.z++;
        return;
      }
      if (rnd(s, 2) === 0 || isBuilding(z)) z.z++;
    });
    // les zombies tués la veille ne reviennent qu'à moitié
    s.map.z.forEach(function (z) { if (z.kills > 0) { z.z = Math.max(0, z.z - Math.round(z.kills * C.KillsDeducedFromZombies / 100)); z.kills = 0; } });
  }

  function regenMap(s) {
    var min = reduce('minZombiesOnMap', C.MinZombiesOnSmallMap, s) * s.day * 0.5, count = 0;
    s.map.z.forEach(function (z) { count += z.z; });
    if (s.day > 2 && count < min) { createFountains(s); for (var i = 0; i < 3 + Math.floor(s.day / 5); i++) spreadZombies(s); }
    spreadZombies(s);
    // les zones épuisées se régénèrent un peu (Zone.regen)
    s.map.z.forEach(function (z) {
      var ch = z.drop < C.MapRegenSaturate ? 12 : 4;
      if (rnd(s, 100) < ch) z.drop += C.MapRegenDropCount + rnd(s, C.MapRegenDropCount);
      if (isBuilding(z) && rnd(s, 100) < ch) z.bdrop += C.MapRegenBDropCount + rnd(s, C.MapRegenBDropCount);
    });
  }

  // ------------------------------------------------------------------ objets et inventaires
  function hasType(k, t) { return ITEM[k] && ITEM[k].types.indexOf(t) >= 0; }
  function bagCapacity(s) {
    var c = C.DefaultBagCapacity;
    s.me.bag.forEach(function (it) { if (hasType(it.k, 'Bag') && ITEM[it.k].transport) c += ITEM[it.k].transport; });
    return reduce('bagCapacity', c, s);
  }
  function chestCapacity(s) { return reduce('chestCapacity', C.DefaultTrunkCapacity + (s.me.home >= 3 ? 1 : 0) + (s.me.home >= 5 ? 1 : 0), s); }
  function canCarry(s, k) {
    if (s.me.bag.length >= bagCapacity(s)) return false;
    if (ITEM[k] && ITEM[k].heavy && s.me.bag.some(function (it) { return ITEM[it.k] && ITEM[it.k].heavy; })) return false;
    return true;
  }
  function bankAdd(s, k, n) { s.town.bank[k] = (s.town.bank[k] || 0) + (n || 1); }
  function bankTake(s, k, n) {
    n = n || 1;
    if ((s.town.bank[k] || 0) < n) return false;
    s.town.bank[k] -= n; if (!s.town.bank[k]) delete s.town.bank[k];
    return true;
  }
  function findIn(list, k) { for (var i = 0; i < list.length; i++) if (list[i].k === k && !list[i].br) return i; return -1; }
  function myInventory(s) { return s.me.out ? [s.me.bag] : [s.me.bag, s.me.chest]; }
  function findMine(s, test) {
    var lists = myInventory(s);
    for (var l = 0; l < lists.length; l++) for (var i = 0; i < lists[l].length; i++) if (!lists[l][i].br && test(lists[l][i].k)) return { list: lists[l], i: i };
    return null;
  }
  // ajoute un objet obtenu : dans le sac s'il y a de la place, sinon par terre / au coffre
  function giveItem(s, k, preferList) {
    if (preferList && preferList !== s.me.bag) { preferList.push({ k: k }); return 'chest'; }
    if (canCarry(s, k)) { s.me.bag.push({ k: k }); return 'bag'; }
    if (s.me.out) { curZone(s).items.push({ k: k }); return 'ground'; }
    s.me.chest.push({ k: k }); return 'chest';
  }
  function repOf(k) { var r = ITEM[k] && ITEM[k].rep; return r && r.length ? r : null; }

  // ------------------------------------------------------------------ défense (Map.getCityDefense)
  function homeDef(c) {
    var h = D.home[c.home] ? D.home[c.home].def : 0;
    return h + (c.items || 0) + (c.job !== 'basic' ? C.HeroDefBonus : 0) + (c.job === 'guardian' ? 1 : 0);
  }
  function myHomeDef(s) {
    var items = 0;
    s.me.chest.forEach(function (it) { if (!it.br && hasType(it.k, 'Armor')) items++; });
    return reduce('homeDef', homeDef({ home: s.me.home, items: items, job: s.me.job }), s);
  }
  function buildingDef(s) {
    var d = 0;
    Object.keys(s.town.built).forEach(function (k) { if (BUILD[k]) d += reduce('buildingDef', BUILD[k].def || 0, s, k); });
    return d;
  }
  function cityDefense(s) {
    var items = 0;
    Object.keys(s.town.bank).forEach(function (k) { if (hasType(k, 'Armor')) items += s.town.bank[k]; });
    var users = 0, guards = 0, guardDef = 5 + (s.town.built.watchmen ? 10 : 0);
    livingInTown(s).forEach(function (c) {
      users += c === s.me ? myHomeDef(s) : homeDef(c);
      if (c.job === 'guardian') guards += guardDef;
    });
    users = Math.floor(users * (s.town.built.roundSection ? 0.8 : 0.4));
    var b = buildingDef(s), temp = s.town.tempDef || 0, fort = Math.floor(s.town.fort || 0);
    var total = C.BaseDefense + temp + items + b + users + guards + fort;
    return reduce('cityDefense', { total: total, base: C.BaseDefense, items: items, buildings: b, homes: users, guards: guards, temp: temp, fort: fort }, s);
  }
  function livingInTown(s) {
    var l = s.citizens.filter(function (c) { return c.alive; });
    humans(s).forEach(function (p) { if (p.alive && !p.out) l.push(p); });
    return l;
  }

  // ------------------------------------------------------------------ plusieurs joueurs (js/multi-moteur.js)
  // En solo, s.me est le seul personnage joué. En multijoueur, s.players contient le personnage de chaque joueur (s.me
  // est l'un d'eux) : une action est jouée avec s.me = le personnage de celui qui l'a faite (withMe), et la nuit passe
  // sur chacun d'eux (eachHuman). Sans s.players, rien ne change.
  function humans(s) { return s.players || [s.me]; }
  function isHuman(s, c) { return s.players ? s.players.indexOf(c) >= 0 : c === s.me; }
  function withMe(s, p, fn) {
    var prev = s.me, who = s._who;
    s.me = p; if (s.players) s._who = p.id;
    try { return fn(p); } finally { s.me = prev; if (who === undefined) delete s._who; else s._who = who; }
  }
  function eachHuman(s, fn) { humans(s).slice().forEach(function (p) { withMe(s, p, fn); }); }

  // ------------------------------------------------------------------ attaque (Horde.hx)
  function attackBase(day) {
    var a = D.attacks;
    if (day > a.length) return a[a.length - 1] + (day - a.length) * 1250;
    if (day === a.length) return a[a.length - 1];
    return a[day];
  }
  function seeded(seed) { var o = { rng: seed | 0 }; return function (n) { return rnd(o, n); }; }
  function attackFor(s, day) {
    var r = seeded(s.seed + day * 7919);
    var a = D.attacks;
    // drapeaux smoothAttack (×0,75, sans attaque « en avance » avant J8) et bigAttack (×1,25) de Horde.getTotalAttackForMap,
    // choisis par le type de ville (js/modes.js). Pur et sans effet de bord : l'estimation de la tour l'appelle aussi.
    var am = reduce('attackMods', { coef: 1, smooth: false }, s, day);
    if (day === 1) return Math.floor(am.coef * (a[1] + r(10)));
    var d = day;
    if (d >= 2 && d < 8 && r(100) < 25 && !am.smooth) d++;
    else if (d >= 8 && r(100) < 20) d++;
    if (d >= 5 && d < 8 && r(100) < 13 && !am.smooth) d++;
    var prev = attackBase(d - 1), today = attackBase(d);
    if (today === prev) { prev = a[a.length - 2]; today = a[a.length - 1]; }
    return Math.floor(am.coef * (prev + r(today - prev)));
  }
  // Horde.getTotalAttackTowerEst : fourchette qui se resserre avec la qualité de la veille
  function estimate(s, quality) {
    var r = seeded(s.seed + s.day * s.day);
    var real = attackFor(s, s.day);
    var n = real < 200 ? 70 : real < 1000 ? 200 : real < 2000 ? 600 : real < 3000 ? 1100 : real < 4000 ? 1600 : 2500;
    var range = n, min = Math.ceil(Math.max(0, real - r(range))), max = real + r(range);
    var loops = Math.floor(quality * 40);
    for (var i = 1; i < loops; i++) {
      var move = Math.ceil(range * 0.03) + r(Math.ceil(range * 0.04));
      var dMin = Math.abs(real - min), dMax = Math.abs(real - max), ch = 50;
      if (dMin > 1.3 * dMax) ch = 72; if (dMax > 1.3 * dMin) ch = 28;
      var mvMin = r(100) <= ch;
      if (mvMin && min + move > real) mvMin = false;
      if (!mvMin && max - move < real) mvMin = true;
      if (mvMin) min += move; else max -= move;
      if (min > real) min = real - (min - real);
      if (max < real) max = real + (real - max);
      if (min > max) min = max;
      range = max - min;
    }
    return { min: Math.max(0, min), max: max, q: Math.round(quality * 100) };
  }
  function watchQuality(s) {
    var q = 0.25 + Math.min(0.35, reduce('watchPeople', livingInTown(s).length, s) * 0.01);
    if (s.town.built.tower) q += 0.2;
    if (s.town.built.scope || s.town.built.watchtower) q += 0.1;
    return reduce('watchQuality', Math.min(1, q), s);
  }

  // ------------------------------------------------------------------ nouvelle partie
  function newGame(opts) {
    var seed = opts.seed != null ? opts.seed | 0 : (Date.now() ^ (Math.random() * 1e9)) | 0;
    var s = { v: 1, seed: seed, rng: seed, day: 1, time: DAY_START, over: false, log: [], news: [] };
    if (opts.mode) s.mode = String(opts.mode); // mode de jeu (js/modes.js), lu dès la génération de la carte
    if (opts.jour > 0) s.horloge = { jour: +opts.jour }; // temps réel : minutes réelles pour 24 h de jeu (sans : temps « classique »)
    if (opts.ia) s.ia = String(opts.ia); // stratégie des citoyens simulés (js/ia.js)
    var pre = D.names.cityPrefixes || ['Plaine'], suf = D.names.citySuffixes || ['des Hordes'];
    s.townName = pick(s, pre) + ' ' + pick(s, suf);
    generateMap(s);
    s.town = { water: C.MapWater + rnd(s, C.MapRandWater), bank: {}, built: {}, progress: {}, door: 'closed',
      unlocked: {}, vote: null, tempDef: 0 };
    // la banque démarre avec quelques ressources (comme une vraie ville au jour 1)
    var start = { wood: 6 + rnd(s, 5), metal: 3 + rnd(s, 4), can: 2, water: 0 };
    Object.keys(start).forEach(function (k) { if (start[k] && ITEM[k]) bankAdd(s, k, start[k]); });
    // personnages joués : vous seul en solo, chaque joueur en multijoueur (opts.joueurs = [{ id, pseudo, job, heroDays }])
    var seats = opts.joueurs && opts.joueurs.length ? opts.joueurs : [opts];
    var players = seats.map(function (seat) {
      var job = JOBS.indexOf(seat.job) >= 0 ? seat.job : 'basic';
      var me = { name: seat.pseudo || 'Moi', job: job, alive: true, out: false, x: s.map.cx, y: s.map.cy,
        pa: C.PA, home: 0, bag: [], chest: [], drank: false, ate: false, thirst: 0, wounded: false, terror: false,
        drugged: false, steps: 0, wellTaken: 0, searched: {}, explored: {}, techPA: 0, grace: null, cause: null };
      if (opts.joueurs) me.id = String(seat.id);
      // objet de départ du métier (attribut tool de jobs.xml)
      var JOB_TOOL = { basic: 'suit', collec: 'shovel', eclair: 'camoVest', guardian: 'shield', tech: 'keymol' };
      if (ITEM[JOB_TOOL[job]]) me.bag.push({ k: JOB_TOOL[job] });
      if (job === 'tech') me.techPA = 3;
      return me;
    });
    s.me = players[0];
    if (opts.joueurs) s.players = players;
    var job = s.me.job, jd = D.jobs.filter(function (j) { return j.key === job; })[0];
    // citoyens simulés (opts.habitants : taille de la ville, joueurs compris ; 40 par défaut)
    var nCit = opts.habitants ? Math.max(players.length, Math.min(40, opts.habitants | 0)) - players.length : CITIZENS + 1 - players.length;
    if (opts.habitants) s.habitants = nCit + players.length;
    var names = shuffle(s, PSEUDOS.slice());
    s.citizens = [];
    for (var i = 0; i < nCit; i++) {
      var r = rnd(s, 100);
      var cj = r < 64 ? 'basic' : r < 73 ? 'collec' : r < 82 ? 'eclair' : r < 91 ? 'guardian' : 'tech';
      s.citizens.push({ name: names[i % names.length] + (i >= names.length ? ' ' + (2 + Math.floor(i / names.length)) : ''),
        job: cj, alive: true, home: rnd(s, 2), items: 0, thirst: 0, cause: null, day: 0, zeal: citizenZeal(s) });
    }
    s.town.zeal = townZeal(s);
    players.forEach(function (p, i) { withMe(s, p, function () { fire('newPlayer', s, seats[i] === opts ? opts : Object.assign({}, opts, seats[i]), i); }); });
    var others = nCit + players.length - 1;
    addLog(s, 'night', 'Vous arrivez à <strong>' + esc(s.townName) + '</strong> avec ' + others + ' autre' + (others > 1 ? 's' : '') + ' citoyen' + (others > 1 ? 's' : '') + '. Première attaque cette nuit, à minuit.');
    if (jd) addLog(s, 'citizen', 'Vous êtes <strong>' + esc(jd.name) + '</strong>. ' + esc(jd.desc));
    s.news.push({ day: 1, lines: ['Les citoyens se réveillent dans une ville fraîchement fondée, au milieu du désert. Personne ne sait combien de temps elle tiendra.'],
      quote: pick(s, D.quotes) });
    fire('newGame', s);
    return s;
  }

  // en multijoueur, une ligne écrite pendant l'action d'un joueur porte son id (w) : elle n'apparaît que dans son journal
  function addLog(s, kind, html) {
    var l = { d: s.day, t: s.time, k: kind, h: html };
    if (s.players && s._who) l.w = s._who;
    s.log.push(l); if (s.log.length > (s.players ? 600 : 300)) s.log.shift();
  }
  function curZone(s) { return zone(s, s.me.x, s.me.y); }

  // ------------------------------------------------------------------ contrôle de zone
  function control(s) {
    if (s.me.terror) return 0;
    var c = C.UserControl;
    s.me.bag.forEach(function (it) { if (!it.br && hasType(it.k, 'Control') && ITEM[it.k].power) c += ITEM[it.k].power; });
    return Math.floor(reduce('control', c, s));
  }
  function camouflaged(s) { return s.me.bag.some(function (it) { return hasType(it.k, 'Camo') && !it.br; }); }
  function zoneLost(s) {
    var z = curZone(s);
    if (!s.me.out || isCity(s, z)) return false;
    return z.z > control(s) && !graceActive(s);
  }
  // répit (choix de Kevin, 08/12, à la place des 30 minutes de l'original) : en arrivant sur une case où les zombies sont plus
  // nombreux que votre contrôle, vous avez droit à UNE action (un pas pour repartir, un objet...). Ensuite la case est perdue :
  // il faut fuir, ou tuer assez de zombies. Ne dépend ni de la vitesse de la partie ni de la connexion.
  function graceActive(s) { var g = s.me.grace; return !!(g && typeof g === 'object' && !g.spent && g.x === s.me.x && g.y === s.me.y); }
  function outnumbered(s) { var z = curZone(s); return s.me.out && !isCity(s, z) && z.z > control(s); }

  // ------------------------------------------------------------------ résultats
  function ok(msg, kind) { return { ok: true, msg: msg, kind: kind || 'ok' }; }
  function no(msg) { return { ok: false, msg: msg, kind: 'fail' }; }
  function needPA(s, n) { return s.me.pa < n ? no(T('NeedPA', { n: n })) : null; }
  function spendPA(s, n) { s.me.pa -= n; }
  function advance(s, minutes) {
    s.time += minutes;
    if (s.time >= DAY_END) { s.time = DAY_END; return true; }
    return false;
  }

  // ------------------------------------------------------------------ horloge
  // Deux façons de faire passer le temps, avec les mêmes durées (en minutes de jeu) :
  // - classique (pas de s.horloge : simulateur, tests, anciennes sauvegardes) : une action qui dure fait sauter l'heure d'un coup ;
  // - temps réel (s.horloge.jour = minutes réelles pour 24 h de jeu, 5 par défaut dans l'interface) : l'heure avance toute seule
  //   avec l'action tick (appelée par l'interface au fil des secondes), et une action qui dure met le joueur en attente
  //   (s.me.busy) ; elle se termine quand l'horloge atteint son heure de fin. Une seule conversion pour toutes les durées : realMs().
  // Le moteur reste déterministe : le temps réel ne fait que choisir quand appeler tick, jamais le résultat d'une action.
  function realtime(s) { return !!(s.horloge && s.horloge.jour > 0); }
  function msPerMinute(s) { return realtime(s) ? s.horloge.jour * 60000 / (24 * 60) : 0; }
  function realMs(s, minutes) { return Math.round(minutes * msPerMinute(s)); }
  function resuming(s, name) { return !!(s._resume && s._resume.a === name); }
  function startTime(s) { return s._resume ? s._resume.t0 : s.time; }
  // une action de durée minutes : en temps réel, renvoie le résultat « en cours » (l'action reprendra à la fin de l'attente) ;
  // en classique (ou à la reprise), renvoie null et l'action continue tout de suite
  function wait(s, minutes, name, args, label) {
    if (!realtime(s) || s._resume) return null;
    s.me.busy = { a: name, args: args || [], t0: s.time, until: Math.min(DAY_END, s.time + minutes), label: label || '' };
    return Object.assign(ok(label || 'Patientez...'), { busy: true });
  }
  // le temps de l'action passe : en classique on avance l'heure, en temps réel elle a déjà avancé pendant l'attente
  function elapse(s, minutes) { return realtime(s) ? s.time >= DAY_END : advance(s, minutes); }

  // ------------------------------------------------------------------ actions
  var A = {};
  var AI = {}; // stratégies des citoyens simulés (js/ia.js), choisies par s.ia

  // --- en ville
  A.takeWater = function (s) {
    if (s.me.out) return no('Le puits est en ville.');
    var max = 1 + (s.town.built.pump ? 1 : 0);
    if (s.me.wellTaken >= max) return no('Vous avez déjà pris ' + (max > 1 ? 'vos ' + max + ' rations' : 'votre ration') + ' d\'eau aujourd\'hui.');
    if (s.town.water <= 0) return no('Le puits est <strong>à sec</strong> !');
    s.town.water--; s.me.wellTaken++;
    var where = giveItem(s, 'water');
    addLog(s, 'well', 'Vous avez puisé une ' + iname('water') + (where === 'chest' ? ' (rangée dans votre coffre, sac plein)' : '') + '.');
    return ok('Vous puisez une ' + iname('water') + ' dans le puits.');
  };
  A.pourWater = function (s, li, idx) {
    var list = li === 'chest' ? s.me.chest : s.me.bag, it = list[idx];
    if (s.me.out || !it) return no('Impossible.');
    if (it.k === 'water' || it.k === 'water_cup') { list.splice(idx, 1); s.town.water++; addLog(s, 'well_add', 'Vous avez versé une ration d\'eau dans le puits.'); return ok('Vous versez la ration dans le puits. Les citoyens vous remercient.'); }
    if (hasType(it.k, 'Jerrycan')) {
      if (!s.town.built.hydro) return no('Il faut d\'abord construire le <strong>Purificateur</strong> pour rendre l\'eau du jerrycan potable.');
      list.splice(idx, 1); var n = 1 + rnd(s, 3); s.town.water += n;
      addLog(s, 'well_add', 'Le purificateur a tiré ' + n + ' ration(s) de votre jerrycan.');
      return ok('Le purificateur a tiré <strong>' + n + ' ration(s)</strong> du jerrycan.');
    }
    return no('Ce n\'est pas de l\'eau.');
  };
  A.deposit = function (s, li, idx) {
    var list = li === 'chest' ? s.me.chest : s.me.bag, it = list[idx];
    if (s.me.out || !it) return no('Impossible.');
    list.splice(idx, 1);
    bankAdd(s, it.k + (it.br ? '!' : ''));
    addLog(s, 'bank_in', 'Vous avez déposé ' + iname(it.k) + ' à la banque.');
    return ok('Vous déposez ' + iname(it.k) + ' à la banque.');
  };
  A.withdraw = function (s, key) {
    if (s.me.out) return no('La banque est en ville.');
    var k = key.replace('!', '');
    if (!s.town.bank[key]) return no('Il n\'y en a plus.');
    if (!canCarry(s, k)) return no(s.me.bag.length >= bagCapacity(s) ? 'Votre sac est plein.' : 'Vous ne pouvez porter qu\'un seul objet encombrant.');
    bankTake(s, key); s.me.bag.push(key !== k ? { k: k, br: 1 } : { k: k });
    addLog(s, 'bank_out', 'Vous avez pris ' + iname(k) + ' à la banque.');
    return ok('Vous prenez ' + iname(k) + ' à la banque.');
  };
  A.toChest = function (s, idx) {
    var it = s.me.bag[idx];
    if (s.me.out || !it) return no('Impossible.');
    if (s.me.chest.length >= chestCapacity(s)) return no('Votre coffre est plein.');
    s.me.bag.splice(idx, 1); s.me.chest.push(it);
    return ok(iname(it.k) + ' rangé dans votre coffre.');
  };
  A.fromChest = function (s, idx) {
    var it = s.me.chest[idx];
    if (s.me.out || !it) return no('Impossible.');
    if (!canCarry(s, it.k)) return no('Votre sac est plein (ou vous portez déjà un objet encombrant).');
    s.me.chest.splice(idx, 1); s.me.bag.push(it);
    return ok(iname(it.k) + ' mis dans votre sac.');
  };
  A.door = function (s) {
    if (s.me.out) return no('Vous êtes dehors.');
    if (s.town.door === 'closed' && doorLocked(s)) return no('Le <strong>Portail</strong> bloque les portes de 23h40 à minuit.');
    var e = needPA(s, 1); if (e) return e;
    spendPA(s, 1);
    s.town.door = s.town.door === 'open' ? 'closed' : 'open';
    s.town.forced = false;
    addLog(s, s.town.door === 'open' ? 'door_open' : 'door_closed', 'Vous avez ' + (s.town.door === 'open' ? 'ouvert' : 'fermé') + ' les portes de la ville.');
    return ok('Les portes sont maintenant <strong>' + (s.town.door === 'open' ? 'ouvertes' : 'fermées') + '</strong>.');
  };
  // options de serveur (b.mod) actives dans cette version solo ; un module peut en ajouter (reduce 'buildingMods')
  function modAllowed(s, mod) { return reduce('buildingMods', ['WATER', 'GUARDIAN', 'EXPLORATION'], s).indexOf(mod) >= 0; }
  function available(s, b) {
    if (s.town.built[b.key]) return false;
    if (b.mod && b.mod !== 'none' && !modAllowed(s, b.mod)) return false;
    if (b.parent && !s.town.built[b.parent]) return false;
    return b.drop === 'b' || !!s.town.unlocked[b.key];
  }
  // ressources d'un chantier : modifiables par un module (js/petiteville.js : villes de 3 à 10 habitants)
  function buildRes(s, b) { return reduce('buildRes', b.res, s, b); }
  function missingRes(s, b) {
    return buildRes(s, b).filter(function (r) { return (s.town.bank[r.key] || 0) < r.n; });
  }
  function startBuilding(s, b) { // consomme les ressources au lancement du chantier
    buildRes(s, b).forEach(function (r) { bankTake(s, r.key, r.n); });
    s.town.progress[b.key] = s.town.progress[b.key] || 0;
  }
  function finishBuilding(s, b, who) {
    s.town.built[b.key] = s.day;
    delete s.town.progress[b.key];
    if (s.town.vote === b.key) s.town.vote = null;
    if (WATER_BUILD[b.key]) s.town.water += WATER_BUILD[b.key];
    addLog(s, 'build', 'Le chantier <strong>' + esc(b.name) + '</strong> est terminé' + (who ? ' grâce à ' + esc(who) : '') + ' !' +
      (b.def ? ' (+' + b.def + ' défense)' : '') + (WATER_BUILD[b.key] ? ' (+' + WATER_BUILD[b.key] + ' rations au puits)' : ''));
    fire('finishBuilding', s, b);
  }
  function buildCost(s, b) { return reduce('buildCost', b.pa, s, b); } // coût réel en PA d'un chantier
  A.build = function (s, key, n) {
    var b = BUILD[key];
    if (s.me.out || !b) return no('Impossible.');
    if (!available(s, b)) return no('Ce chantier n\'est pas disponible.');
    var cost = buildCost(s, b);
    n = Math.max(1, Math.min(n || 1, cost - (s.town.progress[key] || 0)));
    var free = Math.min(s.me.techPA, n);
    if (s.me.pa + free < n) return no(T('NeedPA', { n: n }));
    if (s.town.progress[key] == null) {
      var miss = missingRes(s, b);
      if (miss.length) return no('Il manque à la banque : ' + miss.map(function (r) { return r.n - (s.town.bank[r.key] || 0) + ' × ' + iname(r.key); }).join(', ') + '.');
      startBuilding(s, b);
    }
    s.me.techPA -= free; spendPA(s, n - free);
    s.town.progress[key] += n;
    if (s.town.progress[key] >= cost) { finishBuilding(s, b, 'vous'); return ok('Vous terminez le chantier <strong>' + esc(b.name) + '</strong> !'); }
    addLog(s, 'build', 'Vous avez investi ' + n + ' PA dans le chantier <strong>' + esc(b.name) + '</strong>.');
    return ok('Vous investissez ' + n + ' PA dans <strong>' + esc(b.name) + '</strong> (' + s.town.progress[key] + '/' + cost + ').');
  };
  A.vote = function (s, key) {
    if (!BUILD[key] || !available(s, BUILD[key])) return no('Impossible.');
    s.town.vote = s.town.vote === key ? null : key;
    return ok(s.town.vote ? 'Vous recommandez le chantier <strong>' + esc(BUILD[key].name) + '</strong> aux autres citoyens.' : 'Recommandation retirée.');
  };
  A.homeUp = function (s) {
    var next = D.home[s.me.home + 1];
    if (s.me.out || !next) return no('Impossible.');
    var e = needPA(s, next.pa); if (e) return e;
    var inv = s.me.bag.concat(s.me.chest);
    var miss = next.req.filter(function (r) { return inv.filter(function (it) { return it.k === r.key && !it.br; }).length < r.n; });
    if (miss.length) return no('Il vous faut dans votre sac ou votre coffre : ' + next.req.map(function (r) { return r.n + ' × ' + iname(r.key); }).join(', ') + '.');
    next.req.forEach(function (r) {
      for (var n = 0; n < r.n; n++) { var f = findMine(s, function (k) { return k === r.key; }); f.list.splice(f.i, 1); }
    });
    spendPA(s, next.pa); s.me.home++;
    addLog(s, 'home', 'Vous avez amélioré votre maison : <strong>' + esc(next.name) + '</strong>.');
    return ok('Votre maison devient : <strong>' + esc(next.name) + '</strong> (défense ' + myHomeDef(s) + ').');
  };
  A.refine = function (s, li, idx) {
    var list = li === 'chest' ? s.me.chest : s.me.bag, it = list[idx];
    if (s.me.out || !it) return no('Impossible.');
    if (!s.town.built.command) return no('Il faut d\'abord construire l\'<strong>Atelier</strong>.');
    if (!hasType(it.k, 'Refinable') || !repOf(it.k)) return no('Cet objet ne se transforme pas à l\'atelier.');
    var cost = s.town.built.factory ? 2 : 3, e = needPA(s, cost); if (e) return e;
    spendPA(s, cost);
    var to = repOf(it.k)[0];
    list[idx] = { k: to };
    addLog(s, 'workshop', 'Vous avez transformé ' + iname(it.k) + ' en ' + iname(to) + ' à l\'atelier.');
    return ok('À l\'atelier, ' + iname(it.k) + ' devient ' + iname(to) + '.');
  };
  A.goOut = function (s) {
    if (s.me.out) return no('Vous êtes déjà dehors.');
    if (s.town.door !== 'open') return no('Les portes de la ville sont <strong>fermées</strong>. Ouvrez-les d\'abord (1 PA).');
    s.me.out = true; s.me.grace = null;
    addLog(s, 'door_open', 'Vous avez quitté la ville.');
    return ok('Vous franchissez les portes. L\'Outre-Monde s\'étend devant vous...');
  };
  function doorLocked(s) { return s.town.built.doorLock && s.time >= 23 * 60 + 40; }
  function homeDeadline(s) { return s.town.built.doorLock ? 23 * 60 + 40 : DAY_END; } // heure limite sûre pour rentrer (une porte ouverte peut être refermée derrière vous)
  A.knock = function (s) { // frapper aux portes fermées : un citoyen viendra peut-être ouvrir
    if (!s.me.out || !isCity(s, curZone(s))) return no('Il faut être devant les portes.');
    if (s.town.door === 'open') return no('Les portes sont ouvertes.');
    if (!resuming(s, 'knock')) {
      if (doorLocked(s)) return no('Le <strong>Portail</strong> bloque les portes depuis 23h40. Il ne reste qu\'à <strong>taper plus fort</strong> (2 PA).');
      var w = wait(s, KNOCK_TIME, 'knock', [], 'Vous tambourinez sur les portes...'); if (w) return w;
    }
    var late = elapse(s, KNOCK_TIME);
    // solo : les citoyens simulés sont chez eux le soir et entendent presque toujours ; plus il est tard, moins ils osent ouvrir
    var ch = s.time >= 23 * 60 ? 60 : s.time >= 21 * 60 ? 80 : 95;
    if (!late && rnd(s, 100) < ch) {
      s.town.door = 'open';
      addLog(s, 'door_open', 'Un citoyen a entendu vos coups et a rouvert les portes.');
      return ok('Après quelques minutes à tambouriner, <strong>un citoyen vous ouvre les portes</strong>. Entrez vite !');
    }
    if (late) return Object.assign(ok('Personne ne vient...'), { night: true });
    return ok('Vous tambourinez sur les portes... <strong>personne ne vient</strong> (il est ' + clock(s.time) + ').');
  };
  // règle KotionTwin (proposée par Kevin) : après 23h40, tambouriner assez fort pour que les citoyens forcent le Portail.
  // Les portes restent alors ouvertes : personne n'ose ressortir les refermer, c'est à vous de le faire (1 PA), sinon défense nulle.
  A.knockHard = function (s) {
    if (!s.me.out || !isCity(s, curZone(s))) return no('Il faut être devant les portes.');
    if (s.town.door === 'open') return no('Les portes sont ouvertes.');
    if (!doorLocked(s)) return no('Frappez normalement : le Portail ne bloque les portes qu\'à partir de 23h40.');
    var e = needPA(s, 2); if (e) return e;
    spendPA(s, 2);
    s.town.door = 'open'; s.town.forced = true;
    addLog(s, 'door_open', 'Vous avez tambouriné si fort que des citoyens ont forcé le Portail pour vous ouvrir.');
    return ok('Vous cognez de toutes vos forces... <strong>les portes s\'ouvrent !</strong> Rentrez vite, puis <strong>refermez-les</strong> (1 PA) : ouvertes à minuit, la défense de la ville tombe à zéro.');
  };
  A.enterTown = function (s) {
    if (!s.me.out || !isCity(s, curZone(s))) return no('Il faut être aux portes de la ville.');
    if (s.town.door !== 'open') return no('Les portes sont <strong>fermées</strong> ! Frappez pour qu\'un citoyen vienne vous ouvrir.');
    s.me.out = false;
    addLog(s, 'door_closed', 'Vous êtes rentré(e) en ville.');
    return ok('Vous êtes de retour en ville, sain(e) et sauf(ve).');
  };

  // --- dans l'Outre-Monde
  A.move = function (s, dx, dy) {
    if (!s.me.out) return no('Sortez d\'abord de la ville.');
    var to = zone(s, s.me.x + dx, s.me.y + dy);
    if (!to || Math.abs(dx) + Math.abs(dy) !== 1) return no('Impossible d\'aller par là.');
    if (!resuming(s, 'move')) {
      if (zoneLost(s) && !camouflaged(s) && !s.me.fled) return no('Les zombies vous encerclent ! Tuez-en, ou <strong>fuyez</strong> (au risque d\'être blessé).');
      var e = needPA(s, 1); if (e) return e;
      spendPA(s, 1);
      if (curZone(s).z > control(s) && !camouflaged(s) && !s.me.fled && rnd(s, 100) < 10) {
        s.me.wounded = true; addLog(s, 'death', 'Un zombie vous a griffé en partant : vous êtes <strong>blessé(e)</strong>.');
      }
      s.me.fled = false; // on a quitté la zone : la fuite est faite
      var w = wait(s, MOVE_TIME, 'move', [dx, dy], 'Vous marchez vers la zone suivante...'); if (w) return w;
    }
    var t0 = startTime(s); // heure du départ (en temps réel, l'heure actuelle est déjà celle de l'arrivée)
    s.me.x = to.x; s.me.y = to.y; s.me.fled = false;
    if (s.town.door === 'open' && t0 >= 19 * 60 && rnd(s, 100) < (t0 >= 22 * 60 ? 30 : 12)) {
      s.town.door = 'closed';
      addLog(s, 'door_closed', 'Pendant votre absence, un citoyen prudent a <strong>refermé les portes</strong> de la ville.');
    }
    to.seen = s.day; to.seenZ = to.z;
    s.me.grace = to.z > control(s) ? { x: to.x, y: to.y } : null;
    var late = elapse(s, MOVE_TIME);
    // soif (User.changeZone) : au-delà de StepsForThirst pas depuis la dernière gorgée, la soif s'aggrave ;
    // un(e) déshydraté(e) qui marche encore autant meurt. Les goules n'ont pas soif.
    if (s.me.steps++ >= C.StepsForThirst && !s.me.ghoul) {
      s.me.steps = 0;
      if (s.me.thirst >= 2) {
        killMe(s, T('DT_Dehydrated', null, 'Déshydratation terminale') + ' : vous avez continué à marcher sans boire.');
        return Object.assign(ok('Votre gorge est en feu, vos jambes ne vous portent plus... Vous vous effondrez dans le sable, <strong>mort(e) de déshydratation</strong>.'), { night: true });
      }
      s.me.thirst++;
      addLog(s, 'death', s.me.thirst >= 2 ? 'À force de marcher sans boire, vous êtes maintenant <strong>déshydraté(e)</strong> : buvez vite, ' + C.StepsForThirst + ' pas de plus vous seraient fatals.' :
        'À force de marcher sous ce soleil, vous avez <strong>soif</strong>. Buvez avant de repartir trop loin.');
    }
    var msg = isCity(s, to) ? 'Vous êtes devant les portes de la ville.' :
      (to.z ? 'Vous arrivez dans une zone avec <strong>' + zz(to.z) + '</strong>.' : 'Aucun zombie en vue.');
    if (to.z > control(s)) msg += ' <strong>Ils sont plus nombreux que vous</strong> : vous n\'avez le temps que d\'une action (repartir, utiliser un objet...).';
    if (late) return Object.assign(ok(msg), { night: true });
    return ok(msg);
  };
  // durée d'une fouille, en minutes de jeu (2 h, 1 h 30 pour le fouineur) ; un module peut la changer (reduce('searchTime'))
  function searchTime(s) { return reduce('searchTime', s.me.job === 'collec' ? C.GatherTimeShort : C.GatherTime, s); }
  A.search = function (s) {
    var z = curZone(s);
    if (!s.me.out) return no('On ne fouille que dans l\'Outre-Monde.');
    if (isCity(s, z)) return no(T('CannotPickOnTown'));
    var dur = searchTime(s);
    if (!resuming(s, 'search')) {
      if (zoneLost(s) || (outnumbered(s))) return no(T('LostControl'));
      if (s.time + dur > DAY_END) return no('Il ne reste pas assez de temps avant la nuit pour fouiller (' + Math.round(dur / 60 * 10) / 10 + ' h).');
      var w = wait(s, dur, 'search', [], 'Vous fouillez la zone...'); if (w) return w;
    }
    elapse(s, dur);
    var key = null;
    if (z.drop <= 0) {
      var dl = OUT[9996];
      if (rnd(s, 100) < reduce('overflowChance', C.OverflowGatherChance, s) && dl) key = weighted(s, dl.tools);
    } else {
      var ch = reduce('gatherChance', C.GatherChance + (s.me.job === 'collec' ? C.GathererBonus : 0), s);
      if (rnd(s, 100) < ch) key = weighted(s, reduce('dropList', D.dropList, s));
      z.drop--;
    }
    if (key === 'bplan_drop' && s.town.plansToday >= 3) key = 'wood';
    if (key === 'bplan_drop') s.town.plansToday = (s.town.plansToday || 0) + 1;
    var msg;
    if (!key || !ITEM[key]) msg = T('NothingFound');
    else {
      var where = giveItem(s, key);
      msg = T('FoundObject', { item: iname(key) }) + (where === 'ground' ? ' ' + T('NoRoomDrop') : '');
      addLog(s, 'citizen', 'Fouille : vous avez trouvé ' + iname(key) + '.');
    }
    if (z.drop <= 0) msg += ' ' + T('DriedZone');
    return ok(msg);
  };
  A.dig = function (s) {
    var z = curZone(s);
    if (!s.me.out || !isBuilding(z) || !z.dig) return no('Rien à déblayer ici.');
    if (zoneLost(s)) return no(T('LostControl'));
    var e = needPA(s, 1); if (e) return e;
    spendPA(s, 1);
    var n = s.me.job === 'collec' || s.me.bag.some(function (it) { return it.k === 'shovel'; }) ? 2 : 1;
    z.dig = Math.max(0, z.dig - n);
    if (!z.dig) return ok(T('BuildingExtracted', { building: esc(OUT[z.b].name) }));
    return ok('Vous déblayez le sable (' + z.dig + ' tas restant' + (z.dig > 1 ? 's' : '') + ').');
  };
  A.explore = function (s) {
    var z = curZone(s);
    if (!s.me.out || !isBuilding(z)) return no('Il n\'y a pas de bâtiment ici.');
    if (z.dig) return no('Le bâtiment est enseveli : déblayez-le d\'abord.');
    if (zoneLost(s) || outnumbered(s)) return no(T('LostControl'));
    var id = s.me.x + ',' + s.me.y, max = s.me.job === 'collec' ? 2 : 1;
    if ((s.me.explored[id] || 0) >= max) return no(T('AlreadyDoneZone'));
    s.me.explored[id] = (s.me.explored[id] || 0) + 1;
    var b = OUT[z.b], key = null;
    if (z.bdrop > 0 && rnd(s, 100) >= reduce('exploreEmpty', b.probaEmpty, s) && b.tools.length) key = weighted(s, b.tools);
    z.bdrop--;
    if (!key || !ITEM[key]) return ok('Vous fouillez <strong>' + esc(b.name) + '</strong> de fond en comble... ' + T('NothingFound'));
    var where = giveItem(s, key);
    addLog(s, 'citizen', 'Vous avez trouvé ' + iname(key) + ' dans ' + esc(b.name) + '.');
    return ok('En fouillant <strong>' + esc(b.name) + '</strong>, vous trouvez ' + iname(key) + ' !' + (where === 'ground' ? ' ' + T('NoRoomDrop') : ''));
  };
  A.take = function (s, idx) {
    var z = curZone(s), it = z.items[idx];
    if (!s.me.out || !it) return no('Impossible.');
    if (!canCarry(s, it.k)) return no(s.me.bag.length >= bagCapacity(s) ? 'Votre sac est plein.' : 'Vous ne pouvez porter qu\'un seul objet encombrant.');
    z.items.splice(idx, 1); s.me.bag.push(it);
    return ok('Vous ramassez ' + iname(it.k) + '.');
  };
  A.drop = function (s, idx) {
    var it = s.me.bag[idx];
    if (!s.me.out || !it) return no('Impossible.');
    s.me.bag.splice(idx, 1); curZone(s).items.push(it);
    return ok('Vous posez ' + iname(it.k) + ' par terre.');
  };
  A.wrestle = function (s) {
    var z = curZone(s);
    if (!s.me.out || !z.z) return no(T('NoZombie'));
    if (s.me.terror) return no('Vous êtes terrorisé(e), impossible de vous battre.');
    var e = needPA(s, 1); if (e) return e;
    spendPA(s, 1);
    if (rnd(s, 100) < C.WrestleChance) { z.z--; z.kills++; z.seenZ = z.z; return ok(T('WrestledAndKilled')); }
    return ok(T('WrestledFailed'));
  };
  A.flee = function (s) {
    if (!zoneLost(s)) return no(T('NoNeedToFlee'));
    if (s.me.terror) return no('Vous êtes terrorisé(e)...');
    if (s.me.wounded) return no('Vous êtes déjà blessé(e) : impossible de fuir ainsi.');
    s.me.wounded = true; s.me.fled = true;
    var parts = ['la main', 'le bras', 'la jambe', 'le pied', 'l\'œil', 'la tête'];
    return ok(T('FleeingIsDangerous', { p: '<strong>' + pick(s, parts) + '</strong>' }));
  };

  // --- utiliser un objet (ToolActions)
  function killZombies(s, n, k) {
    var z = curZone(s);
    var kills = Math.min(z.z, Math.floor(n));
    z.z -= kills; z.kills += kills; z.seenZ = z.z;
    if (z.z === 0) return T('KilledAllZombies', { tool: iname(k) });
    return T('KilledZombies', { tool: iname(k), n: zz(kills) });
  }
  A.use = function (s, li, idx) {
    var list = li === 'chest' ? s.me.chest : s.me.bag, it = list[idx];
    if (!it) return no('Impossible.');
    if (li === 'chest' && s.me.out) return no('Votre coffre est en ville.');
    var d = ITEM[it.k], act = d.action, me = s.me, r;
    if (it.br) return no('Cet objet est cassé.');
    var outside = me.out && !isCity(s, curZone(s));
    var hr = fire('useItem', s, { li: li, idx: idx, list: list, it: it, d: d, outside: outside }); // une extension peut gérer l'objet
    if (hr) return hr;
    switch (act) {
      case 'drink': case 'useWaterCan':
        if (me.drank && me.thirst === 0) return no(T('UselessDrink'));
        list.splice(idx, 1);
        me.steps = 0; // User.drink : le compteur de pas de la soif repart de zéro
        var rep = repOf(it.k); if (rep && ITEM[rep[0]]) list.push({ k: rep[0] });
        if (me.thirst >= 2) { me.thirst = 1; return ok(T('UsedWaterDehydrated')); }
        me.thirst = 0;
        if (!me.drank) { me.drank = true; me.pa = Math.max(me.pa, maxPA(s)); return ok(T('UsedWater')); }
        return ok(T('UsedWaterAgain'));
      case 'eat':
        if (me.ate) return no('Vous avez déjà mangé aujourd\'hui.');
        if (me.pa >= maxPA(s)) return no(T('NotHungry'));
        list.splice(idx, 1);
        var rp = repOf(it.k); if (rp && ITEM[rp[0]] && !hasType(it.k, 'Box')) list.push({ k: rp[0] });
        me.ate = true; me.pa = maxPA(s);
        if (hasType(it.k, 'Tasty')) { me.pa += C.TastyBonus; return ok(T('UsedTastyFood', { food: iname(it.k) })); }
        return ok(T('UsedFood'));
      case 'useDrug': case 'randomDrug':
        if (me.pa >= maxPA(s)) return no('Cela ne servirait à rien pour le moment : vous avez tous vos PA.');
        if (d.loss == null || rnd(s, 100) < d.loss) list.splice(idx, 1);
        me.pa = maxPA(s) + (hasType(it.k, 'Tasty') ? 1 : 0); me.drugged = true;
        return ok(T('UsedDrug'));
      case 'alcohol':
        list.splice(idx, 1);
        if (me.drunk) return ok('Vous êtes déjà ivre... ça ne vous fait plus grand-chose.');
        me.drunk = true; me.pa = Math.min(me.pa + 2, maxPA(s) + 2);
        return ok('Une bonne rasade qui réchauffe : <strong>+2 PA</strong>, mais la tête vous tourne.');
      case 'heal':
        if (!me.wounded) return no(T('NotWounded'));
        me.wounded = false;
        if (d.loss == null || rnd(s, 100) < d.loss) list.splice(idx, 1);
        return ok(T('Healed'));
      case 'open': {
        var reps = repOf(it.k); if (!reps) return no('Rien à ouvrir.');
        var opener = null;
        if (!hasType(it.k, 'OpenBox')) {
          var typ = hasType(it.k, 'FragileBox') ? 'Slasher' : 'Opener';
          opener = findMine(s, function (k) { return hasType(k, typ); });
          if (!opener) return no(typ === 'Opener' ? T('NoOpener') : T('NoWeapon'));
        }
        var got = pick(s, reps).replace(/\s/g, '');
        if (!ITEM[got]) return no('Cette boîte est vide.');
        list.splice(idx, 1);
        var w = giveItem(s, got, li === 'chest' ? s.me.chest : null);
        return ok((opener ? T('BoxOpenedWithTool', { box: iname(it.k), opener: iname(opener.list[opener.i].k), item: iname(got) }) :
          T('BoxOpened', { box: iname(it.k), item: iname(got) })) + (w === 'ground' ? ' ' + T('NoRoomDrop') : ''));
      }
      case 'openMulti': {
        var rr = repOf(it.k); if (!rr || !ITEM[rr[0]]) return no('Rien à ouvrir.');
        var next = d.parts && d.parts[0];
        list.splice(idx, 1);
        giveItem(s, rr[0], li === 'chest' ? s.me.chest : null);
        if (next && ITEM[next]) list.push({ k: next });
        return ok('Vous sortez ' + iname(rr[0]) + ' de ' + iname(it.k) + '.');
      }
      case 'assemble': case 'assembleOne': case 'assembleIdenticals': {
        var parts = (d.parts || []).map(function (p) { return p.trim(); }).filter(function (p) { return ITEM[p]; });
        var to = repOf(it.k); if (!to || !ITEM[to[0]]) return no('Impossible d\'assembler ceci.');
        if (act === 'assembleOne') parts = parts.length ? [parts[0]] : [];
        var found = [];
        for (var pi = 0; pi < parts.length; pi++) {
          var f = findMine(s, function (k) { return k === parts[pi] && !found.some(function (x) { return x.list[x.i].k === k; }); });
          if (!f || (f.list === list && f.i === idx)) return no(T('NotAllRequired', { list: parts.map(iname).join(', ') }));
          found.push(f);
        }
        var used = found.map(function (f) { return f.list[f.i]; });
        used.forEach(function (u) { [s.me.bag, s.me.chest].forEach(function (l) { var j = l.indexOf(u); if (j >= 0) l.splice(j, 1); }); });
        var j2 = list.indexOf(it); if (j2 >= 0) list.splice(j2, 1);
        list.push({ k: to[0] });
        return ok(T('Assembled', { name: iname(to[0]), list: [it.k].concat(parts).map(iname).join(', ') }));
      }
      case 'combatHit': case 'batGun': case 'batGunUp': case 'waterGun': case 'laserGun': case 'grenade': case 'jerryGun': case 'flash': {
        if (!outside) return no('Il n\'y a pas de zombie ici.');
        if (!curZone(s).z) return no(T('NoZombie'));
        if (me.terror) return no('Vous êtes terrorisé(e), impossible de vous battre.');
        var p = d.power || 0;
        if (act === 'combatHit' && me.pa <= 0) return no(T('UserTired'));
        if (act === 'grenade' || act === 'flash') r = killZombies(s, p + (d.random ? rnd(s, d.random + 1) : 0), it.k);
        else if (p < 1) r = rnd(s, 100) < p * 100 ? killZombies(s, 1, it.k) : T('CantEvenKillOne');
        else r = killZombies(s, p, it.k);
        var rep2 = repOf(it.k);
        if (act === 'combatHit') {
          if (rnd(s, 100) < (d.broken || 0)) {
            if (rep2 && ITEM[rep2[0]]) list[idx] = { k: rep2[0] }; else it.br = 1;
            r += ' ' + T('JustBroken');
          }
        } else if (act === 'batGun' || act === 'batGunUp') {
          if (rnd(s, 100) < (d.loss || 0)) {
            if (rep2 && ITEM[rep2[0]]) list[idx] = { k: rep2[0] };
            if (ITEM.batt_broken) curZone(s).items.push({ k: 'batt_broken' });
            r += ' ' + T('BatGunEmptied');
          }
        } else {
          if (rep2 && ITEM[rep2[0]]) list[idx] = { k: rep2[0] }; else list.splice(idx, 1);
        }
        return ok(r);
      }
      case 'unlockBuilding': {
        var letter = (it.k.match(/_([cure])$/) || [])[1] || 'c';
        var locked = D.buildings.filter(function (b) { return b.drop === letter && !s.town.unlocked[b.key] && !s.town.built[b.key] && available(s, Object.assign({}, b, { drop: 'b' })) !== false; });
        if (!locked.length) locked = D.buildings.filter(function (b) { return b.drop === letter && !s.town.unlocked[b.key]; });
        if (!locked.length) return no('Vous connaissez déjà tous ces plans.');
        var nb = pick(s, locked); s.town.unlocked[nb.key] = 1; list.splice(idx, 1);
        addLog(s, 'build', 'Nouveau plan de chantier : <strong>' + esc(nb.name) + '</strong>.');
        return ok('Vous déchiffrez le plan : la ville peut maintenant construire <strong>' + esc(nb.name) + '</strong>' + (nb.parent && !s.town.built[nb.parent] ? ' (après ' + esc(BUILD[nb.parent] ? BUILD[nb.parent].name : nb.parent) + ')' : '') + '.');
      }
      case 'getBuildingPlan': {
        var plans = ['bplan_c', 'bplan_c', 'bplan_c', 'bplan_u', 'bplan_u', 'bplan_r'].filter(function (k) { return ITEM[k]; });
        if (!plans.length) return no('Rien d\'utile.');
        var pk = pick(s, plans); list[idx] = { k: pk };
        return ok('Vous trouvez ' + iname(pk) + ' !');
      }
      case 'purifyWater':
        if (me.out) return no('Le jerrycan se purifie en ville.');
        return A.pourWater(s, li, idx);
      case 'smoke': { // ToolActions.doSmoke : calme la terreur, il faut des allumettes
        var mk = (d.parts || [])[0], matches = mk && findMine(s, function (k) { return k === mk; });
        if (!matches) return no(T('Need', { t: iname(mk) }));
        if (!me.terror) return no(T('Useless') + ' Une cigarette sert à <strong>calmer la terreur</strong> (après une nuit difficile).');
        r = T('SmokedCig');
        if (rnd(s, 100) < (C.CigaretChance || 33)) {
          if (rnd(s, 2) === 0) { list.splice(idx, 1); r += ' ' + T('LastCig'); }
          else { matches.list.splice(matches.i, 1); r += ' ' + T('LastMatch'); }
        }
        me.terror = false;
        return ok(r);
      }
      case 'book': case 'genBook':
        return ok('Vous parcourez quelques pages griffonnées : <em>« ' + esc(pick(s, D.quotes)) + ' »</em>');
      default:
        if (hasType(it.k, 'Armor')) return no('Déposé à la banque, cet objet renforce la défense de la ville ; rangé dans votre coffre, il protège votre maison.');
        return no('Vous ne savez pas quoi faire de cet objet pour l\'instant.');
    }
  };
  function maxPA(s) { return reduce('maxPA', C.PA - (s.me.wounded ? 1 : 0), s); }

  // ------------------------------------------------------------------ veilleurs (data.Guardians, User.getGuardianInfo)
  var G = D.guard || { base: 10, jobs: {}, status: {}, weapons: {} };
  function guardWeapons(s) { return s.me.bag.filter(function (it) { return !it.br && G.weapons[it.k] != null; }); }
  // défense d'un objet en veille (data.Guardians.getToolInfo) ; les chantiers de veille la majorent par reduce('guardWeaponDef')
  function guardWeaponDef(s, k) { return reduce('guardWeaponDef', G.weapons[k] || 0, s, k); }
  function guardInfo(s) {
    var me = s.me, j = G.jobs[me.job] || { def: 0, surv: 0 }, def = G.base + j.def, surv = j.surv, st = [];
    if (me.thirst >= 2) st.push('isDehydrated');
    if (me.drugged) st.push('isDrugged');
    if (me.drunk) st.push('isDrunk');
    if (me.wounded) st.push('isWounded');
    if (me.terror) st.push('isTerrorized');
    st = reduce('guardStatus', st, s);
    st.forEach(function (k) { if (G.status[k]) { def += G.status[k].def; surv += G.status[k].surv; } });
    var w = 0; guardWeapons(s).forEach(function (it) { w += guardWeaponDef(s, it.k); });
    def += w;
    var lost = (C.GuardianChanceLost || 5) * (me.guards || 0);
    return reduce('guardInfo', { def: Math.max(0, def), weapons: w, surv: surv,
      death: Math.max(0, Math.min(100, (C.GuardianDeathChance || 5) - surv + lost)),
      impact: Math.max(0, Math.min(100, (C.GuardianImpactChance || 10) - surv + lost)) }, s, s.me);
  }
  A.watch = function (s) {
    if (s.me.out) return no('Il faut être en ville.');
    if (!s.town.built.roundPath) return no(T('BuildingRequired', null, 'Impossible, vous avez besoin de construire') + ' : <strong>' + esc(BUILD.roundPath ? BUILD.roundPath.name : 'Chemin de ronde') + '</strong>.');
    s.me.watch = !s.me.watch;
    if (s.me.watch) addLog(s, 'citizen', 'Vous serez veilleur cette nuit.');
    return ok(s.me.watch ? T('guard_city') : T('unguard_city'));
  };
  A.homeFight = function (s) {
    s.me.homeFight = s.me.homeFight === false;
    return ok(s.me.homeFight ? 'Cette nuit, si des zombies forcent votre porte, vous vous défendrez avec les armes de votre sac et de votre coffre.' :
      'Cette nuit, vous ne toucherez pas à vos armes : elles ne risquent rien, mais votre maison ne compte que sur sa défense.');
  };
  // usure des armes d'un veilleur après la nuit (HordeAttack.resolve)
  function wearGuardWeapons(s, z, dead) {
    var out = [];
    s.me.bag.slice().forEach(function (it) {
      if (it.br || G.weapons[it.k] == null) return;
      var d = ITEM[it.k], i = s.me.bag.indexOf(it), rep = repOf(it.k);
      if (hasType(it.k, 'SoulLocked')) return;
      if (dead) { s.me.bag.splice(i, 1); return; }
      var proba = rnd(s, Math.max(1, 75 - z));
      if (hasType(it.k, 'Food')) { s.me.bag.splice(i, 1); out.push(iname(it.k) + ' (mangé)'); }
      else if (d.action === 'waterGun') {
        var e = rep && rep[0];
        while (e && ITEM[e] && ITEM[e].action === 'waterGun' && repOf(e)) e = repOf(e)[0];
        if (e && ITEM[e]) s.me.bag[i] = { k: e }; else s.me.bag.splice(i, 1);
        out.push(iname(it.k) + ' (vidé)');
      } else if (d.broken > 0) {
        if (proba < d.broken) { if (rep && ITEM[rep[0]]) s.me.bag[i] = { k: rep[0] }; else it.br = 1; out.push(iname(it.k) + ' (cassé)'); }
      } else {
        if (rep && ITEM[rep[0]] && !hasType(it.k, 'Refinable')) s.me.bag[i] = { k: rep[0] }; else s.me.bag.splice(i, 1);
        out.push(iname(it.k) + ' (perdu)');
      }
    });
    return out;
  }
  // règle KotionTwin : se défendre chez soi avec ses armes quand la horde force la porte
  function homeWeapons(s, z, hd) {
    var used = [], killed = 0;
    if (s.me.homeFight === false || s.me.terror) return { z: z, used: used, killed: 0 };
    var lists = [s.me.bag, s.me.chest];
    for (var l = 0; l < lists.length && z > hd; l++) {
      lists[l].slice().forEach(function (it) {
        if (z <= hd || it.br || !hasType(it.k, 'Weapon')) return;
        var d = ITEM[it.k], list = lists[l], i = list.indexOf(it), act = d.action, p = d.power || 0, k = 0;
        if (!/^(combatHit|batGun|batGunUp|waterGun|laserGun|grenade|jerryGun|flash)$/.test(act || '')) return;
        if (act === 'grenade' || act === 'flash') k = Math.floor(p + (d.random ? rnd(s, d.random + 1) : 0));
        else if (p < 1) k = rnd(s, 100) < p * 100 ? 1 : 0;
        else k = Math.floor(p);
        k = Math.min(k, z); z -= k; killed += k;
        var rep = repOf(it.k), note = '';
        if (act === 'combatHit') { if (rnd(s, 100) < (d.broken || 0)) { if (rep && ITEM[rep[0]]) list[i] = { k: rep[0] }; else it.br = 1; note = ', cassé'; } }
        else if (act === 'batGun' || act === 'batGunUp') { if (rnd(s, 100) < (d.loss || 0)) { if (rep && ITEM[rep[0]]) list[i] = { k: rep[0] }; note = ', plus de pile'; } }
        else { if (rep && ITEM[rep[0]]) list[i] = { k: rep[0] }; else list.splice(i, 1); note = ', utilisé'; }
        used.push(iname(it.k) + ' : ' + zz(k) + note);
      });
    }
    return { z: z, used: used, killed: killed };
  }

  // ------------------------------------------------------------------ la journée des citoyens simulés
  function bestBuilding(s) {
    var av = D.buildings.filter(function (b) { return available(s, b); });
    if (s.town.vote && BUILD[s.town.vote] && available(s, BUILD[s.town.vote])) return BUILD[s.town.vote];
    var started = av.filter(function (b) { return s.town.progress[b.key] != null; });
    if (started.length) return started[0];
    var ok2 = av.filter(function (b) {
      return missingRes(s, b).every(function (m) {
        var src = s.town.built.command && { wbeam: 'wood', mbeam: 'metal' }[m.key];
        return src && (s.town.bank[m.key] || 0) + (s.town.bank[src] || 0) >= m.n;
      });
    });
    if (!ok2.length) return null;
    var alive = livingInTown(s).length;
    var water = ok2.filter(function (b) { return WATER_BUILD[b.key] || b.key === 'hydro'; });
    if (water.length && s.town.water < alive * 3) return water[0];
    function score(b) {
      var child = 0;
      D.buildings.forEach(function (c) { if (c.parent === b.key && (c.drop === 'b' || s.town.unlocked[c.key])) child = Math.max(child, c.def); });
      return (b.def + 0.6 * child) / (b.pa + 5);
    }
    ok2 = ok2.filter(function (b) { return score(b) > 0; });
    ok2.sort(function (a, b) { return score(b) - score(a); });
    return ok2[0] || null;
  }
  // Assiduité des citoyens simulés (ajout solo) : sans elle, toutes les villes jouaient pareil et tombaient entre J8 et J12.
  // Chaque citoyen a un profil (20 % de touristes, 60 % de citoyens ordinaires, 20 % d'acharnés) et chaque ville une
  // ambiance tirée au lancement (0,5 à 1,5, le plus souvent autour de 1). L'effort du jour = profil × ambiance × humeur du jour.
  function citizenZeal(s) {
    var r = rnd(s, 100);
    return r < 20 ? 0.3 + rnd(s, 31) / 100 : r < 80 ? 0.8 + rnd(s, 41) / 100 : 1.3 + rnd(s, 41) / 100;
  }
  function townZeal(s) { var r = rnd(s, 100); return r < 25 ? 0.35 + rnd(s, 41) / 100 : r < 75 ? 0.8 + rnd(s, 51) / 100 : 1.35 + rnd(s, 81) / 100; }
  function simulateCitizens(s, news) {
    var alive = s.citizens.filter(function (c) { return c.alive; });
    var found = {}, outDeaths = [], builders = 0, pa = 0;
    if (s.town.zeal == null) { s.town.zeal = townZeal(s); s.citizens.forEach(function (c) { c.zeal = citizenZeal(s); }); } // parties d'avant
    // réglages du type de ville (js/modes.js) : rendement des fouilles, risque dehors, PA mis dans les chantiers
    var sim = reduce('simCitizens', { yield: 1, risk: 1, pa: 1, fortPA: 3 }, s);
    var mood = s.town.zeal * (0.85 + rnd(s, 31) / 100);
    // stratégie des citoyens (js/ia.js) : une IA peut remplacer leurs décisions (rôle du jour, chantiers, veilles,
    // PA restants). Les règles (effort, rendement, risque, PA) ne changent pas. Sans IA, comportement d'origine.
    var ai = s.ia && AI[s.ia] ? AI[s.ia] : null;
    if (ai && ai.dayStart) ai.dayStart(s, alive, mood);
    shuffle(s, alive.slice()).forEach(function (c) {
      var eff = Math.min(2.5, (c.zeal == null ? 1 : c.zeal) * mood);
      var r = rnd(s, 100);
      var explorer = c.job === 'collec' || c.job === 'eclair' ? r < 75 : r < 40;
      // eau : une ration par jour au puits, sinon dans la banque (les explorateurs boivent parfois ce qu'ils trouvent)
      if (rnd(s, 100) < (explorer ? 50 : 30)) c.thirst = 0;
      else if (ai && ai.drink && !ai.drink(s, c)) c.thirst++; // rationnement décidé par l'IA
      else if (s.town.water > 0) { s.town.water--; c.thirst = 0; }
      else if (bankTake(s, 'water')) c.thirst = 0;
      else c.thirst++;
      if (s.town.door !== 'open' && s.day > 1) explorer = explorer && rnd(s, 3) > 0;
      if (typeof c.away === 'boolean') explorer = c.away; // module social : mêmes explorateurs que ceux affichés « dehors »
      var plan = ai && ai.plan ? ai.plan(s, c, explorer) : null; // 'explore' | 'build' | 'home'
      if (plan) explorer = plan === 'explore';
      if (explorer) {
        var risk = (2 + s.day * 1.3 + (c.job === 'eclair' ? -3 : 0) + (c.thirst ? 6 : 0)) * sim.risk;
        if (rnd(s, 1000) < risk * 10) { c.alive = false; c.cause = 'Disparu(e) dans l\'Outre-Monde'; c.day = s.day; c.zombie = true; outDeaths.push(c); return; }
        var n = Math.round((4 + rnd(s, 5) + (c.job === 'collec' ? 2 : 0)) * eff * sim.yield);
        for (var i = 0; i < n; i++) {
          var k = weighted(s, reduce('dropList', D.dropList, s));
          if (k === 'bplan_drop') k = pick(s, ['bplan_c', 'bplan_c', 'bplan_c', 'bplan_u', 'bplan_u', 'bplan_r']); // même tirage que getBuildingPlan
          if (!ITEM[k]) continue;
          if (/^bplan_/.test(k) && ITEM[k].action === 'unlockBuilding') { // les citoyens lisent les plans
            var cand = D.buildings.filter(function (b) { return b.drop === k.slice(-1) && !s.town.unlocked[b.key]; });
            if (cand.length) { var nb = pick(s, cand); s.town.unlocked[nb.key] = 1; news.push(esc(c.name) + ' a rapporté un plan : <strong>' + esc(nb.name) + '</strong>.'); }
            continue;
          }
          if (hasType(k, 'Jerrycan') && s.town.built.hydro) { s.town.water += 1 + rnd(s, 3); continue; }
          bankAdd(s, k); found[k] = (found[k] || 0) + 1;
        }
        if (rnd(s, 100) < 30) { bankAdd(s, 'water'); found.water = (found.water || 0) + 1; }
      } else if (plan ? plan === 'build' || c.home >= D.home.length - 1 : r < 85 || c.home >= 4) {
        builders++; pa += Math.round((6 + rnd(s, 7) + (c.job === 'tech' ? 3 : 0)) * Math.min(2, eff) * sim.pa);
      } else if (c.home < D.home.length - 1) {
        var nx = D.home[c.home + 1], okr = nx.req.every(function (q) { return (s.town.bank[q.key] || 0) >= q.n; });
        if (okr) { nx.req.forEach(function (q) { bankTake(s, q.key, q.n); }); c.home++; }
        else if (!nx.req.length) c.home++;
      }
      if (rnd(s, 100) < 15) c.items = Math.min(8, (c.items || 0) + 1);
    });
    // veilleurs simulés (il faut le Chemin de ronde)
    if (s.town.built.roundPath) s.citizens.forEach(function (c) {
      if (!c.alive) return;
      c.gear = Math.min(40, (c.gear || 0) + rnd(s, 6));
      c.watch = rnd(s, 100) < (c.job === 'guardian' ? 45 : 7) && (c.guards || 0) < 6;
    });
    // chantiers
    pa = reduce('citizensPA', pa, s, news); // réparations avant les chantiers (js/modes.js)
    var guard = 0;
    while (pa > 0 && guard++ < 20) {
      var b = ai && ai.building ? ai.building(s, pa) : bestBuilding(s);
      if (!b) break;
      if (s.town.progress[b.key] == null) {
        // à l'atelier, les citoyens transforment planches et ferraille pour lancer le chantier visé
        var miss = missingRes(s, b), refined = false;
        if (s.town.built.command) miss.forEach(function (m) {
          var src = { wbeam: 'wood', mbeam: 'metal' }[m.key];
          while (src && (s.town.bank[m.key] || 0) < m.n && (s.town.bank[src] || 0) > 0 && pa >= 3) { bankTake(s, src); bankAdd(s, m.key); pa -= 3; refined = true; }
        });
        if (missingRes(s, b).length) { if (!refined) break; continue; }
        startBuilding(s, b);
      }
      var bcost = buildCost(s, b), need = bcost - s.town.progress[b.key], put = Math.min(need, pa);
      s.town.progress[b.key] += put; pa -= put;
      if (s.town.progress[b.key] >= bcost) { finishBuilding(s, b, null); news.push('Le chantier <strong>' + esc(b.name) + '</strong> a été achevé.'); }
    }
    // PA restants (plus rien à construire faute de plans ou de matériaux) : les citoyens renforcent les remparts avec ce
    // qui traîne (ajout solo). Sans cela, l'effort d'une ville n'avait presque aucun effet une fois ses chantiers finis.
    if (pa > 0 && ai && ai.spare) pa = ai.spare(s, pa, news);
    if (pa > 0) {
      s.town.fort = (s.town.fort || 0) + pa / (sim.fortPA || 3);
      news.push('Faute de chantier à leur portée, les citoyens ont renforcé les remparts avec ce qui traînait.');
    }
    // veilleurs choisis par l'IA une fois les chantiers du jour connus
    if (s.town.built.roundPath && ai && ai.watch) ai.watch(s, s.citizens.filter(function (c) { return c.alive; }));
    var fk = Object.keys(found);
    if (fk.length) {
      fk.sort(function (a, b) { return found[b] - found[a]; });
      var total = 0; fk.forEach(function (k) { total += found[k]; });
      var top = fk.slice(0, 6), rest = 0; fk.slice(6).forEach(function (k) { rest += found[k]; });
      news.push('Les expéditions ont rapporté ' + total + ' objets à la banque, dont ' + top.map(function (k) { return found[k] + ' × ' + esc(ITEM[k].name); }).join(', ') +
        (rest ? ' et ' + rest + ' autre' + (rest > 1 ? 's' : '') : '') + '.');
    }
    if (builders) news.push(builders + ' citoyens ont travaillé sur les chantiers.');
    outDeaths.forEach(function (c) { addLog(s, 'death', '<strong>' + esc(c.name) + '</strong> n\'est pas rentré(e) de l\'Outre-Monde.'); });
    // déshydratation
    alive.forEach(function (c) {
      if (c.alive && c.thirst >= 3) { c.alive = false; c.cause = T('DT_Dehydrated', null, 'Déshydratation'); c.day = s.day; addLog(s, 'death', '<strong>' + esc(c.name) + '</strong> est mort(e) de soif.'); }
    });
    return outDeaths;
  }

  // ------------------------------------------------------------------ la nuit (Cron.horde + HordeAttack.resolve)
  // en multijoueur, la partie ne s'arrête que quand tous les joueurs sont morts
  function killMe(s, cause) {
    s.me.alive = false; s.me.cause = cause; s.me.busy = null;
    if (s.players) { s.me.score = s.day; s.me.diedDay = s.day; if (s.players.some(function (p) { return p.alive; })) return; }
    s.over = true; s.score = s.day;
  }

  A.endDay = function (s) {
    if (s.over) return no('La partie est terminée.');
    var day = s.day, news = [], attackLog = [];
    // lignes personnelles de la Gazette : avec les autres en solo, à part pour chaque joueur en multijoueur (p.nightNews)
    var mine = function (p) { return s.players ? p.nightNews : news; };
    eachHuman(s, function (me) {
      if (s.players) { me.nightNews = []; if (!me.alive) return; }
      if (me.out && fire('outsideNight', s, mine(me))) {
        // une extension (camping...) a sauvé le joueur resté dehors
      } else if (me.out && !isCity(s, curZone(s))) {
        killMe(s, 'Dévoré(e) dans l\'Outre-Monde : vous n\'êtes pas rentré(e) avant minuit.');
      } else if (me.out) {
        killMe(s, 'Resté(e) coincé(e) devant les portes de la ville à minuit : la horde vous a trouvé(e) avant les citoyens.');
      }
      if (!me.alive) me.watch = false;
      // soif du joueur
      if (me.alive) {
        if (!me.drank) me.thirst++;
        if (me.thirst >= 3) killMe(s, T('DT_Dehydrated', null, 'Déshydratation'));
      }
    });
    var outDeaths = simulateCitizens(s, news);
    fire('citizensDay', s, news);
    if (s.town.door === 'open' && s.town.forced) news.push('Les portes forcées après 23h40 sont restées <strong>grandes ouvertes</strong> : personne n\'a osé sortir les refermer.');
    else if (s.town.door === 'open') { s.town.door = 'closed'; news.push('Au crépuscule, les citoyens ont refermé les portes de la ville.'); }
    s.town.forced = false;
    fire('nightStart', s, news, attackLog);
    eachHuman(s, function (me) { if (!s.players || me.alive) fire('nightStartMe', s, mine(me), attackLog); });
    // attaque
    var zombies = reduce('attackZombies', attackFor(s, day), s, day);
    s.day = day + 1;
    attackLog.push(T('CL_Attack_ZombiesCount', { z: zombies }));
    var remaining = zombies, deads = [];
    if (outDeaths.length && day > 1) {
      remaining += outDeaths.length;
      attackLog.push(outDeaths.length === 1 ? T('CL_Attack_PlayerZombieOutside', { z: '<strong>' + esc(outDeaths[0].name) + '</strong>' }) : T('CL_Attack_PlayerZombiesOutside', { z: outDeaths.length }));
    }
    var inTown = livingInTown(s);
    var def = cityDefense(s);
    attackLog.push(T('CL_Attack_Start'));
    if (s.town.door === 'open') { attackLog.push(T('CL_Attack_NoDoor')); def = Object.assign({}, def, { total: 0 }); }
    else {
      attackLog.push(T('CL_Attack_Door'));
      remaining = zombies + (day > 1 ? outDeaths.length : 0) - def.total;
      if (remaining <= 0) attackLog.push(T('CL_Attack_CityDefAll'));
      else attackLog.push(remaining > 1 ? T('CL_Attack_CityDef', { r: remaining }) : T('CL_Attack_CityDefOne'));
    }
    // dégâts sur les chantiers et la banque (Pandémonium, js/modes.js) : avant les veilleurs, comme HordeAttack.resolve
    fire('cityAttack', s, attackLog, { zombies: zombies, def: def, door: s.town.door === 'open' });
    var HU = humans(s), myAttacks = [], myWatches = [];
    // veilleurs (citoyens simulés + vous) : ils encaissent ce qui a passé les défenses
    if (s.town.built.roundPath) {
      var watchers = inTown.filter(function (c) { return c.watch; });
      if (!watchers.length) attackLog.push(T('CL_Attack_NoGuardians'));
      else {
        attackLog.push(watchers.length === 1 ? T('CL_Attack_HasGuardiansSingle') + ' ' + T('CL_Attack_GuardiansListSingle', { guardianName: '<strong>' + esc(watchers[0].name) + '</strong>' }) :
          T('CL_Attack_HasGuardians', { n: watchers.length }) + ' ' + T('CL_Attack_GuardiansList', { guardiansName: watchers.map(function (c) { return '<strong>' + esc(c.name) + '</strong>'; }).join(', ') }));
        var killedZ = 0;
        shuffle(s, watchers.slice()).forEach(function (c) {
          var hum = isHuman(s, c);
          var gi = hum ? withMe(s, c, function () { return guardInfo(s); }) : reduce('guardInfo', { def: G.base + ((G.jobs[c.job] || {}).def || 0) + (c.gear || 0), surv: (G.jobs[c.job] || {}).surv || 0, death: Math.max(0, 5 - ((G.jobs[c.job] || {}).surv || 0) + 5 * (c.guards || 0)), impact: Math.max(0, 10 - ((G.jobs[c.job] || {}).surv || 0) + 5 * (c.guards || 0)) }, s, c);
          var z = gi.def, ch = rnd(s, 100), gdead = false;
          if (remaining <= 0) z = 0;
          if (ch < gi.death) {
            z = Math.floor(Math.min(remaining, gi.def - 1)); gdead = true;
            attackLog.push(z >= 2 ? T('CL_Attack_Death', { name: '<strong>' + esc(c.name) + '</strong>', zombies: z }) : T('CL_Attack_Death_Fail', { name: '<strong>' + esc(c.name) + '</strong>' }));
            deads.push(c);
          } else if (ch < gi.death + gi.impact) {
            if (rnd(s, 2) === 0) { attackLog.push(T('CL_Attack_WoundedGuardian', { name: '<strong>' + esc(c.name) + '</strong>' })); if (hum) c.wounded = true; }
            else { attackLog.push(T('CL_Attack_TerrorizedGuardian', { name: '<strong>' + esc(c.name) + '</strong>' })); if (hum) c.terror = true; }
          }
          var k = Math.max(0, Math.floor(Math.min(remaining, z)));
          remaining -= k; killedZ += k;
          if (hum) myWatches[HU.indexOf(c)] = withMe(s, c, function () { return { def: gi.def, killed: k, dead: gdead, wear: wearGuardWeapons(s, gi.def, gdead) }; });
          else if (!gdead && rnd(s, 3) === 0) c.gear = Math.max(0, (c.gear || 0) - 5);
          if (!gdead) c.guards = (c.guards || 0) + 1;
        });
        if (remaining <= 0) attackLog.push(T('CL_Attack_GuardianDefAll'));
        else attackLog.push(T('CL_Attack_GuardiansKillZombies', { z: killedZ }) + ' ' + T('CL_Attack_ZombiesRemainAfterGuardian', { z: remaining }));
      }
    }
    var alive2 = inTown.filter(function (c) { return deads.indexOf(c) < 0; });
    if (remaining > 0 && alive2.length) {
      inTown = alive2;
      var houses = Math.max(inTown.length, reduce('attackHouses', 15, s)), coef = Math.max(1, s.day / 10);
      var avg = Math.floor(s.day * coef);
      var onHouses = Math.min(remaining, avg * houses);
      var rep = randomSpread(s, onHouses, inTown.length).sort(function (a, b) { return a - b; });
      var victims = shuffle(s, inTown.slice());
      var immune = Math.floor((s.day <= 5 ? 0.15 : 0) * victims.length), discarded = remaining - onHouses;
      victims.forEach(function (c) {
        var z = rep.pop() || 0;
        if (immune > 0) { discarded += z; z = 0; immune--; }
        var hum = isHuman(s, c);
        var hd = hum ? withMe(s, c, function () { return myHomeDef(s); }) : homeDef(c);
        if (hum) {
          var ma = myAttacks[HU.indexOf(c)] = { z: z, def: hd, used: [] };
          if (z > hd) { var hw = withMe(s, c, function () { return homeWeapons(s, z, hd); }); ma.used = hw.used; ma.killed = hw.killed; ma.z0 = z; z = hw.z; ma.z = z; }
        }
        if (z > 0 && z > hd) {
          deads.push(c);
          attackLog.push(T('CL_Attack_Death', { name: '<strong>' + esc(c.name) + '</strong>', zombies: z }));
        } else if (z > 0 && hum && withMe(s, c, function () { return rnd(s, 100) < reduce('terrorChance', 60, s); })) {
          c.terror = true;
        }
      });
      if (discarded > 1) attackLog.push(T('CL_Attack_ZombiesDiscarded', { n: discarded }));
    }
    if (!deads.length) attackLog.push(inTown.length ? T('CL_Attack_NoDeath') : T('CL_Attack_Devastation'));
    else attackLog.push(deads.length === 1 ? T('CL_Attack_SingleDeath') : T('CL_Attack_Deaths', { n: deads.length }));
    deads.forEach(function (c) {
      var mw = myWatches[HU.indexOf(c)], ma = myAttacks[HU.indexOf(c)];
      if (isHuman(s, c) && mw && mw.dead) withMe(s, c, function () { killMe(s, 'Mort(e) en veillant sur les remparts, après avoir retenu ' + zz(mw.killed) + '.'); });
      else if (isHuman(s, c)) withMe(s, c, function () { killMe(s, 'Dévoré(e) par ' + zz(ma.z) + ' pendant l\'attaque (défense de votre maison : ' + ma.def + (ma.killed ? ', ' + zz(ma.killed) + ' abattus avec vos armes' : '') + ').'); });
      else { c.alive = false; c.cause = 'Dévoré(e) pendant l\'attaque'; c.day = day; }
    });
    // nouvelle journée
    regenMap(s);
    Object.keys(s.town.built).forEach(function (k) { if (BUILD[k] && BUILD[k].temp) delete s.town.built[k]; });
    s.town.tempDef = 0; s.town.plansToday = 0;
    fire('afterAttack', s, news, { zombies: zombies, def: def, deads: deads });
    s.citizens.forEach(function (c) { if (c.alive && c.home < 3 && rnd(s, 100) < 30) c.home++; });
    eachHuman(s, function (me) {
      var myAttack = myAttacks[HU.indexOf(me)];
      me.pa = maxPA(s); me.drank = false; me.ate = false; me.wellTaken = 0; me.explored = {}; me.drunk = false;
      me.techPA = me.job === 'tech' ? 3 : 0; me.steps = 0; me.grace = null; me.fled = false; me.busy = null;
      if (me.watch && me.alive) me.guards = (me.guards || 0) + 1;
      me.watch = false;
      if (me.terror && rnd(s, 2) === 0 && !myAttack) me.terror = false;
      if (myAttack && myAttack.z === 0) me.terror = false;
    });
    s.citizens.forEach(function (c) { c.watch = false; });
    s.time = DAY_START;
    eachHuman(s, function (me) { if (!s.players || me.alive) fire('newDayMe', s, mine(me)); });
    fire('newDay', s, news);
    var survivors = s.citizens.filter(function (c) { return c.alive; }).length;
    if (s.players) survivors += s.players.filter(function (p) { return p.alive; }).length;
    var lines = attackLog.slice();
    news.push('Il reste <strong>' + survivors + '</strong> citoyen' + (survivors > 1 ? 's' : '') + ' en vie' + (!s.players && s.me.alive ? ' en plus de vous' : '') + '. Le puits contient <strong>' + s.town.water + '</strong> rations.');
    HU.forEach(function (me) { personalNews(me, mine(me), myWatches[HU.indexOf(me)], myAttacks[HU.indexOf(me)]); });
    if (!s.players && s.me.alive && !survivors) news.push(T('CL_Attack_IAmLegend'));
    if (s.players && survivors === 1) s.players.forEach(function (p) { if (p.alive) p.nightNews.push(T('CL_Attack_IAmLegend')); });
    s.news.push({ day: s.day, zombies: zombies, def: def.total, deads: deads.map(function (c) { return c.name; }), attack: lines, lines: news, quote: pick(s, D.quotes) });
    if (s.news.length > 40) s.news.shift();
    addLog(s, 'night', 'Attaque de la nuit : ' + zz(zombies) + ' contre ' + def.total + ' de défense, ' + deads.length + ' mort' + (deads.length > 1 ? 's' : '') + '.');
    return Object.assign(ok(s.over ? 'Vous êtes mort(e).' : 'Le jour se lève sur ' + esc(s.townName) + '...'), { night: true });
  };
  function personalNews(me, news, myWatch, myAttack) {
    if (myWatch && me.alive) news.unshift('Sur les remparts, vous avez retenu <strong>' + zz(myWatch.killed) + '</strong> (défense de veilleur ' + myWatch.def + ').' +
      (myWatch.wear.length ? ' Vos armes : ' + myWatch.wear.join(', ') + '.' : ''));
    if (myAttack && myAttack.used && myAttack.used.length && me.alive) news.unshift('Des zombies ont forcé votre porte : vous vous êtes défendu(e) avec vos armes (' + myAttack.used.join(' ; ') + ').');
    if (myAttack && me.alive) {
      if (myAttack.z) news.unshift(me.terror ? '<strong>' + zz(myAttack.z) + '</strong> ont attaqué votre maison cette nuit (défense ' + myAttack.def + '). Vous avez tenu bon, mais vous êtes <strong>terrorisé(e)</strong>.' :
        '<strong>' + zz(myAttack.z) + '</strong> ont attaqué votre maison cette nuit (défense ' + myAttack.def + '). Vous avez tenu bon !');
      else news.unshift('Aucun zombie n\'est venu frapper à votre porte cette nuit.');
    }
  }

  // le temps passe (temps réel) : minutes de jeu écoulées depuis le dernier appel. Termine l'action en cours à son heure,
  // puis déclenche minuit : « minuit, c'est minuit » (choix de Kevin), l'attaque part sans attendre personne.
  // res.refresh signale à l'interface qu'il faut tout redessiner (action terminée, heure ronde, zone perdue...).
  A.tick = function (s, minutes) {
    if (!realtime(s)) return no('Cette partie n\'est pas en temps réel.');
    // en multijoueur, l'horloge est commune : elle ne s'arrête pas pour un joueur (ruine, fenêtre ouverte...)
    if (!s.players && reduce('clockFrozen', false, s)) return ok('');
    var res = ok(''), lost = zoneLost(s), hour = Math.floor(s.time / 60), me0 = s.me;
    if (s.time >= DAY_END) return midnight(s, res);
    var target = Math.min(DAY_END, s.time + Math.max(0, minutes | 0));
    // les actions en attente se terminent dans l'ordre de leur heure de fin (chaque joueur a la sienne)
    for (var guard = 0; guard < 100; guard++) {
      var p = null;
      humans(s).forEach(function (h) { if (h.alive && h.busy && h.busy.until <= target && (!p || h.busy.until < p.busy.until)) p = h; });
      if (!p) break;
      var b = p.busy;
      s.time = Math.max(s.time, b.until);
      var r = withMe(s, p, function () {
        p.busy = null; s._resume = b;
        var rr;
        try { rr = A[b.a].apply(null, [s].concat(b.args)); } finally { s._resume = null; }
        fire('afterAction', s, b.a, b.args, rr);
        return rr;
      });
      if (p === me0) { res = r; res.done = b.a; res.refresh = true; }
      if (r.night) { if (p !== me0) { res.refresh = true; res.night = true; } return res; }
    }
    s.time = Math.max(s.time, target);
    if (Math.floor(s.time / 60) !== hour || zoneLost(s) !== lost) res.refresh = true;
    if (s.time >= DAY_END) return midnight(s, res);
    return res;
  };
  function midnight(s, res) { res.refresh = true; res.night = true; return res; }
  // La fouille tourne en fond, comme à l'origine (choix de Kevin, 08/12) : pendant qu'elle avance, on peut boire, manger,
  // utiliser un objet, se battre... sur la même case. Quitter la case l'arrête (le temps passé est perdu, rien n'est trouvé).
  // Un pas ou des coups à la porte, eux, vont au bout : rien d'autre pendant ces quelques minutes.
  var LEAVES_ZONE = { move: 1, exploEnter: 1, campHide: 1 };
  // arrêter une fouille en cours (le temps passé est perdu, rien n'est trouvé)
  A.cancel = function (s) {
    var b = s.me.busy;
    if (!b) return no('Vous ne faites rien de particulier.');
    if (b.a !== 'search') return no('Impossible de s\'arrêter en chemin.');
    s.me.busy = null;
    return ok('Vous arrêtez de fouiller.');
  };
  var FREE_WHEN_BUSY = { tick: 1, cancel: 1 };

  function act(s, name) {
    if (s.over && name !== 'endDay') return no('La partie est terminée.');
    if (s.players && !s.me.alive && name !== 'tick' && name !== 'endDay' && !(A[name] && A[name].free)) return no('Vous êtes mort(e) : vous suivez la partie en spectateur.');
    var f = A[name];
    if (!f) return no('Action inconnue.');
    var b = s.me.busy, stopped = null;
    if (b && b.a === 'search' && name === 'search') return no('Vous fouillez déjà cette zone (encore ' + duration(b.until - s.time) + ').');
    if (b && b.a === 'search' && LEAVES_ZONE[name]) { stopped = b; s.me.busy = null; } // repris si l'action échoue
    else if (b && b.a !== 'search' && !FREE_WHEN_BUSY[name]) return no((b.label || 'Vous êtes occupé(e).') + ' Attendez la fin (encore ' + duration(b.until - s.time) + ').');
    var args = [s].concat([].slice.call(arguments, 2));
    var veto = fire('beforeAction', s, name, args.slice(1)); // une extension peut interdire l'action (renvoyer no(...))
    if (veto) { if (stopped && !veto.ok) s.me.busy = stopped; return veto; }
    var grace = s.me.grace;
    var res = f.apply(null, args);
    if (res.ok && grace && s.me.grace === grace && !FREE_WHEN_BUSY[name]) grace.spent = true; // le répit sert à une seule action
    if (stopped) { if (!res.ok) s.me.busy = stopped; else res.msg = 'Vous arrêtez de fouiller. ' + res.msg; }
    if (!res.busy) fire('afterAction', s, name, args.slice(1), res); // une action en attente finit plus tard (A.tick)
    if (res.ok && res.night && name !== 'endDay') {
      var r2 = A.endDay(s);
      res.msg += ' Minuit sonne...';
      res.nightResult = r2;
    }
    return res;
  }

  root.Hordes = {
    newGame: newGame, act: act, T: T, fmt: fmt, esc: esc, clock: clock, duration: duration, ITEM: ITEM, BUILD: BUILD, OUT: OUT, D: D,
    zone: zone, curZone: curZone, isCity: isCity, cityDefense: cityDefense, myHomeDef: myHomeDef,
    estimate: estimate, watchQuality: watchQuality, attackFor: attackFor, available: available, modAllowed: modAllowed, missingRes: missingRes, buildRes: buildRes,
    control: control, zoneLost: zoneLost, outnumbered: outnumbered, bagCapacity: bagCapacity, chestCapacity: chestCapacity,
    maxPA: maxPA, hasType: hasType, guardInfo: guardInfo, guardWeapons: guardWeapons, guardWeaponDef: guardWeaponDef, G: G, repOf: repOf, livingInTown: livingInTown, camouflaged: camouflaged,
    JOBS: JOBS, DAY_START: DAY_START, DAY_END: DAY_END,
    temps: { realtime: realtime, msPerMinute: msPerMinute, realMs: realMs, searchTime: searchTime, MOVE_TIME: MOVE_TIME, KNOCK_TIME: KNOCK_TIME },
    A: A, AI: AI, on: on, fire: fire, emit: fire, reduce: reduce, onUI: onUI, ui: UI, buildCost: buildCost,
    _: { rnd: rnd, pick: pick, weighted: weighted, shuffle: shuffle, randomSpread: randomSpread, addLog: addLog, giveItem: giveItem,
      canCarry: canCarry, bankAdd: bankAdd, bankTake: bankTake, findMine: findMine, ok: ok, no: no, needPA: needPA, spendPA: spendPA,
      advance: advance, iname: iname, zz: zz, killMe: killMe, zoneLevel: zoneLevel, isBuilding: isBuilding, guardInfo: guardInfo,
      doorLocked: doorLocked, homeDeadline: homeDeadline, MOVE_TIME: MOVE_TIME, graceActive: graceActive, killZombies: killZombies, curZone: curZone, zone: zone, isCity: isCity,
      hasType: hasType, repOf: repOf, T: T, maxPA: maxPA, homeDef: homeDef, seeded: seeded, esc: esc,
      humans: humans, isHuman: isHuman, withMe: withMe, eachHuman: eachHuman,
      bestBuilding: bestBuilding, startBuilding: startBuilding, finishBuilding: finishBuilding, WATER_BUILD: WATER_BUILD } 
  };
})(typeof window !== 'undefined' ? window : globalThis);
