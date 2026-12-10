// KotionTwin : reconstitution de Common.hx (../src/Common.hx, absent de l'archive Muxxu/Kube).
// Types et constantes déduits de l'usage qu'en fait le client ; ordre des kubes = liste kube_names de client2/client.xml.

typedef GameData = {
	var _u : Int;
	var _s : String;
	var _x : Int;
	var _y : Int;
	var _z : Null<Int>;
	var _pow : Int;
	var _swim : Null<Int>;
	var _force : Bool;
	var _inv : Array<Null<Int>>;
	var _imax : Int;
	var _uid : Int;
	var _flags : Int;
	var _tuto : Int;
	var _replay : { _z0 : haxe.io.Bytes, _z1 : haxe.io.Bytes, _z2 : haxe.io.Bytes, _z3 : haxe.io.Bytes };
}

typedef ZoneInfos = {
	var _u : String;	// propriétaire (null = zone libre)
	var _n : String;	// nom de la zone
	var _g : Bool;		// droit de prendre
	var _p : Bool;		// droit de poser
}

typedef MapData = {
	var _s : String;
	var _x : Int;
	var _y : Int;
	var _flags : Int;
	var _dol : List<{ _x : Int, _y : Int, _b : haxe.io.Bytes }>;
}

enum _GO {
	GOWater;
	GOLava;
}

enum _Cmd {
	CWatch( mx : Int, my : Int );
	CGenLevel( mx : Int, my : Int, data : haxe.io.Bytes );
	CSetBlocks( data : Array<Int> );
	CSavePos( x : Int, y : Int, z : Int, swim : Null<Int> );
	CLoad( mx : Int, my : Int );
	CGameOver( g : _GO );
	CDoCheck( px : Int, py : Int, pz : Int );
	CPing( i : Int );
	CActiveKube( x : Int, y : Int, z : Int );
	CUndo;
	CTeleport( x : Int, y : Int, z : Int, swim : Null<Int> );
	CUpdateTuto( phase : Int );
	CAdminDelete( x : Int, y : Int );
	CSavePhoto( zx : Int, zy : Int, big : haxe.io.Bytes, small : haxe.io.Bytes, hide : Bool );
}

enum _Answer {
	ABlocks( a : Array<Null<Int>> );
	ASet( x : Int, y : Int, z : Int, k : Int );
	APosSaved;
	AMap( mx : Int, my : Int, data : haxe.io.Bytes, patches : haxe.io.Bytes, zones : Array<ZoneInfos> );
	AGenerate( mx : Int, my : Int );
	ARedirect( url : String );
	AMessage( text : String, error : Bool );
	ANothing;
	AValue( v : Dynamic );
	AShowError( text : String );
	APong( i : Int );
	ASetMany( a : Array<Int> );
}

enum BlockKind {
	BFixed;
	BWater;
	BSoilTree;
	BSoilTree1;
	BSoilTree2;
	BAutumnTree;
	BAutumnTree1;
	BAutumnTree2;
	BHighTree;
	BHighTree1;
	BHighTree2;
	BHighTree3;
	BClouds;
	BClouds1;
	BClouds2;
	BSphereTree;
	BSphereTree1;
	BLargeTree;
	BLargeTree1;
	BLargeTree2;
	BSnowSapin;
	BSnowSapin1;
	BSnowSapin2;
	BJungle;
	BJungle1;
	BJungle2;
	BJungle3;
	BCaverns;
	BCaverns1;
	BCaverns2;
	BField;
	BField1;
	BField2;
	BSwamp;
	BSwamp1;
	BSwamp2;
	BSwamp3;
	BSoilPeaks;
	BSoilPeaks1;
	BPilarPlain;
	BPilarPlain1;
	BPilarPlain2;
	BFlowerPlain;
	BFlowerPlain1;
	BFlowerPlain2;
	BFlowerPlain3;
	BSavana;
	BSavana1;
	BSavana2;
	BSavana3;
	BDesert;
	BDesert1;
	BFruit;
	BLava;
	BDolpart;
	BDolmen;
	BFlying;
	BFlying1;
	BFlying2;
	BKoala;
	BInvisible;
	BAmethyste;
	BEmeraude;
	BRubis;
	BSaphir;
	BFog;
	BShade;
	BLight;
	BGold;
	BMessage;
	BTeleport;
	BJump;
	BChest;
	BMulticol;
	BMTwin;
	BCrate;
	BNoel;
}

class GameConst {
	public static inline var VERSION = 1;
	public static inline var XYBITS = 8;
	public static inline var ZBITS = 7;
	public static inline var ZONEBITS = 5;
	public static inline var DOLBITS = 4;
	public static inline var FBITS = 4;
	public static inline var PREC = 1 << FBITS;
	public static inline var POWER = 10000;
	public static inline var BLOCK_POWER = 20;
	public static inline var SAVE_DIST = 15;
	public static inline var SWIM_MAX_DIST = 40.0;
	public static inline var SWIM_SUIT_MULT = 3.0;
	public static inline var FLAG_ADMIN = 1;
	public static inline var FLAG_LAVA_P = 2;
	public static inline var FLAG_SWIMSUIT = 4;
	public static inline var FLAG_PHOTO = 8;
	public static inline var FLAG_PHOTO_2X = 16;
	public static inline var FLAG_PHOTO_4X = 32;
	public static inline var FLAG_DIRECTION = 64;
}
