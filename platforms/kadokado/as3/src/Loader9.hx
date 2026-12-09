import flash.display.*;
import flash.events.*;
import flash.net.*;
import flash.system.*;
import flash.text.*;
import flash.external.ExternalInterface;

/**
 * Loader KadoKado AS3 de KotionTwin (remplace KadoKado/Games/api/loader9.swf).
 *
 * Les jeux KadoKado compilés en Flash 9 (Haxe 2, AVM2) n'ont pas de point d'entrée :
 * le loader du site chargeait game.swf, donnait l'API au jeu par `KKApi.setApi(api)`,
 * appelait `Manager.init()` puis `Manager.main()` à chaque image. L'original reste bloqué
 * hors ligne sur « Cliquer pour commencer » ; celui-ci fait la même chose sans serveur.
 *
 * Les noms de classes et de champs sont obfusqués par le hachage commun aux jeux KadoKado
 * Flash 9 (caractères de contrôle compris) : voir la table OBF ci-dessous.
 *
 * FlashVars : swf (défaut game.swf), gid (clé du record), fps (images/s, défaut 30).
 */
class Loader9 extends Sprite {
	static inline var W = 300;
	static inline var H = 300;
	static inline var BAR = 20;

	// classes du jeu (noms obfusqués)
	static inline var C_KKAPI = "\x0eBK_\x03";
	static inline var C_MANAGER = "]\x15g\x10\x03";
	static inline var C_TIMER = "|g\x01.6Zyr\x03";
	// méthodes et champs
	static inline var M_SETAPI = "Zeo;";
	static inline var M_INIT = "QhvU";
	static inline var M_MAIN = "\x1a9&K";

	// API KKApi : nom clair -> nom obfusqué
	static var OBF = [
		"available" => "\x18PH)\x01",
		"isLocal" => "/p\x06\x0e",
		"saveScore" => "Te\x036\x03",
		"setScore" => "7wed\x02",
		"addScore" => " z\x1bG\x02",
		"getScore" => "`d\x1fx",
		"gameOver" => "0+X\x10\x02",
		"const" => "|}C\x1f\x01",
		"aconst" => "]\x1ed&\x03",
		"cadd" => "/1Yt",
		"cmult" => "\x1fm@2\x01",
		"val" => "L{_\x01",
		"flagCheater" => "!]8u\x03",
		"registerButton" => "RHMl",
		"getPeriod" => "V%'t",
	];

	var params : Dynamic;
	var swfUrl : String;
	var gid : String;

	var so : SharedObject;
	var best : Float;
	var score : Float;
	var over : Bool;
	var overTimer : Int;

	var holder : Sprite;
	var loader : Loader;
	var manager : Dynamic;
	var running : Bool;

	var bar : Sprite;
	var tScore : TextField;
	var tBest : TextField;
	var overlay : Sprite;

	public static function main() {
		flash.Lib.current.addChild(new Loader9());
	}

	public function new() {
		super();
		if( stage != null ) init(null) else addEventListener(Event.ADDED_TO_STAGE, init);
	}

	function init(_) {
		removeEventListener(Event.ADDED_TO_STAGE, init);
		stage.scaleMode = StageScaleMode.SHOW_ALL;
		stage.align = StageAlign.TOP_LEFT;
		params = loaderInfo.parameters;
		swfUrl = p("swf", "game.swf");
		gid = p("gid", swfUrl);
		var fps = Std.parseFloat(p("fps", "30"));
		if( fps > 0 ) stage.frameRate = fps;
		best = 0;
		try {
			so = SharedObject.getLocal("kotiontwin-kadokado9", "/");
			var b : Dynamic = Reflect.field(so.data, "best_" + gid);
			if( b != null ) best = b;
		} catch( e : Dynamic ) {}

		holder = new Sprite();
		var msk = new Shape();
		msk.graphics.beginFill(0xff00ff);
		msk.graphics.drawRect(0, 0, W, H);
		addChild(holder);
		addChild(msk);
		holder.mask = msk;
		buildBar();
		addEventListener(Event.ENTER_FRAME, onFrame);
		start();
	}

	function p( k : String, def : String ) : String {
		var v = Reflect.field(params, k);
		return v == null || v == "" ? def : Std.string(v);
	}

