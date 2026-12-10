package kt;
class ColorTransform {
	public var rm : Float; public var gm : Float; public var bm : Float; public var am : Float;
	public var ro : Float; public var go : Float; public var bo : Float; public var ao : Float;
	public function new( rm = 1.0, gm = 1.0, bm = 1.0, am = 1.0, ro = 0.0, go = 0.0, bo = 0.0, ao = 0.0 ) {
		this.rm = rm; this.gm = gm; this.bm = bm; this.am = am; this.ro = ro; this.go = go; this.bo = bo; this.ao = ao;
	}
}
