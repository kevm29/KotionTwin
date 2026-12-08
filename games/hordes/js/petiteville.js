/*
 * Hordes : petites villes (3 à 10 habitants), pour préparer une ville de 3 à 5 joueurs.
 *
 * Une ville de Hordes est faite pour 40 citoyens : l'attaque, le coût des chantiers, le puits, la banque de départ et
 * la richesse du désert supposent 40 paires de bras. Ce module met toute l'économie à l'échelle d'une ville de n
 * habitants (newGame({ habitants: n }), s.habitants), sans toucher aux règles des villes de 40.
 *
 * Leviers (tous réglables dans Hordes.petiteVille.params, valeurs trouvées par simulation : src/hordes/sim.js) :
 *   attaque       nombre de zombies × coefficient (par mode et par taille de ville)
 *   chantiers     coût en PA et en ressources × coefficient, avec un plancher (un gros chantier reste un objectif)
 *   puits/banque  eau du puits et ressources de départ au prorata des habitants (avec un minimum)
 *   désert        objets par case (fouilles avant épuisement) et repousse des cases, sac à dos agrandi
 *   expéditions   rendement des expéditions des habitants simulés (équivalent du désert plus riche et du sac plus grand)
 *   attaque des maisons : le plancher de 15 maisons d'origine (HordeAttack) devient le nombre d'habitants
 *   tour de guet  la qualité de l'estimation ne dépend plus du nombre d'habitants (sinon une petite ville veille à l'aveugle)
 *   règles sociales : pas de chaos (seuil de 10 survivants) ni de citoyens bloqués dans le désert (invention solo)
 *
 * D'après le code d'origine (db/Map.hx, getDiff) : l'attaque était déjà multipliée par max(0,6 ; min(1 ; 2 × joueurs / 40)),
 * c'est-à-dire ×0,6 sous 12 joueurs. C'est très loin de suffire : une ville de 4 a dix fois moins de bras qu'une ville de 40.
 */
