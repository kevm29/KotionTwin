/*
 * Hordes solo : registre de la banque (module chargé entre engine.js et ui.js).
 *
 * Dans Hordes, chaque prise et chaque dépôt à la banque ou au puits était signé dans le Registre de la ville
 * (seul le vol de nuit, CityActions.doTakeFromCity sans signature, n'y apparaissait pas). Ici, le module compare
 * le contenu de la banque et du puits avant et après chaque action :
 * - ce qui change pendant une de vos actions est signé à votre nom ;
 * - ce qui change pendant la nuit (expéditions, chantiers, maisons, eau des citoyens, objets détruits) est
 *   résumé dans une ligne « Nuit du jour N » ;
 * - le vol à la banque (action robBank du module social) n'est pas signé, comme à l'origine.
 * État : s.registre = [{ d, t, who: 'me'|'night', act, ch: { clé: ±n, '@well': ±n } }] (200 lignes au plus).
 */
(function (root) {
  'use strict';
  var H = root.Hordes;
  if (!H || !H.on) return;
  var ITEM = H.ITEM, esc = H.esc;
  var MAX = 200, WELL = '@well';
  var ANONYMOUS = { robBank: 1 };
  var ACT_NAME = {
    build: 'lancement d\'un chantier', homeUp: 'maison',
    refine: 'atelier', pourWater: 'eau versée', petBank: 'chien', repair: 'réparation', dump: 'décharge', homeUpgrade: 'maison',
    butcher: 'boucherie', robinet: 'robinetterie', use: 'objet utilisé'
  };

  function snap(s) {
    var o = {};
    if (!s || !s.town) return o;
    Object.keys(s.town.bank || {}).forEach(function (k) { if (s.town.bank[k]) o[k] = s.town.bank[k]; });
    o[WELL] = s.town.water || 0;
    return o;
  }
  function diff(a, b) {
    var ch = {}, any = false;
    Object.keys(a).concat(Object.keys(b)).forEach(function (k) {
      var d = (b[k] || 0) - (a[k] || 0);
      if (d && ch[k] == null) { ch[k] = d; any = true; }
    });
    return any ? ch : null;
  }
  function push(s, e) {
    s.registre = s.registre || [];
    s.registre.push(e);
    if (s.registre.length > MAX) s.registre.splice(0, s.registre.length - MAX);
  }

  var before = null, beforeDay = 1;
  H.on('newGame', function (s) { s.registre = []; s.regSnap = snap(s); });
  H.on('beforeAction', function (s, action) {
    var now = snap(s);
    // un changement survenu hors de vos actions (minuit déclenché par une action, partie chargée...) : compté avec la nuit
    if (s.regSnap) { var other = diff(s.regSnap, now); if (other) push(s, { d: s.day, t: s.time, who: 'night', act: 'autres', ch: other }); }
    before = now; beforeDay = s.day;
  });
  H.on('afterAction', function (s, action, args, res) {
    if (!before) return;
    var now = snap(s), ch = diff(before, now);
    if (ch && !ANONYMOUS[action]) {
      if (action === 'endDay') push(s, { d: beforeDay, t: 24 * 60, who: 'night', act: 'nuit', ch: ch });
      else push(s, { d: beforeDay, t: s.time, who: 'me', act: action, ch: ch });
    }
    s.regSnap = now; before = null;
  });

  // ------------------------------------------------------------------ interface (sous la banque)
  var filter = 'all';
  function iname(k) { return k === WELL ? 'ration(s) du puits' : esc(ITEM[k.replace('!', '')] ? ITEM[k.replace('!', '')].name : k) + (k.indexOf('!') > 0 ? ' (cassé)' : ''); }
  function icon(k) {
    if (k === WELL) return '<img class="ic" src="img/item/water.gif" alt="">';
    var it = ITEM[k.replace('!', '')];
    return it && it.icon ? '<img class="ic" src="img/item/' + it.icon + '.gif" alt="">' : '';
  }
  function list(ch, sign) {
    var ks = Object.keys(ch).filter(function (k) { return sign > 0 ? ch[k] > 0 : ch[k] < 0; });
    ks.sort(function (a, b) { return Math.abs(ch[b]) - Math.abs(ch[a]); });
    var shown = ks.slice(0, 8), rest = 0;
    ks.slice(8).forEach(function (k) { rest += Math.abs(ch[k]); });
    return shown.map(function (k) { return icon(k) + ' ' + Math.abs(ch[k]) + ' × ' + iname(k); }).join(', ') + (rest ? ' et ' + rest + ' autre(s)' : '');
  }
  function line(e) {
    var put = list(e.ch, 1), took = list(e.ch, -1);
    var when = e.who === 'night' ? (e.act === 'nuit' ? 'Nuit du J' + e.d : 'J' + e.d) : 'J' + e.d + ' ' + H.clock(e.t);
    var who = e.who === 'night' ? (e.act === 'nuit' ? 'Les citoyens et la nuit' : 'Les citoyens') : 'Vous';
    var what = e.who === 'me' && ACT_NAME[e.act] ? ' <span class="small">(' + ACT_NAME[e.act] + ')</span>' : '';
    var me = e.who === 'me';
    var vin = me ? 'avez déposé' : 'ont rapporté', vout = me ? 'avez pris' : 'ont utilisé ou perdu';
    return '<li class="' + (me ? 'me' : 'night') + '"><time>' + when + '</time> <strong>' + who + '</strong>' + what + ' ' +
      (put ? vin + ' <span class="reg-in">' + put + '</span>' : '') + (put && took ? ' et ' : '') + (took ? vout + ' <span class="reg-out">' + took + '</span>' : '') + '.</li>';
  }
  function body(s) {
    var rows = (s.registre || []).filter(function (e) { return filter === 'all' || e.who === filter; }).slice(-60).reverse();
    return rows.length ? '<ul class="registre">' + rows.map(line).join('') + '</ul>' : '<p class="small">Aucun mouvement enregistré pour l\'instant.</p>';
  }
  H.onUI('townBank', function (s) {
    var b = function (k, l) { return '<button class="' + (filter === k ? 'on' : 'alt') + '" data-regfilter="' + k + '">' + l + '</button>'; };
    return '<div class="box"><h2>Registre de la banque</h2><p class="small">Chaque prise et chaque dépôt à la banque ou au puits est signé ici ; ' +
      'la nuit, les expéditions, les chantiers et les maisons des citoyens sont résumés. Un vol à la banque n\'y laisse pas de nom.</p>' +
      '<div class="row regfilters">' + b('all', 'Tout') + b('me', 'Mes mouvements') + b('night', 'Citoyens et nuits') + '</div>' +
      '<div id="registreBody">' + body(s) + '</div></div>';
  });
  H.onUI('click', function (btn, ds, s) {
    if (ds.regfilter == null || !s) return false;
    filter = ds.regfilter;
    var box = btn.closest('.box');
    if (box) {
      box.querySelectorAll('[data-regfilter]').forEach(function (x) { x.className = x.dataset.regfilter === filter ? 'on' : 'alt'; });
      var bd = box.querySelector('#registreBody'); if (bd) bd.innerHTML = body(s);
    }
    return true;
  });
  H.registreEntries = function (s) { return s.registre || []; };
})(typeof window !== 'undefined' ? window : this);
