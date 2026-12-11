/* Teacher Story (Motion Twin, 2013) — faux serveur pour la version solo de KotionTwin.
 *
 * Le client Flash d'origine contient toute la logique d'un cours (logic.Solver) et rejoue lui-même les actions déjà
 * jouées. Le serveur d'origine (missions, élèves, progression du professeur) n'est pas dans l'archive : il est refait
 * ici. Après chaque action, la page lit l'état exact du Solver dans le client (retouche « ktDump », voir
 * src/teacher-story/patch_client.py) et en tire la note des élèves, l'or, les objets, l'expérience et la fin du cours.
 *
 * Toutes les énumérations sont envoyées par index (les noms de constructeurs du client sont obfusqués).
 */
(function () {
'use strict';
var H = window.KtHx, D = window.KtTsData;
function E(e, i) { return { e: e, i: i, a: Array.prototype.slice.call(arguments, 2) }; }

var VERSION = 1;

// *** Index des énumérations (tables data.ods du client)
var A = {   // _TAction
	Teach: 0, What: 1, Answer: 2, MoreAttention: 3, Smite: 4, HardTeach: 5, UseObject: 6, Swap: 7, Clean: 8,
	TestTeach: 9, Grab: 10, Buy: 11, ChoosePet: 12, MoreSlots: 13,
	Rest: 70, HMoreXp: 71, WakeUp: 72, HBonusReward: 73, SRRerollHelper: 75, HRerollHelper: 76, ChooseHelper: 77,
	SRMoreXp: 78, SRBonusReward: 79, Coffee: 80, StartLesson: 81
};
var PET_ACTIONS = [];
for (var pa = 48; pa <= 69; pa++) PET_ACTIONS.push(pa);
var BASE_ACTIONS = [A.Teach, A.What, A.Answer, A.MoreAttention, A.Smite, A.HardTeach, A.UseObject, A.Swap, A.Clean,
	A.TestTeach, A.Grab, A.ChoosePet, A.MoreSlots];
var BREAK_ACTIONS = [A.StartLesson, A.Coffee, A.SRMoreXp, A.SRBonusReward, A.SRRerollHelper, A.ChooseHelper, A.UseObject, A.Buy];
var REST_ACTIONS = [A.WakeUp, A.Rest, A.HMoreXp, A.HBonusReward, A.HRerollHelper, A.ChooseHelper, A.UseObject, A.Buy];
var SUBJECTS = ['Sciences', 'Histoire', 'Mathématiques'];          // _sb : S_Science, S_History, S_Math
var TP = { Lesson: 0, Break: 1, Rest: 2, Ill: 3, NeedMission: 4 }; // _tp
var C = {   // _TComp passives utiles côté serveur
	SelfControl: [29, 30, 31, 32, 33], MoreTurn: [46, 47], MoreClass: [50, 51], Reveal: [52, 53, 54, 55], MoreHelper: 64
};
var START_PA = 10, START_SELFCONTROL = 20, BREAK_PA = 1, REST_PA = 1;
var START_HELPERS = [0, 1, 2], ALL_HELPERS = [0, 1, 2, 3, 4, 5, 6, 7];
var STUDENT_CHAR_BASE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];           // Std_V1… (caractères communs)
var FIRST_MISSION_CHARS = [12, 41, 18, 9, 1];                       // Gros dormeur, Tapageur, Timide, Nul, Appliqué
var BASE_NOTE = [{ n: [2, 3], w: 5 }, { n: [4, 5], w: 12 }, { n: [6], w: 20 }, { n: [7, 8], w: 30 }, { n: [9], w: 20 },
	{ n: [10], w: 8 }, { n: [11], w: 2 }, { n: [12], w: 2 }, { n: [13], w: 1 }];
var SEATS = [];
[2, 4, 6].forEach(function (y) { [2, 4, 5, 7, 8, 10].forEach(function (x) { SEATS.push({ x: x, y: y }); }); });
var HATS = [1, 2, 3, 4, 5, 6, 7, 8];

// Noms d'élèves et d'établissements (le générateur du site d'origine n'est pas dans l'archive)
var PRENOMS = [
	['Théo', 'Nathan', 'Rémi', 'David', 'Nicolas', 'Joachim', 'Marius', 'Charles-Édouard', 'Barnabé', 'Henri', 'Kevin',
		'Lucas', 'Hugo', 'Enzo', 'Maxime', 'Jordan', 'Kylian', 'Gaspard', 'Anatole', 'Baptiste', 'Jules', 'Léo', 'Arthur',
		'Mathis', 'Dylan', 'Bryan', 'Corentin', 'Quentin', 'Romain', 'Tristan', 'Gédéon', 'Firmin', 'Octave', 'Ludovic'],
	['Suzette', 'Barbara', 'Anna', 'Marie-Charlotte', 'Louise', 'Kimberley', 'Emma', 'Inès', 'Maëlys', 'Georgette', 'Chloé',
		'Léa', 'Manon', 'Camille', 'Jade', 'Zoé', 'Clémence', 'Pauline', 'Océane', 'Jennifer', 'Brenda', 'Capucine',
		'Héloïse', 'Margaux', 'Jessica', 'Cindy', 'Ophélie', 'Gertrude', 'Mireille', 'Apolline', 'Rose', 'Lily']
];
var NOMS = ['Dugenoux', 'Glandu', 'Chelou', 'Marcelin', 'Du Gouellec', 'Dugland', 'Boulon', 'Ingénu', 'Bragoche',
	'Legaffeur', 'Breloque', 'Gromeau', 'Béluchon', 'Molart', 'Chérasse', 'Ratinier', 'Delaporte', 'Lemol', 'Boulay',
	'Duflot', 'Molasse', 'Fasol', 'Chikiboum', 'Poulolo', 'Boussion', 'Boulagne', "D'Argentot", 'Gromollard', 'Grolard',
	'Labute', 'Malfait', 'Monsallot', 'Soulard', 'Cajoux', 'Dechavalle', 'Farinoux', 'Clapet', 'Jolibois'];
var ECOLES = ['Collège', 'Collège', 'Lycée', 'École', 'Institut', 'Pensionnat', 'Collège privé', 'Lycée technique'];
var PATRONS = ['Jean Moulin', 'Victor Hugo', 'Jules Ferry', 'Marie Curie', 'Louis Pasteur', 'Jean Jaurès',
	'Pierre de Coubertin', 'Albert Camus', 'Jules Verne', 'Simone Veil', 'Paul Langevin', 'Émile Zola', 'des Tilleuls',
	'du Bois Joli', 'des Trois Fontaines', 'Saint-Exupéry', 'Georges Brassens', 'Jacques Prévert', 'Chuck Norris'];

// *** Hasard reproductible
function rng(seed) {
	var s = (seed >>> 0) || 1;
	return function (n) { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return n == null ? s / 4294967296 : s % n; };
}
function pick(r, a) { return a[r(a.length)]; }
function shuffle(r, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = r(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function weighted(r, list) {
	var tot = 0; list.forEach(function (x) { tot += x.w; });
	var v = r(tot); for (var i = 0; i < list.length; i++) { if (v < list[i].w) return list[i]; v -= list[i].w; }
	return list[list.length - 1];
}
function round1(v) { return Math.round(v * 10) / 10; }

// *** Progression du professeur
function xpForLevel(l) { return 15 + 10 * l; }       // expérience pour passer du niveau l au niveau l+1
function countComps(p, list) { return list.filter(function (c) { return p.comps.indexOf(c) >= 0; }).length; }
function maxSelfControl(p) { return START_SELFCONTROL + 3 * countComps(p, C.SelfControl); }
function lessonPa(p) { return START_PA + countComps(p, C.MoreTurn); }

function compAvailable(p, c) {
	var d = D.competences[c];
	if (p.comps.indexOf(c) >= 0) return false;
	if (d.pre != null && p.comps.indexOf(d.pre) < 0) return false;
	if (d.disable != null && p.comps.indexOf(d.disable) >= 0) return false;
	if (d.minLevel != null && d.minLevel > p.niveau) return false;
	return true;
}

function newProf(nom) {
	return {
		nom: nom || 'Prof', niveau: 0, xp: 0, or: 60, sc: START_SELFCONTROL, comps: [], objets: { 0: 2, 3: 1 },
		collection: {}, chapeau: { h: 0, av: [0] }, tuto: [], helpers: START_HELPERS.slice(), choixNiveau: [],
		stats: { cours: 0, reussis: 0, missions: 0, missionsReussies: 0, meilleureMoyenne: 0 }
	};
}

// *** Missions
function genStudent(r, prof, diff, idx, seat, first) {
	var sex = r(2);
	var note = pick(r, weighted(r, BASE_NOTE).n);
	note = Math.max(1, Math.min(15, note - (diff >= 2 ? r(2) : 0)));
	var lvl = prof.niveau;
	var ch;
	if (first) ch = FIRST_MISSION_CHARS[idx % FIRST_MISSION_CHARS.length];
	else {
		var cands = [];
		D.caracteres.forEach(function (c) {
			if (c.id === 0 || c.level > lvl + diff) return;
			var w = c.rare < 0 ? 40 : [30, 20, 12, 6, 3][c.rare] || 2;
			if (c.rare >= 2) w += diff * 3;
			cands.push({ c: c.id, w: w });
		});
		ch = weighted(r, cands).c;
	}
	var cd = D.caracteres[ch];
	var iq = r(5) - 2;
	var s = {
		id: idx + 1, prenom: pick(r, PRENOMS[sex]), sexe: sex, note: note, noteDepart: note, iq: iq, car: ch,
		niveau: Math.max(0, Math.floor(lvl * 0.8) + diff), ennui: r(2) + (diff > 1 ? 1 : 0), ennuiMax: 2 + r(2) + (diff > 2 ? 1 : 0),
		hostile: r(100) < 10 + cd.hostility * 8 + diff * 5, pet: pick(r, PET_ACTIONS), petConnu: false,
		seat: seat, dernierGain: -1
	};
	return s;
}

function lifeBar(s) {
	// Student.getNextLifeBar du serveur d'origine
	var next = Math.max(0, Math.floor(s.note - s.noteDepart));
	var base = [2, 2, 3, 3, 4, 4, 5];
	var res = base[Math.max(0, Math.min(6, s.iq + 3))] + Math.floor(next / 3);
	var mod = (D.caracteres[0].modKnow || 0) + (D.caracteres[s.car].modKnow || 0);
	if (mod !== 0) res = Math.max(1, res + mod);
	return Math.max(1, res);
}

function average(students) {
	if (!students.length) return 0;
	var t = 0; students.forEach(function (s) { t += s.note; }); return t / students.length;
}

function genMission(seed, prof, first) {
	var r = rng(seed);
	var diff = first ? 0 : Math.min(3, r(2) + (prof.niveau >= 4 ? r(2) : 0) + (prof.niveau >= 10 ? 1 : 0));
	var n = first ? 8 : Math.min(18, 8 + Math.floor(prof.niveau / 2) + r(3) + diff);
	var lessons = first ? 3 : 3 + r(3) + (diff >= 2 ? 1 : 0);
	var seats = shuffle(r, SEATS).slice(0, n);
	var students = [], noms = {};
	for (var i = 0; i < n; i++) {
		var s = genStudent(r, prof, diff, i, seats[i], first);
		for (var k = 0; k < 8 && noms[s.prenom]; k++) s.prenom = pick(r, PRENOMS[s.sexe]);
		noms[s.prenom] = 1; students.push(s);
	}
	var avg0 = average(students);
	var target = round1(avg0 + lessons * (0.55 + 0.05 * diff));
	var objs = [{ type: 'moyenne', v: target, main: true }];
	var extras = shuffle(r, ['mentionAB', 'redoublants', 'perso', 'mentionB']).slice(0, first ? 1 : 1 + r(2));
	extras.forEach(function (t) {
		if (t === 'mentionAB') objs.push({ type: 'mentionAB', n: Math.max(1, Math.round(n * (0.2 + 0.05 * diff))), seuil: 12 });
		if (t === 'mentionB') objs.push({ type: 'mentionB', n: Math.max(1, Math.round(n * 0.1)), seuil: 14 });
		if (t === 'redoublants') objs.push({ type: 'redoublants', n: Math.max(0, Math.round(n * (0.35 - 0.05 * diff))) });
		if (t === 'perso') {
			var low = students.slice().sort(function (a, b) { return a.note - b.note; })[0];
			objs.push({ type: 'perso', sid: low.id, v: Math.min(20, Math.ceil(low.note + 2 + lessons * 0.5)) });
		}
	});
	objs.forEach(function (o, k) {
		var base = 6 + 3 * diff + 2 * lessons;
		o.xp = o.main ? base * 2 : base;
		o.or = (o.main ? 30 : 15) + diff * 10 + r(10);
		if (!o.main && r(3) === 0) o.objet = pick(r, [0, 1, 3, 4]);
	});
	var subject = r(3);
	return {
		seed: seed, ecole: pick(r, ECOLES) + ' ' + pick(r, PATRONS), classe: pick(r, ['6e', '5e', '4e', '3e', '2nde', '1re', 'Tle']) + ' ' + 'ABCDEF'[r(6)],
		matiere: subject, difficulte: diff, lecons: lessons, faites: 0, eleves: students, objectifs: objs,
		moyenneDepart: round1(avg0)
	};
}

function objectiveState(m, o) {
	var st = m.eleves;
	switch (o.type) {
	case 'moyenne': return { ok: average(st) >= o.v - 1e-9, txt: 'Moyenne de la classe à ' + o.v + '/20', val: round1(average(st)) + '/20' };
	case 'mentionAB': var c1 = st.filter(function (s) { return s.note >= o.seuil; }).length;
		return { ok: c1 >= o.n, txt: o.n + ' élève' + (o.n > 1 ? 's' : '') + ' avec mention assez bien (' + o.seuil + '/20)', val: c1 + '/' + o.n };
	case 'mentionB': var c2 = st.filter(function (s) { return s.note >= o.seuil; }).length;
		return { ok: c2 >= o.n, txt: o.n + ' élève' + (o.n > 1 ? 's' : '') + ' avec mention bien (' + o.seuil + '/20)', val: c2 + '/' + o.n };
	case 'redoublants': var c3 = st.filter(function (s) { return s.note < 10; }).length;
		return { ok: c3 <= o.n, txt: (o.n === 0 ? 'Aucun redoublant' : o.n + ' redoublant' + (o.n > 1 ? 's' : '') + ' au maximum') + ' (moins de 10/20)', val: c3 + ' sous la moyenne' };
	case 'perso': var s = st.filter(function (x) { return x.id === o.sid; })[0];
		return { ok: s && s.note >= o.v, txt: (s ? s.prenom : '?') + ' doit avoir ' + o.v + '/20', val: s ? round1(s.note) + '/20' : '' };
	}
	return { ok: false, txt: '?', val: '' };
}

// *** Données envoyées au client Flash
function studentData(s, withPos) {
	return {
		_i: s.id, _m: s.sexe, _h: !!s.hostile, _f: s.prenom, _lf: lifeBar(s), _sb: s.ennui, _mb: s.ennuiMax,
		_ss: H.list([]), _r: s.iq, _ch: E('_SChar', s.car), _p: withPos === false ? null : { _x: s.seat.x, _y: s.seat.y },
		_pet: { _a: E('_TAction', s.pet), _k: !!s.petConnu }, _n: s.note, _fn: s.noteDepart, _l: s.niveau,
		_late: 0, _new: 0, _lastReward: s.dernierGain, _u: null, _gift: null
	};
}

function teacherActions(p, type) {
	if (type === TP.Lesson) {
		var acts = BASE_ACTIONS.slice();
		p.comps.forEach(function (c) {
			var d = D.competences[c];
			if (d.type === 0 && d.action) d.action.forEach(function (a) { if (acts.indexOf(a) < 0) acts.push(a); });
		});
		return acts;
	}
	return type === TP.Break ? BREAK_ACTIONS : REST_ACTIONS;
}

function buildClientInit(st, urls) {
	var p = st.prof, m = st.mission, per = st.periode;
	var type = per.type;
	var isLesson = type === TP.Lesson;
	var paMax = isLesson ? lessonPa(p) : (type === TP.Break ? BREAK_PA : REST_PA);
	var pa = isLesson ? paMax : per.paRestant;
	var objs = [];
	Object.keys(p.objets).forEach(function (k) { if (p.objets[k] > 0) objs.push({ _o: E('_TObject', +k), _n: p.objets[k] }); });
	var seats = SEATS.map(function (s) { return { _x: s.x, _y: s.y }; });
	var helpers = null;
	if (!isLesson && per.helper == null) {
		var av = p.helpers.slice();
		helpers = { _cur: per.helpersProposes.map(function (h) { return E('_Helper', h); }), _av: av.map(function (h) { return E('_Helper', h); }) };
	}
	var now = new Date();
	var period;
	if (isLesson) period = E('_tp', TP.Lesson, E('_sb', m.matiere));
	else if (!m) period = E('_tp', TP.NeedMission);
	else period = E('_tp', type);
	var lessonIdx = m ? m.faites : 0;
	return {
		_period: period,
		_extra: {
			_urlNext: urls.next, _urlRanking: urls.ranking, _urlLevelUp: urls.levelUp, _urlMissionDone: urls.missionDone,
			_userName: p.nom, _urlHome: urls.home, _urlHat: urls.hat, _urlGift: urls.gift
		},
		_solverInit: {
			_seed: per.seed, _leftActions: isLesson ? null : pa, _subject: m ? E('_sb', m.matiere) : null,
			_teacherData: {
				_pr: lessonIdx % 2, _am: lessonIdx % 2 === 0, _s: Math.max(1, Math.min(p.sc, maxSelfControl(p))), _ms: maxSelfControl(p),
				_p: pa, _mp: paMax, _l: p.niveau, _pp: 0, _i: seats, _o: objs, _ys: p.anneeSeed || 1234, _llt: 0,
				_act: teacherActions(p, isLesson ? TP.Lesson : type).map(function (a) { return E('_TAction', a); }),
				_cps: p.comps.map(function (c) { return E('_TComp', c); }), _ill: null, _grade: 0,
				_helper: isLesson && per.helper != null ? E('_Helper', per.helper) : null,
				_avHelpers: helpers
			},
			_students: m ? m.eleves.map(function (s) { return studentData(s); }) : [],
			_ultima: null, _launch: [], _extraInv: [], _wm: null
		},
		_actions: per.actions.map(function (a) { return a; }),
		_actionUrl: urls.action,
		_tutorialData: p.tuto.slice(),
		_delivery: false,
		_gold: p.or,
		_hat: { _h: p.chapeau.h, _av: p.chapeau.av.slice() },
		_time: { _last: now, _now: now },
		_home: null,
		_picture: false,
		_hp: true,
		_div: 1.0,
		_freePlay: false
	};
}

// *** Lecture de l'état du Solver (noms de champs obfusqués par obfu9, même hachage dans tout le client)
var F = {
	sTeacher: '\b#uG', sStudents: 'Xme_\u0001', sLogs: ']Jo\\\u0002', sTurn: 'e^{7',
	tGold: '&Q\u0001O', tSc: '\u0006~7\u0013\u0003', tScMax: '\u0018w\u000eX\u0003', tObjects: 'C2\u001c\u0006',
	tCollection: '\u0018R\u0012\u0010\u0003', oStock: 't\rV)\u0001',
	stId: '\u000f$', stNote: 'mP]=', stSeat: '\u0015\u0017gA', seatX: 'P\u0001', seatY: 'j\u0001'
};
var LOG = { Error: 7, StudentHit: 1, Dead: 12, Ring: 13, Success: 14, TriggerObject: 31, Loot: 35, Bought: 45, XP: 46,
	ExtraAdd: 47, ExtraReward: 50, RerollHelpers: 55, ChooseHelper: 56, TeacherAction: 6 };

function isLog(x) { return x && typeof x.e === 'string' && x.e.indexOf('L0g') === 0; }

function readDump(str) {
	var v = H.unserialize(str);
	if (!v || !v.f) throw new Error('état du jeu illisible');
	var f = v.f, t = f[F.sTeacher] && f[F.sTeacher].f;
	var res = { turn: f[F.sTurn], fin: null, helper: null, xp: 0, orBonus: 0, loot: [], eleves: {}, logs: [], helpersProposes: null, helperChoisi: null };
	Object.keys(f).forEach(function (k) {
		var x = f[k];
		if (isLog(x) && (x.i === LOG.Dead || x.i === LOG.Ring || x.i === LOG.Success)) res.fin = x.i;
		if (x && x.e === '_Helper') res.helper = x.i;
	});
	if (t) {
		res.or = t[F.tGold]; res.sc = t[F.tSc]; res.scMax = t[F.tScMax];
		res.objets = {};
		var ob = t[F.tObjects]; if (ob && ob.ihash) Object.keys(ob.ihash).forEach(function (k) { res.objets[k] = ob.ihash[k][F.oStock] || 0; });
		res.collection = {};
		var co = t[F.tCollection]; if (co && co.ihash) Object.keys(co.ihash).forEach(function (k) { res.collection[k] = co.ihash[k]; });
	}
	(f[F.sStudents] || []).forEach(function (s) {
		var sf = s.f; var seat = sf[F.stSeat];
		res.eleves[sf[F.stId]] = { note: sf[F.stNote], seat: seat ? { x: seat[F.seatX], y: seat[F.seatY] } : null, fini: false };
	});
	(f[F.sLogs] || []).forEach(function (l) {
		(l.list || []).forEach(function (x) {
			if (!isLog(x)) return;
			if (x.i === LOG.XP) res.xp += x.a[1] || 0;
			else if (x.i === LOG.ExtraAdd) res.orBonus += x.a[0] || 0;
			else if (x.i === LOG.StudentHit && x.a[6] != null && res.eleves[x.a[0]]) res.eleves[x.a[0]].fini = true;
			else if (x.i === LOG.Loot && x.a[0]) res.loot.push(x.a[0].i);
			else if (x.i === LOG.RerollHelpers) res.helpersProposes = (x.a[0] || []).map(function (h) { return h.i; });
			else if (x.i === LOG.ChooseHelper) res.helperChoisi = x.a[0].i;
			if (x.i === LOG.Dead || x.i === LOG.Ring || x.i === LOG.Success) res.fin = x.i;
		});
	});
	return res;
}

// *** Partie
var Game = {
	VERSION: VERSION, A: A, TP: TP, SUBJECTS: SUBJECTS, xpForLevel: xpForLevel, maxSelfControl: maxSelfControl,
	lessonPa: lessonPa, objectiveState: objectiveState, average: average, lifeBar: lifeBar, round1: round1,

	nouvellePartie: function (nom) {
		var seed = (Date.now() ^ (Math.random() * 1e9)) >>> 0;
		var st = { v: VERSION, prof: newProf(nom), mission: null, periode: null, propositions: [], seed: seed, journal: [] };
		st.prof.anneeSeed = seed % 100000;
		Game.proposerMissions(st, true);
		return st;
	},

	proposerMissions: function (st, first) {
		var r = rng(st.seed = (st.seed * 1103515245 + 12345) >>> 0);
		var n = 2 + countComps(st.prof, C.MoreClass);
		st.propositions = [];
		for (var i = 0; i < n; i++) st.propositions.push(genMission(r(4294967295) + 1, st.prof, first && i === 0));
		st.ecran = 'missions';
	},

	choisirMission: function (st, i) {
		var m = st.propositions[i];
		if (!m) return;
		st.mission = m; st.propositions = [];
		Game.nouvellePeriode(st, TP.Break);
		Game.journal(st, 'Nouvelle mission : ' + m.classe + ', ' + m.ecole + ' (' + SUBJECTS[m.matiere] + ', ' + m.lecons + ' cours).');
		st.ecran = 'jeu';
	},

	nouvellePeriode: function (st, type) {
		var r = rng(st.seed = (st.seed * 1103515245 + 12345) >>> 0);
		var prev = st.periode;
		var helper = prev && prev.type !== TP.Lesson ? prev.helper : null;
		var av = st.prof.helpers.slice();
		var nProp = Math.min(av.length, 3 + (st.prof.comps.indexOf(C.MoreHelper) >= 0 ? 1 : 0));
		st.periode = {
			type: type, seed: r(1000000) + 1, actions: [], paRestant: type === TP.Break ? BREAK_PA : REST_PA,
			helper: type === TP.Lesson ? helper : null, helpersProposes: shuffle(r, av).slice(0, nProp),
			depart: { or: st.prof.or, sc: st.prof.sc, xp: 0 }, xpLu: 0, dump: null
		};
		if (type === TP.Lesson) {
			st.periode.notesAvant = {};
			st.mission.eleves.forEach(function (s) { st.periode.notesAvant[s.id] = s.note; });
		}
	},

	clientInit: function (st, urls) { return buildClientInit(st, urls); },

	// Une action envoyée par le client (SendAction désérialisée)
	action: function (st, sa) {
		var per = st.periode;
		per.actions.push(sa);
		if (sa._tu && sa._tu.length) sa._tu.forEach(function (k) { if (st.prof.tuto.indexOf(k) < 0) st.prof.tuto.push(k); });
		return { _r: sa._r, _ok: true, _leftAct: null, _url: null };
	},

	// État lu dans le client après une action
	etat: function (st, dumpStr) {
		var d = readDump(dumpStr);
		var per = st.periode, p = st.prof;
		per.dump = d;
		var dxp = d.xp - per.xpLu;
		if (dxp > 0) { p.xp += dxp; per.xpLu = d.xp; }
		if (typeof d.or === 'number') p.or = d.or + d.orBonus;
		if (typeof d.sc === 'number') p.sc = d.sc;
		if (d.objets) { Object.keys(d.objets).forEach(function (k) { p.objets[k] = d.objets[k]; }); }
		if (d.collection) Object.keys(d.collection).forEach(function (k) { p.collection[k] = Math.max(p.collection[k] || 0, d.collection[k]); });
		if (st.mission) st.mission.eleves.forEach(function (s) {
			var e = d.eleves[s.id];
			if (!e) return;
			if (typeof e.note === 'number') s.note = e.note;
			if (per.type === TP.Lesson && e.seat) s.seatFin = e.seat;
		});
		if (per.type !== TP.Lesson) {
			if (d.helperChoisi != null) per.helper = d.helperChoisi;
			else if (d.helper != null) per.helper = d.helper;
			if (d.helpersProposes) per.helpersProposes = d.helpersProposes;
			per.paRestant = Math.max(0, (per.type === TP.Break ? BREAK_PA : REST_PA) -
				per.actions.filter(function (a) { var dd = D.actions[a._a.i]; return dd && dd.cost > 0; }).length);
		}
		return d;
	},

	niveauAtteint: function (st) {
		var p = st.prof, ups = 0;
		while (p.xp >= xpForLevel(p.niveau)) { p.xp -= xpForLevel(p.niveau); p.niveau++; ups++; p.choixNiveau.push(Game.tirerCompetences(st)); }
		if (ups) {
			// un chapeau débloqué tous les 2 niveaux
			HATS.forEach(function (h, k) { if (p.niveau >= (k + 1) * 2 && p.chapeau.av.indexOf(h) < 0) p.chapeau.av.push(h); });
			if (p.niveau >= 3 && p.helpers.length < ALL_HELPERS.length) {
				ALL_HELPERS.forEach(function (h) { if (p.helpers.indexOf(h) < 0 && p.helpers.length < 3 + Math.floor(p.niveau / 3)) p.helpers.push(h); });
			}
			Game.journal(st, 'Niveau ' + p.niveau + ' atteint !');
		}
		return ups;
	},

	tirerCompetences: function (st) {
		var p = st.prof, r = rng(st.seed = (st.seed * 1103515245 + 12345) >>> 0);
		var av = D.competences.filter(function (c) { return compAvailable(p, c.id); }).map(function (c) { return c.id; });
		var act = shuffle(r, av.filter(function (c) { return D.competences[c].type === 0; }));
		var pas = shuffle(r, av.filter(function (c) { return D.competences[c].type !== 0; }));
		var out = [];
		if (act.length) out.push(act[0]);
		if (pas.length) out.push(pas[0]);
		var rest = shuffle(r, act.slice(1).concat(pas.slice(1)));
		while (out.length < 3 && rest.length) out.push(rest.shift());
		return out;
	},

	choisirCompetence: function (st, c) {
		var p = st.prof;
		var choix = p.choixNiveau[0];
		if (!choix || choix.indexOf(c) < 0) return false;
		// les choix tirés avant d'autres compétences peuvent être devenus invalides : on vérifie à nouveau
		if (!compAvailable(p, c)) { p.choixNiveau[0] = Game.tirerCompetences(st); return false; }
		p.comps.push(c); p.choixNiveau.shift();
		if (C.SelfControl.indexOf(c) >= 0) p.sc += 3;
		Game.journal(st, 'Nouvelle compétence : ' + D.competences[c].name + '.');
		return true;
	},

	// Le client demande la suite (fin de cours, fin de pause, réveil)
	suivant: function (st) {
		var per = st.periode, m = st.mission, p = st.prof;
		if (!per) return null;
		if (per.type === TP.Lesson) {
			var d = per.dump || {};
			var res = { fin: d.fin, eleves: [], xp: d.xp || 0, or: 0, loot: d.loot || [] };
			var gainOr = 0;
			m.eleves.forEach(function (s) {
				var avant = per.notesAvant[s.id], e = d.eleves && d.eleves[s.id];
				var gain = round1(s.note - avant);
				var fini = !!(e && e.fini) || gain > 0;
				s.dernierGain = fini ? Math.max(0, gain) : -1;
				if (s.seatFin) { s.seat = s.seatFin; delete s.seatFin; }
				if (fini) gainOr += 2;
				res.eleves.push({ id: s.id, prenom: s.prenom, avant: avant, apres: s.note, gain: gain, fini: fini });
			});
			if (d.fin === LOG.Success) gainOr += 10;
			if (d.fin === LOG.Dead) { p.sc = Math.max(1, Math.round(maxSelfControl(p) * 0.3)); gainOr = Math.floor(gainOr / 2); }
			p.or += gainOr; res.or = gainOr;
			p.stats.cours++;
			if (d.fin === LOG.Success) p.stats.reussis++;
			m.faites++;
			res.moyenne = round1(average(m.eleves));
			p.stats.meilleureMoyenne = Math.max(p.stats.meilleureMoyenne, res.moyenne);
			Game.journal(st, 'Cours ' + m.faites + '/' + m.lecons + ' : ' + (d.fin === LOG.Success ? 'toute la classe a progressé !' :
				d.fin === LOG.Dead ? 'vous avez craqué…' : 'la cloche a sonné.') + ' Moyenne ' + res.moyenne + '/20.');
			Game.niveauAtteint(st);
			st.bilanCours = res;
			if (m.faites >= m.lecons) {
				Game.finMission(st);
				st.periode = null;
				st.ecran = 'bilanMission';
			} else {
				Game.nouvellePeriode(st, m.faites % 2 === 0 ? TP.Rest : TP.Break);
				st.ecran = 'bilanCours';
			}
			return st.ecran;
		}
		// pause ou maison : cours suivant (après la maison, d'abord la salle des profs)
		if (!m) { Game.proposerMissions(st); st.periode = null; return st.ecran; }
		if (per.type === TP.Rest) { Game.nouvellePeriode(st, TP.Break); st.periode.helper = null; }
		else Game.nouvellePeriode(st, TP.Lesson);
		st.ecran = 'jeu';
		return st.ecran;
	},

	finMission: function (st) {
		var m = st.mission, p = st.prof;
		var bilan = { mission: m, objectifs: [], xp: 0, or: 0, objets: [] };
		var mainOk = false;
		m.objectifs.forEach(function (o) {
			var s = objectiveState(m, o);
			bilan.objectifs.push({ txt: s.txt, val: s.val, ok: s.ok, main: !!o.main, xp: o.xp, or: o.or, objet: o.objet });
			if (s.ok) {
				bilan.xp += o.xp; bilan.or += o.or;
				if (o.objet != null) { p.objets[o.objet] = (p.objets[o.objet] || 0) + 1; bilan.objets.push(o.objet); }
				if (o.main) mainOk = true;
			}
		});
		if (!mainOk) { bilan.xp = Math.floor(bilan.xp / 2); bilan.or = Math.floor(bilan.or / 2); }
		p.xp += bilan.xp; p.or += bilan.or;
		p.stats.missions++; if (mainOk) p.stats.missionsReussies++;
		bilan.reussie = mainOk;
		bilan.moyenne = round1(average(m.eleves));
		Game.journal(st, 'Mission ' + (mainOk ? 'réussie' : 'ratée') + ' (' + m.classe + ', ' + m.ecole + ') : +' + bilan.xp + ' XP, +' + bilan.or + ' or.');
		Game.niveauAtteint(st);
		st.bilanMission = bilan;
		st.mission = null;
		p.sc = maxSelfControl(p);   // les vacances entre deux missions
	},

	journal: function (st, txt) {
		st.journal = st.journal || [];
		st.journal.unshift({ t: Date.now(), txt: txt });
		if (st.journal.length > 60) st.journal.length = 60;
	},

	score: function (st) {
		var p = st.prof;
		var tot = 0; for (var l = 0; l < p.niveau; l++) tot += xpForLevel(l);
		return tot + p.xp;
	},

	readDump: readDump
};

window.KtTs = Game;
})();
