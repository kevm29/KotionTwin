/*
 * Hordes : partie à plusieurs, partie moteur (sans DOM ni réseau). Le réseau et l'interface sont dans js/multi.js.
 *
 * Principe : une partie en ligne est un journal d'actions numérotées (table hordes_actions de Supabase). Chaque
 * navigateur rejoue le même journal depuis la même graine avec le même moteur : tout le monde obtient exactement la même
 * ville (banque, chantiers, portes, carte, zombies...). Le serveur ne fait que numéroter les actions et donner l'heure :
 * si deux joueurs prennent le dernier objet de la banque en même temps, celui dont l'action a le plus petit numéro l'a.
 *
 * Entrées du journal : { seq, joueur, nom, args, ms } (ms = heure du serveur en millisecondes)
 *  - join  [{ pseudo, job }]  avant le lancement : prendre une place (ou changer de pseudo, de métier) ;
 *  - quit  []                 avant le lancement : libérer sa place ;
 *  - start []                 le créateur lance la partie : la ville est créée avec une place par joueur ;
 *  - clock [vitesse]          le créateur met en pause (0) ou règle la vitesse (1, 2 ou 4) de l'horloge commune ;
 *  - act   [action, ...args]  une action de jeu (Hordes.act), jouée avec s.me = le personnage du joueur.
 *
 * L'horloge est commune et suit l'heure du serveur : abs = minutes de jeu depuis le jour 1 à 7h, sans compter les pauses.
 * Avant chaque action, la ville avance jusqu'à l'heure de l'action (fins de fouille, minuit et attaque comprises).
 * Minuit, c'est minuit : l'attaque part à l'heure, sans attendre personne.
 */
(function (root) {
  'use strict';
  var H = root.Hordes;
  var DAY_LEN = H.DAY_END - H.DAY_START; // 17 h de jeu par jour (7h-24h), la nuit est instantanée
  var SPEEDS = [0, 1, 2, 4];
  var FORBIDDEN = { tick: 1, endDay: 1 }; // l'horloge seule fait passer le temps et sonner minuit

  // minute de jeu absolue de l'état (jour 1, 7h00 = 0)
  function absOf(s) { return (s.day - 1) * DAY_LEN + s.time - H.DAY_START; }
  // minute de jeu (décimale) à l'heure serveur ms
  function clockAt(s, ms) {
    var n = s.net;
    if (!n.speed) return n.base;
    return n.base + Math.max(0, ms - n.ref) * n.speed / H.temps.msPerMinute(s);
  }
  // personnage d'un joueur
  function player(s, id) {
    if (!s || !s.players) return null;
    for (var i = 0; i < s.players.length; i++) if (s.players[i].id === id) return s.players[i];
    return null;
  }
  // fait passer le temps jusqu'à la minute E (fins d'actions, minuit). Toujours avec le premier joueur en s.me,
  // pour que tous les navigateurs fassent exactement le même calcul quel que soit le joueur affiché.
  function advanceTo(s, E) {
    var prev = s.me, nights = 0;
    s.me = s.players[0];
    try {
      for (var g = 0; g < 1000 && !s.over; g++) {
        var cur = absOf(s);
        if (cur >= E) break;
        var target = Math.min(E, s.day * DAY_LEN);
        var r = H.act(s, 'tick', target - cur);
        if (r.nightResult || (r.night && absOf(s) !== cur)) nights++;
        if (absOf(s) === cur && !r.nightResult) break; // rien n'a bougé : on ne boucle pas
      }
    } finally { s.me = prev; }
    return nights;
  }
  // copie indépendante de l'état (s.me pointe vers un des s.players : on le recâble après la copie)
  function clone(s, meId) {
    var idx = s.players ? s.players.indexOf(s.me) : -1;
    var c = JSON.parse(JSON.stringify(s, function (k, v) { return k === 'me' && this === s && idx >= 0 ? undefined : v; }));
    if (idx >= 0) c.me = (meId != null && player(c, meId)) || c.players[idx];
    return c;
  }

  // ------------------------------------------------------------------ journal
  // salle d'attente : places prises avant le lancement
  function lobby(partie) { return { partie: partie, seats: [], state: null, seq: 0, host: partie.hote }; }
  function seatIndex(g, id) { for (var i = 0; i < g.seats.length; i++) if (g.seats[i].id === id) return i; return -1; }
  function cleanPseudo(p) { return String(p || '').replace(/[<>&"]/g, '').trim().slice(0, 16); }

  // applique une entrée du journal ; renvoie { who, name, res } pour une action de jeu (message à afficher), sinon null
  function apply(g, e) {
    if (e.seq <= g.seq) return null; // déjà appliquée
    g.seq = e.seq;
    var s = g.state, args = Array.isArray(e.args) ? e.args : [];
    if (!s) {
      var max = Math.max(1, Math.min(5, (g.partie.opts && g.partie.opts.habitants) || 3));
      var i = seatIndex(g, e.joueur);
      if (e.nom === 'join') {
        var a = args[0] || {}, seat = { id: e.joueur, pseudo: cleanPseudo(a.pseudo) || 'Citoyen', job: H.JOBS.indexOf(a.job) >= 0 ? a.job : 'basic' };
        if (i >= 0) g.seats[i] = seat; else if (g.seats.length < max) g.seats.push(seat);
      } else if (e.nom === 'quit' && i >= 0 && e.joueur !== g.host) g.seats.splice(i, 1);
      else if (e.nom === 'start' && e.joueur === g.host && g.seats.length) start(g, e.ms);
      return null;
    }
    if (s.over) return null;
    var E = Math.floor(clockAt(s, e.ms));
    advanceTo(s, E);
    if (e.nom === 'clock') {
      var sp = +args[0];
      if (e.joueur !== s.net.host || SPEEDS.indexOf(sp) < 0) return null;
      s.net.base = clockAt(s, e.ms); s.net.ref = e.ms; s.net.speed = sp;
      return null;
    }
    if (e.nom !== 'act') return null;
    var p = player(s, e.joueur), name = String(args[0] || '');
    if (!p || FORBIDDEN[name] || !H.A[name]) return null;
    if (!s.net.speed) return { who: p.id, name: name, res: H._.no('La partie est en pause.') };
    var res = H._.withMe(s, p, function () { return H.act.apply(null, [s, name].concat(args.slice(1))); });
    return { who: p.id, name: name, res: res };
  }
  function start(g, ms) {
    var o = g.partie.opts || {};
    var s = H.newGame({
      seed: o.seed | 0, mode: o.mode || 'rne', jour: Math.max(1, +o.jour || 5), habitants: Math.max(g.seats.length, o.habitants || 3),
      ia: o.ia || 'stratege', pseudo: g.seats[0].pseudo, job: g.seats[0].job,
      joueurs: g.seats.map(function (x) { return { id: x.id, pseudo: x.pseudo, job: x.job, heroDays: 0, shaman: false }; })
    });
    s.net = { code: g.partie.code, host: g.host, ref: ms, base: 0, speed: 1 };
    g.state = s;
  }

  H.multi = { DAY_LEN: DAY_LEN, SPEEDS: SPEEDS, absOf: absOf, clockAt: clockAt, player: player, advanceTo: advanceTo, clone: clone,
    lobby: lobby, apply: apply, seatIndex: seatIndex, cleanPseudo: cleanPseudo };
})(typeof window !== 'undefined' ? window : globalThis);
