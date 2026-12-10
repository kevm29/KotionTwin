import Protocol;

// Combat : remplace fla/map/src/Fight.hx. Le client de combat d'origine (game.swf, compilation -D dev
// où tous les noms sont suffixés « _ ») est chargé dans un domaine à part ; le serveur envoie une
// description simple du combat (héros, monstres) que l'on traduit avec les classes du jeu.
class Fight {

	static var clientDomain : flash.system.ApplicationDomain;
	static var gameRoot : flash.display.MovieClip;

	var m : Main;
	var fid : Int;
	var client : flash.display.Sprite;
	var fheal : String;
	var gmain : Dynamic;

	public function new(m, fid, fdata) {
		this.m = m;
		this.fid = fid;
		client = new flash.display.Sprite();
		m.htmlLock(true);
		fheal = Main.DATA.texts.get("fight_heal");
		var me = this;
		preload(function() me.init(fdata));
	}

	static function cls( name : String ) : Dynamic {
		return clientDomain.getDefinition(name);
	}

	static function enumVal( ename : String, c : String ) : Dynamic {
		var e : Dynamic = cls(ename);
		var v = Reflect.field(e, c + "_");
		if( v == null ) v = Reflect.field(e, c);
		if( v == null ) throw "enum " + ename + "." + c;
		return v;
	}

	static function isEnum( v : Dynamic ) : Bool {
		try {
			var name : String = untyped __global__["flash.utils.getQualifiedClassName"](v);
			if( name == null || name == "Object" || name == "Array" || name == "String" ) return false;
			var c : Dynamic = clientDomain.getDefinition(name);
			return c.__isenum == true;
		} catch( e : Dynamic ) { }
		return false;
	}

	// valeur du jeu -> objet simple (champs sans le « _ » final)
	static function plain( v : Dynamic, ?depth = 0 ) : Dynamic {
		if( v == null || depth > 8 ) return null;
		if( Std.is(v, String) || Std.is(v, Float) || Std.is(v, Bool) ) return v;
		if( Std.is(v, Array) ) {
			var a : Array<Dynamic> = v;
			var out = [];
			for( x in a ) out.push(plain(x, depth + 1));
			return out;
		}
		if( isEnum(v) ) {
			var tag : String = Reflect.field(v, "tag_");
			if( tag == null ) tag = Std.string(v);
			if( StringTools.endsWith(tag, "_") ) tag = tag.substr(0, tag.length - 1);
			return tag;
		}
		var o = {};
		for( f in Reflect.fields(v) ) {
			var k = f;
			if( k.length > 1 && StringTools.endsWith(k, "_") ) k = k.substr(0, k.length - 1);
			Reflect.setField(o, k, plain(Reflect.field(v, f), depth + 1));
		}
		return o;
	}

	function buildInit( spec : Dynamic ) : String {
		var d : Dynamic = cls("Data_");
		var gp : Dynamic = cls("Gameplay_");
		var heroes = [];
		var hs : Array<Dynamic> = spec.heroes;
		for( h in hs ) {
			var gh : Dynamic = d.getGhost_(enumVal("_HT", h.type));
			gh.id_ = h.id;
			if( h.name != null ) gh.name_ = h.name;
			gh.knowledge_ = h.knowledge;
			gh.awakening_ = h.awakening;
			var sk : Array<Dynamic> = [];
			var hsk : Array<Dynamic> = h.skills;
			for( s in hsk ) sk.push(enumVal("_ST", s));
			gh.skills_ = sk;
			gp.initHeroState_(gh);
			if( h.grid != null ) gh.state_.grid_ = h.grid;
			if( h.specials != null ) {
				var sp : Array<Dynamic> = [];
				var hsp : Array<Dynamic> = h.specials;
				for( s in hsp ) sp.push(enumVal("_BT", s));
				gh.state_.specials_ = sp;
			}
			heroes.push(gh);
		}
		var opp = [];
		var ms : Array<Dynamic> = spec.monsters;
		for( mo in ms ) opp.push(enumVal("_MT", mo));
		var init : Dynamic = cls("Cs_").getGameInit_(heroes, opp);
		var l : Dynamic = spec.loc;
		if( l != null ) {
			init.loc_.wid_ = l.wid; init.loc_.bg_ = l.bg; init.loc_.mood_ = l.mood;
			init.loc_.colorSet_ = l.colorSet; init.loc_.seed_ = l.seed;
		}
		init.tuto_ = spec.tuto == true;
		return cls("haxe_.Serializer_").run_(init);
	}

