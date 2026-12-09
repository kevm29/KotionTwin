// KotionTwin : remplace le Codec chiffré de Muxxu. Les échanges passent par la page (ExternalInterface).
class Codec {
	public function new() {}
	public static function getData( name : String ) : Dynamic {
		var s : String = Reflect.field(flash.Lib._root, name);
		if( s == null ) s = flash.external.ExternalInterface.call("ktIntrusionInit");
		return haxe.Unserializer.run(s);
	}
	public static function load( url : String, msg : Dynamic, cb : Dynamic -> Void ) {
		var s = haxe.Serializer.run(msg);
		var r : String = flash.external.ExternalInterface.call("ktIntrusionLoad", url, s);
		if( r != null && cb != null ) cb(haxe.Unserializer.run(r));
	}
}
