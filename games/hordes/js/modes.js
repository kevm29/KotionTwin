/*
 * Hordes solo : modes de jeu choisis au lancement d'une partie.
 *
 *  - rne   : Région non éloignée (ville « débutants » : petite carte, chantiers offerts)
 *  - re    : Région éloignée (grande carte, 20 bâtiments, nuits plus dures)
 *  - pande : Pandémonium (région éloignée en mode difficile : dégâts sur les chantiers et la banque,
 *            moins d'eau, veilles plus risquées)
 *
 * D'après WebGamesArchives/Hordes : src/db/Map.hx (isFar, isBig, isHardcore, initBuildings, création des
 * villes Pandémonium), src/MapGenerator.hx (taille, rayon, bâtiments, fontaines), src/Cron.hx (remplissage
 * des zombies), src/HordeAttack.hx (BUILDING_DAMAGE, BANK_DAMAGE), src/handler/CityActions.hx
 * (doRepairBuilding), src/db/User.hx (getGatherChance, getGuardianStats), src/handler/OutsideActions.hx.
 *
 * Module chargé après engine.js : tout passe par Hordes.on / Hordes.reduce. Les autres modules lisent le
 * mode avec Hordes.mode(s) → { key, name, far, hardcore, big }.
 */
(function (root) {
  'use strict';
  var H = root.Hordes, _ = H._, C = H.D.const, BUILD = H.BUILD, ITEM = H.ITEM;

  // valeurs de xml/fr/const.xml absentes de data.js
  var K = {
    MapWidthStd: 12, BigMapWidth: 25, MaxMapWidthGrow: 3, CityMinSpawnRadius: C.CityMinSpawnRadius || 4,
    MaxOutsideBuildingsRNE: C.MaxOutsideBuildingsRNE || 7, MaxOutsideBuildingsRE: 20,
    MinZombiesOnMap: 50, MinZombiesOnSmallMap: C.MinZombiesOnSmallMap || 30,
    BuildingAttackDamageRatio: 5, BankAttackDamageRatio: 50, BankAttackMaxDamage: 20,
    GuardianDeathChance: C.GuardianDeathChance || 5, GuardianImpactChance: C.GuardianImpactChance || 10,
    GuardianChanceLost: C.GuardianChanceLost || 5,
    GuardianHardcoreDeathChance: 5, GuardianHardcoreImpactChance: 25, GuardianPandemoniumChanceLost: 10,
    NightEvening: 19, NightMorning: 6, RepairRatio: C.RepairRatio || 2, OverflowGatherChance: C.OverflowGatherChance || 35
  };
  // colonne isUnbreakable de ods/chantiers.ods
  var UNBREAKABLE = ['pump', 'wellBoost', 'eden', 'waterNetwork', 'appletree', 'deepRocket', 'waterDetector', 'buildingRegistry',
    'architectoire', 'hanger_solid', 'megaPump', 'fortified', 'betterPump', 'lastchance', 'altar', 'wonder_pmv', 'wonder_crow',
    'wonder_wheel', 'wonder_castle', 'reactor', 'roundPath'];
  // chantiers offerts aux villes en Région non éloignée (Map.initBuildings)
  var RNE_GIFTS = ['doorLock', 'command', 'tower'], RNE_UNLOCK = ['regen'];

  var MODES = {
    rne: { key: 'rne', name: 'Région non éloignée', far: false, hardcore: false, big: false,
      desc: 'La ville des débutants : petite carte, bâtiments à 3 km ou plus, et la ville démarre avec le Portail, l\'Atelier et la Tour de guet.' },
    re: { key: 're', name: 'Région éloignée', far: true, hardcore: false, big: true,
      desc: 'Grande carte (25 à 27 cases de côté) avec 20 bâtiments, des zombies jusqu\'aux portes, aucun chantier offert, et des fouilles plus difficiles la nuit sans lampe.' },
    pande: { key: 'pande', name: 'Pandémonium', far: true, hardcore: true, big: true,
      desc: 'Le mode difficile : une région éloignée avec un tiers d\'eau en moins, des chantiers abîmés à chaque attaque (à réparer), des objets de défense détruits en banque et des veilles plus risquées.' }
  };
  var LIST = ['rne', 're', 'pande'];
  // les parties lancées avant l'ajout des modes se jouaient sur une petite carte sans chantier offert : on les garde ainsi
  function mode(s) { return (s && MODES[s.mode]) || MODES.rne; }
  function isNight(s) { var h = Math.floor(s.time / 60); return h >= K.NightEvening || h < K.NightMorning; }
  function nightMods(s) { return mode(s).far && isNight(s); }

  // ------------------------------------------------------------------ carte (MapGenerator.generate)
  H.on('mapParams', function (p, s) {
    if (!s.mode) return p;
    var m = mode(s);
    if (m.big) {
      return { w: K.BigMapWidth + _.rnd(s, K.MaxMapWidthGrow), radius: Math.round(K.CityMinSpawnRadius * 1.5),
        buildings: K.MaxOutsideBuildingsRE, buildMinLevel: 0, fountainMinLevel: 0, iter: 100 };
    }
    return { w: K.MapWidthStd + _.rnd(s, K.MaxMapWidthGrow), radius: K.CityMinSpawnRadius,
      buildings: K.MaxOutsideBuildingsRNE, buildMinLevel: 3, fountainMinLevel: 2, iter: 100 };
  });
  // Cron.zombieFountainsInAction : seuil de remplissage d'une carte vidée de ses zombies
  H.on('minZombiesOnMap', function (n, s) { return mode(s).big ? K.MinZombiesOnMap : n; });

  // ------------------------------------------------------------------ nouvelle partie
  H.on('newGame', function (s) {
    if (!s.mode) return;
    var m = mode(s);
    s.town.dmg = s.town.dmg || {};
    // Map.hx : les villes du Pandémonium sont créées avec water = ROUND(water * 0.66)
    if (m.hardcore) s.town.water = Math.round(s.town.water * 0.66);
    if (!m.far) {
      RNE_GIFTS.forEach(function (k) { if (BUILD[k]) s.town.built[k] = 1; });
      RNE_UNLOCK.forEach(function (k) { if (BUILD[k]) s.town.unlocked[k] = 1; });
    }
    var intro = m.key === 'rne' ? 'Votre ville est en <strong>Région non éloignée</strong> : le Portail, l\'Atelier et la Tour de guet sont déjà construits.' :
      m.key === 're' ? 'Votre ville est en <strong>Région éloignée</strong> : l\'Outre-Monde est immense, et la nuit les fouilles sont plus difficiles sans lampe.' :
        'Bienvenue dans le <strong>Pandémonium</strong> : chaque attaque abîmera les chantiers et les objets de défense de la banque. Réparez vite !';
    _.addLog(s, 'citizen', intro);
  });

  // ------------------------------------------------------------------ nuit des régions éloignées (NIGHTMODS)
  // User.getGatherChance : −20 % sans lampe posée dans la zone, −5 % avec
  function hasLamp(z) { return z.items.some(function (it) { return !it.br && H.hasType(it.k, 'Lamp'); }); }
  H.on('gatherChance', function (ch, s) { return nightMods(s) ? Math.max(0, ch - (hasLamp(_.curZone(s)) ? 5 : 20)) : ch; });
  // OutsideActions : zone épuisée −10 %, fouille d'un bâtiment −10 %
  H.on('overflowChance', function (ch, s) { return nightMods(s) ? ch - 10 : ch; });
  H.on('exploreEmpty', function (p, s) { return nightMods(s) ? p + 10 : p; });

  // ------------------------------------------------------------------ difficulté (Horde.getTotalAttackForMap, ajout solo)
  // L'original ne change pas l'attaque selon le type de ville (seul le nombre de joueurs compte) : en solo, avec des
  // citoyens simulés, les trois modes finissaient au même jour. On réutilise les drapeaux d'origine smoothAttack (×0,75 et
  // pas d'attaque « en avance » avant J8) et bigAttack (×1,25), et on règle les expéditions des citoyens simulés.
  var DIFF = {
    rne: { coef: 0.75, smooth: true, yield: 1.25, risk: 0.7 },
    re: { coef: 1, smooth: false, yield: 1, risk: 1.2 },
    pande: { coef: 1.25, smooth: false, yield: 0.65, risk: 2.5 }
  };
  H.on('attackMods', function (am, s) {
    if (!s.mode) return am;
    var d = DIFF[mode(s).key];
    return { coef: am.coef * d.coef, smooth: am.smooth || d.smooth };
  });
  H.on('simCitizens', function (o, s) {
    if (!s.mode) return o;
    var d = DIFF[mode(s).key];
    return Object.assign({}, o, { yield: o.yield * d.yield, risk: o.risk * d.risk });
  });

  // ------------------------------------------------------------------ veilles (User.getGuardianStats)
  H.on('guardInfo', function (gi, s, c) {
    if (!mode(s).hardcore) return gi;
    var guards = (c === s.me ? s.me.guards : c.guards) || 0;
    var surv = gi.surv != null ? gi.surv : K.GuardianImpactChance - gi.impact + K.GuardianChanceLost * guards;
    var death = K.GuardianHardcoreDeathChance - surv + K.GuardianChanceLost * guards;
    var impact = K.GuardianHardcoreImpactChance - surv + K.GuardianPandemoniumChanceLost * guards;
    return Object.assign({}, gi, { death: Math.max(0, Math.min(100, death)), impact: Math.max(0, Math.min(100, impact)) });
  });

  // ------------------------------------------------------------------ vie des chantiers (CityBuilding)
  function maxLife(k) { return k === 'reactor' ? 250 : Math.max(1, BUILD[k] ? BUILD[k].pa : 1); }
  function dmgOf(s, k) { return (s.town.dmg && s.town.dmg[k]) || 0; }
  function life(s, k) { return Math.max(0, maxLife(k) - dmgOf(s, k)); }
  // CityBuilding.getDef : la défense d'un chantier abîmé baisse avec sa vie
  H.on('buildingDef', function (d, s, k) { return dmgOf(s, k) ? Math.floor(d * life(s, k) / maxLife(k)) : d; });
  H.on('finishBuilding', function (s, b) { if (s.town.dmg) delete s.town.dmg[b.key]; });
  function breakable(k) { return BUILD[k] && !BUILD[k].temp && UNBREAKABLE.indexOf(k) < 0; }
  function destroy(s, k) { // CityBuilding.destroy : le chantier est à reconstruire entièrement
    delete s.town.built[k]; delete s.town.progress[k]; delete s.town.dmg[k];
    H.fire('destroyBuilding', s, k);
  }
  // mt.deepnight : répartit dmg points de dégâts au hasard entre n chantiers
  function spread(s, dmg, n) { return _.randomSpread(s, dmg, n); }

  // HordeAttack.resolve, phases « dégâts sur chantiers » et « dégâts sur la banque » (Pandémonium)
  H.on('cityAttack', function (s, attackLog, a) {
    if (!mode(s).hardcore) return;
    s.town.dmg = s.town.dmg || {};
    // les zombies arrêtés par les défenses s'en prennent aux chantiers (tous les zombies si les portes sont ouvertes)
    var onBuildings = a.door ? a.zombies : Math.min(a.zombies, a.def.total);
    var list = Object.keys(s.town.built).filter(breakable);
    var dmg = Math.floor(onBuildings / K.BuildingAttackDamageRatio);
    if (list.length && dmg > 0) {
      var parts = spread(s, dmg, list.length);
      list.forEach(function (k, i) {
        var d = Math.ceil(Math.min(maxLife(k) * 0.7, parts[i]));
        if (d <= 0) return;
        s.town.dmg[k] = dmgOf(s, k) + d;
        var name = H.esc(BUILD[k].name);
        if (life(s, k) <= 0) {
          destroy(s, k);
          attackLog.push(H.T('CL_BuildingDestroyed', { name: name, n: d }, 'Le bâtiment *::name::* a subi *::n::* point(s) de dégâts et a été *totalement dévasté* par les zombies !'));
        } else attackLog.push(H.T('CL_BuildingDamaged', { name: name, n: d }, 'Le bâtiment *::name::* a subi *::n::* point(s) de dégâts.'));
      });
    }
    // objets de défense détruits en banque : (zombies − défense des chantiers) / 50, 20 au plus
    var bdmg = Math.floor(Math.min((a.zombies - a.def.buildings) / K.BankAttackDamageRatio, K.BankAttackMaxDamage));
    var pool = [];
    Object.keys(s.town.bank).forEach(function (k) {
      if (k.indexOf('!') < 0 && H.hasType(k, 'Armor')) for (var n = 0; n < s.town.bank[k]; n++) pool.push(k);
    });
    if (bdmg > 0 && pool.length) {
      var lost = {}, total = 0;
      while (bdmg > 0 && pool.length) { var k = pool.splice(_.rnd(s, pool.length), 1)[0]; _.bankTake(s, k); lost[k] = (lost[k] || 0) + 1; total++; bdmg--; }
      var txt = Object.keys(lost).map(function (k) { return (lost[k] > 1 ? lost[k] + ' × ' : '') + _.iname(k); }).join(', ');
      attackLog.push(H.T('CL_BankDamaged', { n: total, list: txt }, 'L\'assaut a également touché nos *objets de défense* ! Nous en avons perdu ::n:: au total : ::list::.'));
    }
  });

  // CityActions.doRepairBuilding : 1 PA répare RepairRatio points de dégâts
  H.A.repair = function (s, key, n) {
    var b = BUILD[key];
    if (s.me.out || !b || !s.town.built[key]) return _.no('Impossible.');
    var d = dmgOf(s, key);
    if (!d) return _.no('Ce chantier n\'est pas endommagé.');
    if (b.parent && !s.town.built[b.parent]) return _.no(H.T('BuildingRequired', { building: H.esc(BUILD[b.parent].name) }, 'Impossible, vous avez besoin de construire <strong>::building::</strong>'));
    var ratio = H.reduce('repairRatio', K.RepairRatio, s), max = Math.ceil(d / ratio);
    n = Math.max(1, Math.min(n || 1, max));
    var free = Math.min(s.me.techPA, n);
    if (s.me.pa + free < n) return _.no(H.T('NeedPA', { n: n }));
    s.me.techPA -= free; _.spendPA(s, n - free);
    var rep = Math.min(n * ratio, d);
    s.town.dmg[key] = d - rep; if (!s.town.dmg[key]) delete s.town.dmg[key];
    _.addLog(s, 'build', 'Vous avez réparé ' + rep + ' point(s) de dégâts sur <strong>' + H.esc(b.name) + '</strong>.');
    return _.ok(H.T('RepairedBuilding', { repair: rep, building: H.esc(b.name) }, 'Vous avez réparé *::repair:: point(s) de dégâts* sur le chantier *::building::*.'));
  };
  // les citoyens simulés réparent d'abord les chantiers abîmés, les plus utiles à la défense en premier
  H.on('citizensPA', function (pa, s, news) {
    var dm = Object.keys(s.town.dmg || {}).filter(function (k) { return s.town.built[k] && s.town.dmg[k] > 0; });
    if (!dm.length) return pa;
    dm.sort(function (a, b) { return (BUILD[b].def || 0) - (BUILD[a].def || 0); });
    var ratio = H.reduce('repairRatio', K.RepairRatio, s), fixed = 0;
    dm.forEach(function (k) {
      if (pa <= 0) return;
      var need = Math.ceil(s.town.dmg[k] / ratio), put = Math.min(need, pa);
      var rep = Math.min(put * ratio, s.town.dmg[k]);
      s.town.dmg[k] -= rep; if (!s.town.dmg[k]) delete s.town.dmg[k];
      pa -= put; fixed += rep;
    });
    if (fixed) news.push('Les citoyens ont réparé ' + fixed + ' point(s) de dégâts sur les chantiers.');
    return pa;
  });

  // ------------------------------------------------------------------ interface
  H.onUI('buildRow', function (s, b) {
    var d = dmgOf(s, b.key);
    if (!s.town.built[b.key] || !d) return '';
    var ml = maxLife(b.key), lf = ml - d, ratio = H.reduce('repairRatio', K.RepairRatio, s), max = Math.ceil(d / ratio);
    return '<div class="bar bad" title="Vie du chantier"><i style="width:' + Math.round(100 * lf / ml) + '%"></i></div>' +
      '<div class="small">Endommagé : ' + lf + '/' + ml + ' points de vie' + (b.def ? ', défense ' + Math.floor(b.def * lf / ml) + ' au lieu de ' + b.def : '') + '. ' +
      '1 PA répare ' + ratio + ' point' + (ratio > 1 ? 's' : '') + '.</div>' +
      '<div class="row"><button data-act="repair" data-args=\'' + JSON.stringify([b.key, 1]) + '\'>Réparer (1 PA)</button>' +
      (max > 1 ? '<button data-act="repair" data-args=\'' + JSON.stringify([b.key, Math.min(max, s.me.pa + s.me.techPA)]) + '\'>Tout réparer (' + max + ' PA)</button>' : '') + '</div>';
  });
  H.onUI('townBuild', function (s) {
    if (!mode(s).hardcore) return '';
    return '<p class="small"><strong>Pandémonium</strong> : les zombies arrêtés par les défenses abîment les chantiers (un point de dégât pour ' + K.BuildingAttackDamageRatio +
      ' zombies). Un chantier abîmé défend moins bien ; s\'il n\'a plus de vie, il est détruit et doit être reconstruit. Les chantiers d\'eau, les merveilles et le Chemin de ronde sont incassables.</p>';
  });
  H.onUI('outside', function (s) {
    if (!nightMods(s)) return '';
    return '<div class="box"><h2>La nuit tombe</h2><p class="small">En région éloignée, les fouilles sont plus difficiles la nuit : −20 % de chances, ou seulement −5 % si une lampe ou une torche est <strong>posée au sol</strong> dans la zone. Fouiller un bâtiment ou une zone épuisée : −10 %.</p></div>';
  });

  // choix du mode sur l'écran de départ (mémorisé pour la prochaine partie)
  var PREF = 'kotiontwin:hordes:mode', chosen = 'rne';
  try { var pv = localStorage.getItem(PREF); if (MODES[pv]) chosen = pv; } catch (e) { /* hors navigateur */ }
  H.onUI('start', function () {
    return '<div class="box modes"><h2>Choisissez le type de ville</h2><div class="jobs">' + LIST.map(function (k) {
      var m = MODES[k];
      return '<button class="job' + (k === chosen ? ' on' : '') + '" data-mode="' + k + '"><b>' + H.esc(m.name) + '</b><span>' + H.esc(m.desc) + '</span></button>';
    }).join('') + '</div><p class="small">Le type de ville s\'applique à la prochaine nouvelle partie. Règles et valeurs tirées du code de Hordes (régions éloignées, Pandémonium).</p></div>';
  });
  H.onUI('click', function (t, ds) {
    if (!ds.mode || !MODES[ds.mode]) return false;
    chosen = ds.mode;
    try { localStorage.setItem(PREF, chosen); } catch (e) { /* rien */ }
    [].forEach.call(document.querySelectorAll('[data-mode]'), function (b) { b.classList.toggle('on', b.getAttribute('data-mode') === chosen); });
    return true;
  });
  var newGame = H.newGame;
  H.newGame = function (opts) { opts = Object.assign({}, opts); if (!opts.mode) opts.mode = chosen; return newGame(opts); };
  H.onUI('pills', function (s) {
    if (!s.mode) return '';
    var m = mode(s);
    return '<span class="pill' + (m.hardcore ? ' warn' : '') + '" title="' + H.esc(m.desc) + '">' + H.esc(m.name) + '</span>';
  });
  H.onUI('over', function (s) { return s.mode ? '<p class="small">Type de ville : <strong>' + H.esc(mode(s).name) + '</strong>.</p>' : ''; });

  H.mode = mode;
  H.modes = { list: LIST, MODES: MODES, K: K, life: life, maxLife: maxLife, isNight: isNight };
})(typeof window !== 'undefined' ? window : globalThis);
