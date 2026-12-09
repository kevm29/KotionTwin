/*
 * Hordes : tutoriel guidé (demande de Kevin, 09/12).
 * « Apprendre à jouer » sur l'écran de départ lance une vraie ville, préparée pour la leçon (cases autour de la ville sans
 * zombie, une planche au sol à l'est, première fouille réussie), avec un guide qui accompagne la première journée pas à pas :
 * bandeau et PA, horloge en temps réel, puits, sac, banque, chantiers, maison, défense, portes, Outre-Monde, fouille en fond,
 * répit, bâtiments et ruines, retour, dépôt, boire, minuit et Gazette, puis le jeu en ligne entre amis.
 * Chaque étape attend soit « Suivant », soit l'action demandée (vérifiée sur l'état de la partie, donc on peut aussi prendre
 * de l'avance). L'horloge reste arrêtée pendant les explications et ne tourne que quand il le faut (fouille, minuit).
 * La partie du tutoriel ne compte pas au classement, et la partie solo en cours est mise de côté puis rendue à la fin.
 */
(function (root) {
  'use strict';
  var H = root.Hordes, esc = H.esc;
  var SAVE = 'kotiontwin:hordes:save', BACKUP = 'kotiontwin:hordes:save-avant-tutoriel';
  var JOUR = 5; // 24 h de jeu = 5 minutes réelles, le réglage par défaut

  // ------------------------------------------------------------------ outils
  function $(sel) { return document.querySelector(sel); }
  function tabOn(id) { return !!$('.tabs button.on[data-tab="' + id + '"]'); }
  function box(title) { // la boîte dont le titre commence par « title »
    var hs = document.querySelectorAll('#screen .box > h2');
    for (var i = 0; i < hs.length; i++) if (hs[i].textContent.indexOf(title) === 0) return hs[i].parentNode;
    return null;
  }
  function done(s, a) { return !!(s.tuto.done && s.tuto.done[a]); }
  function atCity(s) { return s.me.x === s.map.cx && s.me.y === s.map.cy; }
  function dur(s, m) { return H.temps.label ? H.temps.label(s, m) : H.duration(m); }
  function real(s, m) { return H.temps.reel ? H.temps.reel(H.temps.realMs(s, m)) : H.duration(m); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }

  // ------------------------------------------------------------------ les étapes
  // title, text(s) : HTML ; target(s) : élément à mettre en valeur ; until(s) : l'étape se valide toute seule quand c'est vrai
  // (sans until : bouton « Suivant ») ; todo : ce qu'il faut faire ; clock : l'horloge tourne pendant l'étape.
  var STEPS = [
    { id: 'bienvenue', title: 'Bienvenue dans Hordes !',
      text: function (s) {
        return '<p>Vous voici à <strong>' + esc(s.townName) + '</strong>, une ville perdue au milieu du désert, avec 39 autres citoyens. ' +
          'Chaque nuit, à <strong>minuit</strong>, une horde de zombies attaque. Le but : survivre le plus de nuits possible. Votre score est le jour atteint.</p>' +
          '<p>Ce guide vous accompagne pendant votre première journée. <strong>Le temps est arrêté pendant les explications</strong> : prenez le temps de lire.</p>' +
          '<p class="small">Cette ville d\'entraînement ne compte pas au classement.</p>';
      } },
    { id: 'pa', title: 'Vos points d\'action (PA)', target: function () { return $('#stats'); },
      text: function (s) {
        return '<p>En haut, vos <strong>PA</strong> : ' + H.maxPA(s) + ' par jour, rendus chaque matin. Ils servent à marcher dans le désert, construire, ouvrir les portes...</p>' +
          '<p>Vos <strong>états</strong> s\'affichent à côté : « A bu », « Soif », « Blessé(e) »... Survolez-les (ou touchez-les) pour savoir quoi faire.</p>';
      } },
    { id: 'heure', title: 'Le temps passe en vrai', target: function () { return $('#banner .title'); },
      text: function (s) {
        return '<p>Ici, le jour et l\'heure. Dans cette partie, <strong>24 h de jeu durent ' + s.horloge.jour + ' minutes réelles</strong> : une heure passe en ' + real(s, 60) + '. ' +
          'Minuit arrive tout seul, que vous soyez prêt(e) ou non.</p>' +
          '<p>Les boutons <strong>⏸ ×1 ×2 ×4</strong> à côté de l\'heure mettent la partie en pause ou accélèrent le temps quand vous n\'avez plus rien à faire. ' +
          'La vitesse se choisit au lancement d\'une partie (de 2 à 60 minutes par jour), ou « Classique » si vous préférez que l\'heure n\'avance qu\'avec vos actions.</p>' +
          '<p class="small">L\'horloge s\'arrête aussi quand l\'onglet est caché ou qu\'une fenêtre est ouverte.</p>';
      } },
    { id: 'puits', title: 'Le puits', target: function () { return $('[data-act="takeWater"]'); }, todo: 'Prenez une ration d\'eau au puits.',
      until: function (s) { return s.me.wellTaken > 0 || s.day > 1; },
      text: function (s) {
        return '<p>Il faut <strong>boire chaque jour</strong>. Sans eau, vous aurez soif le lendemain, puis vous serez déshydraté(e), et c\'est la mort.</p>' +
          '<p>Le puits de la ville contient ' + s.town.water + ' rations pour tout le monde. Vous pouvez en prendre une par jour (deux avec la Pompe).</p>';
      } },
    { id: 'sac', title: 'Votre sac à dos', target: function () { return $('.bagbox'); },
      text: function () {
        return '<p>La ration est dans votre <strong>sac</strong>. Cliquez sur un objet pour voir sa fiche et ce qu\'on peut en faire (boire, manger, assembler, ranger...).</p>' +
          '<p><strong>Gardez cette ration pour plus tard</strong> : boire rend aussi tous vos PA, une fois par jour. On la boira au retour de l\'expédition.</p>' +
          '<p class="small">Le sac a peu de place, et un seul objet encombrant (point rouge) à la fois.</p>';
      } },
    { id: 'banque', title: 'La banque', target: function () { return $('[data-tab="banque"]'); }, todo: 'Ouvrez l\'onglet « Banque ».',
      until: function () { return tabOn('banque'); },
      text: function () { return '<p>Tout ce que les citoyens rapportent du désert est mis en commun à la <strong>banque</strong>.</p>'; } },
    { id: 'banque2', title: 'Ce qu\'on trouve en banque', target: function () { return $('#bankSlots') || box('Banque'); },
      text: function () {
        return '<p>Planches, ferraille, nourriture, armes... Les filtres et la recherche aident quand la banque se remplit. Cliquez sur un objet pour le prendre.</p>' +
          '<p>Les ressources servent aux <strong>chantiers</strong>, et chaque objet de défense déposé ici ajoute +1 à la défense de la ville.</p>';
      } },
    { id: 'chantiers', title: 'Les chantiers', target: function () { return $('[data-tab="chantiers"]'); }, todo: 'Ouvrez l\'onglet « Chantiers ».',
      until: function () { return tabOn('chantiers'); },
      text: function () { return '<p>Les <strong>chantiers</strong> sont la principale défense de la ville.</p>'; } },
    { id: 'chantiers2', title: 'Construire', todo: 'Investissez 1 PA dans un chantier (bouton « +1 PA »).',
      target: function () { return $('.blist button[data-build][data-n="1"]:not([disabled])'); },
      until: function (s) { return done(s, 'build'); },
      text: function () {
        return '<p>Un chantier se lance avec des ressources de la banque, puis on y met des PA jusqu\'à ce qu\'il soit fini. Les chiffres « +x déf. » disent ce qu\'il rapporte.</p>' +
          '<p>Les autres citoyens construisent chaque soir ; « <strong>Recommander</strong> » leur indique votre priorité. Les filtres en haut montrent ce qu\'on peut construire tout de suite.</p>';
      } },
    { id: 'maison', title: 'Votre maison', target: function () { return $('[data-tab="maison"]'); }, todo: 'Ouvrez l\'onglet « Ma maison ».',
      until: function () { return tabOn('maison'); },
      text: function () { return '<p>Votre maison vous protège quand la horde passe les défenses de la ville.</p>'; } },
    { id: 'maison2', title: 'Défendre sa maison', target: function () { return box('Ma maison'); },
      text: function () {
        return '<p>Si des zombies franchissent les défenses de la ville, ils se répartissent entre les maisons : <strong>s\'ils sont plus nombreux que la défense de la vôtre, vous mourez</strong>.</p>' +
          '<ul><li><strong>Améliorez</strong> votre maison (PA et matériaux).</li><li>Rangez des objets de défense dans votre <strong>coffre</strong> (+1 chacun).</li>' +
          '<li>Les <strong>meubles</strong> rangés au coffre (décoration) réduisent le risque d\'être terrorisé(e) pendant l\'attaque.</li>' +
          '<li>Vous pouvez aussi vous défendre avec les armes de votre sac et de votre coffre.</li></ul>';
      } },
    { id: 'onglets', title: 'Les autres onglets', target: function () { return $('.tabs'); },
      text: function () {
        return '<ul><li><strong>Citoyens</strong> : vos voisins, leurs maisons, les plaintes et les votes.</li>' +
          '<li><strong>Carte</strong> : l\'Outre-Monde tel qu\'on l\'a vu, et les bâtiments repérés.</li>' +
          '<li><strong>Gazette</strong> : le récit de chaque nuit.</li></ul><p>D\'autres onglets apparaissent avec certains chantiers.</p>';
      } },
    { id: 'ville', title: 'La défense de la ville', target: function () { return $('[data-tab="ville"]'); }, todo: 'Revenez à l\'onglet « Ville ».',
      until: function () { return tabOn('ville'); },
      text: function () { return '<p>Retour à la place de la ville.</p>'; } },
    { id: 'defense', title: 'Défense contre attaque', target: function () { return box('Défense de la ville'); },
      text: function () {
        return '<p>La <strong>défense de la ville</strong> additionne les chantiers, les objets en banque, une partie des maisons et les gardiens. ' +
          'Dessous, l\'<strong>estimation</strong> du nombre de zombies attendus cette nuit.</p>' +
          '<p>Tant que la défense dépasse l\'attaque, personne ne meurt. L\'attaque grossit chaque nuit : il faut construire sans arrêt.</p>';
      } },
    { id: 'portes', title: 'Les portes', target: function () { return box('Les portes'); },
      text: function (s) {
        return '<p>Les portes sont <strong>' + (s.town.door === 'open' ? 'ouvertes' : 'fermées') + '</strong>. Il faut qu\'elles soient ouvertes pour sortir ; les ouvrir ou les fermer coûte 1 PA.</p>' +
          '<p>Les citoyens les referment avant minuit : ouvertes pendant l\'attaque, la défense de la ville tomberait à zéro.</p>';
      } },
    { id: 'sortir', title: 'Vers l\'Outre-Monde', target: function (s) { return s.town.door === 'open' ? $('[data-act="goOut"]') : $('[data-act="door"]'); },
      todo: 'Sortez dans l\'Outre-Monde (ouvrez d\'abord les portes si elles sont fermées).',
      until: function (s) { return s.me.out || done(s, 'goOut'); },
      text: function () { return '<p>Le désert autour de la ville s\'appelle l\'<strong>Outre-Monde</strong>. C\'est là qu\'on trouve tout ce qui manque à la ville.</p>'; } },
    { id: 'carte', title: 'La carte', target: function () { return $('.pad') || $('.map'); }, todo: 'Avancez d\'une case vers l\'est (▶ ou flèche du clavier).',
      until: function (s) { return (s.me.out && !atCity(s)) || done(s, 'search'); },
      text: function (s) {
        return '<p>Vous êtes devant les portes (la case de la ville). Chaque case est une <strong>zone</strong> ; les inexplorées sont dans le brouillard, ' +
          'les chiffres rouges indiquent des zombies, les points jaunes des bâtiments.</p>' +
          '<p>Chaque pas coûte <strong>1 PA</strong> et ' + dur(s, H.temps.MOVE_TIME) + '. Gardez toujours assez de PA pour rentrer !</p>';
      } },
    { id: 'zone', title: 'Zombies et contrôle', target: function () { return $('.ctrl') ? $('.ctrl').parentNode : null; },
      text: function () {
        return '<p>Ici, pas de zombie. Ailleurs, comparez leur nombre à votre <strong>contrôle</strong> de la zone.</p>' +
          '<ul><li>S\'ils sont plus nombreux, vous avez le <strong>répit d\'une seule action</strong> en arrivant : repartir, utiliser un objet... Ensuite la zone est perdue.</li>' +
          '<li>Zone perdue : impossible de fouiller, il faut <strong>fuir</strong> ou tuer des zombies (armes, ou à mains nues pour 1 PA, au risque d\'être blessé).</li></ul>';
      } },
    { id: 'fouille', title: 'Fouiller la zone', target: function () { return $('[data-act="search"]'); }, todo: 'Lancez la fouille.', clock: true,
      until: function (s) { return !!(s.me.busy && s.me.busy.a === 'search') || done(s, 'search'); },
      text: function (s) {
        return '<p>Une fouille ne coûte pas de PA mais du temps : <strong>' + H.duration(H.temps.searchTime(s)) + ' de jeu</strong>, soit ' + real(s, H.temps.searchTime(s)) + ' ici. ' +
          'L\'horloge tourne de nouveau.</p>';
      } },
    { id: 'fond', title: 'La fouille continue en fond', target: function () { return $('[data-ground]'); }, todo: 'Pendant la fouille, ramassez la planche posée au sol.', clock: true,
      until: function (s) { return done(s, 'take') || !H.curZone(s).items.length; },
      text: function () {
        return '<p>Pendant qu\'une fouille avance, vous pouvez <strong>agir sur la même case</strong> : boire, manger, ramasser, vous battre... ' +
          'Seul un pas vers une autre case l\'arrête (le temps passé est alors perdu).</p>';
      } },
    { id: 'fin-fouille', title: 'Résultat de la fouille', target: function () { return $('.msgbox'); }, todo: 'Attendez la fin de la fouille.', clock: true,
      until: function (s) { return done(s, 'search') || !s.me.out; },
      text: function () {
        return '<p>La barre montre le temps qui reste. Chaque zone s\'épuise à force d\'être fouillée : il faut aller de plus en plus loin.</p>';
      } },
    { id: 'batiments', title: 'Bâtiments et ruines',
      text: function () {
        return '<p>Les <strong>bâtiments</strong> du désert se fouillent une fois par jour (« Fouiller le bâtiment ») ; certains sont ensevelis et se déblaient d\'abord (1 PA).</p>' +
          '<p>Plus loin se cachent des <strong>ruines explorables</strong> : un labyrinthe de couloirs et de salles, avec des zombies et des plans de chantiers. ' +
          'Dans ce portage, <strong>pas de réserve d\'oxygène</strong> : l\'horloge s\'arrête tant que vous y êtes, et ressortir par l\'entrée ne coûte rien.</p>';
      } },
    { id: 'retour', title: 'Rentrer avant minuit', target: function (s) { return atCity(s) ? $('[data-act="enterTown"]') : $('.pad'); },
      todo: 'Revenez sur la case de la ville (◀), puis « Rentrer en ville ».',
      until: function (s) { return !s.me.out; },
      text: function () {
        return '<p>Celui qui est encore dehors à minuit est mort. Rentrez bien avant, en gardant assez de PA pour le chemin du retour.</p>' +
          '<p>Si les portes sont fermées, il faut frapper et attendre qu\'on vous ouvre ; à 23h40, une fois le Portail construit, elles ne se rouvrent plus.</p>';
      } },
    { id: 'deposer', title: 'Déposer à la banque', target: function () { return $('.bagbox'); }, todo: 'Cliquez sur la planche dans votre sac, puis « Déposer à la banque ».',
      until: function (s) { return done(s, 'deposit') || !s.me.bag.some(function (it) { return it.k !== 'water' && it.k !== 'suit'; }); },
      text: function () { return '<p>Ce que vous rapportez sert à tout le monde une fois déposé : les autres citoyens s\'en serviront pour les chantiers.</p>'; } },
    { id: 'boire', title: 'Boire pour récupérer', target: function () { return $('.bagbox'); }, todo: 'Buvez votre ration d\'eau (cliquez dessus, puis « Boire »).',
      until: function (s) { return s.me.drank; },
      text: function (s) {
        return '<p>Il vous reste <strong>' + s.me.pa + ' PA</strong>. Boire la ration vous les rend tous (une fois par jour) et vous évite la soif demain.</p>' +
          '<p class="small">Manger (une fois par jour) rend aussi des PA.</p>';
      } },
    { id: 'nuit', title: 'Préparer la nuit', target: function () { return box('Fin de journée'); },
      text: function () {
        return '<p>Avant minuit : soyez en ville, ayez bu, vérifiez la défense, et utilisez vos PA restants (chantiers, maison).</p>' +
          '<p>Une fois le <strong>Chemin de ronde</strong> construit, vous pourrez aussi <strong>veiller</strong> sur les remparts avec vos armes, au risque d\'y laisser la vie.</p>';
      } },
    { id: 'minuit', title: 'Minuit', target: function () { return $('[data-end]'); }, todo: 'Cliquez sur « Attendre minuit » (ou laissez le temps filer, avec ×4 par exemple).', clock: true,
      until: function (s) { return s.day > 1 || s.over; },
      text: function () {
        return '<p>À minuit, les citoyens rentrent, ferment les portes, travaillent aux chantiers, puis <strong>la horde attaque</strong>. ' +
          'La <strong>Gazette</strong> raconte ensuite ce qui s\'est passé.</p><p>Plus besoin de ce guide pour la suite : l\'horloge tourne de nouveau normalement.</p>';
      } },
    { id: 'matin', title: 'Un nouveau jour', clock: true,
      text: function (s) {
        return '<p>' + (s.over ? 'Pas de chance, la nuit a été fatale. C\'est souvent comme ça à Hordes !' : 'Vous avez survécu à la première nuit !') + '</p>' +
          '<p>Chaque matin : PA rendus, une ration au puits, et la soif qui revient si vous n\'avez pas bu la veille. Quelques conseils :</p>' +
          '<ul><li>Buvez tous les jours, et gardez de l\'eau d\'avance.</li><li>Ne partez pas loin en fin de journée.</li>' +
          '<li>Regardez chaque jour l\'estimation de l\'attaque et lancez les chantiers qui manquent.</li><li>Améliorez votre maison tôt.</li></ul>';
      } },
    { id: 'amis', title: 'Jouer entre amis', clock: true,
      text: function () {
        return '<p>Sur l\'écran d\'accueil, « <strong>Jouer entre amis, en ligne</strong> » crée une ville de 2 à 5 joueurs : envoyez le lien ou le code à vos amis.</p>' +
          '<ul><li>Banque, chantiers, portes et carte sont communs et se mettent à jour en direct.</li>' +
          '<li>Minuit sonne à la même heure pour tous, sans attendre personne. Seul le créateur peut mettre en pause ou accélérer.</li>' +
          '<li>Un joueur absent est joué par une IA jusqu\'au matin.</li>' +
          '<li>Entre joueurs : dons, vols, plaintes et discussion (onglet Joueurs).</li></ul>';
      } },
    { id: 'fin', title: 'À vous de jouer !', last: true, clock: true,
      text: function () {
        return '<p>Vous connaissez l\'essentiel. Le reste (métiers, ruines, élections, chantiers avancés...) se découvre en jouant : cliquez partout, les fiches expliquent tout.</p>';
      } }
  ];

  // ------------------------------------------------------------------ règles propres au tutoriel
  function active(s) { return !!(s && s.tuto && !s.tuto.off && !s.net); }
  function step(s) { return STEPS[Math.min(s.tuto.i, STEPS.length - 1)]; }
  // l'horloge ne tourne que pendant les étapes qui en ont besoin
  // (une action qui dure, comme un pas ou des coups à la porte, a besoin que le temps passe pour se terminer)
  H.on('clockFrozen', function (v, s) { return v || (active(s) && !step(s).clock && !s.me.busy); });
  // la première fouille trouve toujours quelque chose
  H.on('gatherChance', function (c, s) { if (active(s) && !done(s, 'search')) return 100; });
  H.on('afterAction', function (s, a, args, res) {
    if (!s.tuto || !res || !res.ok || a === 'tick') return;
    s.tuto.done = s.tuto.done || {}; s.tuto.done[a] = (s.tuto.done[a] || 0) + 1;
    schedule();
  });

  function newTutorial(pseudo) {
    var s = H.newGame({ pseudo: pseudo, job: 'basic', jour: JOUR, mode: 'rne' }); // Région non éloignée : la ville des débutants
    s.tuto = { i: 0, done: {} };
    s.scoreSent = true; // ville d'entraînement : jamais envoyée au classement
    // les quatre cases autour de la ville sont sûres, et une planche attend à l'est
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
      var z = H.zone(s, s.map.cx + d[0], s.map.cy + d[1]);
      if (!z) return;
      z.z = 0; z.drop = Math.max(z.drop || 0, 3); z.seen = 1; z.seenZ = 0;
    });
    var east = H.zone(s, s.map.cx + 1, s.map.cy);
    if (east && H.ITEM.wood) east.items.push({ k: 'wood' });
    return s;
  }
  function pseudo() {
    try { var st = JSON.parse(localStorage.getItem('kotiontwin:v1') || '{}'); if (st.pseudo) return st.pseudo; } catch (e) { /* rien */ }
    return 'Citoyen';
  }
  function start() {
    var cur = ls(SAVE);
    // la partie solo en cours est mise de côté, sauf si c'est déjà un tutoriel
    if (cur && !ls(BACKUP)) { try { var o = JSON.parse(cur); if (o && !o.over && !o.tuto) ls(BACKUP, cur); } catch (e) { /* rien */ } }
    var s = newTutorial(pseudo());
    ls(SAVE, JSON.stringify(s));
    H.app.set(s, { reset: true }); H.app.render();
    schedule();
  }
  // rend la partie mise de côté (ou rien) et revient à l'accueil
  function restore() {
    var b = ls(BACKUP);
    if (b) { ls(SAVE, b); ls(BACKUP, null); } else ls(SAVE, null);
  }
  function home() { restore(); H.app.set(null, { reset: true }); H.app.render(); schedule(); }

  // ------------------------------------------------------------------ écran de départ
  H.onUI('start', function (saved) {
    var inTuto = saved && saved.tuto && !saved.over;
    return '<div class="box tuto-start"><h2>Première fois ? Apprenez à jouer</h2>' +
      '<p>Un guide vous fait vivre votre première journée pas à pas : le puits, la banque, les chantiers, votre maison, une sortie dans le désert, puis la première attaque.</p>' +
      '<p><button class="big" data-tuto-start>' + (inTuto ? 'Recommencer le tutoriel' : 'Lancer le tutoriel') + '</button>' +
      (saved && !saved.over && !saved.tuto ? ' <span class="small">Votre partie en cours est mise de côté et vous sera rendue à la fin.</span>' : '') + '</p></div>';
  });

  // pendant une partie solo, le tutoriel reste accessible depuis le bandeau
  H.onUI('pills', function (s) {
    if (s.net || s.tuto || s.over) return '';
    return '<button class="pill tuto-pill" data-tuto-ask title="Apprendre à jouer avec un guide pas à pas">❓ Tutoriel</button>';
  });

  // ------------------------------------------------------------------ boutons
  H.onUI('click', function (t, ds, s) {
    if (ds.tutoStart != null) { H.app.closeModal(); start(); return true; }
    if (ds.tutoAsk != null) {
      H.app.modal('<h2>Lancer le tutoriel ?</h2><p>Un guide vous fait vivre une première journée pas à pas, dans une ville d\'entraînement qui ne compte pas au classement.</p>' +
        '<p>Votre partie en cours (' + esc(s.townName) + ', jour ' + s.day + ') est mise de côté et vous sera rendue à la fin du tutoriel.</p>' +
        '<p><button class="big" data-tuto-start>Lancer le tutoriel</button> <button class="alt" data-close-modal>Annuler</button></p>');
      return true;
    }
    if (!s || !s.tuto) return false;
    if (ds.tutoNext != null || ds.tutoSkip != null) { s.tuto.i = Math.min(STEPS.length - 1, s.tuto.i + 1); s.tuto.min = false; schedule(true); return true; }
    if (ds.tutoMin != null) { s.tuto.min = !s.tuto.min; schedule(); return true; }
    if (ds.tutoQuit != null) {
      H.app.modal('<h2>Quitter le tutoriel ?</h2><p>Vous pouvez continuer cette ville sans le guide (elle ne compte pas au classement), ou revenir à l\'accueil' +
        (ls(BACKUP) ? ' et retrouver votre partie en cours' : '') + '.</p><p><button data-tuto-keep>Continuer sans le guide</button> <button class="alt" data-tuto-home>Revenir à l\'accueil</button></p>');
      return true;
    }
    if (ds.tutoKeep != null) { s.tuto.off = true; H.app.closeModal(); schedule(); return true; }
    if (ds.tutoHome != null) { H.app.closeModal(); home(); return true; }
    return false;
  });
  // « Abandonner » ou « Nouvelle partie » depuis le tutoriel (ui.js efface la sauvegarde) : on rend la partie mise de côté
  document.addEventListener('click', function (e) {
    var s = H.app && H.app.get();
    if (s && s.tuto && e.target.closest && e.target.closest('[data-restart]')) setTimeout(function () { restore(); H.app.render(); }, 0);
  }, true);

  // ------------------------------------------------------------------ bulle du guide
  var pending = false, shownId = null;
  function schedule(scroll) {
    if (pending) return;
    pending = true;
    (root.requestAnimationFrame || setTimeout)(function () { pending = false; refresh(scroll); });
  }
  function refresh(scroll) {
    var el = document.getElementById('tuto'), s = H.app && H.app.get();
    [].forEach.call(document.querySelectorAll('.tuto-cible'), function (x) { x.classList.remove('tuto-cible'); });
    if (!active(s)) { if (el) el.hidden = true; document.body.classList.remove('avec-tuto'); return; }
    // une étape déjà faite se valide toute seule (on peut prendre de l'avance)
    while (s.tuto.i < STEPS.length - 1 && STEPS[s.tuto.i].until && STEPS[s.tuto.i].until(s)) s.tuto.i++;
    var st = step(s), n = s.tuto.i + 1;
    if (!el) { el = document.createElement('aside'); el.id = 'tuto'; el.className = 'tuto'; el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
    el.hidden = false; document.body.classList.add('avec-tuto');
    el.classList.toggle('min', !!s.tuto.min);
    var acts = st.last ? '<button class="big" data-tuto-keep>Continuer cette ville</button> <button class="alt" data-tuto-home>Revenir à l\'accueil</button>' :
      st.until ? '<p class="tuto-todo">👉 ' + st.todo + '</p><button class="alt petit" data-tuto-skip>Passer cette étape</button>' :
      '<button class="big" data-tuto-next>Suivant</button>';
    el.innerHTML = '<div class="tuto-head"><b>Apprendre à jouer</b><span>Étape ' + n + ' / ' + STEPS.length + '</span>' +
      '<button class="alt petit" data-tuto-min title="' + (s.tuto.min ? 'Déplier le guide' : 'Réduire le guide') + '">' + (s.tuto.min ? '▲' : '▼') + '</button>' +
      (st.last ? '' : '<button class="alt petit" data-tuto-quit title="Quitter le tutoriel">✕</button>') + '</div>' +
      '<div class="tuto-body"><h3>' + st.title + '</h3>' + st.text(s) + '<div class="tuto-acts">' + acts + '</div></div>';
    var tg = st.target && st.target(s);
    if (tg) {
      tg.classList.add('tuto-cible');
      if (scroll || shownId !== st.id) {
        var r = tg.getBoundingClientRect(), hidden = el.getBoundingClientRect().top;
        if (r.top < 60 || r.bottom > Math.min(window.innerHeight, hidden)) tg.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    }
    shownId = st.id;
  }
  // l'interface se redessine à chaque action, onglet, heure ronde... : on replace la mise en valeur
  function watch() {
    var sc = document.getElementById('screen');
    if (sc && root.MutationObserver) new MutationObserver(function () { schedule(); }).observe(sc, { childList: true });
    schedule();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else setTimeout(watch, 0);

  H.tutoriel = { STEPS: STEPS, newTutorial: newTutorial };
})(typeof window !== 'undefined' ? window : globalThis);
