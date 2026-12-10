// Reconstitué : seuls les types utilisés par la carte.
class Pos {
	public var x : Int;
	public var y : Int;
	public function new(x, y) { this.x = x; this.y = y; }
}

enum PnjSkin {
	KOld;
	KMan;
	KWomen;
	KBoy;
	KGirl;
	KSpecial;
	KMonk;
	KDrune;
}

enum Script {
	SIsland( i : String );
	SHasObject( o : String );
	SPnj( p : String );
	SQuest( q : String );
}

class WorldData {
}
