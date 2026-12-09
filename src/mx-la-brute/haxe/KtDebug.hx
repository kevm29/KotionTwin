// Ajout KotionTwin : envoie l'historique du combat calculé par le client Flash à la page,
// pour vérifier que le moteur JavaScript (games/mx-la-brute/js/moteur.js) donne le même combat.
class KtDebug {
	static function fmt( v : Dynamic ) : String {
		if( v == null ) return "null";
		if( Std.is(v, Array) ) {
			var a : Array<Dynamic> = v;
			var out = [];
			for( x in a ) out.push(fmt(x));
			return "[" + out.join(",") + "]";
		}
		if( Std.is(v, haxe.io.Bytes) ) return "b";
		if( Type.getEnum(v) != null ) return Std.string(Type.enumIndex(v));
		return Std.string(v);
	}
	public static function send( history : Array<Data._Action>, win : Dynamic ) {
		if( Reflect.field(flash.Lib._root, "dbg") == null ) return;
		var out = [];
		for( h in history ) {
			var p = Type.enumParameters(h);
			var s = [];
			for( x in p ) s.push(fmt(x));
			out.push(Type.enumConstructor(h) + "(" + s.join(",") + ")");
		}
		flash.external.ExternalInterface.call("ktBruteTrace", out.join(";"), Std.string(win));
	}
}
