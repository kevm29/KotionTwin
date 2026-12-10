package kt;
class Rect {
	public var x : Float; public var y : Float; public var width : Float; public var height : Float;
	public var left(getLeft,null) : Float; public var top(getTop,null) : Float;
	public var right(getRight,null) : Float; public var bottom(getBottom,null) : Float;
	public function new( x : Float = 0, y : Float = 0, w : Float = 0, h : Float = 0 ) { this.x = x; this.y = y; width = w; height = h; }
	function getLeft() { return x; }
	function getTop() { return y; }
	function getRight() { return x + width; }
	function getBottom() { return y + height; }
}
