// Ensemble de drapeaux (reconstitué). get/set par indice.
class Bits {
	var a : Array<Int>;
	public function new( ?a : Array<Int> ) {
		this.a = a == null ? [] : a;
	}
	public function get( i : Int ) : Bool {
		var k = i >> 5;
		if( k >= a.length ) return false;
		return (a[k] >> (i & 31)) & 1 != 0;
	}
	public function set( i : Int, ?b = true ) {
		var k = i >> 5;
		while( a.length <= k ) a.push(0);
		if( b ) a[k] |= 1 << (i & 31) else a[k] &= ~(1 << (i & 31));
	}
	public function count() : Int {
		var n = 0;
		for( v in a ) {
			var x = v;
			for( i in 0...32 ) if( (x >> i) & 1 != 0 ) n++;
		}
		return n;
	}
	public function copy() {
		return new Bits(a.copy());
	}
}
