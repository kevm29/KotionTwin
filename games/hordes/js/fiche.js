/* Hordes solo : fiche complète d'un objet et catégories de la banque.
   Hordes.itemInfo(k, s) renvoie le HTML de la fiche (rôle, puissance, combinaisons, effets) ;
   Hordes.itemCats liste les filtres de la banque, Hordes.itemInCat(k, cat) dit si un objet en fait partie.
   Tout est déduit de tools.xml (data.js) et des règles codées dans engine.js / perso.js. */
(function (root) {
  'use strict';
  var H = root.Hordes, D = H.D, C = D.const || {}, ITEM = H.ITEM, esc = H.esc;
  var has = function (k, t) { return H.hasType(k, t); };
  var name = function (k) { return ITEM[k] ? ITEM[k].name : k; };
  var b = function (t) { return '<strong>' + esc(t) + '</strong>'; };
  var list = function (keys) { return keys.map(function (k) { return b(name(k)); }).join(', '); };
  var real = function (keys) { return (keys || []).map(function (k) { return String(k).trim(); }).filter(function (k) { return ITEM[k]; }); };
  var pct = function (n) { return Math.round(n) + ' %'; };

  // Un objet piégé (types « Fake » : eau empoisonnée, stéroïdes infectés...) se présente comme l'objet normal du même nom
  var FAKE = {};
  D.items.forEach(function (it) {
    if (it.types.indexOf('Fake') < 0) return;
    var twin = D.items.filter(function (o) { return o.name === it.name && o.types.indexOf('Fake') < 0; })[0];
    if (twin) FAKE[it.key] = twin.key;
  });
  function shown(k) { return FAKE[k] || k; }

  // Objets que l'on assemble avec celui-ci (inverse de « parts ») et chantiers qui l'utilisent
  var USED_IN = {}, BUILD_RES = {};
  D.items.forEach(function (it) {
    if (!/^(assemble|assembleOne|assembleIdenticals|makeCoffee|smoke|switch)$/.test(it.action || '')) return;
    real(it.parts).forEach(function (p) { (USED_IN[p] = USED_IN[p] || []).push(it.key); });
  });
  D.buildings.forEach(function (bd) { (bd.res || []).forEach(function (r) { (BUILD_RES[r.key] = BUILD_RES[r.key] || []).push(bd); }); });
  var OPENERS = D.items.filter(function (it) { return it.types.indexOf('Opener') >= 0; }).map(function (it) { return it.key; });

  // ------------------------------------------------------------------ catégories de la banque
  var CATS = [
    { key: 'all', name: 'Tout', short: 'Tout', icon: null },
    { key: 'food', name: 'Eau et nourriture', short: 'Nourriture', icon: 'meat', test: function (k, d) {
      return has(k, 'Food') || has(k, 'Beverage') || has(k, 'Jerrycan') || /^(drink|useWaterCan|eat|alcohol|cider|coffee|magic)$/.test(d.action || ''); } },
    { key: 'med', name: 'Médicaments', short: 'Médicaments', icon: 'drug', test: function (k, d) {
      return has(k, 'Drug') || has(k, 'Med') || /^(heal|disinfect|calm|useWaterDrug|cancelGhoul|useDrug|randomDrug)$/.test(d.action || ''); } },
    { key: 'rsc', name: 'Matériaux de construction', short: 'Matériaux', icon: 'wood2', test: function (k) { return has(k, 'Rsc'); } },
    { key: 'deco', name: 'Décorations', short: 'Décorations', icon: 'lamp_on', test: function (k, d) { return d.deco > 0; } },
    { key: 'weapon', name: 'Armes', short: 'Armes', icon: 'knife', test: function (k) { return has(k, 'Weapon') || has(k, 'EmptyWeapon'); } },
    { key: 'def', name: 'Objets de défense', short: 'Défense', icon: 'plate', test: function (k) { return has(k, 'Armor'); } },
    { key: 'box', name: 'Boîtes et lectures', short: 'Boîtes', icon: 'chest', test: function (k, d) {
      return has(k, 'Box') || has(k, 'BookBox') || /^(open|openMulti|openSafe)$/.test(d.action || ''); } },
    { key: 'misc', name: 'Divers', short: 'Divers', icon: 'bag', test: null }
  ];
  function inCat(k, cat) {
    k = shown(String(k).replace('!', ''));
    if (!cat || cat === 'all') return true;
    var d = ITEM[k]; if (!d) return cat === 'misc';
    if (cat === 'misc') return !CATS.some(function (c) { return c.test && c.test(k, d); });
    var c = CATS.filter(function (x) { return x.key === cat; })[0];
    return !!(c && c.test && c.test(k, d));
  }

  // ------------------------------------------------------------------ fiche
  var WEAPON_ACTS = /^(combatHit|batGun|batGunUp|waterGun|laserGun|grenade|jerryGun|flash|pet|angrycat|playGolf)$/;
  function weaponLines(k, d, out) {
    var a = d.action || '', p = d.power || 0, rep = real(d.rep)[0];
    if (has(k, 'EmptyWeapon') && /^assemble/.test(a) && rep === k) {
      out.push('🔫 Arme <strong>vide</strong>, et il n\'existe aucune munition qui la charge vraiment : elle ne tue pas de zombie. Elle reste un bel objet de décoration.');
      return;
    }
    if (has(k, 'EmptyWeapon') && /^assemble/.test(a)) {
      out.push('🔫 Arme <strong>vide</strong> : il faut la charger avant de s\'en servir (voir « Se combine avec »).');
      return;
    }
    if (!WEAPON_ACTS.test(a)) {
      if (has(k, 'Weapon')) out.push('🔫 Arme : ne sert pas à frapper soi-même, mais compte comme arme (veille, défense de la maison).');
      return;
    }
    var kill;
    if (a === 'grenade' || a === 'flash') kill = 'tue de ' + p + ' à ' + (p + (d.random || 0)) + ' zombies d\'un coup';
    else if (a === 'angrycat') kill = '70 % de chances de nettoyer toute la zone, sinon il vous blesse';
    else if (p > 0 && p < 1) kill = pct(p * 100) + ' de chances de tuer un zombie';
    else kill = 'tue ' + (p || 1) + ' zombie' + ((p || 1) > 1 ? 's' : '') + ' par utilisation';
    out.push('🔫 Arme, ' + b('puissance ' + (p || 1)) + ' : ' + kill + '.');
    if (a === 'combatHit') out.push('Il faut au moins 1 PA pour frapper. ' + (d.broken ? pct(d.broken) + ' de risque de casser à chaque coup' : 'Ne casse pas') + '.');
    else if (a === 'batGun' || a === 'batGunUp') out.push(pct(d.loss || 0) + ' de risque de vider la pile à chaque tir' + (rep ? ' (devient ' + b(name(rep)) + ')' : '') + '.');
    else if (a === 'pet') out.push(pct(d.loss || 0) + ' de risque de perdre l\'animal à chaque attaque.');
    else if (a === 'playGolf') out.push('Il faut une ' + b(name('z_head')) + ' comme balle.');
    else if (a !== 'angrycat') out.push(rep ? 'Après usage, devient ' + b(name(rep)) + '.' : 'À usage unique.');
    if (d.limit === 'outer') out.push('Ne sert que dans l\'Outre-Monde, face aux zombies.');
  }

  function effectLine(k, d) {
    var a = d.action || '', rep = real(d.rep), parts = real(d.parts), pa = C.PA || 6;
    switch (a) {
      case 'drink': case 'useWaterCan':
        return '💧 Boisson : étanche la soif. Le premier verre de la journée remet vos PA à ' + pa + '.' + (rep.length ? ' Laisse ' + list(rep.slice(0, 1)) + '.' : '');
      case 'eat':
        return '🍖 Nourriture : vos PA remontent à ' + pa + ' (un repas par jour).' + (has(k, 'Tasty') ? ' Plat savoureux : ' + b('+' + (C.TastyBonus || 1) + ' PA') + ' en plus.' : '') +
          (has(k, 'HumanMeat') ? ' C\'est de la viande humaine... l\'idéal pour une goule.' : '');
      case 'alcohol': return '🍺 Alcool : PA à ' + pa + (k === 'hmbrew' ? ' puis +2 PA' : '') + ', mais vous serez ivre, puis avec la gueule de bois le lendemain.';
      case 'cider': return '🍺 Alcool : PA à ' + pa + ' puis ' + b('+7 PA') + ', mais vous serez ivre.';
      case 'coffee': return '☕ ' + b('+4 PA') + ', même si vous avez déjà mangé.';
      case 'makeCoffee': return '☕ Prépare un café (il faut ' + list(parts) + ').';
      case 'useDrug': return '💊 Drogue : PA à ' + pa + (has(k, 'Tasty') ? ' + ' + b('2 PA') : '') + ', même si vous avez déjà mangé. Risque de dépendance.' +
        (has(k, 'Scary') ? ' Peut vous terroriser.' : '') + (has(k, 'Toxic') ? ' Peut vous infecter.' : '');
      case 'randomDrug': return '💊 Effet au hasard : PA à ' + pa + ', terreur, dose surpuissante (dépendance assurée) ou rien du tout.';
      case 'calm': return '💊 Calme la ' + b('terreur') + '. Risque de dépendance.';
      case 'useWaterDrug': return '💊 Étanche la ' + b('soif') + ' sans boire. Risque de dépendance.';
      case 'disinfect': return '💊 Soigne l\'' + b('infection') + ' et vous en protège. Risque de dépendance.';
      case 'cancelGhoul': return '💊 Guérit une ' + b('goule') + ' : vous redevenez humain(e).';
      case 'heal': return '🩹 Soigne une ' + b('blessure') + (d.loss != null ? ' (' + pct(d.loss) + ' de chances d\'être consommé)' : ' (consommé)') + '.';
      case 'violentRegen': return 'Vos PA remontent à ' + pa + ', mais vous vous blessez.';
      case 'poison': return '☠️ Mortel pour qui l\'avale.';
      case 'infect': return '☣️ Vous infecte.';
      case 'terror': return 'Vous terrorise.';
      case 'hug': return pct(30) + ' de chances de calmer la ' + b('terreur') + '.';
      case 'vibro': return 'Calme la ' + b('terreur') + ' (vide la pile).';
      case 'smoke': return '🚬 Calme la ' + b('terreur') + '. Il faut ' + list(parts.slice(0, 1)) + '.';
      case 'roll': case 'drawCard': return '🎲 Petit jeu : une chance de gagner 1 PA (seulement si vous n\'avez pas plus que le maximum).';
      case 'guitar': return '🎸 Une fois par jour en ville : redonne de l\'énergie à toute la ville.';
      case 'upgradeChest': return '📦 ' + b('+' + Math.ceil(d.power || 1) + ' place') + ' dans le coffre de votre maison.';
      case 'upgradeDef': return '🏠 ' + b('+' + Math.ceil(d.power || 1) + ' défense') + ' pour votre maison.';
      case 'radius': return '🔦 Révèle les 8 zones autour de vous' + (d.loss ? ' (' + pct(d.loss) + ' de risque de vider la pile)' : '') + '.';
      case 'flare': return '🎆 Révèle une zone lointaine encore inconnue.';
      case 'dig': return '⛏️ Déblaie ' + Math.round(d.power || 1) + (d.random ? ' à ' + (Math.round(d.power || 1) + d.random) : '') + ' case(s) d\'un bâtiment enseveli.';
      case 'smokeBomb': return 'Efface vos traces dans la zone.';
      case 'openSafe': return '🔐 1 PA par essai pour trouver le code (' + pct(d.broken || 0) + ' de chances). Contient : ' + list(rep) + '.';
      case 'magic': return '🧪 Potion chamanique : se boit comme de l\'eau et vous protège pour la nuit.';
      case 'purifySoul': return 'Âme à purifier en ville, au ' + b(H.BUILD.spa4souls ? H.BUILD.spa4souls.name : 'Hammam') + '.';
      case 'pet': return '🐾 Animal : en ville, la ' + b(H.BUILD.butcher ? H.BUILD.butcher.name : 'Boucherie') + ' le transforme en ' + ((C.PetConversion || 2) + (d.heavy ? 2 : 0)) + ' ' + list(rep.slice(0, 1)) + '.';
      case 'huntRegen': return 'Peut vous ramener à boire ou à manger.';
      case 'tamedPet': return '🐾 Rapporte votre sac en ville (coffre ou banque).';
      case 'repair': return '🔧 Répare un objet cassé.';
      case 'book': case 'genBook': return '📖 Se lit (un extrait de journal ou de lettre).';
      case 'unlockBuilding': return '📜 Plan de chantier : la ville apprend à construire un nouveau chantier.';
      case 'getBuildingPlan': return '📜 Contient un plan de chantier au hasard.';
      case 'purifyWater': return '💧 Eau non potable : versée en ville (puits ou purificateur), elle donne des ' + list(rep.slice(0, 1)) + '.';
      case 'putOutsideDef': return '⛺ Dans l\'Outre-Monde, s\'installe dans une planque pour mieux camper.';
      case 'switch': return 'Se transforme en ' + list(rep.slice(0, 1)) + (parts.length ? ' (il faut ' + list(parts) + ')' : '') + '.';
      case 'open': {
        var op = has(k, 'OpenBox') ? 's\'ouvre à la main' : has(k, 'FragileBox') ? 's\'ouvre avec une arme tranchante' : 's\'ouvre avec un outil : ' + list(OPENERS);
        return '📦 Boîte : ' + op + '. Contient au hasard : ' + list(rep) + '.';
      }
      case 'openMulti': return '📦 Contient ' + list(rep.slice(0, 1)) + (parts.length ? ', puis reste ' + list(parts.slice(0, 1)) : '') + '.';
    }
    return '';
  }

  // ------------------------------------------------------------------ assemblage possible (liseré jaune)
  // Un objet à assembler ou recharger (lance-pile vide + pile...) dont toutes les pièces sont à portée :
  // sac (et coffre + banque quand on est en ville). Renvoie null, ou { where: { pièce: 'sac'|'coffre'|'banque' } }.
  function craftable(k, s) {
    k = String(k).replace('!', '');
    var d = ITEM[k]; if (!d || !s || !s.me) return null;
    if (!/^(assemble|assembleOne|switch|makeCoffee)$/.test(d.action || '')) return null;
    var to = real(d.rep)[0], parts = real(d.parts);
    if (d.action === 'assembleOne') parts = parts.slice(0, 1);
    if (!parts.length || (d.action !== 'makeCoffee' && (!to || to === k))) return null;
    var me = s.me, inTown = !me.out, pools = [['sac', me.bag]];
    if (inTown) pools.push(['coffre', me.chest || []]);
    var count = {}, from = {};
    pools.forEach(function (p) { p[1].forEach(function (it) { if (!it.br) { count[it.k] = (count[it.k] || 0) + 1; from[it.k] = from[it.k] || p[0]; } }); });
    if (inTown && s.town && s.town.bank) Object.keys(s.town.bank).forEach(function (bk) {
      if (bk.indexOf('!') >= 0) return; count[bk] = (count[bk] || 0) + s.town.bank[bk]; from[bk] = from[bk] || 'banque';
    });
    if (count[k]) count[k]--; // l'objet lui-même ne compte pas comme pièce
    var where = {};
    for (var i = 0; i < parts.length; i++) {
      if (!count[parts[i]]) return null;
      count[parts[i]]--; where[parts[i]] = from[parts[i]];
    }
    return { where: where };
  }

  function itemInfo(k, s) {
    k = shown(String(k).replace('!', ''));
    var d = ITEM[k]; if (!d) return '';
    var out = [], a = d.action || '';
    // ce à quoi il sert
    var cats = CATS.filter(function (c) { return c.test && c.test(k, d); }).map(function (c) { return c.name; });
    out.push('<span class="tags">' + esc((cats.length ? cats : ['Divers']).join(' · ')) + '</span>');
    var eff = effectLine(k, d); if (eff) out.push(eff);
    weaponLines(k, d, out);
    if (/^assemble/.test(a)) {
      var to = real(d.rep)[0], parts = real(d.parts);
      if (a === 'assembleOne') parts = parts.slice(0, 1);
      if (to === k) out.push('🔧 ' + b('Se combine avec') + ' ' + list(parts) + ', mais ça ne change rien : le résultat est toujours ' + b(name(to)) + '.');
      else if (to) out.push('🔧 ' + b('Se combine avec') + ' ' + (parts.length ? list(parts) : 'rien d\'autre') + ' pour donner ' + b(name(to)) + '.');
    }
    var cr = craftable(k, s);
    if (cr) {
      var inBank = Object.keys(cr.where).filter(function (p) { return cr.where[p] === 'banque'; });
      out.push('<span class="ok">✅ ' + b(/^(assemble|assembleOne)$/.test(a) && has(k, 'EmptyWeapon') ? 'Rechargeable maintenant' : 'Assemblable maintenant') + ' : vous avez ' + list(Object.keys(cr.where)) + '.' +
        (inBank.length ? ' Prenez d\'abord ' + list(inBank) + ' à la banque.' : '') + '</span>');
    }
    var used = USED_IN[k];
    if (used) {
      out.push('🔧 Sert à compléter : ' + used.slice(0, 5).map(function (j) {
        var to = real(ITEM[j].rep)[0];
        return b(name(j)) + (to && to !== j ? ' → ' + esc(name(to)) : ' (sans effet)');
      }).join(', ') + (used.length > 5 ? '...' : '') + '.');
    }
    if (has(k, 'Refinable') && real(d.rep)[0] && a !== 'open') out.push('🏭 Se transforme à l\'atelier en ' + b(name(real(d.rep)[0])) + '.');
    if (BUILD_RES[k]) {
      var bl = BUILD_RES[k], open = s ? bl.filter(function (bd) { return H.available(s, bd); }) : [];
      out.push('🧱 Matériau de ' + bl.length + ' chantier' + (bl.length > 1 ? 's' : '') +
        (open.length ? ', dont ' + open.slice(0, 4).map(function (bd) { return b(bd.name); }).join(', ') + (open.length > 4 ? '...' : '') + ' en ce moment' : '') + '.');
    }
    if (has(k, 'Armor')) out.push('🛡️ ' + b('+1 défense') + ' : pour la ville s\'il est en banque, pour votre maison s\'il est dans votre coffre.');
    if (H.G && H.G.weapons && H.G.weapons[k] != null) {
      var g = H.G.weapons[k];
      out.push('🌙 En veille dans votre sac : ' + b((g >= 0 ? '+' : '') + g + ' défense') + (g < 0 ? ' (il gêne)' : '') + '.');
    }
    if (d.deco) out.push('🖼️ Décoration : ' + b(d.deco + ' point' + (d.deco > 1 ? 's' : '')) + ' dans votre coffre (moins de risques d\'être terrorisé(e) la nuit).');
    if (has(k, 'Control') && d.power) out.push('Donne ' + b('+' + d.power + ' contrôle') + ' dans l\'Outre-Monde (porté dans le sac).');
    if (has(k, 'Bag') && d.transport) out.push('🎒 Porté dans le sac : ' + b('+' + d.transport + ' place' + (d.transport > 1 ? 's' : '')) + ' dans le sac à dos.');
    if (has(k, 'Lamp')) out.push('💡 Posée par terre dans une zone, elle éclaire les fouilles de nuit (régions éloignées).');
    var notes = [];
    if (d.heavy) notes.push('encombrant (un seul à la fois dans le sac)');
    if (d.lock === 'day') notes.push('une fois par jour');
    if (d.hero) notes.push('réservé aux héros (citoyens avec un métier)');
    if (d.limit === 'town') notes.push('seulement en ville');
    if (d.limit === 'outer' && !WEAPON_ACTS.test(a)) notes.push('seulement dans l\'Outre-Monde');
    if (notes.length) out.push('<em>' + esc(notes.join(' · ')) + '</em>');
    return '<div class="fiche">' + out.map(function (l) { return '<p>' + l + '</p>'; }).join('') + '</div>';
  }

  H.itemCats = CATS;
  H.itemInCat = inCat;
  H.itemInfo = itemInfo;
  H.craftable = craftable;
  H.itemShown = shown;
})(typeof window !== 'undefined' ? window : this);
