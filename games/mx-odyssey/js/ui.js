/* Odyssey (Muxxu, Motion Twin, 2011) — version solo pour KotionTwin.
 * La carte Flash d'origine (swf/map.swf, recompilée) tourne dans Ruffle ; elle charge elle-même le client de
 * combat d'origine (swf/game.swf). Ses actions sont résolues par le faux serveur (js/serveur.js, window.KtOdy),
 * dont le monde est réinventé. Sauvegarde dans le localStorage (clé kotiontwin:odyssey). */
(function () {
'use strict';
var RUFFLE = ['../../vendor/ruffle/ruffle.js', 'https://cdn.jsdelivr.net/npm/@ruffle-rs/ruffle@0.7.1/ruffle.js'];
var SAVE = 'kotiontwin:odyssey';
var SWF = 'swf/map.swf?v=1';
var K = window.KtOdy;
var D = window.KtOdyData;

function $(id) { return document.getElementById(id); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function toast(m) {
	var t = $('toast'); t.innerHTML = m; t.className = 'on';
	clearTimeout(toast.h); toast.h = setTimeout(function () { t.className = ''; }, 3500);
}
function save() { try { localStorage.setItem(SAVE, K.save()); } catch (e) { toast('Sauvegarde impossible (stockage plein ?)'); } }

// *** Faux serveur, appelé par le Codec de la carte
window.ktOdyInit = function () { return K.init(); };
window.ktOdyAction = function (s) {
	try {
		var r = K.action(s);
		save();
		setTimeout(refresh, 0);
		return r;
	} catch (e) {
		console.error('Odyssey : erreur du serveur', e);
		toast('Erreur du serveur : ' + esc(e && e.message || e));
		return null;
	}
};
window.ktOdyWinClosed = function () { tab = 'heros'; show(); };

// *** API JavaScript de la carte (haxe.remoting.ExternalConnection « cnx »)
var api = {
	setHTML: function (id, h) { var e = $(id); if (e) e.innerHTML = h == null ? '' : h; },
	setTip: function (s) { $('tip').innerHTML = s == null ? '' : s; },
	setLock: function (l) { document.body.classList.toggle('locked', !!l); },
	updateBar: function () { refresh(); },
	flashActions: function () {
		var m = $('mapMenu'); m.style.transition = 'none'; m.style.background = 'rgba(255,240,150,.6)';
		setTimeout(function () { m.style.transition = 'background .6s'; m.style.background = ''; }, 60);
	},
	log: function (s) { console.log('Odyssey :', s); }
};
var qmap = { _set: function () {}, _rm: function () {}, _add: function () {} };
window.haxe = window.haxe || {};
haxe.remoting = haxe.remoting || {};
haxe.remoting.ExternalConnection = haxe.remoting.ExternalConnection || {};
haxe.remoting.ExternalConnection.doCall = function (name, path, params) {
	try {
		var p = haxe.Unserializer.run(params);
		var obj = path.indexOf('qmap.') === 0 ? qmap : api;
		var f = obj[path.replace(/^(api|qmap)\./, '')];
		if (f) f.apply(null, p);
	} catch (e) { console.error('Odyssey : appel ' + path, e); }
	return 'n';
};
function flashAction(id) {
	try { player.externalRemotingCall('cnx', 'api._action', haxe.Serializer.run([id])); }
	catch (e) { console.error('Odyssey : action ' + id, e); }
}
document.addEventListener('click', function (e) {
	var a = e.target.closest && e.target.closest('a[data-act]');
	if (!a) return;
	e.preventDefault();
	if (document.body.classList.contains('locked') && a.getAttribute('data-act') !== 'runes') return;
	flashAction(a.getAttribute('data-act'));
});

// *** Ruffle
var ruffleP = null, player = null;
function loadScript(src) {
	return new Promise(function (ok, ko) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
}
function ruffle() {
	if (window.RufflePlayer && window.RufflePlayer.newest) return Promise.resolve();
	if (!ruffleP) {
		ruffleP = loadScript(RUFFLE[0]).catch(function () { return loadScript(RUFFLE[1]); });
		ruffleP.catch(function () { ruffleP = null; });
	}
	return ruffleP;
}
function reload() {
	ruffle().then(function () {
		var stage = $('stage');
		stage.innerHTML = '';
		window.RufflePlayer.config = { autoplay: 'on', unmuteOverlay: 'hidden', splashScreen: false, contextMenu: 'rightClickOnly', allowScriptAccess: true, logLevel: 'error', maxExecutionDuration: 60, letterbox: 'off' };
		// La carte dessine les îles avec BitmapData.draw : seuls les rendus wgpu de Ruffle le font.
		var rq = (location.search.match(/[?&]rendu=([a-z-]+)/) || [])[1];
		window.RufflePlayer.config.preferredRenderer = rq || 'wgpu-webgl';
		player = window.RufflePlayer.newest().createPlayer();
		stage.appendChild(player);
		player.ruffle().load({ url: SWF, allowScriptAccess: true });
	}).catch(function () { $('stage').innerHTML = '<p style="padding:12px">Impossible de charger Ruffle.</p>'; });
}

// *** État et panneaux
var S = null, lastScore = -1;
function pct(a, b) { return Math.max(0, Math.min(100, b ? Math.round(a * 100 / b) : 0)); }
function refresh() {
	try { S = K.state(); } catch (e) { console.error('Odyssey : état', e); return; }
	$('hud').innerHTML =
		'<span title="Mer actuelle">' + esc(S.seaName) + '</span>' +
		'<span title="Or"><img src="img/icons/icon_gold.png" alt="">' + S.gold + '</span>' +
		'<span title="Vivres"><img src="img/icons/icon_food.png" alt="">' + S.food + '/' + S.foodMax + '</span>' +
		'<span title="Potions de runes"><img src="img/icons/icon_potion.png" alt="">' + S.potions + '</span>' +
		'<span title="Fragments de carte de cette mer"><img src="img/icons/icon_map.png" alt="">' + S.frags[S.sea] + '/' + S.fragsMax[S.sea] + '</span>' +
		'<span title="Score">★ ' + S.score + '</span>';
	$('team').innerHTML = S.heroes.filter(function (h) { return h.team; }).map(function (h) {
		return '<div class="hstat' + (h.grid <= 0 ? ' ko' : '') + '" title="' + esc(h.type) + '">' +
			'<img class="face" src="img/heroes/medium/' + h.type.toLowerCase() + '.png" alt="">' +
			'<span class="nm">' + esc(h.type) + ' — niv. ' + h.level + (h.points > 0 ? ' <span style="color:#a00">(+' + h.points + ')</span>' : '') + '</span>' +
			'<div class="bar b1"><i style="width:' + pct(h.grid, h.gridMax) + '%"></i><b>Runes ' + h.grid + '/' + h.gridMax + '</b></div>' +
			'<div class="bar b2 xp"><i style="width:' + pct(h.xpCur, h.xpNext) + '%"></i><b>XP ' + h.xpCur + '/' + h.xpNext + '</b></div></div>';
	}).join('');
	if (S.score !== lastScore) {
		lastScore = S.score;
		try { parent.postMessage({ type: 'kotiontwin:score', score: S.score, extra: { mer: S.sea + 1, victoires: S.wins } }, '*'); } catch (e) { /* hors du site */ }
	}
	show();
}

// *** Onglets
var TABS = [['heros', 'Héros'], ['journal', 'Journal'], ['aide', 'Aide']];
var tab = 'heros';
function nav() {
	$('nav').innerHTML = TABS.map(function (t) {
		return '<button data-t="' + t[0] + '"' + (t[0] === tab ? ' class="on"' : '') + '>' + t[1] + '</button>';
	}).join('') + '<button class="right" data-t="nouvelle">Nouvelle partie</button>';
}
$('nav').onclick = function (e) {
	var b = e.target.closest('button'); if (!b) return;
	var t = b.getAttribute('data-t');
	if (t === 'nouvelle') {
		if (S && S.fighting) { toast('Terminez d\'abord le combat.'); return; }
		if (confirm('Abandonner cette aventure et en commencer une nouvelle ?')) intro();
		return;
	}
	tab = t; nav(); show();
};
function show() {
	nav();
	var h = '';
	if (!S) return;
	if (tab === 'heros') {
		h = '<h2>Vos héros</h2><p>Chaque niveau donne un point de compétence. Les compétences ajoutent des runes spéciales ou des effets dans la grille de combat. L\'équipe de combat compte au plus 3 héros.</p>';
		S.heroes.forEach(function (x) {
			h += '<div class="hero"><div class="portrait"><img src="img/heroes/big/' + x.type.toLowerCase() + '.png" alt=""><br><b>' + esc(x.type) + '</b></div><div class="info">' +
				'<div class="stats"><span>Niveau <b>' + x.level + '</b></span><span>XP ' + x.xp + '</span><span>Runes ' + x.grid + '/' + x.gridMax + '</span>' +
				'<span>Grille ' + (6 + x.knowledge) + '×' + (6 + x.awakening) + '</span><span>Connaissance ' + x.knowledge + '/12</span><span>Éveil ' + x.awakening + '/15</span>' +
				'<span>Points de compétence : <b>' + x.points + '</b></span>' +
				'<label><input type="checkbox" data-team="' + x.id + '"' + (x.team ? ' checked' : '') + '> équipe de combat</label></div><div class="skills">' +
				x.skills.map(function (s) {
					return '<div class="skill' + (s.have ? ' have' : '') + '"><b>' + esc(s.name) + ' (' + s.price + ')</b>' + esc(String(s.desc).split('$name').join(x.type)) +
						(s.have ? '' : '<br><button class="btn" data-learn="' + x.id + ':' + s.id + '"' + (x.points < s.price ? ' disabled' : '') + '>Apprendre</button>') + '</div>';
				}).join('') + '</div></div></div>';
		});
	} else if (tab === 'journal') {
		h = '<h2>Journal de bord</h2><p>' + S.fights + ' combats, ' + S.wins + ' victoires. Mers ouvertes : ' + (S.unlocked + 1) + '/6.</p><div class="log">' +
			S.log.map(function (l) { return '<p>• ' + esc(l) + '</p>'; }).join('') + '</div>';
	} else {
		h = '<h2>Comment jouer</h2>' +
			'<p><b>Naviguer</b> : cliquez sur la mer pour déplacer le navire, sur une île pour y accoster (puis « Débarquer » à droite). La navigation consomme des vivres ; le vent change la distance parcourue.</p>' +
			'<p><b>Explorer une île</b> : cliquez sur un lieu relié par un chemin. Les monstres bloquent la route : battez-les pour ouvrir les chemins suivants. Le port permet de reprendre la mer.</p>' +
			'<p><b>Combattre</b> : cliquez sur un groupe de runes identiques qui se touchent ; plus le groupe est grand, plus l\'effet est fort (survolez une rune pour voir son effet). Épées et haches frappent, boucliers protègent, potions soignent. Les runes utilisées ne reviennent pas : quand un héros n\'en a plus, il est épuisé. L\'auberge, la fontaine, le camp au port et les potions rendent des runes.</p>' +
			'<p><b>Progresser</b> : chaque victoire rapporte de l\'expérience ; chaque niveau donne un point de compétence (onglet Héros). Les sanctuaires et les bibliothèques agrandissent la grille d\'un héros. Des héros attendent sur certaines îles.</p>' +
			'<p><b>But</b> : dans chaque mer, des gardiens détiennent des fragments de carte (la boussole indique le plus proche). Réunissez-les pour franchir le brouillard vers la mer suivante, jusqu\'à Chronatorgh, au bout de la sixième mer.</p>' +
			'<p class="muted">Le monde d\'origine (îles, personnages, quêtes) n\'existe plus : celui-ci est réinventé. Les combats, les héros, les monstres et la carte sont ceux du jeu de Motion Twin.</p>';
	}
	$('screen').innerHTML = h;
}
$('screen').addEventListener('click', function (e) {
	var b = e.target.closest('[data-learn]');
	if (!b) return;
	var p = b.getAttribute('data-learn').split(':');
	var err = K.learn(+p[0], p[1]);
	if (err) toast(esc(err)); else { save(); toast('Compétence apprise !'); }
	refresh();
});
$('screen').addEventListener('change', function (e) {
	var c = e.target.closest('[data-team]');
	if (!c) return;
	var err = K.setTeam(+c.getAttribute('data-team'), c.checked);
	if (err) { toast(esc(err)); c.checked = !c.checked; return; }
	save();
	refresh();
	if (!S.onIsland) reload();
});

// *** Nouvelle partie
function intro() {
	var hs = D.heroes.map(function (h) { return h.id; });
	$('intro').innerHTML = '<div class="box"><h2>Une nouvelle odyssée</h2>' +
		'<p>Les dieux de l\'Olympe vous confient un navire et vous envoient sur la mer de Nuages. Choisissez le héros qui vous accompagnera ; d\'autres rejoindront votre équipage en chemin.</p>' +
		'<div class="heroes">' + hs.map(function (id) {
			return '<button data-hero="' + id + '"><img src="img/heroes/big/' + id.toLowerCase() + '.png" alt="">' + esc(id) + '</button>';
		}).join('') + '</div></div>';
	$('intro').hidden = false;
}
$('intro').addEventListener('click', function (e) {
	var b = e.target.closest('[data-hero]');
	if (!b) return;
	K.newGame(b.getAttribute('data-hero'), Math.floor(Math.random() * 1000000) + 1);
	save();
	$('intro').hidden = true;
	tab = 'aide';
	refresh();
	reload();
});

// *** Démarrage
var ok = false;
try { ok = K.load(localStorage.getItem(SAVE)); } catch (e) { console.error('Odyssey : sauvegarde illisible', e); }
if (ok) { refresh(); reload(); } else { nav(); intro(); }
})();
