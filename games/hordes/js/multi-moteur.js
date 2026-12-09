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
 * Joueur absent (étape 2, choix de Kevin) : un navigateur ouvert envoie un signe de vie (act noop) toutes les 30 s.
 * Toutes les 10 minutes de jeu, un joueur dont on n'a rien reçu depuis 2 minutes réelles passe aux mains d'une IA
 * (p.ai), qui le ramène en ville, le fait boire et met ses PA dans la défense. S'il revient, il reprend son personnage
 * au lever du jour suivant (p.back). Tout se décide sur l'heure du serveur : le même calcul dans tous les navigateurs.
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
  var STEP = 10, ABSENT_MS = 120000; // contrôle des absents toutes les 10 min de jeu ; absent après 2 min réelles sans nouvelles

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
  // heure serveur (ms) de la minute de jeu A, horloge en marche
  function msAt(s, A) { var n = s.net; return n.ref + (A - n.base) * H.temps.msPerMinute(s) / n.speed; }
  // fait passer le temps jusqu'à la minute E (fins d'actions, minuit), par pas de 10 minutes de jeu au plus : à chaque pas,
  // contrôle des absents et tour de l'IA. Toujours avec le premier joueur en s.me, pour que tous les navigateurs fassent
  // exactement le même calcul quel que soit le joueur affiché.
  function advanceTo(s, E) {
    var prev = s.me, nights = 0;
    s.me = s.players[0];
    try {
      for (var g = 0; g < 20000 && !s.over; g++) {
        var cur = absOf(s);
        if (cur >= E) break;
        var day = s.day, target = Math.min(E, s.day * DAY_LEN, (Math.floor(cur / STEP) + 1) * STEP);
        var r = H.act(s, 'tick', target - cur);
        if (s.day !== day) { nights++; dawn(s); }
        else if (absOf(s) === cur && !r.nightResult) break; // rien n'a bougé : on ne boucle pas
        if (!s.over && absOf(s) % STEP === 0 && s.net.speed) checkpoint(s, msAt(s, absOf(s)));
      }
    } finally { s.me = prev; }
    return nights;
  }

  // ------------------------------------------------------------------ absents et IA
  function checkpoint(s, ms) {
    var seen = s.net.seen || (s.net.seen = {});
    s.players.forEach(function (p) {
      if (!p.alive) return;
      if (!p.ai && ms - (seen[p.id] || s.net.start || 0) > ABSENT_MS) {
        p.ai = true; p.back = false;
        H._.addLog(s, 'citizen', '<strong>' + H.esc(p.name) + '</strong> ne répond plus : une IA joue son personnage jusqu\'à son retour.');
      }
      if (p.ai) aiTurn(s, p);
    });
  }
  // au lever du jour, les joueurs revenus reprennent la main
  function dawn(s) {
    s.players.forEach(function (p) {
      if (p.ai && p.back && p.alive) {
        p.ai = false; p.back = false;
        H._.addLog(s, 'citizen', '<strong>' + H.esc(p.name) + '</strong> est de retour et reprend son personnage.');
      }
    });
  }
  function sign(n) { return n > 0 ? 1 : n < 0 ? -1 : 0; }
  // une action de l'IA par tour (toutes les 10 min de jeu), avec les vraies règles
  function aiTurn(s, p) {
    H._.withMe(s, p, function () {
      var b = p.busy, late = s.time >= 17 * 60;
      if (b) { if (b.a === 'search') H.act(s, 'cancel'); else return; }
      if (p.out) {
        if (H.isCity(s, H.curZone(s))) { if (!H.act(s, 'enterTown').ok) H.act(s, 'knock'); return; }
        var dx = sign(s.map.cx - p.x), dy = sign(s.map.cy - p.y);
        var r = dx ? H.act(s, 'move', dx, 0) : H.act(s, 'move', 0, dy);
        if (!r.ok && dx && dy) r = H.act(s, 'move', 0, dy);
        if (!r.ok) H.act(s, 'flee');
        return;
      }
      // en ville : boire (le plus tard possible, l'eau rend les PA), puis mettre les PA dans la défense
      var w = -1; p.bag.forEach(function (it, i) { if (w < 0 && it.k === 'water' && !it.br) w = i; });
      if (!p.drank && w < 0 && H.act(s, 'takeWater').ok) return;
      if (!p.drank && w >= 0 && (p.pa === 0 || late)) { H.act(s, 'use', 'bag', w); return; }
      if (p.pa >= 3 && H.A.fortify && H.act(s, 'fortify', Math.floor(p.pa / 3) * 3).ok) return;
      var bb = p.pa > 0 && H._.bestBuilding(s);
      if (bb && H.act(s, 'build', bb.key, p.pa).ok) return;
      // portes ouvertes en fin de soirée et plus personne dehors : on ferme
      if (s.town.door === 'open' && s.time >= 23 * 60 && !s.players.some(function (x) { return x.alive && x.out; })) H.act(s, 'door');
    });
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
    // signe de vie : toute entrée d'un joueur montre qu'il est là
    var pl = player(s, e.joueur);
    if (pl) {
      (s.net.seen || (s.net.seen = {}))[pl.id] = e.ms;
      if (pl.ai && !pl.back && pl.alive) { pl.back = true; H._.withMe(s, pl, function () { H._.addLog(s, 'citizen', 'Vous êtes de retour : vous reprendrez votre personnage au lever du jour (une IA le joue d\'ici là).'); }); }
    }
    if (e.nom === 'clock') {
      var sp = +args[0];
      if (e.joueur !== s.net.host || SPEEDS.indexOf(sp) < 0) return null;
      s.net.base = clockAt(s, e.ms); s.net.ref = e.ms; s.net.speed = sp;
      return null;
    }
    if (e.nom !== 'act') return null;
    var p = player(s, e.joueur), name = String(args[0] || '');
    if (!p || FORBIDDEN[name] || !H.A[name] || name === 'noop') return null;
    if (H.multi.FREE && H.multi.FREE[name]) return { who: p.id, name: name, res: H._.withMe(s, p, function () { return H.act.apply(null, [s, name].concat(args.slice(1))); }) };
    if (p.ai) return { who: p.id, name: name, res: H._.no('Une IA joue votre personnage jusqu\'au lever du jour : vous le reprendrez demain matin.') };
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
    s.net = { code: g.partie.code, host: g.host, ref: ms, base: 0, speed: 1, start: ms, seen: {} };
    g.state = s;
  }

  H.multi = { DAY_LEN: DAY_LEN, SPEEDS: SPEEDS, absOf: absOf, clockAt: clockAt, player: player, advanceTo: advanceTo, clone: clone,
    lobby: lobby, apply: apply, ABSENT_MS: ABSENT_MS, STEP: STEP, seatIndex: seatIndex, cleanPseudo: cleanPseudo };
})(typeof window !== 'undefined' ? window : globalThis);
