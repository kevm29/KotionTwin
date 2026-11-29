// Loader de remplacement KadoKado (AVM1 / Flash 8) pour KotionTwin.
// Compilé avec avm1c.py (voir build.py). Remplace api/loader.swf, qui attendait
// gameinit.xml et le serveur KadoKado.
//
// FlashVars : swf  = chemin du jeu (relatif à la base Ruffle), défaut "game.swf"
//             gid  = identifiant du jeu (clé du record dans le SharedObject)
//             attach = nom d'export du clip de code ("90D*" pour les jeux Haxe obfusqués)
//
// Les SWF KadoKado sont obfusqués par un hachage déterministe commun à tous les jeux :
//   KKApi=";ndCG"  Manager="980Sb"  init="}-B2"  main="0D 6"
// On définit les noms obfusqués ET les noms en clair.

var SWF = _root.swf; if (SWF == undefined || SWF == "") SWF = "game.swf";
var GID = _root.gid; if (GID == undefined || GID == "") GID = SWF;
var ATTACH = _root.attach; if (ATTACH == undefined || ATTACH == "") ATTACH = "90D*";

// Jeux MotionTypes (anciens jeux, FlashVar mt=1) : la bibliothèque d'exécution MT (Std, Log…)
// était fournie par le loader d'origine (sprite exporté "}ND*9", fonction "}-B2"(clip)).
// build.sh réinjecte ce DoAction d'origine (mt_runtime.bin) dans loader.swf.
var MT = _root.mt == "1";
var rt = null;
if (MT) rt = _root.attachMovie("}ND*9", "mtrt", 5);

var W = 300; var H = 300; var BAR = 20;

var score = 0;
var best = 0;
var over = false;
var overTimer = 0;
var manager = null;
var gameClip = null;
var codeClip = null;
var lastShown = -1;

var so = SharedObject.getLocal("kotiontwin-kadokado", "/");
if (so.data.best == undefined) so.data.best = {};
if (so.data.best[GID] != undefined) best = so.data.best[GID];

function notify(ev) {
	if (flash.external.ExternalInterface.available) {
		flash.external.ExternalInterface.call("KotionTwinKK", ev, GID, score, best);
	}
}

// ------------------------------------------------------------------ KKApi
var api = {};
api.available = function() { return true; };
api.isLocal = function() { return true; };
api.saveScore = function(p) { endGame(p); };
api.gameOver = function(p) { endGame(p); };
api.setScore = function(s) { score = Number(s); return score; };
api.addScore = function(s) { if (!over) score = score + Number(s); return score; };
api.getScore = function() { return score; };
api["const"] = function(v) { return v; };
api.aconst = function(a) { var r = []; for (var i = 0; i < a.length; i++) r.push(a[i]); return r; };
api.cadd = function(a, b) { return Number(a) + Number(b); };
api.cmult = function(a, b) { return Number(a) * Number(b); };
api.val = function(c) { return c; };
api.flagCheater = function() { };
api.registerButton = function(mc) { };
api.processing = function(b) { };
api.getPeriod = function() { return 0; };
api.t = function(s) { return s; };

var OBF = {available: "(kJ+1(", isLocal: "03(H;", saveScore: "}(Rc5", gameOver: "7T4cF(",
	setScore: "}B)Y_", addScore: "5b)bA(", getScore: "{8}XA(", "const": "-Q)9)", aconst: "*G6KR",
	cadd: "3B(*", cmult: "4u57)", val: "8kN", flagCheater: "0ze*c", registerButton: "7vdL6(",
	processing: "-p3G*", getPeriod: "}Mzy-(", t: "]"};
var names = ["available", "isLocal", "saveScore", "gameOver", "setScore", "addScore", "getScore", "const",
	"aconst", "cadd", "cmult", "val", "flagCheater", "registerButton", "processing", "getPeriod", "t"];
for (var i = 0; i < names.length; i++) api[OBF[names[i]]] = api[names[i]];
_global[";ndCG"] = api;
_global.KKApi = api;

