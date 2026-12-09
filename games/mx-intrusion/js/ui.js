/* Intrusion (Muxxu, Motion Twin) — version solo pour KotionTwin.
 * Le jeu lui-même est le client Flash d'origine (swf/client.swf, recompilé) ; les missions sont tirées par
 * com/MissionGen.hx compilé en JavaScript (js/gen.js). Cette page remplace le site Muxxu absent de l'archive :
 * contrats, logithèque (virus, chipsets), decks, fichiers récupérés, progression.
 * Sauvegarde dans le localStorage (clé kotiontwin:intrusion). */
(function () {
'use strict';

var SAVE = 'kotiontwin:intrusion';
var RUFFLE = ['../../vendor/ruffle/ruffle.js', 'https://cdn.jsdelivr.net/npm/@ruffle-rs/ruffle@0.7.1/ruffle.js'];
var D = window.INTRUSION_DATA, G = window.KtIntrusionGen;
var VIR = {}, CHIP = {};
D.virus.forEach(function (v) { VIR[v.id] = v; });
D.chipsets.forEach(function (c) { CHIP[c.id] = c; });
var HIDDEN = { hidden: 1, specials: 1 };
var MAX_DECK = 10, NB_DECKS = 3, MAX_FILES = 40;

function $(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
// Confirmation en deux clics : confirm() et prompt() font sortir le navigateur du plein écran.
function twoClicks(btn, label, action) {
	var first = btn.textContent;
	btn.onclick = function () {
		if (btn.getAttribute('data-arm')) { action(); return; }
		btn.setAttribute('data-arm', '1'); btn.textContent = label;
		setTimeout(function () { btn.removeAttribute('data-arm'); btn.textContent = first; }, 4000);
	};
}
function toast(t) { var e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove('on'); }, 2600); }
function pseudo() { try { return (JSON.parse(localStorage.getItem('kotiontwin:v1')) || {}).pseudo || 'Hacker'; } catch (e) { return 'Hacker'; } }
function newSeed() { return Math.floor(Math.random() * 999999) * 1000; }

// *** Sauvegarde
function fresh() {
	var start = D.virus.filter(function (v) { return v.start; }).map(function (v) { return v.id; });
	return {
		v: 1, money: 0, earned: 0, xp: 0, owned: start, chips: [], chip: null,
		decks: [{ name: 'Deck 1', content: start.slice() }, { name: 'Deck 2', content: [] }, { name: 'Deck 3', content: [] }],
		contracts: [], files: [], hist: [], goals: {},
		stats: { played: 0, won: 0, kills: 0 },
		opts: { sfx: true, ambiant: true, beat: true, low: false }
	};
}
function load() {
	try { var s = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (s && s.v === 1) return s; } catch (e) { /* rien */ }
	return fresh();
}
var st = load();
function save() { try { localStorage.setItem(SAVE, JSON.stringify(st)); } catch (e) { /* stockage plein */ } }

function level() { return G.getGameLevel(st.xp); }
function nextXp() { return G.getXp(level() + 1); }

// *** Contrats (missions)
var genCache = {};
function mission(c) {
	var k = c.gl + ':' + c.seed;
	if (!genCache[k]) genCache[k] = G.generate(c.gl, c.seed, false);
	return genCache[k];
}
function wantedLevels() {
	var gl = level();
	if (gl <= 3) return [gl];
	return [Math.max(4, gl - 1), gl, Math.min(gl + 1, 10)];
}
function refreshContracts() {
	var lv = wantedLevels(), old = st.contracts, out = [];
	lv.forEach(function (gl, i) {
		var keep = old.filter(function (c) { return c.gl === gl && out.indexOf(c) < 0; })[0];
		out.push(keep || { gl: gl, seed: newSeed(), tries: 0, diff: i });
	});
	out.forEach(function (c, i) { c.diff = lv.length === 1 ? 1 : i; });
	st.contracts = out;
	save();
}

// *** Navigation
var tab = 'contrats', inMission = false;
var TABS = [
	['contrats', 'Contrats', 'img/id.png'],
	['logitheque', 'Logithèque', 'img/market.png'],
	['decks', 'Decks', 'img/deck.png'],
	['disque', 'Disque', 'img/disk.png'],
	['profil', 'Profil', 'img/lead1.png']
];
function hud() {
	var gl = level(), nx = nextXp();
	$('hud').innerHTML = '<span><img src="img/levelUp.png" alt="">Niveau ' + gl + '</span>' +
		'<span>XP ' + st.xp + (nx < 9999 ? ' / ' + nx : '') + '</span>' +
		'<span><img src="img/money.png" alt="">' + fmt(st.money) + ' cr.</span>';
}
function nav() {
	$('nav').innerHTML = TABS.map(function (t) {
		return '<button data-t="' + t[0] + '"' + (t[0] === tab && !inMission ? ' class="on"' : '') + (inMission ? ' disabled' : '') +
			'><img src="' + t[2] + '" alt="">' + t[1] + '</button>';
	}).join('');
	Array.prototype.forEach.call($('nav').querySelectorAll('button'), function (b) {
		b.onclick = function () { tab = b.getAttribute('data-t'); render(); };
	});
}
function render() {
	hud(); nav();
	var f = { contrats: viewContracts, logitheque: viewShop, decks: viewDecks, disque: viewDisk, profil: viewProfile }[tab];
	f($('screen'));
}

// *** Écran Contrats
var DIFF = ['easy', 'medium', 'hard'];
function hexColor(n) { return '#' + ('000000' + n.toString(16)).slice(-6); }
function minutes(ms) { var m = Math.floor(ms / 60000), s = Math.round((ms % 60000) / 1000); return m + ' min' + (s ? ' ' + s + ' s' : ''); }
function viewContracts(el) {
	refreshContracts();
	var gl = level();
	var h = '<h2>Contrats disponibles</h2><div class="row"><img class="johnson" src="img/johnson.png" alt="M. Johnson"><div class="contracts">';
	h += '<p class="muted">' + (gl <= 3
		? 'Formation : réussissez les trois missions d\'entraînement pour obtenir vos premiers vrais contrats.'
		: 'Chaque contrat réussi rapporte sa prime et 1 point d\'expérience. Les PACK ouverts pendant l\'intrusion rapportent des crédits, même en cas d\'échec. Chaque échec réduit la prime ; après ' + G.getMaxTries() + ' échecs, le contrat est retiré.') + '</p>';
	st.contracts.forEach(function (c, i) {
		var m = mission(c), prime = G.getPrime(m.prime, c.tries);
		h += '<div class="contract" style="--c:' + hexColor(m.color) + '">' +
			'<img class="diff" src="img/mission_' + DIFF[c.diff] + '.png" alt="">' +
			'<div style="flex:1"><div class="corp">' + esc(m.corp) + ' <span class="muted">— niveau ' + c.gl + '</span></div>' +
			'<div class="obj">' + esc(m.short) + '</div><div class="det">' + esc(m.details) + '</div>' +
			'<div class="meta"><span>Prime : <b>' + fmt(prime) + ' cr.</b>' + (c.tries ? ' (' + c.tries + ' échec' + (c.tries > 1 ? 's' : '') + ')' : '') + '</span>' +
			(m.bonus ? '<span>Butin possible : ' + fmt(m.bonus) + ' cr.</span>' : '') +
			(m.tutorial ? '<span>Pas de limite de temps</span>' : '<span>Temps : ' + minutes(m.time) + '</span>') + '</div></div>' +
			'<button class="btn go" data-i="' + i + '">Lancer l\'intrusion</button></div>';
	});
	h += '</div></div>';
	el.innerHTML = h;
	Array.prototype.forEach.call(el.querySelectorAll('.go'), function (b) {
		b.onclick = function () { startMission(+b.getAttribute('data-i')); };
	});
}

// *** Logithèque
function icon(id) { return 'dockIcons/' + id + '.png'; }
function vDesc(v) {
	var s = v.desc.replace(/\[[^\]]*\]/g, '');
	return s.replace(/::p::/g, v.power).replace(/::info::/g, v.info).replace(/::pcombo::/g, v.power).replace(/::cc::/g, v.cc);
}
function viewShop(el) {
	var gl = level();
	var cats = [], byCat = {};
	D.virus.forEach(function (v) {
		if (HIDDEN[v.cat] || v.price <= 0) return;
		if (!byCat[v.cat]) { byCat[v.cat] = []; cats.push([v.cat, v.catName]); }
		byCat[v.cat].push(v);
	});
	var h = '<h2>Logithèque</h2><p class="muted">Achetez des virus pour vos decks et un chipset pour votre terminal. Certains se débloquent avec le niveau.</p>';
	cats.forEach(function (c) {
		h += '<h3>' + esc(c[1]) + '</h3><div class="grid">';
		byCat[c[0]].sort(function (a, b) { return a.level - b.level || a.price - b.price; }).forEach(function (v) {
			var owned = st.owned.indexOf(v.id) >= 0, locked = v.level > gl;
			h += '<div class="item' + (owned ? ' owned' : '') + (locked ? ' locked' : '') + '"><img class="ico" src="' + icon(v.id) + '" alt="">' +
				'<div><div class="nm">' + esc(v.name) + '</div><div class="ds">' + esc(vDesc(v)) + '</div><div class="pr">' +
				(v.cc ? '<span class="muted">Coût ' + v.cc + '</span>' : '') + (v.uses ? '<span class="muted">' + v.uses + ' util.</span>' : '') +
				(owned ? '<span class="tag">Possédé</span>' : locked ? '<span>Niveau ' + v.level + '</span>' :
					'<button class="btn buy" data-v="' + v.id + '"' + (st.money < v.price ? ' disabled' : '') + '>' + fmt(v.price) + ' cr.</button>') +
				'</div></div></div>';
		});
		h += '</div>';
	});
	h += '<h3>Chipsets</h3><p class="muted">Un seul chipset est installé à la fois (choix dans l\'onglet Decks).</p><div class="grid">';
	D.chipsets.slice().sort(function (a, b) { return a.level - b.level || a.price - b.price; }).forEach(function (c) {
		var owned = st.chips.indexOf(c.id) >= 0, locked = c.level > gl;
		h += '<div class="item' + (owned ? ' owned' : '') + (locked ? ' locked' : '') + '"><img class="ico" src="img/chip.png" alt="">' +
			'<div><div class="nm">' + esc(c.name) + '</div><div class="ds">' + esc(c.desc) + '</div><div class="pr">' +
			(owned ? '<span class="tag">Possédé</span>' : locked ? '<span>Niveau ' + c.level + '</span>' :
				'<button class="btn buyc" data-c="' + c.id + '"' + (st.money < c.price ? ' disabled' : '') + '>' + fmt(c.price) + ' cr.</button>') +
			'</div></div></div>';
	});
	h += '</div>';
	el.innerHTML = h;
	Array.prototype.forEach.call(el.querySelectorAll('.buy'), function (b) {
		b.onclick = function () {
			var v = VIR[b.getAttribute('data-v')];
			if (st.money < v.price) return;
			st.money -= v.price; st.owned.push(v.id);
			var d = st.decks.filter(function (x) { return x.content.length < MAX_DECK; })[0];
			if (d) d.content.push(v.id);
			save(); toast(v.name + ' acheté' + (d ? ', ajouté à « ' + d.name + ' »' : '')); render();
		};
	});
	Array.prototype.forEach.call(el.querySelectorAll('.buyc'), function (b) {
		b.onclick = function () {
			var c = CHIP[b.getAttribute('data-c')];
			if (st.money < c.price) return;
			st.money -= c.price; st.chips.push(c.id);
			if (!st.chip) st.chip = c.id;
			save(); toast('Chipset ' + c.name + ' acheté'); render();
		};
	});
}

