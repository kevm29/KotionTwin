// KotionTwin : remplace le Codec réseau de Muxxu (sockets tora vers le serveur Kube).
// Toutes les commandes du client sont traitées par le faux serveur local KubeServer (même SWF).
import Common;

class Codec {
	public static var VERSION : Int;
	public static var displayError : Dynamic -> Void = function(e) {};

	public static function getData( name : String ) : Dynamic {
		return KubeServer.getData();
	}

	public static function connect( server : String, cmd : _Cmd, cb : _Answer -> Void ) : tora.Protocol {
		var p = new tora.Protocol(cb);
		KubeServer.register(p);
		send(p, server, cmd);
		return p;
	}

	public static function send( p : tora.Protocol, server : String, cmd : _Cmd ) {
		if( p == null ) p = KubeServer.anyProto();
		if( p == null ) return;
		haxe.Timer.delay(function() {
			try KubeServer.handle(p, cmd) catch( e : Dynamic ) {
				KubeServer.log("erreur serveur : " + Std.string(e) + " " + haxe.Stack.toString(haxe.Stack.exceptionStack()));
			}
		}, 1);
	}

	public static function call( server : String, cmd : _Cmd, cb : _Answer -> Void ) {
		haxe.Timer.delay(function() if( cb != null ) cb(ANothing), 1);
	}

	public static function load( url : String, msg : Dynamic, cb : Dynamic -> Void ) {
	}
}