// ------------------------------------------------------------------ interface
function fmt(n) {
	var s = String(Math.floor(n)); var out = ""; var c = 0;
	for (var i = s.length - 1; i >= 0; i--) {
		out = s.charAt(i) + out; c++;
		if (c % 3 == 0 && i > 0 && s.charAt(i - 1) != "-") out = " " + out;
	}
	return out;
}
function rect(mc, x, y, w, h, col, alpha) {
	mc.beginFill(col, alpha); mc.moveTo(x, y); mc.lineTo(x + w, y); mc.lineTo(x + w, y + h);
	mc.lineTo(x, y + h); mc.lineTo(x, y); mc.endFill();
}
function label(mc, name, depth, x, y, w, h, size, color, bold, align) {
	mc.createTextField(name, depth, x, y, w, h);
	var t = mc[name];
	var f = new TextFormat("_sans", size, color, bold);
	f.align = align;
	t.setNewTextFormat(f); t.selectable = false; t.embedFonts = false;
	return t;
}

var bar = _root.createEmptyMovieClip("bar", 20);
bar._y = H;
bar.beginGradientFill("linear", [0x3b2a5c, 0x1d1430], [100, 100], [0, 255],
	{matrixType: "box", x: 0, y: 0, w: W, h: BAR, r: Math.PI / 2});
bar.moveTo(0, 0); bar.lineTo(W, 0); bar.lineTo(W, BAR); bar.lineTo(0, BAR); bar.lineTo(0, 0); bar.endFill();
rect(bar, 0, 0, W, 1, 0xffcc33, 100);
var tLab = label(bar, "lab", 1, 4, 1, 60, 18, 10, 0xffcc33, true, "left"); tLab.text = "SCORE";
var tScore = label(bar, "sc", 2, 46, 0, 110, 19, 13, 0xffffff, true, "left");
var tBest = label(bar, "be", 3, 150, 1, 146, 18, 10, 0xc9b8ee, false, "right");
function showScore() {
	if (score != lastShown) { tScore.text = fmt(score); lastShown = score; }
}
function showBest() { tBest.text = "RECORD " + fmt(best); }
showBest(); showScore();

// ------------------------------------------------------------------ fin de partie
function endGame(p) {
	if (over) return;
	over = true; overTimer = 0;
	if (score > best) {
		best = score; so.data.best[GID] = best; so.flush(); showBest();
	}
	showScore();
	notify("gameover");
	// tableau des scores du site (assets/js/play.js)
	if (flash.external.ExternalInterface.available) flash.external.ExternalInterface.call("ktSubmitScore", score);
}
function showOverlay() {
	var o = _root.createEmptyMovieClip("overlay", 30);
	rect(o, 0, 0, W, H, 0x000000, 60);
	rect(o, 30, 95, 240, 110, 0x1d1430, 92);
	rect(o, 30, 95, 240, 2, 0xffcc33, 100);
	var t1 = label(o, "t1", 1, 30, 103, 240, 24, 16, 0xffcc33, true, "center"); t1.text = "PARTIE TERMINÉE";
	var t2 = label(o, "t2", 2, 30, 130, 240, 30, 22, 0xffffff, true, "center"); t2.text = fmt(score);
	var t3 = label(o, "t3", 3, 30, 160, 240, 18, 11, 0xc9b8ee, false, "center"); t3.text = "Record : " + fmt(best);
	var t4 = label(o, "t4", 4, 30, 180, 240, 18, 11, 0xffffff, false, "center"); t4.text = "Cliquez pour rejouer";
	o.onRelease = function() { restart(); };
}

// ------------------------------------------------------------------ chargement du jeu
function findManager() {
	var m = null;
	if (codeClip != null) m = codeClip["980Sb"];
	if (m == undefined && codeClip != null) m = codeClip.Manager;
	if (m == undefined) m = gameClip["980Sb"];
	if (m == undefined) m = gameClip.Manager;
	if (m == undefined) m = _global["980Sb"];
	if (m == undefined) m = _global.Manager;
	return m;
}
function managerInit(m, mc) {
	if (m["}-B2"] != undefined) m["}-B2"](mc); else m.init(mc);
}
function managerMain(m) {
	if (m["0D 6"] != undefined) m["0D 6"](); else m.main();
}

function start() {
	waiting = 0; pops = 0; growDelay = 0; score = 0; over = false; overTimer = 0; lastShown = -1; manager = null; codeClip = null;
	showScore();
	var holder = _root.createEmptyMovieClip("game", 10);
	var msk = _root.createEmptyMovieClip("gmask", 11);
	rect(msk, 0, 0, W, H, 0xff00ff, 100);
	holder.setMask(msk);
	gameClip = holder.createEmptyMovieClip("swf", 1);
	var mcl = new MovieClipLoader();
	var lis = {};
	lis.onLoadInit = function(mc) {
		gameClip = mc;
		var c = mc.attachMovie(ATTACH, "_c", 10);
		if (c == undefined) c = mc.attachMovie("code", "_c", 10);
		if (c != undefined) { c.gotoAndStop(1); codeClip = c; } else codeClip = mc;
		if (MT && rt != null) rt["}-B2"].apply(rt, [codeClip]);
		waiting = 1;
	};
	lis.onLoadError = function(mc, err) { tBest.text = "Erreur de chargement : " + SWF; };
	mcl.addListener(lis);
	mcl.loadClip(SWF, gameClip);
}
function restart() {
	_root.overlay.removeMovieClip();
	_root.game.removeMovieClip();
	_root.gmask.removeMovieClip();
	start();
}