(function (root) {
  'use strict';
  var H = root.Hordes, _ = H._, C = H.D.const, ITEM = H.ITEM;
  var FULL = C.MaxPlayers || 40;

  // ------------------------------------------------------------------ réglages
  // k = habitants / 40. Chaque coefficient vaut k^exposant (1 : proportionnel, 0 : inchangé), puis × un facteur.
  var P = {
    base: {
      attack: 1, attackMul: 1,     // attaque × k^attack × attackMul (k = habitants / 40 : l'attaque suit le nombre d'habitants)
      cost: 0.5, costMul: 1,       // PA des chantiers × k^cost (× 0,32 à 4 habitants), au moins costMin, jamais plus que l'original
      costMin: 3,
      res: 0.5, resMul: 1,         // ressources des chantiers × k^res, arrondi au supérieur (au moins 1)
      water: 1, waterMul: 3, waterMin: 10, // eau du puits × 3k (4 habitants : 135 → 40 rations), au moins waterMin
      bank: 0.5, bankMul: 1,       // banque de départ × k^bank
      rare: 5,                     // objets rares utiles aux chantiers (tube, pièces mécaniques, piles...) : fréquence × rare
      yield: 1.5,                  // rendement des expéditions simulées (= désert plus riche et sac plus grand pour un joueur)
      drop: 1.5, regen: 1.5, bag: 1, // désert pour le joueur : objets par case × drop, repousse × regen, places de sac en plus
      pa: 1,                       // PA mis dans les chantiers par les habitants simulés
      fort: true,                  // remparts de fortune (PA restants → défense, 3 PA = 1) : habitants simulés ET joueur
      risk: 1,                     // risque de mort en expédition des habitants simulés
      watchFull: true,             // la tour de guet estime comme une ville pleine
      housesFloor: 0,              // plancher de maisons attaquées (0 : le nombre d'habitants)
      chaos: false,                // garder le chaos à 10 survivants (règle d'origine)
      stranded: false              // garder les citoyens bloqués dans le désert (invention solo)
    },
    rne: {}, re: {}, pande: {}
  };
  // réglages par taille (par-dessus base puis le mode) : P.size[n] = { all: {...}, rne: {...}, re: {...}, pande: {...} }.
  // attackMul trouvé par « node src/hordes/petite-ville.js regle 200 » : même durée moyenne qu'une ville de 40 (17,6 / 14,1 / 11,8 jours).
  P.size = {
    3: { rne: { attackMul: 1.04 }, re: { attackMul: 1.09 }, pande: { attackMul: 1.05 } },
    4: { rne: { attackMul: 1.16 }, re: { attackMul: 1.18 }, pande: { attackMul: 1.08 } },
    5: { rne: { attackMul: 1.18 }, re: { attackMul: 1.11 }, pande: { attackMul: 1.06 } }
  };
  H.petiteVille = { params: P, prm: prm, active: active, k: k };

  function active(s) { return !!(s && s.habitants && s.habitants < FULL); }
  function k(s) { return Math.max(1, s.habitants) / FULL; }
  function prm(s) {
    var m = s.mode && P[s.mode] ? s.mode : 'rne', z = P.size[s.habitants] || {};
    return Object.assign({}, P.base, P[m], z.all || {}, z[m] || {});
  }
  function coef(s, name) { var p = prm(s); return Math.pow(k(s), p[name]) * (p[name + 'Mul'] == null ? 1 : p[name + 'Mul']); }

  // ------------------------------------------------------------------ attaque
  H.on('attackMods', function (am, s) {
    if (!active(s)) return am;
    return { coef: am.coef * coef(s, 'attack'), smooth: am.smooth };
  });
  H.on('attackHouses', function (n, s) { if (active(s)) return prm(s).housesFloor || s.habitants; });
  H.on('watchPeople', function (n, s) { if (active(s) && prm(s).watchFull) return Math.round(n / k(s)); });

  // ------------------------------------------------------------------ chantiers
  H.on('buildCost', function (pa, s, b) {
    if (!active(s)) return pa;
    var p = prm(s);
    return Math.min(pa, Math.max(Math.min(pa, p.costMin), Math.round(pa * coef(s, 'cost'))));
  });
  var resCache = {};
  H.on('buildRes', function (res, s, b) {
    if (!active(s) || !res.length) return res;
    var c = coef(s, 'res'), key = b.key + '|' + c;
    if (!resCache[key]) resCache[key] = res.map(function (r) { return { key: r.key, n: Math.min(r.n, Math.max(1, Math.ceil(r.n * c - 1e-9))) }; });
    return resCache[key];
  });

  // ------------------------------------------------------------------ départ : puits, banque, désert
  H.on('newGame', function (s) {
    if (!active(s)) return;
    var p = prm(s);
    s.town.water = Math.max(p.waterMin, Math.round(s.town.water * coef(s, 'water')));
    var cb = coef(s, 'bank');
    Object.keys(s.town.bank).forEach(function (key) { s.town.bank[key] = Math.max(1, Math.round(s.town.bank[key] * cb)); });
    if (p.drop !== 1) s.map.z.forEach(function (z) { z.drop = Math.round(z.drop * p.drop); z.bdrop = Math.round(z.bdrop * p.drop); });
    _.addLog(s, 'citizen', 'Petite ville de <strong>' + s.habitants + ' habitants</strong> : attaque, chantiers, puits et désert sont mis à l\'échelle.');
  });
  // repousse des cases : on rejoue la part en plus après la nuit (Zone.regen)
  H.on('afterAttack', function (s) {
    if (!active(s)) return;
    var extra = prm(s).regen - 1;
    if (extra <= 0) return;
    s.map.z.forEach(function (z) {
      if (_.isCity(s, z)) return;
      var ch = (z.drop < C.MapRegenSaturate ? 12 : 4) * extra;
      if (_.rnd(s, 100) < ch) z.drop += C.MapRegenDropCount + _.rnd(s, C.MapRegenDropCount);
    });
  });
  H.on('bagCapacity', function (c, s) { if (active(s)) return c + prm(s).bag; });

  // ------------------------------------------------------------------ ce qu'on trouve : objets rares plus fréquents
  // Un chantier demande souvent 1 tube ou 3 pièces mécaniques, qu'on ne peut pas diviser par 10 : une ville de 40 en trouve
  // assez par hasard, une ville de 4 presque jamais. Les ressources de chantier plus rares que 3 % des fouilles voient leur
  // fréquence multipliée par « rare ».
  var NEED = {};
  H.D.buildings.forEach(function (b) { b.res.forEach(function (r) { NEED[r.key] = 1; }); });
  var TOT = 0; H.D.dropList.forEach(function (d) { TOT += d.p; });
  var dropCache = {};
  H.on('dropList', function (list, s) {
    if (!active(s)) return list;
    var r = prm(s).rare;
    if (r === 1) return list;
    if (!dropCache[r]) dropCache[r] = list.map(function (d) { return NEED[d.key] && d.p / TOT < 0.03 ? Object.assign({}, d, { p: d.p * r }) : d; });
    return dropCache[r];
  });

  // ------------------------------------------------------------------ habitants simulés
  H.on('simCitizens', function (o, s) {
    if (!active(s)) return o;
    var p = prm(s);
    return Object.assign({}, o, { yield: o.yield * p.yield, pa: o.pa * p.pa, risk: o.risk * p.risk, fortPA: p.fort ? o.fortPA : 1e9 });
  });

  // ------------------------------------------------------------------ règles sociales
  H.on('chaosLimit', function (n, s) { if (active(s) && !prm(s).chaos) return 0; });
  H.on('strandedCitizens', function (v, s) { if (active(s) && !prm(s).stranded) return false; });

  // ------------------------------------------------------------------ remparts de fortune pour le joueur
  // Les habitants simulés mettent leurs PA restants dans les remparts (engine.js, 3 PA = 1 défense, définitive).
  // Dans une petite ville, le joueur a la même possibilité : sans elle, ses PA n'ont plus d'usage une fois les chantiers finis.
  var FORT_PA = 3;
  H.A.fortify = function (s, n) {
    if (!active(s) || !prm(s).fort) return _.no('Impossible.');
    if (s.me.out) return _.no('Il faut être en ville.');
    n = Math.max(FORT_PA, Math.floor((n || FORT_PA) / FORT_PA) * FORT_PA);
    var e = _.needPA(s, n); if (e) return e;
    _.spendPA(s, n);
    s.town.fort = (s.town.fort || 0) + n / FORT_PA;
    _.addLog(s, 'build', 'Vous avez renforcé les remparts avec ce qui traînait (+' + n / FORT_PA + ' défense).');
    return _.ok('Remparts renforcés : <strong>+' + n / FORT_PA + '</strong> défense, définitive.');
  };
  H.onUI('townBuild', function (s) {
    if (!active(s) || !prm(s).fort) return '';
    var max = Math.floor(s.me.pa / FORT_PA) * FORT_PA;
    return '<div class="box"><h2>Remparts de fortune</h2><p class="small">Petite ville : vos PA en trop peuvent renforcer les remparts avec ce qui traîne ' +
      '(' + FORT_PA + ' PA = 1 point de défense définitif, comme les autres habitants). Remparts actuels : <strong>' + Math.floor(s.town.fort || 0) + '</strong>.</p>' +
      '<div class="row"><button data-act="fortify" data-args="[3]"' + (s.me.pa < FORT_PA ? ' disabled' : '') + '>Renforcer (3 PA)</button>' +
      (max > FORT_PA ? '<button data-act="fortify" data-args="[' + max + ']">Tout mettre (' + max + ' PA)</button>' : '') + '</div></div>';
  });

  // ------------------------------------------------------------------ choix de la taille de ville (écran de départ)
  var PREF = 'kotiontwin:hordes:habitants', SIZES = [40, 5, 4, 3], chosen = 40;
  try { var pv = +localStorage.getItem(PREF); if (SIZES.indexOf(pv) >= 0) chosen = pv; } catch (e) { /* hors navigateur */ }
  H.onUI('start', function () {
    return '<div class="box modes"><h2>Taille de la ville</h2><div class="jobs">' + SIZES.map(function (n) {
      return '<button class="job' + (n === chosen ? ' on' : '') + '" data-habitants="' + n + '"><b>' + (n === 40 ? '40 citoyens' : n + ' habitants') + '</b><span>' +
        (n === 40 ? 'La ville d\'origine : vous et 39 citoyens simulés.' : 'Petite ville (essai de l\'équilibrage 3 à 5 joueurs) : vous et ' + (n - 1) +
          ' habitants qui jouent comme de bons joueurs. Attaque, chantiers, puits et désert à l\'échelle.') + '</span></button>';
    }).join('') + '</div></div>';
  });
  H.onUI('click', function (t, ds) {
    if (!ds.habitants) return false;
    chosen = +ds.habitants;
    try { localStorage.setItem(PREF, String(chosen)); } catch (e) { /* rien */ }
    [].forEach.call(document.querySelectorAll('[data-habitants]'), function (b) { b.classList.toggle('on', +b.getAttribute('data-habitants') === chosen); });
    return true;
  });
  var newGame = H.newGame;
  H.newGame = function (opts) {
    opts = Object.assign({}, opts);
    if (opts.habitants == null && typeof document !== 'undefined' && chosen < FULL) opts.habitants = chosen;
    // les habitants d'une petite ville jouent comme de bons joueurs (js/ia.js), s'il est chargé
    if (typeof document !== 'undefined' && opts.habitants && opts.habitants < FULL && !opts.ia && H.AI.stratege) opts.ia = 'stratege';
    return newGame(opts);
  };

  H.onUI('pills', function (s) { return active(s) ? '<span class="pill" title="Petite ville : attaque, chantiers, puits et désert mis à l\'échelle">' + s.habitants + ' habitants</span>' : ''; });
})(typeof window !== 'undefined' ? window : globalThis);
