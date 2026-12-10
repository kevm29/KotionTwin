// Fichiers XML de CroqueMotel embarqués comme ressources (-resource xml/fr/x.xml@x).
class KtFiles {
	public static function get(name:String):String {
		return haxe.Resource.getString(name);
	}
}