// ------------------------------------------------------------------ sons ajoutés par KotionTwin
// Les jeux KadoKado d'origine étaient muets. Pour certains, on enveloppe une méthode du jeu
// (noms obfusqués retrouvés avec tools/swfdis.py) et on prévient la page : ktSnd(type, valeur).
// La page (assets/js/game-audio.js) joue le son correspondant, réglé par les curseurs de volume.
var pops = 0;        // Opalus 2 : bulles éclatées pendant la frame
var growDelay = 0;   // Opalus 2 : frames avant le son gélatineux de l'agrandissement
function snd(kind, n) {
	if (flash.external.ExternalInterface.available) flash.external.ExternalInterface.call("ktSnd", kind, n);
}
function findClass(name) {
	var c = undefined;
	if (codeClip != null) c = codeClip[name];
	if (c == undefined && gameClip != null) c = gameClip[name];
	if (c == undefined) c = _global[name];
	return c;
}
function installHooks() {
	var p = null;
	if (GID == "kk-opalus2") {
		// Game ("44{N").burst ("88rS(") : appelé une fois par bulle au moment où elle éclate en
		// débris (chaque vague d'une réaction en chaîne éclate dans la même frame).
		var G = findClass("44{N");
		if (G != undefined && G.prototype.__ktBurst == undefined) {
			p = G.prototype;
			p.__ktBurst = p["88rS("];
			p["88rS("] = function(b) { pops++; return this.__ktBurst.apply(this, arguments); };
		}
		// Frame ("638J").fit (" 1qEn") : recalcule la taille du cadre ; s'il grandit, il s'étire
		// avec un effet ressort (« gélatineux »).
		var F = findClass("638J");
		if (F != undefined && F.prototype.__ktFit == undefined) {
			p = F.prototype;
			p.__ktFit = p[" 1qEn"];
			p[" 1qEn"] = function() {
				var w = this["{FL"]; var h = this["}FL"];
				var r = this.__ktFit.apply(this, arguments);
				if (this["{FL"] > w + 0.5 || this["}FL"] > h + 0.5) growDelay = 3;
				return r;
			};
		}
	}
	if (GID == "kk-opalus2" && _root.mode == "oeil") installEye();
	if (GID == "kk-alchimie") {
		// Element ("4FAK").update ("5aiB)(") : état 0 = les éléments blanchissent, puis éclatent
		// en étincelles et l'élément cible passe à l'état 1 : c'est l'instant de la transformation.
		// Type ("*B") : 0 = potion verte … 11 = pépite d'or.
		var E = findClass("4FAK");
		if (E != undefined && E.prototype.__ktUpd == undefined) {
			p = E.prototype;
			p.__ktUpd = p["5aiB)("];
			p["5aiB)("] = function() {
				var st = this["=kIA"];
				var r = this.__ktUpd.apply(this, arguments);
				if (st == 0 && this["=kIA"] == 1) snd("element", this["*B"] + 1);
				return r;
			};
		}
	}
}
// ------------------------------------------------------------------ Opalus 2 : mode « bulle à œil »
// FlashVar mode=oeil. Une bulle au hasard, cachée dans le brouillard, porte un œil visible à
// travers celui-ci. Quand elle est attrapée (éclatée ou tombée), le brouillard se lève pour
// le reste de la partie : le masque du plateau (la gelée, Blob) est remplacé par un masque
// qui grandit en cercle depuis l'œil jusqu'à tout couvrir. À la fin de partie, la gelée
// redevient le masque pour garder l'animation de fermeture d'origine.
// Noms obfusqués (Game = "44{N") : grid ";AH0", map "(KA", blob "-,=)", step "=kIA" ;
// Blob : root "-iB=". Symbole de la gelée : "]*u;C".
function eyeRnd() {
	if (typeof ktRandom == "function") return ktRandom();
	return Math.random();
}
function eyeCircle(mc, x, y, r) {
	var k = 0.4142; var d = 0.7071;
	mc.moveTo(x + r, y);
	mc.curveTo(x + r, y + r * k, x + r * d, y + r * d);
	mc.curveTo(x + r * k, y + r, x, y + r);
	mc.curveTo(x - r * k, y + r, x - r * d, y + r * d);
	mc.curveTo(x - r, y + r * k, x - r, y);
	mc.curveTo(x - r, y - r * k, x - r * d, y - r * d);
	mc.curveTo(x - r * k, y - r, x, y - r);
	mc.curveTo(x + r * k, y - r, x + r * d, y - r * d);
	mc.curveTo(x + r, y - r * k, x + r, y);
}
function eyeDisc(mc, x, y, r, col, alpha) {
	mc.beginFill(col, alpha); eyeCircle(mc, x, y, r); mc.endFill();
}
function eyeMake(parent, depth) {
	var e = parent.createEmptyMovieClip("ktEye", depth);
	// halo pour qu'on le repère dans le brouillard
	var h = e.createEmptyMovieClip("halo", 1);
	eyeDisc(h, 0, 0, 11, 0xffffff, 18);
	var b = e.createEmptyMovieClip("ball", 2);
	// blanc de l'œil (amande)
	b.lineStyle(1.2, 0x1d1430, 100);
	b.beginFill(0xffffff, 100);
	b.moveTo(-8, 0); b.curveTo(0, -9, 8, 0); b.curveTo(0, 9, -8, 0);
	b.endFill();
	var iris = b.createEmptyMovieClip("iris", 1);
	eyeDisc(iris, 0, 0, 3.6, 0x2f6fd0, 100);
	eyeDisc(iris, 0, 0, 1.9, 0x000000, 100);
	eyeDisc(iris, 0.9, -1.1, 0.8, 0xffffff, 100);
	// paupière qui se ferme (clignement) : couvre l'œil par le haut
	var lid = e.createEmptyMovieClip("lid", 3);
	lid.lineStyle(1.2, 0x1d1430, 100);
	lid.beginFill(0xd9c27a, 100);
	lid.moveTo(-8, 0); lid.curveTo(0, -9, 8, 0); lid.curveTo(0, 2, -8, 0);
	lid.endFill();
	lid._yscale = 0;
	var m = b.createEmptyMovieClip("m", 2);
	m.beginFill(0, 100); m.moveTo(-8, 0); m.curveTo(0, -9, 8, 0); m.curveTo(0, 9, -8, 0); m.endFill();
	iris.setMask(m);
	return e;
}
function eyeInit(g) {
	var st = {state: 0, t: 0, blink: 80, r: 0};
	g.__ktEye = st;
	var grid = g[";AH0"]; var map = g["(KA"];
	if (grid == undefined || map == undefined) { st.state = 3; return; }
	// case au hasard dans le brouillard, assez loin du centre (7,7) pour être un objectif
	var cand = [];
	for (var x = 0; x < 15; x++) for (var y = 0; y < 15; y++) {
		var dx = Math.abs(x - 7); var dy = Math.abs(y - 7); var d = dx; if (dy > d) d = dy;
		if (d >= 3 && d <= 5 && grid[x][y] != null) cand.push([x, y]);
	}
	if (cand.length == 0) { st.state = 3; return; }
	var c = cand[Math.floor(eyeRnd() * cand.length)];
	st.x = c[0]; st.y = c[1]; st.mc = grid[st.x][st.y];
	st.clip = eyeMake(map._parent, 9000);
	st.clip._x = map._x + st.mc._x; st.clip._y = map._y + st.mc._y;
}
function eyeReveal(g, st) {
	var map = g["(KA"]; var blob = g["-,=)"];
	var parent = map._parent;
	var fog = parent.createEmptyMovieClip("ktFog", 8990);
	fog.copy = fog.attachMovie("]*u;C", "copy", 1);
	fog.circ = fog.createEmptyMovieClip("circ", 2);
	eyeDisc(fog.circ, 0, 0, 10, 0xff00ff, 100);
	fog.circ._x = st.clip._x; fog.circ._y = st.clip._y;
	fog.circ._xscale = 0; fog.circ._yscale = 0;
	st.fog = fog;
	if (blob != undefined) blob["-iB="]._visible = false;
	map.setMask(fog);
	st.state = 1; st.t = 0; st.r = 0;
}
function eyeSync(st, blob) {
	var root = blob["-iB="]; var cp = st.fog.copy;
	cp._x = root._x; cp._y = root._y; cp._xscale = root._xscale; cp._yscale = root._yscale;
	cp._rotation = root._rotation;
}
function eyeUpdate(g) {
	var st = g.__ktEye;
	if (st == undefined) { eyeInit(g); st = g.__ktEye; }
	if (st.state == 3) return;
	var blob = g["-,=)"];
	if (st.state == 0) {
		var e = st.clip;
		var cell = g[";AH0"][st.x][st.y];
		if (cell == null || cell == undefined) { eyeReveal(g, st); return; }
		// suit la bulle (rétrécit quand elle éclate)
		e._x = g["(KA"]._x + cell._x; e._y = g["(KA"]._y + cell._y;
		st.t++;
		var pulse = 100 + Math.sin(st.t * 0.15) * 6;
		e._xscale = cell._xscale * pulse / 100; e._yscale = cell._yscale * pulse / 100;
		e.halo._alpha = 60 + Math.sin(st.t * 0.15) * 40;
		// la pupille regarde la souris
		var mx = e._xmouse; var my = e._ymouse; var dd = Math.sqrt(mx * mx + my * my);
		if (dd > 0.01) { var k = 2.6; if (dd < 20) k = 2.6 * dd / 20; e.ball.iris._x = mx / dd * k; e.ball.iris._y = my / dd * k * 0.7; }
		// clignement de temps en temps
		st.blink--;
		if (st.blink <= 0) st.blink = 90 + Math.floor(eyeRnd() * 120);
		var lb = 0; if (st.blink < 8) { lb = st.blink; if (lb > 4) lb = 8 - lb; lb = lb * 25; }
		e.lid._yscale = lb;
		return;
	}
	if (st.state == 1 || st.state == 2) {
		if (g["=kIA"] == 9) {
			// fin de partie : la gelée redevient le masque (animation de fermeture d'origine)
			blob["-iB="]._visible = true;
			g["(KA"].setMask(blob["-iB="]);
			st.fog.removeMovieClip(); st.clip.removeMovieClip();
			st.state = 3; return;
		}
		eyeSync(st, blob);
	}
	if (st.state == 1) {
		st.t++;
		// l'œil s'ouvre en grand et s'efface
		st.clip._xscale = 100 + st.t * 10; st.clip._yscale = st.clip._xscale;
		st.clip._alpha = 100 - st.t * 5;
		if (st.clip._alpha <= 0) st.clip._visible = false;
		// le cercle grandit (ralentit à la fin) jusqu'à couvrir tout le plateau
		st.r = st.r + (46 - st.r) * 0.08 + 0.6;
		st.fog.circ._xscale = st.r * 100; st.fog.circ._yscale = st.r * 100;
		if (st.r >= 45) { st.clip._visible = false; st.state = 2; }
	}
}
function installEye() {
	var G = findClass("44{N");
	if (G == undefined || G.prototype.__ktEyeMain != undefined) return;
	var p = G.prototype;
	// enchaîné sur la méthode courante (d'autres modes peuvent aussi envelopper main)
	p.__ktEyeMain = p["0D 6"];
	p["0D 6"] = function() {
		var r = this.__ktEyeMain.apply(this, arguments);
		eyeUpdate(this);
		return r;
	};
}

function flushSounds() {
	if (pops > 0) {
		// 4 sons de plus en plus fournis selon le nombre de bulles éclatées ensemble
		var lvl = 1;
		if (pops >= 4) lvl = 2;
		if (pops >= 7) lvl = 3;
		if (pops >= 12) lvl = 4;
		snd("bulles", lvl);
		pops = 0;
	}
	if (growDelay > 0) {
		growDelay--;
		if (growDelay == 0) snd("gelee", 1);
	}
}

var waiting = 0;
_root.onEnterFrame = function() {
	if (waiting > 0) {
		// le code du clip attaché s'exécute à la fin de la frame : on attend que Manager existe
		var m = findManager();
		if (m != undefined && m != null) {
			waiting = 0; manager = m; managerInit(manager, codeClip); installHooks(); notify("start");
		} else {
			waiting++;
			if (waiting > 200) { waiting = 0; tBest.text = "Manager introuvable"; notify("nomanager"); }
		}
	}
	if (manager != null && manager != undefined) {
		if (!over || overTimer < 50) { managerMain(manager); flushSounds(); }
		if (over) {
			overTimer++;
			if (overTimer == 50) showOverlay();
		}
	}
	showScore();
};

start();
