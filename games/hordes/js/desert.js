/*
 * Hordes solo : règles du désert (module, sans DOM).
 *
 * Portage des règles de l'Outre-Monde absentes du moteur de base, d'après WebGamesArchives/Hordes :
 * - camping (OutsideActions.doSettleCamp/doLeaveCamp/doUpgradeDefense, ToolActions.doPutOutsideDef,
 *   User.getCampingChance, Zone.getDefense, Cron.updateCamps) ;
 * - marqueurs de zone (doSetInfoTag), estimations de l'éclaireur et du fouineur (getScoutEstimations,
 *   getCollecEstimations, zone.scout) ;
 * - pouvoirs de héros (doHeroTownPortal, doHeroKillsZombie, CityActions.doHeroSavePeople, ToolActions.doGrabHeroItem) ;
 * - escorte (leader / squad, SquadLimit) ;
 * - cacher ses objets et fouiller les ordures, réservés aux bannis (doHideTools, doSearchGarbages) ;
 * - ruines explorables (MapGenerator.addExploBuildings, db.Explo.generateExplo, tools.MazeGenerator,
 *   tools.ExploMaze, handler.ExploActions, Cron : zombies quotidiens des ruines).
 *
 * Adaptation KotionTwin : les autres citoyens étant simulés, certains restent bloqués dans le désert pendant
 * la journée (« Appel à l'aide ») ; on peut les escorter jusqu'en ville ou les sauver avec un pouvoir de héros.
 * Les données (constantes, textes, contenu des ruines) sont dans desert-data.js (tools/hordes_desert_data.py).
 */
