package kt;
// Remplace flash.Memory (World.smooth) : tableau de pixels ARGB au lieu de la mémoire de domaine.
class Mem {
	static var cur : Array<Int>;
	public static inline function select( a : Array<Int> ) { cur = a; }
	public static inline function getI32( addr : Int ) : Int { return cur[addr >> 2]; }
	public static inline function setI32( addr : Int, v : Int ) { cur[addr >> 2] = v; }
}
