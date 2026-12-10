package tora;
// KotionTwin : remplace la connexion tora (serveur Muxxu) par le faux serveur local (KubeServer).
class Protocol {
	public var onDisconnect : Void -> Void;
	public var onMessage : Dynamic -> Void;
	public var closed : Bool;
	public function new( cb ) { onMessage = cb; onDisconnect = function() {}; }
	public function close() { closed = true; }
}
