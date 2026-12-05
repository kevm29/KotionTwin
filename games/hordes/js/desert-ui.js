/* Hordes solo : interface des règles du désert (camping, marqueurs, héros, escorte, bannis, ruines). Moteur : desert.js. */
(function () {
  'use strict';
  var H = window.Hordes;
  if (!H || !H.desert) return;
  var X = H.desert, TD = X.TD, ITEM = H.ITEM, esc = H.esc, OUT = H.OUT, C = window.HORDES_DESERT.const;
  var KIND = ['bunker', 'hotel', 'hospital'];

  function icon(k) { var it = ITEM[k]; return it && it.icon ? '<img class="ic" src="img/item/' + it.icon + '.gif" alt="">' : ''; }
  function iname(k) { return esc(ITEM[k] ? ITEM[k].name : k); }
  function slot(k, attrs, br) {
    var it = ITEM[k] || { name: k };
    return '<button class="slot' + (br ? ' br' : '') + '" ' + attrs + ' title="' + esc(it.name) + '">' + (it.icon ? '<img src="img/item/' + it.icon + '.gif" alt="' + esc(it.name) + '">' : '<span>?</span>') + '</button>';
  }
  function btn(act, label, args, extra) {
    return '<button data-act="' + act + '"' + (args ? ' data-args=\'' + esc(JSON.stringify(args)) + '\'' : '') + (extra || '') + '>' + label + '</button>';
  }
  // les actions des ruines reçoivent l'heure réelle au moment du clic (oxygène)
  function xbtn(act, label, args, extra) {
    return '<button data-xact="' + act + '"' + (args ? ' data-xargs=\'' + esc(JSON.stringify(args)) + '\'' : '') + (extra || '') + '>' + label + '</button>';
  }
  function coords(s, z) { return (z.x - s.map.cx) + ' / ' + (s.map.cy - z.y); }

  // ------------------------------------------------------------------ bandeau
  H.onUI('pills', function (s) {
    var h = '';
    if (s.me.camp) h += '<span class="pill" title="Vous êtes caché(e) pour la nuit : vous ne pouvez plus rien faire, sauf quitter votre planque. Vos chances de survie à minuit ont été évaluées au moment de vous cacher."><img class="ic" src="img/desert/camp.gif" alt="">Caché(e) <b>' + s.me.camp.c + ' %</b></span>';
    if (s.me.campBonusDay === s.day) h += '<span class="pill" title="Après une nuit dehors, vous avez repéré les bons coins : +10 % de chances à vos fouilles aujourd\'hui.">Fouilles +10 %</span>';
    if (s.me.explo) h += '<span class="pill warn" title="Vous êtes dans une ruine : l\'oxygène s\'écoule en temps réel. Ressortez par l\'entrée avant qu\'il ne s\'épuise, sinon vous serez blessé(e) et perdrez votre sac."><img class="ic" src="img/desert/oxygen.gif" alt="">Oxygène <b class="oxy-left">' + oxyText(s.me.explo) + '</b></span>';
    var f = X.followers(s);
    if (f.length) h += '<span class="pill" title="Citoyens qui vous suivent : chacun ajoute 2 au contrôle de zone (0 s\'il est terrorisé). Ramenez-les en ville avant minuit."><img class="ic" src="img/desert/escort.gif" alt="">Escorte <b>' + f.length + '</b></span>';
    return h;
  });

  // ------------------------------------------------------------------ Outre-Monde
  function campBox(s) {
    var me = s.me, z = H.curZone(s);
    var h = '<div class="box desert-camp"><h2><img class="ic" src="img/desert/camp.gif" alt=""> Camping : passer la nuit dehors</h2>';
    if (!X.campAllowed(s)) return h + '<p>Vous ne pouvez pas camper en <strong>Région Non Éloignée</strong> : ici, rester dehors à minuit, c\'est la mort.</p></div>';
    if (me.camp) {
      return h + '<p>Vous êtes <strong>caché(e)</strong>' + (me.camp.tomb ? ' dans une tombe creusée à la hâte' : '') + '. Chances de survie cette nuit : <strong>' + me.camp.c + ' %</strong>. ' +
        'Vous ne pouvez plus rien faire, sauf quitter votre planque (vous devrez vous cacher à nouveau, avec les chances du moment).</p>' +
        '<div class="row">' + btn('campLeave', 'Quitter ma planque') + '<button class="danger" data-end>Attendre minuit dans ma planque</button></div></div>';
    }
    var ch = X.campChance(s, 0), tomb = X.campChance(s, C.CampTombBonus);
    h += '<p>Trop loin pour rentrer ? Vous pouvez <strong>camper</strong> : vous cacher ici pour survivre à l\'attaque de minuit, puis repartir demain matin avec vos PA. ' +
      'C\'est ainsi qu\'on mène des expéditions lointaines sur plusieurs jours. Pensez à emporter de l\'eau : la soif ne pardonne pas dehors non plus.</p>' +
      '<p>Si vous vous cachez maintenant : <strong class="' + (ch.c >= 70 ? 'good' : ch.c >= 40 ? '' : 'bad') + '">' + ch.c + ' %</strong> de chances de survie' +
      ' (' + tomb.c + ' % en creusant une tombe). <span class="small">Plafonné à ' + ch.max + ' %.</span></p>' +
      '<details class="small"><summary>Détail du calcul</summary><ul>' + ch.parts.map(function (p) { return '<li>' + esc(p[0]) + ' : ' + (p[1] > 0 ? '+' : '') + p[1] + '</li>'; }).join('') + '</ul>' +
      '<p>Pour améliorer vos chances : aménager la planque (+' + C.CampDefenseAction + ', 1 PA), poser un objet de défense (matelas, porte, plaque de tôle… +' + C.CampUpgradeItem + ', 1 PA), ' +
      'garder une toile de tente ou des pelures de peau dans le sac (+' + C.CampBagItem + ' chacune), camper loin de la ville, sans zombies, de nuit, près d\'un bâtiment. ' +
      'Les aménagements profitent à la zone jusqu\'aux jours suivants mais s\'abîment chaque nuit (−' + C.CampLoss + ', plafond ' + C.CampMaxDefense + '). ' +
      'Chaque nouvelle nuit dehors est plus risquée que la précédente (déjà ' + me.campCount + ').</p></details>' +
      '<div class="row">' + btn('campHide', 'Se cacher pour la nuit') + btn('campHide', 'Creuser une tombe (1 PA, +' + C.CampTombBonus + ' %)', [true]) +
      btn('campImprove', 'Aménager la planque (1 PA)', null, (z.cdef || 0) >= C.CampMaxDefense ? ' disabled' : '') + '</div>' +
      '<p class="small">Aménagements de la zone : ' + (z.cdef || 0) + ' / ' + C.CampMaxDefense + '.</p></div>';
    return h;
  }
  function tagBox(s) {
    var z = H.curZone(s);
    return '<div class="box"><details><summary><strong>Marquer la zone</strong> ' + (z.tag ? '<img class="ic" src="img/tag/' + z.tag + '.gif" alt=""> ' + TD(X.TAGS[z.tag]) : '<span class="small">(aucun marqueur)</span>') +
      '</summary><p class="small">Signalez ce que vous avez vu ici : le marqueur apparaît sur la carte.</p><div class="row tags">' +
      X.TAGS.map(function (t, i) {
        return '<button class="' + ((z.tag || 0) === i ? 'on' : 'alt') + '" data-act="setTag" data-args="[' + i + ']" title="' + esc(TD(t).replace(/<[^>]+>/g, '')) + '">' +
          (i ? '<img class="ic" src="img/tag/' + i + '.gif" alt="">' : '') + ' ' + TD(t) + '</button>';
      }).join('') + '</div></details></div>';
  }
  function scoutBox(s) {
    var me = s.me;
    if (me.job === 'eclair') {
      return '<div class="box"><h2>Flair de l\'éclaireur</h2><p class="small">Estimation des zombies dans les zones voisines (plus précise dans les zones souvent parcourues par des éclaireurs).</p><div class="kv">' +
        X.neighbours(s).map(function (n) { return '<span>' + n.dir + '</span><b>' + (H.isCity(s, n.z) ? 'la ville' : '~' + X.scoutEstimate(s, n.z) + ' zombie(s)') + '</b>'; }).join('') + '</div></div>';
    }
    if (me.job === 'collec') {
      return '<div class="box"><h2>Flair du fouineur</h2><p class="small">Zones voisines déjà visitées où il reste quelque chose à trouver.</p><div class="kv">' +
        X.neighbours(s).map(function (n) {
          var v = H.isCity(s, n.z) ? 'la ville' : n.z.seen < 0 ? 'inconnue' : (n.z.drop > 0 || (n.z.b != null && n.z.bdrop > 0)) ? 'encore des choses' : 'épuisée';
          return '<span>' + n.dir + '</span><b>' + v + '</b>';
        }).join('') + '</div></div>';
    }
    return '';
  }
  function heroBox(s, town) {
    if (!X.isHero(s)) return '';
    var me = s.me, used = me.hero || {}, tired = used.day === s.day;
    function state(k) { return used[k] ? ' (déjà utilisé)' : ''; }
    var dis = function (k) { return used[k] || tired ? ' disabled' : ''; };
    var h = '<div class="box"><h2><img class="ic" src="img/desert/hero.gif" alt=""> Pouvoirs de héros</h2><p class="small">Chaque pouvoir ne sert qu\'une fois par partie, et un seul par jour' + (tired ? ' : <strong>vous avez déjà joué au héros aujourd\'hui</strong>' : '') + '.</p><div class="row">';
    if (!town) {
      var z = H.curZone(s);
      h += btn('heroPortal', 'Retour héroïque' + state('portal'), null, dis('portal') + ' title="Rentrer directement en ville, jusqu\'à ' + C.MaxTownPortalDistance + ' km (vous êtes à ' + z.lvl + ' km)."');
      h += btn('heroKill', 'Coup de poing héroïque' + state('kill'), null, dis('kill') + ' title="Tuer ' + C.HeroKickPower + ' zombies à mains nues."');
    }
    h += '</div>';
    if (!used.luck && !tired) h += '<p>Trouvaille : choisissez un objet à dénicher ' + (town ? 'près de votre taudis' : 'dans le sable') + ' :</p><div class="row">' +
      X.heroItems().map(function (k) { return '<button class="alt" data-act="heroLuck" data-args=\'' + esc(JSON.stringify([k])) + '\'>' + icon(k) + ' ' + iname(k) + '</button>'; }).join('') + '</div>';
    else h += '<p class="small">Trouvaille' + state('luck') + '.</p>';
    if (town) {
      var near = X.stranded(s).filter(function (c) { return X.dist(s, H.zone(s, c.stuck.x, c.stuck.y)) <= C.RescueDistance; });
      h += '<p>Sauvetage' + state('rescue') + ' : ramener en ville un citoyen en détresse à ' + C.RescueDistance + ' km au plus.</p>' +
        (near.length ? '<div class="row">' + near.map(function (c) { return btn('heroRescue', 'Sauver ' + esc(c.name), [c.name], dis('rescue')); }).join('') + '</div>' : '<p class="small">Personne à portée pour le moment.</p>');
    }
    return h + '</div>';
  }
  function strandedBox(s) {
    var here = X.strandedHere(s), f = X.followers(s), h = '';
    if (!here.length && !f.length) return '';
    h += '<div class="box"><h2><img class="ic" src="img/desert/escort.gif" alt=""> Escorte</h2>';
    here.forEach(function (c) {
      h += '<p><strong>' + esc(c.name) + '</strong> est bloqué(e) ici' + (c.stuck.wounded ? ', blessé(e)' : '') + (c.stuck.terror ? ', terrorisé(e)' : '') + '. ' +
        btn('escort', 'Escorter jusqu\'en ville', [c.name]) + '</p>';
    });
    if (f.length) h += '<p>Vous escortez : ' + f.map(function (c) { return '<strong>' + esc(c.name) + '</strong> <button class="alt" data-act="escortDrop" data-args=\'' + esc(JSON.stringify([c.name])) + '\'>laisser ici</button>'; }).join(' ') +
      '.</p><p class="small">Ils vous suivent à chaque déplacement et renforcent votre contrôle de zone. Rentrez avec eux avant minuit (' + C.SquadLimit + ' au plus).</p>';
    return h + '</div>';
  }
  function bannedBox(s) {
    if (!s.me.banned) return '';
    var z = H.curZone(s), city = H.isCity(s, z), h = '<div class="box"><h2>Débrouille de banni(e)</h2>';
    if (city) h += '<p>Les ordures de la ville s\'entassent ici. ' + btn('searchGarbage', 'Fouiller les ordures (1 PA)') + ' <span class="small">' + C.MaxGarbageSearches + ' fois par jour.</span></p>';
    else h += '<p>' + btn('hideItems', 'Cacher tout mon sac dans le sable (' + C.HideToolsCost + ' PA)') + '</p>';
    if (z.hidden && z.hidden.length) h += '<h3>Vos objets cachés ici</h3><div class="slots">' + z.hidden.map(function (it, i) { return slot(it.k, 'data-act="takeHidden" data-args="[' + i + ']"', it.br); }).join('') + '</div>';
    return h + '</div>';
  }
  function ruinBox(s) {
    var z = H.curZone(s), ri = X.ruinAt(s, z);
    if (ri < 0) return '';
    var r = s.desert.ruins[ri], done = s.me.ruinDone && s.me.ruinDone[ri] === s.day;
    return '<div class="box desert-ruin"><h2><img class="ic" src="img/desert/explo.gif" alt=""> Ruine : ' + esc(r.name) + '</h2>' +
      '<p>Un bâtiment à explorer, plein de pièces fermées et de zombies. On y entre seul(e), pour quelques minutes d\'oxygène <strong>en temps réel</strong> ' +
      '(5 min, 7 min 30 pour le fouineur). Ressortez par l\'entrée avant d\'en manquer : sinon vous serez blessé(e) et votre sac restera à l\'intérieur. ' +
      'Interdit aux blessés et aux terrorisés, une visite par jour.</p>' +
      xbtn('exploEnter', 'Entrer dans la ruine (1 PA)', null, done ? ' disabled' : '') + (done ? ' <span class="small">Déjà visitée aujourd\'hui.</span>' : '') + '</div>';
  }
  H.onUI('outside', function (s) {
    if (!s.me.out) return '';
    X.dsr(s);
    var city = H.isCity(s, H.curZone(s)), h = '';
    if (!city) h += ruinBox(s) + strandedBox(s) + campBox(s);
    h += bannedBox(s);
    if (!city) h += heroBox(s, false) + scoutBox(s) + tagBox(s);
    return h;
  });
  H.onUI('townMain', function (s) {
    X.dsr(s);
    var st = X.stranded(s), h = '';
    if (st.length) h += '<div class="box"><h2><img class="ic" src="img/tag/1.gif" alt=""> Appels à l\'aide</h2><ul>' + st.map(function (c) {
      var z = H.zone(s, c.stuck.x, c.stuck.y);
      return '<li><strong>' + esc(c.name) + '</strong> est bloqué(e) en zone ' + coords(s, z) + ' (' + X.dist(s, z) + ' km)' + (c.stuck.follow ? ', sous votre escorte' : '') + '.</li>';
    }).join('') + '</ul><p class="small">Allez les chercher et escortez-les jusqu\'en ville avant minuit, ou utilisez un sauvetage héroïque s\'ils sont tout près.</p></div>';
    return h + heroBox(s, true);
  });
  H.onUI('endWarn', function (s, warn) {
    if (!s.me.out) return;
    if (s.me.camp) { warn[0] = 'Vous êtes caché(e) dans l\'Outre-Monde : <strong>' + s.me.camp.c + ' %</strong> de chances de survivre à la nuit.'; return; }
    if (!H.isCity(s, H.curZone(s)) && X.campAllowed(s)) warn[0] = '<strong>Vous êtes dans l\'Outre-Monde sans vous être caché(e) : vous mourrez cette nuit.</strong> Utilisez « Se cacher pour la nuit » (Camping) pour tenter de survivre.';
    var f = X.followers(s);
    if (f.length) warn.push('Les citoyens que vous escortez (' + f.map(function (c) { return esc(c.name); }).join(', ') + ') mourront s\'ils ne sont pas en ville.');
  });

  // ------------------------------------------------------------------ menu d'objet
  H.onUI('itemMenu', function (s, it, where, idx, acts) {
    var d = ITEM[it.k] || {};
    if (s.me.explo) {
      acts.forEach(function (a) { if (a[0] === 'drop') a[0] = 'exploDropItem'; });
      return;
    }
    if (d.action === 'putOutsideDef' && s.me.out && where === 'bag' && !H.isCity(s, H.curZone(s)) && X.campAllowed(s)) acts.unshift(['use', 'Installer dans la planque (1 PA, +' + C.CampUpgradeItem + ' % au camping)']);
    if (/^(bunker|hotel|hospital)_bplan_/.test(it.k)) acts.unshift(['use', 'Lire le plan']);
  });

  // ------------------------------------------------------------------ ruine explorée
  function tileOf(r, x, y) {
    var c = r.cells, w = X.EXPLO_W, h = X.EXPLO_H;
    function wk(xx, yy) { return xx >= 0 && yy >= 0 && xx < w && yy < h && c[yy][xx].w ? '1' : '0'; }
    var bits = wk(x - 1, y) + wk(x, y - 1) + wk(x + 1, y) + wk(x, y + 1); // ouest, nord, est, sud
    if (bits === '0000') bits = '0001';
    return bits;
  }
  function oxyText(e) { var t = Math.max(0, Math.ceil(e.oxy / 1000)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  H.onUI('screen', function (s) {
    var e = s.me.explo;
    if (!e) return '';
    var r = X.exploRuin(s), cell = X.exploCell(s), kind = KIND[r.k], atExit = e.x === X.START_X && e.y === X.START_Y;
    var moving = X.canMoveExplo(s), room = cell.room, id = X.cellId(e), items = r.items[id] || [];
    var full = e.room ? 'room' : atExit ? 'exit' : tileOf(r, e.x, e.y);
    var h = '<div class="box desert-explo"><h2><img class="ic" src="img/desert/explo.gif" alt=""> ' + esc(r.name) + '</h2>' +
      '<div class="oxy"><img class="ic" src="img/desert/oxygen.gif" alt=""> Oxygène : <b class="oxy-left">' + oxyText(e) + '</b><div class="bar ok"><i class="oxy-bar" style="width:' + Math.round(100 * e.oxy / (5 * 60000 * (s.me.job === 'collec' ? 1.5 : 1))) + '%"></i></div></div>' +
      '<div class="explo-view"><div class="explo-tile" style="background-image:url(img/explo/' + kind + '/' + full + '.jpg)">';
    if (!e.room && cell.z) { h += '<div class="explo-z">'; for (var i = 0; i < Math.min(cell.z, 12); i++) h += '<img src="img/desert/zombie.gif" alt="">'; h += '</div>'; }
    if (!e.room && room) h += '<div class="explo-door' + (room.locked ? ' locked' : '') + '">' + (room.locked ? '🔒 Porte verrouillée' + (X.KEYS[room.door] ? ' (' + iname(X.KEYS[room.door]) + ')' : '') : 'Porte') + '</div>';
    h += '<img class="explo-you" src="img/desert/you.gif" alt="vous"></div>';
    // mini-carte
    h += '<div class="explo-map" style="grid-template-columns:repeat(' + X.EXPLO_W + ',1fr)">';
    for (var y = 0; y < X.EXPLO_H; y++) for (var x = 0; x < X.EXPLO_W; x++) {
      var c = r.cells[y][x], sn = r.seen[y * X.EXPLO_W + x], cls = 'm';
      if (sn && c.w) cls += ' w' + (sn === 1 ? ' v' : '');
      if (sn === 1 && c.room) cls += c.room.locked ? ' rl' : ' ro';
      if (x === e.x && y === e.y) cls += ' me';
      if (x === X.START_X && y === X.START_Y) cls += ' ex';
      h += '<i class="' + cls + '"' + (sn === 1 && c.z ? ' data-z="' + c.z + '"' : '') + '></i>';
    }
    h += '</div></div>';
    if (e.msg && e.msg.m) h += '<div class="msgbox' + (e.msg.ok ? '' : ' fail') + '">' + e.msg.m + '</div>';
    var msg = cell.z && !e.room ? '<p><strong>' + H._.zz(cell.z) + '</strong> vous barre' + (cell.z > 1 ? 'nt' : '') + ' le passage' + (e.brave ? ', mais vous avez trouvé une ouverture pour passer.' : ' : tuez-les avec une arme (menu de vos objets) ou fuyez.') + '</p>' : '';
    h += msg + '<div class="pad">' +
      '<span></span>' + xbtn('exploMove', '▲', [0, -1], ' aria-label="Nord"' + (moving && !e.room ? '' : ' disabled')) + '<span></span>' +
      xbtn('exploMove', '◀', [-1, 0], ' aria-label="Ouest"' + (moving && !e.room ? '' : ' disabled')) + '<span></span>' +
      xbtn('exploMove', '▶', [1, 0], ' aria-label="Est"' + (moving && !e.room ? '' : ' disabled')) + '<span></span>' +
      xbtn('exploMove', '▼', [0, 1], ' aria-label="Sud"' + (moving && !e.room ? '' : ' disabled')) + '<span></span></div><div class="row">';
    if (room && !e.room) {
      if (room.locked) h += xbtn('exploUnlock', 'Ouvrir la porte') + (s.me.job === 'tech' && X.KEYS[room.door] ? xbtn('exploBlankKey', 'Prendre l\'empreinte de la serrure') : '');
      else h += xbtn('exploEnterRoom', 'Entrer dans la pièce');
    }
    if (e.room) h += xbtn('exploSearch', 'Fouiller la pièce') + xbtn('exploLeaveRoom', 'Retourner dans le couloir');
    if (cell.z && !e.room && !e.brave) h += xbtn('exploFlee', 'Fuir (−20 s d\'oxygène)', null, ' class="danger"');
    if (cell.z && X.isHero(s) && !(s.me.hero || {}).kill && (s.me.hero || {}).day !== s.day) h += btn('heroKill', 'Coup de poing héroïque');
    if (atExit && !e.room) h += xbtn('exploQuit', 'Sortir de la ruine', null, ' class="big"');
    h += '</div>';
    h += '<h3>Au sol</h3>' + (items.length ? '<div class="slots">' + items.map(function (it, i) { return slot(it.k, 'data-xact="exploTake" data-xargs="[' + i + ']"', it.br); }).join('') + '</div>' : '<p class="small">Rien.</p>');
    h += '<p class="small">Flèches du clavier pour vous déplacer. La sortie est la case de départ (en haut). Chaque pièce se fouille une fois par jour ; ' +
      'les portes verrouillées s\'ouvrent avec la bonne clé, trouvée dans une autre pièce' + (s.me.job === 'tech' ? ' ou fabriquée à l\'atelier depuis une empreinte' : '') + '.</p>' +
      '<button hidden id="exploTickBtn" data-xact="exploTick"></button></div>';
    return h;
  });
  H.onUI('click', function (t, ds, s, run) {
    if (!ds.xact || !s) return false;
    var args = ds.xargs ? JSON.parse(ds.xargs) : [];
    run.apply(null, [ds.xact].concat(args, [Date.now()]));
    return true;
  });
  H.onUI('keys', function (s, e, run) {
    if (!s.me.explo) return false;
    var k = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!k) return false;
    run('exploMove', k[0], k[1], Date.now());
    return true;
  });
  // compte à rebours de l'oxygène (affichage), et sortie forcée quand il est épuisé
  setInterval(function () {
    var b = document.getElementById('exploTickBtn');
    var save = null;
    try { save = JSON.parse(localStorage.getItem('kotiontwin:hordes:save') || 'null'); } catch (err) { save = null; }
    if (!b || !save || !save.me || !save.me.explo) return;
    var e = save.me.explo, left = e.oxy - (Date.now() - e.t);
    var t = Math.max(0, Math.ceil(left / 1000)), txt = Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2);
    [].forEach.call(document.querySelectorAll('.oxy-left'), function (el) { el.textContent = txt; });
    var bar = document.querySelector('.oxy-bar');
    if (bar) bar.style.width = Math.max(0, Math.round(100 * left / (5 * 60000 * (save.me.job === 'collec' ? 1.5 : 1)))) + '%';
    if (left <= 0) b.click();
  }, 1000);

  // ------------------------------------------------------------------ décorations de la carte (marqueurs, appels à l'aide, ruines)
  function decorate() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem('kotiontwin:hordes:save') || 'null'); } catch (err) { raw = null; }
    var cells = document.querySelectorAll('#screen .map .cell');
    if (!raw || !raw.map || cells.length !== raw.map.z.length) return;
    var s = raw, help = {};
    s.citizens.forEach(function (c) { if (c.alive && c.stuck && !c.stuck.follow) help[c.stuck.y * s.map.w + c.stuck.x] = (help[c.stuck.y * s.map.w + c.stuck.x] || 0) + 1; });
    s.map.z.forEach(function (z, i) {
      var el = cells[i];
      if (el.dataset.dz) return;
      el.dataset.dz = 1;
      if (z.tag) el.insertAdjacentHTML('beforeend', '<img class="dtag" src="img/tag/' + z.tag + '.gif" alt="">');
      if (z.b != null && z.b >= 100 && z.b < 200 && z.seen >= 0) el.classList.add('ruin');
      if (help[i]) { el.classList.add('help'); el.title += ' — appel à l\'aide'; }
    });
    var z = s.map.z[s.me.y * s.map.w + s.me.x];
    if (s.me.out && z && z.b != null && z.b >= 100 && z.b < 200) [].forEach.call(document.querySelectorAll('#screen button[data-act="explore"]'), function (b2) { b2.remove(); });
    if (s.me.out && s.me.camp) [].forEach.call(document.querySelectorAll('#screen .box button[data-end]'), function (b3) { b3.textContent = 'Attendre minuit dans ma planque'; });
  }
  var screen = document.getElementById('screen');
  if (screen && window.MutationObserver) new MutationObserver(function () { setTimeout(decorate, 0); }).observe(screen, { childList: true });
})();
