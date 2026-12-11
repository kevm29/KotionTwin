/* La Brute (solo) — interface KotionTwin.
 * Le moteur d'origine (js/moteur.js) décide de tout : stats, choix de niveau, issue des combats.
 * Les SWF d'origine (Ruffle) affichent la brute (perso.swf), sa fiche (inventory.swf) et le combat (client.swf).
 * Sauvegarde dans le localStorage (clé kotiontwin:labrute). */
(function () {
'use strict';
var LB = window.LaBrute, T = window.LaBruteTextes;
var SAVE = 'kotiontwin:labrute';
var RUFFLE = ['../../vendor/ruffle/ruffle.js', 'https://cdn.jsdelivr.net/npm/@ruffle-rs/ruffle@0.7.1/ruffle.js'];
// version des SWF : à changer quand un SWF est modifié, pour que les navigateurs ne gardent pas l'ancien en cache
var SWF_V = '7';
// Manches (demande de Kevin, 11/12) : plus de journée ; jusqu'à 6 manches en réserve, une de plus toutes les 2 minutes.
var MAX_CHARGES = 6, RECHARGE_MS = 2 * 60 * 1000, OPPONENTS = 10, DAY_MS = 24 * 3600 * 1000;
var NAMES = ['Grobill', 'Tatane', 'Mandale', 'Baffeur', 'Kogne', 'Torgnole', 'Bourrin', 'Taloche', 'Marave', 'Gnon',
	'Rouste', 'Pataquès', 'Castagne', 'Ratatouille', 'Bastonneur', 'Cogneur', 'Mornifle', 'Beigne', 'Raclée', 'Trempe',
	'Dérouillée', 'Pêchu', 'Costaud', 'Balèze', 'Molosse', 'Gros-Bras', 'Tartine', 'Pugilat', 'Brutus', 'Calotte',
	'Mâchoire', 'Gourdin', 'Taquet', 'Bourre-Pif', 'Châtaigne', 'Tarte', 'Flanquée', 'Écrabouille', 'Pif-Paf', 'Tabasse'];

var $ = function (id) { return document.getElementById(id); };
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function toast(msg) { var t = $('toast'); t.textContent = msg; t.className = 'on'; clearTimeout(toast.k); toast.k = setTimeout(function () { t.className = ''; }, 2600); }
function rnd(n) { return Math.floor(Math.random() * n); }

// ------------------------------------------------------------------ sauvegarde
var st = load();
// Cadeau (10/12/2026) : un niveau offert à chaque brute déjà créée, pour les choix de niveau perdus en changeant d'onglet
var GIFT = 'niveau-offert-1', giftMsg = '';
if (st.brutes.length && !(st.gifts || []).includes(GIFT)) {
	st.brutes.forEach(function (b) { b.freeLvl = (b.freeLvl || 0) + 1; });
	giftMsg = 'Cadeau : un niveau offert à ' + (st.brutes.length > 1 ? 'chacune de tes brutes' : 'ta brute') + ' ! Choisis ce qu\'elle apprend.';
}
st.gifts = (st.gifts || []).concat((st.gifts || []).includes(GIFT) ? [] : [GIFT]);
// Cadeau n° 2 (10/12/2026, demande de Kevin) : une compétence au choix pour chaque brute déjà créée
var GIFT2 = 'competence-offerte-1';
if (st.brutes.length && !st.gifts.includes(GIFT2)) {
	st.brutes.forEach(function (b) { b.giftPending = (b.giftPending || 0) + 1; });
	giftMsg = 'Cadeau : une compétence offerte à ' + (st.brutes.length > 1 ? 'chacune de tes brutes' : 'ta brute') + ' !';
}
if (!st.gifts.includes(GIFT2)) st.gifts.push(GIFT2);
function load() {
	try { var s = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (s && s.v === 1) return s; } catch (e) { /* rien */ }
	return { v: 1, brutes: [], cur: -1 };
}
function save() { try { localStorage.setItem(SAVE, JSON.stringify(st)); } catch (e) { /* stockage plein */ } }
function cur() { return st.brutes[st.cur] || null; }

// ------------------------------------------------------------------ Ruffle et SWF d'origine
var ruffleP = null;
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
// Rendu de Ruffle : sous Firefox, les brutes (objets avec filtres de lueur) restaient invisibles avec les rendus
// accélérés ; le rendu Canvas les affiche partout. ?rendu=webgpu|wgpu-webgl|webgl|canvas force un rendu (tests).
function renderer() {
	var q = new URLSearchParams(location.search).get('rendu');
	if (q) return q;
	return /firefox/i.test(navigator.userAgent) ? 'canvas' : null;
}
function params(o) { return Object.keys(o).map(function (k) { return k + '=' + encodeURIComponent(o[k]); }).join('&'); }
// Place un SWF d'origine dans el. perso.swf et mini_perso.swf sont retouchés (tools/labrute_palette.py) pour
// se passer de BitmapData.draw : tous les rendus de Ruffle conviennent (WebGPU, WebGL, Canvas).
function swf(el, url, w, h, vars, maxW) {
	el.innerHTML = '';
	// taille d'origine au plus, réduite proportionnellement sur les petits écrans
	el.style.width = '100%'; el.style.maxWidth = (maxW || w) + 'px'; el.style.aspectRatio = w + ' / ' + h;
	return ensureRuffle().then(function () {
		if (!el.isConnected) return;
		// le Ruffle chargé par la page, même si une extension Ruffle (autre version) est installée dans le navigateur
		var R = window.RufflePlayer, src = (R.local && R.local()) || R.newest();
		var p = src.createPlayer();
		p.style.width = '100%'; p.style.height = '100%';
		el.appendChild(p);
		return p.ruffle().load({
			url: url + '?v=' + SWF_V, parameters: params(vars), allowScriptAccess: true, autoplay: 'on', unmuteOverlay: 'hidden',
			splashScreen: false, contextMenu: 'off', logLevel: 'error', preferredRenderer: renderer(),
			letterbox: 'off', wmode: 'transparent', backgroundColor: null
		});
	}).catch(function () { el.innerHTML = '<p class="small">Ruffle (lecteur Flash) ne s\'est pas chargé.</p>'; });
}
// Apparence : 16 nombres (0 = silhouette et palette, 1-10 = parties du corps, 11-15 = couleurs), lus modulo par les SWF
function skinStr(skin) { return skin.join(';'); }
function skinChk(skin) { var t = 1; for (var i = 0; i < skin.length; i++) t = ((t * 11) ^ skin[i]) % 0x1FFFFF; return String(t); }
// Le client de combat remplace la case 1 (armure) par le niveau d'armure de la brute (Fighter.hx) :
// le portrait fait de même, sinon la brute n'a pas la même tenue en combat.
function withArmor(skin, armor) { var s = fixSkin(skin); s[1] = armor || 0; return s; }
// Case 0 = sexe. Le portrait prend la silhouette n° (case 0 modulo 3), la 3e étant vide (brute invisible) ;
// le combat prend (case 0 modulo 2). On ramène la case 0 à 0 (homme) ou 1 (femme) pour que les deux s'accordent,
// en gardant le sexe que montrait le portrait des brutes déjà créées.
function fixSkin(skin) { var s = skin.slice(), g = s[0] % 3; s[0] = g === 2 ? s[0] % 2 : g; return s; }
function oppArmor(o) { return LB.Gladiator.create(o.id, o.lvl, o.bits || null, o.name).armorLevel; }
function portrait(el, skin, opt) {
	opt = opt || {};
	skin = opt.armor != null ? withArmor(skin, opt.armor) : fixSkin(skin);
	// sans flip=1, perso.swf dessine la brute hors de sa scène de 49 px de large : on la retourne toujours
	var v = { data: skinStr(skin), chk: skinChk(skin), flip: '1' };
	if (opt.head) v.head = '1';
	return swf(el, 'swf/perso.swf', opt.w || 200, opt.h || 280, v);
}
function randomSkin(r, keep) {
	var s = [];
	for (var i = 0; i < 16; i++) s.push(r ? r.random(100) : rnd(100));
	s[0] = keep ? keep[0] : s[0] % 2;
	return s;
}

// ------------------------------------------------------------------ règles autour du moteur
function gl(b) { return LB.Gladiator.create(b.id, b.lvl, b.bits, b.name); }
function xpNeeded(lvl) { return Math.floor(1.2 * lvl + 3); }
// passage de niveau en attente : assez d'expérience, ou niveau offert (cadeau)
function levelPending(b) { return (b.freeLvl || 0) > 0 || b.xp >= xpNeeded(b.lvl); }
function giftPending(b) { return (b.giftPending || 0) > 0; }
// Compétences offertes : indices dans BONUS_WEIGHTS, ajoutés par le moteur après les niveaux (Gladiator.GIFTS,
// même retouche dans client.swf et inventory.swf). Un combat garde les cadeaux qu'avait la brute ce jour-là (f.me.gift).
// Même principe pour les choix pris dans la 2e paire d'un niveau (b.alt, 1 bit par niveau) et les armes au placard (b.off).
function syncGifts() {
	LB.Gladiator.GIFTS = {}; LB.Gladiator.ALTS = {}; LB.Gladiator.OFFS = {};
	st.brutes.forEach(function (b) {
		if (b.gift && b.gift.length) LB.Gladiator.GIFTS[b.id] = b.gift.slice();
		if (b.alt && b.alt.length) LB.Gladiator.ALTS[b.id] = b.alt.slice();
		if (b.off && b.off.length) LB.Gladiator.OFFS[b.id] = b.off.slice();
	});
}
function opt(a) { return a && a.length ? a : null; }
function giftChoices(b) {
	var g = gl(b), pool = [];
	g.bonusWeight.forEach(function (o) {
		var i = LB.BONUS_WEIGHTS.findIndex(function (x) { return x[0] === o.id; });
		if (o.w > 0 && o.id.charAt(0) !== 'T' && g.bonus.indexOf(o.id) < 0 && i >= 0) pool.push({ i: i, w: o.w });
	});
	var r = new LB.Rand(0); r.initSeed((b.id + 7919 * ((b.gift || []).length + 1)) & 0x3FFFFFFF);
	var out = [];
	while (out.length < 3 && pool.length) {
		var tot = pool.reduce(function (a, o) { return a + o.w; }, 0), k = r.random(tot), j = 0;
		while (k >= pool[j].w) { k -= pool[j].w; j++; }
		out.push(pool[j].i); pool.splice(j, 1);
	}
	return out;
}
function talent(g) { for (var i = 0; i < g.bonus.length; i++) if (g.bonus[i].charAt(0) === 'T') return g.bonus[i].slice(2); return null; }
function maxFights(b) { return MAX_CHARGES + (talent(gl(b)) === 'HYPERACTIVE' ? 1 : 0); }
// réserve de manches : b.charges, et b.chargeAt = début de la recharge en cours
function fightsLeft(b) {
	var max = maxFights(b), now = Date.now();
	if (b.charges == null) {
		// anciennes sauvegardes (combats par jour) : on reprend ce qui restait aujourd'hui
		b.charges = b.day === today() ? Math.max(0, max - (b.used || 0)) : max;
		b.chargeAt = now;
	}
	if (b.charges >= max) { b.charges = Math.min(b.charges, max); b.chargeAt = now; return b.charges; }
	var n = Math.floor((now - b.chargeAt) / RECHARGE_MS);
	if (n > 0) { b.charges = Math.min(max, b.charges + n); b.chargeAt += n * RECHARGE_MS; if (b.charges >= max) b.chargeAt = now; }
	return b.charges;
}
function useCharge(b) { var full = fightsLeft(b) >= maxFights(b); b.charges--; if (full) b.chargeAt = Date.now(); }
// temps avant la prochaine manche, en ms (0 si la réserve est pleine)
function nextCharge(b) { return fightsLeft(b) >= maxFights(b) ? 0 : RECHARGE_MS - (Date.now() - b.chargeAt); }
function mmss(ms) { var t = Math.ceil(ms / 1000); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
function manches(n) { return n + ' manche' + (n > 1 ? 's' : ''); }
// compte à rebours : rafraîchit le texte, et l'écran quand une manche arrive
var tick = null;
function startTick(el, b, onGain) {
	clearInterval(tick);
	var have = fightsLeft(b);
	tick = setInterval(function () {
		if (!document.body.contains(el)) { clearInterval(tick); return; }
		var n = fightsLeft(b);
		if (n !== have) { save(); clearInterval(tick); onGain(); return; }
		var ms = nextCharge(b);
		el.textContent = ms ? 'Prochaine manche dans ' + mmss(ms) : '';
	}, 1000);
}
function talentActive(b, t) { return b.talents && b.talents[t] && b.talents[t] > Date.now(); }

function bonusName(id) {
	var k = id.charAt(0), n = id.slice(2);
	if (k === 'P') return T.PERMANENTS[LB.PERMANENTS.indexOf(n)];
	if (k === 'S') return T.SUPERS[LB.SUPERS_N.indexOf(n)];
	if (k === 'T') return T.TALENTS[LB.TALENTS.indexOf(n)];
	if (k === 'W') return cap(T.WEAPONS[LB.WEAPONS_N.indexOf(n)]);
	if (k === 'F') return { DOG_0: 'Chien', DOG_1: 'Chien', DOG_2: 'Chien', PANTHER: 'Panthère', BEAR: 'Ours' }[n];
	return id;
}
function bonusDesc(id) {
	var k = id.charAt(0), n = id.slice(2), i = -1;
	if (k === 'P') i = LB.PERMANENTS.indexOf(n);
	if (k === 'S') i = LB.PERMANENTS.length + LB.SUPERS_N.indexOf(n);
	if (k === 'T') i = LB.PERMANENTS.length + LB.SUPERS_N.length + LB.TALENTS.indexOf(n);
	if (i >= 0) return { txt: T.DESCRIPTIONS[i], tech: T.DESCADVANCED[i] };
	if (k === 'W') {
		var w = LB.WEAPONS[LB.WEAPONS_N.indexOf(n)];
		return { txt: 'Une nouvelle arme pour ta brute.', tech: 'Dégâts ' + w.deg + (w.type === 0 ? ', arme de lancer' : '') };
	}
	if (k === 'F') return { txt: 'Un fidèle compagnon qui se bat à tes côtés.', tech: n === 'BEAR' ? 'Endurance -8' : n === 'PANTHER' ? 'Endurance -6' : 'Endurance -2' };
	return { txt: '', tech: '' };
}
var TIPS = {
	vie: 'Points de vie au début de chaque combat : 50 + 6 × (endurance + niveau ÷ 4). Quand ils tombent à 0, la brute perd.',
	force: 'Force : augmente les dégâts de chaque coup, surtout avec les armes lourdes, ainsi que les dégâts des armes lancées.',
	agi: 'Agilité : aide à esquiver (l\'écart d\'agilité avec l\'adversaire compte jusqu\'à 40 % d\'esquive en plus ou en moins), à enchaîner les coups (combos) et augmente les dégâts des armes lancées.',
	rapi: 'Rapidité : la brute agit plus souvent. Avec 2 de rapidité elle attend 1,5 fois plus longtemps entre deux actions qu\'avec 10, et 2 fois plus qu\'avec 20.',
	endu: 'Endurance : chaque point donne 6 points de vie en plus au début des combats. Elle n\'a pas d\'autre effet.'
};
var CARAC_TIP = [TIPS.force, TIPS.agi, TIPS.rapi, TIPS.endu];
function choiceHtml(c) {
	if (c.bonus) {
		var d = bonusDesc(c.bonus);
		return '<b>' + esc(bonusName(c.bonus)) + '</b><span>' + esc(d.txt) + '</span><em>' + esc(d.tech) + '</em>';
	}
	if (c.c1 == null) return '<b>' + esc(T.CARACS[c.c0]) + ' +3</b><span>Ta brute devient plus ' + ['forte', 'agile', 'rapide', 'endurante'][c.c0] + '.</span><em>' + esc(CARAC_TIP[c.c0]) + '</em>';
	return '<b>' + esc(T.CARACS[c.c0]) + ' +2, ' + esc(T.CARACS[c.c1]) + ' +1</b><span>Un peu de tout, ça ne fait pas de mal.</span><em>' + esc(CARAC_TIP[c.c0]) + ' ' + esc(CARAC_TIP[c.c1]) + '</em>';
}

function makeOpponents(b) {
	var r = new LB.Rand(0); r.initSeed((b.id ^ Date.now()) & 0x3FFFFFFF);
	var list = [];
	for (var i = 0; i < OPPONENTS; i++) {
		var lvl = b.lvl; // même niveau que ta brute
		var id = 1 + r.random(999999999);
		var name; do { name = NAMES[r.random(NAMES.length)]; } while (list.some(function (o) { return o.name === name; }));
		list.push({ id: id, name: name, lvl: lvl, skin: randomSkin(r), bits: null });
	}
	return list;
}

// ------------------------------------------------------------------ écrans
var screen = $('screen');
function nav() {
	var b = cur();
	var h = '';
	st.brutes.forEach(function (x, i) {
		h += '<button class="tab' + (i === st.cur ? ' on' : '') + '" data-go="cell" data-i="' + i + '">' + esc(x.name) + ' <small>niv. ' + x.lvl + '</small>' + (levelPending(x) || giftPending(x) ? ' <span class="up" title="Choix à faire">★</span>' : '') + '</button>';
	});
	h += '<button class="tab new" data-go="create">+ Nouvelle brute</button>';
	$('nav').innerHTML = b || st.brutes.length ? h : '';
}

function show(name, arg) {
	window.scrollTo(0, 0);
	if ($('armeTip')) $('armeTip').hidden = true;
	// un passage de niveau en attente reste à faire : il repasse avant la cellule et l'arène (ex. après un changement d'onglet)
	if ((name === 'cell' || name === 'arena') && cur() && levelPending(cur())) name = 'levelup';
	if ((name === 'cell' || name === 'arena') && cur() && giftPending(cur())) name = 'gift';
	nav();
	({ create: create, cell: cell, arena: arena, fight: fight, levelup: levelup, gift: gift, history: history })[name](arg);
}

// --- création
function create() {
	var skin = randomSkin();
	screen.innerHTML =
		'<section class="panel create"><h1>Crée ta brute</h1>' +
		'<div class="create-row"><div class="frame"><div id="pv" class="swf"></div></div>' +
		'<div class="create-form"><label>Nom de ta brute<input id="nm" maxlength="16" autocomplete="off" placeholder="Choisis un nom"></label>' +
		'<div class="btns"><button class="btn" id="look">Changer l\'apparence</button><button class="btn" id="col">Changer les couleurs</button>' +
		'<button class="btn" id="sex">Homme / femme</button></div>' +
		'<p class="small">Le nom ne compte pas : tout le destin de ta brute (caractéristiques, armes, compétences, animaux) est tiré au sort à sa naissance, comme dans le jeu d\'origine.</p>' +
		'<button class="btn big" id="go">Créer ma brute</button></div></div></section>';
	function redraw() { portrait($('pv'), skin, { armor: 0 }); }
	redraw();
	skin[1] = 0;
	$('look').onclick = function () { for (var i = 2; i <= 10; i++) skin[i] = rnd(100); redraw(); };
	$('col').onclick = function () { for (var i = 11; i <= 15; i++) skin[i] = rnd(100); redraw(); };
	$('sex').onclick = function () { skin = fixSkin(skin); skin[0] = 1 - skin[0]; redraw(); };
	$('go').onclick = function () {
		var name = $('nm').value.trim();
		if (!name) { toast('Il faut un nom à ta brute.'); $('nm').focus(); return; }
		if (st.brutes.some(function (x) { return x.name.toLowerCase() === name.toLowerCase(); })) { toast('Tu as déjà une brute de ce nom.'); return; }
		var b = { id: 1 + rnd(999999999), name: name, skin: skin, lvl: 1, xp: 0, bits: [0], win: 0, lose: 0, charges: MAX_CHARGES, chargeAt: Date.now(), log: [], talents: {}, born: Date.now() };
		st.brutes.push(b); st.cur = st.brutes.length - 1; save();
		show('cell');
	};
}

// --- cellule
// --- armes : détail (moteur d'origine, Data.hx) et placard
function armeNom(id) { return cap(T.WEAPONS[id]); }
var tipPos = [0, 0];
function placeTip() {
	var t = $('armeTip'); if (!t || t.hidden) return;
	var x = tipPos[0] + 14, y = tipPos[1] + 18, w = t.offsetWidth, h = t.offsetHeight;
	if (x + w > window.innerWidth - 8) x = Math.max(8, tipPos[0] - w - 14);
	if (y + h > window.innerHeight - 8) y = Math.max(8, tipPos[1] - h - 14);
	t.style.left = x + 'px'; t.style.top = y + 'px';
}
function armeHtml(id, b) {
	var w = LB.WEAPONS[id], off = (b.off || []).indexOf(id) >= 0;
	function sg(v, suf) { return (v > 0 ? '+' : '') + v + (suf || ''); }
	var vit = w.tempo <= 60 ? 'très rapide' : w.tempo <= 100 ? 'rapide' : w.tempo <= 130 ? 'normale' : w.tempo <= 170 ? 'lente' : 'très lente';
	var l = ['<b>' + esc(armeNom(id)) + '</b>' + (off ? ' <span class="off">au placard</span>' : '') + ' · ' + (w.type === 0 ? 'arme de jet' : 'arme de corps à corps'),
		'Dégâts <b>' + w.deg + '</b> · Vitesse ' + vit + ' (' + w.tempo + ', mains nues 120)'];
	var x = [];
	if (w.combo) x.push('Combo ' + sg(w.combo, ' %'));
	if (w.rap) x.push('Précision ' + sg(w.rap, ' %'));
	if (w.dod) x.push('Esquive ' + sg(w.dod, ' %'));
	if (w.par) x.push('Parade ' + sg(w.par, ' %'));
	if (w.rip) x.push('Riposte ' + sg(w.rip, ' %'));
	if (w.dis) x.push('Désarmement ' + sg(w.dis, ' %'));
	if (w.per) x.push('Perce la parade ' + sg(w.per, ' %'));
	if (w.zone) x.push('Allonge ' + w.zone);
	if (x.length) l.push(x.join(' · '));
	return l.join('<br>');
}
// survol (ou appui sur mobile) : explication de la caractéristique
function statLine(img, label, v, tip) {
	return '<li class="tip" tabindex="0" data-tip="' + esc(tip) + '" title="' + esc(tip) + '">' + (img ? '<img src="img/' + img + '" alt="">' : '<i class="noimg"></i>') + ' ' + label + ' <b>' + v + '</b></li>';
}
function cell() {
	var b = cur(); if (!b) return show('create');
	var g = gl(b), left = fightsLeft(b), need = xpNeeded(b.lvl);
	var t = talent(g), tl = '';
	if (t && ['COOK', 'SABOTEUR'].indexOf(t) >= 0) { // l'Espion ne sert plus : la fiche des adversaires est toujours visible
		var ti = LB.TALENTS.indexOf(t);
		tl = '<div class="talent"><b>' + esc(T.TALENTS[ti]) + '</b> : ' + esc(T.DESCADVANCED[37 + ti]) + '<br>' +
			(talentActive(b, t) ? '<span class="ok">Actif jusqu\'à ' + new Date(b.talents[t]).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + '.</span>' :
				'<button class="btn small" id="tal"' + (left ? '' : ' disabled') + '>Utiliser (coûte 1 manche)</button>') + '</div>';
	}
	screen.innerHTML =
		'<section class="cell">' +
		'<div class="panel side"><h1>' + esc(b.name) + '</h1>' +
		'<div class="lvl">Niveau <b>' + b.lvl + '</b></div>' +
		'<div class="xp"><div class="xpbar"><i style="width:' + Math.min(100, Math.round(100 * b.xp / need)) + '%"></i></div><small>' + b.xp + ' / ' + need + ' points d\'expérience</small></div>' +
		'<div class="frame"><div id="pv" class="swf"></div></div>' +
		'<ul class="stats">' + statLine('ivie.gif', 'Points de vie', g.getLife(), TIPS.vie) + statLine('', 'Endurance', g.lifeMax, TIPS.endu) +
		statLine('iforc.gif', 'Force', g.force, TIPS.force) + statLine('iagi.gif', 'Agilité', g.agility, TIPS.agi) + statLine('irapi.gif', 'Rapidité', g.speed, TIPS.rapi) + '</ul>' +
		'<p class="small hint">Passe la souris (ou appuie) sur une caractéristique pour voir son effet.</p>' +
		'<p class="small"><img src="img/victory.png" alt=""> ' + b.win + ' victoire' + (b.win > 1 ? 's' : '') + ', ' + b.lose + ' défaite' + (b.lose > 1 ? 's' : '') + '</p>' +
		'</div>' +
		'<div class="panel main">' +
		'<div class="fights"><b>' + left + '</b> / ' + maxFights(b) + ' manches en réserve' +
		'<br><small id="recharge">' + (nextCharge(b) ? 'Prochaine manche dans ' + mmss(nextCharge(b)) : 'Réserve pleine') + '</small></div>' +
		'<button class="btn big" id="fightBtn"' + (left ? '' : ' disabled') + '>Aller à l\'arène</button>' + tl +
		'<div class="btns"><button class="btn" id="histBtn">Historique des combats</button><button class="btn danger" id="delBtn">Libérer cette brute</button></div>' +
		'<div class="inv"><div id="inv" class="swf"></div></div>' +
		'</div></section>';
	portrait($('pv'), b.skin, { armor: g.armorLevel });
	swf($('inv'), 'swf/inventory.swf', 310, 600, { data: HxSerial.serialize({ _l: 'fr', _a: false, _s: b.id, _name: b.name, _level: b.lvl, _bits: { __bytes: b.bits }, _gift: opt(b.gift), _alt: opt(b.alt), _off: opt(b.off) }) });
	$('fightBtn').onclick = function () { show('arena'); };
	$('histBtn').onclick = function () { show('history'); };
	// fiche (inventory.swf retouché) : survol d'une arme = détail, clic = placard (grisée, plus utilisée en combat)
	window.ktArmeSurvol = function (id) {
		var t = $('armeTip');
		if (id < 0) { t.hidden = true; return; }
		t.innerHTML = armeHtml(id, b); t.hidden = false; placeTip();
	};
	// infobulle qui suit le curseur au-dessus de la fiche
	$('inv').addEventListener('mousemove', function (e) { tipPos = [e.clientX, e.clientY]; placeTip(); });
	$('inv').addEventListener('mouseleave', function () { $('armeTip').hidden = true; });
	window.ktArme = function (id) {
		b.off = b.off || [];
		var k = b.off.indexOf(id);
		if (k >= 0) b.off.splice(k, 1); else b.off.push(id);
		syncGifts(); save();
		toast(armeNom(id) + (k >= 0 ? ' ressort du placard.' : ' rangée au placard : elle ne servira plus en combat.'));
		$('armeTip').hidden = true;
		cell();
	};
	startTick($('recharge'), b, cell);
	$('delBtn').onclick = function () {
		if (!confirm('Libérer ' + b.name + ' ? La brute et tout son historique seront effacés.')) return;
		st.brutes.splice(st.cur, 1); st.cur = st.brutes.length ? 0 : -1; save();
		show(st.cur < 0 ? 'create' : 'cell');
	};
	if ($('tal')) $('tal').onclick = function () {
		useCharge(b); b.talents = b.talents || {}; b.talents[t] = Date.now() + DAY_MS; save(); cell();
		toast(T.TALENTS[LB.TALENTS.indexOf(t)] + ' activé pour 24 heures.');
	};
}

// --- arène
function arena() {
	var b = cur(); if (!b) return show('create');
	if (!fightsLeft(b)) return show('cell');
	if (!b.opp) { b.opp = makeOpponents(b); save(); }
	var h = '<section class="panel arena"><h1>L\'arène</h1><p>Choisis ton adversaire (passe la souris sur une brute pour voir sa fiche). Tu as <b>' + manches(fightsLeft(b)) + '</b> en réserve.</p><div class="opps">';
	b.opp.forEach(function (o, i) {
		h += '<button class="opp" data-i="' + i + '"><div class="swf" id="op' + i + '"></div><b>' + esc(o.name) + '</b><span>Niveau ' + o.lvl + '</span></button>';
	});
	h += '</div><button class="btn" id="back">Retour à la cellule</button></section>';
	screen.innerHTML = h;
	b.opp.forEach(function (o, i) { portrait($('op' + i), o.skin, { w: 120, h: 168, armor: oppArmor(o) }); });
	screen.querySelectorAll('.opp').forEach(function (el) {
		var o = b.opp[Number(el.dataset.i)];
		el.onclick = function () { $('armeTip').hidden = true; startFight(o); };
		// fiche de l'adversaire au survol : caractéristiques, armes, compétences, animaux
		el.onmouseenter = function (e) { var t = $('armeTip'); t.innerHTML = oppHtml(o); t.hidden = false; tipPos = [e.clientX, e.clientY]; placeTip(); };
		el.onmousemove = function (e) { tipPos = [e.clientX, e.clientY]; placeTip(); };
		el.onmouseleave = function () { $('armeTip').hidden = true; };
	});
	$('back').onclick = function () { show('cell'); };
}

function oppHtml(o) {
	var g = LB.Gladiator.create(o.id, o.lvl, o.bits || null, o.name);
	var w = g.weapons.map(function (i) { return armeNom(i); });
	var k = g.bonus.filter(function (x) { var c = x.charAt(0); return c === 'P' || c === 'S'; }).map(bonusName);
	var f = g.bonus.filter(function (x) { return x.charAt(0) === 'F'; }).map(bonusName);
	return '<b>' + esc(o.name) + '</b> · niveau ' + o.lvl + '<br>' +
		'Points de vie <b>' + g.getLife() + '</b> · Endurance ' + g.lifeMax + '<br>' +
		'Force <b>' + g.force + '</b> · Agilité <b>' + g.agility + '</b> · Rapidité <b>' + g.speed + '</b><br>' +
		'Armes : ' + (w.length ? esc(w.join(', ')) : 'aucune (mains nues)') + '<br>' +
		'Compétences : ' + (k.length ? esc(k.join(', ')) : 'aucune') +
		(f.length ? '<br>Animaux : ' + esc(f.join(', ')) : '');
}
function teamProps(b) {
	var poi = talentActive(b, 'COOK'), sab = talentActive(b, 'SABOTEUR');
	return poi || sab ? { _poi: poi, _sab: sab, _st: null } : null;
}
function fightData(f) {
	return {
		_seed: f.seed,
		_glads: [
			{ _s: f.me.id, _t: 0, _gfx: skinStr(fixSkin(f.me.skin)), _lvl: f.me.lvl, _bits: { __bytes: f.me.bits }, _n: f.me.name, _gift: opt(f.me.gift), _alt: opt(f.me.alt), _off: opt(f.me.off) },
			{ _s: f.adv.id, _t: 1, _gfx: skinStr(fixSkin(f.adv.skin)), _lvl: f.adv.lvl, _bits: f.adv.bits ? { __bytes: f.adv.bits } : null, _n: f.adv.name }
		],
		_mini: 'swf/mini_perso.swf?v=' + SWF_V, _end: 'javascript:ktBruteFin()', _arena: f.arena, _p0: null, _p1: f.p1
	};
}
function compute(f) {
	var a = new LB.Arena(f.seed);
	a.addGladiator(f.me.id, 0, skinStr(f.me.skin), f.me.lvl, f.me.bits, f.me.name);
	a.addGladiator(f.adv.id, 1, skinStr(f.adv.skin), f.adv.lvl, f.adv.bits, f.adv.name);
	if (f.p1) a.setTeamProperty(1, f.p1);
	a.noHistory();
	a.fight();
	return a.teamWin === 0;
}

function startFight(o) {
	var b = cur();
	if (!fightsLeft(b)) return show('cell');
	var f = {
		seed: 1 + rnd(999999999), arena: rnd(2), p1: teamProps(b), date: Date.now(),
		me: { id: b.id, name: b.name, skin: b.skin.slice(), lvl: b.lvl, bits: b.bits.slice(), gift: (b.gift || []).slice(), alt: (b.alt || []).slice(), off: (b.off || []).slice() },
		adv: { id: o.id, name: o.name, skin: o.skin, lvl: o.lvl, bits: o.bits }
	};
	f.win = compute(f);
	// le résultat est acquis dès le début du combat (recharger la page ne permet pas de le rejouer)
	f.xp = f.win ? 2 : 1;
	useCharge(b); b.xp += f.xp;
	if (f.win) b.win++; else b.lose++;
	b.opp = null; // nouveaux adversaires à chaque combat
	b.log.unshift(f); if (b.log.length > 50) b.log.length = 50;
	save();
	show('fight', { f: f, live: true });
}

// --- combat
function fight(arg) {
	var f = arg.f, b = cur();
	screen.innerHTML =
		'<section class="panel fight"><h1>' + esc(f.me.name) + ' <small>niv. ' + f.me.lvl + '</small> contre ' + esc(f.adv.name) + ' <small>niv. ' + f.adv.lvl + '</small></h1>' +
		'<div class="framefight"><div id="arenaSwf" class="swf"></div></div>' +
		'<div id="result" class="result" hidden></div>' +
		// on regarde les combats en entier ; seuls les combats revus depuis l'historique peuvent être passés
		(arg.live ? '' : '<div class="btns"><button class="btn" id="skip">Voir le résultat</button></div>') + '</section>';
	var done = false;
	function end() {
		if (done) return; done = true;
		if ($('skip')) $('skip').parentNode.remove();
		var r = $('result'); r.hidden = false;
		var up = arg.live && levelPending(b);
		r.innerHTML = '<img src="img/' + (f.win ? 'log_win.gif' : 'log_lose.gif') + '" alt=""><div><b>' + (f.win ? 'Victoire !' : 'Défaite...') + '</b>' +
			(arg.live ? '<span>+' + f.xp + ' point' + (f.xp > 1 ? 's' : '') + ' d\'expérience</span>' : '') + '</div>' +
			'<div class="btns">' + (up ? '<button class="btn big" id="lvl">Niveau supérieur !</button>' :
				'<button class="btn" id="again"' + (fightsLeft(b) ? '' : ' disabled') + '>Combattre encore</button><button class="btn" id="home">Retour à la cellule</button>') + '</div>' +
			(arg.live && !up ? '<small class="reserve">' + manches(fightsLeft(b)) + ' en réserve' + (nextCharge(b) ? ' · <span id="recharge">Prochaine manche dans ' + mmss(nextCharge(b)) + '</span>' : '') + '</small>' : '');
		if (up) $('lvl').onclick = function () { show('levelup'); };
		else {
			$('again').onclick = function () { show('arena'); };
			$('home').onclick = function () { show('cell'); };
			if (arg.live && $('recharge')) startTick($('recharge'), b, function () { $('again').disabled = false; $('recharge').parentNode.textContent = manches(fightsLeft(b)) + ' en réserve'; });
		}
	}
	window.ktBruteFin = function () { setTimeout(end, 1200); };
	if ($('skip')) $('skip').onclick = end;
	// combat agrandi jusqu'à 1000 px de large quand la place le permet
	swf($('arenaSwf'), 'swf/client.swf', 500, 300, { data: HxSerial.serialize(fightData(f)), lang: 'fr' }, 1000);
}

// --- passage de niveau
function setBit(bits, idx, v) {
	while (bits.length <= (idx >> 3)) bits.push(0);
	if (v) bits[idx >> 3] |= 1 << (idx & 7); else bits[idx >> 3] &= ~(1 << (idx & 7));
}
function levelup() {
	var b = cur();
	if (!b || !levelPending(b)) return show('cell');
	var ch = LB.Gladiator.preview(b.id, b.lvl, b.bits);
	screen.innerHTML = '<section class="panel levelup"><h1>' + esc(b.name) + ' passe au niveau ' + (b.lvl + 1) + ' !</h1>' +
		(b.freeLvl > 0 ? '<p class="gift">🎁 Niveau offert en cadeau : aucun point d\'expérience n\'est dépensé.</p>' : '') +
		'<p>Choisis ce que ta brute apprend :</p><div class="choices">' +
		// 4 choix (ajout KotionTwin) : les 2 d'origine et 2 tirés avec la graine décalée ; un doublon n'est montré qu'une fois
		[0, 1, 2, 3].map(function (k) {
			for (var j = 0; j < k; j++) if (JSON.stringify(ch[j]) === JSON.stringify(ch[k])) return '';
			// une compétence déjà offerte en cadeau ne peut pas être reprise ici (le cadeau serait perdu)
			var dup = ch[k].bonus && (b.gift || []).some(function (i) { return LB.BONUS_WEIGHTS[i][0] === ch[k].bonus; });
			return '<button class="choice" data-c="' + k + '"' + (dup ? ' disabled' : '') + '>' + choiceHtml(ch[k]) + (dup ? '<em>Déjà obtenue en cadeau : prends un autre choix.</em>' : '') + '</button>';
		}).join('') + '</div></section>';
	screen.querySelectorAll('.choice').forEach(function (el) {
		el.onclick = function () {
			if (b.freeLvl > 0) b.freeLvl--; else b.xp -= xpNeeded(b.lvl);
			var c = Number(el.dataset.c);
			b.alt = b.alt || [];
			setBit(b.alt, b.lvl, c >= 2);
			setBit(b.bits, b.lvl, c % 2 === 1);
			syncGifts();
			b.lvl++;
			b.opp = null;
			save();
			try { parent.postMessage({ type: 'kotiontwin:score', score: b.lvl, extra: { brute: b.name } }, '*'); } catch (e) { /* hors du site */ }
			show(levelPending(b) ? 'levelup' : 'cell');
		};
	});
}

// --- compétence offerte
function gift() {
	var b = cur();
	if (!b || !giftPending(b)) return show('cell');
	var ch = giftChoices(b);
	screen.innerHTML = '<section class="panel levelup"><h1>🎁 Une compétence offerte à ' + esc(b.name) + ' !</h1>' +
		'<p>Pour se faire pardonner les choix de niveau qui disparaissaient, choisis une compétence. Elle s\'ajoute à tout ce que ta brute a déjà, sans rien changer à ses niveaux.</p>' +
		'<div class="choices">' + ch.map(function (i) { return '<button class="choice" data-g="' + i + '">' + choiceHtml({ bonus: LB.BONUS_WEIGHTS[i][0] }) + '</button>'; }).join('') + '</div></section>';
	screen.querySelectorAll('.choice').forEach(function (el) {
		el.onclick = function () {
			b.gift = (b.gift || []).concat([Number(el.dataset.g)]);
			b.giftPending--; b.opp = null;
			syncGifts(); save();
			toast(bonusName(LB.BONUS_WEIGHTS[Number(el.dataset.g)][0]) + ' : compétence acquise !');
			show('cell');
		};
	});
	if (!ch.length) { b.giftPending = 0; save(); show('cell'); }
}

// --- historique
function history() {
	var b = cur(); if (!b) return show('create');
	var h = '<section class="panel history"><h1>Historique de ' + esc(b.name) + '</h1>';
	if (!b.log.length) h += '<p>Aucun combat pour l\'instant.</p>';
	else h += '<ul class="log">' + b.log.map(function (f, i) {
		return '<li class="' + (f.win ? 'w' : 'l') + '"><span>' + (f.win ? 'Victoire' : 'Défaite') + ' contre <b>' + esc(f.adv.name) + '</b> (niv. ' + f.adv.lvl + ')</span>' +
			'<small>' + new Date(f.date).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</small>' +
			'<button class="btn small" data-i="' + i + '">Revoir</button></li>';
	}).join('') + '</ul>';
	h += '<button class="btn" id="back">Retour à la cellule</button></section>';
	screen.innerHTML = h;
	screen.querySelectorAll('.log button').forEach(function (el) { el.onclick = function () { show('fight', { f: b.log[Number(el.dataset.i)], live: false }); }; });
	$('back').onclick = function () { show('cell'); };
}

// ------------------------------------------------------------------ démarrage
$('nav').addEventListener('click', function (e) {
	var t = e.target.closest('[data-go]'); if (!t) return;
	if (t.dataset.i != null) { st.cur = Number(t.dataset.i); save(); }
	show(t.dataset.go);
});
ensureRuffle();
syncGifts();
var b0 = cur();
if (!b0) show('create');
else if (levelPending(b0)) show('levelup');
else if (giftPending(b0)) show('gift');
if (giftMsg) { save(); toast(giftMsg); }
else show('cell');
window.LaBruteUI = { state: function () { return st; }, show: show };
})();
