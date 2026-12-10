// KotionTwin : textes du client (client.xml embarqué comme ressource « texts »).
class KubeTexts {
	public static function load() : Hash<String> {
		var h = new Hash();
		var x = Xml.parse(haxe.Resource.getString("texts")).firstElement();
		for( t in x.elementsNamed("t") ) {
			var s = new StringBuf();
			for( c in t ) s.add(c.nodeValue);
			h.set(t.get("id"), StringTools.htmlUnescape(s.toString()));
		}
		return h;
	}
}
