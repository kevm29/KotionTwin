/* Hordes solo : interface (DOM). Le moteur est dans engine.js. */
(function () {
  'use strict';
  var H = window.Hordes, D = H.D, ITEM = H.ITEM, BUILD = H.BUILD, OUT = H.OUT, esc = H.esc;
  // morceaux d'interface ajoutés par les extensions (Hordes.onUI(zone, fn)) : chaque fn renvoie du HTML ou rien
  function ext(zone) { var a = [].slice.call(arguments, 1); return (H.ui[zone] || []).map(function (f) { return f.apply(null, a) || ''; }).join(''); }
  var SAVE = 'kotiontwin:hordes:save';
  var s = null, tab = 'ville', lastMsg = null, chosenJob = 'basic', bankQuery = '', bankCat = 'all', bldFilter = 'all';
  var $ = function (id) { return document.getElementById(id); };

  // ------------------------------------------------------------------ sauvegarde, pseudo, score
  function load() { try { var t = localStorage.getItem(SAVE); return t ? JSON.parse(t) : null; } catch (e) { return null; } }
  // une partie en ligne (s.net, js/multi.js) n'écrase jamais la sauvegarde solo : elle se reconstruit depuis le serveur
  function save() { try { if (s && !s.net) localStorage.setItem(SAVE, JSON.stringify(s)); } catch (e) { /* stockage plein ou indisponible */ } }
  function clearSave() { try { localStorage.removeItem(SAVE); } catch (e) { /* rien */ } }
  function pseudo() {
    try { var st = JSON.parse(localStorage.getItem('kotiontwin:v1') || '{}'); if (st.pseudo) return st.pseudo; } catch (e) { /* rien */ }
    return 'Citoyen';
  }
  function sendScore() {
    if (!s || !s.over || s.scoreSent) return;
    s.scoreSent = true; save();
    try { parent.postMessage({ type: 'kotiontwin:score', score: s.score, extra: { ville: s.townName, metier: s.me.job } }, '*'); } catch (e) { /* hors du site */ }
  }

  // ------------------------------------------------------------------ petits outils
  function icon(k) {
    var it = ITEM[k];
    return it && it.icon ? '<img class="ic" src="img/item/' + it.icon + '.gif" alt="">' : '<img class="ic" src="img/status/status_unknown.gif" alt="">';
  }
  function iname(k) { return esc(ITEM[k] ? ITEM[k].name : k); }
  function bicon(b) { return b && b.icon ? '<img class="ic" src="img/building/' + b.icon + '.gif" alt="">' : '<img class="ic" src="img/log/build.gif" alt="">'; }
  function slot(k, attrs, n, br) {
    var it = ITEM[k] || { name: k };
    var craft = !br && s && H.craftable && H.craftable(k, s); // liseré jaune : assemblable ou rechargeable avec ce qu'on a (banque comprise en ville)
    return '<button class="slot' + (br ? ' br' : '') + (it.heavy ? ' heavy' : '') + (craft ? ' craft' : '') + '" ' + attrs + ' title="' + esc(it.name + (br ? ' (cassé)' : '') + (craft ? ' : assemblable maintenant' : '')) + '">' +
      (it.icon ? '<img src="img/item/' + it.icon + '.gif" alt="' + esc(it.name) + '">' : '<span>?</span>') + (n > 1 ? '<span class="n">' + n + '</span>' : '') + '</button>';
  }
  function emptySlots(n) { var h = ''; for (var i = 0; i < n; i++) h += '<span class="slot empty"></span>'; return h; }
  function toast(msg, fail) {
    var t = $('toast'); t.innerHTML = msg; t.className = 'show' + (fail ? ' fail' : '');
    clearTimeout(toast.tm); toast.tm = setTimeout(function () { t.className = ''; }, fail ? 4200 : 3200);
  }
  function modal(html) { $('modalBox').innerHTML = html; $('modal').hidden = false; var b = $('modalBox').querySelector('button'); if (b) b.focus(); }
  function closeModal() { $('modal').hidden = true; }
  function closeMenu() { $('menu').hidden = true; }

  function run() {
    var args = [].slice.call(arguments);
    if (s && s.net && H.app.runner) { closeMenu(); return H.app.runner(args); } // partie en ligne : l'action part au serveur
    if (s && s.vitesse === 0) { closeMenu(); toast('La partie est en pause : reprenez-la (▶ à côté de l\'heure) pour jouer.', true); return { ok: false }; }
    var r = H.act.apply(null, [s].concat(args));
    closeMenu();
    lastMsg = r;
    if (!r.ok) toast(r.msg, true);
    save();
    render();
    if (r.night || r.nightResult) { afterNight(showGazette); }
    return r;
  }

  // ------------------------------------------------------------------ bandeau
  function renderTop() {
    var b = $('banner');
    b.className = 'banner' + (s && s.me.out ? ' out' : '') + (s && s.time >= 20 * 60 ? ' night' : '');
    if (!s) { $('clockCtl').innerHTML = ''; $('townName').textContent = 'Hordes'; $('dayLine').textContent = 'Survivre dans le désert, une nuit après l\'autre'; $('stats').innerHTML = ''; return; }
    $('townName').textContent = s.townName;
    $('dayLine').textContent = dayLine();
    $('clockCtl').innerHTML = clockCtl();
    var me = s.me, st = [];
    st.push('<span class="pill"><img class="ic" src="img/icons/ap_small_fr.gif" alt="PA"><b>' + me.pa + '</b> / ' + H.maxPA(s) + '</span>');
    if (me.techPA) st.push('<span class="pill" title="Points de chantier du technicien">🔧 <b>' + me.techPA + '</b></span>');
    // infobulle d'un état : Hordes.statusTip(icône, s) (js/perso.js) explique l'effet, quoi faire et l'urgence
    var stat = function (f, t, warn) { st.push('<span class="pill' + (warn ? ' warn' : '') + '" title="' + esc((H.statusTip && H.statusTip(f, s)) || t) + '"><img class="ic" src="img/status/' + f + '.gif" alt="">' + t + '</span>'); };
    if (me.drank) stat('status_hasdrunk', 'A bu');
    if (me.ate) stat('status_haseaten', 'A mangé');
    if (me.thirst === 1) stat('status_thirst1', 'Soif', true);
    if (me.thirst >= 2) stat('status_thirst2', 'Déshydraté(e)', true);
    if (me.wounded) stat('status_wound1', 'Blessé(e)', true);
    if (me.terror) stat('status_terror', 'Terrorisé(e)', true);
    if (me.drugged) stat('status_drugged', 'Drogué(e)');
    if (me.drunk) stat('status_drunk', 'Ivre');
    if (me.pa <= 0) stat('status_tired', 'Épuisé(e)', true);
    st.push(ext('pills', s));
    $('stats').innerHTML = st.join('');
  }

  // pause et accélération (×2, ×4) de l'horloge, près de l'heure : en solo, ou pour le créateur d'une partie en ligne
  function speedOf() { return s.net ? s.net.speed : (s.vitesse == null ? 1 : s.vitesse); }
  function clockCtl() {
    if (!H.temps.realtime(s) || s.over) return '';
    var v = speedOf(), boss = !s.net || (s.me.id && s.me.id === s.net.host);
    if (!boss) return v === 1 ? '' : '<span class="clockctl"><span class="state">' + (v ? '⏩ ×' + v : '⏸ En pause') + '</span></span>';
    var b = function (val, txt, tip) { return '<button data-vitesse="' + val + '" class="' + (v === val ? 'on' : '') + '" title="' + tip + '" aria-pressed="' + (v === val) + '">' + txt + '</button>'; };
    return '<span class="clockctl" role="group" aria-label="Vitesse du temps">' +
      (v ? b(0, '⏸', 'Mettre la partie en pause' + (s.net ? ' pour tout le monde' : '')) : '<button data-vitesse="1" class="on" title="Reprendre la partie">▶</button>') +
      b(1, '×1', 'Vitesse normale') + b(2, '×2', 'Le temps passe deux fois plus vite' + (s.net ? ' pour tout le monde' : '')) +
      b(4, '×4', 'Le temps passe quatre fois plus vite' + (s.net ? ' pour tout le monde' : '')) + '</span>';
  }
  function dayLine() {
    var v = H.temps.realtime(s) ? speedOf() : 1;
    return 'Jour ' + s.day + ' · ' + H.clock(s.time) + (v === 0 ? ' (pause)' : v > 1 ? ' (×' + v + ')' : '') + (s.me.out ? ' · Outre-Monde' : ' · En ville') + ' · attaque à minuit';
  }

  // ------------------------------------------------------------------ écran de départ
  function renderStart() {
    var saved = load();
    var jobs = D.jobs.filter(function (j) { return H.JOBS.indexOf(j.key) >= 0; });
    var h = '<div class="start"><div class="box"><h2>Hordes, en solo</h2>' +
      '<p>Vous vous réveillez dans une ville perdue au milieu du désert, avec 39 autres citoyens. Chaque nuit à minuit, une horde de zombies attaque. ' +
      'Explorez l\'<strong>Outre-Monde</strong> pour rapporter des ressources, construisez des <strong>chantiers</strong> pour défendre la ville, renforcez votre <strong>maison</strong>... et ' +
      'n\'oubliez pas de boire. Votre score est le jour que vous atteignez.</p>' +
      '<p class="small">Les règles (force des attaques, défenses, fouilles, objets, chantiers) viennent du code source de Hordes publié par Motion Twin. Les autres citoyens sont simulés.</p>' +
      (saved && !saved.over ? '<p><button class="big" data-start="continue">Continuer la partie</button> <span class="small">' + esc(saved.townName) + ', jour ' + saved.day + '</span></p>' : '') +
      '</div><div class="box"><h2>Choisissez votre métier</h2><div class="jobs">' +
      jobs.map(function (j) {
        return '<button class="job' + (j.key === chosenJob ? ' on' : '') + '" data-job="' + j.key + '"><b><img class="ic" src="img/job/' + j.key + '.gif" alt=""> ' + esc(j.name) + '</b><span>' + esc(j.desc) + '</span></button>';
      }).join('') + '</div><p style="margin-top:10px"><button class="big" data-start="new">' + (saved && !saved.over ? 'Nouvelle partie (efface l\'ancienne)' : 'Entrer dans la ville') + '</button></p>' +
      '<p class="small">Joueur : <strong>' + esc(pseudo()) + '</strong>.</p></div>' + ext('start', saved) + '</div>';
    $('screen').innerHTML = h;
  }

  // ------------------------------------------------------------------ inventaire (colonne de droite)
  function renderSide() {
    var me = s.me, h = '';
    var cap = H.bagCapacity(s);
    h += '<div class="box bagbox"><h2>Sac à dos (' + me.bag.length + '/' + cap + ')</h2><div class="slots">' +
      me.bag.map(function (it, i) { return slot(it.k, 'data-item="bag:' + i + '"', 1, it.br); }).join('') + emptySlots(Math.max(0, cap - me.bag.length)) +
      '</div><p class="small baghelp">Cliquez sur un objet pour l\'utiliser. Un seul objet encombrant (point rouge) à la fois.</p></div>';
    h += ext('side', s);
    h += '<div class="box"><h2>Journal</h2><ul class="log">' + s.log.filter(function (l) { return !l.w || l.w === s.me.id; }).slice(-40).reverse().map(function (l) {
      return '<li><img class="ic" src="img/log/' + l.k + '.gif" alt=""><span><time>J' + l.d + ' ' + H.clock(l.t) + '</time> ' + l.h + '</span></li>';
    }).join('') + '</ul></div>';
    return h;
  }
  function msgBox() {
    var h = busyBox();
    if (!lastMsg || !lastMsg.msg || (lastMsg.busy && !s.me.busy)) return h;
    if (lastMsg.busy) return h; // le message « en cours » est déjà dans la barre d'attente
    return h + '<div class="msgbox' + (lastMsg.ok ? '' : ' fail') + '">' + lastMsg.msg + '</div>';
  }

  // ------------------------------------------------------------------ horloge en temps réel (moteur : Hordes.temps, réglage : js/horloge.js)
  // Une action qui dure (fouille, pas, coups à la porte) met le joueur en attente : barre de progression jusqu'à la fin.
  function busyLeft() {
    var b = s.me.busy, left = b.until - s.time;
    return 'Encore ' + H.duration(left) + (H.temps.reel ? ' (' + H.temps.reel(H.temps.realMs(s, left)) + ')' : '');
  }
  function busyPct() { var b = s.me.busy; return Math.min(100, Math.round(100 * (s.time - b.t0) / Math.max(1, b.until - b.t0))); }
  function busyBox() {
    if (!s || !s.me.busy) return '';
    var b = s.me.busy;
    return '<div class="msgbox busy"><p><strong>' + b.label + '</strong> <span id="busyLeft">' + busyLeft() + '</span></p>' +
      '<div class="bar ok"><i id="busyBar" style="width:' + busyPct() + '%"></i></div>' +
      (b.a === 'search' ? '<p class="small">La fouille continue pendant que vous buvez, mangez ou vous battez ici. Partir de la case l\'arrête.</p><p><button class="alt" data-act="cancel">Arrêter de fouiller</button></p>' : '') + '</div>';
  }
  // mise à jour légère entre deux rendus complets : heure du bandeau et barre d'attente
  function clockLight() {
    $('dayLine').textContent = dayLine();
    if (s.me.busy && $('busyBar')) { $('busyBar').style.width = busyPct() + '%'; $('busyLeft').textContent = busyLeft(); }
    var m = $('midnightLeft'); if (m) m.textContent = midnightLeft();
  }
  function midnightLeft() {
    var left = H.DAY_END - s.time;
    var v = speedOf() || 1;
    return H.duration(left) + (H.temps.reel ? ' de jeu, soit ' + H.temps.reel(H.temps.realMs(s, left) / v) + ' réelles' : '');
  }
  // pause : onglet caché, fenêtre ouverte (Gazette, confirmation...), animation de l'attaque
  function clockPaused() { return s.vitesse === 0 || document.hidden || !$('modal').hidden || !!document.querySelector('[data-attaque-fin]'); }
  var rtLast = 0, rtAcc = 0, rtSaved = 0, rtPending = false;
  setInterval(function () {
    var now = Date.now(), dt = Math.min(1000, now - (rtLast || now)); // au plus 1 s d'un coup : un onglet endormi ne saute pas des heures
    rtLast = now;
    if (!s || s.net || s.over || !H.temps.realtime(s) || clockPaused()) return; // en ligne, l'horloge commune est dans js/multi.js
    rtAcc += dt * speedOf() / H.temps.msPerMinute(s);
    var n = Math.floor(rtAcc);
    if (n < 1) return;
    rtAcc -= n;
    var r = H.act(s, 'tick', n);
    if (!r.ok) return;
    // un simple changement d'heure attend que le joueur ait fini de taper ou de choisir dans un menu
    var occupied = !$('menu').hidden || (document.activeElement && document.activeElement.closest && document.activeElement.closest('input, textarea, select'));
    if (r.refresh && !r.done && !r.night && !r.nightResult && occupied) { rtPending = true; clockLight(); return; }
    if (rtPending && !occupied) { rtPending = false; r.refresh = true; }
    if (r.night || r.nightResult || r.refresh) {
      if (r.done || r.night) { lastMsg = r.msg ? r : lastMsg; if (r.done && !r.ok) toast(r.msg, true); }
      save(); rtSaved = now; render();
      if (r.night || r.nightResult) afterNight(showGazette);
      return;
    }
    clockLight();
    if (now - rtSaved > 5000) { save(); rtSaved = now; }
  }, 100);
  document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });

  // ------------------------------------------------------------------ ville
  function renderTown() {
    var tabs = [['ville', 'Ville'], ['banque', 'Banque'], ['chantiers', 'Chantiers'], ['maison', 'Ma maison'], ['citoyens', 'Citoyens'], ['carte', 'Carte'], ['gazette', 'Gazette']];
    var views = { ville: townMain, banque: townBank, chantiers: townBuild, maison: townHome, citoyens: townCitizens, carte: townMap, gazette: townGazette };
    // Hordes.onUI('tabs', fn) : fn(s) renvoie { id, label, render() } ; un id existant remplace l'onglet, sinon il s'ajoute avant la Gazette
    (H.ui.tabs || []).forEach(function (f) {
      var t = f(s); if (!t) return;
      if (views[t.id]) tabs.forEach(function (x) { if (x[0] === t.id) x[1] = t.label; }); else tabs.splice(tabs.length - 1, 0, [t.id, t.label]);
      views[t.id] = t.render;
    });
    var h = '<div class="tabs">' + tabs.map(function (t) { return '<button class="' + (tab === t[0] ? 'on' : '') + '" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    h += msgBox();
    h += (views[tab] || townMain)();
    return h;
  }
  function townMain() {
    var def = H.cityDefense(s), est = H.estimate(s, H.watchQuality(s)), max = s.town.built.pump ? 2 : 1;
    var h = '<div class="box"><h2>Le puits</h2><p><img class="ic" src="img/log/well.gif" alt=""> Il reste <strong>' + s.town.water + '</strong> rations d\'eau. ' +
      'Vous avez pris ' + s.me.wellTaken + '/' + max + ' ration(s) aujourd\'hui.</p><div class="row"><button data-act="takeWater">Prendre une ration</button></div></div>';
    h += '<div class="box"><h2>Les portes</h2><p>Les portes sont <strong>' + (s.town.door === 'open' ? 'ouvertes' : 'fermées') + '</strong>. ' +
      (s.town.forced && s.town.door === 'open' ? '</p><p class="warn"><strong>Elles ont été forcées après 23h40 : personne ne les refermera à votre place.</strong> Ouvertes à minuit, la défense de la ville sera nulle.</p><div class="row">' :
      'Les citoyens les referment toujours avant minuit, mais celui qui reste dehors est perdu.</p><div class="row">') +
      '<button data-act="door">' + (s.town.door === 'open' ? 'Fermer' : 'Ouvrir') + ' les portes (1 PA)</button>' +
      '<button data-act="goOut"' + (s.town.door === 'open' ? '' : ' disabled') + '>Sortir dans l\'Outre-Monde</button></div></div>';
    h += '<div class="box"><h2>Défense de la ville : ' + def.total + '</h2><div class="kv">' +
      '<span>Défense de base</span><b>' + def.base + '</b><span>Chantiers</span><b>' + def.buildings + '</b>' +
      '<span>Objets de défense en banque</span><b>' + def.items + '</b><span>Maisons des citoyens (40 %)</span><b>' + def.homes + '</b>' +
      '<span>Gardiens</span><b>' + def.guards + '</b>' + (def.fort ? '<span>Remparts de fortune</span><b>' + def.fort + '</b>' : '') + '</div>' +
      '<h3>Estimation de l\'attaque de cette nuit</h3><p>Entre <strong>' + est.min + '</strong> et <strong>' + est.max + '</strong> zombies <span class="small">(fiabilité ' + est.q + ' %' +
      (s.town.built.tower ? '' : ', construisez la Tour de guet pour l\'améliorer') + ')</span></p>' +
      '<div class="bar' + (def.total >= est.max ? ' ok' : '') + '"><i style="width:' + Math.min(100, Math.round(100 * def.total / Math.max(1, est.max))) + '%"></i></div></div>';
    if (s.town.built.roundPath) {
      var gi = H.guardInfo(s), gw = H.guardWeapons(s);
      h += '<div class="box"><h2>Veilles' + (s.me.watch ? ' : vous veillez cette nuit' : '') + '</h2><p>Depuis le <strong>Chemin de ronde</strong>, les veilleurs retiennent les zombies qui ont passé les défenses, avant qu\'ils atteignent les maisons. ' +
        'Votre défense de veilleur : <strong>' + gi.def + '</strong> (base ' + H.G.base + ', armes du sac +' + gi.weapons + '). Risques : <strong>' + gi.death + ' %</strong> de mourir, ' + gi.impact + ' % d\'être blessé(e) ou terrorisé(e)' +
        ((s.me.guards || 0) ? ' (+5 % par nuit déjà veillée : ' + s.me.guards + ')' : '') + '.</p>' +
        (gw.length ? '<p class="small">Armes qui serviront : ' + gw.map(function (it) { return icon(it.k) + ' ' + iname(it.k) + ' (+' + (H.guardWeaponDef ? H.guardWeaponDef(s, it.k) : H.G.weapons[it.k]) + ')'; }).join(', ') + '. Elles peuvent se casser ou être perdues.</p>' : '<p class="small">Mettez des armes ou des objets lourds dans votre sac pour augmenter votre défense de veilleur.</p>') +
        '<button data-act="watch">' + (s.me.watch ? 'Ne plus veiller' : 'Veiller cette nuit') + '</button></div>';
    } else h += '<div class="box"><h2>Veilles</h2><p class="small">Construisez le <strong>Chemin de ronde</strong> (après la Muraille) pour pouvoir veiller sur les remparts la nuit avec vos armes.</p></div>';
    h += ext('townMain', s);
    if (s.net) return h + '<div class="box"><h2>Fin de journée</h2><p>Il est ' + H.clock(s.time) + '. Minuit sonne pour tout le monde dans <strong id="midnightLeft">' + midnightLeft() + '</strong> : ' +
      'l\'attaque part à l\'heure, sans attendre personne. Soyez rentré(e) en ville avant !</p><div class="row"><button class="alt" data-multi-quit>Quitter la partie</button></div></div>';
    h += '<div class="box"><h2>Fin de journée</h2><p>Il est ' + H.clock(s.time) + '. ' +
      (H.temps.realtime(s) ? 'Le temps passe tout seul : minuit sonne dans <strong id="midnightLeft">' + midnightLeft() + '</strong>. Si vous avez fini, inutile d\'attendre : ' : 'Quand vous avez fini vos actions, attendez minuit : ') +
      'les autres citoyens rentrent, travaillent aux chantiers, puis la horde attaque.</p><div class="row"><button class="danger big" data-end>Attendre minuit</button>' +
      '<button class="alt" data-abandon>Abandonner cette ville</button></div></div>';
    return h;
  }
  function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  // filtres de la banque par catégorie (Hordes.itemCats, js/fiche.js)
  function catOk(k, c) { return !H.itemInCat || H.itemInCat(k, c); }
  function bankCats() {
    if (!H.itemCats) return '';
    var all = Object.keys(s.town.bank);
    return '<div class="bankcats" role="group" aria-label="Filtrer la banque">' + H.itemCats.map(function (c) {
      var n = 0; all.forEach(function (k) { if (catOk(k, c.key)) n += s.town.bank[k]; });
      return '<button class="' + (bankCat === c.key ? 'on' : '') + (n ? '' : ' none') + '" data-bankcat="' + c.key + '" title="' + esc(c.name) + ' (' + n + ')" aria-pressed="' + (bankCat === c.key) + '">' +
        (c.icon ? '<img src="img/item/' + c.icon + '.gif" alt="">' : '') + '<span>' + esc(c.short || c.name) + '</span><i>' + n + '</i></button>';
    }).join('') + '</div>';
  }
  function bankSlots() {
    var q = norm(bankQuery.trim());
    var keys = Object.keys(s.town.bank).filter(function (k) {
      var it = ITEM[k.replace('!', '')]; return (!q || norm(it ? it.name : k).indexOf(q) >= 0) && catOk(k, bankCat);
    }).sort(function (a, b) { return iname(a.replace('!', '')).localeCompare(iname(b.replace('!', ''))); });
    if (!Object.keys(s.town.bank).length) return '<p>La banque est vide.</p>';
    var cat = bankCat !== 'all' && H.itemCats ? H.itemCats.filter(function (c) { return c.key === bankCat; })[0] : null;
    if (!keys.length) return '<p class="small">Aucun objet ' + (q ? 'ne correspond à « ' + esc(bankQuery) + ' »' : '') + (cat ? (q ? ' dans « ' : 'dans « ') + esc(cat.name) + ' »' : '') + '.</p>';
    return '<div class="slots">' + keys.map(function (k) { return slot(k.replace('!', ''), 'data-bank="' + esc(k) + '"', s.town.bank[k], k.indexOf('!') > 0); }).join('') + '</div>';
  }
  function townBank() {
    var h = '<div class="box"><h2 class="with-search">Banque de la ville <input type="search" id="bankSearch" placeholder="Rechercher un objet…" aria-label="Rechercher un objet dans la banque" value="' + esc(bankQuery) + '"></h2>';
    h += '<div id="bankCats">' + bankCats() + '</div><div id="bankSlots">' + bankSlots() + '</div>';
    h += '<p class="small">Tous les objets rapportés par les citoyens arrivent ici. Les objets de défense déposés renforcent la ville (+1 chacun). Cliquez sur un objet pour voir sa fiche complète, et le prendre si vous le voulez.</p></div>';
    return h + ext('townBank', s);
  }
  function resHtml(b) {
    var res = H.buildRes(s, b);
    if (!res.length) return '<span>aucune ressource</span>';
    return res.map(function (r) {
      var have = s.town.bank[r.key] || 0, started = s.town.progress[b.key] != null;
      return '<span class="' + (!started && have < r.n ? 'miss' : '') + '">' + icon(r.key) + ' ' + (started ? r.n : Math.min(have, r.n) + '/' + r.n) + ' ' + iname(r.key) + '</span>';
    }).join('');
  }
  function townBuild() {
    var h = '<div class="box"><h2>Chantiers</h2><p class="small">Les ressources sont prises dans la banque au lancement du chantier, puis il faut y investir des PA. ' +
      'Les autres citoyens construisent chaque soir ; « Recommander » leur indique votre priorité. Les plans trouvés dans le désert débloquent de nouveaux chantiers.</p>' + ext('townBuild', s) + '<div class="blist">';
    var all = D.buildings.filter(function (b) {
      if (b.mod && b.mod !== 'none' && !H.modAllowed(s, b.mod)) return false;
      if (s.town.built[b.key]) return true;
      return H.available(s, b);
    });
    // filtres : tous (arbre), constructibles maintenant (ressources en banque ou déjà lancé), en cours, construits
    var F = {
      all: function () { return true; },
      now: function (b) { return !s.town.built[b.key] && (s.town.progress[b.key] != null || !H.missingRes(s, b).length); },
      started: function (b) { return !s.town.built[b.key] && s.town.progress[b.key] != null; },
      done: function (b) { return !!s.town.built[b.key]; }
    };
    if (!F[bldFilter]) bldFilter = 'all';
    var shown = all.filter(F[bldFilter]);
    h += '<div class="bldfilters" role="group" aria-label="Filtrer les chantiers">' + [['all', 'Tous'], ['now', 'Constructibles maintenant'], ['started', 'En cours'], ['done', 'Construits']].map(function (f) {
      return '<button class="' + (bldFilter === f[0] ? 'on' : 'alt') + '" data-bldfilter="' + f[0] + '">' + f[1] + ' <span>(' + all.filter(F[f[0]]).length + ')</span></button>';
    }).join('') + '</div>';
    if (!shown.length) h += '<p class="small">' + ({ now: 'Aucun chantier ne peut être lancé avec ce qu\'il y a en banque.', started: 'Aucun chantier en cours.', done: 'Aucun chantier construit.' }[bldFilter] || '') + '</p>';
    var byParent = {}, tree = bldFilter === 'all';
    shown.forEach(function (b) { var p = tree && b.parent && shown.some(function (x) { return x.key === b.parent; }) ? b.parent : ''; (byParent[p] = byParent[p] || []).push(b); });
    function row(b, depth) {
      var done = !!s.town.built[b.key], prog = s.town.progress[b.key], miss = H.missingRes(s, b), cost = H.buildCost(s, b);
      var cls = 'bld-row' + (depth ? ' child' : '') + (done ? ' done' : '') + (prog != null ? ' started' : '') + (s.town.vote === b.key ? ' voted' : '');
      var out = '<div class="' + cls + '" style="margin-left:' + (depth * 16) + 'px">' + bicon(b) + '<div><strong>' + esc(b.name) + '</strong>' +
        (b.def ? ' <span class="small">+' + b.def + ' déf.' + (b.temp ? ' (une nuit)' : '') + '</span>' : '') +
        (done ? ' <span class="small">— construit</span>' : '') +
        (!done ? '<div class="res">' + resHtml(b) + '</div>' : '') +
        (!done && prog != null ? '<div class="bar ok"><i style="width:' + Math.round(100 * prog / cost) + '%"></i></div>' : '') +
        (b.desc ? '<div class="small">' + esc(b.desc) + '</div>' : '') + ext('buildRow', s, b) + '</div>';
      if (!done) {
        var left = cost - (prog || 0), can = prog != null || !miss.length;
        out += '<div class="acts"><span class="small">' + (prog || 0) + '/' + cost + ' PA</span>' +
          '<button data-build="' + b.key + '" data-n="1"' + (can ? '' : ' disabled') + '>+1 PA</button>' +
          '<button data-build="' + b.key + '" data-n="' + Math.min(left, s.me.pa + s.me.techPA) + '"' + (can && s.me.pa + s.me.techPA > 1 ? '' : ' disabled') + '>Tout</button>' +
          '<button class="alt" data-vote="' + b.key + '">' + (s.town.vote === b.key ? 'Recommandé ✓' : 'Recommander') + '</button></div>';
      } else out += '<div></div>';
      out += '</div>';
      (byParent[b.key] || []).forEach(function (c) { out += row(c, depth + 1); });
      return out;
    }
    (byParent[''] || []).forEach(function (b) { h += row(b, 0); });
    return h + '</div></div>';
  }
  function townHome() {
    var me = s.me, home = D.home[me.home], next = D.home[me.home + 1], cap = H.chestCapacity(s);
    var h = '<div class="box"><h2>Ma maison</h2><div class="row"><img src="img/home/' + me.home + '.gif" alt="" style="image-rendering:pixelated;width:48px">' +
      '<div><strong>' + esc(home.name) + '</strong><br>Défense de la maison : <strong>' + H.myHomeDef(s) + '</strong> <span class="small">(habitation ' + home.def +
      (me.job !== 'basic' ? ', héros +2' : '') + (me.job === 'guardian' ? ', gardien +1' : '') + ', objets de défense rangés dans le coffre +1 chacun)</span></div></div>';
    if (next) {
      h += '<h3>Amélioration : ' + esc(next.name) + ' (défense ' + next.def + ')</h3><p>' + next.pa + ' PA' +
        (next.req.length ? ' et ' + next.req.map(function (r) { return r.n + ' × ' + icon(r.key) + ' ' + iname(r.key); }).join(', ') + ' (dans votre sac ou votre coffre)' : '') +
        '</p><button data-act="homeUp">Améliorer ma maison</button>';
    }
    h += '<p class="small">Quand la horde déborde les défenses de la ville, les zombies se répartissent entre les maisons : si votre maison en reçoit plus que sa défense, vous mourez.</p></div>';
    var hw = me.bag.concat(me.chest).filter(function (it) { return !it.br && H.hasType(it.k, 'Weapon'); });
    h += '<div class="box"><h2>Armes à la maison</h2><p>Si cette nuit des zombies forcent votre porte et sont plus nombreux que la défense de votre maison, ' +
      (me.homeFight === false ? 'vous <strong>ne toucherez pas</strong> à vos armes.' : 'vous vous <strong>défendrez</strong> avec les armes de votre sac et de votre coffre (elles peuvent se casser ou s\'épuiser).') + '</p>' +
      (hw.length ? '<p class="small">Armes disponibles : ' + hw.map(function (it) { return icon(it.k) + ' ' + iname(it.k); }).join(', ') + '.</p>' : '<p class="small">Vous n\'avez aucune arme pour le moment.</p>') +
      '<button data-act="homeFight">' + (me.homeFight === false ? 'Me défendre avec mes armes' : 'Garder mes armes intactes') + '</button>' +
      '<p class="small">Règle ajoutée par KotionTwin : dans le Hordes d\'origine, les armes ne servent la nuit qu\'aux veilleurs.</p></div>';
    h += ext('townHome', s);
    h += '<div class="box"><h2>Mon coffre (' + me.chest.length + '/' + cap + ')</h2><div class="slots">' +
      me.chest.map(function (it, i) { return slot(it.k, 'data-item="chest:' + i + '"', 1, it.br); }).join('') + emptySlots(Math.max(0, cap - me.chest.length)) + '</div></div>';
    if (s.town.built.command) h += '<div class="box"><h2>Atelier</h2><p>Transformez vos objets « bruts » (planches tordues, ferraille…) en éléments de chantier pour ' + (s.town.built.factory ? 2 : 3) +
      ' PA : cliquez sur l\'objet dans votre sac ou votre coffre, puis « Transformer à l\'atelier ».</p></div>';
    return h;
  }
  function townCitizens() {
    var alive = s.citizens.filter(function (c) { return c.alive; }).length;
    var jobName = {}; D.jobs.forEach(function (j) { jobName[j.key] = j.name; });
    return '<div class="box"><h2>Citoyens (' + (alive + (s.me.alive ? 1 : 0)) + ' en vie)</h2><div class="citizens">' +
      '<div><img class="ic" src="img/job/' + s.me.job + '.gif" alt=""> <strong>' + esc(s.me.name) + '</strong> (vous)</div>' +
      s.citizens.map(function (c) {
        return '<div class="' + (c.alive ? '' : 'dead') + '" title="' + esc(c.alive ? (jobName[c.job] + ', ' + D.home[c.home].name) : (c.cause + ' (jour ' + c.day + ')')) + '">' +
          '<img class="ic" src="img/' + (c.alive ? 'job/' + c.job : 'icons/death') + '.gif" alt=""> ' + esc(c.name) + '</div>';
      }).join('') + '</div></div>';
  }
  function gazetteHtml(n) {
    if (!n) return '';
    return '<div class="gazette"><h3>La Gazette du jour ' + n.day + '</h3>' +
      (n.attack ? '<div class="att">' + n.attack.map(function (l) { return '<p>' + l + '</p>'; }).join('') + '</div>' : '') +
      (s.players && n === s.news[s.news.length - 1] && s.me.nightNews ? s.me.nightNews : []).concat(n.lines).map(function (l) { return '<p>' + l + '</p>'; }).join('') +
      (n.quote ? '<p class="quote">« ' + esc(n.quote) + ' »</p>' : '') + '</div>';
  }
  function townGazette() {
    return '<div class="box"><h2>Gazette</h2>' + gazetteHtml(s.news[s.news.length - 1]) +
      (s.news.length > 1 ? '<h3>Les jours précédents</h3>' + s.news.slice(0, -1).reverse().map(function (n) {
        return '<p class="small">Jour ' + n.day + (n.zombies != null ? ' : ' + n.zombies + ' zombies contre ' + n.def + ' de défense, ' + n.deads.length + ' mort(s).' : '') + '</p>';
      }).join('') : '') + '</div>';
  }

  // ------------------------------------------------------------------ Outre-Monde
  // grille de la carte : interactive dehors (déplacements), en lecture seule depuis la ville (onglet Carte)
  function mapGrid(live) {
    var me = s.me, w = s.map.w;
    var px = live ? me.x : s.map.cx, py = live ? me.y : s.map.cy;
    var h = '<div class="mapwrap"><div class="map' + (live && s.time >= 20 * 60 ? ' night' : '') + '" style="grid-template-columns:repeat(' + w + ',1fr);grid-template-rows:repeat(' + w + ',1fr)">';
    s.map.z.forEach(function (c) {
      var isMe = live && c.x === px && c.y === py, near = live && Math.abs(c.x - px) + Math.abs(c.y - py) === 1;
      var isC = c.x === s.map.cx && c.y === s.map.cy, seen = c.seen >= 0;
      var cls = 'cell' + (isC ? ' city' : seen ? ' seen' : ' fog') + (isMe ? ' me' : '') + (near ? ' near' : '');
      var mates = s.players ? s.players.filter(function (p) { return p !== me && p.alive && p.out && p.x === c.x && p.y === c.y; }) : [];
      if (mates.length) cls += ' mate';
      var zn = isMe ? c.z : c.seenZ;
      // nombre exact ou niveau de danger selon la Carte améliorée (js/chantiers.js)
      var zv = seen && !isC && zn ? (H.zoneZombieView ? H.zoneZombieView(s, c, zn) : { cls: zn >= 6 ? 'z3' : zn >= 3 ? 'z2' : 'z1', txt: String(zn), title: zn + ' zombie(s)' }) : null;
      if (zv) cls += ' ' + zv.cls;
      if (seen && c.items.length) cls += ' items';
      var title = (mates.length ? mates.map(function (p) { return p.name; }).join(', ') + ' — ' : '') + (isC ? 'La ville' : seen ? ('Zone ' + (c.x - s.map.cx) + ' / ' + (s.map.cy - c.y) + (c.b != null ? ' — ' + OUT[c.b].name : '') + (zv ? ' — ' + (isMe ? zn + ' zombie(s)' : zv.title + ', vu au jour ' + c.seen) : '')) : 'Zone inexplorée');
      h += '<button class="' + cls + '" title="' + esc(title) + '"' + (near ? ' data-move="' + (c.x - me.x) + ',' + (c.y - me.y) + '"' : ' tabindex="-1"') + '>' +
        (seen && c.b != null ? '<span class="bld' + (c.dig ? ' dig' : '') + '"></span>' : '') +
        (zv && !isMe ? zv.txt : '') + (seen && c.items.length ? '<span class="it"></span>' : '') + (mates.length ? '<span class="mt">' + mates.length + '</span>' : '') + '</button>';
    });
    return h + '</div></div><div class="legend">' + (live ? '<span><i style="background:#3fa8ff"></i>vous</span>' : '') + (s.players ? '<span><i style="background:#5fe08a;border-radius:50%"></i>autres joueurs</span>' : '') + '<span><i style="background:#ffd36a"></i>bâtiment</span>' +
      '<span><i style="background:#8fe3ff;border-radius:50%"></i>objets au sol</span><span><i style="background:rgba(150,10,0,.7)"></i>' + (s.town.built.betterMap ? 'beaucoup de zombies' : 'danger (nombre exact avec la Carte améliorée)') + '</span></div>';
  }
  function townMap() {
    var seen = 0, blds = [];
    s.map.z.forEach(function (c) {
      if (H.isCity(s, c) || !(c.seen >= 0)) return;
      seen++;
      if (c.b != null && OUT[c.b]) blds.push(c);
    });
    blds.sort(function (a, b) { return (Math.abs(a.x - s.map.cx) + Math.abs(a.y - s.map.cy)) - (Math.abs(b.x - s.map.cx) + Math.abs(b.y - s.map.cy)); });
    var h = '<div class="box"><h2>Carte de l\'Outre-Monde</h2>' + mapGrid(false) +
      '<p class="small">Vue depuis la ville : zombies tels qu\'ils ont été vus au dernier passage (survolez une case pour le détail). ' +
      seen + ' zone(s) explorée(s) sur ' + (s.map.z.length - 1) + '.</p>';
    if (blds.length) h += '<h3>Bâtiments repérés</h3><ul class="maplist">' + blds.map(function (c) {
      var dx = c.x - s.map.cx, dy = s.map.cy - c.y;
      return '<li><strong>' + esc(OUT[c.b].name) + '</strong> <span class="small">zone ' + dx + ' / ' + dy + ', ' + (Math.abs(dx) + Math.abs(dy)) + ' km' +
        (c.dig ? ', enseveli' : '') + (c.seenZ ? ', ' + (H.zoneZombieView ? H.zoneZombieView(s, c, c.seenZ).title.replace(/ \(.*\)$/, '').toLowerCase() : c.seenZ + ' zombie(s)') + ' vu(s) au jour ' + c.seen : '') + '</span></li>';
    }).join('') + '</ul>';
    return h + '</div>';
  }
  function tlabel(m) { return H.temps.label ? H.temps.label(s, m) : H.duration(m); }
  function renderOutside() {
    var me = s.me, z = H.curZone(s), city = H.isCity(s, z);
    var h = msgBox() + '<div class="box"><h2>Carte de l\'Outre-Monde</h2>' + mapGrid(true) +
      '<div class="pad"><span></span><button data-move="0,-1" aria-label="Nord">▲</button><span></span><button data-move="-1,0" aria-label="Ouest">◀</button>' +
      '<span class="small" style="text-align:center;align-self:center">1 PA<br>' + tlabel(H.temps.MOVE_TIME) + '</span><button data-move="1,0" aria-label="Est">▶</button><span></span><button data-move="0,1" aria-label="Sud">▼</button><span></span></div></div>';
    // la zone
    var dist = Math.abs(me.x - s.map.cx) + Math.abs(me.y - s.map.cy);
    h += '<div class="box"><h2>' + (city ? 'Aux portes de la ville' : 'Zone ' + (me.x - s.map.cx) + ' / ' + (s.map.cy - me.y) + ' — ' + dist + ' PA de la ville') + '</h2>';
    if (city) {
      h += s.town.door === 'open' ? '<p>Les portes sont ouvertes.</p><button class="big" data-act="enterTown">Rentrer en ville</button>' :
        '<p>Les portes sont <strong>fermées</strong> ! Si personne ne vous ouvre ' + (s.town.built.doorLock ? 'avant 23h40 (le Portail les bloque ensuite)' : 'avant minuit') + ', vous resterez coincé(e) dehors.' + '</p>' +
        (H._.doorLocked(s) ? '<button class="big" data-act="knockHard">Taper plus fort (2 PA)</button>' +
          '<p class="small">Des citoyens forceront le Portail pour vous ouvrir. Une fois rentré(e), il faudra <strong>refermer les portes (1 PA)</strong>, sinon la défense de la ville sera nulle cette nuit.</p>' :
          '<button class="big" data-act="knock">Frapper aux portes (' + tlabel(H.temps.KNOCK_TIME) + ')</button>') + portalWarn(s);
    } else {
      var ctl = H.control(s), lost = H.zoneLost(s), out = H.outnumbered(s);
      if (z.b != null) {
        var b = OUT[z.b];
        h += '<div class="zone-illu">' + (b.icon ? '<img src="img/ruin/' + b.icon + '.gif" alt="">' : '') + '<div><strong>' + esc(b.name) + '</strong><br><span class="small">' + esc(b.desc) + '</span>' +
          (z.dig ? '<p><img class="ic" src="img/icons/buried.gif" alt=""> Enseveli : encore <strong>' + z.dig + '</strong> tas de sable à déblayer.</p>' : '') + '</div></div>';
      }
      h += '<p><strong>' + (z.z ? z.z + ' zombie' + (z.z > 1 ? 's' : '') : 'Aucun zombie') + '</strong> dans la zone. Votre contrôle : <span class="ctrl ' + (out ? 'bad' : 'good') + '">' + ctl + '</span>' +
        (out ? (lost ? ' — <strong>les zombies contrôlent la zone !</strong>' : ' — ils sont plus nombreux : partez vite ou faites le ménage' +
          (H._.graceActive(s) ? ' (le temps d\'<strong>une seule action</strong>)' : '') + '.') : '') + '</p>';
      if (z.z) { h += '<div class="zombies">'; for (var i = 0; i < Math.min(z.z, 60); i++) h += '<span></span>'; h += '</div>'; }
      h += '<div class="row">' +
        '<button data-act="search"' + (out ? ' disabled' : '') + '>Fouiller la zone (' + tlabel(H.temps.searchTime(s)) + ')</button>' +
        (z.b != null && !z.dig ? '<button data-act="explore"' + (out ? ' disabled' : '') + '>Fouiller le bâtiment</button>' : '') +
        (z.b != null && z.dig ? '<button data-act="dig">Déblayer (1 PA)</button>' : '') +
        (z.z ? '<button data-act="wrestle">Se battre à mains nues (1 PA)</button>' : '') +
        (lost && !H.camouflaged(s) ? '<button class="danger" data-act="flee">Fuir</button>' : '') + '</div>';
      h += '<p class="small">Zone ' + (z.drop > 0 ? 'encore riche' : '<strong>épuisée</strong>') + '. Il faut <strong>' + dist + ' PA</strong> pour rentrer, et être en ville avant ' + (H._.homeDeadline(s) < H.DAY_END ? '<strong>23h40</strong> (le Portail empêche alors d\'ouvrir les portes fermées)' : 'minuit') + ' (il est ' + H.clock(s.time) + ').</p>' + portalWarn(s);
      h += '<h3>Au sol</h3>' + (z.items.length ? '<div class="slots">' + z.items.map(function (it, i) { return slot(it.k, 'data-ground="' + i + '"', 1, it.br); }).join('') + '</div>' : '<p class="small">Rien.</p>');
    }
    h += '</div>';
    h += ext('outside', s);
    if (me.out) h += '<div class="box"><h2>Fin de journée</h2><p class="small">Si vous restez dehors à minuit, vous mourrez.' +
      (H.temps.realtime(s) ? ' Minuit dans <strong id="midnightLeft">' + midnightLeft() + '</strong>.' : '') + '</p><button class="danger" data-end>Attendre minuit ici</button></div>';
    return h;
  }

  // ------------------------------------------------------------------ menu d'objet
  function itemMenu(btn, where, idx) {
    var list = where === 'chest' ? s.me.chest : s.me.bag, it = list[idx]; if (!it) return;
    var d = ITEM[it.k], acts = [];
    var label = { drink: 'Boire', eat: 'Manger', useDrug: 'Prendre', randomDrug: 'Prendre', alcohol: 'Boire', heal: 'Se soigner', open: 'Ouvrir', openMulti: 'Ouvrir',
      assemble: 'Assembler', assembleOne: 'Assembler', assembleIdenticals: 'Assembler', combatHit: 'Frapper un zombie', batGun: 'Tirer sur un zombie', batGunUp: 'Tirer sur un zombie',
      waterGun: 'Arroser un zombie', laserGun: 'Tirer', grenade: 'Lancer', jerryGun: 'Arroser', flash: 'Lancer', unlockBuilding: 'Lire le plan', getBuildingPlan: 'Fouiller la sacoche',
      purifyWater: 'Verser au purificateur', book: 'Lire', genBook: 'Lire', smoke: 'Fumer une cigarette' };
    if (d.action && label[d.action]) {
      var lb = label[d.action];
      if (/^assemble/.test(d.action) && H.repOf(it.k)) {
        var need = (d.parts || []).filter(function (p) { return ITEM[p]; });
        lb = 'Fabriquer ' + iname(H.repOf(it.k)[0]) + (need.length ? ' (avec ' + need.map(iname).join(', ') + ')' : '');
      }
      if (d.action === 'smoke' && d.parts && ITEM[d.parts[0]]) lb += ' (avec ' + iname(d.parts[0]) + ', calme la terreur)';
      acts.push(['use', lb]);
    }
    (H.ui.itemMenu || []).forEach(function (f) { f(s, it, where, idx, acts); }); // acts.push([action, libellé]) : run(action, where, idx)
    if (!s.me.out) {
      acts.push(['deposit', 'Déposer à la banque']);
      if (where === 'bag') acts.push(['toChest', 'Ranger dans mon coffre']); else acts.push(['fromChest', 'Mettre dans mon sac']);
      if (it.k === 'water' || it.k === 'water_cup' || H.hasType(it.k, 'Jerrycan')) acts.push(['pourWater', 'Verser dans le puits']);
      if (H.hasType(it.k, 'Refinable') && H.repOf(it.k) && s.town.built.command) acts.push(['refine', 'Transformer à l\'atelier (→ ' + iname(H.repOf(it.k)[0]) + ')']);
    } else if (where === 'bag') acts.push(['drop', 'Poser par terre']);
    var m = $('menu');
    m.innerHTML = '<div class="head">' + icon(it.k) + ' ' + iname(it.k) + (it.br ? ' (cassé)' : '') + '</div><div class="desc">' + esc(d.desc || '') + '</div>' + fiche(it.k) +
      acts.map(function (a) { return '<button data-mact="' + a[0] + '" data-where="' + where + '" data-idx="' + idx + '">' + a[1] + '</button>'; }).join('') +
      '<button class="alt" data-close>Fermer</button>';
    placeMenu(btn);
  }
  function fiche(k) { return H.itemInfo ? H.itemInfo(k, s) : ''; }
  function simpleMenu(btn, k, label, attr) {
    var d = ITEM[k] || { name: k };
    $('menu').innerHTML = '<div class="head">' + icon(k) + ' ' + iname(k) + '</div><div class="desc">' + esc(d.desc || '') + '</div>' + fiche(k) + '<button ' + attr + '>' + label + '</button><button class="alt" data-close>Fermer</button>';
    placeMenu(btn);
  }
  function placeMenu(btn) {
    var m = $('menu'), r = btn.getBoundingClientRect();
    m.hidden = false;
    var x = Math.min(window.innerWidth - m.offsetWidth - 6, r.left), y = r.bottom + 4;
    if (y + m.offsetHeight > window.innerHeight - 6) y = Math.max(6, r.top - m.offsetHeight - 4);
    m.style.left = Math.max(6, x) + 'px'; m.style.top = y + 'px';
    var f = m.querySelector('button'); if (f) f.focus();
  }

  // ------------------------------------------------------------------ fin de partie, gazette
  // une extension peut jouer une scène avant la Gazette (animation de l'attaque, js/attaque.js) : la première « night » reçoit la suite
  function afterNight(next) { var f = (H.ui.night || [])[0]; if (f) f(s, next); else next(); }
  function showGazette() {
    var n = s.news[s.news.length - 1];
    if (s.net && !s.me.alive) { modal((H.app.deathHtml ? H.app.deathHtml(s) : '') + gazetteHtml(n) + '<p style="margin-top:10px"><button class="big" data-close-modal>Suivre la partie</button> <button class="alt" data-multi-quit>Quitter la partie</button></p>'); return; }
    if (s.over) {
      sendScore();
      modal('<h2>Vous êtes mort(e)</h2><p>' + esc(s.me.cause || '') + '</p><p>Vous avez tenu jusqu\'au <strong>jour ' + s.score + '</strong> à ' + esc(s.townName) + '.</p>' +
        ext('over', s) + gazetteHtml(n) + '<p style="margin-top:10px"><button class="big" data-restart>Nouvelle partie</button> <button class="alt" data-close-modal>Voir la ville une dernière fois</button></p>');
      return;
    }
    modal(gazetteHtml(n) + '<p style="margin-top:10px"><button class="big" data-close-modal>Commencer le jour ' + s.day + '</button></p>');
  }
  // le Portail (règle d'origine) : portes fermées impossibles à rouvrir de 23h40 à minuit
  function portalWarn(s) {
    if (!s.me.out || H._.homeDeadline(s) >= H.DAY_END || s.time < 22 * 60) return '';
    return s.time >= 23 * 60 + 40 ? '<p class="warn"><strong>Le Portail bloque les portes jusqu\'à minuit.</strong> Seul recours : taper plus fort (2 PA).</p>' :
      '<p class="warn"><strong>Attention : à 23h40, le Portail empêchera de rouvrir des portes fermées.</strong> ' + (s.town.door === 'open' ? 'Elles sont ouvertes pour l\'instant, mais un citoyen peut les refermer : rentrez avant.' : 'Elles sont fermées : rentrez ou frappez tant qu\'il est temps.') + '</p>';
  }
  function confirmEnd() {
    var warn = [];
    if (s.me.out && !H.isCity(s, H.curZone(s))) warn.push('<strong>Vous êtes dans l\'Outre-Monde : vous mourrez cette nuit.</strong>');
    else if (s.me.out) warn.push('<strong>Vous êtes devant les portes, pas en ville : vous mourrez cette nuit. Rentrez d\'abord !</strong>');
    if (s.town.forced && s.town.door === 'open') warn.push('<strong>Les portes forcées sont encore ouvertes : la défense de la ville sera nulle. Refermez-les (1 PA) !</strong>');
    if (s.me.watch) warn.push('Vous veillez cette nuit sur les remparts (risque de mort : ' + H.guardInfo(s).death + ' %).');
    if (!s.me.drank) warn.push(s.me.thirst >= 1 ? '<strong>Vous n\'avez pas bu aujourd\'hui et vous avez déjà soif : vous mourrez de déshydratation.</strong>' : 'Vous n\'avez pas bu aujourd\'hui : vous aurez soif demain.');
    if (s.me.pa > 0) warn.push('Il vous reste ' + s.me.pa + ' PA.');
    (H.ui.endWarn || []).forEach(function (f) { f(s, warn); }); // une extension peut modifier les avertissements (camping...)
    modal('<h2>Attendre minuit ?</h2>' + warn.map(function (w) { return '<p>' + w + '</p>'; }).join('') +
      '<p><button class="danger big" data-confirm-end>Attendre l\'attaque</button> <button class="alt" data-close-modal>Pas encore</button></p>');
  }

  // ------------------------------------------------------------------ rendu
  function render() {
    renderTop();
    if (!s) { renderStart(); return; }
    var main = ext('screen', s) || (s.me.out ? renderOutside() : renderTown()); // un écran d'extension (ruine...) remplace la vue
    $('screen').innerHTML = '<div class="cols"><div class="maincol">' + main + '</div><div class="sidecol">' + renderSide() + '</div></div>';
  }

  // ------------------------------------------------------------------ événements
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, [data-close]');
    if (!$('menu').hidden && !e.target.closest('#menu')) closeMenu();
    if (!t) return;
    var ds = t.dataset;
    if (ds.job) { chosenJob = ds.job; renderStart(); return; }
    if (ds.start === 'continue') { s = load(); tab = 'ville'; lastMsg = null; render(); return; }
    if (ds.start === 'new') { s = H.newGame({ pseudo: pseudo(), job: chosenJob }); save(); tab = 'ville'; lastMsg = null; render(); showGazette(); return; }
    if (ds.restart != null) { clearSave(); s = null; closeModal(); render(); return; }
    if (ds.closeModal != null) { closeModal(); return; }
    if (ds.close != null) { closeMenu(); return; }
    if ((H.ui.click || []).some(function (f) { return f(t, ds, s, run); })) return; // gestion des boutons des extensions
    if (!s) return;
    if (ds.vitesse != null) {
      var v = +ds.vitesse;
      if (s.net) { if (H.app.setSpeed) H.app.setSpeed(v); return; }
      s.vitesse = v; rtAcc = 0; save(); render();
      toast(v === 0 ? 'Partie en pause.' : v === 1 ? 'Vitesse normale.' : 'Le temps passe ' + (v === 2 ? 'deux' : 'quatre') + ' fois plus vite.');
      return;
    }
    if (ds.tab) { tab = ds.tab; lastMsg = null; render(); return; }
    if (ds.act) { run.apply(null, [ds.act].concat(ds.args ? JSON.parse(ds.args) : [])); return; }
    if (ds.move) { var mv = ds.move.split(','); run('move', +mv[0], +mv[1]); return; }
    if (ds.end != null) { confirmEnd(); return; }
    if (ds.abandon != null) {
      modal('<h2>Abandonner ' + esc(s.townName) + ' ?</h2><p>La partie en cours sera effacée et ne comptera pas au classement.</p>' +
        '<p><button class="danger" data-restart>Abandonner et recommencer</button> <button class="alt" data-close-modal>Rester</button></p>');
      return;
    }
    if (ds.confirmEnd != null) { closeModal(); run('endDay'); return; }
    if (ds.build) { run('build', ds.build, +ds.n || 1); return; }
    if (ds.vote) { run('vote', ds.vote); return; }
    if (ds.bldfilter) { bldFilter = ds.bldfilter; render(); return; }
    if (ds.item) { var p = ds.item.split(':'); itemMenu(t, p[0], +p[1]); return; }
    if (ds.bankcat) { bankCat = bankCat === ds.bankcat ? 'all' : ds.bankcat; $('bankCats').innerHTML = bankCats(); $('bankSlots').innerHTML = bankSlots(); return; }
    if (ds.bank) { simpleMenu(t, ds.bank.replace('!', ''), 'Prendre (' + s.town.bank[ds.bank] + ' en banque)', 'data-withdraw="' + esc(ds.bank) + '"'); return; }
    if (ds.withdraw) { run('withdraw', ds.withdraw); return; }
    if (ds.ground) { var gi = +ds.ground; simpleMenu(t, H.curZone(s).items[gi].k, 'Ramasser', 'data-take="' + gi + '"'); return; }
    if (ds.take) { run('take', +ds.take); return; }
    if (ds.mact) {
      var w = ds.where, i = +ds.idx;
      if (ds.mact === 'use' || ds.mact === 'deposit' || ds.mact === 'pourWater' || ds.mact === 'refine') run(ds.mact, w, i);
      else if (ds.mact === 'toChest' || ds.mact === 'drop') run(ds.mact, i);
      else if (ds.mact === 'fromChest') run('fromChest', i);
      else run(ds.mact, w, i);
      return;
    }
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'bankSearch') { bankQuery = e.target.value; $('bankSlots').innerHTML = bankSlots(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeMenu(); if (!$('modal').hidden && !(s && s.over)) closeModal(); return; }
    if (!s || !$('modal').hidden || e.target.closest('input, textarea')) return;
    if ((H.ui.keys || []).some(function (f) { return f(s, e, run); })) { e.preventDefault(); return; }
    if (!s.me.out) return;
    var k = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (k) { e.preventDefault(); if (!s.me.busy || s.me.busy.a === 'search') run('move', k[0], k[1]); } // en chemin : on ignore les touches ; un pas arrête une fouille
  });

  // accès pour js/multi.js (partie en ligne) : il fournit l'état à afficher et envoie les actions au serveur (runner)
  H.app = {
    get: function () { return s; },
    set: function (st, opts) { s = st; if (opts && opts.reset) { tab = 'ville'; lastMsg = null; } },
    render: render, toast: toast, modal: modal, closeModal: closeModal, showGazette: showGazette, afterNight: afterNight, clockLight: clockLight,
    setMsg: function (r) { lastMsg = r; },
    busy: function () { return !$('menu').hidden || !!(document.activeElement && document.activeElement.closest && document.activeElement.closest('input, textarea, select')); },
    runner: null, setSpeed: null, deathHtml: null
  };
  var saved = load();
  s = null;
  if (saved && saved.v === 1 && !saved.over) { s = saved; }
  render();
})();