(function (root) {
  'use strict';
  var H = root.Hordes, DD = root.HORDES_DESERT;
  if (!H || !DD) return;
  var _ = H._, A = H.A, D = H.D, ITEM = H.ITEM, BUILD = H.BUILD, OUT = H.OUT;
  var C = DD.const, rnd = _.rnd, pick = _.pick, ok = _.ok, no = _.no, iname = _.iname, esc = _.esc, zz = _.zz;
  var NIGHT = 20 * 60;
  var EXPLO_W = 15, EXPLO_H = 15, START_X = 8, START_Y = 0, OXYGEN = 5 * 60 * 1000;
  if (OUT[102] && !OUT[102].icon) OUT[102].icon = 'hospital';

  // textes d'origine de locale.xml (exportés dans desert-data.js), même mise en forme que le moteur
  function TD(id, p, fallback) {
    var t = H.fmt(DD.texts[id] || fallback || id);
    if (p) Object.keys(p).forEach(function (k) { t = t.split('::' + k + '::').join(p[k]); });
    return t;
  }
  function mode(s) { return H.mode ? H.mode(s) || {} : {}; }
  function isHero(s) { return s.me.job !== 'basic'; }
  function cur(s) { return _.curZone(s); }
  function zoneId(s, z) { return z.y * s.map.w + z.x; }
  function outsideHere(s) { return s.me.out && !_.isCity(s, cur(s)); }
  function isRuin(z) { return z && z.b != null && z.b >= 100 && z.b < 200; }
  function dist(s, z) { return Math.max(1, _.zoneLevel(s.map.cx, s.map.cy, z.x, z.y)); }
  function night(s) { return s.time >= NIGHT; }
  function dsr(s) {
    if (!s.desert) s.desert = { ruins: [], plans: {}, ruinsPlaced: false };
    var me = s.me;
    if (!me.hero) me.hero = {};
    if (me.campCount == null) me.campCount = 0;
    if (!me.escort) me.escort = [];
    if (!me.ruinDone) me.ruinDone = {};
    return s.desert;
  }

  // ================================================================== camping
  function campAllowed(s) { return mode(s).key !== 'rne'; }
  function zoneCampDef(z) { // Zone.getDefense
    var d = z.cdef || 0;
    if (z.b != null) return d + (z.dig ? 0 : (DD.campDef[z.b] != null ? DD.campDef[z.b] : 10));
    return d - 25;
  }
  function campChance(s, bonus) { // User.getCampingChance
    var me = s.me, z = cur(s), m = mode(s), c = 0, hard = m.key === 'pande' || m.hardcore;
    var camper = me.heroUps && me.heroUps.camper;
    var tries = hard ? (camper ? [50, 45, 40, 30, 20, 10, 0] : [50, 30, 20, 10, 0]) : (camper ? [80, 70, 60, 40, 30, 20, 0] : [80, 60, 35, 15, 0]);
    tries = tries.concat([-50, -100, -200, -400, -1000, -2000, -5000]);
    var parts = [];
    function add(v, label) { c += v; if (v) parts.push([label, v]); }
    add(tries[Math.min(tries.length - 1, me.campCount)], me.campCount ? 'nuits déjà passées dehors (' + me.campCount + ')' : 'première nuit dehors');
    if (bonus > 0) add(bonus, 'tombe creusée');
    if (hard) add(-40, 'Pandémonium');
    add(zoneCampDef(z), z.b != null ? (z.dig ? 'bâtiment' : 'bâtiment déterré') + ' et aménagements' : 'rase campagne et aménagements');
    if (s.town.built.headlight) add(25, 'Phare');
    if (z.b != null && z.dig) add(15, 'bâtiment non déblayé');
    var items = s.me.bag.filter(function (it) { return !it.br && _.hasType(it.k, 'CampBonus'); }).length;
    add(items * C.CampBagItem, 'objets de camping dans le sac');
    add(-z.z * (s.me.bag.some(function (it) { return it.k === 'camoVest'; }) ? 3 : 7), 'zombies dans la zone');
    if (m.key !== 'rne' && night(s)) add(C.CampNightBonus, 'il fait nuit');
    var distChances = [-100, -75, -50, -25, -10, 0, 0, 0, 0, 0, 0, 0, 5, 7, 10, 15, 20];
    add(distChances[Math.min(distChances.length - 1, z.lvl)], 'distance de la ville');
    if (!s.citizens.some(function (cz) { return cz.alive; })) add(-50, 'ville dévastée');
    c = H.reduce('campChance', c, s);
    var max = me.job === 'hunter' ? 100 : 90;
    return { c: Math.max(0, Math.min(max, Math.round(c))), parts: parts, max: max };
  }
  function campCheck(s) {
    if (!s.me.out) return no('Vous êtes en ville.');
    if (_.isCity(s, cur(s))) return no('Il est impossible de camper aux portes de la ville : c\'est par là qu\'arrivent tous les zombies à minuit.');
    if (!campAllowed(s)) return no('Vous ne pouvez pas camper en <strong>Région Non Éloignée</strong> !');
    if (s.me.explo) return no(TD('ExploCantDoAction'));
    return null;
  }
  A.campHide = function (s, tomb) {
    dsr(s);
    var e = campCheck(s); if (e) return e;
    if (s.me.camp) return no('Vous êtes déjà caché(e).');
    if (tomb) { e = _.needPA(s, 1); if (e) return e; _.spendPA(s, 1); }
    var ch = campChance(s, tomb ? C.CampTombBonus : 0);
    dropEscort(s, 'Vous vous cachez : les citoyens que vous escortiez continuent seuls.');
    s.me.camp = { ok: rnd(s, 100) < ch.c, c: ch.c, tomb: !!tomb };
    _.addLog(s, 'citizen', TD('OutsideCamp', { name: '<strong>' + esc(s.me.name) + '</strong>' }));
    return ok((tomb ? 'Vous creusez un trou, vous vous y enterrez tant bien que mal en vous recouvrant de tout ce qui traîne dans le coin...' :
      'Vous vous installez dans une planque raisonnable et vous serrez les fesses en attendant que ça passe...') +
      ' Vos chances de survie cette nuit sont estimées à <strong>' + ch.c + ' %</strong>. Vous ne pouvez plus rien faire, sauf quitter votre planque.');
  };
  A.campLeave = function (s) {
    if (!s.me.camp) return no('Vous n\'êtes pas caché(e).');
    s.me.camp = null;
    _.addLog(s, 'citizen', TD('OutsideCampLeft', { name: '<strong>' + esc(s.me.name) + '</strong>' }));
    return ok('Vous quittez votre planque.');
  };
  A.campImprove = function (s) {
    var e = campCheck(s); if (e) return e;
    if (s.me.camp) return no(TD('ForbiddenWhenCamping'));
    var z = cur(s);
    if ((z.cdef || 0) >= C.CampMaxDefense) return no(TD('CampMaxed'));
    e = _.needPA(s, 1); if (e) return e;
    _.spendPA(s, 1);
    z.cdef = (z.cdef || 0) + C.CampDefenseAction;
    return ok(TD('CampUpgraded'));
  };
  // objets de défense posés dans le désert (ToolActions.doPutOutsideDef)
  H.on('useItem', function (s, o) {
    if (o.d.action !== 'putOutsideDef' || !s.me.out || s.me.explo) return;
    var z = cur(s);
    if (!campAllowed(s)) return;
    if (_.isCity(s, z)) return no(TD('PutDefenseForbidden'));
    if ((z.cdef || 0) >= C.CampMaxDefense) return no(TD('CampMaxed'));
    var e = _.needPA(s, 1); if (e) return e;
    _.spendPA(s, 1);
    z.cdef = (z.cdef || 0) + C.CampUpgradeItem;
    o.list.splice(o.idx, 1);
    return ok(TD('PutDefense', { tool: iname(o.it.k) }));
  });
  // à minuit (Cron.killOutside, Cron.updateCamps)
  H.on('outsideNight', function (s, news) {
    var me = s.me;
    dsr(s);
    if (me.explo) { me.explo = null; return; }
    if (!me.camp || _.isCity(s, cur(s))) return;
    if (!me.camp.ok) {
      _.killMe(s, TD('DT_KilledOutside') + ' La horde vous a trouvé(e) dans votre planque (' + me.camp.c + ' % de chances de survie).');
      return true;
    }
    me.campCount++;
    me.campBonusDay = s.day + 1;
    var z = cur(s), id = zoneId(s, z), d = s.desert;
    var lines = ['Vous avez passé la nuit caché(e) dans l\'Outre-Monde. ' + TD('CL_Attack_Camp')];
    if (z.b != null && !isRuin(z) && !z.dig && !d.plans[id]) { // un bâtiment déterré ne donne qu'un plan par partie
      d.plans[id] = 1;
      var plan = z.lvl < 10 ? 'bplan_u' : 'bplan_r';
      if (ITEM[plan]) { z.items.push({ k: plan }); lines.push('Au petit matin, vous découvrez ' + iname(plan) + ' dans un recoin du bâtiment.'); }
    }
    news.unshift(lines.join(' '));
    _.addLog(s, 'night', 'Vous avez survécu à la nuit dans votre planque.');
    return true;
  });
  // les fouilles du lendemain d'un camping sont meilleures (User.getGatherChance, hasCamped)
  H.on('gatherChance', function (c, s) { if (s.me.campBonusDay === s.day) return c + 10; });

  // ================================================================== marqueurs de zone
  // textes exportés : TD('IT_Nothing') TD('IT_Help') TD('IT_Rsc') TD('IT_Item') TD('IT_GoodItem') TD('IT_Empty') TD('IT_Secured') TD('IT_Dig')
  // TD('IT_Zombie5') TD('IT_Zombie9') TD('IT_Camp') TD('IT_Explo') TD('Forbidden') TD('Useless') TD('UsedPA')
  var TAGS = ['IT_Nothing', 'IT_Help', 'IT_Rsc', 'IT_Item', 'IT_GoodItem', 'IT_Empty', 'IT_Secured', 'IT_Dig', 'IT_Zombie5', 'IT_Zombie9', 'IT_Camp', 'IT_Explo'];
  A.setTag = function (s, n) {
    n = n | 0;
    if (!s.me.out || _.isCity(s, cur(s))) return no('Il faut être dans une zone de l\'Outre-Monde.');
    if (n < 0 || n >= TAGS.length) return no('Marqueur inconnu.');
    cur(s).tag = n || undefined;
    return ok(n ? 'Vous signalez la zone : <strong>' + TD(TAGS[n]) + '</strong>.' : 'Vous retirez le marqueur de la zone.');
  };
  // estimation des zombies des zones voisines par l'éclaireur (OutsideActions.getScoutEstimations)
  function scoutEstimate(s, z) {
    var r = _.seeded(s.seed + zoneId(s, z) * 31 + s.day * 977);
    var lvl = Math.min(C.MaxScoutLevel, Math.floor((z.scout || 0) / C.ScoutLevels));
    var err = Math.max(0, 3 - lvl);
    var delta = err === 0 ? 0 : r(err) * (r(2) * 2 - 1);
    return z.z === 0 ? 0 : Math.max(0, z.z + delta);
  }
  function neighbours(s) {
    var z = cur(s), out = [];
    [[0, -1, 'Nord'], [1, 0, 'Est'], [0, 1, 'Sud'], [-1, 0, 'Ouest']].forEach(function (d) {
      var n = _.zone(s, z.x + d[0], z.y + d[1]);
      if (n) out.push({ z: n, dir: d[2] });
    });
    return out;
  }

  // ================================================================== citoyens bloqués et escorte
  function stranded(s) { return s.citizens.filter(function (c) { return c.alive && c.stuck; }); }
  function strandedHere(s) { var z = cur(s); return stranded(s).filter(function (c) { return c.stuck.x === z.x && c.stuck.y === z.y && !c.stuck.follow; }); }
  function followers(s) { return stranded(s).filter(function (c) { return c.stuck.follow; }); }
  function spawnStranded(s, news) {
    if (s.day < 2) return;
    var n = rnd(s, 100) < 30 ? 1 : 0;
    if (n && rnd(s, 100) < 20) n++;
    var cand = s.citizens.filter(function (c) { return c.alive && !c.stuck; });
    var zones = s.map.z.filter(function (z) { return !_.isCity(s, z) && z.lvl >= 1 && z.lvl <= 6; });
    for (var i = 0; i < n && cand.length && zones.length; i++) {
      var c = cand.splice(rnd(s, cand.length), 1)[0], z = pick(s, zones);
      c.stuck = { x: z.x, y: z.y, wounded: rnd(s, 2) === 0, terror: rnd(s, 3) === 0 };
      z.tag = 1;
      news.push('<strong>' + esc(c.name) + '</strong> n\'est pas rentré(e) de son expédition et appelle à l\'aide depuis la zone ' +
        (z.x - s.map.cx) + ' / ' + (s.map.cy - z.y) + ' (' + dist(s, z) + ' km). Sans aide, il ou elle ne passera pas la nuit.');
    }
  }
  function bringHome(s, c, how) {
    var z = _.zone(s, c.stuck.x, c.stuck.y);
    if (z && z.tag === 1 && !stranded(s).some(function (o) { return o !== c && o.stuck.x === z.x && o.stuck.y === z.y; })) z.tag = undefined;
    c.stuck = null;
    _.addLog(s, 'citizen', '<strong>' + esc(c.name) + '</strong> est rentré(e) en ville ' + how + '.');
  }
  function dropEscort(s, why) {
    var f = followers(s);
    f.forEach(function (c) { c.stuck.follow = false; c.stuck.x = s.me.x; c.stuck.y = s.me.y; });
    return f.length ? why : '';
  }
  A.escort = function (s, name) {
    dsr(s);
    if (!outsideHere(s)) return no('Il faut être dans l\'Outre-Monde.');
    if (s.me.camp) return no(TD('ForbiddenWhenCamping'));
    var c = strandedHere(s).filter(function (x) { return x.name === name; })[0];
    if (!c) return no(TD('UserVanished'));
    if (followers(s).length >= C.SquadLimit) return no('Vous ne pouvez pas escorter plus de ' + C.SquadLimit + ' citoyens à la fois.');
    c.stuck.follow = true;
    return ok('<strong>' + esc(c.name) + '</strong> vous suit. Ramenez-le ou la en ville avant minuit.' + (c.stuck.terror ? ' Terrorisé(e), il ou elle ne vous aidera pas à tenir les zombies.' : ''));
  };
  A.escortDrop = function (s, name) {
    var c = followers(s).filter(function (x) { return x.name === name; })[0];
    if (!c) return no('Impossible.');
    c.stuck.follow = false; c.stuck.x = s.me.x; c.stuck.y = s.me.y;
    return ok('<strong>' + esc(c.name) + '</strong> ne vous suit plus et attend dans cette zone.');
  };
  // chaque citoyen escorté apporte son contrôle de zone (2, rien s'il est terrorisé)
  H.on('control', function (c, s) {
    if (!s.me.out || !s.me.escort) return;
    var n = 0; followers(s).forEach(function (f) { if (!f.stuck.terror) n += C.UserControl; });
    return c + n;
  });

  // ================================================================== pouvoirs de héros (un par jour, chacun une fois par partie)
  function heroCheck(s, key, used) {
    dsr(s);
    if (!isHero(s)) return no(TD('NowYouWishedYouWereAHero'));
    if (s.me.camp) return no(TD('ForbiddenWhenCamping'));
    if (s.me.hero[key]) return no(TD(used));
    if (s.me.hero.day === s.day) return no(TD('HeroTired'));
    return null;
  }
  function heroDone(s, key) { s.me.hero[key] = s.day; s.me.hero.day = s.day; }
  A.heroPortal = function (s) { // Retour héroïque
    var e = heroCheck(s, 'portal', 'HeroAlreadyUsedTownPortal'); if (e) return e;
    if (!outsideHere(s) || s.me.explo) return no(TD('OutsideHeroAction'));
    var z = cur(s);
    if (z.lvl > C.MaxTownPortalDistance) return no(TD('TownPortalLimit', { max: C.MaxTownPortalDistance, n: z.lvl }));
    var left = dropEscort(s, ' Les citoyens que vous escortiez restent sur place.');
    heroDone(s, 'portal');
    s.me.x = s.map.cx; s.me.y = s.map.cy; s.me.out = false; s.me.grace = null;
    _.addLog(s, 'door_closed', TD('HeroTeleported', { name: '<strong>' + esc(s.me.name) + '</strong>' }));
    return ok(TD('HeroUsedTownPortal') + left);
  };
  A.heroKill = function (s) { // coup de poing héroïque (HeroKickPower)
    var e = heroCheck(s, 'kill', 'HeroAlreadyKilledAZombie'); if (e) return e;
    if (!outsideHere(s)) return no(TD('OutsideHeroAction'));
    var target = s.me.explo ? exploCell(s) : cur(s), n = s.me.explo ? target.z : target.z;
    if (!n) return no(TD('NoZombiesToKill'));
    var k = Math.min(n, C.HeroKickPower);
    target.z -= k; target.kills = (target.kills || 0) + k;
    if (!s.me.explo) target.seenZ = target.z;
    heroDone(s, 'kill');
    return ok(TD('HeroKillsZombies', { n: k }));
  };
  function heroItems() { var l = OUT[9998]; return l ? l.tools.map(function (t) { return t.key; }).filter(function (k) { return ITEM[k]; }) : []; }
  A.heroLuck = function (s, key) { // Trouvaille
    var e = heroCheck(s, 'luck', 'HeroAlreadyBeenLucky'); if (e) return e;
    if (heroItems().indexOf(key) < 0) return no(TD('UnkownHeroItem'));
    heroDone(s, 'luck');
    var msg = s.me.out ? TD('HeroLuck', { o: iname(key) }) : TD('HeroLuckInTown', { o: iname(key) });
    if (s.me.explo) {
      if (_.canCarry(s, key)) s.me.bag.push({ k: key }); else { exploDrop(s, { k: key }); msg += ' ' + H.T('NoRoomDrop'); }
    } else {
      var w = _.giveItem(s, key);
      if (w === 'ground') msg += ' ' + H.T('NoRoomDrop');
      if (w === 'chest' && s.me.bag.length >= H.bagCapacity(s)) msg += ' ' + TD('NoRoomDropInChest');
    }
    return ok(msg);
  };
  A.heroRescue = function (s, name) { // Sauvetage (depuis la ville, RescueDistance)
    var e = heroCheck(s, 'rescue', 'HeroAlreadyUsedRescue'); if (e) return e;
    if (s.me.out) return no(TD('IntownHeroAction'));
    var c = stranded(s).filter(function (x) { return x.name === name; })[0];
    if (!c || dist(s, _.zone(s, c.stuck.x, c.stuck.y)) > C.RescueDistance) return no(TD('UserVanished'));
    heroDone(s, 'rescue');
    bringHome(s, c, 'grâce à votre sauvetage héroïque');
    return ok(TD('HeroRescueSuccess', { s: '<strong>' + esc(c.name) + '</strong>' }));
  };

  // ================================================================== bannis : cacher ses objets, fouiller les ordures
  A.hideItems = function (s) {
    dsr(s);
    if (!s.me.banned) return no('Seuls les citoyens <strong>bannis</strong> ont une raison de cacher leurs affaires dans le sable.');
    if (!outsideHere(s) || s.me.explo) return no(TD('Forbidden', null, 'Action impossible.'));
    if (s.me.camp) return no(TD('ForbiddenWhenCamping'));
    var e = _.needPA(s, C.HideToolsCost); if (e) return e;
    var items = s.me.bag.filter(function (it) { return !_.hasType(it.k, 'SoulLocked'); });
    if (!items.length) return no(TD('Useless', null, 'Cela ne servirait à rien.'));
    _.spendPA(s, C.HideToolsCost);
    var z = cur(s);
    z.hidden = (z.hidden || []).concat(items);
    s.me.bag = s.me.bag.filter(function (it) { return items.indexOf(it) < 0; });
    return ok(TD('HasHiddenTools') + ' ' + TD('UsedPA', { n: C.HideToolsCost }, ''));
  };
  A.takeHidden = function (s, idx) {
    var z = cur(s), it = z.hidden && z.hidden[idx];
    if (!s.me.out || !it) return no('Impossible.');
    if (!_.canCarry(s, it.k)) return no(H.T('NoRoomDrop'));
    z.hidden.splice(idx, 1); s.me.bag.push(it);
    return ok('Vous déterrez ' + iname(it.k) + '.');
  };
  A.searchGarbage = function (s) {
    dsr(s);
    if (!s.me.banned) return no('Seuls les citoyens <strong>bannis</strong> en sont réduits à fouiller les ordures de la ville.');
    if (!s.me.out || !_.isCity(s, cur(s))) return no('Les ordures s\'entassent aux abords de la ville, devant les portes.');
    var e = _.needPA(s, 1); if (e) return e;
    if (s.me.bag.length >= H.bagCapacity(s)) return no(TD('NeedRoom', { n: 1 }));
    if (s.me.garbage && s.me.garbage.d === s.day && s.me.garbage.n >= C.MaxGarbageSearches) return no(TD('AlreadyDoneCounted', { n: C.MaxGarbageSearches }));
    if (!s.me.garbage || s.me.garbage.d !== s.day) s.me.garbage = { d: s.day, n: 0 };
    s.me.garbage.n++;
    _.spendPA(s, 1);
    var l = OUT[9994], key = null;
    if (l && rnd(s, 100) < C.GarbageSearchChance) key = _.weighted(s, l.tools.filter(function (t) { return ITEM[t.key]; }));
    if (!key) return ok(TD('GarbageNothingFound'));
    s.me.bag.push({ k: key });
    return ok(TD('GarbageFoundObject', { item: iname(key) }));
  };

  // ================================================================== ruines explorables
  // tools.MazeGenerator (excludeBorders, randomJoinProba 5, disableOpenArea) + tools.ExploMaze.placeRooms
  function genMaze(s, w, h, roomCount, sx, sy) {
    var data = [], y, x;
    for (y = 0; y < h; y++) { data[y] = []; for (x = 0; x < w; x++) data[y][x] = { x: x, y: y, d: 0, wall: true, room: false }; }
    function inside(tx, ty) { return ty >= 1 && ty < h - 1 && tx >= 1 && tx < w - 1; }
    function updateDistance(n) {
      var nb = [];
      [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(function (d) {
        if (!inside(n.x + d[0], n.y + d[1])) return;
        var n2 = data[n.y + d[1]][n.x + d[0]];
        if (n2.wall) return;
        if (n2.d + 1 < n.d) n.d = n2.d + 1;
        nb.push(n2);
      });
      nb.forEach(function (n2) { if (n2.d > n.d + 1) updateDistance(n2); });
    }
    var head = data[sy][sx]; head.wall = false;
    var walker = [head], dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]], dTime = 0, guard = 0;
    while (walker.length && guard++ < 20000) {
      dTime--;
      if (dTime < 0) {
        var d = dirs[1 + rnd(s, dirs.length - 1)];
        dirs.splice(dirs.indexOf(d), 1); dirs.unshift(d);
        dTime = 3 + rnd(s, 2);
      }
      var next = null;
      for (var i = 0; i < dirs.length; i++) {
        var tx = head.x + dirs[i][0], ty = head.y + dirs[i][1];
        if (inside(tx, ty)) {
          next = data[ty][tx];
          if (next.wall) {
            var walls = 0, wx = 0, wy = 0;
            dirs.forEach(function (d2) {
              var ax = next.x + d2[0], ay = next.y + d2[1];
              if (!inside(ax, ay) || data[ay][ax].wall) { walls++; wx += d2[0] * d2[0]; wy += d2[1] * d2[1]; }
            });
            if (walls < 3) {
              if (rnd(s, 5) === 0 && walls === 2 && (wx === 0 || wy === 0)) { next.wall = false; next.d = head.d + 1; updateDistance(next); }
              next = null;
            }
          } else next = null;
        }
        if (next) break;
      }
      if (!next) { head = walker.shift(); dTime = 0; }
      else { next.wall = false; next.d = head.d + 1; walker.push(next); head = next; }
    }
    var max = 0; data.forEach(function (r) { r.forEach(function (n) { if (n.d > max) max = n.d; }); });
    // pièces : à des distances différentes, éloignées d'au moins 3 cases les unes des autres
    var pas = [], rooms = [];
    for (var p = 3; p < max; p++) pas.push(p);
    while (roomCount > 0 && pas.length) {
      var pa = pas.splice(rnd(s, pas.length), 1)[0], ln = [];
      data.forEach(function (r) { r.forEach(function (n) { if (n.d === pa && !n.room && !n.wall) ln.push(n); }); });
      ln = ln.filter(function (t) { return !rooms.some(function (r) { return Math.abs(t.x - r.x) + Math.abs(t.y - r.y) <= 3; }); });
      if (ln.length) { var t = ln[rnd(s, ln.length)]; t.room = true; rooms.push(t); roomCount--; }
    }
    return data;
  }
  var KEYS = [null, 'classicKey', 'magneticKey', 'bumpKey']; // ExploDoorKind : Normal, ClassicKey, MagneticKey, BumpKey
  function genExplo(s, kindIdx, zombies) { // db.Explo.generateExplo
    var kind = DD.explo[kindIdx], maze = genMaze(s, EXPLO_W, EXPLO_H, C.ExploRoomCount, START_X, START_Y);
    var cells = [], rooms = [], count = 7;
    for (var y = 0; y < EXPLO_H; y++) {
      cells[y] = [];
      for (var x = 0; x < EXPLO_W; x++) {
        var n = maze[y][x], w = !n.wall, z = 0;
        if (w && rnd(s, count--) === 0 && zombies > 0) { z = 1 + rnd(s, Math.floor(n.d / 10)); zombies -= z; count = 7; }
        var c = { w: w ? 1 : 0 };
        if (z) c.z = z;
        if (n.room) {
          var door = n.d <= 10 ? 0 : 1 + rnd(s, 3);
          c.room = { locked: n.d > 10, door: door, drops: [], d: n.d };
          rooms.push(c.room);
        }
        cells[y][x] = c;
      }
    }
    var drops = [], pre = kind.kind + '_bplan_';
    for (var i = 0; i < C.MaxExploPlanDropUncommon; i++) drops.push(pre + 'u');
    for (i = 0; i < C.MaxExploPlanDropRare; i++) drops.push(pre + 'r');
    for (i = 0; i < C.MaxExploPlanDropEpic; i++) drops.push(pre + 'e');
    var R = C.ExploRoomCount;
    for (i = 0; i < Math.floor(R / 2); i++) drops.push(pick(s, kind.rare));
    for (i = 0; i < Math.floor(1.5 * R); i++) drops.push(pick(s, kind.unusual));
    for (i = 0; i < 3 * R; i++) drops.push(pick(s, kind.common));
    drops = _.shuffle(s, drops.filter(function (k) { return ITEM[k]; }));
    var def = C.DefaultExploRoomRscDrop;
    rooms.forEach(function (room) {
      var cnt = def + rnd(s, 3) - rnd(s, 3);
      for (var j = 0; j < cnt && drops.length; j++) room.drops.push(drops.pop());
    });
    // clés : chaque porte verrouillée (sauf la plus profonde, réservée à l'empreinte du technicien) a sa clé
    // dans une pièce ouverte moins profonde. NB : le code d'origine plaçait la clé à percussion devant une porte
    // à décapsuleur et inversement (getRoomKeyKind) ; KotionTwin place la bonne clé.
    var open = rooms.filter(function (r) { return !r.locked; }).sort(function (a, b) { return a.d - b.d; });
    var closed = rooms.filter(function (r) { return r.locked; }).sort(function (a, b) { return a.d - b.d; });
    closed.pop();
    closed.forEach(function (room) {
      var av = open.filter(function (r) { return r.d <= room.d; });
      if (!av.length) return;
      var target = av[rnd(s, av.length)];
      target.drops.push(KEYS[room.door]);
      open.splice(open.indexOf(target), 1);
      open.push(room);
    });
    return cells;
  }
  function placeRuins(s) { // MapGenerator.addExploBuildings
    var d = dsr(s);
    if (d.ruinsPlaced) return;
    d.ruinsPlaced = true;
    var hard = mode(s).key === 'pande' || mode(s).hardcore;
    var zones = s.map.z.filter(function (z) { return !_.isCity(s, z) && z.b == null && z.lvl >= C.ExploMinSpawnRadius && (hard || z.lvl <= 10); });
    if (!zones.length) { // petite carte : les cases les plus éloignées
      var far = 0; s.map.z.forEach(function (z) { if (z.b == null && !_.isCity(s, z)) far = Math.max(far, z.lvl); });
      zones = s.map.z.filter(function (z) { return z.b == null && !_.isCity(s, z) && z.lvl >= far - 1; });
    }
    var kinds = [0, 1, 2];
    function drop() {
      if (!zones.length || !kinds.length) return;
      var k = kinds.splice(rnd(s, kinds.length), 1)[0], z = zones.splice(rnd(s, zones.length), 1)[0];
      z.b = DD.explo[k].id; z.dig = 0; z.z = Math.floor(z.lvl / 2);
      var names = DD.explo[k].names;
      d.ruins.push({ x: z.x, y: z.y, k: k, name: names.length ? pick(s, names) : OUT[z.b].name, cells: genExplo(s, k, z.z), items: {}, seen: {} });
    }
    drop();
    if (hard) { zones = zones.filter(function (z) { return z.lvl >= 8 || z.lvl <= 10; }); drop(); }
  }
  H.on('newGame', function (s) { placeRuins(s); });
  function ruinAt(s, z) { var d = dsr(s); for (var i = 0; i < d.ruins.length; i++) if (d.ruins[i].x === z.x && d.ruins[i].y === z.y) return i; return -1; }
  function exploRuin(s) { return s.desert.ruins[s.me.explo.r]; }
  function exploCell(s) { var e = s.me.explo; return exploRuin(s).cells[e.y][e.x]; }
  function cellId(e) { return e.y * EXPLO_W + e.x; }
  function exploDrop(s, it) { var e = s.me.explo, r = exploRuin(s), id = cellId(e); (r.items[id] = r.items[id] || []).push(it); }
  // l'oxygène s'écoule en temps réel (5 minutes, 7 min 30 pour le fouineur) ; now vient de l'interface (Date.now())
  function oxygen(s, now) {
    var e = s.me.explo;
    if (!e) return null;
    now = +now || e.t;
    e.oxy -= Math.max(0, now - e.t); e.t = now;
    if (e.oxy > 0) return null;
    // ExploActions.onUserFailsExplo : blessé(e), le sac reste dans la ruine
    var lost = s.me.bag.filter(function (it) { return !_.hasType(it.k, 'SoulLocked'); });
    lost.forEach(function (it) { exploDrop(s, it); });
    s.me.bag = s.me.bag.filter(function (it) { return lost.indexOf(it) >= 0 ? false : true; });
    s.me.wounded = true;
    s.me.explo = null;
    _.addLog(s, 'death', 'À court d\'oxygène, vous êtes ressorti(e) blessé(e) de la ruine en y abandonnant votre sac.');
    return no(TD('ExploOutOfOxygen') + (lost.length ? ' Vous avez laissé dans la ruine : ' + lost.map(function (it) { return iname(it.k); }).join(', ') + '.' : ''));
  }
  function canMoveExplo(s) { var e = s.me.explo; return e.oxy > 0 && (!exploCell(s).z || e.brave); }
  function exploPre(s, now) {
    if (!s.me.explo) return no(TD('ExploCantDoAction'));
    return oxygen(s, now);
  }
  function reveal(s) {
    var e = s.me.explo, r = exploRuin(s);
    r.seen[cellId(e)] = 1;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
      var x = e.x + d[0], y = e.y + d[1];
      if (x >= 0 && y >= 0 && x < EXPLO_W && y < EXPLO_H) r.seen[y * EXPLO_W + x] = r.seen[y * EXPLO_W + x] || 2;
    });
  }
  A.exploEnter = function (s, now) {
    var d = dsr(s), z = cur(s), ri = ruinAt(s, z);
    if (!outsideHere(s) || ri < 0) return no(TD('ExploNothing'));
    if (s.me.explo) return ok('');
    if (s.me.camp) return no(TD('ExploCantEnter') + ' ' + TD('ExploCantEnterCamping'));
    if (followers(s).length) return no(TD('ExploCantEnter') + ' ' + TD('ExploCantEnterInGroup'));
    if (H.outnumbered(s) && !s.me.bag.some(function (it) { return it.k === 'camoVest'; })) return no(TD('ExploCantEnter') + ' ' + H.T('LostControl'));
    if (s.me.terror || s.me.wounded) return no(TD('ExploCantEnter') + ' ' + (s.me.terror ? TD('ExploCantEnterTerrorized') : TD('ExploCantEnterWounded')));
    if (s.me.ruinDone[ri] === s.day) return no(TD('ExploAlreadyVisited'));
    if (s.me.pa <= 0) return no(TD('NoMoveLeft'));
    _.spendPA(s, 1);
    var oxy = OXYGEN * (s.me.job === 'collec' ? 1.5 : 1);
    if (mode(s).key === 'pande' || mode(s).hardcore) oxy = Math.floor(oxy * 0.7);
    s.me.explo = { r: ri, x: START_X, y: START_Y, room: false, oxy: oxy, t: +now || 0, brave: false };
    s.me.ruinDone[ri] = s.day;
    reveal(s);
    var r = d.ruins[ri];
    _.addLog(s, 'citizen', 'Vous êtes entré(e) dans <strong>' + esc(r.name) + '</strong>.');
    return ok('Vous pénétrez dans <strong>' + esc(r.name) + '</strong>. ' + [TD('ExploTitle_Bunker'), TD('ExploTitle_Hotel'), TD('ExploTitle_Hospital')][r.k] +
      ' Vous avez <strong>' + Math.round(oxy / 60000 * 10) / 10 + ' minutes</strong> d\'oxygène (temps réel).');
  };
  A.exploQuit = function (s, now) {
    var e = exploPre(s, now); if (e) return e;
    var ex = s.me.explo;
    if (ex.x !== START_X || ex.y !== START_Y) return no('La sortie est à l\'entrée de la ruine : retournez-y d\'abord.');
    s.me.explo = null;
    return ok('Vous ressortez à l\'air libre, dans le désert.');
  };
  A.exploMove = function (s, dx, dy, now) {
    var e = exploPre(s, now); if (e) return e;
    var ex = s.me.explo;
    if (!canMoveExplo(s)) return no(TD('ExploCantMoveZombie'));
    if (ex.room) return no('Sortez d\'abord de la pièce.');
    if (Math.abs(dx) + Math.abs(dy) !== 1) return no(TD('ExploCantDoAction'));
    var x = ex.x + dx, y = ex.y + dy, r = exploRuin(s);
    if (x < 0 || y < 0 || x >= EXPLO_W || y >= EXPLO_H || !r.cells[y][x].w) return no('Un mur vous barre la route.');
    ex.x = x; ex.y = y; ex.brave = false;
    reveal(s);
    var c = exploCell(s), msg = c.z ? '<strong>' + zz(c.z) + '</strong> vous barre' + (c.z > 1 ? 'nt' : '') + ' la route ! Tuez-les ou fuyez.' : '';
    if (c.room) msg += (msg ? ' ' : '') + 'Il y a une porte ici' + (c.room.locked ? ', <strong>verrouillée</strong>.' : '.');
    return ok(msg);
  };
  A.exploFlee = function (s, now) { // ExploActions.doFlee : coûte de l'oxygène, permet de passer
    var e = exploPre(s, now); if (e) return e;
    var cost = (mode(s).key === 'pande' || mode(s).hardcore ? 25 : 20) * 1000;
    if (!exploCell(s).z) return no(H.T('NoNeedToFlee'));
    if (s.me.explo.oxy < cost) return no(TD('ExploOutOfOxygen'));
    s.me.explo.oxy -= cost; s.me.explo.brave = true;
    return ok('Vous prenez votre courage à deux mains et vous vous faufilez entre les zombies (−' + cost / 1000 + ' s d\'oxygène).');
  };
  A.exploUnlock = function (s, now) {
    var e = exploPre(s, now); if (e) return e;
    if (!canMoveExplo(s)) return no(TD('ExploCantMoveZombie'));
    var room = exploCell(s).room;
    if (!room || !room.locked) return no(TD('ExploCantDoAction'));
    var key = KEYS[room.door];
    if (key) {
      var i = s.me.bag.findIndex(function (it) { return it.k === key && !it.br; });
      if (i < 0) return no('Pour ouvrir cette porte, il vous faudrait quelque chose ressemblant à : ' + iname(key) + '.');
      s.me.bag.splice(i, 1);
      room.locked = false;
      return ok('Vous avez réussi à déverrouiller la porte, mais ' + iname(key) + ', elle, semble fichue...');
    }
    room.locked = false;
    return ok('La porte s\'ouvre.');
  };
  A.exploBlankKey = function (s, now) { // empreinte de serrure du technicien
    var e = exploPre(s, now); if (e) return e;
    if (!canMoveExplo(s)) return no(TD('ExploCantMoveZombie'));
    if (s.me.job !== 'tech') return no(TD('ExploNotTechnician'));
    var room = exploCell(s).room, ex = s.me.explo, id = ex.r + ':' + cellId(ex);
    if (!room || !room.locked || !KEYS[room.door]) return no(TD('ExploCantDoAction'));
    s.me.prints = s.me.prints || {};
    if (s.me.prints[id]) return no(TD('ExploCantDoBlankKeyTwice'));
    var k = KEYS[room.door] + '_blank';
    if (!_.canCarry(s, k)) return no('Votre sac est plein.');
    s.me.prints[id] = 1; s.me.bag.push({ k: k });
    return ok('Vous prenez l\'empreinte de la serrure : ' + iname(k) + '. Un passage à l\'atelier en fera une clé.');
  };
  A.exploEnterRoom = function (s, now) {
    var e = exploPre(s, now); if (e) return e;
    if (!canMoveExplo(s)) return no(TD('ExploCantMoveZombie'));
    var room = exploCell(s).room;
    if (!room) return no(TD('ExploNoRoom'));
    if (s.me.explo.room) return no(TD('ExploAlreadyInRoom'));
    if (room.locked) return no(TD('ExploDoorLocked'));
    s.me.explo.room = true;
    return ok('Vous entrez dans la pièce.');
  };
  A.exploLeaveRoom = function (s, now) {
    var e = exploPre(s, now); if (e) return e;
    if (!s.me.explo.room) return no(TD('ExploCantDoAction'));
    s.me.explo.room = false;
    return ok('Vous retournez dans le couloir.');
  };
  A.exploSearch = function (s, now) {
    var e = exploPre(s, now); if (e) return e;
    var ex = s.me.explo, room = exploCell(s).room, id = ex.r + ':' + cellId(ex);
    if (!ex.room || !room) return no(TD('ExploNotInRoom'));
    s.me.roomSearched = s.me.roomSearched && s.me.roomSearched.d === s.day ? s.me.roomSearched : { d: s.day };
    if (s.me.roomSearched[id]) return no(TD('ExploCantGatherTooMuch'));
    s.me.roomSearched[id] = 1;
    var mod = (s.me.job === 'collec' ? C.GathererBonus : 0) - (s.me.drunk ? 20 : 0);
    if (!room.drops.length || rnd(s, 100) < 100 - C.ExplorationSearchChance - mod) return ok(H.T('NothingFound') + (s.me.drunk ? ' ' + TD('DrunkPenalty') : ''));
    var k = room.drops[rnd(s, room.drops.length)];
    room.drops.splice(room.drops.indexOf(k), 1);
    if (_.canCarry(s, k)) { s.me.bag.push({ k: k }); return ok(TD('ExploFindToolInRoom', { name: iname(k) })); }
    exploDrop(s, { k: k });
    return ok(TD('ExploFindToolInRoom', { name: iname(k) }) + ' ' + H.T('NoRoomDrop'));
  };
  A.exploTake = function (s, idx, now) {
    var e = exploPre(s, now); if (e) return e;
    var r = exploRuin(s), id = cellId(s.me.explo), l = r.items[id] || [], it = l[idx];
    if (!it) return no('Impossible.');
    if (!_.canCarry(s, it.k)) return no('Votre sac est plein.');
    l.splice(idx, 1); s.me.bag.push(it);
    return ok('Vous ramassez ' + iname(it.k) + '.');
  };
  A.exploDropItem = function (s, where, idx, now) { // appelé par le menu d'objet : (where, idx)
    var e = exploPre(s, now); if (e) return e;
    var it = where === 'bag' ? s.me.bag[idx] : null; if (!it) return no('Impossible.');
    s.me.bag.splice(idx, 1); exploDrop(s, it);
    return ok('Vous posez ' + iname(it.k) + ' par terre.');
  };
  A.exploTick = function (s, now) { var e = exploPre(s, now); return e || ok(''); };
  // dans une ruine, les armes frappent les zombies du couloir ; les autres actions du désert sont impossibles
  var EXPLO_FREE = { exploEnter: 1, exploQuit: 1, exploMove: 1, exploFlee: 1, exploUnlock: 1, exploBlankKey: 1, exploEnterRoom: 1, exploLeaveRoom: 1,
    exploSearch: 1, exploTake: 1, exploDropItem: 1, exploTick: 1, use: 1, heroKill: 1, heroLuck: 1, endDay: 1, tick: 1 };
  var CAMP_FREE = { campLeave: 1, endDay: 1, setTag: 1, tick: 1 };
  // temps réel (s.horloge) : l'horloge de la journée s'arrête dans une ruine, qui a son propre compte à rebours d'oxygène
  // (5 minutes réelles, non converties : converties, elles dureraient une seconde). Point de conception à trancher.
  H.on('clockFrozen', function (v, s) { return v || !!s.me.explo; });
  H.on('beforeAction', function (s, name, args) {
    var me = s.me;
    if (me.explo && !EXPLO_FREE[name]) return no(TD('ExploCantDoAction') + ' Vous êtes dans une ruine.');
    if (me.camp && me.out && !CAMP_FREE[name]) return no(TD('ForbiddenWhenCamping'));
    var z = s.me.out && cur(s);
    if ((name === 'explore' || name === 'dig') && isRuin(z)) return no('Cette ruine ne se fouille pas comme un bâtiment : entrez-y pour l\'explorer.');
    if (name === 'endDay' && !s.over) { // à minuit, les citoyens restés dehors sont perdus
      stranded(s).forEach(function (c) {
        if (c.stuck.follow && me.alive && !me.out) return;
        c.alive = false; c.cause = TD('DT_KilledOutside'); c.day = s.day; c.zombie = true;
        _.addLog(s, 'death', '<strong>' + esc(c.name) + '</strong> n\'est pas rentré(e) de l\'Outre-Monde.');
        c.stuck = null;
      });
    }
  });
  H.on('useItem', function (s, o) {
    if (!s.me.explo) return;
    var e = oxygen(s, null); if (e) return e;
    var d = o.d, act = d.action;
    if (!/^(combatHit|batGun|batGunUp|waterGun|laserGun|grenade|jerryGun|flash)$/.test(act || '')) {
      if (/^(drink|useWaterCan|eat|useDrug|randomDrug|alcohol|heal|open|openMulti|assemble|assembleOne|assembleIdenticals|smoke)$/.test(act || '')) return;
      return no(TD('ExploCantUSeObject', { name: iname(o.it.k) }));
    }
    var cell = exploCell(s);
    if (!cell.z) return no(H.T('NoZombie'));
    if (s.me.terror) return no('Vous êtes terrorisé(e), impossible de vous battre.');
    var p = d.power || 0, n;
    if (act === 'grenade' || act === 'flash') n = p + (d.random ? rnd(s, d.random + 1) : 0);
    else if (p < 1) n = rnd(s, 100) < p * 100 ? 1 : 0;
    else n = p;
    n = Math.min(cell.z, Math.floor(n));
    cell.z -= n; cell.kills = (cell.kills || 0) + n;
    var msg = n ? H.T('KilledZombies', { tool: iname(o.it.k), n: zz(n) }) : H.T('CantEvenKillOne');
    var rep = H.repOf(o.it.k);
    if (act === 'combatHit') { if (rnd(s, 100) < (d.broken || 0)) { if (rep && ITEM[rep[0]]) o.list[o.idx] = { k: rep[0] }; else o.it.br = 1; msg += ' ' + H.T('JustBroken'); } }
    else if (act === 'batGun' || act === 'batGunUp') { if (rnd(s, 100) < (d.loss || 0)) { if (rep && ITEM[rep[0]]) o.list[o.idx] = { k: rep[0] }; msg += ' ' + H.T('BatGunEmptied'); } }
    else { if (rep && ITEM[rep[0]]) o.list[o.idx] = { k: rep[0] }; else o.list.splice(o.idx, 1); }
    return ok(msg);
  });
  // plans trouvés dans les ruines : tirés dans la liste de chantiers propre à chaque ruine (ToolActions.doUnlockBuilding)
  H.on('useItem', function (s, o) {
    var m = /^(bunker|hotel|hospital)_bplan_([ure])$/.exec(o.it.k);
    if (!m) return;
    if (s.me.out) return no(TD('UsePlanInTown'));
    var kind = DD.explo.filter(function (e) { return e.kind === m[1]; })[0], letter = m[2];
    var known = function (k) { return BUILD[k] && (BUILD[k].drop === 'b' || s.town.unlocked[k]); };
    var pool = kind.plans.filter(function (k, i, a) {
      return a.indexOf(k) === i && BUILD[k] && BUILD[k].drop === letter && !known(k) && (!BUILD[k].parent || known(BUILD[k].parent));
    });
    o.list.splice(o.idx, 1);
    if (!pool.length) return ok(TD('NoBuildingLeft'));
    var b = BUILD[pick(s, pool)];
    s.town.unlocked[b.key] = 1;
    _.addLog(s, 'build', 'Nouveau plan de chantier : <strong>' + esc(b.name) + '</strong>.');
    return ok('Après examen du plan, vous découvrez qu\'il décrit précisément la construction de <strong>' + esc(b.name) + '</strong> ! Vous consignez ces informations sur le panneau des chantiers.' +
      (b.parent && BUILD[b.parent] ? ' Ce projet nécessite la construction préalable de : <strong>' + esc(BUILD[b.parent].name) + '</strong>.' : ''));
  });

  // ================================================================== déplacements, retour en ville, nouvelle journée
  H.on('afterAction', function (s, name, args, res) {
    var me = s.me;
    if (me.explo && res && /^(explo|hero|use)/.test(name)) me.explo.msg = res.msg ? { ok: res.ok, m: res.msg } : null;
    if (!res || !res.ok) return;
    if (name === 'move' && me.out) {
      var z = cur(s);
      if (me.job === 'eclair') z.scout = (z.scout || 0) + 1;
      followers(s).forEach(function (c) { c.stuck.x = z.x; c.stuck.y = z.y; });
      var here = strandedHere(s);
      if (here.length) res.msg += ' ' + here.map(function (c) { return '<strong>' + esc(c.name) + '</strong>'; }).join(', ') + ' vous appelle' + (here.length > 1 ? 'nt' : '') + ' à l\'aide !';
      if (isRuin(z)) res.msg += ' Une ruine se dresse ici : <strong>' + esc(s.desert.ruins[ruinAt(s, z)].name) + '</strong>.';
    }
    if ((name === 'enterTown' || name === 'heroPortal') && !me.out) {
      var f = followers(s);
      if (name === 'enterTown') f.forEach(function (c) { bringHome(s, c, 'sous votre escorte'); });
      if (f.length && name === 'enterTown') res.msg += ' ' + f.map(function (c) { return '<strong>' + esc(c.name) + '</strong>'; }).join(', ') + ' rentre' + (f.length > 1 ? 'nt' : '') + ' avec vous, sain' + (f.length > 1 ? 's' : '') + ' et sauf' + (f.length > 1 ? 's' : '') + ' !';
    }
  });
  H.on('newDay', function (s, news) {
    var d = dsr(s);
    if (!d.ruinsPlaced) placeRuins(s);
    s.me.camp = null;
    s.map.z.forEach(function (z) { if (z.cdef) z.cdef = Math.max(0, z.cdef - C.CampLoss); }); // la nuit abîme les planques
    // zombies quotidiens des ruines (Cron, ExplorationDailyZombieGrow), à partir du jour 3
    if (s.day > 2) d.ruins.forEach(function (r) {
      var count = C.ExplorationDailyZombieGrow, cells = [], max = 100;
      r.cells.forEach(function (row) { row.forEach(function (c) { if (c.w && (c.z || 0) + (c.kills || 0) < 4) cells.push(c); }); });
      while (count > 0 && cells.length && --max > 0) {
        var c = cells.splice(rnd(s, cells.length), 1)[0], sp = rnd(s, count - 1) + 1;
        c.z = (c.z || 0) + sp; count -= sp;
      }
    });
    spawnStranded(s, news);
  });

  H.desert = {
    TD: TD, campChance: campChance, zoneCampDef: zoneCampDef, campAllowed: campAllowed, TAGS: TAGS, scoutEstimate: scoutEstimate,
    neighbours: neighbours, stranded: stranded, strandedHere: strandedHere, followers: followers, isHero: isHero, heroItems: heroItems,
    ruinAt: ruinAt, isRuin: isRuin, exploCell: exploCell, exploRuin: exploRuin, canMoveExplo: canMoveExplo, cellId: cellId, oxygen: oxygen,
    dist: dist, dsr: dsr, KEYS: KEYS, EXPLO_W: EXPLO_W, EXPLO_H: EXPLO_H, START_X: START_X, START_Y: START_Y
  };
})(typeof window !== 'undefined' ? window : globalThis);
