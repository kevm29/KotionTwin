/*
 * Hordes solo : règles de la ville (module chargé entre engine.js et ui.js).
 *
 * Portage des règles de ville du code serveur de Hordes (Motion Twin, WebGamesArchives/Hordes) :
 * - évolutions de chantiers votées chaque jour (Cron.cityUpgrades, Cron.useDailyCityUpgrades, db/CityUpgrade.hx,
 *   xml/cityUpgrades.xml) ;
 * - effets spéciaux des chantiers (db/CityBuilding.applyEffects, Cron.harvest/appleTree/eggs/buildingPlanDrop/
 *   processFireworks, réacteur dans Cron.horde, db/Map.getCityDefense, handler/CityActions, HomeActions, UserActions) ;
 * - améliorations de maison des héros (xml/home.xml, HomeActions.tryToUpgrade et doHomeAction_*) et points de
 *   décoration (HordeAttack.resolve : chances de terreur).
 * Les données d'origine sont dans data-ville.js (tools/hordes_ville_data.py).
 */
(function (root) {
  'use strict';
  var H = root.Hordes, V = root.HORDES_VILLE;
  if (!H || !V) return;
  var D = H.D, C = D.const, VC = V.const, BUILD = H.BUILD, ITEM = H.ITEM, _ = H._, esc = H.esc;
  Object.keys(V.texts).forEach(function (k) { if (!D.texts[k]) D.texts[k] = V.texts[k]; });
  var T = H.T, ok = _.ok, no = _.no, rnd = _.rnd, iname = _.iname;
  var HUP = {}; V.home.forEach(function (u) { HUP[u.key] = u; });
  var MAX_UP = VC.MaxUpgradeLevel || 5;
  // chantiers qui ajoutent de l'eau au puits (CityBuilding.applyEffects) et que le moteur ne gère pas déjà
  var WATER_MORE = { megaPump: 50, betterPump: 150, breakthrough: 2, deepRocket: 60, waterDetector: 100 };
  var REACTOR_LIFE = 250, FIREWORKS_DMG = 20;

  // ------------------------------------------------------------------ état
  function st(s) {
    var t = s.town, me = s.me;
    t.up = t.up || {}; t.upVotes = t.upVotes || {}; t.archi = t.archi || {}; t.dmg = t.dmg || {};
    me.hup = me.hup || {}; me.daily = me.daily || {};
    return s;
  }
  function built(s, k) { return !!s.town.built[k]; }
  function hero(s) { return s.me.job !== 'basic'; }
  function bname(k) { return '<strong>' + esc(BUILD[k] ? BUILD[k].name : k) + '</strong>'; }
  function randRange(s, a, b) { return a + rnd(s, b - a + 1); }
  function done(s, k) { return st(s).me.daily[k] || 0; }
  function mark(s, k) { st(s).me.daily[k] = (s.me.daily[k] || 0) + 1; }
  function inTownOnly(s) { return s.me.out ? no('Il faut être en ville.') : null; }
  function needBuilding(s, k) {
    return built(s, k) ? null : no(T('BuildingRequired', { building: esc(BUILD[k] ? BUILD[k].name : k) }));
  }
  function bankAddN(s, k, n) { if (n > 0 && ITEM[k]) _.bankAdd(s, k, n); }
  function revealZone(s, z) { z.seen = s.day; z.seenZ = z.z; }
  // dépense de PA en utilisant d'abord les points de chantier du technicien (User.getPc / usePc)
  function payPA(s, n, usePc) {
    var pc = usePc ? Math.min(s.me.techPA || 0, n) : 0;
    if (s.me.pa + pc < n) return no(T('NeedPA', { n: n }));
    s.me.techPA -= pc; _.spendPA(s, n - pc);
    return null;
  }

  // ------------------------------------------------------------------ évolutions de chantiers (CityUpgrade)
  function upMax(k) { return V.up[k] ? Math.min(MAX_UP, V.up[k].length - 1) : 0; }
  function upLevel(s, k) { return built(s, k) ? (st(s).town.up[k] || 0) : 0; }
  // CityUpgrade.getValueIfAvailable : valeur de la branche (1, 2 ou 3) au niveau atteint, sinon la valeur par défaut
  function upValue(s, k, branch, def) {
    var l = upLevel(s, k);
    if (!l || !V.up[k]) return def;
    var lv = V.up[k][Math.min(l, V.up[k].length - 1)];
    var v = lv && (branch === 3 ? lv.v3 : branch === 2 ? lv.v2 : lv.v);
    return v == null ? def : v;
  }
  function upDesc(k, level) {
    var lv = V.up[k] && V.up[k][Math.min(level, V.up[k].length - 1)];
    if (!lv) return '';
    return esc(lv.desc).split('::v::').join(lv.v).split('::v2::').join(lv.v2).split('::v3::').join(lv.v3);
  }
  function upCandidates(s) {
    return Object.keys(V.up).filter(function (k) { return built(s, k) && BUILD[k] && upLevel(s, k) < upMax(k); });
  }
  H.A.voteUp = function (s, key) {
    var e = inTownOnly(s); if (e) return e;
    st(s);
    if (s.me.upVoted) return no(T('AlreadyDone'));
    if (upCandidates(s).indexOf(key) < 0) return no(T('Forbidden'));
    s.me.upVoted = key;
    s.town.upVotes[key] = (s.town.upVotes[key] || 0) + 1;
    _.addLog(s, 'build', 'Vous avez voté pour l\'évolution de ' + bname(key) + '.');
    return ok('Vous votez pour faire évoluer ' + bname(key) + ' cette nuit.');
  };
  // les citoyens simulés votent : une partie suit votre choix, les autres choisissent selon les besoins de la ville
  function citizensVote(s) {
    var cand = upCandidates(s);
    if (!cand.length) return;
    var alive = H.livingInTown(s).length, water = s.town.water, armor = 0;
    Object.keys(s.town.bank).forEach(function (k) { if (H.hasType(k, 'Armor')) armor += s.town.bank[k]; });
    var w = { wallEvo: 6, dig: 4, pump: water < alive * 4 ? 8 : 1, command: s.day < 10 ? 3 : 1, tower: 2, regen: 1,
      defOptim: armor > 5 ? 4 : 1, architectoire: 2, support: 4,
      aquaTurret: water > alive * 4 + (upValue(s, 'aquaTurret', 3, 0) + 4) * 3 ? 4 : 0.5 };
    var list = cand.map(function (k) { return { key: k, p: Math.round((w[k] || 1) * 10) }; });
    s.citizens.forEach(function (c) {
      if (!c.alive || rnd(s, 100) >= 60) return;
      var k = s.me.upVoted && rnd(s, 100) < 35 ? s.me.upVoted : _.weighted(s, list);
      s.town.upVotes[k] = (s.town.upVotes[k] || 0) + 1;
    });
  }
  // Cron.cityUpgrades : l'évolution la plus votée gagne un niveau avant l'attaque
  function applyVotes(s, news) {
    citizensVote(s);
    var best = null;
    Object.keys(s.town.upVotes).forEach(function (k) {
      if (upCandidates(s).indexOf(k) < 0) return;
      if (!best || s.town.upVotes[k] > s.town.upVotes[best]) best = k;
    });
    if (!best) return;
    var level = (s.town.up[best] = (s.town.up[best] || 0) + 1);
    var lv = V.up[best][Math.min(level, V.up[best].length - 1)];
    if (best === 'pump' && lv && lv.v) s.town.water += lv.v;
    s.town.upLast = { key: best, level: level, votes: s.town.upVotes[best], day: s.day };
    news.push('Évolution du jour (' + s.town.upVotes[best] + ' votes) : ' + bname(best) + ' passe au <strong>niveau ' + level + '</strong>. ' + upDesc(best, level));
    _.addLog(s, 'build', 'Évolution du jour : ' + bname(best) + ' passe au niveau ' + level + '.');
  }
  // Cron.useDailyCityUpgrades : tour de guet et aqua-tourelles, chaque nuit
  function dailyUpgrades(s, news) {
    var t = upValue(s, 'tower', 1, 0);
    if (t) s.map.z.forEach(function (z) { if (z.lvl <= t) revealZone(s, z); });
    if (upLevel(s, 'aquaTurret')) {
      var req = Math.floor(upValue(s, 'aquaTurret', 3, 0));
      if (s.town.water >= req) { s.town.water -= req; if (req) news.push(bname('aquaTurret') + ' ont consommé ' + req + ' rations d\'eau du puits.'); }
    }
  }

  // ------------------------------------------------------------------ défenses (Map.getCityDefense)
  H.on('buildCost', function (pa, s, b) { // CityActions.getRealPaCost : réduction de l'évolution de l'Atelier
    var f = upValue(s, 'command', 1, 0);
    return f ? Math.ceil(pa * (100 - f) / 100) : pa;
  });
  H.on('buildingDef', function (def, s, k) { // Map.getUpgradeDefense : la défense de l'évolution remplace celle de base
    if ((k === 'dig' || k === 'wallEvo' || k === 'aquaTurret') && upLevel(s, k)) {
      if (k === 'aquaTurret' && s.town.water < upValue(s, k, 3, 0)) return def;
      def = Math.max(def, Math.floor(upValue(s, k, 1, def)));
    }
    if ((k === 'reactor' || k === 'fireworks') && H.A.repair && H.A.repair.ville) { // usure, si aucun autre module ne la gère
      var max = lifeMax(k), dmg = Math.min(max, s.town.dmg && s.town.dmg[k] || 0);
      def = Math.floor(def * (max - dmg) / max);
    }
    return def;
  });
  function cadavers(s) { return s.citizens.filter(function (c) { return !c.alive; }).length; }
  H.on('cityDefense', function (d, s) {
    st(s);
    var extra = {};
    // Fixations de défense : +0,5 par objet de défense en banque, puis la valeur de l'évolution ; plafond MaxOddCityDefense
    var mul = upValue(s, 'defOptim', 1, 0);
    if (!mul && built(s, 'defOptim')) mul = 0.5;
    if (mul) {
      var items = Math.min(VC.MaxOddCityDefense || 500, Math.floor(d.items * (1 + mul)));
      extra.items = items - d.items; d.total += extra.items; d.items = items;
    }
    // Habitations fortifiées : +4 à chaque maison (comptée à 40 % ou 80 % comme les autres défenses des maisons)
    if (built(s, 'fortified')) {
      var n = H.livingInTown(s).length, ratio = built(s, 'roundSection') ? 0.8 : 0.4;
      extra.fortified = Math.floor(4 * n * ratio); d.total += extra.fortified; d.homes += extra.fortified;
    }
    // Cimetière cadenassé : 10 par mort (20 avec les Cercueils sur ressort)
    if (built(s, 'lockedGrave')) { extra.cadavers = cadavers(s) * (built(s, 'springCoffin') ? 20 : 10); d.total += extra.cadavers; }
    // Supports défensifs : +10 % (ou la valeur de l'évolution) sur toute la défense
    if (built(s, 'support')) {
      var bonus = upValue(s, 'support', 1, 10);
      var tot = Math.floor(d.total * (1 + 0.01 * bonus));
      extra.support = tot - d.total; extra.bonus = bonus; d.total = tot;
    }
    d.ville = extra;
    return d;
  });
  H.on('homeDef', function (v, s) {
    st(s);
    v += s.me.homeDefUp || 0; // Renforts, Clôture, plaques fixées (homeDefense)
    if (built(s, 'fortified')) v += 4;
    return v;
  });
  H.on('chestCapacity', function (v, s) { return v + (st(s).me.homeCap || 0); });

  // ------------------------------------------------------------------ terreur et décoration (HordeAttack.resolve)
  function decoScore(s) {
    var t = 0;
    s.me.chest.forEach(function (it) { if (!it.br && ITEM[it.k] && ITEM[it.k].deco) t += ITEM[it.k].deco; });
    return t;
  }
  function terrorMalus(s) {
    var deco = decoScore(s);
    var hasIn = function (k) { return s.me.chest.concat(s.me.bag).some(function (it) { return it.k === k && !it.br; }); };
    var inChest = function (k) { return s.me.chest.some(function (it) { return it.k === k && !it.br; }); };
    return { deco: deco > 25 ? 10 : deco, clean: done(s, 'cleanUp') ? 5 : 0, suit: hasIn('suit') ? 3 : 0,
      showers: done(s, 'showers') ? 10 : 0, quies: inChest('quies') ? 10 : 0, hifi: inChest('hifim') };
  }
  H.on('terrorChance', function (ch, s) {
    st(s);
    if (built(s, 'bamba')) return 0;
    var m = terrorMalus(s);
    if (m.hifi) return 100;
    return Math.max(0, ch - m.deco - m.clean - m.suit - m.showers - m.quies);
  });

  // ------------------------------------------------------------------ effets à la construction (CityBuilding.applyEffects)
  H.on('finishBuilding', function (s, b) {
    st(s);
    var k = b.key;
    if (WATER_MORE[k]) {
      s.town.water += WATER_MORE[k];
      _.addLog(s, 'well_add', T('CL_BuildingsSuppliedWater', { building: esc(b.name), n: WATER_MORE[k] }));
    }
    if (k === 'woodCafet') {
      bankAddN(s, 'woodMeat', 2);
      _.addLog(s, 'bank_in', T('CL_BuildingToInventory', { building: esc(b.name), name: esc(ITEM.woodMeat.name), n: 2 }));
    } else if (k === 'lastchance') {
      var n = 0;
      Object.keys(s.town.bank).forEach(function (key) { n += s.town.bank[key]; });
      s.town.tempDef = (s.town.tempDef || 0) + n; s.town.bank = {};
      _.addLog(s, 'build', T('LastChance', { name: esc(b.name), n: n }));
    } else if (k === 'balooning') {
      s.map.z.forEach(function (z) { revealZone(s, z); });
      _.addLog(s, 'build', T('Baloon', { name: esc(b.name) }));
    } else if (k === 'rockets') {
      s.map.z.forEach(function (z) {
        if ((z.x === s.map.cx || z.y === s.map.cy) && !_.isCity(s, z)) { z.kills += z.z; z.z = 0; z.seenZ = 0; }
      });
      _.addLog(s, 'build', T('RocketKill', { name: esc(b.name) }));
    } else if (k === 'reactor' || k === 'fireworks') {
      s.town.dmg[k] = 0;
    }
  });

  // ------------------------------------------------------------------ nuit
  function lifeMax(k) { return k === 'reactor' ? REACTOR_LIFE : (BUILD[k] ? BUILD[k].pa : 1); }
  H.on('nightStart', function (s, news, attackLog) {
    st(s);
    applyVotes(s, news);
    // centrale nucléaire (Cron.horde) : 20 à 50 % de dégâts chaque nuit, explosion = toute la ville irradiée
    if (built(s, 'reactor')) {
      var dmg = Math.floor(REACTOR_LIFE * randRange(s, 20, 50) / 100);
      s.town.dmg.reactor = (s.town.dmg.reactor || 0) + dmg;
      if (s.town.dmg.reactor < REACTOR_LIFE) attackLog.push(T('CL_ReactorDamaged', { b: bname('reactor'), d: dmg }));
      else {
        attackLog.push(T('CL_ReactorDestroyed', { b: bname('reactor') }));
        delete s.town.built.reactor; delete s.town.dmg.reactor;
        s.citizens.forEach(function (c) { if (c.alive) { c.alive = false; c.cause = 'Irradié(e) par l\'explosion du Réacteur'; c.day = s.day; } });
        if (s.me.alive) _.killMe(s, 'Irradié(e) par l\'explosion du Réacteur soviétique : il fallait le réparer...');
      }
    }
  });
  H.on('attackZombies', function (z, s) { // Horde.getTotalAttackForMap : MapVar attackPercent (feux d'artifice)
    if (s.town.attackPercent) { z = Math.floor(z * s.town.attackPercent / 100); delete s.town.attackPercent; }
    return z;
  });
  H.on('afterAttack', function (s, news, info) {
    st(s);
    (info.deads || []).forEach(function (c) { if (c !== s.me) c.diedInTown = true; });
    dailyUpgrades(s, news);
    production(s, news);
    regen(s, news);
    fireworks(s, news);
    s.town.upVotes = {};
  });
  H.on('newDay', function (s) {
    st(s);
    s.me.daily = {}; s.me.upVoted = null;
  });

  // Cron.harvest, appleTree, eggs, buildingPlanDrop : production de la nuit, déposée à la banque
  function production(s, news) {
    var fert = built(s, 'fertilizer');
    if (built(s, 'garden')) {
      var n = fert ? randRange(s, 6, 8) : randRange(s, 4, 6), nt = fert ? randRange(s, 3, 5) : randRange(s, 0, 2);
      bankAddN(s, 'vegetable', n); bankAddN(s, 'vegetable_tasty', nt);
      news.push(T('CL_Garden', { n: n, nt: nt, veg: esc(ITEM.vegetable.name), vegt: esc(ITEM.vegetable_tasty.name) }));
      if (built(s, 'grapefruit')) {
        var g = fert ? randRange(s, 5, 8) : randRange(s, 3, 5);
        bankAddN(s, 'fgrenade', g);
        news.push(T('CL_BuildingToInventory', { building: esc(BUILD.grapefruit.name), name: esc(ITEM.fgrenade.name), n: g }));
      }
    }
    if (built(s, 'appletree')) {
      var a = randRange(s, 3, 5); bankAddN(s, 'apple', a);
      news.push(T('CL_BuildingToInventory', { building: esc(BUILD.appletree.name), name: esc(ITEM.apple.name), n: a }));
    }
    if (built(s, 'henhouse')) {
      bankAddN(s, 'egg', 3);
      news.push(T('CL_BuildingToInventory', { building: esc(BUILD.henhouse.name), name: esc(ITEM.egg.name), n: 3 }));
    }
    if (built(s, 'architectoire')) {
      var lvl = upLevel(s, 'architectoire'), plans = [];
      if (lvl > 0) { if (s.town.archi[lvl]) lvl = 0; else s.town.archi[lvl] = 1; } // chaque niveau ne sert qu'une fois
      var add = function (k, m) { for (var i = 0; i < m; i++) plans.push(k); };
      if (lvl === 0) add('bplan_c', 1);
      else if (lvl === 1) add('bplan_c', 5);
      else if (lvl === 2) { add('bplan_c', 2); add('bplan_u', 2); if (rnd(s, 2) === 0) add('bplan_r', 1); }
      else { add('bplan_u', 2); add('bplan_r', 2); if (rnd(s, 2) === 0) add('bplan_e', 1); }
      plans.forEach(function (k) { bankAddN(s, k, 1); news.push(T('CL_Architectoire', { building: esc(BUILD.architectoire.name), name: esc(ITEM[k].name) })); });
    }
  }
  // Scrutateur (Cron.mapRegen, Zone.regen, Map.getRegenChance) : des zones d'une direction se remplissent à nouveau
  var DIRS = ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest'];
  function direction(s, z) {
    var dx = z.x - s.map.cx, dy = s.map.cy - z.y;
    if (!dx && !dy) return -1;
    var a = Math.atan2(dx, dy) * 180 / Math.PI; if (a < 0) a += 360;
    return Math.round(a / 45) % 8;
  }
  function regen(s, news) {
    if (!built(s, 'regen')) return;
    var dir = rnd(s, 8), min = rnd(s, 2), chance = upValue(s, 'regen', 1, VC.MapBaseRegen || 25), count = 0;
    s.map.z.forEach(function (z) {
      if (z.lvl < min || direction(s, z) !== dir) return;
      var hit = false;
      if (rnd(s, 100) < (z.drop < C.MapRegenSaturate ? chance : chance * 0.33)) { z.drop += C.MapRegenDropCount + rnd(s, C.MapRegenDropCount); hit = true; }
      if (_.isBuilding(z) && rnd(s, 100) < (z.bdrop < C.MapRegenSaturate ? chance : chance * 0.33)) { z.bdrop += C.MapRegenBDropCount + rnd(s, C.MapRegenBDropCount); hit = true; }
      if (hit) count++;
    });
    if (count) news.push(bname('regen') + ' a repéré de nouveaux objets dans les zones au <strong>' + DIRS[dir] + '</strong> de la ville.');
  }
  // Cron.processFireworks : −20 de vie par nuit ; à l'explosion, −15 % sur l'attaque suivante, zombies décimés autour, +700 de défense
  function fireworks(s, news) {
    if (!built(s, 'fireworks')) return;
    s.town.dmg.fireworks = (s.town.dmg.fireworks || 0) + FIREWORKS_DMG;
    if (s.town.dmg.fireworks < lifeMax('fireworks')) { news.push(T('CL_BuildingDamaged', { name: esc(BUILD.fireworks.name), n: FIREWORKS_DMG })); return; }
    news.push(T('CL_FireworksDestroyed', { b: bname('fireworks') }));
    delete s.town.built.fireworks; delete s.town.dmg.fireworks; delete s.town.up.fireworks;
    s.town.attackPercent = 85;
    s.map.z.forEach(function (z) {
      if (z.lvl < 1 || z.lvl > 10) return;
      var k = Math.ceil(0.1 * (10 - z.lvl) * z.z);
      if (k > 0) { z.kills += k; z.z -= k; }
    });
    s.town.tempDef = 700;
  }
  // les évolutions d'un chantier détruit sont perdues (CityBuilding.destroy)
  H.on('destroyBuilding', function (s, k) { st(s); delete s.town.up[k]; });

  // les Feux d'artifice (option FIREWORK du serveur d'origine) sont constructibles dans cette version solo
  H.on('buildingMods', function (mods) { return mods.concat(['FIREWORK']); });

  // ------------------------------------------------------------------ réparation de secours (réacteur, feux d'artifice)
  // CityActions.doRepairBuilding ; le module des autres modes de jeu peut fournir sa propre action « repair ».
  function repairRatio(s) { return (VC.RepairRatio || C.RepairRatio || 2) + Math.floor(upValue(s, 'command', 2, 0)); }
  if (!H.A.repair) {
    H.A.repair = function (s, key, n) {
      var e = inTownOnly(s); if (e) return e;
      st(s);
      var dmg = s.town.dmg[key] || 0;
      if (!built(s, key) || !dmg) return no(T('ImpossibleAction'));
      var ratio = repairRatio(s), max = Math.ceil(dmg / ratio);
      n = Math.max(1, Math.min(n || 1, max));
      e = payPA(s, n, true); if (e) return e;
      var rep = Math.min(dmg, n * ratio);
      s.town.dmg[key] = dmg - rep;
      _.addLog(s, 'build', T('CL_RepairedBuilding', { name: esc(s.me.name), building: esc(BUILD[key].name), repair: rep }));
      return ok(T('RepairedBuilding', { building: esc(BUILD[key].name), repair: rep }));
    };
    H.A.repair.ville = true;
  }

  // ------------------------------------------------------------------ actions des chantiers
  H.A.butcher = function (s, li, idx) { // ToolActions.doPet en ville : Boucherie
    var e = inTownOnly(s); if (e) return e;
    var list = li === 'chest' ? s.me.chest : s.me.bag, it = list[idx];
    if (!it || !H.hasType(it.k, 'Animal') || ITEM[it.k].action !== 'pet') return no(T('ImpossibleAction'));
    if (!built(s, 'butcher')) return no(T('NeedButcher'));
    var n = (VC.PetConversion || 2) + (ITEM[it.k].heavy ? 2 : 0), rep = (H.repOf(it.k) || ['undef'])[0];
    list.splice(idx, 1);
    for (var i = 0; i < n; i++) s.me.chest.push({ k: rep });
    return ok(T('NoMorePet', { name: iname(it.k), n: n, rep: iname(rep) }) + ' <span class="small">(rangé dans votre coffre)</span>');
  };
  function corpses(s) { return s.citizens.filter(function (c) { return !c.alive && c.diedInTown && !c.cremated; }); }
  H.A.crema = function (s, name) { // CityActions : Crémato-Cue
    var e = inTownOnly(s) || needBuilding(s, 'crema'); if (e) return e;
    var c = corpses(s).filter(function (x) { return x.name === name; })[0];
    if (!c) return no(T('ImpossibleAction'));
    var n = VC.CadaverConversion || 4;
    c.cremated = true; bankAddN(s, 'huMeat', n);
    _.addLog(s, 'bank_in', T('CL_CadaverCooked', { name: esc(s.me.name), cadaver: esc(c.name), n: n }));
    return ok(T('CadaverCooked', { cadaver: '<strong>' + esc(c.name) + '</strong>', n: n }));
  };
  H.A.shower = function (s) { // HomeActions.doTakeShower : −10 % de terreur pour la nuit
    var e = inTownOnly(s) || needBuilding(s, 'showers'); if (e) return e;
    if (done(s, 'showers')) return no(T('AlreadyDone'));
    mark(s, 'showers');
    return ok(T('TookShower'));
  };
  H.A.cinema = function (s) { // HomeActions.doWatchCinema
    var e = inTownOnly(s) || needBuilding(s, 'cinema'); if (e) return e;
    if (done(s, 'cinema')) return no(T('AlreadyDone'));
    mark(s, 'cinema');
    var r = T('Cinema');
    if (s.me.terror) { s.me.terror = false; r += ' ' + T('CinemaCancelTerror'); }
    return ok(r);
  };
  H.A.infirmary = function (s) { // UserActions.doHealUser : 5 PA, une fois par jour
    var e = inTownOnly(s); if (e) return e;
    if (!built(s, 'infirmary') || done(s, 'infirmary')) return no(T('NoInfirmaryBuilt'));
    if (s.me.pa < 5) return no(T('NeedPA', { n: 5 }));
    if (s.me.infected) { _.spendPA(s, 5); s.me.infected = false; return ok(T('InfectionCanceled')); }
    if (!s.me.wounded) return no(T('Useless'));
    _.spendPA(s, 5); s.me.wounded = false; mark(s, 'infirmary');
    return ok(T('WoundedCanceled'));
  };
  H.A.watchmenRound = function (s) { // HomeActions.doWatchmen : gardien, 1 PA, +10 de défense temporaire
    var e = inTownOnly(s) || needBuilding(s, 'watchmen'); if (e) return e;
    if (s.me.job !== 'guardian' || done(s, 'watchmen')) return no(T('Forbidden'));
    e = _.needPA(s, 1); if (e) return e;
    _.spendPA(s, 1); mark(s, 'watchmen');
    s.town.tempDef = (s.town.tempDef || 0) + 10;
    return ok(T('UsedWatchmen', { n: 10 }));
  };
  H.A.scoutsReveal = function (s) { // CityActions.doRevealBuilding : éclaireur, un bâtiment révélé par jour
    var e = inTownOnly(s) || needBuilding(s, 'scouts'); if (e) return e;
    if (s.me.job !== 'eclair' || done(s, 'scouts')) return no(T('Forbidden'));
    var hidden = s.map.z.filter(function (z) { return _.isBuilding(z) && z.seen < 0; });
    if (!hidden.length) return no(T('NoMoreZoneBuildingToReveal'));
    var z = _.pick(s, hidden); revealZone(s, z); mark(s, 'scouts');
    return ok(T('ZoneBuildingRevealedByEclair', { name: esc(s.me.name), x: z.x - s.map.cx, y: s.map.cy - z.y }));
  };
  H.A.robinet = function (s) { // CityActions.doRefillWaterWeapons : Robinetterie
    var e = inTownOnly(s) || needBuilding(s, 'robinet'); if (e) return e;
    var filled = [];
    [s.me.bag, s.me.chest].forEach(function (list) {
      list.forEach(function (it, i) {
        if (it.br) return;
        var d = ITEM[it.k];
        if (d.action === 'waterGun') { // on vide d'abord les pistolets chargés
          var emp = H.repOf(it.k) && H.repOf(it.k)[0];
          while (emp && ITEM[emp] && ITEM[emp].action === 'waterGun' && H.repOf(emp)) emp = H.repOf(emp)[0];
          if (emp && ITEM[emp]) { it = list[i] = { k: emp }; d = ITEM[emp]; }
        }
        if (H.hasType(it.k, 'EmptyWeapon') && d.parts && d.parts.length === 1 && d.parts[0] === 'water' && H.repOf(it.k)) {
          list[i] = { k: H.repOf(it.k)[0] }; filled.push(iname(list[i].k));
        }
      });
    });
    if (!filled.length) return no(T('NothingToFill'));
    return ok(T('FilledWaterWeapons', { list: filled.join(', ') }));
  };
  // Catapulte : le joueur choisit un objet de son sac puis une zone (CityActions.doCatapultLaunch)
  function catapultCost(s) { return built(s, 'catapult2') ? (VC.CatapultCost || 2) : (VC.CatapultCost || 2) * 2; }
  H.A.catapultPick = function (s, li, idx) {
    var e = inTownOnly(s) || needBuilding(s, 'catapult'); if (e) return e;
    var it = (li === 'chest' ? s.me.chest : s.me.bag)[idx];
    if (!it || it.br || H.hasType(it.k, 'Bag') || H.hasType(it.k, 'SoulLocked')) return no(T('CatapultInvalidItem'));
    s.me.catapult = { li: li, k: it.k };
    return ok(iname(it.k) + ' est prêt dans la catapulte : choisissez la zone visée dans l\'onglet <strong>Ville</strong> (' + catapultCost(s) + ' PA).');
  };
  H.A.catapultLaunch = function (s, x, y) {
    var e = inTownOnly(s) || needBuilding(s, 'catapult'); if (e) return e;
    var pick = s.me.catapult, list = pick && (pick.li === 'chest' ? s.me.chest : s.me.bag);
    var idx = list ? list.findIndex(function (it) { return it.k === pick.k && !it.br; }) : -1;
    if (idx < 0) { s.me.catapult = null; return no(T('CatapultInvalidItem')); }
    var tz = _.zone(s, s.map.cx + x, s.map.cy - y);
    if (!tz || (!x && !y)) return no(T('CatapultInvalidZone'));
    var cost = catapultCost(s); e = _.needPA(s, cost); if (e) return e;
    if (rnd(s, 100) < 10) { // CatapultMiss : 10 % de chances de dévier d'une case
      var around = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]].map(function (d) { return _.zone(s, tz.x + d[0], tz.y + d[1]); })
        .filter(function (z) { return z && !_.isCity(s, z); });
      if (around.length) tz = _.pick(s, around);
    }
    var it = list[idx], d = ITEM[it.k], res = it.k;
    if (H.hasType(it.k, 'Animal')) res = 'undef';
    if (H.hasType(it.k, 'Alcohol') || d.action === 'grenade' || it.k === 'pharma' || it.k === 'poison' || it.k === 'coffee') res = 'broken';
    list.splice(idx, 1); s.me.catapult = null; _.spendPA(s, cost);
    tz.items.push({ k: ITEM[res] ? res : it.k });
    var cx = tz.x - s.map.cx, cy = s.map.cy - tz.y;
    _.addLog(s, 'citizen', T('CL_CatapultLaunch', { u: esc(s.me.name), t: iname(it.k), x: cx, y: cy }));
    return ok(T('CatapultLaunch', { t: iname(it.k), x: cx, y: cy }));
  };

  // ------------------------------------------------------------------ Décharge publique (CityActions.getSinkValues, doDumpInstall)
  // Les objets de la banque y sont détruits contre de la défense temporaire, pour la nuit.
  function dumpValue(s, k) {
    var t = ITEM[k]; if (!t || !built(s, 'publicDump')) return 0;
    var g = built(s, 'humidDump') ? 1 : 0, rsc = 1 + g, v = 0, ty = function (x) { return H.hasType(k, x); };
    if (ty('Armor') && !ty('Critical') && !ty('Animal') && !ty('Weapon')) v = 4 + g + (built(s, 'armouredDump') ? 2 : 0);
    if (built(s, 'woodDump') && (k === 'wood' || k === 'wood_bad')) v = rsc;
    if (built(s, 'metalDump') && (k === 'metal' || k === 'metal_bad')) v = rsc;
    if (built(s, 'animalDump') && ty('Animal')) v = 6 + g;
    if (built(s, 'foodDump') && ty('Food')) v = 3 + g;
    if (built(s, 'weaponDump') && ty('Weapon') && !ty('JobTool')) v = 5 + g;
    return v;
  }
  function dumpCost(s, n) { return built(s, 'freeDump') ? 0 : n; }
  H.A.dump = function (s, k, n) {
    var e = inTownOnly(s) || needBuilding(s, 'publicDump'); if (e) return e;
    n = Math.max(1, n | 0);
    if ((s.town.bank[k] || 0) < n) return no(T('TooManyItemsForDump'));
    var v = dumpValue(s, k); if (!v) return no(T('ImpossibleAction'));
    var pa = dumpCost(s, n); e = pa ? _.needPA(s, pa) : null; if (e) return e;
    if (pa) _.spendPA(s, pa);
    _.bankTake(s, k, n);
    var def = v * n; s.town.tempDef = (s.town.tempDef || 0) + def;
    _.addLog(s, 'build', T('CL_DumpedItem', { name: esc(s.me.name), t: iname(k), n: n, def: def }));
    return ok(T('UsedInDump', { n: n, tool: iname(k), def: def }));
  };

  // ------------------------------------------------------------------ portes : Piston verrou, Piston calibré, Labyrinthe, Conduite d'aération
  function bigDoorLock(s) { return 24 * 60 - (built(s, 'autoDoor') ? 1 : (VC.BigDoorLockMin || 30)); }
  function bigDoorLocked(s) { return built(s, 'bigDoor') && s.time >= bigDoorLock(s); }
  H.on('beforeAction', function (s, name) {
    st(s);
    var me = s.me;
    if (name === 'homeUp' && !me.out && D.home[me.home + 1] && D.home[me.home + 1].level > 4 && !built(s, 'citizen'))
      return no(T('HomeUpgradeLimit', { b: bname('citizen') }));
    if ((name === 'door' && s.town.door === 'closed' || name === 'knock') && bigDoorLocked(s))
      return no('Le ' + bname('bigDoor') + ' a fermé et bloqué les portes jusqu\'à l\'attaque.');
    if (name === 'goOut' && !me.out && s.town.door !== 'open' && hero(s) && built(s, 'airing')) {
      me.out = true; me.grace = null;
      _.addLog(s, 'door_open', 'Vous avez quitté la ville par la ' + bname('airing') + '.');
      return ok('Vous vous glissez dans la ' + bname('airing') + ' et ressortez de l\'autre côté de la muraille.');
    }
    if (name === 'enterTown' && me.out && _.isCity(s, _.curZone(s))) {
      if (s.town.door !== 'open' && hero(s) && built(s, 'airing')) {
        me.out = false;
        _.addLog(s, 'door_closed', 'Vous êtes rentré(e) en ville par la ' + bname('airing') + '.');
        return ok('Vous rentrez en ville par la ' + bname('airing') + ', sans toucher aux portes.');
      }
      if (s.town.door === 'open' && built(s, 'maze')) { // Labyrinthe : 1 PA pour rentrer
        var e = _.needPA(s, 1); if (e) return no('Le ' + bname('maze') + ' : il faut 1 PA pour retrouver le chemin des portes.');
        _.spendPA(s, 1);
      }
    }
  });
  H.on('afterAction', function (s) { // Map.hasDoorOpened : le Piston verrou ferme les portes avant l'attaque
    if (bigDoorLocked(s) && s.town.door === 'open') {
      s.town.door = 'closed';
      _.addLog(s, 'door_closed', T('CL_BigDoorLock', { user: esc(s.me.name) }));
    }
  });

  // ------------------------------------------------------------------ maison : améliorations des héros (home.xml)
  function hupLevel(s, k) { return st(s).me.hup[k] || 0; }
  function hupNext(s, k) { var u = HUP[k], l = hupLevel(s, k); return u && l < u.levels.length ? u.levels[l] : null; }
  function countMine(s, k) { return s.me.bag.concat(s.me.chest).filter(function (it) { return it.k === k && !it.br; }).length; }
  H.A.homeUpgrade = function (s, k) { // HomeActions.doUpgrade / tryToUpgrade
    var e = inTownOnly(s); if (e) return e;
    var u = HUP[k]; if (!u) return no(T('H_UnknownUpgrade'));
    if (!hero(s)) return no(T('NowYouWishedYouWereAHero'));
    var lv = hupNext(s, k);
    if (!lv) return no(T('H_MaxLevelReached', { n: esc(u.name) }));
    if ((s.me.techPA || 0) + s.me.pa < lv.pa) return no(T('H_NotEnoughPA', { pa: lv.pa - s.me.pa }));
    if (lv.reqs.some(function (r) { return countMine(s, r.key) < r.n; })) return no(T('H_NotEnoughReqs'));
    payPA(s, lv.pa, true);
    lv.reqs.forEach(function (r) {
      for (var i = 0; i < r.n; i++) { var f = _.findMine(s, function (key) { return key === r.key; }); if (f) f.list.splice(f.i, 1); }
    });
    s.me.hup[k] = hupLevel(s, k) + 1;
    s.me.homeDefUp = (s.me.homeDefUp || 0) + (lv.def || 0);
    s.me.homeCap = (s.me.homeCap || 0) + (lv.cap || 0);
    _.addLog(s, 'home', T('CL_Upgrade', { name: esc(s.me.name) }));
    return ok(T('H_UpgradeDone', { n: esc(u.name), l: s.me.hup[k] }));
  };
  // HomeUpgradeXml.getLimit : Cantine centrale +3, Laboratoire central +5
  function hupLimit(s, k) {
    var l = hupLevel(s, k), lv = HUP[k] && HUP[k].levels[Math.max(0, l - 1)];
    var lim = lv ? lv.limit || 1 : 1;
    if (k === 'cook' && built(s, 'centralCafet')) lim += 3;
    if (k === 'labo' && built(s, 'centralLab')) lim += 5;
    return lim;
  }
  function canHomeAct(s, k) {
    var e = inTownOnly(s); if (e) return e;
    if (!hero(s)) return no(T('NowYouWishedYouWereAHero'));
    if (!hupLevel(s, k)) return no(T('Forbidden'));
    var lim = hupLimit(s, k);
    if (done(s, 'home_' + k) >= lim) return no(lim === 1 ? T('AlreadyDone') : T('AlreadyDoneCounted', { n: lim }));
    return null;
  }
  H.A.homeNap = function (s) { // doHomeAction_nap
    var e = canHomeAct(s, 'nap'); if (e) return e;
    if (s.me.pa >= H.maxPA(s)) return no(T('Useless'));
    mark(s, 'home_nap');
    var l = hupLevel(s, 'nap'), ch = l < 3 ? l * 33 : 100;
    if (rnd(s, 100) < ch) { s.me.pa = Math.min(30, s.me.pa + (VC.NapGain || 2)); return ok(T('NapSuccess', { n: VC.NapGain || 2 })); }
    return ok(T('NapFailed'));
  };
  H.A.homeCook = function (s) { // doHomeAction_cook : une nourriture basique du coffre devient un plat
    var e = canHomeAct(s, 'cook'); if (e) return e;
    var i = s.me.chest.findIndex(function (it) { return !it.br && H.hasType(it.k, 'Food') && !H.hasType(it.k, 'Fake') && !H.hasType(it.k, 'Tasty') && it.k !== 'dish'; });
    if (i < 0) return no(T('NeedFood'));
    mark(s, 'home_cook');
    var base = s.me.chest[i].k, dish = rnd(s, 100) < hupLevel(s, 'cook') * 33 + 1 ? 'dish_tasty' : 'dish';
    s.me.chest[i] = { k: dish };
    return ok(T('Cooked', { t: iname(base), dish: iname(dish) }));
  };
  var RANDOM_DRUGS = ['drug', 'beta_drug_bad', 'rand_drug', 'xanax', 'steroid', 'drug_random'];
  H.A.homeLabo = function (s) { // doHomeAction_labo : 2 produits pharmaceutiques du coffre
    var e = canHomeAct(s, 'labo'); if (e) return e;
    var idx = []; s.me.chest.forEach(function (it, i) { if (!it.br && it.k === 'pharma' && idx.length < 2) idx.push(i); });
    if (idx.length < 2) return no(T('NeedInChest', { t: iname('pharma'), n: 2 }));
    mark(s, 'home_labo');
    s.me.chest.splice(idx[1], 1); s.me.chest.splice(idx[0], 1);
    var r;
    if (rnd(s, 100) < Math.min(100, hupLevel(s, 'labo') * 25)) {
      s.me.chest.push({ k: 'tastyDrug' });
      r = T('CookedDrugSuccess', { t: iname('pharma'), n: 2, result: iname('tastyDrug') });
    } else {
      var rep = H.repOf('pharma'), pool = (rep || []).concat(RANDOM_DRUGS).filter(function (k) { return ITEM[k] && H.hasType(k, 'Drug'); });
      var got = pool.length ? _.pick(s, pool) : 'tastyDrug';
      s.me.chest.push({ k: got });
      r = T('CookedDrugFailed', { t: iname('pharma'), n: 2, result: iname(got) });
    }
    return ok(r);
  };
  H.A.homeClean = function (s) { // doUselessAction_clean : −5 % de terreur cette nuit
    var e = inTownOnly(s); if (e) return e;
    if (done(s, 'cleanUp')) return no(T('AlreadyDone'));
    mark(s, 'cleanUp');
    return ok(T('CleanedUpHome'));
  };
  // objets qui s'installent dans la maison (ToolActions.doUpgradeChest, doUpgradeDef)
  H.on('useItem', function (s, o) {
    var a = o.d.action;
    if (a !== 'upgradeChest' && a !== 'upgradeDef') return;
    if (s.me.out) return no('Cet objet s\'installe chez vous, en ville.');
    st(s);
    var n = Math.ceil(o.d.power || 1);
    o.list.splice(o.idx, 1);
    if (a === 'upgradeChest') { s.me.homeCap = (s.me.homeCap || 0) + n; return ok(T('ChestUpgraded', { t: iname(o.it.k), n: n })); }
    s.me.homeDefUp = (s.me.homeDefUp || 0) + n;
    return ok(T('DefUpgraded', { t: iname(o.it.k), n: n }));
  });

  // ------------------------------------------------------------------ interface
  function bimg(k) { var b = BUILD[k]; return b && b.icon ? '<img class="ic" src="img/building/' + b.icon + '.gif" alt="">' : ''; }
  function iimg(k) { var it = ITEM[k]; return it && it.icon ? '<img class="ic" src="img/item/' + it.icon + '.gif" alt="">' : ''; }
  function hicon(u) {
    var m = /^item_(.+)$/.exec(u.icon || '');
    if (m) return '<img class="ic" src="img/item/' + m[1] + '.gif" alt="">';
    if (/^status_/.test(u.icon || '')) return '<img class="ic" src="img/status/' + u.icon + '.gif" alt="">';
    return '<img class="ic" src="img/icons/home.gif" alt="">';
  }
  function btn(act, args, label, disabled, cls) {
    return '<button' + (cls ? ' class="' + cls + '"' : '') + ' data-act="' + act + '"' + (args ? ' data-args=\'' + esc(JSON.stringify(args)) + '\'' : '') + (disabled ? ' disabled' : '') + '>' + label + '</button>';
  }
  function req(r) { return r.n + ' × ' + iimg(r.key) + ' ' + iname(r.key); }

  H.onUI('townBuild', function (s) {
    st(s);
    var cand = upCandidates(s), all = Object.keys(V.up).filter(function (k) { return built(s, k) && BUILD[k]; });
    var h = '<div class="box"><h2>Évolutions du jour</h2>';
    if (!all.length) return h + '<p class="small">Certains chantiers (Pompe, Atelier, Grand fossé, Muraille évolutive, Tour de guet, Fixations de défense…) peuvent évoluer une fois construits : ' +
      'chaque jour, les citoyens votent et l\'évolution la plus demandée gagne un niveau pendant la nuit.</p></div>';
    h += '<p class="small">Chaque citoyen vote une fois par jour. À minuit, l\'évolution qui a le plus de voix gagne un niveau (5 au plus). ' +
      (s.me.upVoted ? 'Vous avez voté pour ' + bname(s.me.upVoted) + '.' : 'Vous n\'avez pas encore voté aujourd\'hui.') + '</p><div class="blist">';
    all.forEach(function (k) {
      var l = upLevel(s, k), max = upMax(k), canVote = cand.indexOf(k) >= 0;
      h += '<div class="bld-row' + (s.me.upVoted === k ? ' voted' : '') + '">' + bimg(k) + '<div><strong>' + esc(BUILD[k].name) + '</strong> <span class="small">niveau ' + l + '/' + max + '</span>' +
        (l ? '<div class="small">Actuel : ' + upDesc(k, l) + '</div>' : '') +
        (l < max ? '<div class="small">Niveau ' + (l + 1) + ' : ' + upDesc(k, l + 1) + '</div>' : '<div class="small">Niveau maximum atteint.</div>') + '</div>' +
        '<div class="acts">' + (canVote ? btn('voteUp', [k], s.me.upVoted === k ? 'Voté ✓' : 'Voter', !!s.me.upVoted, 'alt') : '') + '</div></div>';
    });
    if (s.town.upLast) h += '</div><p class="small">Dernière évolution : ' + bname(s.town.upLast.key) + ' niveau ' + s.town.upLast.level + ' (' + s.town.upLast.votes + ' votes, nuit du jour ' + s.town.upLast.day + ').</p>';
    else h += '</div>';
    return h + '</div>';
  });
  H.onUI('buildRow', function (s, b) {
    st(s);
    var k = b.key, out = '';
    if (built(s, k) && V.up[k]) out += '<div class="small">Évolution : niveau ' + upLevel(s, k) + '/' + upMax(k) + (upLevel(s, k) ? ' — ' + upDesc(k, upLevel(s, k)) : '') + '</div>';
    if (built(s, k) && (k === 'reactor' || k === 'fireworks')) {
      var max = lifeMax(k), dmg = Math.min(max, s.town.dmg[k] || 0);
      out += '<div class="small">État : <strong>' + (max - dmg) + '/' + max + '</strong>' + (k === 'reactor' ? ' — perd 20 à 50 % de sa vie chaque nuit et explose à zéro !' : ' — perd 20 points par nuit, puis explose.') + '</div>' +
        '<div class="bar' + (dmg < max / 2 ? ' ok' : '') + '"><i style="width:' + Math.round(100 * (max - dmg) / max) + '%"></i></div>';
      if (dmg && H.A.repair.ville) {
        var ratio = repairRatio(s), need = Math.ceil(dmg / ratio);
        out += '<div class="row">' + btn('repair', [k, 1], 'Réparer (1 PA = ' + ratio + ' pts)') + btn('repair', [k, Math.min(need, s.me.pa + (s.me.techPA || 0))], 'Tout réparer (' + need + ' PA)', s.me.pa + (s.me.techPA || 0) < 1) + '</div>';
      }
    }
    return out;
  });
  H.onUI('townMain', function (s) {
    st(s);
    var d = H.cityDefense(s), x = d.ville || {}, lines = [], h = '';
    if (x.items) lines.push(['Fixations de défense (objets en banque)', '+' + x.items]);
    if (x.fortified) lines.push(['Habitations fortifiées', '+' + x.fortified]);
    if (x.cadavers) lines.push(['Cimetière cadenassé (' + cadavers(s) + ' morts)', '+' + x.cadavers]);
    if (d.temp) lines.push(['Défenses temporaires', '+' + d.temp]);
    if (x.support) lines.push(['Supports défensifs (+' + x.bonus + ' %)', '+' + x.support]);
    if (lines.length) h += '<div class="box"><h2>Bonus de défense</h2><div class="kv">' + lines.map(function (l) { return '<span>' + l[0] + '</span><b>' + l[1] + '</b>'; }).join('') + '</div>' +
      (built(s, 'nextDay') ? '' : '') + '</div>';
    var acts = [];
    if (built(s, 'showers')) acts.push(btn('shower', null, bimg('showers') + ' Prendre une douche', done(s, 'showers')));
    if (built(s, 'cinema')) acts.push(btn('cinema', null, bimg('cinema') + ' Aller au cinéma', done(s, 'cinema')));
    if (built(s, 'infirmary')) acts.push(btn('infirmary', null, bimg('infirmary') + ' Se faire soigner (5 PA)', done(s, 'infirmary') || !(s.me.wounded || s.me.infected)));
    if (built(s, 'watchmen') && s.me.job === 'guardian') acts.push(btn('watchmenRound', null, bimg('watchmen') + ' Ronde des gardiens (1 PA, +10 déf.)', done(s, 'watchmen')));
    if (built(s, 'scouts') && s.me.job === 'eclair') acts.push(btn('scoutsReveal', null, bimg('scouts') + ' Révéler un bâtiment', done(s, 'scouts')));
    if (built(s, 'robinet')) acts.push(btn('robinet', null, bimg('robinet') + ' Remplir mes armes à eau'));
    var bodies = built(s, 'crema') ? corpses(s) : [];
    if (acts.length || bodies.length || built(s, 'catapult') || built(s, 'butcher')) {
      h += '<div class="box"><h2>Bâtiments de la ville</h2>' + (acts.length ? '<div class="row">' + acts.join('') + '</div>' : '');
      if (built(s, 'butcher')) h += '<p class="small">' + bimg('butcher') + ' Boucherie : cliquez sur un animal de votre sac ou de votre coffre pour le confier au boucher.</p>';
      if (bodies.length) h += '<h3>' + bimg('crema') + ' Crémato-Cue</h3><div class="row">' + bodies.map(function (c) { return btn('crema', [c.name], 'Amener ' + esc(c.name) + ' (+' + (VC.CadaverConversion || 4) + ' rations)'); }).join('') + '</div>';
      if (built(s, 'catapult')) h += catapultUI(s);
      h += '</div>';
    }
    if (built(s, 'nextDay')) {
      var est = H.estimate(Object.assign({}, s, { day: s.day + 1 }), H.watchQuality(s));
      h += '<div class="box"><h2>' + bimg('nextDay') + ' Planificateur</h2><p>Attaque de demain soir : entre <strong>' + est.min + '</strong> et <strong>' + est.max + '</strong> zombies.</p></div>';
    }
    return h;
  });
  function catapultUI(s) {
    var cost = catapultCost(s), pick = s.me.catapult, h = '<h3>' + bimg('catapult') + ' Catapulte (' + cost + ' PA par lancer)</h3>';
    if (!pick) return h + '<p class="small">Cliquez sur un objet de votre sac ou de votre coffre et choisissez « Charger dans la catapulte ».</p>';
    h += '<p>Objet chargé : ' + iimg(pick.k) + ' ' + iname(pick.k) + '. Choisissez une zone (10 % de chances de dévier d\'une case).</p><div class="map" style="grid-template-columns:repeat(' + s.map.w + ',1fr);max-width:320px">';
    s.map.z.forEach(function (z) {
      var isC = _.isCity(s, z), x = z.x - s.map.cx, y = s.map.cy - z.y;
      h += '<button class="cell' + (isC ? ' city' : z.seen >= 0 ? ' seen' : ' fog') + '" title="' + (isC ? 'La ville' : 'Zone ' + x + ' / ' + y) + '"' +
        (isC ? ' disabled' : ' data-act="catapultLaunch" data-args="[' + x + ',' + y + ']"') + '></button>';
    });
    return h + '</div>';
  }
  H.onUI('itemMenu', function (s, it, where, idx, acts) {
    if (s.me.out) return;
    var d = ITEM[it.k];
    if (d.action === 'pet' && built(s, 'butcher')) acts.push(['butcher', 'Confier à la boucherie (→ ' + ((VC.PetConversion || 2) + (d.heavy ? 2 : 0)) + ' × ' + iname((H.repOf(it.k) || ['undef'])[0]) + ')']);
    if (built(s, 'catapult') && !H.hasType(it.k, 'Bag') && !H.hasType(it.k, 'SoulLocked')) acts.push(['catapultPick', 'Charger dans la catapulte']);
  });
  H.onUI('townHome', function (s) {
    st(s);
    var m = terrorMalus(s), base = 60, ch = H.reduce('terrorChance', base, s);
    var h = '<div class="box"><h2>Décoration et sérénité</h2><p>Points de décoration (meubles rangés dans votre coffre) : <strong>' + decoScore(s) + '</strong>. ' +
      'Si des zombies attaquent votre maison sans vous tuer, vous avez <strong>' + ch + ' %</strong> de risques d\'être terrorisé(e).</p><p class="small">' +
      'Réductions : décoration −' + m.deco + ' (−10 au-delà de 25 points), ménage −' + m.clean + ', uniforme de citoyen −' + m.suit + ', douche −' + m.showers + ', boules Quiès au coffre −' + m.quies +
      (m.hifi ? '. <strong>La chaîne hi-fi maudite de votre coffre vous terrorisera à coup sûr.</strong>' : '.') + (built(s, 'bamba') ? ' La Bamba protège toute la ville de la terreur cette nuit.' : '') + '</p>' +
      btn('homeClean', null, 'Faire le ménage', done(s, 'cleanUp')) + '</div>';
    h += '<div class="box"><h2>Améliorations de la maison</h2>' + (hero(s) ? '' : '<p class="small">' + T('NowYouWishedYouWereAHero') + '</p>') + '<div class="blist">';
    V.home.forEach(function (u) {
      var l = hupLevel(s, u.key), lv = hupNext(s, u.key), max = u.levels.length;
      var okReq = lv && lv.reqs.every(function (r) { return countMine(s, r.key) >= r.n; });
      h += '<div class="bld-row' + (l ? ' done' : '') + '">' + hicon(u) + '<div><strong>' + esc(u.name) + '</strong> <span class="small">' + (max > 1 ? 'niveau ' + l + '/' + max : l ? 'installé' : '') + '</span>' +
        '<div class="small">' + esc(lv && lv.desc || u.desc) + '</div>' +
        (lv ? '<div class="res"><span>' + lv.pa + ' PA</span>' + lv.reqs.map(function (r) { return '<span class="' + (countMine(s, r.key) < r.n ? 'miss' : '') + '">' + req(r) + '</span>'; }).join('') + '</div>' : '') + '</div>' +
        '<div class="acts">' + (lv ? btn('homeUpgrade', [u.key], l ? 'Améliorer' : 'Construire', !hero(s) || !okReq) : '') + '</div></div>';
    });
    h += '</div>';
    var acts = [];
    if (hupLevel(s, 'nap')) acts.push(btn('homeNap', null, 'Faire une petite sieste (' + done(s, 'home_nap') + '/' + hupLimit(s, 'nap') + ')'));
    if (hupLevel(s, 'cook')) acts.push(btn('homeCook', null, 'Cuisiner (' + done(s, 'home_cook') + '/' + hupLimit(s, 'cook') + ')'));
    if (hupLevel(s, 'labo')) acts.push(btn('homeLabo', null, 'Préparer une drogue (' + done(s, 'home_labo') + '/' + hupLimit(s, 'labo') + ')'));
    if (acts.length) h += '<h3>Utiliser</h3><div class="row">' + acts.join('') + '</div><p class="small">La cuisine transforme une nourriture basique de votre coffre en plat ; le laboratoire, deux produits pharmaceutiques du coffre en drogue.</p>';
    if (D.home[s.me.home + 1] && D.home[s.me.home + 1].level > 4 && !built(s, 'citizen'))
      h += '<p class="small">Pour passer votre habitation au-delà de « ' + esc(D.home[4].name) + ' », la ville doit construire ' + bname('citizen') + '.</p>';
    return h + '</div>';
  });

  H.onUI('tabs', function (s) {
    if (!built(s, 'publicDump')) return null;
    return { id: 'decharge', label: 'Décharge', render: function () {
      var keys = Object.keys(s.town.bank).filter(function (k) { return dumpValue(s, k) > 0; })
        .sort(function (a, b) { return dumpValue(s, b) - dumpValue(s, a); });
      var h = '<div class="box"><h2>' + bimg('publicDump') + ' Décharge publique</h2><p>Jetez des objets de la banque dans la décharge : ils sont détruits mais apportent de la ' +
        '<strong>défense temporaire</strong> pour la nuit (' + (built(s, 'freeDump') ? 'gratuit grâce à la Décharge organisée' : '1 PA par objet') + '). Défense temporaire actuelle : <strong>' + (s.town.tempDef || 0) + '</strong>.</p>';
      if (!keys.length) return h + '<p class="small">Aucun objet de la banque ne peut être jeté pour le moment (objets de défense' +
        ['woodDump', 'metalDump', 'foodDump', 'weaponDump', 'animalDump'].filter(function (k) { return built(s, k); }).map(function (k) { return ', ' + esc(BUILD[k].name); }).join('') + ').</p></div>';
      h += '<div class="blist">' + keys.map(function (k) {
        var n = s.town.bank[k], v = dumpValue(s, k);
        return '<div class="bld-row">' + iimg(k) + '<div><strong>' + iname(k) + '</strong> <span class="small">× ' + n + ' en banque, +' + v + ' déf. chacun</span></div><div class="acts">' +
          btn('dump', [k, 1], 'Jeter 1') + (n > 1 ? btn('dump', [k, Math.min(n, built(s, 'freeDump') ? n : Math.max(1, s.me.pa))], 'Jeter ' + Math.min(n, built(s, 'freeDump') ? n : Math.max(1, s.me.pa))) : '') + '</div></div>';
      }).join('') + '</div>';
      return h + '</div>';
    } };
  });

  H.ville = { upLevel: upLevel, upValue: upValue, decoScore: decoScore, terrorMalus: terrorMalus, version: 1 };
})(typeof window !== 'undefined' ? window : globalThis);