	function init( fdata : String ) {
		gmain = cls("Main_");
		var spec : Dynamic = haxe.Unserializer.run(fdata);
		gmain.startGame_(buildInit(spec), client, onClientWon, onTip);
		m.uiClip.visible = false;
		onTip(null);
	}

	function onTip( t ) {
		if( fheal == null ) {
			m.tip(t);
			return;
		}
		if( t == null ) {
			m.js.setHTML.call(["actionBox", fheal]);
			m.tip();
		} else {
			m.clearActions();
			m.tip(t);
		}
	}

	public function update() {
	}

	public function result(r) {
		switch( r ) {
		case RHealGame(fid, tokens):
			if( fid != this.fid )
				return;
			fheal = null;
			m.clearActions();
			onTip(null);
			m.js.setHTML.call(["utoken", tokens]);
			gmain.refill_();
			return;
		default:
		}
		throw "assert";
	}

	public function mouseMove() {
	}

	public function display(world:mt.DepthManager) {
		world.add(client, 0);
	}

	public function click(x, y) {
	}

	public function cleanup() {
		m.uiClip.visible = true;
	}

	public function action(act) {
		if( act == "runes" ) {
			if( !gmain.isMyTurn_() )
				m.onResult(RMessage("runes", Main.DATA.texts.get("runes_turn")));
			else if( !gmain.isRefillable_() )
				m.onResult(RMessage("runes", Main.DATA.texts.get("runes_cancel")));
			else
				m.command(AHealRunes(fid));
		}
		return true; // ignore
	}

	function onClientWon( win : Bool, data : String ) {
		var gc : Dynamic = null;
		try gc = plain(cls("haxe_.Unserializer_").run_(data)) catch( e : Dynamic ) gc = { w : win };
		m.htmlLock(false);
		m.fight = null;
		m.transition();
		m.clearActions(Main.DATA.texts.get("saving"));
		untyped m.mode.lock = true;
		m.command(AEndFight(fid, haxe.Serializer.run(gc)));
	}

	public static function preload( onReady : Void -> Void ) {
		if( clientDomain != null ) {
			onReady();
			return;
		}
		var l = new flash.display.Loader();
		var done = 0;
		var next = function(_) {
			done++;
			if( done == 2 ) {
				// le SWF de développement lance son prototype (mod.Grid) : on le retire
				gameRoot = cast l.content;
				while( gameRoot.numChildren > 0 ) gameRoot.removeChildAt(0);
				try cls("Main_").ADMIN_ = false catch( e : Dynamic ) { };
				l.parent.removeChild(l); // remove from stage
				onReady();
			}
		};
		clientDomain = new flash.system.ApplicationDomain();
		l.contentLoaderInfo.addEventListener(flash.events.Event.COMPLETE, next);
		l.contentLoaderInfo.addEventListener(flash.events.Event.INIT, next);
		l.visible = false;
		flash.Lib.current.addChild(l);
		l.contentLoaderInfo.addEventListener(flash.events.IOErrorEvent.IO_ERROR, function(e:flash.events.IOErrorEvent) Codec.displayError(e.text));
		l.load(new flash.net.URLRequest(Main.DATA.cli), new flash.system.LoaderContext(false, clientDomain));
	}
}
