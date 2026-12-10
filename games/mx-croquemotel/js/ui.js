/* CroqueMotel (Muxxu, Motion Twin, 2011) — version solo pour KotionTwin.
 * Le client Flash d'origine (swf/client.swf) tourne dans Ruffle ; ses actions sont résolues par la logique
 * du serveur d'origine compilée en JavaScript (js/serveur.js, window.KtHotel).
 * Le site Muxxu (supermarché, recherche, sponsors, journal) est refait ici.
 * Sauvegarde dans le localStorage (clé kotiontwin:croquemotel). */
(function () {
'use strict';
var RUFFLE = ['../../vendor/ruffle/ruffle.js', 'https://cdn.jsdelivr.net/npm/@ruffle-rs/ruffle@0.7.1/ruffle.js'];
var SAVE = 'kotiontwin:croquemotel';
var SWF = 'swf/client.swf?v=1';
var K = window.KtHotel;

function $(id) { return document.getElementById(id); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
var ICON = { money: 'money', fame: 'fame', vip: 'vip' };
// Le HTML du jeu contient des balises {money}, des chemins /img/… et des liens absolus Muxxu.
function html(s) {
	if (s == null) return '';
	return String(s)
		.replace(/\{(money|fame|vip)\}/g, function (m, k) { return '<img src="img/icons/' + ICON[k] + '.png" alt="">'; })
		.replace(/src="(?:http:\/\/::host::)?\/img\//g, 'src="img/');
}
function toast(m) {
	var t = $('toast'); t.innerHTML = m; t.className = 'on';
	clearTimeout(toast.h); toast.h = setTimeout(function () { t.className = ''; }, 3500);
}

// *** Sauvegarde
var st = load();
function load() {
	try { var s = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (s && s.v === 1) return s; } catch (e) { /* rien */ }
	return { v: 1, h: null, off: 0 };
}
function save() { try { localStorage.setItem(SAVE, JSON.stringify(st)); } catch (e) { toast('Sauvegarde impossible (stockage plein ?)'); } }

// *** Faux serveur : appelé par le Codec du client Flash
window.ktHotelAction = function (s) {
	try {
		var r = K.action(st.h, s, st.off);
		st.h = r.save; save();
		setTimeout(refresh, 0);
		return r.reponse;
	} catch (e) {
		console.error('CroqueMotel : erreur du serveur', e);
		toast('Erreur du serveur : ' + esc(e && e.message || e));
		return null;
	}
};

// *** API JavaScript du jeu (haxe.remoting.ExternalConnection « cnx »)
var api = {
	setLog: function () { if (tab === 'journal') show(); },
	setMoney: function (n) { setHud('money', n); },
	setFame: function (n) { setHud('fame', n); },
	refresh: function () { reload(); },
	print: function (cls, h) { var p = $('print'); p.className = 'print ' + cls; p.innerHTML = html(h); },
	clear: function () { },
	empty: function (id) { if (id === 'quest') $('quest').innerHTML = ''; },
	inject: function (id, h) { if (id === 'quest') $('quest').innerHTML = html(h); },
	injectAnim: function (id, h) {
		if (id !== 'quest') return;
		$('quest').innerHTML = html(h);
		var q = $('quest').firstChild; if (q && q.classList) q.classList.add('anim');
	},
	htmlPopUp: function (h) { popup(h, function () { callFlash('_unlockGame'); }); }
};
window.haxe = window.haxe || {};
haxe.remoting = haxe.remoting || {};
haxe.remoting.ExternalConnection = haxe.remoting.ExternalConnection || {};
haxe.remoting.ExternalConnection.doCall = function (name, path, params) {
	try {
		var p = haxe.Unserializer.run(params);
		var f = api[path.replace(/^api\./, '')];
		if (f) f.apply(null, p);
	} catch (e) { console.error('CroqueMotel : appel ' + path, e); }
	return 'n';
};
function callFlash(fn) {
	try { player.externalRemotingCall('cnx', 'GameJsApi.' + fn, haxe.Serializer.run([])); }
	catch (e) { console.error('CroqueMotel : appel Flash ' + fn, e); }
}

// *** Popup (gabarits du site : nuit, semaine, niveau…)
var popQueue = [];
function popup(h, cb) {
	popQueue.push({ h: h, cb: cb });
	if (popQueue.length === 1) showPop();
}
function showPop() {
	var p = popQueue[0]; if (!p) return;
	$('popbody').innerHTML = html(p.h);
	$('pop').hidden = false;
	$('popok').focus();
}
$('popok').onclick = function () {
	var p = popQueue.shift();
	$('pop').hidden = true;
	if (p && p.cb) p.cb();
	if (popQueue.length) setTimeout(showPop, 50);
};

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
		window.RufflePlayer.config = { autoplay: 'on', unmuteOverlay: 'hidden', splashScreen: false, contextMenu: 'rightClickOnly', allowScriptAccess: true, logLevel: 'error', maxExecutionDuration: 30 };
		// Le jeu dessine ses textures avec BitmapData.draw, que seuls les rendus wgpu de Ruffle savent faire
		// (Canvas et WebGL simple bloquent le chargement). ?rendu=… force un autre rendu (tests).
		var rq = (location.search.match(/[?&]rendu=([a-z-]+)/) || [])[1];
		window.RufflePlayer.config.preferredRenderer = rq || 'wgpu-webgl';
		player = window.RufflePlayer.newest().createPlayer();
		stage.appendChild(player);
		player.ruffle().load({ url: SWF, allowScriptAccess: true, parameters: { lang: 'fr' } });
	}).catch(function () { $('stage').innerHTML = '<p style="padding:12px;color:#fff">Impossible de charger Ruffle.</p>'; });
}

// *** Compteurs et état
var S = null, lastScore = -1;
function setHud(k, n) { var e = $('hud-' + k); if (e) e.textContent = fmt(n); }
function refresh() {
	if (!st.h) return;
	try { S = K.state(st.h, st.off); } catch (e) { console.error('CroqueMotel : état', e); return; }
	var stars = '';
	for (var i = 0; i < S.stars; i++) stars += '★';
	$('hud').innerHTML =
		'<span title="' + esc(S.name) + '">' + esc(S.name) + (stars ? ' ' + stars : '') + '</span>' +
		'<span title="Argent"><img src="img/icons/money.png" alt=""><b id="hud-money">' + fmt(S.money) + '</b></span>' +
		'<span title="Prestige"><img src="img/icons/fame.png" alt=""><b id="hud-fame">' + fmt(S.fame) + '</b></span>' +
		'<span title="Niveau de l\'hôtel">Niveau ' + S.level + '</span>' +
		'<span title="Taxe hebdomadaire, prélevée dimanche à minuit"><img src="img/icons/time.png" alt="">Taxe ' + fmt(S.tax) + ' C€ dans ' + S.taxDays + ' j</span>' +
		(st.off ? '<span title="Horloge avancée">⏩ ' + clock(S.date) + '</span>' : '');
	if (S.quest) { if (!$('quest').firstChild) $('quest').innerHTML = html(S.quest); else if ($('quest').innerHTML !== html(S.quest) && !$('quest').querySelector('.anim')) $('quest').innerHTML = html(S.quest); }
	else $('quest').innerHTML = '';
	if (S.fame !== lastScore) {
		lastScore = S.fame;
		try { parent.postMessage({ type: 'kotiontwin:score', score: S.fame, extra: { niveau: S.level, etoiles: S.stars } }, '*'); } catch (e) { /* hors du site */ }
	}
	show();
}
function clock(d) { return ('0' + d.getHours()).slice(-2) + 'h' + ('0' + d.getMinutes()).slice(-2) + ' (' + d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' }) + ')'; }

// *** Pages du site
var TABS = [
	['journal', 'Journal', 'time'], ['shop', 'Supermarché', 'money'], ['lab', 'Recherche', 'bluep'],
	['sponsors', 'Sponsors', 'vip'], ['hotel', 'Mon hôtel', 'star'], ['aide', 'Aide', 'more']
];
var tab = 'journal';
function nav() {
	$('nav').innerHTML = TABS.map(function (t) {
		return '<button data-t="' + t[0] + '"' + (t[0] === tab ? ' class="on"' : '') + '><img src="img/icons/' + t[2] + '.png" alt="">' + t[1] + '</button>';
	}).join('');
}
$('nav').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; tab = b.getAttribute('data-t'); nav(); show(); };

