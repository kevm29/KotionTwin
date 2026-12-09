/*
 * Hordes en ligne : interactions entre joueurs (étape 3). Chargé après js/social.js et js/multi-moteur.js.
 *
 * Actions (seulement en multijoueur, s.players) :
 *  - pvGive(cible, i)      donner l'objet i de son sac à un joueur au même endroit (en ville, ou sur la même case) ;
 *  - pvSteal(cible, i)     voler l'objet i du coffre d'un joueur absent de chez lui (dehors) ou mort, comme
 *                          ToolActions.doBorrow : un vol par jour, 50 % d'être repéré (toujours avec une alarme),
 *                          impossible chez une maison protégée (niveau 5, cadenas, chaîne hi-fi) ;
 *  - pvComplain(cible)     porter plainte contre un joueur ; banni quand la majorité des autres joueurs vivants
 *    pvUncomplain(cible)   a porté plainte (règle choisie pour les petites villes). Un banni ne peut plus prendre
 *                          à la banque ni au puits, ni voter ;
 *  - pvSay(texte)          écrire dans la discussion de la ville (vivant, mort ou pendant une pause).
 */
(function (root) {
  'use strict';
  var H = root.Hordes;
  if (!H || !H.multi) return;
  var A = H.A, _ = H._, esc = H.esc, ITEM = H.ITEM;
  var THEFT_DETECTION = 50, CHAT_MAX = 120, SAY_MAX = 200;
  var BANNED_NO = { withdraw: 1, takeWater: 1, vote: 1, voteUp: 1, pourWater: 1 };
  H.multi.FREE = { pvSay: 1 }; // permis aux morts, aux joueurs joués par l'IA et pendant une pause

  function jarg(v) { return esc(JSON.stringify(v)).replace(/"/g, '&quot;'); }
  function target(s, id) { return H.multi.player(s, String(id)); }
  function iname(k) { return '<strong>' + esc(ITEM[k] ? ITEM[k].name : k) + '</strong>'; }
  function nm(p) { return '<strong>' + esc(p.name) + '</strong>'; }
  function samePlace(a, b) { return a.out === b.out && (!a.out || (a.x === b.x && a.y === b.y)); }
  function protectedHome(p) { return p.home >= 5 || p.chest.some(function (it) { return !it.br && (H.hasType(it.k, 'Lock') || it.k === 'dfhifi'); }); }
  function logFor(s, p, kind, html) { _.withMe(s, p, function () { _.addLog(s, kind, html); }); }
  function complaints(s) { return s.pvComplaints || (s.pvComplaints = {}); }
  function needed(s, p) { var others = s.players.filter(function (x) { return x.alive && x !== p; }).length; return Math.floor(others / 2) + 1; }

  A.pvGive = function (s, id, idx) {
    var t = target(s, id), me = s.me;
    if (!s.players || !t || t === me) return _.no('Impossible.');
    if (!t.alive) return _.no(nm(t) + ' est mort(e).');
    if (!samePlace(me, t)) return _.no('Il faut être au même endroit que ' + nm(t) + ' (en ville, ou sur la même case du désert).');
    var it = me.bag[idx];
    if (!it) return _.no('Cet objet n\'est plus dans votre sac.');
    var room = _.withMe(s, t, function () { return _.canCarry(s, it.k); });
    if (!room && t.out) return _.no('Le sac de ' + nm(t) + ' est plein (ou il porte déjà un objet encombrant).');
    me.bag.splice(idx, 1);
    (room ? t.bag : t.chest).push(it);
    var where = room ? 'dans son sac' : 'dans son coffre (son sac est plein)';
    _.addLog(s, 'citizen', 'Vous avez donné ' + iname(it.k) + ' à ' + nm(t) + '.');
    logFor(s, t, 'citizen', nm(me) + ' vous a donné ' + iname(it.k) + (room ? '.' : ' : il est dans votre coffre.'));
    return _.ok('Vous donnez ' + iname(it.k) + ' à ' + nm(t) + ', ' + where + '.');
  };

  A.pvSteal = function (s, id, idx) {
    var t = target(s, id), me = s.me;
    if (!s.players || !t || t === me) return _.no('Impossible.');
    if (me.out) return _.no('Il faut être en ville.');
    if (me.banned) return _.no('Impossible de faire cela alors que vous avez été <strong>banni(e) de la communauté</strong> !');
    var it = t.chest[idx];
    if (!it) return _.no('Cet objet a disparu entre temps !');
    if (H.hasType(it.k, 'Hidden')) return _.no('Impossible.');
    if (t.alive && (!t.out || protectedHome(t))) return _.no('Impossible de voler ' + iname(it.k) + ' : ' + (t.out ? 'cette maison est protégée.' : nm(t) + ' est chez lui (en ville).'));
    if (me.pvStole === s.day && !s.town.chaos) return _.no('Vous avez déjà commis <strong>un vol</strong> aujourd\'hui.');
    if (!_.canCarry(s, it.k)) return _.no('Votre sac est plein (ou vous portez déjà un objet encombrant).');
    t.chest.splice(idx, 1); me.bag.push(it);
    if (!s.town.chaos) me.pvStole = s.day;
    if (!t.alive) {
      _.addLog(s, 'citizen', 'Vous avez pris ' + iname(it.k) + ' chez feu ' + nm(t) + '.');
      return _.ok('Vous prenez ' + iname(it.k) + ' chez feu ' + nm(t) + '. Il n\'en aura plus besoin...');
    }
    var alarm = t.hup && t.hup.alarm;
    if (alarm || _.rnd(s, 100) < THEFT_DETECTION) {
      var line = nm(me) + ' a été aperçu(e) volant ' + iname(it.k) + ' chez ' + nm(t) + ' !';
      var who = s._who; delete s._who; _.addLog(s, 'citizen', line); if (who !== undefined) s._who = who;
      return _.ok('Le larcin que vous venez de commettre <strong>a été repéré</strong>' + (alarm ? ' (une alarme s\'est déclenchée)' : '') + ' ! Tout le monde sait que vous avez volé ' + iname(it.k) + ' à ' + nm(t) + '.');
    }
    logFor(s, t, 'citizen', 'Quelqu\'un a volé ' + iname(it.k) + ' dans votre coffre pendant votre absence.');
    return _.ok('Vous avez volé ' + iname(it.k) + ' à ' + nm(t) + ' <strong>sans que quiconque s\'en aperçoive</strong>.');
  };

  A.pvComplain = function (s, id) {
    var t = target(s, id), me = s.me, c = complaints(s);
    if (!s.players || !t || t === me) return _.no('Impossible.');
    if (me.out) return _.no('Il faut être en ville.');
    if (!t.alive) return _.no('Cette personne est déjà morte.');
    if (me.banned) return _.no('Impossible de faire cela alors que vous avez été <strong>banni(e) de la communauté</strong> !');
    if (t.banned) return _.no(nm(t) + ' est déjà banni(e).');
    var l = c[t.id] || (c[t.id] = []);
    if (l.indexOf(me.id) >= 0) return _.no('Vous avez déjà porté plainte contre ' + nm(t) + '.');
    l.push(me.id);
    var who = s._who; delete s._who;
    _.addLog(s, 'citizen', nm(me) + ' a porté plainte contre ' + nm(t) + ' (' + l.length + '/' + needed(s, t) + ').');
    if (l.length >= needed(s, t)) {
      t.banned = true;
      _.addLog(s, 'citizen', nm(t) + ' a été <strong>banni(e) de la communauté</strong> : plus d\'accès à la banque ni au puits.');
    }
    if (who !== undefined) s._who = who;
    return _.ok(t.banned ? 'Votre plainte fait déborder le vase : ' + nm(t) + ' est banni(e) de la communauté.' : 'Vous avez porté plainte contre ' + nm(t) + '.');
  };
  A.pvUncomplain = function (s, id) {
    var t = target(s, id), l = t && complaints(s)[t.id], i = l ? l.indexOf(s.me.id) : -1;
    if (!s.players || i < 0) return _.no('Vous n\'avez pas porté plainte contre ce joueur.');
    if (t.banned) return _.no('Trop tard : ' + nm(t) + ' est déjà banni(e).');
    l.splice(i, 1);
    return _.ok('Votre plainte contre ' + nm(t) + ' est retirée.');
  };

  A.pvSay = function (s, text) {
    if (!s.players) return _.no('Impossible.');
    var t = String(text || '').replace(/\s+/g, ' ').trim().slice(0, SAY_MAX);
    if (!t) return _.no('Message vide.');
    var chat = s.chat || (s.chat = []);
    chat.push({ d: s.day, t: s.time, w: s.me.id, n: s.me.name, m: t });
    if (chat.length > CHAT_MAX) chat.splice(0, chat.length - CHAT_MAX);
    return Object.assign(_.ok(''), { silent: true });
  };
  A.pvSay.free = true;

  // un banni n'a plus accès à la banque ni au puits
  H.on('beforeAction', function (s, name) {
    if (s.players && s.me.banned && BANNED_NO[name]) return _.no('Vous avez été <strong>banni(e) de la communauté</strong> : la banque, le puits et les votes vous sont interdits.');
  });

  // ------------------------------------------------------------------ interface
  if (typeof document === 'undefined') return;
  function where(s, p) {
    if (!p.alive) return 'mort(e)';
    if (!p.out) return 'en ville, chez lui';
    return p.x === s.map.cx && p.y === s.map.cy ? 'devant les portes' : 'dans l\'Outre-Monde';
  }
  function slot(k, attrs, br) {
    var it = ITEM[k] || { name: k };
    return '<button class="slot' + (br ? ' br' : '') + '" ' + attrs + ' title="' + esc(it.name) + '">' + (it.icon ? '<img src="img/item/' + it.icon + '.gif" alt="' + esc(it.name) + '">' : '<span>?</span>') + '</button>';
  }
  function playerBox(s, p) {
    var me = s.me, c = complaints(s)[p.id] || [], mine = c.indexOf(me.id) >= 0;
    var canSteal = !me.out && (!p.alive || (p.out && !protectedHome(p)));
    var h = '<div class="box pv"><h2><img class="ic" src="img/job/' + esc(p.job) + '.gif" alt=""> ' + esc(p.name) + (p.banned ? ' · banni(e)' : '') + (p.alive && p.ai ? ' · 🤖 IA' : '') + '</h2>' +
      '<p class="small">' + where(s, p) + ' · maison niveau ' + (p.home || 0) + (p.alive && protectedHome(p) ? ' · maison protégée' : '') + (c.length ? ' · plaintes : ' + c.length + '/' + needed(s, p) : '') + '</p>';
    h += '<h3>Coffre</h3>' + (p.chest.length ? '<div class="slots">' + p.chest.map(function (it, i) {
      return slot(it.k, canSteal ? 'data-act="pvSteal" data-args="' + jarg(([p.id, i])) + '"' : 'disabled', it.br);
    }).join('') + '</div>' : '<p class="small">Vide.</p>');
    h += '<p class="small">' + (canSteal ? (p.alive ? 'Il est absent : cliquez sur un objet pour le voler (un vol par jour, une chance sur deux d\'être repéré).' : 'Ses affaires sont à qui les prend.') :
      me.out ? 'Rentrez en ville pour lui rendre visite.' : p.alive && !p.out ? 'Il est chez lui : impossible de voler.' : 'Maison protégée : impossible de voler.') + '</p>';
    if (p.alive && samePlace(me, p) && me.bag.length) {
      h += '<h3>Lui donner un objet de votre sac</h3><div class="slots">' + me.bag.map(function (it, i) {
        return slot(it.k, 'data-act="pvGive" data-args="' + jarg(([p.id, i])) + '"', it.br);
      }).join('') + '</div>';
    }
    if (p.alive && !me.out) h += '<div class="row"><button class="alt" data-act="' + (mine ? 'pvUncomplain' : 'pvComplain') + '" data-args="' + jarg(([p.id])) + '"' + (p.banned ? ' disabled' : '') + '>' +
      (mine ? 'Retirer ma plainte' : 'Porter plainte') + '</button></div>';
    return h + '</div>';
  }
  H.multi.playerBox = playerBox; // fiche d'un joueur, aussi dans l'onglet Citoyens (js/social.js)
  H.onUI('tabs', function (s) {
    if (!s.players || s.spectator) return null;
    return { id: 'joueurs', label: 'Joueurs', render: function () {
      var others = s.players.filter(function (p) { return p !== s.me; });
      return '<div class="box"><h2>Les autres joueurs</h2><p class="small">Donnez des objets à un joueur au même endroit que vous. Le coffre d\'un joueur absent (dehors) ou mort peut être pillé, ' +
        'à vos risques. Un joueur est banni quand la majorité des autres joueurs vivants a porté plainte contre lui : il perd l\'accès à la banque et au puits.</p></div>' +
        others.map(function (p) { return playerBox(s, p); }).join('');
    } };
  });
  // discussion de la ville
  function chatHtml(s) {
    var l = (s.chat || []).slice(-30);
    return '<div class="box chat"><h2>Discussion</h2><ul class="chatlog" id="chatLog">' + (l.length ? l.map(function (m) {
      return '<li class="' + (m.w === s.me.id ? 'me' : '') + '"><time>J' + m.d + ' ' + H.clock(m.t) + '</time> <strong>' + esc(m.n) + '</strong> ' + esc(m.m) + '</li>';
    }).join('') : '<li class="small">Personne n\'a encore rien dit.</li>') + '</ul>' +
      (s.spectator ? '' : '<div class="chatform"><input id="chatInput" maxlength="' + SAY_MAX + '" placeholder="Écrire aux autres joueurs…" aria-label="Message"><button data-chat-send>Envoyer</button></div>') + '</div>';
  }
  H.onUI('side', function (s) { return s.players ? chatHtml(s) : ''; });
  var draft = '';
  function sendChat(run) {
    var i = document.getElementById('chatInput'); if (!i || !i.value.trim()) return;
    var v = i.value; draft = ''; i.value = '';
    run('pvSay', v);
    var j = document.getElementById('chatInput'); if (j) j.focus();
  }
  H.onUI('click', function (t, ds, s, run) { if (ds.chatSend != null) { sendChat(run); return true; } return false; });
  document.addEventListener('keydown', function (e) {
    if (e.target.id === 'chatInput' && e.key === 'Enter') { e.preventDefault(); var b = document.querySelector('[data-chat-send]'); if (b) b.click(); }
  });
  // le texte en cours de frappe survit aux rafraîchissements de l'écran
  document.addEventListener('input', function (e) { if (e.target.id === 'chatInput') draft = e.target.value; });
  new MutationObserver(function () {
    var i = document.getElementById('chatInput');
    if (i && draft && !i.value) i.value = draft;
    var l = document.getElementById('chatLog'); if (l) l.scrollTop = l.scrollHeight;
  }).observe(document.getElementById('screen') || document.body, { childList: true, subtree: true });
})(typeof window !== 'undefined' ? window : globalThis);
