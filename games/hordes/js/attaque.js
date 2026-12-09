/* Hordes solo : animation de l'attaque de minuit.
 * Joue le film Flash d'origine (fla/attack/attack.swf de Motion Twin, préparé par tools/hordes_attack_swf.py)
 * dans Ruffle, entre la confirmation « Attendre l'attaque » et la Gazette du lendemain.
 * Ruffle n'est chargé qu'à la première nuit (préchargé dès qu'on ouvre la fenêtre « Attendre minuit ? »).
 * Si Ruffle ne se charge pas, la scène s'affiche sans le film et la Gazette suit normalement. */
(function () {
  'use strict';
  var H = window.Hordes, esc = H.esc;
  var PREF = 'kotiontwin:hordes:animAttaque';
  var RUFFLE = ['../../vendor/ruffle/ruffle.js', 'https://cdn.jsdelivr.net/npm/@ruffle-rs/ruffle@0.7.1/ruffle.js'];
  var REVEAL_MS = 4500;  // le bilan apparaît après ce délai
  var ruffleP = null;

  function enabled() {
    try { var v = localStorage.getItem(PREF); if (v) return v === 'on'; } catch (e) { /* rien */ }
    return !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); // film qui clignote : coupé par défaut si l'utilisateur limite les animations
  }
  function setEnabled(on) { try { localStorage.setItem(PREF, on ? 'on' : 'off'); } catch (e) { /* rien */ } }

  function loadScript(src) {
    return new Promise(function (ok, ko) {
      var sc = document.createElement('script');
      sc.src = src; sc.onload = ok; sc.onerror = function () { sc.remove(); ko(new Error(src)); };
      document.head.appendChild(sc);
    });
  }
  function ensureRuffle() {
    if (window.RufflePlayer && window.RufflePlayer.newest) return Promise.resolve();
    if (!ruffleP) {
      ruffleP = loadScript(RUFFLE[0]).catch(function () { return loadScript(RUFFLE[1]); });
      ruffleP.catch(function () { ruffleP = null; });
    }
    return ruffleP;
  }

  function zz(n) { return n + ' zombie' + (n > 1 ? 's' : ''); }

  var cur = null; // scène en cours { el, done, timer }
  function finish() {
    if (!cur) return;
    var c = cur; cur = null;
    clearTimeout(c.timer);
    c.el.remove();
    c.done();
  }

  function play(s, done) {
    if (!enabled()) { done(); return; }
    // partie en ligne : une nouvelle nuit peut sonner pendant que la précédente est encore affichée
    if (cur) { var old = cur; cur = null; clearTimeout(old.timer); old.el.remove(); }
    var n = s.news[s.news.length - 1] || {};
    var el = document.createElement('div');
    el.className = 'attaque';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Attaque de la horde');
    var dead = s.net ? !s.me.alive : s.over;
    el.innerHTML = '<div class="attaque-box">' +
      '<h2>Minuit : la horde attaque ' + esc(s.townName) + '</h2>' +
      '<div class="attaque-film" id="attaqueFilm"><p class="attaque-wait">Des grognements montent du désert...</p></div>' +
      '<div class="attaque-bilan" id="attaqueBilan" hidden>' +
        (n.zombies != null ? '<p><strong>' + zz(n.zombies) + '</strong> contre <strong>' + n.def + '</strong> de défense.' +
          (n.deads && n.deads.length ? ' <strong>' + n.deads.length + '</strong> citoyen' + (n.deads.length > 1 ? 's' : '') + ' n\'' + (n.deads.length > 1 ? 'ont' : 'a') + ' pas survécu.' : ' Aucun citoyen dévoré.') + '</p>' : '') +
        (dead ? '<p class="attaque-mort">Vous ne verrez pas le jour se lever.</p>' : '') +
      '</div>' +
      '<div class="attaque-pied"><label class="small"><input type="checkbox" id="attaqueAnim" checked> Montrer l\'attaque chaque nuit</label>' +
        '<button class="big" data-attaque-fin>' + (dead ? 'Voir la suite' : 'Passer') + '</button></div>' +
      '<p class="attaque-credit">Animation d\'origine de Hordes © Motion Twin, jouée par Ruffle.</p>' +
      '</div>';
    document.body.appendChild(el);
    cur = { el: el, done: done, timer: setTimeout(reveal, REVEAL_MS) };
    el.querySelector('[data-attaque-fin]').focus();

    function reveal() {
      if (!cur || cur.el !== el) return;
      el.querySelector('#attaqueBilan').hidden = false;
      if (!dead) el.querySelector('[data-attaque-fin]').textContent = 'Lire la Gazette';
    }

    ensureRuffle().then(function () {
      if (!cur || cur.el !== el) return;
      var box = el.querySelector('#attaqueFilm');
      var player = window.RufflePlayer.newest().createPlayer();
      player.className = 'attaque-player';
      box.innerHTML = '';
      box.appendChild(player);
      return player.ruffle().load({
        url: 'swf/attack.swf', backgroundColor: '#1a0d07', autoplay: 'on', unmuteOverlay: 'hidden',
        splashScreen: false, contextMenu: 'off', letterbox: 'on', quality: 'high', menu: false
      });
    }).catch(function () {
      if (!cur || cur.el !== el) return;
      el.querySelector('#attaqueFilm').innerHTML = '<p class="attaque-wait">Les zombies se jettent sur les défenses...</p>';
    });
  }

  // ui.js appelle les fonctions « night » avant d'afficher la Gazette ; la première reçoit la suite à appeler
  H.onUI('night', play);
  // précharge Ruffle dès que le joueur envisage d'attendre minuit, et rappelle l'option si elle est coupée
  H.onUI('endWarn', function (s, warn) {
    if (enabled()) ensureRuffle().catch(function () { /* hors ligne : pas de film */ });
    else warn.push('<span class="small">L\'animation de l\'attaque est désactivée. <button class="alt" data-attaque-on>La réactiver</button></span>');
  });
  H.onUI('click', function (t, ds) {
    if (ds.attaqueOn != null) { setEnabled(true); t.parentNode.textContent = 'L\'animation de l\'attaque sera jouée cette nuit.'; ensureRuffle().catch(function () {}); return true; }
    return false;
  });

  document.addEventListener('click', function (e) {
    if (!cur) return;
    if (e.target.closest('[data-attaque-fin]')) { finish(); }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id === 'attaqueAnim') setEnabled(e.target.checked);
  });
  document.addEventListener('keydown', function (e) {
    if (!cur || e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') return;
    e.stopImmediatePropagation(); // pendant l'attaque, les touches ne doivent pas jouer dans le jeu derrière
    if (e.key === 'Escape') finish();
  }, true);
})();