function act(cmd, arg, reloadGame) {
	var r = K.site(st.h, st.off, cmd, arg);
	if (r.ok) { st.h = r.save; save(); if (reloadGame) reload(); }
	if (r.msg) toast(html(r.msg));
	refresh();
	return r.ok;
}

function show() {
	var m = $('screen');
	if (!S) { m.innerHTML = '<p class="muted">Chargement de l\'hôtel…</p>'; return; }
	var h = '';
	switch (tab) {
	case 'journal':
		h = '<h2>Journal de l\'hôtel</h2><ul class="log">' + S.gameLog.slice().reverse().map(function (l) { return '<li>' + html(l) + '</li>'; }).join('') + '</ul>';
		break;
	case 'shop':
		h = '<h2>Supermarché</h2><p class="muted">Les jetons Muxxu n\'existent pas en solo : tout se paie en C€ (1 jeton = ' + K.TOKEN + ' C€). ' +
			'Les objets achetés arrivent dans l\'inventaire, au-dessus de l\'hôtel. Vous avez <b>' + fmt(S.money) + ' C€</b>.</p><div class="cards">' +
			S.shop.map(function (s) {
				var can = S.money >= s.price;
				return '<div class="card' + (can ? '' : ' off') + '">' + (s.icon ? '<img class="pic" src="' + s.icon + '" alt="">' : '<img class="pic" src="img/icons/more.png" alt="">') +
					'<div><div class="t">' + esc(s.name) + '</div><div class="muted">' + esc(s.cat) + (s.staff ? ' — vous avez ' + S.staff + ' employé(s)' : '') + '</div>' +
					'<div class="d">' + html(s.desc) + '</div><span class="price">' + fmt(s.price) + ' C€</span>' +
					'<button class="btn" data-buy="' + s.id + '"' + (can ? '' : ' disabled') + '>Acheter</button></div></div>';
			}).join('') + '</div>';
		if (S.inventory.length) h += '<h3>Inventaire</h3><p>' + S.inventory.map(function (i) { return '<img class="ic" src="img/icons/' + i.icon + '.png" alt=""> ' + esc(i.name) + ' ×' + i.n; }).join(' &nbsp; ') + '</p>';
		break;
	case 'lab':
		h = '<h2>Recherche</h2><div class="row"><img class="art" src="img/art/frank.png" alt=""><div style="flex:1">' +
			'<p>Points de recherche à dépenser : <b>' + S.rpoints + '</b> — spécialités : <b>' + S.treeUsed + ' / ' + S.treeMax + '</b> points.</p>' +
			'<p class="muted">Les points s\'obtiennent avec l\'Institut du bonheur (et certaines missions). Chaque palier demande ' + S.stepReq + ' points répartis dans les paliers précédents.</p>';
		var lvl = -1;
		S.talents.forEach(function (t) {
			if (t.lvl !== lvl) { if (lvl >= 0) h += '</div>'; lvl = t.lvl; h += '<h3>Palier ' + (lvl + 1) + '</h3><div class="cards">'; }
			var pips = ''; for (var i = 0; i < t.max; i++) pips += i < t.value ? '●' : '○';
			var can = S.rpoints > 0 && t.available && t.value < t.max;
			h += '<div class="card' + (t.available ? '' : ' off') + '"><img class="pic" src="img/icons/' + (t.icon || 'more') + '.png" alt=""><div><div class="t">' + esc(t.name) +
				' <span class="pips">' + pips + '</span></div><div class="d">' + html(t.desc) + '</div>' +
				'<button class="btn" data-tal="' + esc(t.id) + '"' + (can ? '' : ' disabled') + '>+1 point</button></div></div>';
		});
		h += '</div></div></div>';
		break;
	case 'sponsors':
		h = '<h2>Sponsors</h2><div class="row"><img class="art" src="img/art/staff.png" alt=""><div style="flex:1">';
		if (!S.campaigns.length) h += '<p>Les sponsors ne s\'intéressent pas encore à votre établissement : payez votre première taxe hebdomadaire pour passer au niveau 2.</p>';
		else h += '<p>Ces sponsors vous proposent aujourd\'hui des campagnes publicitaires. Les clients arrivent à l\'ouverture (6h).</p><div class="cards">' +
			S.campaigns.map(function (c) {
				var can = !c.bought && S.money >= c.cost;
				return '<div class="card' + (c.bought ? ' off' : '') + '"><div><div class="t">' + esc(c.name) + '</div><div class="d">' + html(c.desc) + '</div>' +
					(c.bought ? '<b>Campagne achetée</b>' : '<span class="price">' + fmt(c.cost) + ' C€</span><button class="btn" data-camp="' + c.i + '"' + (can ? '' : ' disabled') + '>Signer</button>') + '</div></div>';
			}).join('') + '</div>';
		h += '</div></div>';
		break;
	case 'hotel':
		h = '<h2>Mon hôtel</h2><p><b>' + esc(S.name) + '</b> — niveau ' + S.level + ', ' + S.rooms + ' pièce(s), ' + S.clients + ' client(s), ' + S.staff + ' employé(s), ' + fmt(S.fame) + ' points de prestige.</p>' +
			'<h3>Renommer l\'hôtel</h3><p><input type="text" id="newname" maxlength="28" value="' + esc(S.name) + '"> <button class="btn" id="rename">Renommer</button></p>' +
			'<h3>Appeler un client</h3><p>Fait venir tout de suite un nouveau client à l\'accueil pour ' + S.callPrice + ' C€ (5 jetons Muxxu à l\'origine). <button class="btn" id="call"' + (S.money >= S.callPrice ? '' : ' disabled') + '>Appeler</button></p>' +
			'<h3>Avancer le temps</h3><p class="muted">CroqueMotel se joue en temps réel : les clients arrivent dans la journée, paient à minuit et partent à 10h. Ces boutons avancent l\'horloge de votre hôtel ' +
			'(heure actuelle de l\'hôtel : <b>' + clock(S.date) + '</b>).</p><p><button class="btn sec" data-adv="h">+1 heure</button> <button class="btn sec" data-adv="nuit">Jusqu\'à minuit</button> ' +
			'<button class="btn sec" data-adv="matin">Jusqu\'à 6h</button></p>' +
			'<h3>Léguer l\'hôtel</h3><p>À partir du niveau ' + S.retreatLevel + ', avec ' + S.retreatRooms + ' pièces et 3 000 C€, vous pouvez léguer votre hôtel : vous repartez d\'un petit hôtel avec une étoile de plus (spécialités plus nombreuses) et ' +
			'150 points de prestige. <button class="btn" id="retreat"' + (S.canRetreat ? '' : ' disabled') + '>Léguer</button></p>' +
			'<h3>Recommencer</h3><p><button class="btn sec" id="reset">Effacer mon hôtel et recommencer</button></p>';
		break;
	case 'aide':
		h = '<h2>Comment jouer</h2><div class="row"><img class="art" src="img/art/dogsbody.jpg" alt="" style="width:120px"><div style="flex:1">' +
			'<p>Vous dirigez un hôtel pour monstres. Cliquez sur un client qui attend au rez-de-chaussée, puis sur une chambre libre pour l\'y installer. ' +
			'Passez la souris sur un client pour voir ce qu\'il aime (bruit, odeurs, chaleur, humidité, nourriture, voisins…) et placez-le là où ses voisins et les équipements lui plaisent.</p>' +
			'<p>Chaque nuit à minuit, les clients paient selon leur satisfaction. Le dimanche à minuit, le Consortium prélève la taxe hebdomadaire : si vous pouvez la payer, l\'hôtel monte de niveau et débloque de nouvelles pièces.</p>' +
			'<p>Les employés (achetés au Supermarché) nettoient les chambres, tiennent l\'accueil ou font des petites attentions aux clients : glissez-les sur une pièce. Le bouton de construction (au-dessus de l\'hôtel) permet d\'agrandir l\'hôtel et de construire des pièces spéciales.</p>' +
			'<p class="muted">La partie est sauvegardée dans ce navigateur. Le score du site est votre prestige.</p></div></div>';
		break;
	}
	m.innerHTML = h;
}

