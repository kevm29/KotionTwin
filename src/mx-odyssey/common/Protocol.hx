// Protocole carte <-> serveur d'Odyssey, RECONSTITUÉ pour KotionTwin (l'original, src/com/Protocol.hx,
// manque dans l'archive). Les noms viennent de leur usage dans fla/map/src ; le reste est supposé.

class Const {
	// taille d'une case de mer en tuiles d'île (Drawer.SIZE = 30 px par tuile)
	public static inline var ISIZE = 16;
	// taille d'une case de mer en pixels de carte (Map.SIZE = ISIZE * 30 / 8)
	public static inline var BSIZE = 60;
	// précision des distances (unités par pixel)
	public static inline var DIST_PREC = 10;
	// distance parcourue pour une ration de nourriture
	public static inline var FOOD_DIST = 2400;

	public static function BP( x : Float ) : Int {
		return Math.floor(x / BSIZE);
	}

	// nombre de fragments de carte nécessaires pour quitter la mer (sur mapMax)
	public static function MAP_REQ( mapMax : Int ) : Int {
		return mapMax;
	}

	// le vent (0..7, 8 directions) aide ou freine
	public static function calculateDist( dx : Float, dy : Float, wind : Int ) : Int {
		var d = Math.sqrt(dx * dx + dy * dy);
		if( d == 0 ) return 0;
		var wa = (wind + 4) * Math.PI / 4;
		var c = (dx * Math.cos(wa) + dy * Math.sin(wa)) / d;
		return Math.ceil(d * DIST_PREC * (1 - c * 0.3));
	}
}

enum IslandState {
	SEFree;
	SEExplored;
	SECompleted;
}

enum _PK {
	PEmpty;
	PMonsters;
	PObject( o : String );
	PGold( n : Int );
	PPort;
	PRumor( r : Int );
	PPnj( p : String );
	PInn;
	PFountain;
	PTest;
	PRuins;
	PDistill;
	PDirection;
	PMerchant;
	PBoss( m : String );
	PLibrary;
	PShrine;
	PGod( g : Int );
	PUpFood;
}

typedef IslandPoint = {
	var x : Int;
	var y : Int;
	var k : _PK;
}

typedef MapIsland = {
	var x : Int;
	var y : Int;
	var w : Int;
	var h : Int;
	var e : IslandState;
	var id : Int;
	var name : String;
	// niveaux du terrain (0..3), une valeur par tuile
	var bmp : haxe.io.Bytes;
	// chemins : triplets (point1, point2, 0)
	var segs : haxe.io.Bytes;
	var pts : Array<IslandPoint>;
	var tiles : Array<Int>;
	var seed : Int;
}

typedef MapSea = {
	var id : Int;
	var x : Int;
	var y : Int;
	var w : Int;
	var h : Int;
	var il : List<MapIsland>;
	var name : String;
}

typedef MapCurrent = {
	var iid : Int;
	var pid : Int;
	var segs : Bits;
	var pts : Bits;
	var e : IslandState;
}

typedef MapInfos = {
	var wind : Int;
	var tokens : Int;
	var potions : Int;
	var menuHtml : String;
	var mapMax : Int;
	var map : Int;
	var gold : Int;
	var food : Int;
	var foodMax : Int;
	var popGold : Null<Int>;
}

typedef MapInit = {
	var adm : Bool;
	var boat : { x : Int, y : Int, speed : Int, move : Int };
	var cli : String;
	var cur : MapCurrent;
	var infos : MapInfos;
	var target : { x : Int, y : Int };
	var load : String;
	var sea : MapSea;
	var texts : Hash<String>;
}

enum DialogFlag {
	FPassive;
	FSell( obj : String, price : Int );
	FChooseObject( inv : Array<{ id : String, name : String, qty : Null<Int> }> );
	FNext( r : Result );
}

typedef DialogInfos = {
	var id : String;
	var name : String;
	var skin : Int;
	var texts : Array<String>;
	var flags : Array<DialogFlag>;
}

typedef WinInfos = {
	var texts : Array<String>;
	var pnjs : Array<{ id : String, name : String, skin : Int }>;
	var heroes : Array<{ id : String, name : String, level : Int }>;
	var stats : Array<String>;
}

typedef QuickMap = {
	var seas : Array<{ x : Int, y : Int, w : Int, h : Int, islands : Array<{ x : Int, y : Int, w : Int, h : Int }> }>;
	var pts : Array<Dynamic>;
	var px : Int;
	var py : Int;
	var cur : Bool;
}

enum Act {
	ALoad( x : Int, y : Int, move : Int );
	AMoveTo( x : Int, y : Int, move : Int );
	ASelectIsland( x : Int, y : Int, move : Int, iid : Int );
	ARequestDebark( iid : Int );
	AMoveToPlaces( pl : Array<Int> );
	AAction( act : String, ?param : String );
	AUsePotion( ?hid : Int );
	AReloadActions;
	AHealRunes( fid : Int );
	AEndFight( fid : Int, data : String );
	ALogError( fid : Int, msg : String );
}

enum Result {
	RNothing;
	RGoto( url : String );
	RDialog( d : DialogInfos );
	RMessage( icon : String, text : String, ?url : String );
	RQuestion( icon : String, act : String, text : String );
	RSelectHero( text : String, hl : Array<{ id : Int, name : String, frame : String }>, potion : Bool );
	RRefresh( infos : MapInfos );
	RMulti( r : Array<Result> );
	RRunAction( act : String );
	RRemovePoint( x : Int, y : Int, k : Int );
	RAddPoints( pl : Array<Dynamic> );
	RWin( w : WinInfos );
	RMap( cur : MapCurrent );
	RSea( s : MapSea );
	RMove( r : { used : Int, food : Int, max : Int, dist : Int } );
	RFight( fid : Int, data : String );
	RHeal;
	RHealGame( fid : Int, tokens : Int );
}
