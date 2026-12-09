package mt.flash;
// KotionTwin : les XML ne sont plus chiffrés, la ressource contient directement le Hash sérialisé.
class FastCrypt {
	var raw : String;
	public function new( r : String ) { raw = r; }
	public function run( n : Int ) : Bool { return false; }
	public function getOutput() : String { return raw; }
}
