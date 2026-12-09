/*
 * Hordes solo : vie sociale de la ville (module chargé entre engine.js et ui.js).
 *
 * Adaptation au jeu solo des règles multijoueur de Hordes, d'après les sources de Motion Twin :
 * - vols chez les voisins : ToolActions.doBorrow, User.canBeStolen / homeProtected (un vol par jour, 50 % d'être repéré,
 *   seulement chez un citoyen absent ou mort dont la maison n'a pas de verrou, paillasson piégé) ;
 * - vol à la banque la nuit : CityActions.doTakeFromCity, Map.canRobBank (Régions éloignées, 40 % de réussite discrète) ;
 * - plaintes : CityActions.doComplaint / doRemoveComplaint (4 par jour, une par suspect, 2 points pour un héros avec la
 *   Dictature des héros, 8 plaintes = bannissement, ou pendaison avec la Potence, ou Cage à viande ; 6 si déjà banni) ;
 * - bannissement : User.cityBan / getBanItems et les interdits BanForbidden (banque, portes, recommandations, eau en plus) ;
 * - chaos : Cron.setChaos (10 survivants ou moins après le jour 3 : plus de bannis, plaintes inutiles), Autel de la rédemption ;
 * - élections du guide et du chaman : Map.doElections et Cron (le rôle vacant est signalé une nuit, élu la nuit suivante ;
 *   les votes manquants sont répartis au hasard entre six candidats) ; le guide gagne +1 de contrôle dehors (User.getControlScore) ;
 * - distinctions et points d'âme : GhostReward / Cadaver.getSurvivalPoints (1 + 2 + … + jours survécus).
 *
 * Les 39 autres citoyens sont simulés : certains volent la banque, les citoyens portent plainte, votent et peuvent vous bannir.
 */
