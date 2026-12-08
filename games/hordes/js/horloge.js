/*
 * Hordes : réglage de l'horloge en temps réel, choisi au lancement de la partie (demande de Kevin).
 * Par défaut, 24 h de jeu = 5 minutes réelles. Toutes les durées du jeu (fouille, déplacement, répit, coups à la porte,
 * retour des citoyens, fermeture des portes...) sont en minutes de jeu dans le moteur et passent par la même conversion
 * (Hordes.temps.realMs). La boucle qui fait avancer l'heure est dans ui.js. « Classique » garde l'ancien fonctionnement :
 * l'heure n'avance qu'avec les actions.
 */
(function (root) {
  'use strict';
  var H = root.Hordes;
  var CHOIX = [0, 2, 3, 5, 10, 20, 30, 60], DEFAUT = 5, PREF = 'kotiontwin:hordes:jour';
  var chosen = DEFAUT;
  try { var pv = root.localStorage && root.localStorage.getItem(PREF); if (pv != null && CHOIX.indexOf(+pv) >= 0) chosen = +pv; } catch (e) { /* hors navigateur */ }

  // « 25 s », « 1 min 40 »
  function reel(ms) {
    var sec = Math.max(0, Math.round(ms / 1000)), m = Math.floor(sec / 60), r = sec % 60;
    return m ? m + ' min' + (r ? ' ' + (r < 10 ? '0' : '') + r : '') : sec + ' s';
  }
  function fouille(jour) { return reel(120 * jour * 60000 / 1440); }
  function label(jour) { return jour ? '24 h = ' + jour + ' min' : 'Classique'; }

  H.onUI('start', function () {
    return '<div class="box horloge-choix"><h2>Vitesse du temps</h2><p class="small">Le temps passe en vrai : une journée de jeu (24 h) dure quelques minutes réelles. ' +
      'Fouiller une zone (2 h de jeu) fait alors patienter quelques secondes, et il faut rentrer avant minuit.</p><div class="jobs">' +
      CHOIX.map(function (j) {
        return '<button class="job' + (j === chosen ? ' on' : '') + '" data-jour="' + j + '"><b>' + label(j) + (j === DEFAUT ? ' (par défaut)' : '') + '</b><span>' +
          (j ? 'Une fouille dure ' + fouille(j) + ', un pas ' + reel(10 * j * 60000 / 1440) + '.' : 'L\'heure n\'avance qu\'avec vos actions, comme avant.') + '</span></button>';
      }).join('') + '</div><p class="small">S\'applique à la prochaine nouvelle partie. L\'horloge s\'arrête quand l\'onglet est caché, quand une fenêtre (Gazette...) est ouverte et dans les ruines.</p></div>';
  });
  H.onUI('click', function (t, ds) {
    if (ds.jour == null || CHOIX.indexOf(+ds.jour) < 0) return false;
    chosen = +ds.jour;
    try { root.localStorage.setItem(PREF, String(chosen)); } catch (e) { /* rien */ }
    [].forEach.call(document.querySelectorAll('[data-jour]'), function (b) { b.classList.toggle('on', +b.getAttribute('data-jour') === chosen); });
    return true;
  });
  var newGame = H.newGame;
  H.newGame = function (opts) { opts = Object.assign({}, opts); if (opts.jour == null) opts.jour = chosen; return newGame(opts); };
  H.onUI('pills', function (s) {
    if (!H.temps.realtime(s)) return '';
    return '<span class="pill" title="Temps réel : 24 h de jeu durent ' + s.horloge.jour + ' minutes réelles (une fouille de 2 h : ' + fouille(s.horloge.jour) + ').">⏱ ' + label(s.horloge.jour) + '</span>';
  });
  // durée affichée sur un bouton : « 2 h · 25 s » en temps réel, « 2 h » sinon
  H.temps.label = function (s, minutes) { return H.duration(minutes) + (H.temps.realtime(s) ? ' · ' + reel(H.temps.realMs(s, minutes)) : ''); };
  H.temps.reel = reel;
})(typeof window !== 'undefined' ? window : globalThis);