	function call( name : String, args : Array<Dynamic> ) {
		try {
			if( !ExternalInterface.available ) return;
			switch( args.length ) {
				case 1: ExternalInterface.call(name, args[0]);
				case 4: ExternalInterface.call(name, args[0], args[1], args[2], args[3]);
				default: ExternalInterface.call(name);
			}
		} catch( e : Dynamic ) {}
	}

	// ------------------------------------------------------------------ API

	static function num( c : Dynamic ) : Float {
		if( c == null ) return 0;
		var f : Float = c;
		return Math.isNaN(f) ? 0 : f;
	}

	function makeApi() : Dynamic {
		var me = this;
		var a : Dynamic = {};
		var f = new Map<String,Dynamic>();
		f["available"] = function() return true;
		f["isLocal"] = function() return false;
		f["saveScore"] = function(pr:Dynamic) me.endGame();
		f["gameOver"] = function(pr:Dynamic) me.endGame();
		f["setScore"] = function(s:Dynamic) { if( !me.over ) me.score = num(s); me.showScore(); };
		f["addScore"] = function(s:Dynamic) : Dynamic { if( !me.over ) me.score += num(s); me.showScore(); return me.score; };
		f["getScore"] = function() : Dynamic return me.score;
		f["const"] = function(v:Dynamic) : Dynamic return v;
		f["aconst"] = function(arr:Array<Dynamic>) : Dynamic return arr.copy();
		f["cadd"] = function(x:Dynamic, y:Dynamic) : Dynamic return num(x) + num(y);
		f["cmult"] = function(x:Dynamic, y:Dynamic) : Dynamic return num(x) * num(y);
		f["val"] = function(c:Dynamic) : Dynamic return Std.int(num(c));
		f["flagCheater"] = function() {};
		f["registerButton"] = function(b:Dynamic) {};
		f["getPeriod"] = function() return 0;
		for( k in f.keys() ) {
			Reflect.setField(a, k, f[k]);
			Reflect.setField(a, OBF[k], f[k]);
		}
		a.processing = function(b:Dynamic) {};
		a.t = function(s:Dynamic) return s;
		return a;
	}

	// ------------------------------------------------------------------ partie

	function start() {
		score = 0;
		over = false;
		overTimer = 0;
		running = false;
		manager = null;
		showScore();
		tBest.text = "CHARGEMENT…";
		loader = new Loader();
		loader.contentLoaderInfo.addEventListener(Event.INIT, onLoaded);
		loader.contentLoaderInfo.addEventListener(IOErrorEvent.IO_ERROR, function(_) tBest.text = "ERREUR DE CHARGEMENT");
		holder.addChild(loader);
		loader.load(new URLRequest(swfUrl), new LoaderContext(false, new ApplicationDomain()));
	}

	function onLoaded(_) {
		var dom = loader.contentLoaderInfo.applicationDomain;
		try {
			// mt.Timer : même réglage que le loader d'origine
			if( dom.hasDefinition(C_TIMER) ) {
				var t : Dynamic = dom.getDefinition(C_TIMER);
				Reflect.setField(t, "ZhZ\x05\x02", Math.POSITIVE_INFINITY);
				Reflect.setField(t, "IG=!\x03", flash.Lib.getTimer());
				Reflect.setField(t, "$Pk'", 1.0);
				Reflect.setField(t, "\x073\x02}", 1.0);
				Reflect.setField(t, "5ie=\x03", 1.0);
			}
			var kk : Dynamic = dom.getDefinition(C_KKAPI);
			Reflect.callMethod(kk, Reflect.field(kk, M_SETAPI), [makeApi()]);
			manager = dom.getDefinition(C_MANAGER);
		} catch( e : Dynamic ) {
			tBest.text = "JEU INCOMPATIBLE";
			trace("Loader9 : " + Std.string(e));
			return;
		}
		showBest();
		Reflect.callMethod(manager, Reflect.field(manager, M_INIT), []);
		running = true;
		call("KotionTwinKK", ["start", gid, score, best]);
	}

	function onFrame(_) {
		if( running && manager != null ) {
			try {
				Reflect.callMethod(manager, Reflect.field(manager, M_MAIN), []);
			} catch( e : Dynamic ) {
				trace("Loader9 main : " + Std.string(e));
			}
		}
		if( over && overlay == null && ++overTimer > 45 ) showOverlay();
	}

