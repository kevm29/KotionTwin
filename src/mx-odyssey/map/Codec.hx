// Remplace le Codec Muxxu (absent de l'archive) : les actions vont au faux serveur de la page
// (window.ktOdyAction) et l'état initial vient de window.ktOdyInit. Tout passe en sérialisation Haxe.
class Codec {

	public static dynamic function displayError( e : Dynamic ) {
	}

	public static function addObfuType( name : String, c : Dynamic ) {
	}

	public function new() {
	}

	public function unserialize( s : String ) : Dynamic {
		return haxe.Unserializer.run(s);
	}

	public static function getData( k : String ) : Dynamic {
		var s : String = flash.external.ExternalInterface.call("ktOdyInit");
		if( s == null || s == "" ) return 54;
		return haxe.Unserializer.run(s);
	}

	public static function load( url : String, data : Dynamic, cb : Dynamic -> Void, ?retry : Int ) {
		var s = haxe.Serializer.run(data);
		haxe.Timer.delay(function() {
			var r : String = null;
			try {
				r = flash.external.ExternalInterface.call("ktOdyAction", s);
			} catch( e : Dynamic ) {
				displayError(e);
				return;
			}
			if( r == null || r == "" ) {
				displayError("serveur");
				return;
			}
			cb(haxe.Unserializer.run(r));
		}, 10);
	}
}
