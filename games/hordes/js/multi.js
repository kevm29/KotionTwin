/*
 * Hordes : partie à plusieurs en ligne, réseau et interface (le moteur est dans js/multi-moteur.js).
 *
 * - Créer une partie donne un code (et un lien) à envoyer aux amis. Chacun prend une place avec son pseudo et son métier.
 * - Le créateur lance la partie, met l'horloge en pause ou l'accélère (×2, ×4) pour tout le monde.
 * - Chaque action part au serveur (fonction hordes_jouer de Supabase), qui la numérote ; tous les navigateurs lisent le
 *   journal et rejouent les mêmes actions dans le même ordre : la banque, les chantiers, les portes, la carte sont
 *   identiques chez tous. En attendant la réponse du serveur, l'action est déjà jouée sur l'écran du joueur.
 * - Revenir avec le même lien (ou le même code et le même pseudo) reprend son personnage.
 * Mise en place côté Supabase : docs/HORDES-MULTIJOUEUR.md.
 */
(function () {
  'use strict';
  var H = window.Hordes, M = H.multi, APP = H.app, esc = H.esc;
  if (!M || !APP) return;
  var STORE = 'kotiontwin:hordes:multi', POLL_MS = 1000, CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var SIZES = [2, 3, 4, 5];
  var $ = function (id) { return document.getElementById(id); };

  // ------------------------------------------------------------------ identité et préférences (navigateur)
  function store() { try { return JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (e) { return {}; } }
  function saveStore(o) { try { localStorage.setItem(STORE, JSON.stringify(o)); } catch (e) { /* rien */ } }
  function randomId(n, chars) {
    var a = new Uint32Array(n), out = '';
    (window.crypto || window.msCrypto).getRandomValues(a);
    for (var i = 0; i < n; i++) out += chars[a[i] % chars.length];
    return out;
  }
  function myBrowserId() {
    var st = store();
    if (!st.id) { st.id = randomId(20, 'abcdefghijklmnopqrstuvwxyz0123456789'); saveStore(st); }
    return st.id;
  }
  function sitePseudo() {
    try { var st = JSON.parse(localStorage.getItem('kotiontwin:v1') || '{}'); if (st.pseudo) return String(st.pseudo); } catch (e) { /* rien */ }
    return store().pseudo || '';
  }
  function pref(key, list, def) { try { var v = localStorage.getItem(key); if (v != null && (!list || list.indexOf(isNaN(+v) ? v : +v) >= 0)) return isNaN(+v) ? v : +v; } catch (e) { /* rien */ } return def; }

  // ------------------------------------------------------------------ Supabase (API REST, sans bibliothèque)
  var cfg = null;
  function config() {
    if (cfg) return cfg;
    var q = new URLSearchParams(location.search);
    // essais en local seulement : ?supabase=http://localhost:port (serveur de test src/hordes/serveur-test-multi.js)
    var local = q.get('supabase');
    if (local && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(local)) { cfg = Promise.resolve({ url: local, key: 'test' }); return cfg; }
    cfg = fetch('../../data/online.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (c) { return c.supabaseUrl && c.anonKey ? { url: c.supabaseUrl.replace(/\/+$/, ''), key: c.anonKey } : null; })
      .catch(function () { return null; });
    return cfg;
  }
  function headers(c) {
    var h = { apikey: c.key, 'Content-Type': 'application/json' };
    if (c.key.indexOf('eyJ') === 0) h.Authorization = 'Bearer ' + c.key;
    return h;
  }
  function api(path, opts) {
    return config().then(function (c) {
      if (!c) throw new Error('Le jeu en ligne n\'est pas configuré sur ce site.');
      opts = opts || {};
      return fetch(c.url + path, { method: opts.method || 'GET', body: opts.body, headers: Object.assign(headers(c), opts.headers || {}) }).then(function (r) {
        if (r.ok) return r.text().then(function (t) { return t ? JSON.parse(t) : null; });
        return r.text().then(function (t) {
          var msg = t;
          try { var j = JSON.parse(t); msg = j.message || j.hint || t; } catch (e) { /* texte brut */ }
          if (r.status === 404 || /does not exist|schema cache/i.test(msg)) msg = 'les tables du jeu en ligne n\'existent pas encore dans Supabase (voir docs/HORDES-MULTIJOUEUR.md)';
          throw new Error(msg);
        });
      });
    });
  }
  function rpc(name, args) { return api('/rest/v1/rpc/' + name, { method: 'POST', body: JSON.stringify(args) }); }
  function getPartie(code) {
    return api('/rest/v1/hordes_parties?code=eq.' + encodeURIComponent(code) + '&select=code,hote,opts').then(function (rows) { return rows && rows[0] || null; });
  }
  function createPartie(code, hote, opts) {
    return api('/rest/v1/hordes_parties', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ code: code, hote: hote, opts: opts }) });
  }
  function fetchActions(code, after) {
    return api('/rest/v1/hordes_actions?code=eq.' + encodeURIComponent(code) + '&seq=gt.' + after + '&order=seq.asc&limit=1000&select=seq,joueur,nom,args,ms');
  }

  // ------------------------------------------------------------------ heure du serveur
  var offset = 0, bestRtt = Infinity;
  function serverNow() { return Date.now() + offset; }
  function sample(srvMs, t1, t2) {
    var rtt = t2 - t1;
    if (rtt <= bestRtt * 1.5 || !isFinite(bestRtt)) { offset = srvMs - (t1 + t2) / 2; bestRtt = Math.min(bestRtt, rtt); }
  }
  function syncClock() {
    var t1 = Date.now();
    return rpc('hordes_heure', {}).then(function (ms) { sample(+ms, t1, Date.now()); }).catch(function () { /* on garde l'heure locale */ });
  }

  // ------------------------------------------------------------------ partie en cours
  var G = null; // { code, partie, g (journal appliqué), myId, view, pending, polling, live, lastNightDay }
  function inviteLink(code) {
    try {
      if (window.parent !== window && parent.location.pathname) {
        var u = new URL(parent.location.href);
        u.search = '?g=hordes&partie=' + code; u.hash = '';
        return u.href;
      }
    } catch (e) { /* page du site inaccessible */ }
    var own = new URL(location.href);
    own.search = '?partie=' + code; own.hash = '';
    return own.href;
  }
  function setUrl(code) {
    try { var u = new URL(location.href); if (code) u.searchParams.set('partie', code); else u.searchParams.delete('partie'); history.replaceState(null, '', u.href); } catch (e) { /* rien */ }
  }
  function remember(code, id, pseudo) {
    var st = store(); st.parties = st.parties || {};
    if (code) st.parties[code] = { id: id, pseudo: pseudo, t: Date.now() }; st.last = code || null;
    if (pseudo) st.pseudo = pseudo;
    saveStore(st);
  }

  function open(code) {
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!code) return;
    lobbyMsg('Connexion à la partie ' + code + '...');
    getPartie(code).then(function (p) {
      if (!p) { lobbyMsg('Aucune partie avec le code <strong>' + esc(code) + '</strong>. Vérifiez le code ou le lien.', true); return; }
      var known = (store().parties || {})[code];
      G = { code: code, partie: p, g: M.lobby(p), myId: known ? known.id : myBrowserId(), view: null, pending: [], live: false, lastNightDay: 0, errors: 0 };
      setUrl(code);
      return syncClock().then(function () { return poll(true); }).then(function () {
        G.live = true; schedule(); refresh(true);
        if (G.g.state && M.player(G.g.state, G.myId)) send('act', ['noop']).catch(function () { /* rien */ });
      });
    }).catch(function (e) { lobbyMsg('Impossible de joindre la partie : ' + esc(e.message), true); });
  }
  function leave() {
    if (G && G.timer) clearTimeout(G.timer);
    G = null; setUrl(null);
    var st = store(); st.last = null; saveStore(st);
    APP.set(null, { reset: true }); APP.closeModal(); APP.render();
  }
  function schedule() {
    if (!G) return;
    clearTimeout(G.timer);
    G.timer = setTimeout(function () { poll(false).then(schedule, schedule); }, POLL_MS);
  }
  var polling = null;
  function poll(first) {
    if (!G) return Promise.resolve();
    if (polling) return polling;
    var code = G.code;
    polling = fetchActions(code, G.g.seq).then(function (rows) {
      if (!G || G.code !== code) return;
      G.errors = 0;
      if (rows && rows.length) ingest(rows, first);
      if (rows && rows.length >= 1000) return poll(first);
    }).catch(function (e) {
      if (G && ++G.errors === 3) APP.toast('Connexion au serveur perdue : nouvelle tentative... (' + esc(e.message) + ')', true);
    }).then(function () { polling = null; });
    return polling;
  }
  // nouvelles entrées du journal : on les applique à l'état confirmé, puis on refait l'écran
  function ingest(rows, first) {
    var mine = null, wasStarted = !!G.g.state;
    rows.forEach(function (e) {
      e.ms = +e.ms;
      var r = M.apply(G.g, e);
      if (r && r.who === G.myId && !first) mine = r;
    });
    G.pending = G.pending.filter(function (p) { return p.seq == null || p.seq > G.g.seq; });
    if (!G.g.state) { refresh(true); return; }
    claimSeat();
    if (mine && !mine.res.ok) APP.toast(mine.res.msg, true);
    rebuild(!wasStarted);
  }
  // vous retrouvez votre personnage : même navigateur (id), ou même pseudo sur un autre appareil
  function claimSeat() {
    var s = G.g.state;
    if (M.player(s, G.myId)) return;
    var ps = (store().parties || {})[G.code], pseudo = (ps && ps.pseudo) || sitePseudo();
    var p = s.players.filter(function (x) { return pseudo && x.name.toLowerCase() === pseudo.toLowerCase(); })[0];
    if (p) { G.myId = p.id; remember(G.code, p.id, p.name); }
  }
  function nowAbs(s) { return Math.floor(M.clockAt(s, serverNow())); }
  // écran = état confirmé + temps écoulé depuis + vos actions pas encore confirmées par le serveur
  function rebuild(reset) {
    var v = M.clone(G.g.state, G.myId);
    M.advanceTo(v, nowAbs(v));
    G.pending.forEach(function (p) { if (M.player(v, G.myId) && v.net.speed) H.act.apply(null, [v].concat(p.args)); });
    if (!M.player(v, G.myId)) v.spectator = true;
    G.view = v;
    APP.set(v, reset ? { reset: true } : null);
    var night = v.day > (G.lastNightDay || v.day) && v.news.length;
    if (!G.lastNightDay || reset) G.lastNightDay = v.day;
    if (!APP.busy() || reset || night) APP.render(); else G.dirty = true;
    if (night) { G.lastNightDay = v.day; APP.afterNight(APP.showGazette); }
    else if (reset && !G.deathSeen && M.player(v, G.myId) && !v.me.alive) { G.deathSeen = true; APP.showGazette(); }
    else if (reset && !G.welcomed) { G.welcomed = true; APP.showGazette(); }
  }
  // horloge commune : la vue avance toute seule entre deux actions
  setInterval(function () {
    if (!G || !G.view || !G.live) return;
    var v = G.view;
    if (v.over) return;
    var E = nowAbs(v);
    if (E <= M.absOf(v)) return;
    var hour = Math.floor(v.time / 60), busy = !!v.me.busy, day = v.day, alive = v.me.alive, mates = matesSig(v);
    captureFor = v;
    M.advanceTo(v, E);
    captureFor = null;
    if (v.day !== day) { G.lastNightDay = v.day; APP.render(); APP.afterNight(APP.showGazette); return; }
    if (alive && !v.me.alive) { APP.render(); APP.showGazette(); return; }
    var changed = Math.floor(v.time / 60) !== hour || busy !== !!v.me.busy || matesSig(v) !== mates;
    if ((changed || G.dirty) && !APP.busy()) { G.dirty = false; APP.render(); } else APP.clockLight();
  }, 250);
  // ce que l'écran montre des autres joueurs (position, IA, en route...) : redessiner quand ça change
  function matesSig(s) { return s.players.map(function (p) { return [p.x, p.y, p.out, p.alive, p.ai, p.busy && p.busy.a].join(','); }).join(';'); }
  // signe de vie toutes les 30 s (page visible) : sans nouvelles pendant 2 minutes, une IA joue votre personnage
  setInterval(function () {
    if (!G || !G.live || !G.g.state || G.g.state.over || document.hidden) return;
    if (!M.player(G.g.state, G.myId) || Date.now() - lastSend < 30000) return;
    send('act', ['noop']).catch(function () { /* nouvel essai dans 5 s */ lastSend = 0; });
  }, 5000);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && G && G.live && G.g.state && M.player(G.g.state, G.myId)) send('act', ['noop']).catch(function () { /* rien */ });
  });
  // message de votre action en attente (fouille...) quand elle se termine sur votre écran
  var captureFor = null;
  H.on('afterAction', function (s, name, args, res) {
    if (captureFor && s === captureFor && G && s.me && s.me.id === G.myId && res && res.msg) { APP.setMsg(res); if (!res.ok) APP.toast(res.msg, true); }
  });

  // action d'un joueur : vérifiée sur une copie, jouée tout de suite à l'écran, envoyée au serveur
  var lastSend = 0;
  function send(nom, args) {
    var t1 = Date.now();
    lastSend = t1;
    return rpc('hordes_jouer', { p_code: G.code, p_joueur: G.myId, p_nom: nom, p_args: args }).then(function (r) {
      if (r && r.ms) sample(+r.ms, t1, Date.now());
      poll(false);
      return r;
    });
  }
  APP.runner = function (args) {
    if (!G || !G.view) return { ok: false };
    var v = G.view;
    if (!M.player(v, G.myId)) { APP.toast('Vous regardez la partie sans y jouer.', true); return { ok: false }; }
    var free = M.FREE && M.FREE[args[0]];
    if (v.me.ai && !free) { APP.toast('Une IA joue votre personnage pendant votre absence : vous le reprendrez au lever du jour.', true); return { ok: false }; }
    if (!v.net.speed && !free) { APP.toast('La partie est en pause : attendez que ' + esc(hostName(v)) + ' la relance.', true); return { ok: false }; }
    if (args[0] === 'endDay' || args[0] === 'tick') { APP.toast('Minuit sonne à l\'heure pour tout le monde.', true); return { ok: false }; }
    var test = M.clone(v, G.myId);
    var r = H.act.apply(null, [test].concat(args));
    APP.setMsg(r);
    if (!r.ok) { APP.toast(r.msg, true); APP.render(); return r; }
    var p = { args: args, seq: null };
    G.pending.push(p);
    G.view = test; APP.set(test); APP.render();
    send('act', args).then(function (res) { p.seq = res && res.seq; }).catch(function (e) {
      G.pending = G.pending.filter(function (x) { return x !== p; });
      APP.toast('Action non envoyée : ' + esc(e.message), true);
      if (G.g.state) rebuild(false);
    });
    return r;
  };
  APP.setSpeed = function (v) {
    if (!G || !G.view || G.view.net.host !== G.myId) return;
    send('clock', [v]).then(function () {
      APP.toast(v === 0 ? 'Partie en pause pour tout le monde.' : v === 1 ? 'Vitesse normale pour tout le monde.' : 'Le temps passe ' + (v === 2 ? 'deux' : 'quatre') + ' fois plus vite pour tout le monde.');
    }).catch(function (e) { APP.toast('Impossible de changer la vitesse : ' + esc(e.message), true); });
  };
  APP.deathHtml = function (s) {
    return '<h2>Vous êtes mort(e)</h2><p>' + esc(s.me.cause || '') + '</p><p>Vous avez tenu jusqu\'au <strong>jour ' + (s.me.score || s.day) + '</strong>. ' +
      (s.players.some(function (p) { return p.alive; }) ? 'Vos amis continuent : vous pouvez suivre la partie.' : '') + '</p>';
  };
  function hostName(s) { var h = M.player(s, s.net.host); return h ? h.name : 'le créateur'; }

  // ------------------------------------------------------------------ autres joueurs : zone de contrôle et liste
  // chaque joueur présent sur la case compte dans le contrôle de la zone, comme dans Hordes
  H.on('control', function (c, s) {
    if (!s.players || !s.me.out) return;
    var n = s.players.filter(function (p) { return p !== s.me && p.alive && p.out && p.x === s.me.x && p.y === s.me.y; }).length;
    if (n) return c + n * H.D.const.UserControl;
  });
  function where(s, p) {
    if (!p.alive) return 'mort(e)';
    if (!p.out) return 'en ville';
    if (p.x === s.map.cx && p.y === s.map.cy) return 'devant les portes';
    return 'Outre-Monde, zone ' + (p.x - s.map.cx) + ' / ' + (s.map.cy - p.y);
  }
  H.onUI('side', function (s) {
    if (!s.players) return '';
    return '<div class="box players"><h2>Joueurs (' + s.players.filter(function (p) { return p.alive; }).length + '/' + s.players.length + ' en vie)</h2><ul>' +
      s.players.map(function (p) {
        return '<li class="' + (p.alive ? '' : 'dead') + (p === s.me ? ' me' : '') + '"><img class="ic" src="img/job/' + esc(p.job) + '.gif" alt=""> <strong>' + esc(p.name) + '</strong>' +
          (p.id === s.net.host ? ' <span class="small" title="Créateur de la partie">👑</span>' : '') + (p === s.me ? ' <span class="small">(vous)</span>' : '') + (p.alive && p.ai ? ' <span class="small" title="Absent : une IA joue son personnage">🤖 IA</span>' : '') +
          '<br><span class="small">' + where(s, p) + (p.alive && p.busy && p !== s.me ? ' · ' + ({ search: 'fouille la zone', move: 'en marche' }[p.busy.a] || 'occupé(e)') : '') + '</span></li>';
      }).join('') + '</ul><p class="small">Partie <strong>' + esc(s.net.code) + '</strong> · <button class="linkish" data-multi-invite>Inviter</button></p></div>';
  });
  H.onUI('pills', function (s) {
    if (!s.net) return '';
    return '<span class="pill" title="Partie en ligne ' + esc(s.net.code) + '">🌐 ' + s.players.filter(function (p) { return p.alive; }).length + ' joueur(s)</span>' +
      (s.spectator ? '<span class="pill warn">Spectateur</span>' : '') +
      (!s.spectator && s.me.alive && s.me.ai ? '<span class="pill warn" title="Vous avez été absent(e) plus de 2 minutes">🤖 Une IA joue pour vous jusqu\'au lever du jour</span>' : '');
  });

  // ------------------------------------------------------------------ écran d'accueil, salle d'attente
  var createSize = pref('kotiontwin:hordes:multi-places', SIZES, 3), joinJob = 'basic', msg = null;
  function lobbyMsg(t, fail) { msg = { t: t, fail: fail }; if (!APP.get()) APP.render(); }
  H.onUI('start', function () {
    if (G && !G.g.state) return '';
    var ps = sitePseudo();
    return '<div class="box multi-start"><h2>Jouer entre amis, en ligne</h2>' +
      '<p class="small">Une ville de 2 à 5 joueurs : chacun joue son personnage depuis son navigateur, la banque, les chantiers, les portes et la carte sont communs et se mettent à jour en direct. ' +
      'Minuit sonne à la même heure pour tous. Les places libres au lancement sont tenues par des citoyens simulés.</p>' +
      (msg ? '<p class="' + (msg.fail ? 'warn' : 'small') + '">' + msg.t + '</p>' : '') +
      '<p><label>Votre pseudo <input id="multiPseudo" maxlength="16" value="' + esc(ps) + '" placeholder="Pseudo"></label></p>' +
      '<p>Joueurs : ' + SIZES.map(function (n) { return '<button class="chip' + (n === createSize ? ' on' : '') + '" data-multi-size="' + n + '">' + n + '</button>'; }).join(' ') + '</p>' +
      '<p><button class="big" data-multi-create>Créer une partie et inviter</button></p>' +
      '<p class="small">Le type de ville, la vitesse du temps et votre métier choisis sur cette page s\'appliquent à la partie créée.</p>' +
      '<p><label>Code reçu <input id="multiCode" maxlength="8" size="8" placeholder="ABCDE" style="text-transform:uppercase"></label> <button data-multi-join>Rejoindre</button></p></div>';
  });
  // salle d'attente : remplace l'écran d'accueil tant que la partie n'est pas lancée
  function lobbyHtml() {
    var g = G.g, host = g.host === G.myId, me = g.seats[M.seatIndex(g, G.myId)], max = (G.partie.opts && G.partie.opts.habitants) || 3;
    var o = G.partie.opts || {}, link = inviteLink(G.code);
    var jobs = H.D.jobs.filter(function (j) { return H.JOBS.indexOf(j.key) >= 0; });
    var h = '<div class="start"><div class="box lobby"><h2>Partie ' + esc(G.code) + ' : salle d\'attente</h2>' +
      '<p>Envoyez ce lien à vos amis (ou le code <strong class="code">' + esc(G.code) + '</strong>) :</p>' +
      '<p class="invite"><input id="multiLink" readonly value="' + esc(link) + '"> <button data-multi-copy>Copier le lien</button></p>' +
      '<p class="small">' + esc(modeName(o.mode)) + ' · ' + (o.jour ? '24 h = ' + o.jour + ' min' : '') + ' · ' + max + ' places</p>' +
      '<h3>Joueurs (' + g.seats.length + '/' + max + ')</h3><ul class="seats">' +
      g.seats.map(function (x) {
        return '<li><img class="ic" src="img/job/' + esc(x.job) + '.gif" alt=""> <strong>' + esc(x.pseudo) + '</strong> <span class="small">' + esc(jobName(x.job)) + (x.id === g.host ? ' · 👑 créateur' : '') + (x.id === G.myId ? ' · vous' : '') + '</span></li>';
      }).join('') + (g.seats.length < max ? '<li class="small">' + (max - g.seats.length) + ' place(s) libre(s) : sans joueur au lancement, elles seront tenues par des citoyens simulés.</li>' : '') + '</ul>';
    if (!me) {
      h += g.seats.length >= max ? '<p class="warn">La ville est complète.</p>' :
        '<p><label>Votre pseudo <input id="multiPseudo" maxlength="16" value="' + esc(sitePseudo()) + '"></label> <button class="big" data-multi-take>Prendre une place</button></p>';
    }
    h += '</div><div class="box"><h2>' + (me ? 'Votre métier' : 'Métier') + '</h2><div class="jobs">' + jobs.map(function (j) {
      var on = me ? me.job === j.key : joinJob === j.key;
      return '<button class="job' + (on ? ' on' : '') + '" data-multi-job="' + j.key + '"><b><img class="ic" src="img/job/' + j.key + '.gif" alt=""> ' + esc(j.name) + '</b><span>' + esc(j.desc) + '</span></button>';
    }).join('') + '</div><p style="margin-top:10px">' +
      (host ? '<button class="big" data-multi-start' + (g.seats.length ? '' : ' disabled') + '>Lancer la partie</button> ' : (me ? '<span>En attente du lancement par <strong>' + esc((g.seats[0] || {}).pseudo || 'le créateur') + '</strong>...</span> ' : '')) +
      '<button class="alt" data-multi-leave>' + (me && !host ? 'Libérer ma place' : 'Retour') + '</button></p></div></div>';
    return h;
  }
  function jobName(k) { var j = H.D.jobs.filter(function (x) { return x.key === k; })[0]; return j ? j.name : k; }
  function modeName(k) { return { rne: 'Région non éloignée', re: 'Région éloignée', pande: 'Pandémonium' }[k] || k || ''; }
  function refresh(reset) {
    if (!G) return;
    if (G.g.state) { if (!G.view) rebuild(true); return; }
    APP.set(null, reset ? { reset: true } : null);
    $('screen').innerHTML = lobbyHtml();
    $('townName').textContent = 'Hordes'; $('dayLine').textContent = 'Partie en ligne ' + G.code; $('stats').innerHTML = ''; $('clockCtl').innerHTML = '';
  }
  // l'écran d'accueil de ui.js est redessiné par APP.render() quand il n'y a pas d'état : on garde la salle d'attente à la place
  var render0 = APP.render;
  APP.render = function () { if (G && !G.g.state) { refresh(false); return; } render0(); };

  function newCode() { return randomId(5, CODE_CHARS); }
  function readPseudo() {
    var i = $('multiPseudo'), p = M.cleanPseudo(i ? i.value : sitePseudo());
    if (p.length < 2) { APP.toast('Choisissez un pseudo (2 caractères au moins).', true); if (i) i.focus(); return null; }
    return p;
  }
  function create() {
    var pseudo = readPseudo(); if (!pseudo) return;
    var id = myBrowserId(), code = newCode();
    var jour = pref('kotiontwin:hordes:jour', [0, 2, 3, 5, 10, 20, 30, 60], 5) || 5;
    var opts = { v: 1, seed: (Math.random() * 2147483646 | 0) + 1, habitants: createSize, mode: pref('kotiontwin:hordes:mode', null, 'rne'), jour: jour, ia: 'stratege' };
    var job = (document.querySelector('.job.on[data-job]') || {}).getAttribute ? document.querySelector('.job.on[data-job]').getAttribute('data-job') : 'basic';
    lobbyMsg('Création de la partie...');
    createPartie(code, id, opts).then(function () {
      remember(code, id, pseudo);
      G = { code: code, partie: { code: code, hote: id, opts: opts }, g: null, myId: id, view: null, pending: [], live: false, lastNightDay: 0, errors: 0 };
      G.g = M.lobby(G.partie);
      setUrl(code);
      return send('join', [{ pseudo: pseudo, job: job }]);
    }).then(function () { return syncClock(); }).then(function () { G.live = true; schedule(); msg = null; refresh(true); })
      .catch(function (e) { G = null; lobbyMsg('Impossible de créer la partie : ' + esc(e.message), true); });
  }

  H.onUI('click', function (t, ds) {
    if (ds.multiSize) { createSize = +ds.multiSize; try { localStorage.setItem('kotiontwin:hordes:multi-places', String(createSize)); } catch (e) { /* rien */ } APP.render(); return true; }
    if (ds.multiCreate != null) { create(); return true; }
    if (ds.multiJoin != null) { var c = $('multiCode'); if (c && c.value.trim()) { var p0 = $('multiPseudo'); if (p0 && p0.value.trim()) remember(null, null, M.cleanPseudo(p0.value)); open(c.value); } else APP.toast('Entrez le code reçu.', true); return true; }
    if (ds.multiCopy != null) { copy(inviteLink(G.code)); return true; }
    if (ds.multiInvite != null) {
      APP.modal('<h2>Inviter dans la partie ' + esc(G.code) + '</h2><p>Lien à envoyer :</p><p class="invite"><input readonly value="' + esc(inviteLink(G.code)) + '"> <button data-multi-copy>Copier</button></p>' +
        '<p class="small">Un ami qui ouvre le lien après le lancement peut suivre la partie. Un joueur qui revient avec le même lien (ou le même pseudo) reprend son personnage.</p><p><button class="alt" data-close-modal>Fermer</button></p>');
      return true;
    }
    if (ds.multiTake != null) {
      var ps = readPseudo(); if (!ps) return true;
      remember(G.code, G.myId, ps);
      send('join', [{ pseudo: ps, job: joinJob }]).catch(function (e) { APP.toast(esc(e.message), true); });
      return true;
    }
    if (ds.multiJob) {
      var g = G && G.g, me = g && g.seats[M.seatIndex(g, G.myId)];
      if (!me) { joinJob = ds.multiJob; refresh(false); return true; }
      send('join', [{ pseudo: me.pseudo, job: ds.multiJob }]).catch(function (e) { APP.toast(esc(e.message), true); });
      return true;
    }
    if (ds.multiStart != null) { send('start', []).catch(function (e) { APP.toast(esc(e.message), true); }); return true; }
    if (ds.multiLeave != null) {
      if (G && G.g && !G.g.state && G.g.host !== G.myId && M.seatIndex(G.g, G.myId) >= 0) send('quit', []).catch(function () { /* rien */ });
      leave(); return true;
    }
    if (ds.multiQuit != null) {
      APP.modal('<h2>Quitter la partie ?</h2><p>Votre personnage reste dans la ville. Revenez avec le même lien pour le reprendre : en attendant, il ne fait rien (et meurt s\'il est dehors à minuit).</p>' +
        '<p><button class="danger" data-multi-leave>Quitter</button> <button class="alt" data-close-modal>Rester</button></p>');
      return true;
    }
    return false;
  });
  function copy(text) {
    var done = function () { APP.toast('Lien copié : envoyez-le à vos amis.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    function fallback() { var i = document.querySelector('.invite input'); if (i) { i.select(); try { document.execCommand('copy'); done(); } catch (e) { APP.toast('Sélectionnez le lien et copiez-le.', true); } } }
  }

  // ------------------------------------------------------------------ démarrage : lien d'invitation ou partie en cours
  var q = new URLSearchParams(location.search).get('partie');
  if (q) open(q);
  else APP.render();
  H.multi.net = { open: open, leave: leave, state: function () { return G; } };
})();