	function endGame() {
		if( over ) return;
		over = true;
		overTimer = 0;
		if( score > best ) {
			best = score;
			try {
				Reflect.setField(so.data, "best_" + gid, best);
				so.flush();
			} catch( e : Dynamic ) {}
		}
		showScore();
		showBest();
		call("KotionTwinKK", ["gameover", gid, score, best]);
		call("ktSubmitScore", [score]);
	}

	function restart() {
		if( overlay != null ) { removeChild(overlay); overlay = null; }
		running = false;
		if( loader != null ) {
			try loader.unloadAndStop() catch( e : Dynamic ) {}
			if( loader.parent != null ) loader.parent.removeChild(loader);
			loader = null;
		}
		start();
	}

	// ------------------------------------------------------------------ interface

	static function fmt( n : Float ) : String {
		var s = Std.string(Math.floor(n));
		var out = "";
		var c = 0;
		var i = s.length - 1;
		while( i >= 0 ) {
			out = s.charAt(i) + out;
			c++;
			if( c % 3 == 0 && i > 0 && s.charAt(i - 1) != "-" ) out = " " + out;
			i--;
		}
		return out;
	}

	static function label( x : Float, y : Float, w : Float, h : Float, size : Int, color : Int, bold : Bool, align : TextFormatAlign ) {
		var t = new TextField();
		t.x = x; t.y = y; t.width = w; t.height = h;
		var f = new TextFormat("_sans", size, color, bold);
		f.align = align;
		t.defaultTextFormat = f;
		t.selectable = false;
		t.mouseEnabled = false;
		return t;
	}

	function buildBar() {
		bar = new Sprite();
		bar.y = H;
		var g = bar.graphics;
		var m = new flash.geom.Matrix();
		m.createGradientBox(W, BAR, Math.PI / 2);
		g.beginGradientFill(GradientType.LINEAR, [0x3b2a5c, 0x1d1430], [1, 1], [0, 255], m);
		g.drawRect(0, 0, W, BAR);
		g.endFill();
		g.beginFill(0xffcc33);
		g.drawRect(0, 0, W, 1);
		g.endFill();
		var lab = label(4, 1, 60, 18, 10, 0xffcc33, true, TextFormatAlign.LEFT);
		lab.text = "SCORE";
		bar.addChild(lab);
		tScore = label(46, 0, 110, 19, 13, 0xffffff, true, TextFormatAlign.LEFT);
		bar.addChild(tScore);
		tBest = label(150, 1, 146, 18, 10, 0xc9b8ee, false, TextFormatAlign.RIGHT);
		bar.addChild(tBest);
		addChild(bar);
	}

	function showScore() {
		if( tScore != null ) tScore.text = fmt(score);
	}

	function showBest() {
		tBest.text = "RECORD " + fmt(best);
	}

	function showOverlay() {
		overlay = new Sprite();
		var g = overlay.graphics;
		g.beginFill(0, 0.6);
		g.drawRect(0, 0, W, H);
		g.endFill();
		g.beginFill(0x1d1430, 0.92);
		g.drawRect(30, 95, 240, 110);
		g.endFill();
		g.beginFill(0xffcc33);
		g.drawRect(30, 95, 240, 2);
		g.endFill();
		var t1 = label(30, 103, 240, 24, 16, 0xffcc33, true, TextFormatAlign.CENTER);
		t1.text = "PARTIE TERMINÉE";
		var t2 = label(30, 130, 240, 30, 22, 0xffffff, true, TextFormatAlign.CENTER);
		t2.text = fmt(score);
		var t3 = label(30, 160, 240, 18, 11, 0xc9b8ee, false, TextFormatAlign.CENTER);
		t3.text = "Record : " + fmt(best);
		var t4 = label(30, 180, 240, 18, 11, 0xffffff, false, TextFormatAlign.CENTER);
		t4.text = "Cliquez pour rejouer";
		for( t in [t1, t2, t3, t4] ) overlay.addChild(t);
		overlay.buttonMode = true;
		overlay.addEventListener(MouseEvent.CLICK, function(_) restart());
		addChild(overlay);
	}
}
