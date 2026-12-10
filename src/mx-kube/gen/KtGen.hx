// KotionTwin : point d'entrée JavaScript du générateur de monde de Kube (Generator.hx d'origine).
import Common;

class KtGen {
	public static var FORCE : Null<Int> = null;

	// Renvoie la région (mx, my) du monde de graine u : 256 x 256 x 128 octets, adresse x | y << 8 | z << 16,
	// valeur = index du kube (ordre de BlockKind) + 1, 0 = vide. Même codage que Level.t dans le client Flash.
	public static function generate( u : Int, mx : Int, my : Int ) : Dynamic {
		var g = new Generator(u);
		var t = g.generate(mx << GameConst.XYBITS, my << GameConst.XYBITS);
		var n = t.length;
		var out : Dynamic = untyped __js__("new Uint8Array(n)");
		for( i in 0...n ) {
			var b = t[i];
			if( b != null ) out[i] = Type.enumIndex(b) + 1;
		}
		return out;
	}

	public static function kinds() : Array<String> {
		return Type.getEnumConstructs(BlockKind);
	}

	static function main() {
		untyped __js__("var g = (typeof self != 'undefined') ? self : window; g.KubeGen = { generate : KtGen.generate, kinds : KtGen.kinds }; g.KubeGenBmp = kt.Bmp");
	}
}