// *** Decks
var curDeck = 0;
function viewDecks(el) {
	var d = st.decks[curDeck];
	var h = '<h2>Decks de virus</h2><p class="muted">Jusqu\'à ' + MAX_DECK + ' virus par deck. Le premier deck non vide est chargé au début de l\'intrusion ; ' +
		'les autres ne servent qu\'avec un virus Multi-Deck Pro. Touches 1 à 9 en jeu. Cliquez sur un virus pour l\'ajouter ou le retirer.</p>';
	h += '<div class="toolbar">' + st.decks.map(function (x, i) {
		return '<button class="btn' + (i === curDeck ? '' : ' sec') + ' dk" data-i="' + i + '">' + esc(x.name) + ' (' + x.content.length + ')</button>';
	}).join('') + '<button class="btn sec" id="rn">Renommer</button></div>';
	h += '<h3>' + esc(d.name) + '</h3><div class="deckslot">' + (d.content.length ? d.content.map(function (id, i) {
		return '<img src="' + icon(id) + '" title="' + esc(VIR[id].name) + ' — retirer" data-i="' + i + '" class="rm">';
	}).join('') : '<span class="muted">Deck vide</span>') + '</div>';
	h += '<h3>Vos virus</h3><div class="grid">';
	st.owned.forEach(function (id) {
		var v = VIR[id], n = d.content.filter(function (x) { return x === id; }).length;
		h += '<div class="item add' + (n ? ' sel' : '') + '" data-v="' + id + '" style="cursor:pointer"><img class="ico" src="' + icon(id) + '" alt="">' +
			'<div><div class="nm">' + esc(v.name) + '</div><div class="ds">' + esc(vDesc(v)) + '</div></div></div>';
	});
	h += '</div><h3>Chipset installé</h3><select id="chip"><option value="">Aucun</option>' + st.chips.map(function (c) {
		return '<option value="' + c + '"' + (st.chip === c ? ' selected' : '') + '>' + esc(CHIP[c].name) + '</option>';
	}).join('') + '</select>';
	el.innerHTML = h;
	Array.prototype.forEach.call(el.querySelectorAll('.dk'), function (b) { b.onclick = function () { curDeck = +b.getAttribute('data-i'); render(); }; });
	Array.prototype.forEach.call(el.querySelectorAll('.rm'), function (b) { b.onclick = function () { d.content.splice(+b.getAttribute('data-i'), 1); save(); render(); }; });
	Array.prototype.forEach.call(el.querySelectorAll('.add'), function (b) {
		b.onclick = function () {
			var id = b.getAttribute('data-v'), i = d.content.indexOf(id);
			if (i >= 0) d.content.splice(i, 1);
			else if (d.content.length >= MAX_DECK) { toast('Deck plein (' + MAX_DECK + ' virus)'); return; }
			else d.content.push(id);
			save(); render();
		};
	});
	$('rn').onclick = function () {
		var inp = document.createElement('input');
		inp.value = d.name; inp.maxLength = 24; inp.className = 'btn sec'; inp.style.cursor = 'text';
		this.replaceWith(inp); inp.focus(); inp.select();
		var done = function () { var n = inp.value.trim(); if (n) d.name = n.slice(0, 24); save(); render(); };
		inp.onblur = done;
		inp.onkeydown = function (e) { if (e.key === 'Enter') inp.blur(); else if (e.key === 'Escape') { inp.value = ''; inp.blur(); } };
	};
	$('chip').onchange = function () { st.chip = this.value || null; save(); toast(st.chip ? 'Chipset ' + CHIP[st.chip].name + ' installé' : 'Aucun chipset'); };
}

