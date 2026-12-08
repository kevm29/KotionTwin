// Hordes — IA « stratège » des citoyens simulés (référence d'équilibrage).
//
// Les règles ne changent pas : effort de chaque citoyen, rendement et risque des expéditions, PA mis dans les chantiers,
// attaque, maisons, veilles. Seules les DÉCISIONS des citoyens sont remplacées (engine.js, simulateCitizens) :
//   - qui part en expédition, qui construit, qui améliore sa maison (rôle du jour) ;
//   - quel chantier lancer (valeur réelle en défense, calculée avec cityDefense, contre le coût en PA et en ressources) ;
//   - quand et qui veille (selon l'estimation de la tour de guet, jamais selon l'attaque réelle) ;
//   - aucun vol à la banque, votes d'évolution utiles.
// Activée par newGame({ ia: 'stratege' }) ; sans cela, les citoyens gardent le comportement d'origine.
// Paramètres réglables : Hordes.iaParams (voir src/hordes/sim.js, variable IA_PARAMS).
(function (root) {
  var H = root.Hordes, _ = H._, D = H.D, BUILD = H.BUILD, ITEM = H.ITEM;
  var KEY = 'stratege';

  // réglages trouvés par recherche (src/hordes/sim.js) ; un objet par mode, valeurs par défaut dans base
  var P = H.iaParams = {
    base: {
      expDays: 3,       // jours d'exploration massive
      expFrac: 0.6,     // part des citoyens en expédition pendant ces jours
      expMaxRisk: 12,   // ensuite, on n'explore que si le risque de mort (%) reste sous ce seuil
      expLate: 0.25,
      expNeedRisk: 12,  // seuil de risque quand la ville n'a pas encore sa pompe et manque d'eau    // part d'explorateurs (au plus) une fois les premiers jours passés
      homeDay: 99,      // à partir de ce jour, des citoyens passent leur journée sur leur maison (99 : jamais, le métal va aux chantiers)
      homeFrac: 0.25,   // part des citoyens qui y consacrent leur journée
      homeMax: 8,       // niveau de maison visé
      resW: 1.5,        // poids d'une ressource commune (bois) dans le coût d'un chantier, en PA
      watchMargin: 2,   // les veilleurs couvrent le débordement estimé × cette marge
      watchQ: 1,        // débordement calculé sur le haut de la fourchette de la tour de guet
      watchSlack: 0,    // on veille aussi quand la défense ne dépasse l'estimation que de si peu
      tempMargin: 1.1,  // défenses temporaires : couvrir l'attaque estimée × cette marge
      concrCap: 10,     // murs de béton gardés en stock
      horizon: 24,      // jour visé pour l'eau (rationnement, chantiers d'eau, pompe)
      rareCap: 10,      // pièces rares (pièces mécaniques, plaques) gardées en stock
      meExpDays: 1,     // vous (le joueur) : expédition dans le désert chaque jour jusqu'à ce jour inclus (1 : le premier jour, le meilleur réglage trouvé)
      meExpEvery: 99,   // puis un jour sur meExpEvery,
      meExpMax: 0,      // jusqu'à ce jour
      meDanger: 2       // traverse une case où les zombies dépassent son contrôle d'au plus ce nombre
    },
    rne: { expDays: 2, expFrac: 0.6, expMaxRisk: 5 },
    re: { expDays: 2, expFrac: 0.3, expMaxRisk: 6 },
    pande: { expDays: 1, expFrac: 0.3, expMaxRisk: 4, horizon: 20 }
  };
  function prm(s) {
    var m = s.mode && P[s.mode] ? P[s.mode] : {};
    return Object.assign({}, P.base, m);
  }
  function on(s) { return s.ia === KEY; }
  function modeKey(s) { return H.mode ? H.mode(s).key : 'rne'; }
  var DIFF_RISK = { rne: 0.7, re: 1.2, pande: 2.5 }; // même table que js/modes.js (risque des expéditions simulées)

  // ------------------------------------------------------------------ rareté des ressources (liste de fouille)
  var FREQ = {}, TOT = 0;
  D.dropList.forEach(function (d) { FREQ[d.key] = (FREQ[d.key] || 0) + d.p; TOT += d.p; });
  function resWeight(k, p, s) {
    if (k === 'water' && s) return waterDays(s) < horizon(s) ? 30 : 2;
    if (k === 'wbeam') return resWeight('wood', p) + 3; // l'atelier transforme 1 planche en 1 poutre pour 3 PA
    if (k === 'mbeam') return resWeight('metal', p) + 3;
    var f = FREQ[k] || 0, ref = FREQ.wood || 1;
    return p.resW * Math.min(15, f ? ref / f : 15);
  }

  // ------------------------------------------------------------------ estimation de l'attaque (tour de guet)
  function expectedAttack(s, q) { // q = 0 : bas de la fourchette, 1 : haut
    var e = H.estimate(s, H.watchQuality(s));
    var v = e.min + (e.max - e.min) * (q == null ? 0.75 : q);
    // âmes torturées (js/perso.js) : +4 % d'attaque chacune, 20 % au plus (40 % en Pandémonium) ; la ville les compte
    var n = s.town.hauntedSouls || 0;
    if (n) v *= 1 + Math.min(H.mode && H.mode(s).hardcore ? 0.4 : 0.2, n * 0.04);
    return v;
  }
  function defNow(s) { return H.cityDefense(s).total; }

  // ------------------------------------------------------------------ eau
  // réserve en jours (puits + banque), et horizon : le jour que la ville peut espérer atteindre
  function waterDays(s) {
    var alive = Math.max(1, H.livingInTown(s).length);
    return ((s.town.water || 0) + (s.town.bank.water || 0)) / (alive * 0.7);
  }
  function horizon(s) { return Math.max(0, prm(s).horizon - s.day); }
  // rationnement : quand l'eau ne tiendra pas jusqu'à l'horizon, ceux qui restent en ville ne boivent qu'un jour sur deux
  // (un citoyen meurt au 3e jour sans boire ; la soif ne gêne que les expéditions)
  function drink(s, c) {
    if (c.plan === 'explore' || c.away) return true;
    if (waterDays(s) >= horizon(s)) return true;
    return (c.thirst || 0) >= 1;
  }

  // ------------------------------------------------------------------ rôle du jour
  function riskOf(s, c) {
    return (2 + s.day * 1.3 + (c.job === 'eclair' ? -3 : 0) + (c.thirst ? 6 : 0)) * (DIFF_RISK[modeKey(s)] || 1);
  }
  function homeReady(s, c, p) {
    var nx = D.home[c.home + 1];
    if (!nx || c.home >= p.homeMax) return false;
    return nx.req.every(function (q) { return (s.town.bank[q.key] || 0) >= q.n; });
  }
  function planDay(s, news) {
    var p = prm(s);
    var alive = s.citizens.filter(function (c) { return c.alive && !c.banned; });
    alive.forEach(function (c) { c.thief = false; c.away = false; c.plan = 'build'; });
    // explorateurs : éclaireurs et fouineurs d'abord, puis les plus motivés ; jamais au-dessus du risque toléré
    var frac = s.day <= p.expDays ? p.expFrac : p.expLate;
    // petite ville (js/petiteville.js) : arrondi tiré au sort, sinon 3 habitants × 25 % ne donnaient jamais d'explorateur
    var x = alive.length * frac, n = s.habitants ? Math.floor(x) + (_.rnd(s, 100) < (x % 1) * 100 ? 1 : 0) : Math.round(x);
    var cand = alive.filter(function (c) { return s.day <= p.expDays || riskOf(s, c) <= p.expMaxRisk; });
    cand.sort(function (a, b) { return score(b) - score(a); });
    function score(c) { return (c.job === 'collec' ? 3 : c.job === 'eclair' ? 2.5 : 0) + (c.zeal || 1) * 2; }
    cand.slice(0, n).forEach(function (c) { c.away = true; c.plan = 'explore'; c.back = 19 * 60 + _.rnd(s, 150); c.leave = H.DAY_START; });
    if (cand.slice(0, n).length && s.town.door !== 'open') s.town.door = 'open';
    // maisons
    if (s.day >= p.homeDay) {
      var h = alive.filter(function (c) { return c.plan === 'build' && c.home < p.homeMax; }).sort(function (a, b) { return a.home - b.home; });
      h.slice(0, Math.round(alive.length * p.homeFrac)).forEach(function (c) { c.plan = 'home'; });
    }
  }
  H.on('newGame', function (s) { if (on(s)) planDay(s); });
  H.on('newDay', function (s, news) { if (on(s)) planDay(s, news); });

  // ------------------------------------------------------------------ choix des chantiers
  function marginal(s, k) { // défense gagnée si le chantier k était construit ce soir
    var before = defNow(s);
    s.town.built[k] = s.day;
    var after = defNow(s);
    delete s.town.built[k];
    return after - before;
  }
  function utility(s, b) { // valeur des chantiers sans défense directe, en équivalent défense
    var alive = H.livingInTown(s).length, k = b.key, v = 0;
    // eau : réserve en jours (puits + banque) ; sous 10 jours, les chantiers d'eau passent en tête
    var days = waterDays(s), hz = horizon(s);
    var urgent = days < Math.min(10, hz) ? 12 : days < hz ? 3 : 0.3;
    var W = _.WATER_BUILD[k];
    if (W) v += W * urgent;
    if (k === 'pump') v += 25 * urgent; // et parent de tous les chantiers d'eau
    if (k === 'hydro') v += 15 * urgent;
    if (k === 'command') v += s.day < 10 ? 200 : 60; // atelier : poutres, et parent de nombreux chantiers
    if (k === 'tower') v += 60;
    if (k === 'roundPath') v += 150; // veilles
    if (k === 'fondations') v += 80;
    if (k === 'tempDefBase') v += 60;
    if (k === 'architectoire' || k === 'buildingRegistry') v += 30;
    // enfants débloqués (comme bestBuilding)
    var child = 0;
    D.buildings.forEach(function (c) { if (c.parent === k && !c.temp && (c.drop === 'b' || s.town.unlocked[c.key])) child = Math.max(child, c.def || 0); });
    return v + 0.6 * child;
  }
  function canStart(s, b) { // ressources présentes (en comptant les poutres que l'atelier peut tirer du bois et du métal)
    if (s.town.progress[b.key] != null) return true;
    var stock = {};
    var bres = H.buildRes(s, b);
    return bres.every(function (r) {
      var have = s.town.bank[r.key] || 0;
      if (have >= r.n) return true;
      var src = s.town.built.command && { wbeam: 'wood', mbeam: 'metal' }[r.key];
      if (!src) return false;
      var need = r.n - have, used = stock[src] || 0;
      var other = bres.filter(function (q) { return q.key === src; }).reduce(function (a, q) { return a + q.n; }, 0);
      if ((s.town.bank[src] || 0) - other - used < need) return false;
      stock[src] = used + need;
      return true;
    });
  }
  function choose(s, pa) {
    var p = prm(s);
    var att = expectedAttack(s), def = defNow(s), deficit = att * p.tempMargin - def;
    var best = null, bestScore = 0;
    D.buildings.forEach(function (b) {
      if (!H.available(s, b) || !canStart(s, b)) return;
      var started = s.town.progress[b.key] != null;
      var cost = H.buildCost(s, b), left = cost - (s.town.progress[b.key] || 0);
      if (b.temp && left > pa) return; // une défense temporaire inachevée ce soir ne sert à rien
      var gain = marginal(s, b.key);
      if (b.temp) { if (deficit <= 0) return; gain = Math.min(gain, deficit + 20); }
      var val = gain + (b.temp ? 0 : utility(s, b));
      if (val <= 0) return;
      var res = started ? 0 : H.buildRes(s, b).reduce(function (a, r) { return a + r.n * resWeight(r.key, p, s); }, 0);
      var sc = val / (left + res + 1);
      if (!b.temp && !utility(s, b) && gain < left / 3) return; // moins bien que des remparts de fortune
      if (started) sc *= 1.5;
      if (sc > bestScore) { bestScore = sc; best = b; }
    });
    return best;
  }

  // ------------------------------------------------------------------ atelier de la ville
  // Les citoyens vident la banque de ce qui ne sert à rien tel quel, avec les actions normales des objets :
  // ouvrir les boîtes (outil d'ouverture présent en banque si besoin), déballer les paquets de ressources,
  // couler les blocs de béton (1 ration d'eau), et transformer à l'Atelier (3 PA, 2 avec la Manufacture)
  // la ferraille abîmée, les caisses de matériel, etc., quand la ville manque du résultat.
  var WANT = {};
  D.buildings.forEach(function (b) { b.res.forEach(function (r) { WANT[r.key] = 1; }); });
  D.home.forEach(function (h) { h.req.forEach(function (r) { WANT[r.key] = 1; }); });
  function hasTool(s, typ) { return Object.keys(s.town.bank).some(function (k) { return s.town.bank[k] > 0 && k.indexOf('!') < 0 && H.hasType(k, typ); }); }
  function atelier(s, pa) {
    var bank = s.town.bank, p = prm(s), alive = H.livingInTown(s).length;
    var water = (s.town.water || 0) + (bank.water || 0);
    Object.keys(bank).forEach(function (k) {
      var d = ITEM[k], n = bank[k];
      if (!d || !n || k.indexOf('!') >= 0) return;
      var reps = H.repOf(k);
      if (!reps) return;
      if (d.action === 'open' && H.hasType(k, 'Box') && !H.hasType(k, 'Food') && k !== 'food_bag') {
        var ok = H.hasType(k, 'OpenBox') || hasTool(s, H.hasType(k, 'FragileBox') ? 'Slasher' : 'Opener');
        if (!ok) return;
        for (var i = 0; i < n; i++) { var got = _.pick(s, reps).replace(/\s/g, ''); _.bankTake(s, k); if (ITEM[got]) _.bankAdd(s, got); }
      } else if (d.action === 'openMulti') {
        for (var j = 0; j < n; j++) { _.bankTake(s, k); if (ITEM[reps[0]]) _.bankAdd(s, reps[0]); if (d.parts && ITEM[d.parts[0]]) _.bankAdd(s, d.parts[0]); }
      }
    });
    // béton : 1 ration d'eau par mur, si l'eau ne manque pas
    while ((bank.concrete || 0) > 0 && (bank.concrWall || 0) < p.concrCap && water > alive * 8 && bank.water > 0) {
      _.bankTake(s, 'concrete'); _.bankTake(s, 'water'); _.bankAdd(s, 'concrWall'); water--;
    }
    if (!s.town.built.command) return pa;
    var cost = s.town.built.factory ? 2 : 3;
    var REF = { metal_bad: ['metal', 999], wood_bad: ['wood', 40], wood_log: ['wood', 40], out_def_broken: ['wood', 40],
      meca_box: ['mecaParts', p.rareCap], electro_box: ['mecaParts', p.rareCap], plate_raw: ['plate', p.rareCap] };
    Object.keys(REF).forEach(function (k) {
      var to = REF[k][0], cap = REF[k][1];
      while ((bank[k] || 0) > 0 && (bank[to] || 0) < cap && pa >= cost) { _.bankTake(s, k); _.bankAdd(s, H.repOf(k)[0]); pa -= cost; }
    });
    return pa;
  }
  H.on('citizensPA', function (pa, s) { return on(s) ? atelier(s, pa) : undefined; });

  // ------------------------------------------------------------------ votes d'évolution (js/ville.js)
  // Tous les citoyens votent pour la même évolution : la plus utile en défense, ou la pompe si l'eau manque.
  function bestUpgrade(s) {
    var V = root.HORDES_VILLE, up = s.town.up;
    if (!V || !up) return null;
    var best = null, bestV = 0, def0 = defNow(s), wd = waterDays(s), hz = horizon(s);
    Object.keys(V.up).forEach(function (k) {
      if (!s.town.built[k] || !BUILD[k]) return;
      var lvl = up[k] || 0;
      if (lvl >= V.up[k].length - 1) return;
      up[k] = lvl + 1; var v = defNow(s) - def0; up[k] = lvl;
      var lv = V.up[k][lvl + 1];
      if (k === 'pump' && lv && lv.v) v += wd < hz ? lv.v * 10 : lv.v;
      if (k === 'architectoire') v += s.day < 10 ? 40 : 5;
      if (k === 'command') v += s.day < 12 ? 30 : 0;
      if (v > bestV) { bestV = v; best = k; }
    });
    return best;
  }
  H.on('citizensDay', function (s) {
    if (!on(s) || !s.town.upVotes) return;
    var k = bestUpgrade(s);
    if (k) s.town.upVotes[k] = (s.town.upVotes[k] || 0) + s.citizens.filter(function (c) { return c.alive; }).length;
  });

  // ------------------------------------------------------------------ veilles
  function watch(s, alive) {
    var p = prm(s);
    alive.forEach(function (c) { c.watch = false; });
    var over = expectedAttack(s, p.watchQ) - defNow(s);
    if (over <= -p.watchSlack) return;
    over = Math.max(over, p.watchSlack);
    var need = over * p.watchMargin;
    var G = H.G, list = alive.filter(function (c) { return !c.away && (c.guards || 0) < 6; });
    function gdef(c) { return G.base + ((G.jobs[c.job] || {}).def || 0) + (c.gear || 0); }
    function death(c) { return Math.max(0, 5 - ((G.jobs[c.job] || {}).surv || 0) + 5 * (c.guards || 0)); }
    list.sort(function (a, b) { return gdef(b) / (1 + death(b)) - gdef(a) / (1 + death(a)); });
    for (var i = 0; i < list.length && need > 0; i++) { list[i].watch = true; need -= gdef(list[i]); }
  }

  // ------------------------------------------------------------------ expédition du joueur (vraies règles du désert)
  // Le personnage sort avec une ration d'eau (et de quoi manger si la banque en a), s'éloigne tant qu'il garde de quoi
  // rentrer, fouille les cases encore riches où les zombies ne sont pas plus nombreux que lui, explore les bâtiments,
  // boit quand il n'a plus de PA, garde dans son sac ce qui sert aux chantiers, et rentre avant le soir.
  // Il voit le nombre de zombies des cases voisines (comme un joueur qui regarde la carte et ses marqueurs).
  function itemValue(s, k) {
    if (!k || !ITEM[k]) return 0;
    if (k === 'water') return 6;
    if (/^bplan_/.test(k)) return 8;
    var w = 0;
    if (WANT[k]) w = 2 + Math.min(6, resWeight(k, prm(s)) / 3);
    if (H.hasType(k, 'Food') || H.hasType(k, 'Drug') || H.hasType(k, 'Alcohol')) w = Math.max(w, 3);
    if (H.hasType(k, 'Armor') || H.hasType(k, 'Weapon') || H.hasType(k, 'Box') || H.hasType(k, 'Bag')) w = Math.max(w, 2.5);
    if (H.repOf(k)) w = Math.max(w, 1.5);
    return w || 0.5;
  }
  function wantsExpedition(s) {
    var p = prm(s);
    if (s.me.wounded || s.me.terror) return false;
    if (s.day <= p.meExpDays) return true;
    return s.day % p.meExpEvery === 0 && s.day <= p.meExpMax;
  }
  function expedition(s, A) {
    var me = s.me, bank = s.town.bank, p = prm(s);
    // sac vidé à la banque (armes de la veille, etc.), sauf l'outil de métier et les sacs
    for (var bi = me.bag.length - 1; bi >= 0; bi--) { var bk = me.bag[bi].k; if (!(H.hasType(bk, 'JobTool') || H.hasType(bk, 'SoulLocked') || H.hasType(bk, 'Bag') || H.hasType(bk, 'Control') || H.hasType(bk, 'Camo')) && bk !== 'water') A('deposit', 'bag', bi); }
    // provisions : la ration du puits reste dans le sac, et de quoi manger
    if (!A('takeWater').ok) A('withdraw', 'water');
    var food = Object.keys(bank).filter(function (k) { return bank[k] > 0 && k.indexOf('!') < 0 && H.hasType(k, 'Food') && ITEM[k].action === 'eat'; })[0];
    if (food) A('withdraw', food);
    // un sac de plus si la banque en a
    ['bagxl', 'bag', 'pocketBelt', 'cart'].forEach(function (k) { if (bank[k] && !me.bag.some(function (i) { return H.hasType(i.k, 'Bag'); })) A('withdraw', k); });
    if (s.town.door !== 'open' && !A('door').ok) return false;
    if (!A('goOut').ok) return false;
    var deadline = Math.min(H._.homeDeadline(s), 20 * 60 + 30) - 15; // les portes peuvent être refermées après 19 h
    var cx = s.map.cx, cy = s.map.cy, guard = 0;
    function dist() { return Math.abs(me.x - cx) + Math.abs(me.y - cy); }
    function zoneAt(dx, dy) { return H._.zone(s, me.x + dx, me.y + dy); }
    function refuel() {
      if (me.pa > 0) return;
      var i = me.bag.findIndex(function (x) { return x.k === 'water'; });
      if (i >= 0 && !me.drank) { A('use', 'bag', i); return; }
      i = me.bag.findIndex(function (x) { return H.hasType(x.k, 'Food') && ITEM[x.k].action === 'eat'; });
      if (i >= 0 && !me.ate) A('use', 'bag', i);
    }
    function paLeft() { // PA encore disponibles aujourd'hui (eau et repas compris)
      var pa = me.pa;
      if (!me.drank && me.bag.some(function (x) { return x.k === 'water'; })) pa += H.maxPA(s);
      if (!me.ate && me.bag.some(function (x) { return H.hasType(x.k, 'Food') && ITEM[x.k].action === 'eat'; })) pa += H.maxPA(s);
      return pa;
    }
    function keep(k) { return H.hasType(k, 'JobTool') || H.hasType(k, 'SoulLocked') || H.hasType(k, 'Bag') || H.hasType(k, 'Control') || H.hasType(k, 'Camo'); }
    function keepBest() { // sac plein : l'objet trouvé reste par terre, sauf s'il vaut mieux que le moins utile du sac
      var z = H.curZone(s), g = z.items[z.items.length - 1];
      if (!g) return;
      if (H._.canCarry(s, g.k)) { A('take', z.items.length - 1); return; }
      var worst = -1, wv = itemValue(s, g.k);
      me.bag.forEach(function (it, i) { if (keep(it.k)) return; var v = itemValue(s, it.k); if (v < wv) { wv = v; worst = i; } });
      if (worst < 0) return;
      A('drop', worst);
      var gi = z.items.indexOf(g);
      if (gi >= 0) A('take', gi);
    }
    function safe(z) { return z && !H.isCity(s, z) && z.z <= H.control(s); }
    while (me.alive && me.out && guard++ < 200) {
      refuel();
      var z = H.curZone(s);
      if (H.zoneLost(s)) { if (!me.wounded) A('flee'); else if (me.pa > 0) A('wrestle'); else break; continue; }
      var home = dist(), timeHome = s.time + home * H._.MOVE_TIME + 20;
      var mustGo = timeHome >= deadline || paLeft() <= home || me.thirst >= 1 && !me.bag.some(function (x) { return x.k === 'water'; });
      var full = me.bag.length >= H.bagCapacity(s) && me.bag.every(function (it) { return itemValue(s, it.k) >= 4 || keep(it.k); });
      if (mustGo || full) { if (H.ia.debug) H.ia.debug('retour', { mustGo: mustGo, full: full, time: s.time, deadline: deadline, pa: me.pa, paLeft: paLeft(), home: home, thirst: me.thirst, bag: me.bag.map(function (x) { return x.k; }) }); break; }
      // sur place : bâtiment, puis fouille si la case n'est pas épuisée et que le temps le permet
      if (!H.isCity(s, z) && !H.outnumbered(s)) {
        if (H._.isBuilding(z) && !z.dig && !(me.explored[me.x + ',' + me.y])) { A('explore'); keepBest(); continue; }
        var dur = me.job === 'collec' ? D.const.GatherTimeShort : D.const.GatherTime;
        if (z.drop > 0 && s.time + dur + home * H._.MOVE_TIME + 20 < deadline) { A('search'); keepBest(); continue; }
      }
      // sinon : case voisine sûre et riche, en s'éloignant tant qu'on garde de quoi rentrer
      var best = null, bv = -1;
      [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(function (d) {
        var n = zoneAt(d[0], d[1]);
        if (!n || H.isCity(s, n)) return;
        // une case où les zombies sont plus nombreux se traverse (30 min de répit), sans s'y arrêter ; risque de blessure en repartant
        var danger = safe(n) ? 0 : n.z - H.control(s);
        if (danger > p.meDanger || me.wounded && danger > 0) return;
        var nd = Math.abs(n.x - cx) + Math.abs(n.y - cy);
        if (paLeft() - 1 < nd + 1) return;
        var v = Math.min(n.drop, 6) - 3 * danger + (H._.isBuilding(n) && !n.dig && !me.explored[n.x + ',' + n.y] ? 5 : 0) + (nd > home ? 1 : 0) + H._.rnd(s, 3) / 2;
        if (v > bv) { bv = v; best = d; }
      });
      if (!best || me.pa <= 0) { if (H.ia.debug) H.ia.debug('bloqué', { best: best, pa: me.pa, paLeft: paLeft(), home: home, z: z.z, drop: z.drop }); break; }
      A('move', best[0], best[1]);
    }
    // retour : le plus court chemin, en évitant les cases où l'on serait encerclé
    guard = 0;
    while (me.alive && me.out && guard++ < 60) {
      refuel();
      if (H.isCity(s, H.curZone(s))) {
        if (s.town.door !== 'open') { var r = A('knock'); if (!r.ok || s.town.door !== 'open') { if (H._.doorLocked(s)) A('knockHard'); } }
        if (s.town.door === 'open') A('enterTown');
        if (me.out && s.time >= H.DAY_END) break;
        if (me.out) continue;
        break;
      }
      if (H.zoneLost(s)) { if (!me.wounded) A('flee'); else if (me.pa > 0) A('wrestle'); else break; continue; }
      var steps = [];
      if (me.x !== cx) steps.push([me.x < cx ? 1 : -1, 0]);
      if (me.y !== cy) steps.push([0, me.y < cy ? 1 : -1]);
      steps.sort(function (a, b) { var za = zoneAt(a[0], a[1]), zb = zoneAt(b[0], b[1]); return (za ? za.z : 99) - (zb ? zb.z : 99); });
      if (me.pa <= 0 || !A('move', steps[0][0], steps[0][1]).ok) break;
    }
    if (!me.out) { // statistiques pour le simulateur : objets rapportés
      var st = H.ia.stats; st.trips++; me.bag.forEach(function (it) { if (!keep(it.k) && it.k !== 'water') st.items++; });
    }
    return !me.out; // coincé dehors : la nuit tranchera
  }

  // soins (js/perso.js) : une blessure non soignée s'infecte à minuit, et l'infection tue une nuit sur deux
  function heal(s, A) {
    var me = s.me, bank = s.town.bank;
    function useFromBank(k) { if (!bank[k] || !A('withdraw', k).ok) return false; return A('use', 'bag', s.me.bag.length - 1).ok; }
    if (me.infected && !useFromBank('disinfect')) A('infirmary');
    if (me.wounded && !useFromBank('bandage') && !useFromBank('medic')) A('infirmary', 'wound');
  }

  // ------------------------------------------------------------------ le joueur joué par l'IA (simulateur)
  // boire, améliorer sa maison avec les ressources de la banque, puis mettre ses PA dans le chantier choisi par l'IA
  function playMe(s) {
    var A = function () { return H.act.apply(null, [s].concat([].slice.call(arguments))); };
    var bank = s.town.bank;
    // expédition (paramètres meExpDays, meExpEvery, meExpMax) ; au retour, le reste de la journée se passe en ville
    heal(s, A);
    if (wantsExpedition(s)) { if (!expedition(s, A)) return; heal(s, A); }
    if (!s.me.drank && !A('takeWater').ok) A('withdraw', 'water');
    var w = s.me.bag.findIndex(function (i) { return i.k === 'water'; }); if (w >= 0) A('use', 'bag', w);
    else { w = s.me.chest.findIndex(function (i) { return i.k === 'water'; }); if (w >= 0) A('use', 'chest', w); }
    // objets qui s'installent dans la maison (coffre agrandi, défense) : pris à la banque et posés tout de suite
    ['home_box_xl', 'home_box', 'home_def'].forEach(function (k) {
      while ((bank[k] || 0) > 0 && A('withdraw', k).ok) A('use', 'bag', s.me.bag.length - 1);
    });
    // maison : les niveaux à 7 PA demandent un coup à boire (+2 PA) quand la banque en a
    for (var g = 0; g < 4; g++) {
      var nx = D.home[s.me.home + 1];
      if (!nx || !nx.req.every(function (r) { return (bank[r.key] || 0) >= r.n; })) break;
      if (s.me.pa < nx.pa && !s.me.drunk) {
        var al = ['vodka', 'rhum', 'guiness', 'festbier'].filter(function (k) { return bank[k]; })[0];
        if (al && A('withdraw', al).ok) A('use', 'bag', s.me.bag.length - 1);
      }
      if (s.me.pa < nx.pa) break;
      nx.req.forEach(function (r) { for (var n = 0; n < r.n; n++) A('withdraw', r.key); });
      if (!A('homeUp').ok) break;
    }
    for (var i = s.me.bag.length - 1; i >= 0; i--) { var k = s.me.bag[i].k; if (k !== 'water' && !H.hasType(k, 'JobTool') && !H.hasType(k, 'SoulLocked')) A('deposit', 'bag', i); }
    for (g = 0; g < 5 && s.me.pa + (s.me.techPA || 0) > 0; g++) {
      var b = choose(s, s.me.pa);
      if (!b || (s.town.progress[b.key] == null && H.missingRes(s, b).length)) break;
      if (!A('build', b.key, s.me.pa + (s.me.techPA || 0)).ok) break;
    }
    // petite ville (js/petiteville.js) : les PA restants vont dans les remparts de fortune, comme pour les autres habitants
    if (H.A.fortify && s.me.pa >= 3) A('fortify', s.me.pa);
    // le soir : objets de défense dans le coffre (+1 à la maison chacun) et armes dans le sac pour défendre sa porte
    var armor = Object.keys(bank).filter(function (k) { return bank[k] > 0 && k.indexOf('!') < 0 && H.hasType(k, 'Armor') && !H.hasType(k, 'Critical'); });
    for (g = 0; g < 20 && s.me.chest.length < H.chestCapacity(s) && armor.length; g++) {
      var ak = armor[0];
      if (!A('withdraw', ak).ok) { armor.shift(); continue; }
      A('toChest', s.me.bag.length - 1);
      if (!bank[ak]) armor.shift();
    }
    var weapons = Object.keys(bank).filter(function (k) { return bank[k] > 0 && k.indexOf('!') < 0 && H.hasType(k, 'Weapon') && /^(combatHit|grenade)$/.test(ITEM[k].action || ''); })
      .sort(function (x, y) { return (ITEM[y].power || 0) - (ITEM[x].power || 0); });
    for (g = 0; g < 20 && weapons.length && s.me.bag.length < H.bagCapacity(s); g++) {
      if (!A('withdraw', weapons[0]).ok || !bank[weapons[0]]) weapons.shift();
    }
  }

  H.AI[KEY] = {
    plan: function (s, c, explorer) {
      if (c.plan === 'home') return homeReady(s, c, prm(s)) ? 'home' : 'build';
      return c.plan || (explorer ? 'explore' : 'build');
    },
    building: function (s, pa) { return choose(s, pa); },
    watch: watch,
    drink: drink
  };
  H.ia = { stats: { trips: 0, items: 0 }, playMe: playMe, params: P, prm: prm, expectedAttack: expectedAttack, choose: choose, marginal: marginal };
})(typeof window !== 'undefined' ? window : globalThis);
