class Codec {
	public static function getData( name : String ) : Dynamic {
		var s : String = Reflect.field(flash.Lib._root, name);
		return haxe.Unserializer.run(s);
	}
}
