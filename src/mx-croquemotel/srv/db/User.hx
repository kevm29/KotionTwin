package db;
// Les jetons Muxxu n'existent pas en solo : l'appel d'un client coûte de l'argent de l'hôtel (voir KtServer).
class User {
	public static function useTokens(n:Int, label:String, tag:String):Bool {
		return KtServer.useTokens(n);
	}
}