// *** Disque (fichiers copiés pendant les missions)
function viewDisk(el) {
	var h = '<h2>Disque</h2><p class="muted">Les fichiers copiés pendant vos intrusions (' + st.files.length + ' / ' + MAX_FILES + ', les plus anciens sont effacés).</p><div class="files">';
	if (!st.files.length) h += '<p class="muted">Aucun fichier pour l\'instant.</p>';
	st.files.slice().reverse().forEach(function (f) {
		h += '<details class="file"><summary>' + esc(f.name) + ' <span class="muted">— ' + esc(f.corp) + ', ' + esc(f.date) + '</span></summary><pre>' +
			esc(f.content || '(fichier sans contenu lisible)') + '</pre></details>';
	});
	el.innerHTML = h + '</div>';
}

// *** Profil
var GOALS = { crash: 'Systèmes plantés', corrup: 'Fichiers corrompus', log: 'Journaux effacés', av: 'Antivirus détruits', eextra: 'Extractions', mextra: 'PACK de crédits ouverts', passwd: 'Mots de passe trouvés' };
function viewProfile(el) {
	var gl = level(), nx = nextXp(), pc = nx < 9999 ? Math.min(100, Math.round((st.xp - G.getXp(gl)) / Math.max(1, nx - G.getXp(gl)) * 100)) : 100;
	var h = '<h2>' + esc(pseudo()) + '</h2><div class="bar" style="max-width:420px"><div style="width:' + pc + '%"></div></div>' +
		'<p class="muted">Niveau ' + gl + ' — ' + st.xp + ' XP' + (nx < 9999 ? ', niveau suivant à ' + nx + ' XP' : ' (niveau maximum)') + '</p>' +
		'<table class="stats"><tr><td>Missions jouées</td><td>' + st.stats.played + '</td></tr><tr><td>Missions réussies</td><td>' + st.stats.won + '</td></tr>' +
		'<tr><td>Antivirus détruits</td><td>' + st.stats.kills + '</td></tr><tr><td>Crédits gagnés au total</td><td>' + fmt(st.earned) + '</td></tr>';
	Object.keys(GOALS).forEach(function (g) { if (st.goals[g]) h += '<tr><td>' + GOALS[g] + '</td><td>' + st.goals[g] + '</td></tr>'; });
	h += '</table><h3>Options</h3>' +
		'<label class="opt"><input type="checkbox" id="o-sfx"' + (st.opts.sfx ? ' checked' : '') + '> Bruitages</label>' +
		'<label class="opt"><input type="checkbox" id="o-ambiant"' + (st.opts.ambiant ? ' checked' : '') + '> Ambiance sonore</label>' +
		'<label class="opt"><input type="checkbox" id="o-beat"' + (st.opts.beat ? ' checked' : '') + '> Musique</label>' +
		'<label class="opt"><input type="checkbox" id="o-low"' + (st.opts.low ? ' checked' : '') + '> Qualité graphique réduite</label>';
	h += '<h3>Historique</h3>' + (st.hist.length ? '<table class="stats">' + st.hist.slice(-15).reverse().map(function (x) {
		return '<tr><td>' + esc(x.date) + '</td><td>' + (x.ok ? '✔' : '✘') + ' ' + esc(x.corp) + ' (niv. ' + x.gl + ')</td><td>' + (x.gain ? '+' + fmt(x.gain) + ' cr.' : '') + '</td></tr>';
	}).join('') + '</table>' : '<p class="muted">Aucune mission.</p>');
	h += '<h3>Recommencer</h3><button class="btn sec" id="reset">Effacer ma partie</button>';
	el.innerHTML = h;
	['sfx', 'ambiant', 'beat', 'low'].forEach(function (k) { $('o-' + k).onchange = function () { st.opts[k] = this.checked; save(); }; });
	twoClicks($('reset'), 'Confirmer : tout effacer (argent, virus, niveau)', function () { st = fresh(); save(); tab = 'contrats'; render(); });
}