$('screen').onclick = function (e) {
	var b = e.target.closest('button'); if (!b || b.disabled) return;
	if (b.hasAttribute('data-buy')) act('buy', +b.getAttribute('data-buy'), true);
	else if (b.hasAttribute('data-tal')) act('talent', b.getAttribute('data-tal'), false);
	else if (b.hasAttribute('data-camp')) act('campaign', +b.getAttribute('data-camp'), false);
	else if (b.hasAttribute('data-adv')) advance(b.getAttribute('data-adv'));
	else if (b.id === 'rename') { if (act('rename', $('newname').value, true)) toast('Hôtel renommé.'); }
	else if (b.id === 'call') { tab = 'journal'; nav(); callFlash('_clientCall'); }
	else if (b.id === 'retreat') { if (confirm('Léguer votre hôtel et repartir de zéro avec une étoile de plus ?')) act('retreat', null, true); }
	else if (b.id === 'reset') {
		if (confirm('Effacer définitivement votre hôtel ?')) { st = { v: 1, h: null, off: 0 }; save(); S = null; $('quest').innerHTML = ''; $('hud').innerHTML = ''; reload(); show(); }
	}
};

function advance(k) {
	var now = Date.now() + st.off, d = new Date(now), target;
	if (k === 'h') target = now + 3600e3;
	else if (k === 'nuit') { d.setHours(24, 2, 0, 0); target = d.getTime(); }
	else { d.setHours(6, 0, 30, 0); if (d.getTime() <= now) d.setDate(d.getDate() + 1); target = d.getTime(); }
	st.off += target - now;
	save();
	reload();
}

nav();
refresh();
show();
reload();
})();
