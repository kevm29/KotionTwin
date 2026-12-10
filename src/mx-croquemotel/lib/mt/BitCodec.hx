package mt;
// Bouchon KotionTwin : non utilisé par CroqueMotel (TalentTree.serializePoints).
class BitCodec {
	public function new(s:String, b:Bool) { throw "BitCodec absent"; }
	public function read(n:Int):Int { return 0; }
	public function write(n:Int, v:Int) {}
	public function crcStr():String { return ""; }
	public function toString():String { return ""; }
}
