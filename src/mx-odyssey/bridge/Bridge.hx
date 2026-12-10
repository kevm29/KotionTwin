// Pont KotionTwin pour Odyssey (Muxxu) : charge le client de combat d'origine (game.swf)
// et le pilote depuis la page via ExternalInterface.
import flash.display.Loader;
import flash.display.MovieClip;
import flash.display.Sprite;
import flash.external.ExternalInterface;
import flash.system.ApplicationDomain;
import flash.system.LoaderContext;

class Bridge {

	static var dom : ApplicationDomain;
	static var gameRoot : MovieClip;
	static var holder : Sprite;
	static var fighting = false;

	static function main() {
		var root = flash.Lib.current;
		root.stage.scaleMode = flash.display.StageScaleMode.NO_SCALE;
		root.stage.align = flash.display.StageAlign.TOP_LEFT;
		var params : Dynamic = root.loaderInfo.parameters;
		var url : String = params.game != null ? params.game : "game.swf";
		dom = new ApplicationDomain(ApplicationDomain.currentDomain);
		var l = new Loader();
		l.contentLoaderInfo.addEventListener(flash.events.Event.COMPLETE, function(_) onLoaded(l));
		l.contentLoaderInfo.addEventListener(flash.events.IOErrorEvent.IO_ERROR, function(e) call("ktOdyError", [Std.string(e)]));
		l.load(new flash.net.URLRequest(url), new LoaderContext(false, dom));
		root.addChild(l);
	}

	static function cls( name : String ) : Dynamic {
		return dom.getDefinition(name);
	}

	static function call( f : String, args : Array<Dynamic> ) : Dynamic {
		try {
			return Reflect.callMethod(null, ExternalInterface.call, { var a : Array<Dynamic> = [f]; a.concat(args); });
		} catch( e : Dynamic ) {
			return null;
		}
	}

	static function onLoaded( l : Loader ) {
		gameRoot = cast l.content;
		// Le SWF de développement lance son prototype (mod.Grid) : on le retire.
		var t = new haxe.Timer(50);
		var n = 0;
		t.run = function() {
			n++;
			if( n < 2 ) return;
			t.stop();
			while( gameRoot.numChildren > 0 ) gameRoot.removeChildAt(0);
			var grid = cls("mod_.Grid_");
			if( grid != null && grid.me_ != null ) grid.me_.visible = false;
			cls("Main_").ADMIN_ = false;
			holder = new Sprite();
			gameRoot.addChild(holder);
			ExternalInterface.addCallback("ktFight", fight);
			ExternalInterface.addCallback("ktData", data);
			ExternalInterface.addCallback("ktRefill", refill);
			ExternalInterface.addCallback("ktCanRefill", canRefill);
			call("ktOdyReady", []);
		};
	}

	// ---- conversions -------------------------------------------------------

	static function enumVal( ename : String, c : String ) : Dynamic {
		var e : Dynamic = cls(ename);
		var v = Reflect.field(e, c + "_");
		if( v == null ) v = Reflect.field(e, c);
		if( v == null ) throw "enum " + ename + "." + c;
		return v;
	}

	static function isEnum( v : Dynamic ) : Bool {
		var name = untyped __global__["flash.utils.getQualifiedClassName"](v);
		if( name == null || name == "Object" || name == "Array" || name == "String" ) return false;
		try {
			var c : Dynamic = untyped __global__["flash.utils.getDefinitionByName"](name);
			return c.__isenum == true;
		} catch( e : Dynamic ) { }
		try {
			var c : Dynamic = dom.getDefinition(name);
			return c.__isenum == true;
		} catch( e : Dynamic ) { }
		return false;
	}

	// valeur AS3 du jeu → objet simple pour JS (champs sans le « _ » final)
	static function toJs( v : Dynamic, depth = 0 ) : Dynamic {
		if( v == null || depth > 8 ) return null;
		if( Std.is(v, String) || Std.is(v, Float) || Std.is(v, Bool) ) return v;
		if( Std.is(v, Array) ) {
			var a : Array<Dynamic> = v;
			var out = [];
			for( x in a ) out.push(toJs(x, depth + 1));
			return out;
		}
		if( isEnum(v) ) {
			var s : String = Std.string(v);
			var p : Array<Dynamic> = Reflect.field(v, "params_");
			var tag : String = Reflect.field(v, "tag_");
			var name : String = tag != null ? tag : s;
			if( StringTools.endsWith(name, "_") ) name = name.substr(0, name.length - 1);
			if( p != null && p.length > 0 ) return { e : name, p : toJs(p, depth + 1) };
			return name;
		}
		var o = {};
		for( f in Reflect.fields(v) ) {
			var k = f;
			if( k.length > 1 && StringTools.endsWith(k, "_") ) k = k.substr(0, k.length - 1);
			Reflect.setField(o, k, toJs(Reflect.field(v, f), depth + 1));
		}
		return o;
	}

