// Bouchon de l'application Muxxu (site absent de l'archive).
class KtApi {
	public function new() {}
	public function useGameMoney(sum:Int, a:String, b:String) {}
	public function incrementGoal(g:String) { KtServer.goal(g); }
	public function getDataURL() { return KtServer.DATA_URL; }
}
class App {
	public static var api = new KtApi();
	public static var fullApi = api;
	public static var user : { lowQuality:Bool } = null;
	public static var session = { key: "solo" };
	public static var GOALS = { lab:"lab", serv:"serv", room:"room", hosted:"hosted", okvip:"okvip", okbase:"okbase", okfrnd:"okfrnd", pick:"pick" };
	public static function configureTemplo() {}
}
