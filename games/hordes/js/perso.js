/*
 * Hordes solo : règles du personnage (module chargé entre engine.js et ui.js).
 *
 * Portage de src/handler/ToolActions.hx (effets d'objets), src/db/User.hx (états de santé, blessures, goules,
 * améliorations de héros), src/Cron.hx (morts et changements d'état à minuit), src/handler/UserActions.hx
 * (dévorer, infirmerie, pouvoirs héroïques), src/handler/CityActions.hx, HomeActions.hx et OutsideActions.hx
 * (chaman). Les textes viennent de xml/fr/locale.xml (js/perso-textes.js, généré par tools/hordes_perso_textes.py).
 *
 * Champs ajoutés à s.me : wound (bras, main…), infected, addict, clean, hungover, convalescent, immune, ghoul,
 * ghoulHunger, ghoulSeen, magic, trance, homeCap, homeDefBonus, locks (actions « une fois par jour »), heroUp,
 * heroDays, shamanPA. L'élection du chaman (thread social) met s.me.shaman = true.
 */
(function (root) {
  'use strict';
  var H = root.Hordes, D = H.D, C = D.const, ITEM = H.ITEM, BUILD = H.BUILD, OUT = H.OUT, _ = H._;
  var rnd = _.rnd, pick = _.pick, ok = _.ok, no = _.no, iname = _.iname, esc = H.esc;

  // ------------------------------------------------------------------ constantes d'origine (xml/fr/const.xml, tools.xml)
  var K = {
    PetConversion: 2, CoffeeRegen: 4, TastyDrugBonus: 2, TeddyBearChance: 30, PA_Repair: 1, WoundedLegFallProba: 15,
    GhoulMaxHunger: 40, GhoulMidnightHunger: 25, GFoodBasic: -15, GFoodQuality: -30, GFoodCadaver: -10, GFoodDevour: -50,
    ShamanDailyActions: 5, ShamanHealCost: 2, ShamanPotionCost: 1, ShamanRainDanceCost: 3, ShamanRainChance: 75, ShamanRainWell: 5,
    ShamanSoulCurativeChance: 65, ShamanSoulCurativeRisk: 5, ShamanMagicPotionChance: 98, HunterSearchChance: 0
  };
  // attribut ghoulProba de tools.xml (risque de devenir goule en mangeant)
  var GHOUL_PROBA = { huMeat: 5, bone_meat: 3, fruit: 4, oldCadaver: 90, useless_drink: 8 };
  // ordre de l'énumération WoundType (Common.hx)
  var WOUNDS = ['arm', 'hand', 'foot', 'leg', 'eye', 'head'];
  var WOUND_TX = { arm: 'W_Arm', hand: 'W_Hand', foot: 'W_Foot', leg: 'W_Leg', eye: 'W_Eye', head: 'W_Head' };
  // améliorations de héros (xml/fr/heroUpgrades.xml) dont l'effet existe en solo ; d = jours de héros cumulés
  var HERO_UP = [
    { k: 'chest1', d: 45, name: 'Grand coffre', desc: 'Vous gagnez un emplacement de coffre, dans votre maison.' },
    { k: 'drugclean', d: 61, name: 'Corps sain', desc: 'Lorsque vous êtes dans l\'état "Clair(e)" (c\'est à dire, lorsque vous ne consommez pas de drogue), vous bénéficiez d\'un bonus de +1 point de contrôle permanent en extérieur.' },
    { k: 'tool', d: 91, name: 'Débrouillardise', desc: 'Vous commencez toutes vos villes avec un objet utile aléatoire.' },
    { k: 'chest2', d: 105, name: 'Double fond', desc: 'Vous gagnez un autre emplacement de coffre.' },
    { k: 'bag', d: 135, name: 'Poches bien rangées', desc: 'Vous disposez d\'une place de plus dans votre sac à dos.' },
    { k: 'powerActAgain', d: 151, name: 'Second souffle', desc: 'Vous disposez maintenant d\'un puissant pouvoir de héros qui vous permet de régénérer à 6 PA et de retirer l\'état de Fatigue.' },
    { k: 'food', d: 165, name: 'Prévoyant', desc: 'Vous commencez toutes vos villes avec une ration supplémentaire de nourriture.' },
    { k: 'control', d: 181, name: 'Armoire à glace', desc: 'Votre grande expérience de l\'Outre-Monde vous permet de bénéficier à tout moment d\'un point de contrôle supplémentaire en extérieur.' },
    { k: 'powerTrance', d: 211, name: 'Vaincre la mort', desc: 'Lorsque vous l\'activez, ce nouveau pouvoir de héros permet de ne pas subir les effets de la Soif, de l\'Infection (transformation en goule comprise) et de l\'Addiction lors de l\'attaque suivante. Ce pouvoir n\'est valable qu\'une seule nuit.' },
    { k: 'disinfect', d: 361, name: 'Camé prévoyant', desc: 'Vous démarrez toutes vos villes avec une dose de Paracétoïde dans votre coffre.' },
    { k: 'architect', d: 721, name: 'Architecte', desc: 'Vous commencez chaque ville avec un plan de bâtiment.' },
    { k: 'guardian', d: 1000, name: 'Veilleur Pro', desc: 'Vous réduisez votre fatigue lors des veilles successives.' }
  ];
  var HERO_STORE = 'kotiontwin:hordes:heroDays';

  // ------------------------------------------------------------------ textes
  var TXT = root.HORDES_PERSO_TEXTES || {};
  function TX(id, p) {
    var t = H.fmt(TXT[id] || D.texts[id] || id);
    if (p) Object.keys(p).forEach(function (k) { t = t.split('::' + k + '::').join(p[k]); });
    return t;
  }
  function mode(s) { return H.mode ? H.mode(s) : { key: 'rne', far: false, hardcore: false }; }

  // ------------------------------------------------------------------ états (User.hx)
  function maxPA(s) { return _.maxPA(s); }
  function paMaxed(s) { return s.me.pa >= maxPA(s); }
  function tired(s) { return s.me.pa <= 0; }
  function addPa(s, n, capped) { // User.addPa
    s.me.pa += n;
    if (capped && s.me.pa > maxPA(s)) s.me.pa = maxPA(s);
    if (s.me.pa > 30) s.me.pa = 30;
  }
  function hero(s) { return s.me.job !== 'basic'; }
  function hasUp(s, k) { return hero(s) && (s.me.heroUp || []).indexOf(k) >= 0; }
  function raiseAddiction(s) { // renvoie true si le joueur vient de devenir dépendant
    var me = s.me, was = !!me.addict;
    me.clean = false;
    if (me.drugged) me.addict = true; else me.drugged = true;
    return me.addict && !was;
  }
  function infect(s) {
    var me = s.me;
    if (me.ghoul || me.immune || me.infected) return false;
    me.infected = true;
    return true;
  }
  function terrorize(s) {
    if (s.me.terror || s.me.bag.some(function (it) { return it.k === 'lilbook'; })) return false;
    s.me.terror = true; return true;
  }
  function wound(s, type) {
    var me = s.me;
    if (me.wounded) return false;
    me.wounded = true; me.wound = type || WOUNDS[rnd(s, WOUNDS.length)];
    return true;
  }
  function hasWound(s, w) { return s.me.wounded && s.me.wound === w; }
  function heal(s) {
    var me = s.me;
    if (!me.wounded || me.convalescent) return false;
    me.wounded = false; me.wound = null; me.convalescent = true;
    return true;
  }
  function drinkWater(s) { // User.drink, pour les effets qui font boire hors du moteur
    var me = s.me;
    me.steps = 0;
    if (me.ghoul) { wound(s, 'head'); return; }
    if (me.thirst >= 2) { me.thirst = 1; return; }
    if (!me.drank) { if (!paMaxed(s)) me.pa = Math.max(me.pa, maxPA(s)); me.drank = true; }
    me.thirst = 0;
  }
  function changeHunger(s, delta) { s.me.ghoulHunger = Math.min(100, Math.max(0, (s.me.ghoulHunger || 0) + delta)); }
  function makeGhoul(s) { // User.makeGhoul
    var me = s.me, m = mode(s);
    me.ghoul = true; me.infected = false; me.thirst = 0; me.wounded = false; me.wound = null;
    me.ghoulHunger = Math.floor((m.hardcore ? 0.5 : m.far ? 0.3 : 0) * K.GhoulMaxHunger);
    _.addLog(s, 'death', 'Vous êtes devenu(e) une <strong>goule</strong>.');
  }
  function cancelGhoul(s) {
    if (!s.me.ghoul) return false;
    s.me.ghoul = false; s.me.ghoulHunger = 0; return true;
  }

  // ------------------------------------------------------------------ inventaire
  function inv(s) { return s.me.out ? [s.me.bag] : [s.me.bag, s.me.chest]; }
  function findKey(s, k) { return _.findMine(s, function (x) { return x === k; }); }
  function take(f) { f.list.splice(f.i, 1); }
  function removeIt(c) { var i = c.list.indexOf(c.it); if (i >= 0) c.list.splice(i, 1); }
  function replaceIt(c, k) { var i = c.list.indexOf(c.it); if (i >= 0) c.list[i] = { k: k }; else c.list.push({ k: k }); }
  function lose(c) { if (c.d.loss == null || rnd(c.s, 100) < c.d.loss) { removeIt(c); return true; } return false; }
  function repOf(k) { return H.repOf(k); }
  function partsMissing(s, d) {
    var parts = (d.parts || []).map(function (p) { return p.trim(); }).filter(function (p) { return ITEM[p]; });
    var miss = parts.filter(function (p) { return !findKey(s, p); });
    return { parts: parts, miss: miss };
  }
  function lock(s, a) { s.me.locks = s.me.locks || {}; s.me.locks[a] = 1; }
  function locked(s, a) { return !!(s.me.locks && s.me.locks[a]); }

  // ------------------------------------------------------------------ effets d'objets (ToolActions.hx)
  var USE = {};
  USE.coffee = function (s, c) { // doCoffee
    if (!tired(s) && paMaxed(s)) return no(TX('Useless'));
    addPa(s, K.CoffeeRegen, true); removeIt(c);
    return ok(TX('DrunkCoffee'));
  };
  USE.makeCoffee = function (s, c) { // doMakeCoffee
    var p = partsMissing(s, c.d);
    if (p.miss.length) return no(TX('NotAllRequired', { list: p.parts.map(iname).join(', ') }));
    p.parts.forEach(function (k) { take(findKey(s, k)); });
    _.giveItem(s, 'coffee');
    return ok(TX('MadeCoffee', { name: iname('coffee'), list: p.parts.map(iname).join(', ') }));
  };
  USE.alcohol = function (s, c) { // doAlcohol
    if (!tired(s) && paMaxed(s)) return no(TX('Useless'));
    if (s.me.drunk || s.me.hungover) return no(TX('UselessAlcohol'));
    s.me.drunk = true; s.me.pa = Math.max(s.me.pa, maxPA(s));
    if (c.it.k === 'hmbrew') addPa(s, 2, true);
    removeIt(c);
    return ok(TX('DrunkAlcohol'));
  };
  USE.cider = function (s, c) { // doCider
    if (!tired(s) && paMaxed(s)) return no(TX('Useless'));
    if (!s.me.drunk) { s.me.drunk = true; s.me.pa = Math.max(s.me.pa, maxPA(s)); }
    addPa(s, 7, true); removeIt(c);
    return ok(TX('DrunkAlcohol'));
  };
  USE.useDrug = function (s, c) { // doUseDrug
    var me = s.me, d = c.d, msg = [];
    if (!me.addict && paMaxed(s)) return no(TX('Useless'));
    var tasty = H.hasType(c.it.k, 'Tasty');
    msg.push(tasty ? TX('UsedTastyDrug') : TX('UsedDrug'));
    if (H.hasType(c.it.k, 'Scary') && rnd(s, 100) < (d.power || 0) && terrorize(s)) msg.push(TX('Terrorized'));
    if (H.hasType(c.it.k, 'Toxic') && rnd(s, 100) < (d.power || 0) && !me.ghoul && infect(s)) msg.push(TX('Intoxicated'));
    me.pa = maxPA(s) + (tasty ? K.TastyDrugBonus : 0);
    if (raiseAddiction(s)) msg.push(TX('Addicted'));
    lose(c);
    return ok(msg.join(' '));
  };
  USE.randomDrug = function (s, c) { // doRandomDrug
    var me = s.me, was = !!me.addict, msg, n = rnd(s, 5);
    if (n <= 1) { me.pa = maxPA(s); raiseAddiction(s); msg = TX('UsedDrug'); }
    else if (n === 2) { terrorize(s); raiseAddiction(s); msg = TX('RandDrugTerror', { tool: iname(c.it.k) }); }
    else if (n === 3) { me.addict = true; was = true; me.pa = maxPA(s) + C.TastyBonus; raiseAddiction(s); msg = TX('RandDrugPowerful', { tool: iname(c.it.k) }); }
    else msg = TX('RandDrugNothing', { tool: iname(c.it.k) });
    if (me.addict && !was) msg += ' ' + TX('Addicted');
    removeIt(c);
    return ok(msg);
  };
  USE.calm = function (s, c) { // doCalm
    var msg = s.me.terror ? TX('CalmedDown') : TX('UselessDrug', { tool: iname(c.it.k) });
    s.me.terror = false;
    if (raiseAddiction(s)) msg += ' ' + TX('Addicted');
    removeIt(c);
    return ok(msg);
  };
  USE.useWaterDrug = function (s, c) { // doUseWaterDrug
    var me = s.me, msg = me.thirst ? TX('UsedWaterDrug') : TX('UselessDrug', { tool: iname(c.it.k) });
    me.thirst = me.thirst >= 2 ? 1 : 0;
    if (raiseAddiction(s)) msg += ' ' + TX('Addicted');
    removeIt(c);
    return ok(msg);
  };
  USE.disinfect = function (s, c) { // doDisinfect
    var me = s.me, msg = me.infected ? TX('Disinfected', { tool: iname(c.it.k) }) : TX('UselessDrug', { tool: iname(c.it.k) });
    me.infected = false; me.immune = true; msg += ' ' + TX('Immune');
    if (raiseAddiction(s)) msg += ' ' + TX('Addicted');
    removeIt(c);
    return ok(msg);
  };
  USE.poison = function (s, c) { // doPoison
    if (c.it.k === 'cyanure' && s.day <= 1) return no(TX('TooEarlyToUse', { n: 2 }));
    removeIt(c);
    _.killMe(s, c.it.k === 'cyanure' ? TX('DT_Cyanure') : TX('DT_Poison'));
    return Object.assign(ok('Vous êtes mort(e).'), { dead: true });
  };
  USE.infect = function (s, c) { // doInfect
    if (s.me.ghoul) return no(TX('Forbidden'));
    infect(s); removeIt(c);
    return ok(TX('Infected', { tool: iname(c.it.k) }));
  };
  USE.terror = function (s) { terrorize(s); return ok(TX('Terrorized')); };
  USE.hug = function (s, c) { // doHug
    if (!s.me.terror) return no(TX('Useless'));
    if (rnd(s, 100) <= K.TeddyBearChance) { s.me.terror = false; return ok(TX('Hugged', { tool: iname(c.it.k) })); }
    return ok(TX('HuggedFailed', { tool: iname(c.it.k) }));
  };
  USE.vibro = function (s, c) { // doVibro
    if (!s.me.terror) return no(TX('Useless'));
    s.me.terror = false; replaceIt(c, repOf(c.it.k)[0]);
    return ok(TX('UsedVibro'));
  };
  USE.roll = function (s) { // doRoll
    if (s.me.pa > maxPA(s)) return no(TX('Useless'));
    var a = [1 + rnd(s, 6), 1 + rnd(s, 6), 1 + rnd(s, 6)], msg = TX('Rolled', { a: a[0], b: a[1], c: a[2] });
    if (a[0] === a[1] && a[1] === a[2]) { msg += ' ' + TX('RolledTriple'); addPa(s, 1); }
    else if (a[0] === a[1] || a[1] === a[2] || a[0] === a[2]) msg += ' ' + TX('RolledDouble');
    else {
      a.sort(function (x, y) { return x - y; });
      if (a[0] === 1 && a[1] === 2 && a[2] === 4) { msg += ' ' + TX('Rolled421'); addPa(s, 1); }
      if (a[0] === a[1] - 1 && a[1] === a[2] - 1) { msg += ' ' + TX('RolledSuite'); addPa(s, 1); }
    }
    return ok(msg);
  };
  var CARD_TYPES = ['As', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix', 'Valet', 'Dame', 'Roi'];
  var CARD_COLORS = ['Cœur', 'Carreau', 'Trèfle', 'Pique'];
  USE.drawCard = function (s) { // doDrawCard (tools.Utils.drawCard : 52 cartes)
    if (s.me.pa > maxPA(s)) return no(TX('Useless'));
    var special = rnd(s, 56);
    if (special === 0) { addPa(s, 1); return ok(TX('DrawRuleCard')); }
    if (special === 1) { terrorize(s); return ok(TX('DrawDoomedCard')); }
    var type = rnd(s, 13), col = rnd(s, 4), msg = TX('DrawCard', { type: CARD_TYPES[type], color: CARD_COLORS[col] });
    if (type === 0) { msg += ' ' + TX('NiceCard'); addPa(s, 1); }
    if (type === 11 && col === 0) { msg += ' ' + TX('LoveCard'); addPa(s, 1); }
    return ok(msg);
  };
  USE.heal = function (s, c) { // doHeal
    if (!s.me.wounded) return no(TX('NotWounded'));
    if (s.me.convalescent) return no(TX('Convalescent'));
    heal(s); lose(c);
    return ok(TX('Healed'));
  };
  USE.violentRegen = function (s, c) { // doViolentRegen
    if (paMaxed(s)) return no(TX('Useless'));
    if (s.me.wounded) return no(TX('CantDoWhenWounded'));
    wound(s); s.me.pa = Math.max(s.me.pa, maxPA(s)); replaceIt(c, repOf(c.it.k)[0]);
    return ok(TX('ViolentRegen') + ' ' + woundLine(s));
  };
  USE.pet = function (s, c) { // doPet
    var d = c.d;
    if (s.me.out) {
      if (!c.outside || !H.curZone(s).z) return no(TX('NoZombie'));
      var r = _.killZombies(s, d.power || 1, c.it.k);
      if (rnd(s, 100) < (d.loss || 0)) { removeIt(c); return ok(r + ' ' + TX('PetGrenade', { pet: iname(c.it.k) })); }
      return ok(r + ' ' + TX('PetSurvived'));
    }
    if (!s.town.built.butcher) return no(TX('NeedButcher'));
    var n = K.PetConversion + (d.heavy ? 2 : 0), rep = repOf(c.it.k)[0];
    removeIt(c);
    for (var i = 0; i < n; i++) s.me.chest.push({ k: rep });
    return ok(TX('NoMorePet', { name: iname(c.it.k), n: n, rep: iname(rep) }));
  };
  USE.angrycat = function (s, c) { // doAngryCat
    if (!s.me.out) return USE.pet(s, c);
    if (rnd(s, 100) < 70) {
      if (!c.outside || !H.curZone(s).z) return no(TX('NoZombie'));
      _.killZombies(s, H.curZone(s).z, c.it.k); removeIt(c);
      return ok(TX('LittleCatCleanedArea'));
    }
    wound(s); removeIt(c);
    return ok(TX('LittleCatWound') + ' ' + woundLine(s));
  };
  USE.playGolf = function (s, c) { // doPlayGolf : il faut une tête de zombie comme balle
    if (!c.outside || !H.curZone(s).z) return no(TX('NoZombie'));
    var ball = _.findMine(s, function (k) { return H.hasType(k, 'ZombiePart'); });
    if (!ball) return no(TX('Need', { t: iname('z_head') }));
    if (rnd(s, 100) < (c.d.loss || 0)) take(ball);
    return ok(_.killZombies(s, c.d.power || 1, c.it.k));
  };
  USE.upgradeChest = function (s, c) { // doUpgradeChest
    var n = Math.ceil(c.d.power || 1);
    s.me.homeCap = (s.me.homeCap || 0) + n; removeIt(c);
    return ok(TX('ChestUpgraded', { t: iname(c.it.k), n: n }));
  };
  USE.upgradeDef = function (s, c) { // doUpgradeDef
    var n = Math.ceil(c.d.power || 1);
    s.me.homeDefBonus = (s.me.homeDefBonus || 0) + n; removeIt(c);
    return ok(TX('DefUpgraded', { t: iname(c.it.k), n: n }));
  };
  USE['switch'] = function (s, c) { // doSwitch : objets à allumer, éteindre, réactiver
    var k = c.it.k, to = repOf(k) && repOf(k)[0];
    if (!to || !ITEM[to]) return no(TX('ImpossibleAction'));
    if (k === 'camoVest_off' && s.me.out && H.zoneLost(s)) return no(TX('CantHideNow'));
    var p = partsMissing(s, c.d);
    if (p.miss.length) return no(TX('NotAllRequired', { list: p.parts.map(iname).join(', ') }));
    var msg = k === 'camoVest_off' ? TX('Hidden') : k === 'suit_dirt' ? TX('CleanedUp', { tool: iname(k) }) : TX('Transformed', { old: iname(k), tool: iname(to) });
    replaceIt(c, to);
    return ok(msg);
  };
  USE.radius = function (s, c) { // doRadius : révèle les 8 zones voisines
    var z = H.curZone(s);
    s.map.z.forEach(function (o) { if (_.zoneLevel(z.x, z.y, o.x, o.y) === 1) { o.seen = s.day; o.seenZ = o.z; } });
    var msg = TX('ZoneEnlightened');
    if (rnd(s, 100) < (c.d.loss || 0)) {
      var rep = repOf(c.it.k);
      if (rep && ITEM[rep[0]]) { msg += ' ' + TX('EnlighterDepleted'); replaceIt(c, rep[0]); } else removeIt(c);
    }
    return ok(msg);
  };
  USE.flare = function (s, c) { // doFlare : révèle une zone lointaine inconnue
    var zones = s.map.z.filter(function (z) { return z.lvl >= 3 && z.seen < 0; });
    removeIt(c);
    if (!zones.length) return ok(TX('Useless'));
    var z = zones[rnd(s, Math.max(1, zones.length - 1))];
    z.seen = s.day; z.seenZ = z.z;
    var x = z.x - s.map.cx, y = s.map.cy - z.y;
    return ok(z.b != null ? TX('ZoneFlaredBuilding', { building: esc(OUT[z.b].name), x: x, y: y }) : TX('ZoneFlared', { x: x, y: y }));
  };
  USE.dig = function (s, c) { // doDig
    var z = H.curZone(s);
    if (!c.outside || !_.isBuilding(z) || !z.dig) return no(TX('Useless'));
    var n = Math.round(c.d.power || 1) + (c.d.random ? rnd(s, c.d.random + 1) : 0);
    z.dig = Math.max(0, z.dig - n); removeIt(c);
    if (!z.dig) return ok(_.T('BuildingExtracted', { building: esc(OUT[z.b].name) }));
    return ok(n > 1 ? TX('UsedDiggerMany', { tool: iname(c.it.k), n: n }) : TX('UsedDigger', { tool: iname(c.it.k) }));
  };
  USE.smokeBomb = function (s, c) { // doSmokeBomb (n'efface que le registre de la zone)
    if (!c.outside) return no(TX('ForbiddenAtDoors'));
    removeIt(c);
    return ok(TX('UsedSmokeBomb'));
  };
  USE.openSafe = function (s, c) { // doOpenSafe
    var e = _.needPA(s, 1); if (e) return e;
    _.spendPA(s, 1);
    if (rnd(s, 100) < (c.d.broken || 0)) {
      var rep = pick(s, repOf(c.it.k)).trim();
      replaceIt(c, rep);
      return ok(TX('FoundSafeCode', { code: 1000 + rnd(s, 8999), tool: iname(rep) }) + ' ' + TX('UsedPA', { n: 1 }));
    }
    return ok(TX('CantFindSafeCode'));
  };
  USE.guitar = function (s, c) { // doPlayGuitar : une fois par jour pour toute la ville
    if (s.me.out) return no(TX('TownLimited'));
    if (s.town.guitar === s.day) return no(TX('GuitarAlreadyUsed'));
    var me = s.me, gain = me.drugged || me.drunk || me.addict ? 2 : 1, room = maxPA(s) - me.pa, total = 0;
    if (room > 0) { gain = Math.min(gain, room); addPa(s, gain, true); total += gain; }
    // les citoyens en ville profitent aussi du concert (leurs PA ne sont pas suivis : 1 PA chacun)
    total += s.citizens.filter(function (x) { return x.alive; }).length;
    s.town.guitar = s.day;
    return ok(TX('GuitarGaveCitizenEnergy', { pa: total }));
  };
  USE.cancelGhoul = function (s, c) { // doCancelGhoul
    if (!cancelGhoul(s)) return no(TX('CantVaccineNoGhoul'));
    removeIt(c);
    return ok(TX('GetVaccinatedFromGhoul'));
  };
  USE.magic = function (s, c) { // doMagicProtection (potion chamanique)
    var msg = '';
    if (!s.me.magic) s.me.magic = rnd(s, 100) <= K.ShamanMagicPotionChance; else msg = TX('ShamanMagicPotionAlreadyProtected') + ' ';
    drinkWater(s); removeIt(c);
    return ok(msg + TX('ShamanMagicPotionDrink'));
  };
  USE.purifySoul = function (s, c) { // doPurifySoul
    if (s.me.out) return no(TX('TownLimited'));
    if (!s.town.built.spa4souls) return no(TX('BuildingRequired', { building: '<strong>' + esc(BUILD.spa4souls.name) + '</strong>' }));
    removeIt(c); syncSouls(s);
    return ok(TX('PurifiedSoul'));
  };
  USE.huntRegen = function () { return no('Choisissez : <strong>trouver à boire</strong> ou <strong>trouver à manger</strong>.'); };
  USE.tamedPet = function () { return no('Choisissez où votre bichon doit ramener votre sac : <strong>coffre</strong> ou <strong>banque</strong>.'); };
  USE.repair = function () { return no('Choisissez l\'objet cassé à réparer (cliquez sur l\'objet cassé dans votre sac ou votre coffre).'); };

  // manger, boire : on reprend les actions du moteur pour y ajouter goules et infection (doEat, doDrink)
  USE.eat = function (s, c) {
    var me = s.me, k = c.it.k, human = H.hasType(k, 'HumanMeat');
    if (me.ghoul && human && (me.ghoulHunger || 0) > 0) { // la goule mange de la viande humaine
      removeIt(c); var rp = repOf(k); if (rp && ITEM[rp[0]]) c.list.push({ k: rp[0] });
      changeHunger(s, k === 'oldCadaver' ? K.GFoodQuality : K.GFoodBasic);
      if (!me.ate) { me.ate = true; me.pa = Math.max(me.pa, maxPA(s)); }
      return ok(TX('HumanFood', { food: iname(k) }));
    }
    return undefined; // le moteur s'en charge, la suite est dans afterUse
  };
  USE.drink = function (s, c) {
    if (!s.me.ghoul) return undefined;
    removeIt(c); var rep = repOf(c.it.k); if (rep && ITEM[rep[0]]) c.list.push({ k: rep[0] });
    wound(s, 'head');
    return ok(TX('GhoulWaterWound'));
  };
  USE.useWaterCan = USE.drink;

  // actions bloquées par une blessure à la main (handCheck)
  var HAND = { combatHit: 1, repair: 1, dig: 1, cancelGhoul: 1 };

  H.on('useItem', function (s, c) {
    var me = s.me, d = c.d, a = d.action;
    c.s = s;
    if (d.hero && !hero(s)) return no(TX('HeroOnly'));
    if (d.limit === 'outer' && !me.out) return no(TX('OuterLimited'));
    if (d.limit === 'town' && me.out) return no(TX('TownLimited'));
    if (me.out && me.terror && !H.hasType(c.it.k, 'Drug') && H.curZone(s).z > 0 && !H.isCity(s, H.curZone(s))) return no(TX('CantActInTerror'));
    if (HAND[a] && hasWound(s, 'hand')) return no(TX('WoundedItemBlocked', { tool: iname(c.it.k) }));
    if (d.lock === 'day' && locked(s, a)) return no(TX('AlreadyDone'));
    s._persoUse = { k: c.it.k, a: a, lock: d.lock === 'day' };
    var f = USE[a];
    if (f) { var r = f(s, c); if (r && r.ok && d.lock === 'day') lock(s, a); return r; }
  });
  // suites des actions du moteur : infection, goules, verrou « une fois par jour »
  H.on('afterAction', function (s, name, args, res) {
    var u = s._persoUse; s._persoUse = null;
    if (name !== 'use' || !u || !res || !res.ok) return;
    if (u.lock) lock(s, u.a);
    var me = s.me;
    if (u.a === 'eat') {
      var gp = GHOUL_PROBA[u.k] || 0;
      if (!me.ghoul && !me.immune && gp > 0 && !me.trance) {
        gp += mode(s).hardcore ? 3 : 0;
        if (rnd(s, 100) < gp) { makeGhoul(s); changeHunger(s, K.GFoodQuality); res.msg += ' <strong>Vous sentez une faim nouvelle, terrible, monter en vous : vous êtes devenu(e) une goule !</strong>'; return; }
      }
      if (!me.ghoul && H.hasType(u.k, 'Toxic') && rnd(s, 100) < ((ITEM[u.k] || {}).power || 0) && infect(s)) res.msg += ' ' + TX('Intoxicated');
      else if (H.hasType(u.k, 'HumanMeat')) res.msg += ' ' + TX('DisgustingFood');
    }
    if (u.a === 'smoke' && me.terror === false) { /* la cigarette calme : rien de plus */ }
  });

  // ------------------------------------------------------------------ actions avec un choix (ermite, apprivoiseur, réparation)
  var A = H.A;
  A.huntRegen = function (s, where, idx, wanted) { // doHuntRegen (ermite)
    var me = s.me, it = me.bag[idx];
    if (typeof where === 'string' && where !== 'bag') it = null;
    if (!it || it.k !== 'hunter_tool') return no(TX('ImpossibleAction'));
    if (!me.out) return no(TX('OuterLimited'));
    if (locked(s, 'huntRegen')) return no(TX('AlreadyDone'));
    var x = me.x - s.map.cx, y = s.map.cy - me.y;
    if (Math.sqrt(x * x + y * y) < 3) return no(TX('NeedToBeFar', { n: 3 }));
    var p = s.day < 5 ? 100 : s.day < 10 ? 85 : s.day < 13 ? 80 : s.day < 15 ? 70 : s.day < 20 ? 60 : 50;
    if (wanted === 'water') {
      if (!me.thirst && paMaxed(s)) return no(TX('Useless'));
    } else {
      if (me.ate) return no(TX('AlreadyEaten'));
      if (paMaxed(s)) return no(TX('Useless'));
    }
    lock(s, 'huntRegen');
    if (rnd(s, 100) >= p) return ok(TX('HunterBookFailed'));
    if (wanted === 'water') {
      var msg = me.ghoul ? TX('GhoulWaterWound') : TX('HuntedWater') + (!me.drank ? ' ' + (me.thirst >= 2 ? TX('HunterRegenDehydrated') : TX('HunterRegen')) : '');
      drinkWater(s);
      return ok(msg);
    }
    me.ate = true; me.pa = Math.max(me.pa, maxPA(s));
    return ok(TX('HuntedFood') + ' ' + TX('HunterRegen'));
  };
  A.tamedPet = function (s, where, idx, target) { // doTamedPet (apprivoiseur)
    var me = s.me, pet = me.bag[idx], name = 'Votre bichon';
    if (!pet || !/^tamed_pet(_drug)?$/.test(pet.k)) return no(TX('ImpossibleAction'));
    if (!me.out) return no(TX('OuterLimited'));
    if (target === 'drug') {
      if (pet.k !== 'tamed_pet') return no(TX('ImpossibleAction'));
      var drug = _.findMine(s, function (k) { return k === 'steroid'; });
      if (!drug) return no(TX('Need', { t: iname('steroid') }));
      take(drug); me.bag[me.bag.indexOf(pet)] = { k: 'tamed_pet_drug' };
      return ok(TX('TamedPetDrug', { pet: name, drug: iname('steroid') }));
    }
    var load = me.bag.filter(function (it) { return it !== pet && !H.hasType(it.k, 'SoulLocked'); });
    if (!load.length) return no(TX('TamedPetNothing', { pet: name }));
    if (s.town.door !== 'open') return no(TX('TamedPetDoorClosed', { pet: name }));
    if (pet.k === 'tamed_pet' && load.some(function (it) { return ITEM[it.k] && ITEM[it.k].heavy; })) return no(TX('TamedPetCantPickUpHeavy', { pet: name }));
    var msg;
    if (target === 'chest') {
      var room = H.chestCapacity(s) - me.chest.length;
      if (room < load.length) return no(TX('NoRoomInTrunkWithCount', { n: load.length, max: Math.max(0, room) }));
      load.forEach(function (it) { me.bag.splice(me.bag.indexOf(it), 1); me.chest.push(it); });
      msg = TX('TamedPetToChest', { pet: name });
    } else {
      load.forEach(function (it) { me.bag.splice(me.bag.indexOf(it), 1); _.bankAdd(s, it.k + (it.br ? '!' : '')); });
      msg = TX('TamedPetToBank', { pet: name });
    }
    me.bag[me.bag.indexOf(pet)] = { k: 'tamed_pet_off' };
    _.addLog(s, 'bank_in', 'Votre bichon a ramené ' + load.length + ' objet(s) en ville.');
    return ok(msg);
  };
  A.repairItem = function (s, where, idx) { // doRepair : réparer un objet cassé avec un kit
    var me = s.me, list = where === 'chest' ? me.chest : me.bag, t = list[idx];
    if (!t || !t.br) return no(TX('ImpossibleAction'));
    if (where === 'chest' && me.out) return no(TX('ImpossibleAction'));
    if (hasWound(s, 'hand')) return no(TX('WoundedItemBlocked', { tool: iname('repairKit') }));
    var kit = _.findMine(s, function (k) { return ITEM[k] && ITEM[k].action === 'repair'; });
    if (!kit) return no(TX('Need', { t: iname('repairKit') }));
    if (me.pa < K.PA_Repair) return no(_.T('NeedPA', { n: K.PA_Repair }));
    var kk = kit.list[kit.i].k, nk = repOf(kk);
    delete t.br;
    if (nk && ITEM[nk[0]]) kit.list[kit.i] = { k: nk[0] }; else take(kit);
    _.spendPA(s, K.PA_Repair);
    return ok(TX('Repaired', { tool: iname(t.k), kit: iname(kk), cost: K.PA_Repair }));
  };

  // ------------------------------------------------------------------ goules (UserActions.doGhoulAttack, CityActions.doDevourDead)
  A.devour = function (s) {
    var me = s.me;
    if (!me.ghoul) return no(TX('Forbidden'));
    if (me.out) return no('Il n\'y a personne à dévorer ici : les autres citoyens sont en ville.');
    if (locked(s, 'devour')) return no(TX('AlreadyDone'));
    var vict = s.citizens.filter(function (c) { return c.alive && !c.ghoul; });
    if (!vict.length) return no(TX('ImpossibleAction'));
    var v = pick(s, vict), msg = TX('GhoulAttack', { name: '<strong>' + esc(v.name) + '</strong>' });
    v.alive = false; v.cause = TX('DT_GhoulAttack'); v.day = s.day; v.devoured = true;
    lock(s, 'devour');
    me.pa = Math.max(me.pa, maxPA(s)); changeHunger(s, -100); addPa(s, C.TastyBonus);
    me.devoured = (me.devoured || 0) + 1;
    // Map.getGhoulDetectChance : (part des citoyens en ville − 10) %, au moins 10 % ; la moitié des citoyens sont dehors la journée
    var inTown = s.time < 19 * 60 ? 0.5 : 0.9;
    if (rnd(s, 100) < Math.max(10, Math.round(inTown * 100) - 10)) {
      me.ghoulSeen = (me.ghoulSeen || 0) + 1; msg += ' ' + TX('Detected');
      _.addLog(s, 'death', '<strong>' + esc(me.name) + '</strong> a été vu(e) dévorant <strong>' + esc(v.name) + '</strong> !');
    } else _.addLog(s, 'death', '<strong>' + esc(v.name) + '</strong> a été dévoré(e) par une goule !');
    return ok(msg);
  };
  A.devourDead = function (s) {
    var me = s.me;
    if (!me.ghoul || me.out) return no(TX('Forbidden'));
    if (locked(s, 'devourInTown')) return no(TX('AlreadyDone'));
    var c = s.citizens.filter(function (x) { return !x.alive && !x.garbaged && x.day >= s.day - 1 && !x.zombie; })[0];
    if (!c) return no('Il n\'y a aucun cadavre frais en ville.');
    c.garbaged = true; lock(s, 'devourInTown'); changeHunger(s, K.GFoodCadaver);
    return ok(TX('BadHumanFood'));
  };

  // ------------------------------------------------------------------ infirmerie (UserActions.doHealUser)
  A.infirmary = function (s, what) {
    var me = s.me;
    if (me.out || !s.town.built.infirmary || locked(s, 'infirmary')) return no(TX('NoInfirmaryBuilt'));
    if (me.pa < 5) return no(_.T('NeedPA', { n: 5 }));
    if (me.infected && what !== 'wound') { _.spendPA(s, 5); me.infected = false; return ok(TX('InfectionCanceled')); }
    if (me.wounded) { _.spendPA(s, 5); me.wounded = false; me.wound = null; lock(s, 'infirmary'); return ok(TX('WoundedCanceled')); }
    return no(TX('Useless'));
  };

  // ------------------------------------------------------------------ pouvoirs héroïques (UserActions.doHeroActAgain, doHeroTrance)
  A.heroActAgain = function (s) {
    var me = s.me;
    if (!hasUp(s, 'powerActAgain') || me.usedActAgain) return no(TX('Forbidden'));
    if (me.heroActionDone) return no(TX('HeroTired'));
    if (paMaxed(s)) return no(TX('Useless'));
    me.usedActAgain = true; me.heroActionDone = true; me.pa = maxPA(s);
    return ok(TX('HeroUsedActAgain', { pa: me.pa }));
  };
  A.heroTrance = function (s) {
    var me = s.me;
    if (!hasUp(s, 'powerTrance') || me.usedTrance) return no(TX('Forbidden'));
    if (me.heroActionDone) return no(TX('HeroTired'));
    me.usedTrance = true; me.heroActionDone = true; me.trance = true;
    return ok(TX('HeroUsedTrance'));
  };

  // ------------------------------------------------------------------ chaman (HomeActions.doPreparePotion, CityActions.doCurativeHelp, OutsideActions.doPurifyGround)
  function shamanSpend(s, n) {
    if (!s.me.shaman) return no(TX('Forbidden'));
    if ((s.me.shamanPA || 0) < n) return no(TX('ShamanNoMoreActions'));
    s.me.shamanPA -= n; return null;
  }
  A.shamanPotion = function (s) {
    if (s.me.out) return no(TX('TownLimited'));
    var w = findKey(s, 'water');
    if (s.me.shaman && (s.me.shamanPA || 0) >= K.ShamanPotionCost && !w) return no(TX('ShamanNeedWaterToMakePotion'));
    var e = shamanSpend(s, K.ShamanPotionCost); if (e) return e;
    w.list[w.i] = { k: 'potion2' };
    return ok(TX('ShamanMadePotion'));
  };
  A.shamanHeal = function (s, ci) { // soigne un citoyen simulé (terreur, ivresse, drogue, infection)
    var me = s.me, c = s.citizens[ci];
    if (me.out || !c || !c.alive || c.healed === s.day) return no(TX('ShamanCantHealUser'));
    if ((me.shamanHeals || {})[s.day] >= 2) return no(TX('ShamanHealRestricted'));
    if (me.terror || me.drunk || me.drugged) return no(TX('ShamanCantHeal'));
    var st = c.status || [];
    if (!st.length) return no(TX('ShamanCantHealUser'));
    var e = shamanSpend(s, K.ShamanHealCost); if (e) return e;
    c.healed = s.day; me.shamanHeals = {}; me.shamanHeals[s.day] = ((me.shamanHeals || {})[s.day] || 0) + 1;
    if (rnd(s, 100) >= K.ShamanSoulCurativeChance) return ok(TX('ShamanHealFailed', { clint: '<strong>' + esc(c.name) + '</strong>' }));
    var injured = rnd(s, 100) < K.ShamanSoulCurativeRisk, k = pick(s, st), cl = '<strong>' + esc(c.name) + '</strong>', msg;
    c.status = st.filter(function (x) { return x !== k; });
    if (k === 'terror') { msg = TX('ShamanHealTerror', { clint: cl }); if (injured) { me.terror = true; msg += ' ' + TX('ShamanHealTerrorInjured'); } }
    else if (k === 'drunk') { msg = TX('ShamanHealAlcohol', { clint: cl }); if (injured) { me.drunk = true; msg += ' ' + TX('ShamanHealAlcoholInjured'); } }
    else if (k === 'drugged') { msg = TX('ShamanHealDrug', { clint: cl }); if (injured) { me.drugged = true; msg += ' ' + TX('ShamanHealDrugInjured'); } }
    else { msg = TX('ShamanHealInfection', { clint: cl }); if (injured) { me.infected = true; msg += ' ' + TX('ShamanHealInfectionInjured'); } }
    return ok(msg);
  };
  A.rainDance = function (s) {
    var me = s.me, id = me.out ? me.x + ',' + me.y : 'city';
    if ((s.town.rain || {})[id] === s.day) return no(TX('ShamanRainDanceZoneLimited'));
    if (!me.shaman || (me.shamanPA || 0) < K.ShamanRainDanceCost) return no(TX('OutsideShamanCantMakeRain'));
    me.shamanPA -= K.ShamanRainDanceCost;
    s.town.rain = s.town.rain || {}; s.town.rain[id] = s.day;
    var msg = TX('ShamanRainDance');
    if (rnd(s, 100) >= K.ShamanRainChance) return ok(msg + ' ' + TX('ShamanRainDanceFail'));
    if (!me.out || H.isCity(s, H.curZone(s))) { s.town.water += K.ShamanRainWell; return ok(msg + ' ' + TX('ShamanRainDanceCitySuccess')); }
    var z = H.curZone(s), k = Math.min(z.z, 3 + rnd(s, 4));
    z.z -= k; z.kills += k; z.seenZ = z.z;
    return ok(msg + ' ' + TX('ShamanRainDanceOutsideSuccess'));
  };
  // âmes : une âme errante tombe dans le désert à chaque mort (User.die → Cron.dropSouls), elle devient
  // torturée après quelques nuits (Cron.hauntSouls) et chaque âme torturée renforce l'attaque (Horde.soulsFactor)
  function soulsOn(s) { return !!(s.me.shaman || s.citizens.some(function (c) { return c.shaman; })); }
  function dropSoul(s) {
    var m = mode(s), coef = m.hardcore ? 1.75 : m.far ? 1.25 : 1;
    var maxL = Math.max(5, Math.min(20, Math.floor(coef * (s.day + 4)))), minL = Math.max(4, Math.min(8, Math.floor(coef * s.day)));
    var zones = s.map.z.filter(function (z) { return z.lvl >= minL && z.lvl <= maxL && !H.isCity(s, z); });
    if (!zones.length) zones = s.map.z.filter(function (z) { return z.lvl >= 3; });
    if (zones.length) pick(s, zones).items.push({ k: 'soul', life: 0 });
  }
  function syncSouls(s) {
    var n = 0;
    s.map.z.forEach(function (z) { z.items.forEach(function (it) { if (it.k === 'red_soul') n++; }); });
    [s.me.bag, s.me.chest].forEach(function (l) { l.forEach(function (it) { if (it.k === 'red_soul') n++; }); });
    s.town.hauntedSouls = n;
  }
  function hauntSouls(s) {
    function walk(list) {
      list.forEach(function (it, i) {
        if (it.k !== 'soul') return;
        it.life = it.life || 0;
        if (it.life > 0 && rnd(s, Math.max(1, 4 - it.life)) === 0) list[i] = { k: 'red_soul' };
        else it.life++;
      });
    }
    s.map.z.forEach(function (z) { walk(z.items); });
    walk(s.me.bag); walk(s.me.chest);
    syncSouls(s);
  }
  H.on('attackZombies', function (z, s) {
    if (!soulsOn(s) || !s.town.hauntedSouls) return;
    return Math.floor(z * (1 + Math.min(mode(s).hardcore ? 0.4 : 0.2, s.town.hauntedSouls * 0.04)));
  });
  // ramasser une âme torturée sans être chaman ni protégé par la potion : possession (ToolActions.doGrabItem)
  H.on('beforeAction', function (s, name, args) {
    var me = s.me;
    if (name === 'take' && me.out) {
      var it = H.curZone(s).items[args[0]];
      if (it && H.hasType(it.k, 'Special') && !me.shaman && me.bag.some(function (b) { return H.hasType(b.k, 'Special'); }))
        return no('Vous ne pouvez transporter qu\'une seule âme à la fois.');
      if (it && it.k === 'red_soul' && !me.shaman) {
        if (!me.magic) { H.curZone(s).items.splice(args[0], 1); syncSouls(s); _.killMe(s, TX('DT_Haunted')); return Object.assign(ok('Vous êtes mort(e).'), { night: false }); }
        s._soulMsg = TX('GrabSoulAndSurvive');
      }
    }
    // blessures : bras (portes, chantiers), jambe (chute)
    if ((name === 'door' || name === 'build') && hasWound(s, 'arm')) return no(TX('WoundedArm'));
    if (name === 'move' && me.out && hasWound(s, 'leg') && me.pa > 0 && rnd(s, 100) < K.WoundedLegFallProba) {
      _.spendPA(s, 1);
      return ok(TX('WoundedFalls'));
    }
    if (name === 'endDay' && me.alive) {
      // la goule n'a plus soif ; la transe protège de la soif cette nuit (Vaincre la mort)
      if (me.ghoul || me.trance) { me.drank = true; if (me.trance && me.thirst >= 2) me.trance2 = me.thirst; }
      s._wasDrunk = !!me.drunk;
    }
  });
  H.on('afterAction', function (s, name, args, res) {
    if (name === 'take' && s._soulMsg && res && res.ok) { res.msg += ' ' + s._soulMsg; syncSouls(s); }
    s._soulMsg = null;
    if (name === 'drop' || name === 'take') syncSouls(s);
  });

  // ------------------------------------------------------------------ valeurs du moteur
  H.on('control', function (c, s) {
    if (hasUp(s, 'control')) c += 1;
    if (s.me.clean !== false && hasUp(s, 'drugclean')) c += 1;
    return c;
  });
  H.on('gatherChance', function (c, s) {
    if (hasWound(s, 'eye')) c = Math.round(c * 0.5);
    if (s.me.drunk) c -= 15;
    return Math.max(0, c);
  });
  H.on('bagCapacity', function (c, s) { return c + (hero(s) ? 1 : 0) + (hasUp(s, 'bag') ? 1 : 0); });
  H.on('chestCapacity', function (c, s) { return c + (s.me.homeCap || 0) + (hasUp(s, 'chest1') ? 1 : 0) + (hasUp(s, 'chest2') ? 1 : 0); });
  H.on('homeDef', function (d, s) { return d + (s.me.homeDefBonus || 0); });
  H.on('guardStatus', function (st, s) {
    var me = s.me, add = [];
    if (me.clean !== false) add.push('isClean');
    if (me.convalescent) add.push('isConvalescent');
    if (me.pa <= 0) add.push('isTired');
    if (me.infected) add.push('isInfected');
    if (me.addict) add.push('isAddict');
    if (me.ghoul) add.push('isGhoul');
    if (me.hungover) add.push('isHungOver');
    return st.concat(add.filter(function (k) { return st.indexOf(k) < 0; }));
  });

  // ------------------------------------------------------------------ minuit (Cron.horde)
  // nightStartMe : appelé pour chaque joueur (s.me), après la nuit de la ville (nightStart)
  H.on('nightStartMe', function (s, news) {
    var me = s.me;
    if (me.trance2) { me.thirst = Math.min(me.thirst, me.trance2); delete me.trance2; }
    if (me.alive && !me.trance) {
      // killInfected, killAddict, killGhouls
      if (me.infected && !me.ghoul && rnd(s, 100) < (mode(s).hardcore ? 75 : 50)) _.killMe(s, TX('DT_Infected'));
      else if (me.addict && !me.drugged) _.killMe(s, TX('DT_Drugged'));
      else if (me.ghoul && (me.ghoulHunger || 0) > K.GhoulMaxHunger) _.killMe(s, TX('DT_GhoulHungry'));
    }
    if (!me.alive) return;
    // infectWounded, setDrugged, setHungOver (unsetHungOver d'abord), resetConvalescent, updateGhouls
    if (me.wounded && !me.ghoul) {
      if (!me.wound) me.wound = WOUNDS[rnd(s, WOUNDS.length)];
      if (!me.infected) { me.infected = true; news.push('Votre blessure non soignée s\'est <strong>infectée</strong> pendant la nuit.'); }
    }
    me.drugged = false;
    me.hungover = !!s._wasDrunk; s._wasDrunk = false;
    me.convalescent = false;
    if (me.ghoul) changeHunger(s, K.GhoulMidnightHunger);
  });
  H.on('afterAttack', function (s, news, info) {
    // âmes des morts de la nuit
    if (soulsOn(s)) { hauntSouls(s); (info.deads || []).forEach(function () { dropSoul(s); }); syncSouls(s); }
  });
  // newDayMe : appelé pour chaque joueur (s.me), juste avant newDay
  H.on('newDayMe', function (s, news) {
    var me = s.me;
    me.immune = false; me.trance = false; me.locks = {}; me.heroActionDone = false;
    if (me.wounded && !me.wound) me.wound = WOUNDS[rnd(s, WOUNDS.length)];
    if (me.shaman) me.shamanPA = K.ShamanDailyActions;
    // le bichon se repose la nuit (Cron.transformTools)
    [me.bag, me.chest].forEach(function (l) { l.forEach(function (it, i) { if (it.k === 'tamed_pet_off') l[i] = { k: 'tamed_pet' }; }); });
    if (me.alive && me.hungover) news.push('Vous vous réveillez avec une <strong>gueule de bois</strong> : pas d\'alcool aujourd\'hui.');
  });
  H.on('newDay', function (s) {
    // états des citoyens simulés, pour les soins du chaman
    s.citizens.forEach(function (c) {
      if (!c.alive) return;
      c.status = [];
      if (rnd(s, 100) < 8) c.status.push('terror');
      if (rnd(s, 100) < 6) c.status.push('drunk');
      if (rnd(s, 100) < 6) c.status.push('drugged');
      if (rnd(s, 100) < 5) c.status.push('infected');
    });
  });
  // mort des citoyens simulés pendant la journée : leur âme tombe aussi dans le désert
  H.on('citizensDay', function (s) {
    if (!soulsOn(s)) return;
    s.citizens.forEach(function (c) { if (!c.alive && c.day === s.day && !c.soul) { c.soul = 1; dropSoul(s); } });
  });

  // ------------------------------------------------------------------ nouvelle partie : métiers, héros
  ['hunter', 'tamer'].forEach(function (j) { if (H.JOBS.indexOf(j) < 0) H.JOBS.splice(H.JOBS.length - 1, 0, j); });
  var SHAMAN_OPT = 'kotiontwin:hordes:shaman';
  function shamanOpt() { try { return root.localStorage && root.localStorage.getItem(SHAMAN_OPT) === '1'; } catch (e) { return false; } }
  function heroDays() { try { return +(root.localStorage && root.localStorage.getItem(HERO_STORE)) || 0; } catch (e) { return 0; } }
  // newPlayer : appelé pour chaque personnage joué (s.me) à la création de la partie, avec ses propres réglages
  H.on('newPlayer', function (s, opts) {
    var me = s.me;
    me.clean = true; me.locks = {};
    // objet de métier (attribut tool de jobs.xml) : 279 Manuel de survie, 280 Bichon maltais
    var JT = { hunter: 'hunter_tool', tamer: 'tamed_pet' };
    if (JT[me.job] && ITEM[JT[me.job]]) me.bag.push({ k: JT[me.job] });
    me.heroDays = opts && opts.heroDays != null ? opts.heroDays : heroDays();
    me.heroUp = HERO_UP.filter(function (u) { return me.heroDays >= u.d; }).map(function (u) { return u.k; });
    // User.finalizeJoinGame
    if (hasUp(s, 'food') && ITEM.food_bag) me.chest.push({ k: 'food_bag' });
    if (hasUp(s, 'tool') && ITEM.chest_hero) me.chest.push({ k: 'chest_hero' });
    if (hasUp(s, 'disinfect')) me.chest.push({ k: 'disinfect' });
    if (hasUp(s, 'architect')) me.chest.push({ k: 'bplan_c' });
    if ((opts && opts.shaman) || (opts == null && shamanOpt())) { me.shaman = true; me.shamanPA = K.ShamanDailyActions; }
  });
  // jours de héros cumulés : chaque jour survécu en solo compte (l'équivalent des jours de héros du compte)
  H.on('afterAction', function (s) {
    if (!s.over || s.me.heroCounted) return;
    s.me.heroCounted = true;
    try { if (root.localStorage) root.localStorage.setItem(HERO_STORE, String(heroDays() + Math.max(0, s.score - 1))); } catch (e) { /* stockage indisponible */ }
  });

  // ------------------------------------------------------------------ interface
  function woundLine(s) { return s.me.wound ? 'Blessure : <strong>' + TX(WOUND_TX[s.me.wound]) + '</strong>.' : ''; }
  // infobulles des états : effet, quoi faire, urgence (demande de Kevin, d'après les règles portées)
  var URG = { 0: '', 1: 'À surveiller', 2: 'Urgent', 3: 'Danger de mort' };
  function tipFor(f, s) {
    var me = s.me, w = me.wound;
    var T = {
      status_hasdrunk: [0, 'A bu : vous avez bu aujourd\'hui. Les PA ne remontent qu\'une fois par jour en buvant ; boire encore étanche seulement la soif.'],
      status_haseaten: [0, 'A mangé : vous avez mangé aujourd\'hui. Manger ne redonne vos PA qu\'une fois par jour.'],
      status_thirst1: [2, 'Soif : vous n\'avez pas bu hier. Buvez une ration aujourd\'hui, sinon vous serez déshydraté(e) demain.'],
      status_thirst2: [3, 'Déshydraté(e) : buvez aujourd\'hui (puits, ration, Hydratone). Sans boire avant minuit, vous mourez cette nuit.'],
      status_terror: [2, 'Terrorisé(e) : impossible de vous battre ou d\'agir dehors au milieu des zombies, contrôle de zone à 0, veille beaucoup plus dangereuse. Se calmer : cigarette + allumettes, Piqûre de calmant, Teddy n\'Ours ; ou attendre (une chance sur deux de passer la nuit).'],
      status_drugged: [me.addict ? 0 : 1, me.addict ? 'Drogué(e) : vous avez pris votre drogue du jour, la dépendance ne vous tuera pas cette nuit.' : 'Drogué(e) : vous avez pris une drogue aujourd\'hui. Une deuxième drogue avant minuit vous rend dépendant(e) (une drogue par jour obligatoire ensuite).'],
      status_drunk: [1, 'Ivre : −15 % de chances à la fouille. Demain : gueule de bois, pas d\'alcool possible.'],
      status_tired: [1, 'Épuisé(e) : plus de PA. Buvez, mangez, prenez une drogue ou un café, ou attendez demain. Impossible de frapper un zombie.'],
      status_infection: [3, 'Infecté(e) : une chance sur deux de mourir à minuit (75 % en Pandémonium). Soignez-vous aujourd\'hui : Paracétoïde, ou Infirmerie (5 PA).'],
      status_addict: [me.drugged ? 1 : 3, 'Dépendant(e) : il faut prendre une drogue chaque jour. ' + (me.drugged ? 'C\'est fait pour aujourd\'hui.' : 'Pas encore fait aujourd\'hui : sans drogue avant minuit, vous mourez.')],
      status_hungover: [0, 'Gueule de bois : vous avez bu de l\'alcool hier, impossible d\'en reprendre aujourd\'hui. Disparaît demain.'],
      status_healed: [0, 'Convalescent(e) : déjà soigné(e) aujourd\'hui, un nouveau soin attendra demain.'],
      status_immune: [0, 'Immunisé(e) : ni infection ni transformation en goule jusqu\'à l\'attaque de ce soir (sauf une blessure non soignée).'],
      status_clean: [0, 'Clair(e) : vous n\'avez jamais pris de drogue dans cette ville' + (hasUp(s, 'drugclean') ? ' (+1 contrôle dehors grâce à Corps sain).' : '.')],
      status_ghoul: [(me.ghoulHunger || 0) > 15 ? 3 : 1, 'Goule : l\'eau vous blesse, plus de soif. Faim ' + (me.ghoulHunger || 0) + ' : elle monte de 25 chaque nuit et vous mourez au-delà de 40. Dévorez un citoyen ou mangez de la viande humaine.'],
      status_hsurvive: [0, 'En transe (Vaincre la mort) : cette nuit, la soif, l\'infection et la dépendance ne vous tueront pas.']
    };
    if (/^status_wound/.test(f)) T[f] = [2, 'Blessé(e)' + (w ? ' (' + TX(WOUND_TX[w]).replace(/<[^>]+>/g, '') + ')' : '') + ' : 1 PA de moins par jour' +
      ({ arm: ', impossible d\'ouvrir les portes ou de travailler aux chantiers', hand: ', impossible de manier armes, kits et outils', leg: ', 15 % de risque de chute à chaque pas dehors', eye: ', fouilles deux fois moins efficaces' }[w] || '') +
      '. Soignez-vous avant minuit (bandage, médicaments, Infirmerie) : une blessure non soignée s\'infecte.'];
    var t = T[f]; if (!t) return null;
    return (URG[t[0]] ? URG[t[0]] + ' — ' : '') + t[1];
  }
  H.statusTip = function (f, s) { return tipFor(f, s); };
  function pill(s, f, t, warn) { var tip = tipFor(f, s); return '<span class="pill' + (warn ? ' warn' : '') + '" title="' + esc(tip || t) + '"><img class="ic" src="img/' + (f.indexOf('/') < 0 ? 'status/' : '') + f + '.gif" alt="">' + t + '</span>'; }
  H.onUI('pills', function (s) {
    var me = s.me, h = '';
    if (me.infected) h += pill(s, 'status_infection', 'Infecté(e)', true);
    if (me.addict) h += pill(s, 'status_addict', 'Dépendant(e)', true);
    if (me.hungover) h += pill(s, 'status_hungover', 'Gueule de bois');
    if (me.convalescent) h += pill(s, 'status_healed', 'Convalescent(e)');
    if (me.immune) h += pill(s, 'status_immune', 'Immunisé(e)');
    if (me.clean !== false) h += pill(s, 'status_clean', 'Clair(e)');
    if (me.ghoul) h += pill(s, 'status_ghoul', 'Goule (faim ' + (me.ghoulHunger || 0) + ')', (me.ghoulHunger || 0) > 15);
    if (me.trance) h += pill(s, 'status_hsurvive', 'En transe');
    if (me.shaman) h += pill(s, 'item/soul_blue', 'Chaman (' + (me.shamanPA || 0) + ')');
    return h;
  });
  // menu des objets : choix de l'ermite et de l'apprivoiseur, réparation des objets cassés
  H.onUI('itemMenu', function (s, it, where, idx, acts) {
    var d = ITEM[it.k] || {};
    var lab = { coffee: 'Boire', makeCoffee: 'Préparer un café', cider: 'Boire', calm: 'Se faire une piqûre', useWaterDrug: 'Prendre', disinfect: 'Prendre',
      poison: d.types && d.types.indexOf('Fake') >= 0 ? (ITEM[it.k].action && /water/.test(it.k) ? 'Boire' : 'Consommer') : 'Avaler', infect: /water/.test(it.k) ? 'Boire' : 'Consommer',
      terror: 'Serrer contre soi', hug: 'Serrer contre soi', vibro: 'Utiliser', roll: 'Lancer les dés', drawCard: 'Tirer une carte', violentRegen: 'S\'électrocuter',
      pet: s.me.out ? 'Lancer sur un zombie' : 'Faire découper à la boucherie', angrycat: s.me.out ? 'Lancer sur un zombie' : 'Faire découper à la boucherie',
      playGolf: 'Frapper une tête de zombie', upgradeChest: 'Installer chez moi', upgradeDef: 'Fixer chez moi', 'switch': it.k === 'camoVest_off' ? 'Se camoufler' : it.k === 'suit_dirt' ? 'Nettoyer' : 'Allumer / éteindre',
      radius: 'Activer la balise', flare: 'Tirer la fusée', dig: 'Répandre sur le sable', smokeBomb: 'Lancer le fumigène', openSafe: 'Chercher la combinaison (1 PA)',
      guitar: 'Jouer un air', cancelGhoul: 'S\'injecter le sérum', magic: 'Boire la potion', purifySoul: 'Purifier l\'âme' }[d.action];
    if (lab && !acts.some(function (a) { return a[0] === 'use'; })) acts.unshift(['use', lab]);
    if (d.action === 'huntRegen' && where === 'bag') {
      acts.unshift(['huntFood', 'Trouver à manger (1 fois par jour)']);
      acts.unshift(['huntWater', 'Trouver à boire (1 fois par jour)']);
    }
    if (/^tamed_pet(_drug)?$/.test(it.k) && where === 'bag') {
      acts.unshift(['petBank', 'Renvoyer le sac à la banque']);
      acts.unshift(['petChest', 'Renvoyer le sac dans mon coffre']);
      if (it.k === 'tamed_pet') acts.push(['petDrug', 'Donner des stéroïdes au bichon']);
    }
    if (it.br && _.findMine(s, function (k) { return ITEM[k] && ITEM[k].action === 'repair'; })) acts.unshift(['repairItem', 'Réparer avec un kit (' + K.PA_Repair + ' PA)']);
  });
  // raccourcis vers les actions à choix (run(action, where, idx))
  A.huntWater = function (s, w, i) { return A.huntRegen(s, w, i, 'water'); };
  A.huntFood = function (s, w, i) { return A.huntRegen(s, w, i, 'food'); };
  A.petChest = function (s, w, i) { return A.tamedPet(s, w, i, 'chest'); };
  A.petBank = function (s, w, i) { return A.tamedPet(s, w, i, 'bank'); };
  A.petDrug = function (s, w, i) { return A.tamedPet(s, w, i, 'drug'); };

  function btn(act, label, args, dis) { return '<button data-act="' + act + '"' + (args ? ' data-args="' + esc(JSON.stringify(args)) + '"' : '') + (dis ? ' disabled' : '') + '>' + label + '</button>'; }
  function healthBox(s) {
    var me = s.me, l = [];
    if (me.wounded) l.push('<strong>Blessé(e)' + (me.wound ? ' (' + TX(WOUND_TX[me.wound]) + ')' : '') + '</strong> : 1 PA de moins par jour' +
      ({ arm: ', impossible d\'ouvrir les portes ou de travailler aux chantiers', hand: ', impossible de manier armes, kits et outils', leg: ', risque de chute en marchant', eye: ', fouilles deux fois moins efficaces' }[me.wound] || '') +
      '. Une blessure non soignée s\'infecte à minuit.');
    if (me.convalescent) l.push('<strong>Convalescent(e)</strong> : déjà soigné(e) aujourd\'hui.');
    if (me.infected) l.push('<strong>Infecté(e)</strong> : une chance sur deux de mourir à minuit. Soignez-vous (Paracétoïde, infirmerie).');
    if (me.addict) l.push('<strong>Dépendant(e)</strong> : il faut prendre une drogue chaque jour' + (me.drugged ? ' (fait aujourd\'hui).' : ', <strong>sinon vous mourrez à minuit</strong>.'));
    else if (me.drugged) l.push('<strong>Drogué(e)</strong> aujourd\'hui : une autre drogue avant minuit vous rendrait dépendant(e).');
    if (me.hungover) l.push('<strong>Gueule de bois</strong> : pas d\'alcool aujourd\'hui.');
    if (me.immune) l.push('<strong>Immunisé(e)</strong> jusqu\'à l\'attaque de ce soir.');
    if (me.ghoul) l.push('<strong>Goule</strong> : l\'eau vous blesse, vous n\'avez plus soif. Faim : ' + (me.ghoulHunger || 0) + ' (vous mourez au-delà de ' + K.GhoulMaxHunger + ' à minuit, +' + K.GhoulMidnightHunger + ' par nuit). Mangez de la viande humaine ou dévorez un citoyen.' + (me.ghoulSeen ? ' Vous avez été repéré(e) ' + me.ghoulSeen + ' fois.' : ''));
    if (!l.length) return '';
    return '<div class="box"><h2>Santé</h2>' + l.map(function (x) { return '<p class="small">' + x + '</p>'; }).join('') + '</div>';
  }
  H.onUI('side', function (s) { return healthBox(s); });
  H.onUI('start', function () {
    var d = heroDays(), ups = HERO_UP.filter(function (u) { return d >= u.d; });
    return '<div class="box"><h2>Âme de héros : ' + d + ' jour(s)</h2><p class="small">Chaque jour survécu compte comme un jour de héros et débloque des améliorations pour vos prochaines villes (métiers de héros seulement)' +
      (ups.length ? ' : ' + ups.map(function (u) { return '<strong>' + esc(u.name) + '</strong>'; }).join(', ') : '') + '.</p>' +
      '<p><label><input type="checkbox" data-perso-shaman' + (shamanOpt() ? ' checked' : '') + '> Être le <strong>chaman</strong> de la ville (âmes errantes, potions, danse de la pluie)</label></p></div>';
  });
  if (root.document) root.document.addEventListener('change', function (e) {
    if (e.target.dataset && e.target.dataset.persoShaman != null) { try { root.localStorage.setItem(SHAMAN_OPT, e.target.checked ? '1' : '0'); } catch (x) { /* rien */ } }
  });
  H.onUI('townMain', function (s) {
    var me = s.me, h = '';
    if (me.ghoul) h += '<div class="box"><h2>Goule</h2><p>Votre voracité grandit (faim ' + (me.ghoulHunger || 0) + '/' + K.GhoulMaxHunger + '). ' +
      'Vous pouvez dévorer un citoyen une fois par jour (risque d\'être vu(e)), ou un cadavre frais.</p><div class="row">' +
      btn('devour', 'Dévorer un citoyen', null, locked(s, 'devour')) + btn('devourDead', 'Dévorer un cadavre (−10 faim)', null, locked(s, 'devourInTown')) + '</div></div>';
    if (me.shaman) {
      h += '<div class="box"><h2>Chaman : ' + (me.shamanPA || 0) + ' action(s) chamanique(s)</h2><p class="small">Potion chamanique (1 action, une ration d\'eau) : protège des âmes torturées. ' +
        'Danse de la pluie (3 actions) : de l\'eau au puits, ou des zombies fondus dehors. Soins (2 actions) : terreur, ivresse, drogue ou infection d\'un citoyen.' +
        (s.town.hauntedSouls ? ' <strong>' + s.town.hauntedSouls + ' âme(s) torturée(s)</strong> renforcent l\'attaque de ' + Math.round(100 * Math.min(0.2, s.town.hauntedSouls * 0.04)) + ' %.' : '') + '</p><div class="row">' +
        btn('shamanPotion', 'Préparer une potion') + btn('rainDance', 'Danse de la pluie') + '</div>';
      var sick = s.citizens.map(function (c, i) { return { c: c, i: i }; }).filter(function (x) { return x.c.alive && x.c.status && x.c.status.length && x.c.healed !== s.day; });
      if (sick.length) h += '<p class="small">Citoyens à soigner :</p><div class="row">' + sick.slice(0, 8).map(function (x) {
        return btn('shamanHeal', esc(x.c.name) + ' (' + x.c.status.map(function (k) { return { terror: 'terreur', drunk: 'ivre', drugged: 'drogué', infected: 'infecté' }[k]; }).join(', ') + ')', [x.i]);
      }).join('') + '</div>';
      h += '</div>';
    }
    if (s.town.built.infirmary && (me.wounded || me.infected) && !locked(s, 'infirmary'))
      h += '<div class="box"><h2>Infirmerie</h2><p class="small">Soignez-vous vous-même pour 5 PA (une blessure une fois par jour).</p><div class="row">' +
        (me.infected ? btn('infirmary', 'Soigner l\'infection (5 PA)', ['infect']) : '') + (me.wounded ? btn('infirmary', 'Soigner la blessure (5 PA)', ['wound']) : '') + '</div></div>';
    return h + heroBox(s);
  });
  // fiche d'un citoyen (onglet Citoyens, PR sociale) : soins du chaman
  H.onUI('citizenCard', function (s, c, i) {
    if (!s.me.shaman || !c.alive || !c.status || !c.status.length || c.healed === s.day) return '';
    return btn('shamanHeal', 'Soigner (' + c.status.map(function (k) { return { terror: 'terreur', drunk: 'ivresse', drugged: 'drogue', infected: 'infection' }[k]; }).join(', ') + ', 2 actions)', [i]);
  });
  H.onUI('outside', function (s) {
    var me = s.me, h = '';
    if (me.shaman) h += '<div class="box"><h2>Chaman</h2><p class="small">' + (me.shamanPA || 0) + ' action(s) chamanique(s). La danse de la pluie fait fondre 3 à 6 zombies de la zone (75 % de réussite).</p>' + btn('rainDance', 'Danse de la pluie (3 actions)') + '</div>';
    return h + heroBox(s, true);
  });
  function heroBox(s, outside) {
    var me = s.me, b = [];
    if (hasUp(s, 'powerActAgain') && !me.usedActAgain) b.push(btn('heroActAgain', 'Second souffle (une fois par ville)', null, me.heroActionDone));
    if (hasUp(s, 'powerTrance') && !me.usedTrance && !outside) b.push(btn('heroTrance', 'Vaincre la mort (une fois par ville)', null, me.heroActionDone || me.trance));
    if (!b.length) return '';
    return '<div class="box"><h2>Pouvoirs héroïques</h2><div class="row">' + b.join('') + '</div></div>';
  }
  H.onUI('townHome', function (s) {
    var me = s.me, ups = HERO_UP.filter(function (u) { return (me.heroUp || []).indexOf(u.k) >= 0; });
    var next = HERO_UP.filter(function (u) { return (me.heroUp || []).indexOf(u.k) < 0; })[0];
    var extra = [];
    if (me.homeDefBonus) extra.push('Barricades : +' + me.homeDefBonus + ' défense');
    if (me.homeCap) extra.push('Rangements : +' + me.homeCap + ' place(s) de coffre');
    return (extra.length ? '<div class="box"><h2>Aménagements</h2><p class="small">' + extra.join(' · ') + '</p></div>' : '') +
      '<div class="box"><h2>Âme de héros : ' + (me.heroDays || 0) + ' jour(s)</h2><p class="small">Chaque jour survécu dans vos villes compte comme un jour de héros. ' +
      (hero(s) ? '' : 'Les améliorations ne s\'appliquent qu\'aux héros (tout métier autre qu\'Habitant). ') + '</p>' +
      (ups.length ? '<ul class="small">' + ups.map(function (u) { return '<li><strong>' + esc(u.name) + '</strong> : ' + esc(u.desc) + '</li>'; }).join('') + '</ul>' : '') +
      (next ? '<p class="small">Prochaine amélioration à ' + next.d + ' jours : <strong>' + esc(next.name) + '</strong>.</p>' : '') + '</div>';
  });

  H.perso = { TX: TX, wound: wound, infect: infect, heal: heal, terrorize: terrorize, raiseAddiction: raiseAddiction, makeGhoul: makeGhoul,
    hasUp: hasUp, hasWound: hasWound, HERO_UP: HERO_UP, K: K, dropSoul: dropSoul, syncSouls: syncSouls };
})(typeof window !== 'undefined' ? window : globalThis);
