/* Teacher Story (Motion Twin, 2013) — version solo pour KotionTwin : page, client Flash dans Ruffle, écrans du site.
 * Le client Flash parle à un faux serveur (js/serveur.js, window.KtTs) : ses requêtes « Codec » sont interceptées
 * dans window.fetch, ses changements de page (« javascript: ») reviennent par window.ktTs.
 * Sauvegarde dans le localStorage (clé kotiontwin:teacher-story). */
(function () {
'use strict';
var RUFFLE = ['../../vendor/ruffle/ruffle.js', 'https://cdn.jsdelivr.net/npm/@ruffle-rs/ruffle@0.7.1/ruffle.js'];
var SAVE = 'kotiontwin:teacher-story';
var SWF = 'swf/client.swf?v=1';
var KEY = 'kotion';                 // clé du Codec : données « en clair » (mode FAKE du Codec Motion Twin)
var G = window.KtTs, D = window.KtTsData, H = window.KtHx;
var URLS = {
	next: "javascript:ktTs('suivant')//", ranking: "javascript:ktTs('prof')//", gift: "javascript:ktTs('prof')//",
	levelUp: 'kt.local/niveau', missionDone: 'kt.local/mission', home: 'kt.local/maison', hat: 'kt.local/chapeau',
	action: 'kt.local/action'
};
var params = new URLSearchParams(location.search);

function $(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function toast(m) {
	var t = $('toast'); t.innerHTML = m; t.className = 'on';
	clearTimeout(toast.h); toast.h = setTimeout(function () { t.className = ''; }, 4000);
}
function note(v) { return (Math.round(v * 10) / 10).toString().replace('.', ','); }
function plural(n, s) { return n + ' ' + s + (n > 1 ? 's' : ''); }

// Icônes des compétences (images du site d'origine, nommées comme les constructeurs du code source)
var COMP_ICON = {
	12: 'GoToBoard', 13: 'Exercice', 14: 'Cogitate', 0: 'Exam', 1: 'Seriously', 2: 'CounterAttack', 3: 'Sacrifice',
	4: 'SuperBook', 5: 'LangageAid', 6: 'Anecdote', 7: 'MathBump', 8: 'BigClean', 9: 'Projector', 10: 'AllAttentive',
	11: 'BonusKill', 15: 'ExtensiveTeach', 16: 'BigTeach', 17: 'BigHardTeach', 18: 'Hypnotism', 19: 'CoolTeach',
	20: 'OtherBigClean', 21: 'TeachingFlick', 22: 'AcademicBomb', 23: 'LifeTransfer', 24: 'BestTestTeach', 25: 'BestMoreAttention',
	26: 'Critic_0', 27: 'Critic_1', 28: 'Critic_2', 29: 'SelfControl_0', 30: 'SelfControl_1', 31: 'SelfControl_2',
	32: 'SelfControl_3', 33: 'SelfControl_4', 34: 'Fear', 35: 'BestHeal_0', 36: 'BestHeal_1', 37: 'Speaker', 38: 'Buyer_0',
	39: 'Buyer_1', 40: 'BestRest_0', 41: 'BestRest_1', 42: 'BestRest_2', 43: 'BestSuperAttack', 44: 'PotionUser_0',
	45: 'PotionUser_1', 46: 'More_Turn_0', 47: 'More_Turn_1', 48: 'More_Slot_0', 49: 'More_Slot_1', 50: 'More_Class_0',
	51: 'More_Class_1', 52: 'Reveal_0', 53: 'Reveal_1', 54: 'Reveal_2', 55: 'Reveal_3', 56: 'Resist_0', 57: 'Resist_1',
	58: 'Resist_2', 59: 'Resist_3', 60: 'Resist_4', 61: 'Resist_5', 62: 'Magneto_0', 63: 'Magneto_1', 64: 'MoreHelper'
};
var OBJ_ICON = { 0: 'Heal_0', 1: 'Heal_1', 2: 'Heal_2', 3: 'Sponge', 4: 'SuperAttack_0', 5: 'SuperAttack_1' };
var HELPER_ICON = ['eddy', 'peggy', 'tizoc', 'muzot', 'dwayne', 'tippex', 'nuke', 'sherlock'];
var DIFF = ['Facile', 'Normale', 'Difficile', 'Infernale'];
function compIcon(c) { return 'img/comps/' + (COMP_ICON[c] || 'Unknown') + '.png'; }
// Textes des tables : {life}, {boredom}… → petites icônes
function rich(s) {
	return esc(s).replace(/\{(life2?|boredom)\}/g, function (m, k) { return '<img class="ic" src="img/icons/' + k + '.png" alt="">'; })
		.replace(/::OBJHEAL::/g, 'des').replace(/\n/g, ' ');
}

// *** Sauvegarde
var st = load();
function load() {
	try { var s = JSON.parse(localStorage.getItem(SAVE) || 'null', reviver); if (s && s.v === G.VERSION) return s; } catch (e) { console.warn(e); }
	return null;
}
function reviver(k, v) { return v && typeof v === 'object' && v.$date ? new Date(v.$date) : v; }
function save() {
	try { localStorage.setItem(SAVE, JSON.stringify(st, function (k, v) { return this[k] instanceof Date ? { $date: this[k].getTime() } : v; })); }
	catch (e) { toast('Sauvegarde impossible (stockage plein ?)'); }
}
var lastScore = -1;
function sendScore() {
	if (!st) return;
	var s = G.score(st);
	if (s === lastScore) return;
	lastScore = s;
	try { parent.postMessage({ type: 'kotiontwin:score', score: s, extra: { niveau: st.prof.niveau, missions: st.prof.stats.missionsReussies } }, '*'); } catch (e) { /* hors du site */ }
}

// *** Faux serveur : requêtes du client Flash
function codecOut(v) { return KEY + H.serialize(v); }
function codecIn(body) {
	var d = new URLSearchParams(body).get('__d');
	if (d == null) return null;
	if (d.indexOf(KEY) === 0) d = d.slice(KEY.length);
	return d ? H.unserialize(d) : null;
}
var origFetch = window.fetch.bind(window);
window.fetch = function (input, init) {
	var url = input instanceof Request ? input.url : String(input);
	var m = /kt\.local\/(\w+)/.exec(url);
	if (m) {
		var bodyP = input instanceof Request ? input.clone().text() : Promise.resolve(init && init.body ? String(init.body) : '');
		return bodyP.then(function (body) {
			var rep = null;
			try { rep = serveur(m[1], codecIn(body)); }
			catch (e) { console.error('Teacher Story : erreur du serveur', e); toast('Erreur du serveur : ' + esc(e && e.message || e)); rep = null; }
			return new Response(codecOut(rep), { status: 200, headers: { 'Content-Type': 'text/plain' } });
		});
	}
	var mm = /^https?:\/\/[^/]*\/(music|img)\/(.+)$/.exec(url);
	if (mm && url.indexOf(location.host) < 0) return origFetch(mm[1] + '/' + mm[2]);
	return origFetch(input, init);
};
function serveur(what, data) {
	if (!st) return null;
	switch (what) {
	case 'action':
		var rep = G.action(st, data); save();
		setTimeout(dump, 0);
		return rep;
	case 'niveau':
		setTimeout(function () { dump(); if (st.prof.choixNiveau.length) toast('<b>Niveau ' + st.prof.niveau + ' !</b> Choisissez une compétence dans l\'onglet Compétences.'); }, 0);
		return null;
	case 'mission': return null;
	case 'chapeau':
		if (data && typeof data._hat === 'number') { st.prof.chapeau.h = data._hat; save(); }
		return true;
	case 'maison': return true;
	}
	return null;
}

// État exact du cours, lu dans le client (retouche ktDump du SWF)
var dumpStr = null;
window.ktDump = function (s) { dumpStr = s; };
function dump() {
	if (!player || !st || !st.periode) return false;
	dumpStr = null;
	try { player._js('mousewheel', []); } catch (e) { console.warn('Teacher Story : lecture de l\'état impossible', e); return false; }
	if (!dumpStr) return false;
	try { G.etat(st, dumpStr); } catch (e) { console.error(e); return false; }
	G.niveauAtteint(st);
	save(); renderHud(); renderSide(); sendScore();
	if (tab === 'competences' || tab === 'objets') renderTab();
	return true;
}

// Rappels du client Flash vers la page (panneau latéral du site d'origine)
window._updateMark = function (sid, v) {
	var el = document.querySelector('[data-sid="' + sid + '"] .n');
	if (el) { el.textContent = note(v); el.parentNode.classList.add('flash'); setTimeout(function () { el.parentNode.classList.remove('flash'); }, 900); }
};
window._updateXP = function () { };
window._updateGold = function (v) { var el = $('hudor'); if (el) el.textContent = v; };
window._updateObject = function () { };
window._openBank = function () { toast('Pas de banque ici : l\'or se gagne en cours et en mission.'); };
window.ktTs = function (what) { setTimeout(function () { nav(what); }, 0); };

function nav(what) {
	if (what === 'suivant') {
		if (!st || !st.periode) return;
		dump();
		G.suivant(st); save(); sendScore();
		stopFlash(); go();
	} else if (what === 'prof') { setTab('prof'); }
}

// *** Ruffle
var ruffleP = null, player = null;
function loadScript(src) {
	return new Promise(function (ok, ko) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
}
function ruffle() {
	if (!ruffleP) {
		window.RufflePlayer = window.RufflePlayer || {};
		window.RufflePlayer.config = {
			autoplay: 'on', unmuteOverlay: 'hidden', splashScreen: false, contextMenu: 'rightClickOnly',
			preferredRenderer: params.get('rendu') || 'wgpu-webgl', allowScriptAccess: true, logLevel: 'error',
			openUrlMode: 'allow'
		};
		ruffleP = loadScript(RUFFLE[0]).catch(function () { return loadScript(RUFFLE[1]); });
		ruffleP.catch(function () { ruffleP = null; });
	}
	return ruffleP;
}
function stopFlash() {
	if (player) { try { player.remove(); } catch (e) { /* rien */ } player = null; }
	$('stage').innerHTML = '';
}
function startFlash() {
	stopFlash();
	$('screen').hidden = true; $('stage').hidden = false;
	var ci = G.clientInit(st, URLS);
	var data = KEY + H.serialize(ci);
	ruffle().then(function () {
		player = window.RufflePlayer.newest().createPlayer();
		player.id = 'flash';
		$('stage').appendChild(player);
		player.load({
			url: SWF, allowScriptAccess: true,
			parameters: { k: KEY, d: data, lang: 'fr', dom: 'kotiontwin', sound: String(st.son == null ? 11 : st.son) }
		});
	}).catch(function () { $('stage').innerHTML = '<p class="err">Impossible de charger Ruffle.</p>'; });
}

// *** Affichage
function go() {
	renderHud(); renderSide(); renderNav(); renderTab();
	if (!st) { stopFlash(); screen(htmlNouveau()); return; }
	if (st.ecran === 'jeu' && st.periode) { if (!player) startFlash(); return; }
	stopFlash();
	if (st.ecran === 'missions') screen(htmlMissions());
	else if (st.ecran === 'bilanCours') screen(htmlBilanCours());
	else if (st.ecran === 'bilanMission') screen(htmlBilanMission());
	else { st.ecran = st.periode ? 'jeu' : 'missions'; if (!st.periode && !st.propositions.length) G.proposerMissions(st); save(); go(); }
}
function screen(h) {
	$('stage').hidden = true;
	var s = $('screen'); s.hidden = false; s.innerHTML = h;
}

function renderHud() {
	var h = $('hud');
	if (!st) { h.innerHTML = ''; return; }
	var p = st.prof, need = G.xpForLevel(p.niveau);
	var objs = Object.keys(p.objets).filter(function (k) { return p.objets[k] > 0 && D.objets[k]; }).map(function (k) {
		return '<span class="obj" title="' + esc(D.objets[k].name) + '"><img src="img/matos/' + (OBJ_ICON[k] || 'Replay') + '.png" alt="">' + p.objets[k] + '</span>';
	}).join('');
	h.innerHTML = '<div class="who"><b>' + esc(p.nom) + '</b> · niveau <b>' + p.niveau + '</b>' +
		'<div class="xpbar" title="Expérience : ' + p.xp + ' / ' + need + '"><i style="width:' + Math.min(100, Math.round(100 * p.xp / need)) + '%"></i><span>' + p.xp + ' / ' + need + ' XP</span></div></div>' +
		'<div class="stats"><span title="Or"><img src="img/icons/gold1.png" alt=""><b id="hudor">' + p.or + '</b></span>' +
		'<span title="Self-control"><img src="img/icons/heart.png" alt="">' + Math.min(p.sc, G.maxSelfControl(p)) + ' / ' + G.maxSelfControl(p) + '</span>' + objs + '</div>' +
		(p.choixNiveau.length ? '<button class="btn lvl" data-go="competences">Nouvelle compétence à choisir !</button>' : '');
}

function renderSide() {
	var mb = $('mission'), cb = $('classe');
	if (!st || !st.mission) {
		mb.innerHTML = '<h3>Pas de mission</h3><p class="muted">Choisissez une classe pour commencer.</p>';
		cb.innerHTML = ''; return;
	}
	var m = st.mission, per = st.periode;
	var where = !per ? '' : per.type === G.TP.Lesson ? 'En cours' : per.type === G.TP.Break ? 'Salle des profs' : 'À la maison';
	mb.innerHTML = '<h3>' + esc(m.classe) + ' · ' + esc(G.SUBJECTS[m.matiere]) + '</h3>' +
		'<div class="muted">' + esc(m.ecole) + ' · ' + DIFF[m.difficulte] + '</div>' +
		'<div class="prog">Cours ' + Math.min(m.lecons, m.faites + (per && per.type === G.TP.Lesson ? 1 : 0)) + ' / ' + m.lecons + (where ? ' · <b>' + where + '</b>' : '') + '</div>' +
		'<ul class="objs">' + m.objectifs.map(function (o) {
			var s = G.objectiveState(m, o);
			return '<li class="' + (s.ok ? 'ok' : '') + (o.main ? ' main' : '') + '">' + esc(s.txt) + ' <span class="val">' + esc(s.val) + '</span></li>';
		}).join('') + '</ul>';
	var avant = per && per.notesAvant;
	cb.innerHTML = '<h3>Élèves <span class="muted">moyenne ' + note(G.average(m.eleves)) + '</span></h3><ul class="pupils">' +
		m.eleves.slice().sort(function (a, b) { return b.note - a.note; }).map(function (s) {
			var g = avant ? s.note - avant[s.id] : 0;
			var c = D.caracteres[s.car];
			return '<li data-sid="' + s.id + '" title="' + esc(c && c.name ? c.name + (c.desc ? ' : ' + c.desc : '') : '') + '">' +
				'<span class="nm">' + (s.sexe ? '♀' : '♂') + ' ' + esc(s.prenom) + '</span>' +
				'<span class="car">' + esc(c && c.name || '') + '</span>' +
				'<span class="n ' + (s.note >= 10 ? 'good' : 'bad') + '">' + note(s.note) + '</span>' +
				(g > 0 ? '<span class="gain">+' + note(g) + '</span>' : '') + '</li>';
		}).join('') + '</ul>';
}

var TABS = [['classe', 'Ma classe'], ['competences', 'Compétences'], ['objets', 'Objets & collection'], ['journal', 'Journal'], ['prof', 'Mon prof']];
var tab = 'classe';
function renderNav() {
	$('nav').innerHTML = st ? TABS.map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') : '';
}
function setTab(t) { tab = t; renderNav(); renderTab(); $('nav').scrollIntoView({ behavior: 'smooth', block: 'start' }); }

function renderTab() {
	var el = $('tab');
	if (!st) { el.innerHTML = htmlAide(); return; }
	var p = st.prof;
	if (tab === 'classe') el.innerHTML = htmlClasse();
	else if (tab === 'competences') {
		var h = '';
		if (p.choixNiveau.length) {
			h += '<h2>Niveau ' + p.niveau + ' : choisissez une compétence' + (p.choixNiveau.length > 1 ? ' (' + p.choixNiveau.length + ' en attente)' : '') + '</h2>' +
				'<div class="cards">' + p.choixNiveau[0].map(function (c) { return compCard(c, '<button class="btn" data-comp="' + c + '">Apprendre</button>'); }).join('') + '</div>' +
				'<p class="muted">Les nouvelles actions apparaissent dans la barre d\'actions au prochain cours.</p>';
		}
		h += '<h2>Vos compétences</h2>' + (p.comps.length ? '<div class="cards">' + p.comps.map(function (c) { return compCard(c, ''); }).join('') + '</div>' :
			'<p class="muted">Aucune pour l\'instant : chaque niveau gagné vous en fait choisir une.</p>');
		el.innerHTML = h;
	} else if (tab === 'objets') {
		var objs = D.objets.filter(function (o) { return o.id < 6; }).map(function (o) {
			var n = p.objets[o.id] || 0;
			return '<div class="card' + (n ? '' : ' off') + '"><img class="pic" src="img/matos/' + OBJ_ICON[o.id] + '.png" alt=""><div><div class="t">' + esc(o.name) + ' × ' + n + '</div>' +
				'<div class="d">' + rich(o.desc) + '</div><div class="muted">' + esc(o.flavor || '') + ' En boutique : ' + o.pack.map(function (q, i) { return q + ' pour ' + o.cost[i] + ' or'; }).join(', ') + '.</div></div></div>';
		}).join('');
		var coll = Object.keys(p.collection).filter(function (k) { return p.collection[k] > 0; });
		el.innerHTML = '<h2>Objets</h2><div class="cards">' + objs + '</div>' +
			'<p class="muted">Les objets s\'achètent avec de l\'or au distributeur de la salle des profs ou à la maison, et s\'utilisent en cours.</p>' +
			'<h2>Collection</h2>' + (coll.length ? '<div class="cards">' + coll.map(function (k) {
				var c = D.collection[k]; return '<div class="card"><div><div class="t">' + esc(c.name) + ' × ' + p.collection[k] + '</div><div class="d">' + esc(c.desc || '') + '</div></div></div>';
			}).join('') + '</div>' : '<p class="muted">Confisquez des objets à vos élèves (action « Ramasser ») pour remplir votre collection.</p>');
	} else if (tab === 'journal') {
		el.innerHTML = '<h2>Journal</h2><ul class="log">' + (st.journal || []).map(function (j) {
			var d = new Date(j.t); return '<li><span class="muted">' + d.toLocaleDateString('fr-FR') + ' ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + '</span> ' + esc(j.txt) + '</li>';
		}).join('') + '</ul>';
	} else if (tab === 'prof') {
		var s = p.stats;
		el.innerHTML = '<h2>' + esc(p.nom) + ', professeur de niveau ' + p.niveau + '</h2>' +
			'<div class="cols"><div><h3>Carrière</h3><ul class="facts"><li>Cours donnés : <b>' + s.cours + '</b> (dont <b>' + s.reussis + '</b> où toute la classe a progressé)</li>' +
			'<li>Missions : <b>' + s.missionsReussies + '</b> réussies sur ' + s.missions + '</li><li>Meilleure moyenne de classe : <b>' + note(s.meilleureMoyenne) + '/20</b></li>' +
			'<li>Score KotionTwin (expérience totale) : <b>' + G.score(st) + '</b></li></ul>' +
			'<h3>Assistants disponibles en salle des profs</h3><div class="helpers">' + p.helpers.map(function (hh) {
				var d = D.assistants[hh]; return '<span title="' + esc(d.desc) + '"><img src="img/icons/assist_' + HELPER_ICON[hh] + '.png" alt=""> ' + esc(d.name) + '</span>';
			}).join('') + '</div><p class="muted">Un assistant coûte 10 or et vous accompagne au cours suivant. D\'autres arrivent avec les niveaux.</p></div>' +
			'<div><h3>Chapeaux</h3><p class="muted">' + plural(p.chapeau.av.length - 1, 'chapeau') + ' débloqué' + (p.chapeau.av.length > 2 ? 's' : '') + ' (un tous les deux niveaux). Changez-en à la maison, devant le miroir.</p>' +
			'<h3>Partie</h3><p><label>Nom du professeur : <input id="nom" value="' + esc(p.nom) + '" maxlength="24"></label> <button class="btn sec" id="renommer">Renommer</button></p>' +
			'<p><button class="btn sec" id="reset">Recommencer une carrière</button></p>' +
			'<p class="muted">La partie est sauvegardée dans ce navigateur. Le score du site est l\'expérience totale du professeur.</p></div></div>';
	}
}
function compCard(c, btn) {
	var d = D.competences[c];
	var desc = d.desc;
	if (d.type === 0 && d.action && d.action.length) { var a = D.actions[d.action[0]]; desc = 'Nouvelle action de cours : ' + a.desc + ' (recharge ' + a.cd + ' tours)'; }
	return '<div class="card"><img class="pic" src="' + compIcon(c) + '" alt="" onerror="this.src=\'img/comps/Unknown.png\'"><div><div class="t">' + esc(d.name) + '</div>' +
		'<div class="d">' + rich(desc || '') + '</div>' + btn + '</div></div>';
}
function htmlClasse() {
	if (!st.mission) return '<h2>Ma classe</h2><p class="muted">Pas de classe pour l\'instant.</p>';
	var m = st.mission;
	return '<h2>' + esc(m.classe) + ', ' + esc(m.ecole) + '</h2><p>Matière : <b>' + esc(G.SUBJECTS[m.matiere]) + '</b> · difficulté <b>' + DIFF[m.difficulte] +
		'</b> · moyenne de départ ' + note(m.moyenneDepart) + '/20 · moyenne actuelle <b>' + note(G.average(m.eleves)) + '/20</b></p>' +
		'<table class="tbl"><tr><th>Élève</th><th>Caractère</th><th>Note</th><th>Progrès</th><th>Dernier cours</th></tr>' +
		m.eleves.map(function (s) {
			var c = D.caracteres[s.car];
			return '<tr><td>' + esc(s.prenom) + (s.hostile ? ' <span class="bad" title="Élève hostile">⚡</span>' : '') + '</td><td title="' + esc(c && c.desc || '') + '">' + esc(c && c.name || 'Normal') + '</td>' +
				'<td class="' + (s.note >= 10 ? 'good' : 'bad') + '">' + note(s.note) + '</td><td>' + (s.note > s.noteDepart ? '+' + note(s.note - s.noteDepart) : '—') + '</td>' +
				'<td>' + (s.dernierGain >= 0 ? '+' + note(s.dernierGain) : '—') + '</td></tr>';
		}).join('') + '</table>' +
		'<p class="muted">À chaque cours, un élève dont vous videz la barre de savoir progresse : +2 au premier rang, +1 au milieu, rien au fond. ' +
		'« Corriger des exercices » ajoute ensuite +0,5 à ceux qui ont progressé.</p>';
}
function htmlAide() {
	return '<h2>Teacher Story</h2><p>Vous êtes professeur. Votre mission : vaincre la bêtise de vos élèves pour faire progresser leur note, ' +
		'sans perdre votre self-control. Chaque mission est une classe à suivre pendant quelques cours, entre la salle des profs et votre maison.</p>';
}

function htmlNouveau() {
	var pseudo = '';
	try { pseudo = (JSON.parse(localStorage.getItem('kotiontwin:v1')) || {}).pseudo || ''; } catch (e) { /* rien */ }
	return '<div class="panel welcome"><img src="img/Charlotte.png" alt="" class="char"><div><h2>Bienvenue dans l\'Éducation nationale !</h2>' +
		'<p>Votre carrière de professeur commence. Choisissez une classe, puis passez vos journées entre la <b>salle des profs</b>, ' +
		'la <b>salle de classe</b> et votre <b>maison</b>. En cours, chaque action coûte du temps ; les élèves turbulents vous font perdre du self-control.</p>' +
		'<p><label>Nom de votre professeur : <input id="newnom" maxlength="24" value="' + esc(pseudo ? 'M. ' + pseudo : '') + '" placeholder="M. Norray"></label></p>' +
		'<p><button class="btn" id="start">Commencer ma carrière</button></p></div></div>';
}

function htmlMissions() {
	var p = st.prof;
	var reveal = [0, 2, 5, 8, 99][G.TP && (p.comps.filter(function (c) { return [52, 53, 54, 55].indexOf(c) >= 0; }).length)] || 0;
	return '<div class="panel"><h2>Choisissez votre prochaine classe</h2><div class="missions">' + st.propositions.map(function (m, i) {
		var revealed = m.eleves.slice(0, reveal);
		return '<div class="mcard"><div class="mt">' + esc(m.classe) + ' <span class="diff d' + m.difficulte + '">' + DIFF[m.difficulte] + '</span></div>' +
			'<div class="muted">' + esc(m.ecole) + '</div>' +
			'<p><b>' + esc(G.SUBJECTS[m.matiere]) + '</b> · ' + plural(m.eleves.length, 'élève') + ' · ' + plural(m.lecons, 'cours') + '<br>Moyenne actuelle : ' + note(m.moyenneDepart) + '/20</p>' +
			'<ul class="objs">' + m.objectifs.map(function (o) {
				var s = G.objectiveState(m, o);
				return '<li class="' + (o.main ? 'main' : '') + '">' + esc(s.txt) + '<br><span class="muted">+' + o.xp + ' XP, +' + o.or + ' or' + (o.objet != null ? ', ' + esc(D.objets[o.objet].name) : '') + '</span></li>';
			}).join('') + '</ul>' +
			(revealed.length ? '<div class="psy"><b>Dossiers du psy :</b> ' + revealed.map(function (s) { var c = D.caracteres[s.car]; return esc(s.prenom) + ' (' + esc(c && c.name || 'normal') + ')'; }).join(', ') + '</div>' : '') +
			'<button class="btn" data-mission="' + i + '">Prendre cette classe</button></div>';
	}).join('') + '</div></div>';
}

function htmlBilanCours() {
	var b = st.bilanCours || {}, m = st.mission;
	var titre = b.fin === 14 ? 'Victoire : toute la classe a progressé !' : b.fin === 12 ? 'Vous avez craqué…' : 'Ding ! Fin du cours';
	var next = st.periode && st.periode.type === G.TP.Rest ? 'Rentrer à la maison' : 'Aller en salle des profs';
	return '<div class="panel"><h2>' + titre + '</h2>' +
		'<p>Moyenne de la classe : <b>' + note(b.moyenne || 0) + '/20</b> · +' + (b.xp || 0) + ' XP · +' + (b.or || 0) + ' or' + (b.fin === 12 ? ' (moitié moins)' : '') + '</p>' +
		'<table class="tbl"><tr><th>Élève</th><th>Avant</th><th>Après</th></tr>' + (b.eleves || []).map(function (e) {
			return '<tr><td>' + esc(e.prenom) + '</td><td>' + note(e.avant) + '</td><td class="' + (e.gain > 0 ? 'good' : '') + '">' + note(e.apres) + (e.gain > 0 ? ' (+' + note(e.gain) + ')' : e.fini ? ' (fini au fond)' : '') + '</td></tr>';
		}).join('') + '</table>' +
		(b.fin === 12 ? '<p class="bad">Votre self-control est tombé à zéro : reposez-vous avant le prochain cours.</p>' : '') +
		(st.prof.choixNiveau.length ? '<p class="lvlup">Niveau ' + st.prof.niveau + ' atteint ! <button class="btn" data-go="competences">Choisir une compétence</button></p>' : '') +
		'<p>Cours ' + m.faites + ' sur ' + m.lecons + '. <button class="btn" id="continuer">' + next + '</button></p></div>';
}

function htmlBilanMission() {
	var b = st.bilanMission;
	if (!b) return htmlMissions();
	return '<div class="panel mission-end"><img src="img/' + (b.reussie ? 'victory1.png' : 'gameover.png') + '" alt="" class="big"><div>' +
		'<h2>' + (b.reussie ? 'Mission réussie !' : 'Mission ratée…') + '</h2><p>' + esc(b.mission.classe) + ', ' + esc(b.mission.ecole) + ' · moyenne finale <b>' + note(b.moyenne) + '/20</b> (départ ' + note(b.mission.moyenneDepart) + ')</p>' +
		'<ul class="objs">' + b.objectifs.map(function (o) {
			return '<li class="' + (o.ok ? 'ok' : 'ko') + (o.main ? ' main' : '') + '">' + esc(o.txt) + ' <span class="val">' + esc(o.val) + '</span>' +
				(o.ok ? '<br><span class="muted">+' + o.xp + ' XP, +' + o.or + ' or' + (o.objet != null ? ', ' + esc(D.objets[o.objet].name) : '') + '</span>' : '') + '</li>';
		}).join('') + '</ul>' +
		'<p>Gains : <b>+' + b.xp + ' XP</b>, <b>+' + b.or + ' or</b>' + (b.reussie ? '' : ' (divisés par deux : l\'objectif principal est raté)') + '.</p>' +
		(st.prof.choixNiveau.length ? '<p class="lvlup">Niveau ' + st.prof.niveau + ' atteint ! <button class="btn" data-go="competences">Choisir une compétence</button></p>' : '') +
		'<p><button class="btn" id="autre">Choisir une nouvelle classe</button></p></div></div>';
}

// *** Clics
document.addEventListener('click', function (ev) {
	var t = ev.target.closest('button, [data-go]');
	if (!t) return;
	if (t.dataset.tab) { setTab(t.dataset.tab); return; }
	if (t.dataset.go) { setTab(t.dataset.go); return; }
	if (t.id === 'start') {
		var nom = ($('newnom').value || '').trim() || 'M. Norray';
		st = G.nouvellePartie(nom); save(); go(); return;
	}
	if (t.dataset.mission != null) { G.choisirMission(st, +t.dataset.mission); save(); go(); return; }
	if (t.id === 'continuer') { st.ecran = 'jeu'; save(); go(); return; }
	if (t.id === 'autre') { st.bilanMission = null; G.proposerMissions(st); save(); go(); return; }
	if (t.dataset.comp != null) {
		if (G.choisirCompetence(st, +t.dataset.comp)) toast('Compétence apprise : <b>' + esc(D.competences[+t.dataset.comp].name) + '</b>');
		save(); renderHud(); renderTab(); return;
	}
	if (t.id === 'renommer') { var n = ($('nom').value || '').trim(); if (n) { st.prof.nom = n.slice(0, 24); save(); renderHud(); toast('C\'est noté.'); } return; }
	if (t.id === 'reset') {
		if (confirm('Effacer définitivement votre professeur et recommencer ?')) { stopFlash(); st = null; localStorage.removeItem(SAVE); tab = 'classe'; go(); }
	}
});

// pour les tests automatiques
window.KtTsUi = { state: function () { return st; }, save: save, go: go, dump: dump, restart: function () { stopFlash(); go(); } };

go();
sendScore();
})();
