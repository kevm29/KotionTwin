/* La Brute — moteur d'origine porté en JavaScript.
 *
 * Portage fidèle de Muxxu/LaBrute/src/com (Data.hx, Gladiator.hx, Arena.hx) et de
 * libs-haxe2/mt/Rand.hx (Motion Twin, CC BY-NC-SA 4.0). Les nombres JS et ceux de
 * Flash 8 (AVM1) suivent les mêmes règles (doubles, opérations bit à bit sur 32 bits),
 * donc un combat calculé ici est identique à celui que rejoue le client Flash.
 *
 * Utilisable dans le navigateur (window.LaBrute) et dans Node (require).
 */
(function (root) {
'use strict';

// ---------------------------------------------------------------- mt.Rand
function Rand(seed) {
	this.seed = (seed < 0 ? -seed : seed) + 131;
}
Rand.prototype.int = function () {
	return (this.seed = (this.seed * 16807) % 0x7FFFFFFF) & 0x3FFFFFFF;
};
Rand.prototype.random = function (n) { return this.int() % n; };
Rand.prototype.rand = function () { return (this.int() % 10007) / 10007.0; };
Rand.prototype.addSeed = function (d) {
	this.seed = ((this.seed + d) % 0x7FFFFFFF) & 0x3FFFFFFF;
	if (this.seed === 0) this.seed = d + 1;
};
Rand.prototype.initSeed = function (n, k) {
	if (k == null) k = 5;
	for (var i = 0; i < k; i++) {
		n ^= (n << 7) & 0x2b5b2500;
		n ^= (n << 15) & 0x1b8b0000;
		n ^= n >>> 16;
		n &= 0x3FFFFFFF;
		var h = 5381;
		h = (h << 5) + h + (n & 0xFF);
		h = (h << 5) + h + ((n >> 8) & 0xFF);
		h = (h << 5) + h + ((n >> 16) & 0xFF);
		h = (h << 5) + h + (n >> 24);
		n = h & 0x3FFFFFFF;
	}
	this.seed = (n & 0x1FFFFFFF) + 131;
};

// ---------------------------------------------------------------- Data
var PERMANENTS = ['SUPER_FORCE', 'SUPER_AGILITY', 'SUPER_SPEED', 'SUPER_LIFE', 'IMMORTALITY', 'BLADE_MASTER',
	'BRAWL_MASTER', 'VIGILANCE', 'PUGNACITY', 'TWISTER', 'SHIELD', 'ARMOR', 'LEATHER_SKIN', 'UNTOUCHABLE',
	'VANDALISM', 'CHOC', 'BLUNT_MASTER', 'MERCILESS', 'SURVIVAL', 'LEAD_BONES', 'BALLERINA', 'STAYER',
	'WARM_BLOODED', 'INCREVABLE', 'DIESEL', 'COUNTER', 'IRON_HEAD'];
var SUPERS_N = ['THIEF', 'BRUTE', 'MEDECINE', 'NET', 'BOMB', 'GRAB', 'SHOUT', 'HYPNO', 'DOWNPOUR', 'TRAPPER'];
var TALENTS = ['HYPERACTIVE', 'COOK', 'SPY', 'SABOTEUR', 'STRIKER'];
var FOLLOWERS_N = ['DOG_0', 'DOG_1', 'DOG_2', 'PANTHER', 'BEAR'];
var WEAPONS_N = ['HANDS', 'KNIFE', 'SWORD', 'LANCE', 'STICK', 'TRIDENT', 'AXE', 'SCIMETAR', 'HAMMER', 'BIG_SWORD',
	'FAN', 'SHURIKEN', 'FANGS', 'WOOD_CLUB', 'IRON_CLUB', 'BONE_CLUB', 'FLAIL', 'WHIP', 'SAI', 'POIREAU', 'MUG',
	'POELE', 'POUSSIN', 'HALBERD', 'TROMBONNE', 'KEYBOARD', 'NOODLES', 'RACKET'];
var W = {}; WEAPONS_N.forEach(function (n, i) { W[n] = i; });
var F = {}; FOLLOWERS_N.forEach(function (n, i) { F[n] = i; });

// type : 0 = Throw, 1 = Brawl ; anim : 0 Fist, 1 Slash, 2 Estoc, 3 Whip
function w(id, toss, deg, tempo, rip, zone, rap, dod, per, par, dis, combo, type, dt) {
	return { id: W[id], name: id, toss: toss, deg: deg, tempo: tempo, rip: rip, zone: zone, rap: rap, dod: dod,
		per: per, par: par, dis: dis, combo: combo, type: type, dt: dt };
}
var THROW = 0, BRAWL = 1;
var WEAPONS = [
	w('HANDS', 10, 5, 120, 0, 0, 20, 10, 0, -25, 5, 0, BRAWL, 0),
	w('KNIFE', 5, 7, 60, 0, 0, 50, 10, 0, 0, 0, 30, BRAWL, 1),
	w('SWORD', 5, 10, 120, 10, 1, 0, 0, 0, 15, 15, 0, BRAWL, 1),
	w('LANCE', 2, 12, 120, -10, 3, 0, 0, 0, 0, 10, 0, BRAWL, 2),
	w('STICK', 3, 6, 100, 30, 3, 0, 5, 0, 25, 25, 10, BRAWL, 2),
	w('TRIDENT', 3, 14, 140, 5, 3, 0, 0, 0, 0, 20, 0, BRAWL, 2),
	w('AXE', 3, 17, 150, 0, 1, 0, 0, 0, -10, 0, 0, BRAWL, 3),
	w('SCIMETAR', 3, 10, 80, 0, 1, 20, 0, 0, 10, 0, 15, BRAWL, 1),
	w('HAMMER', 5, 55, 230, -20, 1, -30, -40, 50, -50, 10, -40, BRAWL, 4),
	w('BIG_SWORD', 5, 28, 180, 0, 2, -10, -20, -20, 0, 10, 0, BRAWL, 1),
	w('FAN', 5, 4, 28, 50, 0, 50, 60, 0, -50, -50, 45, BRAWL, 5),
	w('SHURIKEN', 5, 3, 12, 0, 0, 0, 15, 0, -10, -50, 30, THROW, 6),
	w('FANGS', 10, 3, 100, 0, 0, 0, 0, 0, 0, 0, 10, BRAWL, 0),
	w('WOOD_CLUB', 5, 30, 200, -30, 1, -35, -30, 30, -30, 10, -60, BRAWL, 4),
	w('IRON_CLUB', 5, 20, 150, 0, 1, -5, -10, 30, 0, 10, 0, BRAWL, 4),
	w('BONE_CLUB', 5, 14, 160, 0, 1, 0, 0, 50, 0, 10, -10, BRAWL, 4),
	w('FLAIL', 5, 36, 220, 0, 1, -10, -30, 150, -50, -20, 30, BRAWL, 4),
	w('WHIP', 5, 10, 150, -10, 5, 30, 30, -20, -20, 30, 35, BRAWL, 7),
	w('SAI', 5, 8, 60, 0, 0, 25, 10, 0, 30, 100, 30, BRAWL, 2),
	w('POIREAU', 2, 5, 110, 100, 1, 100, 0, 200, -50, 0, 200, BRAWL, 4),
	w('MUG', 2, 8, 90, 0, 0, 30, 15, 0, -10, 0, 40, BRAWL, 0),
	w('POELE', 2, 17, 120, 0, 1, 0, 0, 0, 40, 0, -40, BRAWL, 4),
	w('POUSSIN', 2, 5, 32, 0, 0, 0, 0, 0, -10, 0, 0, THROW, 6),
	w('HALBERD', 2, 24, 180, 0, 4, -40, 0, 0, 0, 10, 0, BRAWL, 1),
	w('TROMBONNE', 2, 20, 250, 0, 2, -10, 0, 20, 20, 50, 30, BRAWL, 4),
	w('KEYBOARD', 2, 7, 100, 0, 1, 20, 10, 0, 0, 0, 50, BRAWL, 4),
	w('NOODLES', 2, 10, 45, 0, 0, 0, 10, 0, -10, 0, 30, THROW, 6),
	w('RACKET', 2, 6, 80, 100, 1, 0, 10, 0, 20, 0, 0, BRAWL, 4)
];

var FOLLOWERS = [
	{ force: 6, agility: 5, speed: 3, lifeMax: -6, counter: 0, riposte: 0, combo: 10, parry: 0, dodge: 0, init: 10, dw: W.FANGS },
	{ force: 6, agility: 5, speed: 3, lifeMax: -6, counter: 0, riposte: 0, combo: 10, parry: 0, dodge: 0, init: 10, dw: W.FANGS },
	{ force: 6, agility: 5, speed: 3, lifeMax: -6, counter: 0, riposte: 0, combo: 10, parry: 0, dodge: 0, init: 10, dw: W.FANGS },
	{ force: 23, agility: 16, speed: 24, lifeMax: -4, counter: 0, riposte: 0, combo: 60, parry: 0, dodge: 20, init: 60, dw: W.FANGS },
	{ force: 40, agility: 2, speed: 1, lifeMax: 10, counter: 0, riposte: 0, combo: -20, parry: 0, dodge: 0, init: 360, dw: W.HANDS }
];

var SUPERS = [
	{ id: 0, toss: 8, use: 2 }, { id: 1, toss: 5, use: 1 }, { id: 2, toss: 5, use: 1 }, { id: 3, toss: 5, use: 1 },
	{ id: 4, toss: 2, use: 2 }, { id: 5, toss: 2, use: 1 }, { id: 6, toss: 8, use: 2 }, { id: 7, toss: 3, use: 1 },
	{ id: 8, toss: 2, use: 1 }, { id: 9, toss: 20, use: 4 }
];

// Bonus : chaînes « P:NOM », « S:NOM », « F:NOM », « T:NOM », « W:NOM » (Permanent, Super, Followers, Talent, Weapons)
var BONUS_WEIGHTS = [
	['P:SUPER_FORCE', 60], ['P:SUPER_AGILITY', 60], ['P:SUPER_SPEED', 60], ['P:SUPER_LIFE', 60],
	['P:IMMORTALITY', 1], ['P:BLADE_MASTER', 10], ['P:BRAWL_MASTER', 10], ['P:VIGILANCE', 20],
	['P:PUGNACITY', 4], ['P:TWISTER', 10], ['P:SHIELD', 20], ['P:ARMOR', 4], ['P:LEATHER_SKIN', 30],
	['P:UNTOUCHABLE', 1], ['P:VANDALISM', 3], ['P:CHOC', 10], ['P:BLUNT_MASTER', 5], ['P:MERCILESS', 1],
	['P:SURVIVAL', 4], ['P:LEAD_BONES', 4], ['P:BALLERINA', 4], ['P:STAYER', 4], ['P:WARM_BLOODED', 8],
	['P:INCREVABLE', 3], ['P:DIESEL', 1], ['P:COUNTER', 10], ['P:IRON_HEAD', 4],
	['S:THIEF', 10], ['S:BRUTE', 20], ['S:MEDECINE', 8], ['S:NET', 16], ['S:BOMB', 6], ['S:GRAB', 1],
	['S:SHOUT', 4], ['S:HYPNO', 2], ['S:DOWNPOUR', 2], ['S:TRAPPER', 4],
	['F:DOG_0', 20], ['F:DOG_1', 8], ['F:DOG_2', 2], ['F:BEAR', 1], ['F:PANTHER', 1],
	['W:KNIFE', 80], ['W:SWORD', 100], ['W:LANCE', 40], ['W:STICK', 70], ['W:TRIDENT', 10], ['W:AXE', 40],
	['W:SCIMETAR', 6], ['W:HAMMER', 3], ['W:BIG_SWORD', 4], ['W:FAN', 2], ['W:SHURIKEN', 8],
	['W:WOOD_CLUB', 50], ['W:IRON_CLUB', 6], ['W:BONE_CLUB', 20], ['W:FLAIL', 4], ['W:WHIP', 3], ['W:SAI', 6],
	['W:POIREAU', 2], ['W:MUG', 2], ['W:POELE', 2], ['W:POUSSIN', 2], ['W:HALBERD', 2], ['W:TROMBONNE', 2],
	['W:KEYBOARD', 2], ['W:NOODLES', 2], ['W:RACKET', 2],
	['T:HYPERACTIVE', 3], ['T:COOK', 3], ['T:SPY', 3], ['T:SABOTEUR', 3], ['T:STRIKER', 5]
];

var SHIELD_VALUE = 45;

// ---------------------------------------------------------------- Gladiator
function Gladiator(seedId, name, fol) {
	this.id = seedId;
	this.name = name;
	this.fol = fol == null ? null : fol;
	this.flSurvival = this.flVandalism = this.flHeavyArms = this.flLeadBones = this.flBallerina = false;
	this.flStayer = this.flIncrevable = this.flCounter = this.flIronHead = false;
	this.seed = new Rand(0);
	this.seed.initSeed(seedId);
	if (this.fol != null) this.initFollower(this.fol);
	else { this.initDestiny(); this.initCaracs(); }
}
var G = Gladiator.prototype;

G.initDestiny = function () {
	var seed = this.seed;
	this.stanceId = null;
	if (seed.random(1000) === 0) this.stanceId = seed.random(2);
	this.caracWeight = [0, 0, 1, 1, 2, 2, 3, 3];
	for (var i = 0; i < 3; i++) this.caracWeight.push(seed.random(4));
	this.bonusWeight = [];
	this.totalBonusWeight = 0;
	for (var j = 0; j < BONUS_WEIGHTS.length; j++) {
		this.bonusWeight.push({ id: BONUS_WEIGHTS[j][0], w: BONUS_WEIGHTS[j][1] });
		this.totalBonusWeight += BONUS_WEIGHTS[j][1];
	}
	if (seed.random(3) > 0) this.setWeight('S:THIEF', 0);
	if (seed.random(3) > 0) this.setWeight('S:DOWNPOUR', 0);
	if (seed.random(3) > 0) this.setWeight('S:HYPNO', 0);
	if (seed.random(6) > 0) this.setWeight('P:IMMORTALITY', 0);
	var rare = ['POIREAU', 'MUG', 'POELE', 'POUSSIN', 'TROMBONNE', 'KEYBOARD', 'NOODLES', 'RACKET'];
	for (var r = 0; r < rare.length; r++) if (seed.random(4) > 0) this.setWeight('W:' + rare[r], 0);
	var a = ['KNIFE', 'SWORD', 'LANCE', 'STICK', 'TRIDENT', 'AXE', 'SCIMETAR', 'HAMMER', 'BIG_SWORD', 'FAN', 'SHURIKEN',
		'WOOD_CLUB', 'IRON_CLUB', 'BONE_CLUB', 'FLAIL', 'WHIP'];
	var max = seed.random(3);
	for (var k = 0; k < max; k++) this.setWeight('W:' + a[seed.random(a.length)], 0);
};

G.initCaracs = function () {
	this.damageCoef = [1.0, 1, 1, 1, 1, 1, 1, 1, 1, 1];
	this.force = 2; this.agility = 2; this.speed = 2; this.lifeMax = 2;
	this.lvl = 0;
	this.bonus = []; this.weapons = []; this.followers = []; this.supers = [];
	this.armor = 0; this.counter = 0; this.riposte = 0; this.combo = 0; this.parry = 0; this.dodge = 0;
	this.disarm = 0; this.accuracy = 0; this.startInit = 0;
	this.armorLevel = 0; this.shieldLevel = 0;
	this.defaultWeapon = W.HANDS;
	this.smid = 0;
	for (var i = 0; i < 2; i++) this.caracUp(this.caracWeight[this.seed.random(this.caracWeight.length)], 1);
};

G.initFollower = function (fol) {
	var d = FOLLOWERS[fol];
	this.lvl = 0;
	this.damageCoef = [1.0, 1, 1, 1, 1, 1, 1, 1, 1, 1];
	this.bonus = []; this.weapons = []; this.followers = []; this.supers = [];
	this.force = d.force; this.agility = d.agility; this.speed = d.speed; this.lifeMax = d.lifeMax;
	this.armor = 0;
	this.counter = d.counter; this.riposte = d.riposte; this.combo = d.combo; this.parry = d.parry;
	this.dodge = d.dodge; this.startInit = d.init;
	this.disarm = 0; this.accuracy = 0;
	this.armorLevel = 0; this.shieldLevel = 0;
	this.defaultWeapon = d.dw;
};

// Renvoie les deux choix du niveau suivant : [{bonus:'W:SWORD'} | {c0, c1?}, ...]
G.nextLevel = function () {
	var seed = this.seed;
	var c0 = seed.random(4);
	var bonus = null;
	if (this.lvl < 80 || seed.random(this.lvl) < 80) {
		var k = seed.random(this.totalBonusWeight);
		for (var i = 0; i < this.bonusWeight.length; i++) {
			var b = this.bonusWeight[i];
			k -= b.w;
			if (k < 0) { bonus = b.id; break; }
		}
		if (this.bonus.indexOf(bonus) >= 0) bonus = null;
	}
	if (bonus != null) return [{ bonus: bonus }, { c0: c0 }];
	var c1 = (c0 + 1 + seed.random(3)) % 4;
	var c2 = (c1 + 1 + seed.random(3)) % 4;
	return [{ c0: c0 }, { c0: c1, c1: c2 }];
};

function bitOf(levels, lvl) { return ((levels[lvl >> 3] || 0) >> (lvl & 7)) & 1; }

// levels : tableau d'octets (choix de chaque niveau, bit à 1 = 2e choix) ; null = tirés par la graine
G.setLevels = function (n, levels) {
	if (levels == null) {
		levels = [];
		var len = Math.ceil(n / 8);
		for (var i = 0; i < len; i++) levels.push(this.seed.random(256));
	}
	this.levelBits = levels;
	this.multiForce = 1.0; this.multiAgility = 1.0; this.multiSpeed = 1.0; this.multiLifeMax = 1.0;
	this.initCaracs();
	this.history = [];
	// 2e paire de choix (ajout KotionTwin, même retouche que client.swf et inventory.swf) : graine décalée avant le tirage
	var alts = this.fol == null ? Gladiator.ALTS[this.id] : null;
	while (this.lvl < n) {
		if (alts && bitOf(alts, this.lvl)) this.seed.addSeed(9973 + this.lvl);
		var l = this.nextLevel();
		var bit = bitOf(levels, this.lvl);
		if (bit > 0) this.seed.addSeed(this.seed.random(10007) + 131);
		this.applyChoice(l[bit]);
		this.history.push({ choices: l, bit: bit });
		this.lvl++;
	}
	// compétences offertes (ajout KotionTwin, même retouche que client.swf et inventory.swf) : indices dans
	// BONUS_WEIGHTS, ajoutés après les niveaux, sauf si déjà acquis
	var gifts = Gladiator.GIFTS[this.id];
	if (gifts && this.fol == null) for (var gi = 0; gi < gifts.length; gi++) {
		var gb = BONUS_WEIGHTS[gifts[gi]][0];
		if (this.bonus.indexOf(gb) < 0) this.addBonus(gb);
	}
	// armes au placard : retirées de la brute (numéros d'armes, comme Type.enumIndex)
	var offs = Gladiator.OFFS[this.id];
	if (offs && this.fol == null) this.weapons = this.weapons.filter(function (w) { return offs.indexOf(w) < 0; });
	this.applyMulti();
};

G.applyChoice = function (c) {
	if (c.bonus != null) this.addBonus(c.bonus);
	else if (c.c1 == null) this.caracUp(c.c0, 3);
	else { this.caracUp(c.c0, 2); this.caracUp(c.c1, 1); }
};

G.applyMulti = function () {
	this.force = toInt(this.force * this.multiForce);
	this.agility = toInt(this.agility * this.multiAgility);
	this.speed = toInt(this.speed * this.multiSpeed);
	this.lifeMax = toInt(this.lifeMax * this.multiLifeMax);
};

G.caracUp = function (c, inc) {
	switch (c) {
		case 0: this.force += inc; break;
		case 1: this.agility += inc; break;
		case 2: this.speed += inc; break;
		case 3: this.lifeMax += inc; break;
	}
};

G.addBonus = function (id) {
	this.lastBonus = id;
	this.bonus.push(id);
	var inc = 3;
	var kind = id.charAt(0), n = id.slice(2);
	if (kind === 'P') {
		switch (n) {
			case 'SUPER_FORCE': this.force += inc; this.multiForce *= 1.5; this.superMalus(); break;
			case 'SUPER_AGILITY': this.agility += inc; this.multiAgility *= 1.5; this.superMalus(); break;
			case 'SUPER_SPEED': this.speed += inc; this.multiSpeed *= 1.5; this.superMalus(); break;
			case 'SUPER_LIFE': this.lifeMax += inc; this.multiLifeMax *= 1.5; this.superMalus(); break;
			case 'IMMORTALITY':
				this.multiLifeMax *= 3.5; this.multiForce *= 0.75; this.multiAgility *= 0.75; this.multiSpeed *= 0.75; break;
			case 'BLADE_MASTER': this.damageCoef[1] += 0.5; break;
			case 'BRAWL_MASTER': this.damageCoef[0] += 1; break;
			case 'VIGILANCE': this.counter += 1; break;
			case 'PUGNACITY': this.riposte += 30; break;
			case 'TWISTER': this.combo += 20; break;
			case 'SHIELD': this.parry += SHIELD_VALUE; this.shieldLevel = 1; break;
			case 'ARMOR': this.armor += 5; this.multiSpeed *= 0.9; this.armorLevel += 1; break;
			case 'LEATHER_SKIN': this.armor += 2; break;
			case 'UNTOUCHABLE': this.dodge += 30; break;
			case 'VANDALISM': this.flVandalism = true; break;
			case 'CHOC': this.disarm += 50; break;
			case 'BLUNT_MASTER': this.flHeavyArms = true; break;
			case 'MERCILESS': this.accuracy += 30; break;
			case 'SURVIVAL': this.flSurvival = true; break;
			case 'LEAD_BONES': this.flLeadBones = true; break;
			case 'BALLERINA': this.flBallerina = true; break;
			case 'STAYER': this.flStayer = true; break;
			case 'WARM_BLOODED': this.startInit -= 200; break;
			case 'INCREVABLE': this.flIncrevable = true; break;
			case 'DIESEL': this.speed += 5; this.multiSpeed *= 2.5; this.startInit += 200; break;
			case 'COUNTER': this.flCounter = true; this.parry += 10; break;
			case 'IRON_HEAD': this.flIronHead = true; break;
		}
	} else if (kind === 'S') {
		this.supers.push(SUPERS_N.indexOf(n));
	} else if (kind === 'F') {
		var f = F[n];
		this.followers.push(f);
		switch (n) {
			case 'DOG_0': case 'DOG_1': case 'DOG_2': this.lifeMax -= 2; break;
			case 'PANTHER': this.lifeMax -= 6; break;
			case 'BEAR': this.lifeMax -= 8; break;
		}
		if (this.lifeMax < 0) this.lifeMax = 0;
		if (this.seed.random(1000) > 0) {
			if (n === 'PANTHER') this.setWeight('F:BEAR', 0);
			if (n === 'BEAR') this.setWeight('F:PANTHER', 0);
		}
	} else if (kind === 'W') {
		this.weapons.push(W[n]);
	} else if (kind === 'T') {
		for (var t = 0; t < TALENTS.length; t++) this.setWeight('T:' + TALENTS[t], 0);
	}
};

G.superMalus = function () {
	var a = ['SUPER_FORCE', 'SUPER_AGILITY', 'SUPER_SPEED', 'SUPER_LIFE'];
	for (var i = 0; i < a.length; i++) this.setWeight('P:' + a[i], [3, 1, 0, 0][(this.smid > 3) ? 3 : this.smid]);
	this.smid++;
};

G.setWeight = function (id, wt) {
	for (var i = 0; i < this.bonusWeight.length; i++) {
		var o = this.bonusWeight[i];
		if (o.id === id) { this.totalBonusWeight += wt - o.w; o.w = wt; break; }
	}
};

G.getLife = function () { return toInt(50 + (this.lifeMax + this.lvl * 0.25) * 6); };
G.have = function (b) { return this.bonus.indexOf(b) >= 0; };

// Std.int de Haxe 2 / Flash 8 : troncature vers zéro
function toInt(x) { return x < 0 ? Math.ceil(x) : Math.floor(x); }

// Choix proposés pour passer du niveau n au niveau n+1 (sans modifier la brute)
Gladiator.GIFTS = {};
Gladiator.ALTS = {};
Gladiator.OFFS = {};
Gladiator.preview = function (seedId, n, levels) {
	var g = new Gladiator(seedId);
	g.multiForce = g.multiAgility = g.multiSpeed = g.multiLifeMax = 1.0;
	g.initCaracs();
	var alts = Gladiator.ALTS[seedId];
	while (g.lvl < n) {
		if (alts && bitOf(alts, g.lvl)) g.seed.addSeed(9973 + g.lvl);
		var l = g.nextLevel();
		var bit = bitOf(levels, g.lvl);
		if (bit > 0) g.seed.addSeed(g.seed.random(10007) + 131);
		g.applyChoice(l[bit]);
		g.lvl++;
	}
	// 4 choix : la paire d'origine, puis la paire tirée avec la graine décalée (bit « alt » du niveau)
	var s0 = g.seed.seed, a = g.nextLevel();
	g.seed.seed = s0; g.seed.addSeed(9973 + g.lvl);
	var b = g.nextLevel();
	g.seed.seed = s0;
	return [a[0], a[1], b[0], b[1]];
};

Gladiator.create = function (seedId, lvl, levels, name) {
	var g = new Gladiator(seedId, name);
	g.setLevels(lvl, levels);
	return g;
};

// ---------------------------------------------------------------- Arena
var TS = { DODGE: 0, PARADE: 1, DISARM: 2, RIPOSTE: 3, COUNTER: 4, FOL_FRAG: 5, DAMAGE_MAX: 6, STRIKE: 7, MISSILE_LIGHT: 8 };

function Arena(baseSeed) {
	this.baseSeed = baseSeed;
	this.handicap = [0, 0];
	this.achievements = [[], []];
	this.teamWin = null;
	this.init();
}
var A = Arena.prototype;

A.init = function () {
	this.seed = new Rand(this.baseSeed);
	this.idr = 0;
	this.glads = []; this.cadavers = []; this.history = []; this.teams = [];
	for (var i = 0; i < 2; i++) this.teams.push({ prop: { _poi: null, _sab: null, _st: null }, stats: [0, 0, 0, 0, 0, 0, 0, 0, 0] });
};
A.noHistory = function () { this.history = null; };
A.hist = function (h) { if (this.history) this.history.push(h); };

A.addGladiator = function (id, team, skin, level, levels, name, inter) {
	if (inter == null) inter = true;
	var gl = new Gladiator(id, name);
	gl.setLevels(level, levels);
	var g = this.addGlad(gl, team);
	this.hist(['AddFighter', id, team, skin, level, levels, name, inter]);
	return g;
};
A.setTeamProperty = function (teamId, p) { this.teams[teamId].prop = p; };
A.addFollower = function (id, team, ft) {
	var gl = new Gladiator(id, null, ft);
	this.addGlad(gl, team);
	this.hist(['AddFollower', id, team, ft]);
};
A.addGlad = function (gl, team) {
	var a = [], b = [];
	for (var i = 0; i < gl.weapons.length; i++) a.push(WEAPONS[gl.weapons[i]]);
	for (var j = 0; j < gl.supers.length; j++) { var s = SUPERS[gl.supers[j]]; b.push({ id: s.id, toss: s.toss, use: s.use }); }
	var o = {
		flKeep: false, retryAttack: false, counter: false, timeLimit: null, sabotage: null,
		flBallerina: gl.flBallerina, status: [], keep: 0.0,
		ct: 0.25 + (20 / (10 + gl.speed)) * 0.75,
		gl: gl, wp: WEAPONS[gl.defaultWeapon], life: gl.getLife(),
		init: gl.startInit + this.seed.rand() * 10,
		weapons: a, supers: b, team: team, lifeLog: []
	};
	this.glads.push(o);
	return o;
};
A.initFollowers = function () {
	var list = this.glads.slice();
	for (var i = 0; i < list.length; i++) {
		var g = list[i];
		for (var k = 0; k < g.gl.followers.length; k++) this.addFollower(this.idr++, g.team, g.gl.followers[k]);
	}
};

A.fight = function () {
	this.initFollowers();
	for (var i = 0; i < this.glads.length; i++) {
		var gl = this.glads[i];
		gl.init += this.handicap[gl.team];
		if (gl.gl.fol == null && this.teams[gl.team].prop._sab && gl.weapons.length > 0)
			gl.sabotage = gl.weapons[this.seed.random(gl.weapons.length)];
	}
	for (var t = 0; t < 1000; t++) {
		this.sortGlads();
		this.currentInit = this.glads[0].init;
		this.action(this.glads[0]);
		this.checkDeaths();
		if (this.teamWin != null) { this.endFight(); break; }
	}
	return this;
};

A.endFight = function () {
	this.hist(['EndFight', this.teamWin]);
	var gl = this.getMainGlad(this.teamWin);
	if (gl.life === gl.gl.getLife()) this.achievements[this.teamWin].push('perfec');
	for (var i = 0; i < 2; i++) {
		var s = this.teams[i].stats, ach = this.achievements[i];
		if (s[TS.DODGE] >= 10) ach.push('dodge');
		if (s[TS.PARADE] >= 20) ach.push('parade');
		if (s[TS.DISARM] >= 8) ach.push('disarm');
		if (s[TS.RIPOSTE] >= 8) ach.push('ripost');
		if (s[TS.COUNTER] >= 5) ach.push('countr');
		if (s[TS.FOL_FRAG] >= 3) ach.push('folfra');
		if (s[TS.DAMAGE_MAX] >= 50) ach.push('barbar');
		if (s[TS.DAMAGE_MAX] >= 100) ach.push('brute');
		if (s[TS.STRIKE] >= 20) ach.push('tornad');
		if (s[TS.MISSILE_LIGHT] >= 20) ach.push('dca');
	}
};

// Tri par initiative : la fonction de comparaison d'origine ne renvoie jamais 0
A.sortGlads = function () {
	this.glads.sort(function (a, b) { return a.init < b.init ? -1 : 1; });
};

function remove(arr, x) { var i = arr.indexOf(x); if (i < 0) return false; arr.splice(i, 1); return true; }

A.action = function (glad) {
	var seed = this.seed;
	if (glad.timeLimit != null) {
		if (this.currentInit > glad.timeLimit) {
			remove(this.glads, glad); remove(this.glads, glad);
			this.hist(['Leave', glad.gl.id]);
			return;
		}
	}
	var o = this.teams[glad.team].prop._st;
	if (o != null && seed.rand() < 1 - glad.life / glad.gl.getLife()) {
		this.teams[glad.team].prop._st = null;
		var gl = this.addGladiator(o._s, glad.team, o._gfx, o._lvl, o._bits, 'support', false);
		gl.timeLimit = this.currentInit + 280;
		gl.init += this.currentInit;
		glad.init += 100;
		return;
	}
	var sup = this.drawSuper(glad, 10);
	if (sup != null) {
		if (this.useSuper(sup, glad)) return;
	}
	if (this.holdWeapon(glad)) glad.flKeep = true;
	var nwp = this.drawWeapon(glad, 10);
	if (seed.rand() < glad.keep) { glad.keep *= 0.5; nwp = null; }
	if (nwp != null && nwp !== glad.wp) {
		glad.flKeep = false;
		if (this.holdWeapon(glad)) this.trashWeapon(glad);
		glad.wp = nwp;
		glad.keep = 0.5;
		var sab = glad.wp === glad.sabotage;
		this.hist(['Weapon', glad.gl.id, glad.wp.id, sab]);
		if (sab) {
			remove(glad.weapons, glad.wp);
			glad.wp = WEAPONS[glad.gl.defaultWeapon];
			glad.init += 100;
			glad.sabotage = null;
			return;
		}
	}
	var type = glad.wp.type;
	if (glad.wp.type === BRAWL && glad.flKeep && this.holdWeapon(glad) && seed.random(glad.wp.deg) === 0) type = THROW;
	var def;
	if (type === BRAWL) {
		def = this.getOpponent(glad);
		this.hist(['MoveTo', glad.gl.id, def.gl.id, 0]);
		if (def.status[1] !== true && this.testCounter(glad, def)) {
			this.st(def, TS.COUNTER);
			this.attack(def, glad);
		} else {
			this.attacks(glad, def);
		}
		if (glad.life >= 0) this.hist(['MoveBack', glad.gl.id]);
	} else {
		def = this.getOpponent(glad);
		this.throwAttack(glad, def);
	}
	if (this.teams[glad.team].prop._poi && this.isAlive(1 - glad.team)) {
		var damage = Math.ceil(glad.gl.getLife() / 50);
		this.hit(glad, damage);
		this.hist(['Poison', glad.gl.id, damage]);
	}
	var tp = glad.wp.tempo * glad.ct + seed.random(10);
	if (glad.gl.flHeavyArms && glad.wp.dt === 4) tp *= 0.75;
	glad.init += tp;
	if (glad.timeLimit != null && glad.init >= glad.timeLimit) {
		glad.init = this.currentInit;
		glad.timeLimit = 0;
	}
	if (glad.status[0]) this.setStatus(glad, 0, false);
};

A.attacks = function (att, def) {
	var flRipose = def.status[1] !== true;
	this.attack(att, def);
	var combo = (att.gl.combo + att.wp.combo + att.gl.agility) * 0.01;
	while (this.seed.rand() < combo || att.retryAttack) {
		if (def.counter) break;
		combo *= 0.5;
		att.retryAttack = false;
		this.attack(att, def);
	}
	this.checkDeaths();
	if (flRipose && this.testRiposte(att, def)) {
		this.st(att, TS.RIPOSTE);
		this.attack(def, att);
	}
};

A.attack = function (att, def) {
	var seed = this.seed;
	if (att.life <= 0) return;
	var damage = this.getBrawlDamage(att, def);
	if (this.testParade(att, def)) {
		damage = 0;
		this.st(def, TS.PARADE);
		if (def.gl.flCounter) def.counter = true;
	}
	if (this.testEsquive(att, def)) {
		damage = -1;
		this.st(def, TS.DODGE);
	}
	var sab = null, dis = false, disShield = false;
	if (damage >= 0 && def.gl.shieldLevel > 0 && att.gl.disarm + att.wp.dis > seed.random(300)) {
		this.st(att, TS.DISARM);
		disShield = true;
		def.gl.shieldLevel = 0;
		def.gl.parry -= SHIELD_VALUE;
	}
	if (damage > 0) {
		if (att.gl.flVandalism) {
			var a = [];
			for (var i = 0; i < def.weapons.length; i++) if (def.weapons[i].id !== def.wp.id) a.push(def.weapons[i]);
			if (a.length > 0) {
				var wv = a[seed.random(a.length)];
				remove(def.weapons, wv);
				sab = wv.id;
			}
		}
		if (this.holdWeapon(def) && att.gl.disarm + att.wp.dis > seed.random(100)) {
			this.st(att, TS.DISARM);
			dis = true;
			remove(def.weapons, def.wp);
			def.wp = WEAPONS[def.gl.defaultWeapon];
		}
	}
	var disAtt = damage >= 0 && def.gl.flIronHead && this.holdWeapon(att) && seed.rand() < 0.3;
	if (disAtt) {
		this.st(def, TS.DISARM);
		remove(att.weapons, att.wp);
		att.wp = WEAPONS[0];
	}
	if (damage > 0) {
		damage = this.hit(def, damage);
		this.st(att, TS.STRIKE);
		this.stDamMax(att, damage);
	}
	this.hist(['Attack', att.gl.id, def.gl.id, damage, sab, dis, disShield, disAtt]);
	if (damage <= 0 && att.gl.flStayer && seed.rand() < 0.7) att.retryAttack = true;
};

A.throwAttack = function (att, def) {
	var damage = this.getThrowDamage(att);
	if (this.testParade(att, def, 10)) damage = 0;
	if (this.testEsquive(att, def, 2)) damage = -1;
	if (damage > 0) {
		damage = this.hit(def, damage);
		this.st(att, TS.STRIKE);
		this.stDamMax(att, damage);
	}
	this.hist(['ThrowAttack', att.gl.id, def.gl.id, damage]);
	if (att.wp.type !== THROW) {
		remove(att.weapons, att.wp);
		att.wp = WEAPONS[0];
	} else {
		this.st(att, TS.MISSILE_LIGHT);
	}
	this.checkDeaths();
};

A.testCounter = function (att, def) {
	return this.seed.rand() < (def.gl.counter + (def.wp.zone - att.wp.zone)) * 0.1;
};
A.testParade = function (att, def, c) {
	if (def.status[1]) return false;
	if (c != 0) c = 1;
	var n = def.gl.parry + def.wp.par - att.wp.per;
	return this.seed.rand() * c < n * 0.01;
};
A.testEsquive = function (att, def, c) {
	if (def.status[1]) return false;
	if (c != 0) c = 1;
	if (def.flBallerina) { def.flBallerina = false; return true; }
	var agg = Math.min(Math.max(-40, (def.gl.agility - att.gl.agility) * 2), 40);
	var n = Math.min(def.gl.dodge + def.wp.dod + agg - (att.gl.accuracy + att.wp.rap), 90);
	return this.seed.rand() * c < n * 0.01;
};
A.testRiposte = function (att, def) {
	if (def.counter) { def.counter = false; return true; }
	var n = def.gl.riposte + def.wp.rip;
	return this.seed.rand() < n * 0.01;
};

A.st = function (gl, n) { if (gl.gl.fol != null) return; this.teams[gl.team].stats[n]++; };
A.tst = function (team, n) { this.teams[team].stats[n]++; };
A.stDamMax = function (gl, dam) {
	if (gl.gl.fol != null) return;
	var s = this.teams[gl.team].stats;
	if (dam > s[TS.DAMAGE_MAX]) s[TS.DAMAGE_MAX] = dam;
};

A.useSuper = function (s, glad) {
	var seed = this.seed;
	var opp = this.getOpponent(glad);
	var i, g, damage;
	switch (s.id) {
		case 0: // THIEF
			if (opp.wp.id !== opp.gl.defaultWeapon) {
				if (glad.wp.id !== glad.gl.defaultWeapon) {
					if (seed.random(4) === 0) this.trashWeapon(glad); else return false;
				}
			} else return false;
			remove(opp.weapons, opp.wp);
			glad.wp = opp.wp;
			glad.keep = 1;
			glad.weapons.push(glad.wp);
			opp.wp = WEAPONS[0];
			this.hist(['Steal', glad.gl.id, opp.gl.id]);
			opp.init += 30 + opp.ct;
			break;
		case 1: // BRUTE
			if (glad.status[0]) return false;
			this.setStatus(glad, 0, true);
			break;
		case 3: // NET
			var opp2 = this.getOpponent(glad, true);
			if (opp2 != null) opp = opp2;
			this.hist(['Net', glad.gl.id, opp.gl.id]);
			this.setStatus(opp, 1, true);
			if (opp.gl.fol == null) opp.init += toInt(Math.max(260 - Math.pow(opp.gl.force, 0.5) * 10, 50));
			else opp.init += 100000;
			glad.init += 20 * glad.ct;
			break;
		case 2: // MEDECINE
			damage = glad.gl.getLife() - glad.life;
			if (damage < 50) return false;
			var life = toInt(damage * (0.25 + seed.rand() * 0.25));
			this.hist(['Medecine', glad.gl.id, life]);
			glad.life += life;
			glad.init += 15;
			this.teams[glad.team].prop._poi = false;
			break;
		case 4: // BOMB
			damage = 15 + seed.random(10);
			for (i = 0; i < this.glads.length; i++) {
				g = this.glads[i];
				if (g.team !== glad.team) damage = this.hit(g, damage);
			}
			this.hist(['Bomb', glad.gl.id, damage]);
			this.checkDeaths();
			glad.init += 50 * glad.ct;
			break;
		case 5: // GRAB
			if (glad.wp.id !== glad.gl.defaultWeapon) {
				if (seed.random(4) === 0) this.trashWeapon(glad); else return false;
			}
			damage = this.getGrabDamage(glad, opp) * 4;
			damage = this.hit(opp, damage);
			this.hist(['Grab', glad.gl.id, opp.gl.id, damage]);
			this.checkDeaths();
			glad.init += 100 * glad.ct;
			break;
		case 6: // SHOUT
			var a = [], b = [];
			for (i = 0; i < this.glads.length; i++) {
				g = this.glads[i];
				if (g.gl.fol != null && g.team !== glad.team && g.status[1] !== true) a.push(g);
			}
			if (a.length === 0) return false;
			for (i = 0; i < a.length; i++) {
				if (seed.random(2) === 0) { remove(this.glads, a[i]); b.push(a[i].gl.id); }
			}
			if (b.length === 0) return false;
			this.hist(['Escape', glad.gl.id, b]);
			break;
		case 7: // HYPNO
			var h = [];
			for (i = 0; i < this.glads.length; i++) {
				g = this.glads[i];
				if (g.gl.fol != null && g.team !== glad.team && g.status[1] !== true) { g.team = 1 - g.team; h.push(g.gl.id); }
			}
			if (h.length === 0) return false;
			this.hist(['Hypno', glad.gl.id, h]);
			break;
		case 8: // DOWNPOUR
			if (glad.weapons.length > 2) {
				var def = this.getOpponent(glad, false);
				var bb = glad.weapons.slice();
				remove(bb, glad.wp);
				var max = glad.weapons.length * 0.5;
				while (bb.length > max) bb.splice(seed.random(bb.length), 1);
				var wps = [];
				for (i = 0; i < bb.length; i++) { wps.push(bb[i].id); remove(glad.weapons, bb[i]); }
				var damages = [];
				for (i = 0; i < bb.length; i++) {
					var wp = bb[i];
					var d = toInt((wp.deg + glad.gl.force * 0.1 + glad.gl.agility * 0.15) * (1 + seed.rand() * 0.5));
					d -= def.gl.armor;
					if (d < 1) d = 1;
					d = this.hit(def, d);
					damages.push(d);
				}
				this.hist(['Downpour', glad.gl.id, wps, damages]);
				this.checkDeaths();
				glad.init += 200 * glad.ct;
			}
			break;
		case 9: // TRAPPER
			var lifeMax = glad.gl.getLife();
			if (glad.life + 20 < lifeMax && this.cadavers.length > 0) {
				var cad = this.cadavers.pop();
				var c = 0.0;
				switch (cad.gl.fol) {
					case 0: case 1: case 2: c = 0.2; break;
					case 3: c = 0.3; break;
					case 4: c = 0.5; break;
				}
				var heal = toInt(c * lifeMax);
				if (glad.life + heal > lifeMax) heal = lifeMax - glad.life;
				glad.life += heal;
				glad.init += 15;
				this.hist(['MoveTo', glad.gl.id, cad.gl.id, -20]);
				this.hist(['Eat', glad.gl.id, heal, cad.gl.id]);
				this.hist(['MoveBack', glad.gl.id]);
			}
			break;
	}
	s.use--;
	if (s.use === 0) {
		for (i = 0; i < glad.supers.length; i++) {
			if (glad.supers[i].id === s.id) { glad.supers.splice(i, 1); break; }
		}
	}
	return true;
};

A.checkDeaths = function () {
	var list = this.glads.slice();
	for (var i = 0; i < list.length; i++) {
		var g = list[i];
		if (g.life <= 0) {
			this.hist(['Death', g.gl.id]);
			if (g.gl.fol != null) {
				this.tst(1 - g.team, TS.FOL_FRAG);
				this.cadavers.push(g);
				remove(this.glads, g);
			}
			if (g.gl.fol == null) {
				if (g.timeLimit != null) g.timeLimit = 0;
				else this.teamWin = 1 - g.team;
			}
		}
	}
};

A.drawWeapon = function (glad, sup) {
	if (this.holdWeapon(glad) && this.seed.random(glad.weapons.length * 2) === 0) return null;
	var sum = 0, i;
	for (i = 0; i < glad.weapons.length; i++) sum += glad.weapons[i].toss;
	var rnd = this.seed.random(sum + sup);
	sum = 0;
	for (i = 0; i < glad.weapons.length; i++) {
		sum += glad.weapons[i].toss;
		if (sum >= rnd) return glad.weapons[i];
	}
	return null;
};
A.trashWeapon = function (glad) {
	remove(glad.weapons, glad.wp);
	this.hist(['Trash', glad.gl.id]);
	glad.wp = WEAPONS[glad.gl.defaultWeapon];
};
A.drawSuper = function (glad, sup) {
	var sum = 0, i;
	for (i = 0; i < glad.supers.length; i++) sum += glad.supers[i].toss;
	var rnd = this.seed.random(sum + sup);
	sum = 0;
	for (i = 0; i < glad.supers.length; i++) {
		sum += glad.supers[i].toss;
		if (sum >= rnd) return glad.supers[i];
	}
	return null;
};
A.hit = function (glad, damage) {
	if (glad.status[1]) this.removeNet(glad);
	if (glad.gl.flIncrevable) {
		var max = Math.round(glad.gl.getLife() / 5);
		if (damage > max) { damage = max; this.hist(['FxResistDamage', glad.gl.id]); }
	}
	if (glad.timeLimit != null) glad.timeLimit -= damage * 5;
	else glad.life -= damage;
	if (glad.gl.flSurvival && glad.life <= 0) { glad.gl.flSurvival = false; glad.life = 1; }
	glad.lifeLog.push(damage);
	return damage;
};
A.setStatus = function (glad, sid, flag) { glad.status[sid] = flag; this.hist(['Status', glad.gl.id, sid, flag]); };
A.removeNet = function (glad) { this.setStatus(glad, 1, false); glad.init = this.currentInit + 50; };

A.getTeam = function (team, flFol) {
	var a = [];
	for (var i = 0; i < this.glads.length; i++) {
		var g = this.glads[i];
		if (g.team === team) {
			if (flFol == null || (flFol && g.gl.fol != null) || (!flFol && g.gl.fol == null)) a.push(g);
		}
	}
	return a;
};
A.getOpponent = function (glad, flFol) {
	var a = this.getTeam(1 - glad.team, flFol);
	if (a.length > 1) {
		for (var i = 0; i < a.length; i++) if (a[i].status[1] === true) { a.splice(i, 1); break; }
	}
	if (a.length === 0) return null;
	return a[this.seed.random(a.length)];
};
A.getBrawlDamage = function (att, def) {
	var coef = 0.2 + att.wp.deg * 0.05;
	var damage = (att.wp.deg + att.gl.force * coef) * (0.8 + this.seed.rand() * 0.4);
	if (att.status[0]) damage *= 2;
	damage *= att.gl.damageCoef[att.wp.dt];
	if (def != null) {
		if (def.gl.flLeadBones && att.wp.dt === 4) damage *= 0.7;
		damage -= def.gl.armor;
	}
	if (damage <= 1) damage = 1;
	return toInt(damage);
};
A.getThrowDamage = function (att, def) {
	var damage = toInt((att.wp.deg + att.gl.force * 0.1 + att.gl.agility * 0.15) * (1 + this.seed.rand() * 0.5));
	if (def != null) damage -= def.gl.armor;
	if (damage <= 1) damage = 1;
	return damage;
};
A.getGrabDamage = function (att, def) {
	var damage = toInt((10 + att.gl.force * 0.6) * (0.8 + this.seed.rand() * 0.4));
	if (att.status[0]) damage *= 2;
	if (def != null) damage -= def.gl.armor;
	if (damage <= 1) damage = 1;
	return damage;
};
A.holdWeapon = function (glad) { return glad.wp.id !== glad.gl.defaultWeapon; };
A.isAlive = function (team) { return this.getMainGlad(team).life > 0; };
A.getMainGlad = function (team) {
	for (var i = 0; i < this.glads.length; i++) {
		var g = this.glads[i];
		if (g.team === team && g.gl.fol == null && g.timeLimit == null) return g;
	}
	return null;
};

// ---------------------------------------------------------------- export
var api = {
	Rand: Rand, Gladiator: Gladiator, Arena: Arena,
	WEAPONS: WEAPONS, WEAPONS_N: WEAPONS_N, PERMANENTS: PERMANENTS, SUPERS_N: SUPERS_N, TALENTS: TALENTS,
	FOLLOWERS_N: FOLLOWERS_N, BONUS_WEIGHTS: BONUS_WEIGHTS, toInt: toInt
};
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else root.LaBrute = api;
})(typeof window !== 'undefined' ? window : this);