	// ---- API ---------------------------------------------------------------

	static function data() : Dynamic {
		var d : Dynamic = cls("Data_");
		var gp : Dynamic = cls("Gameplay_");
		var hero : Dynamic = cls("Hero_");
		var mon : Dynamic = cls("Monster_");
		var consts = {};
		for( k in ["GRID_XMAX", "GRID_YMAX", "BASE_GRID_WIDTH", "BASE_GRID_HEIGHT", "MAX_HERO", "MAX_KNOWLEDGE", "MAX_AWAKENING", "LEVEL_EXP", "MONSTER_LEVEL_RUNE_WEIGHT"] )
			Reflect.setField(consts, k, Reflect.field(gp, k + "_"));
		var ht : Dynamic = cls("_HT");
		var mt : Dynamic = cls("_MT");
		var st : Dynamic = cls("_ST");
		return {
			skills : toJs(d.SKILLS_),
			status : toJs(d.STATUS_),
			actions : toJs(d.ACTIONS_),
			balls : toJs(d.BALLS_),
			spells : toJs(d.SPELLS_),
			heroes : toJs(hero.DATA_),
			monsters : toJs(mon.DATA_),
			heroTypes : toJs(ht.__constructs__),
			monsterTypes : toJs(mt.__constructs__),
			skillTypes : toJs(st.__constructs__),
			consts : consts,
		};
	}

	// spec : { heroes : [{ type, id, name, skills:[..], knowledge, awakening, state:{grid, specials:[..]}|null }],
	//          monsters : ["PANTHER",..], loc : {wid,bg,mood,colorSet,seed}|null, tuto : Bool }
	static function fight( spec : Dynamic ) : Bool {
		if( fighting ) return false;
		var d : Dynamic = cls("Data_");
		var gp : Dynamic = cls("Gameplay_");
		var heroes = [];
		var hs : Array<Dynamic> = spec.heroes;
		for( h in hs ) {
			var gh : Dynamic = d.getGhost_(enumVal("_HT", h.type));
			gh.id_ = h.id;
			if( h.name != null ) gh.name_ = h.name;
			gh.knowledge_ = h.knowledge == null ? 0 : h.knowledge;
			gh.awakening_ = h.awakening == null ? 0 : h.awakening;
			var sk : Array<Dynamic> = [];
			var hsk : Array<Dynamic> = h.skills == null ? [] : h.skills;
			for( s in hsk ) sk.push(enumVal("_ST", s));
			gh.skills_ = sk;
			gp.initHeroState_(gh);
			if( h.state != null ) {
				if( h.state.grid != null ) gh.state_.grid_ = h.state.grid;
				if( h.state.specials != null ) {
					var sp : Array<Dynamic> = [];
					var hsp : Array<Dynamic> = h.state.specials;
					for( s in hsp ) sp.push(enumVal("_BT", s));
					gh.state_.specials_ = sp;
				}
			}
			heroes.push(gh);
		}
		var opp = [];
		var ms : Array<Dynamic> = spec.monsters;
		for( m in ms ) opp.push(enumVal("_MT", m));
		var cs : Dynamic = cls("Cs_");
		var init : Dynamic = cs.getGameInit_(heroes, opp);
		if( spec.loc != null ) {
			var l : Dynamic = spec.loc;
			init.loc_.wid_ = l.wid; init.loc_.bg_ = l.bg; init.loc_.mood_ = l.mood;
			init.loc_.colorSet_ = l.colorSet; init.loc_.seed_ = l.seed;
		}
		init.tuto_ = spec.tuto == true;
		var ser : Dynamic = cls("haxe_.Serializer_");
		var str : String = ser.run_(init);
		var main : Dynamic = cls("Main_");
		fighting = true;
		main.startGame_(str, holder, function(win : Bool, res : String) {
			fighting = false;
			var unser : Dynamic = cls("haxe_.Unserializer_");
			var gc = unser.run_(res);
			call("ktOdyFightEnd", [win, toJs(gc)]);
		}, function(t : String) {
			call("ktOdyTip", [t]);
		});
		return true;
	}

	static function refill() {
		var main : Dynamic = cls("Main_");
		if( main.isRefillable_() ) main.refill_();
	}

	static function canRefill() : Bool {
		var main : Dynamic = cls("Main_");
		return main.isRefillable_();
	}
}
