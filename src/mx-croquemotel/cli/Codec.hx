// Remplace le Codec Muxxu (absent de l'archive) : l'action est envoyée au faux serveur de la page
// (window.ktHotelAction, logique Solver d'origine compilée en JavaScript), réponse = Rsult sérialisé.
class Codec {
	public static var FAKE = false;
	public static function load(url:String, data:Dynamic, cb:Dynamic->Void) {
		var s = haxe.Serializer.run(data);
		haxe.Timer.delay(function() {
			var r : String = flash.external.ExternalInterface.call("ktHotelAction", s);
			if (r == null || r == "") return;
			cb(haxe.Unserializer.run(r));
		}, 20);
	}
	public static function getData(k:String):Dynamic {
		return null;
	}
}
