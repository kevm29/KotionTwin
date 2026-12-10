package kt;
class Vec {
	public static function alloc<T>( n : Int ) : Array<T> {
		var a = new Array<T>();
		untyped a.length = n;
		return a;
	}
	public static function zeros( n : Int ) : Array<Dynamic> {
		var a = new Array<Dynamic>();
		for( i in 0...n ) a.push(0);
		return a;
	}
}
