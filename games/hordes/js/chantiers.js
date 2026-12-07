/* Hordes : effets des derniers chantiers (KotionTwin)
 *
 * - Chantiers de veille (data.Guardians.getToolInfo) : Lance-bête (catapult3, animaux), Tourelle lance-eau
 *   (tourello, armes à eau et bombes à eau), Armurerie (armor, armes), Magasin suédois (ikea, fournitures) :
 *   +20 % à la défense en veille des objets concernés, arrondi à l'entier inférieur à chaque bonus.
 * - Scanner (CityActions.getEstim) : deux fois moins d'inspections pour une bonne estimation, plafond de
 *   fiabilité 95 % au lieu de 85 %.
 * - Carte améliorée (XmlActions.getXmlMap, MapCommon.zombieDanger) : sans elle, la carte ne donne qu'un niveau
 *   de danger approximatif (1 à 3, faussé de ±1 zombie selon la zone) ; avec elle, le nombre exact de zombies.
 * - Phare (User.getCampingChance, +25 % en camping) : déjà appliqué par js/desert.js.
 *
 * Chargé entre engine.js et ui.js.
 */
(function () {
  'use strict';
  var H = window.Hordes;
  if (!H || !H.on) return;
  var _ = H._;

  function built(s, k) { return !!(s.town && s.town.built && s.town.built[k]); }

  // ------------------------------------------------------------------ chantiers de veille
  var GUARD_BONUS = [
    { b: 'catapult3', test: function (k, d) { return H.hasType(k, 'Animal'); } },
    { b: 'tourello', test: function (k, d) { return d.action === 'waterGun' || k === 'grenade' || k === 'bGrenade'; } },
    { b: 'armor', test: function (k, d) { return H.hasType(k, 'Weapon'); } },
    { b: 'ikea', test: function (k, d) { return H.hasType(k, 'Furniture'); } }
  ];
  function guardBonuses(s, k) {
    var d = H.ITEM[k] || {};
    return GUARD_BONUS.filter(function (g) { return built(s, g.b) && g.test(k, d); });
  }
  H.on('guardWeaponDef', function (def, s, k) {
    guardBonuses(s, k).forEach(function () { def = Math.floor(def * 1.2); });
    return def;
  });
  // Citoyens simulés : leur équipement (c.gear) est un total sans détail des objets ; l'Armurerie le majore
  // de 20 % (la plupart sont des armes). Simplification du solo.
  H.on('guardInfo', function (gi, s, c) {
    if (!c || c === s.me || !built(s, 'armor') || !c.gear) return gi;
    return Object.assign({}, gi, { def: gi.def + Math.floor(c.gear * 0.2) });
  });

  // ------------------------------------------------------------------ Scanner
  // Dans le portage, la part « inspections » de la fiabilité vient du nombre de citoyens en ville
  // (min(35 %, 1 % par citoyen)) : le Scanner la double (2 fois moins d'inspections nécessaires).
  H.on('watchQuality', function (q, s) {
    if (!built(s, 'scanner')) return Math.min(0.85, q);
    var n = H.livingInTown ? H.livingInTown(s).length : 0;
    return Math.min(0.95, q + Math.min(0.35, n * 0.01));
  });

  // ------------------------------------------------------------------ Carte améliorée
  // MapCommon.zombieDanger : 0 à 2 (affiché 1 à 3), le nombre est faussé d'un zombie selon la zone.
  function zoneDanger(s, c, n) {
    if (!n) return 0;
    var r = _.seeded((s.seed | 0) + c.x + c.y * s.map.w)(3);
    if (r === 0) n = n > 3 ? n - 1 : n + 1; else if (r === 1) n++;
    return Math.min(2, Math.floor((n - 1) / 2)) + 1;
  }
  var DANGER = ['', 'Zombies isolés', 'Groupe de zombies', 'Horde de zombies'];
  // Utilisé par la carte de ui.js : { cls, txt, title } pour une zone vue avec n zombies
  H.zoneZombieView = function (s, c, n) {
    if (!n) return null;
    if (built(s, 'betterMap')) return { cls: n >= 6 ? 'z3' : n >= 3 ? 'z2' : 'z1', txt: String(n), title: n + ' zombie(s)' };
    var d = zoneDanger(s, c, n);
    return { cls: 'z' + d, txt: '', title: DANGER[d] + ' (construisez la Carte améliorée pour voir le nombre exact)' };
  };
  H.zoneDanger = zoneDanger;
})();