(function (root) {
  'use strict';
  var H = root.Hordes;
  if (!H || !H.on) return;
  var _ = H._, D = H.D, ITEM = H.ITEM, BUILD = H.BUILD, T = H.T, esc = H.esc;
  var rnd = _.rnd, pick = _.pick, ok = _.ok, no = _.no, iname = _.iname, addLog = _.addLog;

  // constantes de const.xml
  var MIN_COMPLAINTS = 8, MIN_COMPLAINTS_BANNED = 6, MAX_COMPLAINTS_DAY = 4, THEFT_DETECTION = 50, NIGHT_BANK_CHANCE = 40,
    CHAOS_LIMIT = 10, BEGIN_PERIOD = 3, NIGHT = 20 * 60;
  var REASONS = ['Nombreux vols d\'objets', 'Consomme trop d\'eau', 'Insultes ou comportement', 'Bloque les chantiers', 'Sabotage d\'expédition',
    'Reste toujours au chaud', 'Joue trop perso', 'Extrémiste communautaire', 'Ne participe quasiment pas', 'Citoyen agressif !', 'Garde trop de choses pour lui'];
  var ROLES = { guide: 'Guide de l\'Outre-Monde', shaman: 'Chaman' }, ROLE_OF = { guide: 'du guide de l\'Outre-Monde', shaman: 'du chaman' };
  var ME = -1;

  // La Potence d'origine (mod FRAGILE_HANGER, détruite à chaque pendaison) est rendue constructible.
  if (BUILD.hanger && BUILD.hanger.mod === 'FRAGILE_HANGER') BUILD.hanger.mod = null;

  // ------------------------------------------------------------------ distinctions (pictos de MyHordes, CC BY-NC-SA)
  var PICTOS = {
    r_theft: ['Larcins', 'Nombre d\'objets volés chez vos voisins.'],
    r_plundr: ['Pillages de maison', 'Objets pris chez vos anciens amis, morts.'],
    r_ban: ['Bannissements', 'Nombre d\'exclusions définitives de la communauté.'],
    r_dhang: ['Pendaisons', 'Nombre de villes au cours desquelles on ne pouvait plus vous supporter.'],
    r_guide: ['Guide spirituel', 'Jours passés en tant que guide de l\'Outre-Monde.'],
    r_jsham: ['Chaman', 'Jours passés à trafiquer l\'âme des morts.'],
    r_killz: ['Zombies éliminés', 'Créatures mort-vivantes renvoyées sous terre, par n\'importe quel moyen.'],
    r_wrestl: ['Combats désespérés', 'Zombies éliminés de vos propres mains, sans arme.'],
    r_buildr: ['Chantiers', 'Points d\'action investis dans les chantiers de la ville.'],
    r_homeup: ['Améliorations de maison', 'Améliorations apportées à votre maison.'],
    r_refine: ['Artisanat', 'Objets transformés à l\'atelier.'],
    r_drug: ['Drogues', 'Petits cachets rigolos avalés.'],
    r_alcool: ['Alcools', 'Rasades d\'alcool artisanal avalées.'],
    r_guard: ['Veilleur', 'Nuits survécues en tant que veilleur.'],
    r_jcolle: ['Fouineur', 'Jours passés à gratter le sol en tant que fouineur.'],
    r_jguard: ['Gardien', 'Jours passés avec votre bouclier en tant que gardien.'],
    r_jrangr: ['Éclaireur', 'Jours passés dans les ombres en tant qu\'éclaireur.'],
    r_jtech: ['Technicien', 'Jours passés à jouer avec des outils pointus.'],
    r_jermit: ['Ermite', 'Jours passés en ermite.'],
    r_jtamer: ['Apprivoiseur', 'Jours passés avec votre animal.'],
    r_dcity: ['Morts dans votre lit', 'Mère-grand, comme vous avez de grandes dents… GROAR !'],
    r_doutsd: ['Nuits dans le désert', 'Petites promenades dehors dont vous n\'êtes jamais revenu(e).'],
    r_dwater: ['Morts par déshydratation', 'L\'eau, c\'est important.'],
    r_surlst: ['Mort ultime', 'Vous êtes le dernier citoyen de la ville à mourir !'],
    r_ptame: ['Valeur de l\'âme', 'Points d\'âme obtenus au cours de vos incarnations.']
  };
  var JOB_PICTO = { collec: 'r_jcolle', guardian: 'r_jguard', eclair: 'r_jrangr', tech: 'r_jtech', hunter: 'r_jermit', tamer: 'r_jtamer' };
  var PROFILE = 'kotiontwin:hordes:ames';
  function gain(s, k, n) { if (!s.gr) s.gr = {}; s.gr[k] = (s.gr[k] || 0) + (n == null ? 1 : n); }
  function soulPoints(days) { var p = 0; for (var i = 1; i <= days; i++) p += i; return p; }
  function loadProfile() { try { return JSON.parse(localStorage.getItem(PROFILE) || 'null') || { souls: 0, games: 0, best: 0, pictos: {} }; } catch (e) { return { souls: 0, games: 0, best: 0, pictos: {} }; } }
  // à la mort : les points d'âme et les distinctions de la partie rejoignent le profil (une seule fois par partie)
  function commitProfile(s) {
    if (!s.over || s.grSaved || typeof localStorage === 'undefined') return;
    s.grSaved = true;
    var p = loadProfile(), pts = soulPoints(s.score || s.day);
    gain(s, 'r_ptame', pts);
    p.souls += pts; p.games++; p.best = Math.max(p.best || 0, s.score || 0);
    Object.keys(s.gr || {}).forEach(function (k) { p.pictos[k] = (p.pictos[k] || 0) + s.gr[k]; });
    try { localStorage.setItem(PROFILE, JSON.stringify(p)); } catch (e) { /* stockage indisponible */ }
  }

  // ------------------------------------------------------------------ état social
  function S(s) {
    if (!s.social) s.social = { complaints: {}, mine: {}, today: 0, stolen: false, flags: {}, votes: {}, griefs: [], helped: 0 };
    return s.social;
  }
  function who(s, i) { return i === ME ? s.me : s.citizens[i]; }
  function nameOf(s, i) { return i === ME ? s.me.name : s.citizens[i].name; }
  function key(i) { return String(i); }
  function complaintsOn(s, i) { var l = S(s).complaints[key(i)] || []; var n = 0; l.forEach(function (c) { n += c.v; }); return n; }
  function banned(s, i) { return !!who(s, i).banned; }
  function chaos(s) { return !!s.town.chaos; }
  function far(s) { try { return !!(H.mode && H.mode(s).far); } catch (e) { return false; } }
  // partie en ligne : les autres joueurs (s.players) sont des citoyens comme les autres
  function others(s) { return s.players ? s.players.filter(function (p) { return p !== s.me; }) : []; }
  function alivePeople(s) { return s.citizens.filter(function (c) { return c.alive; }).length + (s.me.alive ? 1 : 0) + others(s).filter(function (p) { return p.alive; }).length; }

  // coffre d'un citoyen simulé : quelques objets tirés de la vraie liste de fouille
  function randomFind(s) {
    for (var t = 0; t < 10; t++) {
      var k = _.weighted(s, D.dropList);
      if (ITEM[k] && !/^bplan/.test(k) && !H.hasType(k, 'Hidden')) return k;
    }
    return 'wood';
  }
  function initCitizen(s, c) {
    if (c.chest) return;
    c.chest = [];
    var n = 1 + rnd(s, 4);
    for (var i = 0; i < n; i++) c.chest.push({ k: randomFind(s) });
    if (rnd(s, 100) < 12) c.chest.push({ k: rnd(s, 2) ? 'shackle' : 'trapmat' }); // verrou ou paillasson piégé
    c.thief = rnd(s, 100) < 6; // quelques citoyens peu scrupuleux
  }
  function homeProtected(s, c) {
    if (c === s.me) return s.me.home >= 5 || s.me.chest.some(function (it) { return !it.br && (H.hasType(it.k, 'Lock') || it.k === 'dfhifi'); });
    return c.home >= 5 || (c.chest || []).some(function (it) { return H.hasType(it.k, 'Lock') || it.k === 'dfhifi'; });
  }
  // qui est dehors aujourd'hui (les explorateurs de la journée, rentrés vers 19-21 h)
  function planDay(s, news) {
    s.citizens.forEach(function (c) {
      initCitizen(s, c);
      c.away = false;
      if (!c.alive || banned(s, s.citizens.indexOf(c))) return;
      var p = c.job === 'collec' || c.job === 'eclair' ? 70 : 35;
      if (rnd(s, 100) < p) { c.away = true; c.back = 19 * 60 + rnd(s, 150); c.leave = H.DAY_START; } // les expéditions partent à l'aube
    });
    // comme dans Hordes, on ne sort que par les portes : les expéditions les ouvrent en partant (elles restent ouvertes
    // jusqu'à ce que quelqu'un les referme ; les citoyens les referment de toute façon au crépuscule)
    var n = s.citizens.filter(function (c) { return c.alive && c.away; }).length;
    if (n && s.town.door !== 'open') {
      s.town.door = 'open';
      var msg = 'À l\'aube, ' + (n > 1 ? n + ' citoyens partis' : 'un citoyen parti') + ' en expédition ' + (n > 1 ? 'ont' : 'a') + ' <strong>ouvert les portes</strong> de la ville.';
      if (news) news.push(msg); else _.addLog(s, 'door_open', msg);
    }
  }
  function isAway(s, c) { return c.alive && c.away && s.time >= c.leave && s.time < c.back; }

  // ------------------------------------------------------------------ plaintes, bannissement, pendaison
  // ajoute une plainte de `from` contre `target` ; renvoie le texte de ce qui s'est passé
  function addComplaint(s, from, target, reason, news) {
    var st = S(s), l = st.complaints[key(target)] = st.complaints[key(target)] || [];
    if (l.some(function (c) { return c.from === from; })) return null;
    var v = (from === ME ? s.me.job !== 'basic' : who(s, from).job !== 'basic') && s.town.built.popCourt ? 2 : 1;
    l.push({ from: from, reason: reason, v: v });
    var count = complaintsOn(s, target), t = who(s, target);
    if (target === ME) addLog(s, 'citizen', T('M_Complaint', { msg: esc(reason) }, 'Vous avez reçu une nouvelle plainte anonyme : « ::msg:: ».') + ' (' + count + ' au total)');
    if (chaos(s)) return 'chaos';
    var hanger = !!s.town.built.hanger, cage = !!s.town.built.meatCage;
    var maxed = !t.banned ? count >= MIN_COMPLAINTS : count >= MIN_COMPLAINTS_BANNED && (hanger || cage);
    if (!maxed) return 'filed';
    return punish(s, target, news);
  }
  function punish(s, target, news) {
    var t = who(s, target), nm = '<strong>' + esc(nameOf(s, target)) + '</strong>';
    // objets récupérés par la ville : tout à l'exécution, seulement les objets critiques et de défense au bannissement
    var items = banItems(s, target, !!(s.town.built.hanger || s.town.built.meatCage));
    var rec = items.length ? ' ' + T('CL_RetrievedItems', { list: items.join(', '), clint: nm }, 'La ville a récupéré ::list:: (bannissement de ::clint::).') : '';
    var line;
    if (s.town.built.hanger) {
      delete s.town.built.hanger; // potence fragile : détruite pendant la pendaison
      line = T('CL_HangDown', { name: nm }, 'Les citoyens ont décidé de *pendre ::name::* !! La potence a été détruite au cours de ce violent évènement !');
      kill(s, target, T('DT_HangedDown', null, 'Justice populaire (mort par Pendaison) !'), 'r_dhang');
    } else if (s.town.built.meatCage) {
      var def = 40 + (t.job !== 'basic' ? 20 : 0);
      s.town.tempDef = (s.town.tempDef || 0) + def;
      line = T('CL_MeatCage', { name: nm, def: def }, 'Les citoyens ont décidé de traîner ::name:: à la *Cage à Viande*, puis de le lapider pour le spectacle... La ville a reçu *+::def:: pts de défense temporaire* !');
      kill(s, target, T('DT_MeatCage', null, 'Cage à viande'), null);
    } else {
      t.banned = true;
      S(s).complaints[key(target)] = [];
      line = T('CL_Ban', { name: nm }, 'Les citoyens ont décidé de *bannir ::name::* de la communauté !');
      if (target === ME) gain(s, 'r_ban');
    }
    addLog(s, 'death', line + rec);
    if (news) news.push(line + rec);
    return 'punished';
  }
  // objets confisqués (User.getBanItems) : objets critiques et de défense au ban, tout à l'exécution
  function banItems(s, target, all) {
    var out = [];
    function take(list) {
      for (var i = list.length - 1; i >= 0; i--) {
        var k = list[i].k;
        if (H.hasType(k, 'SoulLocked') || !ITEM[k]) continue;
        if (all || H.hasType(k, 'Critical') || H.hasType(k, 'Armor')) { _.bankAdd(s, k + (list[i].br ? '!' : '')); out.push(iname(k)); list.splice(i, 1); }
      }
    }
    if (target === ME) { if (!s.me.out) take(s.me.bag); take(s.me.chest); } else take(who(s, target).chest || []);
    return out;
  }
  function kill(s, target, cause, picto) {
    if (target === ME) { if (picto) gain(s, picto); _.killMe(s, cause); return; }
    var c = s.citizens[target]; c.alive = false; c.cause = cause; c.day = s.day;
  }
  function unbanAll(s, why) {
    var any = false;
    s.citizens.concat([s.me]).forEach(function (c) { if (c.banned) { c.banned = false; any = true; } });
    if (why === 'altar') S(s).complaints = {};
    return any;
  }

  // ------------------------------------------------------------------ actions du joueur
  var A = H.A;
  A.complain = function (s, target, reason) {
    var st = S(s), t = who(s, target);
    if (s.me.out) return no('Il faut être en ville.');
    if (target === ME) return no(T('SelfComplaint', null, 'L\'auto-dénonciation... Comment dire... C\'est un peu extrême et surtout pas possible :)'));
    if (!t || !t.alive) return no(T('SuspectIsDead', null, 'Cette personne est déjà morte.'));
    if (s.me.banned) return no(T('BanForbidden', null, 'Impossible de faire cela alors que vous avez été *banni(e) de la communauté* !'));
    if (!REASONS[reason]) return no(T('NeedReason', null, 'Vous devez entrer une raison pour cette dénonciation.'));
    if (t.banned && !s.town.built.hanger && !s.town.built.meatCage) return no(T('NeedExecutionBuilding', null, '*Ce citoyen est déjà banni*. ~Déposer une nouvelle plainte ne sera utile que *si notre ville décide de construire une "Potence" ou une "Cage à Viande"*...~'));
    if ((st.complaints[key(target)] || []).some(function (c) { return c.from === ME; })) return no(T('AlreadyComplained', { suspect: '<strong>' + esc(t.name) + '</strong>' }, 'Vous avez *déjà* déposé une plainte contre ::suspect::.'));
    if (st.today >= MAX_COMPLAINTS_DAY) return no('Vous avez déjà déposé ' + MAX_COMPLAINTS_DAY + ' plaintes aujourd\'hui.');
    st.today++;
    var r = addComplaint(s, ME, target, REASONS[reason], null);
    if (r === 'chaos') return ok(T('ChaosNoBan', null, 'Votre plainte a bien été consignée mais ne sera *pas très utile* dans la situation actuelle.'));
    if (r === 'punished') {
      var nm = '<strong>' + esc(t.name) + '</strong>';
      if (!t.alive && t.cause && /Pendaison/.test(t.cause)) return ok(T('ComplaintHanged', { suspect: nm }, 'Votre plainte est celle qui a fait déborder le vase... Les citoyens ont été nombreux à voter contre ::suspect:: ! ~Ce paria a été *pendu* haut et court.~'));
      if (!t.alive) return ok(T('ComplaintMeatCage', { suspect: nm }, 'Votre plainte est celle qui a fait déborder le vase... ~Ce paria a été traîné à la *Cage à Viande* puis lapidé sous les applaudissements du public.~'));
      return ok(T('ComplaintBanned', { suspect: nm }, 'Votre plainte est celle qui a fait déborder le vase... Les citoyens ont été nombreux à voter contre ::suspect:: ! ~Ce citoyen a été banni de la communauté.~'));
    }
    return ok(T('Complained', { suspect: '<strong>' + esc(t.name) + '</strong>' }, 'Vous avez déposé une plainte contre ::suspect::. Si suffisamment de plaintes sont accumulées, *::suspect:: sera banni(e) de la communauté*, ou pendu(e) si une potence existe.'));
  };
  A.uncomplain = function (s, target) {
    var l = S(s).complaints[key(target)] || [], i = -1;
    l.forEach(function (c, j) { if (c.from === ME) i = j; });
    if (s.me.out || i < 0) return no('Vous n\'avez pas porté plainte contre ce citoyen.');
    if (!who(s, target).alive) return no(T('SuspectIsDead', null, 'Cette personne est déjà morte.'));
    l.splice(i, 1);
    return ok(T('ComplaintRemoved', null, 'Votre plainte a été retirée... Réfléchissez plus la prochaine fois...'));
  };
  A.steal = function (s, target, idx) {
    var st = S(s), c = s.citizens[target];
    if (s.me.out) return no('Il faut être en ville.');
    if (!c) return no('Impossible.');
    initCitizen(s, c);
    var it = c.chest[idx];
    if (!it) return no(T('ItemDisappeared', null, 'Cet objet a disparu entre temps !'));
    if (st.stolen && !chaos(s)) return no('Vous avez déjà commis <strong>un vol</strong> aujourd\'hui.');
    if (H.hasType(it.k, 'Hidden')) return no('Impossible.');
    if (c.alive && (!isAway(s, c) || homeProtected(s, c))) return no(T('CannotSteal', { item: iname(it.k) }, 'Impossible de voler ::item:: ! Cette baraque est protégée ou son propriétaire est à l\'intérieur...'));
    if (!_.canCarry(s, it.k)) return no('Votre sac est plein (ou vous portez déjà un objet encombrant).');
    c.chest.splice(idx, 1); s.me.bag.push(it);
    if (!chaos(s)) st.stolen = true;
    var nm = '<strong>' + esc(c.name) + '</strong>';
    if (!c.alive) { gain(s, 'r_plundr'); addLog(s, 'citizen', 'Vous avez pris ' + iname(it.k) + ' chez feu ' + nm + '.'); return ok('Vous prenez ' + iname(it.k) + ' chez feu ' + nm + '. Il n\'en aura plus besoin...'); }
    gain(s, 'r_theft');
    var detected = rnd(s, 100) <= THEFT_DETECTION, extra = '';
    var bomb = c.chest.filter(function (x) { return x.k === 'trapmat'; })[0];
    if (bomb) {
      c.chest.splice(c.chest.indexOf(bomb), 1);
      if (s.me.wounded) { _.killMe(s, 'Mort(e) en cambriolant ' + c.name + ' : un paillasson piégé.'); return Object.assign(ok(T('YouDiedBadThief', null, 'Un paillasson piégé... Vous voilà éparpillé(e) aux quatre coins de sa maison.')), { night: true }); }
      s.me.wounded = true; detected = true;
      extra = ' ' + T('YouWoundedBadThief', null, 'Un petit gadget explosif vient de se déclencher sous vos pieds et vous voilà projeté(e) contre un mur... blessé(e) !');
    }
    if (detected) {
      addLog(s, 'citizen', T('CL_Thief', { name: '<strong>' + esc(s.me.name) + '</strong>', item: iname(it.k), victim: nm }, '::name:: a été aperçu(e) volant ::item:: à ::victim:: !'));
      st.griefs.push({ victim: target, reason: 0, n: 2 + rnd(s, 3) });
      return ok(T('TheftDetected', { tool: iname(it.k), name: nm }, 'Le larcin que vous venez de commettre *a été repéré* ! Les citoyens sont avertis que vous avez volé ::tool:: à ::name::.') + extra);
    }
    return ok(T('TheftUnseen', { tool: iname(it.k), name: nm }, 'Vous avez volé ::tool:: à ::name:: *sans que quiconque s\'en aperçoive*. Vous êtes vraiment habile...') + extra);
  };
  // vol à la banque, la nuit, en Régions éloignées (Map.canRobBank)
  A.robBank = function (s, k) {
    if (!far(s) || s.time < NIGHT) return no('On ne peut voler la banque que la nuit, dans les Régions éloignées.');
    if (s.me.banned) return no(T('BanForbidden', null, 'Impossible de faire cela alors que vous avez été *banni(e) de la communauté* !'));
    var base = k.replace('!', '');
    if (!s.town.bank[k]) return no('Il n\'y en a plus.');
    if (!_.canCarry(s, base)) return no('Votre sac est plein.');
    _.bankTake(s, k); s.me.bag.push(k !== base ? { k: base, br: 1 } : { k: base });
    if (rnd(s, 100) < NIGHT_BANK_CHANCE) {
      addLog(s, 'bank_out', T('CL_TakeInventoryByNight', { item: iname(base) }, 'Quelqu\'un a pris ::item:: dans les coffres de la Banque mais il (ou elle) n\'a pu être identifié(e).'));
      return ok(T('RobFromCity', { tool: iname(base) }, 'Vous venez de *voler* ::tool:: dans la Banque ! Votre nom n\'apparait donc pas dans le Registre...'));
    }
    addLog(s, 'bank_out', T('CL_BankRobFailed', { name: '<strong>' + esc(s.me.name) + '</strong>', item: iname(base) }, '::name:: a tenté de *voler* ::item:: dans la Banque mais a été *parfaitement incapable de faire preuve de discrétion* !!'));
    S(s).griefs.push({ victim: null, reason: 0, n: 2 + rnd(s, 3) });
    return ok(T('RobFromCityFailed', { tool: iname(base) }, 'Votre tentative de vol a échoué ! *Vous avez été repéré(e) !*'));
  };
  A.electVote = function (s, role, target) {
    var st = S(s);
    if (!ROLES[role] || !st.flags[role]) return no('Il n\'y a pas d\'élection en cours pour ce rôle.');
    if (s.me.out) return no('Il faut être en ville.');
    if (st.votes[role] != null) return no(T('electionVoteUnique', { role: '<strong>' + ROLES[role] + '</strong>' }, 'Vous avez déjà voté pour le rôle de *::role::*.'));
    var t = who(s, target);
    if (!t || !t.alive) return no('Ce citoyen n\'est plus en vie.');
    st.votes[role] = target;
    var nm = target === ME ? T('TheCrow', null, 'Le Corbeau') : esc(t.name); // voter pour soi-même ne compte pas
    return ok(T('electionVoteConfirmed', { user: nm, role: ROLES[role] }, 'Votre vote pour *::user::* pour le rôle de *::role::* a bien été pris en compte.'));
  };

  // ------------------------------------------------------------------ interdits des bannis (BanForbidden)
  var BAN_ACTIONS = { withdraw: 1, door: 1, knockHard: 1, vote: 1, robBank: 1, electVote: 1 };
  H.on('beforeAction', function (s, name) {
    if (!s.me.banned) return;
    var forb = T('BanForbidden', null, 'Impossible de faire cela alors que vous avez été *banni(e) de la communauté* !');
    if (BAN_ACTIONS[name]) return no(forb);
    if (name === 'takeWater' && s.me.wellTaken >= 1) return no(forb + ' Le puits reste ouvert, mais seulement pour la ration quotidienne.');
  });

  // suivi de ce que fait le joueur (distinctions, griefs des citoyens)
  var before = null;
  function kills(s) { var n = 0; s.map.z.forEach(function (z) { n += z.kills; }); return n; }
  H.on('beforeAction', function (s, name, args) {
    before = { pa: s.me.pa + (s.me.techPA || 0), kills: kills(s), home: s.me.home, item: null, wounded: s.me.wounded };
    if (name === 'use') { var l = args[0] === 'chest' ? s.me.chest : s.me.bag, it = l[args[1]]; before.item = it && ITEM[it.k] ? ITEM[it.k].action : null; }
    if (name === 'withdraw') before.bankWater = args[0] === 'water';
  });
  H.on('afterAction', function (s, name, args, res) {
    if (!before || !res || !res.ok) return;
    var st = S(s), k = kills(s) - before.kills;
    if (k > 0) { gain(s, 'r_killz', k); if (name === 'wrestle') gain(s, 'r_wrestl', k); }
    if (name === 'build') {
      var pa = before.pa - s.me.pa - (s.me.techPA || 0);
      if (pa > 0) {
        gain(s, 'r_buildr', pa); st.worked = true;
        // Bureau des esclavagistes : les bannis travaillent 50 % plus vite (CityActions, hasSlaveryOffice)
        var key2 = args[0];
        if (s.me.banned && s.town.built.slaveryOffice && s.town.progress[key2] != null) s.town.progress[key2] += Math.floor(pa * 0.5);
      }
    }
    if (name === 'homeUp' && s.me.home > before.home) gain(s, 'r_homeup');
    if (name === 'refine') gain(s, 'r_refine');
    if (name === 'use' && (before.item === 'useDrug' || before.item === 'randomDrug')) gain(s, 'r_drug');
    if (name === 'use' && before.item === 'alcohol') gain(s, 'r_alcool');
    if (name === 'deposit' || name === 'pourWater') st.worked = true;
    if (name === 'goOut') st.worked = true;
    if (name === 'withdraw' && before.bankWater) st.bankWater = (st.bankWater || 0) + 1;
  });

  // ------------------------------------------------------------------ la vie sociale des citoyens simulés
  H.on('newGame', function (s) { S(s); planDay(s); });
  function randomCitizen(s, filter) {
    var l = []; s.citizens.forEach(function (c, i) { if (c.alive && !c.banned && filter(c, i)) l.push(i); });
    return l.length ? pick(s, l) : null;
  }
  H.on('citizensDay', function (s, news) {
    var st = S(s);
    s.citizens.forEach(function (c) { initCitizen(s, c); });
    // les citoyens peu scrupuleux pillent la banque ; un sur deux se fait repérer
    s.citizens.forEach(function (c, i) {
      if (!c.alive || !c.thief || rnd(s, 100) >= 30) return;
      var keys = Object.keys(s.town.bank).filter(function (k) { return !H.hasType(k.replace('!', ''), 'Rsc'); });
      if (!keys.length) return;
      var k = pick(s, keys); _.bankTake(s, k); c.chest.push({ k: k.replace('!', '') });
      if (rnd(s, 100) < 50) {
        var line = T('CL_Thief', { name: '<strong>' + esc(c.name) + '</strong>', item: iname(k.replace('!', '')), victim: 'la banque' }, '::name:: a été aperçu(e) volant ::item:: à ::victim:: !');
        addLog(s, 'citizen', line); news.push(line);
        var n = 2 + rnd(s, 4);
        for (var j = 0; j < n && c.alive; j++) { var f = randomCitizen(s, function (x, xi) { return xi !== i; }); if (f != null) addComplaint(s, f, i, REASONS[pick(s, [0, 10])], news); }
      }
    });
    // vos vols repérés : la victime et des témoins portent plainte, sur quelques jours
    st.griefs = st.griefs.filter(function (g) {
      if (!s.me.alive) return false;
      if (g.victim != null && s.citizens[g.victim] && s.citizens[g.victim].alive && !g.victimDone) { g.victimDone = true; addComplaint(s, g.victim, ME, REASONS[g.reason], news); }
      var today = 1 + rnd(s, 2);
      for (var j = 0; j < today && g.n > 0 && s.me.alive; j++) {
        g.n--;
        if (rnd(s, 100) < 65) { var f = randomCitizen(s, function () { return true; }); if (f != null) addComplaint(s, f, ME, REASONS[pick(s, [0, 6, 10])], news); }
      }
      return g.n > 0;
    });
    // eau prise à la banque en plus de la ration, ou citoyen qui ne fait rien pour la ville
    if (s.me.alive && (st.bankWater || 0) >= 2 && rnd(s, 100) < 50) { var f1 = randomCitizen(s, function () { return true; }); if (f1 != null) addComplaint(s, f1, ME, REASONS[1], news); }
    if (s.me.alive && !st.worked && s.day > 3) {
      st.idle = (st.idle || 0) + 1;
      if (st.idle >= 2 && rnd(s, 100) < 25) { var f2 = randomCitizen(s, function () { return true; }); if (f2 != null) addComplaint(s, f2, ME, REASONS[pick(s, [5, 8])], news); }
    } else st.idle = 0;
    if (s.me.alive && s.me.banned && !s.me.out) news.push('Banni(e), vous dormez à l\'écart des autres citoyens. Personne ne vous adresse la parole.');
    // les explorateurs garnissent parfois leur coffre
    s.citizens.forEach(function (c) { if (c.alive && c.away && rnd(s, 100) < 30 && c.chest.length < 6) c.chest.push({ k: randomFind(s) }); });
  });

  // ------------------------------------------------------------------ après l'attaque : rôles, élections, chaos
  function holder(s, role) {
    if (s.me.alive && s.me[role]) return ME;
    for (var i = 0; i < s.citizens.length; i++) if (s.citizens[i].alive && s.citizens[i][role]) return i;
    return null;
  }
  function elect(s, role, news) {
    var st = S(s), votes = {}, alive = [];
    s.citizens.forEach(function (c, i) { if (c.alive) alive.push(i); });
    if (s.me.alive) alive.push(ME);
    if (!alive.length) return;
    // votes exprimés : le vôtre, et ceux des citoyens qui votent (les héros attirent les voix)
    var mine = st.votes[role];
    if (mine != null && mine !== ME && who(s, mine).alive) votes[mine] = 1;
    var pool = alive.filter(function (i) { return i !== ME && !who(s, i).out; });
    s.citizens.forEach(function (c) {
      if (!c.alive || c.banned || rnd(s, 100) >= 30 || !pool.length) return;
      var w = pool.map(function (i) { var x = who(s, i); return { key: i, p: (x.banned ? 0 : 1) + (x.job !== 'basic' ? 3 : 0) + Math.floor((x.gear || 0) / 10) + (x.home || 0) }; })
        .filter(function (x) { return x.p > 0; });
      if (w.length) { var v = _.weighted(s, w); votes[v] = (votes[v] || 0) + 1; }
    });
    var cand = Object.keys(votes).map(Number);
    // candidats complétés jusqu'à six parmi les citoyens présents (vous compris), puis répartition des abstentions
    var others = alive.filter(function (i) { return cand.indexOf(i) < 0 && !who(s, i).guide && !who(s, i).shaman && !who(s, i).banned && !(i === ME && s.me.out); });
    _.shuffle(s, others);
    while (cand.length < 6 && others.length) { var o = others.pop(); cand.push(o); votes[o] = 0; }
    if (!cand.length) return;
    var sum = 0; cand.forEach(function (i) { sum += votes[i]; });
    for (var m = sum; m < alive.length; m++) { var r = pick(s, cand); votes[r]++; }
    cand.sort(function (a, b) { return votes[b] - votes[a]; });
    var e = cand[0];
    who(s, e)[role] = true;
    if (role === 'shaman' && e === ME) s.me.shamanPA = 5;
    st.flags[role] = false; delete st.votes[role];
    var nm = e === ME ? 'vous' : '<strong>' + esc(nameOf(s, e)) + '</strong>';
    var runner = cand[1] != null ? ' devant ' + esc(nameOf(s, cand[1])) + ' (' + votes[cand[1]] + ' voix)' : '';
    var line = 'Le conseil de la ville s\'est réuni : ' + nm + ' ' + (e === ME ? 'êtes élu(e)' : 'est élu(e)') + ' <strong>' + ROLES[role] + '</strong> avec ' + votes[e] + ' voix' + runner + '.';
    news.push(line); addLog(s, 'citizen', line);
  }
  H.on('afterAttack', function (s, news, info) {
    var st = S(s);
    ['guide', 'shaman'].forEach(function (role) {
      if (holder(s, role) != null) return;
      if (!st.flags[role]) {
        st.flags[role] = true;
        news.push(s.day > 2 ? 'La ville a perdu son ' + (role === 'guide' ? 'guide de l\'Outre-Monde' : 'chaman') + '. Le conseil désignera son successeur la nuit prochaine : votez dans l\'onglet Citoyens.' :
          'La ville n\'a pas encore de ' + (role === 'guide' ? 'guide de l\'Outre-Monde' : 'chaman') + '. Le conseil l\'élira la nuit prochaine : votez dans l\'onglet Citoyens.');
      } else elect(s, role, news);
    });
    // chaos : trop peu de survivants, les lois n'ont plus cours
    if (!s.town.chaos && s.day - 1 > BEGIN_PERIOD && alivePeople(s) <= H.reduce('chaosLimit', CHAOS_LIMIT, s) && alivePeople(s) > 0) {
      s.town.chaos = true;
      unbanAll(s);
      news.push(T('Chaos', null, 'La ville a sombré dans le *chaos* le plus total... Vu le faible nombre de survivants, *les lois n\'ont plus cours* en ville.'));
    }
    // distinctions de la nuit
    if (s.me.alive && s.me.watch) gain(s, 'r_guard');
    if (!s.me.alive && s.me.cause) {
      if (info && info.deads && info.deads.indexOf(s.me) >= 0) gain(s, 'r_dcity');
      else if (/Outre-Monde|portes/.test(s.me.cause)) gain(s, 'r_doutsd');
      else if (/shydrat/i.test(s.me.cause)) gain(s, 'r_dwater');
      if (!s.citizens.some(function (c) { return c.alive; })) gain(s, 'r_surlst');
    }
  });
  H.on('newDay', function (s, news) {
    var st = S(s);
    st.today = 0; st.stolen = false; st.worked = false; st.bankWater = 0;
    if (s.me.alive) {
      if (JOB_PICTO[s.me.job]) gain(s, JOB_PICTO[s.me.job]);
      if (s.me.guide) gain(s, 'r_guide');
      if (s.me.shaman) gain(s, 'r_jsham');
    }
    planDay(s, news);
  });
  H.on('finishBuilding', function (s, b) {
    if (b.key === 'altar') { unbanAll(s, 'altar'); addLog(s, 'citizen', 'L\'Autel de la rédemption est dressé : les bannis sont pardonnés et toutes les plaintes sont effacées.'); }
  });
  // le guide de l'Outre-Monde compte les citoyens de sa zone dans son contrôle (lui-même, en solo)
  H.on('control', function (c, s) { if (s.me.guide && s.me.out) return c + 1; });

  // ------------------------------------------------------------------ interface
  var sel = null, thief = false;
  function jobName(k) { var j = D.jobs.filter(function (x) { return x.key === k; })[0]; return j ? j.name : k; }
  function badges(s, c) {
    return (c.banned ? ' <img class="ic" src="img/icons/small_ban.gif" alt="" title="Banni(e)">' : '') +
      (c.guide ? ' <img class="ic" src="img/pictos/r_guide.gif" alt="" title="Guide de l\'Outre-Monde">' : '') +
      (c.shaman ? ' <img class="ic" src="img/icons/shaman.gif" alt="" title="Chaman">' : '');
  }
  function citizenRow(s, c, i) {
    var n = complaintsOn(s, i), away = i !== ME && isAway(s, c);
    return '<button class="cit' + (c.alive ? '' : ' dead') + (sel === i ? ' on' : '') + '" data-cit="' + i + '" title="' + esc(c.alive ? jobName(c.job) + (away ? ', dans l\'Outre-Monde' : '') : (c.cause || '') + ' (jour ' + c.day + ')') + '">' +
      '<img class="ic" src="img/' + (c.alive ? 'job/' + c.job : 'icons/death') + '.gif" alt=""> ' + esc(c.name) + (i === ME ? ' (vous)' : '') + badges(s, c) +
      (away ? ' <span class="small">dehors</span>' : '') + (n && c.alive ? ' <span class="cpl" title="Plaintes">' + n + '</span>' : '') + '</button>';
  }
  // un autre joueur (partie en ligne) : sa fiche vient de js/multi-social.js (dons, vol, plaintes entre joueurs)
  var selPv = null;
  function playerRow(s, p) {
    var away = p.alive && p.out;
    return '<button class="cit' + (p.alive ? '' : ' dead') + (selPv === p.id ? ' on' : '') + '" data-pv="' + esc(p.id) + '" title="' + esc(p.alive ? 'Joueur · ' + jobName(p.job) + (away ? ', dans l\'Outre-Monde' : '') : (p.cause || '')) + '">' +
      '<img class="ic" src="img/' + (p.alive ? 'job/' + p.job : 'icons/death') + '.gif" alt=""> ' + esc(p.name) + ' <span class="small">joueur' + (p.ai && p.alive ? ' · IA' : '') + '</span>' +
      (p.banned ? ' <img class="ic" src="img/icons/small_ban.gif" alt="" title="Banni(e)">' : '') + (away ? ' <span class="small">dehors</span>' : '') + '</button>';
  }
  function electionBox(s, api) {
    var st = S(s), h = '';
    ['guide', 'shaman'].forEach(function (role) {
      var hd = holder(s, role);
      if (hd != null) { h += '<p>' + (role === 'guide' ? '<img class="ic" src="img/pictos/r_guide.gif" alt="">' : '<img class="ic" src="img/icons/shaman.gif" alt="">') + ' ' + ROLES[role] + ' : <strong>' + esc(hd === ME ? 'vous' : nameOf(s, hd)) + '</strong></p>'; return; }
      if (!st.flags[role]) return;
      var v = st.votes[role];
      h += '<p><strong>Élection ' + ROLE_OF[role] + '</strong> : le conseil votera cette nuit. ' +
        (v != null ? 'Vous avez voté pour <strong>' + esc(v === ME ? 'Le Corbeau' : nameOf(s, v)) + '</strong>.' : (s.me.banned ? 'Banni(e), vous ne pouvez pas voter.' : 'Choisissez un citoyen dans la liste, puis « Voter ».')) + '</p>';
    });
    return h ? '<div class="box"><h2>Conseil de la ville</h2>' + h + (s.town.chaos ? '<p class="small">' + T('Chaos', null, 'La ville a sombré dans le chaos.') + '</p>' : '') + '</div>' : '';
  }
  function card(s, i, api) {
    var c = who(s, i), st = S(s); if (!c) return '';
    var n = complaintsOn(s, i), mine = (st.complaints[key(i)] || []).some(function (x) { return x.from === ME; });
    var h = '<div class="box"><h2>' + esc(c.name) + (i === ME ? ' (vous)' : '') + badges(s, c) + '</h2>';
    h += '<p>' + (c.alive ? jobName(c.job) + ', ' + esc(D.home[c.home] ? D.home[c.home].name : '') + '. ' : esc(c.cause || 'Mort(e)') + ' (jour ' + c.day + '). ') +
      (c.banned ? '<strong>Banni(e) de la communauté.</strong> ' : '') +
      (i !== ME && c.alive ? (isAway(s, c) ? 'Parti(e) dans l\'Outre-Monde, retour vers ' + H.clock(c.back) + '. ' : 'Chez lui (ou elle), en ville. ') : '') + '</p>';
    if (c.alive) h += '<p>Plaintes contre ' + (i === ME ? 'vous' : 'ce citoyen') + ' : <strong>' + n + '</strong> / ' + (c.banned ? MIN_COMPLAINTS_BANNED + ' (pendaison ou cage, si la ville en a)' : MIN_COMPLAINTS + ' (bannissement' + (s.town.built.hanger ? ', ou pendaison : la ville a une potence' : s.town.built.meatCage ? ', ou cage à viande' : '') + ')') + '.</p>';
    if (i === ME) {
      var l = st.complaints[key(ME)] || [];
      if (l.length) h += '<p class="small">Motifs : ' + l.map(function (x) { return '« ' + esc(x.reason) + ' »'; }).join(', ') + '.</p>';
      h += '<p class="small">Les plaintes sont anonymes. Un vol repéré, de l\'eau prise en trop ou une ville qui vous voit ne rien faire peuvent vous en attirer.</p>';
    } else if (c.alive) {
      if (mine) h += '<button class="alt" data-act="uncomplain" data-args="[' + i + ']">Retirer ma plainte</button>';
      else h += '<div class="row"><select id="cplReason" aria-label="Motif de la plainte">' + REASONS.map(function (r, j) { return '<option value="' + j + '">' + esc(r) + '</option>'; }).join('') + '</select>' +
        '<button data-complain="' + i + '">Porter plainte</button></div><p class="small">' + st.today + '/' + MAX_COMPLAINTS_DAY + ' plaintes aujourd\'hui.</p>';
    }
    if (i !== ME) {
      ['guide', 'shaman'].forEach(function (role) {
        if (st.flags[role] && st.votes[role] == null && c.alive && !s.me.banned) h += ' <button class="alt" data-act="electVote" data-args=\'["' + role + '",' + i + ']\'>Voter pour ' + (role === 'guide' ? 'le guide' : 'le chaman') + '</button>';
      });
      initCitizen(s, c);
      var canSteal = !c.alive || (isAway(s, c) && !homeProtected(s, c));
      h += '<h3>Coffre</h3>' + (c.chest.filter(function (x) { return !H.hasType(x.k, 'Hidden'); }).length ? '<div class="slots">' + c.chest.map(function (x, j) {
        return H.hasType(x.k, 'Hidden') ? '' : api.slot(x.k, (thief && canSteal ? 'data-steal="' + i + ':' + j + '"' : 'disabled'), 1, x.br);
      }).join('') + '</div>' : '<p class="small">Rien de visible.</p>');
      if (c.alive) h += homeProtected(s, c) ? '<p class="small"><img class="ic" src="img/icons/lock.gif" alt=""> Maison protégée : impossible d\'y voler.</p>' :
        '<p class="small">' + (isAway(s, c) ? 'La maison est vide...' : 'Le propriétaire est chez lui : impossible de voler.') + '</p>';
      if (canSteal) h += '<button class="' + (thief ? '' : 'alt') + '" data-thief>' + (thief ? 'Ne plus fouiller' : (c.alive ? 'Entrer en douce pour voler (un vol par jour)' : 'Fouiller la maison du défunt')) + '</button>' +
        (thief ? '<p class="small">Cliquez sur un objet pour le prendre.' + (c.alive ? ' Une chance sur deux d\'être repéré(e).' : '') + '</p>' : '');
      (H.ui.citizenCard || []).forEach(function (f) { h += f(s, c, i) || ''; }); // autres modules (soins du chaman...)
    }
    return h + '</div>';
  }
  H.onUI('tabs', function (s) {
    return { id: 'citoyens', label: 'Citoyens', render: function () {
      var api = root.HordesSocialApi, alive = alivePeople(s);
      var h = electionBox(s, api) + '<div class="box"><h2>Citoyens (' + alive + ' en vie)</h2><div class="citizens social">' + citizenRow(s, s.me, ME) +
        others(s).map(function (p) { return playerRow(s, p); }).join('') +
        s.citizens.map(function (c, i) { return citizenRow(s, c, i); }).join('') + '</div><p class="small">Cliquez sur un citoyen pour voir sa maison, porter plainte ou voter.</p></div>';
      var pv = selPv && H.multi && H.multi.player(s, selPv);
      if (pv && H.multi.playerBox) h += H.multi.playerBox(s, pv);
      else if (sel != null) h += card(s, sel, api);
      return h;
    } };
  });
  H.onUI('pills', function (s) {
    var h = '';
    if (s.me.banned) h += '<span class="pill warn" title="Banni(e) de la communauté"><img class="ic" src="img/icons/small_ban.gif" alt="">Banni(e)</span>';
    if (s.me.guide) h += '<span class="pill" title="Guide de l\'Outre-Monde : +1 de contrôle dehors"><img class="ic" src="img/pictos/r_guide.gif" alt="">Guide</span>';
    if (s.me.shaman) h += '<span class="pill" title="Chaman de la ville"><img class="ic" src="img/icons/shaman.gif" alt="">Chaman</span>';
    var n = complaintsOn(s, ME);
    if (n && s.me.alive) h += '<span class="pill' + (n >= MIN_COMPLAINTS - 2 ? ' warn' : '') + '" title="Plaintes contre vous">' + n + ' plainte' + (n > 1 ? 's' : '') + '</span>';
    return h;
  });
  H.onUI('townBank', function (s) {
    if (!far(s)) return '';
    var night = s.time >= NIGHT;
    return '<div class="box"><h2>Vol à la banque</h2><p class="small">Dans les Régions éloignées, à partir de 20h, on peut se servir dans la banque sans signer le registre : ' +
      NIGHT_BANK_CHANCE + ' % de chances de passer inaperçu(e).</p>' + (night ? '<button class="' + (thief ? '' : 'alt') + '" data-thief>' + (thief ? 'Ne plus voler' : 'Voler un objet cette nuit') + '</button>' +
      (thief ? '<p class="small">Cliquez sur un objet de la banque pour le voler.</p>' : '') : '<p class="small">Il fait encore jour.</p>') + '</div>';
  });
  H.onUI('click', function (t, ds, s, run) {
    if (!s) return false;
    if (ds.pv != null) { selPv = ds.pv; sel = null; thief = false; if (H.app) H.app.render(); return true; }
    if (ds.cit != null) { sel = +ds.cit; selPv = null; thief = false; run('noop'); return true; }
    if (ds.thief != null) { thief = !thief; run('noop'); return true; }
    if (ds.complain != null) { var r = document.getElementById('cplReason'); run('complain', +ds.complain, r ? +r.value : -1); return true; }
    if (ds.steal) { var p = ds.steal.split(':'); run('steal', +p[0], +p[1]); return true; }
    if (ds.bank && thief && far(s) && s.time >= NIGHT) { run('robBank', ds.bank); return true; }
    if (ds.tab) { thief = false; if (ds.tab !== 'citoyens') sel = null; }
    return false;
  });
  // action vide : rafraîchit l'écran sans rien changer (sélection d'un citoyen)
  A.noop = function () { return { ok: true, msg: '', kind: 'ok', silent: true }; };

  function profileBox(p, title) {
    var keys = Object.keys(p.pictos || {}).filter(function (k) { return PICTOS[k] && k !== 'r_ptame' && p.pictos[k] > 0; });
    keys.sort(function (a, b) { return p.pictos[b] - p.pictos[a]; });
    return '<div class="box"><h2>' + title + '</h2><p><img class="ic" src="img/pictos/r_ptame.gif" alt=""> <strong>' + (p.souls || 0) + '</strong> points d\'âme' +
      (p.games != null ? ' · ' + p.games + ' ville' + (p.games > 1 ? 's' : '') + (p.best ? ' · meilleur : jour ' + p.best : '') : '') + '</p>' +
      (keys.length ? '<div class="pictos">' + keys.map(function (k) {
        return '<span class="picto" title="' + esc(PICTOS[k][0] + ' : ' + PICTOS[k][1]) + '"><img src="img/pictos/' + k + '.gif" alt="' + esc(PICTOS[k][0]) + '"><b>' + p.pictos[k] + '</b></span>';
      }).join('') + '</div>' : '<p class="small">Aucune distinction pour le moment. Elles se gagnent en jouant : zombies tués, chantiers, veilles, métier, vols…</p>') +
      '<p class="small">Points d\'âme d\'une ville : 1 + 2 + … + le nombre de jours survécus.</p></div>';
  }
  H.onUI('start', function () { var p = loadProfile(); return p.games ? profileBox(p, 'Votre âme') : ''; });
  H.onUI('over', function (s) {
    commitProfile(s);
    var g = {}; Object.keys(s.gr || {}).forEach(function (k) { g[k] = s.gr[k]; });
    return profileBox({ souls: g.r_ptame || soulPoints(s.score || s.day), pictos: g }, 'Distinctions de cette ville');
  });

  root.HordesSocialApi = { slot: function (k, attrs, n, br) {
    var it = ITEM[k] || { name: k };
    return '<button class="slot' + (br ? ' br' : '') + '" ' + attrs + ' title="' + esc(it.name) + '">' + (it.icon ? '<img src="img/item/' + it.icon + '.gif" alt="' + esc(it.name) + '">' : '<span>?</span>') + '</button>';
  } };
  H.gain = gain; // pour les autres modules : Hordes.gain(s, 'r_xxx', n)
  H.social = { complaintsOn: complaintsOn, homeProtected: homeProtected, isAway: isAway, PICTOS: PICTOS, soulPoints: soulPoints };
})(typeof window !== 'undefined' ? window : globalThis);