// *** Mission : client Flash d'origine dans Ruffle
var ruffleP = null, cur = null, player = null;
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
function deckParams() {
	var L = [];
	st.decks.forEach(function (d) { if (d.content.length) L.push({ _name: d.name, _content: d.content.slice() }); });
	if (!L.length) L.push({ _name: 'Deck 1', _content: st.owned.filter(function (id) { return !HIDDEN[VIR[id].cat]; }).slice(0, MAX_DECK) });
	return new HxSer.List(L);
}
function startMission(i) {
	var c = st.contracts[i], m = mission(c);
	cur = {
		c: c, m: m, done: false,
		init: {
			_sfxVer: 1, _musicVer: 1, _startUrl: 'start', _endUrl: 'end', _errorUrl: '',
			_iconsUrl: 'dockIcons/', _iconsVer: 1, _sfxUrl: 'sfx/',
			_seed: c.seed, _gl: c.gl, _m: HxSer.unserialize(m.ser), _decks: deckParams(),
			_chip: st.chip, _c: false, _bios: 0,
			_profile: { _uname: pseudo(), _ulevel: level(), _low: !!st.opts.low, _adult: false, _leet: false, _cfg: '',
				_sfx: !!st.opts.sfx, _ambiant: !!st.opts.ambiant, _beat: !!st.opts.beat }
		}
	};
	inMission = true; hud(); nav();
	var el = $('screen');
	el.innerHTML = '<div class="mission"><div class="stage" id="stage"><p class="muted" style="padding:12px">Chargement…</p></div>' +
		'<div class="panel" id="panel"></div></div><div class="toolbar"><button class="btn sec" id="tip">Autre conseil</button>' +
		'<button class="btn sec" id="quit">Quitter (compte comme un échec)</button><span class="muted">Cliquez dans le terminal avant d\'utiliser le clavier.</span></div>';
	panelAdd('Contrat : ' + m.corp, '<p>' + esc(m.short) + '</p><p class="muted">' + esc(m.details) + '</p>', true);
	twoClicks($('quit'), 'Confirmer l\'abandon (1 échec)', function () {
		if (cur && !cur.done) finish({ _success: false, _kills: 0, _valuables: new HxSer.List(), _storage: new HxSer.List(), _goals: new HxSer.List() }, true);
	});
	$('tip').onclick = function () { remote('_Com._anotherTip'); };
	ruffle().then(function () {
		window.RufflePlayer.config = { autoplay: 'on', unmuteOverlay: 'hidden', splashScreen: false, contextMenu: 'rightClickOnly', allowScriptAccess: true, preferredRenderer: 'wgpu-webgl', logLevel: 'error' };
		player = window.RufflePlayer.newest().createPlayer();
		player.id = 'intrusion';
		var s = $('stage'); s.innerHTML = ''; s.appendChild(player);
		player.ruffle().load({ url: 'swf/client.swf', allowScriptAccess: true, quality: st.opts.low ? 'low' : 'high' });
	}).catch(function () { $('stage').innerHTML = '<p style="padding:12px">Impossible de charger Ruffle.</p>'; });
}
function remote(path) {
	try { if (player && player.externalRemotingCall) player.externalRemotingCall('hackerConnect', path, 'ah'); } catch (e) { /* rien */ }
}
function panelAdd(title, html, top) {
	var p = $('panel'); if (!p) return;
	var d = document.createElement('div'); d.className = 'blk';
	d.innerHTML = '<b>' + esc(title) + '</b>' + html;
	if (top || !p.firstChild) p.appendChild(d); else p.insertBefore(d, p.children[1] || null);
	if (!top) p.scrollTop = 0;
}
function textHtml(s) { return '<div class="doc">' + esc(String(s).replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')) + '</div>'; }

// Pont ExternalConnection "hackerConnect" : appels JsMain.* du client Flash.
var JsMain = {
	initCnx: function () {},
	lockBar: function () {},
	print: function (title, str) { panelAdd(title, textHtml(str)); },
	printBriefing: function (short, full) { /* déjà affiché depuis le contrat */ },
	printTip: function (title, html) { panelAdd(title, '<div>' + String(html).replace(/<(?!\/?(p|b|i|strong|em|br)\b)[^>]*>/gi, '') + '</div>'); },
	printTutorial: function () {}, clearTutorial: function () {},
	embedVideo: function () {}, embedImage: function () {}
};
window.haxe = window.haxe || {};
window.haxe.remoting = window.haxe.remoting || {};
window.haxe.remoting.ExternalConnection = window.haxe.remoting.ExternalConnection || {};
window.haxe.remoting.ExternalConnection.doCall = function (name, path, params) {
	try {
		var a = HxSer.unserialize(params), f = JsMain[String(path).split('.').pop()];
		if (f) f.apply(null, a);
	} catch (e) { console.warn('[Intrusion] appel', path, e); }
	return 'n';
};

// Codec du client (remplace les échanges chiffrés avec le serveur Muxxu).
window.ktIntrusionInit = function () { return HxSer.serialize(cur ? cur.init : null); };
window.ktIntrusionLoad = function (url, s) {
	if (!cur) return HxSer.serialize(null);
	if (url === 'start') return HxSer.serialize({ _error: null, _init: cur.init });
	if (url === 'end') {
		var msg = HxSer.unserialize(s);
		if (msg && msg.c === 'MISSION_RESULT') finish(msg.args[0], false);
		return HxSer.serialize(new HxSer.Enum('_Message', 'SEND_OK', ['']));
	}
	return HxSer.serialize(null);
};
window.ktIntrusionDebrief = function () { setTimeout(showDebrief, 1500); };
window.ktIntrusionQuit = function () { if (cur && !cur.done) finish({ _success: false, _kills: 0, _valuables: new HxSer.List(), _storage: new HxSer.List(), _goals: new HxSer.List() }, true); else showDebrief(); };

function items(l) { return l && l.items ? l.items : (Array.isArray(l) ? l : []); }
function today() { var d = new Date(); return d.toLocaleDateString('fr-FR') + ' ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); }

function finish(end, immediate) {
	if (!cur || cur.done) return;
	cur.done = true;
	var c = cur.c, m = cur.m, gl0 = level();
	var ok = !!end._success, loot = 0, lootN = 0;
	items(end._valuables).forEach(function (id) { var v = D.valuables[id]; if (v) { loot += v.v; lootN++; } });
	var prime = ok ? G.getPrime(m.prime, c.tries) : 0;
	var gain = prime + loot;
	st.money += gain; st.earned += gain;
	st.stats.played++; if (ok) st.stats.won++;
	st.stats.kills += end._kills || 0;
	items(end._goals).forEach(function (g) { st.goals[g._gid] = (st.goals[g._gid] || 0) + g._n; });
	var files = items(end._storage);
	files.forEach(function (f) { st.files.push({ name: f._name, content: f._content, corp: m.corp, date: today() }); });
	while (st.files.length > MAX_FILES) st.files.shift();
	var idx = st.contracts.indexOf(c);
	if (ok) { st.xp += m.xp; if (idx >= 0) st.contracts.splice(idx, 1); }
	else { c.tries++; if (c.tries >= G.getMaxTries() && idx >= 0) st.contracts.splice(idx, 1); }
	st.hist.push({ date: today(), ok: ok, corp: m.corp, gl: c.gl, gain: gain });
	if (st.hist.length > 100) st.hist.shift();
	refreshContracts();
	save();
	cur.result = { ok: ok, prime: prime, loot: loot, lootN: lootN, kills: end._kills || 0, rt: end._rt, files: files.length, up: level() > gl0 };
	try { parent.postMessage({ type: 'kotiontwin:score', score: st.earned, extra: { niveau: level() } }, '*'); } catch (e) { /* hors du site */ }
	if (immediate) showDebrief();
}

function showDebrief() {
	if (!cur || !cur.result) return;
	var r = cur.result, m = cur.m;
	try { if (player) player.remove(); } catch (e) { /* rien */ }
	player = null; inMission = false;
	hud(); nav();
	var h = '<div class="debrief"><img class="banner" src="img/debriefing_' + (r.ok ? 'success' : 'failure') + '.png" alt="' + (r.ok ? 'Mission accomplie' : 'Échec de la mission') + '">' +
		'<p><b>' + esc(m.corp) + '</b> — ' + esc(m.short) + '</p><table>' +
		(r.ok ? '<tr><td>Prime</td><td>' + fmt(r.prime) + ' cr.</td></tr><tr><td>Expérience</td><td>+' + m.xp + ' XP</td></tr>' : '<tr><td>Prime</td><td>aucune</td></tr>') +
		'<tr><td>Butin (' + r.lootN + ' PACK)</td><td>' + fmt(r.loot) + ' cr.</td></tr>' +
		'<tr><td>Antivirus détruits</td><td>' + r.kills + '</td></tr>' +
		(r.files ? '<tr><td>Fichiers copiés</td><td>' + r.files + ' (onglet Disque)</td></tr>' : '') + '</table>' +
		(r.up ? '<p><img src="img/levelUp.png" alt="" style="vertical-align:middle"> <b>Niveau ' + level() + ' atteint !</b>' + (D.virus.concat(D.chipsets).some(function (x) { return x.level === level() && x.price > 0; }) ? ' De nouveaux virus et chipsets sont disponibles à la logithèque.' : '') + '</p>' : '') +
		'<div class="toolbar"><button class="btn" id="back">Retour aux contrats</button></div></div>';
	$('screen').innerHTML = h;
	$('back').onclick = function () { cur = null; tab = 'contrats'; render(); };
	if (r.up) toast('Niveau ' + level() + ' !');
}

// Page fermée pendant une intrusion : le contrat compte un échec.
window.addEventListener('beforeunload', function () { if (cur && !cur.done && inMission) { cur.c.tries++; save(); } });

refreshContracts();
render();
})();
